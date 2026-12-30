// Corrections that turn the base engine model into a 2005 Cooper S with the factory limited-slip differential.
// Engine axes, mm: x toward the passenger side (belt end), y forward, z up, crank at the origin.
// Tooth counts were worked out from the published overall ratios: 12.789, 7.793, 5.651, 4.615, 3.828, 3.126, reverse 11.944.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Bin,toCreased,toE,X0,Y0,Z0} from './kit.js';
const PI=Math.PI,sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const flo=(a,n)=>{const o=new Float32Array(n*3);for(let i=0;i<n;i++){o[i*3]=a.getX(i);o[i*3+1]=a.getY(i);o[i*3+2]=a.getZ(i)}return new T.BufferAttribute(o,3)};
const white=g=>{{const n=g.attributes.position.count;for(const k of['position','normal'])g.setAttribute(k,flo(g.attributes[k],n))}g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.93),3));for(const a in g.attributes)if(!['position','normal','color'].includes(a))g.deleteAttribute(a);return g};
const join=L=>{L=L.map(g=>white(g.index?g.toNonIndexed():g));const g=mergeGeometries(L);g.setIndex([...Array(g.attributes.position.count).keys()]);g.computeBoundingSphere();return g};
// turned solid about x: [radius, x] points, closed
const outward=g=>{const p=g.attributes.position.array;let v=0;for(let i=0;i<p.length;i+=9)v+=p[i]*(p[i+4]*p[i+8]-p[i+5]*p[i+7])-p[i+1]*(p[i+3]*p[i+8]-p[i+5]*p[i+6])+p[i+2]*(p[i+3]*p[i+7]-p[i+4]*p[i+6]);if(v<0)for(let i=0;i<p.length;i+=9)for(let t=0;t<3;t++){const q=p[i+3+t];p[i+3+t]=p[i+6+t];p[i+6+t]=q}return g};
const turn=(P,n=52)=>{const g=new T.LatheGeometry([...P,P[0]].map(([r,x])=>new T.Vector2(Math.max(r,1e-3),x)),n).toNonIndexed();g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(1,0,0),new T.Vector3(0,0,-1)));const c=g.clone();c.deleteAttribute('normal');c.deleteAttribute('uv');return toCreased(outward(c),.6)};
// helical rim: n teeth, pitch radius rp, inner radius ri, from xa to xb; a tooth is centred on +y at mid width
function rim(n,rp,ri,xa,xb,hand,beta=.42){const m=2*rp/n,ra=rp+m*.95,rf=rp-m*1.2,pt=2*PI/n,sh=[[rf,-.5],[rf,-.335],[rp-m*.55,-.30],[rp,-.25],[rp+m*.5,-.18],[ra,-.10],[ra,.10],[rp+m*.5,.18],[rp,.25],[rp-m*.55,.30],[rf,.335]],k=sh.length,S=5,P=[],tw=x=>hand*Math.tan(beta)*(x-(xa+xb)/2)/rp;
  const pt3=(i,j,x)=>{const[r,f]=sh[j%k],a=((i+(j>=k?1:0))+f)*pt+tw(x);return[x,r*Math.cos(a),r*Math.sin(a)]},inn=(i,j,x)=>{const a=((i+(j>=k?1:0))+sh[j%k][1])*pt+tw(x);return[x,ri*Math.cos(a),ri*Math.sin(a)]};
  const q=(a,b,c,d)=>P.push(...a,...b,...c,...a,...c,...d);
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){for(let s=0;s<S;s++){const x0=xa+(xb-xa)*s/S,x1=xa+(xb-xa)*(s+1)/S;q(pt3(i,j,x0),pt3(i,j+1,x0),pt3(i,j+1,x1),pt3(i,j,x1))}
    q(inn(i,j,xa),inn(i,j+1,xa),pt3(i,j+1,xa),pt3(i,j,xa));q(inn(i,j,xb),pt3(i,j,xb),pt3(i,j+1,xb),inn(i,j+1,xb));q(inn(i,j,xa),inn(i,j,xb),inn(i,j+1,xb),inn(i,j+1,xa))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  return toCreased(outward(g),.55)}
// gear wheel with web, hub and dog ring; dir says on which side the synchroniser sits
const wheel=(n,rp,xa,xb,hand,dir)=>{const d=dir>0?xb:xa,o=dir>0?xa:xb,w=xb-xa,r1=rp*(1-2.4/n)-4;return join([rim(n,rp,r1,xa,xb,hand),turn([[19.2,o],[r1+.2,o],[r1+.2,o+dir*w*.28],[31,o+dir*w*.28],[31,o+dir*w*.2],[19.2,o+dir*w*.2]]),turn([[19.2,o+dir*w*.2],[r1+.2,o+dir*w*.28],[r1+.2,o+dir*w*.72],[19.2,o+dir*w*.8]]),turn([[19.2,o+dir*w*.8],[30,o+dir*w*.72],[30,d+dir*3],[33,d+dir*3],[33,d+dir*.2],[33,d-dir*0],[27,d+dir*3.2],[27,d+dir*5],[19.2,d+dir*5]])])};

