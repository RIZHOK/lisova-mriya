/* Геометрія квартири 3С2 і всіх варіантів дизайну. Метри; x — праворуч по плану, z — вниз по аркушу, y — вгору.
   Цей самий файл використовує і сторінка, і офлайн-прорахунок світла, тому порядок побудови має бути однаковим. */
(function(root){
const T=root.THREE,PI=Math.PI,H=2.68,SILL=.5,WTOP=2.4,DH=2.08;

/* ---------- матеріали: c — середній колір (його ж бачить прорахунок світла), t — текстура, s — метрів на повтор ---------- */
const MAT={
 paint:{c:'#d8d0c3',r:.92},wallL:{c:'#f1ece3',r:.95},grey0:{c:'#c9c6c0',r:.95},ceil:{c:'#f4f2ed',r:1},base:{c:'#f6f4ef',r:.6},trim:{c:'#efeae0',r:.6},
 frame:{c:'#f4f4f2',r:.5},slab:{c:'#cfc7b8',r:.95},screed:{c:'#b4b0a8',r:.95,t:'screed',s:2},
 terrazzo:{c:'#cfc6b5',r:.28,t:'terrazzo',s:2.4,m:.02},oakF:{c:'#c9b393',r:.55,t:'oakF',s:2},oakF2:{c:'#c59f69',r:.55,t:'oakF2',s:1.5},pietra:{c:'#cdc5b9',r:.4,t:'pietra',s:1.2},tileB:{c:'#c3d2da',r:.3,t:'tileB',s:.6},
 walnut:{c:'#8a6c5a',r:.55,t:'walnut',s:1.6},walnutD:{c:'#5f483b',r:.6},oak:{c:'#c69a68',r:.55,t:'oakV',s:1.2},oakD:{c:'#8a6238',r:.65},
 trinity:{c:'#dccfc3',r:.18,t:'trinity',s:1.8},mauree:{c:'#35261f',r:.12,t:'mauree',s:1.7},crema:{c:'#dccdb3',r:.2,t:'crema',s:1.8},stone:{c:'#e6e0d6',r:.25,t:'stone',s:1.4},
 cash:{c:'#bfb5a8',r:.6},cashD:{c:'#a89e92',r:.6},cream:{c:'#e6dfd4',r:.55},creamD:{c:'#cfc6b9',r:.6},white:{c:'#f5f4f1',r:.4},cer:{c:'#fbfbfa',r:.12},line:{c:'#8f867b',r:.8},dark:{c:'#262729',r:.35},black:{c:'#17181a',r:.5},blackT:{c:'#211f1f',r:.42,t:'blackT',s:.8},
 graph:{c:'#3b3c3f',r:.55},graphD:{c:'#2a2b2d',r:.6},steel:{c:'#8d8f92',r:.32,m:.75},chrome:{c:'#c9ccce',r:.16,m:1},brass:{c:'#cfae74',r:.34,m:.72},brassL:{c:'#d3b680',r:.42,m:.5},
 greenS:{c:'#747e62',r:1,t:'boucle',s:.35,b:.6},greenB:{c:'#48533f',r:1,t:'boucle',s:.35,b:.6},greenT:{c:'#43503d',r:1},boucle:{c:'#d9d2c7',r:1,t:'boucle',s:.3,b:.6},taupe:{c:'#85786c',r:1,t:'boucle',s:.35,b:.4},shell:{c:'#b9b0a3',r:1,t:'cloth',s:.4},
 linen:{c:'#efeae2',r:1,t:'cloth',s:.5},brownC:{c:'#6f594c',r:1},darkP:{c:'#4b423b',r:1},rugG:{c:'#c2bdb5',r:1,t:'rugG',s:2.6},rugB:{c:'#c4baac',r:1,t:'rugB',s:1.2},rugD:{c:'#2f3032',r:1,t:'rugD',s:1.2},rugW:{c:'#ddd3c2',r:1,t:'cloth',s:.4},
 curT:{c:'#9a8d81',r:1,ds:1,t:'cloth',s:.4},curB:{c:'#54423a',r:1,ds:1,t:'cloth',s:.4},curL:{c:'#c5bdb2',r:1,ds:1,t:'cloth',s:.4},curW:{c:'#dfd9cd',r:1,ds:1,t:'cloth',s:.4},
 pink:{c:'#d3a08e',r:.85},pinkR:{c:'#d3a08e',r:.7,t:'ribs',s:.12},pinkU:{c:'#b98474',r:1,t:'cloth',s:.4},pinkQ:{c:'#dccfc6',r:1,t:'dotsQ',s:.3},dots:{c:'#efe9e2',r:.95,t:'dots',s:.9},
 sage:{c:'#9fae9b',r:.85},sageR:{c:'#9fae9b',r:.7,t:'ribs',s:.12},sageU:{c:'#74866f',r:1,t:'cloth',s:.4},sageQ:{c:'#d3d8cf',r:1,t:'dotsQ',s:.3},dotsS:{c:'#ecebe4',r:.95,t:'dotsS',s:.9},starW:{c:'#f3efe8',r:.5,t:'starW',s:1.3},
 ribs:{c:'#e4ded3',r:.75,t:'ribs',s:.12},ribsC:{c:'#ded5c8',r:.5,t:'ribs',s:.06},
 kGreen:{c:'#6f9a8b',r:.7},gVel:{c:'#2f6b5d',r:.95},ochre:{c:'#d08a3c',r:.95},grey:{c:'#9aa3a4',r:.9},splash:{c:'#c3d5de',r:.3},leaf:{c:'#567a3e',r:.8},leafD:{c:'#3f3a2c',r:.9},pot:{c:'#b9653a',r:.9},teddy:{c:'#b08a5d',r:1},basket:{c:'#c9ab7a',r:1},
 red:{c:'#9c3a30',r:.8},book1:{c:'#d9d3c6',r:.9},book2:{c:'#6c6f73',r:.9},book3:{c:'#8f6d4e',r:.9},paper:{c:'#f4f1ea',r:1},towel:{c:'#f1ede6',r:1,t:'cloth',s:.25},orange:{c:'#e0701f',r:.7},void:{c:'#1e1512',r:1},artA:{c:'#8b9a86',r:.9,t:'art',s:1},
 /* без прорахованого світла */
 glass:{c:'#dfeaec',x:1,glass:.05},glassS:{c:'#e4ecec',x:1,glass:.07},smoke:{c:'#2b2624',x:1,glass:.72},tulle:{c:'#ffffff',x:1},em0:{c:'#fff1dc',x:1},em1:{c:'#fff1dc',x:1},tv:{c:'#0b0c0e',x:1},mirror:{c:'#aeb6b6',x:1}
};
/* шапка зрізу стін, як штриховка на плані */
const CAP={b:'#3a2c24',m:'#9a7a4c'};

/* ---------- примітиви ---------- */
const V3=(x,y,z)=>new T.Vector3(x,y,z);
const cache={};
function flatGeo(g){const n=g.index?g.toNonIndexed():g;return n}
function boxG(w,h,d){return flatGeo(new T.BoxGeometry(w,h,d))}
function softG(w,h,d,r,s,puff){r=Math.min(r,w/2,h/2,d/2);const k=puff?4:1,n=2*s+k,g=new T.BoxGeometry(1,1,1,n,n,n),p=g.attributes.position,no=g.attributes.normal,hf=[w/2,h/2,d/2];
 const m=(t,q)=>{const i=Math.round((t+.5)*n);if(i<=s)return-q+r*(1-Math.cos(i/s*PI/2));if(i>=s+k)return q-r*(1-Math.cos((n-i)/s*PI/2));return-q+r+(2*q-2*r)*(i-s)/k};
 for(let i=0;i<p.count;i++){const a=[m(p.getX(i),hf[0]),m(p.getY(i),hf[1]),m(p.getZ(i),hf[2])],c=a.map((v,j)=>Math.max(-hf[j]+r,Math.min(hf[j]-r,v))),e=a.map((v,j)=>v-c[j]);let l=Math.sqrt(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]);
  let N=l>1e-9?e.map(v=>v/l):[no.getX(i),no.getY(i),no.getZ(i)];const q=c.map((v,j)=>v+N[j]*r);
  if(puff){const f=(1-(2*q[0]/w)**2)*(1-(2*q[2]/d)**2)*puff;q[1]+=Math.sign(q[1])*Math.max(0,f)*Math.abs(N[1])}
  p.setXYZ(i,...q);no.setXYZ(i,...N)}
 return flatGeo(g)}
const cylG=(r1,r2,h,n,open)=>flatGeo(new T.CylinderGeometry(r1,r2,h,n,1,!!open)),sphG=(r,a,b)=>flatGeo(new T.SphereGeometry(r,a||12,b||8));

class Builder{
 constructor(rooms){this.parts=[];this.lights=[];this.solids=[];this.hot=[];this.mirrors=[];this.curt=[];this.doors=[];this.m=new T.Matrix4();this.rooms=rooms;this.dyn='';this.seed=11}
 rnd(){return(this.seed=(this.seed*16807)%2147483647)/2147483647}
 at(x,z,rot,fn,y=0){const o=this.m.clone();this.m=o.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(rot||0));fn(this);this.m=o}
 /* локальна система: стіна в z=0, дивимось на +z, x уздовж стіни */
 W(side,plane,start,len,fn){if(side==='n')this.at(start,plane,0,fn);else if(side==='s')this.at(start+len,plane,PI,fn);else if(side==='w')this.at(plane,start+len,PI/2,fn);else this.at(plane,start,-PI/2,fn)}
 add(mat,geo,x,y,z,o={}){const l=new T.Matrix4();if(o.rx||o.ry||o.rz)l.makeRotationFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0));l.setPosition(x,y,z);const p={mat,geo,m:this.m.clone().multiply(l),dyn:o.dyn||this.dyn,g:o.g,cap:o.cap,t:o.t,nb:o.nb};this.parts.push(p);return p}
 box(mat,x0,y0,z0,x1,y1,z1,o){return this.add(mat,boxG(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,o)}
 soft(mat,x0,y0,z0,x1,y1,z1,r=.05,o={}){return this.add(mat,softG(x1-x0,y1-y0,z1-z0,r,o.s||2,o.puff),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,o)}
 cyl(mat,x,y0,y1,z,r,o={}){return this.add(mat,cylG(o.top===undefined?r:o.top,r,y1-y0,o.n||20,o.open),x,(y0+y1)/2,z,o)}
 sph(mat,x,y,z,r,o={}){const g=sphG(r,o.n||12,o.k||8);if(o.sc)g.scale(...o.sc);return this.add(mat,g,x,y,z,o)}
 rod(mat,a,b,r,o={}){const d=V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),g=cylG(r,r,l,o.n||8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize()));return this.add(mat,g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,o)}
 tube(mat,pts,r,o={}){return this.add(mat,flatGeo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V3(...p))),o.n||24,r,8,!!o.closed)),0,0,0,o)}
 tor(mat,x,y,z,R,r,o={}){const g=flatGeo(new T.TorusGeometry(R,r,8,o.n||40));if(!o.vert)g.rotateX(PI/2);return this.add(mat,g,x,y,z,o)}
 lathe(mat,x,y,z,pts,o={}){return this.add(mat,flatGeo(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),o.n||24)),x,y,z,o)}
 ext(mat,shape,depth,x,y,z,o={}){return this.add(mat,flatGeo(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:o.cs||10})),x,y,z,o)}
 shp(mat,shape,x,y,z,o={}){return this.add(mat,flatGeo(new T.ShapeGeometry(shape,o.cs||16)),x,y,z,o)}
 w(x,y,z){return V3(x,y,z).applyMatrix4(this.m).toArray()}
 dir(x,y,z){return V3(x,y,z).transformDirection(this.m).toArray()}
 sol(x0,z0,x1,z1){const a=this.w(x0,0,z0),b=this.w(x1,0,z1);this.solids.push([Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2])])}
 light(g,type,o){this.lights.push({g,type,p:this.w(...o.p),q:o.q?this.w(...o.q):null,I:o.I,c:o.c||[1,.93,.84],d:o.d?this.dir(...o.d):[0,-1,0],e:o.e||0,r:o.r||.04})}
 touch(type,x0,y0,z0,x1,y1,z1,data={}){const a=this.w(x0,y0,z0),b=this.w(x1,y1,z1);this.hot.push({type,b:[0,1,2].map(i=>Math.min(a[i],b[i])).concat([0,1,2].map(i=>Math.max(a[i],b[i]))),c:[0,1,2].map(i=>(a[i]+b[i])/2),...data})}
 mirror(shape,x,y,z,w,h){const i=this.mirrors.length;this.shp('mirror',shape,x,y,z,{dyn:'mir'+i});this.mirrors.push({p:this.w(x,y,z),c:this.w(x+w/2,y+h/2,z),n:this.dir(0,0,1),u:this.dir(1,0,0),w,h})}
}
/* контури */
const rectS=(w,h)=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(w,0);s.lineTo(w,h);s.lineTo(0,h);s.closePath();return s};
const pillS=(w,h,i=0)=>{const s=new T.Shape(),r=w/2-i;s.absarc(w/2,h-w/2,r,0,PI,false);s.absarc(w/2,w/2,r,PI,2*PI,false);s.closePath();return s};
const rrS=(S,x0,y0,x1,y1,q)=>{const s=new S();s.moveTo(x0+q,y0);s.lineTo(x1-q,y0);s.quadraticCurveTo(x1,y0,x1,y0+q);s.lineTo(x1,y1-q);s.quadraticCurveTo(x1,y1,x1-q,y1);s.lineTo(x0+q,y1);s.quadraticCurveTo(x0,y1,x0,y1-q);s.lineTo(x0,y0+q);s.quadraticCurveTo(x0,y0,x0+q,y0);return s};

