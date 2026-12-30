// The body: loads car.json, splits it into parts that open, and runs the lamps and paint.
import * as T from 'three';
import {Bin,TOE,toE,lin,X0,Y0,Z0} from './kit.js';
import {buildCabin} from './cabin.js';
import {splitDoorTrim} from './r53-2005.js';
const PI=Math.PI,V=(...a)=>new T.Vector3(...a);
export const PAINT=[['Yellow','#e3a800'],['Chili red','#b0121b'],['Racing green','#123d2b'],['Silver','#b8bcc1'],['Electric blue','#1c4ea6'],['Black','#141414']];
export const ROOF=[['Body colour','body'],['Black','#121212'],['White','#f1f1f1']];
export const FRONT=1.264,REAR=-1.203,HUB=.3105;

export function buildCar(pkg,{part,own,E,LITE,glow}){
const M=(c,o={})=>{const{emissive,...r}=o,m=new T.MeshStandardMaterial({roughness:.5,metalness:0,...r});m.color.copy(lin(c));if(emissive)m.emissive.copy(lin(emissive));return m};
const shiny=()=>{const m=new T.MeshPhysicalMaterial({metalness:.1,roughness:.42,clearcoat:.8,clearcoatRoughness:.05,envMapIntensity:.5});m.color.copy(lin('#e3a800'));return m};
const paint=shiny(),roof=shiny(),acc=new T.MeshPhysicalMaterial({metalness:.05,roughness:.42,clearcoat:.5,clearcoatRoughness:.2,envMapIntensity:.55});acc.color.copy(paint.color);
const lens=(c,e)=>M(c,{emissive:e,emissiveIntensity:0,roughness:.1,metalness:.1,envMapIntensity:.7});
const glass=new T.MeshPhysicalMaterial({roughness:.05,metalness:.1,transparent:true,opacity:.36,side:T.DoubleSide,depthWrite:false,envMapIntensity:.9});glass.color.copy(lin('#15202a'));
const lamp={head:lens('#7f8a95','#fff6e0'),fog:lens('#c3c9ce','#fff3d6'),tail:lens('#6e060b','#ff0c05'),marker:lens('#6e060b','#ff0c05'),indl:lens('#a9b0b5','#ff6a00'),indr:lens('#a9b0b5','#ff6a00'),tindl:lens('#a8433a','#ff6a00'),tindr:lens('#a8433a','#ff6a00'),dome:lens('#dddddd','#fff1d0')};
const MATS={paint,roof,glass,...lamp,trim:M('#2a2b2d',{roughness:.7,envMapIntensity:.5}),chrome:M('#e4e6e8',{metalness:1,roughness:.12}),ptext:M('#0c1550',{roughness:.7}),sunroof:M('#0b1014',{roughness:.06,metalness:.3}),
  plate:M('#e9ebec',{roughness:.55}),revlamp:M('#d9dfe3',{roughness:.12}),mglass:M('#c7d0d6',{metalness:1,roughness:.06}),tyre:M('#2b2b2c',{roughness:.92,envMapIntensity:.45}),rim:M('#c9ccd0',{metalness:.9,roughness:.25}),
  liner:M('#2a2b2e',{roughness:.95}),headliner:M('#3d3833',{roughness:1})};
const meta=pkg.meta,pv=meta.pivot,bin=Uint8Array.from(atob(pkg.data),c=>c.charCodeAt(0)).buffer;

/* parts. Third number of each explode vector is up, in mm */
const up=2050;
const hinge=(id,p,axis,max,label,...a)=>{const c=part(id,...a);c.pivot=new T.Group();c.pivot.position.copy(toE(...p));c.g.add(c.pivot);c.hinge={axis,max,label,open:0,v:0,pv:p};return c};
const body=part('c_body','Body shell','The steel body: side frames, roof, bumpers and windows. Doors, bonnet and hatch hang from it.',[['Length, width','3,655 x 1,688 mm'],['Wheelbase','2,467 mm']],[0,0,up]);
const hood=hinge('c_hood',pv.hood,'x',.95,'hood','Hood','Hinged at the windscreen end, and it takes the headlamps up with it. The scoop feeds air to the intercooler right below.',[['Held open by','two gas struts']],[0,420,up+520]);
const hatch=hinge('c_hatch',pv.hatch,'x',-1.17,'hatch','Hatch','Tailgate with the rear window, hinged at the roof.',[],[0,-900,up+150]);
const dl=hinge('c_doorl',pv.door_l,'z',-1.12,'left door','Left door','The driver side. Frameless glass: the window drops a little when you pull the handle, to clear the seal.',[],[-750,0,up]);
const dr=hinge('c_doorr',pv.door_r,'z',1.12,'right door','Right door','The passenger side, with the same frameless glass.',[],[750,0,up]);
const at={body,hood,hatch,door_l:dl,door_r:dr,mir_l:dl,mir_r:dr};
const wheels=['Front left','Front right','Rear left','Rear right'].map((n,i)=>({n,x:i<2?FRONT:REAR,s:i%2?1:-1}));
const wh=part('h_wheels','Wheels and tyres','Alloy wheels. Pick a gear and the front pair turns at the right speed for the engine. The rear pair stays still, because the car is on stands and only the front wheels are driven.',[['Tyres','195/55 R16'],['Track, front / rear','1,453 / 1,461 mm']],[0,0,0],'chassis');
wh.spin=[];
for(const w of wheels){w.g=new T.Group();w.g.position.copy(toE(w.x,HUB,0));w.g.position.x=-Z0*1000;w.out=new T.Group();w.out.add(w.g);w.out.userData.ex=w.s*520;wh.g.add(w.out);w.p=[w.x,HUB,0]}
wh.wheels=wheels;

for(const[name,po,nv,no,uo,io,ni,ib]of pkg.meshes){
  const[prt,mat]=name.split('__');if(mat=='disc')continue;
  const q=new Uint16Array(bin,po,nv*3),qn=new Int16Array(bin,no,nv*3),P=new Float32Array(nv*3),N=new Float32Array(nv*3),I=ib==2?new Uint16Array(bin,io,ni):new Uint32Array(bin,io,ni);
  if(name=='body__trim'){ // the seal along the bottom of each door window belongs to the door
    const p=[],n=[];for(let i=0;i<nv*3;i++){p.push(pkg.lo[i%3]+q[i]*pkg.sc[i%3]);n.push(qn[i]/32767)}
    splitDoorTrim(p,n,I).forEach((m,k)=>{const c=[body,dl,dr][k],o=c.hinge?toE(...c.hinge.pv):V(0,0,0),A=new Float32Array(m.P.length),B=new Float32Array(m.N.length);
      for(let j=0;j<A.length;j+=3){A[j]=(m.P[j+2]-Z0)*1000-o.x;A[j+1]=(m.P[j]-X0)*1000-o.y;A[j+2]=(m.P[j+1]-Y0)*1000-o.z;B[j]=m.N[j+2];B[j+1]=m.N[j];B[j+2]=m.N[j+1]}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(A,3));g.setAttribute('normal',new T.BufferAttribute(B,3));g.setIndex(new T.BufferAttribute(new Uint32Array(m.I),1));own(g,MATS.trim,c,c.pivot||c.g)});continue}
  const wheel=mat=='tyre'||mat=='rim',c=at[prt],p=c.hinge?toE(...c.hinge.pv):V(0,0,0);
  for(let i=0;i<nv;i++){const j=i*3,x=pkg.lo[0]+q[j]*pkg.sc[0],y=pkg.lo[1]+q[j+1]*pkg.sc[1],z=pkg.lo[2]+q[j+2]*pkg.sc[2];
    P[j]=(z-Z0)*1000-p.x;P[j+1]=(x-X0)*1000-p.y;P[j+2]=(y-Y0)*1000-p.z;N[j]=qn[j+2]/32767;N[j+1]=qn[j]/32767;N[j+2]=qn[j+1]/32767}
  const mk=(P,N,I)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(I,1));return g};
  if(!wheel){own(mk(P,N,I),MATS[mat]||paint,c,c.pivot||c.g);continue}
  for(const w of wheels){const c0=toE(...w.p),map=new Int32Array(nv).fill(-1),idx=[],pp=[],nn=[];
    for(let k=0;k<ni;k+=3){const a=I[k]*3;if(((P[a+1]-toE(0,0,0).y)*(w.x>0?1:-1)<0)||((P[a]+Z0*1000)*w.s<0))continue;
      for(let t=0;t<3;t++){const v=I[k+t];if(map[v]<0){map[v]=pp.length/3;pp.push(P[v*3]+Z0*1000,P[v*3+1]-c0.y,P[v*3+2]-c0.z);nn.push(N[v*3],N[v*3+1],N[v*3+2])}idx.push(map[v])}}
    own(mk(new Float32Array(pp),new Float32Array(nn),new Uint32Array(idx)),MATS[mat],wh,w.g,w.n)}
}
for(const w of wheels)if(w.x>0)wh.spin.push(w.g);

