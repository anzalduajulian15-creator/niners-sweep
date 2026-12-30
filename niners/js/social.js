/* Niners Sweep · Friend challenges and the Question of the Day.
   A challenge is just a link: the score to beat is packed into the address (?c=...). No server, no accounts. */

/* ---------- friend challenges ---------- */
const CHAL_GAMES={
  blitz:{name:'Trivia Blitz',unit:'points',max:9999,go:'#trivia',beat:(mine,t)=>mine>t,line:s=>`${s} points`},
  gaunt:{name:'the Gauntlet',unit:'rounds',max:5,go:'#battle',beat:(mine,t)=>mine>t||(t===5&&mine===5),line:s=>s===5?'all 5 rounds':`round ${s} of 5`},
  kick:{name:'the Field Goal game',unit:'yards',max:80,go:'#kick',beat:(mine,t)=>mine>t,line:s=>`a ${s}-yard field goal`}
};
let CHAL=store.get('ninersChal',null);
const b64u={
  enc:o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
  dec:s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))))
};
function readChalLink(){
  const p=new URLSearchParams(location.search),raw=p.get('c');
  if(!raw)return;
  p.delete('c');
  try{history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:'')+location.hash)}catch(e){}
  let o;try{o=b64u.dec(raw.slice(0,400))}catch(e){return}
  if(!o||!CHAL_GAMES[o.g])return;
  const s=Math.round(Number(o.s));
  if(!(s>=0&&s<=CHAL_GAMES[o.g].max))return;
  const n=String(o.n||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,20)||'A friend';
  CHAL={g:o.g,s,n,at:Date.now(),done:false};store.set('ninersChal',CHAL);
  const G=CHAL_GAMES[o.g];
  modal(`${n} challenged you`,`Beat ${G.line(s)}`,`Your challenge is in ${G.name}. Beat it to win 150 gold and the Rivalry week trophy. It's waiting on your Today screen.`);
}
function chalLink(g,s){
  const u=new URL(location.href);u.hash='';u.search='';
  u.searchParams.set('c',b64u.enc({g,s,n:E2.name||''}));
  return u.toString();
}
async function sendChallenge(g,s,msgEl){
  const G=CHAL_GAMES[g],url=chalLink(g,s);
  const text=`I got ${G.line(s)} in ${G.name} on Niners Sweep. Think you can beat it?`;
  if(navigator.share){try{await navigator.share({text,url});msgEl.textContent='Challenge sent!';return}catch(e){if(e&&e.name==='AbortError')return}}
  copyText(text+' '+url,msgEl);
}
function chalCheck(g,mine){
  if(!CHAL||CHAL.done||CHAL.g!==g)return;
  const G=CHAL_GAMES[g];
  if(!G.beat(mine,CHAL.s))return;
  CHAL.done=true;store.set('ninersChal',CHAL);
  earn(150,120);unlock('rival');boom();
  modal('Challenge beaten!',`You beat ${CHAL.n}`,`${G.line(mine)} tops their ${G.line(CHAL.s)}. +150 gold. Send one back from the Today screen.`);
  if(typeof drawSocial==='function')drawSocial();
}
function chalDismiss(){CHAL=null;store.set('ninersChal',null);drawSocial()}

/* ---------- question of the day ---------- */
let QD=store.get('ninersQotd',{day:'',pick:null,streak:0,last:'',total:0});
function qotdIndex(day){let h=0;for(const ch of day)h=(h*31+ch.charCodeAt(0))>>>0;return h%BANK.length}
function qotdOrder(day){const o=[0,1,2,3];let h=qotdIndex(day+'x')+7;for(let i=3;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[o[i],o[j]]=[o[j],o[i]]}return o}
function qotdAnswer(k){
  const day=dayKey();if(QD.day===day)return;
  const right=k===0;
  const y=new Date();y.setDate(y.getDate()-1);
  QD.streak=right?(QD.last===dayKey(y)?QD.streak+1:1):0;
  if(right){QD.last=day;QD.total=(QD.total||0)+1}
  QD.day=day;QD.pick=k;store.set('ninersQotd',QD);
  if(right){sfx.heal();earn(50+Math.min(QD.streak-1,5)*10,40);if(QD.total>=7)unlock('qotd7')}else sfx.miss();
  drawSocial();
}

/* ---------- Today screen panels ---------- */
function drawSocial(){
  const box=$('social');if(!box)return;
  const day=dayKey(),qi=qotdIndex(day),[q,opts,why]=BANK[qi],answered=QD.day===day;
  let c='',h='';
  if(CHAL){
    const G=CHAL_GAMES[CHAL.g];
    c=`<div class="chal${CHAL.done?' won':''}"><div><small>${CHAL.done?'Challenge beaten':'Friend challenge'}</small><b class="cn"></b><span>${CHAL.done?'Nice. Send one back from any game\u2019s end screen.':`Beat ${esc(G.line(CHAL.s))} in ${esc(G.name)} · 150 gold`}</span></div><div class="cb">${CHAL.done?'':`<a class="btn" href="${G.go}">Play now</a>`}<button class="ghost" id="chalx">${CHAL.done?'Clear':'Skip it'}</button></div></div>`;
  }
  h+=`<div class="qotd"><div class="qh"><small>Question of the day</small>${QD.streak>1&&QD.last===day?`<span class="qs">${QD.streak}-day streak</span>`:''}</div><p class="qq2"></p><div class="qo">${qotdOrder(day).map(k=>`<button data-qd="${k}" class="${answered&&k===0?'ok':answered&&k===QD.pick&&k!==0?'no':''}" ${answered?'disabled':''}></button>`).join('')}</div><p class="qw" aria-live="polite">${answered?(QD.pick===0?'Right! ':'Not quite. ')+esc(why)+' New question tomorrow.':'Get it right for 50 gold, plus 10 more for each day in a row.'}</p></div>`;
  box.innerHTML=h;$('chalbox').innerHTML=c;$('chalbox').hidden=!c;
  if(CHAL)$('chalbox').querySelector('.cn').textContent=`${CHAL.n}${CHAL.done?'':' dares you'}`;
  box.querySelector('.qq2').textContent=q;
  box.querySelectorAll('[data-qd]').forEach(b=>b.textContent=opts[+b.dataset.qd]);
}
$('chalbox').onclick=$('social').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='chalx'){chalDismiss();return}
  if(b.dataset.qd!=null)qotdAnswer(+b.dataset.qd);
};
readChalLink();
drawSocial();
