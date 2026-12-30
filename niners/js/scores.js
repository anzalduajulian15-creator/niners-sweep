/* Niners Sweep · Confetti, season data, the jumbotron and replays, countdown, box scores, hero buttons, noise meter and player facts. */
/* ---------- confetti ---------- */
const cv=$('fx'),cx=cv.getContext('2d');let parts=[],raf=0;
function size(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}
addEventListener('resize',size);size();
function boom(){
  if(RM)return;
  const eq=(typeof E2!=='undefined'&&E2.equip.conf)||'classic',cols=eq==='gold'?['#ffe680','#d8b46a','#fff6c8','#f2c24e']:eq==='fire'?['#ff3b1a','#ffb02e','#5fd0ff','#ffffff']:['#c8102e','#d8b46a','#ffffff','#f4dc9a'],D=devicePixelRatio;
  const bursts=eq==='fire'?[[.25,.35],[.5,.25],[.75,.35],[.5,.5]]:[[.5,.5]];
  for(const[bx,by]of bursts)for(let i=0;i<(eq==='fire'?90:200);i++)parts.push({x:eq==='fire'?cv.width*bx:cv.width*(.3+Math.random()*.4),y:cv.height*by,vx:(Math.random()-.5)*28*D,vy:(-Math.random()*24-6)*D,r:(4+Math.random()*7)*D,c:cols[i%4],a:Math.random()*6,life:0});
  if(!raf)raf=requestAnimationFrame(tick);
}
function tick(){
  cx.clearRect(0,0,cv.width,cv.height);
  const D=devicePixelRatio;
  parts.forEach(p=>{p.vy+=.6*D;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=.2;p.life++;
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);cx.restore()});
  parts=parts.filter(p=>p.y<cv.height+40&&p.life<260);
  raf=parts.length?requestAnimationFrame(tick):0;
  if(!raf)cx.clearRect(0,0,cv.width,cv.height);
}

/* ---------- season data ---------- */
const SEASON=[
  ['Sep 10','at','Rams',27,7,'Melbourne, Australia'],['Sep 20','vs','Dolphins',35,13],['Sep 27','vs','Cardinals',36,30],['Oct 4','vs','Broncos',24,14],
  ['Oct 11','at','Seahawks',32,29,'',1],['Oct 19','vs','Commanders',23,17],['Oct 25','at','Falcons',20,29],['Nov 8','vs','Raiders',38,17],
  ['Nov 15','at','Cowboys',46,40],['Nov 22','vs','Vikings',35,10,'Mexico City'],['Nov 29','vs','Seahawks',20,17,'',1],['Dec 6','at','Giants',33,23],
  ['Dec 13','vs','Rams',27,12],['Dec 17','at','Chargers',31,21],['Dec 27','at','Chiefs',9,20],
  ['Jan 3','vs','Eagles'],['Jan 10','at','Cardinals']
];
const played=SEASON.filter(g=>g[3]!=null),W=played.filter(g=>g[3]>g[4]).length,L=played.length-W;
let REC=`${W}–${L}`;
$('herop').textContent=`Two wins over the defending champs, payback for last January's playoff loss, and a ${REC} record that locked up the NFC West.`;
document.querySelectorAll('.rec-dd').forEach(e=>e.textContent=`${REC}, NFC West champions, 2–0 against Seattle`);
$('seasonlead').textContent=`${REC} with two games left. The 49ers clinched the NFC West and hold the top spot in the NFC. The two Seattle wins are outlined in gold.`;
function drawStrip(rows){$('strip').innerHTML=rows.map(([d,ha,o,a,b,loc,sea])=>{
  if(a==null)return`<div class="gchip up"><span class="wl">Upcoming</span><b>${ha==='at'?'at ':'vs '}${o}</b><small>${d}</small></div>`;
  const w=a>b;return`<div class="gchip ${w?'W':'L'}${sea?' sea':''}"><span class="wl">${w?'W':'L'} ${a}–${b}</span><b>${ha==='at'?'at ':'vs '}${o}</b><small>${d}${loc?' · '+loc:''}</small></div>`}).join('')}
drawStrip(SEASON);
const STAND=[['49ers',13,2,1],['Seahawks',10,5],['Rams',8,7],['Cardinals',4,11]];
function drawStand(rows){$('stand').innerHTML=rows.map(([t,w,l,me])=>`<tr class="${me?'me':''}"><td>${t}${me?'<span class="badge">Clinched</span>':''}</td><td class="n">${w}</td><td class="n">${l}</td><td class="n">${(w/(w+l)).toFixed(3).replace(/^0/,'')}</td></tr>`).join('')}
drawStand(STAND);

