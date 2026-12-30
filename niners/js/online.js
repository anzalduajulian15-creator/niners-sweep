/* Niners Sweep · Online features: leaderboards, Pick'em standings, progress sync and device linking.
   Talks to the project's Supabase database through a handful of checked functions (see supabase/ in the repo).
   Nothing goes online until the player picks a leaderboard name or turns on sync. */
const NET={url:'https://lyiucxdcyghdknipodfr.supabase.co/rest/v1/rpc/',key:'sb_publishable__Yawa_8o7Ljj54KgSTlYHQ_Cd2gk0Cu'};
const ON=Object.assign({name:null,sync:false,syncAt:null,syncHash:'',out:{},pk:null},store.get('ninersOnline',{}));
const saveOn=()=>store.set('ninersOnline',ON);
const NO_SYNC=/^niners(Errs|Online|Dev)$/;

function devKey(){
  let k=store.get('ninersDev',null);
  if(!k){const a=new Uint8Array(32);crypto.getRandomValues(a);k=[...a].map(b=>b.toString(16).padStart(2,'0')).join('');store.set('ninersDev',k)}
  return k;
}
async function rpc(fn,body,ms=8000){
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),ms);
  try{
    const r=await fetch(NET.url+fn,{method:'POST',headers:{apikey:NET.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
    const j=await r.json().catch(()=>null);
    if(!r.ok){const e=new Error((j&&j.message)||'Server error');e.server=true;throw e}
    return j;
  }catch(e){if(!e.server){const n=new Error("Can't reach the leaderboard right now. Check your connection.");n.offline=true;throw n}throw e}
  finally{clearTimeout(t)}
}

/* ---------- scores ---------- */
const BOARD_GAMES={blitz:['Trivia Blitz','points'],gaunt:['Gauntlet','rounds'],kick:['Field goals','yards'],pickem:["Pick'em",'record']};
function onlineScore(g,s){
  s=Math.round(s);if(!(s>0))return;
  if(!ON.out[g]||s>ON.out[g])ON.out[g]=s;saveOn();
  if(ON.name)flushScores();
}
let flushing=false,flushT=0;
async function flushScores(){
  if(flushing||!ON.name)return;flushing=true;clearTimeout(flushT);
  try{
    for(const g of Object.keys(ON.out)){
      try{await rpc('ns_submit',{p_secret:devKey(),p_game:g,p_score:ON.out[g]});delete ON.out[g];saveOn();BRD.cache={}}
      catch(e){
        if(/Too fast/.test(e.message)){flushT=setTimeout(flushScores,16000);break}
        if(e.offline)break;
        delete ON.out[g];saveOn();logErr('Score rejected: '+e.message,'online.js',0);
      }
    }
  }finally{flushing=false}
}
function onlinePickem(){
  if(!ON.name)return;const w=E2.pkW||0,l=E2.pkL||0,k=w+'-'+l;
  if(ON.pk===k||w+l===0)return;
  rpc('ns_pickem',{p_secret:devKey(),p_w:w,p_l:l}).then(()=>{ON.pk=k;saveOn()}).catch(()=>{});
}

/* ---------- leaderboards screen ---------- */
const BRD={game:'blitz',period:'week',cache:{},busy:false};
async function loadBoard(force){
  const box=$('brdlist');if(!box)return;
  const key=BRD.game+BRD.period,hit=BRD.cache[key];
  if(hit&&!force&&Date.now()-hit.at<60000){drawBoard(hit.d);return}
  box.innerHTML='<p class="bnote">Loading…</p>';
  try{
    const sec=ON.name?devKey():null;
    const d=BRD.game==='pickem'?await rpc('ns_pickem_board',{p_secret:sec}):await rpc('ns_board',{p_game:BRD.game,p_period:BRD.period,p_secret:sec});
    BRD.cache[key]={d,at:Date.now()};drawBoard(d);
  }catch(e){box.innerHTML=`<p class="bnote">${esc(e.message)}</p>`}
}
function fmtScore(g,x){return g==='pickem'?`${x.w}–${x.l}`:g==='gaunt'?(x.s===5?'All 5':`Round ${x.s}`):g==='kick'?`${x.s} yd`:`${x.s}`}
function drawBoard(d){
  const g=BRD.game,box=$('brdlist');
  const rows=d.top.map(x=>`<li class="${x.me?'me':''}${x.r<=3?' t'+x.r:''}"><span class="br">${x.r}</span><span class="bn"></span><b>${esc(fmtScore(g,x))}</b></li>`).join('');
  const mine=d.me&&!d.top.some(x=>x.me)?`<li class="me"><span class="br">${d.me.r}</span><span class="bn">You</span><b>${esc(fmtScore(g,d.me))}</b></li>`:'';
  box.innerHTML=d.top.length?`<ol class="brd">${rows}${mine}</ol><p class="bnote">${d.count} fan${d.count===1?'':'s'} on this board.${ON.name&&!d.me?' Play to get on it.':''}</p>`:`<p class="bnote">No scores yet${BRD.period==='week'&&g!=='pickem'?' this week':''}. Be the first.</p>`;
  box.querySelectorAll('.bn').forEach((el,i)=>{if(d.top[i])el.textContent=d.top[i].n+(d.top[i].me?' (you)':'')});
}
function drawBoards(){
  const s=$('boards');if(!s)return;
  document.querySelectorAll('#brdgame button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===BRD.game));
  document.querySelectorAll('#brdper button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===BRD.period));
  $('brdper').hidden=BRD.game==='pickem';
  $('brdsub').textContent=BRD.game==='pickem'?'Most correct picks this season.':BRD.period==='week'?'Best scores this week. Resets Monday at midnight Eastern.':'Best scores of all time.';
  const pend=Object.keys(ON.out).length;
  $('brdme').innerHTML=ON.name
    ?`<p>You're on the boards as <b class="gold" id="brdnm"></b>. <button class="linkbtn" id="brdren">Change name</button>${pend?` · ${pend} score${pend>1?'s':''} waiting to upload`:''}</p>`
    :`<p><b>Join the leaderboards.</b> Pick a name to show next to your scores. Your scores only go online once you do${pend?`, and your best ${pend>1?'scores':'score'} so far will upload right away`:''}.</p>`;
  if(ON.name)$('brdnm').textContent=ON.name;
  $('brdform').hidden=!!ON.name&&!BRD.renaming;
  if(!$('brdname').value)$('brdname').value=ON.name||E2.name||'';
  loadBoard();
}
async function setBoardName(){
  const n=$('brdname').value.trim();$('brdmsg').textContent='Saving…';
  try{
    const r=await rpc('ns_set_name',{p_secret:devKey(),p_name:n});
    ON.name=r.name;saveOn();BRD.renaming=false;E2.name=r.name;saveE();drawPill();if($('fanname'))$('fanname').value=r.name;
    $('brdmsg').textContent='';BRD.cache={};await flushScores();onlinePickem();drawBoards();
  }catch(e){$('brdmsg').textContent=e.message}
}
$('boards').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.g){BRD.game=b.dataset.g;drawBoards()}
  else if(b.dataset.p){BRD.period=b.dataset.p;drawBoards()}
  else if(b.id==='brdgo')setBoardName();
  else if(b.id==='brdren'){BRD.renaming=true;$('brdname').value=ON.name;drawBoards();$('brdname').focus()}
  else if(b.id==='brdre')loadBoard(true);
};
$('brdname').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();setBoardName()}};

