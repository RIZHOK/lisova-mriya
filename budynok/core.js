/* Основа: матеріали, примітиви, розміри дому, рельєф ділянки, розгортка під карти світла.
   Метри; x — схід, z — південь, y — вгору. Підлога першого поверху y=0.
   Файл спільний для сторінки й офлайн-прорахунку світла, тому порядок побудови має бути однаковим. */
(function(root){
const T=root.THREE,PI=Math.PI;
/* ---------- розміри дому: внутрішній контур LX×LZ, стіни WT, дах 45° з коником уздовж x ---------- */
const LX=15,LZ=6.8,WT=.4,EH=2.9,CH=2.6,FY=2.85;
const roofIn=z=>EH+Math.min(z,LZ-z);
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ---------- матеріали: c — середній колір, t — текстура, s — метрів на повтор, o — надворі (сніг, пори року) ---------- */
const MAT={
 /* дім */
 lime:{c:'#efe9dc',r:.95,t:'lime',s:2.4,o:1},limeI:{c:'#ebe3d3',r:.95,t:'lime',s:2.4},ochreW:{c:'#d8b07a',r:.95,t:'lime',s:2.4,o:1},clayI:{c:'#d2b48c',r:.95,t:'lime',s:2.4},plinth:{c:'#b06f38',r:.95,t:'lime',s:2,o:1},plinthG:{c:'#5c5a55',r:.95,t:'conc',s:2,o:1},
 char:{c:'#25211f',r:.75,t:'char',s:1.2,o:1},ply:{c:'#dcc096',r:.7,t:'ply',s:2.4},conc:{c:'#a9a49b',r:.42,t:'conc',s:2.6},concW:{c:'#b9b4ab',r:.85,t:'conc',s:2.6},
 thatch:{c:'#8f7c56',r:1,t:'thatch',s:1.7,o:1},thatchE:{c:'#8a7147',r:1,t:'thatchE',s:.6,o:1},ridge:{c:'#776440',r:1,t:'thatch',s:1.7,o:1},metal:{c:'#2f3236',r:.55,m:.25,o:1},metalS:{c:'#4a4e54',r:.45,m:.25,o:1},
 boards:{c:'#d3b283',r:.75,t:'boards',s:1.6},beam:{c:'#8d6238',r:.7,t:'wood',s:1.2},beamO:{c:'#80603d',r:.8,t:'wood',s:1.2,o:1},pine:{c:'#d9b57d',r:.75,t:'wood',s:1.2},ash:{c:'#d8c19a',r:.6,t:'wood',s:1.2},black:{c:'#1c1c1d',r:.5},blackM:{c:'#232426',r:.4,m:.5},soot:{c:'#17120f',r:1},
 oakF:{c:'#b88b5a',r:.55,t:'oakF',s:2},ashF:{c:'#cfb48b',r:.55,t:'oakF',s:2},terra:{c:'#b46940',r:.7,t:'terra',s:1.2},tileG:{c:'#39614a',r:.16,t:'tileG',s:.6},tileK:{c:'#2f3231',r:.25,t:'tileG',s:.6},tileO:{c:'#c98b3c',r:.2,t:'tileG',s:.6},
 blue:{c:'#2b55a6',r:.45,o:1},frameK:{c:'#1e1f21',r:.45,o:1},frameO:{c:'#a87642',r:.6,o:1},
 clayS:{c:'#e4d3b8',r:.95,t:'lime',s:1.8},clayR:{c:'#c98f63',r:.95,t:'lime',s:1.8},kahli:{c:'#d9cba6',r:.18,t:'kahli',s:.4},brick:{c:'#a4583c',r:.9,t:'brick',s:.9,o:1},
 oak:{c:'#b98852',r:.55,t:'wood',s:1.2},oakD:{c:'#7a5230',r:.6,t:'wood',s:1.2},alder:{c:'#d79a63',r:.7,t:'boards',s:1.2},walnut:{c:'#6f4c34',r:.55,t:'wood',s:1.2},
 kGreen:{c:'#57705a',r:.6},kBlack:{c:'#2a2c2d',r:.55},kOchre:{c:'#bd8435',r:.6},white:{c:'#f4f2ed',r:.45},cer:{c:'#faf9f6',r:.12},steel:{c:'#8f9193',r:.32,m:.75},brass:{c:'#c9a768',r:.36,m:.7},copper:{c:'#b9703f',r:.3,m:.75},dark:{c:'#28292a',r:.4},stoneT:{c:'#cbc3b4',r:.3,t:'stone',s:1.4},
 /* тканини */
 linen:{c:'#e7dfcf',r:1,t:'cloth',s:.4},linenS:{c:'#cdbfa6',r:1,t:'boucle',s:.35,b:.5},wool:{c:'#eee6d6',r:1,t:'boucle',s:.5,b:.8},terraU:{c:'#b4623c',r:1,t:'boucle',s:.35,b:.5},greenU:{c:'#4f6a4b',r:1,t:'boucle',s:.35,b:.5},blueU:{c:'#35558f',r:1,t:'cloth',s:.4},greyU:{c:'#55585a',r:1,t:'boucle',s:.35,b:.5},ochreU:{c:'#c98a2b',r:1,t:'cloth',s:.4},redU:{c:'#9c3527',r:1,t:'cloth',s:.4},
 liz:{c:'#dfd4c0',r:1,t:'liz',s:1.6},kilim:{c:'#a5553a',r:1,t:'kilim',s:1.6},kilimB:{c:'#5d6b86',r:1,t:'kilimB',s:1.6},rugN:{c:'#cbbfa9',r:1,t:'cloth',s:.4},rugK:{c:'#3b3a38',r:1,t:'liz',s:1.6},embr:{c:'#e9dfd0',r:1,t:'embr',s:.4},
 curL:{c:'#ddd2bd',r:1,ds:1,t:'cloth',s:.4},curK:{c:'#57544d',r:1,ds:1,t:'cloth',s:.4},
 /* дрібниці */
 wicker:{c:'#b98f56',r:.9,ds:1,t:'wicker',s:.24},rattan:{c:'#b88a4e',r:.7},rope:{c:'#c2a777',r:1},bark:{c:'#6d5138',r:1,t:'bark',s:.8,o:1},log:{c:'#d0a06a',r:.9,t:'logE',s:.22},logO:{c:'#c19661',r:.9,t:'logE',s:.22,o:1},leaf:{c:'#567a3e',r:.8},leafD:{c:'#6b6a44',r:.9},potT:{c:'#b9653a',r:.85},potG:{c:'#46714b',r:.25},potO:{c:'#c98f2e',r:.25},potB:{c:'#4c3322',r:.3},cream:{c:'#efe6d2',r:.3},paper:{c:'#f2ede2',r:1},
 b1:{c:'#d9d0bd',r:.9},b2:{c:'#33548f',r:.9},b3:{c:'#a5552f',r:.9},b4:{c:'#4f6a4b',r:.9},b5:{c:'#c98f2e',r:.9},art:{c:'#d8c9ac',r:.95,t:'art',s:1},straw:{c:'#cda551',r:1,t:'straw',s:1},screed:{c:'#b3aea4',r:.95,t:'conc',s:2.6},
 /* ділянка */
 site:{c:'#6d7443',r:1,t:'site',s:48,o:2},far:{c:'#66703f',r:1,t:'meadow',s:7,o:2},bedS:{c:'#3e2f22',r:1,o:1},pondB:{c:'#4b4732',r:1},deck:{c:'#a9825a',r:.75,t:'deck',s:1.44,o:1},stoneO:{c:'#9c958a',r:.95,t:'conc',s:1.6,o:1},gravel:{c:'#b3a78f',r:1,t:'gravel',s:1.2,o:1},shingle:{c:'#80664a',r:.95,t:'shingle',s:1.2,o:1},limeF:{c:'#e6dfd2',r:1,o:1},hiveB:{c:'#3d6cb4',r:.8,o:1},hiveY:{c:'#dfb03c',r:.8,o:1},hiveW:{c:'#e9e4d8',r:.8,o:1},veg:{c:'#5f8a3d',r:.9,o:1},vegD:{c:'#3f6a35',r:.9,o:1},cabb:{c:'#8fb07d',r:.9,o:1},tom:{c:'#c43a22',r:.5},lav:{c:'#7a6bb0',r:1},reed:{c:'#8f8a4a',r:1},snowM:{c:'#f2f5f8',r:.95},
 /* без прорахованого світла */
 glass:{c:'#dcebec',x:1,glass:.06},glassS:{c:'#e4ecec',x:1,glass:.09},water:{c:'#3f6a6a',x:1},tubW:{c:'#6fb3b0',x:1},em0:{c:'#fff1dc',x:1},em1:{c:'#fff1dc',x:1},mirror:{c:'#aeb6b6',x:1},cin:{c:'#0b0c0e',x:1},scr:{c:'#e8e6e0',x:1}
};
/* колір зрізу стін: соломʼяне осердя зовнішніх, глина перегородок */
const CAP={o:'#d2a548',p:'#a9713f'};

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
 constructor(){this.parts=[];this.lights=[];this.solids=[];this.hot=[];this.mirrors=[];this.curt=[];this.doors=[];this.fires=[];this.sits=[];this.lvl=0;this.m=new T.Matrix4();this.dyn='';this.seed=11}
 rnd(){return(this.seed=(this.seed*16807)%2147483647)/2147483647}
 at(x,z,rot,fn,y=0){const o=this.m.clone();this.m=o.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(rot||0));fn(this);this.m=o}
 /* локальна система: стіна в z=0, дивимось на +z, x уздовж стіни */
 W(side,plane,start,len,fn){if(side==='n')this.at(start,plane,0,fn);else if(side==='s')this.at(start+len,plane,PI,fn);else if(side==='w')this.at(plane,start+len,PI/2,fn);else this.at(plane,start,-PI/2,fn)}
 add(mat,geo,x,y,z,o={}){const l=new T.Matrix4();if(o.rx||o.ry||o.rz)l.makeRotationFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0));l.setPosition(x,y,z);const p={mat,geo,m:this.m.clone().multiply(l),dyn:o.dyn||this.dyn,g:o.g,cap:o.cap,t:o.t,ax:o.ax,z:o.z};this.parts.push(p);return p}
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
 sol(x0,z0,x1,z1,l=this.lvl){const a=this.w(x0,0,z0),b=this.w(x1,0,z1);this.solids.push([Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2]),l])}
 light(g,type,o){this.lights.push({g,type,p:this.w(...o.p),q:o.q?this.w(...o.q):null,I:o.I,c:o.c||[1,.93,.84],d:o.d?this.dir(...o.d):[0,-1,0],e:o.e||0,r:o.r||.04,z:o.z})}
 touch(type,x0,y0,z0,x1,y1,z1,data={}){const a=this.w(x0,y0,z0),b=this.w(x1,y1,z1);this.hot.push({type,b:[0,1,2].map(i=>Math.min(a[i],b[i])).concat([0,1,2].map(i=>Math.max(a[i],b[i]))),c:[0,1,2].map(i=>(a[i]+b[i])/2),...data})}
 mirror(shape,x,y,z,w,h){const i=this.mirrors.length;this.shp('mirror',shape,x,y,z,{dyn:'mir'+i});this.mirrors.push({p:this.w(x,y,z),c:this.w(x+w/2,y+h/2,z),n:this.dir(0,0,1),u:this.dir(1,0,0),w,h})}
}
/* контури */
const rectS=(w,h)=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(w,0);s.lineTo(w,h);s.lineTo(0,h);s.closePath();return s};
const pillS=(w,h,i=0)=>{const s=new T.Shape(),r=w/2-i;s.absarc(w/2,h-w/2,r,0,PI,false);s.absarc(w/2,w/2,r,PI,2*PI,false);s.closePath();return s};
const rrS=(S,x0,y0,x1,y1,q)=>{const s=new S();s.moveTo(x0+q,y0);s.lineTo(x1-q,y0);s.quadraticCurveTo(x1,y0,x1,y0+q);s.lineTo(x1,y1-q);s.quadraticCurveTo(x1,y1,x1-q,y1);s.lineTo(x0+q,y1);s.quadraticCurveTo(x0,y1,x0,y1-q);s.lineTo(x0,y0+q);s.quadraticCurveTo(x0,y0,x0+q,y0);return s};
/* фаска по контуру */
Builder.prototype.bev=function(mat,shape,depth,x,y,z,o={}){const k=o.b||.04;return this.add(mat,flatGeo(new T.ExtrudeGeometry(shape,{depth:Math.max(.01,depth-2*k),bevelEnabled:true,bevelThickness:k,bevelSize:k,bevelOffset:-k,bevelSegments:3,curveSegments:o.cs||12})),x,y,z,o)};
/* стрічка вздовж x за профілем [[z,y],…] з гладкими нормалями */
Builder.prototype.ribX=function(mat,pts,x0,x1,o={}){const n=pts.length,N=[],p=[],q=[],nx=o.nx||1,L=[];for(let i=0;i<n-1;i++){const a=pts[i],b=pts[i+1],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy)||1;L.push([-dy/l,dz/l])}
 for(let i=0;i<n;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(n-2,i)];let z=a[0]+b[0],y=a[1]+b[1];const l=Math.hypot(z,y)||1;N.push([z/l,y/l])}
 const f=o.flip?-1:1,wob=o.wob||0,Y=(x,i)=>pts[i][1]+wob*(Math.sin(x*1.7+i)+Math.sin(x*.9+i*2.3))*.5;
 for(let j=0;j<nx;j++){const a=x0+(x1-x0)*j/nx,b=x0+(x1-x0)*(j+1)/nx;for(let i=0;i<n-1;i++){const A=[a,Y(a,i),pts[i][0]],B=[b,Y(b,i),pts[i][0]],C=[b,Y(b,i+1),pts[i+1][0]],D=[a,Y(a,i+1),pts[i+1][0]],na=o.flat?L[i]:N[i],nb=o.flat?L[i]:N[i+1];const t=f>0?[[A,na],[D,nb],[C,nb],[A,na],[C,nb],[B,na]]:[[A,na],[C,nb],[D,nb],[A,na],[B,na],[C,nb]];for(const[v,m]of t){p.push(...v);q.push(0,m[1]*f,m[0]*f)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));return this.add(mat,g,0,0,0,{ax:2,...o})};