const mirrorX=g=>{const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=3){p[i]=-p[i];n[i]=-n[i]}const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.computeBoundingSphere()};
const warp=(g,f)=>{if(!g)return;const p=g.attributes.position.array;for(let i=0;i<p.length;i+=3){const[a,b,c]=f(p[i],p[i+1],p[i+2]);p[i]=a;p[i+1]=b;p[i+2]=c}g.computeBoundingSphere()};
const keep=(g,f)=>{const p=g.attributes.position.array,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]];if(t.every(v=>f(p[v*3],p[v*3+1],p[v*3+2])))o.push(...t)}g.setIndex(o);return g};
// hollow casting swept along rows of [x, y, z, half width across the car's length, half thickness]
const loft=(P,t)=>{const n=P.length-1,f=Math.min(n-1e-6,Math.max(0,t*n)),i=f|0,u=f-i,q=k=>P[Math.min(n,Math.max(0,k))],a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u**3))};
function shell(P,t0,t1,n,go,gi,ex=3,ref=new T.Vector3(0,1,0)){const K=36,pos=[],row=(t,g)=>{const a=loft(P,t),b=loft(P,Math.min(1,t+.004)),c=loft(P,Math.max(0,t-.004)),T3=new T.Vector3(b[0]-c[0],b[1]-c[1],b[2]-c[2]).normalize(),N=new T.Vector3().crossVectors(T3,ref).normalize(),W=new T.Vector3().crossVectors(N,T3),o=[];
    for(let k=0;k<K;k++){const w=k/K*2*PI,cs=Math.cos(w),sn=Math.sin(w),u=Math.sign(cs)*Math.abs(cs)**(2/ex)*(a[3]+g),v=Math.sign(sn)*Math.abs(sn)**(2/ex)*(a[4]+g);o.push([a[0]+W.x*u+N.x*v,a[1]+W.y*u+N.y*v,a[2]+W.z*u+N.z*v])}return o};
  const q=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d),O=[],I=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;O.push(row(t,go));I.push(row(t,gi))}
  for(let i=0;i<n;i++)for(let k=0;k<K;k++){const j=(k+1)%K;q(O[i][k],O[i+1][k],O[i+1][j],O[i][j]);q(I[i][k],I[i][j],I[i+1][j],I[i+1][k])}
  for(let k=0;k<K;k++){const j=(k+1)%K;q(O[0][k],O[0][j],I[0][j],I[0][k]);q(O[n][k],I[n][k],I[n][j],O[n][j])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));return toCreased(outward(g),.7)}
const ribbed=(P,n,ts,w=.011)=>join([shell(P,0,1,n,0,-4),...ts.map(t=>shell(P,Math.max(0,t-w),Math.min(1,t+w),2,3.6,-1))]);
const tankX=x=>x+28*sm((x+215)/96),resX=31,psX=(x,z)=>x+resX*sm((z-20)/230);

