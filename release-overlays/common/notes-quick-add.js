// Fast note entry directly inside the toolbar popup; no file picker or new tab.
document.querySelector('#save-quick-notes').addEventListener('click',async()=>{
  const input=document.querySelector('#quick-notes');
  const feedback=document.querySelector('#notes-feedback');
  const text=input.value.trim();
  if(text.length<15){feedback.textContent='Paste at least 15 characters of notes.';return;}
  if(text.length>50000){feedback.textContent='Pasted note is too long (50,000 characters maximum).';return;}
  try{
    const stored=await browser.storage.local.get('userNotes');
    const notes=Array.isArray(stored.userNotes)?stored.userNotes:[];
    if(notes.length>=50)throw Error('The library has reached its 50-note limit.');
    const total=notes.reduce((sum,item)=>sum+(item.records||[]).reduce((part,record)=>part+(record.text?.length||0),0),0);
    if(total+text.length>1600000)throw Error('Your notes library is full.');
    const records=[];
    for(let start=0;start<text.length;start+=1400){
      records.push({title:'Pasted note',section:'part '+(records.length+1),text:text.slice(start,start+1400)});
    }
    notes.push({id:crypto.randomUUID(),name:'Pasted note '+new Date().toLocaleString(),records,importedAt:Date.now()});
    await browser.storage.local.set({userNotes:notes});
    input.value='';feedback.textContent='Note saved locally.';
  }catch(error){feedback.textContent='Could not save: '+error.message;}
});
