import * as T from './vendor/three.module.js';

// Exterior nameboards, aligned to the south elevation of the imported halls.
export const hallPlaques={
  'taihe-hall':{name:'太和殿',inside:'建極綏猷',position:[.021,2.405,19.982],size:[.23,.32]},
  zhonghe:{name:'中和殿',inside:'允執厥中',position:[-.004,1.043,11.355],size:[.16,.216]},
  baohe:{name:'保和殿',inside:'皇建有極',position:[-.012,2.128,6.322],size:[.22,.30]},
  jiaotai:{name:'交泰殿',inside:'無為',position:[-.01,.866,-21.078],size:[.15,.202]},
  // [x, y, z] are the center of the nameboard at the exterior elevation.
  meridian:{name:'午门',position:[.007,2.39,50.29],size:[.27,.4]},
  donghua:{name:'东华门',position:[38.18,2.29,39.93],size:[.24,.34],angle:Math.PI/2},
  xihua:{name:'西华门',position:[-38.37,2.28,39.93],size:[.24,.34],angle:-Math.PI/2},
  shenwu:{name:'神武门',position:[-.04,2.38,-51.58],size:[.26,.37],angle:Math.PI},
  'wenhua-gate':{name:'文华门',position:[20.04,.57,38.54],size:[.144,.205]},
  wenhua:{name:'文华殿',position:[19.82,.68,32.65],size:[.157,.219]},
  'wuying-gate':{name:'武英门',position:[-22.82,.66,38.92],size:[.144,.205]},
  wuying:{name:'武英殿',position:[-22.82,.71,34.85],size:[.167,.225]},
  'taihe-gate':{name:'太和门',position:[-.054,1.55,35.46],size:[.246,.355]},
  'qianqing-gate':{name:'乾清门',position:[.006,.97,-6.55],size:[.188,.27]},
  qianqing:{name:'乾清宫',position:[-.034,1.68,-14.83],size:[.20,.289]},
  kunning:{name:'坤宁宫',position:[-.034,1.36,-27.11],size:[.195,.272]},
  yangxin:{name:'养心殿',position:[-11.906,.652,-10.385],size:[.157,.218],dragons:4},
  fengxian:{name:'奉先殿',position:[19.31,.678,-9.116],size:[.176,.235],dragons:9},
  zhaigong:{name:'斋宫',position:[10.019,.73,-10.176],size:[.146,.207]},
  'cining-gate':{name:'慈宁门',position:[-24.25,.64,.536],size:[.146,.207]},
  cining:{name:'慈宁宫',position:[-24.248,.837,-4.52],size:[.182,.245]},
  shoukang:{name:'寿康宫',position:[-31.363,.69,-10.9],size:[.147,.203]},
  chonghua:{name:'重华宫',position:[-10.13,.65,-40.578],size:[.142,.20]},
  jianfu:{name:'建福宫',position:[-23.12,.608,-37.466],size:[.146,.21]},
  shufang:{name:'漱芳斋',position:[-5.54,.571,-39.49],size:[.148,.207]},
  jingren:{name:'景仁宫',position:[10.019,.603,-19.168],size:[.139,.196]},
  chengqian:{name:'承乾宫',position:[10.019,.62,-25.251],size:[.139,.196]},
  zhongcui:{name:'钟粹宫',position:[10.019,.73,-30.66],size:[.139,.196]},
  yanxi:{name:'延禧宫',position:[21.199,.62,-19.12],size:[.139,.196]},
  yonghe:{name:'永和宫',position:[16.117,.73,-25.23],size:[.139,.196]},
  jingyang:{name:'景阳宫',position:[16.117,.73,-30.66],size:[.139,.196]},
  yongshou:{name:'永寿宫',position:[-10.309,.56,-22.09],size:[.139,.196]},
  yikun:{name:'翊坤宫',position:[-10.309,.54,-25.92],size:[.139,.196]},
  chuxiu:{name:'储秀宫',position:[-10.309,.48,-31.63],size:[.139,.196]},
  taiji:{name:'太极殿',position:[-16.553,.77,-19.66],size:[.139,.196]},
  changchun:{name:'长春宫',position:[-16.407,.46,-26.06],size:[.139,.196]},
  xianfu:{name:'咸福宫',position:[-16.553,.55,-29.338],size:[.139,.196]},
  tihe:{name:'体和殿',position:[-10.31,.6,-29.7],size:[.139,.196]},
};

