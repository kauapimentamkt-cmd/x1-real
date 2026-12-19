// First-person pistol made from photo cut-outs, seen from behind and pointing forward.
// Units below are pixels of the images in arma/ (360 x 1380, all on the same grid).
const H=1380,TIP=[177,17],SIGHT=[180,209],GRIP=[180,900],TRAVEL=34;
const load=n=>{const i=new Image();i.src=`arma/${n}.webp?v=2`;return i;};
const IMG={body:load('corpo'),slide:load('ferrolho'),aim:load('mira')};
const up=i=>i.complete&&i.naturalWidth;
export class Gun{
  constructor(canvas){this.cv=canvas;this.x=canvas.getContext('2d');Object.assign(this,{ads:0,kick:0,back:0,fl:0,rel:-1,relDur:1.5,t:0,spin:0,shells:[]});
    const f=this.star=document.createElement('canvas');f.width=f.height=256;const x=f.getContext('2d');x.translate(128,128);
    const g=x.createRadialGradient(0,0,0,0,0,124);g.addColorStop(0,'#fff');g.addColorStop(.22,'#fff0b8');g.addColorStop(.55,'rgba(255,140,40,.6)');g.addColorStop(1,'rgba(255,70,20,0)');
    x.fillStyle=g;x.beginPath();for(let i=0;i<22;i++){const a=i/22*6.2832,r=i%2?42:92+(i*37%32);x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();
    this.resize();}
  resize(){const d=this.d=Math.min(devicePixelRatio||1,2.5);this.w=innerWidth;this.h=innerHeight;this.cv.width=this.w*d;this.cv.height=this.h*d;this.x.imageSmoothingQuality='high';this.drawn=false;
    const port=this.w<this.h,m=Math.min(this.w,this.h);this.k=m*.27/390*(port?1.12:1);   // hip scale
    // front sight sits just under and right of the crosshair; on tall screens the grip still runs off the bottom
    this.ox=this.w/2+m*.075;this.oy=Math.max(this.h/2+m*.075,this.h-H*this.k*.86);this.lean=-.07;
    this.bk=m*.36/254;}
  fire(){this.kick=1;this.back=1;this.fl=.06;this.spin=Math.random()*6;const p=this.port();
    this.shells.push({x:p[0],y:p[1],vx:260+Math.random()*130,vy:-330-Math.random()*110,r:Math.random()*6,t:0});if(this.shells.length>6)this.shells.shift();}
  port(){return this.ads>.5?[this.w/2+30,this.h/2+40]:[this.ox+95*this.k,this.oy+120*this.k];}
  reload(d){this.rel=0;this.relDur=d;}
  update(dt,aim,empty){this.t+=dt;const e=(a,b,k)=>a+(b-a)*(1-Math.exp(-k*dt)),x=this.x,d=this.d;
    this.ads=e(this.ads,aim&&this.rel<0?1:0,16);this.kick=e(this.kick,0,11);this.back=e(this.back,empty&&this.rel<0?1:0,22);this.fl-=dt;
    let tilt=0,dip=0;
    if(this.rel>=0){this.rel+=dt/this.relDur;const p=this.rel,S=(a,b)=>{const v=Math.min(1,Math.max(0,(p-a)/(b-a)));return v*v*(3-2*v);};
      tilt=S(0,.16)-S(.82,1);dip=S(.12,.32)-S(.5,.68)+.35*(S(.6,.64)-S(.64,.74));
      this.back=p>.74&&p<.87?1:(p<.74&&empty?1:this.back);if(p>=1)this.rel=-1;}
    x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,this.w,this.h);
    const sx=Math.sin(this.t*1.3)*2.2,sy=Math.sin(this.t*2.1)*2.6,A=this.ads;
    if(A<.5&&up(IMG.body)&&up(IMG.slide)){const k=this.k*(1+.14*A*2),q=this.kick,m2=Math.min(this.w,this.h)*.1;
      x.save();x.globalAlpha=1-Math.max(0,A*2-.6)/.4;
      // turn about the grip, so recoil lifts the muzzle
      const gx=this.ox+(GRIP[0]-TIP[0])*k+sx+60*k-A*m2,gy=this.oy+(GRIP[1]-TIP[1])*k+sy+q*10+dip*this.h*.2-A*20;
      x.translate(gx,gy);x.rotate(this.lean*(1-A)+q*.02+tilt*.42);x.scale(k*(1+q*.035),k*(1-q*.02));x.translate(-GRIP[0],-GRIP[1]-q*26);
      if(this.fl>0)this.burst(TIP[0],TIP[1]+18,430);
      x.drawImage(IMG.body,0,0);x.drawImage(IMG.slide,0,this.back*TRAVEL);
      x.restore();}
    if(A>=.5&&up(IMG.aim)){const g=(A-.5)*2,k=this.bk*(.86+.14*g+this.kick*.05),q=this.kick;
      x.save();x.globalAlpha=Math.min(1,g*2.5);x.translate(this.w/2+sx*.25*(1-g)+(1-g)*30,this.h/2+sy*.2+(1-g)*50+q*-7);x.rotate(q*.012);
      if(this.fl>0){x.save();x.scale(k,k);this.burst(0,-6,330);x.restore();}
      x.scale(k,k);x.drawImage(IMG.aim,-SIGHT[0],-SIGHT[1]);x.restore();}
    for(const s of this.shells){s.t+=dt;if(s.t>.9)continue;s.vy+=1500*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=17*dt;x.save();x.translate(s.x,s.y);x.rotate(s.r);
      const g=x.createLinearGradient(0,-4,0,4);g.addColorStop(0,'#8a5a17');g.addColorStop(.35,'#ffe09a');g.addColorStop(1,'#7a4c10');x.fillStyle=g;x.fillRect(-9,-3.6,18,7.2);x.fillStyle='#5d3a0c';x.fillRect(-9,-4.2,2.4,8.4);x.restore();}
  }
  burst(cx,cy,s){const x=this.x;x.save();x.translate(cx,cy);x.rotate(this.spin);x.drawImage(this.star,-s/2,-s/2,s,s);x.restore();}
}