export function rebuild(K,geo,mods){
  const G=K.g,O1=G.S1.slice(),O2=G.S2.slice();
  /* gearbox: 2005 tooth counts, and shaft centres placed so that every pair really meshes, reverse included */
  Object.assign(G,{NR:89,NP1:31,NP2:21,NREV:31});G.GEARS[1]=[11,49,1];G.GEARS[2]=[21,57,1];
  const D=Math.hypot(...G.DF),ad=Math.atan2(G.DF[1],G.DF[0]),C=80,want=C*2/60*(49+31)/2,ang=d=>Math.acos((C*C+D*D-d*d)/(2*C*D));
  let lo=78,hi=98;for(let i=0;i<50;i++){const r=(lo+hi)/2,a=ang(r*120/89)+ang(r*110/89);2*C*Math.sin(a/2)>want?hi=r:lo=r}
  const rr=(lo+hi)/2,s1=ad+ang(rr*120/89),s2=ad-ang(rr*110/89),pos=a=>[C*Math.cos(a),C*Math.sin(a)];
  const lower=pos(s1)[1]<pos(s2)[1];G.S1=pos(lower?s1:ad-ang(rr*120/89));G.S2=pos(lower?s2:ad+ang(rr*110/89));
  const m1=C*2/60,m2=C*2/78,mf=2*rr/89,d1=[G.S1[0]-O1[0],G.S1[1]-O1[1]],d2=[G.S2[0]-O2[0],G.S2[1]-O2[1]];
  geo.input_shaft=join([keep(geo.input_shaft,x=>x<-397.5).toNonIndexed(),turn([[0,-399],[16.9,-399],[15,-396],[15,-358],[12.4,-356],[12.4,-300],[11.5,-275],[8,-262],[8,-236],[0,-236]]),rim(21,m2*10.5,14.6,-391,-375,1),rim(11,m1*5.5,8,-352,-334,1)]);
  const shaft=(...r)=>turn([[0,-468],[15,-468],[15,-456],[19,-456],[19,-330],[16.6,-329],[16.6,-292],[0,-292]]);
  geo.lay1=join([shaft(),rim(31,mf*15.5,15,-325,-299,1)]);geo.lay2=join([shaft(),rim(21,mf*10.5,13,-325,-299,1)]);
  geo.wheel1=wheel(49,m1*24.5,-352,-334,-1,-1);geo.rev=wheel(31,m1*15.5,-352,-334,1,-1);geo.wheel2=wheel(57,m2*28.5,-391,-375,-1,1);
  geo.dring=join([rim(89,rr,rr-7.5,-325,-299,-1),turn([[64,-322],[rr-7.3,-322],[rr-7.3,-302],[64,-302]],90),...Array.from({length:10},(_,i)=>{const g=new T.CylinderGeometry(4.6,4.6,5,6);g.rotateZ(PI/2);const a=i/10*2*PI;g.translate(-299.5,Math.cos(a)*70.5,Math.sin(a)*70.5);return g})]);
  for(const f of['fork_12','fork_56'])geo[f].translate(0,...d1);for(const f of['fork_34','fork_r'])geo[f].translate(0,...d2);
  warp(geo.rails,(x,y,z)=>y<0?[x,y+d2[0],z+d2[1]]:[x,y+d1[0],z+d1[1]]);
  const ctr=[[0,0,[0,0]],[...O1,d1],[...O2,d2],[...G.DF,[0,0]]];
  warp(geo.bearings,(x,y,z)=>{const c=ctr.reduce((a,b)=>Math.hypot(y-b[0],z-b[1])<Math.hypot(y-a[0],z-a[1])?b:a);return[x,y+c[2][0],z+c[2][1]]});
  /* GKN cone-type limited-slip: a lined cone behind each side gear, held apart by springs */
  geo.lsd_cone=join([turn([[33,6],[45,3],[41,30],[29,33]]),...Array.from({length:9},(_,i)=>{const g=new T.BoxGeometry(24,2.2,3);g.translate(16,44.2,0);g.rotateX(i/9*2*PI);return g})]);
  geo.lsd_seat=turn([[45.8,2],[53,2],[53,31],[41.8,31]]);
  geo.lsd_spring=join(Array.from({length:4},(_,i)=>{const c=new T.CatmullRomCurve3(Array.from({length:61},(_,j)=>{const t=j/60,a=t*2*PI*5;return new T.Vector3(-13+26*t,Math.cos(a)*4.2,Math.sin(a)*4.2)})),g=new T.TubeGeometry(c,90,.9,6);const q=(i+.5)*PI/2;g.translate(0,Math.cos(q)*21,Math.sin(q)*21);return g}));

  /* charge air, as in the workshop photos. The outlet lies flat on the supercharger, wraps round past the belt end and enters
     the end of the intercooler sideways through an upright rubber boot; the driver end does the same, down into the manifold.
     The intercooler sits over the middle of the car, so it is well to the driver side of the engine's own centre. */
  {const C=[[22,165,207,46,15],[80,160,209,50,18],[150,150,212,54,22],[206,138,232,58,26],[238,126,286,62,29],[234,118,352,68,29],[206,115,396,74,27],[165,115,406,78,25]],
    J=[[-236,117,405,76,25],[-268,118,395,70,27],[-287,120,350,60,28],[-279,126,303,50,29],[-240,134,274,42,31],[-170,140,268,38,32]],box=(w,h,t,x,y,z)=>{const g=new T.BoxGeometry(w,h,t);g.translate(x,y,z);return g};
   geo.sc_outlet=join([ribbed(C,46,[.30,.40,.49,.57,.65,.73,.81,.89]),shell(C,.965,1,3,5,-3),box(128,98,9,24,165,193)]);
   geo.horn_r=join([box(3,2,2,150,115,406)]);geo.horn_l=join([ribbed(J,44,[.12,.22,.32,.42,.52,.62,.72,.82]),shell(J,0,.03,3,5,-3),shell(J,.955,1,3,9,-3)]);
   const boot=(xa,xb)=>{const P=[[xa,115,406,80,24],[xb,115,406,80,24]];return join([shell(P,0,1,4,1,-2),...[.17,.5,.83].map(t=>shell(P,t-.12,t+.12,2,8.5,-1))])};
   geo.boot_r=boot(135,166);geo.boot_l=boot(-205,-237);const ring=x=>shell([[x-2.2,115,406,80,24],[x+2.2,115,406,80,24]],0,1,2,3.4,.5);geo.boot_clamps=join([145.4,155.6,-215.6,-226.4].map(ring));
   mirrorX(geo.manifold);geo.manifold=join([keep(geo.manifold,x=>x>-161).toNonIndexed(),turn([[0,-172],[41,-172],[41,-160],[0,-160]]).translate(0,140,268)]);
   for(const n of['b_bres','b_bfluid','b_bsensor'])warp(geo[n],(x,y,z)=>[x,y>-329?-329+(y+329)*.82:y,z]);for(const n of['b_bcap','b_blabel'])geo[n]?.translate(0,-12,0);
   warp(geo.e_pcab,(x,y,z)=>y<-1800&&y>-2560?[x,y,z-88*sm((y+2560)/150)*sm((-1800-y)/150)]:[x,y,z]);
   warp(geo.ic_core,(x,y,z)=>[x*1.118-35,y,z]);
   // throttle body further out, with its ribbed hose and the black duct to the supercharger inlet
   const d=[-86,2,24];geo.tb_body.translate(...d);K.TBP=K.TBP.map((v,i)=>v+d[i]);
   K.INL=[[-74,208,140],[-110,211,137],[-170,222,134],[-232,222,147],[-262,214,180],[-282,204,218]];K.HOSE=[[-347,112,295],[-357,162,308],[-344,197,284],[-318,203.5,249],[-299,202.5,232]];
   const rx=new T.Vector3(1,0,0),pipe=(L,r)=>L.map(v=>[...v,r,r]);geo.air_hose=join([shell(pipe(K.HOSE,31),0,1,30,0,-3,2,rx),...Array.from({length:9},(_,i)=>shell(pipe(K.HOSE,31),.06+i*.105,.10+i*.105,2,4,-1,2,rx))]);
   const D=pipe(K.INL,27);geo.inlet=join([shell(D,.16,1,34,0,-3,2),shell(D,.16,.2,2,4,-1,2),shell(D,.95,1,2,4,-1,2)]);geo.inlet_el=join([shell(D,0,.2,8,-1.5,-6,2),shell(D,0,.03,2,8,-4,2)]);
   for(const n of['e_lid','e_hoseclamp'])if(geo[n]){mirrorX(geo[n]);geo[n].translate(-600,0,0)}
   geo.b_breather=join([new T.TubeGeometry(new T.CatmullRomCurve3([[-192,2,345],[-214,10,346],[-250,44,344],[-312,56,330],[-352,92,336],[-350,128,330]].map(p=>new T.Vector3(...p))),50,8,12)]);geo.b_breather_clips=join([box(12,20,20,-200,4,346)]);
   // dipstick: the tube passes in front of the supercharger and ends in a yellow loop beside the pulley
   const tb=(P,r,n=60)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)),false,'centripetal'),n,r,12);
   geo.dip_tube=join([tb([[226,262,246],[220,266,200],[204,270,140],[168,272,98],[100,270,76],[36,250,64],[6,190,46],[0,110,28]],6.2,90)]);
   geo.dip_handle=join([tb([[226,262,244],[227,261,262]],7.5,6),new T.TorusGeometry(12,3.6,12,30).rotateX(PI/2).rotateX(.5).translate(228,258,278)])}
  /* oil filler near the middle, coil on the passenger side of it, new plug leads */
  warp(geo.cover,(x,y,z)=>Math.hypot(x+140,y+38)<27.5&&z>361?[x,y,361]:[x,y,z]);geo.cover=join([geo.cover,new T.CylinderGeometry(21,24,16,36).rotateX(PI/2).translate(-12,-38,361)]);
  geo.oil_cap.translate(128,0,0);geo.coil.translate(105,0,0);
  const tube=(P,r)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)),false,'centripetal'),34,r,10),tw=[[79,-40],[79,-70],[49,-40],[49,-70]];
  geo.leads=join([keep(geo.leads,(x,y,z)=>z<=364.6).toNonIndexed(),...K.XC.map((x,i)=>tube([[tw[i][0],tw[i][1],398],[tw[i][0]+(x-tw[i][0])*.12,tw[i][1]+8,412],[x+(tw[i][0]-x)*.35,10+i%2*10,398+i%2*6],[x,50,388],[x,62,360]],3.9))]);
  /* coolant tank toward the passenger side, steering reservoir beside it */
  for(const n of['b_tank','b_tank_fluid','b_tank_cap'])geo[n]?.translate(28,0,0);for(const n of['b_ps_res','b_ps_cap','b_ps_label','b_ps_band'])geo[n]?.translate(resX,0,0);
  geo.b_tank_bracket?.translate(29,0,0);for(const n of['b_tank_hose','b_clamps_tank'])warp(geo[n],(x,y,z)=>[tankX(x),y,z]);for(const n of['b_ps_hoses','b_clamps_ps'])warp(geo[n],(x,y,z)=>[psX(x,z),y,z]);
  for(const m of mods)for(const f of m?.[0].flows||[]){if(/vent|makeup/.test(f.id))f.pts=f.pts.map(([x,y,z])=>[tankX(x),y,z]);if(/ps_feed|ps_return/.test(f.id))f.pts=f.pts.map(([x,y,z])=>[psX(x,z),y,z])}
  /* washer tank: narrower, so it stays ahead of the door opening */
  for(const n of['e_wtank','e_wcap','e_wpump','e_wgrom','e_whose'])warp(geo[n],(x,y,z)=>x>500&&y<-291?[x,-291+(y+291)*.7,z]:[x,y,z]);
  /* oil filter: an aluminium canister at the rear corner, belt end, with a hexagon on its lid */
  {const A=new T.Vector3(160,-150,42),B=new T.Vector3(181,-204,166),d=B.clone().sub(A).normalize(),Q=new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),d),M=new T.Matrix4().compose(A,Q,new T.Vector3(1,1,1)),at=g=>g.applyMatrix4(M),L=B.distanceTo(A);
   const box=(w,h,t,x,y,z,ry=0,rz=0)=>new T.BoxGeometry(w,h,t).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz)).setPosition(x,y,z));
   geo.filt_house=join([at(turn([[0,-6],[24,-6],[38,4],[40,L*.62],[43,L*.64],[43,L*.72],[37,L*.72],[34,8],[0,2]])),box(74,40,66,146,-116,58),box(56,14,96,122,-104,62),box(52,34,40,112,-128,74)]);
   const hex=new T.CylinderGeometry(20.8,20.8,15,6).rotateZ(-PI/2);hex.translate(L+13,0,0);geo.filter=join([at(turn([[0,L*.725],[44,L*.725],[44,L*.80],[40,L*.93],[26,L+6],[0,L+6]])),at(hex)]);
   geo.filt_el=at(turn([[14,8],[31,8],[31,L*.86],[14,L*.86]]));
   geo.oil_cooler=join(Array.from({length:7},(_,i)=>box(44,46,3.6,82,-137,56+i*6.4)));
   geo.oil_hoses=join([tube([[70,-150,98],[66,-172,120],[40,-236,150],[8,-292,176],[-90,-300,186],[-196,-318,192]],8.5),tube([[94,-150,98],[104,-170,118],[96,-240,138],[60,-306,158],[-60,-316,168],[-150,-330,150],[-206,-338,150]],8.5)]);
   geo.oil_clamps=join([[70,-151,100],[94,-151,100]].map(([x,y,z])=>{const g=new T.CylinderGeometry(10,10,9,20).rotateX(PI/2);g.translate(x,y,z);return g}))}
  /* sensors and the black cover over the intercooler */
  {const cyl=(r,h,x,y,z,rx=0)=>{const g=new T.CylinderGeometry(r,r,h,22).rotateX(rx);g.translate(x,y,z);return g};
   geo.knock=join([cyl(11,14,-22,106,44),cyl(5,24,-22,110,44)]);geo.knock_lead=join([tube([[-22,112,38],[-40,122,40],[-80,150,70],[-128,176,150],[-150,190,235],[-140,196,300]],3.2)]);
   geo.tmap=join([new T.BoxGeometry(34,14,22).translate(-150,190,300),cyl(6,16,-150,178,300)]);
   const b=(w,h,t,x,y,z)=>{const g=new T.BoxGeometry(w,h,t);g.translate(x,y,z);return g},z=436;
   geo.ic_cover=join([b(340,16,9,-37,28,z),b(340,16,9,-37,202,z),b(56,190,9,103,115,z),b(130,128,9,-270,126,z),b(16,190,9,-205,115,z),b(283,12,8,-64,108,z-.5),b(6,86,8,-18,154,z-.5),b(6,86,8,-112,154,z-.5),...[52,70,88].map(y=>b(283,3,6,-64,y,z-2)),b(340,6,26,-37,207,z-13),b(340,6,26,-37,23,z-13),b(6,128,20,-335,126,z-10),b(130,6,20,-270,192,z-10),b(130,6,20,-270,60,z-10)])}
  /* the yellow safety-catch lever gets a part of its own */
  for(const m of mods)for(const c of m?.[0].components||[])if(c.id=='e_latch')c.parts=c.parts.filter(p=>p.mesh!='e_lttab');
}

