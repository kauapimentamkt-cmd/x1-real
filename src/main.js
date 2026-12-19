import { Net } from './net.js'; import { Gun } from './gun.js'; import { unlock, play, buzz } from './sfx.js'; import { makeDetector } from './det.js';
const $=s=>document.querySelector(s), Q=new URLSearchParams(location.search), BASE=new URL('./',location.href).href;
const SIM=Q.get('sim'), LOCAL=/^(localhost|127\.)/.test(location.hostname);
const MAG=12,GAP=210,RELOAD=1500,BODY=25,HEAD=75,PREP=10,INTER=6;
const ss={get:k=>{try{return sessionStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}}};
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const me=ss.get('id')||Math.random().toString(36).slice(2,10);ss.set('id',me);
const G={mode:'home',host:false,room:'',peer:null,peerName:'',peerAt:0,m:0,to:2,hp:100,php:100,d:0,pd:0,phase:'idle',until:0,ammo:MAG,reloading:0,lastShot:0,aim:false,solo:false,shots:0,hits:0,heads:0,hitsSeen:new Set()};
let net,gun,detect=null,detReady=false,boxes=[],boxAt=0,busy=false,busyAt=0,frameId=0,pending=null,lastDet=0,wake;

/* ---------- screens ---------- */
function show(id){document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!==id);$('#hud').hidden=!!id;$('#gun').style.visibility=id?'hidden':'visible';document.body.classList.toggle('play',!id);}
function say(t){const e=$('#msg');e.textContent=t;e.hidden=!t;}
function toast(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2600);}

/* ---------- camera + person detection ---------- */
const vid=$('#cam'), cv=document.createElement('canvas'), cx=cv.getContext('2d',{willReadFrequently:true}); let simImg;
async function camera(){
  if(SIM){simImg=new Image();simImg.src='teste.jpg';await simImg.decode();$('#sim').src=simImg.src;$('#sim').hidden=false;return;}
  if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(new Error(),{name:'NoApi'});
  vid.srcObject?.getTracks().forEach(t=>t.stop());
  const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}});
  vid.srcObject=s;await vid.play();
}
const camErr=e=>({NotAllowedError:'A câmera foi bloqueada. Libere a câmera pra este site nas configurações do navegador e tente de novo.',NotFoundError:'Não achei nenhuma câmera neste aparelho.',NoApi:'Este navegador não abre a câmera. Abra o link no Safari ou no Chrome.',NotReadableError:'Outro app está usando a câmera. Feche ele e tente de novo.'}[e.name]||'Não consegui abrir a câmera. Abra o link no Safari ou no Chrome e tente de novo.');
const dbg={on:Q.get('debug'),where:'worker',n:0};
function onBoxes(b,er){busy=false;dbg.n++;if(er)console.warn(String(er));if(dbg.on)$('#dbg').textContent=`${dbg.where} #${dbg.n} ${Math.round(performance.now()-busyAt)}ms `+(er?String(er).slice(0,200):JSON.stringify(b.map(q=>[q.x,q.y,q.w,q.h,q.s].map(v=>+v.toFixed(2)))));boxes=b;boxAt=performance.now();
  if(pending&&frameId>=pending.frame){const p=pending;pending=null;const z=zone();if(z)landed(z,p.round);}}
