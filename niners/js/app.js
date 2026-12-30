/* Niners Sweep · Screens and router, home dashboard, install prompt, settings, reset and startup. */
/* ---------- app screens + router ---------- */
const SCREENS={home:['scores','dash','summary'],gameday:['gameday','season'],play:['playbar','battle','kick','trivia'],rewards:['rewards','boards','trophies'],more:['morebar','highlights','players','teams','history','help','settings','legal']};
const SUBS={play:['battle','kick','trivia'],more:['highlights','players','teams','history','help','settings','legal']};
const ALIAS={scores:['home'],season:['gameday',null,'season'],trophies:['rewards',null,'trophies'],boards:['rewards',null,'boards'],leaderboards:['rewards',null,'boards'],terms:['more','legal','terms'],privacy:['more','legal','privacy'],license:['more','legal','license'],credits:['more','legal','credits']};
const sub={play:store.get('ninersPlaySub','battle'),more:'highlights'};
let curScr='';
function parseHash(){
  const h=(location.hash||'').slice(1);
  if(!h)return['home'];
  if(SCREENS[h])return[h];
  if(ALIAS[h])return ALIAS[h];
  for(const[k,v]of Object.entries(SUBS))if(v.includes(h))return[k,h];
  if(h==='content')return[curScr||'home'];
  return['home'];
}
function route(){
  const[scr,sb,anchor]=parseHash();
  if(sb)sub[scr]=sb;
  if(scr==='play')store.set('ninersPlaySub',sub.play);
  const all=new Set(Object.values(SCREENS).flat());
  for(const id of all){const el=$(id);if(!el)continue;
    let show=SCREENS[scr].includes(id);
    if(show&&SUBS[scr]&&SUBS[scr].includes(id))show=id===sub[scr];
    el.hidden=!show;}
  document.querySelectorAll('[data-t]').forEach(a=>{if(a.dataset.t===scr)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  document.querySelectorAll('.subbar a').forEach(a=>a.setAttribute('aria-current',a.dataset.s===sub[scr]));
  if(scr==='play'&&sub.play!=='trivia'&&typeof BL!=='undefined'&&BL.on)blEnd();
  const changed=scr!==curScr;curScr=scr;
  if(scr==='home')drawDash();
  if(scr==='rewards'&&typeof drawBoards==='function')drawBoards();
  if(scr==='gameday'&&GD.tried&&Date.now()-(GD.at||0)>60000)loadGD();
  requestAnimationFrame(()=>{
    const tgt=anchor&&$(anchor);
    if(tgt)tgt.scrollIntoView({block:'start'});else window.scrollTo(0,0);
    const first=tgt||document.querySelector(`#${SUBS[scr]?sub[scr]:SCREENS[scr][0]} h2, #${SCREENS[scr][0]} h1`);
    if(first&&changed){if(!first.hasAttribute('tabindex'))first.setAttribute('tabindex','-1');first.focus({preventScroll:true})}
  });
}
addEventListener('hashchange',route);

/* ---------- home dashboard ---------- */
function drawDash(){
  const cards=[];
  const nx=GD.ok?GD.sched.find(x=>x.state==='in')||GD.sched.find(x=>x.state==='pre'):null;
  if(nx&&nx.state==='in')cards.push(['hot','Live now',`${nx.teams[0].ab} ${nx.teams[0].sc} · ${nx.teams[1].ab} ${nx.teams[1].sc}`,nx.detail,'#gameday','Watch it live']);
  else{const n=nx||FALLBACK.next,ms=Date.parse(n.date)-Date.now(),d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24;
    cards.push(['','Next game',nx?`${nx.teams[0].nm} at ${nx.teams[1].nm}`:'Eagles at 49ers',ms>0?`Kickoff in ${d?d+'d ':''}${h}h`:'Kickoff soon','#gameday','Game Day'])}
  const spinOk=E2.spunDay!==dayKey();
  cards.push([spinOk?'hot':'','Daily spin',spinOk?'Your free spin is ready':'Spun today','Prizes up to 250 gold','#rewards',spinOk?'Spin now':'Back tomorrow']);
  ensureDaily();const tc=todays(),dn=tc.filter(c=>E2.daily.paid[c.id]).length,nextC=tc.find(c=>!E2.daily.paid[c.id]);
  cards.push([dn<3?'':'','Challenges',`${dn} of 3 done`,nextC?nextC.t:'All done today. New ones at midnight.','#rewards',nextC?'75 gold each':'Nice work']);
  const open=GD.ok?pickGames().filter(g=>g.state==='pre'&&!(E2.picks[g.id]&&E2.picks[g.id].t)).length:0;
  cards.push([open?'hot':'',"Pick'em",open?`${open} game${open>1?'s':''} to pick`:`Record ${E2.pkW}–${E2.pkL}`,open?'Pay 150 gold each if right':'Check back before the next kickoff','#gameday',open?'Make picks':'Game Day']);
  if(typeof ON!=='undefined')cards.push([ON.name?'':'hot','Leaderboards',ON.name?'See where you rank':'Join the boards',ON.name?'Weekly boards reset Monday':'Pick a name to post your scores','#boards',ON.name?'View boards':'Join']);
  const v=lvInfo(E2.xp);
  cards.push(['','Your level',`Level ${v.L} · ${v.title}`,`${v.need-v.into} XP to level ${v.L+1}`,'#play','Play to level up']);
  const hr=new Date().getHours();$('dashh').textContent=`${hr<12?'Good morning':hr<18?'Good afternoon':'Good evening'}${E2.name?', '+E2.name:''}. Here's today.`;
  $('dgrid').innerHTML=cards.map(([c,k,b,s,href,cta])=>`<a class="dc ${c}" href="${href}"><small>${esc(k)}</small><b>${esc(b)}</b><span>${esc(s)}</span><em>${esc(cta)} →</em></a>`).join('');
}
setInterval(()=>{if(curScr==='home')drawDash()},30000);

/* install prompt */
let deferredInstall=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function drawInstall(){
  if(standalone||store.get('ninersInstallX',0)){$('inst').hidden=true;return}
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)&&!/CriOS|FxiOS/.test(navigator.userAgent);
  if(deferredInstall){$('insttxt').innerHTML='<b>Install Niners Sweep</b> for a full-screen app with its own icon that works offline.';$('instbtn').hidden=false;$('inst').hidden=false}
  else if(ios){$('insttxt').innerHTML='<b>Add to your Home Screen:</b> tap the Share button in Safari, then Add to Home Screen. It opens full screen and works offline.';$('instbtn').hidden=true;$('inst').hidden=false}
  else $('inst').hidden=true;
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;drawInstall()});
$('instbtn').onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();try{await deferredInstall.userChoice}catch(e){}deferredInstall=null;drawInstall()};
$('instx').onclick=()=>{store.set('ninersInstallX',1);drawInstall()};