export function relabel(INFO,ASM,MT){
  MT.teflon=[0x4a5254,.25,.5,0,1];MT.lined=[0x8a6a3c,.55,.6,.03,2];
  INFO.filter=['Oil filter and cooler','An upright aluminium canister at the back of the engine, at the belt end, between the cam cover and the bulkhead. The lid has a cast hexagon on top and the paper cartridge lifts out with it. The stacked plates beside it swap heat between oil and coolant.',[['Type','cartridge'],['Lid','36 mm hexagon'],['Lid torque','25 Nm (18 lb-ft)'],['Hose routes','as drawn','e']]];
  INFO.diff=['Limited-slip differential','The factory option on 2005 cars, made by GKN. It is a normal bevel-gear differential with a lined cone behind each side gear. Under power the gears push the cones into the case, so the wheel with less grip cannot simply spin away.',[['Type','torque-sensing, cone friction'],['Locking effect','about 30%'],['Ring gear','89 teeth','d'],['Inner shapes','drawn from the working principle','e']]];
  INFO.gin[2]=[['Teeth','11, 21, 33, 45','d']];INFO.lay1[2]=[['Wheel teeth','49, 57, 44, 49','d'],['Final drive','2.871 (31 : 89)','d']];INFO.lay2[2]=[['Wheel teeth','44, 49','d'],['Final drive','4.238 (21 : 89)','d'],['Reverse','31 teeth, driven through the 1st gear wheel','d']];
  INFO.gcase=['Gearbox case','Aluminium. The gear oil sits at the bottom and is flung around by the ring gear. Cars built from July 2004 have shorter gearing than earlier ones.',[['Gearbox','Getrag G285, 6-speed'],['Overall 1st to 3rd','12.79, 7.79, 5.65'],['Overall 4th to 6th','4.62, 3.83, 3.13'],['Overall reverse','11.94']]];
  INFO.rotors[1]='Two three-lobe rotors twisted 60° along their length. They never touch. Air is carried around the outside of each and pushed out of the top, faster than the engine can swallow it. From the 2005 model year they are Teflon coated, which tightens the gaps between them.';
  INFO.outlet[1]='Compressing air heats it. This ribbed casting lies flat on top of the supercharger, wraps round past the belt end and carries the hot charge into the passenger end of the intercooler.';
  INFO.horns=['Intercooler outlet and boots','The cooled charge leaves the driver end of the intercooler, turns down and feeds the end of the intake manifold. The ribbed rubber boots at both ends of the intercooler are clamped upright and let the engine move without cracking the castings.',[]];
  INFO.airbox[1]='The ribbed hose brings filtered air to the throttle body. From there a black duct leads down to the driver end of the supercharger.';INFO.manifold[1]='Aluminium, fed from the driver end, with short runners for quick response.';
  INFO.shroud=['Intercooler cover','The black plastic frame over the intercooler. It lines the core up with the bonnet scoop, so the air goes down through the fins.',[['Shape','simplified, without lettering','e']]];
  INFO.sens=['Knock and boost sensors','The knock sensor on the front of the block listens for pinging, and the computer retards the spark when it hears it. The other sensor reads pressure and temperature of the charge.',[['Exact positions','estimated from photos','e']]];
  ASM.find(a=>a.id=='air')?.c.push('shroud','sens');
}