async function loadAI(){
  if(Q.get('debug')==='alvo'){detReady=true;detect=()=>setTimeout(()=>onBoxes([{x:.35,y:.3,w:.3,h:.7,s:1}]),60);$('#ai').textContent='Alvo de teste';return;} // fixed target, for testing matches without a camera
  const ok=f=>{detect=f;detReady=true;$('#ai').textContent='Mira inteligente pronta';$('#ai').className='ok';};
  const main=async()=>{try{const d=await makeDetector(BASE);d(new ImageData(64,64));ok(img=>setTimeout(()=>{let r=[],er;try{r=d(img);}catch(x){er=x;}onBoxes(r,er);}));dbg.where='página';}
    catch(e){console.error(e);if(dbg.on)$('#dbg').textContent=String(e).slice(0,300);$('#ai').textContent='A mira não carregou. Toque aqui pra tentar de novo.';$('#ai').className='bad';$('#ai').onclick=()=>{$('#ai').onclick=null;$('#ai').className='';$('#ai').textContent='Carregando a mira…';loadAI();};}};
  try{const w=new Worker('worker.js');let done=false;const fb=()=>{if(!done){done=true;w.terminate();main();}};
    w.onerror=fb;w.onmessage=e=>{const m=e.data;if(m.fail){console.warn(m.fail);fb();}else if(m.ready){done=true;ok(img=>w.postMessage({id:frameId,img},[img.data.buffer]));}else onBoxes(m.boxes,m.err);};
    w.postMessage({init:BASE});}catch{main();}
}
const zoom=()=>G.aim&&!G.reloading?1.8:1;
function scan(now){
  if(busy&&now-busyAt>3000)busy=false;
  if(!detReady||busy||now-lastDet<70)return;
  const src=SIM?simImg:vid,sw=SIM?simImg?.naturalWidth:vid.videoWidth,sh=SIM?simImg?.naturalHeight:vid.videoHeight;if(!sw||!sh||(!SIM&&vid.readyState<2))return;
  // Same crop the player sees (object-fit: cover, plus zoom), so box units are screen units.
  const ar=innerWidth/innerHeight;let w=Math.min(sw,sh*ar),h=w/ar;w/=zoom();h/=zoom();
  const k=384/Math.max(w,h);const W=Math.round(w*k),H=Math.round(h*k);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  cx.drawImage(src,(sw-w)/2,(sh-h)/2,w,h,0,0,W,H);
  lastDet=now;busy=true;busyAt=now;frameId++;detect(cx.getImageData(0,0,W,H));
}
const A=()=>innerWidth/innerHeight;
export function zoneOf(bs,ar){let best=null;for(const b of bs){const u=(.5-b.x)/b.w,v=(.5-b.y)/b.h;if(u<.06||u>.94||v<0||v>1)continue;
  const pw=b.w*ar,head=Math.min(.4*b.h,.42*pw);best=(b.y>.015&&(.5-b.y)<head&&u>.26&&u<.74)?'head':best||'body';}return best;}
const zone=()=>performance.now()-boxAt<450?zoneOf(boxes,A()):null;

/* ---------- shooting ---------- */
const live=()=>G.phase==='live';
function fire(){const now=performance.now();if(!live()||G.reloading||now-G.lastShot<GAP)return;
  if(G.ammo<=0){play('empty');reload();return;}
  G.lastShot=now;G.ammo--;G.shots++;gun.fire();play('shot');buzz(25);net?.send('shot');
  const r=G.d+G.pd,z=zone();if(z)landed(z,r);else pending={frame:frameId+1,round:r};hud();
  if(!G.ammo)setTimeout(()=>{if(!G.ammo)reload();},350);}
function landed(z,round){if(!live()||round!==G.d+G.pd)return;const dmg=z==='head'?HEAD:BODY;G.hits++;if(z==='head')G.heads++;
  play(z==='head'?'head':'hit');const x=$('#x');x.classList.remove('hit');void x.offsetWidth;x.classList.add('hit');
  const n=document.createElement('b');n.className='dmg'+(z==='head'?' hs':'');n.textContent=dmg;n.style.marginLeft=(Math.random()*60+10)+'px';$('#hud').append(n);setTimeout(()=>n.remove(),800);
  if(G.solo){hud();return;} G.php=Math.max(1,G.php-dmg);net.send('hit',{to:G.peer,dmg,m:G.m,r:round,id:Math.random().toString(36).slice(2)},true);hud();}
