/* Niners Sweep · Gold, XP, levels, daily streak and challenges, prize wheel, Gold Shop, Fan Pass and trophies. */
/* ---------- rewards: gold, XP, levels, daily, shop ---------- */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const ECO_DEF={coins:0,xp:0,owned:{outfit_home:1,arena_day:1,trail_none:1,conf_classic:1},equip:{outfit:'home',arena:'day',trail:'none',conf:'classic'},items:{hype:0,life:0,fifty:0},streak:0,lastDay:'',daily:{day:'',prog:{},paid:{},bonus:0},spunDay:'',picks:{},pkW:0,pkL:0};
const E2=Object.assign(JSON.parse(JSON.stringify(ECO_DEF)),store.get('ninersEco',{}));
for(const k of['owned','equip','items','daily','picks'])E2[k]=Object.assign(JSON.parse(JSON.stringify(ECO_DEF[k])),E2[k]||{});
const saveE=()=>store.set('ninersEco',E2);
const TITLES=[[1,'Rookie'],[5,'Starter'],[10,'Pro Bowler'],[15,'All-Pro'],[20,'Hall of Famer'],[25,'Faithful Legend']];
function lvInfo(xp){let L=1,need=100,acc=0;while(xp>=acc+need){acc+=need;L++;need=100+(L-1)*25}return{L,into:xp-acc,need,title:TITLES.filter(t=>L>=t[0]).pop()[1]}}
let gainT=0;
function drawPill(){
  const v=lvInfo(E2.xp),p=Math.round(v.into/v.need*100)+'%';
  $('plv').textContent=v.L;$('plvw').style.setProperty('--p',p);$('pco').textContent=E2.coins.toLocaleString();
  $('lvbig').style.setProperty('--p',p);$('lvnum').innerHTML=`${v.L}<small>level</small>`;$('lvtitle').textContent=v.title;
  $('lvxp').textContent=`${v.into} / ${v.need} XP to level ${v.L+1}`;$('balbig').textContent=E2.coins.toLocaleString();
}
function modal(t,big,p){$('mt').textContent=t;$('mbig').textContent=big;$('mp').textContent=p;$('modal').classList.add('on');$('mok').focus()}
$('mok').onclick=()=>$('modal').classList.remove('on');
$('modal').onclick=e=>{if(e.target.id==='modal')$('modal').classList.remove('on')};
function earn(c,x,why){
  const before=lvInfo(E2.xp).L;
  E2.coins+=c|0;E2.xp+=x|0;saveE();drawPill();if($('shop'))drawShop();
  const g=$('gain');g.textContent=`+${c} gold${x?` · +${x} XP`:''}`;g.classList.remove('go');void g.offsetWidth;g.classList.add('go');
  const after=lvInfo(E2.xp);
  if(after.L>before){setTimeout(()=>grantPass(),1200);const bonus=after.L*20;E2.coins+=bonus;saveE();drawPill();setTimeout(()=>{modal('Level up!',`Level ${after.L}`,`You're now ${/^[AEIOU]/.test(after.title)?'an':'a'} ${after.title}. Bonus: ${bonus} gold.`);boom();sfx.win()},500)}
}
function spend(c){if(E2.coins<c)return false;E2.coins-=c;saveE();drawPill();return true}

/* daily streak */
function checkDay(){
  const t=dayKey(),y=dayKey(new Date(Date.now()-864e5));
  if(E2.lastDay===t)return;
  E2.streak=E2.lastDay===y?E2.streak+1:1;E2.lastDay=t;
  const bonus=25*Math.min(E2.streak,7);E2.coins+=bonus;E2.xp+=20;saveE();
  setTimeout(()=>modal(E2.streak>1?`${E2.streak}-day streak!`:'Welcome to Game Day',`+${bonus} gold`,E2.streak>1?'Come back tomorrow to keep the streak going. It pays more every day, up to day 7.':'Come back tomorrow to start a streak. Daily bonuses grow every day, up to day 7.'),900);
}
function drawStreak(){
  $('stk').textContent=`${E2.streak} day${E2.streak===1?'':'s'}`;
  $('stkbar').innerHTML=[1,2,3,4,5,6,7].map(i=>`<i class="${(E2.streak%7||7)>=i&&E2.streak>0?'on':''}">${25*i}</i>`).join('');
  $('stknote').textContent='Daily login bonus grows from 25 to 175 gold by day 7.';
}

