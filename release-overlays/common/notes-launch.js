// A toolbar popup closes during native file selection. Keep the import UI in
// a small, persistent extension-owned window, never in a new browser tab.
const openNotesLibrary=document.querySelector('#open-notes-library');
const popupNotesCount=document.querySelector('#notes-count');
const popupNotesFeedback=document.querySelector('#notes-feedback');

function updatePopupNotesCount(notes){
  const files=Array.isArray(notes)?notes:[];
  const sections=files.reduce((sum,item)=>sum+(Array.isArray(item.records)?item.records.length:0),0);
  popupNotesCount.textContent=files.length+' file'+(files.length===1?'':'s')+' · '+sections+' section'+(sections===1?'':'s');
}
browser.storage.local.get('userNotes').then(saved=>updatePopupNotesCount(saved.userNotes))
  .catch(error=>{popupNotesFeedback.textContent='Cannot read saved notes: '+error.message;});
browser.storage.onChanged.addListener((changes,area)=>{
  if(area==='local'&&changes.userNotes)updatePopupNotesCount(changes.userNotes.newValue);
});
openNotesLibrary.addEventListener('click',async()=>{
  openNotesLibrary.disabled=true;
  try{
    await browser.windows.create({
      url:browser.runtime.getURL('notes.html'),type:'popup',width:475,height:640
    });
  }catch(error){
    popupNotesFeedback.textContent='Could not open the notes library: '+error.message;
    openNotesLibrary.disabled=false;
  }
});
