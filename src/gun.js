// First-person pistol made from photo cut-outs: rear three-quarter view at the hip, rear view when aiming.
// Units below are pixels of arma/corpo.webp (1164 x 1539) and arma/mira.webp (457 x 1845).
const W=1164,H=1539,BW=457,SIGHT=[222,20],AXIS=[.93,.37];
const load=n=>{const i=new Image();i.src=`arma/${n}.webp`;return i;};
const IMG={body:load('corpo'),slide:load('ferrolho'),aim:load('mira')};
const up=i=>i.complete&&i.naturalWidth;
export class Gun{
  constructor(canvas){this.cv=canvas;this.x=canvas.getContext('2d');Object.assign(this,{ads:0,kick:0,back:0,fl:0,rel:-1,relDur:1.5,t:0,spin:0,shells:[]});
    const f=this.star=document.createElement('canvas');f.width=f.height=256;const x=f.getContext('2d');x.translate(128,128);
    const g=x.createRadialGradient(0,0,0,0,0,124);g.addColorStop(0,'#fff');g.addColorStop(.22,'#fff0b8');g.addColorStop(.55,'rgba(255,140,40,.6)');g.addColorStop(1,'rgba(255,70,20,0)');
    x.fillStyle=g;x.beginPath();for(let i=0;i<22;i++){const a=i/22*6.2832,r=i%2?42:92+(i*37%32);x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();
    this.resize();}
  resize(){const d=this.d=Math.min(devicePixelRatio||1,2.5);this.w=innerWidth;this.h=innerHeight;this.cv.width=this.w*d;this.cv.height=this.h*d;this.x.imageSmoothingQuality='high';this.drawn=false;
    const port=this.w<this.h;this.k=port?Math.min(this.w*.58/W,.3):Math.min(this.h*.85/H,.34);   // hip scale
    this.ox=this.w/2+(port?-this.w*.08:this.h*.03);this.oy=Math.max(this.h/2+(port?40:this.h*.1),this.h-H*this.k*.82);
    this.bk=(port?this.w*.36:this.h*.36)/BW;}
  fire(){this.kick=1;this.back=1;this.fl=.06;this.spin=Math.random()*6;const p=this.port();
    this.shells.push({x:p[0],y:p[1],vx:260+Math.random()*130,vy:-330-Math.random()*110,r:Math.random()*6,t:0});if(this.shells.length>6)this.shells.shift();}
  port(){return this.ads>.5?[this.w/2+30,this.h/2+40]:[this.ox+400*this.k,this.oy+150*this.k];}
  reload(d){this.rel=0;this.relDur=d;}
  update(dt,aim,empty){this.t+=dt;const e=(a,b,k)=>a+(b-a)*(1-Math.exp(-k*dt)),x=this.x,d=this.d;
    this.ads=e(this.ads,aim&&this.rel<0?1:0,16);this.kick=e(this.kick,0,11);this.back=e(this.back,empty&&this.rel<0?1:0,22);this.fl-=dt;
    let tilt=0,dip=0;
    if(this.rel>=0){this.rel+=dt/this.relDur;const p=this.rel,S=(a,b)=>{const v=Math.min(1,Math.max(0,(p-a)/(b-a)));return v*v*(3-2*v);};
      tilt=S(0,.16)-S(.82,1);dip=S(.12,.32)-S(.5,.68)+.35*(S(.6,.64)-S(.64,.74));
      this.back=p>.74&&p<.87?1:(p<.74&&empty?1:this.back);if(p>=1)this.rel=-1;}
    x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,this.w,this.h);
    const sx=Math.sin(this.t*1.3)*2.2,sy=Math.sin(this.t*2.1)*2.6,A=this.ads;
    if(A<.5&&up(IMG.body)&&up(IMG.slide)){const k=this.k*(1+.14*A*2),q=this.kick;
      x.save();x.globalAlpha=1-Math.max(0,A*2-.6)/.4;
      // turn about the grip, so recoil lifts the muzzle
      const gx=this.ox+720*k+sx+q*16-A*60,gy=this.oy+900*k+sy+q*9+dip*this.h*.2-A*30;
      x.translate(gx,gy);x.rotate(q*.085+tilt*.3);x.scale(k,k);x.translate(-720,-900);
      if(this.fl>0)this.burst(-40,70,620);
      x.drawImage(IMG.body,0,0);x.drawImage(IMG.slide,AXIS[0]*this.back*120,AXIS[1]*this.back*120);
      if(this.fl>0){x.globalCompositeOperation='lighter';this.burst(-30,60,300);}
      x.restore();}
    if(A>=.5&&up(IMG.aim)){const g=(A-.5)*2,k=this.bk*(.86+.14*g+this.kick*.05),q=this.kick;
      x.save();x.globalAlpha=Math.min(1,g*2.5);x.translate(this.w/2+sx*.25*(1-g)+(1-g)*30,this.h/2+sy*.2+(1-g)*50+q*-7);x.rotate(q*.012);
      if(this.fl>0){x.save();x.scale(k,k);this.burst(0,-10,560);x.restore();}
      x.scale(k,k);x.drawImage(IMG.aim,-SIGHT[0],-SIGHT[1]);x.restore();}
    for(const s of this.shells){s.t+=dt;if(s.t>.9)continue;s.vy+=1500*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=17*dt;x.save();x.translate(s.x,s.y);x.rotate(s.r);
      const g=x.createLinearGradient(0,-4,0,4);g.addColorStop(0,'#8a5a17');g.addColorStop(.35,'#ffe09a');g.addColorStop(1,'#7a4c10');x.fillStyle=g;x.fillRect(-9,-3.6,18,7.2);x.fillStyle='#5d3a0c';x.fillRect(-9,-4.2,2.4,8.4);x.restore();}
  }
  burst(cx,cy,s){const x=this.x;x.save();x.translate(cx,cy);x.rotate(this.spin);x.drawImage(this.star,-s/2,-s/2,s,s);x.restore();}
}