/* daily challenges */
const CH=[
  {id:'winpro',t:'Win a battle on Pro or All-Pro',n:1},
  {id:'fg40',t:'Make a 40-yard field goal',n:1},
  {id:'kicks5',t:'Make 5 field goals',n:5},
  {id:'triv7',t:'Score 7+ in Rivalry trivia',n:1},
  {id:'corr12',t:'Answer 12 trivia questions right',n:12},
  {id:'replay',t:'Watch a full game replay',n:1},
  {id:'fury',t:'Land Faithful Fury in a battle',n:1},
  {id:'noise',t:'Max out the noise meter',n:1},
  {id:'pick',t:"Make a Pick'em prediction",n:1},
  {id:'wins2',t:'Win 2 battles',n:2}
];
function todays(){const t=dayKey();let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;const pool=CH.slice(),out=[];for(let i=0;i<3;i++){h=(h*1103515245+12345)>>>0;out.push(pool.splice(h%pool.length,1)[0])}return out}
function ensureDaily(){const t=dayKey();if(E2.daily.day!==t){E2.daily={day:t,prog:{},paid:{},bonus:0};saveE()}}
function track(id,v=1){
  ensureDaily();const list=todays(),c=list.find(x=>x.id===id);if(!c||E2.daily.paid[id])return;
  E2.daily.prog[id]=Math.min(c.n,(E2.daily.prog[id]||0)+v);
  if(E2.daily.prog[id]>=c.n){E2.daily.paid[id]=1;earn(75,50);showToastMsg('Challenge complete',c.t+' · +75 gold');
    if(list.every(x=>E2.daily.paid[x.id])&&!E2.daily.bonus){E2.daily.bonus=1;earn(100,60);setTimeout(()=>modal('All challenges done!','+100 gold','That clears today. New challenges arrive at midnight.'),1200)}}
  saveE();drawChal();
}
function drawChal(){
  ensureDaily();
  $('chal').innerHTML=todays().map(c=>{const p=E2.daily.prog[c.id]||0,d=!!E2.daily.paid[c.id];return`<div class="ch${d?' done':''}"><b>${c.t}</b><span class="rw2">${d?'Done':'<span class="nug"></span>75'}</span><div class="bar3"><i style="width:${p/c.n*100}%"></i></div></div>`}).join('');
}
function showToastMsg(t,d){$('tt').textContent=t;$('td').textContent=d;$('toast').classList.add('show');clearTimeout(toastT2);toastT2=setTimeout(()=>$('toast').classList.remove('show'),3000)}
let toastT2=0;

/* daily spin */
const WHEEL=[['25 gold','c',25],['100 XP','x',100],['50 gold','c',50],['Pregame hype','i','hype'],['100 gold','c',100],['50/50 lifeline','i','fifty'],['75 gold','c',75],['250 gold','c',250]];
$('wheel').innerHTML=WHEEL.map((w,i)=>`<span style="transform:rotate(${i*45+22.5-90}deg) translate(22px,-7px)">${w[0].replace('lifeline','').replace('Pregame ','')}</span>`).join('');
let wheelRot=0,spinning=0;
function drawSpin(){
  const can=E2.spunDay!==dayKey();
  $('spin').innerHTML=can?'Free spin':`Spin again · <span class="price"><span class="nug"></span>100</span>`;
  $('spintxt').textContent=can?'One free spin every day. Prizes up to 250 gold.':'Free spin used today. Come back tomorrow, or spend 100 gold to spin again.';
  $('spin').disabled=spinning||(!can&&E2.coins<100);
}
$('spin').onclick=async()=>{
  if(spinning)return;const free=E2.spunDay!==dayKey();
  if(!free&&!spend(100))return;
  if(free){E2.spunDay=dayKey();saveE()}
  spinning=1;drawSpin();sfx.whistle();
  const i=r(0,7);wheelRot+=1440+(360-(i*45+22.5))-(wheelRot%360);
  $('wheel').style.transform=`rotate(${wheelRot}deg)`;
  await sleep(RM?50:3700);
  const w=WHEEL[i];
  if(w[1]==='c')earn(w[2],0);else if(w[1]==='x')earn(0,w[2]);else{E2.items[w[2]]++;saveE();drawShop();refreshGames()}
  modal('You won',w[0],w[1]==='i'?'Find it under Power-ups in the Gold Shop.':'Nice spin.');if(w[2]===250)boom();sfx.td();
  spinning=0;drawSpin();
};

