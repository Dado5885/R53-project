// The cabin: black dash with body-colour panels, Chrono gauges, manual console, brown and black sport seats.
// Drawn in the car's axes (x forward, y up, z to the passenger side), in metres.
import * as T from 'three';
import {rbox,lin} from './kit.js';
const PI=Math.PI,V3=T.Vector3;
export function buildCabin(accM){
const M=(c,o={})=>{const{emissive,...r}=o;const m=new T.MeshStandardMaterial({roughness:.5,metalness:0,...r});m.color.copy(lin(c));if(emissive)m.emissive.copy(lin(emissive));return m};
const groups={};let cab,par;const use=k=>par=cab=groups[k]??=new T.Group();
const add=(g,m,x,y,z,p=par)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const shape=f=>{const s=new T.Shape();f(s);return s};
const blackP=M('#262626',{roughness:.8}),gloss=M('#1a1a1a',{roughness:.15,metalness:.3}),chrome=M('#e4e6e8',{metalness:1,roughness:.12}),carpet=M('#1d1d1f',{roughness:1,envMapIntensity:.3});
const tan=M('#653618',{roughness:.6,envMapIntensity:.5}),hide=M('#232326',{roughness:.52,envMapIntensity:.5});
const soft=M('#232427',{roughness:.85,envMapIntensity:.4}),hard=M('#2b2c2f',{roughness:.6,envMapIntensity:.45}),satin=M('#9ea2a7',{metalness:.55,roughness:.42,envMapIntensity:.8});
const lerp=(a,b,t)=>a+(b-a)*t;
/* smooth curve through rows of numbers */
const spline=(rows,t)=>{const n=rows.length-1,f=Math.min(n-1e-6,Math.max(0,t*n)),i=Math.floor(f),u=f-i,R=k=>rows[Math.min(n,Math.max(0,k))],a=R(i-1),b=R(i),c=R(i+1),d=R(i+2);
 return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};
/* one upholstered cushion. Rows run along the seat: [x, y, half width, thickness, bolster height, crown], front face outward.
   The covers are drawn: across, v runs from -1 to 1 over the front face and on to 1.43 round the side to the middle of the back;
   along, h runs from 0 at the first row to 1 at the last. */
function cushion(rows,z,mat,{K=46,m=60,roll=.2,end=.045,flip=1,dish=0}={},p=cab){const N=240,S=[],cum=[0];for(let i=0;i<=N;i++){S.push(spline(rows,i/N));if(i)cum.push(cum[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]))}
 const len=cum[N],at=q=>{q=Math.max(0,Math.min(len,q));let i=1;while(i<N&&cum[i]<q)i++;const u=(q-cum[i-1])/(cum[i]-cum[i-1]||1);return S[i].map((b,k)=>lerp(S[i-1][k],b,u))};
 const back=[[1,-.5],[.985,-.7],[.94,-.87],[.84,-.97],[.55,-1],[0,-1]],loop=[...back.slice().reverse().map(([a,b],i)=>[0,-a,b,.15*i/6]),...Array.from({length:K+1},(_,k)=>[1,-1+2*k/K,0,.15+.7*k/K]),...back.map(([a,b],i)=>[0,a,b,.85+.15*(i+1)/6])],L=loop.length,pos=[],uv=[],id=[];
 for(let i=0;i<=m;i++){const c=.5-.5*Math.cos(PI*i/m),q=len*lerp(i/m,c,.55),[x,y,w0,th,bo,cr]=at(q),e=at(q+.004),b=at(q-.004);let tx=e[0]-b[0],ty=e[1]-b[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
  const nx=ty,ny=-tx,ed=Math.min(q,len-q)/end,rd=ed>=1?1:Math.sqrt(Math.max(0,1-(1-ed)**2)),w=w0*(.8+.2*rd);
  for(const[f,v,dp,u]of loop){let d;const a=Math.abs(v);if(f){const k=Math.min(1,Math.max(0,(a-.42)/(1-roll-.42))),up=k*k*(3-2*k),r=Math.max(0,(a-1+roll)/roll);d=cr*Math.max(0,1-(v/.6)**2)+bo*up-(bo*up+.38*th)*(1-Math.sqrt(Math.max(0,1-r*r)))-dish*.5*(1+Math.cos(2*PI*(a-.5)))}else d=dp*th;
   d=(d+th/2)*Math.max(rd,.02)-th/2;pos.push(x+nx*d,y+ny*d,z+v*w);uv.push(flip>0?u:1-u,q/len)}}
 for(let i=0;i<m;i++)for(let j=0;j<L-1;j++){const a=i*L+j,b=a+1,c=a+L,d=c+1;id.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();const o=new T.Mesh(g,mat);p.add(o);return o}
/* leather covers: coloured panels, with every seam pressed in by a bump map */
const css=c=>lin(c).getStyle(),BLK=css('#232326'),TAN=css('#653618'),SEAM=css('#0d0d0e');
function cover(W,H,base,draw){const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d')]},[c,g]=mk(),[c2,b]=mk(),X=v=>(.5+v*.35)*W,Y=h=>(1-h)*H;g.fillStyle=base;g.fillRect(0,0,W,H);b.fillStyle='#b0b0b0';b.fillRect(0,0,W,H);
 const path=(k,L)=>{k.beginPath();for(const[o,...a]of L)k[o=='M'?'moveTo':o=='L'?'lineTo':o=='Q'?'quadraticCurveTo':'bezierCurveTo'](...a.map((v,i)=>i%2?Y(v):X(v)))};
 const seam=L=>{path(g,L);g.strokeStyle=SEAM;g.lineWidth=W/420;g.globalAlpha=.75;g.stroke();g.globalAlpha=1;path(b,L);for(let i=7;i>0;i--){b.strokeStyle='rgba(0,0,0,.16)';b.lineWidth=i*W/420;b.stroke()}};
 draw({fill:(L,col)=>{path(g,L);g.fillStyle=col;g.fill()},seam,oval:(x,y,a,q)=>{const k=.5523;return[['M',x+a,y],['C',x+a,y+q*k,x+a*k,y+q,x,y+q],['C',x-a*k,y+q,x-a,y+q*k,x-a,y],['C',x-a,y-q*k,x-a*k,y-q,x,y-q],['C',x+a*k,y-q,x+a,y-q*k,x+a,y]]}});
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const t2=new T.CanvasTexture(c2);t2.anisotropy=4;return new T.MeshStandardMaterial({map:t,bumpMap:t2,bumpScale:2.2,roughness:.55,metalness:0,envMapIntensity:.5,side:T.DoubleSide})}
const wrap=1.45;
const mBack=cover(1024,1024,BLK,({fill,seam})=>{const top=[['L',wrap,.83],['L',1,.83],['C',.6,.765,.3,.715,0,.715],['C',-.3,.715,-.6,.765,-1,.83],['L',-wrap,.83]],
  low=[['L',-wrap,.70],['L',-1,.70],['C',-.74,.70,-.58,.64,-.55,.50],['C',-.52,.36,-.50,.24,-.47,.13],['Q',0,.075,.47,.13],['C',.50,.24,.52,.36,.55,.50],['C',.58,.64,.74,.70,1,.70],['L',wrap,.70]];
  fill([['M',wrap,.83],...top,...low],TAN);seam([['M',wrap,.83],...top.slice(1)]);seam([['M',-wrap,.70],...low.slice(1)]);seam([['M',-.545,.49],['Q',0,.385,.545,.49]]);
  for(const k of[1,-1]){seam([['M',k*.985,.02],['L',k*.985,.70]]);seam([['M',k*.985,.83],['L',k*.93,1]])}});
const mBase=cover(1024,1024,BLK,({fill,seam})=>{const L=[['M',-.42,.90],['C',-.44,.62,-.52,.42,-.60,.30],['C',-.66,.2,-.70,.1,-.72,-.02],['L',.72,-.02],['C',.70,.1,.66,.2,.60,.30],['C',.52,.42,.44,.62,.42,.90],['Q',0,.93,-.42,.90]];
  fill(L,TAN);seam(L);seam([['M',-.56,.36],['Q',0,.32,.56,.36]]);for(const k of[1,-1])seam([['M',k*.99,.1],['L',k*.99,1]])});
const mHead=cover(512,512,BLK,({seam})=>{for(const k of[1,-1])seam([['M',k*.72,-.02],['C',k*.80,.4,k*.72,.8,k*.5,1.02]])});
const mRear=cover(1024,1024,TAN,({fill,seam,oval})=>{fill(oval(1.02,.20,.36,.36),BLK);seam(oval(1.02,.20,.36,.36));seam(oval(1.02,.20,.55,.47));seam([['M',.02,-.02],['L',.02,1.02]]);for(const k of[1,-1])seam([['M',k*.99,0],['L',k*.99,1]])});
const mBench=cover(2048,1024,TAN,({fill,seam,oval})=>{fill(oval(0,.59,.092,.235),BLK);seam(oval(0,.59,.092,.235));seam(oval(0,.59,.125,.29));for(const k of[1,-1]){seam([['M',k*.03,.30],['L',k*.034,-.02]]);seam([['M',k*.47,-.02],['L',k*.44,.80]]);seam([['M',k*.99,0],['L',k*.99,1]])}seam([['M',-1,.80],['Q',0,.77,1,.80]]);seam([['M',0,.88],['L',0,1.02]])});
for(const m of[tan,hide])m.side=T.DoubleSide;
const tube=(pts,r,m,p=cab,n=28)=>{const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new V3(...q))),n,r,14),m);p.add(o);return o};
const cylX=(r,l,m,x,y,z,p=cab,r2=r)=>{const o=add(new T.CylinderGeometry(r,r2,l,48),m,x,y,z,p);o.rotation.z=PI/2;return o};
const ringX=(r,w,m,x,y,z,p=cab)=>{const o=add(new T.TorusGeometry(r,w,14,56),m,x,y,z,p);o.rotation.y=PI/2;return o};
/* flat panel facing the seats: drawn in z and y, raised toward -x */
const face=(sh,d,m,x,b=.006)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:32});g.rotateY(-PI/2);return add(g,m,x,0,0)};
const capsule=(z0,z1,y,h)=>shape(s=>{const r=h/2;s.moveTo(z0+r,y-r);s.lineTo(z1-r,y-r);s.absarc(z1-r,y,r,-PI/2,PI/2,false);s.lineTo(z0+r,y+r);s.absarc(z0+r,y,r,PI/2,PI*1.5,false)});

