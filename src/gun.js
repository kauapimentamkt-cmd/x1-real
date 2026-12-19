import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
// First-person pistol. -z is forward, the bore runs along z.
export class Gun{
  constructor(canvas){
    this.r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    this.s=new T.Scene(); this.c=new T.PerspectiveCamera(42,1,.01,20);
    this.s.add(new T.HemisphereLight(0xffffff,0x554b50,1.7));
    const k=new T.DirectionalLight(0xffffff,2.6);k.position.set(-2,4,2);this.s.add(k);
    const q=new T.DirectionalLight(0xff5c9a,1.1);q.position.set(3,1,-1);this.s.add(q);
    const steel=new T.MeshStandardMaterial({color:0x2b2c31,roughness:.38,metalness:.55});
    const poly=new T.MeshStandardMaterial({color:0x17181b,roughness:.75});
    const glove=new T.MeshStandardMaterial({color:0x1d1d21,roughness:.92}), pad=new T.MeshStandardMaterial({color:0x34343b,roughness:.8});
    const pink=new T.MeshStandardMaterial({color:0xff2d7e,roughness:.45,emissive:0x5a0526});
    const brass=new T.MeshStandardMaterial({color:0xd79a35,roughness:.3,metalness:.6}), glow=new T.MeshBasicMaterial({color:0xc9ff6a});
    const g=this.g=new T.Group();this.s.add(g);
    const box=(p,m,w,h,d,x,y,z,r=.012,rx=0)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),m);o.position.set(x,y,z);o.rotation.x=rx;p.add(o);return o;};
    const cap=(p,m,r,a,b)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=new T.Mesh(new T.CapsuleGeometry(r,v.length(),5,12),m);
      o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());p.add(o);return o;};
    // slide
    const sl=this.slide=new T.Group();g.add(sl);
    box(sl,steel,.15,.15,.98,0,.09,-.2,.025);
    for(let i=0;i<6;i++)for(const x of[-.076,.076])box(sl,poly,.008,.11,.014,x,.09,.24-i*.032,.003);
    box(sl,poly,.008,.07,.2,.074,.12,-.16,.004);
    box(sl,poly,.034,.05,.04,-.042,.185,.23,.006);box(sl,poly,.034,.05,.04,.042,.185,.23,.006);
    for(const x of[-.042,.042]){const d=new T.Mesh(new T.CircleGeometry(.009,14),glow);d.position.set(x,.192,.2515);sl.add(d);}
    box(sl,poly,.026,.055,.04,0,.185,-.64,.006);const fd=new T.Mesh(new T.CircleGeometry(.011,14),pink);fd.position.set(0,.195,-.619);sl.add(fd);
    box(sl,pink,.1,.075,.012,0,.085,.293,.01);
    const barrel=new T.Mesh(new T.CylinderGeometry(.042,.042,.1,20),steel);barrel.rotation.x=Math.PI/2;barrel.position.set(0,.1,-.7);g.add(barrel);
    // frame, guard, grip
    box(g,poly,.135,.11,.86,0,-.03,-.18,.02);box(g,poly,.09,.04,.28,0,-.09,-.43,.01);
    box(g,poly,.04,.025,.26,0,-.215,-.13,.01);box(g,poly,.04,.15,.025,0,-.15,-.255,.01);
    box(g,steel,.026,.1,.03,0,-.135,-.1,.01,.25);
    box(g,poly,.135,.52,.22,0,-.3,.16,.035,-.2);
    const mag=this.mag=new T.Group();g.add(mag);box(mag,steel,.1,.48,.16,0,-.31,.165,.015,-.2);box(mag,pink,.14,.04,.23,0,-.565,.215,.012,-.2);
    // right hand
    const R=new T.Group();g.add(R);
    for(let i=0;i<3;i++){const y=-.17-i*.092,z=.005+i*.02;cap(R,glove,.045,[.1,y,z+.16],[.08,y,z]);cap(R,glove,.044,[.07,y,z-.02],[-.075,y-.008,z]);box(R,pad,.03,.06,.07,.145,y,z+.1,.015);}
    cap(R,glove,.04,[.11,-.08,.14],[.095,-.085,-.08]);cap(R,glove,.038,[.09,-.09,-.1],[.02,-.125,-.14]);
    box(R,glove,.12,.34,.2,.11,-.25,.23,.06,-.2);cap(R,glove,.048,[.07,-.06,.28],[-.1,-.03,.1]);
    cap(R,glove,.115,[.1,-.4,.34],[.36,-1.1,1.1]);cap(R,pad,.125,[.17,-.6,.55],[.2,-.67,.63]);
    // left hand
    const L=this.left=new T.Group();g.add(L);
    for(let i=0;i<4;i++){const y=-.13-i*.088;cap(L,glove,.045,[-.14,y-.02,.1],[-.1,y,-.06]);cap(L,glove,.042,[-.09,y,-.08],[.07,y+.01,-.055]);box(L,pad,.03,.055,.07,-.185,y-.01,.05,.015);}
    cap(L,glove,.046,[-.14,-.1,.16],[-.1,-.02,-.12]);box(L,glove,.11,.32,.18,-.15,-.27,.16,.055,-.2);
    cap(L,glove,.115,[-.15,-.4,.28],[-.5,-1.1,1]);cap(L,pad,.125,[-.24,-.6,.49],[-.28,-.67,.57]);
    // flash
    const fc=document.createElement('canvas');fc.width=fc.height=128;const x=fc.getContext('2d');x.translate(64,64);
    const gr=x.createRadialGradient(0,0,0,0,0,62);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'#ffe9a0');gr.addColorStop(.6,'rgba(255,120,40,.55)');gr.addColorStop(1,'rgba(255,60,80,0)');
    x.fillStyle=gr;x.beginPath();for(let i=0;i<20;i++){const a=i/20*6.283,r=i%2?22:50+(i*37%13);x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();
    this.flash=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(fc),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));this.flash.position.set(0,.1,-.85);g.add(this.flash);
    this.shells=[];for(let i=0;i<5;i++){const m=new T.Mesh(new T.CylinderGeometry(.018,.018,.07,10),brass);m.visible=false;this.s.add(m);this.shells.push({m,v:new T.Vector3(),t:9});}
    this.ads=0;this.kick=0;this.back=0;this.fl=0;this.rel=-1;this.relDur=1.5;this.t=0;this.si=0;this.lock=false;this.show=1;
    this.resize();
  }
  resize(){const w=innerWidth,h=innerHeight;this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));this.r.setSize(w,h,false);this.c.aspect=w/h;
    this.port=w<h;this.c.fov=this.port?52:42;this.c.updateProjectionMatrix();}
  fire(){this.kick=1;this.back=1;this.fl=.055;this.flash.material.rotation=Math.random()*6;
    const s=this.shells[this.si++%5];s.m.visible=true;s.t=0;this.g.updateMatrixWorld();s.m.position.copy(this.g.localToWorld(new T.Vector3(.09,.12,-.1)));s.v.set(1.1+Math.random()*.5,1.5+Math.random()*.5,.5);}
  reload(d){this.rel=0;this.relDur=d;}
  update(dt,aim,empty){this.t+=dt;const e=(a,b,k)=>a+(b-a)*(1-Math.exp(-k*dt));
    this.ads=e(this.ads,aim&&this.rel<0?1:0,14);this.kick=e(this.kick,0,11);this.back=e(this.back,empty&&this.rel<0?.85:0,24);this.fl-=dt;
    const a=this.ads,t=this.t,ho=this.port?.09:.2;
    let px=(1-a)*ho+Math.sin(t*1.3)*.005*(1-a),py=-.36*(1-a)-.2*a+Math.sin(t*2.1)*.006*(1-a),pz=-1.55*(1-a)-1.25*a,rx=.05*(1-a),ry=.1*(1-a),rz=0;
    let md=0,ld=0;
    if(this.rel>=0){this.rel+=dt/this.relDur;const p=this.rel,S=(a,b)=>{const v=Math.min(1,Math.max(0,(p-a)/(b-a)));return v*v*(3-2*v);};
      const tilt=S(0,.18)-S(.8,1);rz=tilt*.5;rx+=tilt*.35;py+=tilt*.08;md=S(.15,.32)-S(.45,.65);ld=S(.1,.32)-S(.45,.68);this.back=p>.74&&p<.86?.9:(p<.74&&empty?.85:this.back);
      if(p>=1)this.rel=-1;}
    this.mag.position.set(0,-md*.9,md*.2);this.left.position.set(-ld*.15,-ld*.9,ld*.25);
    const k=this.kick*(1-.35*a);this.g.position.set(px,py+k*.035,pz+k*.13);this.g.rotation.set(rx+k*.2,ry,rz+k*.03);
    this.slide.position.z=this.back*.2;this.flash.visible=this.fl>0;this.flash.scale.setScalar(.55+Math.random()*.2);
    for(const s of this.shells)if(s.m.visible){s.t+=dt;s.v.y-=6*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=14*dt;s.m.rotation.z+=9*dt;if(s.t>.8)s.m.visible=false;}
    this.r.render(this.s,this.c);}
}