/* gold shop */
const OUTFITS={home:['Home red',{jer:'#c8102e',trim:'#d8b46a',pants:'#e8dcc0',helm:'#d8b46a',num:'#fff'}],away:['Road whites',{jer:'#f4f1ea',trim:'#c8102e',pants:'#d8b46a',helm:'#d8b46a',num:'#c8102e'}],black:['Blackout',{jer:'#1b1b1b',trim:'#c8102e',pants:'#1b1b1b',helm:'#d8b46a',num:'#d8b46a'}],throw:['Throwback',{jer:'#a00a1e',trim:'#f4dc9a',pants:'#f4dc9a',helm:'#c8102e',num:'#fff'}],gold:['Gold Legend',{jer:'#e8b440',trim:'#fff6c8',pants:'#e8b440',helm:'#fff1a8',num:'#7a1010'}]};
const SHOP=[
  {cat:'Outfits',k:'outfit',items:[['home',0,'The classic home look.'],['away',300,'White jersey, gold pants.'],['throw',800,'Old-school red and cream.'],['black',500,'All black with red trim.'],['gold',1500,'Solid gold, with a glow. The flex.']]},
  {cat:'Arenas',k:'arena',items:[['day',0,'Sunny afternoon at the stadium.','Day game'],['night',400,'Prime-time under the lights.','Night game'],['sunset',400,'Golden hour kickoff.','Sunset'],['snow',600,'A real snow game, flakes and all.','Snow game']]},
  {cat:'Kick trails',k:'trail',items:[['none',0,'Just the ball.','No trail'],['fire',250,'Your kicks leave a trail of fire.','Fire'],['gold',350,'Gold sparkle trail.','Gold dust'],['ice',250,'Ice-cold trail for clutch kicks.','Ice']]},
  {cat:'Confetti',k:'conf',items:[['classic',0,'Red, gold and white.','Classic'],['gold',200,'Nothing but gold.','Gold rain'],['fire',450,'Fireworks bursts all over the screen.','Fireworks']]},
  {cat:'Power-ups',k:'item',items:[['hype',60,'Start a battle with half a hype meter.','Pregame hype'],['life',80,'One extra miss in the kicking game.','Extra life'],['fifty',50,'Remove two wrong trivia answers.','50/50 lifeline']]},
  {cat:'Moves',k:'move',items:[['flea',700,'New battle play: Flea flicker. 12 to 34 damage, 75% hit.','Flea flicker']]}
];
let shopCat=0;
$('shoptabs').innerHTML=SHOP.map((s,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${s.cat}</button>`).join('');
$('shoptabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;shopCat=+b.dataset.i;document.querySelectorAll('#shoptabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawShop()};
function miniMiner(o){const c=OUTFITS[o][1];return`<svg viewBox="40 10 120 170" aria-hidden="true"><rect x="70" y="140" width="22" height="40" rx="8" fill="${c.pants}"/><rect x="108" y="140" width="22" height="40" rx="8" fill="${c.pants}"/><path d="M58 100 Q100 84 142 100 L138 168 H62 Z" fill="${c.jer}" stroke="#000" stroke-opacity=".25"/><rect x="62" y="150" width="76" height="8" fill="${c.trim}"/><text x="100" y="140" text-anchor="middle" font-family="Graduate,serif" font-size="30" fill="${c.num}">49</text><circle cx="100" cy="66" r="30" fill="#d9a77a"/><circle cx="90" cy="62" r="4" fill="#1a0d0d"/><circle cx="111" cy="62" r="4" fill="#1a0d0d"/><path d="M66 52 Q100 14 134 52 Z" fill="${c.helm}"/><rect x="60" y="48" width="80" height="9" rx="4" fill="#b08d42"/></svg>`}
const ARENA_BG={day:'repeating-linear-gradient(90deg,#2b7a34 0 10%,#318a3b 10% 20%)',night:'linear-gradient(#050a1a,#0a1a3a 40%,#1f5e2a 40%)',sunset:'linear-gradient(#ff8a3c,#ffcf6a 40%,#2b7a34 40%)',snow:'linear-gradient(#cfd8e0,#eef2f5 40%,#dfe9ea 40%)'};
const TRAIL_C={fire:['#ff3b1a','#ffb02e'],gold:['#ffe680','#d8b46a'],ice:['#bff4ff','#5fd0ff']};
function owned(k,id){return k==='item'?E2.items[id]>0:k==='move'?!!E2.owned['move_'+id]:!!E2.owned[k+'_'+id]}
function drawShop(){
  const s=SHOP[shopCat];
  $('shop').innerHTML=s.items.map(([id,price,desc,name])=>{
    const nm=s.k==='outfit'?OUTFITS[id][0]:name,own=owned(s.k,id),eq=(s.k!=='item'&&s.k!=='move')&&E2.equip[s.k]===id;
    const pv=s.k==='outfit'?miniMiner(id):s.k==='arena'?`<div style="position:absolute;inset:0;background:${ARENA_BG[id]}"></div>`:s.k==='trail'?`<div style="position:absolute;inset:0;background:#0a1a2a;display:grid;place-items:center"><div style="width:70%;height:10px;border-radius:6px;background:${id==='none'?'transparent':`linear-gradient(90deg,transparent,${TRAIL_C[id][1]},${TRAIL_C[id][0]})`}"></div></div>`:s.k==='conf'?`<div style="position:absolute;inset:0;background:radial-gradient(${id==='gold'?'#ffe680':id==='fire'?'#ff5a3c':'#c8102e'} 3px,transparent 4px) 0 0/16px 16px,radial-gradient(${id==='fire'?'#5fd0ff':'#d8b46a'} 3px,transparent 4px) 8px 8px/16px 16px,#1a080c"></div>`:`<div style="font-family:Graduate,serif;font-size:40px;color:var(--gold)">${s.k==='move'?'!':id==='hype'?'H':id==='life'?'+1':'½'}</div>`;
    let act;
    if(s.k==='item')act=`<button class="btn" data-buy="${id}" data-k="item" data-p="${price}" ${E2.coins<price?'disabled':''}><span class="price"><span class="nug"></span>${price}</span></button><span class="own">Have ${E2.items[id]}</span>`;
    else if(!own)act=`<button class="btn" data-buy="${id}" data-k="${s.k}" data-p="${price}" ${E2.coins<price?'disabled':''}><span class="price"><span class="nug"></span>${price}</span></button>`;
    else if(s.k==='move')act=`<button class="ghost" disabled>Unlocked</button>`;
    else act=eq?`<button class="ghost" disabled>Equipped</button>`:`<button class="ghost" data-eq="${id}" data-k="${s.k}">Equip</button>`;
    return`<div class="it${eq?' eq':''}"><div class="pv" style="background:#1a080c">${pv}</div><b>${nm}</b><small>${desc}</small><div class="act">${act}</div></div>`}).join('');
}
$('shop').onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const k=b.dataset.k;
  if(b.dataset.buy){const id=b.dataset.buy,p=+b.dataset.p;if(!spend(p))return;unlock('shop');
    if(k==='item')E2.items[id]++;else if(k==='move')E2.owned['move_'+id]=1;else{E2.owned[k+'_'+id]=1;E2.equip[k]=id;applyLook()}
    saveE();sfx.heal();drawShop();refreshGames();return}
  if(b.dataset.eq){E2.equip[k]=b.dataset.eq;saveE();applyLook();sfx.tick();drawShop()}
};
function refreshGames(){try{render()}catch(e){}try{kHud()}catch(e){}try{drawQuiz()}catch(e){}}
function applyLook(){
  const c=OUTFITS[E2.equip.outfit][1],f=$('f0');
  for(const[k,v]of Object.entries(c))f.style.setProperty('--'+k,v);
  f.classList.toggle('legend',E2.equip.outfit==='gold');
  const a=$('arena');['night','sunset','snow'].forEach(x=>a.classList.toggle('ar-'+x,E2.equip.arena===x));
}




/* ---------- fan pass, fan name, sharing, intro ---------- */
const PASS=[[2,'item','hype','Pregame hype'],[3,'coins',150,'150 gold'],[4,'item','fifty','50/50 lifeline'],[5,'own','outfit_away','Road whites outfit'],[6,'item','life','Extra life'],[7,'own','trail_gold','Gold dust trail'],[8,'own','arena_night','Night game arena'],[10,'own','outfit_throw','Throwback outfit'],[12,'own','conf_fire','Fireworks confetti'],[15,'own','arena_snow','Snow game arena'],[18,'coins',1000,'1,000 gold'],[20,'own','outfit_gold','Gold Legend outfit']];
E2.pass=E2.pass||{};
function grantPass(quiet){
  const L=lvInfo(E2.xp).L;let got=[];
  for(const[l,k,v,name]of PASS){if(L<l||E2.pass[l])continue;E2.pass[l]=1;
    if(k==='item')E2.items[v]++;else if(k==='coins')E2.coins+=v;else E2.owned[v]=1;got.push(name)}
  if(got.length){saveE();drawPill();drawShop();refreshGames();if(!quiet)setTimeout(()=>showToastMsg('Fan Pass reward',got.join(', ')+' unlocked'),900)}
  drawPass();
  if(L>=10)unlock('level10');
}
function drawPass(){
  const L=lvInfo(E2.xp).L;
  const nx=PASS.find(p=>p[0]>L),nl=nx?nx[0]:-1;
  $('pass').innerHTML=PASS.map(([l,k,v,name])=>`<div class="pn${L>=l?' got':''}${nl===l?' next':''}"><span class="pl">Lv ${l}</span><span class="pr">${name}</span><span class="ps">${L>=l?'Unlocked':nl===l?'Up next':'Locked'}</span></div>`).join('');$('passnote').textContent=nx?`Next reward at level ${nx[0]}: ${nx[3]}. Every game you play earns XP.`:'Fan Pass complete. You unlocked everything!';
}
$('fanname').value=E2.name||'';
$('fanname').addEventListener('input',()=>{E2.name=$('fanname').value.trim().slice(0,20);saveE();drawPill()});
async function shareOrCopy(t,msgEl,box){
  const text=t+(E2.name?` — ${E2.name}`:'');
  if(navigator.share){try{await navigator.share({text,url:location.href.split('#')[0]});msgEl.textContent='Shared!';return}catch(e){if(e&&e.name==='AbortError')return}}
  copyText(text,msgEl,box);
}
const MQ=[];
const _modal=modal;
modal=function(t,big,p){if($('modal').classList.contains('on')){MQ.push([t,big,p]);return}_modal(t,big,p)};
$('mok').onclick=()=>{$('modal').classList.remove('on');const n=MQ.shift();if(n)setTimeout(()=>_modal(...n),250)};
if(!store.get('ninersIntro',0)){store.set('ninersIntro',1);_modal('Welcome, Faithful','Niners Sweep',"Play the battle, kicking game and trivia to earn gold and XP. Make Pick'em calls on real games, finish daily challenges, and spend your gold in the Gold Shop. Every level unlocks Fan Pass rewards.")}

/* ---------- trophies ---------- */
const TROPHIES=[
  ['firstwin','W','First blood','Win a battle on any difficulty.'],
  ['flawless','F','Barely a scratch','Win a battle with 60 or more HP left.'],
  ['allpro','A','All-Pro slayer','Beat the Storm Hawk on All-Pro.'],
  ['fury','!','Faithful Fury','Land the super move.'],
  ['quiz7','Q','Film room','Score 7 or more in trivia.'],
  ['quiz10','10','Perfect ten','Get all 10 trivia questions right.'],
  ['fg44','44','Pineiro would be proud','Make a 44-yard field goal or longer.'],
  ['fg55','55','Big leg','Make a 55-yard field goal or longer.'],
  ['noise','N','Deafening','Max out the noise meter.'],
  ['replay','R','Film study','Watch the replay of both games.'],
  ['scout','S','Scouting report','Reveal every player fact.'],
  ['gauntlet','G','Gauntlet champion','Beat all 5 rounds of the Gauntlet.'],
  ['blitz','B','Blitz master','Score 200 or more in Trivia Blitz.'],
  ['rival','R','Rivalry week',"Beat a friend's challenge link."],
  ['qotd7','D','Daily habit','Get 7 Questions of the Day right.'],
  ['picker','P','Called it','Win a Pick\'em prediction.'],
  ['level10','10','Pro Bowler','Reach Fan Level 10.'],
  ['shop','$','First purchase','Buy anything in the Gold Shop.']
];
let got=store.get('ninersTrophies',{});
function drawTro(){
  $('tro').innerHTML=TROPHIES.map(([id,ic,n,d])=>`<div class="tr${got[id]?' got':''}"><span class="ic">${ic}</span><div><b>${n}</b><small>${got[id]?'Unlocked':d}</small></div></div>`).join('');
  $('trc').textContent=`${Object.keys(got).filter(k=>TROPHIES.some(t=>t[0]===k)).length}/${TROPHIES.length}`;
}
let toastT=0;
function unlock(id){
  if(got[id])return;const t=TROPHIES.find(x=>x[0]===id);if(!t)return;
  got[id]=1;store.set('ninersTrophies',got);drawTro();if(typeof earn==='function')setTimeout(()=>earn(50,40),300);
  $('tt').textContent='Trophy unlocked: '+t[2];$('td').textContent=t[3];
  $('toast').classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('show'),3200);
  sfx.heal();
}
drawTro();
