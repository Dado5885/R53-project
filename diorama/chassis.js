// Everything between the engine and the road: floor, axles, brakes, suspension, steering, exhaust and fuel.
// Not taken from factory drawings. Diameters marked in the specs are published; shapes and routes are estimated.
// Car axes in metres: x forward, y up, z toward the passenger side. Materials are the engine page's own keys.
import * as T from 'three';
import {Bin,toE,Z0} from './kit.js';
const PI=Math.PI,V=(...a)=>new T.Vector3(...a),FX=1.264,RX=-1.203,HY=.3105;
const DX=1.194,DY=.322; // differential axis

export function buildChassis({part,own,mesh,E,paint}){
const put=(c,par,pivot)=>[(g,m)=>typeof m=='string'?mesh(g,m,c.id,par||c.g):own(g,m,c,par||c.g),pivot];
const both=f=>{for(const s of[-1,1])f(s)};
const dark=new T.MeshStandardMaterial({color:0x2e3134,roughness:.9,metalness:0}),arch=new T.MeshStandardMaterial({color:0x26282a,roughness:.78,metalness:0});

/* floor, bulkhead, front rails and strut towers */
{const c=part('h_floor','Floor and structure','The pressed floor with its centre tunnel, the sills, the bulkhead and the two front rails that carry the engine and the crash beam. The stands hold the car by the sills.',[['Shape','simplified, from the body model','e']],[0,0,0],'chassis',{shell:true});
 const b=new Bin(),prof=[[-1.62,.50],[-1.60,.30],[-1.35,.30],[-1.30,.392],[-1.14,.386],[-1.015,.378],[-.975,.335],[-.56,.335],[-.52,.235],[.60,.235],[.80,.40],[.89,.55]];
 const hy=x=>{for(let i=1;i<prof.length;i++)if(x<=prof[i][0]+1e-9){const[a,p]=prof[i-1],[q,r]=prof[i];return p+(r-p)*(x-a)/(q-a)}return .55};
 const tun=(x,z)=>{const a=Math.abs(z),k=x>-.56?1:0;return .1*k*Math.min(1,Math.max(0,(.15-a)/.05))};
 const xs=[...prof.map(p=>p[0]),-.2,.2,.45,.7].sort((p,q)=>p-q),zs=[-.6,-.42,-.15,-.125,-.1,0,.1,.125,.15,.42,.6];
 b.sheet(xs.filter(x=>x>=-1.0),zs,(x,z)=>hy(x)+tun(x,z),.006,dark);
 b.sheet(xs.filter(x=>x<=-1.0),[-.5,-.2,.2,.5],(x,z)=>hy(x),.006,dark);
 // bulkhead, with a flat top under the wiper panel
 b.box(.012,.38,1.24,arch,[.895,.69,0],[0,0,0],.004);
 both(s=>{
  b.box(1.72,.085,.075,dark,[-.02,.255,s*.665],[0,0,0],.012);                          // sill
  b.side([[.80,.30],[.80,.42],[.98,.445],[1.70,.445],[1.70,.375],[1.0,.375]],s*.435,s*.525,paint,.006); // front rail
  // wheel arch liner
  const P=[],n=84;for(let i=0;i<=n;i++){const a=(.16+.74*i/n)*PI;P.push([FX+Math.cos(a)*.40,HY+Math.sin(a)*.40])}for(let i=n;i>=0;i--){const a=(.16+.74*i/n)*PI;P.push([FX+Math.cos(a)*.394,HY+Math.sin(a)*.394])}
  b.side(P,s*.532,s*.79,arch,.001);
  {const O=[];for(let i=0;i<=64;i++){const t=i/64*2*PI,a=PI*.42+Math.cos(t)*.31;O.push([FX+Math.cos(a)*.401,HY+Math.sin(a)*.401,s*(.672+Math.sin(t)*.085)])}b.tube(O,.0055,arch,110,8)}
 });
 b.box(.05,.05,.9,dark,[-1.02,.348,0],[0,0,0],.01);
 b.flush(...put(c))}
/* front strut towers: a pressed cap with an open centre on a ribbed inner panel */
{const c=part('h_towers','Front strut towers','The pressed steel towers that hold the top of each front strut. The strut hangs from three studs, and its centre nut shows through the open middle. Steering turns the strut inside its top mount.',[['Studs','3 per side, with flange nuts'],['Pressing','estimated from photos']],[0,-60,260],'chassis',{shell:true}),b=new Bin(),CX=1.215,CZ=.5475;
 const at=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z),lathe=(L,m,x,y,z,n=44)=>b.add(new T.LatheGeometry(L.map(([r,h])=>new T.Vector2(r,h)),n),m,at(x,y,z));
 const rect=(x0,x1,z0,z1,y)=>t=>{const c=Math.cos(t),q=Math.sin(t);return[(x0+x1)/2+Math.sign(c)*Math.abs(c)**.34*(x1-x0)/2,y,(z0+z1)/2+Math.sign(q)*Math.abs(q)**.34*(z1-z0)/2]},circ=(r,y)=>t=>[CX+Math.cos(t)*r,y,.545+Math.sin(t)*r];
 both(s=>{const R=[rect(1.105,1.343,.475,.623,.640),rect(1.1055,1.334,.4755,.6225,.735),rect(1.108,1.328,.478,.620,.750),rect(1.114,1.321,.484,.614,.7585),rect(1.123,1.311,.493,.606,.7610),circ(.0660,.7612),circ(.0625,.7655),circ(.0600,.7668),circ(.0440,.7668),circ(.0410,.7645),circ(.0400,.7560)],K=80,pos=[],id=[];
  for(const f of R)for(let k=0;k<K;k++){const p=f(k/K*2*PI);pos.push(p[0],p[1],s*p[2])}for(let i=0;i<R.length-1;i++)for(let k=0;k<K;k++){const a=i*K+k,e=i*K+(k+1)%K;s>0?id.push(a,a+K,e,e,a+K,e+K):id.push(a,e,a+K,e,e+K,a+K)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();b.add(g,paint);
  // inner panel, front ramp and rear plate
  b.side([[1.105,.43],[1.105,.735],[1.334,.735],[1.345,.64],[1.375,.545],[1.44,.462],[1.44,.43]],s*.4755,s*.484,paint,.002);
  b.side([[1.334,.735],[1.345,.64],[1.375,.545],[1.44,.462],[1.436,.459],[1.371,.543],[1.341,.639],[1.330,.735]],s*.4755,s*.531,paint,.001);b.side([[1.105,.43],[1.105,.735],[1.109,.735],[1.109,.43]],s*.4755,s*.531,paint,.001);
  // pressed ribs, seam and drain holes
  for(const L of[[[1.130,.715],[1.146,.60],[1.158,.475]],[[1.205,.715],[1.214,.60],[1.224,.475]],[[1.282,.715],[1.294,.60],[1.325,.475]]])b.tube(L.map(([x,y])=>[x,y,s*.4750]),.0062,paint,24,10);
  b.tube([[1.108,.4395],[1.27,.4395],[1.432,.4395]].map(([x,y])=>[x,y,s*.4752]),.0035,paint,10,8);
  for(const[x,y,q]of[[1.178,.655,.012],[1.252,.655,.010],[1.180,.530,.009],[1.268,.545,.012],[1.352,.50,.009]])b.cyl([x,y,s*.4738],[x,y,s*.477],q,'rub',q,24);
  for(const[x,y]of[[1.336,.70],[1.3395,.665],[1.352,.61],[1.3665,.565],[1.395,.515],[1.42,.483]])b.cyl([x,y,s*.500],[x+.0045,y+.0015,s*.500],.0032,paint,.0032,10);
  for(const[x,z]of[[1.134,.503],[1.300,.503],[1.300,.594],[1.134,.594]])lathe([[.0085,0],[.0080,.0022],[.0055,.0030],[0,.0031]],'rub',x,.7606,s*z,20);
  // top mount seen through the hole, studs and flange nuts
  lathe([[.0400,-.013],[.0385,-.0165],[.0300,-.018],[.0270,-.0145],[.0225,-.0135],[.0215,-.017],[0,-.017]],'rub',CX,.7668,s*.545);lathe([[.0205,-.017],[.0205,-.0125],[.0180,-.0115],[0,-.0115]],'zinc',CX,.7668,s*.545);
  b.cyl([CX,.755,s*.545],[CX,.768,s*.545],.0125,'zinc',.0125,6);b.cyl([CX,.766,s*.545],[CX,.781,s*.545],.0068,'steel');b.cyl([CX,.781,s*.545],[CX,.7815,s*.545],.0034,'dark',.0034,6);
  for(let i=0;i<3;i++){const a=i*2.094+(s>0?.52:-.52+PI/3*2),x=CX+Math.cos(a)*.0520,z=s*.545+Math.sin(a)*.0520;lathe([[.0098,0],[.0098,.0014],[.0072,.0030],[.0062,.0030]],'zinc',x,.7668,z,28);b.cyl([x,.7685,z],[x,.7775,z],.0066,'zinc',.0066,6);b.cyl([x,.7775,z],[x,.7875,z],.0036,'steel')}
  // thin cable clipped along the inside of the tower
  b.tube([[1.03,.800,s*.515],[1.085,.792,s*.482],[1.135,.752,s*.4685],[1.215,.728,s*.4675],[1.305,.725,s*.4675],[1.362,.640,s*.4685],[1.425,.560,s*.466],[1.50,.520,s*.462]],.0032,'rub',90,8);for(const[x,y]of[[1.155,.7435],[1.305,.725],[1.390,.602]])b.box(.013,.011,.010,'dark',[x,y,s*.4700],[0,0,0],.003)});
 b.flush(...put(c))}

/* subframe, rack and column */
{const c=part('h_subframe','Front subframe','A steel cradle under the engine. It carries the control arms, the steering rack, the anti-roll bar and the lower engine arm.',[['Shape','estimated']],[0,-60,-190],'chassis'),b=new Bin();
 both(s=>{b.tube([[1.34,.225,s*.36],[1.2,.215,s*.355],[1.0,.225,s*.35],[.90,.25,s*.34]],.026,'dark');b.cyl([1.34,.225,s*.36],[1.34,.375,s*.46],.017,'dark');b.cyl([.90,.25,s*.34],[.90,.375,s*.45],.017,'dark');b.cyl([1.22,.19,s*.36],[1.22,.25,s*.36],.03,'rub');b.cyl([.97,.20,s*.355],[.97,.26,s*.355],.034,'rub')});
 b.box(.075,.035,.68,'dark',[.945,.272,0],[0,0,.1],.012);b.flush(...put(c))}
{const c=part('h_rack','Steering rack','Turning the wheel slides this bar left or right, and the two tie rods push the front wheels round. Oil from the electric pump helps on whichever side needs it.',[['Type','rack and pinion, hydraulic assistance'],['Position','behind the engine','e']],[0,-420,-60],'chassis'),b=new Bin();
 b.cyl([.985,.325,-.27],[.985,.325,.27],.022,'alu');b.cyl([.985,.31,-.235],[.985,.385,-.245],.028,'alu');
 both(s=>{for(let i=0;i<6;i++)b.cyl([.985,.325,s*(.275+i*.022)],[.985,.325,s*(.286+i*.022)],.034-i*.002,'rub',.026-i*.002,24);b.cyl([.985,.325,s*.39],[1.115,.30,s*.575],.0075,'steel');b.cyl([1.075,.308,s*.518],[1.115,.30,s*.575],.0115,'steel');b.ball([1.12,.30,s*.58],.017,'dark')});
 b.cyl([.97,.40,-.247],[.955,.42,-.252],.017,'dark');b.cyl([.955,.42,-.252],[.70,.61,-.33],.0095,'steel');b.cyl([.715,.60,-.326],[.685,.622,-.335],.018,'dark');b.cyl([.70,.61,-.33],[.31,.83,-.36],.0125,'dark');b.cyl([.52,.712,-.345],[.33,.82,-.358],.026,'dark');
 b.flush(...put(c))}

/* front struts, arms, bar */
{const c=part('h_struts','Front struts and springs','MacPherson struts. The damper, spring and top mount are one leg that also locates the wheel, so the whole thing turns when you steer.',[['Type','MacPherson strut'],['Coils and lengths','estimated']],[0,0,360],'chassis'),b=new Bin();
 both(s=>{const top=[1.215,.745,s*.545],lo=[1.258,.36,s*.585],at=k=>top.map((v,i)=>v+(lo[i]-v)*k);
  b.cyl(at(.52),lo,.026,'dark');b.cyl(at(.02),at(.6),.011,'steel');b.cyl(at(.54),at(.56),.066,'dark',.066,32);b.coil(at(.555),at(.07),.057,.0062,5.2,'spring');b.cyl(at(.002),at(.06),.062,'rub',.052,32);b.cyl(at(.09),at(.34),.02,'rub',.017);
  
  b.box(.06,.075,.032,'forge',[1.258,.365,s*.592],[0,0,.1],.008)});
 b.flush(...put(c))}
{const c=part('h_arms','Control arms and anti-roll bar','Each arm holds the bottom of a wheel in place through two rubber bushes and a ball joint. The bar behind them twists when the car leans and pushes back.',[['Arms','one per side, forged'],['Bar diameter','24 mm','e']],[0,-120,-150],'chassis'),b=new Bin();
 both(s=>{const J=[1.264,.195,s*.60];b.tube([[1.22,.215,s*.37],[1.245,.205,s*.48],J],.0165,'forge',24);b.tube([J,[1.19,.198,s*.52],[1.06,.20,s*.42],[.985,.22,s*.365]],.0155,'forge',24);b.box(.085,.016,.05,'forge',[1.225,.199,s*.545],[0,0,0],.007);b.cyl([1.264,.185,s*.60],[1.264,.235,s*.60],.0145,'dark');b.ball(J,.021,'rub');
  b.tube([[.915,.30,s*.25],[.915,.30,s*.40],[.99,.285,s*.515],[1.11,.28,s*.545]],.0115,'dark',30);b.cyl([1.11,.28,s*.55],[1.245,.41,s*.565],.0055,'steel');b.box(.04,.035,.03,'rub',[.915,.30,s*.30],[0,0,0],.008)});
 b.cyl([.915,.30,-.25],[.915,.30,.25],.0115,'dark');b.flush(...put(c))}
{const c=part('h_hubs','Knuckles and hubs','The knuckle joins the strut, the lower arm and the tie rod. The hub turns inside it on one sealed bearing, and the wheel bolts to it.',[['Wheel bolts','4 per wheel'],['Bearing','one double-row unit','e']],[0,0,0],'chassis'),b=new Bin();
 both(s=>{b.box(.075,.23,.034,'iron',[FX,.30,s*.612],[0,0,.06],.014);b.cyl([FX,HY,s*.588],[FX,HY,s*.632],.047,'iron');b.cyl([1.12,.30,s*.592],[1.235,.305,s*.612],.0125,'iron');
  b.box(.07,.17,.034,'alu',[RX,.31,s*.612],[0,0,0],.012);b.cyl([RX,HY,s*.588],[RX,HY,s*.632],.045,'alu')});
 b.flush(...put(c))}

/* driveshafts and discs turn with the wheels */
const spin=[];
const spun=(c,at,dir,build)=>{const base=new T.Group(),g=new T.Group();base.position.copy(toE(...at));const d=V(dir[2],dir[0],dir[1]).normalize();base.quaternion.setFromUnitVectors(V(1,0,0),d);base.add(g);c.g.add(base);
 const b=new Bin();build(b);const q=new Bin();for(const[geo,m,mx]of b.L)q.add(geo,m,mx);q.flush((geo,m)=>mesh(geo,m,c.id,g),[0,0,0]);spin.push(g)};
{const c=part('h_shafts','Driveshafts','They carry engine torque from the differential to the front wheels. The gearbox sits to the left, so the right side needs an extra fixed shaft with its own bearing to keep both moving halves the same length.',[['Joints','two constant-velocity joints per side'],['Right side','with intermediate shaft and bearing'],['Shaft diameter','26 mm','e']],[0,-40,-60],'chassis');
 const boot=(b,z,s,big,sm,l,m)=>{const n=6;for(let i=0;i<n;i++){const r=big+(sm-big)*i/(n-1);b.cyl([0,0,z+s*l*i/n],[0,0,z+s*l*(i+.62)/n],r*.93,m,r,30)}};
 const half=(s,z0,zo)=>{const A=[DX,DY,z0],B=[FX,HY,zo],d=B.map((v,i)=>v-A[i]),L=Math.hypot(...d);
  spun(c,A,[0,0,1],b=>{b.cyl([0,0,-s*.035],[0,0,s*.03],.042,'forge',.042,36);b.cyl([0,0,-s*.055],[0,0,-s*.035],.03,'steel')});
  spun(c,A,d.map(v=>v*s),b=>{b.cyl([0,0,s*.03],[0,0,s*(L-.02)],.013,'dark');boot(b,s*.03,s,.041,.019,.075,'rub');boot(b,s*(L-.035),-s,.041,.019,.075,'rub')});
  spun(c,B,[0,0,1],b=>{b.cyl([0,0,-s*.03],[0,0,s*.028],.041,'forge',.043,36);b.cyl([0,0,s*.028],[0,0,s*.13],.0145,'steel');b.cyl([0,0,s*.108],[0,0,s*.128],.02,'zinc',.02,6)})};
 half(-1,-.335,-.565);half(1,.235,.565);
 spun(c,[DX,DY,.05],[0,0,1],b=>{b.cyl([0,0,-.165],[0,0,.15],.0145,'steel');b.cyl([0,0,.05],[0,0,.075],.034,'steel',.034,32)});
 const b=new Bin();b.turn([[.035,-.014],[.052,-.014],[.052,.014],[.035,.014]],'alu',[DX,DY,.1125]);b.box(.05,.03,.026,'alu',[DX+.045,DY+.045,.1125],[0,0,.8],.006);b.flush(...put(c))}
const brakes=part('h_brakes','Brakes','Fluid from the master cylinder squeezes the pads against the discs. The front discs have air channels inside, because they do most of the work. The rear calipers also hold the handbrake.',[['Front discs','276 mm, vented'],['Rear discs','259 mm, solid'],['Calipers','sliding, one piston each'],['Front calipers','ahead of the axle']],[0,0,0],'chassis');
{both(s=>{
  spun(brakes,[FX,HY,0],[0,0,1],b=>{const z=s*.666;
   for(const k of[-1,1])b.turn([[.082,z+k*.0045],[.138,z+k*.0045],[.138,z+k*.011],[.082,z+k*.011]],'mach',[0,0,0],72);
   for(let i=0;i<36;i++){const a=i/36*2*PI;b.box(.05,.004,.0092,'iron',[Math.cos(a)*.110,Math.sin(a)*.110,z],[0,0,a],.001)}
   b.turn([[.028,z+s*.012],[.084,z+s*.012],[.084,z+s*.040],[.074,z+s*.046],[.028,z+s*.046]],'iron',[0,0,0],48);b.cyl([0,0,z-s*.03],[0,0,z+s*.062],.027,'zinc');for(let i=0;i<4;i++){const a=i*PI/2+.785;b.cyl([Math.cos(a)*.05,Math.sin(a)*.05,z+s*.045],[Math.cos(a)*.05,Math.sin(a)*.05,z+s*.105],.0065,'steel',.0065,6)}});
  const b=new Bin(),z=s*.666,F=a=>[FX+Math.cos(a)*.128,HY+Math.sin(a)*.128],a=.38;
  {const[x,y]=F(a);b.box(.062,.135,.034,'case',[x,y,z-s*.036],[0,0,a],.012);b.box(.05,.115,.02,'case',[x,y,z+s*.026],[0,0,a],.008);b.box(.018,.10,.075,'case',[x+Math.cos(a)*.024,y+Math.sin(a)*.024,z-s*.005],[0,0,a],.007);for(const k of[-1,1])b.box(.045,.10,.0085,'fric',[x-Math.cos(a)*.008,y-Math.sin(a)*.008,z+k*.0155],[0,0,a],.002);b.cyl([x,y,z-s*.05],[x,y,z-s*.066],.025,'alu');b.tube([[x,y,z-s*.06],[x-.03,y+.07,s*.57],[1.30,.49,s*.535],[1.16,.50,s*.52],[1.09,.47,s*.505]],.0055,'rub',30,8)}
  b.turn([[.03,s*.633],[.145,s*.633],[.145,s*.6345],[.03,s*.6345]],'dark',[FX,HY,0],48);
  // rear: solid disc, stationary
  const zr=s*.668;b.turn([[.078,zr-.005],[.1295,zr-.005],[.1295,zr+.005],[.078,zr+.005]],'mach',[RX,HY,0],72);b.turn([[.028,zr+s*.004],[.080,zr+s*.004],[.080,zr+s*.036],[.070,zr+s*.042],[.028,zr+s*.042]],'iron',[RX,HY,0],48);b.cyl([RX,HY,zr-s*.03],[RX,HY,zr+s*.06],.026,'zinc');
  {const a=.5,x=RX+Math.cos(a)*.12,y=HY+Math.sin(a)*.12;b.box(.055,.105,.03,'case',[x,y,zr-s*.028],[0,0,a],.01);b.box(.04,.09,.016,'case',[x,y,zr+s*.018],[0,0,a],.007);b.box(.016,.08,.058,'case',[x+Math.cos(a)*.02,y+Math.sin(a)*.02,zr-s*.004],[0,0,a],.006);b.cyl([x,y,zr-s*.04],[x,y,zr-s*.06],.02,'alu');b.tube([[x,y,zr-s*.055],[-.98,.42,s*.55],[-.80,.29,s*.40],[-.45,.225,s*.17],[-.25,.215,s*.09]],.0055,'rub',36,8)}
  b.flush(...put(brakes))})}

/* rear axle */
{const c=part('h_rear','Rear suspension','Three links hold each rear wheel: a long arm that runs forward to the body and two short ones across the car. That keeps the tyre square to the road as the car leans.',[['Type','multi-link'],['Springs','coil over the damper'],['Link shapes','estimated']],[0,-420,-60],'chassis'),b=new Bin();
 b.box(.09,.05,.62,'dark',[-1.215,.315,0],[0,0,0],.016);b.box(.05,.035,.56,'dark',[-1.10,.35,0],[0,0,0],.012);
 both(s=>{b.box(.07,.17,.03,'dark',[-1.205,.315,s*.285],[0,0,0],.01);
  b.tube([[-.72,.285,s*.545],[-.86,.255,s*.555],[-1.03,.265,s*.585],[-1.18,.30,s*.60]],.0215,'alu',30);b.cyl([-.72,.285,s*.51],[-.72,.285,s*.58],.034,'rub');b.cyl([-.72,.285,s*.505],[-.72,.285,s*.585],.0095,'zinc');
  b.cyl([-1.20,.385,s*.29],[-1.205,.385,s*.595],.0115,'forge');b.cyl([-1.225,.235,s*.27],[-1.215,.232,s*.60],.0145,'forge');
  for(const[x,y,z]of[[-1.20,.385,.30],[-1.205,.385,.585],[-1.225,.235,.29],[-1.215,.232,.585]])b.cyl([x-.022,y,s*z],[x+.022,y,s*z],.0185,'rub');
  const lo=[-1.262,.255,s*.592],top=[-1.235,.70,s*.592],at=k=>lo.map((v,i)=>v+(top[i]-v)*k);b.cyl(lo,at(.45),.0215,'dark');b.cyl(at(.4),at(.98),.0075,'steel');b.cyl(at(.36),at(.375),.041,'dark',.041,30);b.coil(at(.375),at(.94),.0355,.0055,6,'spring');b.cyl(at(.94),at(1),.040,'rub',.036,30)});
 b.tube([[-1.04,.29,-.52],[-1.06,.30,-.40],[-1.06,.30,0],[-1.06,.30,.40],[-1.04,.29,.52]],.0085,'dark',50);b.flush(...put(c))}

/* exhaust */
{const c=part('h_exhaust','Exhaust system','From the front catalyst the gas goes through a flexible joint, along the centre tunnel, through one resonator and into a wide rear silencer. Both tailpipes leave in the middle of the bumper.',[['Outlets','two, centre'],['Pipe diameter','55 mm','e'],['Silencer shapes','estimated']],[0,-420,-170],'chassis',{shell:true}),b=new Bin();
 b.tube([[1.125,.315,.127],[1.122,.268,.120],[1.085,.222,.105],[1.0,.212,.085],[.90,.216,.075],[.78,.225,.055],[.60,.243,.025],[.48,.250,.022],[.30,.250,.010],[.10,.250,0],[-.02,.250,0]],.0272,'exh',90,20);
 b.turn([[.030,-.01],[.05,-.01],[.05,0],[.030,0]],'exh',[1.123,.30,.127],32);for(let i=0;i<9;i++)b.cyl([.90-i*.0125,.2175+i*.001,.0745-i*.002],[.893-i*.0125,.218+i*.001,.0735-i*.002],.035,'steel',.031,24);
 b.cyl([-.03,.25,0],[-.075,.25,0],.028,'exh',.062,36);b.cyl([-.075,.25,0],[-.40,.25,0],.062,'alud',.062,40);b.cyl([-.40,.25,0],[-.445,.25,0],.062,'exh',.028,36);
 b.tube([[-.44,.25,0],[-.60,.248,0],[-.90,.232,0],[-1.10,.215,0],[-1.25,.215,0],[-1.35,.225,0]],.0272,'exh',50,20);
 {const s=new T.Shape(),w=.31,h=.063,r=.06;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,0);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,0);s.quadraticCurveTo(-w,-h,-w+r,-h);const g=new T.ExtrudeGeometry(s,{depth:.19,bevelEnabled:true,bevelThickness:.012,bevelSize:.010,bevelSegments:3,curveSegments:14});g.rotateY(-PI/2);b.add(g,'alud',new T.Matrix4().makeTranslation(-1.355,.228,0))}
 both(s=>{b.tube([[-1.55,.232,s*.04],[-1.60,.252,s*.041],[-1.66,.279,s*.042],[-1.70,.283,s*.042]],.022,'exh',24,18);b.turn([[.0275,-.06],[.031,-.06],[.031,.06],[.0275,.06]],'mach',[0,0,0],36);const L=b.L.at(-1);L[2]=new T.Matrix4().compose(V(-1.695,.283,s*.042),new T.Quaternion().setFromEuler(new T.Euler(0,PI/2,0)),V(1,1,1));
  b.cyl([-1.45,.30,s*.25],[-1.45,.345,s*.25],.006,'steel');b.box(.035,.045,.02,'rub',[-1.45,.335,s*.25],[0,0,0],.006)});
 b.flush(...put(c))}

