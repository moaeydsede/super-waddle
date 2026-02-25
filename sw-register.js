let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",(e)=>{
  e.preventDefault();
  deferredPrompt=e;
  const b=document.getElementById("btnInstall");
  if(b){
    b.disabled=false;
    b.onclick=async()=>{
      if(!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt=null;
      b.disabled=true;
    };
  }
});

if("serviceWorker" in navigator){
  window.addEventListener("load",()=>{
    // One service worker for both: OneSignal Push + Offline Cache
    navigator.serviceWorker.register("./OneSignalSDKWorker.js").catch(()=>{});
  });
}
