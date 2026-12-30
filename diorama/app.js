import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {ASM,INFO,SRC,CARSRC,NOTE} from '../site/parts-info.js';
import {W11Synth} from '../site/engine-sound.js';
import {buildCar,PAINT,ROOF} from './car.js';
import {buildChassis,CARASM} from './chassis.js';
import {buildGarage,FLOOR} from './garage.js';
import {rebuild,relabel,addMissing} from './r53-2005.js';
const SRC05=[['R53 combined gear ratios','https://www.northamericanmotoring.com/forums/r50-r53-hatch-talk-2002-2006/269841-gear-ratios.html','overall ratios before and after 7/2004'],['MINI USA release, December 2004','https://www.press.bmwgroup.com/usa/article/detail/T0017407EN_US/mini-offers-limited-slip-differential-and-automatic-transmission-on-2005-mini-cooper-s-and-mini-cooper-s-convertible','limited-slip option'],['2005 limited-slip review','https://www.motoringfile.com/2005/02/07/2005_mcs_wlsd_reader_review/','cone-clutch type'],['Oil change, with photos','https://www.pelicanparts.com/techarticles/MINI/02-BASICS-Oil_Change/02-BASICS-Oil_Change.htm','filter position'],['Supercharger replacement, with photos','https://www.pelicanparts.com/techarticles/MINI/74-ENGINE-Supercharger_Replacement/74-ENGINE-Supercharger_Replacement.htm','charge-air path, brackets, sensors']];
const $=i=>document.getElementById(i),PI=Math.PI,S=.01;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- load */
const MODS=['bay','elec'],touch=matchMedia('(pointer:coarse)').matches,LITE=touch&&Math.min(screen.width,screen.height)<820,TOTAL=LITE?13117936:30326885;let got=0;
async function pull(u){
  const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);
  const rd=r.body.getReader(),ch=[];
  for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;$('prog').style.width=Math.min(100,got/TOTAL*100)+'%'}
  return JSON.parse(await new Blob(ch).text());
}
const fail=e=>{$('msg').textContent='The model could not start: '+e.message;console.error(e)};
try{await main()}catch(e){fail(e)}

async function main(){
const opt=p=>p.catch(e=>(console.warn('module skipped:',e.message),null));
const [K,raw,pkg,...mods]=await Promise.all([fetch('../site/data.json').then(r=>r.json()),pull(LITE?'../site/mesh-lite.json':'../site/meshes.json'),pull(LITE?'car-lite.json':'car.json'),...MODS.map(m=>opt(Promise.all([fetch(`../site/mod-${m}.json`).then(r=>{if(!r.ok)throw Error(m+' '+r.status);return r.json()}),LITE?[]:pull(`../site/mesh-${m}.json`)])))]);
for(const m of mods)if(m)for(const r of m[1])raw.push(r);
$('msg').textContent='Assembling';await new Promise(r=>setTimeout(r,30));
const G=K.g,geo={};
const b64=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
for(const r of raw){
  const q=b64(r.p,Uint16Array),n=b64(r.m,Int8Array),a=b64(r.a,Uint8Array),p=new Float32Array(q.length),c=new Uint8Array(q.length);
  for(let i=0;i<q.length;i++){p[i]=r.lo[i%3]+r.sc[i%3]*q[i];c[i]=60+a[(i/3)|0]*.765}
  const g=geo[r.n]=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3,true));g.setAttribute('color',new T.BufferAttribute(c,3,true));
  g.setIndex(new T.BufferAttribute(b64(r.i,r.w==2?Uint16Array:Uint32Array),1));g.computeBoundingSphere();
}
raw.length=0;rebuild(K,geo,mods);

/* ---------- renderer, studio light */
const el=$('view'),R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,LITE?1.75:2));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
R.shadowMap.enabled=true;R.shadowMap.type=LITE?T.PCFShadowMap:T.PCFSoftShadowMap;R.localClippingEnabled=true;el.append(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.12,420),ctl=new OrbitControls(cam,R.domElement);
ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.minDistance=1.2;ctl.maxDistance=190;ctl.zoomToCursor=true;
{ // softbox studio, baked to an environment map
  const s=new T.Scene();s.background=new T.Color(.17,.175,.18);
  const box=(w,h,x,y,z,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(9,5,0,9,2,7);box(3,8,-9,3,3,5,0xfff3e4);box(3,8,9,3,4,4.4,0xe9f2ff);box(8,2.4,0,3,-10,4);box(1.2,9,5,2,10,6);box(1.2,9,-6,2,9.5,4);box(26,26,0,-8,0,.32,0xcfd2d0);
  const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(s,.03).texture;scene.environmentIntensity=.95;
}
const sun=new T.DirectionalLight(0xfff6ea,2.1);sun.position.set(6,13,8);sun.castShadow=true;sun.shadow.mapSize.set(LITE?1024:2048,LITE?1024:2048);if(LITE)R.shadowMap.autoUpdate=false;
R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();$('lost').hidden=false});$('lost').querySelector('button').onclick=()=>location.reload();
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:2,far:34});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;scene.add(sun);
const rim=new T.DirectionalLight(0xdfeaff,.8);rim.position.set(-8,6,-9);scene.add(rim);
const floor=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:.26}));floor.rotation.x=-PI/2;floor.position.y=-2.65;floor.receiveShadow=true;scene.add(floor);
const garage=buildGarage(scene,LITE);
const E=new T.Group();E.rotation.x=-PI/2;E.scale.setScalar(S);scene.add(E);E.updateMatrixWorld(true);

/* ---------- materials */
const plane=new T.Plane(new T.Vector3(0,1,0),0),CUTC='vec3(.56,.02,.025)';
// colour, metalness, roughness, bump height (mm), grain (1/mm)
const MT={iron:[0x33363a,.35,.62,.16,.55],alu:[0xb9bdc0,.85,.46,.11,.7],alud:[0x9a9fa3,.85,.5,.12,.6],case:[0xa9adad,.8,.54,.16,.5],mach:[0xd3d6d8,1,.22,0,1],forge:[0x979b9f,.92,.38,.025,.8],
 steel:[0xc4c8cc,1,.28,0,1],dark:[0x55595e,.85,.4,.02,1],plas:[0x1b1d1f,0,.55,.05,1.6],rub:[0x141516,0,.82,.02,2],graph:[0x2a2c2f,.3,.6,.02,3],brass:[0xc9a24e,1,.32,0,1],bronze:[0xa9713a,1,.38,0,1],
 cer:[0xf4f3ee,0,.18,0,1],nylon:[0xe6dfc8,0,.45,0,1],inco:[0x9b8f84,1,.34,0,1],exh:[0x8b7468,.85,.5,.07,.7],yel:[0xe8b400,0,.4,0,1],filt:[0x1d2a44,.2,.35,0,1],zinc:[0xb9bba6,.9,.38,0,1],spring:[0x4c5a63,.85,.32,0,1],fin:[0xc9cdd0,.9,.38,0,1],fric:[0x5a4d43,0,.9,.1,1.5],moly:[0xa9adb0,1,.33,0,1],cop:[0xc77b4a,1,.3,0,1]};
relabel(INFO,ASM,MT);SRC.unshift(...SRC05);
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const REDCUT=`#include <opaque_fragment>
      if(!gl_FrontFacing){vec4 cp=clippingPlanes[0];vec3 d=normalize(-vViewPosition),q=d*(-cp.w/dot(d,cp.xyz));float k=abs(dot(normalize(cp.xyz),normalize(vec3(.25,.55,.8))));
        gl_FragColor=vec4(${CUTC}*(.42+.75*k)*max(.62,1.-.005*length(q-vec3(0.,0.,-15.))),1.);}`;