/* ---------- progress sync ---------- */
function snapshot(){
  const d={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^niners/.test(k)&&!NO_SYNC.test(k))d[k]=localStorage.getItem(k)}}catch(e){}
  return d;
}
function hashOf(o){const s=JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+s.length}
function applyData(d,at){
  try{
    for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(/^niners/.test(k)&&!NO_SYNC.test(k))localStorage.removeItem(k)}
    for(const[k,v]of Object.entries(d||{}))if(/^niners/.test(k)&&!NO_SYNC.test(k)&&typeof v==='string')localStorage.setItem(k,v);
  }catch(e){}
  ON.syncAt=at;ON.syncHash=hashOf(snapshot());saveOn();
  setTimeout(()=>location.reload(),300);
}
let pushing=false;
async function pushSync(){
  if(!ON.sync||pushing)return;const d=snapshot(),h=hashOf(d);if(h===ON.syncHash)return;
  pushing=true;try{const r=await rpc('ns_save_progress',{p_secret:devKey(),p_data:d});ON.syncAt=r.at;ON.syncHash=h;saveOn();drawSyncUI()}catch(e){}finally{pushing=false}
}
async function pullSync(){
  if(!ON.sync)return;
  try{
    const r=await rpc('ns_load_progress',{p_secret:devKey()});
    if(r.name&&r.name!==ON.name){ON.name=r.name;saveOn()}
    const localChanged=hashOf(snapshot())!==ON.syncHash;
    if(r.data&&r.at&&(!ON.syncAt||Date.parse(r.at)>Date.parse(ON.syncAt))&&hashOf(r.data)!==hashOf(snapshot())){
      if(!localChanged||!ON.syncAt){applyData(r.data,r.at);return}
      // both sides changed since the last sync: keep whichever has more XP, so nobody loses a long session
      const xp=s=>{try{return JSON.parse(s.ninersEco||'{}').xp||0}catch(e){return 0}};
      if(xp(r.data)>xp(snapshot())){applyData(r.data,r.at);return}
    }
    pushSync();
  }catch(e){}
}
setInterval(pushSync,45000);
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();pushSync()}else if(Date.now()-hiddenAt>120000)pullSync()});