/* видавлювання контуру [[z,y],…] уздовж x */
const zyS=(pts0,S=T.Shape)=>{let q=0;pts0.forEach(([z,y],i)=>{const n=pts0[(i+1)%pts0.length];q+=-z*n[1]+n[0]*y});/* контур проти годинникової, щоб отвори правильно вивернулися */const pts=q<0?pts0.slice().reverse():pts0,s=new S();pts.forEach(([z,y],i)=>i?s.lineTo(-z,y):s.moveTo(-z,y));s.closePath();return s};
Builder.prototype.extX=function(mat,shape,x0,x1,o={}){return(o.b?this.bev:this.ext).call(this,mat,shape,x1-x0,o.b?x0+o.b:x0,0,0,{ry:PI/2,...o})};
const planS=p=>{const s=new T.Shape();p.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();return s};
const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
const inR=(x,z,r,k=0)=>x>r[0]-k&&x<r[2]+k&&z>r[1]-k&&z<r[3]+k;

/* ---------- ділянка ---------- */
const PX=-10.4,PZ=4.6,WY=-.58,GY=-.42;
const pondK=a=>1+.10*Math.sin(a*3+1)+.06*Math.sin(a*5+.4),pondD=(x,z)=>{const u=(x-PX)/5.6,v=(z-PZ)/4.3;return Math.hypot(u,v)/pondK(Math.atan2(v,u))};
const wav=(x,z)=>Math.sin(x*.31+z*.17)*.5+Math.sin(x*.13-z*.29+1.3)*.5;
const hY=(x,z)=>{const dx=Math.max(-16-x,0,x-17),dz=Math.max(-4-z,0,z-13),d=Math.hypot(dx,dz);let y=GY+.32*ss(0,14,d)*wav(x,z)+.045*Math.max(0,d-9)+.0016*Math.max(0,d-9)**2;const p=pondD(x,z);if(p<1.3){const t=ss(1.3,.96,p);y=y*(1-t)+(WY-.05)*t;if(p<.98)y-=(.98-p)*1.2}return y};
const DECK=[[-3.6,1.2,-.4,10.8],[-.4,7.2,15.2,10.8]],PIER=[-7.9,3.1,-3.6,4.4],PORCH=[7.4,-2.2,9.6,-.4],STEPS=[[.8,10.8,6.2,11.2]];
const FIRE=[3.4,16.4],TUB=[13.2,9.3],BEDS=[[19,-.4,20.3,3.2],[21.2,-.4,22.5,3.2],[19,4.4,20.3,8],[21.2,4.4,22.5,8]];
const PATHS=[{w:1.25,p:[[8.5,-12],[8.5,-2.1]]},{w:.95,p:[[8.5,-5],[12.5,-5.2],[16.4,-4],[17.4,-1],[17.5,5],[16.9,10.5],[13.5,13.6],[9,15.2],[6,16.2]]},{w:1,p:[[3.4,11.1],[3.4,14]]},{w:.85,p:[[17.5,3.8],[23.4,3.8]]},{w:.85,p:[[-2,10.8],[-2.2,13],[.8,15.6]]}];
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const pathD=(x,z)=>{let d=9;for(const q of PATHS)for(let i=0;i<q.p.length-1;i++)d=Math.min(d,segD(x,z,q.p[i],q.p[i+1])-q.w/2);return Math.min(d,Math.hypot(x-FIRE[0],z-FIRE[1])-2.75)};
const HOUSE=[-.4,-.4,LX+.4,LZ+.4];
/* де росте трава: 0…1 */
const grassK=(x,z)=>{if(inR(x,z,HOUSE,.25)||DECK.some(r=>inR(x,z,r,.08))||inR(x,z,PIER,.05)||inR(x,z,PORCH,.1)||STEPS.some(r=>inR(x,z,r,.1))||BEDS.some(r=>inR(x,z,r,.12)))return 0;return Math.min(ss(.02,.35,pathD(x,z)),ss(1.02,1.14,pondD(x,z)))};
/* сходи: x 6.36…7.3, від z=5.9 (y=0) до z=2.9 (y=FY) */
const ST={x0:6.36,x1:7.3,zb:5.9,zt:2.9};
const floorY=(x,z,L)=>{if(L)return FY;if(inR(x,z,HOUSE)){if(x>ST.x0-.02&&x<ST.x1+.02&&z<ST.zb&&z>ST.zt-.05)return Math.min(FY,(ST.zb-z)/(ST.zb-ST.zt-.15)*FY);return 0}if(DECK.some(r=>inR(x,z,r))||inR(x,z,PIER))return-.04;if(inR(x,z,PORCH))return-.1;if(STEPS.some(r=>inR(x,z,r)))return-.22;return hY(x,z)};

