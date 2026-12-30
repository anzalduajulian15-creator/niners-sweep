/* Niners Sweep · Battle simulator: quick battles and the Gauntlet. */
/* ---------- battle simulator ---------- */
const NAMES=['Gold Miner','Storm Hawk'],DIFF=[['Rookie',.75,.8],['Pro',1,1],['All-Pro',1.2,1.1]];
const FLEA={k:'flea',n:'Flea flicker',d:'12–34 dmg, 75% hit'};
const MOVES=[{k:'run',n:'Gold Rush run',d:'Reliable: 8–14 dmg'},{k:'bomb',n:'Deep bomb',d:'Risky: 18–26 dmg, 55% hit'},{k:'rush',n:'Pass rush',d:'9–15 dmg, may sack (skip their turn)'},{k:'stand',n:'Goal-line stand',d:'Halve next hit, heal 6'}];
const TIERS=[{name:'Rookie',dmg:.8,acc:.85,hp:80,pay:40},{name:'Pro',dmg:1,acc:1,hp:100,pay:60},{name:'All-Pro',dmg:1.15,acc:1.05,hp:110,pay:90},{name:'Elite',dmg:1.3,acc:1.1,hp:120,pay:140},{name:'Legend',dmg:1.45,acc:1.15,hp:150,pay:300}];
const hawkMul=()=>B.mode==='gaunt'?[TIERS[B.round-1].dmg,TIERS[B.round-1].acc]:[DIFF[B.diff][1],DIFF[B.diff][2]];
const fresh=()=>({max:[100,100],hp:[100,100],def:[0,0],stun:[0,0],noise:0,hype:0,over:false,busy:false,log:["Kickoff! Choose your first play."]});
const B=Object.assign(fresh(),{wins:0,losses:0,diff:1,mode:'quick',round:1});
let gBest=store.get('ninersGaunt',0);
{const s=store.get('ninersBattle',{});B.wins=s.w|0;B.losses=s.l|0;B.diff=s.d==null?1:s.d}
let autoId=0;
const crowdLines=['The Faithful are on their feet!','Red and gold everywhere.','That one echoed off the upper deck.','Pure gold.'];
function saveB(){store.set('ninersBattle',{w:B.wins,l:B.losses,d:B.diff})}
function render(){
  for(const i of[0,1]){$('hp'+i).style.width=(B.hp[i]/B.max[i]*100)+'%';$('hp'+i).classList.toggle('low',B.hp[i]/B.max[i]<.3);$('hpn'+i).textContent=B.hp[i]+' HP';$('f'+i).classList.toggle('guard',!!B.def[i])}
  $('hy').style.width=B.hype+'%';$('hyw').classList.toggle('full',B.hype>=100);
  const dis=B.busy||B.over?'disabled':'';
  $('moves').innerHTML=(B.hype>=100?`<button class="super" data-k="super" ${dis}>Faithful Fury<small>Hype meter full: 28–36 dmg, never misses</small></button>`:'')+
    (E2.owned.move_flea?MOVES.concat(FLEA):MOVES).map(m=>`<button data-k="${m.k}" ${dis}>${m.n}<small>${m.d}</small></button>`).join('');
  $('usehype').hidden=!(E2.items.hype>0&&!B.over&&!B.busy&&B.hype<50&&B.hp[0]===100&&B.hp[1]===100);$('usehype').textContent=`Use Pregame hype (have ${E2.items.hype})`;
  $('blog').innerHTML=B.log.slice(0,5).map(t=>`<p>${t}</p>`).join('');
  $('wl').textContent=`Your record: ${B.wins}–${B.losses}`;
  $('auto').textContent=autoId?'Stop auto':'Auto battle';
  $('auto').disabled=B.over;
  document.querySelectorAll('#diff button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===B.diff));
  const G=B.mode==='gaunt';
  $('hawklvl').textContent=G?`Round ${B.round} · ${TIERS[B.round-1].name}`:'Seahawks · '+DIFF[B.diff][0];
  $('diff').hidden=G;$('gbar').hidden=!G;$('ft1').classList.toggle('boss',G&&B.round===5);
  document.querySelectorAll('#bmode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===B.mode));
  if(G)$('gbar').innerHTML=TIERS.map((t,i)=>`<i class="${i+1<B.round||(i+1===B.round&&B.over&&B.hp[1]<=0)?'done':i+1===B.round?'cur':''}${i===4?' boss':''}" title="${t.name}">${i+1}</i>`).join('')+`<span style="margin-left:8px">Gauntlet · best run: ${gBest}/5</span>`;
}
function say(t){B.log.unshift(t);B.log.length=Math.min(B.log.length,8);render()}
function pop(side,txt,cls){
  const f=$('f'+side),a=$('arena'),fr=f.getBoundingClientRect(),ar=a.getBoundingClientRect();
  const s=document.createElement('span');s.className='dmg'+(cls?' '+cls:'');s.textContent=txt;
  s.style.left=(fr.left-ar.left+fr.width/2-24)+'px';s.style.top=(fr.top-ar.top+10)+'px';
  a.appendChild(s);setTimeout(()=>s.remove(),1000);
}
function fx(cls){const a=$('arena');a.classList.remove(cls);void a.offsetWidth;a.classList.add(cls)}
document.querySelectorAll('.ft svg').forEach(s=>s.addEventListener('animationend',()=>s.classList.remove('hit')));
$('arena').addEventListener('animationend',e=>{if(e.target===$('arena'))$('arena').classList.remove('shake','roar')});
async function act(side,k){
  const o=1-side,me=NAMES[side];
  if(B.stun[side]){B.stun[side]=0;say(`${me} is still shaken up and loses the turn.`);return}
  let acc=1;if(side===0&&B.noise){acc=.8;B.noise=0}
  if(k==='stand'||k==='wing'){
    B.def[side]=1;B.hp[side]=Math.min(B.max[side],B.hp[side]+6);pop(side,'+6','heal');sfx.heal();
    say(k==='stand'?`${me} digs in for a goal-line stand (+6 HP, guarding).`:`${me} spreads its wings to block (+6 HP, guarding).`);return;
  }
  const M={run:[8,14,.95,'rumbles ahead on a Gold Rush run'],bomb:[18,26,.55,'launches a deep bomb'],rush:[9,15,.85,'blitzes with a pass rush'],flea:[12,34,.75,'dials up a flea flicker'],super:[28,36,1,'unleashes FAITHFUL FURY'],
    talon:[8,13,.95,'slashes with a talon strike'],dive:[16,24,.6,'screams down in a dive bomb'],noise:[4,8,.9,'gets the home crowd roaring']}[k];
  let dmg=r(M[0],M[1]);
  if(side===1)dmg=Math.round(dmg*hawkMul()[0]);
  if(k==='super'){B.hype=0;unlock('fury');track('fury')}
  const f=$('f'+side);f.classList.add('lunge'+side);await sleep(250);f.classList.remove('lunge'+side);
  if(Math.random()>M[2]*acc*(side===1?hawkMul()[1]:1)){pop(o,'MISS');sfx.miss();say(`${me} ${M[3]}... incomplete! No damage.`);return}
  let note='';
  if(B.def[o]){dmg=Math.ceil(dmg/2);B.def[o]=0;note=' (guarded, half damage)'}
  B.hp[o]=Math.max(0,B.hp[o]-dmg);
  const t=$('f'+o);t.classList.remove('hit');void t.getBoundingClientRect();t.classList.add('hit');
  pop(o,'-'+dmg,dmg>=20?'big':'');if(dmg>=20){fx('shake');sfx.big()}else sfx.hit();
  let extra='';
  if(side===0){if(k!=='super')B.hype=Math.min(100,B.hype+(dmg*2.4|0));if(dmg>=18){fx('roar');extra=' '+crowdLines[r(0,3)]}}
  if(k==='rush'&&Math.random()<.3){B.stun[o]=1;extra=' SACK! They lose their next turn.'}
  if(k==='noise'){B.noise=1;extra=' The noise throws off your next play.'}
  if(side===1)B.hype=Math.min(100,B.hype+8);
  say(`${me} ${M[3]} for ${dmg}${note}.${extra}`);
}
function hawkPick(){
  const smart=B.mode==='gaunt'?B.round>=3:B.diff===2;
  if(B.hp[1]<35&&!B.def[1]&&Math.random()<(smart?.6:.35))return'wing';
  if(smart&&B.hype>=70&&!B.def[1]&&Math.random()<.5)return'wing';
  if(smart&&B.hp[0]<=24)return'talon';
  const x=Math.random();return x<.4?'talon':x<.72?'dive':x<.88?'noise':'wing';
}
function showBanner(){
  const bn=$('banner');bn.style.display=B.over?'grid':'none';
  if(!B.over)return;const win=B.hp[1]<=0;
  if(B.mode==='gaunt'){
    if(win&&B.round<5)bn.innerHTML=`<span>ROUND ${B.round} CLEARED</span><small>+${TIERS[B.round-1].pay} gold · next up: ${TIERS[B.round].name} Storm Hawk${B.round===4?' (final boss)':''}. You'll heal 30 HP.</small><div class="bb"><button class="btn" data-act="next">Next round</button></div>`;
    else if(win)bn.innerHTML=`<span>GAUNTLET CHAMPION!</span><small>You beat all five rounds. +300 gold, +250 bonus.</small><div class="bb"><button class="btn" data-act="retry">Run it again</button><button class="ghost" data-act="share">Share</button><button class="ghost" data-act="chal">Challenge a friend</button></div>`;
    else bn.innerHTML=`<span>Gauntlet over</span><small>You reached round ${B.round}. Best run: ${gBest}/5.</small><div class="bb"><button class="btn" data-act="retry">Try again</button><button class="ghost" data-act="share">Share</button><button class="ghost" data-act="chal">Challenge a friend</button></div>`;
  }else bn.innerHTML=`<span>${win?'49ERS WIN!':'Seahawks win this one'}</span><small>${win?`Won with ${B.hp[0]} HP left on ${DIFF[B.diff][0]}`:'Hit New battle to run it back'}</small>`;
}
function end(){
  if(B.hp[0]>0&&B.hp[1]>0)return false;
  B.over=true;autoId=0;const win=B.hp[1]<=0;
  win?B.wins++:B.losses++;saveB();
  if(B.mode==='gaunt'){const reached=win?B.round:B.round-1;if(reached>gBest){gBest=reached;store.set('ninersGaunt',gBest)}chalCheck('gaunt',reached);if(reached>0)onlineScore('gaunt',reached)}
  showBanner();
  say(win?'The Gold Miner takes it. Niners win the battle!':'The Storm Hawk steals this one. Run it back!');
  const GT=TIERS[B.round-1],gm=B.mode==='gaunt',payW=gm?GT.pay:[30,60,100][B.diff],payX=gm?Math.round(GT.pay*1.2):[40,70,120][B.diff];
  if(gm&&win&&B.round===5){unlock('gauntlet');setTimeout(()=>earn(250,150),600)}
  if(win){earn(payW,payX);track('wins2');if(gm?B.round>=2:B.diff>=1)track('winpro')}else earn(10,15);
  if(win){boom();fx('roar');sfx.win();unlock('firstwin');if(B.hp[0]>=60)unlock('flawless');if(B.diff===2)unlock('allpro')}else sfx.lose();
  return true;
}
async function turn(k){
  if(B.busy||B.over)return;
  B.busy=true;render();
  await act(0,k);await sleep(500);
  if(!end()){await sleep(400);await act(1,hawkPick());await sleep(300);end()}
  B.busy=false;render();
}
$('moves').onclick=e=>{const b=e.target.closest('button');if(b&&!autoId)turn(b.dataset.k)};
$('auto').onclick=async()=>{
  if(autoId){autoId=0;render();return}
  const id=autoId=Date.now();render();
  while(!B.over&&autoId===id){
    if(B.busy){await sleep(100);continue}
    const x=Math.random(),k=B.hype>=100?'super':B.hp[0]<30&&!B.def[0]&&x<.35?'stand':x<.4?'run':x<.65?'bomb':x<.9?'rush':'stand';
    await turn(k);await sleep(350);
  }
  if(autoId===id)autoId=0;render();
};
function startGaunt(){autoId=0;B.round=1;const T=TIERS[0];Object.assign(B,fresh(),{log:[`Gauntlet round 1: ${T.name} Storm Hawk. Win five in a row to become champion.`]});B.hp=[100,T.hp];B.max=[100,T.hp];showBanner();render();sfx.whistle()}
function nextRound(){autoId=0;const hp0=Math.min(100,B.hp[0]+30);B.round++;const T=TIERS[B.round-1];Object.assign(B,fresh(),{log:[`Round ${B.round}: ${T.name} Storm Hawk${B.round===5?'. FINAL BOSS':''}. You carry ${hp0} HP.`]});B.hp=[hp0,T.hp];B.max=[100,T.hp];showBanner();render();sfx.whistle()}
function resetB(){if(B.mode==='gaunt')return startGaunt();autoId=0;Object.assign(B,fresh(),{log:[`New game on ${DIFF[B.diff][0]}. Kickoff! Choose your first play.`]});showBanner();render();sfx.whistle()}
$('reset').onclick=resetB;
$('bmode').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.m===B.mode)return;B.mode=b.dataset.m;resetB()};
$('banner').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='chal'){const msg=document.createElement('small');b.parentElement.after(msg);sendChallenge('gaunt',B.hp[1]<=0?B.round:B.round-1,msg);return}
  if(a==='next')nextRound();else if(a==='retry')startGaunt();else if(a==='share'){const msg=document.createElement('small');b.parentElement.after(msg);shareOrCopy(B.hp[1]<=0&&B.round===5?'I beat all 5 rounds of the Niners Sweep Gauntlet!':`I reached round ${B.round} of the Niners Sweep Gauntlet. Can you beat it?`,msg)}};
addEventListener('keydown',e=>{if(!/^[1-6]$/.test(e.key)||/INPUT|TEXTAREA/.test(document.activeElement.tagName)||$('battle').hidden)return;const r=$('arena').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const bs=[...document.querySelectorAll('#moves button')],b=bs[+e.key-1];if(b&&!b.disabled){e.preventDefault();b.click()}});
$('usehype').onclick=()=>{if(E2.items.hype>0){E2.items.hype--;B.hype=Math.max(B.hype,50);saveE();say('Pregame hype! The Gold Miner starts half charged.');sfx.heal();drawShop()}};
$('diff').onclick=e=>{const b=e.target.closest('button');if(!b||+b.dataset.d===B.diff)return;B.diff=+b.dataset.d;saveB();resetB()};
