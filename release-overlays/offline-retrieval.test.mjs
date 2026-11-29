import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { test } from 'node:test';

const root = process.env.MOODLE_TEST_ROOT || path.dirname(new URL(import.meta.url).pathname);
const source = file => fs.readFileSync(path.join(root, 'chrome', file), 'utf8');
function matching() {
  const context = {globalThis:{}};
  vm.runInNewContext(source('offline-matcher.js'), context);
  return context.globalThis.MoodleNotesMatcher;
}

const records = [
  { title:'Systems 3', section:'Storage', text:'RAID mirroring duplicates data onto two disks. Both drives retain identical copies, so one drive can fail without losing the information.' },
  { title:'Networking', section:'SMTP', text:'The Simple Mail Transfer Protocol (SMTP) delivers outgoing email messages between mail servers. IMAP is used to fetch mailbox messages.' },
  { title:'Networks', section:'Switching', text:'An Ethernet switch builds a MAC address table and forwards frames based on the destination MAC address.' },
  { title:'Database', section:'Normalization', text:'Third normal form reduces transitive dependencies between non-key columns in relational database tables.' }
];

test('locates multiple relevant passages with source text and sections',()=>{
  const matcher=matching();
  const index=matcher.build(records);
  const raid=matcher.search(index,'Why does RAID mirroring duplicate identical copies of data?',[],3);
  assert.equal(raid[0].title,'Systems 3');
  assert.match(raid[0].text,/one drive can fail/);
  const mail=matcher.search(index,'Which protocol delivers outgoing email messages between mail servers?',[],3);
  assert.equal(mail[0].section,'SMTP');
  const normal=matcher.search(index,'What are transitive dependencies in relational database normalization?',[],3);
  assert.equal(normal[0].title,'Database');
});

test('rejects unrelated questions and avoids inventing answers',()=>{
  const matcher=matching();
  const index=matcher.build(records);
  assert.equal(matcher.search(index,'How does photosynthesis convert sunlight into glucose?',[]).length,0);
  assert.equal(matcher.search(index,'Which option is correct?',[]).length,0);
  const hits=matcher.search(index,'What is an Ethernet switch MAC address table?',[]);
  assert.equal(hits[0].title,'Networks');
  assert.equal(Object.hasOwn(hits[0],'positions'),false);
});

test('Alt+Z requires a physical hold and never calls online AI in offline mode',async()=>{
  const events = new Map(), documentEvents=new Map(), timers=[], sent=[];
  let preview;
  const element = () => ({style:{},dataset:{},textContent:'',scrollTop:0,
    setAttribute(){},addEventListener(){},remove(){if(preview===this)preview=null;}});
  const qtext = {cloneNode:()=>({textContent:'Why does RAID mirroring duplicate identical copies of data?',querySelectorAll:()=>[]})};
  const block = {matches:()=>true,querySelector:selector=>selector==='.qtext'?qtext:null,
    querySelectorAll:()=>[],getBoundingClientRect:()=>({height:400,top:15,bottom:415})};
  const doc = {documentElement:{append(node){preview=node;}},querySelectorAll:selector=>selector==='.que'?[block]:[],
    createElement:element,addEventListener:(name,fn)=>documentEvents.set(name,fn),hidden:false,
    activeElement:{closest:()=>block}};
  const storage={local:{get:async()=>({studyMode:'offline',userNotes:[{records}]})},
    onChanged:{addListener(){}}};
  const browser={storage,runtime:{sendMessage:async message=>{sent.push(message);}}};
  const context={globalThis:null,document:doc,window:{addEventListener:(name,fn)=>events.set(name,fn)},
    browser,innerHeight:900,setTimeout:fn=>timers.push(fn)};
  context.globalThis=context;
  vm.runInNewContext(source('offline-matcher.js'),context);
  vm.runInNewContext(source('offline-peek.js'),context);
  await Promise.resolve();await Promise.resolve();
  const event=(key,altKey)=>({key,altKey,ctrlKey:false,metaKey:false,repeat:false,target:{closest:()=>null},preventDefault(){}});
  events.get('keydown')(event('z',false));
  assert.equal(preview,undefined);
  events.get('keydown')(event('z',true));
  assert.equal(preview,undefined);
  timers.shift()();
  assert.match(preview.textContent,/RAID mirroring duplicates data/);
  assert.match(preview.style.cssText,/width:min\(190px/);
  assert.equal(sent.length,0);
  events.get('keyup')(event('z',false));
  assert.equal(preview,null);
  events.get('keydown')(event('z',true));
  events.get('blur')();
  timers.shift()();
  assert.equal(preview,null);
});

test('both manifests and import routes are consistent',()=>{
  for(const variant of ['chrome','firefox']){
    const directory=path.join(root,variant);
    const manifest=JSON.parse(fs.readFileSync(path.join(directory,'manifest.json'),'utf8'));
    assert.equal(manifest.version,'0.9.12.15');
    assert.equal(manifest.commands['ask-question'],undefined);
    assert.ok(manifest.content_scripts[0].js.includes('offline-peek.js'));
    assert.ok(!fs.existsSync(path.join(directory,'offline-notes.js')));
    for(const script of manifest.content_scripts[0].js)assert.ok(fs.existsSync(path.join(directory,script)),script);
    const background=fs.readFileSync(path.join(directory,'background.js'),'utf8');
    assert.doesNotMatch(background,/offlineAnswerFromNotes/);
    assert.match(background,/quizpilot-online-shortcut/);
    const launch=fs.readFileSync(path.join(directory,'notes-launch.js'),'utf8');
    assert.match(launch,/browser\.windows\.create/);
    assert.doesNotMatch(launch,/browser\.tabs\.create/);
  }
});