/* fuel */
{const c=part('h_tank','Fuel tank','A moulded plastic tank under the rear seat, in the safest part of the car. It is shaped like a saddle so the exhaust can pass beneath the middle. The filler is on the driver side, as on this car.',[['Capacity','50 L (13.2 US gal)'],['Outline','estimated']],[0,-60,-150],'chassis',{shell:true}),b=new Bin();
 both(s=>{b.box(.345,.125,.40,'plas',[-.765,.262,s*.285],[0,0,0],.03);b.box(.022,.004,.33,'dark',[-.70,.1985,s*.285],[0,0,0],.0015);b.box(.022,.004,.33,'dark',[-.83,.1985,s*.285],[0,0,0],.0015)});b.box(.33,.045,.26,'plas',[-.765,.302,0],[0,0,0],.018);
 b.cyl([-.765,.322,.24],[-.765,.334,.24],.055,'plas');b.cyl([-.765,.334,.24],[-.765,.342,.24],.045,'zinc');
 b.tube([[-.86,.27,-.46],[-.93,.30,-.55],[-.955,.45,-.60],[-.965,.68,-.67],[-.972,.82,-.735]],.0235,'rub',44);b.cyl([-.972,.815,-.733],[-.975,.845,-.768],.035,'plas');
 b.flush(...put(c))}
{const c=part('h_lines','Fuel lines','Two thin pipes run from the tank along the floor to the engine. One feeds the injectors, the other returns vapour from the tank to be burned.',[['Route','estimated']],[0,-60,-60],'chassis'),b=new Bin();
 b.tube([[-.76,.33,.20],[-.62,.30,.19],[-.50,.222,.19],[.20,.222,.20],[.62,.222,.22],[.82,.36,.25],[.885,.44,.26],[.93,.60,.27],[1.02,.72,.30],[1.30,.72,.31],[1.42,.695,.285]],.0045,'steel',90,8);
 b.tube([[-.76,.33,.215],[-.62,.30,.205],[-.50,.222,.205],[.20,.222,.215],[.62,.222,.235],[.82,.36,.265],[.885,.44,.275],[.93,.60,.285],[1.02,.735,.315],[1.31,.735,.325],[1.45,.70,.25]],.0038,'dark',90,8);b.flush(...put(c))}