/* cabin */
const cab=buildCabin(acc),K={dash:['c_dash','Dashboard and pedals','Black dash with body-colour panels, oil pressure, oil temperature, coolant and fuel in the large round gauge, and the rev counter and speedometer in two pods on the steering column. Below them sit the radio, the climate controls and the toggle switches.',[['Gauges','Chrono package']],[0,260,1250]],
  wheel:['c_wheel','Steering wheel','A leather rim on three spokes, with round button pods on the two side spokes. The column below joins it to the rack.',[],[0,60,1420]],console:['c_console','Shifter and handbrake','The lever moves two cables that run forward through the bulkhead to the gearbox.',[['Gearbox','6-speed manual']],[0,0,1000]],
  seats:['c_seats','Front seats','Sport seats with raised black bolsters and brown centre panels. The knob at the hinge sets the backrest, and the loop under the front edge lets the seat slide.',[],[0,-60,1350]],rear:['c_rear','Rear seats','One cushion with an oval tray in the middle and a split backrest, above the fuel tank.',[['Seats','2']],[0,-240,1350]],trim:['c_trim','Carpet and trim','Carpets, side trims, belts, mirror and visors, plus the boot floor that covers the battery.',[],[0,0,860]]};
for(const k in K){const c=part(...K[k],'cabin');new Bin().take(cab.groups[k]).flush((g,m)=>own(g,m,c,c.g))}
cab.cards(pv.door_l,pv.door_r).forEach((g,i)=>{const c=i?dr:dl;new Bin().take(g).flush((q,m)=>own(q,m,c,c.pivot),c.hinge.pv)});
new Bin().cyl([-.1,1.333,0],[-.1,1.343,0],.05,lamp.dome,.05,24).flush((g,m)=>own(g,m,body,body.g));