/* ---------- план ---------- */
const OUT=[[-2.89,-.27],[7.325,-.27],[7.325,10.88],[-.27,10.88],[-.27,4.5],[-2.29,4.5],[-2.29,2.95],[-3.3,2.95],[-3.3,.37],[-2.89,.37]];
const WALLS=[['m',-2.89,-.27,-2.645,.37],['b',-2.645,-.27,-1.15,0],['m',-1.15,-.27,5.44,0],['b',5.44,-.27,7.325,0],['m',6.925,0,7.325,.836],['b',6.925,3,7.325,4.336],['b',6.925,6.113,7.325,7.448],['b',6.925,9.213,7.325,10.88],['b',-.27,9,0,10.88],['m',0,10.475,.67,10.88],['m',2.466,10.475,2.86,10.88],['b',2.86,10.475,4.188,10.88],['m',5.966,10.475,6.925,10.88],['m',-.27,4.5,0,9],['m',-2.29,4.25,-1.73,4.5],['b',-1.73,4.25,0,4.5],['m',-2.29,2.95,-2.03,4.25],['m',-3.3,2.69,-2.03,2.95],['m',-3.3,1.66,-3.025,2.69],['m',-3.3,.37,-2.645,.645],['m',-.88,0,0,.645],['m',-.52,2.69,0,4.25],['b',3.215,3.4,3.485,4.895]];
const P0=[[0,3.32,1.965,3.435],[1.85,3.435,1.965,4.754],[1.85,5.523,1.965,6.91],[0,6.91,1.99,7.025],[2.83,6.91,3.13,7.025],[3.973,6.91,6.925,7.025],[2.935,7.025,3.07,10.475],[-2.03,2.69,-1.316,2.805],[-.578,2.69,-.52,2.805]];
const P2=[[3.485,3.4,6.925,3.52],[3.215,4.895,3.345,5.86],[3.345,5.745,4.165,5.86],[4.03,5.86,4.165,5.92],[4.03,6.755,4.165,6.91]];
const WINS=[{r:[6.925,.836,7.325,3],n:3,s:'e'},{r:[6.925,4.336,7.325,6.113],n:2,s:'e'},{r:[6.925,7.448,7.325,9.213],n:2,s:'e'},{r:[.67,10.475,2.466,10.88],n:2,s:'s'},{r:[4.188,10.475,5.966,10.88],n:2,s:'s'}];
const DOORS=[{id:'main',r:[-3.3,.645,-3.025,1.66],h:[-3.3,.66],d:[0,1],o:-1.35,main:1},{id:'wc',r:[-1.316,2.69,-.578,2.805],h:[-1.31,2.69],d:[1,0],o:1.4},{id:'bath',r:[1.85,4.754,1.965,5.523],h:[1.965,5.515],d:[0,-1],o:-1.4},{id:'r2',r:[4.03,5.92,4.165,6.755],h:[4.165,6.745],d:[0,-1],o:-1.4,p2:1},{id:'r3',r:[1.99,6.91,2.83,7.025],h:[2.82,7.025],d:[-1,0],o:1.4},{id:'r1',r:[3.13,6.91,3.973,7.025],h:[3.14,7.025],d:[1,0],o:-1.4}];
const RP={1:[[3.07,7.025],[6.925,7.025],[6.925,10.475],[3.07,10.475]],2:[[3.485,3.52],[6.925,3.52],[6.925,6.91],[4.165,6.91],[4.165,5.745],[3.345,5.745],[3.345,4.895],[3.485,4.895]],3:[[0,7.025],[2.935,7.025],[2.935,10.475],[0,10.475]],4:[[0,0],[6.925,0],[6.925,3.4],[3.215,3.4],[3.215,3.32],[0,3.32]],5:[[0,3.435],[1.85,3.435],[1.85,6.91],[0,6.91]],6:[[-2.03,2.805],[-.52,2.805],[-.52,4.25],[-2.03,4.25]],7:[[1.965,3.32],[3.215,3.32],[3.215,5.86],[4.03,5.86],[4.03,6.91],[1.965,6.91]],8:[[-2.645,0],[-.88,0],[-.88,.645],[0,.645],[0,2.69],[-3.025,2.69],[-3.025,.645],[-2.645,.645]],
 42:[[0,0],[6.925,0],[6.925,6.91],[4.03,6.91],[4.03,5.86],[3.215,5.86],[3.215,3.32],[0,3.32]],
 99:[[-2.645,0],[-.88,0],[-.88,.645],[0,.645],[0,0],[6.925,0],[6.925,10.475],[0,10.475],[0,2.69],[-.52,2.69],[-.52,4.25],[-2.03,4.25],[-2.03,2.69],[-3.025,2.69],[-3.025,.645],[-2.645,.645]]};
const planS=p=>{const s=new T.Shape();p.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));return s};
const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};

function shell(b,v){
 const wm=v.wall||'paint',wall=(t,x0,z0,x1,z1,y0=0,y1=H)=>{b.box(wm,x0,y0,z0,x1,y1,z1,{cap:CAP[t],t:.055});if(!y0&&y1>.6&&!v.raw)b.box('base',x0-.012,.001,z0-.012,x1+.012,.07,z1+.012,{cap:CAP[t],t:.12})};
 const flat=(p,mat,y,dyn)=>b.add(mat,flatGeo(new T.ShapeGeometry(planS(p))),0,y,0,{rx:-PI/2,t:.04,dyn});
 {const g=flatGeo(new T.ExtrudeGeometry(planS(OUT),{depth:.28,bevelEnabled:false}));b.add('slab',g,0,-.282,0,{rx:-PI/2,t:.3})}
 v.rooms.forEach(r=>flat(RP[r.p||r.n],v.floors[r.n]||v.floors[0],.002));
 (v.thr||[]).forEach(([m,x0,z0,x1,z1])=>flat([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],m,.001));
 {const g=flatGeo(new T.ShapeGeometry(planS(OUT)));b.add('ceil',g,0,H,0,{rx:PI/2,t:.07,dyn:'ceil'});const l=b.parts[b.parts.length-1];l.geo.scale(1,-1,1);const a=l.geo.attributes.position.array;for(let i=0;i<a.length;i+=9)for(let k=0;k<3;k++){const t=a[i+k];a[i+k]=a[i+3+k];a[i+3+k]=t}l.geo.computeVertexNormals()}
 WALLS.forEach(w=>wall(...w));v.parts.forEach(w=>wall('m',...w));
 b.box('orange',-3.03,1.35,2.11,-3.008,1.85,2.59,{t:.1});
 WINS.forEach(({r:[x0,z0,x1,z1],n,s},wi)=>{wall('m',x0,z0,x1,z1,0,SILL);wall('m',x0,z0,x1,z1,WTOP,H);if(!v.raw)b.box('base',x0-.012,.001,z0-.012,x1+.012,.07,z1+.012,{t:.12});
  const e=s==='e',a=e?z0:x0,c=e?z1:x1,q=(e?x0:z0)+.24,f=.055,P=(m,p0,p1,y0,y1,t,o)=>e?b.box(m,q-t/2,y0,p0,q+t/2,y1,p1,o):b.box(m,p0,y0,q-t/2,p1,y1,q+t/2,o);
  P('frame',a,c,SILL,SILL+f,.08);P('frame',a,c,WTOP-f,WTOP,.08);for(let i=0;i<=n;i++){const k=a+(c-a)*i/n,t=Math.min(Math.max(k-f/2,a),c-f);P('frame',t,t+f,SILL,WTOP,.08)}
  P('glass',a+f,c-f,SILL+f,WTOP-f,.01);e?b.box('white',x0-.1,SILL,z0-.03,x0+.2,SILL+.03,z1+.03):b.box('white',x0-.03,SILL,z0-.1,x1+.03,SILL+.03,z0+.2);
  if(!v.raw)b.touch('curt',...(e?[x0-.25,.1,z0-.35,x0+.05,H,z1+.35]:[x0-.35,.1,z0-.25,x1+.35,H,z0+.05]),{win:wi})});
 v.doors.forEach(d=>{const[x0,z0,x1,z1]=d.r,ver=x1-x0<z1-z0,mt=d.main?(v.oakDoors?'oakD':'walnut'):(v.oakDoors?'white':'trim'),j=.04,e=.014;wall('m',x0,z0,x1,z1,DH,H);
  if(ver){b.box(mt,x0-e,0,z0-.03,x1+e,DH+.03,z0+j);b.box(mt,x0-e,0,z1-j,x1+e,DH+.03,z1+.03);b.box(mt,x0-e,DH-j,z0+j,x1+e,DH+.03,z1-j)}else{b.box(mt,x0-.03,0,z0-e,x0+j,DH+.03,z1+e);b.box(mt,x1-j,0,z0-e,x1+.03,DH+.03,z1+e);b.box(mt,x0+j,DH-j,z0-e,x1-j,DH+.03,z1+e)}
  const L=(ver?z1-z0:x1-x0)-.085,dy='door'+b.doors.length;b.dyn=dy;b.at(d.h[0],d.h[1],Math.atan2(-d.d[1],d.d[0])+(d.main?0:d.o),()=>{const top=DH-j-.006;b.box(mt,.042,.008,-.02,.042+L,top,.02,{t:.05});
    if(!d.main&&!v.oakDoors)for(const s of[1,-1])for(const[a,c]of[[.16,.92],[1.04,top-.14]])for(const q of[[.14,a,L-.06,a+.018],[.14,c-.018,L-.06,c],[.14,a+.018,.158,c-.018],[L-.078,a+.018,L-.06,c-.018]])b.box('creamD',q[0],q[1],s*.02,q[2],q[3],s*.026,{t:.2});
    for(const s of[1,-1]){b.cyl('brass',L-.02,1.0,1.045,s*.024,.024,{rx:PI/2,n:14});b.rod('brass',[L-.02,1.022,s*.02],[L-.02,1.022,s*.065],.009);b.rod('brass',[L-.02,1.022,s*.065],[L-.15,1.022,s*.065],.009)}
    b.touch('door',.02,0,-.12,L+.05,DH,.12,{door:b.doors.length})});b.dyn='';b.doors.push({h:d.h,open:d.main?0:d.o,main:!!d.main,r:d.r,wide:L,a0:Math.atan2(-d.d[1],d.d[0])})});
}

/* ---------- деталі ---------- */
/* фасади: сітка nx×ny на площині z, fr — фрезерована рамка, h — ручка */
function fronts(b,mat,x0,x1,y0,y1,z,nx,ny,o={}){const g=.0025,W=(x1-x0)/nx;const ys=Array.isArray(ny)?ny:Array.from({length:ny+1},(_,i)=>y0+(y1-y0)*i/ny);
 for(let i=0;i<nx;i++)for(let j=0;j<ys.length-1;j++){const a=x0+W*i+g,c=x0+W*(i+1)-g,p=ys[j]+g,q=ys[j+1]-g;b.box(mat,a,p,z,c,q,z+.018,{t:.06,g:o.g});
  if(o.fr){const f=.05,t=.007,m=o.fr===1?mat:o.fr;b.box(m,a,p,z+.018,a+f,q,z+.018+t,{t:.2});b.box(m,c-f,p,z+.018,c,q,z+.018+t,{t:.2});b.box(m,a+f,p,z+.018,c-f,p+f,z+.018+t,{t:.2});b.box(m,a+f,q-f,z+.018,c-f,q,z+.018+t,{t:.2})}
  if(o.h==='top')b.box(o.hm||'brass',(a+c)/2-Math.min(.1,W*.3),q-.012,z+.018,(a+c)/2+Math.min(.1,W*.3),q-.002,z+.045);
  if(o.h==='long'){const s=i%2?a+.035:c-.035;b.box(o.hm||'brass',s-.009,o.hy||.75,z+.018,s+.009,(o.hy||.75)+1.18,z+.045)}
  if(o.h==='round'){const s=i%2?a:c;b.cyl('oak',s+(i%2?.055:-.055),-.006,.006,0,.05,{rx:PI/2,n:20}).m.multiply(new T.Matrix4());b.parts[b.parts.length-1].m=b.m.clone().multiply(new T.Matrix4().makeTranslation(s+(i%2?.06:-.06),o.hy||1.05,z+.024)).multiply(new T.Matrix4().makeRotationX(PI/2))}}}