// materials that belong to the car itself: same modes, sharing one colour so paint changes reach every version
const VS=new Map();
function MV(b,v,hl){
  if(v=='solid'&&!hl)return b;
  let r=VS.get(b);if(!r)VS.set(b,r={});const id=v+(hl?1:0);if(r[id])return r[id];
  const m=r[id]=v=='ghost'?new T.MeshStandardMaterial({metalness:.2,roughness:.3,transparent:true,depthWrite:false}):b.clone();m.color=b.color;
  if(hl){m.emissive=new T.Color(0xc4161c);m.emissiveIntensity=v=='ghost'?1:.3}else if(v!='ghost')m.emissive=b.emissive;
  if(v=='ghost'){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {float k=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);diffuseColor.a=mix(.03,.5,k);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.35,k);}`)};m.customProgramCacheKey=()=>'own-ghost'}
  if(v=='clip'){m.clippingPlanes=[plane];m.side=T.DoubleSide;m.clipShadows=true;if(!b.transparent){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',REDCUT)};m.customProgramCacheKey=()=>'own-clip'}}
  return m}
const glow=(b,k)=>{if(b.emissiveIntensity==k)return;b.emissiveIntensity=k;const r=VS.get(b);if(r)for(const i of['clip','solid'])if(r[i])r[i].emissiveIntensity=k};
const mats={};
function M(k,v,hl){
  const id=k+v+(hl?1:0);if(mats[id])return mats[id];
  let [c,me,ro,bu,gr,ox={}]=MT[k];if(LITE)bu=0;
  const m=ox.clearcoat?new T.MeshPhysicalMaterial({color:c,metalness:me,roughness:ro,vertexColors:true,clearcoat:ox.clearcoat,clearcoatRoughness:.04}):new T.MeshStandardMaterial({color:c,metalness:me,roughness:ro,vertexColors:true});
  if(ox.opacity){m.transparent=true;m.opacity=ox.opacity;m.depthWrite=false;m.vertexColors=false}
  if(ox.emissive){m.emissive.set(ox.emissive);m.emissiveIntensity=.6}
  if(hl){m.emissive.set(0xc4161c);m.emissiveIntensity=.38}
  if(v=='clip'){m.clippingPlanes=[plane];m.side=T.DoubleSide;m.clipShadows=true}
  if(v=='ghost'){m.transparent=true;m.depthWrite=false;m.metalness=.2;m.roughness=.3}
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vOb;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;');
    let f='varying vec3 vOb;\n'+NOISE+'\n'+s.fragmentShader;
    let a='';
    if(v!='ghost'){
      a+=`{float fw=length(fwidth(vOb));float lo=vn(vOb*.045);roughnessFactor=clamp(roughnessFactor*(.86+.3*lo),.05,1.);`;
      if(bu)a+=`float fd=clamp(1.25-fw*${(gr*1.6).toFixed(2)},0.,1.);if(fd>0.){float h=(vn(vOb*${gr.toFixed(2)})+.5*vn(vOb*${(gr*2.3).toFixed(2)}))*${(bu*S).toFixed(5)}*fd;
        vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(h)*r1+dFdy(h)*r2));}`;
      a+='}';}
    if(v=='ghost')a+=`{float k=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);diffuseColor.a=mix(.045,.42,k);diffuseColor.rgb=mix(vec3(.62,.68,.72),vec3(.12,.16,.2),k);}`;
    s.fragmentShader=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+a);
    // a back face seen through the cut means we are looking into solid metal: paint it like a display engine's section
    if(v=='clip')s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',REDCUT);
  };
  m.customProgramCacheKey=()=>v+(bu?bu+'_'+gr:'')+(hl?1:0)+(ox.clearcoat?'c':'')+(ox.opacity?'o':'');
  return mats[id]=m;
}

/* ---------- component registry */
const C={},pick=[];
function comp(id,ex,o={}){const g=new T.Group();E.add(g);ex=[ex[0],ex[1],ex[2]*(ex[2]>0?.7:.85)];return C[id]={id,g,ex:new T.Vector3(...ex),ms:[],layer:'engine',...o}}
// shell: castings that open up; ext: fixed outside parts that are also cut by the section plane
// layer: which part of the car a component belongs to
const LAY=['engine'];
comp('block',[0,0,0],{shell:1});comp('ladder',[0,0,-190],{shell:1});comp('pan',[0,0,-330],{shell:1});comp('head',[0,0,330],{shell:1});comp('gasket',[0,0,215],{ext:1});comp('headbolts',[0,0,700],{ext:1});
comp('cover',[0,0,860],{shell:1});comp('ign',[0,0,1010],{ext:1});comp('crank',[0,0,-95]);comp('rods',[0,0,90]);comp('pistons',[0,0,170]);comp('bearings',[0,0,-120]);comp('jets',[0,0,-40]);
comp('cam',[0,0,480]);comp('rockin',[0,60,640]);comp('rockex',[0,-60,640]);comp('shafts',[0,0,700]);comp('valves',[0,0,400]);comp('springs',[0,0,520]);comp('plugs',[0,0,780]);
comp('timing',[130,0,0]);comp('guides',[175,0,0]);comp('oilpump',[240,0,0]);comp('frontcover',[330,0,0],{shell:1});comp('damper',[470,0,0]);comp('belt',[560,0,0]);comp('tens',[430,0,60],{ext:1});
comp('filter',[0,-330,0],{ext:1});comp('dip',[0,190,60],{ext:1});
comp('rotors',[0,420,0]);comp('scgears',[150,420,0]);comp('sccase',[0,420,-210],{shell:1});comp('scpulley',[420,420,0]);comp('pto',[-120,420,0]);comp('pumpcase',[-260,420,0],{shell:1});
comp('throttle',[-120,420,190]);comp('airbox',[-180,420,360],{ext:1});comp('bypass',[-60,420,170],{ext:1});comp('outlet',[0,420,170],{shell:1});
comp('ic',[0,330,820],{ext:1});comp('horns',[0,330,820],{shell:1});comp('manifold',[0,290,330],{shell:1});comp('fuel',[0,250,470],{ext:1});comp('exh',[0,-260,60],{shell:1});comp('cat',[0,-260,-60],{shell:1});
comp('alt',[210,330,-120],{shell:1});comp('ac',[210,250,-260],{shell:1});
comp('flywheel',[-110,0,0]);comp('clutch',[-250,0,0]);comp('release',[-330,0,0]);comp('bell',[-470,0,0],{shell:1});comp('gin',[-640,0,40]);comp('lay1',[-640,-40,-170]);comp('lay2',[-640,-130,150]);
comp('sync',[-640,-85,-10]);comp('forks',[-640,220,-40]);comp('diff',[-640,-300,-90]);comp('gbear',[-900,0,0]);comp('gcase',[-1060,0,0],{shell:1});comp('shroud',[0,330,1080],{ext:1});comp('sens',[0,400,60],{ext:1});
function mesh(g,k,c,par,tag){if(typeof g=='string'&&!geo[g]){console.warn('no mesh',g);g=new T.BufferGeometry()}const m=new T.Mesh(typeof g=='string'?geo[g]:g,M(k,'solid'));m.castShadow=m.receiveShadow=true;m.userData={c,k,tag};(par||C[c].g).add(m);C[c].ms.push(m);pick.push(m);return m}
const grp=(par,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);par.add(g);return g};
function inst(g,k,c,mm){const m=new T.InstancedMesh(typeof g=='string'?geo[g]:g,M(k,'solid'),mm.length);mm.forEach((x,i)=>m.setMatrixAt(i,x));m.castShadow=m.receiveShadow=true;m.userData={c,k};m.computeBoundingSphere();C[c].g.add(m);C[c].ms.push(m);pick.push(m);return m}
const mat4=(x,y,z,rx=0)=>new T.Matrix4().makeRotationX(rx).setPosition(x,y,z);

/* ---------- fixed parts */
const FIX={block:[['block','iron'],['core_plugs','zinc']],ladder:[['ladder','iron'],['main_bolts','dark']],pan:[['pan','alud'],['pan_bolts','zinc'],['pickup','dark']],head:[['head','alu']],gasket:[['head_gasket','steel']],headbolts:[['head_bolts','dark']],
 cover:[['cover','plas'],['cover_bolts','zinc'],['oil_cap','rub']],ign:[['coil','plas'],['leads','rub']],bearings:[['shell_up','bronze'],['shell_lo','bronze']],jets:[['oil_jets','brass']],shafts:[['shaft_in','steel'],['shaft_ex','steel'],['shaft_bolts','dark']],
 guides:[['guide_fixed','plas'],['guide_tens','nylon'],['guide_tens_back','plas'],['tens_plunger','steel'],['tens_body','dark']],frontcover:[['front_cover','alud'],['front_bolts','zinc'],['front_seal','rub']],tens:[['tens_arm','case'],['tens_strut','dark'],['tens_bracket','case']],
 filter:[['filt_house','alud'],['filter','alu'],['filt_el','nylon'],['oil_cooler','fin'],['oil_hoses','rub'],['oil_clamps','zinc']],shroud:[['ic_cover','plas']],sens:[['knock','dark'],['knock_lead','rub'],['tmap','plas']],dip:[['dip_tube','zinc'],['dip_handle','yel']],sccase:[['sc_case','alu'],['sc_gearcase','alu'],['sc_bolts','zinc']],pumpcase:[['pto_case','alu'],['pump_case','alud']],
 throttle:[['tb_body','case']],airbox:[['air_hose','rub'],['inlet','plas'],['inlet_el','case']],bypass:[['bypass','plas']],outlet:[['sc_outlet','case']],ic:[['ic_core','fin']],horns:[['horn_l','case'],['horn_r','case'],['boot_l','rub'],['boot_r','rub'],['boot_clamps','zinc']],manifold:[['manifold','case']],fuel:[['rail','steel'],['injectors','plas']],
 exh:[['ex_man','exh']],cat:[['cat','exh'],['cat_brick','moly']],alt:[['alt_body','alu']],ac:[['ac_body','alu'],['acc_brackets','case']],release:[],gbear:[['bearings','steel']],gcase:[['gcase','case'],['shift_tower','zinc']],bell:[['bell','case'],['bell_bolts','zinc']]};
for(const c in FIX)for(const[n,k]of FIX[c])mesh(n,k,c);
C.jets.g.traverse(o=>o.castShadow=false);
inst('ic_fin','fin','ic',Array.from({length:110},(_,i)=>mat4((-144+i*288/109)*1.118-35,0,0)));

/* ---------- crank train */
const rot={};const spin=(key,c,y=0,z=0,x=0)=>{const g=grp(C[c].g,x,y,z);(rot[key]??=[]).push(g);return g};
{const g=spin('crank','crank');mesh('crank','forge','crank',g);mesh('reluctor','dark','crank',g);
 const t=spin('crank','timing');mesh('spr_crank','dark','timing',t);
 const p=spin('crank','oilpump');mesh('pump_in','steel','oilpump',p);
 const d=spin('crank','damper');mesh('damper_ring','dark','damper',d);mesh('damper_rubber','rub','damper',d);mesh('damper_hub','dark','damper',d);mesh('damper_bolt','zinc','damper',d);
 const f=spin('crank','flywheel');mesh('fly_gear','steel','flywheel',f);mesh('fly_pri','dark','flywheel',f);mesh('fly_sec','mach','flywheel',f);mesh('fly_bolts','dark','flywheel',f);
 const cl=spin('crank','clutch');mesh('clutch_cover','dark','clutch',cl);}
const pump2=grp(C.oilpump.g,0,K.GE,0);mesh('pump_out','moly','oilpump',pump2);
const cyl=K.XC.map((x,i)=>{
  const rod=grp(C.rods.g,x),p=grp(C.pistons.g,x),t='Cylinder '+(i+1);
  mesh('rod','forge','rods',rod,t);mesh('rod_cap','forge','rods',rod,t);mesh('rod_bolts','dark','rods',rod,t);mesh('rod_shell','bronze','rods',rod,t);const b=mesh('rod_bush','bronze','rods',rod,t);b.position.z=K.ROD;
  mesh('piston','alu','pistons',p,t);mesh('skirt','graph','pistons',p,t);mesh('ring1','dark','pistons',p,t);mesh('ring2','dark','pistons',p,t);mesh('ring3','steel','pistons',p,t);mesh('pin','mach','pistons',p,t);
  return{x,i,rod,p};});

/* ---------- valve gear */
const camG=spin('cam','cam',0,K.CAMZ);mesh('camshaft','forge','cam',camG);const cs=spin('cam','timing',0,K.CAMZ);mesh('spr_cam','dark','timing',cs);mesh('cam_bolt','zinc','timing',cs);
function helix(n,r,w,h){const P=[],N=[],I=[],s=150,q=8;for(let i=0;i<=s;i++){const t=i/s,a=t*n*2*PI,e=Math.min(1,Math.max(0,(t*n-.75)/(n-1.5))),z=w+(h-2*w)*e+(t*n<.75?0:0),c=Math.cos(a),d=Math.sin(a);
  for(let j=0;j<=q;j++){const b=j/q*2*PI,u=Math.cos(b),v=Math.sin(b);P.push((r+w*u)*c,(r+w*u)*d,z+w*v);N.push(u*c,u*d,v)}}
  for(let i=0;i<s;i++)for(let j=0;j<q;j++){const a=i*(q+1)+j,b=a+q+1;I.push(a,b,a+1,b,b+1,a+1)}return{P,N,I}}
function springGeo(h,l){const a=helix(6,10.6,1.75,h),b=helix(6,10.6,1.75,h-l),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.N,3));g.setAttribute('color',new T.Float32BufferAttribute(new Array(a.P.length).fill(.95),3));
  g.morphAttributes.position=[new T.Float32BufferAttribute(b.P,3)];g.setIndex(a.I);return g}
const sp={in:springGeo(35.9,8.6),ex:springGeo(35.7,8.6)},valves=[],rocks=[];
const seats=[[],[]];
for(const c of cyl)for(const ex of[0,1]){
  const t=`Cylinder ${c.i+1}, ${ex?'exhaust':'intake'}`,q=ex?K.qe:K.qi,sh=ex?K.ESH:K.ISH,cid=ex?'rockex':'rockin';
  for(const sg of[-1,1]){
    const y=ex?K.EY:K.IY,z=ex?K.EZ:K.IZ,x=c.x+sg*(ex?K.EX:K.IX),a=ex?K.VA:-K.VA,b=ex?'ex':'in';
    const base=grp(C.valves.g,x,y,z);base.rotation.x=a;const mv=grp(base);mesh('valve_'+b,ex?'inco':'steel','valves',mv,t);mesh('ret_'+b,'dark','valves',mv,t);mesh('keep_'+b,'steel','valves',mv,t);
    const s0=grp(C.springs.g,x,y,z);s0.rotation.x=a;const s=mesh(sp[b],'spring','springs',s0,t);s.position.z=ex?76:67;s.updateMorphTargets();
    valves.push({c,ex,mv,s});seats[ex].push(mat4(x,y,z,a));}
  for(const sg of ex?[0]:[-1,1]){
    const g=grp(C[cid].g,c.x+sg*K.IX,sh[0],sh[1]),b=ex?'ex':'in';mesh('rocker_'+b,'alu',cid,g,t);mesh('hla_'+b,'steel',cid,g,t);const r=grp(g,0,q[0],q[1]);mesh('roller_'+b,'mach',cid,r,t);const ax=mesh('axle_'+b,'dark',cid,g,t);ax.position.set(0,q[0],q[1]);
    if(ex){mesh('hla_ex','steel',cid,g,t).position.x=K.EX;g.children[1].position.x=-K.EX}
    rocks.push({c,ex,g,r});}
}
inst('seat_in','steel','valves',seats[0]);inst('seat_ex','steel','valves',seats[1]);inst('guide_in','bronze','valves',seats[0]);inst('guide_ex','bronze','valves',seats[1]);inst('seal_in','rub','springs',seats[0]);inst('seal_ex','rub','springs',seats[1]);
for(const c of cyl){const g=grp(C.plugs.g,c.x,K.PL0[0],K.PL0[1]);g.rotation.x=-K.PLA;const t='Cylinder '+(c.i+1);mesh('plug','zinc','plugs',g,t);mesh('plug_cer','cer','plugs',g,t);mesh('plug_el','steel','plugs',g,t);mesh('plug_tube','zinc','plugs',g,t)}

/* ---------- chain and belt */
const I4=Array.from({length:55},()=>new T.Matrix4()),lo=inst('link_o','dark','timing',I4),li=inst('link_i','steel','timing',I4);lo.frustumCulled=li.frustumCulled=false;
const at=(A,L,s)=>{const n=A.length,f=((s/L*n)%n+n)%n,i=f|0,t=f-i,a=A[i],b=A[(i+1)%n];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
const tm=new T.Matrix4();
function chain(tr){for(let k=0;k<110;k++){const a=at(K.chain,880,k*8+tr),b=at(K.chain,880,k*8+8+tr);tm.makeRotationX(Math.atan2(b[1]-a[1],b[0]-a[0])).setPosition(194,a[0],a[1]);(k&1?li:lo).setMatrixAt(k>>1,tm)}lo.instanceMatrix.needsUpdate=li.instanceMatrix.needsUpdate=true}
const bt=(()=>{ // six ribs on the inside, printed smooth back
  const sec=[[-10.7,2.2],[10.7,2.2],[10.7,-.6]];for(let r=0;r<6;r++){const a=10.4-r*3.56;sec.push([a-.5,-2.2],[a-1.3,-2.2],[a-3.2,.1],[a-3.5,.1])}sec.push([-10.7,-.6],[-10.7,2.2]);
  const P=[],U=[],Cc=[],I=[],n=K.belt.length,m=sec.length;
  for(let i=0;i<=n;i++){const[y,z,d]=K.belt[i%n],ny=-Math.sin(d),nz=Math.cos(d);sec.forEach(([x,h],j)=>{P.push(237+x,y+ny*h,z+nz*h);U.push(i/n*12,j<2?j*.5:.75);const v=h<-1?.95:h<0?.6:.95;Cc.push(v,v,v)})}
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;I.push(a,a+1,b,b,a+1,b+1)}
  const g0=new T.BufferGeometry();g0.setAttribute('position',new T.Float32BufferAttribute(P,3));g0.setAttribute('uv',new T.Float32BufferAttribute(U,2));g0.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g0.setIndex(I);const g=g0.toNonIndexed();g.computeVertexNormals();
  const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.fillStyle='#1a1b1c';x.fillRect(0,0,512,64);x.fillStyle='#e9e9e4';x.font='600 17px "Barlow Condensed",sans-serif';x.fillText('6PK 1388   DRIVE BELT',60,22);x.fillRect(400,8,34,16);
  const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const mk=h=>{const q=new T.MeshStandardMaterial({map:t,roughness:.75,vertexColors:true,side:2});if(h){q.emissive.set(0xc4161c);q.emissiveIntensity=.38}return q};
  const me=mesh(g,'rub','belt');me.userData.own=[mk(0),mk(1)];me.material=me.userData.own[0];return{me,t}})();
const pul=(n,c,p,k='dark')=>{const g=grp(C[c].g,0,p[0],p[1]);mesh(n,k,c,g);return g};
const pIdl=pul('idler','tens',K.pull.idler,'steel'),pTen=pul('tens_roller','tens',K.pull.tens,'steel'),pAlt=pul('alt_pulley','alt',K.pull.alt,'zinc'),pAc=pul('ac_pulley','ac',K.pull.ac),pSc=pul('sc_pulley','scpulley',K.SC,'steel');
mesh('alt_rotor','cop','alt',pAlt).geometry=geo.alt_rotor.clone().translate(0,-186,4);
for(const m of[...pIdl.children,...pTen.children,...pAlt.children,...pAc.children])m.userData.mov=1;

/* ---------- supercharger, pump, throttle */
const A=K.SC,B=K.SC2,W=K.WP;
const rA=grp(C.rotors.g,0,A[0],A[1]),rB=grp(C.rotors.g,0,B[0],B[1]);mesh('rotor_a','teflon','rotors',rA);mesh('rotor_b','teflon','rotors',rB);mesh('sc_shaft_a','steel','rotors',rA);mesh('sc_shaft_b','steel','rotors',rB);
const gA=grp(C.scgears.g,0,A[0],A[1]),gB=grp(C.scgears.g,0,B[0],B[1]);mesh('sc_gear_a','dark','scgears',gA);mesh('sc_gear_b','dark','scgears',gB);
const p1=grp(C.pto.g,0,A[0],A[1]),p3=grp(C.pto.g,0,W[0],W[1]);mesh('pto_small','dark','pto',p1);mesh('pto_big','dark','pto',p3);mesh('wp_shaft','steel','pto',p3);mesh('impeller','bronze','pto',p3);
const tbd=new T.Vector3(...K.TBD).normalize(),tb=grp(C.throttle.g,...K.TBP.map((v,i)=>v+K.TBD[i]*20));{const y=new T.Vector3(0,1,0).addScaledVector(tbd,-tbd.y).normalize(),x=new T.Vector3().crossVectors(y,tbd);tb.setRotationFromMatrix(new T.Matrix4().makeBasis(x,y,tbd))}
const tbp=grp(tb);mesh('tb_plate','brass','throttle',tbp);mesh('tb_shaft','steel','throttle',tbp);tbp.children.forEach(m=>m.userData.mov=1);

/* ---------- clutch and gearbox */
const disc=spin('in','clutch');mesh('cdisc','fric','clutch',disc);mesh('cdisc_hub','steel','clutch',disc);mesh('cdisc_spr','spring','clutch',disc);
const pres=grp(C.clutch.g),presR=grp(pres);rot.crank.push(presR);mesh('pressure','iron','clutch',presR);const dia=spin('crank','clutch');mesh('diaphragm','dark','clutch',dia);
const rel=grp(C.release.g);mesh('release','steel','release',rel);mesh('rel_fork','zinc','release',rel);
mesh('input_shaft','steel','gin',spin('in','gin'));
const a1=c=>grp(C[c].g,0,...G.S1),a2=c=>grp(C[c].g,0,...G.S2),L1=a1('lay1'),L2=a2('lay2');mesh('lay1','steel','lay1',L1);mesh('lay2','steel','lay2',L2);
const wh={};for(const g of[1,2,3,4,5,6]){const k=G.GEARS[g][2];wh[g]=(k==1?a1:a2)(k==1?'lay1':'lay2');mesh('wheel'+g,'moly',k==1?'lay1':'lay2',wh[g],['1st','2nd','3rd','4th','5th','6th'][g-1]+' gear')}
wh.R=a2('lay2');mesh('rev','moly','lay2',wh.R,'Reverse gear');
const sy1=a1('sync'),sy2=a2('sync'),sl={};
const hub=(k,par,x,h,s)=>{mesh(h,'dark','sync',par);const m=mesh(s,'steel','sync',par);sl[k]={m,v:0};for(const[r,d]of[['ring_p',1],['ring_n',-1]]){const q=mesh(r,'brass','sync',par);q.position.x=x}};
hub('12',sy1,G.XS1,'hub_12','sleeve_12');hub('56',sy1,G.XS2,'hub_56','sleeve_56');hub('34',sy2,G.XS2,'hub_56','sleeve_56');hub('r',sy2,G.XS1,'hub_12','sleeve_12');
for(const k of['12','56','34','r'])sl[k].f=mesh('fork_'+k,'case','forks');mesh('rails','steel','forks');
const dg=grp(C.diff.g,0,...G.DF);mesh('dring','moly','diff',dg);mesh('dcase','iron','diff',dg);mesh('flange_r','zinc','diff',dg);mesh('flange_l','zinc','diff',dg);
{const x=G.XP-8,s1=mesh('side_gear','steel','diff',dg),s2=mesh('side_gear','steel','diff',dg);s1.position.x=x+8;s2.position.x=x-8;s2.rotation.z=PI;for(const[n,k]of[['lsd_cone','lined'],['lsd_seat','dark']]){mesh(n,k,'diff',dg).position.x=x+8;const o=mesh(n,k,'diff',dg);o.position.x=x-8;o.rotation.z=PI}mesh('lsd_spring','spring','diff',dg).position.x=x;const pn=mesh('spider_pin','steel','diff',dg);pn.position.x=x;pn.rotation.y=PI/2;
 for(const s of[0,1]){const m=mesh('spider','steel','diff',dg);m.position.set(x,0,s?-14:14);m.rotation.y=s?PI/2:-PI/2}}
const mp=(fa,na,g,nb)=>g+PI+PI/nb-(fa-g)*na/nb,ang=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
const gS1=ang([0,0],G.S1),gS2=ang([0,0],G.S2),g12=ang(G.S1,G.S2),gD1=ang(G.DF,G.S1),gD2=ang(G.DF,G.S2);
const ratio=g=>g=='R'?-(G.NREV/G.GEARS[1][0])*(G.NR/G.NP2):G.GEARS[g][1]/G.GEARS[g][0]*G.NR/(G.GEARS[g][2]==1?G.NP1:G.NP2);
const slot={1:['12',1],2:['12',-1],3:['34',1],4:['34',-1],5:['56',1],6:['56',-1],R:['r',1]};

/* ---------- the rest of the car, from the module files */
const v3=(...a)=>new T.Vector3(...a);
const spinG=[],pipes=[];
for(const a of ASM)a.scope??='engine';
for(const m of mods)if(m){const d=m[0];
  for(const k in d.materials||{})MT[k]=d.materials[k];
  for(const c of d.components){
    const o=C[c.id]={id:c.id,g:new T.Group(),ex:v3(...c.ex),ms:[],layer:c.layer,shell:!!c.shell,ext:false,fix:!c.shell};E.add(o.g);INFO[c.id]=[c.name,c.desc,c.specs||[]];
    for(const p of c.parts){let par=o.g;const off=v3();
      if(p.spin){const q=v3(...p.spin.pivot).add(off),g=grp(par,q.x,q.y,q.z);spinG.push({g,...p.spin});par=g;off.copy(v3(...p.spin.pivot)).negate()}
      const x=mesh(p.mesh,p.mat,c.id,par);x.position.copy(off);if(p.at)x.position.add(v3(...p.at));if(p.spin)x.userData.mov=1}}
  for(const x of d.assemblies||[])ASM.push({mode:'solid',scope:'bay',...x,cam:[[x.cam[0][0],x.cam[0][1],x.cam[0][2]+x.cam[3]*.05],x.cam[1],x.cam[2],x.cam[3]*1.25],c:x.c.filter(i=>C[i])});
  for(const f of d.flows||[])pipes.push(f)}
const hasCar=ASM.some(x=>x.scope!='engine');
// the car model is a little shorter in the nose than the bay was drawn for: these parts move back or in to clear the bumper and bonnet
{const F=[0,-40,0],near={b_radiator:F,b_shroud:F,b_fan:F,b_fan_res:F,b_condenser:F,b_drier:F,e_snorkel:F,e_panel:[0,-52,-6],e_horns:[0,-44,0],e_washer:[-52,-6,22],e_crash:[-11.5,-60,0,.9],e_latch:[-8,-88,-26,.93],e_loom_body:[-9,-66,-22,.92]};
 for(const id in near)if(C[id]){const[x,y,z,k=1]=near[id];for(const m of C[id].g.children){m.position.x=m.position.x*k+x;m.position.y+=y;m.position.z+=z;m.scale.x=k}}}
const part=(id,name,desc,specs,ex,layer='body',o={})=>{const g=new T.Group();E.add(g);INFO[id]=[name,desc,specs];return C[id]={id,g,ex:v3(...ex),ms:[],layer,shell:true,ext:false,...o}};
const own=(g,mt,c,par,tag)=>{if(!mt.envMap)mt.envMap=scene.environment;if(!g.boundingSphere)g.computeBoundingSphere();const m=new T.Mesh(g,mt);m.receiveShadow=true;m.castShadow=!mt.transparent;if(mt.transparent)m.renderOrder=2;m.userData={c:c.id,base:mt,tag};(par||c.g).add(m);c.ms.push(m);pick.push(m);return m};
const car=buildCar(pkg,{part,own,E,LITE,glow});
const chas=buildChassis({part,own,mesh,E,paint:car.paint});addMissing({part,own,mesh,C,E,car});
for(const x of CARASM)ASM.push({...x,c:x.c.filter(i=>C[i])});
const CARL=new Set(['body','cabin']);
const SCOPE={car:['Whole car',['body','cabin','chassis','engine','bay']],bay:['Engine bay',['engine','bay']],engine:['Engine and gearbox',['engine']]};

/* ---------- gas in the cylinders, airflow */
const gasG=new T.CylinderGeometry(37.6,37.6,1,40).rotateX(PI/2).translate(0,0,.5),gasGrp=grp(E),fire=new T.PointLight(0xff8a3a,0,6,1.6);gasGrp.add(fire);
for(const c of cyl){c.gas=new T.Mesh(gasG,new T.MeshBasicMaterial({transparent:true,opacity:.3,depthWrite:false}));c.gas.position.x=c.x;gasGrp.add(c.gas)}
const cv=p=>new T.CatmullRomCurve3(p.map(q=>v3(...q)),false,'centripetal');
const my=(A[0]+B[0])/2,az=A[1];
const pin=cv([...K.HOSE,...K.INL.slice().reverse(),[-74,B[0]+4,az+4],[-50,B[0],az+8]]);
const side=s=>cv([[-50,B[0],az+8],[0,(s>0?B:A)[0]+s*34,az+4],[50,(s>0?B:A)[0]+s*26,az+26],[30,my+s*10,az+52],[10,my,az+88]]);
const mid=cv([[10,my,az+88],[150,150,212],[206,138,232],[238,126,286],[234,118,352],[206,115,396],[165,115,406],[0,115,406],[-205,115,406],[-268,118,395],[-287,120,350],[-279,126,303],[-240,134,274],[-170,140,268],[120,150,268]]);
const flows=[{p:pin,n:46,c:()=>[.32,.58,.85]},{p:side(1),n:16,c:t=>[.4+.55*t,.58-.2*t,.8-.6*t]},{p:side(-1),n:16,c:t=>[.4+.55*t,.58-.2*t,.8-.6*t]},{p:mid,n:90,c:t=>{const k=t<.3?1:t>.62?0:1-(t-.3)/.32;return[.32+.6*k,.62-.24*k,.85-.65*k]}}];
for(const c of cyl){for(const s of[-1,1]){
  flows.push({cy:c,ex:0,n:9,p:cv([[Math.max(-118,c.x-20),150,268],[c.x,148,281],[c.x,126,284],[c.x+s*6,100,264],[c.x+s*12,58,254],[c.x+s*17,28,240],[c.x+s*17,12,212]]),c:()=>[.32,.62,.88]});
  const k=c.i,tx=12+[17,6,-6,-17][k];flows.push({cy:c,ex:1,n:11,p:cv([[c.x+s*14,-17,212],[c.x+s*13,-30,236],[c.x+s*11,-58,244],[c.x+s*4,-100,247],[c.x*.96,-124,238],[c.x*.55+tx*.3,-172,192],[tx,-215,128],[12,-215,80],[12,-215,-10]]),c:t=>[.95-.3*t,.42-.12*t,.2+.05*t]})}}
const nP=flows.reduce((a,f)=>a+f.n,0),dots=new T.InstancedMesh(new T.SphereGeometry(2.7,8,6),new T.MeshBasicMaterial({toneMapped:false}),nP);dots.frustumCulled=false;dots.visible=false;E.add(dots);for(let i=0;i<nP;i++)dots.setColorAt(i,new T.Color(1,1,1));
flows.forEach(f=>{f.t=0;f.L=f.p.getLength();f.pts=f.p.getSpacedPoints(80)});
const col=new T.Color();
function flow(dq){let i=0;for(const f of flows){
    let v=1;if(f.cy){const q=((theta*180/PI-K.FIRE[f.cy.i])%720+720)%720;v=(f.ex?K.ve:K.vi)[q|0]/8.3*3.1}
    f.t+=dq*26*v*(st.air?1:0)/f.L;
    for(let k=0;k<f.n;k++,i++){let t=(f.t+k/f.n)%1;const j=Math.min(79,t*80|0),u=t*80-j,a=f.pts[j],b=f.pts[j+1],h=k*2.4,w=f.cy?4:9;
      tm.makeTranslation(a.x+(b.x-a.x)*u+Math.cos(h)*w*.6,a.y+(b.y-a.y)*u+Math.sin(h)*w,a.z+(b.z-a.z)*u+Math.cos(h*1.7)*w);dots.setMatrixAt(i,tm);const c=f.c(t);dots.setColorAt(i,col.setRGB(c[0],c[1],c[2],T.SRGBColorSpace))}}
  dots.instanceMatrix.needsUpdate=dots.instanceColor.needsUpdate=true}

const nQ=pipes.reduce((a,f)=>a+(f.n||24),0),beads=new T.InstancedMesh(new T.SphereGeometry(5,8,6),new T.MeshBasicMaterial({toneMapped:false,depthTest:false,transparent:true,opacity:.95}),Math.max(1,nQ));beads.renderOrder=5;beads.frustumCulled=false;beads.visible=false;E.add(beads);
for(const f of pipes){f.p=cv(f.pts);f.L=f.p.getLength();f.s=f.p.getSpacedPoints(120);f.t=0;f.k=new T.Color(f.color)}
{let i=0;for(const f of pipes)for(let k=0;k<(f.n||24);k++)beads.setColorAt(i++,f.k)}
function pipeFlow(dt){let i=0;const a=ASM.find(x=>x.id==st.asm);for(const f of pipes){const on=!a||a.scope=='car'||a.id.includes(f.system)||(f.system||'').includes(a.id.slice(2));f.t+=dt*260/f.L;
  for(let k=0;k<(f.n||24);k++){const t=(f.t+k/(f.n||24))%1,j=Math.min(119,t*120|0),u=t*120-j,p=f.s[j],q=f.s[j+1];on?tm.makeTranslation(p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u,p.z+(q.z-p.z)*u):tm.makeScale(0,0,0);beads.setMatrixAt(i++,tm)}}beads.instanceMatrix.needsUpdate=true}

/* ---------- state, visibility */
const keep=window.claude?.hot?.data||{};
const st=Object.assign({scope:'car',mode:'solid',asm:null,sel:null,hidden:{},air:false,play:!calm,hold:850,slow:.05,ear:'both',gear:'N',cut:{axis:'y',pos:0,sign:1},ex:0},keep);if(!SCOPE[st.scope])Object.assign(st,{scope:'car',asm:null,mode:'solid'});
try{window.claude?.hot?.snapshot?.(()=>({scope:st.scope,mode:st.mode,asm:st.asm,hold:st.hold,slow:st.slow,ear:st.ear,gear:st.gear,cut:st.cut,air:st.air}))}catch{}
let theta=.6,ex=0;
const RE={x:[-490,260],y:[-200,240],z:[-160,430]},RC={x:[-771,655],y:[-2934,540],z:[-246,488]},RW={x:[-930,700],y:[-3080,600],z:[-375,1140]},RNG=new Proxy({},{get:(_,k)=>(st.scope=='engine'?RE:st.scope=='car'?RW:RC)[k]});
const DUCT={outlet:1,horns:1,manifold:1,exh:1,cat:1,airbox:1,sccase:1,head:1};
const INNER=new Set('gasket crank rods pistons bearings jets cam rockin rockex shafts valves springs plugs timing guides oilpump rotors scgears pto clutch release gin lay1 lay2 sync forks gbear'.split(' '));
let deep=false; // engine internals are only drawn when something is open
let dirty=12;
function apply(){dirty=12;
  const a=ASM.find(x=>x.id==st.asm),L=SCOPE[st.scope][1];
  deep=st.scope=='engine'||!!a||st.mode!='solid'||ex>.02||Object.keys(st.hidden).length>0;
  for(const id in C){const c=C[id];let vis=!st.hidden[id]&&(a?a.c.includes(id):L.includes(c.layer))&&(deep||!INNER.has(id)),v='solid';
    if(st.scope=='car'){ // the whole car is sliced; x-ray and moving parts only take the body away
      const own=CARL.has(c.layer);
      if(st.mode=='cut'){v=INNER.has(id)?'solid':'clip';if(id=='belt'&&st.cut.axis=='x'&&st.cut.sign<0&&st.cut.pos<200)vis=false}
      else if(st.mode=='xray')v=own?'ghost':'solid';
      else if(st.mode=='bare'&&(own&&!a||id=='c_hvac'&&!a||c.layer=='engine'&&(c.shell||!a&&c.ext)))vis=id=='c_wheel'&&!a;
    }else if(c.shell||c.ext){
      if(st.mode=='cut')v='clip';
      else if(st.mode=='xray')v='ghost';
      else if(st.mode=='bare'&&(c.shell||(!a&&c.layer=='engine')))vis=false;
      if(st.air&&DUCT[id]&&v=='solid')v='ghost';
    }
    c.g.visible=vis;c.v=v;const h=st.sel==id;
    for(const m of c.ms){const u=m.userData,vv=u.mov&&!(st.scope=='car'&&v=='clip')?'solid':v;if(u.base){m.material=MV(u.base,vv,h);m.castShadow=vv!='ghost'&&!u.base.transparent;continue}m.material=u.own?u.own[h?1:0]:M(u.k,vv,h);m.castShadow=vv!='ghost'&&!(MT[u.k][5]?.opacity)}
  }
  const s=st.cut.sign,ax=st.cut.axis,n=new T.Vector3(ax=='x'?s:0,ax=='z'?s:0,ax=='y'?-s:0);plane.set(n,-s*st.cut.pos*S);
  vis2();$('restore').hidden=!Object.keys(st.hidden).length;
  $('cutbox').hidden=st.mode!='cut';const r=RNG[ax];$('cutpos').value=(st.cut.pos-r[0])/(r[1]-r[0]);$('cutaxis').value=ax;{const o=$('cutaxis').options,c=st.scope!='engine';for(const x of o)if(x.value!='z')x.textContent=(x.value=='y')!=c?'Lengthwise':'Across'}
  for(const b of $('mode').children)b.setAttribute('aria-pressed',b.dataset.v==st.mode);
  for(const b of $('scope').children)b.setAttribute('aria-pressed',b.dataset.v==st.scope);
  if($('look').dataset.s!=st.scope){$('look').dataset.s=st.scope;$('look').innerHTML=`<button type="button" data-v="">${st.scope=='engine'?'Whole engine':SCOPE[st.scope][0]}</button>`+ASM.filter(x=>x.scope==st.scope).map(x=>`<button type="button" data-v="${x.id}">${esc(x.name)}</button>`).join('')}
  for(const b of $('look').children)b.setAttribute('aria-pressed',(b.dataset.v||null)==st.asm);
  document.documentElement.style.setProperty('--look',$('look').getBoundingClientRect().bottom+'px');
  const whole=st.scope=='car',car=st.scope!='engine',z=whole?garage.base:car?-3.75:-2.65,w=whole?(ex>.02?58:40):car?(ex>.02?46:25):8+ex*14;garage.G.visible=whole;$('carbox').hidden=!whole||!carOpen;$('carbtn').hidden=!whole;ctl.maxPolarAngle=whole?1.75:PI;floor.position.y=z;if(sun.w!=w){sun.w=w;Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:2,far:34+w*5});sun.position.set(6,13,8).multiplyScalar(Math.max(1,w/8));sun.target.position.set(0,car?0:0,car?12:0);sun.target.updateMatrixWorld();sun.position.z+=car?12:0;sun.shadow.camera.updateProjectionMatrix()}
}
function vis2(){const a=ASM.find(x=>x.id==st.asm);gasGrp.visible=ex<.02&&deep&&(!a||a.id=='cyl');dots.visible=st.air&&ex<.02&&(st.scope!='car'||st.mode!='solid')&&(a?['air','sc','cyl'].includes(a.id):st.scope=='engine'||st.mode!='solid');
  beads.visible=st.air&&ex<.02&&st.scope!='engine'&&true}
const LIFT={car:v3(0,1500,560),bay:v3(0,0,950),engine:v3()};
function spread(){ // whole car: panels and systems first, then the engine lifts clear and opens up
  const eng1=st.scope=='engine'||!!st.asm&&(st.scope=='car'||ASM.find(x=>x.id==st.asm).scope=='engine'),k1=Math.min(1,ex/.6),k2=Math.max(0,(ex-.4)/.6);
  for(const id in C){const c=C[id];if(c.layer=='engine')eng1?c.g.position.copy(c.ex).multiplyScalar(ex):c.g.position.copy(c.ex).multiplyScalar(k2).addScaledVector(LIFT[st.scope],k1);else c.g.position.copy(c.ex).multiplyScalar(k1)}
  for(const w of car.wheels.wheels)w.out.position.x=w.out.userData.ex*k1;
  vis2();if((ex>.02)!=spread.o){spread.o=ex>.02;apply()}}
/* ---------- camera */
let fly=null;
const small=()=>innerWidth<=620||innerHeight<=500;
// the part of the screen the controls leave free: centre offset and height
const clear=()=>{const h=el.clientHeight,top=small()&&innerHeight<=500?$('bar').offsetHeight:$('look').getBoundingClientRect().bottom,sheet=shown&&innerWidth<=620?$('info').offsetHeight+6-$('tools').offsetHeight:0,bot=$('dock').offsetHeight+$('tools').offsetHeight+Math.max(0,sheet)+10;return[(bot-top)/2,h-bot-top]};
function camTo(t,az,elv,d,ms=900){
  const A1=az*PI/180,B1=elv*PI/180,tg=v3(t[0],t[2],-t[1]).multiplyScalar(S);
  // azimuth: 0 looks from the belt end, 90 from the front of the car, -90 from the rear
  const as=el.clientWidth/el.clientHeight;d*=S*(small()?Math.max(1.1/as,.84*el.clientHeight/Math.max(120,clear()[1])):Math.max(1,1.25/as));
  const dir=v3(Math.cos(B1)*Math.cos(A1),Math.sin(B1),-Math.cos(B1)*Math.sin(A1));
  fly={t:0,ms:calm?1:ms,p0:cam.position.clone(),q0:ctl.target.clone(),p1:tg.clone().addScaledVector(dir,d),q1:tg};
}
const home=ms=>{const c=st.mode=='cut',k=st.ex;
  if(st.scope=='car')k>.1?camTo([-115,-800,560+420*k],52,15,(small()?.9:1)*(8000+3000*k),ms):c?camTo([-115,-1150,170],28,14,small()?6700:8000,ms):camTo([-115,-1130,150],50,13,small()?6700:7700,ms);else
  if(st.scope=='bay')k>.1?camTo([-115,120,250+400*k],70,22,3300+3600*k,ms):camTo([-115,40,190],70,36,3900,ms);
  else k>.1?camTo([-190,60,110+150*k],52,16,2000+3300*k,ms):c?camTo([-110,0,95],-62,15,2050,ms):camTo([-95,30,100],60,18,2180,ms)};
ctl.addEventListener('start',()=>fly=null);

/* ---------- info panel */
const rows=L=>`<dl>${L.map(([k,v,t])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}${t?`<small>${NOTE[t]}</small>`:''}</dd></div>`).join('')}</dl>`;
const CAR=[['Car','2005 US, 6-speed manual'],['Wheelbase','2,467 mm'],['Power','168 hp at 6,000 rpm'],['Torque','220 Nm at 4,000 rpm']],ENG=[['Engine','1,598 cc, 16 valves'],['Bore × stroke','77 × 85.8 mm'],['Compression','8.3 : 1'],['Firing order','1-3-4-2'],['Supercharger','Eaton M45'],['Gearbox','Getrag 6-speed']];
const WHOLE=[['Car','2005 Cooper S, 6-speed manual'],['Differential','limited-slip, GKN'],['Wheelbase','2,467 mm'],['Track, front / rear','1,453 / 1,461 mm'],['Power','168 hp at 6,000 rpm'],['Torque','220 Nm at 4,000 rpm'],['Brakes','276 mm front, 259 mm rear'],['Tyres','195/55 R16'],['Fuel tank','50 L']];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function info(tag){
  const o=$('infoc'),a=ASM.find(x=>x.id==st.asm);
  if(st.sel&&INFO[st.sel]){const[n,d,s]=INFO[st.sel],c=C[st.sel];
    const inside=ASM.find(x=>x.c.includes(st.sel)&&x.id!=st.asm);
    o.innerHTML=`<h2>${esc(n)}</h2>${tag?`<p class="tag">${esc(tag)}</p>`:''}<p>${esc(d)}</p>${s.length?rows(s):''}
     <div class="act">${c.hinge?`<button class="p" data-a="hinge">${c.hinge.open?'Close':'Open'}</button>`:''}${(c.shell||c.ext)&&(c.layer=='engine'||c.layer=='bay')?`<button class="p" data-a="hide">Remove cover</button>`:`<button data-a="hide">Hide</button>`}${inside?`<button data-a="in" data-v="${inside.id}">Look inside: ${esc(inside.name.toLowerCase())}</button>`:''}<button data-a="zoom">Zoom in</button><button data-a="back">Back</button></div>`;
  }else if(a){
    o.innerHTML=`<h2>${esc(a.name)}</h2><p>Select a part from the list or in the model.</p><ul>${a.c.map(id=>`<li><button data-a="sel" data-v="${id}">${esc(INFO[id][0])}</button></li>`).join('')}</ul><div class="act"><button data-a="whole">Back to ${st.scope=='engine'?'whole engine':esc(SCOPE[st.scope][0].toLowerCase())}</button>${Object.keys(st.hidden).length?'<button data-a="all">Restore parts</button>':''}</div>`;
  }else{
    o.innerHTML=`<h2>${esc(SCOPE[st.scope][0])}</h2><p>${touch?'Tap a part for its details. Drag to orbit, pinch to zoom, two fingers to move.':'Click a part for its details. Double-click a cover to remove it. Drag to orbit, scroll to zoom.'}${st.scope=='car'?' The hood, doors and hatch open when you '+(touch?'tap':'click')+' them.':''}</p>
     ${Object.keys(st.hidden).length?'<div class="act" style="margin-bottom:12px"><button class="p" data-a="all">Restore parts</button></div>':''}
     ${rows(st.scope=='engine'?ENG:st.scope=='car'?WHOLE:[...CAR,...ENG])}
     <p class="credit" style="margin:12px 0;font-size:13px">Engine, gearbox and engine bay: <a href="https://github.com/Dado5885/R53-project" target="_blank" rel="noopener">Cooper S, inside out</a> by Dado5885, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Changed here: 2005 gearing and limited-slip differential, charge pipes, oil filter and several bay parts. Car, cabin, chassis and garage added.</p><details><summary>What is exact and what is estimated</summary><p>Factory drawings are not public. Motion, bore, stroke, rods, valves, cam, chain, blower drive and gear ratios follow published figures. Bore spacing, valve angle, combustion chamber shape, castings, ducting and shaft positions are estimated from photos. Do not use this to machine or order parts.</p>${st.scope=='car'?'<p>The body is a separate model made of this exact car. The gear teeth are worked out from the published 2005 ratios, and the oil filter, coolant tank, coil and charge pipes were placed from workshop photos. Suspension, axles, steering, exhaust and tank were drawn for this page: disc, tyre, track and tank sizes are published, their shapes and routes are estimated. The radiator, fan and front panel sit about 40 to 90 mm further back than on the engine page this grew from, to fit behind this bumper.</p>':''}<ul>${(st.scope=='engine'?SRC:[...CARSRC,...SRC]).map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a><br><span>${esc(w)}</span></li>`).join('')}</ul></details>`;
  }
  o.scrollTop=0;
}
// the panel opens for a clicked part; once closed it stays closed until a part or Details is chosen
let want=innerWidth>1000,shown=want;
function panel(v){shown=v;$('info').hidden=!v;$('details').setAttribute('aria-pressed',v)}
$('close').onclick=()=>{want=false;panel(false);if(st.sel){st.sel=null;apply();info()}$('details').focus({preventScroll:true})};
{let y=null;const o=$('info');o.addEventListener('touchstart',e=>{y=$('infoc').scrollTop<=0&&innerWidth<=620?e.touches[0].clientY:null},{passive:true});o.addEventListener('touchend',e=>{if(y!==null&&e.changedTouches[0].clientY-y>70)$('close').click();y=null})} // swipe down to close
$('more').onclick=()=>{const v=$('dock').classList.toggle('open');$('more').setAttribute('aria-expanded',v);$('more').textContent=v?'Less':'More';document.body.classList.toggle('more',v);size();moving=60};
$('details').onclick=()=>{want=!shown;panel(want)};
addEventListener('keydown',e=>{if(e.key=='Escape'&&shown)$('close').click()});
function select(id,tag){st.sel=id;apply();info(tag);panel(!!id||want)}
const cutFor=()=>({car:{axis:'x',pos:-115,sign:-1},bay:{axis:'x',pos:-115,sign:1},engine:{axis:'y',pos:0,sign:1}})[st.scope];
function enter(id){const a=ASM.find(x=>x.id==id);st.asm=id;st.sel=null;st.hidden={};panel(want);$('expl').value=st.ex=0;if(a){st.scope=a.scope;st.mode=a.mode;st.cut=a.cut?{axis:a.cut[0],pos:a.cut[1],sign:a.cut[2]}:cutFor();apply();info();camTo(...a.cam)}else{st.mode='solid';apply();info();home()}}
function zoom(id){const bx=new T.Box3();for(const m of C[id].ms)bx.expandByObject(m);if(bx.isEmpty())return;const s=bx.getBoundingSphere(new T.Sphere()),d=cam.position.clone().sub(ctl.target).normalize();fly={t:0,ms:800,p0:cam.position.clone(),q0:ctl.target.clone(),q1:s.center,p1:s.center.clone().addScaledVector(d,Math.max(1.6,s.radius*4.1))}}
$('info').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const v=b.dataset.v;
  ({hide(){st.hidden[st.sel]=1;select(null)},in(){enter(v)},zoom(){zoom(st.sel)},back(){select(null)},hinge(){toggle(st.sel);info()},sel(){delete st.hidden[v];if(!C[v].g.visible&&st.mode=='bare')st.mode='xray';select(v)},whole(){enter(null)},all(){st.hidden={};apply();info()}})[b.dataset.a]()});

/* ---------- picking */
const ray=new T.Raycaster(),mp2=new T.Vector2();
function hit(e){const r=R.domElement.getBoundingClientRect();mp2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp2,cam);
  const L=pick.filter(m=>C[m.userData.c].g.visible&&C[m.userData.c].v!='ghost'||(m.userData.mov&&C[m.userData.c].g.visible));
  for(const h of ray.intersectObjects(L,false)){const u=h.object.userData;if(C[u.c].v=='clip'&&!u.mov&&plane.distanceToPoint(h.point)<0)continue;return h}return null}
let dn=null,last=0;
const down=new Set();R.domElement.addEventListener('pointercancel',e=>{down.delete(e.pointerId);dn=null});
R.domElement.addEventListener('pointerdown',e=>{down.add(e.pointerId);dn=down.size>1?null:[e.clientX,e.clientY];$('tip').style.display='none'});
R.domElement.addEventListener('pointerup',e=>{down.delete(e.pointerId);if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<(e.pointerType=='touch'?12:5)){const h=hit(e),c=h&&C[h.object.userData.c];c?.opens&&st.scope=='car'&&!st.asm?(toggle(c.opens),select(c.id)):c?.hinge&&st.scope=='car'&&st.ex<.02&&!st.asm?toggle(c.id):h?select(h.object.userData.c,h.object.userData.tag):select(null)}dn=null});
R.domElement.addEventListener('dblclick',e=>{const h=hit(e);if(!h)return;const c=C[h.object.userData.c];if(c.hinge)return;if(c.shell||c.ext){st.hidden[c.id]=1;select(null)}else zoom(c.id)});
R.domElement.addEventListener('pointermove',e=>{if(dn||e.pointerType=='touch'||performance.now()-last<(st.scope=='car'?170:90))return;last=performance.now();const h=hit(e),t=$('tip');if(h){const u=h.object.userData;t.textContent=(C[u.c].hinge&&st.scope=='car'&&st.ex<.02&&!st.asm?(C[u.c].hinge.open?'Close ':'Open ')+C[u.c].hinge.label:INFO[u.c][0])+(u.tag?', '+u.tag.toLowerCase():'');t.style.display='block';t.style.left=Math.min(e.clientX+14,innerWidth-t.offsetWidth-8)+'px';t.style.top=e.clientY+16+'px'}else t.style.display='none'});
R.domElement.addEventListener('pointerleave',()=>$('tip').style.display='none');

/* ---------- car controls: panels, lamps, paint */
let carOpen=innerWidth>1000;
const toggle=id=>{const h=C[id].hinge;h.open=h.open?0:1;carUI()};
const LN=['Off','Parking','On'];
$('panels').innerHTML=car.hinged.map(c=>`<button type="button" data-p="${c.id}">${c.hinge.label[0].toUpperCase()+c.hinge.label.slice(1)}</button>`).join('');
$('lamps').innerHTML=LN.map((n,i)=>`<button type="button" data-l="${i}">${n}</button>`).join('');
$('signals').innerHTML=[['flash','Flash'],['left','Left'],['right','Right'],['hazard','Hazards'],['fog','Fog'],['dome','Dome'],['horn','Horn']].map(([k,n])=>`<button type="button" data-s="${k}">${n}</button>`).join('');
const sw=(L,id)=>$(id).innerHTML=L.map(([n,c],i)=>`<button type="button" class="sw" data-c="${c}" aria-label="${n}" title="${n}" aria-pressed="${!i}"><i style="background:${c=='body'?'linear-gradient(135deg,#e3a800 50%,#b0121b 0)':c}"></i></button>`).join('');sw(PAINT,'paint');sw(ROOF,'roof');
function carUI(){dirty=60;const s=car.S;for(const b of $('panels').children)b.setAttribute('aria-pressed',!!C[b.dataset.p].hinge.open);for(const b of $('lamps').children)b.setAttribute('aria-pressed',+b.dataset.l==s.lights);
  const on={left:s.sig<0,right:s.sig>0,hazard:s.hazard,fog:s.fog,dome:s.dome};for(const b of $('signals').children)if(b.dataset.s in on)b.setAttribute('aria-pressed',on[b.dataset.s])}
let hc;function horn(){try{hc??=new AudioContext();hc.resume();const t=hc.currentTime,g=hc.createGain(),lp=hc.createBiquadFilter();lp.frequency.value=1600;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.setValueAtTime(.16,t+.4);g.gain.linearRampToValueAtTime(0,t+.48);lp.connect(g);g.connect(hc.destination);
  for(const f of[415,520]){const o=hc.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start(t);o.stop(t+.5)}}catch(e){console.error(e)}}
$('panels').onclick=e=>{const p=e.target.dataset.p;if(p)toggle(p)};
$('lamps').onclick=e=>{const l=e.target.dataset.l;if(l){car.S.lights=+l;carUI()}};
$('signals').onclick=e=>{const k=e.target.dataset.s,s=car.S;if(!k)return;({flash(){car.flash()},left(){s.sig=s.sig<0?0:-1},right(){s.sig=s.sig>0?0:1},hazard(){s.hazard=!s.hazard},fog(){s.fog=!s.fog},dome(){s.dome=!s.dome},horn})[k]();carUI()};
for(const[id,f]of[['paint',car.setPaint],['roof',car.setRoof]])$(id).onclick=e=>{const b=e.target.closest('.sw');if(!b)return;for(const x of $(id).children)x.setAttribute('aria-pressed',x==b);f(b.dataset.c);dirty=12};
$('carbtn').onclick=()=>{carOpen=!carOpen;$('carbtn').setAttribute('aria-pressed',carOpen);if(carOpen&&innerWidth<=1000)panel(false);apply()};$('carbtn').setAttribute('aria-pressed',carOpen);
$('carx').onclick=()=>$('carbtn').click();

/* ---------- controls */
$('mode').innerHTML=[['solid','Assembled'],['cut','Cutaway'],['xray','X-ray'],['bare','Moving parts']].map(([v,n])=>`<button type="button" data-v="${v}">${n}</button>`).join('');
$('mode').onclick=e=>{const v=e.target.dataset.v;if(!v)return;st.mode=v;if((!st.asm||st.scope=='car')&&v=='cut'){st.cut=cutFor();st.ex=0;$('expl').value=0}apply();info();if(!st.asm&&(v=='cut'||v=='solid')&&st.ex<.1)home()};
$('scope').innerHTML=Object.entries(SCOPE).map(([k,[n]])=>`<button type="button" data-v="${k}">${n}</button>`).join('');$('scope').hidden=!hasCar;
$('scope').onclick=e=>{const v=e.target.dataset.v;if(v){st.scope=v;enter(null)}};
$('reset').onclick=()=>enter(st.asm);$('restore').onclick=()=>{st.hidden={};apply();info()};
$('look').onclick=e=>{const b=e.target.closest('button');if(b)enter(b.dataset.v||null)};
$('cutpos').oninput=e=>{const r=RNG[st.cut.axis];st.cut.pos=r[0]+(r[1]-r[0])*e.target.value;apply()};
$('cutaxis').onchange=e=>{st.cut.axis=e.target.value;st.cut.pos=(st.scope=='engine'?{x:42.5,y:0,z:136}:st.scope=='car'?{x:-115,y:-1500,z:520}:{x:-115,y:0,z:200})[st.cut.axis];apply()};
$('flip').onclick=()=>{st.cut.sign*=-1;apply()};
$('play').onclick=()=>{st.play=!st.play;ui()};
$('rpm').oninput=e=>{st.hold=+e.target.value;ui()};$('ear').onchange=e=>{st.ear=e.target.value};$('slow').onchange=e=>{st.slow=+e.target.value};
$('expl').oninput=e=>{st.ex=+e.target.value;if(st.ex>.02&&st.mode=='cut'){st.mode='solid';apply()}};
$('expl').onchange=()=>{if(!st.asm)home()};
$('air').onclick=()=>{st.air=!st.air;if(st.air&&st.scope=='car'&&st.mode=='solid')st.mode='xray';$('air').setAttribute('aria-pressed',st.air);apply()};
$('gears').innerHTML=['R','N',1,2,3,4,5,6].map(g=>`<button type="button" data-g="${g}">${g}</button>`).join('');
$('gears').onclick=e=>{const g=e.target.dataset.g;if(g){st.gear=g;ui()}};
function ui(){dirty=12;$('gnow').textContent=st.gear;$('play').textContent=st.play?'Pause':'Run';$('rpm').value=st.hold;$('rpmv').textContent=st.hold<=850?'Idle':st.hold.toLocaleString('en-US')+' rpm';$('ear').value=st.ear;$('slow').value=st.slow;$('air').setAttribute('aria-pressed',st.air);for(const b of $('gears').children)b.setAttribute('aria-pressed',b.dataset.g==st.gear)}
addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON|SUMMARY/.test(e.target.tagName))return;if(e.key==' '){e.preventDefault();$('play').click()}if(e.key=='Escape')st.sel?select(null):enter(null)});

/* ---------- stroke strip */
const NM=['Power','Exhaust','Intake','Compression'],CL=['--po','--ex','--in','--co'],css=getComputedStyle(document.documentElement);
{let s='';K.FIRE.forEach((f,i)=>{const y=i*25+1;for(let k=0;k<4;k++)for(const o of[-720,0]){const x=f+k*180+o;if(x>-180&&x<720)s+=`<rect x="${x}" y="${y}" width="180" height="23" fill="${css.getPropertyValue(CL[k])}"/>`}
  for(const T0 of[K.ve,K.vi]){let d='';for(let x=0;x<=720;x+=4){const v=T0[((x-f)%720+720)%720];d+=(x?'L':'M')+x+' '+(y+22-v*2.2).toFixed(1)}s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`}});
 $('svg').innerHTML=s+'<line id="cur" y1="0" y2="100" stroke="#fff" stroke-width="3" vector-effect="non-scaling-stroke"/>';}
