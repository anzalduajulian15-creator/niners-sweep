/* Niners Sweep · Version number and on-device error log. Loaded first so it can catch errors in every other file.
   Errors stay on this device. They only leave it if the player taps "Report a problem" and chooses to submit the GitHub issue. */
const APP_VERSION='6.0.0';
const ERR_KEY='ninersErrs';
function logErr(msg,src,line){
  try{
    const list=JSON.parse(localStorage.getItem(ERR_KEY)||'[]');
    const file=String(src||'').split('/').pop().split('?')[0];
    list.push({m:String(msg||'Unknown error').slice(0,200),f:file.slice(0,40),l:line||0,t:new Date().toISOString().slice(0,16),v:APP_VERSION});
    localStorage.setItem(ERR_KEY,JSON.stringify(list.slice(-8)));
  }catch(e){}
}
addEventListener('error',e=>{if(e&&e.message)logErr(e.message,e.filename,e.lineno)});
addEventListener('unhandledrejection',e=>{const r=e&&e.reason;logErr('Promise: '+(r&&r.message||r),'',0)});