const spot=(b,x,z,I=1.5,g=0)=>{b.cyl('white',x,H-.012,H-.002,z,.05,{n:18,dyn:'ceil'});b.cyl('em'+g,x,H-.016,H-.011,z,.034,{n:16,dyn:'ceil'});b.light(g,'spot',{p:[x,H-.03,z],I,e:3,r:.03});b.touch('lamp'+g,x-.09,H-.12,z-.09,x+.09,H,z+.09)};
const led=(b,x0,y0,z0,x1,y1,z1,I=.5,d=[0,-1,0],e=.6,g=1)=>{b.box('em'+g,x0,y0,z0,x1,y1,z1,{});b.light(g,'line',{p:[x0,(y0+y1)/2,(z0+z1)/2],q:[x1,(y0+y1)/2,(z0+z1)/2],I,d,e,r:.01});b.touch('lamp'+g,x0,y0-.08,z0-.06,x1,y1+.04,z1+.06)};
const cove=(b,side,plane,a,c,I=.32)=>b.W(side,plane,a,c-a,()=>{b.box('em1',.02,H-.012,.012,c-a-.02,H-.002,.035,{dyn:'ceil'});b.light(1,'line',{p:[.02,H-.03,.05],q:[c-a-.02,H-.03,.05],I:I*(c-a),d:[0,-1,0],e:.7,r:.01});b.touch('lamp1',0,H-.15,0,c-a,H,.1)});
const vase=(b,x,y,z,k=1,m='black')=>b.lathe(m,x,y,z,[[0,0],[.05*k,0],[.085*k,.05*k],[.08*k,.11*k],[.03*k,.15*k],[.034*k,.17*k]],{n:18});
const twigs=(b,x,y,z,h,n,m='leafD')=>{for(let i=0;i<n;i++){const a=i*2.4,k=.06+.08*b.rnd(),t=[x+Math.cos(a)*k,y+h*(.7+.3*b.rnd()),z+Math.sin(a)*k];b.rod(m,[x,y,z],t,.0025,{n:4});for(let j=0;j<4;j++){const s=.45+j*.17;b.sph(m,x+(t[0]-x)*s+.012*Math.cos(j*2+i),y+(t[1]-y)*s,z+(t[2]-z)*s+.012*Math.sin(j*2+i),.016,{n:6,k:4,sc:[1,1.5,.5],t:.3})}}};
const bouquet=(b,x,y,z,k=1)=>{b.cyl('glassS',x,y,y+.16*k,z,.05*k,{top:.06*k});for(let i=0;i<26;i++){const a=i*2.4,r=.13*k*Math.sqrt((i+.5)/26);b.sph('leaf',x+Math.cos(a)*r,y+(.3-.9*r)*k+.03*b.rnd(),z+Math.sin(a)*r,.035*k,{n:7,k:5,t:.1})}for(let i=0;i<5;i++)b.rod('leaf',[x,y+.02,z],[x+.05*Math.cos(i*1.3),y+.2*k,z+.05*Math.sin(i*1.3)],.003,{n:4})};
const plant=(b,x,z,h)=>{b.cyl('white',x,0,.34,z,.12,{top:.16});b.cyl('oakD',x,.3,.4+h*.7,z,.012,{n:6});for(let i=0;i<17;i++){const a=i*2.4,k=.09+.17*((i*7)%5)/5;b.sph('leaf',x+Math.cos(a)*k,.5+h*i/17,z+Math.sin(a)*k,.12,{n:8,k:6,sc:[.55,1.4,.16],ry:-a,rz:.6,t:.08})}b.sol(x-.16,z-.16,x+.16,z+.16)};
const books=(b,x0,x1,y,z,d=.16)=>{let x=x0;while(x<x1-.02){const w=.018+.022*b.rnd(),h=.18+.07*b.rnd();b.box(['book1','book2','book3','paper','red','book1'][Math.floor(b.rnd()*6)],x,y,z,Math.min(x+w,x1),y+h,z+d,{t:.12});x+=w+.002}};
const towels=(b,x,y,z,w=.26,d=.2,n=4,m='towel')=>{for(let i=0;i<n;i++)b.soft(m,x-w/2,y+i*.045,z-d/2,x+w/2,y+i*.045+.043,z+d/2,.018,{t:.1})};
const cushion=(b,m,x,y,z,s,rx,ry)=>b.soft(m,x-s/2,y-s/2,z-.06,x+s/2,y+s/2,z+.06,.055,{rx,ry,s:2,t:.06});
const ac=(b,x,y=2.28)=>{b.soft('white',x,y,.005,x+.82,y+.28,.2,.04,{t:.08});b.box('line',x+.06,y+.03,.198,x+.76,y+.036,.203,{t:.3})};
const tvSet=(b,x,y,w,z=.03)=>{const h=w*.565;b.box('black',x,y,z,x+w,y+h,z+.03);b.shp('tv',rectS(w-.016,h-.016),x+.008,y+.008,z+.0315,{dyn:'tv'});b.touch('tv',x,y,0,x+w,y+h,z+.06)};
const rug=(b,m,x0,z0,x1,z1)=>b.box(m,x0,.004,z0,x1,.02,z1,{t:.045});
/* штори: в локальній системі вікна */
function curtains(b,wi,mats){const{r:[x0,z0,x1,z1],s}=WINS[wi],e=s==='e',a=e?z0:x0,c=e?z1:x1,E=mats.ext||.3,A=a-E,C=c+(mats.ext2||E),L=C-A;
 const wave=(w,n,amp,z,h)=>{const N=n*8,p=[],no=[];for(let i=0;i<N;i++)for(const q of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const t=(i+q[0])/N,k=2*PI*n*t;p.push(t*w,.015+q[1]*(h-.015),z+amp*Math.sin(k));const d=amp*2*PI*n/w*Math.cos(k),l=Math.sqrt(1+d*d);no.push(-d/l,0,1/l)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));return g};
 b.W(s,e?x0:z0,A,L,()=>{const ms=mats.m,k=ms.length;let off=0;ms.forEach((m,i)=>{const w=(mats.w||.3)/k*(k>1?1.25:1),z=.13+.05*i;for(const side of[0,1]){const id='cur'+b.curt.length;b.add(m,wave(w,Math.round(w/.05),.028,z,H-.02),side?L-w-off:off,0,0,{dyn:id,t:.05});const wa=b.w(side?L-off:off,0,0),wc=b.w(L/2,0,0),ax=e?2:0;b.curt.push({win:wi,anchor:wa[ax],ax,k:(Math.abs(wc[ax]-wa[ax])+.02)/w,id,main:i===(mats.close||0)})}off+=w*.8});
  b.add('tulle',wave(L-.06,Math.round(L/.11),.018,.075,H-.02),.03,0,0,{dyn:'tul'+wi});
  b.box('white',.02,H-.03,.06,L-.02,H-.003,.2,{dyn:'ceil'})})}

/* люстри */
const pearls=(b,x,z,R=.46,y=2.02,I=4.6)=>{const n=28;for(let i=0;i<n;i++){const a=2*PI*i/n;b.sph('em0',x+Math.cos(a)*R,y,z+Math.sin(a)*R,.045,{n:12,k:8})}b.tor('brass',x,y,z,R,.008,{n:48});for(let i=0;i<3;i++){const a=2*PI*i/3+.4;b.rod('dark',[x+Math.cos(a)*R,y,z+Math.sin(a)*R],[x+Math.cos(a)*.09,2.4,z+Math.sin(a)*.09],.0022,{n:4});b.rod('brass',[x+Math.cos(a)*.09,2.4,z+Math.sin(a)*.09],[x+Math.cos(a)*.09,H,z+Math.sin(a)*.09],.0025,{n:4})}b.tor('brass',x,2.4,z,.09,.004,{n:24});b.cyl('brass',x,H-.03,H-.002,z,.13,{n:28});
 for(let i=0;i<8;i++){const a=PI*i/4;b.light(0,'pt',{p:[x+Math.cos(a)*R,y,z+Math.sin(a)*R],I:I/8,r:.05})}b.touch('lamp0',x-R,y-.12,z-R,x+R,y+.4,z+R)};
const shells=(b,x,z,R=.33,y=2.12,I=3.6)=>{b.tor('brass',x,y+.06,z,R,.02,{n:48});b.cyl('brass',x,H-.03,H-.002,z,.1,{n:24});for(let i=0;i<4;i++){const a=PI*i/2;b.rod('brass',[x+Math.cos(a)*R,y+.06,z+Math.sin(a)*R],[x+Math.cos(a)*.05,H,z+Math.sin(a)*.05],.002,{n:4})}
 for(let k=0;k<3;k++)for(let i=0;i<22;i++){const a=2*PI*(i+k*.5)/22,r=R-.015+.02*(k%2);b.cyl('em0',x+Math.cos(a)*r,y+.01-k*.055,y+.014-k*.055,z+Math.sin(a)*r,.045,{n:12}).m=b.m.clone().multiply(new T.Matrix4().makeTranslation(x+Math.cos(a)*r,y-.0-k*.05,z+Math.sin(a)*r)).multiply(new T.Matrix4().makeRotationY(-a)).multiply(new T.Matrix4().makeRotationZ(PI/2))}
 for(let i=0;i<6;i++){const a=PI*i/3;b.light(0,'pt',{p:[x+Math.cos(a)*R,y-.03,z+Math.sin(a)*R],I:I/6,r:.05})}b.touch('lamp0',x-R,y-.25,z-R,x+R,y+.3,z+R)};
const tubesL=(b,x,z,I=3.6)=>{b.cyl('brass',x,2.3,H,z,.012,{n:8});b.cyl('brass',x,H-.03,H-.002,z,.09,{n:20});for(let i=0;i<10;i++){const a=2*PI*i/10,r=i%2?.3:.2,y=i%2?2.18:2.1;b.rod('brass',[x,2.42,z],[x+Math.cos(a)*r,2.4,z+Math.sin(a)*r],.004,{n:5});b.rod('brass',[x+Math.cos(a)*r,2.4,z+Math.sin(a)*r],[x+Math.cos(a)*r,y+.12,z+Math.sin(a)*r],.003,{n:5});b.soft('em0',x+Math.cos(a)*r-.04,y-.06,z+Math.sin(a)*r-.04,x+Math.cos(a)*r+.04,y+.12,z+Math.sin(a)*r+.04,.039,{s:3})}
 for(let i=0;i<5;i++){const a=2*PI*i/5;b.light(0,'pt',{p:[x+Math.cos(a)*.26,2.12,z+Math.sin(a)*.26],I:I/5,r:.05})}b.touch('lamp0',x-.35,1.95,z-.35,x+.35,2.5,z+.35)};
const globe=(b,x,z,y,R=.17,I=3.2)=>{b.cyl('black',x,y+R,H,z,.004,{n:6});b.cyl('oak',x,H-.03,H-.002,z,.06,{n:18});b.sph('em0',x,y,z,R,{n:24,k:16});b.light(0,'pt',{p:[x,y,z],I,r:R*.9});b.touch('lamp0',x-R,y-R,z-R,x+R,y+R,z+R)};
/* бра на стіні */
const sconce2=(b,x,y,z=0)=>{b.box('brass',x-.03,y-.05,z,x+.03,y+.05,z+.015);b.rod('brass',[x,y,z+.01],[x,y,z+.07],.007);b.rod('brass',[x,y-.13,z+.07],[x,y+.13,z+.07],.009);for(const s of[1,-1]){b.sph('em1',x,y+s*.17,z+.07,.045);b.light(1,'pt',{p:[x,y+s*.17,z+.075],I:.34,r:.04})}b.touch('lamp1',x-.08,y-.24,z,x+.08,y+.24,z+.14)};
const disc=(b,x,y,z=0)=>{b.add('em1',cylG(.07,.07,.012,28),x,y,z+.03,{rx:PI/2});b.add('brass',cylG(.02,.02,.03,16),x,y,z+.03,{rx:PI/2});b.light(1,'pt',{p:[x,y,z+.07],I:.4,r:.04});b.touch('lamp1',x-.1,y-.1,z,x+.1,y+.1,z+.08)};
/* овальне дзеркало з підсвіткою */
const ovalLed=(b,x,y,w,h,z=.02)=>{const s=pillS(w,h);s.holes.push(pillS(w,h,.014));b.ext('em1',s,.012,x,y,z);b.mirror(pillS(w,h,.014),x,y,z+.006,w,h);b.light(1,'line',{p:[x+w/2,y+.15,z+.06],q:[x+w/2,y+h-.15,z+.06],I:.9,d:[0,0,1],e:.4,r:.08});b.touch('lamp1',x,y,z,x+w,y+h,z+.05)};

/* ---------- меблі з проєкту ---------- */
function sofaXL(b,w,ch,m='greenS',right=true){/* спинка до z=0, шезлонг праворуч */const X=x=>right?x:w-x,bx=(x0,y0,z0,x1,y1,z1,r)=>b.soft(m,Math.min(X(x0),X(x1)),y0,z0,Math.max(X(x0),X(x1)),y1,z1,r,{t:.05});
 b.box('dark',.06,0,.06,w-.06,.05,.95);const n=Math.round((w-.95)/.27),q=(w-.95)/n;for(let i=0;i<n;i++){bx(q*i,.04,.28,q*(i+1),.42,1.0,.07);bx(q*i,.2,.0,q*(i+1),.74,.32,.1)}
 for(let i=0;i<4;i++){const s=.95/4;bx(w-.95+s*i,.2,0,w-.95+s*(i+1),.74,.32,.1)}const k=Math.round((ch-.28)/.29),d=(ch-.28)/k;for(let i=0;i<k;i++)for(let j=0;j<3;j++)bx(w-.95+.317*j,.04,.28+d*i,w-.95+.317*(j+1),.42,.28+d*(i+1),.07);b.box('dark',X(w-.9),0,.9,X(w-.05),.05,ch-.06);
 bx(-.02,.04,.02,.2,.6,1.0,.09);
 cushion(b,m,X(.55),.63,.42,.42,-.32,.12);cushion(b,m,X(w-1.25),.63,.42,.42,-.32,-.1);cushion(b,m,X(w-.5),.63,.42,.42,-.32,.05);
 b.sol(0,0,w,1.0);right?b.sol(w-.95,0,w,ch):b.sol(0,0,.95,ch)}
