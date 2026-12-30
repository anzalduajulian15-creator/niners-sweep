/* Niners Sweep · Game Day: live ESPN scores, league ticker, season sync, standings and Pick'em. */
/* ---------- game day: live scores, league, pick'em ---------- */
const API='https://site.api.espn.com/apis/site/v2/sports/football/nfl/';
const FALLBACK={last:{name:'49ers at Chiefs',date:'2026-12-27T21:25Z',teams:[['SF','49ers',9,false],['KC','Chiefs',20,true]],detail:'Final'},next:{id:'fb-phi',name:'Eagles at 49ers',date:'2027-01-03T21:25Z',teams:[['PHI','Eagles'],['SF','49ers']],venue:"Levi's Stadium"}};
let GD={sched:null,board:null,ok:false,tried:false},gdTimer=0;
const scoreOf=c=>c.score==null?'':typeof c.score==='object'?(c.score.displayValue??c.score.value??''):c.score;
function evInfo(e){
  const cp=e.competitions[0],st=cp.status||e.status||{},ty=st.type||{};
  const cs=cp.competitors.slice().sort((a,b)=>a.homeAway==='away'?-1:1);
  return{id:e.id,date:e.date,tbd:!!(st.isTBDFlex||/TBD/.test(ty.shortDetail||'')),state:ty.state||(ty.completed?'post':'pre'),done:!!ty.completed,detail:ty.shortDetail||ty.detail||'',
    teams:cs.map(c=>({ab:c.team.abbreviation,nm:c.team.shortDisplayName||c.team.name||c.team.abbreviation,sc:scoreOf(c),win:!!c.winner,home:c.homeAway==='home'})),
    venue:cp.venue&&cp.venue.fullName,tv:(cp.broadcasts&&cp.broadcasts[0]&&(cp.broadcasts[0].names||[])[0])||(cp.broadcasts&&cp.broadcasts[0]&&cp.broadcasts[0].media&&cp.broadcasts[0].media.shortName)||''};
}
const fmtDate=(d,tbd)=>tbd?new Date(d).toLocaleDateString([], {weekday:'short',month:'short',day:'numeric',timeZone:'America/New_York'})+' · time TBD':new Date(d).toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
async function loadGD(){
  try{
    const [s,b]=await Promise.all([fetch(API+'teams/sf/schedule').then(r=>r.ok?r.json():Promise.reject()),fetch(API+'scoreboard').then(r=>r.ok?r.json():Promise.reject())]);
    GD.sched=(s.events||[]).map(evInfo);GD.board=(b.events||[]).map(evInfo);GD.ok=true;
    for(const live of GD.board){const i=GD.sched.findIndex(x=>x.id===live.id);if(i>=0)GD.sched[i]=live}
  }catch(e){GD.ok=false}
  GD.tried=true;if(GD.ok)GD.at=Date.now();drawGD();if(typeof curScr!=='undefined'&&curScr==='home')drawDash();resolvePicks();if(GD.ok){syncSeason();loadStandings()}
  if(typeof liveTick==='function')liveTick();
  if(typeof onlinePickem==='function')onlinePickem();
  clearTimeout(gdTimer);
  const liveNow=GD.ok&&GD.board.some(x=>x.state==='in');
  gdTimer=setTimeout(loadGD,liveNow?30000:300000);
}
function teamRows(t){return t.teams.map(x=>`<div class="lt${t.done&&x.win?' w':''}"><div>${esc(x.nm)}<small>${esc(x.ab)}${x.home?' · home':''}</small></div><b>${t.state==='pre'?'':esc(x.sc)}</b></div>`).join('')}
function drawGD(){
  let main,last;
  if(GD.ok){
    main=GD.sched.find(x=>x.state==='in')||GD.sched.find(x=>x.state==='pre');
    last=GD.sched.filter(x=>x.done).slice(-1)[0];
  }
  let h='';
  if(main){
    const pill=main.state==='in'?`<span class="st in">Live · ${esc(main.detail)}</span>`:`<span class="st pre">Next game · ${esc(fmtDate(main.date,main.tbd))}</span>`;
    h=`${pill}<div class="lteams">${teamRows(main)}</div><div class="ldet">${main.venue?`<span>${esc(main.venue)}</span>`:''}${main.tv?`<span>TV: ${esc(main.tv)}</span>`:''}${main.state==='pre'?`<span id="gdcd"></span>`:''}</div>`;
  }else if(GD.ok){h=`<span class="st post">Season complete</span><div class="lteams">${last?teamRows(last):''}</div>`}
  else{
    const n=FALLBACK.next,l=FALLBACK.last;
    h=`<span class="st pre">Next game · ${esc(fmtDate(n.date))}</span><div class="lteams">${n.teams.map((x,i)=>`<div class="lt"><div>${x[1]}<small>${x[0]}${i===1?' · home':''}</small></div><b></b></div>`).join('')}</div><div class="ldet"><span>${n.venue}</span><span id="gdcd"></span></div>`;
  }
  const L=GD.ok?last:null;
  if(L&&main)h+=`<div class="lastg">Last game: <b>${L.teams.map(x=>`${esc(x.ab)} ${esc(x.sc)}`).join(', ')}</b> · ${esc(new Date(L.date).toLocaleDateString([], {month:'short',day:'numeric'}))}</div>`;
  if(!GD.ok)h+=`<div class="lastg">Last game: <b>SF 9, KC 20</b> · Dec 27</div>`;
  h+=`<div class="lsrc">${GD.ok?`Live from ESPN · updated ${new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}`:GD.tried?'Live scores couldn\'t load here. They update automatically on the published site.':'Loading live scores...'}</div>`;
  $('livecard').innerHTML=h;
  if(GD.ok&&GD.board.length){
    $('league').innerHTML=GD.board.map(g=>`<div class="tg${g.state==='in'?' in':''}${g.teams.some(t=>t.ab==='SF')?' sf':''}">${g.teams.map(t=>`<div class="r${g.done&&t.win?' w':''}"><span>${esc(t.ab)}</span><span>${g.state==='pre'?'':esc(t.sc)}</span></div>`).join('')}<small>${esc(g.state==='pre'?fmtDate(g.date,g.tbd):g.detail)}</small></div>`).join('');
    $('leaguenote').textContent='Red border: live now. Gold border: the 49ers.';
  }else{$('league').innerHTML='';$('leaguenote').textContent=GD.tried?'League scores load on the published site.':'Loading...'}
  drawPicks();tickGdCd();
}
function tickGdCd(){
  const el=$('gdcd');if(!el)return;
  const main=GD.ok?GD.sched.find(x=>x.state==='pre'):FALLBACK.next;if(!main)return;
  const ms=Date.parse(main.date)-Date.now();if(ms<=0){el.textContent='Kickoff!';return}
  const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60;
  el.textContent=`Kickoff in ${d?d+'d ':''}${h}h ${m}m`;
}
setInterval(tickGdCd,30000);

