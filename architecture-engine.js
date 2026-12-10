import * as THREE from './vendor/three.module.js';

export const buildStages = [
  {label:'台基与铺地',start:0},
  {label:'柱础与柱网',start:.24},
  {label:'墙面与梁枋',start:.43},
  {label:'斗拱与上架木构',start:.59},
  {label:'屋面与出檐',start:.76}
];
export const buildStageLabel = progress => progress===1?'落成':
  buildStages.findLast(stage=>progress>=stage.start).label;

export const palaceRoofStyle={tile:0x646763,soffit:0x50352a,fascia:0x685641,column:0xaa422b,timber:0x4b2822,roughness:.78};

export function createArchitectureMaterials(renderer, coatSnow) {
  const palette={stone:'#bdb19b',brick:'#895440',wood:'#'+palaceRoofStyle.column.toString(16),beam:'#'+palaceRoofStyle.soffit.toString(16),tile:'#'+palaceRoofStyle.tile.toString(16),trim:'#8b7150',paper:'#b48d52'};
  const materials={};
  const textures=[];
  for(const [type,color] of Object.entries(palette)){
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
    const ctx=canvas.getContext('2d');
    const height=document.createElement('canvas');height.width=128;height.height=128;
    const micro=height.getContext('2d');
    ctx.fillStyle=color;ctx.fillRect(0,0,128,128);
    micro.fillStyle='#808080';micro.fillRect(0,0,128,128);
    let seed=type.charCodeAt(0)*527;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<1000;i++){
      const x=rand()*128,y=rand()*128;
      const finishedWood=type==='wood'||type==='beam';
      ctx.fillStyle=finishedWood?(i%2?'#fff4e605':'#24181208'):(i%2?'#fff4e619':'#24181220');
      ctx.fillRect(x,y,1+rand()*3,finishedWood?3+rand()*15:1+rand()*3);
      micro.fillStyle=i%2?'#ffffff17':'#00000017';
      micro.fillRect(x,y,2,type==='wood'?13:2);
    }
    if(type==='tile'){
      const glaze=ctx.createLinearGradient(0,0,128,0);
      glaze.addColorStop(0,'#24262270');glaze.addColorStop(.3,'#f4f1e44d');glaze.addColorStop(1,'#24262270');
      ctx.fillStyle=glaze;ctx.fillRect(0,0,128,128);
      ctx.fillStyle='#272b2855';ctx.fillRect(0,122,128,5);
      const ridges=micro.createLinearGradient(0,0,128,0);
      ridges.addColorStop(0,'#4f4f4f');ridges.addColorStop(.32,'#aaaaaa');ridges.addColorStop(1,'#4f4f4f');
      micro.fillStyle=ridges;micro.fillRect(0,0,128,128);
    }
    const map=new THREE.CanvasTexture(canvas),bumpMap=new THREE.CanvasTexture(height);
    map.colorSpace=THREE.SRGBColorSpace;
    for(const texture of [map,bumpMap]){
      texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      textures.push(texture);
    }
    const material=new THREE.MeshStandardMaterial({map,bumpMap,bumpScale:type==='tile'?.018:type==='wood'||type==='beam'?.0025:.015,roughness:type==='tile'?palaceRoofStyle.roughness:type==='wood'?.73:.92});
    materials[type]=material;
    if(type==='tile'||type==='stone'||type==='trim')coatSnow?.(material,type==='tile'?.82:.63,.23);
  }
  return {materials,dispose(){textures.forEach(texture=>texture.dispose());Object.values(materials).forEach(material=>material.dispose());}};
}

