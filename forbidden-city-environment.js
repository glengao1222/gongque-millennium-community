import * as T from './vendor/three.module.js';
import { placePalaceTree } from './palace-tree-form.js';

const foliage = [
  ['#a99386','#cfa2a0','#67824b','#b37b87'],
  ['#788b46','#799f57','#496844','#617f42'],
  ['#a48346','#d0843f','#566343','#9d4c31'],
  ['#dbded6','#dce4e1','#a5b7ac','#cdd5d4']
];

export function createPalaceEnvironment(scene, data, project, anchors) {
  const axisLanterns=[46.7,45,42.1,39.6,37.4,32.25,29.9,27.5,25.1].flatMap(z=>
    [-2.1,2.1].map(x=>[new T.Vector3(x,0,z),true])
  );
  // Each pair sits on the approach or terrace below the entrance.
  const doorways=[
    ['meridian',1.9,.0,51.6],['taihe-gate',1.3,.12,36.5],
    ['taihe-hall',1.25,.62,21.2],['zhonghe',.61,.56,11.55],['baohe',1.05,.56,7.43],
    ['qianqing-gate',.95,.0,-5.75],['qianqing',1.02,.40,-13.93],
    ['jiaotai',.65,.38,-20.51],['kunning',.90,.36,-26.35],['shenwu',1.31,.0,-52.8],
  ];
  const entranceLanterns=doorways.flatMap(([id,x,y,z])=>
    [-1,1].map(side=>[new T.Vector3(anchors[id].x+side*x,y,z),true])
  );
  const positions=data.lamps.flatMap(([x,y,z,width])=>{
    const p=project([x,y,z]);
    if (p.y>.34 || Math.abs(p.x)<3.2) return [];
    const spread=T.MathUtils.clamp(width*.035,.65,1.6);
    return [-spread,spread].map(dx=>[p.clone().add(new T.Vector3(dx,0,.65)).setY(0),false]);
  }).concat(axisLanterns,entranceLanterns);
  const entrances=data.lamps.map(([x,y,z,width])=>
    [project([x,y,z]),T.MathUtils.clamp(width*.052,1.5,2.4),1.2,3.1]
  );
  for (const id of ['meridian','taihe-gate','taihe-hall','zhonghe','baohe','qianqing','jiaotai','kunning','shenwu']) {
    entrances.push([anchors[id],2.4,1.5,4.2]);
  }
  const trees=data.trees.filter(([x,y,z])=>{
    const point=project([x,y,z]);
    return !entrances.some(([door,halfWidth,behind,ahead])=>
      Math.abs(point.x-door.x)<halfWidth &&
      point.z>door.z-behind && point.z<door.z+ahead);
  });
  const trunk = new T.MeshStandardMaterial({color:0x593e30});
  const leaves = foliage[0].map(color => new T.MeshStandardMaterial({color}));
  const stems = new T.InstancedMesh(new T.CylinderGeometry(.5,.5,1,8),trunk,trees.length);
  const crown = new T.IcosahedronGeometry(1,1);
  const crowns = leaves.map((material,i) => new T.InstancedMesh(crown,material,4*Math.ceil((trees.length-i)/4)));
  const transform = new T.Object3D();
  function set(batch,index,base,x,y,z,sx,sy,sz,rotation=0) {
    transform.position.copy(base).add(new T.Vector3(x,y,z));
    transform.scale.set(sx,sy,sz);
    transform.rotation.set(0,rotation,0);
    transform.updateMatrix();
    batch.setMatrixAt(index,transform.matrix);
  }
  let seed=311;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  trees.forEach(([x,y,z,height],i) => {
    const base = project([x,y,z]);
    let part=0;
    placePalaceTree(random,T.MathUtils.clamp(height*.032,.13,.37),
      (...args)=>set(stems,i,base,...args),
      (...args)=>set(crowns[i%4],Math.floor(i/4)*4+part++,base,...args));
  });
  for (const batch of [stems,...crowns]) {
    batch.castShadow=batch.receiveShadow=true;
    batch.computeBoundingSphere();
    scene.add(batch);
  }

  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const context=canvas.getContext('2d');
  const gradient=context.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'rgba(255,225,155,.94)');
  gradient.addColorStop(.26,'rgba(255,189,88,.58)');
  gradient.addColorStop(.68,'rgba(255,150,52,.16)');
  gradient.addColorStop(1,'rgba(255,133,35,0)');
  context.fillStyle=gradient;
  context.fillRect(0,0,64,64);
  const glow=new T.CanvasTexture(canvas);
  glow.colorSpace=T.SRGBColorSpace;
  const lampGroup=new T.Group();
  const frame=new T.MeshStandardMaterial({color:0x50352c,roughness:.78});
  const glass=new T.MeshBasicMaterial({color:0xffc579,toneMapped:false});
  const foot=new T.InstancedMesh(new T.BoxGeometry(.08,.20,.08),frame,positions.length);
  const caps=new T.InstancedMesh(new T.BoxGeometry(.17,.045,.17),frame,positions.length*2);
  const lamps=new T.InstancedMesh(new T.BoxGeometry(.12,.14,.12),glass,positions.length);
  const poolGeometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const poolMaterial=new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const pools=new T.InstancedMesh(poolGeometry,poolMaterial,positions.length);
  const halo=new T.InstancedMesh(poolGeometry,poolMaterial,axisLanterns.length+entranceLanterns.length);
  let axisIndex=0;
  positions.forEach(([p,axis],i)=>{
    set(foot,i,p,0,.10,0,1,1,1);
    set(lamps,i,p,0,.23,0,1,1,1);
    set(caps,2*i,p,0,.15,0,1,1,1);
    set(caps,2*i+1,p,0,.31,0,1,1,1);
    set(pools,i,p,0,.025,0,axis?2.9:1.35,1,axis?3.6:1.35);
    if (axis) set(halo,axisIndex++,p,0,.027,0,1.65,1,2.1);
  });
  lampGroup.add(pools,halo,foot,caps,lamps);
  const entranceLights=Array.from({length:4},()=>new T.PointLight(0xffbf78,2.15,3.65,1.55));
  lampGroup.add(...entranceLights);
  scene.add(lampGroup);
  function aimAt(id,position) {
    const own=doorways.findIndex(([site])=>site===id);
    const nearest=position
      ? doorways.map(([, ,y,z],i)=>[i,Math.hypot(position.x,position.y-y,position.z-z)])
        .sort((a,b)=>a[1]-b[1]).map(([i])=>i)
      : [2,6];
    const selected=own<0?nearest.slice(0,2):[own,nearest.find(i=>i!==own)??(own===2?6:2)];
    selected.forEach((door,i)=>{
      for(let side=0;side<2;side++){
        entranceLights[i*2+side].position.copy(entranceLanterns[door*2+side][0]);
        entranceLights[i*2+side].position.y+=.28;
      }
    });
  }
  aimAt();
  return {
    lamps:positions.length,
    aimAt,
    trees:trees.length,
    set(day,season){
      leaves.forEach((material,i)=>material.color.set(foliage[season][i]));
      lampGroup.visible=!day;
    }
  };
}