function sofaD(b,w,m='taupe'){b.box('dark',.06,0,.06,w-.06,.05,.9);const n=Math.round(w/.3),q=w/n;for(let i=0;i<n;i++)for(let j=0;j<2;j++)b.soft(m,q*i,.04,.28+.34*j,q*(i+1),.42,.28+.34*(j+1),.08,{t:.05});for(let i=0;i<n;i++)b.soft(m,q*i,.2,0,q*(i+1),.74,.32,.1,{t:.05});cushion(b,'boucle',.35,.62,.42,.4,-.32,.1);cushion(b,'graph',w-.35,.62,.42,.4,-.32,-.12);b.sol(0,0,w,.96)}
function chairAxe(b){b.soft('shell',-.27,.36,-.26,.27,.48,.22,.05,{t:.06});for(let i=0;i<7;i++){const a=(-78+26*i)*PI/180;b.at(Math.sin(a)*.27,Math.cos(a)*.27-.02,a,()=>b.soft('shell',-.075,.42,-.03,.075,i===0||i===6?.66:.78,.03,.028,{t:.07}))}for(const[x,z]of[[-.2,-.2],[.2,-.2],[-.19,.18],[.19,.18]])b.rod('black',[x*.85,.37,z*.85],[x*1.12,0,z*1.12],.011,{n:8})}
function tableR(b,x,z,R,ch){b.at(x,z,0,()=>{b.cyl('blackT',0,.72,.755,0,R,{n:48});for(let i=0;i<22;i++){const a=2*PI*i/22;b.rod('black',[Math.cos(a)*.24,.0,Math.sin(a)*.24],[Math.cos(a)*.17,.4,Math.sin(a)*.17],.017,{n:6});b.rod('black',[Math.cos(a)*.17,.4,Math.sin(a)*.17],[Math.cos(a)*.3,.72,Math.sin(a)*.3],.015,{n:6})}b.cyl('black',0,0,.025,0,.27,{n:32});b.cyl('black',0,.02,.72,0,.1,{n:16});bouquet(b,0,.755,0,1.15);b.sol(-R*.72,-R*.72,R*.72,R*.72);ch.forEach(a=>{const k=R+.12;b.at(Math.sin(a)*k,Math.cos(a)*k,a,()=>{chairAxe(b);b.sol(-.2,-.16,.2,.2)})})})}
function kitchen(b,len,o={}){/* висока секція 1.25, далі нижній ряд до len, винна шафа в кінці */const top=2.6;
 b.box('walnut',0,0,0,.02,top,.6);b.box('walnut',.63,0,0,.65,top,.6);b.box('walnut',1.23,0,0,1.25,top,.6);b.box('walnutD',.02,1.98,0,1.23,top,.58);fronts(b,'walnut',.02,.63,1.98,top,.58,2,1);
 b.box('graphD',.03,.04,.02,.62,1.96,.56);fronts(b,'steel',.03,.62,.06,1.95,.56,1,[.06,.72,1.95]);b.box('chrome',.075,.8,.58,.095,1.4,.61);b.box('chrome',.075,.42,.58,.095,.7,.61);
 b.box('walnutD',.65,.06,.02,1.23,.52,.58);fronts(b,'walnut',.65,1.23,.08,.52,.58,1,1,{h:'top'});b.box('black',.65,.53,.02,1.23,1.12,.585);b.box('dark',.69,.6,.585,1.19,.96,.592);b.box('brass',.72,1.0,.585,1.16,1.015,.62);b.box('steel',.69,1.04,.585,1.19,1.1,.588);b.box('black',.65,1.14,.02,1.23,1.52,.585);b.box('dark',.69,1.18,.585,1.06,1.48,.592);b.box('walnutD',.65,1.54,.02,1.23,1.98,.58);fronts(b,'walnut',.65,1.23,1.54,top,.58,1,1);b.sol(0,0,1.25,.62);
 const x0=1.25,wx=len-.45;b.box('cashD',x0,.1,.02,wx,.88,.56);b.box('dark',x0,0,.02,len,.1,.5);fronts(b,'cash',x0,wx,.1,.875,.56,Math.round((wx-x0)/.55),2,{fr:1,h:'top'});
 b.box('stone',x0,.88,0,len,.91,.62,{t:.04});b.box('stone',len-.02,0,0,len,.88,.62);b.sol(x0,0,len,.62);
 b.box('graphD',wx+.01,.1,.02,len-.02,.88,.5);b.box('black',wx+.015,.1,.5,len-.025,.875,.56);b.box('dark',wx+.06,.17,.56,len-.07,.81,.566);for(let i=0;i<6;i++){b.box('oak',wx+.07,.22+i*.095,.566,len-.08,.235+i*.095,.572,{t:.3})}b.box('steel',wx+.015,.1,.56,wx+.05,.875,.572);b.box('steel',len-.06,.1,.56,len-.025,.875,.572);
 b.box('crema',x0,.91,0,len,1.5,.012,{t:.05});const u1=len-.45;b.box('cash',x0,1.5,0,u1,top,.33);fronts(b,'cash',x0,u1,1.5,top,.33,Math.round((u1-x0)/.55),1);led(b,x0+.03,1.488,.26,u1-.03,1.499,.275,.55,[0,-1,0],1);
 b.box('walnut',u1,1.5,0,u1+.018,top,.33);b.box('walnut',len-.018,1.5,0,len,top,.33);b.box('walnut',u1,1.5,0,len,1.518,.33);b.box('walnut',u1,top-.018,0,len,top,.33);b.box('walnut',u1,1.5,0,len,top,.012);for(let i=1;i<4;i++){const y=1.5+i*.27;b.box('glassS',u1+.018,y,.02,len-.018,y+.008,.3);for(let k=0;k<4;k++)b.lathe('glassS',u1+.08+k*.095,y+.008,.16,[[.022,0],[.004,.008],[.004,.07],[.026,.1],[.024,.16]],{n:10})}b.box('glassS',u1+.01,1.51,.325,len-.01,top-.01,.33);b.light(1,'pt',{p:[u1+.22,top-.08,.17],I:.12,r:.03});
 const sx=x0+.5;b.box('black',sx-.26,.905,.12,sx+.26,.913,.5);b.box('dark',sx-.23,.911,.15,sx+.23,.915,.47);b.tube('black',[[sx,.91,.07],[sx,1.18,.07],[sx,1.27,.12],[sx,1.25,.2],[sx,1.15,.22]],.011,{n:20});b.rod('brass',[sx+.02,.98,.07],[sx+.09,1.0,.07],.007);
 const hx=o.hob||2.62;b.box('black',hx-.29,.91,.08,hx+.29,.916,.56);for(const[a,c,r]of[[-.14,.2,.09],[.14,.2,.075],[-.14,.43,.075],[.14,.43,.09]])b.tor('grey',hx+a,.9165,c,r,.0015,{n:28});b.box('steel',hx-.27,1.478,.03,hx+.27,1.499,.3);
 b.cyl('steel',len-.22,.92,1.12,.3,.075,{top:.062});b.cyl('black',len-.22,.91,.925,.3,.085);b.tube('black',[[len-.15,1.1,.3],[len-.1,1.08,.3],[len-.1,.98,.3],[len-.145,.95,.3]],.01,{n:12});bouquet(b,x0+1.02,.91,.2,.7);b.cyl('oak',x0+1.35,.91,.93,.28,.12,{n:28});b.cyl('white',x0+1.35,.93,1.0,.28,.05,{top:.06})}
const walnutWall=(b,x0,x1,z=0,y1=H-.02,n)=>{const k=n||Math.max(1,Math.round((x1-x0)/.62)),w=(x1-x0)/k;b.box('walnutD',x0,.0,z,x1,y1,z+.008);for(let i=0;i<k;i++)b.box('walnut',x0+w*i+.0025,.0,z+.008,x0+w*(i+1)-.0025,y1,z+.024)};
const consoleF=(b,x0,x1,y0,y1,d,n,m='walnut',top)=>{b.box(m,x0,y0,0,x1,y1,d-.02,{g:1});fronts(b,m,x0,x1,y0,y1,d-.02,n,1,{g:1});if(top)b.box(top,x0-.01,y1,0,x1+.01,y1+.025,d+.01);b.sol(x0,0,x1,d)};
const mould=(b,x0,x1,y0,y1)=>{const t=.022;for(const q of[[x0,y0,x1,y0+t],[x0,y1-t,x1,y1],[x0,y0+t,x0+t,y1-t],[x1-t,y0+t,x1,y1-t]])b.box('base',q[0],q[1],0,q[2],q[3],.014,{t:.1})};
function living(b){
 b.W('n',0,0,6.925,()=>{kitchen(b,3.95);walnutWall(b,3.95,6.6);consoleF(b,4.05,6.35,.3,.56,.36,3,'walnut','stone');tvSet(b,4.56,.98,1.28,.026);vase(b,6.15,.585,.18,1);twigs(b,6.15,.75,.18,.3,5);b.lathe('black',4.3,.585,.2,[[0,0],[.06,0],[.16,.035],[.15,.04],[0,.012]],{n:24});led(b,4.05,.285,.05,6.35,.295,.06,.5,[0,-1,.3],.6)});
 b.W('s',3.4,3.72,2.95,()=>{sofaXL(b,2.95,1.72,'greenS',false)});
 /* стіна за диваном: рейкові панелі, дзеркала, молдинг, бра */
 b.W('s',3.4,3.485,3.44,()=>{b.box('ribs',.32,.0,0,.62,H-.02,.02);b.shp('mirror',rectS(.42,H-.1),.62,.05,.012,{dyn:'mir'+b.mirrors.length});b.mirrors.push({p:b.w(.62,.05,.012),c:b.w(.83,1.3,.012),n:b.dir(0,0,1),u:b.dir(1,0,0),w:.42,h:H-.1});b.box('ribs',1.04,0,0,1.34,H-.02,.02);mould(b,1.5,3.3,.2,2.42);sconce2(b,.47,1.62,.02);sconce2(b,2.4,1.62);ac(b,.3,2.3)});
 rug(b,'rugG',3.9,.75,6.35,2.75);tableR(b,.95,2.55,.55,[PI/2,PI*.82,-PI*.82,-PI/2]);pearls(b,5.1,1.75);curtains(b,0,{m:['curT'],ext:.42,w:.36});
 cove(b,'s',3.4,3.5,6.9);cove(b,'e',6.925,.05,3.35);for(const[x,z]of[[.5,1.2],[1.6,1.2],[2.7,1.2],[3.8,1.0],[.9,2.5]])spot(b,x,z,1.5);b.W('s',3.32,.05,1.85,()=>{mould(b,.1,1.75,.2,2.42)})}
function hall(b){
 b.W('n',0,-2.645,1.765,()=>{b.box('walnutD',.005,0,.01,1.76,2.6,.56);fronts(b,'walnut',.005,1.76,.06,2.6,.56,3,1,{h:'long',hy:.8});b.sol(0,0,1.765,.6)});
 b.W('w',-3.025,1.66,1.03,()=>{walnutWall(b,0,1.0,0,H-.02,2)});b.W('w',-3.025,.645,1.015,()=>{walnutWall(b,-.0,1.015,0,H-.02,1);const p=b.parts;p[p.length-1].m.setPosition(...b.w(.5075,(DH+.035+H-.02)/2,.016));p[p.length-1].geo=boxG(1.01,H-.02-DH-.035,.016);p[p.length-2].m.setPosition(...b.w(.5075,(DH+.035+H-.02)/2,.004));p[p.length-2].geo=boxG(1.015,H-.02-DH-.035,.008)});
 b.W('s',2.69,-3.0,1.62,()=>{walnutWall(b,0,1.62,0,H-.02,2);consoleF(b,.12,1.5,.78,.92,.32,2,'walnut','stone');b.mirror(rectS(1.3,1.35),.16,1.1,.026,1.3,1.35);led(b,.16,1.085,.03,1.46,1.095,.04,.35,[0,-1,.4],.5);vase(b,.4,.945,.17,1.1);twigs(b,.4,1.12,.17,.3,5);b.lathe('black',1.1,.945,.17,[[0,0],[.07,0],[.2,.04],[.19,.045],[0,.012]],{n:24});b.soft('boucle',.36,.03,.02,1.2,.42,.47,.14,{s:3,t:.05});b.sol(.36,0,1.2,.47)});
 b.W('n',.645,-.88,.88,()=>{b.mirror(rectS(.5,2.1),.19,.25,.012,.5,2.1);mould(b,.165,.715,.225,2.375)});
 for(const[x,z]of[[-2.3,1.35],[-1.2,1.35]])spot(b,x,z,1.7);b.box('em1',-2.9,H-.012,2.02,-.1,H-.002,2.05,{dyn:'ceil'});b.light(1,'line',{p:[-2.9,H-.03,2.03],q:[-.1,H-.03,2.03],I:1.1,e:.7,r:.01});b.touch('lamp1',-2.9,H-.1,1.95,-.1,H,2.1)}
function corridor(b){b.W('e',3.215,3.45,2.35,()=>{mould(b,.12,1.32,.2,2.42);mould(b,1.46,2.24,.2,2.42);b.box('black',1.62,1.15,.0,2.08,1.85,.02);b.box('paper',1.635,1.165,.02,2.065,1.835,.023);b.shp('artA',rectS(.3,.5),1.7,1.25,.0245)});b.W('w',1.965,3.5,1.2,()=>mould(b,.1,1.1,.2,2.42));
 for(const[x,z]of[[2.6,3.9],[2.6,5.2],[2.7,6.4]])spot(b,x,z,1.5);b.box('em1',2.02,H-.012,3.4,2.045,H-.002,6.85,{dyn:'ceil'});b.light(1,'line',{p:[2.04,H-.03,3.4],q:[2.04,H-.03,6.85],I:1.0,e:.7,r:.01});b.touch('lamp1',1.97,H-.1,3.4,2.1,H,6.85)}
function bedSoft(b,w,l,m='greenB',th='greenT'){/* голова до z=0 */const s=.2,n=Math.round((l-.2)/.36),q=(l-.2)/n;for(let i=0;i<n;i++)for(const x of[0,w-s])b.soft(m,x,.04,.2+q*i,x+s,.38,.2+q*(i+1),.085,{t:.05});const k=Math.round(w/.36),p=w/k;for(let i=0;i<k;i++)b.soft(m,p*i,.04,l-.22,p*(i+1),.38,l,.085,{t:.05});
 for(let i=0;i<k;i++)for(let j=0;j<2;j++)b.soft(m,p*i,.3+.31*j,.02,p*(i+1),.3+.31*(j+1),.24,.085,{t:.05});b.box('dark',.1,0,.1,w-.1,.05,l-.1);b.soft('linen',.17,.2,.22,w-.17,.46,l-.18,.06,{t:.06});b.soft('linen',.14,.36,.75,w-.14,.53,l-.16,.07,{puff:.02,t:.05});b.soft(th,.125,.4,1.35,w-.125,.548,1.85,.06,{puff:.022,t:.05});
 const c=w/2;for(const x of[-.4,.4])b.soft('white',c+x-.32,.48,.28,c+x+.32,.62,.68,.065,{puff:.03,rx:-.25,t:.05});for(const[x,mm]of[[-.42,th],[.42,th],[0,'brownC']])cushion(b,mm,c+x,.66,.62,.38,-.45,x*.2);b.sol(0,0,w,l)}