$('cyl').innerHTML=K.FIRE.map((_,i)=>`<li>Cyl ${i+1}</li>`).join('');
{const s=$('svg');let d=0;const mv=e=>{const r=s.getBoundingClientRect(),q=Math.max(0,Math.min(719.9,(e.clientX-r.left)/r.width*720)),c=((theta*180/PI)%720+720)%720;step((q-c)*PI/180);read()};
 s.addEventListener('pointerdown',e=>{d=1;s.setPointerCapture(e.pointerId);st.play=false;ui();mv(e)});s.addEventListener('pointermove',e=>d&&mv(e));s.addEventListener('pointerup',()=>d=0)}

/* ---------- mechanism */
let phi=0,ring=0,rho=0,inR=1,cl=0,cur='N',phase=0;
const eng={n:850,thr:0,plate:.03,load:.1,boost:0,cut:0,wr:0,rev:false,brake:0}; // n rpm, wr ring-gear speed in rad/s (road speed)
const TQ=[[0,60],[800,110],[1500,150],[2000,170],[3000,204],[4000,220],[5000,214],[6000,199],[6950,172],[7600,60]]; // full-throttle torque, Nm
const torque=n=>{for(let i=1;i<TQ.length;i++)if(n<TQ[i][0]){const[a,p]=TQ[i-1],[b,q]=TQ[i];return p+(q-p)*(n-a)/(b-a)}return 40};
const TYRE=.3105,MASS=1215,W1=2*PI/60;
const lut=(t,q)=>{const i=q|0,f=q-i;return t[i]+(t[(i+1)%720]-t[i])*f};
function shift(dt){ // clutch down, out of gear, into gear, clutch up
  if(cur!=st.gear&&phase==0)phase=1;
  if(phase==1){cl=Math.min(1,cl+dt/.12);if(cl==1){cur=st.gear;phase=2}}
  let done=true;for(const k in sl){const w=cur!='N'&&slot[cur][0]==k?slot[cur][1]:0,s=sl[k],d=w-s.v,m=dt/.16;if(Math.abs(d)>1e-3)done=false;s.v+=Math.max(-m,Math.min(m,d))}
  if(phase==2&&done)phase=cur!=st.gear?1:3;
  if(phase==3){cl=Math.max(0,cl-dt/.3);if(cl==0)phase=0;if(cur!=st.gear)phase=1}
}
function drive(dt){ // engine torque against its own inertia, plus the car's weight when a gear is engaged
  const e=eng,r=cur=='N'?0:ratio(cur),on=r&&phase==0,gas=e.rev&&phase!=1&&phase!=2; // the driver lifts while changing gear
  if(on&&Math.sign(e.wr)!=Math.sign(r)&&Math.abs(e.wr)>1)e.wr=0;
  const want=gas?1:0;e.thr+=(want-e.thr)*Math.min(1,dt*(want?14:18));
  if(e.n>6950)e.cut=.075;e.cut=Math.max(0,e.cut-dt);
  const full=torque(e.n),drag=11+e.n*.0052;let T,ask=0;
  if(gas)T=e.cut>0?-drag*1.2:full*(.25+.75*e.thr)-drag;
  else{ask=Math.max(0,Math.min(1,((st.hold-e.n)*(on?.006:.0045))+drag/full));if(e.thr>.15)ask=0;T=ask*full-drag*(e.n>st.hold+150&&!on?2.1:1)}
  let I=.17;if(on){if(T>0)T=Math.min(T*.97,7400*TYRE/Math.abs(r)); // driveline loss, front-tyre grip
    const v=e.wr*TYRE;I+=MASS*TYRE**2/r**2;T-=(.43*v*v+140)*TYRE/Math.abs(r);if(!gas&&e.n>st.hold+60)T-=MASS*2.6*TYRE/Math.abs(r)}
  let w=e.n*W1+T/I*dt;if(phase==1||phase==2)w-=e.n*W1*dt*1.1;
  if(phase==3&&r){ // clutch biting: engine and gearbox speeds meet
    const m=Math.max(850*W1,Math.min(6950*W1,Math.abs(e.wr*r))),k=Math.min(1,dt*(1-cl)*24);w+=(m-w)*k;e.wr+=(Math.sign(r)*w/Math.abs(r)-e.wr)*k*.6}
  e.n=Math.max(780,Math.min(7100,w/W1));
  if(on)e.wr=e.n*W1/r;else if(!r)e.wr*=Math.exp(-dt*.35);
  e.load+=((gas?(e.cut>0?.02:.3+.7*e.thr):Math.min(1,ask*1.1+.03))-e.load)*Math.min(1,dt*22);
  const pl=gas?e.thr:ask*.45;e.plate+=(pl-e.plate)*Math.min(1,dt*16);
  const b=Math.min(1,Math.max(0,(e.n-900)/4300))**.8*Math.max(0,(e.plate-.12)/.88)**1.3;e.boost+=(b-e.boost)*Math.min(1,dt*(b>e.boost?9:20));
}
function step(d){ // d: crank radians
  theta+=d;const w=eng.n*W1;
  if(cur!='N'&&phase==0){rho=1/ratio(cur);inR=1}
  else{rho+=((w?eng.wr/w:0)-rho)*.5;inR=cur!='N'&&sl[slot[cur][0]].v*slot[cur][1]>.95?rho*ratio(cur):inR+((cl<.4?1:inR)-inR)*.25}
  phi+=d*inR;ring+=d*rho;
}
let fanA=0;
function pose(){
  const q=((theta*180/PI)%720+720)%720;
  for(const g of rot.crank)g.rotation.x=-theta;for(const g of rot.cam)g.rotation.x=-theta/2;for(const g of rot.in)g.rotation.x=-phi;
  pump2.rotation.x=-theta*8/9;
  let best=0;
  for(const c of cyl){const a=theta+(c.i%3?PI:0),s=Math.sin(a)*K.R,k=Math.cos(a)*K.R,z=k+Math.sqrt(K.ROD**2-s*s);
    c.p.position.z=z;c.rod.position.set(c.x,s,k);c.rod.rotation.x=Math.asin(s/K.ROD);
    const w=((q-K.FIRE[c.i])%720+720)%720,top=z+K.CH,h=K.H0+9-top,m=c.gas.material;c.gas.position.z=top+.4;c.gas.scale.z=Math.max(.1,h-.6);
    m.blending=T.NormalBlending;
    if(w<180){const b=w<14?w/14:Math.exp(-(w-14)/46);m.color.setRGB(1,.30+.45*b,.06+.25*b,T.SRGBColorSpace);m.opacity=.25+.7*b;if(b>best){best=b;fire.position.set(c.x,0,top+h*.6)}}
    else if(w<360){m.color.setHex(0x7d6a5c);m.opacity=.42*(1-(w-180)/260)}
    else if(w<540){m.color.setHex(0x4f9ee0);m.opacity=.12+.2*(w-360)/180}
    else{const b=((w-540)/180)**2;m.color.setRGB(.31+.4*b,.62-.3*b,.88-.1*b,T.SRGBColorSpace);m.opacity=.32+.35*b}}
  fire.intensity=st.mode=='solid'||st.mode=='xray'?0:best*9;
  for(const v of valves){const w=((q-K.FIRE[v.c.i])%720+720)%720,l=lut(v.ex?K.ve:K.vi,w);v.mv.position.z=-l;v.s.morphTargetInfluences[0]=l/8.6}
  for(const r of rocks){const w=((q-K.FIRE[r.c.i])%720+720)%720;r.g.rotation.x=-lut(r.ex?K.ae:K.ai,w);r.r.rotation.x=theta/2*1.75}
  chain(theta/(2*PI)*23*8);const bs=theta*K.CRD/2;bt.t.offset.x=-bs/1388*12%1;
  const sc=theta*K.CRD/K.SCD;pSc.rotation.x=rA.rotation.x=gA.rotation.x=p1.rotation.x=-sc;rB.rotation.x=gB.rotation.x=sc;p3.rotation.x=sc/2;
  pAlt.rotation.x=-bs/K.pull.alt[2];pAc.rotation.x=-bs/K.pull.ac[2];pIdl.rotation.x=bs/K.pull.idler[2];pTen.rotation.x=bs/K.pull.tens[2];
  tbp.rotation.y=(5+80*eng.plate)*PI/180;
  // gearbox: wheels follow the input shaft, output shafts follow the ring gear
  const f=-phi,GE=G.GEARS;for(const g of[1,2,3,4,5,6])wh[g].rotation.x=mp(f,GE[g][0],GE[g][2]==1?gS1:gS2,GE[g][1]);
  wh.R.rotation.x=mp(wh[1].rotation.x,G.GEARS[1][1],g12,G.NREV);
  const rr=-ring;dg.rotation.x=rr;L1.rotation.x=sy1.rotation.x=mp(rr,G.NR,gD1,G.NP1);L2.rotation.x=sy2.rotation.x=mp(rr,G.NR,gD2,G.NP2);
  for(const k in sl){sl[k].m.position.x=sl[k].v*6;sl[k].f.position.x=sl[k].v*6}
  for(const s of spinG)s.g.rotation[s.axis]=s.rate=='wheel'?rr:s.rate=='fan'?fanA:fanA*1.6;
  for(const g of car.wheels.spin)g.rotation.x=rr;for(const g of chas.spin)g.rotation.x=rr;
  rel.position.x=6*cl;pres.position.x=-1.8*cl;disc.position.x=-.9*cl;
  $('cur').setAttribute('x1',q);$('cur').setAttribute('x2',q);
}
let rt=0;
function read(){const e=eng,q=((theta*180/PI)%720+720)%720,mph=Math.abs(e.wr)*TYRE*2.23694,f=x=>Math.round(x).toLocaleString('en-US');
  $('read').innerHTML=`<span>Crank <b>${Math.round(q)}°</b></span><span>Boost <b>${(e.boost*10.5).toFixed(1)}</b> psi</span><span>Road speed <b>${Math.round(mph)}</b> mph</span><span>${cur=='N'?'Neutral':`Ratio <b>${Math.abs(ratio(cur)).toFixed(2)} : 1</b>`}</span><span>Supercharger <b>${f(e.n*2.06)}</b> rpm</span><span>Cam <b>${f(e.n/2)}</b> rpm</span>`}
