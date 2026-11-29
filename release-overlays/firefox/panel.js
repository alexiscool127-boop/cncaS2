const status=document.querySelector("#status");
let shortcutWarning='';
document.querySelector("#version").textContent="v"+browser.runtime.getManifest().version;
function displayStudyMode(value){
  const mode=value==="offline"?"offline":"online";
  document.querySelector("#mode-label").textContent=mode==="offline"?"Offline":"Online";
  document.querySelector("#mode-dot").classList.toggle("offline",mode==="offline");
  document.querySelector("#mode-online").setAttribute("aria-pressed",String(mode==="online"));
  document.querySelector("#mode-offline").setAttribute("aria-pressed",String(mode==="offline"));
}
browser.storage.local.get("studyMode").then(saved=>displayStudyMode(saved.studyMode)).catch(()=>{});
browser.storage.onChanged.addListener((changes,area)=>{
  if(area==="local" && changes.studyMode)displayStudyMode(changes.studyMode.newValue);
});
for(const mode of ["online","offline"]){
  document.querySelector("#mode-"+mode).addEventListener("click",async()=>{
    try{await browser.storage.local.set({studyMode:mode});displayStudyMode(mode);}
    catch(error){status.textContent="Could not change mode: "+error.message;}
  });
}
function sizeForAnswer(){
  document.body.classList.remove("roomy");
  const overflow=["#written","#reason"].some(selector=>{
    const area=document.querySelector(selector);
    return area.clientHeight>0 && area.scrollHeight>area.clientHeight+1;
  });
  document.body.classList.toggle("roomy",overflow);
}
(async()=>{
  const [tab]=await browser.tabs.query({active:true,currentWindow:true});
  if(!tab)return;
  const port=browser.runtime.connect({name:"written-answer"});
  port.onMessage.addListener(state=>{
    document.querySelector("#reason").textContent=state.explanation || "";
    document.querySelector("#reason").hidden=true;
    document.querySelector("#explain").hidden=!state.explanation;
    document.querySelector("#result").hidden=true; // Notes setup only; no answer panel.
    document.querySelector("#subject").textContent=state.question || "";
    document.querySelector("#written").textContent=state.answer || "";
    status.textContent=state.status || shortcutWarning;
    sizeForAnswer();
  });
  port.postMessage({tabId:tab.id});
})();

const explain=document.querySelector("#explain");
explain.onclick=()=>{const reason=document.querySelector("#reason");reason.hidden=!reason.hidden;sizeForAnswer();};
document.addEventListener("keydown",event=>{
  if(event.key.toLowerCase()==="e" && !event.repeat && !explain.hidden && event.target.tagName!=="INPUT")explain.click();
});
