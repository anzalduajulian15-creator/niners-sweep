/* Niners Sweep · Live game mode. While a 49ers game is on (and for a few hours after), Game Day shows
   ESPN's win probability, the current drive, every scoring play, and a "Who scores next?" prediction. */
const LIVE={id:null,data:null,at:0,busy:false};
let LP=store.get('ninersLivePick',null);
function liveGame(){
  if(!GD.ok)return null;
  const g=GD.sched.find(x=>x.state==='in');if(g)return g;
  const f=GD.sched.filter(x=>x.done).slice(-1)[0];
  return f&&Date.now()-Date.parse(f.date)<8*36e5?f:null;
}
async function liveTick(){
  const g=liveGame(),box=$('livex');if(!box)return;
  if(!g){box.hidden=true;LIVE.id=null;return}
  if(LIVE.busy)return;
  if(LIVE.id===g.id&&LIVE.data&&g.done&&Date.now()-LIVE.at<6e5){drawLive();return}
  LIVE.busy=true;
  try{
    const r=await fetch(API+'summary?event='+encodeURIComponent(g.id));
    if(!r.ok)throw 0;
    LIVE.data=parseSummary(await r.json());LIVE.id=g.id;LIVE.at=Date.now();
  }catch(e){if(LIVE.id!==g.id)LIVE.data=null}
  LIVE.busy=false;drawLive();
}
function parseSummary(j){
  const cp=j.header.competitions[0],cs=cp.competitors;
  const sf=cs.find(c=>c.team.abbreviation==='SF'),op=cs.find(c=>c!==sf);
  const wp=(j.winprobability||[]).slice(-1)[0];
  let sfWin=null;if(wp&&sf)sfWin=Math.round((sf.homeAway==='home'?wp.homeWinPercentage:1-wp.homeWinPercentage-(wp.tiePercentage||0))*100);
  const d=j.drives&&(j.drives.current||(j.drives.previous||[]).slice(-1)[0]);
  const plays=d&&d.plays||[],last=plays.length?plays[plays.length-1].text:'';
  const st=cp.status&&cp.status.type||{};
  return{sf:sf&&sf.team.abbreviation,op:op&&op.team.abbreviation,opName:op&&(op.team.shortDisplayName||op.team.name||op.team.abbreviation),
    sfWin,done:!!st.completed,detail:st.shortDetail||'',
    drive:d?{team:d.team&&d.team.abbreviation,desc:d.description||'',last:String(last||'').trim()}:null,
    scores:(j.scoringPlays||[]).map(s=>({t:s.text||'',q:s.period&&s.period.number,c:s.clock&&s.clock.displayValue,tm:s.team&&s.team.abbreviation,a:s.awayScore,h:s.homeScore})),
    home:(cs.find(c=>c.homeAway==='home')||{team:{}}).team.abbreviation,away:(cs.find(c=>c.homeAway==='away')||{team:{}}).team.abbreviation};
}
function settleLivePick(D){
  if(!LP||LP.id!==LIVE.id||LP.done)return;
  const next=D.scores[LP.n];
  if(next){
    LP.done=true;LP.won=next.tm===LP.t;
    if(LP.won){earn(60,50);showToastMsg('Called it!',`${next.tm} scored next. +60 gold`)}
    store.set('ninersLivePick',LP);
  }else if(D.done){LP.done=true;LP.won=false;LP.none=true;store.set('ninersLivePick',LP)}
}
function drawLive(){
  const box=$('livex'),D=LIVE.data;
  if(!D){box.hidden=true;return}
  box.hidden=false;settleLivePick(D);
  const pct=D.sfWin==null?null:Math.max(0,Math.min(100,D.sfWin));
  const pickOpen=!D.done&&(!LP||LP.id!==LIVE.id||LP.done);
  let pk='';
  if(!D.done||(LP&&LP.id===LIVE.id)){
    if(pickOpen)pk=`<div class="lpick"><b>Who scores next?</b><span>Right call pays 60 gold.</span><div class="lpb"><button class="btn" data-lp="SF">49ers</button><button class="ghost" data-lp="${esc(D.op)}">${esc(D.opName)}</button></div>${LP&&LP.id===LIVE.id&&LP.done&&!LP.none?`<small>Last call: ${LP.won?'right, +60 gold':'missed'}. Make another.</small>`:''}</div>`;
    else if(LP&&LP.id===LIVE.id&&!LP.done)pk=`<div class="lpick"><b>Your call: ${LP.t==='SF'?'49ers':esc(D.opName)} score next</b><span>Waiting for the next score…</span></div>`;
  }
  box.innerHTML=`<div class="lxh"><h3>${D.done?'Game recap':'Live game mode'}</h3><span>${esc(D.detail)}</span></div>
    ${pct==null?'':`<div class="wp" role="img" aria-label="49ers win probability ${pct} percent"><div class="wpl"><span>49ers ${pct}%</span><span>${esc(D.op)} ${100-pct}%</span></div><div class="wpb"><i style="width:${pct}%"></i></div><small>Win probability from ESPN</small></div>`}
    ${D.drive&&!D.done?`<div class="drv"><small>${esc(D.drive.team||'')} drive · ${esc(D.drive.desc)}</small><p class="lastp"></p></div>`:''}
    ${pk}
    <div class="sps"><small>Scoring plays</small>${D.scores.length?`<ol>${D.scores.slice().reverse().map(s=>`<li class="${s.tm==='SF'?'sf':''}"><span class="spq">Q${s.q} ${esc(s.c||'')}</span><span class="spt"></span><b>${esc(D.away)} ${esc(s.a)} · ${esc(D.home)} ${esc(s.h)}</b></li>`).join('')}</ol>`:'<p>No points yet.</p>'}</div>`;
  const lp=box.querySelector('.lastp');if(lp)lp.textContent=D.drive.last||'Waiting for the next snap.';
  const rev=D.scores.slice().reverse();box.querySelectorAll('.spt').forEach((el,i)=>el.textContent=rev[i].t);
}
$('livex').onclick=e=>{
  const b=e.target.closest('[data-lp]');if(!b||!LIVE.data)return;
  LP={id:LIVE.id,t:b.dataset.lp,n:LIVE.data.scores.length,done:false};store.set('ninersLivePick',LP);sfx.heal();drawLive();
};