function tach(){const n=eng.n;$('tn').textContent=(Math.round(n/10)*10).toLocaleString('en-US');$('tb').style.width=n/75+'%';$('tb').style.background=n>6500?'#e0252b':'#1b1e20'}

/* ---------- sound: always at real engine speed, whatever the slow motion */
let au=null,sendS=null,sOn=false;
async function soundOn(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{} // iPhone: play even with the ringer off
  if(!au){au=new AudioContext({latencyHint:'interactive'});await au.resume();
    const out=au.createGain(),wet=au.createGain(),cv=au.createConvolver(),len=au.sampleRate*.4|0,ir=au.createBuffer(2,len,au.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/len*7)*(i<au.sampleRate*.012?.2:1)}
    cv.buffer=ir;wet.gain.value=.16;out.gain.value=0;const mst=au.createDynamicsCompressor();mst.threshold.value=-9;mst.ratio.value=5;out.connect(mst);out.connect(cv).connect(wet).connect(mst);mst.connect(au.destination);
    try{await au.audioWorklet.addModule('../site/sound-worklet.js');const w=new AudioWorkletNode(au,'w11',{numberOfInputs:0,outputChannelCount:[2]});w.connect(out);sendS=p=>w.port.postMessage(p)}
    catch{const y=new W11Synth(au.sampleRate),w=au.createScriptProcessor(1024,0,2);w.onaudioprocess=e=>y.run(e.outputBuffer.getChannelData(0),e.outputBuffer.getChannelData(1),1024);w.connect(out);sendS=p=>y.set(p)}
    au.out=out}
  await au.resume();sOn=true;$('snd').setAttribute('aria-pressed',true)}
