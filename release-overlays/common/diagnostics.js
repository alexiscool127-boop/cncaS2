const api=globalThis.browser||globalThis.chrome;
const results=document.getElementById('results');
const feedback=document.getElementById('feedback');
let lastReport=[];
function add(label,status,detail){lastReport.push({label,status,detail});const box=document.createElement('div');box.className='item '+status;const dot=document.createElement('span');dot.className='dot';const text=document.createElement('div');const title=document.createElement('strong');title.textContent=label;const body=document.createElement('p');body.textContent=detail;text.append(title,body);box.append(dot,text);results.append(box);}
async function run(){
  results.replaceChildren();lastReport=[];feedback.textContent='Checking…';
  try{const m=api.runtime.getManifest();add('Extension version','pass',m.name+' · '+m.version+' · Manifest V'+m.manifest_version);}catch{add('Extension version','fail','Could not read the extension manifest.');}
  try{
    const saved=await api.storage.local.get(['studyMode','userNotes']);
    const mode=saved.studyMode==='offline'?'Offline notes':'Online AI';
    const packs=Array.isArray(saved.userNotes)?saved.userNotes.length:0;
    add('Answer mode','pass',mode+' selected.');
    add('Imported notes',packs?'pass':'warn',packs+' pack'+(packs===1?'':'s')+' stored locally. Offline needs relevant notes.');
  }catch{add('Local notes storage','fail','Could not read the local storage status.');}
  try{
    const commands=await api.commands.getAll();
    add('Question shortcut','pass','Alt+Z is handled on Moodle quiz pages (hold for offline notes).');
    for(const [name,label] of [['switch-mode','Switch modes']]){
      const shortcut=commands.find(c=>c.name===name)?.shortcut;
      add(label,shortcut?'pass':'warn',shortcut||'No shortcut currently assigned. Check the browser extension-shortcuts settings.');
    }
  }catch{add('Keyboard shortcuts','warn','Could not query the browser shortcut assignments.');}
  try{
    const allowed=await api.permissions.contains({permissions:['activeTab','storage']});
    add('Required permissions',allowed?'pass':'warn',allowed?'Active tab and storage permissions are present.':'A required permission may be missing.');
  }catch{add('Required permissions','warn','Permission status could not be checked.');}
  add('Browser network signal',navigator.onLine?'pass':'warn',navigator.onLine?'Browser reports an online connection; AI service health is not verified.':'Browser reports offline. Local notes can still work.');
  try{
    const notes=[{title:'Synthetic test note',section:'RAID',text:'RAID mirroring keeps two identical copies of data on different disks. This helps tolerate a disk failure.'}];
    const index=MoodleNotesMatcher.build(notes);
    const match=MoodleNotesMatcher.search(index,'How does RAID mirroring keep identical copies of data?',[],3);
    const refusal=MoodleNotesMatcher.search(index,'How do photosynthesis chloroplast pigments absorb sunlight?',[],3);
    const passed=match.length===1 && match[0].text.includes('identical copies') && !refusal.length;
    add('Offline passage self-test',passed?'pass':'fail',passed?'Relevant passage retrieved; unrelated question refused. No answer selection is used.':'Local passage retrieval failed a synthetic example.');
  }catch{add('Offline engine self-test','fail','The local matching test could not run. No quiz content was used.');}
  add('Question format support','warn','Best tested: text-based single/multiple choice and basic text answers. Image, drag-and-drop, and multi-blank layouts are not validated.');
  feedback.textContent='Checks complete. No question text or imported note contents were read.';
}
document.getElementById('run').addEventListener('click',run);
document.getElementById('copy').addEventListener('click',async()=>{
  const text=['Moodle Solver AI diagnostics',...lastReport.map(r=>`${r.label}: ${r.status} — ${r.detail}`)].join('\n');
  try{await navigator.clipboard.writeText(text);feedback.textContent='Safe diagnostics copied.';}
  catch{feedback.textContent='Clipboard unavailable. You can copy the visible results manually.';}
});
run();