const angi=(b)=>{b.soft('boucle',-.27,.03,-.25,.27,.45,.25,.15,{s:3,t:.05});b.rod('black',[0,.4,.2],[0,.62,.24],.014);const g=softG(.44,.16,.16,.079,3);b.add('boucle',g,0,.68,.25,{t:.05})};
function bedroom(b){/* кімната 1 */
 b.W('w',3.07,7.9,2.575,()=>{walnutWall(b,0,2.575,0,H-.02,4);b.box('darkP',.0,.3,.024,2.575,1.0,.05);for(const x of[.2,2.02])b.box('brassL',x,.3,.05,x+.16,1.0,.053);
  b.at(.32,.05,0,()=>bedSoft(b,1.9,2.2));for(const[x0,x1]of[[.0,.3],[2.24,2.56]]){b.box('walnut',x0,.34,.05,x1,.52,.42,{g:1});b.box('walnutD',x0,.425,.42,x1,.43,.421);b.sol(x0,.05,x1,.42)}disc(b,.15,1.45,.024);disc(b,2.42,1.45,.024);vase(b,2.44,.52,.2,.7,'black');twigs(b,2.44,.63,.2,.22,4,'leaf');b.box('paper',.1,.52,.12,.2,.63,.135)});cove(b,'w',3.07,7.92,10.45);
 b.W('n',7.025,4.12,2.75,()=>{b.box('cream',0,0,.0,1.6,2.62,.56);fronts(b,'cream',0,1.6,.07,2.62,.56,3,1,{fr:1,h:'long',hy:.72});b.sol(0,0,1.6,.6);/* туалетний столик */b.box('walnut',1.62,.62,0,2.56,.76,.42,{g:1});b.box('walnutD',1.62,.69,.42,2.56,.694,.421);b.sol(1.62,0,2.56,.34);ovalLed(b,1.86,1.0,.46,1.1,.01);b.at(2.09,.62,0,()=>angi(b));b.cyl('glassS',1.75,.76,.85,.2,.03);vase(b,2.45,.76,.15,.5,'cream')});
 b.W('e',6.925,9.5,.95,()=>{b.box('cream',0,.0,0,.95,.78,.4);fronts(b,'cream',0,.95,.06,.78,.4,2,3,{fr:0,h:0});b.box('stone',-.005,.78,0,.955,.795,.425);b.sol(0,0,.95,.42);tvSet(b,.02,1.05,.92,.02);ac(b,.07,2.3)});
 rug(b,'rugB',3.9,7.95,6.25,10.35);shells(b,5.0,9.0);curtains(b,2,{m:['curB','curL'],ext:.24,ext2:.3,w:.36,close:1});curtains(b,4,{m:['curB','curL'],ext:.34,w:.42,close:1});for(const[x,z]of[[3.7,7.5],[5.0,7.85],[6.4,7.85],[6.4,10.0]])spot(b,x,z,1.1)}
/* хвиляста панель */
const scallop=(b,m,x0,x1,h,z)=>{const s=new T.Shape(),n=Math.round((x1-x0)/.3),w=(x1-x0)/n;s.moveTo(0,0);s.lineTo(x1-x0,0);s.lineTo(x1-x0,h);for(let i=n-1;i>=0;i--)s.absarc(w*(i+.5),h,w/2,0,PI,false);s.lineTo(0,0);b.ext(m,s,.018,x0,0,z,{cs:8,t:.05})};
const KP={pink:{a:'pink',r:'pinkR',u:'pinkU',q:'pinkQ',w:'dots'},sage:{a:'sage',r:'sageR',u:'sageU',q:'sageQ',w:'dotsS'}};
const garland=(b,x0,x1,y,z)=>{const n=Math.round((x1-x0)/.22),pts=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,yy=y-.05*Math.abs(Math.sin(i*PI/3));pts.push([x,yy,z]);b.sph('em1',x,yy-.03,z,.02,{n:8,k:6})}b.tube('white',pts,.0025,{n:n*3});for(let i=1;i<n;i+=2)b.light(1,'pt',{p:[pts[i][0],pts[i][1]-.03,z+.03],I:.09,r:.03});b.touch('lamp1',x0,y-.14,z-.05,x1,y+.05,z+.1)};
function bedKid(b,k,l=2.05,d=.92){/* довгою стороною до стіни z=0 */b.soft(k.u,0,.05,0,l,.36,d,.05,{t:.05});b.soft('linen',.08,.3,.1,l-.05,.5,d-.03,.06,{t:.06});for(let i=0;i<2;i++)b.soft(k.u,l/2*i+.01,.36,.0,l/2*(i+1)-.01,.88,.13,.06,{t:.05});b.soft(k.u,-.0,.2,.02,.12,.8,d,.055,{t:.05});b.soft(k.q,.75,.34,.12,1.65,.545,d+.02,.06,{puff:.02,t:.05});b.soft(k.u,1.45,.35,.115,1.62,.56,d+.028,.05,{t:.06});cushion(b,k.u,.36,.68,.42,.44,-.2,.7);cushion(b,k.q,.62,.67,.32,.4,-.35,.15);cushion(b,k.q,1.75,.66,.26,.36,-.3,-.2);b.box('dark',.05,0,.05,l-.05,.05,d-.05);b.sol(0,0,l,d)}
const teddy=(b,x,z)=>{b.cyl('basket',x,0,.3,z,.14,{top:.18});const t='teddy';b.sph(t,x,.4,z,.1,{t:.05});b.sph(t,x,.54,z+.01,.075,{t:.05});for(const s of[1,-1]){b.sph(t,x+s*.055,.61,z,.025,{n:8});b.sph(t,x+s*.1,.42,z+.04,.035,{n:8})}b.sph('linen',x,.525,z+.075,.028,{n:8});b.sol(x-.16,z-.16,x+.16,z+.16)};
const chairW=(b)=>{b.soft('white',-.22,.43,-.21,.22,.5,.21,.035,{t:.06});b.soft('white',-.19,.62,.19,.19,.9,.24,.024,{t:.06});b.rod('white',[0,.46,.18],[0,.7,.23],.014);b.cyl('white',0,.12,.44,0,.022);for(let i=0;i<5;i++){const a=2*PI*i/5;b.rod('white',[0,.12,0],[Math.sin(a)*.27,.07,Math.cos(a)*.27],.015);b.sph('grey',Math.sin(a)*.27,.032,Math.cos(a)*.27,.03,{n:8})}};
function wardKid(b,k,w=1.3){b.box('starW',0,0,0,w,2.6,.53);fronts(b,'starW',0,w,.85,2.6,.53,2,1,{h:'round',hy:1.12});fronts(b,'ribs',0,w,.06,.85,.53,1,2,{h:'top',hm:'white'});const x=w;b.box(k.a,x,0,0,x+.02,2.6,.55);b.box(k.a,x+.28,0,0,x+.3,2.6,.55);b.box(k.a,x,0,0,x+.3,2.6,.015);for(let i=0;i<8;i++)b.box(k.a,x+.02,.06+i*.36,.015,x+.28,.08+i*.36,.55);books(b,x+.04,x+.2,.8,.3);books(b,x+.05,x+.24,1.52,.3);b.soft('basket',x+.05,.08,.2,x+.25,.3,.5,.03);b.sph('red',x+.14,1.26,.4,.05);vase(b,x+.14,1.88,.35,.8,'white');b.light(1,'line',{p:[x+.15,2.5,.5],q:[x+.15,.3,.5],I:.25,d:[0,0,1],e:.3,r:.02});b.sol(0,0,w+.3,.56)}
function deskKid(b,k,w=1.4){b.box('oak',0,.72,0,w,.75,.58,{g:1});fronts(b,'white',.02,w*.45,.6,.72,.54,1,1,{h:'top',hm:k.a});b.box('white',.02,.6,.02,w*.45,.72,.54);const x=w-.12;[[.06,k.a],[.17,'white'],[.285,k.a],[.4,'white'],[.52,k.a],[.64,'white']].forEach(([y,m])=>b.sph(m,x,y,.3,.062,{n:16,k:12}));b.box('white',0,0,.02,.03,.72,.56);b.at(w*.5,.82,0,()=>chairW(b));b.cyl('white',w*.2,.75,.85,.15,.035);for(let i=0;i<4;i++)b.rod(['red','leaf','ochre','oakD'][i],[w*.2,.78,.15],[w*.2+.03*Math.cos(i*2),.94,.15+.03*Math.sin(i*2)],.004,{n:5});b.box('paper',w*.42,.75,.2,w*.64,.753,.48,{t:.2});b.sol(0,0,w,.58)}
const curvy=(b,x,y,w,h,m)=>{const s=(i)=>{const p=new T.Shape(),N=14,q=[];const P=(a)=>{const c=Math.cos(a),d=Math.sin(a),e=Math.pow(Math.pow(Math.abs(c),6)+Math.pow(Math.abs(d),6),-1/6),r=1+.05*Math.cos(a*N);return[w/2+c*e*(w/2-i)*r*.95,h/2+d*e*(h/2-i)*(1+.025*Math.cos(a*N))*.97]};for(let k=0;k<120;k++){const v=P(2*PI*k/120);k?p.lineTo(...v):p.moveTo(...v)}p.closePath();return p};b.ext(m,s(0),.02,x,y,.0);b.mirror(s(.03),x,y,.022,w,h)};
function kidsA(b,k){/* кімната 2 */
 b.W('n',3.52,4.1,2.82,()=>{b.box(k.w,0,0,0,2.82,H-.02,.006,{t:.05});scallop(b,k.a,0,2.82,1.12,.006);garland(b,.1,2.7,2.35,.05);b.at(.6,.03,0,()=>bedKid(b,k));teddy(b,.36,.3)});
 b.W('w',3.485,3.55,1.34,()=>{b.at(0,0,0,()=>{b.m.multiply(new T.Matrix4());wardKid(b,k,1.04)})});b.W('w',3.345,4.93,.78,()=>curvy(b,.12,.45,.56,1.5,k.a));
 b.W('e',6.925,4.62,1.45,()=>{b.at(0,.12,0,()=>deskKid(b,k,1.4))});
 b.W('s',6.91,4.6,2.2,()=>{b.box(k.r,.0,.0,0,.9,H-.02,.02);consoleF(b,.0,1.3,.06,.44,.38,2,k.a,'oak');b.box('white',.12,.465,.12,.34,.75,.14);b.box('paper',.14,.485,.14,.32,.73,.143);tvSet(b,1.05,1.15,.95,.02);sconce2(b,.45,1.5,.02);books(b,.7,1.0,.465,.12)});
 rug(b,'rugW',4.55,4.65,5.9,6.1);tubesL(b,5.25,5.2);curtains(b,1,{m:['curT'],ext:.26,ext2:.32,w:.28});for(const[x,z]of[[4.4,4.3],[6.2,4.3],[4.75,6.3],[6.2,6.3]])spot(b,x,z,1.0)}
function kidsB(b,k){/* кімната 3 */
 b.W('w',0,7.6,2.85,()=>{b.box(k.w,0,0,0,2.85,H-.02,.006,{t:.05});scallop(b,k.a,0,2.85,1.12,.006);garland(b,.1,2.75,2.35,.05);b.at(.35,.03,0,()=>bedKid(b,k));teddy(b,2.62,.28)});
 b.W('n',7.025,.02,1.75,()=>wardKid(b,k,1.42));
 b.W('e',2.935,8.7,1.4,()=>{b.at(0,0,0,()=>deskKid(b,k,1.35));for(let i=0;i<2;i++){b.box(k.a,.1,1.35+i*.36,0,1.2,1.375+i*.36,.2);b.box('oak',.12,1.33+i*.36,.02,1.18,1.35+i*.36,.18,{g:1})}books(b,.2,.62,1.375,.03,.14);vase(b,.9,1.375,.1,.7,'white');b.sph('ochre',.35,1.79,.1,.055);books(b,.7,1.05,1.735,.03,.14)});
 b.W('e',2.935,7.95,.62,()=>curvy(b,.05,.45,.52,1.5,k.a));rug(b,'rugW',1.1,8.0,2.2,9.9);tubesL(b,1.55,8.85);curtains(b,3,{m:['curT'],ext:.3,w:.28});for(const[x,z]of[[1.1,7.85],[2.4,7.7],[.5,10.0],[2.4,10.0]])spot(b,x,z,1.0)}