function reload(){if(!live()||G.reloading||G.ammo===MAG)return;G.reloading=performance.now()+RELOAD;const tk=G.reloading;gun.reload(RELOAD/1000);
  play('out');setTimeout(()=>play('in'),RELOAD*.62);setTimeout(()=>play('rack'),RELOAD*.76);
  setTimeout(()=>{if(G.reloading===tk){G.reloading=0;G.ammo=MAG;hud();}},RELOAD);hud();}

/* ---------- match ---------- */
function state(){return{n:G.name,h:G.host,p:G.peer,m:G.m,tt:G.to,hp:G.hp,d:G.d,pd:G.pd,rdy:G.mode==='lobby'||G.mode==='game'};}
function beat(){net?.send('st',state());}
function startMatch(m,to,d=0,pd=0){G.m=m;G.to=to;G.d=d;G.pd=pd;G.shots=G.hits=G.heads=0;G.mode='game';show('');gun.resize();prep(PREP);}
function prep(s){G.phase='prep';G.until=performance.now()+s*1000;G.lastT=-1;G.hp=G.php=100;G.ammo=MAG;G.reloading=0;G.aim=false;pending=null;$('#aim').classList.remove('on');hud();}
function scored(iDied){ // someone went down: end the round on both phones
  if(G.phase==='end')return;hud();
  if(G.d>=G.to||G.pd>=G.to){G.phase='end';clearTimeout(G.et);G.et=setTimeout(finish,900);return;}
  prep(INTER);G.note=iDied?'Você caiu':'Ponto seu!';play(iDied?'lose':'win');}
function finish(){G.mode='end';G.phase='end';const dr=G.d===G.pd,w=G.pd>G.d;$('#res').textContent=dr?'Empate':w?'Vitória':'Derrota';$('#end').className='scr '+(dr?'':w?'w':'l');
  $('#final').textContent=`${G.pd} x ${G.d}`;$('#vs').textContent=`${G.name} x ${G.peerName||'rival'}`;
  $('#st1').textContent=G.hits;$('#st2').textContent=(G.shots?Math.round(G.hits/G.shots*100):0)+'%';$('#st3').textContent=G.heads;show('end');play(w?'win':'lose');}
function onMsg(m){
  if(G.solo)return;
  if(m.t==='bye'&&m.from===G.peer){G.peerAt=0;lobby();return;}
  if(m.t==='st'){
    if(G.host){if(m.h)return;if(G.peer&&G.peer!==m.from){if(performance.now()-G.peerAt<9000||G.mode==='game')return;}G.peer=m.from;}
    else{if(!m.h)return;if(m.p&&m.p!==me){say('Essa sala já está cheia. Crie outra.');leave();return;}if(G.peer&&G.peer!==m.from&&performance.now()-G.peerAt<9000)return;G.peer=m.from;}
    const neu=!G.peerAt;G.peerAt=performance.now();G.peerName=String(m.n||'Rival').slice(0,14);
    if(neu)beat();
    if(!G.host&&m.m&&m.m!==G.m&&m.p===me&&(G.mode==='lobby'||G.mode==='end'||G.mode==='game')){startMatch(m.m,m.tt,m.pd|0,m.d|0);beat();return;}
    if(G.mode==='lobby')lobby();
    if(m.m===G.m&&G.m){if((m.d|0)>G.pd){G.pd=m.d|0;scored(false);}else if(live()&&m.d===G.pd&&m.pd===G.d)G.php=m.hp;hud();}
    return;}
  if(m.from!==G.peer)return;
  if(m.t==='shot'){if(live())play('far');}
  else if(m.t==='hit'&&m.to===me&&m.m===G.m&&live()&&m.r===G.d+G.pd&&!G.hitsSeen.has(m.id)){G.hitsSeen.add(m.id);
    G.hp=Math.max(0,G.hp-(m.dmg===HEAD?HEAD:BODY));play('hurt');buzz([60,40,90]);const h=$('#hurt');h.classList.remove('on');void h.offsetWidth;h.classList.add('on');
    if(!G.hp){G.d++;net.send('st',state(),true);scored(true);}else{net.send('st',state());}hud();}
  else if(m.t==='again'&&G.host&&G.mode==='end')hostStart();
}
function hostStart(){if(!G.peer)return;startMatch(Date.now(),G.to);net.send('st',state(),true);}
function lobby(){if(dbg.on&&net)$('#dbg').textContent=net.info();const on=G.peerAt&&performance.now()-G.peerAt<9000;G.mode='lobby';show('lobby');$('#code').textContent=G.room;$('#p1').textContent=G.name;
  $('#p2').textContent=on?G.peerName:'Esperando seu amigo…';$('#p2').className=on?'':'wait';$('#go').hidden=!G.host;$('#best').hidden=!G.host;$('#go').disabled=!on||!detReady;
  $('#hint').textContent=!net?.up()?'Conectando…':!G.host?(on?'O dono da sala vai começar.':'Procurando a sala…'):!on?'Mande o link pro seu amigo.':!detReady?'Carregando a mira…':'Tudo pronto!';$('#inv').hidden=!G.host||!!on;}