/* lamp halos and beams */
const halos=[],lit={head:0,tail:0,fog:0,l:0,r:0},P=meta.pts;
const haloT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.18,'rgba(255,255,255,.5)');q.addColorStop(.5,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const halo=(c,pt,size,color,level)=>{const m=new T.SpriteMaterial({map:haloT,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,depthTest:false});m.color.set(color);const o=new T.Sprite(m),w=toE(...pt[0]);if(c.pivot)w.sub(c.pivot.position);o.position.copy(w);o.scale.setScalar(size*1000);o.renderOrder=4;o.raycast=()=>{};(c.pivot||c.g).add(o);
  halos.push({o,m,c,n:V(pt[1][2],pt[1][0],pt[1][1]).normalize(),level})};
const beams=[];
for(const k of['l','r']){const h=P['head'+k];
  if(!LITE){const sp=new T.SpotLight('#fff4dc',0,160,.42,.6,.35),w=toE(h[0][0]+.12,h[0][1],h[0][2]).sub(hood.pivot.position);sp.position.copy(w);sp.target.position.copy(w).add(V(0,6000,-900));hood.pivot.add(sp,sp.target);beams.push(sp)}
  halo(hood,h,.75,'#fff3d8',()=>lit.head);halo(body,P['tail'+k],.5,'#ff2010',()=>lit.tail);halo(body,P['fog'+k],.3,'#fff1cc',()=>lit.fog);for(const j of['ind','side','tind'])halo(body,P[j+k],.36,'#ff8a00',()=>lit[k])}
const domeL=new T.PointLight('#ffe9c4',0,34,1.3);domeL.position.copy(toE(-.15,1.2,0));body.g.add(domeL);

/* lamps, driven from the controls */
const S={lights:0,sig:0,hazard:false,fog:false,dome:false,flash:-9};let now=0;
const hp=V(),hn=V(),hq=new T.Quaternion();
function tick(dt,cam,show){now+=dt;let moved=false;
  for(const c of[hood,hatch,dl,dr]){const h=c.hinge,d=h.open-h.v;if(Math.abs(d)>1e-4){h.v+=d*Math.min(1,dt*4.5);moved=true}const e=h.v*h.v*(3-2*h.v);c.pivot.rotation[h.axis]=e*h.max}
  const f=now-S.flash,fl=f<.95&&f%.32<.17,h=fl?1.7:[0,.14,1][S.lights],bl=now*2.8%2<1,L=(S.hazard||S.sig<0)&&bl,Rr=(S.hazard||S.sig>0)&&bl;
  glow(lamp.head,h*2.4);glow(lamp.tail,S.lights?1.3:0);glow(lamp.marker,S.lights?1:0);glow(lamp.fog,S.fog?2.2:0);
  for(const[k,v]of[['indl',L],['tindl',L],['indr',Rr],['tindr',Rr]])glow(lamp[k],v?1.7:0);
  for(const s of beams)s.intensity=h>.5?h*70:0;
  lit.head=Math.min(1,h);lit.tail=S.lights?.7:0;lit.fog=S.fog?.9:0;lit.l=L?.9:0;lit.r=Rr?.9:0;
  const dome=S.dome||dl.hinge.v>.05||dr.hinge.v>.05;domeL.intensity=dome&&show?26:0;glow(lamp.dome,dome?2:0);
  for(const x of halos){const v=x.level();if(!v||!show){x.o.visible=false;continue}x.o.parent.getWorldQuaternion(hq);hn.copy(x.n).applyQuaternion(hq);x.o.getWorldPosition(hp);const d=hp.subVectors(cam.position,hp).normalize().dot(hn);x.o.visible=d>.05;x.m.opacity=v*Math.min(1,Math.max(0,(d-.05)*2.5))}
  return moved||S.hazard||S.sig||f<1.1}
let roofSel='body';
const setPaint=c=>{paint.color.copy(lin(c));acc.color.copy(paint.color);if(roofSel=='body')roof.color.copy(paint.color)},setRoof=c=>{roofSel=c;roof.color.copy(c=='body'?paint.color:lin(c))};
return{S,tick,setPaint,setRoof,paint,hinged:[hood,hatch,dl,dr],wheels:wh,flash(){S.flash=now}};
}
