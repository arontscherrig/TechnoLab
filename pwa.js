(()=>{
 const PAGE_VERSION='0.33';
 const $=id=>document.getElementById(id),tag=document.querySelector('.brand .byline small'),control=$('updateControl'),check=$('checkUpdate'),install=$('installUpdate'),dialog=$('updateDialog');
 if(!control||!dialog)return;
 let reg=null,checking=false,installing=false,activeVersion=null,waitingVersion=null,serial=0,observed=new WeakSet();
 function show(t){$('updateStatus').textContent=t}
 function label(t){if(tag)tag.textContent=t}
 function query(worker){return new Promise(resolve=>{if(!worker)return resolve(null);const ch=new MessageChannel();const timer=setTimeout(()=>{ch.port1.close();resolve(null)},1800);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};try{worker.postMessage({type:'VERSION_STATUS'},[ch.port2])}catch(e){clearTimeout(timer);ch.port1.close();resolve(null)}})}
 async function refresh(){
 const n=++serial;if(!reg)return;const [active,waiting]=await Promise.all([query(reg.active),query(reg.waiting)]);if(n!==serial)return;
 activeVersion=active?.version||null;waitingVersion=waiting?.version||null;
 $('offlineStatus').textContent='Offline cache: '+(active?.offlineReady?'ready · all files verified':reg.installing?'preparing':'not yet verified');
 const available=!!reg.waiting||!!activeVersion&&activeVersion!==PAGE_VERSION;
 install.disabled=installing||!available;control.textContent=available?'↑ Update ready':'Updates';
 label(available?'UPDATE READY':active?.offlineReady?'OFFLINE READY':reg.installing?'OFFLINE SETUP…':'OFFLINE NOT VERIFIED');
 if(available)show('Version '+(waitingVersion||activeVersion||'new')+' is ready. Install when you are finished playing.');
 else if(reg.installing)show('Downloading update…');
 else if(!checking&&!installing)show(activeVersion===PAGE_VERSION?'Version '+PAGE_VERSION+' · up to date.':'Version '+PAGE_VERSION+' · waiting for offline setup.');
 }
 function observe(){const w=reg?.installing;if(w&&!observed.has(w)){observed.add(w);w.addEventListener('statechange',()=>{refresh();if(w.state==='redundant'&&!reg.active)show('Offline setup failed. Try checking again online.')})}}
 async function checkNow(){
 if(!reg||checking||installing)return;checking=true;check.disabled=true;show('Checking for updates…');
 try{await reg.update();observe();checking=false;await refresh();if(!reg.waiting&&!reg.installing&&activeVersion===PAGE_VERSION)show('Version '+PAGE_VERSION+' · no newer version found.')}
 catch(e){checking=false;await refresh();show('Could not check online. Your current offline version is unchanged.')}
 finally{checking=false;check.disabled=false}
 }
 control.onclick=()=>{if(!dialog.open)dialog.showModal();if(reg)checkNow()};
 $('closeUpdate').onclick=()=>dialog.close();check.onclick=checkNow;
 install.onclick=async()=>{
 if(installing||!reg)return;
 if(window.technoLabUpdateSafe&&!window.technoLabUpdateSafe()){show('Stop playback and finish or discard the current take first.');return}
 if(!confirm('Reload TechnoLab? Export your project first; unsaved changes will be lost.'))return;
 installing=true;install.disabled=true;check.disabled=true;show('Installing update…');
 if(reg.waiting){
 const target=reg.waiting;
 let done=false;const reload=()=>{if(done)return;done=true;location.reload()};
 const onState=()=>{if(target.state==='activated')reload()};
 target.addEventListener('statechange',onState);
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(navigator.serviceWorker.controller===target||target.state==='activated')reload()},{once:true});
 target.postMessage({type:'ACTIVATE_UPDATE'});onState();
 setTimeout(()=>{if(!done){installing=false;check.disabled=false;install.disabled=false;show('Activation is taking longer than expected. Close all TechnoLab windows and reopen, or retry.')}},15000);
 }else if(activeVersion&&activeVersion!==PAGE_VERSION){location.reload()}else{installing=false;check.disabled=false;refresh()}
 };
 if(!('serviceWorker' in navigator)||!window.isSecureContext){label('LOCAL MODE');show('Updates require HTTPS and service worker support.');check.disabled=true;return}
 label('OFFLINE SETUP…');
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async r=>{
 reg=r;reg.addEventListener('updatefound',()=>{observe();refresh()});observe();
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!installing)refresh()});
 window.addEventListener('online',checkNow);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkNow()});
 await refresh();checkNow();
 }).catch(()=>{label('OFFLINE SETUP FAILED');show('Could not register offline updates. Reopen online and try again.');check.disabled=true});
})();
