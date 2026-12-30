// The workshop the car stands in: a floor slab with two walls, like an open model room.
// Scene units: 1 = 100 mm. A wall hides itself when the camera is behind it.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rbox} from './kit.js';
const PI=Math.PI;
export const FLOOR=-6.55,GX=-1.15,GZ=11.5;
export function buildGarage(scene,LITE){
const G=new T.Group();scene.add(G);const W=39,D=60,x0=-W+GX,x1=W-4+GX,z0=GZ-34,z1=GZ+31,H=31,TH=1.3; // half sizes of the room
const mat=(c,r=.75,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:.62,...o});
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const m={wall:mat(0xb9bcb8,.95),band:mat(0x3c4347,.9),cut:mat(0xc4161c,.7),slab:mat(0x8c9091,.95),red:mat(0xb3151b,.35,.25),dark:mat(0x202326,.6,.2),steel:mat(0xb4b9bc,.32,.85),wood:mat(0x9a6d3c,.7),black:mat(0x121314,.8),white:mat(0xc9cbc6,.6),yellow:mat(0xe0a800,.5),blue:mat(0x2b5f9e,.5),peg:mat(0xa98f66,.9),rub:mat(0x161718,.92),tube:new T.MeshBasicMaterial({color:0xffffff}),
 floor:new T.MeshStandardMaterial({roughness:.55,metalness:0,envMapIntensity:.55,map:cv(1024,1024,(g,w,h)=>{g.fillStyle='#767b7d';g.fillRect(0,0,w,h);
  for(let i=0;i<5200;i++){const v=98+rnd()*44|0;g.fillStyle=`rgba(${v},${v+3},${v+4},.35)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}
  for(let i=0;i<9;i++){const x=rnd()*w,y=rnd()*h,r=14+rnd()*42,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(30,32,32,.3)');q.addColorStop(1,'rgba(60,62,62,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  g.strokeStyle='rgba(44,47,49,.85)';g.lineWidth=2.5;for(const k of[1/3,2/3]){g.beginPath();g.moveTo(w*k,0);g.lineTo(w*k,h);g.moveTo(0,h*k);g.lineTo(w,h*k);g.stroke()}})})};
const parts={base:[],side:[],back:[]};
const put=(set,g,k,x,y,z,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));parts[set].push([g,k])};
const box=(s,w,h,d,k,x,y,z,r=.06,...q)=>put(s,r?rbox(w,h,d,r):new T.BoxGeometry(w,h,d),k,x,y,z,...q);
const cyl=(s,r,h,k,x,y,z,rx=0,rz=0,r2=r,n=24)=>put(s,new T.CylinderGeometry(r2,r,h,n),k,x,y,z,rx,0,rz);
const tor=(s,R,r,k,x,y,z,rx=0,ry=0)=>put(s,new T.TorusGeometry(R,r,12,40),k,x,y,z,rx,ry);
const F=FLOOR,cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;

/* slab, walls with cut-off tops in the same red as the sectioned parts */
box('base',w,2.2,d,'slab',cx,F-1.12,cz,0);box('base',w-.02,.05,d-.02,'floor',cx,F-.025,cz,0);
{const a=x0+TH/2,b=z1-TH/2;
 box('side',TH,H,d,'wall',a,F+H/2,cz,0);box('side',TH+.04,8,d-TH,'band',a+.02,F+4,cz-TH/2,0);box('side',TH+.1,.35,d-TH,'red',a+.03,F+8.1,cz-TH/2,0);box('side',TH+.02,.25,d+.02,'cut',a,F+H+.1,cz,0);box('side',TH+.02,H+.2,.12,'cut',a,F+H/2+.1,z0-.02,0);
 const dw=26,dh=23,dx=cx+3; // roller door opening
 for(const[p,q]of[[x0+TH,dx-dw/2],[dx+dw/2,x1]]){box('back',q-p,H,TH,'wall',(p+q)/2,F+H/2,b,0);box('back',q-p,8,TH+.04,'band',(p+q)/2,F+4,b-.02,0);box('back',q-p,.35,TH+.1,'red',(p+q)/2,F+8.1,b-.03,0)}
 box('back',dw,H-dh,TH,'wall',dx,F+dh+(H-dh)/2,b,0);box('back',w-TH,.25,TH+.02,'cut',cx+TH/2,F+H+.1,b,0);box('back',.12,H+.2,TH+.02,'cut',x1+.02,F+H/2+.1,b,0);
 for(let i=0;i<6;i++){const y=F+dh/6*(i+.5);box('back',dw-.6,dh/6-.14,.5,'white',dx,y,b+.05,.08);if(i==4)for(let j=0;j<4;j++)box('back',4.6,2.1,.56,'blue',dx-9+j*6,y,b+.05,.1);else for(let j=0;j<4;j++)box('back',5,2.4,.56,'white',dx-9+j*6,y,b+.05,.1)}
 for(const s of[-1,1])box('back',.5,dh,.9,'steel',dx+s*(dw/2-.1),F+dh/2,b-.5,.1);box('back',dw+1,.6,1,'dark',dx,F+dh+.3,b-.4,.1);box('back',3,.3,.35,'dark',dx,F+1.6,b-.35,.1)}

/* side wall: bench, pegboard, tool chest, shelf */
const wx=x0+TH;
box('side',7,.6,24,'wood',wx+3.6,F+9.2,GZ+2,.1);for(const z of[-9.4,13.4])for(const x of[.6,6.4])box('side',.7,9,.7,'dark',wx+x,F+4.5,GZ+z,.08);box('side',5.6,.35,22.8,'dark',wx+3.4,F+2.6,GZ+2,.05);
box('side',.35,9.5,24,'peg',wx+.2,F+16.4,GZ+2,.05);
{let z=GZ-8.6;for(let i=0;i<8;i++){const l=2.4+i*.42;box('side',.14,l,.34,'steel',wx+.5,F+19.4-l/2,z,.05);tor('side',.42,.13,'steel',wx+.5,F+19.4,z,0,PI/2);tor('side',.36,.12,'steel',wx+.5,F+19.3-l,z,0,PI/2);z+=1.12}
 for(const[c,l]of[['red',1.7],['yellow',1.5],['blue',1.9],['red',1.4],['yellow',1.8]]){cyl('side',.28,1.5,c,wx+.6,F+18.4,z);cyl('side',.09,l*1.3,'steel',wx+.6,F+17.2-l/2,z);z+=1}
 z+=.6;box('side',.35,4.6,.36,'wood',wx+.55,F+16.9,z,.08);box('side',.6,.8,2,'steel',wx+.6,F+19.3,z,.1);z+=2.6;box('side',.3,4.4,.36,'red',wx+.55,F+17,z,.08);cyl('side',.55,.5,'steel',wx+.6,F+19.3,z,0,PI/2);
 box('side',2.1,1.5,1.5,'blue',wx+4.6,F+10.3,GZ-8,.15);box('side',1.6,.5,.4,'steel',wx+5.9,F+11.2,GZ-8,.08);box('side',.4,1.1,1.7,'steel',wx+5.1,F+11.1,GZ-8,.08);cyl('side',.12,2.6,'steel',wx+6.6,F+10.6,GZ-8,PI/2);
 for(let i=0;i<5;i++)cyl('side',.75,2.1,['white','red','dark','yellow','white'][i],wx+2,F+10.6,GZ+7+i*1.7);box('side',2.6,1.5,4,'red',wx+3.4,F+10.3,GZ+1,.12);box('side',.3,.3,2.4,'dark',wx+3.4,F+11.3,GZ+1,.1);
 for(let i=0;i<4;i++)box('side',3,2,3.8,['blue','yellow','red','blue'][i],wx+3.2,F+3.85,GZ-6.6+i*5.6,.2)}
{const z=GZ+21.5,x=wx+3.2;box('side',5.4,9.6,8.4,'red',x,F+6,z,.2);for(let i=0;i<6;i++){const h=i<2?1:1.6,y=F+10-[0,1.15,2.55,4.3,6.05,7.8][i];if(i>4)continue;box('side',.14,h,7.8,'red',x+2.72,y,z,.05);box('side',.24,.16,7,'steel',x+2.86,y+h*.3,z,.05)}box('side',5.6,.3,8.6,'dark',x,F+10.95,z,.1);for(const a of[-3.4,3.4])for(const b of[-1.9,1.9])cyl('side',.55,.5,'black',x+b,F+.55,z+a,PI/2);box('side',5,3.4,7.6,'red',x,F+12.9,z,.2);for(let i=0;i<3;i++){box('side',.14,.85,7,'red',x+2.52,F+13.9-i*1,z,.05);box('side',.2,.12,6.2,'steel',x+2.64,F+14.1-i*1,z,.04)}}
/* tyres on the wall side corner, extinguisher, clock face */
for(let i=0;i<4;i++){const y=F+1+i*1.97;tor('side',2.25,.86,'rub',wx+4.2,y,GZ-20,PI/2);cyl('side',1.6,1.3,'steel',wx+4.2,y,GZ-20)}
cyl('side',.75,3.6,'red',wx+1,F+13,GZ-27);cyl('side',.3,.7,'black',wx+1,F+15.1,GZ-27);
{const y=F+25.5,z=GZ+2;cyl('side',2.1,.4,'dark',wx+.25,y,z,0,PI/2,2.1,48);cyl('side',1.9,.44,'white',wx+.27,y,z,0,PI/2,1.9,48)}
const hands=[[1.05,.2],[1.6,.13]].map(([l,t])=>{const h=new T.Mesh(new T.BoxGeometry(.08,l,t).translate(0,l/2-.1,0),m.black);h.position.set(wx+.54,F+25.5,GZ+2);return h});
/* shop lights on wall brackets */
for(const z of[GZ-14,GZ+18]){box('side',9,.3,.4,'dark',wx+4.4,F+28.4,z,.05);box('side',1.3,.5,13,'white',wx+9,F+28,z,.12);cyl('side',.28,12.2,'tube',wx+9,F+27.65,z,PI/2)}

/* stands under the sills, trolley jack and creeper */
for(const cxm of[.62,-.62])for(const s of[-1,1]){const x=GX+(s*.665)*10,z=13.4-10*cxm,top=.212*10-3.75,h=top-F;
 for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const g=new T.CylinderGeometry(.13,.16,h*.72,10);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(-b*.26,0,a*.26)));put('base',g,'red',x+a*.72,F+h*.34,z+b*.72)}
 box('base',2.5,.16,.3,'red',x,F+.12,z-1.15,.05);box('base',2.5,.16,.3,'red',x,F+.12,z+1.15,.05);box('base',.3,.16,2.5,'red',x-1.15,F+.12,z,.05);box('base',.3,.16,2.5,'red',x+1.15,F+.12,z,.05);
 cyl('base',.42,h*.42,'red',x,F+h*.52,z,0,0,.36);cyl('base',.24,h*.5,'steel',x,top-h*.27,z);box('base',.75,.3,1.3,'steel',x,top-.14,z,.08)}
{const x=GX-18.5,z=GZ-26;box('base',2.6,1,6.2,'red',x,F+1,z,.25);for(const s of[-1,1]){cyl('base',.6,.5,'dark',x+s*1.4,F+.6,z-2.4,0,PI/2);cyl('base',.45,.4,'dark',x+s*1.2,F+.45,z+2.7,0,PI/2)}cyl('base',.75,.35,'black',x,F+2.1,z-2.1);box('base',.8,.5,3.6,'red',x,F+1.6,z-.8,.15,-.12);cyl('base',.22,10.5,'steel',x,F+5.4,z+5.4,.62);cyl('base',.34,2.6,'black',x,F+9.2,z+8.1,.62)}
{const x=GX+20,z=GZ+7;box('base',4.4,.4,10.5,'wood',x,F+.85,z,.12);box('base',3.6,.6,2.2,'black',x,F+1.3,z+4,.2);for(const a of[-1.7,1.7])for(const b of[-4.4,4.4])cyl('base',.38,.4,'black',x+a,F+.4,z+b,0,PI/2)}

// soft contact shade under the car
{const t=cv(256,256,(g,w,h)=>{const q=g.createRadialGradient(128,128,10,128,128,128);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(.55,'rgba(0,0,0,.34)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});const o=new T.Mesh(new T.PlaneGeometry(27,48),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));o.rotation.x=-PI/2;o.position.set(GX,F+.03,GZ);o.raycast=()=>{};G.add(o)}
for(const k in m)if(m[k].isMeshStandardMaterial)m[k].envMap=scene.environment;
const sets={};
for(const s in parts){const g=sets[s]=new T.Group(),by={};G.add(g);for(const[q,k]of parts[s])(by[k]??=[]).push(q);
 for(const k in by){for(const q of by[k])for(const a in q.attributes)if(!['position','normal','uv'].includes(a))q.deleteAttribute(a);const o=new T.Mesh(mergeGeometries(by[k]),m[k]);o.receiveShadow=true;o.castShadow=k!='tube'&&k!='floor'&&k!='slab';o.raycast=()=>{};g.add(o)}}
sets.side.add(...hands);
const clock=()=>{const d=new Date(),mi=d.getMinutes(),h=d.getHours()%12+mi/60;hands[0].rotation.x=-h/12*2*PI;hands[1].rotation.x=-mi/60*2*PI};clock();setInterval(clock,20000);
return{G,tick(cam){sets.side.visible=cam.position.x>x0+TH;sets.back.visible=cam.position.z<z1-TH},low:F+.5,base:F-2.25};
}
