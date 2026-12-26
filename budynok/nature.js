/* Природа: небо з горами, дерева, трава, очерет, вода, вогонь, дим, пара, сніг, світлячки */
(function(root){
root.NATURE=function({T,R,scene,touch,U,cam,still}){
const C=root.HC,F=root.HATA,PI=Math.PI,P=(x,y,z)=>new T.Vector3(x,y,z);
/* спільний GLSL: чи точка в домі, серпанок, підсилення надворі та всередині */
const G_IN=`bool inHouse(vec3 p){return p.x>-.2&&p.x<15.2&&p.z>-.2&&p.z<7.&&p.y>-.3&&p.y<2.96+max(0.,min(p.z,6.8-p.z));}
float roofY(float z){float d=min(z,6.8-z);return d>0.?3.4+d:3.3+.466*d;}
bool covered(vec3 p){return p.x>-1.&&p.x<16.&&p.z>-1.35&&p.z<8.15&&p.y<roofY(p.z)-.16;}
/* поверхні в товщі стіни належать тому боку, з якого на них дивляться */
bool sideIn(vec3 p){float m=min(min(p.x+.2,15.2-p.x),min(p.z+.2,7.-p.z));if(abs(m)<.13)return inHouse(cameraPosition);return inHouse(p);}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
`;
const G_U='uniform float uOutK,uInK,uFog,uFs,uSnow,uAut,uSpr,uT,uOrb;uniform vec3 uHaze,uTgt;\n';
const G_OUT=`{float dd=length(vWp-cameraPosition);if(sideIn(vWp))gl_FragColor.rgb*=uInK;else{float fg=1.-exp(-max(dd-uFs,0.)*uFog);gl_FragColor.rgb=mix(gl_FragColor.rgb,uHaze,fg)*uOutK;}}`;
const G_SEAS=`float grn=smoothstep(1.,1.25,diffuseColor.g/max(diffuseColor.r,.001))*.7+.3*step(diffuseColor.b*1.35,diffuseColor.g);diffuseColor.rgb*=mix(vec3(1.),vec3(1.34,.98,.62),uAut*grn)*mix(vec3(1.),vec3(.98,1.14,.8),uSpr*grn);`;
const bindU=s=>{for(const k in U)s.uniforms[k]=U[k]};

/* ---------- небо ---------- */
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...U,top:{value:new T.Color()},hor:{value:new T.Color()},night:{value:0},stk:{value:1},sd:{value:P(0,1,0)},sc:{value:new T.Color()},md:{value:P(.45,.5,.74)}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:G_U+G_IN+`uniform vec3 top,hor,sd,sc,md;uniform float night,stk;varying vec3 d;float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*ns(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.1;w*=.5;}return a;}
 void main(){vec3 n=normalize(d);float e=n.y,az=atan(n.x,n.z);vec3 c=mix(hor,top,pow(clamp(e*1.35,0.,1.),.55));float su=max(dot(n,sd),0.);c+=sc*(pow(su,6.)*.22+pow(su,60.)*.7+smoothstep(.99955,.9998,su)*9.);
  if(e>.02){vec2 q=n.xz/(e+.16)*1.15+vec2(uT*.004,0.);float cl=smoothstep(.5,.82,fb(q)+.10*(.5*ns(q*3.1)+.25*ns(q*6.3+7.1)+.11));c=mix(c,mix(hor*1.05,vec3(1.)*max(hor.g,.02)*1.25+sc*.35*pow(su,3.),.6),cl*.72*smoothstep(.02,.22,e));}
  if(night>.01&&e>0.){vec3 a=abs(n);vec2 g=(a.y>a.x&&a.y>a.z?n.xz/n.y:a.x>a.z?n.yz/n.x+9.:n.xy/n.z+21.)*70.;vec2 i=floor(g),f=fract(g)-.5;float h=hs(i);vec2 o=(vec2(hs(i+3.),hs(i+5.))-.5)*.6;c+=vec3(.9,.95,1.)*night*stk*smoothstep(.13,.0,length(f-o))*step(.9,h)*(.25+1.6*pow(hs(i+8.),6.))*(.75+.25*sin(uT*(1.+3.*h)+h*40.))*.55;float mo=dot(n,md);c+=night*stk*(vec3(.95,.97,1.)*smoothstep(.99935,.9995,mo)*(1.6-.5*ns(n.xy*160.))+vec3(.3,.38,.6)*pow(max(mo,0.),90.)*.35);}
  if(e<.34)for(int L=0;L<3;L++){float f=float(L),s=az*(2.2+f*1.3)+f*3.7,t=.205-.045*f+.085*(ns(vec2(s,f*7.))-.5)+.045*(ns(vec2(s*3.3,f*9.))-.5)+.006*ns(vec2(s*70.,f));if(e<t){vec3 b=mix(vec3(.16,.23,.20),vec3(.62,.36,.16),uAut*.45);float sn=uSnow*smoothstep(-.02,.05,fb(vec2(s*9.,e*70.))*.16-.08+(e-t+.085));b=mix(b*(.8+.4*fb(vec2(s*12.,e*90.))),vec3(.82,.86,.92),clamp(sn+uSnow*.25,0.,1.));b*=max(hor.g,.004)*1.05;c=mix(b,hor*1.02,.62-f*.17+.25*smoothstep(t,t-.16,e));}}
  gl_FragColor=vec4(c*uOutK,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const sky=new T.Mesh(new T.SphereGeometry(230,48,32),skyM);sky.frustumCulled=false;sky.renderOrder=5;/* після всього непрозорого: закрите небо не рахуємо */scene.add(sky);

/* ---------- матеріал листя й трави ---------- */
const canT=(k,al)=>{const t=new T.CanvasTexture(TEX(k).canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(al){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter}return t};
const LAMPS=[[4.2,2.6,9.6,1],[8.5,1.9,-1.4,1],[C.FIRE[0],.9,C.FIRE[1],2],[3,2.2,6.8,3],[-1,2.5,3.4,3],[13.2,.8,9.3,1]];
const uL={value:LAMPS.map(l=>new T.Vector4(l[0],l[1],l[2],0))},uLc={value:LAMPS.map(()=>P(1,.7,.4))};
function folM(o){const M=new T.MeshLambertMaterial({side:T.DoubleSide,...o.m});M.onBeforeCompile=s=>{bindU(s);s.uniforms.uL=uL;s.uniforms.uLc=uLc;s.uniforms.uSkyA=U.uSkyA;s.uniforms.tint={value:o.tint||new T.Color('#fff')};if(o.uni)Object.assign(s.uniforms,o.uni);
 s.vertexShader=G_U+'varying vec3 vWp,vWn;varying float vRnd,vUp;\n'+(o.vh||'')+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 ib=vec3(0.);float ir=0.;
 #ifdef USE_INSTANCING
 ib=instanceMatrix[3].xyz;ir=fract(sin(dot(ib.xz,vec2(12.9,78.2)))*43758.5);
 {vec2 a=uTgt.xz-cameraPosition.xz,b=ib.xz-cameraPosition.xz;float l=length(a),t=dot(a,b)/max(l*l,.01);float q=length(b-a*t);float wd=clamp((l-36.)/20.,0.,1.)*4.5;float k=uOrb*step(t,max(.62,1.-11./l))*step(-.4,t)*(1.-smoothstep(${o.clear||5}.+wd,${(o.clear||5)+3}.+wd,q));transformed*=1.-k;}
 #endif
 vRnd=ir;${o.v||''}`).replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 w=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 w=instanceMatrix*w;
 #endif
 vWp=(modelMatrix*w).xyz;vUp=transformed.y;vec3 nn=normal;
 #ifdef USE_INSTANCING
 nn=mat3(instanceMatrix)*nn;
 #endif
 vWn=normalize(nn);}`);
 s.fragmentShader=G_U+G_IN+'uniform vec4 uL[6];uniform vec3 uLc[6],uSkyA,tint;varying vec3 vWp,vWn;varying float vRnd,vUp;\n'+(o.fh||'')+s.fragmentShader.replace('#include <shadowmap_pars_fragment>','#undef SHADOWMAP_TYPE_PCF_SOFT\n#include <shadowmap_pars_fragment>')/* листю й траві досить одного заміру тіні замість шістнадцяти */.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=tint;'+(o.f||'')).replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
 {vec3 am=uSkyA*(.62+.38*vWn.y);for(int i=0;i<6;i++)if(uL[i].w>0.){vec3 d=uL[i].xyz-vWp;float q=dot(d,d);am+=uLc[i]*uL[i].w*(.45+.55*max(dot(normalize(d),vWn),0.))/(q+1.2);}irradiance+=${o.amb||'am'};}`).replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+G_OUT)};M.customProgramCacheKey=()=>'fol'+o.key;return M}
