/* Niners Sweep · Classic trivia (question bank) and Trivia Blitz. */
/* ---------- trivia ---------- */
const BANK=[
  ["What was the final score of the 49ers' win in Seattle?",['32–29','20–17','27–24','41–6'],'Oct 11 at Lumen Field.'],
  ['How big was the halftime hole the 49ers climbed out of in Game 2?',['17–3','7–0','10–3','21–7'],'Then 17 straight points.'],
  ['Which pick was Brock Purdy in the 2022 draft?',['No. 262, the very last','No. 1','No. 100','No. 199'],'Mr. Irrelevant himself.'],
  ['How many Super Bowls have the 49ers won?',['5','3','4','6'],'XVI, XIX, XXIII, XXIV and XXIX.'],
  ['Who caught "The Catch" from Joe Montana in 1982?',['Dwight Clark','Jerry Rice','Roger Craig','John Taylor'],'In the back of the end zone against Dallas.'],
  ['What number did the Seahawks retire to honor their fans?',['12','1','76','80'],'The 12th Man, retired in 1984.'],
  ["Which Seahawks QB was once Brock Purdy's backup in San Francisco?",['Sam Darnold','Geno Smith','Russell Wilson','Drew Lock'],'Darnold, in 2023.'],
  ['How many sacks did the 49ers defense have in Game 2?',['9','4','6','11'],'The most since 1989.'],
  ['Who kicked the game-winning field goal in Game 1?',['Eddy Pineiro','Jason Myers','Robbie Gould','Jake Moody'],'A 44-yarder with 2:00 left.'],
  ['Which 49ers rookie scored a defensive touchdown in Game 1?',['Gracen Halton','Fred Warner','Nick Bosa','Renardo Green'],'He forced the fumble and recovered it in the end zone.'],
  ['Who caught the 2-point conversion that put SF ahead 29–26 in Game 1?',['Mike Evans','George Kittle','Deebo Samuel','Brandin Cooks'],'Purdy found Evans right after the Cooks TD.'],
  ['Who threw both 49ers touchdowns in Game 2?',['Mac Jones','Brock Purdy','Sam Darnold','Joe Montana'],'To Kittle and McCaffrey.'],
  ['How many field goals did Seattle kicker Jason Myers make in Game 1?',['5','2','3','4'],'Five for five, including a 50-yarder.'],
  ['Where did the 49ers open the 2026 season against the Rams?',['Melbourne, Australia','London','Mexico City','Munich'],'They won 27–7.'],
  ['Who won Super Bowl LX?',['Seattle Seahawks','San Francisco 49ers','New England Patriots','Kansas City Chiefs'],'Seattle beat New England 29–13.'],
  ["Where was Super Bowl LX played?",["Levi's Stadium",'Lumen Field','SoFi Stadium','Caesars Superdome'],"In the 49ers' own building."],
  ['What year did the Seahawks join the NFL?',['1976','1960','1970','1984'],'Alongside the Tampa Bay Buccaneers.'],
  ['Which coach was the NFL\'s youngest when Seattle hired him in 2024?',['Mike Macdonald','Kyle Shanahan','Sean McVay','Pete Carroll'],'He was 36.'],
  ['Steve Young threw a Super Bowl–record how many TD passes in Super Bowl XXIX?',['6','4','5','7'],'Still the record.'],
  ['What did Marshawn Lynch\'s 2011 "Beast Quake" run set off?',['A seismic monitor','A fire alarm','The stadium lights','A car alarm'],'The crowd shook the ground.'],
  ['Which 49ers receiver played only one season of high school football?',['Mike Evans','Jerry Rice','Deebo Samuel','Brandin Cooks'],'He was a basketball player first.'],
  ["What is the 49ers' record with two games left in 2026?",[REC,'12–3','14–1','11–4'],'Clinched the NFC West.'],
  ['How many interceptions did Renardo Green make in Game 1?',['2','1','3','0'],'He picked off Sam Darnold twice.'],
  ["Who caught Brock Purdy's first touchdown pass in Game 1?",['Mike Evans','George Kittle','Brandin Cooks','Deebo Samuel'],'A 2-yard score in the first quarter.'],
  ["How long was Christian McCaffrey's touchdown run in Game 1?",['11 yards','2 yards','25 yards','45 yards'],'It put the 49ers up 14–10.'],
  ["Who caught Seattle's 56-yard touchdown in Game 2?",['Jaxon Smith-Njigba','Cooper Kupp','Rashid Shaheed','AJ Barner'],'It made it 14–3 Seattle.'],
  ['How long was the field goal that won Game 2?',['22 yards','38 yards','44 yards','50 yards'],'Eddy Pineiro, with 3:08 left.'],
  ['Who led the 49ers with 2.5 sacks in Game 2?',['Osa Odighizuwa','Nick Bosa','Fred Warner','Keion White'],'Nick Bosa added 2 more.'],
  ['Which team handed the 49ers their first loss of 2026?',['Atlanta Falcons','Kansas City Chiefs','Dallas Cowboys','Seattle Seahawks'],'Falcons 29, 49ers 20 on Oct. 25.'],
  ['Where did the 49ers play the Vikings in 2026?',['Mexico City','London','Munich','Melbourne'],'A 35–10 win on Sunday Night Football.'],
  ["What was the final score of the 49ers' win at Dallas?",['46–40','27–24','31–21','38–17'],'A Nov. 15 shootout.'],
  ['Who threw the go-ahead touchdown to Brandin Cooks in Game 1?',['Brock Purdy','Mac Jones','Sam Darnold','Kyle Shanahan'],'A 7-yard score in the fourth quarter.'],
  ['Which stadium did the 49ers call home from 1971 to 2013?',['Candlestick Park','Kezar Stadium',"Levi's Stadium",'The Coliseum'],'43 seasons at the Stick.'],
  ["The 49ers' name honors what?",['The 1849 Gold Rush prospectors','A famous 49-yard play','The year the team was founded','Highway 49'],'The Gold Rush miners.'],
  ['Which league did the 49ers start in, in 1946?',['All-America Football Conference','American Football League','NFL','USFL'],'They joined the NFL in 1950.'],
  ["Whose West Coast offense powered the 49ers' 1980s dynasty?",['Bill Walsh','Kyle Shanahan','Steve Mariucci','Jim Harbaugh'],'Four titles in nine seasons.'],
  ["Which Seahawks great became the team's first Hall of Famer?",['Steve Largent','Walter Jones','Kenny Easley','Cortez Kennedy'],'He retired in 1989 holding the big receiving records.'],
  ['Who did Seattle beat 43–8 in Super Bowl XLVIII?',['Denver Broncos','New England Patriots','Pittsburgh Steelers','Kansas City Chiefs'],'Behind the Legion of Boom.'],
  ["Which team beat Seattle in its first Super Bowl, Super Bowl XL?",['Pittsburgh Steelers','New England Patriots','Denver Broncos','Baltimore Ravens'],"Seattle's first Super Bowl trip."],
  ['How many seasons did Seattle spend in the AFC West?',['25','10','5','40'],'From 1977 until realignment in 2002.'],
  ['In which round was George Kittle drafted?',['5th','1st','3rd','7th'],'In 2017.'],
  ['Which school did Cooper Kupp play college football for?',['Eastern Washington','Washington','Ohio State','Alabama'],'Famous for its red field.'],
  ['How many receiving yards did Jaxon Smith-Njigba have in his record Rose Bowl?',['347','212','189','401'],'For Ohio State.']
];
const QN=10;
function newQuiz(){return{set:shuffle(BANK.map((_,i)=>i)).slice(0,QN),ord:null,i:0,score:0,picked:-1,streak:0,best:store.get('ninersQuizBest',0)}}
let Q=newQuiz();
function ensureOrder(){if(!Q.ord||Q.ord.q!==Q.i){Q.ord={q:Q.i,o:shuffle([0,1,2,3])}}}
function drawQuiz(){
  const box=$('quiz');
  if(Q.i>=QN){
    const msg=Q.score===QN?'Perfect. True Faithful.':Q.score>=8?'Strong showing.':Q.score>=5?'Not bad. Brush up on the history.':'The Hawks fans are laughing. Try again.';
    box.innerHTML=`<div class="qend"><div class="qtop" style="justify-content:center">Final score</div><b>${Q.score}/${QN}</b><p>${msg}</p><p style="color:var(--mute)">Your best: ${Q.best}/${QN}</p><div class="qnav" style="justify-content:center"><button class="btn" id="qagain">Play again</button><button class="ghost" id="qshare">Copy my score</button></div><div id="qmsg" style="margin-top:8px;color:var(--gold2)"></div></div>`;
    return;
  }
  ensureOrder();
  const [q,o,why]=BANK[Q.set[Q.i]],done=Q.picked>=0;
  box.innerHTML=`<div class="qtop"><span>Question ${Q.i+1} of ${QN}</span><span>Score: ${Q.score}${Q.streak>=3?` · <span class="streak">${Q.streak} in a row</span>`:''}</span></div>
    <div class="qbar"><i style="width:${Q.i/QN*100}%"></i></div>
    <div class="qq"></div>
    <div class="opts">${Q.ord.o.map(k=>`<button data-k="${k}" ${done?'disabled':''} class="${done&&k===0?'ok':done&&k===Q.picked?'no':''}"></button>`).join('')}</div>
    <div class="why"></div>
    ${!done&&E2.items.fifty>0&&!Q.ff?`<div class="qnav"><button class="ghost" id="q50">Use 50/50 (have ${E2.items.fifty})</button></div>`:''}
    ${done?`<div class="qnav"><button class="btn" id="qnext">${Q.i===QN-1?'See results':'Next question'}</button></div>`:''}`;
  box.querySelector('.qq').textContent=q;
  box.querySelectorAll('.opts button').forEach(b=>b.textContent=o[+b.dataset.k]);
  if(Q.ff&&!done)Q.ff.forEach(k=>{const x=box.querySelector(`.opts button[data-k="${k}"]`);if(x){x.disabled=true;x.style.opacity=.3}});
  box.querySelector('.why').textContent=done?(Q.picked===0?'Correct! ':'Not quite. The answer is '+o[0]+'. ')+why:'';
}
$('quiz').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k!=null&&Q.picked<0){Q.picked=+b.dataset.k;if(Q.picked===0){Q.score++;Q.streak++;sfx.heal();earn(8,10);track('corr12')}else{Q.streak=0;sfx.miss()}drawQuiz();$('qnext')?.focus();return}
  if(b.id==='q50'){if(E2.items.fifty>0){E2.items.fifty--;saveE();Q.ff=shuffle([1,2,3]).slice(0,2);sfx.tick();drawQuiz();drawShop()}return}
  if(b.id==='qnext'){Q.i++;Q.picked=-1;Q.ff=null;
    if(Q.i>=QN){if(Q.score>Q.best){Q.best=Q.score;store.set('ninersQuizBest',Q.best)}if(Q.score>=7){unlock('quiz7');boom();sfx.win();track('triv7')}if(Q.score===QN){unlock('quiz10');earn(100,60)}}
    drawQuiz();return}
  if(b.id==='qagain'){Q=newQuiz();drawQuiz();return}
  if(b.id==='qshare')shareOrCopy(`I scored ${Q.score}/${QN} on the 49ers–Seahawks rivalry trivia. Can you beat it?`,$('qmsg'));
};
drawQuiz();