const gamer=(b)=>{b.soft('black',-.26,.42,-.26,.26,.54,.24,.05,{t:.06});b.soft('black',-.24,.56,.2,.24,1.3,.32,.05,{t:.06,rx:.12});b.soft('graph',-.13,1.12,.18,.13,1.24,.23,.03,{rx:.12});b.soft('graph',-.15,.62,.14,.15,.78,.21,.03);for(const s of[1,-1]){b.box('black',s*.3-.04,.68,-.16,s*.3+.04,.71,.14);b.rod('black',[s*.29,.48,.02],[s*.3,.68,.02],.015)}b.cyl('dark',0,.1,.42,0,.03);for(let i=0;i<5;i++){const a=2*PI*i/5+.3;b.rod('black',[0,.11,0],[Math.sin(a)*.32,.075,Math.cos(a)*.32],.018);b.sph('dark',Math.sin(a)*.32,.033,Math.cos(a)*.32,.032,{n:8})}};
function deskG(b,w=1.4){b.box('graph',0,.72,.02,w,.745,.62,{g:1});for(const x of[.12,w-.12]){b.box('black',x-.035,.03,.28,x+.035,.72,.36);b.box('black',x-.04,0,.02,x+.04,.03,.62)}b.box('black',w*.3,.98,.14,w*.3+.62,1.34,.165);b.box('dark',w*.3+.01,.99,.165,w*.3+.61,1.33,.167);b.box('black',w*.3+.29,.745,.15,w*.3+.33,1.0,.17);b.cyl('black',w*.3+.31,.745,.755,.17,.1,{n:24});b.box('graphD',w*.3+.08,.745,.36,w*.3+.5,.76,.48,{t:.2});b.soft('black',w*.3+.56,.745,.38,w*.3+.62,.775,.48,.014);b.sol(0,0,w,.6)}
function shelfLed(b,x0,x1,y0,y1,d,n,m,back){b.box(m,x0,y0,0,x0+.02,y1,d);b.box(m,x1-.02,y0,0,x1,y1,d);b.box(back||m,x0,y0,0,x1,y1,.012);for(let i=0;i<=n;i++){const y=y0+(y1-y0-.02)*i/n;b.box(m,x0+.02,y,.012,x1-.02,y+.02,d)}b.box('em1',x0+.02,y0+.02,.014,x0+.03,y1-.02,.026);b.box('em1',x1-.03,y0+.02,.014,x1-.02,y1-.02,.026);b.touch('lamp1',x0,y0,0,x1,y1,.1);for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.5)/n;b.light(1,'pt',{p:[x0+.05,y,.05],I:.05,r:.02});b.light(1,'pt',{p:[x1-.05,y,.05],I:.05,r:.02})}}
function cabinet(b){/* кімната 3 */
 b.W('e',2.935,7.95,2.2,()=>{deskG(b,1.4);b.at(.72,.92,0,()=>gamer(b));/* верхні шафи */b.box('graph',0,1.5,0,.95,2.45,.33);fronts(b,'graph',0,.95,1.5,2.45,.33,2,1);b.box('walnut',.95,1.5,0,1.4,2.45,.014);for(const y of[1.5,1.81,2.12,2.432])b.box('graph',.95,y,.0,1.4,y+.018,.34);b.box('graph',1.382,1.5,0,1.4,2.45,.34);books(b,1.0,1.3,1.518,.08);books(b,1.02,1.2,2.138,.08);b.sph('black',1.18,1.9,.18,.07);led(b,.04,1.488,.2,1.36,1.499,.215,.5,[0,-1,-.2],.8);
  /* стелаж */b.box('graph',1.42,0,0,2.12,.78,.4);fronts(b,'graph',1.42,2.12,.07,.78,.4,1,3,{h:'top'});shelfLed(b,1.42,2.12,.78,2.6,.38,5,'graph');b.sol(1.42,0,2.12,.42);books(b,1.47,1.85,.8,.1);books(b,1.6,2.05,1.17,.1);books(b,1.47,1.75,1.53,.1);b.sph('red',1.93,1.6,.2,.06);vase(b,1.75,1.89,.18,1,'black');b.box('steel',1.55,2.26,.12,1.8,2.45,.14)});
 b.W('w',0,8.25,1.95,()=>{sofaD(b,1.95);b.box('oak',.62,1.35,.0,1.28,2.05,.02);b.box('paper',.64,1.37,.02,1.26,2.03,.023);b.shp('artA',rectS(.46,.5),.72,1.45,.0245);ac(b,.55,2.3)});
 b.W('n',7.025,.02,1.86,()=>{b.box('cream',0,0,0,1.86,2.6,.02);b.box('graphD',0,0,0,.02,2.6,.58);b.box('graphD',1.84,0,0,1.86,2.6,.58);b.box('graphD',0,2.58,0,1.86,2.6,.6);for(const x of[0,.62,1.24]){for(let i=0;i<4;i++)if(x!==.62||i<1||i>2)b.box('cream',x+.02,.3+i*.6,.02,x+.61,.32+i*.6,.5);towels(b,x+.3,.32,.3,.4,.3,4,x===.62?'shell':'grey')}b.rod('steel',[.63,2.0,.28],[1.23,2.0,.28],.012);for(let i=0;i<7;i++)b.soft(['book2','brownC','graph','shell'][i%4],.68+i*.075,1.1,.08,.73+i*.075,1.95,.48,.02,{t:.12});for(const[x0,x1,z]of[[.02,.95,.56],[.91,1.84,.585]]){b.shp('smoke',rectS(x1-x0-.05,2.5),x0+.025,.05,z+.01);for(const q of[[x0,.03,x0+.03,2.57],[x1-.03,.03,x1,2.57],[x0,.03,x1,.055],[x0,2.545,x1,2.57]])b.box('black',q[0],q[1],z,q[2],q[3],z+.02,{t:.2})}b.sol(0,0,1.86,.62)});
 rug(b,'rugD',1.05,8.1,2.15,10.0);for(const[x,z]of[[.7,7.9],[1.6,7.9],[.7,9.0],[1.6,9.0],[.7,10.05],[1.6,10.05]])spot(b,x,z,1.35);cove(b,'s',10.475,.05,2.9);curtains(b,3,{m:['curT'],ext:.36,w:.36})}
const wcHang=(b,x,z=0,y=.4)=>{const D=(w,l)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,l*.5);s.bezierCurveTo(w/2,l*.86,w*.27,l,0,l);s.bezierCurveTo(-w*.27,l,-w/2,l*.86,-w/2,l*.5);s.closePath();return s};
 const g=new T.ExtrudeGeometry(D(.36,.54),{depth:.33,bevelEnabled:false,curveSegments:14,steps:5}),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1-p.getZ(i)/.33,f=1-.42*k*k;p.setX(i,p.getX(i)*f);p.setY(i,p.getY(i)*(1-.3*k*k))}g.computeVertexNormals();b.add('cer',flatGeo(g),x,y,z,{rx:PI/2,t:.05});b.ext('cer',D(.375,.55),.03,x,y+.036,z+.005,{rx:PI/2,cs:14,t:.05});b.ext('cer',D(.37,.53),.012,x,y+.05,z+.01,{rx:PI/2,cs:14,t:.05})};
const flush=(b,x,y,z)=>{b.box('brassL',x-.12,y,z,x+.12,y+.16,z+.012);b.box('brass',x-.11,y+.01,z+.012,x+.02,y+.15,z+.015)};
const roll=(b,x,y,z)=>{b.rod('brass',[x,y,z],[x,y,z+.07],.007);b.add('paper',cylG(.05,.05,.1,16),x,y-.02,z+.07,{rz:PI/2})};
const washer=(b,x,y,dr)=>{b.soft('white',x,y,.02,x+.6,y+.85,.6,.015,{s:1});b.add('chrome',flatGeo(new T.TorusGeometry(.17,.022,10,36)),x+.3,y+.4,.602);b.add(dr?'white':'dark',cylG(.155,.155,.012,32),x+.3,y+.4,.604,{rx:PI/2});b.box('dark',x+.38,y+.74,.6,x+.54,y+.8,.603);b.add('chrome',cylG(.028,.028,.02,18),x+.14,y+.77,.605,{rx:PI/2})};
function bath(b){/* 1.85×3.475 */
 b.W('n',3.435,0,1.85,()=>{b.box('walnut',.0,0,0,1.21,H-.02,.02);b.box('walnut',1.2,0,0,1.22,H-.02,.64);washer(b,1.235,.03,0);washer(b,1.235,.9,1);b.box('walnutD',1.22,1.78,0,1.85,H-.02,.6);fronts(b,'walnut',1.22,1.85,1.78,H-.02,.6,1,1);b.sol(1.2,0,1.85,.66);});
 /* інсталяція ліворуч, горіх, ніша з підсвіткою */
 b.W('w',0,3.455,1.03,()=>{b.box('walnut',0,0,0,1.03,1.12,.18);b.box('walnut',0,1.42,0,1.03,H-.02,.18);b.box('walnut',0,1.12,0,.24,1.42,.18);b.box('walnut',.86,1.12,0,1.03,1.42,.18);b.box('brassL',.24,1.12,0,.86,1.42,.01);led(b,.26,1.4,.03,.84,1.412,.045,.28,[0,-1,.5],.4);towels(b,.42,1.12,.1,.2,.12,3);b.cyl('dark',.72,1.12,1.24,.1,.03);wcHang(b,.52,.18);flush(b,.52,.86,.18);roll(b,.84,.74,.18);b.sol(0,0,1.03,.2);b.sol(.3,0,.74,.76)});
 /* умивальник */
 b.W('w',0,4.52,1.4,()=>{b.box('walnut',0,0,0,.32,H-.02,.02);for(let i=0;i<5;i++)b.box('walnut',0,1.02+i*.33,.02,.32,1.04+i*.33,.2);b.box('walnut',.32,.0,0,.34,H-.02,.2);b.box('em1',.005,1.04,.022,.013,2.5,.03);b.light(1,'line',{p:[.03,2.45,.08],q:[.03,1.1,.08],I:.45,d:[.6,0,.8],e:.2,r:.02});b.touch('lamp1',0,1.0,0,.33,2.6,.2);vase(b,.18,1.7,.1,.6,'shell');twigs(b,.18,1.8,.1,.16,4,'basket');b.cyl('dark',.12,1.37,1.5,.1,.025);b.cyl('shell',.22,1.37,1.47,.1,.03);towels(b,.17,2.03,.1,.2,.14,2);
  b.box('trinity',.34,.0,0,1.4,1.05,.012);b.box('ribsC',.02,.62,.0,1.4,.79,.48);b.box('cream',.02,.36,0,1.4,.618,.48);b.box('cer',0,.79,0,1.4,.86,.5);b.box('creamD',.55,.861,.12,1.15,.863,.42);b.box('grey',.83,.862,.26,.87,.865,.3);b.rod('brass',[.85,.86,.07],[.85,1.0,.07],.012);b.rod('brass',[.85,.98,.07],[.85,.96,.2],.01);b.cyl('dark',1.28,.86,.96,.12,.03);for(let i=0;i<3;i++)b.rod('dark',[1.28,.9,.12],[1.27+.02*i,1.06,.11+.02*i],.004,{n:5});b.box('walnut',.34,1.05,0,1.4,H-.02,.008);b.mirror(rectS(1.04,1.5),.35,1.07,.0095,1.04,1.5);{const w=.52,h=1.1,s=pillS(w,h);s.holes.push(pillS(w,h,.014));b.ext('em1',s,.006,.61,1.2,.012);b.light(1,'line',{p:[.87,1.35,.08],q:[.87,2.15,.08],I:.95,d:[0,0,1],e:.4,r:.08});b.touch('lamp1',.6,1.2,0,1.13,2.3,.05)}led(b,.36,1.052,.012,1.38,1.062,.02,.3,[0,-1,.5],.4);b.sol(0,0,1.4,.5)});
 /* ванна з екраном під камінь і нижньою підсвіткою */
 b.box('trinity',0,0,6.898,1.85,H-.02,6.91);b.box('trinity',0,0,5.95,.012,H-.02,6.9);b.box('pietra',0,.1,6.15,1.85,.5,6.17);{const s=rrS(T.Shape,0,-6.9,1.85,-6.15,.01);s.holes.push(rrS(T.Path,.08,-6.83,1.77,-6.24,.2));b.add('pietra',flatGeo(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false,curveSegments:14})),0,.52,0,{rx:-PI/2,t:.05});const q=rrS(T.Shape,.06,-6.85,1.79,-6.22,.22);q.holes.push(rrS(T.Path,.1,-6.81,1.75,-6.26,.19));b.add('cer',flatGeo(new T.ExtrudeGeometry(q,{depth:.42,bevelEnabled:false,curveSegments:14})),0,.14,0,{rx:-PI/2,t:.05});b.box('cer',.1,.14,6.26,1.75,.17,6.81)}b.sol(0,6.15,1.85,6.91);
 led(b,.03,.085,6.18,1.82,.095,6.195,.8,[0,-.6,-.8],.3);b.box('glassS',.01,.54,6.2,.85,2.0,6.208);b.box('brass',.01,2.0,6.198,.85,2.012,6.21);
 b.W('w',0,6.2,.65,()=>{b.rod('brass',[.3,1.05,.05],[.3,2.1,.05],.011);b.tube('brass',[[.3,2.1,.05],[.3,2.17,.1],[.3,2.17,.3]],.011,{n:14});b.cyl('brass',.3,2.12,2.135,.32,.12,{n:28});b.rod('brass',[.16,1.05,.05],[.44,1.05,.05],.02);b.rod('brass',[.36,1.35,.07],[.36,1.6,.09],.014);b.tube('brassL',[[.3,1.04,.06],[.24,.75,.09],[.34,.7,.1],[.38,1.35,.07]],.006,{n:26});b.rod('brass',[.3,1.05,.06],[.3,1.04,.2],.012)});
 b.W('e',1.85,5.6,.5,()=>{for(const x of[.03,.47])b.rod('white',[x,.85,.05],[x,1.95,.05],.014);for(const y of[.9,.97,1.04,1.2,1.27,1.34,1.5,1.57,1.64,1.8,1.87])b.rod('white',[.03,y,.05],[.47,y,.05],.009);b.soft('towel',.06,.98,.035,.44,1.36,.09,.02)});
 b.box('pietra',1.842,0,5.52+.03,1.85,H-.02,6.9);cove(b,'s',6.898,.02,1.83,.4);for(const[x,z]of[[.9,4.0],[.95,5.1],[.95,6.4]])spot(b,x,z,1.25)}
function wc(b){/* 1.51×1.445 */
 b.W('s',4.25,-2.03,1.51,()=>{b.box('mauree',0,0,0,1.51,1.15,.16);b.box('mauree',0,1.15,0,1.51,H-.02,.014);b.box('mauree',0,1.15,.0,1.51,1.17,.17);wcHang(b,.415,.16);flush(b,.415,.86,.16);roll(b,.1,.74,.16);b.sol(0,0,1.51,.17);b.sol(.2,0,.63,.74);b.cyl('glassS',.2,1.17,1.3,.08,.03);b.cyl('oak',1.25,1.17,1.25,.08,.035);led(b,.02,1.172,.018,1.49,1.18,.028,.5,[0,1,.3],.3);twigs(b,.2,1.2,.08,.3,5,'basket')});
 b.W('w',-2.03,2.83,1.05,()=>{b.box('cream',.06,.36,0,1.02,.8,.42);fronts(b,'cash',.06,1.02,.36,.8,.42,1,2,{fr:1,h:'top'});b.box('stone',.04,.8,0,1.04,.85,.46);b.box('creamD',.3,.851,.12,.78,.853,.38);b.rod('brass',[.54,.85,.06],[.54,.98,.06],.012);b.rod('brass',[.54,.965,.06],[.54,.95,.18],.01);b.cyl('oakD',.9,.85,.97,.14,.03);b.cyl('dark',.9,.97,1.0,.14,.01);ovalLed(b,.3,1.12,.48,1.0,.012);led(b,.06,.345,.1,1.02,.355,.11,.3,[0,-1,0],.5);b.sol(.04,0,1.04,.46)});
 b.W('e',-.52,2.85,1.2,()=>{for(const x of[.5,.9])b.rod('brassL',[x,.8,.05],[x,1.8,.05],.012);b.rod('brassL',[.5,.85,.05],[.9,.85,.05],.008);b.rod('brassL',[.5,1.75,.05],[.9,1.75,.05],.008);b.soft('towel',.53,.95,.03,.87,1.5,.08,.02)});
 for(const[x,z]of[[-1.6,3.3],[-1.0,3.5]])spot(b,x,z,1.0)}