/* missing parts of the rest of the car. Car axes, metres */
export function addMissing({part,own,mesh,C,E,car}){
  /* gas struts that follow the panel they hold. a: body end, b: panel end (car axes, closed), tube and rod lengths in mm */
  const struts=[];const strut=(cid,panel,a,b,tube,rod)=>{const c=C[cid],g=new T.Group(),h=new T.Group();c.g.add(g,h);const cy=(r,l,k,par,y)=>{const q=new T.CylinderGeometry(r,r,l,22);q.translate(0,y,0);const m=mesh(white(q),k,cid,par);return m};
    cy(9.5,tube,'dark',g,tube/2+12);cy(6,14,'zinc',g,7);cy(4.2,rod,'steel',h,-rod/2-8);cy(6,14,'zinc',h,-5);for(const p of[g,h])mesh(white(new T.SphereGeometry(8.5,18,12)),'zinc',cid,p);
    struts.push({g,h,a:toE(...a),b:toE(...b).sub(C[panel].pivot.position),piv:C[panel].pivot})};
  if(C.e_gasstruts){for(const m of C.e_gasstruts.ms){m.visible=false;m.userData.off=1}for(const s of[-1,1])strut('e_gasstruts','c_hood',[.937,.747,s*.632],[1.279,.783,s*.632],214,318)}
  for(const s of[-1,1]){const g=new T.BoxGeometry(22,34,26);const c=C.e_gasstruts,q=toE(.937,.747,s*.650);if(c)mesh(white(g.translate(q.x,q.y,q.z)),'zinc',c.id,c.g)}
  part('h_hatchstruts','Hatch gas struts','One on each side. They lift the tailgate and hold it up.',[['Number','2'],['Mounting points','estimated']],[0,0,2050],'body');
  for(const s of[-1,1]){const q=toE(-1.452,.865,s*.562);mesh(white(new T.BoxGeometry(66,24,24).translate(q.x,q.y,q.z)),'dark','h_hatchstruts',C.h_hatchstruts.g)}for(const s of[-1,1])strut('h_hatchstruts','c_hatch',[-1.452,.865,s*.522],[-1.288,1.128,s*.492],196,296);
  const up=new T.Vector3(0,1,0),e1=new T.Vector3(),e2=new T.Vector3();car.follow=()=>{for(const s of struts){e1.copy(s.b).applyEuler(s.piv.rotation).add(s.piv.position);e2.copy(e1).sub(s.a).normalize();s.g.position.copy(s.a);s.h.position.copy(e1);s.g.quaternion.setFromUnitVectors(up,e2);s.h.quaternion.copy(s.g.quaternion)}};car.follow();
  /* partitions: black plastic walls that close off the brake parts on each side from the engine heat, with a rubber seal for the hood */
  {const c=part('h_bulkhead','Bulkhead partitions and seals','Black plastic walls that keep engine heat and water away from the ABS unit on the passenger side and the brake master cylinder on the driver side. The hood presses on the rubber seal along the top.',[['Shape','estimated from photos']],[0,-140,420],'bay',{shell:true}),b=new Bin();
   const cv=(P,n)=>{const q=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(p[0],p[1],p[2])),false,'centripetal');return[...Array(n+1).keys()].map(i=>q.getPoint(i/n))};
   // P: [x, bottom, z] along the wall; prof: [offset toward the engine, share of the height, extra height]
   const sweep=(P,top,prof,mat,n=90)=>{const L=cv(P,n),pos=[],I=[],k=prof.length,s=Math.sign(P[3][2]);L.forEach((p,i)=>{const a=L[Math.max(0,i-1)],e=L[Math.min(n,i+1)],tx=e.x-a.x,tz=e.z-a.z,l=Math.hypot(tx,tz)||1,nx=-tz/l*s,nz=tx/l*s;for(const[o,f,h]of prof)pos.push(p.x+nx*o,p.y+(top-p.y)*f+h,p.z+nz*o)});
     for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*k+j,e=i*k+(j+1)%k;s>0?I.push(a,e,a+k,e,e+k,a+k):I.push(a,a+k,e,e,a+k,e+k)}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(I);b.add(toCreased(g,.6),mat);return L.map((p,i)=>{const a=L[Math.max(0,i-1)],e=L[Math.min(n,i+1)],l=Math.hypot(e.x-a.x,e.z-a.z)||1;return{x:p.x,y:p.y,z:p.z,nx:-(e.z-a.z)/l*s,nz:(e.x-a.x)/l*s}})};
   const wall=[[0,0,0],[0,.46,0],[.010,.54,0],[.010,.95,0],[.0135,1,-.004],[.0135,1,0],[-.009,1,0],[-.009,1,-.0035],[.0065,.945,0],[.0065,.555,0],[-.0035,.475,0],[-.0035,0,0]],T1=.802;
   const PS=[[1.070,.690,.530],[1.090,.672,.497],[1.1005,.660,.468],[1.124,.655,.450],[1.148,.655,.420],[1.156,.655,.350],[1.156,.655,.255],[1.138,.650,.186],[1.090,.620,.1615],[.990,.600,.1595],[.903,.600,.1595]],
     DS=[[1.070,.690,-.530],[1.087,.690,-.500],[1.0985,.700,-.466],[1.113,.714,-.448],[1.122,.716,-.415],[1.122,.716,-.330],[1.122,.714,-.250],[1.110,.690,-.217],[1.070,.640,-.2035],[.985,.600,-.2015],[.903,.600,-.2015]];
   for(const[P,k,m]of[[PS,[14,20,33,38,43,48,53,69,77],[.307,.323]],[DS,[14,22,36,42,48,54,70,78],[]]]){const L=sweep(P,T1,wall,'plas');
     // stiffening ribs, push clips and grommets
     for(const i of k){const p=L[i],h=(T1-p.y)*.38;b.box(.0035,h,.012,'plas',[p.x+p.nx*.012,T1-.012-h/2,p.z+p.nz*.012],[0,Math.atan2(p.nx,p.nz),0],.0012)}
     for(const i of[17,41,51,74]){const p=L[i],y=p.y+(T1-p.y)*.24;b.cyl([p.x,y,p.z],[p.x+p.nx*.004,y,p.z+p.nz*.004],.0075,'rub',.0065,20);b.cyl([p.x+p.nx*.004,y,p.z+p.nz*.004],[p.x+p.nx*.0055,y,p.z+p.nz*.0055],.0032,'plas',.0032,12)}
     // seal along the wall, then round behind it and under the cowl edge
     const s=Math.sign(P[3][2]),S=L.filter((p,i)=>i<=70&&i%5==0).map(p=>[p.x+p.nx*.004,T1+.0085,p.z+p.nz*.004]);S.unshift([1.018,.826,s*.532],[1.046,.818,s*.536]);S.push([1.083,.8245,s*(s>0?.159:.200)],[1.081,.836,s*(s>0?.156:.197)]);b.tube(S,.0092,'rub',170,14);b.tube(S.slice(2,-2).map(([x,y,z])=>[x,y-.0075,z]),.0068,'rub',150,10)}
   for(const[y,z]of[[.7315,.3075],[.7490,.3235]])b.cyl([1.146,y,z],[1.170,y,z],.0095,'rub',.0095,22);
   b.tube([[1.018,.826,-.532],[1.012,.826,-.50],[1.030,.833,-.43],[1.052,.839,-.35],[1.079,.849,-.20],[1.090,.866,0],[1.079,.849,.20],[1.052,.839,.35],[1.030,.833,.43],[1.012,.826,.50],[1.018,.826,.532]],.0085,'rub',160,14);
   b.flush((g,m)=>mesh(g,m,c.id,c.g))}
  /* hood release */
  {const c=part('h_release','Hood release lever','The yellow lever under the driver side headlight. First pull the handle in the driver footwell, which lets both latches go. Then reach under the front edge and push this lever to free the safety catch.',[['Position','below the driver side headlight'],['Shape','estimated from photos']],[-200,560,430],'bay',{shell:false}),b=new Bin();
   b.box(.075,.0045,.026,'e_yellow',[1.682,.567,-.500],[0,.18,-.30],.002);b.box(.006,.016,.034,'e_yellow',[1.717,.553,-.506],[0,.18,-.30],.002);b.box(.05,.007,.005,'e_yellow',[1.678,.571,-.500],[0,.18,-.30],.001);b.cyl([1.648,.560,-.494],[1.648,.590,-.494],.007,'zinc');b.box(.098,.004,.052,'dark',[1.672,.5545,-.497],[0,.18,-.30],.0018);
   b.flush((g,m)=>mesh(g,m,c.id,c.g));c.opens='c_hood'}

  const put=c=>[(g,m)=>typeof m=='string'?mesh(g,m,c.id,c.g):own(g,m,c,c.g)],both=f=>{for(const s of[-1,1])f(s)};
  {const c=part('c_hvac','Heater, air conditioning and wiper drive','The box behind the dashboard. A fan pushes air through the cold evaporator and then past the heater core, and flaps share it out between the vents. The steel tube across the car carries the dashboard and steering column. The wiper motor and its rods sit under the panel below the windscreen.',[['Shapes and positions','estimated','e']],[0,260,900],'chassis'),b=new Bin();
   b.box(.25,.26,.40,'plas',[.68,.685,-.02],[0,0,0],.03);b.box(.05,.24,.30,'fin',[.755,.66,-.02],[0,0,0],.004);b.cyl([.70,.55,.33],[.70,.75,.33],.092,'plas',.092,40);b.box(.16,.14,.16,'plas',[.69,.65,.22],[0,0,0],.02);b.cyl([.70,.52,.33],[.70,.55,.33],.045,'dark');
   both(s=>b.tube([[.62,.80,s*.12],[.55,.838,s*.30],[.535,.825,s*.48],[.52,.815,s*.565]],.030,'plas',30,16));b.box(.12,.07,.34,'plas',[.52,.83,0],[0,0,0],.02);
   b.cyl([.585,.775,-.655],[.585,.775,.655],.021,'zinc');both(s=>b.box(.07,.09,.012,'zinc',[.585,.775,s*.655],[0,0,0],.003));
   b.tube([[.80,.60,-.085],[.895,.60,-.085]],.0095,'alu',8);b.tube([[.80,.565,-.117],[.895,.565,-.117]],.0095,'alu',8);b.box(.04,.05,.06,'alu',[.875,.535,-.168],[0,0,0],.006);
   b.cyl([.985,.822,-.18],[.985,.822,-.10],.034,'dark');b.box(.05,.045,.06,'alu',[.985,.822,-.075],[0,0,0],.008);b.cyl([.985,.845,-.075],[.985,.865,-.075],.006,'steel');
   b.cyl([.985,.86,-.075],[.955,.862,-.42],.0055,'zinc');b.cyl([.985,.864,-.075],[.975,.866,.18],.0055,'zinc');for(const z of[-.42,.18])b.cyl([.955+(z>0?.02:0),.84,z],[.95+(z>0?.02:0),.905,z],.0095,'alu');b.flush(...put(c))}
  {const c=part('h_cables','Handbrake cables, rear pipes and wheel sensors','Two cables run from the lever to the rear calipers, and two thin pipes carry the brake pressure back there. A small sensor at each wheel tells the ABS computer how fast it turns.',[['Wheel sensors','4'],['Routes','estimated','e']],[0,-120,-70],'chassis'),b=new Bin();
   both(s=>{b.tube([[-.12,.315,s*.02],[-.40,.30,s*.045],[-.62,.225,s*.11],[-.95,.215,s*.33],[-1.10,.28,s*.52],[-1.10,.335,s*.63]],.0052,'rub',60,8);
    b.tube([[.91,.435,-.385+(s>0?.012:0)],[.86,.40,-.385+(s>0?.012:0)],[.62,.222,-.37+(s>0?.012:0)],[-.45,.222,-.37+(s>0?.012:0)],[-.62,.19,-.36+(s>0?.012:0)],[-.98,.20,s<0?-.36:-.20],[-1.02,.33,s*.36],[-1.08,.36,s*.56]],.0028,'b_line',90,7);
    b.cyl([1.236,.352,s*.60],[1.262,.334,s*.628],.0085,'plas');b.tube([[1.236,.352,s*.60],[1.20,.42,s*.575],[1.14,.47,s*.53]],.003,'rub',24,7);b.cyl([-1.19,.352,s*.60],[-1.20,.334,s*.628],.0085,'plas');b.tube([[-1.19,.352,s*.60],[-1.12,.38,s*.54],[-1.02,.37,s*.44]],.003,'rub',24,7)});
   b.box(.16,.008,.02,'zinc',[-.13,.325,0],[0,0,0],.002);b.flush(...put(c))}
  {const c=part('h_evap','Charcoal canister and fuel pump','Fuel vapour from the tank is stored in charcoal until the running engine can burn it. The electric pump hangs inside the tank on one side and the fuel filter on the other, and both are reached from under the rear seat.',[['Canister position','estimated','e']],[0,-200,-80],'chassis'),b=new Bin();
   b.box(.11,.075,.22,'plas',[-1.02,.325,-.30],[0,0,0],.016);b.tube([[-.98,.325,-.24],[-.90,.322,-.18],[-.80,.330,-.20]],.007,'rub',20,9);
   for(const[z,m]of[[.24,'dark'],[-.24,'case']]){b.cyl([-.765,.215,z],[-.765,.32,z],.036,m);b.cyl([-.765,.333,z],[-.765,.343,z],.047,'zinc')}b.cyl([-.765,.322,-.24],[-.765,.334,-.24],.055,'plas');b.flush(...put(c))}
  {const c=part('h_tunnel','Exhaust heat shield','Thin aluminium between the exhaust and the floor.',[['Outline','estimated','e']],[0,-420,-60],'chassis',{shell:true}),b=new Bin();
   b.sheet([-.50,.2,.58],[-.125,-.10,-.085,0,.085,.10,.125],(x,z)=>.224+.09*Math.min(1,Math.max(0,(.115-Math.abs(z))/.03)),.0015,'alu');b.flush(...put(c))}
}

