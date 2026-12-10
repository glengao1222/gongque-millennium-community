import * as T from './vendor/three.module.js';
import { palaceInteriors, createPalaceInterior } from './forbidden-city-interiors.js';

const container=document.querySelector('#scene');
const rooms=document.querySelector('#rooms');
const angles=document.querySelector('#angles');
const cached=new Map();
const forward=new T.Vector3(), target=new T.Vector3();
let renderer, active, heading, drag, yaw=0, pitch=0;

function buttonFor(label,action) {
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.onclick=action;
  return button;
}
function press(group,button) {
  for(const peer of group.children) peer.setAttribute('aria-pressed',String(peer===button));
}
function render() {
  if(!active) return;
  const {camera,scene}=active;
  camera.aspect=container.clientWidth/Math.max(1,container.clientHeight);
  camera.updateProjectionMatrix();
  forward.copy(heading).applyAxisAngle(camera.up,yaw);
  forward.y+=pitch;
  camera.lookAt(target.copy(camera.position).add(forward));
  renderer.render(scene,camera);
}
function choose(id,button) {
  if(!cached.has(id)) cached.set(id,createPalaceInterior(id));
  active=cached.get(id);
  press(rooms,button);
  angles.replaceChildren(...palaceInteriors[id].rooms.map(pose=>{
    const view=buttonFor(pose.name,()=>{
      active.camera.position.set(...pose.eye);
      heading=new T.Vector3(...pose.look).sub(active.camera.position).normalize();
      yaw=pitch=0;
      press(angles,view);
      render();
    });
    return view;
  }));
  angles.firstElementChild.click();
}
try {
  renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const canvas=renderer.domElement;
  container.append(canvas);
  new ResizeObserver(()=>{
    renderer.setSize(container.clientWidth,container.clientHeight);
    render();
  }).observe(container);
  canvas.onpointerdown=event=>{
    canvas.setPointerCapture(event.pointerId);
    drag=[event.clientX,event.clientY];
  };
  canvas.onpointermove=event=>{
    if(!drag) return;
    yaw-=(event.clientX-drag[0])*.004;
    pitch=T.MathUtils.clamp(pitch+(event.clientY-drag[1])*.004,-.68,.68);
    drag=[event.clientX,event.clientY];
    render();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  for(const [id,spec] of Object.entries(palaceInteriors)){
    const entry=buttonFor(spec.label,()=>choose(id,entry));
    rooms.append(entry);
  }
  rooms.firstElementChild.click();
} catch {
  document.querySelector('#status').textContent='浏览器暂时无法启动三维预览，可返回七卷地图。';
}