/* велика вітальня: кімната 2 приєднана */
function livingOpen(b){
 b.W('n',0,0,6.925,()=>{kitchen(b,4.35,{hob:2.95});walnutWall(b,4.35,6.6);b.box('walnut',4.5,.0,.024,6.45,.62,.36,{g:1});fronts(b,'walnut',4.5,6.45,.06,.62,.36,4,1,{h:'top'});b.box('stone',4.49,.62,.0,6.46,.64,.4);b.sol(4.5,0,6.45,.4);for(let i=0;i<3;i++){b.box('walnutD',4.7,1.15+i*.38,.024,6.25,1.17+i*.38,.22,{g:1});led(b,4.72,1.142+i*.38,.03,6.23,1.149+i*.38,.04,.2,[0,-1,.5],.4)}books(b,4.8,5.2,1.17,.05,.15);vase(b,5.7,1.17,.13,1,'cream');b.sph('brass',6.05,1.24,.13,.07);books(b,5.5,6.0,1.55,.05,.15);vase(b,4.95,1.55,.13,1.1);vase(b,5.9,1.93,.13,.9,'shell');b.box('artA',4.85,1.93,.03,5.15,2.3,.05);bouquet(b,5.0,.64,.2,1);vase(b,6.15,.64,.2,1.2);twigs(b,6.15,.83,.2,.35,6)});
 tableR(b,5.25,1.95,.62,[0,PI/3,2*PI/3,PI,-2*PI/3,-PI/3]);pearls(b,5.25,1.95,.42,1.95,4.2);
 b.at(3.75,3.72,0,()=>sofaXL(b,2.95,1.75,'greenS',true));b.box('oak',4.05,.0,3.46,6.4,.7,3.68,{g:1});b.box('stone',4.03,.7,3.44,6.42,.72,3.7);b.sol(4.05,3.46,6.4,3.72);vase(b,4.4,.72,3.57,1.1,'cream');twigs(b,4.4,.9,3.57,.3,5,'basket');books(b,5.6,5.95,.72,3.5,.14);
 b.W('s',6.91,4.2,2.55,()=>{walnutWall(b,0,2.55);consoleF(b,.1,2.45,.3,.56,.36,3,'walnut','stone');tvSet(b,.6,.98,1.36,.026);vase(b,.3,.585,.18,1);twigs(b,.3,.75,.18,.3,5);led(b,.1,.285,.05,2.45,.295,.06,.5,[0,-1,.3],.6)});
 rug(b,'rugG',3.95,4.5,6.6,6.35);b.cyl('stone',4.75,.34,.37,5.45,.38,{n:40});b.cyl('blackT',4.75,.0,.34,5.45,.14,{top:.22});b.cyl('walnut',5.25,.42,.45,5.75,.25,{n:32});b.cyl('black',5.25,0,.42,5.75,.02);b.sol(4.5,5.2,5.0,5.7);books(b,4.62,4.72,.37,5.4,.2);
 globe(b,5.0,5.2,2.2,.19,3.6);
 /* робоче місце біля стіни ванної */
 b.W('s',3.32,.1,1.75,()=>{walnutWall(b,0,1.75);b.at(.18,.02,0,()=>{deskG(b,1.4);b.at(.7,.92,0,()=>gamer(b))});for(let i=0;i<2;i++){b.box('graph',.3,1.55+i*.4,.024,1.45,1.575+i*.4,.24);led(b,.32,1.54+i*.4,.03,1.43,1.548+i*.4,.04,.22,[0,-1,.5],.4)}books(b,.4,.85,1.575,.05,.16);vase(b,1.2,1.575,.13,.9);books(b,.8,1.3,1.975,.05,.16);b.sph('red',.5,2.03,.13,.055)});
 b.W('e',3.485,3.4,1.5,()=>{});b.W('w',3.485,3.5,1.35,()=>{b.box('ribs',0,0,0,1.35,H-.02,.02);sconce2(b,.67,1.62,.02)});
 plant(b,6.62,6.55,1.0);
 curtains(b,0,{m:['curT'],ext:.42,w:.36});curtains(b,1,{m:['curT'],ext:.36,w:.36});cove(b,'e',6.925,.05,6.85);for(const[x,z]of[[.5,1.2],[1.6,1.2],[2.7,1.2],[3.8,1.0],[.9,2.4],[3.9,2.9],[3.9,4.4],[6.4,6.3],[4.5,6.3]])spot(b,x,z,1.4)}

/* ---------- світлий дуб: перша версія макета ---------- */
function oakFlat(b){const m=n=>n,bx=(...a)=>b.box(...a),sf=(...a)=>b.soft(...a);
 const table=(x0,z0,x1,z1,h=.75)=>{bx('oak',x0,h-.035,z0,x1,h,z1,{g:x1-x0>z1-z0?1:0});for(const x of[x0+.05,x1-.09])for(const z of[z0+.05,z1-.09])bx('oakD',x,0,z,x+.04,h-.035,z+.04);b.sol(x0,z0,x1,z1)},chair=(x,z,a)=>b.at(x,z,a,()=>{sf('kGreen',-.21,.43,-.21,.21,.49,.21,.025);sf('kGreen',-.2,.55,.17,.2,.86,.21,.018);for(const i of[-.18,.15])for(const j of[-.18,.17])bx('oakD',i,0,j,i+.03,j>0?.6:.44,j+.03)});
 const robe=(w,n,mt='white')=>{bx(mt,0,.06,0,w,2.35,.58);bx('oakD',.03,0,.03,w-.03,.06,.55);fronts(b,mt,0,w,.08,2.33,.58,n,1);for(let i=0;i<n;i++){const c=w*(i+(i%2?.12:.88))/n;bx('chrome',c-.006,.95,.598,c+.006,1.25,.62)}b.sol(0,0,w,.62)};
 const bed=(w,l,cl,two)=>{bx('oak',0,.08,0,w,.3,l);sf('oak',-.03,.1,0,w+.03,1.0,.07,.025);sf('linen',.02,.28,.06,w-.02,.52,l-.02,.06);sf(cl,-.01,.33,.75,w+.01,.56,l+.01,.06,{puff:.02});const k=two?2:1;for(let i=0;i<k;i++)sf('white',w/k*i+.08,.48,.12,w/k*(i+1)-.08,.64,.56,.07,{puff:.03});b.sol(0,0,w,l)};
 /* кухня */
 bx('white',.02,0,.02,.64,1.98,.62);bx('grey',.02,.72,.619,.64,.728,.622);bx('chrome',.08,.8,.62,.1,1.25,.645);bx('chrome',.08,.4,.62,.1,.68,.645);b.sol(0,0,.66,.62);bx('kGreen',.66,.1,.01,3.58,.87,.56);fronts(b,'kGreen',.66,3.58,.1,.865,.56,5,1,{h:'top',hm:'chrome'});bx('dark',.66,0,.03,3.58,.1,.53);bx('oak',.66,.87,0,3.58,.91,.61,{g:1});b.sol(.66,0,3.58,.61);
 bx('chrome',1.26,.905,.1,2.02,.914,.52);bx('dark',1.3,.912,.13,1.62,.916,.49);b.tube('chrome',[[1.62,.91,.08],[1.62,1.15,.08],[1.62,1.2,.14],[1.62,1.14,.24]],.011,{n:16});bx('black',2.49,.91,.06,3.07,.917,.55);for(const[a,c,r]of[[2.63,.19,.09],[2.93,.19,.07],[2.63,.42,.07],[2.93,.42,.09]])b.tor('grey',a,.918,c,r,.0015,{n:28});
 bx('white',.66,1.45,0,2.46,2.15,.32);fronts(b,'white',.66,2.46,1.45,2.15,.32,3,1);bx('white',3.1,1.45,0,3.58,2.15,.32);fronts(b,'white',3.1,3.58,1.45,2.15,.32,1,1);bx('chrome',2.48,1.55,0,3.08,1.62,.42);bx('chrome',2.68,1.62,0,2.88,2.15,.24);bx('splash',.66,.91,0,3.58,1.45,.008);led(b,.7,1.438,.25,2.42,1.449,.265,.5,[0,-1,0],1);
 /* вітальня */
 table(.3,2.5,1.6,3.25);chair(.65,2.38,PI);chair(1.25,2.38,PI);chair(1.78,2.88,PI/2);rug(b,'rugW',4.2,1.0,6.4,2.7);
 for(const q of[[4.25,.1,2.5,6.45,.42,3.36,.05],[4.25,.3,3.14,6.45,.84,3.38,.08],[4.25,.1,2.5,4.45,.62,3.36,.07],[6.25,.1,2.5,6.45,.62,3.36,.07],[4.46,.38,2.48,5.34,.52,3.16,.05],[5.36,.38,2.48,6.24,.52,3.16,.05]])sf('gVel',...q);sf('ochre',4.5,.5,2.95,4.9,.86,3.12,.06);b.sol(4.25,2.5,6.45,3.38);b.cyl('oak',5.3,.36,.39,1.75,.4,{n:36});b.cyl('oakD',5.3,.02,.36,1.75,.22,{top:.05});b.sol(5,1.45,5.6,2.05);
 b.W('n',0,4.4,1.9,()=>{consoleF(b,0,1.9,.12,.45,.4,3,'oak');tvSet(b,.25,.75,1.4,.02)});plant(b,6.6,.36,.9);b.W('s',3.4,4.0,2.8,()=>sconce2(b,2.5,1.65));
 robeAt('n',.005,-2.64,1.755,3,'oak');function robeAt(s,p,a,w,n,mt){b.W(s,p,a,w,()=>robe(w,n,mt))}
 /* спальня */
 b.W('w',3.08,8.32,1.6,()=>{bed(1.6,2.04,'gVel',true)});robeAt('n',7.03,4.3,2.0,4,'white');for(const z of[7.93,9.97]){sf('oak',3.09,.12,z,3.47,.5,z+.34,.015);b.cyl('linen',3.28,.62,.82,z+.17,.11,{top:.07,open:1});b.cyl('chrome',3.28,.5,.62,z+.17,.012);b.sph('em1',3.28,.7,z+.17,.04);b.light(1,'pt',{p:[3.28,.86,z+.17],I:.5,r:.06});b.touch('lamp1',3.15,.55,z+.04,3.41,.85,z+.3);b.sol(3.09,z,3.47,z+.34)}rug(b,'rugW',3.9,8.0,5.9,10.25);
 /* кімната 2 */
 b.W('w',4.86,3.55,.9,()=>bed(.9,1.9,'ochre',false));robeAt('w',3.49,3.53,1.35,3,'white');table(6.18,4.72,6.78,6.05);chair(5.92,5.4,-PI/2);rug(b,'rugW',4.5,4.6,5.75,6.1);
 /* кімната 3 */
 robeAt('n',7.03,.01,1.79,3,'white');for(const q of[[.02,.1,8.15,.95,.44,10.15,.05],[.02,.3,8.15,.25,.8,10.15,.07]])sf('kGreen',...q);sf('linen',.27,.42,8.35,.45,.74,8.8,.06);sf('linen',.27,.42,9.45,.45,.74,9.9,.06);b.sol(0,8.15,.95,10.15);table(2.32,8.65,2.92,10.05);chair(2.06,9.35,-PI/2);bx('black',2.72,.8,9.05,2.74,1.14,9.65);b.cyl('black',2.74,.75,.81,9.35,.09);rug(b,'rugW',1.05,8.3,2.2,10.1);
 /* ванна і санвузол */
 b.W('n',3.435,1.24,.6,()=>{washer(b,0,.02,0);b.sol(0,0,.61,.62)});
 const wcu=()=>{sf('cer',-.18,.38,0,.18,.78,.17,.03);wcHang(b,0,.1,.41);b.box('cer',-.1,0,.1,.1,.2,.4);b.sol(-.2,0,.2,.66)},sink=(w)=>{sf('oak',-w/2,.35,.01,w/2,.78,.42,.01);sf('cer',-w/2-.01,.78,0,w/2+.01,.86,.46,.025);b.box('grey',-.15,.861,.12,.15,.863,.36);b.rod('chrome',[0,.86,.07],[0,1.0,.07],.012);b.rod('chrome',[0,.99,.07],[0,.97,.19],.009);b.sol(-w/2,0,w/2,.47);b.mirror(rectS(w,.75),-w/2,1.12,.012,w,.75);led(b,-w/2,1.885,.012,w/2,1.9,.03,.6,[0,-.4,1],.3)};
 b.at(0,3.93,PI/2,wcu);b.at(-.935,4.25,PI,wcu);b.at(0,5.05,PI/2,()=>sink(.64));b.at(-2.03,3.32,PI/2,()=>sink(.45));
 {const s=rrS(T.Shape,0,-6.91,1.72,-6.2,.03);s.holes.push(rrS(T.Path,.07,-6.84,1.64,-6.27,.2));b.add('cer',flatGeo(new T.ExtrudeGeometry(s,{depth:.57,bevelEnabled:false,curveSegments:14})),0,0,0,{rx:-PI/2,t:.05});bx('cer',.05,0,6.25,1.66,.16,6.86);b.rod('chrome',[.12,.57,6.55],[.12,.72,6.55],.014);b.rod('chrome',[.12,.71,6.55],[.28,.7,6.55],.012);b.sol(0,6.2,1.72,6.91)}
 /* світло */
 globe(b,5.3,1.7,2.1,.2,3.8);globe(b,.95,2.85,1.7,.14,2.0);globe(b,5.0,8.9,2.15,.18,3.4);globe(b,5.2,5.2,2.15,.17,3.2);globe(b,1.45,8.8,2.15,.17,3.2);for(const[x,z]of[[1.4,1.2],[2.8,1.2],[-2.2,1.5],[-1.0,1.5],[2.6,4.0],[2.6,5.3],[2.8,6.4],[.95,4.2],[.95,5.8],[-1.3,3.5]])spot(b,x,z,1.5);
 curtains(b,0,{m:['curW'],ext:.36,w:.3});curtains(b,1,{m:['curW'],ext:.24,w:.26});curtains(b,2,{m:['curW'],ext:.24,w:.26});curtains(b,3,{m:['curW'],ext:.3,w:.28});curtains(b,4,{m:['curW'],ext:.34,w:.28})}
