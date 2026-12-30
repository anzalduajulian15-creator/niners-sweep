/* Niners Sweep · Shared helpers and sound effects. */
const $=i=>document.getElementById(i);
let RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const sleep=ms=>new Promise(res=>setTimeout(res,ms));
const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- sound ---------- */
let AC=null,soundOn=store.get('ninersSound',false);
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='sine',v=.15,slide=0){if(!soundOn)return;const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)}
function crowd(d=1.2,v=.25){if(!soundOn)return;const c=ac();if(!c)return;const n=c.sampleRate*d,b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=900;f.Q.value=.6;g.gain.value=v;s.connect(f).connect(g).connect(c.destination);s.start()}
const sfx={hit:()=>tone(140,.18,'square',.12,60),big:()=>{tone(90,.35,'sawtooth',.16,40);crowd(.8,.2)},miss:()=>tone(420,.25,'triangle',.08,200),heal:()=>{tone(520,.12,'sine',.1);setTimeout(()=>tone(780,.15,'sine',.1),90)},
  win:()=>{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.14),i*120));crowd(1.6,.3)},lose:()=>{[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,.3,'triangle',.12),i*160))},
  whistle:()=>{tone(2200,.12,'sine',.08);setTimeout(()=>tone(2200,.3,'sine',.08),150)},td:()=>{crowd(1.4,.3);[392,523,659].forEach((f,i)=>setTimeout(()=>tone(f,.2,'square',.07),i*100))},tick:()=>tone(880,.05,'square',.04),thump:()=>tone(110,.12,'square',.14,50)};
function drawSnd(){$('snd').setAttribute('aria-pressed',soundOn);$('snd').textContent=soundOn?'Sound on':'Sound off'}
$('snd').onclick=()=>{soundOn=!soundOn;store.set('ninersSound',soundOn);drawSnd();if(soundOn){ac();sfx.whistle()}};
drawSnd();