const historicalNames={
  午门:'午門',东华门:'東華門',西华门:'西華門',神武门:'神武門',
  文华门:'文華門',文华殿:'文華殿',武英门:'武英門',太和门:'太和門',
  乾清门:'乾清門',乾清宫:'乾清宮',坤宁宫:'坤寧宮',养心殿:'養心殿',斋宫:'齋宮',
  慈宁门:'慈寧門',慈宁宫:'慈寧宮',寿康宫:'壽康宮',重华宫:'重華宮',建福宫:'建福宮',
  漱芳斋:'漱芳齋',景仁宫:'景仁宮',承乾宫:'承乾宮',钟粹宫:'鍾粹宮',延禧宫:'延禧宮',
  永和宫:'永和宮',景阳宫:'景陽宮',永寿宫:'永壽宮',翊坤宫:'翊坤宮',储秀宫:'儲秀宮',
  太极殿:'太極殿',长春宫:'長春宮',咸福宫:'咸福宮',体和殿:'體和殿',
};
function drawRelief(ctx,dragons) {
  const positions=[[47,47],[273,47],[66,393],[254,393]];
  if (dragons===9) positions.push([160,38],[61,151],[259,151],[62,277],[258,277]);
  ctx.save();
  ctx.strokeStyle='#d9a051';
  ctx.fillStyle='#d9a051';
  ctx.lineWidth=2.5;
  for(const [x,y] of positions) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(y<60?0:Math.PI/2);
    if(x>160) ctx.scale(-1,1);
    ctx.stroke(new Path2D('M-15 3 Q-19 14 -9 14 Q4 15 3 4 Q2 -2 -4 0 Q-9 2 -7 6 Q-5 9 -1 6 M3 5 Q10 7 12 0 L18 -2 L14 -5 L10 -4 L9 -8 M3 5 L5 12 L10 14 M-12 12 L-15 17 M-6 0 L-12 -4 L-16 -3'));
    ctx.beginPath();ctx.arc(12,-2,1.6,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function mountHallPlaques(scene, model, sideIds) {
  const sidePlaques=new Map();
  for (const [id,{name,position,size,angle=0,dragons}] of Object.entries(hallPlaques)) {
    const canvas=document.createElement('canvas');
    canvas.width=320;
    canvas.height=448;
    const ctx=canvas.getContext('2d');
    const frame=new Path2D('M25 39 Q55 17 98 30 Q158 3 220 30 Q265 16 295 39 Q310 59 285 73 L266 79 Q258 152 265 204 L268 335 Q269 372 282 395 Q285 422 267 432 Q248 426 233 397 Q160 424 88 397 Q72 424 53 432 Q34 423 38 395 Q53 371 52 335 L55 204 Q61 152 54 79 L35 73 Q10 59 25 39Z');
    const wood=ctx.createLinearGradient(20,0,300,440);
    wood.addColorStop(0,'#a66643');
    wood.addColorStop(.55,'#632c24');
    wood.addColorStop(1,'#8a5140');
    ctx.fillStyle=wood;
    ctx.fill(frame);
    ctx.strokeStyle='#c3834c';
    ctx.lineWidth=5;
    ctx.stroke(frame);
    ctx.fillStyle='#143671';
    ctx.fillRect(72,75,176,298);
    ctx.lineWidth=4;
    ctx.strokeRect(72,75,176,298);
    if (dragons) drawRelief(ctx,dragons);
    ctx.fillStyle='#e8bb59';
    ctx.font='700 76px "Kaiti SC", KaiTi, "Songti SC", serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.shadowColor='#6a4529';
    ctx.shadowOffsetY=2;
    const characters=[...(historicalNames[name]??name)];
    characters.forEach((char,i)=>ctx.fillText(char,160,223+(i-(characters.length-1)/2)*94));
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=8;
    const plaque=new T.Mesh(new T.PlaneGeometry(...size),new T.MeshStandardMaterial({
      map:texture,alphaTest:.5,roughness:.89,side:T.DoubleSide,
    }));
    plaque.name=name+'外檐匾';
    plaque.position.set(...position);
    plaque.rotation.y=angle;
    scene.add(plaque);
    if (sideIds.has(id)) sidePlaques.set(id,plaque);
  }
  const ray=new T.Raycaster(), towardCamera=new T.Vector3(), sample=new T.Vector3();
  const bounds=new T.Box3();
  let surfaces, previous;
  function isBlocked(plaque,camera) {
    if (!surfaces) {
      model.updateMatrixWorld(true);
      surfaces=model.children.map(mesh=>{
        mesh.computeBoundingBox();
        return [mesh,mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld)];
      });
    }
    camera.getWorldDirection(towardCamera).negate();
    const {width,height}=plaque.geometry.parameters;
    const radius=Math.hypot(width,height);
    const depth=Math.min(.9,towardCamera.dot(camera.position.clone().sub(plaque.position))-camera.near);
    if (depth<=0) return true;
    bounds.setFromPoints([plaque.position,plaque.position.clone().addScaledVector(towardCamera,depth)]);
    bounds.expandByScalar(radius);
    const candidates=surfaces.filter(([,box])=>box.intersectsBox(bounds)).map(([mesh])=>mesh);
    ray.far=Math.max(0,depth-.003);
    for (const [x,y] of [[0,0],[0,.36],[0,-.36],[-.25,.22],[.25,.22],[-.25,-.22],[.25,-.22]]) {
      sample.set(x*width,y*height,0).applyQuaternion(plaque.quaternion).add(plaque.position);
      ray.set(sample.addScaledVector(towardCamera,depth),towardCamera.clone().negate());
      if (ray.intersectObjects(candidates,false).length) return true;
    }
    return false;
  }
  return {
    reveal(id,camera) {
      // Side inscriptions are only legible in their own exterior view.
      if (previous) previous.visible=false;
      previous=sidePlaques.get(id);
      if (!previous) return false;
      previous.visible=!isBlocked(previous,camera);
      return !previous.visible;
    },
    hideSidePlaques() { for (const plaque of sidePlaques.values()) plaque.visible=false; }
  };
}