function leave(){net?.send('bye');const n=net;net=null;setTimeout(()=>n?.close(),300);Object.assign(G,{mode:'home',peer:null,peerAt:0,peerName:'',m:0,d:0,pd:0,phase:'idle',solo:false,host:false});show('home');history.replaceState(null,'',location.pathname+(SIM?'?sim='+SIM:''));}

async function enter(kind){
  unlock();say('');G.name=($('#name').value.trim()||'Jogador').slice(0,14);ls.set('nome',G.name);
  let code=$('#sala').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(kind==='join'&&code.length!==5){say('Digite o código de 5 letras da sala.');$('#sala').focus();return;}
  document.querySelectorAll('#home button').forEach(b=>b.disabled=true);
  try{await camera();}catch(e){console.warn(e);say(camErr(e));return;}finally{document.querySelectorAll('#home button').forEach(b=>b.disabled=false);}
  try{wake=await navigator.wakeLock?.request('screen');}catch{}
  if(!gun)try{gun=new Gun($('#gun'));}catch(e){console.error(e);gun={fire(){},reload(){},update(){},resize(){}};}
  if(kind==='solo'){G.solo=true;G.mode='game';G.phase='live';G.ammo=MAG;G.reloading=0;G.hits=G.shots=G.heads=0;G.hp=100;$('#cnt').hidden=true;$('#big').textContent='';show('');gun.resize();hud();if(!detReady)toast('A mira ainda está carregando…');return;}
  G.solo=false;G.host=kind==='host';if(G.host)code=Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');
  G.room=code;history.replaceState(null,'','?sala='+code+(SIM?'&sim='+SIM:''));
  net=new Net(code,me,onMsg,up=>{if(up)beat();if(G.mode==='lobby')lobby();});lobby();
}

/* ---------- HUD + loop ---------- */
function hud(){$('#hp').style.width=G.hp+'%';$('#hpn').textContent=G.hp;$('#php').style.width=G.php+'%';$('#pn').textContent=G.solo?'Treino':G.peerName||'Rival';
  $('#sc').textContent=G.solo?`${G.hits} acerto${G.hits===1?"":"s"}`:`${G.pd} x ${G.d}`;$('#ebar').hidden=G.solo;$('#am').textContent=G.reloading?'···':G.ammo;
  const b=$('#clip');if(b.children.length!==MAG)b.innerHTML='<i></i>'.repeat(MAG);[...b.children].forEach((e,i)=>e.className=i<MAG-G.ammo?'':'on');
  $('#rel').classList.toggle('need',G.ammo<4&&!G.reloading);$('#hud').classList.toggle('low',G.hp<=25);}