/* offline banner */
function drawOnline(){$('offline').hidden=navigator.onLine!==false}
addEventListener('online',()=>{drawOnline();loadGD()});addEventListener('offline',drawOnline);

/* ---------- settings ---------- */
const SET=Object.assign({rm:false,big:false},store.get('ninersSettings',{}));
function applySettings(){
  document.documentElement.classList.toggle('rm',SET.rm);document.documentElement.classList.toggle('big',SET.big);
  RM=SET.rm||matchMedia('(prefers-reduced-motion:reduce)').matches;
  $('s_rm').setAttribute('aria-checked',SET.rm);$('s_big').setAttribute('aria-checked',SET.big);$('s_snd').setAttribute('aria-checked',soundOn);
}
$('s_rm').onclick=()=>{SET.rm=!SET.rm;store.set('ninersSettings',SET);applySettings()};
$('s_big').onclick=()=>{SET.big=!SET.big;store.set('ninersSettings',SET);applySettings()};
$('s_snd').onclick=()=>{$('snd').click();applySettings()};
$('snd').addEventListener('click',()=>setTimeout(applySettings,0));
$('s_intro').onclick=()=>{try{localStorage.removeItem('ninersIntro')}catch(e){}$('s_intro').textContent='It will show next visit'};
const BK_PREFIX='NSv1:';
$('bkmake').onclick=()=>{
  const data={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^niners/.test(k)&&!/^niners(Errs|Dev|Online)$/.test(k))data[k]=localStorage.getItem(k)}}catch(e){}
  $('bktext').value=BK_PREFIX+btoa(unescape(encodeURIComponent(JSON.stringify(data))));$('bkmsg').textContent='Backup code created. Copy it and keep it somewhere safe.';
};
$('bkcopy').onclick=()=>{if(!$('bktext').value)$('bkmake').click();copyText($('bktext').value,$('bkmsg'))};
$('bkload').onclick=()=>{
  const v=$('bktext').value.trim();
  try{
    if(!v.startsWith(BK_PREFIX))throw 0;
    const data=JSON.parse(decodeURIComponent(escape(atob(v.slice(BK_PREFIX.length)))));
    const keys=Object.keys(data).filter(k=>/^niners/.test(k)&&typeof data[k]==='string');if(!keys.length)throw 0;
    keys.forEach(k=>JSON.parse(data[k]));
    for(const k of keys)localStorage.setItem(k,data[k]);
    $('bkmsg').textContent='Progress restored. Reloading...';setTimeout(()=>location.reload(),700);
  }catch(e){$('bkmsg').textContent="That code doesn't look right. Paste the whole code, starting with NSv1:"}
};

