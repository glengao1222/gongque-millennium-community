import * as T from './vendor/three.module.js';
import {createPalaceWater} from './forbidden-city-water.js';

export function createCommunityPalace(anchors,snow) {
  const model=new T.Group();
  const material=color=>new T.MeshStandardMaterial({color,roughness:.88});
  const wall=material(0x8f3529), roof=material(0xb68b43), stone=material(0xb9ac91);
  const wood=material(0x5d332a), trim=material(0x3d6456), garden=material(0x586740), walkPaving=material(0x9c917c);
  for(const part of [roof,stone,garden])snow.apply(part);
  function mount(mesh,x,y,z) {
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    model.add(mesh);
    return mesh;
  }
  function box(x,y,z,w,h,d,finish) {
    return mount(new T.Mesh(new T.BoxGeometry(w,h,d),finish),x,y,z);
  }
  function paving(x,z,w,d) {box(x,-.24,z,w,.42,d,stone);}
  paving(0,-4.1,76,93.6);
  paving(0,46.4,76,6.1);
  box(0,-.033,-4.5,2.35,.02,93.1,walkPaving);
  box(0,-.033,46.7,2.35,.02,4.1,walkPaving);
  for(const x of [-14,14]) for(const z of [-30,-19,-9,6,19,31]){
    box(x,-.023,z,17,.021,.32,walkPaving);
  }
  const water=box(0,-.14,43.64,77,.04,2.42,createPalaceWater());
  water.castShadow=false;
  for(let i=-2;i<=2;i++){
    const x=i*1.45,w=i===0?1.12:.83;
    box(x,.035,43.65,w,.16,2.7,stone);
    for(const side of [-1,1])box(x+side*w*.53,.24,43.65,.10,.22,2.74,stone);
  }
  function hip(x,y,z,w,d,h) {
    const vertices=[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2,-w*.33,h,0,w*.33,h,0];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0,0,1,2,0,2,3]);
    const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();
    mount(new T.Mesh(flat,roof),x,y,z);
  }
  function hall(x,z,w,d,h,{platform=.20,open=false,double=false}={}) {
    box(x,platform/2,z,w+1.02,platform,d+.78,stone);
    if(!open)box(x,platform+h*.33,z,w*.89,h*.66,d*.73,wall);
    for(let i=0;i<7;i++){
      const px=x+(i/6-.5)*w*.87;
      if(open&&Math.abs(px-x)<.71)continue;
      for(const dz of [-.40,.40])box(px,platform+h*.34,z+dz*d,.12,h*.68,.12,wall);
      if(!open&&i<6)box(px+w*.074,platform+h*.25,z+d*.37,w*.085,h*.37,.04,wood);
    }
    box(x,platform+h*.69,z,w,h*.09,d*.90,trim);
    hip(x,platform+h*.76,z,w+.64,d+.58,h*.32);
    if(double)hip(x,platform+h*1.09,z,w*.78,d*.77,h*.34);
  }
  const axis=[
    ['meridian',10.6,3.9,2.1,{open:true,double:true}],
    ['taihe-gate',8.6,2.8,1.7,{open:true,double:true,platform:.14}],
    ['taihe-hall',9.7,4.7,2.35,{double:true,platform:.65}],
    ['zhonghe',3.6,3.3,1.45,{platform:.52}],
    ['baohe',7.3,3.5,1.98,{double:true,platform:.52}],
    ['qianqing-gate',4.9,2.8,1.42,{open:true}],
    ['qianqing',6.4,3.6,1.9,{double:true,platform:.40}],
    ['jiaotai',3.6,2.65,1.3,{platform:.30}],
    ['kunning',5.3,3.2,1.55,{platform:.28}],
    ['shenwu',7.5,3.1,2.0,{open:true,double:true}],
  ];
  const centre=new Set(axis.map(([id])=>id));
  for(const [id,w,d,h,options] of axis){
    const {x,z}=anchors[id];
    hall(x,id==='taihe-gate'?35.61:z,w,d,h,options);
  }
  for(const [id,{x,z}] of Object.entries(anchors)){
    if(centre.has(id)||id==='jinshui'||id==='garden')continue;
    hall(x,z,id==='cining'||id==='yangxin'?4.5:3.0,2.0,1.15);
  }
  for(const x of [-36.3,36.3]){
    box(x,.72,-10,.65,1.44,78,wall);
    box(x,.72,45,.65,1.44,8,wall);
  }
  for(const z of [-48.6,49.5]) for(const x of [-20.6,20.6])box(x,.72,z,30,1.44,.6,wall);
  for(const x of [-27,-17,17,27]) for(let z=-42;z<42;z+=8.5){
    if(Object.values(anchors).some(a=>Math.hypot(a.x-x,a.z-z)<3.2))continue;
    hall(x,z,4.7,2.2,1.02);
  }
  box(0,-.007,-41.5,11,.04,6.2,garden);
  return model;
}
