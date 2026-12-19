let ac,noise,comp;const buf={},raw={};
const FILES=['tiro','solta','encaixa','ferrolho'];
for(const f of FILES)raw[f]=fetch(`sons/${f}.wav`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(()=>null);
// Recorded sounds; each one falls back to a synthesized version while it has not loaded.
function smp(t,k,g,lp,rate=1){if(!buf[k])return false;const s=ac.createBufferSource(),a=ac.createGain();s.buffer=buf[k];s.playbackRate.value=rate;a.gain.value=g;
  if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;s.connect(f).connect(a);}else s.connect(a);a.connect(comp);s.start(t);return true;}
export function unlock(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();comp=ac.createDynamicsCompressor();comp.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(const k of FILES)raw[k].then(b=>b&&ac.decodeAudioData(b,x=>buf[k]=x,()=>{}));}
  if(ac.state!=='running')ac.resume();}
function n(t,dur,type,f0,f1,g){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;f.type=type;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f).connect(a).connect(comp);s.start(t,Math.random()*.5,dur);}
function o(t,dur,type,f0,f1,g){const s=ac.createOscillator(),a=ac.createGain();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+dur);
  a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(a).connect(comp);s.start(t);s.stop(t+dur);}
const S={
 shot:t=>{if(smp(t,'tiro',1.1,0,.98+Math.random()*.04))return;n(t,.28,'lowpass',6500,300,1.1);n(t,.05,'highpass',3000,5000,.7);o(t,.16,'sine',170,42,1);},
 far:t=>{if(smp(t,'tiro',.5,1300))return;n(t,.3,'lowpass',1100,150,.5);},
 empty:t=>n(t,.04,'bandpass',2600,2000,.6),
 out:t=>smp(t,'solta',2)||n(t,.07,'bandpass',1500,900,.8), in:t=>{if(smp(t,'encaixa',2.2))return;n(t,.06,'bandpass',900,1700,1);o(t,.05,'square',150,90,.25);},
 rack:t=>{if(smp(t,'ferrolho',2))return;n(t,.06,'bandpass',2200,1300,.9);n(t+.1,.06,'bandpass',1400,2600,1);},
 hit:t=>o(t,.07,'square',1250,900,.22), head:t=>{o(t,.07,'square',1700,1300,.25);o(t+.06,.12,'square',2300,1900,.22);},
 hurt:t=>{o(t,.2,'sawtooth',190,60,.5);n(t,.12,'lowpass',900,200,.8);},
 tick:t=>o(t,.08,'sine',700,690,.4), go:t=>o(t,.4,'sine',1150,1140,.45),
 win:t=>[523,659,784,1047].forEach((f,i)=>o(t+i*.12,.3,'triangle',f,f*.995,.4)),
 lose:t=>[392,330,262].forEach((f,i)=>o(t+i*.18,.35,'triangle',f,f*.98,.4))};
export function play(k){if(ac&&ac.state==='running')S[k](ac.currentTime);}
export const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch{}};
