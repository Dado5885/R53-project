// Shared geometry helpers for the car, cabin and chassis.
// Car axes, in metres: x forward, y up, z toward the passenger side.
// Engine axes, in millimetres: x toward the passenger side, y forward, z up, crank at the origin.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const X0=1.34,Y0=.375,Z0=.115; // where the crank sits in the car
export const TOE=new T.Matrix4().makeBasis(new T.Vector3(0,1000,0),new T.Vector3(0,0,1000),new T.Vector3(1000,0,0)).setPosition(-Z0*1000,-X0*1000,-Y0*1000);
export const toE=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(TOE);
// the car's colours were picked for a dimmer scene; this keeps them rich under the studio lights
export const lin=c=>{const k=new T.Color().setStyle(c,T.LinearSRGBColorSpace);return k.setRGB(k.r**1.75,k.g**1.75,k.b**1.75,T.LinearSRGBColorSpace)};
const PI=Math.PI,V=(...a)=>new T.Vector3(...a),UP=V(0,1,0);

// Collects geometry in car axes, then merges it into one mesh per material and part.
export class Bin{
  constructor(){this.L=[]}
  add(g,mat,m){this.L.push([g,mat,m||new T.Matrix4()]);return this}
  take(group){group.updateMatrixWorld(true);group.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;
    if(Array.isArray(o.material)){for(const s of g.groups){const h=g.clone();h.clearGroups();h.setIndex(Array.from(g.index.array.slice(s.start,s.start+s.count)));this.add(h,o.material[s.materialIndex],o.matrixWorld.clone())}}
    else this.add(g,o.material,o.matrixWorld.clone())});return this}
  // pivot (car axes) becomes the origin of the result; out(geometry, material) receives each merged mesh
  flush(out,pivot){const by=new Map(),P=pivot?toE(...pivot):V(0,0,0),W=new T.Matrix4().makeTranslation(-P.x,-P.y,-P.z).multiply(TOE);
    for(const[g0,mat,m]of this.L){const src=g0.clone(),g=new T.BufferGeometry(),n=src.attributes.position.count;
      g.setAttribute('position',src.attributes.position);g.setAttribute('normal',src.attributes.normal);
      g.setAttribute('uv',src.attributes.uv||new T.Float32BufferAttribute(new Float32Array(n*2),2));
      g.setIndex(src.index?Array.from(src.index.array):[...Array(n).keys()]);g.applyMatrix4(new T.Matrix4().multiplyMatrices(W,m));
      if(typeof mat=='string')g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(.95),3));
      if(!by.has(mat))by.set(mat,[]);by.get(mat).push(g)}
    for(const[mat,L]of by)out(L.length>1?mergeGeometries(L):L[0],mat);this.L=[]}

  /* solids */
  cyl(a,b,r,mat,r2=r,n=28){a=V(...a);b=V(...b);const d=b.clone().sub(a),l=d.length();
    return this.add(new T.CylinderGeometry(r2,r,l,n),mat,new T.Matrix4().compose(a.add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(UP,d.normalize()),V(1,1,1)))}
  ball(p,r,mat,s=[1,1,1]){return this.add(new T.SphereGeometry(r,22,14),mat,new T.Matrix4().compose(V(...p),new T.Quaternion(),V(...s)))}
  box(w,h,d,mat,p,rot=[0,0,0],r=.006){return this.add(rbox(w,h,d,r),mat,new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...rot)),V(1,1,1)))}
  tube(pts,r,mat,n=40,q=14){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal');this.add(new T.TubeGeometry(c,n,r,q),mat);this.ball(pts[0],r*.98,mat);return this.ball(pts.at(-1),r*.98,mat)}
  // turned part: profile of [radius, z] points, closed, revolved about the car's z axis at p
  turn(prof,mat,p,n=56,flip){const L=[...prof,prof[0]].map(([r,z])=>new T.Vector2(Math.max(r,1e-5),z)),g=new T.LatheGeometry(L,n);g.rotateX(PI/2);if(flip)g.rotateY(PI);
    return this.add(g.toNonIndexed(),mat,new T.Matrix4().makeTranslation(...p))}
  coil(a,b,R,w,turns,mat){a=V(...a);b=V(...b);const d=b.clone().sub(a),l=d.length(),pts=[],n=Math.round(turns*18);
    for(let i=0;i<=n;i++){const t=i/n,f=t*2*PI*turns,e=Math.min(1,Math.max(0,(t*turns-.7)/(turns-1.4)));pts.push(V(Math.cos(f)*R,w+(l-2*w)*e,Math.sin(f)*R))}
    return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),n*2,w,9),mat,new T.Matrix4().compose(a,new T.Quaternion().setFromUnitVectors(UP,d.normalize()),V(1,1,1)))}
  // closed sheet from a height function y=f(x,z), t thick, over the given x and z stations
  sheet(xs,zs,f,t,mat){const P=[],I=[],n=xs.length,m=zs.length,at=(i,j,k)=>(i*m+j)*2+k;
    for(const x of xs)for(const z of zs){const y=f(x,z);P.push(x,y,z,x,y-t,z)}
    const q=(a,b,c,d)=>I.push(a,b,c,a,c,d);
    for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){q(at(i,j,0),at(i,j+1,0),at(i+1,j+1,0),at(i+1,j,0));q(at(i,j,1),at(i+1,j,1),at(i+1,j+1,1),at(i,j+1,1))}
    for(let i=0;i<n-1;i++){q(at(i,0,0),at(i+1,0,0),at(i+1,0,1),at(i,0,1));q(at(i,m-1,0),at(i,m-1,1),at(i+1,m-1,1),at(i+1,m-1,0))}
    for(let j=0;j<m-1;j++){q(at(0,j,0),at(0,j,1),at(0,j+1,1),at(0,j+1,0));q(at(n-1,j,0),at(n-1,j+1,0),at(n-1,j+1,1),at(n-1,j,1))}
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g=toCreased(g,.7);return this.add(g,mat)}
  // outline in the car's side view (x,y), extruded from z0 to z1
  side(pts,z0,z1,mat,b=.004){const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));const g=new T.ExtrudeGeometry(s,{depth:Math.abs(z1-z0)-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:12});return this.add(g,mat,new T.Matrix4().makeTranslation(0,0,Math.min(z0,z1)+b))}
}
export function toCreased(g,ang){if(g.index)g=g.toNonIndexed();const p=g.attributes.position,n=p.count,F=[],M=new Map(),k=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(5)).join(),a=V(),b=V(),c=V();
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);const f=b.clone().cross(c);F.push(f);for(let j=0;j<3;j++){const q=k(i+j);M.has(q)?M.get(q).push(f):M.set(q,[f])}}
  const N=new Float32Array(n*3),u=V();for(let i=0;i<n;i++){const f=F[i/3|0],fn=f.clone().normalize();u.set(0,0,0);for(const h of M.get(k(i)))if(h.clone().normalize().dot(fn)>Math.cos(ang))u.add(h);u.normalize();N.set([u.x,u.y,u.z],i*3)}
  g.setAttribute('normal',new T.BufferAttribute(N,3));return g}
export function rbox(w,h,d,r=.02){r=Math.min(r,w/2.2,h/2.2,d/2.2);const W=w-2*r,H=h-2*r,x=W/2,y=H/2,c=Math.min(r,x,y)*.9,s=new T.Shape();
  s.moveTo(-x+c,-y);s.lineTo(x-c,-y);s.quadraticCurveTo(x,-y,x,-y+c);s.lineTo(x,y-c);s.quadraticCurveTo(x,y,x-c,y);s.lineTo(-x+c,y);s.quadraticCurveTo(-x,y,-x,y-c);s.lineTo(-x,-y+c);s.quadraticCurveTo(-x,-y,-x+c,-y);
  const D=Math.max(d-2*r,.001),g=new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:4});g.translate(0,0,-D/2);return g}
