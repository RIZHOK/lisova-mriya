/* Перегляд: рендер, світло, прогулянка, інтерактив. Геометрія — scene.js, текстури — textures.js, карти світла — lm/ */
{
const $=i=>document.getElementById(i),T=window.THREE,F=window.FLAT,H=2.68,PI=Math.PI;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const say=t=>{const l=$('load');l.hidden=!t;if(t)l.textContent=t};
const DIMS=[[4,0,1.15,6.925,1.15,'6 925'],[4,6.6,0,6.6,3.4,'3 400'],[4,0,3.05,1.965,3.05,'1 965'],[4,1.965,3.05,3.215,3.05,'1 250'],[4,3.215,3.05,6.925,3.05,'3 690',2],[8,-3.025,1.06,-.88,1.06,'2 145'],[8,-.88,1.06,0,1.06,'880'],[8,-2.3,0,-2.3,.635,'635'],[8,-2.3,.635,-2.3,2.69,'2 055'],[8,-3.025,2.45,0,2.45,'3 025'],[6,-2.03,4,-.525,4,'1 505'],[6,-.75,2.805,-.75,4.25,'1 445'],[5,0,5.95,1.85,5.95,'1 850'],[5,1.2,3.435,1.2,6.91,'3 475'],[7,2.55,3.32,2.55,6.91,'3 590'],[7,1.965,6.6,4.03,6.6,'2 065'],[7,3.8,5.86,3.8,6.91,'1 050',2],[2,3.485,3.95,6.925,3.95,'3 440'],[2,3.85,3.52,3.85,5.745,'2 225'],[2,6.6,3.52,6.6,6.91,'3 390'],[2,4.65,5.745,4.65,6.91,'1 165'],[2,4.165,6.65,6.925,6.65,'2 760'],[3,0,7.55,2.935,7.55,'2 935'],[3,2.55,7.025,2.55,10.475,'3 450'],[1,3.07,7.6,6.925,7.6,'3 855'],[1,3.6,7.025,3.6,10.475,'3 450']];
const on8=v=>Array(8).fill(v);
const S={v:'project',mode:'orbit',room:0,preset:'day',hour:13.5,season:'spring',main:on8(0),acc:on8(0),tone:3500,curt:1,tv:false,labels:true,dims:false,cut:1.6,eye:1.6};
let V=null,meta=null;

function boot(){
 let R;try{R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){return say('Цей браузер не показує 3D: у ньому вимкнено WebGL. Спробуйте Chrome або Safari.')}
 R.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.75:2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.AgXToneMapping||T.ACESFilmicToneMapping;R.localClippingEnabled=true;
 R.getContext().getExtension('EXT_color_buffer_float');R.getContext().getExtension('EXT_color_buffer_half_float');
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.04,200),P=(x,y,z)=>new T.Vector3(x,y,z);
 const noClip=new T.Plane(P(0,1,0),1e4),cutP=new T.Plane(P(0,-1,0),1e4);R.clippingPlanes=[noClip];
 let dirty=true,live=0;/* live — секунд, які ще треба малювати щокадру */
 /* розсіяне світло беремо з карт, а оточення лишаємо тільки для відблисків */
 T.ShaderChunk.lights_fragment_maps=T.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );','').replace(/radiance \+= getIBLRadiance\( geometryViewDir, geometryNormal, material\.roughness \);/,'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );\n#ifdef USE_LIGHTMAP\nradiance*=clamp(dot(irradiance,vec3(.333))*uOcc,.04,1.);\n#endif');
 const uCap={value:1},uOcc={value:1},uPl={value:new T.Vector4()},uPr={value:new T.Vector4(1,1,1,1)},uRs={value:new T.Vector2(1,1)},uCy={value:1e4};
 const tex={},texOf=k=>{if(tex[k])return tex[k];const{canvas,avg}=TEX(k),t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return tex[k]={t,avg}};

 /* ---------- карти світла: чотири шари зводяться в одну карту з потрібними вагами ---------- */
 const comp=(()=>{const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:null},b:{value:null},c:{value:null},d:{value:null},z:{value:null},mx:{value:new T.Vector4()},sky:{value:P(1,1,1)},sun:{value:P(0,0,0)},m:{value:on8(0)},n:{value:on8(0)},tint:{value:P(1,1,1)},amb:{value:P(0,0,0)}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D a,b,c,d,z;uniform vec4 mx;uniform vec3 sky,sun,tint,amb;uniform float m[8],n[8];
  void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 A=texelFetch(a,p,0).rgb,B=texelFetch(b,p,0).rgb,C=texelFetch(c,p,0).rgb,D=texelFetch(d,p,0).rgb;int q=int(texelFetch(z,p,0).r*255./30.+.5);float wm=0.,wn=0.;for(int i=0;i<8;i++)if(i==q){wm=m[i];wn=n[i];}
  gl_FragColor=vec4(A*A*mx.x*sky+B*B*mx.y*sun+(C*C*mx.z*wm+D*D*mx.w*wn)*tint+amb,1.);}`});
  const s=new T.Scene(),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const q=new T.Mesh(g,mat);q.frustumCulled=false;s.add(q);const oc=new T.Camera();
  return{u:mat.uniforms,run(rt){const c=R.clippingPlanes;R.clippingPlanes=[];R.setRenderTarget(rt);R.render(s,oc);R.setRenderTarget(null);R.clippingPlanes=c}}})();
 const loadT=(u,near)=>new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=near?T.NearestFilter:T.LinearFilter;t.colorSpace=T.NoColorSpace;ok(t)},undefined,no));

 /* ---------- матеріали ---------- */
 function litMat(k,rt){const D=F.MAT[k],o={roughness:D.r,metalness:D.m||0,side:T.DoubleSide,lightMap:rt.texture,lightMapIntensity:1,clippingPlanes:[cutP],clipShadows:true};if(D.t){const x=texOf(D.t),c=F.hex(D.c);o.map=x.t;if(D.b){o.bumpMap=x.t;o.bumpScale=D.b*3}const q=new T.Color();q.setRGB(c[0]/x.avg[0],c[1]/x.avg[1],c[2]/x.avg[2]);o.color=q}else o.color=new T.Color(D.c);
  if(k==='tulle')o.transparent=true;const M=new T.MeshStandardMaterial(o);M.shadowSide=T.DoubleSide;const cap=!D.ds;
  M.onBeforeCompile=s=>{s.uniforms.uCap=uCap;s.uniforms.uOcc=uOcc;s.uniforms.uPl=uPl;s.uniforms.uPr=uPr;s.uniforms.uRs=uRs;s.uniforms.uCy=uCy;s.vertexShader='attribute vec4 cap,cb;varying vec4 vCap,vCb;varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCap=cap;vCb=cb;vWp=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='uniform float uCap,uOcc,uCy;uniform vec4 uPl,uPr;uniform vec2 uRs;varying vec4 vCap,vCb;varying vec3 vWp;\n'+s.fragmentShader;if(cap)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\n#ifdef CAPZ\ngl_FragDepth=gl_FragCoord.z;vec3 cr=vWp-cameraPosition;vec2 ch=cameraPosition.xz+cr.xz*(uCy-cameraPosition.y)/cr.y;if(!gl_FrontFacing&&vCap.w>uCy&&ch.x>vCb.x-1e-4&&ch.y>vCb.y-1e-4&&ch.x<vCb.z+1e-4&&ch.y<vCb.w+1e-4){vec2 q=gl_FragCoord.xy/uRs*2.-1.;float z=-uPl.w/dot(uPl.xyz,vec3(q/uPr.xy,-1.));gl_FragDepth=clamp((uPr.z*z+uPr.w)/-z*.5+.5,0.,1.);}\n#endif\nif(!gl_FrontFacing)gl_FragColor=vec4(vCap.rgb*uCap,1.);')};M.customProgramCacheKey=()=>'lm'+cap+(M.defines&&'CAPZ'in M.defines);M.capz=cap;return M}
 const glowT=new T.CanvasTexture(TEX('glow').canvas),tvT=new T.CanvasTexture(TEX('tv').canvas);tvT.colorSpace=T.SRGBColorSpace;

 /* ---------- дзеркала: до двох найближчих показують справжнє відображення ---------- */
 const MN=touch?1:2,mirRT=Array.from({length:MN},()=>new T.WebGLRenderTarget(touch?640:1024,touch?640:1024,{type:T.HalfFloatType,samples:touch?0:4}));
 const mirMat=()=>new T.ShaderMaterial({uniforms:{t:{value:null},tm:{value:new T.Matrix4()},on:{value:0},col:{value:new T.Color('#8f9696')}},side:T.DoubleSide,clipping:true,clippingPlanes:[cutP],
  vertexShader:'uniform mat4 tm;varying vec4 q;\n#include <clipping_planes_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);q=tm*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}',
  fragmentShader:'uniform sampler2D t;uniform float on;uniform vec3 col;varying vec4 q;\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\nvec3 c=on>.5?texture2DProj(t,q).rgb*vec3(.92,.94,.93):col;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const vCam=new T.PerspectiveCamera(),mirOff=()=>{const k=(V.e||.3)*.22;V.mirrors.forEach(m=>{const u=m.mesh.material.uniforms;u.on.value=0;u.col.value.setRGB(k*(.5+.5*cur.tint.x),k*(.55+.4*cur.tint.y),k*(.6+.3*cur.tint.z))})};
 function renderMirror(){const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),L=[];mirOff();
  V.mirrors.forEach(m=>{const c=P(...m.c),n=P(...m.n),d=cam.position.clone().sub(c),k=d.dot(n),l=d.length();if(k>.03&&l<7&&f.intersectsObject(m.mesh)&&(V.see(cam.position,c.clone().addScaledVector(n,.06))||V.see(cam.position,c.clone().addScaledVector(n,.06).add(P(0,m.h*.35,0)))))L.push({m,c,n,l})});
  L.sort((a,b)=>a.l-b.l);L.slice(0,MN).forEach(({m,c,n},i)=>{const p=cam.position.clone().sub(c).reflect(n).add(c),look=P(0,0,-1).applyQuaternion(cam.quaternion).reflect(n),up=P(0,1,0).applyQuaternion(cam.quaternion).reflect(n);vCam.position.copy(p);vCam.up.copy(up);vCam.lookAt(p.clone().add(look));vCam.projectionMatrix.copy(cam.projectionMatrix);vCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);vCam.updateMatrixWorld();
   const u=m.mesh.material.uniforms;m.tm=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vCam.projectionMatrix).multiply(vCam.matrixWorldInverse);
   m.mesh.visible=false;R.clippingPlanes=[new T.Plane().setFromNormalAndCoplanarPoint(n,c.clone().addScaledVector(n,.004))];R.setRenderTarget(mirRT[i]);R.clear();R.render(scene,vCam);R.setRenderTarget(null);R.clippingPlanes=[noClip];m.mesh.visible=true;m.u=u;m.rt=mirRT[i]});
  L.slice(0,MN).forEach(({m})=>{m.u.t.value=m.rt.texture;m.u.tm.value.copy(m.tm);m.u.on.value=1})}

 /* ---------- небо і місто за вікном ---------- */
 const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color()},hor:{value:new T.Color()},night:{value:0},sd:{value:P(0,1,0)},sc:{value:new T.Color()}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,hor,sd,sc;uniform float night;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 n=normalize(d);float e=n.y,az=atan(n.x,n.z)*28.;vec3 c=mix(hor,top,pow(clamp(e*1.6,0.,1.),.55));c+=sc*pow(max(dot(n,sd),0.),90.)*1.4;
   for(int L=0;L<3;L++){float f=float(L),s=az*(1.4-f*.35)+f*17.,i=floor(s),x=fract(s),t=-.015+.075*h(vec2(i,f))*(1.-f*.22)-f*.035;if(e<t&&x>.06*h(vec2(i,f+9.))){vec3 b=mix(hor*.62,hor*vec3(.36,.38,.42),f*.45);vec2 w=vec2(floor(x*7.),floor((t-e)*120.));vec2 q=fract(vec2(x*7.,(t-e)*120.));float lit=step(.74,h(w+i*13.+f*7.));if(q.x>.25&&q.x<.75&&q.y>.3&&q.y<.8)b=mix(b*.8,vec3(1.5,1.05,.55)*(.35+.65*h(w+i)),lit*night);c=b;}}
   if(e<-.13)c=mix(hor*vec3(.33,.38,.33),c,smoothstep(-.3,-.13,e));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});const sky=new T.Mesh(new T.SphereGeometry(90,48,32),skyM);scene.add(sky);
 const ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.3}));ground.rotation.x=-PI/2;ground.position.y=-.285;ground.receiveShadow=true;scene.add(ground);
 const stageC=new T.Color('#1b4a44'),stageN=new T.Color('#0c211f');
 const sun=new T.DirectionalLight('#fff1d8',0);scene.add(sun,sun.target);sun.target.position.set(2,0,5.3);sun.castShadow=true;sun.shadow.mapSize.set(touch?2048:4096,touch?2048:4096);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:60});sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;
 const cube=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType}),cubeC=new T.CubeCamera(.05,95,cube),pm=new T.PMREMGenerator(R);scene.add(cubeC);let envRT=null,envZ=-1,envAt=0;

 /* ---------- складання варіанта ---------- */
 const lampMat=()=>{const M=new T.MeshStandardMaterial({color:'#2a2927',roughness:.35,metalness:0,clippingPlanes:[cutP]});M.of={value:0};M.onBeforeCompile=s=>{s.uniforms.uOff=M.of;s.fragmentShader='uniform float uOff;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(1.,.38+.62*clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),uOff);')};M.customProgramCacheKey=()=>'lamp';return M};
 const cache={};
 async function loadVariant(id){if(cache[id])return cache[id];if(!meta)meta=window.LM;const b=F.build(id),M=meta[id],W=b.W,h=b.H;
  const L=await Promise.all([0,1,2,3].map(c=>loadT(`lm/${id}-${c}.webp`)).concat(loadT(`lm/${id}-z.png`,1)));
  if(M.w!==W||M.h!==h)console.warn('atlas size differs',id,M.w,M.h,W,h);
  const rt=new T.WebGLRenderTarget(W,h,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});rt.texture.channel=1;
  const root=new T.Group(),mats={},em={},dyn={},o={id,v:b.v,root,rt,L,M,b,em,dyn,mirrors:b.mirrors,doors:b.doors,curt:b.curt,hot:b.hot,rooms:b.v.rooms.map(r=>({...r})),static:[],tul:[],mats};
  for(const g of b.groups){const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(g.pos,3));G.setAttribute('normal',new T.BufferAttribute(g.nor,3));let mt;const D=F.MAT[g.mat];
   if(!D.x){G.setAttribute('uv',new T.BufferAttribute(g.uv,2));const u=g.uv1.slice();for(let i=0;i<u.length;i+=2){u[i]/=W;u[i+1]/=h}G.setAttribute('uv1',new T.BufferAttribute(u,2));G.setAttribute('cap',new T.BufferAttribute(g.cap,4));G.setAttribute('cb',new T.BufferAttribute(g.cb,4));mt=mats[g.mat]=mats[g.mat]||litMat(g.mat,rt)}
   else if(g.mat==='em0'||g.mat==='em1'){const k=g.mat+g.zone;mt=em[k]=em[k]||lampMat()}
   else if(g.mat==='mirror')mt=mirMat();else if(g.mat==='tv')mt=o.tvM=o.tvM||new T.MeshBasicMaterial({color:'#08090b',clippingPlanes:[cutP]});
   else if(g.mat==='tulle')mt=o.tulM=o.tulM||new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false,clippingPlanes:[cutP]});
   else{mt=mats[g.mat]=mats[g.mat]||new T.MeshStandardMaterial({color:D.c,transparent:true,opacity:D.glass,roughness:.04,metalness:0,envMapIntensity:1.2,depthWrite:false,side:T.DoubleSide,clippingPlanes:[cutP]});mt.isGlass=1}
   if(g.mat==='tv'){const n=g.pos.length/3,uv=new Float32Array(n*2);for(let s=0;s<n;s+=6){let a=[1e9,1e9,1e9],c=[-1e9,-1e9,-1e9];for(let i=s;i<s+6;i++)for(let k=0;k<3;k++){a[k]=Math.min(a[k],g.pos[i*3+k]);c[k]=Math.max(c[k],g.pos[i*3+k])}const ax=c[0]-a[0]>c[2]-a[2]?0:2,fl=ax===0?g.nor[s*3+2]>0:g.nor[s*3]<0;for(let i=s;i<s+6;i++){const t=(g.pos[i*3+ax]-a[ax])/(c[ax]-a[ax]);uv[i*2]=fl?t:1-t;uv[i*2+1]=(g.pos[i*3+1]-a[1])/(c[1]-a[1])}}G.setAttribute('uv',new T.BufferAttribute(uv,2))}
   const mesh=new T.Mesh(G,mt);mesh.castShadow=!D.x;mesh.receiveShadow=!D.x||/^em/.test(g.mat);mesh.userData=g;
   let par=root;if(g.dyn){const d=dyn[g.dyn]=dyn[g.dyn]||new T.Group();if(!d.parent)root.add(d);par=d;if(g.dyn==='ceil'&&g.mat==='ceil')o.ceil=mesh;if(/^mir/.test(g.dyn))o.mirrors[+g.dyn.slice(3)].mesh=mesh}else if(!D.x)o.static.push(mesh);if(g.mat==='glass'||g.mat==='tulle')mesh.renderOrder=g.mat==='glass'?1:2;par.add(mesh)}
  o.doors.forEach((d,i)=>{d.g=dyn['door'+i];d.a=d.open;d.to=d.open;const q=d.g;q.children.forEach(c=>c.geometry.translate(-d.h[0],0,-d.h[1]));q.position.set(d.h[0],0,d.h[1])});
  o.curt.forEach(c=>{c.g=dyn[c.id];c.s=1;c.to=1});for(let i=0;i<5;i++)if(dyn['tul'+i])o.tul.push(dyn['tul'+i]);
  /* сяйво ламп */o.glow=[];b.lights.forEach(l=>{if(l.type!=='pt'||l.I<.07)return;const k='g'+l.g+l.z;const mt=em[k]=em[k]||new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false});const s=new T.Sprite(mt);s.position.set(...l.p);const q=l.g?.42:.5;s.scale.set(q,q,1);root.add(s);o.glow.push(s)});
  /* підписи */const lab=$('labels');o.rooms.forEach(r=>{const e=document.createElement('div');e.className='lb';e.innerHTML=`<i>${r.n}</i><span>${r.name}</span><b>${r.a}</b>`;lab.append(e);r.e=e;r.vv=P(r.c[0],.1,r.c[1])});
  const has2=o.rooms.some(r=>r.n===2);o.dims=id==='bare'?[]:DIMS.filter(d=>(has2||(d[0]!==2&&d[6]!==2))).map(d=>{const[n,x0,z0,x1,z1,t]=d,k=.07,y=.03,G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute([x0,y,z0,x1,y,z1,x0-k,y,z0+k,x0+k,y,z0-k,x1-k,y,z1+k,x1+k,y,z1-k],3));const l=new T.LineSegments(G,new T.LineBasicMaterial({color:'#ff7a2a',depthTest:false,transparent:true}));l.renderOrder=9;root.add(l);const e=document.createElement('div');e.className='dm';e.textContent=t;lab.append(e);return{n,l,e,v:P((x0+x1)/2,y,(z0+z1)/2)}});
  /* зіткнення і сітка маршрутів */o.rects=b.walls.concat(b.solids);o.grid=mkGrid(o);
  const ray=new T.Raycaster();ray.firstHitOnly=true;const wallsM=o.static.filter(m=>/^(paint|wallL|grey0|walnut|cream|graph|trinity|mauree)$/.test(m.userData.mat));o.see=(a,c)=>{const d=c.clone().sub(a),l=d.length();ray.set(a,d.normalize());ray.far=l-.02;return!ray.intersectObjects(wallsM,false).length};o.ray=ray;
  return cache[id]=o}
 /* маршрути */
 const GX=-3.3,GZ=-.2,GS=.1,GW=108,GH=112;
 const hitR=(rects,x,z,q=.2)=>{for(let i=0;i<4;i++)for(const[a,b,c,d]of rects){const nx=Math.max(a,Math.min(x,c)),nz=Math.max(b,Math.min(z,d)),dx=x-nx,dz=z-nz,l=Math.hypot(dx,dz);if(l>=q)continue;if(l>1e-6){x=nx+dx/l*q;z=nz+dz/l*q}else{const s=[x-a,c-x,z-b,d-z],k=s.indexOf(Math.min(...s));if(k===0)x=a-q;else if(k===1)x=c+q;else if(k===2)z=b-q;else z=d+q}}return[x,z]};
 const free=(r,x,z,q)=>{for(const[a,b,c,d]of r){const dx=x-Math.max(a,Math.min(x,c)),dz=z-Math.max(b,Math.min(z,d));if(dx*dx+dz*dz<q*q)return false}return true};
 function mkGrid(o){const g=new Uint8Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX+i*GS,z=GZ+j*GS;g[j*GW+i]=F.inP(x,z,F.OUT)&&free(o.rects,x,z,.195)?1:0}return g}
 function route(a,b){const g=V.grid,near=(p)=>{let bi=-1,bd=1e9;const ci=Math.round((p[0]-GX)/GS),cj=Math.round((p[1]-GZ)/GS);for(let j=Math.max(0,cj-9);j<Math.min(GH,cj+10);j++)for(let i=Math.max(0,ci-9);i<Math.min(GW,ci+10);i++)if(g[j*GW+i]){const d=(i-ci)**2+(j-cj)**2;if(d<bd){bd=d;bi=j*GW+i}}return bi},s=near(a),t=near(b);if(s<0||t<0)return null;
  const D=new Float32Array(GW*GH).fill(1e9),pr=new Int32Array(GW*GH).fill(-1),op=[[0,s]];D[s]=0;const tx=t%GW,tz=(t/GW)|0;while(op.length){let k=0;for(let i=1;i<op.length;i++)if(op[i][0]<op[k][0])k=i;const c=op[k][1];op[k]=op[op.length-1];op.pop();if(c===t)break;const ci=c%GW,cj=(c/GW)|0;for(let q=0;q<8;q++){const di=[1,-1,0,0,1,1,-1,-1][q],dj=[0,0,1,-1,1,-1,1,-1][q],n=(cj+dj)*GW+ci+di;if(!g[n]||(q>3&&(!g[cj*GW+ci+di]||!g[(cj+dj)*GW+ci])))continue;const w=D[c]+(q>3?1.414:1);if(w<D[n]-1e-4){D[n]=w;pr[n]=c;op.push([w+Math.hypot(ci+di-tx,cj+dj-tz),n])}}}
  if(D[t]>1e8)return null;const p=[];for(let c=t;c>=0;c=pr[c])p.push([GX+(c%GW)*GS,GZ+((c/GW)|0)*GS]);p.reverse();const out=[p[0]];let i=0;while(i<p.length-1){let j=p.length-1;for(;j>i+1;j--){const d=Math.hypot(p[j][0]-p[i][0],p[j][1]-p[i][1]),n=Math.ceil(d/.07);let ok=true;for(let k=1;k<n&&ok;k++)ok=free(V.rects,p[i][0]+(p[j][0]-p[i][0])*k/n,p[i][1]+(p[j][1]-p[i][1])*k/n,.19);if(ok)break}out.push(p[j]);i=j}return out}

 /* ---------- стан світла ---------- */
 const N=[-.816,.579],E=[-.579,-.816],SEAS={winter:[-23.44,2,2],spring:[0,-7.5,2],summer:[23.44,-2,3]},rad=PI/180;
 const sunAt=(hour,season)=>{const[dec,eot,tz]=SEAS[season],la=50.51*rad,d=dec*rad,h=15*(hour+(4*(30.42-15*tz)+eot)/60-12)*rad,alt=Math.asin(Math.sin(la)*Math.sin(d)+Math.cos(la)*Math.cos(d)*Math.cos(h)),az=Math.atan2(-Math.sin(h)*Math.cos(d),Math.cos(la)*Math.sin(d)-Math.sin(la)*Math.cos(d)*Math.cos(h));return{alt:alt/rad,az,x:Math.cos(az)*N[0]+Math.sin(az)*E[0],z:Math.cos(az)*N[1]+Math.sin(az)*E[1]}};
 const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},TONE={2700:[1,.7,.42],3500:[1,.8,.58],4500:[1,.92,.82]};
 const cur={sky:P(0,0,0),sun:P(0,0,0),m:on8(0),n:on8(0),tint:P(1,.8,.6),exp:1,sunI:0},tgt={sky:P(0,0,0),sun:P(0,0,0),m:on8(0),n:on8(0),tint:P(1,.8,.6),sunI:0};let settle=0;
 function lights(){const s=S.sun=sunAt(S.hour,S.season),day=ss(-7,14,s.alt),gold=ss(-4,3,s.alt)*(1-ss(6,24,s.alt)),night=1-ss(-9,-1,s.alt);
  const c=new T.Color().setRGB(1,.99,.975).lerp(new T.Color().setRGB(1.12,.82,.68),gold*.75);if(night>0)c.lerp(new T.Color().setRGB(.34,.5,1),night);const k=(.045+7.2*day)*[1,.8,.3][S.curt];tgt.sky.set(c.r*k,c.g*k,c.b*k);
  const up=s.alt>0,ks=ss(0,16,s.alt),ca=Math.cos(s.alt*rad),sc=new T.Color('#ff9a4d').lerp(new T.Color('#fff0d8'),ks);tgt.sunI=up?(3.5+7.5*ks)*[1,.62,0.85][S.curt]:0;const al=Math.max(0,s.x*ca)/.84+.4*Math.max(0,s.z*ca),b=tgt.sunI*al*[1.25,1,.06][S.curt];tgt.sun.set(sc.r*b,sc.g*b,sc.b*b);sun.color.copy(sc);
  const a=Math.max(s.alt,3)*rad;sun.position.set(2+s.x*Math.cos(a)*28,Math.sin(a)*28,5.3+s.z*Math.cos(a)*28);
  for(let i=0;i<8;i++){tgt.m[i]=S.main[i]?1.15:0;tgt.n[i]=S.acc[i]?1.0:0}tgt.tint.set(...TONE[S.tone]);
  const top=new T.Color('#4f8fc6').lerp(new T.Color('#3d4f86'),gold).lerp(new T.Color('#050a18'),1-day),hor=new T.Color('#d3e4ec').lerp(new T.Color('#f0a878'),gold).lerp(new T.Color('#141c30'),1-ss(-7,2,s.alt));skyM.uniforms.top.value.copy(top);skyM.uniforms.hor.value.copy(hor);skyM.uniforms.night.value=1-ss(-3,7,s.alt);skyM.uniforms.sd.value.set(s.x*ca,Math.sin(s.alt*rad),s.z*ca).normalize();skyM.uniforms.sc.value.copy(sc).multiplyScalar(up?1:0);S.day=day;S.night=night;
  settle=1.2;live=Math.max(live,1.3);R.shadowMap.needsUpdate=true;dirty=true;
  const sw=s.x*ca>.05,nw=s.z*ca>.05;$('sunt').textContent=!up?'Сонце за горизонтом.':S.curt===2?'Штори закриті, пряме сонце не потрапляє в кімнати.':sw&&nw?'Сонце в усіх вікнах: кухня, кімнати 1, 2 і 3.':sw?'Сонце у вікнах на південний захід: кухня, кімнати 1 і 2.':nw?'Сонце у вікнах на північний захід: кімнати 1 і 3.':'Прямого сонця у вікнах зараз немає.';
  const hh=Math.floor(S.hour);$('houro').textContent=hh+':'+String(Math.round((S.hour-hh)*60)).padStart(2,'0');ui()}
 function preset(p){S.preset=p;const at=a=>{for(let h=12;h<23;h+=.05)if(sunAt(h,S.season).alt<a)return Math.round(h*4)/4;return 21};
  if(p==='day'){S.hour=13.5;S.main=on8(0);S.main[5]=S.main[6]=1;S.acc=on8(0);S.curt=S.curt===2?1:S.curt}
  else if(p==='sunset'){S.hour=at(8);S.main=on8(0);S.main[5]=S.main[6]=1;S.acc=on8(1);if(S.curt===2)S.curt=0}
  else if(p==='evening'){S.hour=at(-5);S.main=on8(1);S.acc=on8(1);S.tone=3500;if(S.curt===2)S.curt=1}
  else if(p==='cozy'){S.hour=22;S.main=on8(0);S.acc=on8(1);S.tone=2700}
  else{S.hour=23;S.main=on8(0);S.acc=on8(0);if(S.curt===2)S.curt=0}
  $('hour').value=S.hour;curtains();lights()}
 function curtains(){if(!V)return;V.curt.forEach(c=>c.to=S.curt===2&&c.main?c.k:1);live=Math.max(live,1.6)}
 function applyLight(dt){const k=still?1:1-Math.exp(-dt*7),L=(a,b)=>a+(b-a)*k;cur.sky.lerp(tgt.sky,k);cur.sun.lerp(tgt.sun,k);cur.tint.lerp(tgt.tint,k);cur.sunI=L(cur.sunI,tgt.sunI);for(let i=0;i<8;i++){cur.m[i]=L(cur.m[i],tgt.m[i]);cur.n[i]=L(cur.n[i],tgt.n[i])}
  const u=comp.u,[a,b,c,d,z]=V.L;u.a.value=a;u.b.value=b;u.c.value=c;u.d.value=d;u.z.value=z;u.mx.value.set(...V.M.max);u.sky.value.copy(cur.sky);u.sun.value.copy(cur.sun);u.m.value=cur.m;u.n.value=cur.n;u.tint.value.copy(cur.tint);const am=.006+.02*S.day;u.amb.value.set(am,am,am*1.1);comp.run(V.rt);
  sun.intensity=cur.sunI;sun.visible=cur.sunI>.01;const lum=cur.tint.x*.3+cur.tint.y*.6+cur.tint.z*.1;
  /* пристосування ока */const z0=S.mode==='walk'||S.mode==='tour'?zone():-1;let e=0,w=0;for(let i=1;i<8;i++){const q=V.M.mean[i];if(!q[2]&&!q[0])continue;const y=q[0]*cur.sky.y+q[1]*cur.sun.y+(q[2]*cur.m[i]+q[3]*cur.n[i])*lum,f=z0<0?1:i===z0?6:i===4?.8:.15;e+=y*f;w+=f}e=e/w+.012;const ex=Math.max(.9,Math.min(14,(2.15+.6*S.day)/Math.pow(e,.74)*(z0<0?.92:1)));cur.exp+=(ex-cur.exp)*(still?1:1-Math.exp(-dt*3.2));R.toneMappingExposure=cur.exp;uCap.value=.8/cur.exp;V.e=e;uOcc.value=1.6/Math.max(e,.02);
  const tc=new T.Color(cur.tint.x,cur.tint.y*1.06,cur.tint.z*1.15);for(const k in V.em){const M=V.em[k],g=k[0]==='g',G=+k[g?1:2],zz=+k.slice(g?2:3),q=(G?cur.n:cur.m)[zz]||0,on=Math.min(1,q);if(g){M.opacity=on*.55;M.visible=on>.02;M.color.copy(tc)}else{M.emissive.copy(tc).multiplyScalar(4.2*on/cur.exp).addScalar((1-on)*e*.62);M.of.value=1-on}}
  if(V.tulM){const y=(cur.sky.y*.09+cur.sunI*.02);V.tulM.color.setRGB(cur.sky.x*.1+cur.sunI*.022*sun.color.r+e*.13,cur.sky.y*.1+cur.sunI*.022*sun.color.g+e*.13,cur.sky.z*.1+cur.sunI*.022*sun.color.b+e*.13);V.tulM.opacity=.6}
  if(V.tvM){const on=S.tv;if(V.tvM.map!==(on?tvT:null)){V.tvM.map=on?tvT:null;V.tvM.needsUpdate=true}V.tvM.color.setScalar(on?1.3/cur.exp:.004/cur.exp)}
  skyM.uniforms.top.value;sky.material.visible=true;scene.background=stageC.clone().lerp(stageN,.75*(1-S.day)).multiplyScalar(1/Math.max(.6,cur.exp)*1.15)}
 const zone=()=>F.zoneOf(V.v,W.x,W.z)||4;
 function captureEnv(){const w=S.mode==='walk'||S.mode==='tour';const p=w?P(W.x,1.45,W.z):P(3.5,1.5,1.8);const cy=uCy.value;uCy.value=1e5;const vis=ground.visible,sk=sky.visible,cp=cutP.constant,ce=V.ceil.visible,ex=R.toneMappingExposure;ground.visible=false;sky.visible=true;cutP.constant=1e4;V.dyn.ceil.visible=true;V.mirrors.forEach(m=>m.mesh.visible=false);cubeC.position.copy(p);cubeC.update(R,scene);V.mirrors.forEach(m=>m.mesh.visible=true);const o=envRT;envRT=pm.fromCubemap(cube.texture);scene.environment=envRT.texture;if(o)o.dispose();ground.visible=vis;sky.visible=sk;cutP.constant=cp;uCy.value=cy;V.dyn.ceil.visible=w;R.toneMappingExposure=ex;envZ=w?zone():-1}

 /* ---------- камера ---------- */
 const O={t:-.62,p:.82,r:22,x:2,y:0,z:5.3},W={x:.35,z:1.75,yaw:-PI/2,pitch:-.06};let fly=null,go=null,tour=null;const keys={},m4=new T.Matrix4(),eu=new T.Euler(0,0,0,'YXZ'),UP=P(0,1,0);
 const fit=(w,h)=>{const t=Math.tan(16*rad);return Math.max(h/2/t,w/2/(t*cam.aspect))},inWalk=()=>S.mode==='walk'||S.mode==='tour';
 function pose(){if(inWalk()){eu.set(W.pitch,W.yaw,0);return{p:P(W.x,S.eye,W.z),q:new T.Quaternion().setFromEuler(eu),f:cam.aspect<1?80:66}}const g=P(O.x,O.y,O.z),p=P(O.x+O.r*Math.sin(O.p)*Math.sin(O.t),O.y+O.r*Math.cos(O.p),O.z+O.r*Math.sin(O.p)*Math.cos(O.t));m4.lookAt(p,g,UP);return{p,q:new T.Quaternion().setFromRotationMatrix(m4),f:32}}
 const start=()=>{if(!still)fly={t:0,p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov};live=Math.max(live,1)};
 const roomOf=n=>V.rooms.find(r=>r.n===n);
 function frameView(){const r=roomOf(S.room);if(r){const p=F.RP[r.p||r.n],xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);O.x=(x0+x1)/2;O.z=(z0+z1)/2;O.r=Math.max(7.5,fit(x1-x0+2.2,z1-z0+2.2))}else{O.x=2;O.z=5.35;O.r=S.mode==='top'?fit(12.4,13):fit(17.4,12.8)}O.y=0}
 const look=(a,b)=>{[W.x,W.z]=hitR(V.rects,a[0],a[1]);W.yaw=Math.atan2(-(b[0]-W.x),-(b[1]-W.z));W.pitch=-.1;go=null};
 function setMode(k,keep){const was=S.mode;if(k!=='tour')tour=null;go=null;const w=was==='walk'||was==='tour';if(!(w&&(k==='walk'||k==='tour')))start();S.mode=k;if(k==='top'){O.p=.012;O.t=0;frameView()}else if(k==='orbit'){if(was!=='orbit'){O.p=.82;O.t=-.62}frameView()}else if(!w&&!keep){const r=roomOf(S.room)||V.rooms.find(r=>r.n===8)||V.rooms[0];look(r.from,r.to)}if(k==='tour')startTour();apply()}
 function pick(n){tour=null;if(inWalk()){S.mode='walk';S.room=n;start();const r=roomOf(n);look(r.from,r.to)}else{S.room=S.room===n?0:n;start();frameView()}apply()}
 /* ---------- екскурсія ---------- */
 function startTour(){const ord=[8,4,7,5,6,2,3,1].map(roomOf).filter(Boolean);tour={i:0,ord,st:'go',t:0};nextStop()}
 function nextStop(){const r=tour.ord[tour.i%tour.ord.length],p=route([W.x,W.z],r.from);tour.r=r;tour.t=0;if(p&&p.length>1){tour.st='go';tour.p=p;tour.k=1}else{tour.st='look';tour.y0=null}}
 const turn=(a,b,k)=>{let d=(b-a+PI)%(2*PI);if(d<0)d+=2*PI;d-=PI;return a+d*k};
 function tourStep(dt){const r=tour.r;if(tour.st==='go'){const q=tour.p[tour.k],dx=q[0]-W.x,dz=q[1]-W.z,l=Math.hypot(dx,dz),st=1.05*dt;if(l<st){W.x=q[0];W.z=q[1];if(++tour.k>=tour.p.length){tour.st='look';tour.t=0}}else{W.x+=dx/l*st;W.z+=dz/l*st;W.yaw=turn(W.yaw,Math.atan2(-dx,-dz),1-Math.exp(-dt*2.6))}W.pitch+=(-.04-W.pitch)*Math.min(1,dt*2);openNear()}
  else{tour.t+=dt;const y=Math.atan2(-(r.to[0]-W.x),-(r.to[1]-W.z)),sw=Math.sin(Math.min(1,tour.t/7)*2*PI)*.55;W.yaw=turn(W.yaw,y+sw,1-Math.exp(-dt*1.8));W.pitch+=(-.12-W.pitch)*Math.min(1,dt*1.2);if(tour.t>7.4){tour.i++;nextStop()}}dirty=true}
 const openNear=()=>V.doors.forEach(d=>{if(d.main||Math.abs(d.to)>.5)return;const c=[(d.r[0]+d.r[2])/2,(d.r[1]+d.r[3])/2];if(Math.hypot(c[0]-W.x,c[1]-W.z)<1.2)door(d,1)});
 function door(d,open){d.to=open?(d.main?-1.35:d.open):0;R.shadowMap.needsUpdate=true;live=Math.max(live,1.2)}

 /* ---------- застосувати стан ---------- */
 function apply(){if(!V)return;const w=inWalk();cutP.constant=w||S.cut>2.6?1e4:S.cut;V.dyn.ceil.visible=w;V.glow.forEach(g=>g.visible=w||g.position.y<S.cut);sky.visible=w;ground.visible=!w;if(V.cz!==!w){V.cz=!w;for(const k in V.mats){const M=V.mats[k];if(!M.capz)continue;M.defines=M.defines||{};if(w)delete M.defines.CAPZ;else M.defines.CAPZ='';M.needsUpdate=true}}sun.shadow.camera.updateProjectionMatrix();R.shadowMap.needsUpdate=true;V.ceil.castShadow=w;V.tul.forEach(t=>t.visible=S.curt>0);
  V.rooms.forEach(r=>r.e.classList.toggle('on',r.n===S.room));where();ui();live=Math.max(live,.5);envAt=.35;dirty=true}
 function where(){if(!V)return;if(!inWalk()){$('where').textContent='';return}const r=V.rooms.find(r=>F.inP(W.x,W.z,F.RP[r.p||r.n]));if(r){const t=`${r.name}, ${r.a} м²`;if($('where').textContent!==t)$('where').textContent=t;if(S.room!==r.n){S.room=r.n;ui()}}const z=zone();if(z!==envZ&&!envAt){envAt=.25;live=Math.max(live,.5)}}
 async function setVariant(id){if(S.busy)return;S.busy=1;S.v=id;ui();if(!cache[id])say('Завантажую варіант…');let o;try{o=await loadVariant(id)}catch(e){console.error(e);S.busy=0;say('Не вдалося завантажити варіант. Перевірте інтернет і спробуйте ще раз.');return}
  if(V){scene.remove(V.root);V.rooms.forEach(r=>r.e.style.display='none');V.dims.forEach(d=>d.e.style.display='none')}V=o;scene.add(V.root);S.busy=0;if(V.doors.length)V.doors.forEach(d=>{d.g.rotation.y=d.a-(d.main?0:d.open)});
  $('rooms').innerHTML=V.rooms.map(r=>`<li><button data-r="${r.n}"><i>${r.n}</i><span>${r.name}</span><b>${r.a} м²</b></button></li>`).join('');if(S.room&&!roomOf(S.room))S.room=S.room===2?4:0;
  if(inWalk()){[W.x,W.z]=hitR(V.rects,W.x,W.z);if(S.mode==='tour')startTour()}else frameView();cur.exp=cur.exp||1;curtains();V.curt.forEach(c=>{c.s=c.to;crt(c)});lights();if(!S.first){S.first=1;for(const k of['sky','sun','tint'])cur[k].copy(tgt[k]);cur.m=tgt.m.slice();cur.n=tgt.n.slice();cur.sunI=tgt.sunI}applyLight(.5);applyLight(.5);apply();say('')}
 const crt=c=>{const g=c.g;if(c.ax===0){g.scale.x=c.s;g.position.x=c.anchor*(1-c.s)}else{g.scale.z=c.s;g.position.z=c.anchor*(1-c.s)}};

 /* ---------- панель ---------- */
 const press=(q,f)=>document.querySelectorAll(q).forEach(b=>b.setAttribute('aria-pressed',!!f(b)));
 function ui(){press('#modes button',b=>b.dataset.m===S.mode);press('#vars button',b=>b.dataset.v===S.v);press('#pre button',b=>b.dataset.p===S.preset);press('#rooms button',b=>+b.dataset.r===S.room);press('#tone button',b=>+b.dataset.t===S.tone);press('#curt button',b=>+b.dataset.c===S.curt);press('#eye button',b=>+b.dataset.e===S.eye);
  const w=inWalk(),z=V&&w?zone():0,one=(a)=>z?a[z]:a.some((x,i)=>i&&x);$('t-main').setAttribute('aria-pressed',!!one(S.main));$('t-acc').setAttribute('aria-pressed',!!one(S.acc));$('t-main').textContent=w?'Світло в кімнаті':'Основне світло';$('t-labels').setAttribute('aria-pressed',S.labels);$('t-dims').setAttribute('aria-pressed',S.dims);$('t-labels').disabled=$('t-dims').disabled=w;$('cut').disabled=w;$('cuto').textContent=(w?H:S.cut).toFixed(2).replace('.',',')+' м';
  $('pad').hidden=S.mode!=='walk';$('acts').hidden=!w;$('a-main').setAttribute('aria-pressed',!!one(S.main));$('a-acc').setAttribute('aria-pressed',!!one(S.acc));$('a-curt').textContent='Штори: '+['відкриті','тюль','закриті'][S.curt];$('a-tour').textContent=S.mode==='tour'?'Зупинити екскурсію':'Екскурсія';$('walkset').hidden=!w;$('mapset').hidden=w;
  const bare=S.v==='empty'||S.v==='bare';$('t-acc').disabled=$('a-acc').disabled=bare;$('a-curt').disabled=bare;document.querySelectorAll('#curt button').forEach(b=>b.disabled=bare)}
 const custom=()=>{S.preset=''};
 function toggleL(g,z){custom();const a=g?S.acc:S.main;if(z)a[z]=a[z]?0:1;else{const on=a.some((x,i)=>i&&x);(g?S.acc=on8(on?0:1):S.main=on8(on?0:1))}envAt=.6;lights()}
 const curNext=()=>{custom();S.curt=(S.curt+1)%3;V.tul.forEach(t=>t.visible=S.curt>0);curtains();envAt=1.2;lights()};
 $('vars').innerHTML=F.VARS.map(v=>`<button data-v="${v.id}"><b>${v.name}</b><span>${v.note}</span></button>`).join('');
 const on=(i,q,f)=>$(i).addEventListener('click',e=>{const b=e.target.closest(q);if(b&&!b.disabled)f(b.dataset)});
 on('vars','button',d=>setVariant(d.v));on('modes','button',d=>setMode(d.m));on('pre','button',d=>{preset(d.p);envAt=1;if(V)V.tul.forEach(t=>t.visible=S.curt>0)});on('rooms','button',d=>pick(+d.r));on('tone','button',d=>{S.tone=+d.t;envAt=.8;lights()});on('curt','button',d=>{custom();S.curt=(+d.c+2)%3;curNext()});on('eye','button',d=>{S.eye=+d.e;start();apply()});
 $('t-main').onclick=()=>toggleL(0,inWalk()?zone():0);$('t-acc').onclick=()=>toggleL(1,inWalk()?zone():0);$('a-main').onclick=()=>toggleL(0,zone());$('a-acc').onclick=()=>toggleL(1,zone());$('a-curt').onclick=curNext;$('a-tour').onclick=()=>setMode(S.mode==='tour'?'walk':'tour');
 $('t-labels').onclick=()=>{S.labels=!S.labels;apply()};$('t-dims').onclick=()=>{S.dims=!S.dims;apply()};$('cut').oninput=e=>{S.cut=+e.target.value;apply()};$('hour').oninput=e=>{S.hour=+e.target.value;custom();envAt=.5;lights()};$('season').onchange=e=>{S.season=e.target.value;S.preset==='sunset'||S.preset==='evening'?preset(S.preset):lights();envAt=.8};

 /* ---------- миша, дотик, клавіші ---------- */
 const c=$('c'),Q=new Map(),ray=new T.Raycaster();let moved=0,pin=0,mid=null;
 const stop=()=>{if(S.mode==='tour'){tour=null;S.mode='walk';ui()}};
 const pan=(dx,dy)=>{const k=O.r*2*Math.tan(16*rad)/c.clientHeight,s=Math.sin(O.t),q=Math.cos(O.t);O.x=Math.max(-5,Math.min(9,O.x+(-dx*q-dy*s)*k));O.z=Math.max(-2,Math.min(12,O.z+(dx*s-dy*q)*k))},zoom=f=>{O.r=Math.max(3.5,Math.min(70,O.r*f));dirty=true};
 c.addEventListener('contextmenu',e=>e.preventDefault());
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);Q.set(e.pointerId,[e.clientX,e.clientY,e.button||e.shiftKey?1:0]);if(Q.size===1)moved=0;else{moved=99;pin=0;mid=null}fly=null;$('tip').hidden=true});
 c.addEventListener('pointermove',e=>{const o=Q.get(e.pointerId);if(!o){hover(e);return}const dx=e.clientX-o[0],dy=e.clientY-o[1];o[0]=e.clientX;o[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(Q.size===2){const[a,b]=[...Q.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),k=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pin&&!inWalk()){zoom(pin/d);pan(k[0]-mid[0],k[1]-mid[1])}pin=d;mid=k}else if(inWalk()){if(moved>6)stop();const k=touch?.0052:.0040;W.yaw+=dx*k;W.pitch=Math.max(-1.2,Math.min(1.15,W.pitch+dy*k))}else if(o[2])pan(dx,dy);else if(moved>4){O.t-=dx*.006;O.p=Math.max(.012,Math.min(1.45,O.p-dy*.006))}dirty=true});
 const cast=e=>{const b=c.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam)};
 const bx=new T.Box3(),v3=P(0,0,0);
 function target(){const s=ray.intersectObjects(V.static,false)[0],far=s?s.distance:99;let best=null,bd=far+.35;const o=ray.ray.origin;for(const h of V.hot){bx.min.set(h.b[0],h.b[1],h.b[2]);bx.max.set(h.b[3],h.b[4],h.b[5]);if(h.type==='door'){const d=V.doors[h.door],a=d.a0+d.a,c=[d.h[0]+Math.cos(a)*d.wide,d.h[1]-Math.sin(a)*d.wide];bx.min.set(Math.min(d.h[0],c[0])-.06,0,Math.min(d.h[1],c[1])-.06);bx.max.set(Math.max(d.h[0],c[0])+.06,F.DH,Math.max(d.h[1],c[1])+.06)}const p=ray.ray.intersectBox(bx,v3);if(!p)continue;const l=p.distanceTo(o);if(l<bd&&l<(h.type==='curt'?6:7.5)){if(h.type==='curt'&&best&&best.type!=='curt')continue;bd=h.type==='curt'?bd:l;best=h;best.d=l}}return{h:best,s}}
 const NAME=h=>h.type==='door'?(Math.abs(V.doors[h.door].to)>.3?'Зачинити двері':'Відчинити двері'):h.type==='lamp0'?(S.main[h.zone]?'Вимкнути світло':'Увімкнути світло'):h.type==='lamp1'?(S.acc[h.zone]?'Вимкнути підсвітку':'Увімкнути підсвітку'):h.type==='tv'?(S.tv?'Вимкнути телевізор':'Увімкнути телевізор'):'Штори';
 let hv=0;function hover(e){if(touch||!inWalk()||!V||performance.now()-hv<90)return;hv=performance.now();cast(e);const{h}=target(),t=$('tip');t.hidden=!h;c.style.cursor=h?'pointer':'';if(h){t.textContent=NAME(h);const b=$('stage').getBoundingClientRect();t.style.transform=`translate(${e.clientX-b.left+14}px,${e.clientY-b.top+16}px)`}}
 function act(h){if(h.type==='door'){const d=V.doors[h.door];door(d,Math.abs(d.to)<.3)}else if(h.type==='lamp0')toggleL(0,h.zone);else if(h.type==='lamp1')toggleL(1,h.zone);else if(h.type==='tv'){S.tv=!S.tv;settle=.3;live=Math.max(live,.4)}else curNext()}
 const end=e=>{if(!Q.delete(e.pointerId))return;pin=0;if(e.type!=='pointerup'||moved>=6||Q.size||!V)return;cast(e);
  if(inWalk()){stop();const{h,s}=target();if(h)return act(h);const pt=P(0,0,0);if(ray.ray.intersectPlane(new T.Plane(UP,0),pt)&&F.inP(pt.x,pt.z,F.OUT)&&(!s||s.distance>ray.ray.origin.distanceTo(pt)-.15||s.point.y<.06)){const p=route([W.x,W.z],[pt.x,pt.z]);if(p&&p.length>1)go={p,k:1}}}
  else{const l=V.rooms.find(r=>{const b=r.e.getBoundingClientRect();return b.width&&e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom});if(l)return pick(l.n);const pt=P(0,0,0);if(ray.ray.intersectPlane(new T.Plane(UP,0),pt)){const r=V.rooms.find(r=>F.inP(pt.x,pt.z,F.RP[r.p||r.n]));if(r)pick(r.n);else if(S.room)pick(S.room)}}};
 c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);c.addEventListener('pointerleave',()=>$('tip').hidden=true);
 c.addEventListener('wheel',e=>{e.preventDefault();fly=null;if(inWalk()){stop();const k=-Math.sign(e.deltaY)*.18;step(-Math.sin(W.yaw)*k,-Math.cos(W.yaw)*k)}else zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0022))},{passive:false});
 const KM={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',ArrowRight:'r',KeyA:'sl',KeyD:'sr'};
 addEventListener('keydown',e=>{const k=KM[e.code];if(!k||/INPUT|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey)return;if(!inWalk()&&e.target!==c)return;stop();keys[k]=1;go=null;dirty=true;e.preventDefault()});addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
 document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k,off=()=>keys[k]=0;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=1;go=null;dirty=true});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,off);b.addEventListener('click',e=>{if(e.detail)return;if(k==='l'||k==='r')W.yaw+=k==='l'?.35:-.35;else{const s=k==='f'?.4:-.4;step(-Math.sin(W.yaw)*s,-Math.cos(W.yaw)*s)}dirty=true})});
 function step(dx,dz){const cl=V.doors.filter(d=>Math.abs(d.to)<.3).map(d=>d.r),r=V.rects.concat(cl),n=Math.ceil(Math.hypot(dx,dz)/.08)||1;for(let i=0;i<n;i++)[W.x,W.z]=hitR(r,W.x+dx/n,W.z+dz/n);where();dirty=true}

 /* ---------- кадр ---------- */
 function place(e,v,ok){if(!ok){e.style.display='none';return}v3.copy(v).project(cam);if(v3.z>1){e.style.display='none';return}e.style.display='';e.style.transform=`translate(${((v3.x+1)*c.clientWidth/2).toFixed(1)}px,${((1-v3.y)*c.clientHeight/2).toFixed(1)}px) translate(-50%,-50%)`}
 function size(){const b=$('stage').getBoundingClientRect();if(!b.width||!b.height)return;R.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;dirty=true}
 const ro=new ResizeObserver(()=>{const a=cam.aspect;size();if(Math.abs(a-cam.aspect)>.15&&!inWalk()&&V)frameView()});ro.observe($('stage'));
 let last=0;
 function tick(t){requestAnimationFrame(tick);const rt=(t-last)/1000||0,dt=Math.min(.12,rt);last=t;if(!V||S.busy)return;const w=inWalk();
  if(S.mode==='tour'&&tour&&!fly){tourStep(dt);where()}
  if(S.mode==='walk'){const f=(keys.f||0)-(keys.b||0),s=(keys.sr||0)-(keys.sl||0),r=(keys.l||0)-(keys.r||0);if(r){W.yaw+=r*1.7*dt;dirty=true}if(f||s){const k=1.9*dt,a=Math.sin(W.yaw),b=Math.cos(W.yaw);step((-a*f+b*s)*k,(-b*f-a*s)*k)}
   if(go){const q=go.p[go.k],dx=q[0]-W.x,dz=q[1]-W.z,l=Math.hypot(dx,dz),k=(still?12:2.5)*dt;if(l<=k){W.x=q[0];W.z=q[1];if(++go.k>=go.p.length)go=null}else{W.x+=dx/l*k;W.z+=dz/l*k;if(go.p.length>2){const y=Math.atan2(-dx,-dz);let d=Math.abs(((y-W.yaw+PI)%(2*PI)+2*PI)%(2*PI)-PI);if(d>.5)W.yaw=turn(W.yaw,y,1-Math.exp(-dt*3))}}openNear();where();dirty=true}}
  else if(!w&&(keys.l||keys.r||keys.f||keys.b)){O.t+=((keys.r||0)-(keys.l||0))*1.4*dt;O.p=Math.max(.012,Math.min(1.45,O.p+((keys.b||0)-(keys.f||0))*1.1*dt));dirty=true}
  let mv=false;V.doors.forEach(d=>{if(Math.abs(d.to-d.a)>.002){d.a+=(d.to-d.a)*(still?1:1-Math.exp(-rt*6));d.g.rotation.y=d.a-(d.main?0:d.open);mv=true}});V.curt.forEach(q=>{if(Math.abs(q.to-q.s)>.01){q.s+=(q.to-q.s)*(still?1:1-Math.exp(-rt*4.5));crt(q);mv=true}});if(mv){R.shadowMap.needsUpdate=true;dirty=true}
  if(live>0){live-=rt;dirty=true}if(!dirty&&!fly)return;dirty=false;
  const p=pose();if(fly){fly.t+=Math.min(.3,rt)/.9;const k=Math.min(1,fly.t),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2;cam.position.lerpVectors(fly.p,p.p,e);cam.quaternion.slerpQuaternions(fly.q,p.q,e);cam.fov=fly.f+(p.f-fly.f)*e;if(k===1)fly=null;dirty=true}else{cam.position.copy(p.p);cam.quaternion.copy(p.q);cam.fov=p.f}cam.near=w&&!fly?.04:w?.15:1;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  if(settle>0||w){settle-=rt;applyLight(Math.min(.3,rt))}
  if(envAt>0){envAt-=rt;live=Math.max(live,.1);if(envAt<=0){envAt=0;captureEnv()}}
  V.rooms.forEach(r=>place(r.e,r.vv,S.labels&&!w&&!S.dims));V.dims.forEach(d=>{const ok=S.dims&&!w&&(!S.room||S.room===d.n);d.l.visible=ok;place(d.e,d.v,ok)});
  {const d=P(0,0,-1).applyQuaternion(cam.quaternion),u=P(0,1,0).applyQuaternion(cam.quaternion),f=Math.hypot(d.x,d.z)>.2?d:u,l=Math.hypot(f.x,f.z)||1,fx=f.x/l,fz=f.z/l,a=Math.atan2(N[0]*-fz+N[1]*fx,N[0]*fx+N[1]*fz)*180/PI;$('needle').setAttribute('transform',`rotate(${a.toFixed(1)})`);$('nt').setAttribute('transform',`rotate(${(-a).toFixed(1)} 0 -15)`)}
  if(w&&V.mirrors.length)renderMirror();else mirOff();
  if(!w){const n=P(0,1,0).transformDirection(cam.matrixWorldInverse),e=cam.projectionMatrix.elements;uPl.value.set(n.x,n.y,n.z,cutP.constant-cam.position.y);uPr.value.set(e[0],e[5],e[10],e[14]);R.getDrawingBufferSize(uRs.value);uCy.value=cutP.constant}else uCy.value=1e5;
  R.render(scene,cam)}
 size();preset('day');setVariant(S.v).then(()=>requestAnimationFrame(tick));
}
if(!T)say('Не вдалося завантажити 3D-бібліотеку. Перевірте інтернет і оновіть сторінку.');else boot();
}