/* хвоя й листя: нормалі від центру крони, щоб світло лягало мʼяко */
const cards=()=>{const p=[],n=[],u=[];return{p,n,u,quad(a,b,c,d,nr,uv=[[0,0],[1,0],[1,1],[0,1]]){for(const i of[0,1,2,0,2,3]){p.push(...[a,b,c,d][i]);n.push(...(typeof nr==='function'?nr([a,b,c,d][i]):nr));u.push(...uv[i])}},geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}}};
let sd=9;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
const mergeG=l=>{const p=[],n=[],u=[];for(const g0 of l){const g=g0.index?g0.toNonIndexed():g0;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);u.push(...g.attributes.uv.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g};
const rodG=(a,b,r0,r1,n=6)=>{const d=P(...b).sub(P(...a)),l=d.length(),g=new T.CylinderGeometry(r1,r0,l,n,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(P(0,1,0),d.normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g};
function spruce(H,wh,br,fin){const c=cards();for(let i=0;i<wh;i++){const t=i/(wh-1),y=.9+t*(H-1.5),Rr=(Math.pow(1-t,.82)*2.5+.28)*(.88+.24*r()),n=Math.max(4,Math.round(br*(1-.45*t))),a0=r()*6.28;for(let k=0;k<n;k++){const a=a0+k/n*6.283+(r()-.5)*.35,ca=Math.cos(a),sa=Math.sin(a),L=Rr*(.82+.3*r()),w=L*.33+.16,dr=.30+.18*(1-t),y1=y-L*dr,nx=ca*.62,nz=sa*.62;const A=[-sa*w*.5,y+.05,ca*w*.5],B=[sa*w*.5,y+.05,-ca*w*.5],Cc=[ca*L+sa*w,y1,sa*L-ca*w],D=[ca*L-sa*w,y1,sa*L+ca*w];c.quad(A,B,Cc,D,[nx,.78,nz]);if(fin){const q=L*.2+.1;c.quad([0,y+.12,0],[0,y-q,0],[ca*L,y1-q*1.1,sa*L],[ca*L,y1+q*.55,sa*L],[nx*1.2-sa*.4,.5,nz*1.2+ca*.4])}}}for(let k=0;k<3;k++){const a=k*1.05,x=Math.cos(a)*.42,z=Math.sin(a)*.42;c.quad([-x,H-1.5,-z],[x,H-1.5,z],[x*.7,H+.35,z*.7],[-x*.7,H+.35,-z*.7],[.2,.9,.2])}return{leaf:c.geo(),wood:rodG([0,-.4,0],[0,H-.6,0],.17,.03,7)}}
function birch(H,n,cs,Rr,low){const c=cards(),w=[],top=[.35,H,.15];w.push(rodG([0,-.4,0],[.12,H*.5,-.05],.13,.085,8),rodG([.12,H*.5,-.05],top,.085,.02,7));const ends=[];for(let i=0;i<11;i++){const t=low+(1-low)*i/11,y=H*t,a=i*2.4,L=Rr*(1.05-.5*t)*(.8+.4*r()),b=[.12+Math.cos(a)*L,y+L*.75,Math.sin(a)*L];w.push(rodG([.12*Math.min(1,t*2),y,0],b,.032,.008,5));ends.push(b);for(let q=0;q<2;q++){const e=[b[0]+(r()-.5)*1.1,b[1]+.2+r()*.5,b[2]+(r()-.5)*1.1],m=.45+.3*q;w.push(rodG([.12+(b[0]-.12)*m,y+(b[1]-y)*m,b[2]*m],e,.012,.004,4))}}ends.push(top);const cy=H*(low+1)/2+.6;for(let i=0;i<n;i++){const e=ends[i%ends.length],s=cs*(.75+.5*r()),x=e[0]+(r()-.5)*1.5,y=e[1]+(r()-.6)*1.5,z=e[2]+(r()-.5)*1.5,a=r()*6.28,b=(r()-.5)*2,u=[Math.cos(a),0,Math.sin(a)],v=[-Math.sin(a)*Math.sin(b),Math.cos(b),Math.cos(a)*Math.sin(b)],q=(i,j)=>[x+(u[0]*i+v[0]*j)*s,y+(u[1]*i+v[1]*j)*s,z+(u[2]*i+v[2]*j)*s];c.quad(q(-.5,-.5),q(.5,-.5),q(.5,.5),q(-.5,.5),p=>{const d=P(p[0]*.9,(p[1]-cy)*.7+.7,p[2]*.9).normalize();return[d.x,d.y,d.z]})}return{leaf:c.geo(),wood:mergeG(w)}}
const near=t=>Math.hypot(t.x-6,t.z-5)<34;
const inst=(g,m,list,o={})=>{const I=new T.InstancedMesh(g,m,list.length),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();list.forEach((t,i)=>{e.set(o.tilt?(t.r%1-.5)*.08:0,t.r,0);M.compose(P(t.x,t.y,t.z),q.setFromEuler(e),P(t.s,t.s*(1+.18*((t.r*7)%1-.5)),t.s));I.setMatrixAt(i,M)});I.frustumCulled=false;I.castShadow=o.cast!==false;I.receiveShadow=true;scene.add(I);return I};
const wind='{float q=uT*1.1+ib.x*.7+ib.z*.5;float k=max(position.y-1.,0.);transformed.x+=sin(q+position.y*.6)*.006*k;transformed.z+=cos(q*.8+position.x)*.005*k;}';
const seasL='diffuseColor.rgb*=.82+.4*vRnd;';
const needT=canT('needle',1),leafT=canT('leaf',1),birT=canT('birch');birT.wrapS=birT.wrapT=T.RepeatWrapping;const barT=canT('bark');barT.wrapS=barT.wrapT=T.RepeatWrapping;
const spM=folM({key:'sp',m:{map:needT,alphaTest:.32},v:wind,tint:new T.Color(1.15,1.2,1.05),f:seasL+'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.95),uSnow*smoothstep(.25,.75,vWn.y*.62+.5*vMapUv.y*ns(vWp.xz*3.+vWp.y)+.12));'});
const biT={value:new T.Color('#fff')},apT={value:new T.Color('#fff')};
const mkL=(k,t)=>folM({key:'lf'+k,m:{map:leafT,alphaTest:.4},v:wind,uni:{tn:t},fh:'uniform vec3 tn;\n',f:seasL+'diffuseColor.rgb*=tn;'}),biM=mkL('b',biT),apM=mkL('a',apT);
const snB='diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.96),uSnow*smoothstep(.35,.8,vWn.y));';
const bwM=folM({key:'bw',m:{map:birT},v:wind,f:snB}),wwM=folM({key:'ww',m:{map:barT},v:wind,f:snB});
const TR=F.TREES,sp=TR.filter(t=>t.k==='sp'),bi=TR.filter(t=>t.k==='bi'),ap=TR.filter(t=>t.k==='ap');
const s1=spruce(9.5,touch?15:20,9,1),s2=spruce(10,11,7,0),b1=birch(8.6,touch?110:190,1.25,1.9,.32),b2=birch(8.6,56,2.0,1.9,.32),a1=birch(3.6,touch?110:200,.8,1.5,.34);
const N={sky,skyM,trees:[]};
inst(s1.leaf,spM,sp.filter(near));inst(s1.wood,wwM,sp.filter(near));inst(s2.leaf,spM,sp.filter(t=>!near(t)),{cast:false});
const decid=[inst(b1.leaf,biM,bi.filter(near),{tilt:1}),inst(b2.leaf,biM,bi.filter(t=>!near(t)),{tilt:1,cast:false}),inst(a1.leaf,apM,ap)];inst(b1.wood,bwM,bi,{tilt:1});inst(a1.wood,wwM,ap);

/* ---------- трава: травинки беруть світло з карти землі ---------- */
const lmU={lm:{value:null},lu:{value:new T.Vector4()},lo:{value:new T.Vector4()}};
const gvh='uniform sampler2D lm;uniform vec4 lu,lo;varying vec3 vE;varying float vH,vT;attribute vec2 gt;\n';
const gM=folM({key:'gr',m:{},uni:lmU,vh:gvh,fh:'varying vec3 vE;varying float vH,vT;\n',clear:1,v:`vH=gt.x;vT=gt.y;{float w=sin(uT*1.7+ib.x*.9+ib.z*.6)+.5*sin(uT*3.1+ib.x*2.3);transformed.x+=w*.028*gt.x*gt.x;transformed.z+=.6*w*.02*gt.x*gt.x;transformed.y*=1.-.82*uSnow;}{vec2 q=(lo.xy+(ib.xz-lu.xy)*lu.zw)/lo.zw;vE=texture2D(lm,q).rgb;}`,
 f:`{vec3 a=mix(vec3(.055,.075,.02),vec3(.25,.33,.09),vH);a*=.75+.55*vRnd;if(vT>.5){vec3 fl=vRnd<.35?vec3(.92,.90,.84):vRnd<.6?vec3(.95,.72,.12):vRnd<.82?vec3(.52,.38,.78):vec3(.86,.36,.42);a=mix(a,fl,step(.8,vH)*(1.-uSnow)*(1.-uAut*.75));}diffuseColor.rgb=a;}${G_SEAS}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.88),uSnow*.75*vH);`,amb:'vE'});
{const p=[],g=[],n=[],nb=touch?5:7;for(let i=0;i<nb;i++){const a=i*2.4+.3,q=.03+.1*Math.sqrt(i/nb),x=Math.cos(a)*q,z=Math.sin(a)*q,h=.13+.15*((i*5)%7)/7,b=a+1.2,w=.0085,lx=Math.cos(a)*.05,lz=Math.sin(a)*.05;const fl=i===nb-1;p.push(x-Math.cos(b)*w,0,z-Math.sin(b)*w,x+Math.cos(b)*w,0,z+Math.sin(b)*w,x+lx,h,z+lz);g.push(0,0,0,0,1,0);for(let k=0;k<3;k++)n.push(0,1,0);if(fl){const Y=h*1.25,s=.02;for(let k=0;k<3;k++){const c=k*2.094;p.push(x,Y,z,x+Math.cos(c)*s,Y+.012,z+Math.sin(c)*s,x+Math.cos(c+1.4)*s,Y+.012,z+Math.sin(c+1.4)*s);g.push(1,1,1,1,1,1);n.push(0,1,0,0,1,0,0,1,0)}}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('gt',new T.Float32BufferAttribute(g,2));const want=touch?9000:26000,M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),L=[];let i=0;while(L.length<want&&i++<want*4){const x=-18+48*r(),z=-12+36*r(),d=Math.max(0,Math.hypot(Math.max(-3-x,0,x-16),Math.max(-2-z,0,z-13))-3);if(r()>1.05-d*.045)continue;const k=C.grassK(x,z);if(r()>k)continue;L.push([x,C.hY(x,z)-.01,z,(.75+.65*r())*(.55+.45*k)])}
 /* трава клаптями 8×8 м: чого не видно, те не малюється, а далі від ока трави менше */const GR=new T.Group(),B={};for(const v of L)(B[Math.floor(v[0]/8)+'_'+Math.floor(v[2]/8)]||=[]).push(v);for(const l of Object.values(B)){const I=new T.InstancedMesh(G,gM,l.length);l.forEach((v,k)=>{e.set(0,r()*6.28,0);M.compose(P(v[0],v[1],v[2]),q.setFromEuler(e),P(v[3],v[3],v[3]));I.setMatrixAt(k,M)});I.computeBoundingSphere();I.boundingSphere.radius+=.4;I.userData.n=l.length;I.receiveShadow=true;GR.add(I)}scene.add(GR);N.grass=GR;N.lod=p=>{for(const I of GR.children){const d=I.boundingSphere.center.distanceTo(p);I.count=Math.ceil(I.userData.n*(d<13?1:Math.max(.42,1-(d-13)*.026)))}}}
/* очерет довкола ставка й латаття */
{const p=[],g=[],n=[];for(let i=0;i<9;i++){const a=i*2.4,q=.05+.16*Math.sqrt(i/9),x=Math.cos(a)*q,z=Math.sin(a)*q,h=.9+.75*((i*5)%7)/7,b=a+1.3,w=.012,cat=i%4===1;p.push(x-Math.cos(b)*w,0,z-Math.sin(b)*w,x+Math.cos(b)*w,0,z+Math.sin(b)*w,x*1.9,h,z*1.9);g.push(0,0,0,0,1,0);n.push(0,1,0,0,1,0,0,1,0);if(cat)for(let k=0;k<5;k++){const c=k*1.257,d=c+1.257,s=.02,X=x*1.75,Z=z*1.75,Y=h*.78;const Q=[[X+Math.cos(c)*s,Y,Z+Math.sin(c)*s],[X+Math.cos(d)*s,Y,Z+Math.sin(d)*s],[X+Math.cos(d)*s,Y+.17,Z+Math.sin(d)*s],[X+Math.cos(c)*s,Y+.17,Z+Math.sin(c)*s]];for(const o of[0,1,2,0,2,3]){p.push(...Q[o]);g.push(1,1);n.push(Math.cos(c),.3,Math.sin(c))}}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('gt',new T.Float32BufferAttribute(g,2));const rM=folM({key:'rd',m:{},uni:lmU,vh:gvh,fh:'varying vec3 vE;varying float vH,vT;\n',v:`vH=gt.x;vT=gt.y;transformed.x+=sin(uT*1.3+ib.x)*.06*gt.x*gt.x;{vec2 q=(lo.xy+(ib.xz-lu.xy)*lu.zw)/lo.zw;vE=texture2D(lm,q).rgb*.4+uSkyAv;}`,f:`{vec3 a=mix(vec3(.10,.12,.03),vec3(.34,.38,.13),vH);if(vT>.5)a=vec3(.13,.06,.025);diffuseColor.rgb=a*(.8+.4*vRnd);}${G_SEAS}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.47,.30),max(uAut,uSnow)*.6*(1.-vT));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.94),uSnow*.5*vH);`,amb:'vE'});
 const oc=rM.onBeforeCompile;rM.onBeforeCompile=s=>{oc(s);s.uniforms.uSkyAv=U.uSkyA;s.vertexShader='uniform vec3 uSkyAv;\n'+s.vertexShader};
 const L=[];for(let i=0;i<900&&L.length<170;i++){const a=r()*6.283,k=.93+.17*r(),q=C.pondK(a)*k,x=C.PX+Math.cos(a)*5.6*q,z=C.PZ+Math.sin(a)*4.3*q;if(x>-7.4&&z>.8&&z<7.2)continue;if(ns2(a*3)<.42)continue;L.push([x,Math.min(C.hY(x,z),C.WY)-.02,z])}function ns2(a){return .5+.5*Math.sin(a*1.7+1)*Math.cos(a*.9)}
 const I=new T.InstancedMesh(G,rM,L.length),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();L.forEach((v,k)=>{const s=.85+.4*r();e.set(0,r()*6.28,0);M.compose(P(...v),q.setFromEuler(e),P(s,s,s));I.setMatrixAt(k,M)});I.frustumCulled=false;I.castShadow=true;I.receiveShadow=true;scene.add(I);
 const lp=[];{const s=new T.Shape();s.moveTo(0,0);s.absarc(0,0,.19,.25,6.03,false);s.closePath();lp.push(new T.ShapeGeometry(s,10))}lp[0].rotateX(-PI/2);const padM=folM({key:'pad',m:{color:'#5d8a45'},f:'diffuseColor.rgb*=.8+.4*vRnd;'}),K=[];for(let i=0;i<60;i++){const a=[2.2,3.6,-1.3][i%3]+(r()-.5)*.9,q=(.45+.42*r())*C.pondK(a);K.push([C.PX+Math.cos(a)*5.6*q,C.WY+.012+.004*r(),C.PZ+Math.sin(a)*4.3*q])}const J=new T.InstancedMesh(lp[0],padM,K.length);K.forEach((v,k)=>{const s=.6+.8*r();e.set(0,r()*6.28,0);M.compose(P(...v),q.setFromEuler(e),P(s,1,s));J.setMatrixAt(k,M)});J.frustumCulled=false;J.receiveShadow=true;scene.add(J);
 const fg=[];for(let k=0;k<12;k++){const a=k*.5236,b=k%2?.9:.45,g2=new T.PlaneGeometry(.045,.1);g2.translate(0,.05,0);g2.rotateX(b);g2.rotateY(a);fg.push(g2)}const flM=folM({key:'lly',m:{color:'#f6e9ec'}}),Y=new T.InstancedMesh(mergeG(fg),flM,9);for(let k=0;k<9;k++){M.compose(P(K[k*5][0]+.08,C.WY+.02,K[k*5][2]),q.identity(),P(1.3,1.3,1.3));Y.setMatrixAt(k,M)}Y.frustumCulled=false;scene.add(Y);N.pads=[J,Y]}
/* опале листя */
{const G=new T.PlaneGeometry(.07,.06);G.rotateX(-PI/2);const m=folM({key:'fal',m:{},f:'diffuseColor.rgb=mix(vec3(.62,.36,.06),vec3(.50,.14,.04),vRnd)*(.7+.6*fract(vRnd*7.));'}),L=[],near2=bi.concat(ap).filter(t=>t.x>-18&&t.x<30&&t.z>-12&&t.z<24);for(let i=0;i<(touch?1500:4200);i++){const t=near2[i%near2.length],a=r()*6.283,q=.3+3.6*Math.sqrt(r()),x=t.x+Math.cos(a)*q,z=t.z+Math.sin(a)*q;if(C.pondD(x,z)<1.02||C.inR(x,z,C.HOUSE,.4))continue;const dk=C.DECK.some(d=>C.inR(x,z,d));L.push([x,(dk?-.03:C.hY(x,z)+.02+.05*r()),z])}const I=new T.InstancedMesh(G,m,L.length),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();L.forEach((v,k)=>{e.set((r()-.5)*.8,r()*6.28,(r()-.5)*.8);M.compose(P(...v),q.setFromEuler(e),P(1,1,1));I.setMatrixAt(k,M)});I.frustumCulled=false;I.receiveShadow=true;scene.add(I);N.fall=I}

/* ---------- вода ---------- */
const wU={t:{value:null},tm:{value:new T.Matrix4()},on:{value:0},sd:skyM.uniforms.sd,sc:skyM.uniforms.sc,hor:skyM.uniforms.hor,top:skyM.uniforms.top,ice:{value:0}};
N.waterM=new T.ShaderMaterial({uniforms:{...U,...wU},transparent:true,vertexShader:'varying vec3 vWp;varying vec4 q;uniform mat4 tm;void main(){vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;q=tm*w;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:G_U+G_IN+`uniform sampler2D t;uniform float on,ice;uniform vec3 sd,sc,hor,top,uSkyA;varying vec3 vWp;varying vec4 q;
 void main(){vec2 p=vWp.xz;float a=ns(p*2.6+vec2(uT*.35,uT*.2)),b=ns(p*2.6+vec2(4.-uT*.3,uT*.33)),c=ns(p*9.+vec2(uT*.6,-uT*.5)),e=ns(p*9.+vec2(7.,uT*.7));vec2 g=(vec2(a-b,c-e)*vec2(.7,.35)+vec2(c-e,a-b)*vec2(.2,.5))*(1.-ice);vec3 n=normalize(vec3(g.x*.16,1.,g.y*.16)),v=normalize(cameraPosition-vWp);float cs=max(dot(n,v),0.),f=.03+.97*pow(1.-cs,5.);vec3 rd=reflect(-v,n);vec3 sk=mix(hor,top,clamp(rd.y*1.3,0.,1.))*.95*uOutK;vec3 rf=on>.5?texture2DProj(t,vec4(q.xy+g*.09*q.w,q.zw)).rgb:sk;
  vec3 deep=vec3(.05,.12,.10)*uSkyA*.32;vec3 col=deep*uOutK;f=mix(f,f*.45+.06,ice);col=mix(col,rf,clamp(f+.10,0.,1.));col+=sc*pow(max(dot(rd,sd),0.),420.)*7.*uOutK*(1.-ice);if(ice>0.){float s=smoothstep(.35,.62,ns(p*.9)+.3*ns(p*5.)),k=smoothstep(.03,.0,abs(ns(p*1.7+3.)-.5));vec3 ic=mix(vec3(.45,.56,.62),vec3(.86,.9,.94),s)*uSkyA/3.14*uOutK*.95;col=mix(col,ic+k*.05*uSkyA*uOutK,ice*(.55+.4*s));}
  gl_FragColor=vec4(col,mix(.9,1.,ice));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});N.wU=N.waterM.uniforms;
N.tubM=new T.ShaderMaterial({uniforms:{...U,glow:{value:0},hor:skyM.uniforms.hor},transparent:true,vertexShader:'varying vec3 vWp;void main(){vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:G_U+G_IN+`uniform vec3 hor,uSkyA;uniform float glow;varying vec3 vWp;void main(){vec2 p=vWp.xz*5.;float a=ns(p+vec2(uT*1.1,uT*.7)),b=ns(p*1.9-vec2(uT*.9,uT*1.4)),k=smoothstep(.09,.0,abs(a-b)*.8);vec3 v=normalize(cameraPosition-vWp);float f=.06+.94*pow(1.-max(v.y,0.),5.);vec3 c=vec3(.045,.15,.145)*uSkyA*.36+vec3(.42,.62,.44)*glow*(.45+.55*k)*.32+k*.022*uSkyA;c=mix(c,hor*.8,f*.7);gl_FragColor=vec4(c*uOutK,.93);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});

/* ---------- вогонь ---------- */
N.fire=(f)=>{const g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:U.uT,k:{value:0},s:{value:f.id==='pit'?3.1:0},gain:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float uT,k,s,gain;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 p=u;p.x=(p.x-.5)*2.;float t=uT*1.5+s;float q=n(vec2(p.x*2.6+s,p.y*2.6-t*1.7))*.6+n(vec2(p.x*5.5,p.y*5.-t*3.1))*.4;p.x+=(q-.5)*.75*p.y;float w=mix(.78,.10,pow(p.y,.75));float b=smoothstep(w,w*.25,abs(p.x))*smoothstep(1.,.25,p.y+(.55-q)*.75)*smoothstep(0.,.05,p.y);b=clamp(b*(.45+q),0.,1.);vec3 c=mix(vec3(.9,.10,.01),vec3(1.,.52,.08),smoothstep(.12,.5,b));c=mix(c,vec3(1.,.82,.40),smoothstep(.62,1.,b));gl_FragColor=vec4(c*b*k*gain,1.);
 #include <colorspace_fragment>
 }`});const M=new T.Mesh(g,m);M.scale.set(f.w*1.35,f.h*1.5,1);M.position.set(...f.p);M.renderOrder=6;M.userData.f=f;return M};
/* ---------- частинки ---------- */
const puffT=new T.CanvasTexture(TEX('puff').canvas),dotT=new T.CanvasTexture(TEX('glow').canvas);
const pts=(n,at,o)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n*4);for(let i=0;i<n*4;i++)s[i]=r();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('sd',new T.BufferAttribute(s,4));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:o.add?T.AdditiveBlending:T.NormalBlending,uniforms:{...U,mp:{value:o.map||puffT},px:{value:1},k:{value:1},col:{value:new T.Color('#fff')},b0:{value:at}},vertexShader:G_U+G_IN+`attribute vec4 sd;uniform vec3 b0;uniform float px,k;varying float al;varying vec4 vs;void main(){vs=sd;vec3 p;float sz;al=1.;${o.v}vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(sz*px/max(-m.z,.1),420.);}`,fragmentShader:G_U+`uniform sampler2D mp;uniform vec3 col;uniform float k;varying float al;varying vec4 vs;void main(){vec4 t=texture2D(mp,gl_PointCoord);${o.f}
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const M=new T.Points(g,m);M.frustumCulled=false;M.renderOrder=7;scene.add(M);return M};
const rise=(h,w,d,sp)=>`float t=fract(uT*${sp}+sd.x);p=b0+vec3((sd.y-.5)*${w}+t*t*${d}+sin(uT*.7+sd.z*9.)*.12*t,t*${h},(sd.w-.5)*${w}+t*t*${d}*.35);`;
N.smoke=pts(46,P(5.92,8.0,3.42),{v:rise('4.2','.26','2.4','.075')+'sz=(.35+1.5*t);al=smoothstep(0.,.08,t)*pow(1.-t,1.4)*.5;',f:'gl_FragColor=vec4(col*uOutK,t.a*al*k);'});
N.steam=pts(54,P(C.TUB[0],.74,C.TUB[1]),{v:rise('1.5','1.5','.5','.11')+'sz=(.35+.75*t);al=smoothstep(0.,.2,t)*pow(1.-t,1.3)*.34;',f:'gl_FragColor=vec4(col*uOutK,t.a*al*k);'});
N.spark=pts(26,P(C.FIRE[0],C.hY(...C.FIRE)+.4,C.FIRE[1]),{map:dotT,add:1,v:rise('2.6','.5','.5','.42')+'p.x+=sin(uT*3.+sd.z*20.)*.1*t;sz=.045;al=pow(1.-t,1.5)*step(.35,fract(sd.w*7.+floor(uT*.42+sd.x)*.37));',f:'gl_FragColor=vec4(vec3(1.,.5,.12)*t.a*al*k*3.,1.);'});
N.fly=pts(70,P(0,0,0),{map:dotT,add:1,v:'float a=sd.x*6.283,q=5.+13.*sd.y;p=vec3(1.+cos(a)*q*1.25+sin(uT*.23+sd.z*30.)*1.1,-.1+1.4*sd.w+.3*sin(uT*.5+sd.x*40.),11.+sin(a)*q*.62+cos(uT*.19+sd.w*30.)*1.1);if(p.z<8.3&&p.x>-1.&&p.x<16.)p.y=-50.;sz=.085;al=pow(max(sin(uT*(.6+sd.z)+sd.y*50.),0.),3.);',f:'gl_FragColor=vec4(vec3(.72,1.,.22)*t.a*al*k*1.6,1.);'});
N.snow=pts(touch?1300:3000,P(0,0,0),{v:'vec3 bx=vec3(34.,15.,34.);vec3 o=vec3(sd.x,sd.y,sd.z)*bx;o.y-=uT*(.75+.6*sd.w);o.x+=sin(uT*.6+sd.w*20.)*.6+uT*.25;p=cameraPosition+mod(o-cameraPosition,bx)-bx*.5;if(covered(p)||inHouse(p))al=0.;sz=.05+.035*sd.w;',f:'gl_FragColor=vec4(uHaze*1.5*uOutK+.02,t.a*al*k*3.2);'});

/* ---------- пори року ---------- */
N.season=s=>{const A=s==='autumn'?1:0,W=s==='winter'?1:0,S=s==='spring'?1:0;U.uSnow.value=W;U.uAut.value=A;U.uSpr.value=S;N.wU.ice.value=W;biT.value.set(...(A?[2.25,1.38,.42]:S?[1.18,1.32,.72]:[1,1.08,.8]));apT.value.set(...(A?[1.7,1.15,.45]:S?[3.0,2.25,4.6]:[.88,1,.75]));decid.forEach(d=>d.visible=!W);N.fall.visible=!!A;N.pads.forEach((p,i)=>p.visible=!W&&(!i||!A&&!S))};
N.setLM=(V)=>{const u=V.b.siteUV;lmU.lm.value=V.rt.texture;lmU.lu.value.set(u[4],u[5],u[2],u[3]);lmU.lo.value.set(u[0],u[1],V.b.W,V.b.H)};
N.lamps=(acc,main,fire,living,tint)=>{const w=[.0,.0,.0,.0,.0,.0];w[0]=acc*5.5;w[1]=acc*2.2;w[2]=fire*13;w[3]=living*4.5;w[4]=living*7;w[5]=acc*1.2;LAMPS.forEach((l,i)=>{uL.value[i].w=w[i]>.004?w[i]:0;uLc.value[i].set(...(l[3]===2?[1,.42,.12]:tint))})};
N.glsl={G_IN,G_U,G_OUT,G_SEAS};N.bindU=bindU;return N};
})(window);