export function createArchitecture(materials) {
  const model=new THREE.Group();
  const cube=new THREE.BoxGeometry(1,1,1);
  const post=new THREE.CylinderGeometry(.45,.5,1,12);
  const ownedGeometries=new Set([cube,post]);
  const records=[];
  const attachments=[];
  const batches=[];
  const dummy=new THREE.Object3D();
  let progress=1;
  function piece(geometry,material,stage,position,size=[1,1,1],rotation=0,order=0){
    const span=stage===4?.24:buildStages[stage+1].start-buildStages[stage].start;
    records.push({
      geometry,material:materials[material],position,size,rotation,
      start:buildStages[stage].start+Math.min(.99,order)*span*.66,
      duration:span*.24,lift:stage===0?.52:stage===1?1.22:.88
    });
  }
  function finish(){
    const groups=new Map();
    for(const record of records){
      const key=record.material.id+':'+record.geometry.id;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(record);
    }
    for(const group of groups.values()){
      group.sort((a,b)=>a.start-b.start);
      const mesh=new THREE.InstancedMesh(group[0].geometry,group[0].material,group.length);
      mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
      const batch={mesh,parts:group};batches.push(batch);model.add(mesh);
    }
    seek(1);
    return model;
  }
  function seek(value){
    progress=THREE.MathUtils.clamp(value,0,1);
    for(const {mesh,parts} of batches){
      let count=0;
      for(const part of parts){
        if(progress<=part.start)break;
        const t=THREE.MathUtils.clamp((progress-part.start)/part.duration,0,1);
        dummy.position.set(...part.position);
        dummy.position.y+=part.lift*(1-t)**3;
        dummy.scale.set(...part.size);
        dummy.rotation.set(0,part.rotation,0);
        dummy.updateMatrix();mesh.setMatrixAt(count++,dummy.matrix);
      }
      mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
    }
    for(const {object,start,finalY} of attachments){
      object.visible=progress>=start;
      const settle=THREE.MathUtils.clamp((progress-start)/.095,0,1);
      object.position.y=finalY+.45*(1-settle)**3;
    }
    return progress;
  }
  return {
    model, finish, seek, get progress(){return progress;}, get pieces(){return records.length;},
    get visiblePieces(){return batches.reduce((sum,{mesh})=>sum+mesh.count,0);},
    box:(size,position,material,stage,order=0,rotation=0)=>piece(cube,material,stage,position,size,rotation,order),
    column:(size,position,material,stage,order=0)=>piece(post,material,stage,position,size,0,order),
    roofPart(geometry,position,material,order){ownedGeometries.add(geometry);piece(geometry,material,4,position,[1,1,1],0,order);},
    attach(object,stage=2){model.add(object);attachments.push({object,start:buildStages[stage].start+.055,finalY:object.position.y});},
    dispose(){batches.forEach(({mesh})=>mesh.dispose());ownedGeometries.forEach(geometry=>geometry.dispose());model.removeFromParent();}
  };
}

// Stage an imported model without modifying the meshes used by the palace scene.
export function createImportedArchitecture(source,classify){
  const model=new THREE.Group();
  const exterior=source.clone(true);
  model.add(exterior);
  const stages=buildStages.map(()=>[]);
  exterior.updateMatrixWorld(true);
  exterior.traverse(part=>{
    part.layers.set(0);
    if(!part.isMesh)return;
    const scale=part.getWorldScale(new THREE.Vector3()).y;
    stages[classify(part.name)].push({
      part, y:part.position.y, lift:.5/Math.max(scale,.001)
    });
  });
  const pieces=stages.reduce((count,stage)=>count+stage.length,0);
  let visiblePieces=0;
  function seek(value){
    const progress=THREE.MathUtils.clamp(value,0,1);
    visiblePieces=0;
    stages.forEach((parts,index)=>{
      const start=buildStages[index].start;
      const duration=(buildStages[index+1]?.start??1)-start;
      parts.forEach(({part,y,lift},pieceIndex)=>{
        const offset=duration*.48*pieceIndex/Math.max(1,parts.length);
        const t=THREE.MathUtils.clamp((progress-start-offset)/(duration*.46),0,1);
        part.visible=t>0;
        part.position.y=y+lift*(1-THREE.MathUtils.smoothstep(t,0,1));
        if(part.visible)visiblePieces++;
      });
    });
    return progress;
  }
  return {model,pieces,seek,get visiblePieces(){return visiblePieces;},
    get visibleByStage(){return stages.map(parts=>parts.filter(({part})=>part.visible).length);}};
}

export function createArchitectureLightRig() {
  const ambient=new THREE.HemisphereLight(0xfff5df,0x727769,2.25);
  const key=new THREE.DirectionalLight(0xffeed2,2.9);
  key.position.set(-28,42,29);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-36,right:36,top:33,bottom:-31,near:.1,far:125});
  key.shadow.normalBias=.09;
  key.shadow.autoUpdate=false;
  const fill=new THREE.DirectionalLight(0xd5e9ff,.75);
  fill.position.set(18,10,-20);
  return {ambient,key,fill};
}
