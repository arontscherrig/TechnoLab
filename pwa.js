(()=>{
 const tag=document.querySelector('.brand .byline small');
 const show=(text,title)=>{if(tag){tag.textContent=text;tag.title=title;}};
 if(!('serviceWorker' in navigator)||!window.isSecureContext){show('LOCAL MODE','For installation and offline caching, open via HTTPS.');return;}
 show('OFFLINE SETUP…','Downloading all built-in sounds for offline use.');
 navigator.serviceWorker.register('./sw.js').then(async reg=>{
 const ready=await navigator.serviceWorker.ready;
 show('OFFLINE READY','All built-in sounds are cached. Export your projects separately.');
 const update=()=>{if(reg.waiting)show('UPDATE READY','Close all TechnoLab windows and reopen to activate the update. Export your project first.');};
 reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',update);});update();
 if(reg.installing)reg.installing.addEventListener('statechange',()=>{if(reg.installing?.state==='redundant')show('OFFLINE SETUP FAILED','Reload online and try again.');});
 }).catch(()=>show('OFFLINE SETUP FAILED','Reload online and try again.'));
})();