let prev=performance.now(),zs=1;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-prev)/1000);prev=now;if(G.mode!=='game')return;
  if(G.phase==='prep'){const l=Math.ceil((G.until-now)/1000);if(l!==G.lastT){G.lastT=l;if(l>0&&l<=3)play('tick');$('#big').textContent=l>0?l:'';$('#sub').textContent=l>0?(G.note||'Se escondam!'):'';}
    if(l<=0){G.phase='live';G.note='';play('go');buzz(80);$('#big').textContent='Valendo!';setTimeout(()=>{if(live())$('#big').textContent='';},800);}$('#cnt').hidden=false;}
  else if(live()&&!$('#big').textContent)$('#cnt').hidden=true;
  scan(now);$('#x').classList.toggle('on',live()&&!!zone());
  const z=zoom();zs+=(z-zs)*(1-Math.exp(-14*dt));(SIM?$('#sim'):vid).style.transform=`scale(${zs.toFixed(3)})`;
  gun.update(dt,G.aim,G.ammo===0);
  const lost=!G.solo&&now-G.peerAt>7000;$('#net').hidden=!lost;
  if(firing&&now-G.lastShot>GAP+120&&G.ammo>0&&live())fire();
}
let firing=false;
const down=(s,f)=>$(s).addEventListener('pointerdown',e=>{e.preventDefault();unlock();f(e);});
down('#fire',e=>{firing=true;try{e.target.setPointerCapture(e.pointerId);}catch{}fire();});['pointerup','pointercancel','lostpointercapture'].forEach(t=>$('#fire').addEventListener(t,()=>firing=false));
down('#rel',reload);down('#aim',()=>{G.aim=!G.aim;$('#aim').classList.toggle('on',G.aim);boxes=[];});
$('#quit').onclick=()=>{if(G.solo||confirm('Sair da partida?'))leave();};
$('#host').onclick=()=>enter('host');$('#join').onclick=()=>enter('join');$('#solo').onclick=()=>enter('solo');
$('#go').onclick=()=>{unlock();hostStart();};$('#out').onclick=leave;$('#out2').onclick=leave;
$('#again').onclick=()=>{unlock();if(G.host)hostStart();else{net.send('again',{},true);toast('Chamando a revanche…');}};
$('#best').onclick=e=>{const b=e.target.closest('button');if(!b)return;G.to=+b.dataset.v;[...$('#best').children].forEach(x=>x.setAttribute('aria-pressed',x===b));};
$('#inv').onclick=async()=>{const url=location.origin+location.pathname+'?sala='+G.room,text='Bora um X1? Entra na minha sala:';
  try{if(navigator.share){await navigator.share({title:'X1 Real',text,url});return;}}catch(e){if(e.name==='AbortError')return;}
  try{await navigator.clipboard.writeText(url);toast('Link copiado');}catch{toast(url);}};
addEventListener('resize',()=>{gun?.resize();boxes=[];});
document.addEventListener('visibilitychange',async()=>{if(document.hidden||G.mode==='home')return;try{wake=await navigator.wakeLock?.request('screen');}catch{}
  const t=vid.srcObject?.getVideoTracks()[0];if(!SIM&&(!t||t.readyState==='ended'))camera().catch(()=>toast('A câmera parou. Recarregue a página.'));else if(!SIM)vid.play().catch(()=>{});});
addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
addEventListener('pagehide',()=>{if(G.mode==='lobby')net?.send('bye');});
setInterval(()=>{if(net){beat();if(G.mode==='lobby')lobby();}},1000);
$('#name').value=ls.get('nome')||'';const s0=Q.get('sala');if(s0){$('#sala').value=s0.toUpperCase().slice(0,5);$('#home').classList.add('inv');}
if(LOCAL){window.__G=G;window.__boxes=b=>{detReady=true;detect=()=>setTimeout(()=>onBoxes(window.__b||[]),40);window.__b=b;};}
if(!(LOCAL&&Q.get('noai')))loadAI();show('home');requestAnimationFrame(frame);