function drawSyncUI(){
  const box=$('syncbox');if(!box)return;
  const when=ON.syncAt?new Date(ON.syncAt).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
  $('s_sync').setAttribute('aria-checked',ON.sync);
  $('syncstat').textContent=ON.sync?(when?`On · last synced ${when}`:'On'):'Off. Your progress stays on this device.';
  $('linkrow').hidden=!ON.sync;
}
async function enableSync(){
  $('syncmsg').textContent='Checking…';
  try{
    const r=await rpc('ns_load_progress',{p_secret:devKey()});
    ON.sync=true;saveOn();
    if(r.data&&hashOf(r.data)!==hashOf(snapshot())){
      $('syncmsg').innerHTML='There\u2019s already saved progress online for this device. <button class="linkbtn" id="syncuse">Use the online copy</button> or <button class="linkbtn" id="synckeep">keep this device\u2019s</button>';
      return;
    }
    $('syncmsg').textContent='Sync is on.';ON.syncHash='';await pushSync();drawSyncUI();
  }catch(e){$('syncmsg').textContent=e.message}
}
$('syncbox').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='s_sync'){if(ON.sync){ON.sync=false;saveOn();$('syncmsg').textContent='Sync is off. Your online copy stays until you turn sync back on.';drawSyncUI()}else enableSync()}
  else if(b.id==='syncuse'){const r=await rpc('ns_load_progress',{p_secret:devKey()}).catch(()=>null);if(r&&r.data)applyData(r.data,r.at)}
  else if(b.id==='synckeep'){ON.syncHash='';await pushSync();$('syncmsg').textContent='Sync is on. This device\u2019s progress is saved online.';drawSyncUI()}
  else if(b.id==='linkget'){
    $('linkmsg').textContent='Getting a code…';
    try{await pushSync();const r=await rpc('ns_link_create',{p_secret:devKey()});$('linkmsg').innerHTML=`On your other device, open Settings, tap <b>Enter a code</b> and type <b class="lcode">${esc(r.code)}</b>. It works for 10 minutes.`}
    catch(e){$('linkmsg').textContent=e.message}
  }
  else if(b.id==='linkuse'){
    const c=$('linkin').value.trim();if(c.length<6){$('linkmsg').textContent='Codes are 6 letters and numbers.';return}
    $('linkmsg').textContent='Linking…';
    try{const r=await rpc('ns_link_claim',{p_secret:devKey(),p_code:c});ON.sync=true;ON.name=r.name||null;saveOn();$('linkmsg').textContent='Linked! Loading your progress…';if(r.data)applyData(r.data,r.at);else setTimeout(()=>location.reload(),600)}
    catch(e){$('linkmsg').textContent=e.message}
  }
};
$('linkin2').onclick=()=>{$('linkenter').hidden=!$('linkenter').hidden;if(!$('linkenter').hidden)$('linkin').focus()};

drawSyncUI();
if(ON.sync)pullSync();
if(ON.name&&Object.keys(ON.out).length)setTimeout(flushScores,3000);
