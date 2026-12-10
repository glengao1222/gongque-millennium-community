import * as THREE from './vendor/three.module.js';
import {createArchitectureLightRig} from './architecture-engine.js?v=0.22.0';

const presets={
  overview:{target:[0,1.4,1.5],theta:.49,phi:1.12,radius:27},
  eaves:{target:[1.3,2.9,0],theta:.42,phi:1.49,radius:12},
  terrace:{target:[0,.8,3.5],theta:.36,phi:1.37,radius:20}
};

export function openArchitectureViewer(host,architecture,conditions,onUpdate){
  const renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=conditions.exposure;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  host.append(renderer.domElement);

  const scene=new THREE.Scene();
  scene.background=new THREE.Color(conditions.background);
  scene.fog=new THREE.FogExp2(conditions.fog,conditions.density*.66);
  const {ambient,key,fill}=createArchitectureLightRig();
  key.color.copy(conditions.sun);
  key.intensity=conditions.sunIntensity;
  ambient.color.copy(conditions.sky);
  ambient.intensity=conditions.skyIntensity;
  fill.intensity=conditions.night?.24:.54;
  const camera=new THREE.PerspectiveCamera(44,1,.2,320);
  scene.add(ambient,key,key.target,fill);
  const groundGeometry=new THREE.PlaneGeometry(320,320);
  const groundMaterial=new THREE.MeshStandardMaterial({color:conditions.winter?0xbec9cc:0xb2a58a,roughness:.96});
  const ground=new THREE.Mesh(groundGeometry,groundMaterial);
  ground.rotateX(-Math.PI/2);
  ground.position.y=-.065;
  ground.receiveShadow=true;
  scene.add(ground);
  const model=architecture.model;
  const priorParent=model.parent,priorPosition=model.position.clone(),priorVisibility=model.visible,priorScale=model.scale.clone();
  scene.add(model);
  model.position.set(0,0,0);model.scale.setScalar(1);
  model.visible=true;
  const orbit=new THREE.Spherical(),target=new THREE.Vector3(),offset=new THREE.Vector3();
  const pointers=new Map();
  let playing=false,active=true,frame=0,lastTime=0,stamp=-Infinity;
  let dirty=true,lastShadow=-1;
  let progress=architecture.seek(1);
  let view='overview';
  function applyPreset(preset){
    view=preset;
    const spec=presets[view];
    target.set(...spec.target);
    const narrow=Math.min(camera.aspect,.9);
    orbit.set(spec.radius*(narrow<.9?1+(.9-narrow)*.85:1),spec.phi,spec.theta);
    dirty=true;requestDraw();
  }
  function zoomBy(factor){orbit.radius=THREE.MathUtils.clamp(orbit.radius*factor,6,100);dirty=true;requestDraw();}
  function rotate(dx,dy){
    orbit.theta-=dx*.007;
    orbit.phi=THREE.MathUtils.clamp(orbit.phi-dy*.006,.13,1.66);
    dirty=true;requestDraw();
  }
  function requestDraw(){if(active&&!frame)frame=requestAnimationFrame(render);}
  function seek(next){
    progress=architecture.seek(next);
    dirty=true;
    onUpdate({progress,playing,view});
    requestDraw();
  }
  function setPlaying(next){
    playing=next;lastTime=0;
    onUpdate({progress,playing,view});requestDraw();
  }
  function render(now){
    frame=0;
    if(!active)return;
    if(playing){
      // Cap elapsed time after a tab suspension so playback can resume visibly.
      const dt=lastTime?Math.min(now-lastTime,100):0;
      lastTime=now;
      const next=Math.min(1,progress+dt/10800);
      if(next===1)playing=false;
      progress=architecture.seek(next);
      onUpdate({progress,playing,view});
      dirty=true;
    }
    if(dirty){
      if(lastShadow!==progress&&(!playing||now-stamp>=45||progress===1)){
        key.shadow.needsUpdate=true;
        lastShadow=progress;stamp=now;
      }
      camera.position.copy(target).add(offset.setFromSpherical(orbit));
      camera.lookAt(target);
      renderer.render(scene,camera);
      dirty=false;
    }
    if(playing)requestDraw();
  }
  function resize(){
    const width=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight);
    renderer.setSize(width,height,false);
    camera.aspect=width/height;camera.updateProjectionMatrix();
    dirty=true;requestDraw();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(host);
  resize();applyPreset('overview');
  const input=new AbortController(),signal=input.signal;
  host.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    host.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,[event.clientX,event.clientY]);
  },{signal});
  host.addEventListener('pointermove',event=>{
    const point=pointers.get(event.pointerId);
    if(!point)return;
    const other=[...pointers].find(([id])=>id!==event.pointerId)?.[1];
    pointers.set(event.pointerId,[event.clientX,event.clientY]);
    if(other){
      const old=Math.hypot(point[0]-other[0],point[1]-other[1]);
      const next=Math.hypot(event.clientX-other[0],event.clientY-other[1]);
      if(old&&next)zoomBy(old/next);
    }else rotate(event.clientX-point[0],event.clientY-point[1]);
  },{signal});
  for(const type of ['pointercancel','pointerup','lostpointercapture']){
    host.addEventListener(type,event=>pointers.delete(event.pointerId),{signal});
  }
  host.addEventListener('wheel',event=>{event.preventDefault();zoomBy(Math.exp(event.deltaY*.0012));},{signal,passive:false});
  host.addEventListener('keydown',event=>{
    const arrows={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]};
    if(arrows[event.key])rotate(...arrows[event.key]);
    else if(event.key==='+'||event.key==='=')zoomBy(.86);
    else if(event.key==='-')zoomBy(1.16);
    else if(event.key==='Home')applyPreset('overview');
    else return;
    event.preventDefault();
  },{signal});
  return {
    seek,
    replay(){applyPreset('overview');seek(0);setPlaying(true);},
    toggle(){if(progress===1)seek(0);setPlaying(!playing);},
    pause(){setPlaying(false);dirty=true;requestDraw();},
    preset(name){setPlaying(false);seek(1);applyPreset(name);onUpdate({progress,playing,view});},
    snapshot:()=>({progress,playing,view,azimuth:orbit.theta,distance:orbit.radius,
      pieces:architecture.pieces,visiblePieces:architecture.visiblePieces,visibleByStage:architecture.visibleByStage,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),
    close(){
      if(!active)return;
      active=false;cancelAnimationFrame(frame);input.abort();observer.disconnect();
      architecture.seek(1);
      model.position.copy(priorPosition);model.scale.copy(priorScale);model.visible=priorVisibility;
      if(priorParent)priorParent.add(model);
      key.shadow.map?.dispose();groundGeometry.dispose();groundMaterial.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    }
  };
}