/* ---------- reset progress ---------- */
let wipeArmed=0;
$('wipe').onclick=()=>{
  if(!wipeArmed){wipeArmed=1;$('wipe').textContent='Tap again to erase';setTimeout(()=>{wipeArmed=0;$('wipe').textContent='Reset'},4000);return}
  ['ninersTrophies','ninersBattle','ninersQuizBest','ninersFG','ninersWatched','ninersSeen','ninersEco','ninersGaunt','ninersBlitzBest','ninersChal','ninersQotd','ninersLivePick','ninersErrs','ninersOnline','ninersDev'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
  got={};drawTro();B.wins=B.losses=0;K.best=0;Q.best=0;watched[0]=watched[1]=0;seen.clear();render();kHud();
  wipeArmed=0;$('wipe').textContent='Progress erased';setTimeout(()=>location.reload(),600);
};

/* ---------- keep game state across page updates ---------- */
const hot=window.claude?.hot;
hot?.snapshot(()=>({b:{max:B.max,mode:B.mode,round:B.round,hp:B.hp,def:B.def,stun:B.stun,noise:B.noise,hype:B.hype,over:B.over,log:B.log},q:{set:Q.set,i:Q.i,score:Q.score,picked:Q.picked,streak:Q.streak}}));
const boot=d=>{
  if(d&&d.b){Object.assign(B,d.b);B.busy=false}
  if(d&&d.q&&Array.isArray(d.q.set)&&d.q.set.every(i=>BANK[i]))Object.assign(Q,d.q);
  showBanner();render();drawQuiz();
};
hot?.ready?hot.ready(boot):boot(hot?.data);
checkDay();drawPill();drawStreak();drawChal();drawSpin();drawShop();applyLook();grantPass(true);drawGD();loadGD();
applySettings();drawOnline();drawInstall();route();

/* ---------- report a problem ---------- */
function bugDetails(){
  let errs=[];try{errs=JSON.parse(localStorage.getItem(ERR_KEY)||'[]')}catch(e){}
  const mode=matchMedia('(display-mode: standalone)').matches||navigator.standalone?'home-screen app':'browser';
  return `**What happened?**\n(Describe the problem and what you were doing.)\n\n---\nApp: Niners Sweep v${APP_VERSION}\nScreen: ${curScr||'home'}${sub[curScr]?' / '+sub[curScr]:''}\nRunning as: ${mode}\nBrowser: ${navigator.userAgent}\nWindow: ${innerWidth}x${innerHeight}\nRecent errors: ${errs.length?'\n'+errs.map(x=>`- ${x.t} v${x.v} ${x.f}:${x.l} ${x.m}`).join('\n'):'none'}`;
}
$('appver').textContent='Version '+APP_VERSION;
$('s_bug').onclick=()=>{
  const u='https://github.com/anzalduajulian15-creator/niners-sweep/issues/new?labels=bug&title='+encodeURIComponent('Problem: ')+'&body='+encodeURIComponent(bugDetails());
  window.open(u,'_blank','noopener');$('bugmsg').textContent='Opened GitHub in a new tab. You need a free GitHub account to submit.';
};
$('s_bugcopy').onclick=()=>copyText(bugDetails(),$('bugmsg'));