$('snd').onclick=async()=>{try{if(sOn){sOn=false;$('snd').setAttribute('aria-pressed',false)}else await soundOn()}catch(e){console.error(e);$('snd').textContent='Sound unavailable'}};
function sound(){if(!sendS)return;const e=eng,[x,b]={both:[.95,.8],bay:[.28,1.25],rear:[1.15,.14]}[st.ear];
  sendS({rpm:e.n,thr:e.plate,load:e.load,boost:e.boost,cut:e.cut>0?1:0,ex:x,bay:b});au.out.gain.setTargetAtTime(sOn&&st.play?.85:0,au.currentTime,.05)}
document.addEventListener('visibilitychange',()=>{if(au)document.hidden?au.suspend():sOn&&au.resume()});

/* ---------- throttle and gears: button, or W, E and Q */
const rev=v=>{if(v&&!st.play){st.play=true;ui()}eng.rev=v;$('rev').classList.toggle('on',v)};
{const b=$('rev');b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);rev(true)});for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,()=>rev(false));
 b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();rev(true)}});b.addEventListener('keyup',()=>rev(false));
 // W throttle, E up a gear, Q down a gear; 1 to 6 and N pick one directly
 const seq=['R','N','1','2','3','4','5','6'],go=d=>{const k=seq.indexOf(String(st.gear))+d;if(k<0||k>7)return;if(k==0&&Math.abs(eng.wr)*TYRE>1.5)return;st.gear=seq[k];ui()};
 $('gup').onclick=()=>go(1);$('gdn').onclick=()=>go(-1);
 const typing=e=>e.target.tagName=='SELECT'||e.metaKey||e.ctrlKey||e.altKey;
 addEventListener('keydown',e=>{if(typing(e))return;const k=e.key.toLowerCase();
   if(k=='w'||k=='arrowup'){if(e.target.type!='range'||k=='w'){e.preventDefault();rev(true)}}
   else if(e.repeat)return;else if(k=='e')go(1);else if(k=='q')go(-1);
   else if(/^[1-6]$/.test(k)){st.gear=k;ui()}else if(k=='n'||k=='0'){st.gear='N';ui()}});
 addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k=='w'||k=='arrowup')rev(false)});for(const s of document.querySelectorAll('select'))s.addEventListener('change',()=>s.blur());addEventListener('blur',()=>{rev(false);})}