/* live season sync */
const shortD=d=>new Date(d).toLocaleDateString([], {month:'short',day:'numeric',timeZone:'America/New_York'});
let liveSeed=0,liveClinch=false;
function syncSeason(){
  const rows=GD.sched.map(g=>{const me=g.teams.find(t=>t.ab==='SF'),op=g.teams.find(t=>t.ab!=='SF');if(!me||!op)return null;
    const lab=shortD(g.date),old=SEASON.find(x=>x[0]===lab);
    return[lab,me.home?'vs':'at',op.nm,g.done?+me.sc:null,g.done?+op.sc:null,old?old[5]||'':'',op.ab==='SEA'?1:0]}).filter(Boolean);
  if(!rows.length)return;
  const pl=rows.filter(x=>x[3]!=null),w=pl.filter(x=>x[3]>x[4]).length,ties=pl.filter(x=>x[3]===x[4]).length;
  REC=`${w}–${pl.length-w-ties}${ties?'–'+ties:''}`;
  drawStrip(rows);writeRecord(rows.length-pl.length);
  sched=GD.sched.filter(g=>!g.done).map(g=>({t:g.date,end:new Date(Date.parse(g.date)+4*36e5).toISOString(),txt:`${g.teams[0].nm} at ${g.teams[1].nm} · ${fmtDate(g.date,g.tbd)}`}));
  tickNext();
}
function writeRecord(left){
  $('herop').textContent=`Two wins over the defending champs, payback for last January's playoff loss, and a ${REC} season${liveClinch?' that locked up the NFC West':''}.`;
  document.querySelectorAll('.rec-dd').forEach(e=>e.textContent=`${REC}${liveClinch?', NFC West champions':''}, 2–0 against Seattle`);
  $('seasonlead').textContent=`${REC}${left?` with ${left} game${left>1?'s':''} left`:''}.${liveClinch?' The 49ers clinched the NFC West.':''}${liveSeed?` No. ${liveSeed} in the NFC right now.`:''} The two Seattle wins are outlined in gold.`;
}
async function loadStandings(){
  try{
    const j=await fetch('https://site.web.api.espn.com/apis/v2/sports/football/nfl/standings?level=3').then(r=>r.ok?r.json():Promise.reject());
    const nfc=(j.children||[]).find(c=>/National/.test(c.name)),west=nfc&&(nfc.children||[]).find(c=>/West/.test(c.name));
    if(!west)return;
    const st=(e,n)=>{const x=e.stats.find(s=>s.name===n);return x?(x.displayValue??x.value):''};
    const rows=west.standings.entries.map(e=>({ab:e.team.abbreviation,nm:e.team.shortDisplayName||e.team.name||e.team.abbreviation,w:+st(e,'wins'),l:+st(e,'losses'),t:+st(e,'ties')||0,cl:st(e,'clincher'),seed:+st(e,'playoffSeed')||0})).sort((a,b)=>b.w-a.w||a.l-b.l);
    $('stand').innerHTML=rows.map(x=>`<tr class="${x.ab==='SF'?'me':''}"><td>${esc(x.nm)}${/^[zy*]$/.test(x.cl)?'<span class="badge">Division</span>':x.cl==='x'?'<span class="badge">Playoffs</span>':x.cl==='e'?' <small style="color:var(--mute)">eliminated</small>':''}</td><td class="n">${x.w}</td><td class="n">${x.l}${x.t?'-'+x.t:''}</td><td class="n">${((x.w+x.t/2)/Math.max(1,x.w+x.l+x.t)).toFixed(3).replace(/^0/,'')}</td></tr>`).join('');
    const sf=rows.find(x=>x.ab==='SF');if(sf){liveSeed=sf.seed;liveClinch=/^[zy*]$/.test(sf.cl)}
    document.querySelector('.snote').textContent=`Live from ESPN${liveSeed?` · 49ers are the No. ${liveSeed} seed in the NFC`:''}.`;
    writeRecord(GD.sched.filter(g=>!g.done).length);
  }catch(e){}
}