/* moves the waistline seal of each door opening from the body mesh to the door that carries it */
export function splitDoorTrim(P,N,I){ // body trim in car axes; returns [body, left door, right door] as {P,N,I}
  const out=[0,1,2].map(()=>({P:[],N:[],I:[]})),planes=[[1,0,.424],[-1,0,.560],[0,-1,.958]]; // inside when a*x+b*y+c >= 0
  const emit=(o,poly)=>{const b=o.P.length/3;for(const v of poly){o.P.push(v[0],v[1],v[2]);o.N.push(v[3],v[4],v[5])}for(let i=1;i<poly.length-1;i++)o.I.push(b,b+i,b+i+1)};
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),map=new Int32Array(P.length/3).fill(-1);
  for(let k=0;k<I.length;k+=3){const t=[0,1,2].map(j=>{const v=I[k+j]*3;return[P[v],P[v+1],P[v+2],N[v],N[v+1],N[v+2]]}),s=t[0][2]<0?1:2;
    const near=t.every(v=>Math.abs(v[2])>.5&&v[1]>.885)&&planes.every(([a,b,c])=>t.some(v=>a*v[0]+b*v[1]+c>0));
    if(!near){for(let j=0;j<3;j++){const v=I[k+j];if(map[v]<0){map[v]=out[0].P.length/3;out[0].P.push(...t[j].slice(0,3));out[0].N.push(...t[j].slice(3))}out[0].I.push(map[v])}continue}
    let poly=t;for(const[a,b,c]of planes){const inn=[],ext=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dp=a*p[0]+b*p[1]+c,dq=a*q[0]+b*q[1]+c;(dp>=0?inn:ext).push(p);if(dp>=0!=dq>=0){const m=mix(p,q,dp/(dp-dq));inn.push(m);ext.push(m)}}if(ext.length>2)emit(out[0],ext);poly=inn;if(poly.length<3)break}
    if(poly.length>2)emit(out[s],poly)}
  return out}