/* ---------- loop */
let fw=0;function size(){const w=el.clientWidth,h=el.clientHeight,d=$('dock').offsetHeight;document.documentElement.style.setProperty('--dock',d+8+'px');document.documentElement.style.setProperty('--tools',$('tools').offsetHeight+'px');dirty=12;R.setSize(w,h);cam.aspect=w/h;
  aim(1)}
let sx=0,sy=0;
const goal=()=>{const w=innerWidth,d=$('dock').offsetHeight;return small()?[w>620?(shown?70:-75):0,clear()[0]]:w>1000?[shown?55:-105,(d-2)/2]:[shown&&w>620?150:0,(d-82)/2]};
function aim(k){const w=el.clientWidth,h=el.clientHeight,[tx,ty]=goal();sx+=(tx-sx)*k;sy+=(ty-sy)*k;cam.setViewOffset(w,h,sx,sy,w,h);cam.updateProjectionMatrix()}
{const o=new ResizeObserver(size);o.observe(document.body);o.observe($('dock'));o.observe($('tools'))}size();
let t0=performance.now(),slowF=0,moving=60,shift2='',fr=0,still=0;
function frame(t){
  const real=Math.max(0,Math.min(.3,(t-t0)/1000)),dt=Math.min(.05,real);t0=t; // physics keeps real time even when drawing is slow
  for(let left=real;left>1e-4;left-=.016){const h=Math.min(.016,left);shift(h);if(st.play)drive(h)}const d=st.play?eng.n*W1*st.slow*dt:0;step(d);pose();tach();sound();if(st.air){flow(d);if(beads.visible&&st.play)pipeFlow(dt)}
  fanA+=st.play?dt*11:0;

  if(shift2!=(shift2=shown+'|'+$('info').innerHTML.length))moving=60;if(moving-->0)aim(calm?1:Math.min(1,dt*9));
  if(Math.abs(ex-st.ex)>1e-4){ex+=(st.ex-ex)*Math.min(1,dt*7);spread()}
  if(fly){fly.t=Math.min(1,fly.t+dt*1000/fly.ms);const k=fly.t<.5?4*fly.t**3:1-(-2*fly.t+2)**3/2;cam.position.lerpVectors(fly.p0,fly.p1,k);ctl.target.lerpVectors(fly.q0,fly.q1,k);if(fly.t>=1)fly=null}
  ctl.update();if(st.scope=='car'){if(cam.position.y<garage.low)cam.position.y=garage.low;garage.tick(cam)}if(car.tick(dt,cam,st.scope=='car'&&ex<.02&&st.mode!='xray'&&st.mode!='bare'))dirty=Math.max(dirty,2);car.follow();
  if((rt+=dt)>.12){rt=0;read()}
  if(LITE){const v=cam.position.x+cam.position.y*3+cam.position.z*7+cam.quaternion.x*50+sx+sy+theta+ex;still=v==frame.v&&!dirty?still+1:0;frame.v=v;if(dirty>0)dirty--;if(still>8)return;if(fr++%3==0)R.shadowMap.needsUpdate=true}
  R.render(scene,cam);
  if(dt>.045&&++slowF==40){R.setPixelRatio(LITE?1.25:1);R.shadowMap.autoUpdate=!LITE;dirty=12;sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null;size()}
}
panel(want);cam.position.set(12,8,-16);ui();carUI();apply();info();const a0=ASM.find(x=>x.id==st.asm);a0?camTo(...a0.cam,1):home(1);read();
R.compile(scene,cam);$('load').remove();
window.__w11={car,garage,cam,ctl,R,scene,toggle,eng,drive,sh:shift,scope(s){st.scope=s;enter(null)},hasCar,ASM,pipeFlow,jump(){ex=st.ex;spread();if(fly){cam.position.copy(fly.p1);ctl.target.copy(fly.q1);fly=null;ctl.update()}},st,step,pose,apply,enter,select,camTo,home,C,frame,flow,set(o){Object.assign(st,o);ui();apply();info()}};
R.setAnimationLoop(frame);
}