const bulbs=(b)=>{for(const[x,z]of[[5.2,1.7],[1.5,1.7],[5.0,8.8],[5.2,5.2],[1.45,8.8],[2.6,4.6],[-1.6,1.4],[.95,5.0],[-1.3,3.5]])globe(b,x,z,2.35,.05,3.0)};

/* ---------- варіанти ---------- */
const R=(n,name,a,from,to,c,o)=>({n,name,a,from,to,c,...o});
const wetR=[R(5,'Ванна кімната','6,43',[1.45,4.45],[.3,6.6],[.95,5.55]),R(6,'Санвузол','2,17',[-.8,3.1],[-1.75,4.1],[-1.3,3.55]),R(7,'Коридор','5,29',[2.55,3.6],[2.75,7],[2.6,4.2]),R(8,'Передпокій','7,31',[-2.7,1.3],[2,1.5],[-1.5,1.6])];
const r1=R(1,'Спальня','13,45',[3.65,7.5],[5.9,9.9],[5.0,8.75]),r4=R(4,'Кухня-вітальня','23,32',[.3,1.45],[6.9,1.75],[3.4,1.75]);
const r2=(n)=>R(2,n,'11,05',[4.5,6.45],[6.4,4.2],[5.35,5.2]),r3=(n)=>R(3,n,'10,18',[2.35,7.45],[.9,10],[1.45,8.75]);
const proj={0:'terrazzo',1:'oakF',2:'oakF',3:'oakF',5:'pietra',6:'pietra'},thrP=[['oakF',1.99,6.9,2.83,7.03],['oakF',3.13,6.9,3.973,7.03],['oakF',4.02,5.92,4.17,6.755],['pietra',1.84,4.754,1.97,5.523],['pietra',-1.316,2.68,-.578,2.81],['terrazzo',-3.3,.645,-3.02,1.66]];
const allP=P0.concat(P2);
const VARS=[
 {id:'project',name:'За дизайн-проєктом',note:'Спальня, рожева дитяча і графітовий кабінет',rooms:[r1,r2('Дитяча'),r3('Кабінет'),r4,...wetR],parts:allP,doors:DOORS,floors:proj,thr:thrP,build:b=>{living(b);hall(b);corridor(b);bedroom(b);kidsA(b,KP.pink);cabinet(b);bath(b);wc(b)}},
 {id:'kids',name:'Дві дитячі',note:'Той самий стиль, замість кабінету друга дитяча',rooms:[r1,r2('Дитяча 1'),r3('Дитяча 2'),r4,...wetR],parts:allP,doors:DOORS,floors:proj,thr:thrP,build:b=>{living(b);hall(b);corridor(b);bedroom(b);kidsA(b,KP.pink);kidsB(b,KP.sage);bath(b);wc(b)}},
 {id:'open',name:'Велика вітальня',note:'Кімнату 2 приєднано: спальня, дитяча і вітальня близько 35 м²',rooms:[r1,r3('Дитяча'),R(4,'Кухня-вітальня','≈35',[1.15,1.75],[6.6,2.75],[4.6,2.9],{p:42}),...wetR],parts:P0,doors:DOORS.filter(d=>!d.p2),floors:proj,thr:thrP.filter((_,i)=>i!==2),build:b=>{livingOpen(b);hall(b);corridorO(b);bedroom(b);kidsB(b,KP.sage);bath(b);wc(b)}},
 {id:'oak',name:'Світлий дуб',note:'Перша версія макета: проста і недорога',rooms:[r1,r2('Кімната'),r3('Кімната'),r4,...wetR],parts:allP,doors:DOORS,floors:{0:'oakF2',5:'tileB',6:'tileB'},thr:thrP.map(t=>[t[0]==='pietra'?'tileB':'oakF2',...t.slice(1)]),wall:'wallL',oakDoors:1,build:oakFlat},
 {id:'empty',name:'Порожня',note:'Стяжка і голі стіни за планом забудовника',rooms:[r1,r2('Кімната'),r3('Кімната'),r4,...wetR].map(r=>r.n===1?{...r,name:'Кімната'}:r),parts:allP,doors:DOORS.filter(d=>d.main),holes:1,floors:{0:'screed'},thr:thrP.map(t=>['screed',...t.slice(1)]),wall:'grey0',raw:1,build:bulbs},
 {id:'bare',name:'Без перегородок',note:'Лише зовнішні стіни, шахти і несучий пілон',rooms:[R(4,'Відкритий простір','≈82',[1.2,1.5],[6,9],[3.6,6],{p:99})],parts:[],doors:DOORS.filter(d=>d.main),floors:{0:'screed'},thr:[['screed',-3.3,.645,-3.02,1.66]],wall:'grey0',raw:1,build:bulbs}
];
function corridorO(b){b.W('w',1.965,3.5,1.2,()=>mould(b,.1,1.1,.2,2.42));for(const[x,z]of[[2.6,3.9],[2.6,5.2],[2.7,6.4]])spot(b,x,z,1.5);b.box('em1',2.02,H-.012,3.4,2.045,H-.002,6.85,{dyn:'ceil'});b.light(1,'line',{p:[2.04,H-.03,3.4],q:[2.04,H-.03,6.85],I:1.0,e:.7,r:.01});b.touch('lamp1',1.97,H-.1,3.4,2.1,H,6.85)}
const zoneOf=(v,x,z)=>{const r=v.rooms.find(r=>inP(x,z,RP[r.p||r.n]));return!r?0:(r.n===7||r.n===8)?4:r.n};

/* ---------- розгортка під карти світла ---------- */
function hex(h){const c=new T.Color(h);return[c.r,c.g,c.b]}
function build(id){
 const v=VARS.find(v=>v.id===id),b=new Builder(v.rooms);shell(b,v);v.build(b);
 if(v.holes)DOORS.filter(d=>!d.main).forEach(d=>b.box(v.wall,d.r[0],DH,d.r[1],d.r[2],H,d.r[3],{cap:CAP.m}));
 const charts=[],G=new Map(),n3=new T.Matrix3(),p=V3(0,0,0),n=V3(0,0,0);
 b.parts.forEach((q,pi)=>{const M=MAT[q.mat],P=q.geo.attributes.position,N=q.geo.attributes.normal,cnt=P.count,tri=cnt/3,lm=!M.x,tx=q.t||.05,key=q.dyn+'|'+q.mat+(M.x&&/^em/.test(q.mat)?'|z':'');n3.getNormalMatrix(q.m);
  const wp=new Float32Array(cnt*3),wn=new Float32Array(cnt*3),ax=new Uint8Array(tri);let cx=0,cy=0,cz=0;
  for(let i=0;i<cnt;i++){p.fromBufferAttribute(P,i).applyMatrix4(q.m);n.fromBufferAttribute(N,i).applyMatrix3(n3).normalize();wp.set([p.x,p.y,p.z],i*3);wn.set([n.x,n.y,n.z],i*3);cx+=p.x;cy+=p.y;cz+=p.z}
  for(let t=0;t<tri;t++){let a=0,c=0,d=0;for(let k=0;k<3;k++){a+=N.getX(t*3+k);c+=N.getY(t*3+k);d+=N.getZ(t*3+k)}a=Math.round(a*1e3);c=Math.round(c*1e3);d=Math.round(d*1e3);const A=Math.abs(a)*1.0005,B=Math.abs(c),C=Math.abs(d)*1.0002;ax[t]=B>=A&&B>=C?(c>0?2:3):A>=C?(a>0?0:1):(d>0?4:5)}
  const z=/^em/.test(q.mat)?zoneOf(v,cx/cnt,cz/cnt):0,K=key.replace('|z','|'+z);let g=G.get(K);if(!g)G.set(K,g={key:K,dyn:q.dyn,mat:q.mat,zone:z,pos:[],nor:[],uv:[],uv1:[],cap:[],cb:[]});
  const uvw=(i,a)=>a<2?[P.getZ(i),P.getY(i)]:a<4?[P.getX(i),P.getZ(i)]:[P.getX(i),P.getY(i)],uv1=new Float32Array(cnt*2),s=M.s||1,ox=((pi*.37)%1),oy=((pi*.61)%1);
  if(lm){/* зв'язні шматки з однаковою віссю */const par=new Int32Array(tri).map((_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};
   if(tri>12||cnt!==36){const E=new Map(),vk=i=>Math.round(P.getX(i)*2e4)+','+Math.round(P.getY(i)*2e4)+','+Math.round(P.getZ(i)*2e4);for(let t=0;t<tri;t++){const k=[vk(t*3),vk(t*3+1),vk(t*3+2)];for(let e=0;e<3;e++){const a=k[e],c=k[(e+1)%3],h=(a<c?a+'|'+c:c+'|'+a)+'|'+ax[t],o=E.get(h);if(o===undefined)E.set(h,t);else par[find(t)]=find(o)}}}else for(let t=0;t<12;t+=2)par[t+1]=t;
   const C=new Map();for(let t=0;t<tri;t++){const r=find(t);let c=C.get(r);if(!c)C.set(r,c={ax:ax[t],tr:[],a:1e9,b:1e9,c:-1e9,d:-1e9});c.tr.push(t);for(let k=0;k<3;k++){const[u,w]=uvw(t*3+k,ax[t]);c.a=Math.min(c.a,u);c.b=Math.min(c.b,w);c.c=Math.max(c.c,u);c.d=Math.max(c.d,w)}}
   for(const c of C.values()){c.w=Math.max(1,Math.ceil((c.c-c.a)/tx-1e-3)+1);c.h=Math.max(1,Math.ceil((c.d-c.b)/tx-1e-3)+1);if(c.c-c.a<.03)c.w=1;if(c.d-c.b<.03)c.h=1;c.uv1=uv1;c.uvw=uvw;charts.push(c)}}
  const col=hex(q.cap||M.c),o0=g.pos.length/3;const bb=[1e9,1e9,-1e9,-1e9];let my=-9;for(let i=0;i<wp.length;i+=3){my=Math.max(my,wp[i+1]);bb[0]=Math.min(bb[0],wp[i]);bb[1]=Math.min(bb[1],wp[i+2]);bb[2]=Math.max(bb[2],wp[i]);bb[3]=Math.max(bb[3],wp[i+2])}for(let i=0;i<wp.length;i+=3)if((Math.abs(wp[i]-bb[0])>1e-5&&Math.abs(wp[i]-bb[2])>1e-5)||(Math.abs(wp[i+2]-bb[1])>1e-5&&Math.abs(wp[i+2]-bb[3])>1e-5)){my=-9;break}col.push(my);for(let i=0;i<cnt;i++){const a=ax[(i/3)|0];let[u,w]=uvw(i,a);if(q.g)[u,w]=[w,u];if(M.s&&s<1.6||q.mat==='walnut'){u+=ox*s;w+=oy*s}g.uv.push(u/s,w/s);g.cap.push(...col);g.cb.push(...bb)}for(const x of wp)g.pos.push(x);for(const x of wn)g.nor.push(x);(g.seg=g.seg||[]).push([o0,cnt,uv1,q.nb])});
 /* укладання */
 charts.forEach((c,i)=>c.i=i);const ord=charts.slice().sort((a,c)=>c.h-a.h||c.w-a.w||a.i-c.i),W=1024;let x=1,y=1,row=0;for(const c of ord){if(x+c.w+1>W){x=1;y+=row+1;row=0}c.x=x;c.y=y;x+=c.w+1;row=Math.max(row,c.h)}const Hh=Math.ceil((y+row+1)/16)*16;
 for(const c of charts)for(const t of c.tr)for(let k=0;k<3;k++){const i=t*3+k,[u,w]=c.uvw(i,c.ax);c.uv1[i*2]=c.w===1?c.x+.5:c.x+.5+(u-c.a)/(c.c-c.a)*(c.w-1);c.uv1[i*2+1]=c.h===1?c.y+.5:c.y+.5+(w-c.b)/(c.d-c.b)*(c.h-1)}
 const groups=[...G.values()].map(g=>{const cnt=g.pos.length/3,u=new Float32Array(cnt*2);g.seg.forEach(([o,c,a])=>u.set(a,o*2));return{key:g.key,dyn:g.dyn,mat:g.mat,zone:g.zone,pos:new Float32Array(g.pos),nor:new Float32Array(g.nor),uv:new Float32Array(g.uv),uv1:u,cap:new Float32Array(g.cap),cb:new Float32Array(g.cb)}});
 b.lights.forEach(l=>{const m=l.q?[(l.p[0]+l.q[0])/2,(l.p[2]+l.q[2])/2]:[l.p[0],l.p[2]];l.z=zoneOf(v,...m)});b.hot.forEach(h=>h.zone=zoneOf(v,h.c[0],h.c[2])||zoneOf(v,h.c[0]-.2,h.c[2])||zoneOf(v,h.c[0],h.c[2]-.2));
 return{v,groups,W,H:Hh,charts:charts.length,lights:b.lights,solids:b.solids,hot:b.hot,mirrors:b.mirrors,curt:b.curt,doors:b.doors,walls:WALLS.map(w=>w.slice(1)).concat(WINS.map(w=>w.r),v.parts,[DOORS[0].r])}}
root.FLAT={MAT,VARS,WINS,RP,OUT,H,DH,build,inP,zoneOf,hex};
})(typeof window!=='undefined'?window:globalThis);