/* ---------- trivia blitz ---------- */
const BL={on:false,score:0,mult:1,streak:0,left:60,q:-1,ord:null,pool:[],best:store.get('ninersBlitzBest',0),timer:0,lock:false,correct:0};
function blMult(){return BL.streak>=6?3:BL.streak>=3?2:1}
function blNext(){if(!BL.pool.length)BL.pool=shuffle(BANK.map((_,i)=>i));BL.q=BL.pool.pop();BL.ord=shuffle([0,1,2,3]);BL.lock=false;drawBlitz()}
function drawBlitz(fb){
  const box=$('blitz');
  if(!BL.on&&BL.q<0){box.innerHTML=`<div class="qend"><div class="qtop" style="justify-content:center">Trivia Blitz</div><b style="font-size:48px">60 seconds</b><p>Answer as many as you can. Three right in a row doubles your points, six in a row triples them. A wrong answer costs 3 seconds.</p><p style="color:var(--mute)">Your best: ${BL.best} points</p><div class="qnav" style="justify-content:center"><button class="btn" id="blgo">Start Blitz</button></div></div>`;return}
  if(!BL.on){
    box.innerHTML=`<div class="qend"><div class="qtop" style="justify-content:center">Time!</div><b>${BL.score}</b><p>${BL.correct} right · ${BL.score>=BL.best&&BL.score>0?'New personal best!':'Best: '+BL.best}</p><div class="qnav" style="justify-content:center"><button class="btn" id="blgo">Play again</button><button class="ghost" id="blshare">Share my score</button>${BL.score?'<button class="ghost" id="blchal">Challenge a friend</button>':''}</div><div id="blmsg" style="margin-top:8px;color:var(--gold2)"></div></div>`;return}
  const [q,o]=BANK[BL.q],m=blMult();
  box.innerHTML=`<div class="qtop"><span>Score: <b style="color:var(--gold2)">${BL.score}</b></span><span class="${m>1?'streak':''}">${m>1?`x${m} streak!`:'x1'}</span><span>${Math.ceil(BL.left)}s</span></div>
    <div class="qbar"><i id="bltime" style="width:${BL.left/60*100}%;background:${BL.left<10?'#ff5a3c':'var(--gold)'}"></i></div>
    <div class="qq"></div><div class="opts">${BL.ord.map(k=>`<button data-bk="${k}" class="${fb&&k===0?'ok':fb&&k===fb.p&&fb.p!==0?'no':''}" ${fb?'disabled':''}></button>`).join('')}</div>`;
  box.querySelector('.qq').textContent=q;box.querySelectorAll('.opts button').forEach(b=>b.textContent=o[+b.dataset.bk]);
}
function blTick(){
  if(!BL.on)return;BL.left-=.1;
  const t=$('bltime');if(t){t.style.width=Math.max(0,BL.left/60*100)+'%';t.style.background=BL.left<10?'#ff5a3c':'var(--gold)'}
  const sec=document.querySelector('#blitz .qtop span:last-child');if(sec)sec.textContent=Math.max(0,Math.ceil(BL.left))+'s';
  if(BL.left<=0)blEnd();
}
function blStart(){Object.assign(BL,{on:true,score:0,streak:0,left:60,correct:0,pool:shuffle(BANK.map((_,i)=>i))});clearInterval(BL.timer);BL.timer=setInterval(blTick,100);sfx.whistle();blNext()}
function blEnd(){
  BL.on=false;clearInterval(BL.timer);
  if(BL.score>BL.best){BL.best=BL.score;store.set('ninersBlitzBest',BL.best)}
  if(BL.score>=200){unlock('blitz');boom()}
  chalCheck('blitz',BL.score);onlineScore('blitz',BL.score);
  const pay=Math.round(BL.score/5);if(pay)earn(pay,Math.round(BL.score/4));
  sfx.win();drawBlitz();
}
$('blitz').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='blgo'){blStart();return}
  if(b.id==='blchal'){sendChallenge('blitz',BL.score,$('blmsg'));return}
  if(b.id==='blshare'){shareOrCopy(`I scored ${BL.score} in Niners Sweep Trivia Blitz (${BL.correct} right in 60 seconds). Beat that!`,$('blmsg'));return}
  if(b.dataset.bk!=null&&BL.on&&!BL.lock){
    BL.lock=true;const p=+b.dataset.bk;
    if(p===0){BL.streak++;BL.correct++;BL.score+=10*blMult();sfx.heal();track('corr12')}else{BL.streak=0;BL.left=Math.max(0,BL.left-3);sfx.miss()}
    drawBlitz({p});await sleep(380);if(BL.on)blNext();
  }
};
function setTMode(m){
  document.querySelectorAll('#tmode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
  $('quiz').hidden=m!=='classic';$('blitz').hidden=m!=='blitz';
  if(m!=='blitz'&&BL.on)blEnd();
  if(m==='blitz')drawBlitz();
}
$('tmode').onclick=e=>{const b=e.target.closest('button');if(b)setTMode(b.dataset.m)};
drawBlitz();