/* ---------- збирання ---------- */
function hex(h){const c=new T.Color(h);return[c.r,c.g,c.b]}
function pack(b,v,zoneOf){
 const charts=[],G=new Map(),n3=new T.Matrix3(),p=V3(0,0,0),n=V3(0,0,0);
 b.parts.forEach((q,pi)=>{const M=MAT[q.mat];if(!M)throw Error('матеріал '+q.mat);const P=q.geo.attributes.position,N=q.geo.attributes.normal,cnt=P.count,tri=cnt/3,lm=!M.x,tx=q.t||.05,key=q.dyn+'|'+q.mat+(M.x&&/^em/.test(q.mat)?'|z':'');n3.getNormalMatrix(q.m);
  const wp=new Float32Array(cnt*3),wn=new Float32Array(cnt*3),ax=new Uint8Array(tri);let cx=0,cy=0,cz=0;
  for(let i=0;i<cnt;i++){p.fromBufferAttribute(P,i).applyMatrix4(q.m);n.fromBufferAttribute(N,i).applyMatrix3(n3).normalize();wp.set([p.x,p.y,p.z],i*3);wn.set([n.x,n.y,n.z],i*3);cx+=p.x;cy+=p.y;cz+=p.z}
  for(let t=0;t<tri;t++){if(q.ax!==undefined){ax[t]=q.ax;continue}let a=0,c=0,d=0;for(let k=0;k<3;k++){a+=N.getX(t*3+k);c+=N.getY(t*3+k);d+=N.getZ(t*3+k)}a=Math.round(a*1e3);c=Math.round(c*1e3);d=Math.round(d*1e3);const A=Math.abs(a)*1.0005,B=Math.abs(c),C=Math.abs(d)*1.0002;ax[t]=B>=A&&B>=C?(c>0?2:3):A>=C?(a>0?0:1):(d>0?4:5)}
  const z=/^em/.test(q.mat)?(q.z||zoneOf(cx/cnt,cy/cnt,cz/cnt)):0,K=key.replace('|z','|'+z);let g=G.get(K);if(!g)G.set(K,g={key:K,dyn:q.dyn,mat:q.mat,zone:z,pos:[],nor:[],uv:[],uv1:[],cap:[],cb:[],seg:[]});
  const uvw=(i,a)=>a<2?[P.getZ(i),P.getY(i)]:a<4?[P.getX(i),P.getZ(i)]:[P.getX(i),P.getY(i)],uv1=new Float32Array(cnt*2),s=M.s||1,ox=((pi*.37)%1),oy=((pi*.61)%1);
  if(lm){const par=new Int32Array(tri).map((_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};
   if(tri>12||cnt!==36){const E=new Map(),vk=i=>Math.round(P.getX(i)*2e4)+','+Math.round(P.getY(i)*2e4)+','+Math.round(P.getZ(i)*2e4);for(let t=0;t<tri;t++){const k=[vk(t*3),vk(t*3+1),vk(t*3+2)];for(let e=0;e<3;e++){const a=k[e],c=k[(e+1)%3],h=(a<c?a+'|'+c:c+'|'+a)+'|'+ax[t],o=E.get(h);if(o===undefined)E.set(h,t);else par[find(t)]=find(o)}}}else for(let t=0;t<12;t+=2)par[t+1]=t;
   const C=new Map();for(let t=0;t<tri;t++){const r=find(t);let c=C.get(r);if(!c)C.set(r,c={ax:ax[t],tr:[],a:1e9,b:1e9,c:-1e9,d:-1e9});c.tr.push(t);for(let k=0;k<3;k++){const[u,w]=uvw(t*3+k,ax[t]);c.a=Math.min(c.a,u);c.b=Math.min(c.b,w);c.c=Math.max(c.c,u);c.d=Math.max(c.d,w)}}
   for(const c of C.values()){c.w=Math.max(1,Math.ceil((c.c-c.a)/tx-1e-3)+1);c.h=Math.max(1,Math.ceil((c.d-c.b)/tx-1e-3)+1);if(c.c-c.a<.03)c.w=1;if(c.d-c.b<.03)c.h=1;c.uv1=uv1;c.uvw=uvw;c.site=q.mat==='site';charts.push(c)}}
  let lx=null;if(q.mat==='log'||q.mat==='logO'){lx=[1e9,1e9,0];let mx=-1e9;for(let i=0;i<cnt;i++){lx[0]=Math.min(lx[0],P.getX(i));lx[1]=Math.min(lx[1],P.getY(i));mx=Math.max(mx,P.getX(i))}lx[2]=mx-lx[0]}const col=hex(q.cap||M.c),o0=g.pos.length/3,bb=[1e9,1e9,-1e9,-1e9];let my=-9;for(let i=0;i<wp.length;i+=3){my=Math.max(my,wp[i+1]);bb[0]=Math.min(bb[0],wp[i]);bb[1]=Math.min(bb[1],wp[i+2]);bb[2]=Math.max(bb[2],wp[i]);bb[3]=Math.max(bb[3],wp[i+2])}
  for(let i=0;i<wp.length;i+=3)if((Math.abs(wp[i]-bb[0])>1e-5&&Math.abs(wp[i]-bb[2])>1e-5)||(Math.abs(wp[i+2]-bb[1])>1e-5&&Math.abs(wp[i+2]-bb[3])>1e-5)){my=-9;break}col.push(my);
  for(let i=0;i<cnt;i++){const a=ax[(i/3)|0];let[u,w]=uvw(i,a);if(q.g)[u,w]=[w,u];if(lx){u=(u-lx[0])/lx[2]*s;w=(w-lx[1])/lx[2]*s}else if(M.s&&s<1.6){u+=ox*s;w+=oy*s}g.uv.push(u/s,w/s);if(lm){g.cap.push(...col);g.cb.push(...bb)}}for(const x of wp)g.pos.push(x);for(const x of wn)g.nor.push(x);g.seg.push([o0,cnt,uv1])});
 charts.forEach((c,i)=>c.i=i);const ord=charts.slice().sort((a,c)=>c.h-a.h||c.w-a.w||a.i-c.i),W=1024;let x=1,y=1,row=0;for(const c of ord){if(c.w>W-2)throw Error('завелика розгортка '+c.w);if(x+c.w+1>W){x=1;y+=row+1;row=0}c.x=x;c.y=y;x+=c.w+1;row=Math.max(row,c.h)}const Hh=Math.ceil((y+row+1)/16)*16;
 for(const c of charts)for(const t of c.tr)for(let k=0;k<3;k++){const i=t*3+k,[u,w]=c.uvw(i,c.ax);c.uv1[i*2]=c.w===1?c.x+.5:c.x+.5+(u-c.a)/(c.c-c.a)*(c.w-1);c.uv1[i*2+1]=c.h===1?c.y+.5:c.y+.5+(w-c.b)/(c.d-c.b)*(c.h-1)}
 const sc=charts.find(c=>c.site),siteUV=sc?[sc.x+.5,sc.y+.5,(sc.w-1)/(sc.c-sc.a),(sc.h-1)/(sc.d-sc.b),sc.a,sc.b]:null;
 const groups=[...G.values()].map(g=>{const cnt=g.pos.length/3,u=new Float32Array(cnt*2);g.seg.forEach(([o,c,a])=>u.set(a,o*2));return{key:g.key,dyn:g.dyn,mat:g.mat,zone:g.zone,pos:new Float32Array(g.pos),nor:new Float32Array(g.nor),uv:new Float32Array(g.uv),uv1:u,cap:new Float32Array(g.cap),cb:new Float32Array(g.cb)}});
 b.lights.forEach(l=>{l.z=l.z||zoneOf(l.p[0],l.p[1],l.p[2])});b.hot.forEach(h=>{if(!h.zone)h.zone=zoneOf(...h.c)||zoneOf(h.c[0]+.2,h.c[1],h.c[2]-.2)||zoneOf(h.c[0]-.2,h.c[1],h.c[2]+.2)});
 return{v,groups,W,H:Hh,charts:charts.length,siteUV,lights:b.lights,solids:b.solids,hot:b.hot,mirrors:b.mirrors,curt:b.curt,doors:b.doors,fires:b.fires,sits:b.sits}}
root.HC={T,PI,LX,LZ,WT,EH,CH,FY,roofIn,ss,MAT,CAP,V3,flatGeo,boxG,softG,cylG,sphG,Builder,rectS,pillS,rrS,zyS,planS,inP,inR,PX,PZ,WY,GY,pondK,pondD,hY,DECK,PIER,PORCH,STEPS,FIRE,TUB,BEDS,PATHS,pathD,grassK,HOUSE,ST,floorY,hex,pack};
})(typeof window!=='undefined'?window:globalThis);