/* ---------- scoreboard + replay ---------- */
const games=[
  {sf:32,sea:29,where:"At Lumen Field, Seattle",when:"Sun, Oct 11, 2026",note:"Won on the road by 3",q:[[7,14,0,11],[7,6,13,3]],
   plays:[['Q1 11:15',0,'Purdy to Mike Evans, 2-yard TD',7,0],['Q1 5:46',1,'Emanuel Wilson 2-yard TD run',7,7],['Q2 13:31',1,'Jason Myers 49-yard FG',7,10],['Q2 8:22',0,'Christian McCaffrey 11-yard TD run',14,10],['Q2 2:00',1,'Myers 50-yard FG',14,13],['Q2 0:18',0,'Gracen Halton forces a fumble and recovers it in the end zone. TD!',21,13],['Q3 9:00',1,'Myers 43-yard FG',21,16],['Q3 5:59',1,'Darnold to Jaxon Smith-Njigba, 16-yard TD',21,23],['Q3 3:06',1,'Myers 48-yard FG',21,26],['Q4 11:10',0,'Purdy to Brandin Cooks, 7-yard TD, then Purdy to Evans for 2',29,26],['Q4 6:59',1,'Myers 40-yard FG ties it',29,29],['Q4 2:00',0,'Eddy Pineiro 44-yard FG. The game-winner!',32,29]]},
  {sf:20,sea:17,where:"At Levi's Stadium, Santa Clara",when:"Sun, Nov 29, 2026",note:"Came back from 17–3 down to finish the sweep",q:[[3,0,7,10],[0,17,0,0]],
   plays:[['Q1 10:44',0,'Eddy Pineiro 38-yard FG',3,0],['Q2 13:16',1,'Darnold to Cooper Kupp, 7-yard TD',3,7],['Q2 4:29',1,'Darnold to Jaxon Smith-Njigba, 56-yard TD',3,14],['Q2 0:02',1,'Jason Myers 43-yard FG',3,17],['Q3 0:58',0,'Mac Jones to George Kittle, 18-yard TD',10,17],['Q4 12:06',0,'Jones to Christian McCaffrey, 9-yard TD ties it',17,17],['Q4 3:08',0,'Pineiro 22-yard FG. Sweep complete!',20,17]]}
];
let cur=0,rep=0;const watched=store.get('ninersWatched',[0,0]);
function setScore(a,b,anim){
  for(const[id,v]of[['sf',a],['sea',b]]){const e=$(id);if(anim&&e.textContent!==String(v)){e.classList.add('pop');setTimeout(()=>e.classList.remove('pop'),200)}e.textContent=v}
}
function count(el,to){
  if(RM){el.textContent=to;return}
  const t0=performance.now();
  const step=t=>{const p=Math.min(1,(t-t0)/1000);el.textContent=Math.round(to*(1-(1-p)**3));if(p<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
function quarters(g){return`<span class="h"></span><span class="h">Q1</span><span class="h">Q2</span><span class="h">Q3</span><span class="h">Q4</span><span class="h">T</span>`+
  `<span class="t">SF</span>${g.q[0].map(x=>`<span>${x}</span>`).join('')}<span class="tot">${g.sf}</span>`+
  `<span class="t">SEA</span>${g.q[1].map(x=>`<span>${x}</span>`).join('')}<span class="tot">${g.sea}</span>`}
function dots(g,k){$('dots').innerHTML=g.plays.map((p,i)=>`<i class="${i<=k?(p[1]?'sea':'sf'):''}${i===k?' cur':''}"></i>`).join('')}
function ticker(p){$('ticker').innerHTML=p?`<span class="q${p[1]?' sea':''}">${p[0]}</span><span>${p[2]}</span>`:`<span style="color:var(--mute)">Hit Replay to relive every score, play by play.</span>`}
function show(i){
  rep++;cur=i;const g=games[i];
  $('where').textContent=g.where;$('when').textContent=g.when;$('note').textContent=g.note;$('fin').textContent='FINAL';
  count($('sf'),g.sf);count($('sea'),g.sea);
  [0,1].forEach(k=>$('t'+k).setAttribute('aria-selected',k===i));
  $('qs').innerHTML=quarters(g);ticker(null);dots(g,g.plays.length-1);
  $('replay').textContent='Replay scoring plays';
  store.set('ninersTab',i);
}
async function replay(){
  const id=++rep,g=games[cur];
  $('replay').textContent='Restart replay';$('fin').textContent='LIVE';$('qs').innerHTML='';
  setScore(0,0);dots(g,-1);sfx.whistle();
  ticker(['Kickoff',cur===0?1:0,cur===0?'49ers at Seahawks, Lumen Field':'Seahawks at 49ers, Levi\'s Stadium']);
  await sleep(1300);
  for(let k=0;k<g.plays.length;k++){
    if(id!==rep)return;
    const p=g.plays[k];ticker(p);dots(g,k);setScore(p[3],p[4],1);
    if(p[1]===0){sfx.td();if(/TD|winner|complete/i.test(p[2])&&!RM&&k===g.plays.length-1)boom()}else sfx.tick();
    await sleep(RM?600:2100);
  }
  if(id!==rep)return;
  $('fin').textContent='FINAL';$('qs').innerHTML=quarters(g);$('replay').textContent='Replay scoring plays';
  watched[cur]=1;store.set('ninersWatched',watched);earn(15,20);track('replay');if(watched[0]&&watched[1])unlock('replay');
}
$('t0').onclick=()=>show(0);$('t1').onclick=()=>show(1);
$('replay').onclick=replay;
$('skip').onclick=()=>show(cur);
show(store.get('ninersTab',0)===1?1:0);

/* ---------- next game countdown ---------- */
let sched=[
  {t:'2027-01-03T21:25:00Z',end:'2027-01-04T01:00:00Z',txt:'Eagles at 49ers · Sun Jan 3, 4:25 PM ET'},
  {t:'2027-01-10T18:00:00Z',end:'2027-01-10T22:00:00Z',txt:'49ers at Cardinals · Sun Jan 10 (time may change)'}
];
function tickNext(){
  const now=Date.now(),g=sched.find(s=>now<Date.parse(s.end));
  if(!g){$('next').innerHTML='<div><b>Regular season</b><span>Done. Playoff time.</span></div>';return}
  const ms=Date.parse(g.t)-now;
  if(ms<=0){$('next').innerHTML=`<div><b>Happening now</b><span>${g.txt}</span></div>`;return}
  const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1e3)%60;
  $('next').innerHTML=`<div><b>Next up</b><span>${g.txt}</span></div><div class="cd">${[[d,'days'],[h,'hrs'],[m,'min'],[s,'sec']].map(([v,l])=>`<div><strong>${v}</strong><small>${l}</small></div>`).join('')}</div>`;
}
tickNext();setInterval(tickNext,1000);

/* ---------- summary + box score ---------- */
$('stats').innerHTML=[["2–0","Season series vs Seattle"],["52–46","Combined score"],["14","Sacks in two games"],["17","Unanswered points to win Game 2"]]
  .map(([n,l])=>`<div class="stat"><b>${n}</b><span>${l}</span></div>`).join('');
const BOX=[
  [['Total yards',269,251],['Sacks by defense',5,3],['Takeaways',4,3],['Third downs made',4,3],['Interceptions',2,1]],
  [['Total yards',318,256],['Sacks by defense',9,1],['Takeaways',2,1],['Third downs made',6,6],['Rushing yards',101,111]]
];
function drawCmp(g){
  document.querySelectorAll('#cmpseg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g===g));
  $('cmp').innerHTML=BOX[g].map(([l,a,b])=>{const m=Math.max(a,b)||1;return`<div class="crow" style="margin-bottom:10px"><span>${a}</span><div class="l"><i style="width:0" data-w="${a/m*100}"></i></div><span class="lab">${l}</span><div class="r"><i style="width:0" data-w="${b/m*100}"></i></div><span class="n2">${b}</span></div>`}).join('');
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('#cmp i').forEach(i=>i.style.width=i.dataset.w+'%')));
}
$('cmpseg').onclick=e=>{const b=e.target.closest('button');if(b)drawCmp(+b.dataset.g)};
drawCmp(0);

/* ---------- hero buttons ---------- */
const cheers=["Faithful, make some noise!","Sweep secured.","Gold blooded.","Two for two over Seattle.","Payback for January.","NFC West champs."];
let ci=0;
$('cheer').onclick=()=>{boom();sfx.win();$('msg').textContent=cheers[ci++%cheers.length]};
const brag=()=>`49ers swept the Seahawks this season!\nGame 1: 49ers 32, Seahawks 29 (at Seattle, Oct 11)\nGame 2: 49ers 20, Seahawks 17 (at SF, Nov 29, came back from 17-3)\nNiners are ${REC.replace(/–/g,'-')}. Faithful forever.`;
async function copyText(t,msgEl,box){
  try{await navigator.clipboard.writeText(t);msgEl.textContent='Copied. Paste it anywhere.';if(box)box.style.display='none';return true}
  catch(e){if(box){box.value=t;box.style.display='block';box.focus();box.select()}msgEl.textContent=box?'Select the text below and copy it.':"Couldn't copy here.";return false}
}
$('copy').onclick=()=>shareOrCopy(brag(),$('msg'),$('copybox'));

/* ---------- noise meter ---------- */
let noise=0,decay=0;
const levels=[[0,'Quiet'],[20,'Warming up'],[45,'Loud'],[70,'Deafening'],[95,'FAITHFUL!']];
function drawNoise(){$('nm').style.width=noise+'%';$('nlabel').textContent=levels.filter(l=>noise>=l[0]).pop()[1]}
$('loud').onclick=()=>{
  noise=Math.min(100,noise+9);drawNoise();crowd(.25,.12+noise/500);
  if(noise>=100){boom();crowd(1.6,.35);$('msg').textContent='The whole stadium is shaking.';unlock('noise');earn(10,5);track('noise');noise=60}
  if(!decay)decay=setInterval(()=>{noise=Math.max(0,noise-2);drawNoise();if(!noise){clearInterval(decay);decay=0}},150);
};

/* ---------- player facts ---------- */
const PF=[
  ['Brock Purdy','49ers QB','13',0,'He was the very last pick of the 2022 draft, No. 262, which earned him the nickname "Mr. Irrelevant."'],
  ['Christian McCaffrey','49ers RB','23',0,'His dad, Ed McCaffrey, won a Super Bowl as a 49ers receiver in the 1994 season, then two more with Denver. His grandfather Dave Sime won an Olympic silver medal in the 100 meters.'],
  ['George Kittle','49ers TE','85',0,'He was a fifth-round pick in 2017 and became one of the best tight ends in football. He is also a huge pro wrestling fan.'],
  ['Nick Bosa','49ers DE','97',0,'Football runs in the family: his brother Joey and his dad John were both first-round NFL draft picks.'],
  ['Mike Evans','49ers WR','',0,'In high school in Galveston, Texas, he was mainly a basketball player and played only one season of football.'],
  ['Mac Jones','49ers QB','10',0,'At Alabama in 2020, he won a national title and completed 77.4% of his passes, an NCAA single-season record at the time.'],
  ['Sam Darnold','Seahawks QB','14',1,"Before winning a Super Bowl with Seattle, he spent 2023 in San Francisco as Brock Purdy's backup."],
  ['Jaxon Smith-Njigba','Seahawks WR','',1,'He set a Rose Bowl record with 347 receiving yards for Ohio State. His older brother Canaan has played pro baseball.'],
  ['Cooper Kupp','Seahawks WR','10',1,'He played college ball at FCS school Eastern Washington, famous for its red field, and later won Super Bowl LVI MVP with the Rams.'],
  ['Mike Macdonald','Seahawks head coach','',1,'He was 36 when Seattle hired him in 2024, the youngest head coach in the NFL. Two seasons later, he won the Super Bowl.']
];
$('pgrid').innerHTML=PF.map(([n,t,num,s,f])=>`<button class="pc${s?' sea':''}" aria-expanded="false"><span class="num">${num}</span><span class="nm">${n}</span><span class="tm">${t}</span><span class="fx">${f}</span><span class="hint">Tap to reveal</span></button>`).join('');
const seen=new Set(store.get('ninersSeen',[]));
function markSeen(){document.querySelectorAll('.pc').forEach((c,i)=>{if(c.getAttribute('aria-expanded')==='true')seen.add(i)});store.set('ninersSeen',[...seen]);if(seen.size>=PF.length)unlock('scout')}
$('pgrid').onclick=e=>{const c=e.target.closest('.pc');if(!c)return;c.setAttribute('aria-expanded',c.getAttribute('aria-expanded')!=='true');sfx.tick();markSeen()};
$('pall').onclick=()=>{const cs=[...document.querySelectorAll('.pc')],open=cs.some(c=>c.getAttribute('aria-expanded')!=='true');cs.forEach(c=>c.setAttribute('aria-expanded',open));$('pall').textContent=open?'Hide all':'Reveal all';markSeen()};