/* pick'em */
const BUCKETS=[['1–7',1,7],['8–14',8,14],['15+',15,99]];
function pickGames(){
  if(!GD.ok)return[];
  const sfNext=GD.sched.find(x=>x.state==='pre');
  const list=GD.board.filter(g=>g.state==='pre');
  if(sfNext&&!list.some(g=>g.id===sfNext.id))list.unshift(sfNext);
  const done=Object.keys(E2.picks).map(id=>GD.board.find(g=>g.id===id)||GD.sched.find(g=>g.id===id)).filter(g=>g&&g.state!=='pre');
  const all=[...list,...done.filter(g=>!list.includes(g))];
  return all.sort((a,b)=>(b.teams.some(t=>t.ab==='SF')?1:0)-(a.teams.some(t=>t.ab==='SF')?1:0)).slice(0,8);
}
function drawPicks(){
  const gs=pickGames();
  if(!gs.length){$('picks').innerHTML=`<div class="pkg" style="color:var(--mute)">${GD.tried?'Pick\'em opens on the published site, where live schedules load.':'Loading games...'}</div>`;}
  else $('picks').innerHTML=gs.map(g=>{
    const p=E2.picks[g.id]||{},sf=g.teams.some(t=>t.ab==='SF'),open=g.state==='pre';
    let res='';
    if(p.res==='W')res=`<div class="res ok">Correct! +${p.paid||150} gold</div>`;else if(p.res==='L')res=`<div class="res no">Missed this one</div>`;else if(p.t&&!open)res=`<div class="res">Locked in · waiting for the final</div>`;
    return`<div class="pkg" data-id="${esc(g.id)}"><div class="t"><span>${esc(g.teams[0].nm)} at ${esc(g.teams[1].nm)}</span><small>${esc(open?fmtDate(g.date,g.tbd):g.detail)}</small></div>
      <div class="seg">${g.teams.map(t=>`<button data-team="${esc(t.ab)}" aria-pressed="${p.t===t.ab}" ${open?'':'disabled'}>${esc(t.ab)}</button>`).join('')}</div>
      ${sf?`<div style="margin-top:8px;font-size:14px;color:var(--mute)">49ers margin (bonus +100 if right):</div><div class="seg" style="margin-top:4px">${BUCKETS.map((b,i)=>`<button data-m="${i}" aria-pressed="${p.m===i}" ${open?'':'disabled'}>${b[0]}</button>`).join('')}</div>`:''}${res}</div>`}).join('');
  $('pkrec').textContent=`Your Pick'em record: ${E2.pkW}–${E2.pkL}`;
}
$('picks').onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const id=b.closest('.pkg').dataset.id;
  const g=pickGames().find(x=>x.id===id);if(!g||g.state!=='pre'||Date.parse(g.date)<=Date.now())return;
  const p=E2.picks[id]||(E2.picks[id]={});
  if(b.dataset.team){const first=!p.t;p.t=b.dataset.team;if(first)track('pick')}
  if(b.dataset.m!=null)p.m=+b.dataset.m;
  saveE();sfx.tick();drawPicks();
};
function resolvePicks(){
  if(!GD.ok)return;let changed=0;
  for(const[id,p]of Object.entries(E2.picks)){
    if(p.res||!p.t)continue;const g=GD.board.find(x=>x.id===id)||GD.sched.find(x=>x.id===id);if(!g||!g.done)continue;
    const w=g.teams.find(t=>t.win);if(!w)continue;
    if(w.ab===p.t){let pay=150;p.res='W';E2.pkW++;unlock('picker');
      if(p.m!=null&&w.ab==='SF'){const l=g.teams.find(t=>t!==w),mg=(+w.sc)-(+l.sc),bk=BUCKETS[p.m];if(mg>=bk[1]&&mg<=bk[2])pay+=100}
      p.paid=pay;earn(pay,80);showToastMsg("Pick'em winner!",`${g.teams.map(t=>t.ab+' '+t.sc).join(', ')} · +${pay} gold`)}
    else{p.res='L';E2.pkL++}
    changed=1;
  }
  if(changed){saveE();drawPicks()}
}
