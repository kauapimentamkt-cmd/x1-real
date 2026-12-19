import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
// First-person pistol. -z is forward, the bore runs along z.
export class Gun{
  constructor(canvas){
    this.r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    this.s=new T.Scene(); this.c=new T.PerspectiveCamera(42,1,.01,20);
    this.s.add(new T.HemisphereLight(0xffffff,0x554b50,1.7));
    const k=new T.DirectionalLight(0xffffff,2.6);k.position.set(-2,4,2);this.s.add(k);
    const q=new T.DirectionalLight(0xcfe0ff,1.6);q.position.set(3,1,-1);this.s.add(q);
    // fine grain for the polymer, coarser for the grip
    const grain=(n,rep,c)=>{const e=document.createElement('canvas');e.width=e.height=n;const q=e.getContext('2d'),im=q.createImageData(n,n);for(let i=0;i<n*n;i++){const v=128+(Math.random()-.5)*c;im.data.set([v,v,v,255],i*4);}q.putImageData(im,0,0);
      const t=new T.CanvasTexture(e);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t;};
    const steel=new T.MeshStandardMaterial({color:0x3b3d42,roughness:.4,metalness:.3,bumpMap:grain(128,3,60),bumpScale:.25});
    const poly=new T.MeshStandardMaterial({color:0x26272b,roughness:.65,bumpMap:grain(128,4,120),bumpScale:.5});
    const rough=new T.MeshStandardMaterial({color:0x18191b,roughness:.9,bumpMap:grain(64,7,255),bumpScale:2.2});
    const dark=new T.MeshStandardMaterial({color:0x111215,roughness:.9}),bright=new T.MeshStandardMaterial({color:0x8d9096,roughness:.3,metalness:.85});
    const glove=new T.MeshStandardMaterial({color:0x232327,roughness:.95,bumpMap:grain(64,5,200),bumpScale:1.2}), pad=new T.MeshStandardMaterial({color:0x38383f,roughness:.8});
    const brass=new T.MeshStandardMaterial({color:0xd79a35,roughness:.3,metalness:.6}), glow=new T.MeshBasicMaterial({color:0xf1f4ee});
    const g=this.g=new T.Group();this.s.add(g);
    const box=(p,m,w,h,d,x,y,z,r=.012,rx=0)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),m);o.position.set(x,y,z);o.rotation.x=rx;p.add(o);return o;};
    const cap=(p,m,r,a,b)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=new T.Mesh(new T.CapsuleGeometry(r,v.length(),5,12),m);
      o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());p.add(o);return o;};
    const cyl=(p,m,r,d,x,y,z,ax='z')=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,d,22),m);if(ax==='z')o.rotation.x=Math.PI/2;else o.rotation.z=Math.PI/2;o.position.set(x,y,z);p.add(o);return o;};
    // cross-section pulled along the bore, from z0 to z1
    const pull=(p,m,pts,z0,z1,bv=.006)=>{const s=new T.Shape(pts.map(q=>new T.Vector2(...q)));const o=new T.Mesh(new T.ExtrudeGeometry(s,{depth:z1-z0-2*bv,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:2}),m);o.position.z=z0+bv;p.add(o);return o;};
    // side profile (z,y) given a width
    const side=(p,m,pts,w,bv=.016)=>{const s=new T.Shape();s.moveTo(-pts[0][0],pts[0][1]);s.splineThru(pts.slice(1).map(q=>new T.Vector2(-q[0],q[1])));const o=new T.Mesh(new T.ExtrudeGeometry(s,{depth:w-2*bv,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:4,curveSegments:26}),m);o.rotation.y=Math.PI/2;o.position.x=-w/2+bv;p.add(o);return o;};
    // slide: own design, eight-sided with wide top bevels and slanted cuts front and rear
    const sl=this.slide=new T.Group();g.add(sl);
    const sec=[[-.066,.022],[.066,.022],[.066,.105],[.034,.155],[-.034,.155],[-.066,.105]];
    pull(sl,steel,sec,-.69,.28);
    for(const x of[-.0715,.0715]){for(let i=0;i<6;i++)box(sl,dark,.004,.078,.012,x,.064,.225-i*.031,.002,-.32);for(let i=0;i<4;i++)box(sl,dark,.004,.078,.012,x,.064,-.5-i*.031,.002,-.32);}
    box(sl,bright,.05,.05,.17,.036,.128,-.14,.01,0).rotation.z=-.5;box(sl,dark,.012,.05,.19,.069,.1,-.14,.004);
    pull(sl,dark,[[-.05,.034],[.05,.034],[.05,.1],[.026,.138],[-.026,.138],[-.05,.1]],.281,.291,.003);
    cyl(sl,steel,.017,.012,0,.084,.293);cyl(sl,dark,.008,.014,0,.084,.294);
    // sights
    box(sl,dark,.112,.022,.05,0,.168,.235,.005);box(sl,dark,.036,.036,.05,-.038,.188,.235,.005);box(sl,dark,.036,.036,.05,.038,.188,.235,.005);
    for(const x of[-.038,.038]){const d=new T.Mesh(new T.CircleGeometry(.0085,16),glow);d.position.set(x,.19,.2612);sl.add(d);}
    box(sl,dark,.024,.048,.05,0,.181,-.63,.005);const fd=new T.Mesh(new T.CircleGeometry(.0085,16),glow);fd.position.set(0,.19,-.6045);sl.add(fd);
    cyl(g,bright,.04,.1,0,.09,-.68);cyl(g,dark,.027,.102,0,.09,-.681);
    // frame with an accessory rail, round trigger guard, controls
    pull(g,poly,[[-.056,-.07],[.056,-.07],[.068,-.045],[.068,.016],[-.068,.016],[-.068,-.045]],-.66,.25,.006);
    for(let i=0;i<4;i++)box(g,dark,.1,.012,.022,0,-.075,-.6+i*.055,.003);
    const gd=new T.Mesh(new T.TorusGeometry(.098,.016,10,28,Math.PI*1.08),poly);gd.rotation.set(0,Math.PI/2,0);gd.rotation.z=Math.PI;gd.scale.set(1.15,1,1.5);gd.position.set(0,-.085,-.16);g.add(gd);
    const tr=new T.Mesh(new T.TorusGeometry(.07,.013,8,14,1.15),steel);tr.rotation.set(0,-Math.PI/2,0);tr.position.set(0,-.125,-.045);tr.rotation.z=0;tr.scale.set(1,1,1.3);g.add(tr);
    for(const x of[-.073,.073]){box(g,steel,.012,.022,.11,x,-.012,.02,.005);cyl(g,dark,.009,.008,x,-.04,-.09,'x');cyl(g,dark,.009,.008,x,-.045,.16,'x');}
    side(g,rough,[[.02,-.04],[.035,-.18],[.085,-.34],[.125,-.54],[.2,-.565],[.325,-.55],[.315,-.45],[.262,-.3],[.262,-.16],[.3,-.045],[.16,-.02],[.02,-.04]],.135);
    const mag=this.mag=new T.Group();g.add(mag);box(mag,steel,.092,.46,.15,0,-.32,.175,.015,-.24);box(mag,poly,.128,.036,.225,0,-.577,.225,.014,-.1);cyl(mag,brass,.026,.1,0,-.09,.11);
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