use('trim');
/* floor */
add(rbox(1.45,.04,1.4,.01),carpet,-.05,.295,0);add(rbox(.55,.04,.96,.01),carpet,-.9,.315,0);add(rbox(.3,.03,.92,.01),carpet,-1.35,.555,0);
for(const z of[.385,-.385]){add(rbox(.42,.012,.4,.005),soft,.36,.322,z);add(rbox(.13,.012,.36,.005),soft,-.625,.360,z)}
add(rbox(.20,.05,1.03,.012),carpet,-.635,.330,0);for(const s of[1,-1])add(rbox(.10,.15,.05,.01),carpet,-1.268,.555,s*.485);

use('dash');
/* dash: a soft pad with a rounded lip, a long recess for the colour panels and a knee pad below. It bows toward the doors, and rises
   into a hood over the centre gauge. */
const bow=z=>.05*Math.min(1,Math.abs(z)/.668)**3,ss=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
{const P=[[.875,.63],[.68,.602],[.54,.600],[.487,.612],[.462,.640],[.455,.680],[.456,.722],[.462,.745],[.452,.760],[.444,.785],[.442,.815],[.444,.845],[.446,.868],[.434,.878],[.416,.886],[.408,.898],[.412,.912],[.430,.923],[.462,.929],[.52,.931]],Q=[];for(let i=0;i<=76;i++)Q.push(spline(P,i/76));
 const nz=120,pos=[],id=[],W=.668,n=Q.length+4;
 for(let i=0;i<=nz;i++){const z=-W+2*W*i/nz,xf=.914-.36*z*z,r=Math.min(1,(W-Math.abs(z))/.03),sq=.012*(1-Math.sqrt(1-(1-r)*(1-r))),hood=Math.exp(-((z/.150)**4)),lift=(x,y)=>.074*hood*ss((y-.872)/.03)*(1-ss((x-.47)/.30));
  for(const[x0,y]of Q){const x=Math.min(x0+bow(z)*(1-ss((x0-.52)/.3)),xf-.004);pos.push(x+sq,y-(y>.8?sq:0)+lift(x0,y),y<.632&&x0>.6?Math.max(-.6,Math.min(.6,z)):z)}
  for(const t of[.35,.7]){const x=lerp(.52+bow(z),xf,t);pos.push(Math.min(x,xf-.004),.931-.008*t+lift(x,.93),z)}pos.push(xf,.922,z,xf-.004,.80,z)}
 for(let i=0;i<nz;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;id.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();
 const m=soft.clone();m.side=T.DoubleSide;add(g,m,0,0,0);
 for(const s of[1,-1])add(rbox(.2,.26,.02,.008),soft,.56,.76,s*.662)}
/* long convex panel with rounded ends, x is the depth of its rim */
function blister(z0,z1,yc,h,x,bulge,mat,ra=h/2,rb=h/2){const nz=90,ny=22,pos=[],id=[];for(let i=0;i<=nz;i++){const z=lerp(z0,z1,.5-.5*Math.cos(PI*i/nz)),a=Math.max(0,1-(z-z0)/ra),b=Math.max(0,1-(z1-z)/rb),e=Math.sqrt(Math.max(0,1-Math.max(a,b)**2));
  for(let j=0;j<=ny;j++){const t=-PI/2+PI*j/ny,q=Math.sin(t),c=Math.pow(Math.max(0,Math.cos(t)),.7);pos.push(x+bow(z)-bulge*c*Math.sqrt(e),yc+q*h/2*e,z)}}
 for(let i=0;i<nz;i++)for(let j=0;j<ny;j++){const a=i*(ny+1)+j,b=a+1,c=a+ny+1,d=c+1;id.push(a,c,b,b,c,d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();return add(g,mat,0,0,0)}
for(const m of[accM,hard,satin])m.side=T.DoubleSide;
/* colour panels: a short one by the driver's door, a long one from the column across to the passenger door */
for(const[a,b,ra,rb]of[[-.660,-.478,.05,.075],[-.232,.660,.07,.05]]){blister(a-.005,b+.005,.815,.137,.447,.010,gloss,ra,rb);blister(a,b,.815,.126,.446,.033,accM,ra,rb)}
/* knee pad and glovebox */
blister(.165,.618,.672,.112,.462,.020,hard,.04,.05);blister(-.618,-.165,.672,.112,.462,.018,hard,.05,.04);
cylX(.021,.01,satin,.462-.020+bow(.40),.690,.40);cylX(.0165,.012,gloss,.459-.020+bow(.40),.690,.40);
/* round vents: a ball with slats inside a bright ring */
function vent(z,y,r=.055,x=.412){const v=new T.Group();v.position.set(x+bow(z),y,z);v.rotation.y=Math.atan((bow(z+.01)-bow(z-.01))/.02);cab.add(v);x=y=z=0;cylX(r*1.10,.05,hard,x+.022,y,z,v,r*1.02);ringX(r*1.02,.0065,chrome,x-.004,y,z,v);const b=add(new T.SphereGeometry(r*.96,36,18),gloss,x+.012,y,z,v);b.scale.set(.30,1,1);
 for(let i=-2;i<=2;i++){const f=i/2.75,w=Math.sqrt(1-f*f)*r*1.7,o=add(rbox(.012,.0032,w,.0014),hard,x-.005+f*f*.016,y+f*r*.93,z,v);o.rotation.z=.12}add(rbox(.010,r*.95,.007,.003),hard,x-.012,y,z,v);cylX(r*.15,.008,satin,x-.018,y,z,v)}
for(const z of[.578,-.578])vent(z,.815,.050,.4075);for(const z of[.197,-.197])vent(z,.828,.056);
for(const s of[1,-1]){const c=add(new T.CylinderGeometry(.03,.03,.008,32),gloss,.62,.928,s*.45);const t=add(new T.TorusGeometry(.03,.0035,8,32),hard,.62,.932,s*.45);t.rotation.x=PI/2}
/* two round buttons beside the gauge; the passenger side one is the hazard switch */
for(const s of[1,-1]){cylX(.0165,.05,gloss,.417,.908,s*.153);ringX(.0165,.003,chrome,.3925,.908,s*.153)}
{const t=add(new T.CircleGeometry(.0095,3,PI/2),M('#e01818',{emissive:'#a00a0a',emissiveIntensity:.8}),.3915,.9065,.153);t.rotation.y=-PI/2}

/* gauge faces, drawn */
const A0=.75*PI,A1=2.25*PI,tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.55,envMapIntensity:.25,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.28})};
const cv0=n=>{const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d')]};
const plateFill=(g,x,y,r)=>{const q=g.createRadialGradient(x,y-r*.3,r*.1,x,y,r);q.addColorStop(0,'#c9ccca');q.addColorStop(1,'#a7aaa8');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const needle=(g,x,y,r,a,w)=>{g.strokeStyle='#f0641e';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x-Math.cos(a)*r*.12,y-Math.sin(a)*r*.12);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.stroke();g.fillStyle='#d8dadb';g.beginPath();g.arc(x,y,r*.17,0,7);g.fill();g.strokeStyle='#8d9092';g.lineWidth=2;g.stroke()};
function bigDial(max,step,sub,label,small,red){const[c,g]=cv0(512),o=256;g.fillStyle='#8a8d8c';g.fillRect(0,0,512,512);plateFill(g,o,o,250);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=g.strokeStyle='#17191a';
 if(red){g.strokeStyle='#c22a1c';g.lineWidth=13;g.beginPath();g.arc(o,o,233,lerp(A0,A1,red/max),A1);g.stroke();g.strokeStyle='#17191a'}
 for(let v=0;v<=max+1e-6;v+=step/sub){const a=lerp(A0,A1,v/max),mj=Math.abs(v/step-Math.round(v/step))<1e-6;g.lineWidth=mj?8:3;g.beginPath();g.moveTo(o+Math.cos(a)*(mj?204:220),o+Math.sin(a)*(mj?204:220));g.lineTo(o+Math.cos(a)*240,o+Math.sin(a)*240);g.stroke();
  if(mj){g.font=`700 ${max>20?34:44}px "Arial Narrow",Arial,sans-serif`;g.fillText(Math.round(v),o+Math.cos(a)*170,o+Math.sin(a)*170)}}
 /* warning lamps: a row that follows the scale */
 g.fillStyle='#26292b';for(let i=0;i<7;i++){const a=PI*1.5+(i-3)*.40;g.beginPath();g.arc(o+Math.cos(a)*112,o+Math.sin(a)*112,17,0,7);g.fill()}
 g.fillStyle='#17191a';g.font='700 22px Arial,sans-serif';g.fillText(label+(small?' '+small:''),o,o+72);
 g.beginPath();g.roundRect?g.roundRect(o-82,o+104,164,62,14):g.rect(o-82,o+104,164,62);g.fillStyle='#15140f';g.fill();g.strokeStyle='#5e6264';g.lineWidth=4;g.stroke();
 needle(g,o,o,198,lerp(A0,A1,.004),12);return tex(c)}
/* centre Chrono gauge: oil pressure over oil temperature in the large pale dial, coolant top right, fuel in the dark dial, lamps between */
function chronoDial(){const S=1024,[c,g]=cv0(S),q=g.createLinearGradient(0,0,S,S);q.addColorStop(0,'#c3c6c8');q.addColorStop(.5,'#9fa3a6');q.addColorStop(1,'#b6babc');g.fillStyle=q;g.fillRect(0,0,S,S);g.textAlign='center';g.textBaseline='middle';
 const disc=(x,y,r,f,rim)=>{g.fillStyle='rgba(0,0,0,.30)';g.beginPath();g.arc(x+4,y+8,r+14,0,7);g.fill();g.fillStyle=rim;g.beginPath();g.arc(x,y,r+12,0,7);g.fill();g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 const scale=(x,y,r,a,b,n,mj,L,col,f)=>{g.strokeStyle=g.fillStyle=col;for(let i=0;i<=n;i++){const t=lerp(a,b,i/n),m=i%mj==0;g.lineWidth=m?8:4;g.beginPath();g.moveTo(x+Math.cos(t)*r*(m?.84:.90),y+Math.sin(t)*r*(m?.84:.90));g.lineTo(x+Math.cos(t)*r*.97,y+Math.sin(t)*r*.97);g.stroke()}g.font=`700 ${f}px Arial,sans-serif`;L.forEach((s,i)=>{const t=lerp(a,b,i/(L.length-1));g.fillText(s,x+Math.cos(t)*r*.68,y+Math.sin(t)*r*.68)})};
 const ndl=(x,y,r,a,w,hub)=>{g.strokeStyle='#f0641e';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.stroke();g.fillStyle='#c9cccd';g.strokeStyle='#6f7375';g.lineWidth=3;g.beginPath();g.arc(x,y,hub,0,7);g.fill();g.stroke()};
 const pale='#dfe0da',x=372,y=508,r=296;disc(x,y,r,pale,'#7d8183');
 scale(x,y,r,-PI*.92,-PI*.08,10,2,['0','20','40','60','80','100'],'#17191a',38);scale(x,y,r,PI*.92,PI*.08,8,2,['150','200','250','',''],'#17191a',34);
 g.font='700 30px Arial,sans-serif';g.fillStyle='#17191a';g.fillText('PSI',x+82,y-62);g.fillText('°F',x+82,y+74);
 /* oil can */
 g.strokeStyle='#17191a';g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(x-164,y-20);g.lineTo(x-164,y+26);g.lineTo(x-84,y+26);g.lineTo(x-38,y-22);g.lineTo(x-92,y-4);g.lineTo(x-110,y-20);g.closePath();g.moveTo(x-137,y-20);g.lineTo(x-137,y-38);g.moveTo(x-154,y-38);g.lineTo(x-120,y-38);g.stroke();
 ndl(x+26,y-34,196,-PI*.64,13,32);ndl(x+26,y+38,186,PI*.70,13,32);
 const X=700,Y=246,R=138;disc(X,Y,R,pale,'#7d8183');scale(X,Y,R,PI*.85,PI*2.15,8,4,['C','','H'],'#17191a',36);
 g.strokeStyle='#17191a';g.lineWidth=6;g.beginPath();g.moveTo(X,Y+38);g.lineTo(X,Y+84);g.moveTo(X,Y+48);g.lineTo(X+18,Y+48);g.moveTo(X,Y+64);g.lineTo(X+18,Y+64);g.moveTo(X-34,Y+96);g.quadraticCurveTo(X-17,Y+82,X,Y+96);g.quadraticCurveTo(X+17,Y+110,X+34,Y+96);g.stroke();ndl(X,Y,104,-PI*.52,11,24);
 const u=690,v=752,w=206;disc(u,v,w,'#53585c','#8b8f92');scale(u,v,w,PI*.90,PI*2.10,8,2,['0','','½','','1'],'#eef0f0',46);g.fillStyle=g.strokeStyle='#eef0f0';g.fillRect(u-26,v+62,38,58);g.fillRect(u-34,v+118,54,9);g.lineWidth=7;g.beginPath();g.moveTo(u+12,v+82);g.lineTo(u+28,v+92);g.lineTo(u+28,v+112);g.stroke();g.fillStyle='#53585c';g.fillRect(u-17,v+70,20,18);ndl(u,v,158,PI*1.72,12,34);
 g.fillStyle='#1d2022';for(let i=0;i<4;i++)for(let j=0;j<3;j++){if(i==0&&j==0)continue;g.beginPath();g.arc(752+j*62-(i>2?8:0),408+i*56,21,0,7);if(!(i==3&&j==0))g.fill()}
 return tex(c)}
/* centre pod, sunk into the hood of the dash */
{const L=[[.126,.10],[.131,.03],[.1335,.004],[.130,-.004],[.1235,-.007],[.118,-.002],[.116,.008]].map(([r,x])=>new T.Vector2(r,x)),o=add(new T.LatheGeometry(L,72),satin,.380,.862,0);o.rotation.z=-PI/2;ringX(.1175,.0026,chrome,.376,.862,0);
 const f=add(new T.CircleGeometry(.1175,72),chronoDial(),.3835,.862,0);f.rotation.y=-PI/2}
/* rev counter and speedometer: two pods on the steering column, silver bezels on dark cups */
for(const[z,m]of[[-.4345,bigDial(8,1,2,'x1000','RPM',6.75)],[-.2855,bigDial(160,20,2,'MPH','',0)]]){const g=new T.Group();g.position.set(.352,.968,z);g.rotation.z=-.16;cab.add(g);
 const la=(P,m)=>{const o=add(new T.LatheGeometry(P.map(([r,x])=>new T.Vector2(r,x)),60),m,0,0,0,g);o.rotation.z=-PI/2;return o};
 la([[0,.066],[.030,.064],[.047,.055],[.058,.036],[.0635,.012],[.0645,.004]],hard);la([[.0640,.014],[.0700,.004],[.0725,-.008],[.0700,-.016],[.0650,-.019],[.0605,-.015],[.0588,-.004]],satin);ringX(.0592,.0014,chrome,-.0085,0,0,g);const f=add(new T.CircleGeometry(.0592,56),m,-.0045,0,0,g);f.rotation.y=-PI/2}
/* cowl that carries the pods on the column */
{const o=add(new T.SphereGeometry(1,40,24),hard,.385,.868,-.36);o.scale.set(.07,.056,.088);add(rbox(.05,.05,.12,.02),hard,.385,.915,-.36);const k=add(new T.CylinderGeometry(.0185,.021,.03,32),hard,.325,.842,-.268);k.rotation.z=PI/2;ringX(.0175,.003,chrome,.3095,.842,-.268);cylX(.013,.006,gloss,.311,.842,-.268);add(rbox(.002,.016,.0035,.0008),satin,.3075,.842,-.268)}

/* centre stack: CD radio, climate panel and toggle switches between two flat silver struts */
{const g=new T.Group();g.position.set(.436,.590,0);g.rotation.z=-.1;cab.add(g);const fx=-.054,btn=(y,z,w,h=.010)=>add(rbox(.005,h,w,.0018),soft,fx-.008,y,z,g);
 add(rbox(.1,.32,.205,.012),soft,0,0,0,g);
 add(rbox(.012,.066,.190,.005),gloss,fx,.112,0,g);add(rbox(.004,.0055,.128,.0015),hard,fx-.0065,.134,0,g);add(rbox(.004,.018,.092,.002),M('#16324a',{emissive:'#2d6a96',emissiveIntensity:.55}),fx-.006,.116,.006,g);
 for(const s of[1,-1]){cylX(.0105,.014,satin,fx-.012,.112,s*.080,g);btn(.134,s*.080,.022,.008)}for(let i=0;i<6;i++)btn(.091,-.0625+i*.025,.020);
 add(rbox(.012,.088,.190,.006),gloss,fx,.026,0,g);cylX(.0245,.012,hard,fx-.010,.028,0,g);ringX(.0235,.0022,satin,fx-.0165,.028,0,g);cylX(.016,.014,soft,fx-.013,.028,0,g);
 for(const s of[1,-1])for(let i=0;i<3;i++)for(let j=0;j<2;j++)btn(.054-i*.026,s*(.046+j*.028),.023,.017);
 add(rbox(.012,.046,.196,.006),hard,fx,-.052,0,g);
 for(let i=0;i<6;i++){const z=-.080+i*.032,t=add(rbox(.030,.017,.0175,.006),gloss,fx-.018,-.054,z,g);t.rotation.z=.38;const h=add(new T.TorusGeometry(.0145,.0021,8,20,PI),chrome,fx-.004,-.052,z+.016,g);if(i<5)h.rotation.set(-PI/2,0,PI/2);else h.visible=false}
 add(rbox(.016,.05,.150,.01),hard,fx+.006,-.115,0,g)}
/* posts beside the radio and climate panel: flat faced, deep front to back, wider where they land on the tunnel.
   rows: [x of the face, y, z, half width, depth] */
for(const s of[1,-1]){const R=[[.436,.795,.1290,.0210,.030],[.411,.758,.1290,.0215,.036],[.388,.715,.1285,.0215,.040],[.374,.66,.1275,.0215,.046],[.360,.58,.127,.0220,.052],[.344,.50,.127,.0240,.060],[.326,.435,.128,.0275,.072],[.312,.375,.129,.0315,.084],[.306,.312,.130,.0335,.090]],n=56,K=44,pos=[],id=[];
 for(let i=0;i<=n;i++){const[x,y,z,w,d]=spline(R,i/n);for(let k=0;k<K;k++){const t=k/K*2*PI,c=Math.cos(t),q=Math.sin(t),u=Math.sign(c)*Math.abs(c)**.42,v=Math.sign(q)*Math.abs(q)**.42;pos.push(x+d/2-v*d/2+.0035*u*u*(v>0?1:0),y,s*z+u*w)}}
 for(let i=0;i<n;i++)for(let k=0;k<K;k++){const a=i*K+k,b=i*K+(k+1)%K;id.push(a,a+K,b,b,a+K,b+K)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();const m=satin.clone();m.side=T.DoubleSide;add(g,m,0,0,0);
 for(const[y,x]of[[.425,.362]]){const c=add(new T.CylinderGeometry(.0165,.0165,.008,36),gloss,x,y,s*.1575);c.rotation.x=PI/2;const t=add(new T.TorusGeometry(.0165,.0022,10,36),chrome,x,y,s*.1610)}}

use('console');
add(rbox(.44,.2,.2,.03),soft,.62,.43,0);
/* console: cupholders, six-speed shifter, handbrake */
add(rbox(1.0,.1,.2,.03),soft,-.06,.355,0);add(rbox(.42,.03,.215,.014),hard,.14,.405,0);
for(const s of[1,-1]){add(new T.CylinderGeometry(.04,.034,.02,36),soft,.262,.415,s*.05);const t=add(new T.TorusGeometry(.041,.005,10,40),satin,.262,.424,s*.05);t.rotation.x=PI/2}
{const g=new T.Group();g.position.set(.125,.42,0);cab.add(g);const t=add(new T.TorusGeometry(.066,.0085,14,48),satin,0,.006,0,g);t.rotation.x=PI/2;
 const b=[[.06,0],[.052,.014],[.055,.022],[.042,.034],[.044,.042],[.029,.056],[.03,.063],[.017,.08],[.012,.092]].map(p=>new T.Vector2(...p));add(new T.LatheGeometry(b,36),hide,0,0,0,g);
 const st=new T.Group();st.rotation.z=.1;g.add(st);add(new T.CylinderGeometry(.006,.007,.08,16),chrome,0,.115,0,st);
 const kn=[[.0,-.028],[.012,-.027],[.017,-.018],[.0245,.002],[.0262,.014],[.0235,.026],[.0,.0285]].map(p=>new T.Vector2(...p));add(new T.LatheGeometry(kn,40),hide,0,.178,0,st);
 const r=add(new T.TorusGeometry(.0225,.0028,10,36),chrome,0,.2045,0,st);r.rotation.x=PI/2;
 const[c,q]=cv0(256);q.fillStyle='#d5d7d8';q.fillRect(0,0,256,256);q.strokeStyle=q.fillStyle='#17191a';q.lineWidth=7;q.font='700 40px Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';
 const X=[62,106,150,194];q.beginPath();q.moveTo(X[0],128);q.lineTo(X[3],128);for(let i=0;i<4;i++){q.moveTo(X[i],i?88:88);q.lineTo(X[i],i?168:128)}q.stroke();[['R',0,62],['1',1,62],['3',2,62],['5',3,62],['2',1,196],['4',2,196],['6',3,196]].forEach(([s,i,y])=>q.fillText(s,X[i],y));
 const f=add(new T.CircleGeometry(.0205,36),tex(c),0,.2068,0,st);f.rotation.set(-PI/2,0,-PI/2)}
{const g=new T.Group();g.position.set(-.25,.42,.035);g.rotation.z=.2;cab.add(g);add(rbox(.12,.05,.06,.02),hide,.02,0,0,g);const l=add(new T.CylinderGeometry(.0165,.02,.19,24),hide,.15,.02,0,g);l.rotation.z=-PI/2;
 cylX(.0175,.03,satin,.255,.02,0,g);cylX(.007,.02,chrome,.278,.02,0,g)}

use('dash');
/* alloy pedals: clutch, brake, accelerator */
for(const[z,w,h]of[[-.47,.062,.07],[-.385,.066,.07],[-.292,.05,.125]]){const g=new T.Group();g.position.set(.585,.445-(h>.1?.015:0),z);g.rotation.z=-.5;cab.add(g);add(rbox(.012,h,w,.005),satin,0,0,0,g);
 for(let i=0;i<(h>.1?6:4);i++)add(rbox(.006,.007,w*.72,.002),soft,-.008,-h/2+.015+i*(h-.03)/((h>.1?6:4)-1),0,g);const a=add(rbox(.012,.2,.014,.004),hard,.02,.12,0,g);a.rotation.z=.15}
add(rbox(.012,.16,.07,.005),soft,.6,.43,-.57).rotation.z=-.5;

use('wheel');
/* steering wheel: leather rim with thumb grips, black centre pad, two grey side spokes with round button pods, one wide silver spoke below */
const sw=new T.Group();sw.position.set(.205,.868,-.36);sw.rotation.z=-.36;cab.add(sw);
{const n=150,K=22,pos=[],id=[];for(let i=0;i<n;i++){const a=i/n*2*PI,cz=Math.cos(a),sy=Math.sin(a),grip=Math.exp(-(((Math.abs(Math.atan2(sy,Math.abs(cz)))-.62)/.17)**2))*(sy>0?1:0),r=.0158+.0032*grip,R=.182-.0016*grip;
  for(let k=0;k<K;k++){const t=k/K*2*PI,q=R+Math.cos(t)*r;pos.push(Math.sin(t)*r*1.06,sy*q,cz*q)}}
 for(let i=0;i<n;i++)for(let k=0;k<K;k++){const a=i*K+k,b=i*K+(k+1)%K,c=((i+1)%n)*K+k,d=((i+1)%n)*K+(k+1)%K;id.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();add(g,hide,0,0,0,sw)}
/* domed plate from an outline of [z, y] points; x is the rim depth and h the height of the dome toward the driver */
function plate(L,x,h,m,q=4,back=.012){const C=new T.CatmullRomCurve3(L.map(([z,y])=>new V3(0,y,z)),true,'centripetal').getSpacedPoints(120).slice(0,120),c=C.reduce((a,p)=>a.add(p),new V3()).multiplyScalar(1/120),S=[0,.15,.3,.45,.6,.72,.82,.9,.95,.98,1],pos=[],id=[],n=120;
 for(const t of S)for(const p of C)pos.push(x-h*Math.sqrt(Math.max(0,1-t**q)),c.y+(p.y-c.y)*t,c.z+(p.z-c.z)*t);for(const p of C)pos.push(x+back,p.y,p.z);
 for(let i=0;i<S.length;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;id.push(a,b,a+n,b,b+n,a+n)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();const k=m.clone();k.side=T.DoubleSide;return add(g,k,0,0,0,sw)}
{const mir=L=>[...L,...L.slice().reverse().filter(([z])=>z>1e-6).map(([z,y])=>[-z,y])],flip=(L,s)=>L.map(([z,y])=>[z*s,y]);
 plate(mir([[0,.067],[.030,.0655],[.055,.055],[.067,.032],[.066,.004],[.058,-.024],[.046,-.047],[.028,-.061],[0,-.066]]),-.006,.028,soft,5,.03);
 {const o=add(new T.CylinderGeometry(.0225,.0225,.004,44),gloss,-.0345,.012,0,sw);o.rotation.z=PI/2;ringX(.0225,.0018,satin,-.0365,.012,0,sw)}
 for(const s of[1,-1]){plate(flip([[.045,.044],[.075,.041],[.110,.034],[.145,.031],[.170,.037],[.176,.020],[.178,-.004],[.172,-.030],[.152,-.026],[.125,-.030],[.090,-.040],[.050,-.044]],s),.004,.013,hard,6,.010);
  const P=[];for(let i=0;i<28;i++){const a=i/28*2*PI;P.push([s*.111+Math.cos(a)*.0245,.002+Math.sin(a)*.0245])}plate(P,-.0075,.0085,satin,5,.006);ringX(.0250,.0016,gloss,-.0078,.002,s*.111,sw);
  add(rbox(.0022,.0012,.036,.0004),gloss,-.0158,.002,s*.111,sw);for(const y of[.012,-.008])add(rbox(.0026,.0036,.010,.001),gloss,-.0152,y,s*.111,sw)}
 plate(mir([[0,-.050],[.031,-.052],[.0315,-.080],[.0275,-.115],[.0275,-.145],[.034,-.174],[0,-.177]]),.002,.012,satin,6,.012);
 cylX(.040,.15,soft,.088,0,0,sw,.050);
 for(const s of[1,-1]){tube([[.060,.004,s*.03],[.055,.016,s*.09],[.050,.024,s*.150]],.0075,hard,sw,14);const e=add(new T.CylinderGeometry(.0115,.0095,.05,20),hard,.049,.025,s*.166,sw);e.rotation.x=PI/2;const k=add(new T.CylinderGeometry(.0125,.0125,.005,20),satin,.049,.025,s*.146,sw);k.rotation.x=PI/2}}

use('seats');
/* sport seats: brown inserts, black bolsters */
function seat(z){const o=z>0?1:-1;
 cushion([[.215,.352,.205,.10,0,0],[.212,.41,.23,.12,.004,.004],[.178,.462,.243,.135,.016,.008],[.09,.484,.253,.14,.036,.006],[-.03,.472,.258,.14,.056,.002],[-.15,.450,.253,.14,.054,.001],[-.265,.440,.235,.13,.03,.001]],z,mBase,{end:.04});
 cushion([[-.256,.405,.19,.12,.02,0],[-.278,.49,.230,.13,.052,.003],[-.303,.58,.253,.135,.070,.004],[-.328,.67,.257,.135,.072,.005],[-.352,.76,.243,.13,.054,.006],[-.375,.845,.221,.125,.028,.008],[-.396,.925,.192,.115,.010,.01],[-.413,.985,.158,.10,.003,.008],[-.422,1.022,.122,.085,0,.004]],z,mBack,{end:.05});
 cushion([[-.402,1.038,.092,.062,0,.002],[-.405,1.066,.114,.086,0,.008],[-.416,1.112,.115,.092,0,.012],[-.434,1.162,.098,.084,0,.012],[-.450,1.202,.064,.058,0,.004]],z,mHead,{roll:.42,end:.035,m:34,K:30});
 for(const k of[.045,-.045])add(new T.CylinderGeometry(.0065,.0065,.07,12),chrome,-.448,1.03,z+k);
 /* frame: skirt, recline hinge, knob, height lever and the loop you pull to slide the seat */
 const skirt=shape(q=>{q.moveTo(.17,.365);q.quadraticCurveTo(.19,.40,.17,.43);q.quadraticCurveTo(0,.425,-.16,.405);q.quadraticCurveTo(-.27,.40,-.31,.45);q.quadraticCurveTo(-.345,.43,-.33,.37);q.quadraticCurveTo(-.30,.325,-.2,.325);q.lineTo(.09,.325);q.quadraticCurveTo(.15,.33,.17,.365)});
 for(const k of[1,-1]){const g=new T.ExtrudeGeometry(skirt,{depth:.012,bevelEnabled:true,bevelThickness:.007,bevelSize:.007,bevelSegments:4,curveSegments:24});add(g,hard,0,0,z+k*.238-.006);
  const d=(r,l,m,x,y,zz)=>{const c=add(new T.CylinderGeometry(r,r*1.06,l,40),m,x,y,z+k*zz);c.rotation.x=k*PI/2;return c};d(.044,.02,hard,-.292,.428,.262);d(.030,.008,soft,-.292,.428,.275);
  if(k==o){d(.026,.024,soft,-.318,.545,.262);const lv=add(rbox(.15,.024,.016,.007),soft,.05,.372,z+k*.262);lv.rotation.z=.08}
  add(rbox(.50,.022,.034,.004),gloss,-.05,.327,z+k*.185);add(rbox(.40,.016,.02,.003),satin,-.05,.342,z+k*.185)}
 add(rbox(.40,.05,.40,.02),hard,-.06,.365,z);
 {const t=add(new T.TorusGeometry(.026,.0075,12,32),soft,.262,.345,z+o*.10);t.rotation.x=PI/2-.35;t.scale.set(.8,1.25,1);tube([[.12,.35,z+o*.10],[.2,.34,z+o*.10],[.241,.345,z+o*.10]],.006,gloss,cab,10)}
 {const b=add(rbox(.026,.075,.018,.006),hard,-.235,.475,z-o*.262);b.rotation.z=.25;const r=add(rbox(.022,.012,.014,.003),M('#c4161c',{roughness:.4}),-.244,.516,z-o*.262);r.rotation.z=.25}}
seat(-.385);seat(.385);
use('rear');
/* rear bench: one cushion with an oval tray in the middle, and a split backrest */
cushion([[-.690,.345,.490,.10,0,0],[-.692,.415,.503,.12,0,.002],[-.735,.480,.500,.125,0,.004],[-.86,.474,.495,.115,0,.002],[-.97,.457,.488,.066,0,.002],[-1.055,.454,.481,.058,0,0],[-1.088,.495,.476,.040,0,0],[-1.097,.550,.472,.034,0,0]],0,mBench,{roll:.05,K:72,dish:.006,end:.04});
{const d=add(new T.SphereGeometry(1,36,18),soft,-.915,.476,0);d.scale.set(.105,.008,.040);const t=add(new T.TorusGeometry(.034,.004,10,36),hide,-.955,.482,0);t.rotation.x=PI/2;add(new T.CylinderGeometry(.032,.032,.004,30),gloss,-.955,.482,0)}
for(const z of[-.375,-.12,.12,.375]){const b=add(rbox(.012,.052,.036,.005),gloss,-1.088,.522,z);b.rotation.z=.2}
for(const z of[-.243,.243]){cushion([[-1.100,.515,.234,.09,0,.002],[-1.122,.60,.239,.10,0,.006],[-1.154,.71,.239,.10,0,.006],[-1.190,.83,.236,.095,0,.006],[-1.213,.905,.226,.08,0,.004],[-1.222,.938,.205,.065,0,0]],z,mRear,{roll:.13,end:.035,flip:z<0?1:-1});
 cushion([[-1.218,.952,.088,.045,0,0],[-1.219,.970,.108,.068,0,.004],[-1.226,.998,.108,.072,0,.005],[-1.240,1.026,.088,.05,0,.002]],z,mHead,{roll:.35,end:.022,m:28,K:28});for(const k of[.05,-.05])add(new T.CylinderGeometry(.006,.006,.05,12),chrome,-1.245,.95,z+k)}
{const b=add(rbox(.02,.45,.984,.009),carpet,-1.272,.735,0);b.rotation.z=.26}
use('trim');
/* rear side trims, belts, mirror and visors */
/* one moulded panel per side, from the door opening past the seats into the boot: knee panel, arm shelf, then up to the glass.
   Every row is [z, y] at the seats and in the boot; it stays inside the wheel housing and clear of the cushions. */
{const A=[[.512,.330],[.512,.45],[.513,.58],[.515,.69],[.522,.728],[.542,.748],[.585,.753],[.618,.762],[.637,.795],[.650,.86],[.664,.925]],B=[[.472,.532],[.472,.56],[.472,.595],[.475,.622],[.487,.636],[.508,.643],[.527,.656],[.536,.70],[.5375,.78],[.541,.83],[.560,.880]],ss=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
 const X=[-1.2619,-1.265,-1.268,-1.271,-1.2745];for(let i=0;i<=64;i++)X.push(-.535-.965*i/64);X.sort((a,b)=>b-a);const lim=y=>y<.7?-1.488:y<.8?lerp(-1.488,-1.458,(y-.7)/.1):lerp(-1.458,-1.392,(y-.8)/.1),m=soft.clone();m.side=T.DoubleSide;
 for(const s of[1,-1]){const pos=[],id=[],N=44;for(const x of X){const b=ss((-1.262-x)/.012),f=1-ss((-.535-x)/.055),g=Math.max(0,(-.62-x)/.56);for(let j=0;j<=N;j++){const p=spline(A,j/N),q=spline(B,j/N);let z=lerp(p[0]-.030*g*ss((p[1]-.76)/.16),q[0],b),y=lerp(p[1]+.012*g*ss((p[1]-.76)/.16)+.030*ss((-.90-x)/.14)*ss((p[1]-.695)/.035)*(1-.6*ss((p[1]-.80)/.1)),q[1],b);z=lerp(z,Math.max(z,.700),f);pos.push(Math.max(x,lim(y)),y,s*z)}}
  for(let i=0;i<X.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;id.push(a,b,c,b,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();add(g,m,0,0,0);
  add(rbox(.30,.040,.098,.018),hide,-.765,.760,s*.560);const c=add(new T.CylinderGeometry(.058,.058,.006,44),gloss,-.665,.585,s*.5115);c.rotation.x=PI/2;add(new T.TorusGeometry(.058,.0045,12,48),hard,-.665,.585,s*.5085);for(let i=1;i<4;i++)add(new T.TorusGeometry(.0145*i,.0016,8,40),hard,-.665,.585,s*.5082)}}
for(const s of[1,-1]){ const a=new V3(-.47,1.12,s*.625),b=new V3(-.33,.38,s*.655),o=add(new T.BoxGeometry(.045,a.distanceTo(b),.0025),hard,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.rotation.set(0,0,Math.atan2(a.x-b.x,a.y-b.y)*-1);o.rotation.x=Math.atan2(a.z-b.z,a.y-b.y);
 add(rbox(.05,.03,.02,.008),hard,-.47,1.12,s*.63);add(rbox(.15,.016,.34,.007),soft,.3,1.318,s*.33)}
add(rbox(.028,.056,.2,.012),hard,.45,1.232,0);add(rbox(.003,.042,.182,.001),M('#aeb8c0',{metalness:1,roughness:.08}),.4345,1.232,0);tube([[.465,1.24,0],[.49,1.27,0],[.5,1.3,0]],.007,hard,cab,8);

use('trim');
/* door cards, hung on the doors once the model is in. s is 1 on the driver's side; the cabin is toward +z*s */
function card(g,s){const y0=g.position.y,Y=y=>y-y0,A=(ge,m,x,y,z)=>add(ge,m,x,Y(y),s*z,g);
 const side=(sh,d,m,z,b=.006)=>{const ge=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:48}),o=add(ge,m,0,-y0,0,g);if(s<0){ge.scale(1,1,-1);const ix=ge.index;if(!ix){const p=ge.attributes.position,n=ge.attributes.normal;for(let i=0;i<p.count;i+=3)for(const at of[p,n])for(let k=0;k<3;k++){const t=at.array[(i+1)*3+k];at.array[(i+1)*3+k]=at.array[(i+2)*3+k];at.array[(i+2)*3+k]=t}}}o.position.z=s*z;return o};
 side(shape(q=>{q.moveTo(-.07,.35);q.lineTo(-1.08,.35);q.quadraticCurveTo(-1.17,.35,-1.17,.45);q.lineTo(-1.17,.88);q.lineTo(-.07,.88);q.closePath()}),.012,soft,.07);
 A(rbox(1.09,.075,.075,.03),hide,-.625,.882,.122);
 const oval=(p,cx,cy,a,b,rev)=>{for(let i=0;i<=72;i++){const t=(rev?-1:1)*i/72*2*PI,c=Math.cos(t),k=Math.sin(t),x=cx+a*Math.sign(c)*Math.pow(Math.abs(c),.86),y=cy+b*Math.sign(k)*Math.pow(Math.abs(k),.86);i?p.lineTo(x,y):p.moveTo(x,y)}};
 const cx=-.735,ring=shape(q=>oval(q,cx,.645,.36,.168)),hole=new T.Path();oval(hole,cx-.004,.65,.292,.112,true);ring.holes.push(hole);side(ring,.018,accM,.099,.009);
 side(shape(q=>oval(q,cx,.65,.3,.12)),.002,hard,.0905,.0008);
 const Tb=(pts,r,m)=>tube(pts.map(([x,y,z])=>[x,Y(y),s*z]),r,m,g,18);
 Tb([[-.425,.6,.108],[-.47,.6,.135],[-.6,.6,.142],[-.73,.6,.14]],.016,satin);Tb([[-.555,.772,.112],[-.57,.7,.128],[-.585,.612,.14]],.0135,satin);
 A(rbox(.27,.052,.07,.024),hide,-.86,.603,.135);A(rbox(.075,.02,.016,.007),satin,-.44,.745,.108);
 const cy=(r,l,m,x,y,z)=>{const o=A(new T.CylinderGeometry(r,r,l,48),m,x,y,z);o.rotation.x=PI/2;return o},to=(r,w,m,x,y,z)=>A(new T.TorusGeometry(r,w,12,48),m,x,y,z);
 cy(.07,.012,gloss,-.285,.455,.096);to(.071,.008,satin,-.285,.455,.1);for(let i=1;i<4;i++)to(.017*i,.0022,hard,-.285,.455,.103);
 cy(.028,.012,gloss,-.3,.795,.098);to(.028,.0055,satin,-.3,.795,.103);
 A(rbox(.6,.075,.05,.022),hard,-.73,.405,.108)}


use('trim');
/* footwells: carpet up to the bulkhead, side panels and sill plates */
for(const s of[1,-1]){const a=add(rbox(.27,.014,.50,.005),carpet,.70,.337,s*.365);a.rotation.z=.69;const b=add(rbox(.19,.014,.50,.005),carpet,.838,.492,s*.365);b.rotation.z=1.03;add(rbox(.26,.52,.018,.008),soft,.765,.60,s*.622);add(rbox(.12,.60,.10,.012),soft,.832,.575,s*.660);add(rbox(1.12,.012,.05,.005),satin,.08,.306,s*.668)}
/* boot floor over the battery */
add(rbox(.34,.02,.98,.006),carpet,-1.43,.525,0);
const doors=[new T.Group(),new T.Group()];
return{groups,cards(pl,pr){doors[0].position.set(...pl);doors[1].position.set(...pr);card(doors[0],1);card(doors[1],-1);return doors}};
}