return{spin,brakes};
}
export const CARASM=[
 {id:'k_body',name:'Body and panels',scope:'car',mode:'solid',cam:[[-115,-1200,330],52,16,8600],c:['c_body','c_hood','c_doorl','c_doorr','c_hatch','h_floor','h_towers']},
 {id:'k_cabin',name:'Cabin',scope:'car',mode:'solid',cam:[[-115,-1500,330],-38,34,4700],c:['c_dash','c_wheel','c_console','c_seats','c_rear','c_trim','c_hvac','h_floor','b_shift']},
 {id:'k_drive',name:'Wheels, axles and brakes',scope:'car',mode:'solid',cam:[[-115,-180,-30],60,16,3900],c:['h_wheels','h_shafts','h_brakes','h_hubs','diff','lay1','lay2','gin','b_ln_front','b_ln_rear','b_master','b_brakeres','b_booster','b_abs','b_ln_mc','h_cables']},
 {id:'k_susp',name:'Suspension and steering',scope:'car',mode:'solid',cam:[[-115,-1250,60],46,24,6400],c:['h_struts','h_towers','h_arms','h_subframe','h_hubs','h_rack','h_rear','c_wheel','b_ps_pump','b_ps_mount','b_ps_res','b_ps_hoses','b_ps_press','b_ps_cooler']},
 {id:'k_exh',name:'Exhaust and fuel',scope:'car',mode:'solid',cam:[[-115,-1450,20],38,22,6400],c:['exh','cat','e_lambda','h_exhaust','h_tank','h_lines','h_evap','h_tunnel','fuel']}];
