/* Niners Sweep · Field goal game. */
/* ---------- field goal game ---------- */
const K={maxMiss:3,dist:25,made:0,miss:0,phase:'idle',aim:50,pow:0,lockA:0,wind:0,best:store.get('ninersFG',0),t0:0};
const kSet=()=>{const w=Math.max(9,30-(K.dist-25)*.55);return{w,c:50+K.wind*1.2,req:Math.min(96,20+K.dist*1.25),spd:1.6+(K.dist-25)*.035}};
function kHud(){
  const s=kSet();
  $('kd').textContent=K.dist;$('km').textContent=K.made;$('kx').textContent=K.maxMiss-K.miss;$('klife').hidden=!(E2.items.life>0&&K.phase!=='flight'&&K.maxMiss===3&&K.miss<K.maxMiss);$('klife').textContent=`Use an extra life (have ${E2.items.life})`;
  $('kzone').style.left=(s.c-s.w/2)+'%';$('kzone').style.width=s.w+'%';
  $('kpr').style.left=s.req+'%';$('kreq').textContent=`Need ${Math.round(s.req)}%`;
  $('kwind').textContent=K.wind===0?'No wind':`Wind ${Math.abs(K.wind)} mph ${K.wind>0?'→':'←'}`;
  $('kbest').textContent=K.best?K.best+' yards':'none yet';
  $('kchal').hidden=!(K.phase==='over'&&K.bestRun);
  $('kbtn').textContent={idle:'Start kicking',aim:'Lock aim',power:'Kick!',flight:'...',over:'Play again'}[K.phase];
  $('khelp').textContent={idle:'Tap the button, the field, or press space.',aim:'Stop the white line inside the green zone.',power:'Stop the power bar past the green line.',flight:'',over:`Game over: ${K.made} made, longest ${K.bestRun||0} yards.`}[K.phase];
}
let lastTrail=0;function trailAt(x,y,sc){const t=E2.equip.trail;if(t==='none'||RM)return;const now=performance.now();if(now-lastTrail<16)return;lastTrail=now;const c=TRAIL_C[t];const n=document.createElementNS('http://www.w3.org/2000/svg','circle');n.setAttribute('cx',x+r(-3,3));n.setAttribute('cy',y+r(-3,3));n.setAttribute('r',6*sc);n.setAttribute('fill',c[r(0,1)]);n.style.transition='opacity .5s, r .5s';$('trail').appendChild(n);requestAnimationFrame(()=>{n.style.opacity=0;n.setAttribute('r',1)});setTimeout(()=>n.remove(),550)}
$('klife').onclick=e=>{e.stopPropagation();if(E2.items.life>0&&K.maxMiss===3){E2.items.life--;K.maxMiss=4;if(K.phase==='idle'||K.phase==='over')K.extra=1;saveE();kHud();sfx.heal();if($('shop'))drawShop()}};
function ballAt(x,y,sc,rot){$('ball').setAttribute('transform',`translate(${x} ${y}) scale(${sc}) rotate(${rot||0})`)}
let kRun=0;
function kStart(){if(!kRun){kRun=1;requestAnimationFrame(kLoop)}}
function kLoop(t){
  if(K.phase!=='aim'&&K.phase!=='power'){kRun=0;return}
  const s=kSet(),e=(t-K.t0)/1000;
  if(K.phase==='aim'){K.aim=50+48*Math.sin(e*s.spd*2);$('knd').style.left=K.aim+'%'}
  else{K.pow=50-50*Math.cos(e*s.spd*2.6);$('kpf').style.width=K.pow+'%'}
  requestAnimationFrame(kLoop);
}
function kNewKick(){K.wind=K.dist>=35?r(-Math.min(12,(K.dist-30)/2|0),Math.min(12,(K.dist-30)/2|0)):0;K.pow=0;$('kpf').style.width='0%';ballAt(200,280,1.6);$('kres').className='kres'}
async function kAction(){
  if(K.phase==='flight')return;
  if(K.phase==='idle'||K.phase==='over'){const keep=K.extra;K.extra=0;Object.assign(K,{maxMiss:keep?4:3,dist:25,made:0,miss:0,bestRun:0});kNewKick();K.phase='aim';K.t0=performance.now();kHud();kStart();sfx.whistle();return}
  if(K.phase==='aim'){K.lockA=K.aim;K.phase='power';K.t0=performance.now();kHud();sfx.tick();kStart();return}
  if(K.phase==='power'){
    K.phase='flight';kHud();sfx.thump();
    const s=kSet(),off=K.lockA-s.c,inZone=Math.abs(off)<=s.w/2,strong=K.pow>=s.req,good=inZone&&strong;
    const tx=200+off*3.2,ty=strong?60:150,dur=RM?10:1100,t0=performance.now();
    await new Promise(res=>{const step=t=>{const p=Math.min(1,(t-t0)/dur),x=200+(tx-200)*p,y=280+(ty-280)*p-Math.sin(p*Math.PI)*(strong?60:40);ballAt(x,y,1.6-1.2*p,p*720);trailAt(x,y,1.6-1.2*p);p<1?requestAnimationFrame(step):res()};requestAnimationFrame(step)});
    const res=$('kres');
    if(good){K.made++;K.bestRun=Math.max(K.bestRun||0,K.dist);if(K.dist>K.best){K.best=K.dist;store.set('ninersFG',K.best)}
      const pay=5+Math.max(0,(K.dist-20)/5|0)*3;earn(pay,10+K.dist/5|0);track('kicks5');if(K.dist>=40)track('fg40');
      res.textContent=`GOOD! ${K.dist} yards`;res.className='kres show good';sfx.td();if(K.dist>=44)unlock('fg44');if(K.dist>=55){unlock('fg55');boom()}K.dist+=5}
    else{K.miss++;res.textContent=!strong?'SHORT!':off<0?'WIDE LEFT!':'WIDE RIGHT!';res.className='kres show miss';sfx.miss()}
    await sleep(1300);
    if(K.miss>=K.maxMiss){K.phase='over';chalCheck('kick',K.bestRun||0);onlineScore('kick',K.bestRun||0);kHud();return}
    kNewKick();K.phase='aim';K.t0=performance.now();kHud();kStart();
  }
}
$('kbtn').onclick=kAction;
$('kchal').onclick=e=>{e.stopPropagation();sendChallenge('kick',K.bestRun||0,$('kmsg'))};
$('kfield').onclick=kAction;
$('kfield').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();kAction()}};
addEventListener('keydown',e=>{if(e.key===' '&&(K.phase==='aim'||K.phase==='power')&&document.activeElement!==$('kfield')&&!/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();kAction()}});
ballAt(200,280,1.6);kHud();
