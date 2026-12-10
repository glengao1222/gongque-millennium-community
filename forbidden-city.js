import {createCommunityPalace} from './community-palace.js';
import { palaceHistories } from './forbidden-city-history.js?v=0.22.21';
import { hideClosedTaiheDoor, addOpenTaiheLeaves, clearOuterLanding } from './forbidden-city-passage.js?v=0.22.21';
import { palaceInteriors, createPalaceInterior } from './forbidden-city-interiors.js?v=0.22.21';
import { createPalaceWater, setPalaceWaveTime } from './forbidden-city-water.js?v=0.22.21';
import { hallPlaques, mountHallPlaques } from './forbidden-city-plaques.js?v=0.22.21';
import { palaceWalks, positionOnWalk } from './forbidden-city-walk.js?v=0.22.21';
import { createPalaceSnow } from './forbidden-city-snow.js?v=0.22.21';
import { createPalaceGround, finishPlatformStone } from './forbidden-city-ground.js?v=0.22.21';
import { createPalaceEnvironment } from './forbidden-city-environment.js?v=0.22.21';
import { districts, districtAnchor, sideRoutes } from './forbidden-city-districts.js?v=0.22.21';
import * as T from './vendor/three.module.js';
import { createPalaceModelLoader } from './palace-model-loader.js';

const $ = selector => document.querySelector(selector);
const community=new URLSearchParams(location.search).has('community');
const map = $('#map');
const status = $('#exterior-status');
const snow=createPalaceSnow();
document.body.classList.add('forbidden-city');
const otherChapter=$('.chapter-switch');
otherChapter.href=community?'local-index.html?community=1':'local-index.html?v=0.22.0';
otherChapter.textContent='赴大明宫 ↗';
const sites = [
  ['meridian','午门','紫禁城南门，正楼和两翼阙楼围合南向门庭。'],
  ['jinshui','内金水桥','五座桥横跨内金水河，连接午门内广场和太和门。'],
  ['taihe-gate','太和门','外朝院落的正门，门后是太和殿前广场。'],
  ['taihe-hall','太和殿','外朝三大殿之首，坐落在三层石台上。'],
  ['zhonghe','中和殿','位于太和殿与保和殿之间。'],
  ['baohe','保和殿','外朝三大殿中最北的一座。'],
  ['qianqing-gate','乾清门','由外朝进入内廷的中轴宫门。'],
  ['qianqing','乾清宫','内廷后三宫中最南的一座。'],
  ['jiaotai','交泰殿','位于乾清宫与坤宁宫之间。'],
  ['kunning','坤宁宫','内廷后三宫中最北的一座。'],
  ['garden','御花园','位于内廷北部，园中布置亭阁、树木与园路。'],
  ['shenwu','神武门','紫禁城北门，门北为护城河。']
];
const axisCount=sites.length;
const siteGroups=sites.map(()=> 'axis');
const overviewSites=new Set(['xihua','wuying','cining','yangxin','junji','chuxiu','donghua','wenhua','fengxian','huangji','ningshou','jingren']);
for (const [group,, entries] of districts) {
  for (const [id,name,,,description] of entries) {
    sites.push([id,name,description]);
    siteGroups.push(group);
  }
}
const eras = [
  [1340,'元大都时期','这一年用作元大都的背景起点。当时仍为元代，明代紫禁城尚未营建。'],
  [1406,'明代始营','明成祖朱棣下诏营建北京宫殿，征调工匠并筹措木石与砖瓦。'],
  [1420,'明宫建成','明永乐十八年，北京宫殿竣工，紫禁城成为明代皇宫。'],
  [1644,'清宫启用','清朝定都北京，沿用紫禁城，并陆续修整宫门与殿宇。'],
  [1925,'博物院开院','10 月 10 日，故宫博物院开院，宫殿及清宫旧藏逐步向公众开放。'],
];
const historySource = 'https://www.dpm.org.cn/subject_600/index.html';

document.title = '宫阙千年 · 故宫 · v0.22.21';
$('.edition').innerHTML = '卷六 <i></i> 明清 · 北京';
$('.map-title span').textContent = '06 / 明清宫城';
$('.map-title h1').textContent = '故宫';
$('.map-title small').textContent = 'FORBIDDEN CITY';
$('.map-tip span').textContent = community?'／ 公开示意复原':'／ 故宫4.glb · v0.22.21';
$('#map-gesture').textContent = '拖动平移 · 滚轮缩放';
$('#plus').textContent = '↑';
$('#minus').textContent = '↓';
$('.timeline-info div').innerHTML = '故宫纪年<small>PALACE CHRONICLE</small>';
$('#year').setAttribute('aria-label','故宫纪年');
$('#year').max=String(eras.length-1);
$('#year').value = '0';
$('.story-label').innerHTML = '宫城纪年 <span>PALACE CHRONICLE</span>';
$('#source').href = historySource;
$('#source').textContent = '故宫博物院 · 紫禁城六百年 ↗';
$('.mobile-details').remove();
$('.detail-grid-other').remove();
['看近景','看屋檐','看台基'].forEach((label,i) => {
  const button = document.querySelectorAll('.hall-details [data-detail]')[i];
  button.textContent = label;
  button.onclick = () => showDetail(current,i);
});
const notes = $('#notes');
notes.querySelector('h2').textContent = '故宫复原说明';
notes.querySelectorAll('p')[1].textContent = '外景采用完整的《故宫4.glb》模型。总览默认取景到护城河，宫外沿用《故宫1.glb》的街区与建筑几何，铺地和护城河水面为展示补面。纪年从元大都时期的背景讲到故宫博物院开院。不同纪年共用这一份清代风貌外景。';
if (community) notes.querySelectorAll('p')[1].textContent='外景为公开版几何示意，沿用现有站点、纪年、步行和室内导览。';
notes.querySelector('a').href = historySource;
notes.querySelector('a').textContent = '故宫博物院 · 紫禁城六百年 ↗';
$('#about').onclick = () => notes.showModal();
const life = $('#palace-life');
life.querySelectorAll('section,.life-sites').forEach(element => element.remove());
const lifeBody = document.createElement('section');
lifeBody.innerHTML = '<h3>外朝与内廷</h3><p>外朝沿中轴设太和殿、中和殿和保和殿。内廷由乾清门进入，从乾清宫、交泰殿、坤宁宫向北通往御花园。</p>';
life.append(lifeBody);
$('#life-open').onclick = () => life.showModal();

let era = 0, timer;
const eraButtons = eras.map(([year,label],i) => {
  const button = document.createElement('button');
  button.innerHTML = `<strong>${year}</strong> ${label}`;
  button.onclick = () => setEra(i);
  $('#events').append(button);
  return button;
});
function setEra(index) {
  era = index;
  $('#year').value = index;
  eraButtons.forEach((button,i) => button.setAttribute('aria-pressed',String(i===index)));
  const [year,title,description]=eras[index];
  $('#person').textContent = `${year} · ${title}`;
  $('#story').textContent = description;
}
$('#play').onclick = () => {
  if (timer) {clearInterval(timer);timer = null;$('#play').textContent = '▶';return;}
  $('#play').textContent = 'Ⅱ';
  timer = setInterval(() => setEra((era+1)%eras.length),2200);
};
$('#year').oninput = event => setEra(Number(event.target.value));
setEra(0);

const scene = new T.Scene();
const camera = new T.OrthographicCamera();
const walkCamera=new T.PerspectiveCamera(62,1,.035,220);
const walkTarget=new T.Vector3();
let walking, interior, plaqueDisplay;
const interiors=new Map();
const northLabel=$('.north');
if (northLabel?.firstChild?.nodeType===Node.TEXT_NODE) {
  const arrow=document.createElement('span');
  arrow.className='palace-north-arrow';
  arrow.textContent='↗';
  northLabel.firstChild.replaceWith(arrow);
}
const target = new T.Vector3();
// The marked north and east edges give screen slopes of about .18 and .56.
const overviewOffset = new T.Vector3(39,89,123);
const detailOffset = new T.Vector3(29,47,116);
const detailDirections=[
  new T.Vector3(0.24,.25,1),
  new T.Vector3(.34,.66,1),
  new T.Vector3(.21,.15,1),
];
const gateOffsets={
  xihua:-Math.PI/2, donghua:Math.PI/2, shenwu:Math.PI,
};
const outerTerrain=new Map();
const autumnTerrainTint=new T.Color(1,.62,.31);
const point = new T.Vector3();
const pan = new T.Vector3();
const viewOffset = new T.Vector3();
const hemisphere = new T.HemisphereLight(0xfff7ec,0x73766d,1.65);
const sun = new T.DirectionalLight(0xfff4e5,2.45);
// Projected onto the ground, the sun is left of and in front of the overview camera.
sun.position.set(-8,147,53);
sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);
Object.assign(sun.shadow.camera,{left:-64,right:64,top:65,bottom:-65,near:50,far:265});
sun.shadow.bias=-.00004;
sun.shadow.normalBias=.001;
scene.add(hemisphere,sun);
let renderer, anchors, current = 3, zoom = 1, overhead = false, frame = 0, day = true, season = 0;
let tourStep = -1, environment, displayBase, district='axis', filteredLabels=false;
let routeId='axis', routeMap=false, detailView=false, detailMode=0, detailSpan=12;
const routes={axis:sites.slice(0,axisCount).map(([,name],i)=>i)};
for (const [id,stops] of Object.entries(sideRoutes)) {
  routes[id]=stops.map(stop=>sites.findIndex(([site])=>site===stop));
}
const svgNS='http://www.w3.org/2000/svg';
const routeLayer=document.createElementNS(svgNS,'svg');
routeLayer.classList.add('palace-route-layer');
routeLayer.setAttribute('aria-hidden','true');
routeLayer.setAttribute('hidden','');
const routePath=document.createElementNS(svgNS,'polyline');
const routeCasing=routePath.cloneNode();
routeCasing.classList.add('palace-route-casing');
const routeDots=document.createElementNS(svgNS,'g');
const walkingLines=palaceWalks.slice(0,1).map(()=>{
  const line=document.createElementNS(svgNS,'polyline');
  line.classList.add('palace-walking-line');
  return line;
});
routeLayer.append(routeCasing,routePath,...walkingLines,routeDots);
$('#pins').before(routeLayer);
const districtNames=Object.fromEntries([['axis','中轴'],...districts.map(([id,name])=>[id,name])]);
const places=$('#places');
const mapControls=document.createElement('div');
mapControls.className='palace-map-controls';
mapControls.setAttribute('role','group');
mapControls.setAttribute('aria-label','故宫视图');
map.querySelector('.weather').before(mapControls);
for (const id of ['full-plan','site-plan','walk']) mapControls.append($('#'+id));
const walkEntry=document.createElement('button');
walkEntry.type='button';
walkEntry.id='palace-walk-entry';
walkEntry.textContent='中轴步行';
walkEntry.disabled=true;
walkEntry.onclick=openWalks;
mapControls.append(walkEntry);
const walkActions=$('#walking-controls');
const tourActions=$('#tour > .tour-actions:last-child');
const walkStatus=$('#walking-status');
const walkBack=$('#walk-back');
const walkForward=$('#walk-forward');
const walkPause=$('#walk-pause');
const walkMap=document.createElement('button');
walkMap.type='button';
walkMap.textContent='步行图';
walkMap.onclick=()=>{routeId='axis';tour(1);showRoute();};
walkStatus.before(walkMap);
walkBack.onclick=()=>moveOnWalk(-1);
walkForward.onclick=()=>moveOnWalk(1);
walkPause.onclick=()=>{
  if (walking.direction) walking.paused=!walking.paused;
  walking.lastTime=0;
  updateWalkControls();
  update();
};
$('#full-plan').textContent='宫城总览';
$('#site-plan').textContent='布局图';
$('#tour').setAttribute('aria-label','故宫路线导览');
const plaqueButton=document.createElement('button');
plaqueButton.type='button';
plaqueButton.textContent='看匾额';
plaqueButton.onclick=()=>showDetail(current,3);
$('.hall-details .detail-grid').append(plaqueButton);
const viewButtons=[...document.querySelectorAll('.hall-details [data-detail]'),plaqueButton];
const plaqueCaption=document.createElement('p');
plaqueCaption.className='palace-plaque-caption';
$('.hall-details').append(plaqueCaption);
const interiorEntry=document.createElement('button');
interiorEntry.type='button';
interiorEntry.className='palace-interior-entry';
interiorEntry.onclick=()=>enterInterior(sites[current][0]);
$('.hall-details').append(interiorEntry);
const interiorControls=document.createElement('section');
interiorControls.className='palace-interior-controls';
interiorControls.setAttribute('aria-label','殿内视角');
interiorControls.hidden=true;
$('.hall-details').after(interiorControls);

function enterInterior(id) {
  if (!renderer || !palaceInteriors[id]) return;
  closeTour();
  if (!interiors.has(id)) interiors.set(id,createPalaceInterior(id));
  interior={...interiors.get(id),yaw:0,pitch:0};
  routeLayer.toggleAttribute('hidden',true);
  for (const {pin} of buttons) pin.hidden=true;
  const status=document.createElement('p');
  status.textContent='清代室内示意复原 · 拖动转头';
  const actions=document.createElement('div');
  const views=palaceInteriors[id].rooms.map(room=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=room.name;
    button.onclick=()=>{
      interior.camera.position.set(...room.eye);
      interior.heading=new T.Vector3(...room.look).sub(interior.camera.position).normalize();
      Object.assign(interior,{yaw:0,pitch:0});
      interior.camera.fov=id==='taihe-hall'?64:67;
      views.forEach(view=>view.setAttribute('aria-pressed',String(view===button)));
      update();
    };
    return button;
  });
  const exit=document.createElement('button');
  exit.type='button';
  exit.textContent='返回殿外';
  exit.onclick=()=>showDetail(current);
  actions.append(...views,exit);
  interiorControls.replaceChildren(status,actions);
  interiorControls.hidden=false;
  map.prepend(interiorControls);
  setView('interior');
  views[0].click();
  map.focus({preventScroll:true});
}
function leaveInterior() {
  interior=null;
  interiorControls.hidden=true;
}
function drawInterior(aspect) {
  const {camera,heading,yaw,pitch,scene}=interior;
  const direction=point.copy(heading).applyAxisAngle(camera.up,yaw);
  direction.y+=pitch;
  camera.aspect=aspect;
  camera.updateProjectionMatrix();
  camera.lookAt(walkTarget.copy(camera.position).add(direction));
  renderer.render(scene,camera);
}
function setView(name) {
  walkEntry.setAttribute('aria-pressed',String(name==='walk'));
  $('#map-gesture').textContent=name==='interior'?'拖动转头 · 滚轮缩放':name==='walk'?'拖动转头 · ↑↓ 步行':'拖动平移 · 滚轮缩放';
  map.dataset.palaceView=name;
  $('#full-plan').setAttribute('aria-pressed',String(name==='overview'));
  $('#site-plan').setAttribute('aria-pressed',String(name==='plan'));
  $('#walk').setAttribute('aria-pressed',String(tourStep>=0));
  viewButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(name==='detail' && i===detailMode)));
}
const groupButtons=document.createElement('div');
groupButtons.className='group palace-districts';
groupButtons.setAttribute('role','group');
groupButtons.setAttribute('aria-label','宫城分区');
places.before(groupButtons);
const tabs=Object.entries(districtNames).map(([id,name])=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=name;
  button.onclick=()=>{filteredLabels=true;setDistrict(id);update();};
  groupButtons.append(button);
  return [id,button];
});
function setDistrict(id) {
  district=id;
  for (const [group,button] of tabs) button.setAttribute('aria-pressed',String(id===group));
  buttons.forEach(({nav},i)=>{nav.hidden=siteGroups[i]!==id;});
}

const buttons = sites.map(([id,name], index) => {
  const nav = document.createElement('button');
  nav.type = 'button';
  nav.textContent = name;
  const pin = document.createElement('button');
  pin.type = 'button';
  pin.className = 'pin';
  pin.textContent = name;
  nav.onclick = pin.onclick = () => showDetail(index,0,true);
  $('#places').append(nav);
  $('#pins').append(pin);
  return {id,index,nav,pin};
});

const buildingHistory=document.createElement('section');
buildingHistory.className='palace-site-history';
const buildingHistoryTitle=document.createElement('h3');
buildingHistoryTitle.textContent='沿革与用途';
const buildingHistoryText=document.createElement('p');
buildingHistory.append(buildingHistoryTitle,buildingHistoryText);
$('#description').after(buildingHistory);

function select(index) {
  current = index;
  const [id,name,text] = sites[index];
  buildingHistoryText.textContent=palaceHistories[id];
  setDistrict(siteGroups[index]);
  $('#kicker').textContent = districtNames[district]+' / 紫禁城';
  $('#place').textContent = name;
  $('#description').textContent = text;
  const interiorSpec=palaceInteriors[sites[index][0]];
  interiorEntry.hidden=!interiorSpec;
  interiorEntry.textContent=interiorSpec?.label??'';
  const plaque=hallPlaques[sites[index][0]];
  plaqueButton.hidden=community||!plaque;
  plaqueCaption.hidden=!plaque;
  plaqueCaption.textContent=plaque
    ? `外檐「${plaque.name}」${plaque.dragons?` · ${plaque.dragons===4?'四龙':'九龙'}斗匾`:''}${plaque.inside?` · 殿内题「${plaque.inside}」`:''}`
    : '';
  buttons.forEach(({nav,pin},i) => {
    nav.setAttribute('aria-pressed',String(i===index));
    pin.setAttribute('aria-pressed',String(i===index));
  });
}

function showDetail(index,mode=0,fromMap=false) {
  stopWalking();
  leaveInterior();
  const id=sites[index][0];
  const elevation=anchors?.[id]?.y ?? 2;
  const span={
    meridian:17, 'jinshui':15, 'taihe-gate':12, 'taihe-hall':14,
    zhonghe:9, baohe:12, qianqing:11, jiaotai:8, kunning:10,
    garden:13, shenwu:13, xihua:12, donghua:12,
    junji:5.7, wuying:10, wenhua:10, fengxian:10, huangji:10,
  }[id] ?? 7.4;
  const height=[elevation*.46,elevation*.78,elevation*.14][mode];
  if (fromMap && tourStep>=0) {
    const step=routes[routeId].indexOf(index);
    if (step>=0) {tour(step);return;}
    closeTour();
  }
  if (routeMap && tourStep>=0) showTourStop(tourStep);
  detailView=true;
  detailMode=mode;
  detailSpan=mode===3?hallPlaques[id].size[1]*2.55:span*[1,.63,.74][mode];
  focus(index,height);
}
function focus(index,height) {
  routeMap=false;
  select(index);
  const id = sites[index][0];
  if (detailMode===3 && hallPlaques[id]) target.set(...hallPlaques[id].position);
  else if (anchors) target.copy(anchors[id]).setY(height);
  overhead=false;
  zoom=1;
  setView('detail');
  history.replaceState(null,'','#'+id);
  update();
}
function reset(top=false) {
  stopWalking();
  leaveInterior();
  overhead = top;
  detailView=false;
  filteredLabels=false;
  target.set(0,0,0);
  zoom = 1;
  setView(top?'plan':'overview');
  history.replaceState(null,'',location.pathname+location.search);
  update();
}
function draw(time=performance.now()) {
  frame = 0;
  const w = map.clientWidth, h = map.clientHeight;
  if (!renderer || !w || !h) return;
  const aspect=w/h;
  if (!reducedWaterMotion.matches) setPalaceWaveTime(time*.001);
  if (interior) {
    drawInterior(aspect);
    return;
  }
  if (walking) {
    drawWalking(time,aspect);
    return;
  }
  const height=(detailView
    ? detailSpan*Math.max(.67,1/aspect)
    : Math.max(overhead?122:102,overhead?92/aspect:120/aspect)/(overhead?1:1.1))/zoom;
  const width = height*w/h;
  const plaqueView=detailView && detailMode===3;
  Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2,near:plaqueView?.06:1,far:500});
  camera.updateProjectionMatrix();
  const tilt=T.MathUtils.smoothstep(zoom,1.3,3.2);
  viewOffset.lerpVectors(overviewOffset,detailOffset,tilt);
  if (plaqueView) viewOffset.set(0,-.014,.46)
    .applyAxisAngle(camera.up,hallPlaques[sites[current][0]].angle??0);
  else if (detailView && sites[current][0]==='jinshui') viewOffset.set(13,86,-66);
  else if (detailView) {
    viewOffset.copy(detailDirections[detailMode]);
    viewOffset.applyAxisAngle(camera.up,gateOffsets[sites[current][0]] ?? 0).multiplyScalar(100);
  }
  if (overhead) viewOffset.set(0,160,.001);
  camera.position.copy(target).add(viewOffset);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  const north=point.copy(target).add(pan.set(0,0,-1)).project(camera);
  pan.copy(target).project(camera);
  const northAngle=Math.atan2((pan.y-north.y)*h,(north.x-pan.x)*w);
  $('.north').style.setProperty('--palace-north',`${northAngle+Math.PI/4}rad`);
  const focused=detailView?sites[current][0]:undefined;
  const plaqueHidden=plaqueDisplay?.reveal(focused,camera);
  map.dataset.plaqueOccluded=plaqueHidden?'true':'false';
  if (!day) environment?.aimAt(focused,detailView?target:undefined);
  renderer.render(scene,camera);
  drawRoute(w,h);
  if (!anchors) return;
  const placed = [];
  const stops=routeMap ? routes[routeId] : null;
  const order = [buttons[current],...buttons.filter((_,i) => i!==current)];
  for (const {id,index,pin} of order) {
    const show = filteredLabels ? siteGroups[index]===district : index<axisCount || overviewSites.has(id) || zoom>2;
    if (stops ? !stops.includes(index) : index!==current && (detailView || !show)) {pin.hidden=true;continue;}
    if (stops) pin.dataset.routeStop=String(stops.indexOf(index)+1);
    else delete pin.dataset.routeStop;
    point.copy(anchors[id]).project(camera);
    const x=(point.x+1)*w/2, y=(1-point.y)*h/2;
    pin.hidden = detailView || x<42 || x>w-42 || y<27 || y>h-22
      || placed.some(([px,py]) => Math.abs(x-px)<66 && Math.abs(y-py)<33);
    pin.style.left = x+'px';
    pin.style.top = y+'px';
    if (!pin.hidden) placed.push([x,y]);
  }
}
const reducedWaterMotion=matchMedia('(prefers-reduced-motion: reduce)');
setInterval(()=>{
  if (renderer && !document.hidden && !interior && !detailView && !walking && !reducedWaterMotion.matches) update();
},145);
function update() {
  if (!frame) frame = requestAnimationFrame(draw);
}
function scaleBy(factor) {
  if (interior) {
    interior.camera.fov=T.MathUtils.clamp(interior.camera.fov/factor,36,80);
    update();
    return;
  }
  if (walking) {
    walkCamera.fov=T.MathUtils.clamp(walkCamera.fov/factor,38,78);
    update();
    return;
  }
  zoom = T.MathUtils.clamp(zoom*factor,.72,10);
  update();
}
$('#plus').onclick = () => scaleBy(1.22);
$('#minus').onclick = () => scaleBy(1/1.22);
$('#home').onclick = $('#full-plan').onclick = () => {closeTour();reset();};
$('#site-plan').onclick = () => tourStep>=0 ? showRoute() : reset(true);
map.onwheel = event => {event.preventDefault();scaleBy(Math.exp(-event.deltaY*.0015));};
let pointer;
map.onpointerdown = event => {
  if (event.button!==0 || event.target.closest('button')) return;
  pointer = [event.clientX,event.clientY];
  map.setPointerCapture(event.pointerId);
};
map.onpointermove = event => {
  if (!pointer) return;
  if (interior) {
    interior.yaw-=(event.clientX-pointer[0])*.004;
    interior.pitch=T.MathUtils.clamp(interior.pitch+(event.clientY-pointer[1])*.004,-.74,.74);
    pointer=[event.clientX,event.clientY];
    update();
    return;
  }
  if (walking) {
    walking.yaw-=(event.clientX-pointer[0])*.004;
    walking.pitch=T.MathUtils.clamp(walking.pitch+(event.clientY-pointer[1])*.003,-.53,.65);
    pointer=[event.clientX,event.clientY];
    update();
    return;
  }
  const unitsPerPixel=(camera.top-camera.bottom)/map.clientHeight;
  const dx=(event.clientX-pointer[0])*unitsPerPixel;
  const dy=(event.clientY-pointer[1])*unitsPerPixel;
  target.addScaledVector(pan.setFromMatrixColumn(camera.matrixWorld,0),-dx);
  pan.setFromMatrixColumn(camera.matrixWorld,1);
  const screenLift=Math.hypot(pan.x,pan.z);
  target.x+=pan.x*dy/(screenLift*screenLift);
  target.z+=pan.z*dy/(screenLift*screenLift);
  pointer = [event.clientX,event.clientY];
  update();
};
map.onlostpointercapture = () => {pointer = null;};
map.onkeydown=event=>{
  if (event.target!==map) return;
  if (interior && event.key==='Escape') showDetail(current);
  if (!walking) return;
  const key=event.key;
  if (key==='ArrowUp'||key==='ArrowDown') {
    event.preventDefault();
    const direction=key==='ArrowUp'?1:-1;
    if (walking.direction!==direction || walking.paused) moveOnWalk(direction);
  }
  if (key==='Escape') walkMap.click();
};
function lighting() {
  snow.set(season);
  environment?.set(day,season);
  displayBase?.set(season);
  for (const [material,base] of outerTerrain) {
    material.color.copy(base);
    if (season===2) material.color.multiply(autumnTerrainTint);
  }
  const palette = [0xfff7ec,0xfff8ef,0xfff1e2,0xe9efff];
  scene.background = new T.Color(day?0x455d36:0x242c39);
  hemisphere.color.setHex(day?palette[season]:0x9aafdf);
  if (renderer) renderer.toneMappingExposure=day && season===3 ? .94 : 1;
  hemisphere.intensity = day ? (season===3?1.76:1.52) : 1.32;
  sun.color.setHex(season===3?0xfff8ef:0xffeed6);
  sun.intensity = day ? (season===3?2.1:2.25) : .38;
  if(renderer) renderer.shadowMap.needsUpdate=true;
  document.querySelectorAll('[data-light]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.light===(day?'day':'night'))));
  map.dataset.palette=season===3?'snow':'seasonal';
  document.querySelectorAll('[data-season]').forEach((b,i) => b.setAttribute('aria-pressed',String(i===season)));
  update();
}
document.querySelectorAll('[data-light]').forEach(button => button.onclick = () => {day=button.dataset.light==='day';lighting();});
document.querySelectorAll('[data-season]').forEach((button,index) => button.onclick = () => {season=index;lighting();});
lighting();

function drawRoute(width,height) {
  const hidden=!routeMap || !anchors;
  routeLayer.toggleAttribute('hidden',hidden);
  if (hidden) return;
  const points=routes[routeId].map(index=>{
    point.copy(anchors[sites[index][0]]).setY(.15).project(camera);
    return [(point.x+1)*width/2,(1-point.y)*height/2];
  });
  walkingLines.forEach((line,i)=>{
    const {points}=palaceWalks[i];
    line.toggleAttribute('hidden',routeId!=='axis');
    if (routeId==='axis') line.setAttribute('points',points.map(position=>{
      point.copy(position).project(camera);
      return `${(point.x+1)*width/2},${(1-point.y)*height/2}`;
    }).join(' '));
  });
  const path=points.map(coords=>coords.join(',')).join(' ');
  routePath.setAttribute('points',path);
  routeCasing.setAttribute('points',path);
  routeDots.replaceChildren(...points.map(([x,y],i)=>{
    const dot=document.createElementNS(svgNS,'circle');
    dot.setAttribute('cx',x);
    dot.setAttribute('cy',y);
    dot.setAttribute('r',i===tourStep?6:3.5);
    if (i===tourStep) dot.classList.add('palace-current-stop');
    return dot;
  }));
}
function openWalks() {
  const dialog=$('#tour-stops-dialog');
  $('#tour-stops-title').textContent='中轴步行';
  const entries=palaceWalks.map((walk,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='tour-stop-choice';
    button.textContent=walk.label;
    button.onclick=()=>{dialog.close();startWalk(i);};
    return button;
  });
  const plan=document.createElement('button');
  plan.type='button';
  plan.textContent='查看步行图';
  plan.onclick=()=>{dialog.close();walkMap.click();};
  $('#tour-stop-list').replaceChildren(...entries,plan);
  dialog.showModal();
}

function updateWalkControls() {
  const moving=Boolean(walking.direction) && !walking.paused;
  walkBack.disabled=walking.distance===0;
  walkForward.disabled=walking.distance===walking.path.length;
  walkPause.hidden=!walking.direction;
  walkPause.textContent=walking.paused?'继续步行':'暂停步行';
  walkStatus.textContent=moving
    ? (walking.direction>0?'正在向前走':'正在返回')
    : walking.paused?'已暂停':walking.distance===walking.path.length?'已到达路段终点':'可拖动转头';
}
function startWalk(index) {
  if (!anchors) return;
  closeTour();
  leaveInterior();
  routeId='axis';
  select(index===0?1:3);
  const path=palaceWalks[index];
  walking={path,distance:0,direction:0,lastTime:0,yaw:0,pitch:.065,paused:false};
  walkCamera.fov=62;
  setView('walk');
  $('#tour').hidden=false;
  walkActions.hidden=false;
  tourActions.hidden=true;
  $('#tour-step').textContent='第一人称步行';
  $('#tour-title').textContent=path.label;
  for (const {pin} of buttons) pin.hidden=true;
  routeLayer.toggleAttribute('hidden',true);
  updateWalkControls();
  map.focus({preventScroll:true});
  update();
}
function stopWalking() {
  if (!walking) return;
  walking=null;
  walkActions.hidden=true;
  tourActions.hidden=false;
  $('#tour').hidden=tourStep<0;
}
function moveOnWalk(direction) {
  if (!walking || (direction<0 ? walking.distance===0 : walking.distance===walking.path.length)) return;
  Object.assign(walking,{direction,paused:false,lastTime:0});
  updateWalkControls();
  update();
}
function drawWalking(time,aspect) {
  const state=walking;
  if (state.direction && !state.paused) {
    const elapsed=state.lastTime ? Math.min(.18,(time-state.lastTime)/1000) : 0;
    state.distance=T.MathUtils.clamp(state.distance+state.direction*elapsed*1.35,0,state.path.length);
    state.lastTime=time;
    if (elapsed && (state.distance===0 || state.distance===state.path.length)) state.direction=0;
    if (state.direction) update();
    else updateWalkControls();
  }
  positionOnWalk(state.path,state.distance,walkCamera.position);
  walkCamera.position.y+=.31;
  walkCamera.aspect=aspect;
  walkCamera.updateProjectionMatrix();
  walkTarget.copy(walkCamera.position).add(point.set(Math.sin(state.yaw),state.pitch,-Math.cos(state.yaw)));
  walkCamera.lookAt(walkTarget);
  $('.north').style.setProperty('--palace-north',`${state.yaw-Math.PI/4}rad`);
  plaqueDisplay?.reveal();
  if (!day) environment?.aimAt(undefined,walkCamera.position);
  renderer.render(scene,walkCamera);
}

function closeTour() {
  stopWalking();
  tourStep=-1;
  routeMap=false;
  $('#tour').hidden=true;
  $('#walk').textContent='浏览路线';
}
function showTourStop(index) {
  stopWalking();
  const stops=routes[routeId];
  tourStep=index;
  $('#tour').hidden=false;
  $('#walk').textContent='切换路线';
  $('#tour-step').textContent=`${districtNames[routeId]}路线 ${index+1} / ${stops.length}`;
  $('#tour-title').textContent=sites[stops[index]][1];
  $('#tour-prev').disabled=index===0;
  $('#tour-next').disabled=index===stops.length-1;
  $('#tour-plan').textContent='路线图';
  routeMap=false;
}
function tour(index) {
  showTourStop(index);
  showDetail(routes[routeId][index]);
}
function showRoute() {
  reset(true);
  routeMap=true;
  $('#tour-step').textContent=routes[routeId].length+(routeId==='axis'?' 站 · 青线可步行，虚线连站点':' 站 · 虚线表示游览顺序');
  $('#tour-title').textContent=districtNames[routeId]+'路线图';
  $('#tour-plan').textContent='回到近景';
  update();
}
function openRoutes() {
  const dialog=$('#tour-stops-dialog');
  const list=$('#tour-stop-list');
  $('#tour-stops-title').textContent='浏览路线';
  const options=document.createElement('div');
  options.className='group palace-route-choices';
  const stops=document.createElement('div');
  stops.className='palace-route-stops';
  const routeButtons=Object.keys(routes).map(id=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=`${districtNames[id]} · ${routes[id].length}站`;
    button.onclick=()=>render(id);
    options.append(button);
    return [id,button];
  });
  function render(id) {
    for (const [key,button] of routeButtons) button.setAttribute('aria-pressed',String(key===id));
    const start=document.createElement('button');
    start.type='button';
    start.className='palace-start-route';
    start.textContent='从第一站开始逐站浏览';
    start.onclick=()=>{dialog.close();routeId=id;tour(0);};
    const mapButton=document.createElement('button');
    mapButton.type='button';
    mapButton.textContent='查看路线图';
    mapButton.onclick=()=>{dialog.close();routeId=id;tour(0);showRoute();};
    const buttons=routes[id].map((site,index)=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='tour-stop-choice';
      button.textContent=`${String(index+1).padStart(2,'0')} · ${sites[site][1]}`;
      if (id===routeId && index===tourStep) button.setAttribute('aria-current','step');
      button.onclick=()=>{dialog.close();routeId=id;tour(index);};
      return button;
    });
    stops.replaceChildren(start,mapButton,...buttons);
    if (id==='axis') {
      const firstPerson=document.createElement('button');
      firstPerson.type='button';
      firstPerson.className='palace-walk-choice';
      firstPerson.textContent='改用第一人称步行';
      firstPerson.onclick=()=>{dialog.close();openWalks();};
      stops.insertBefore(firstPerson,buttons[0]);
    }
  }
  list.replaceChildren(options,stops);
  render(tourStep>=0?routeId:district);
  dialog.showModal();
}
$('#walk').textContent='浏览路线';
$('#walk').onclick=openRoutes;
$('#tour-prev').onclick=()=>tour(tourStep-1);
$('#tour-next').onclick=()=>tour(tourStep+1);
$('#tour-exit').onclick=()=>{closeTour();reset();};
$('#tour-plan').onclick=()=>routeMap?tour(tourStep):showRoute();
$('#tour-stops').onclick=openRoutes;

// Material IDs are scoped to the ground and terrace meshes in Forbidden City 4.
const pavingMaterials = new Map([
  [1, [8, 9, 10]],
  [15, [24]],
  [17, [24]],
  [52, [47, 48, 49, 50]],
  [54, [10, 47, 48, 50, 53]],
  [55, [47, 48, 49, 50]],
  [57, [10, 47, 48, 50, 53]],
  [58, [19, 16]],
  [62, [19, 59, 16]],
  [240, [16]],
  [306, [19, 59, 16]],
  [570, [19, 59, 16]],
  [573, [9, 16, 48]],
  [575, [48]],
]);

async function buildInstances(source, parser, clipping, brick) {
  const model = new T.Group();
  const matrix = new T.Matrix4();
  let count = 0;
  await Promise.all(source.children.map(async node => {
    const ranges = node.userData.palaceInstanceRanges;
    const association=parser.associations.get(node);
    const meshIndex=parser.json.nodes[association?.nodes]?.mesh ?? association?.meshes;
    // Enscape area-light cards were exported as visible geometry in the GLB.
    if (parser.json.meshes[meshIndex]?.name === 'Enscape.RectangularLight') return;
    // Group124 and Group130 are the repeated 大雄寶殿 backboard and lettering.
    if (meshIndex===84 || meshIndex===85) return;
    if ((meshIndex>=241 && meshIndex<=258)||(meshIndex>=264 && meshIndex<=278)) return;
    const meshes = [];
    node.traverse(object => {if (object.isMesh) meshes.push(object);});
    for (const mesh of meshes) {
      const prepare=source=>{
        const id=parser.associations.get(source)?.materials;
        const material=id===148?createPalaceWater():source.clone();
        material.clippingPlanes=meshIndex===17 ? null : clipping;
        material.clipShadows=meshIndex!==17;
        if (pavingMaterials.get(meshIndex)?.includes(id)) {
          finishPlatformStone(material,brick);
        }
        if (id!==148) snow.apply(material,true);
        if (meshIndex===73 || meshIndex===77) hideClosedTaiheDoor(material);
        return material;
      };
      mesh.material=Array.isArray(mesh.material)?mesh.material.map(prepare):prepare(mesh.material);
    }
    const matrices = await Promise.all(ranges.map(([accessor]) => parser.getDependency('accessor',accessor)));
    matrices.forEach((attribute,index) => {
      count += attribute.count;
      for (const mesh of meshes) {
        const batch = new T.InstancedMesh(mesh.geometry,mesh.material,attribute.count);
        for (let i=0;i<attribute.count;i++) {
          batch.setMatrixAt(i,matrix.fromArray(attribute.array,i*16));
        }
        if (ranges[index][1]) batch.scale.x = -1;
        if (meshIndex===69 || meshIndex===70) {
          // The source reuses the same sign and raised lettering in both halls.
          batch.computeBoundingBox();
          const bounds=batch.boundingBox;
          const isZhonghe=bounds.min.z>11 && bounds.max.z<11.7;
          const isJiaotai=bounds.min.z>-21.6 && bounds.max.z<-20.8;
          if (bounds.min.x>-.4 && bounds.max.x<.4 && (isZhonghe || isJiaotai)) continue;
        }
        batch.castShadow=batch.receiveShadow=true;
        batch.computeBoundingSphere();
        model.add(batch);
      }
    });
  }));
  return {model,count};
}

const modernTiananmenMaterials=new Set([13,15,22,23]);
function placeOuterCity(city, parser, clipping, origin, scale, [west,east,north,south], margin) {
  // Register the older model's moat outline to the current palace footprint.
  const width=(east-west+2*margin)/885;
  const length=(south-north+2*margin)/1137;
  city.scale.set(width*scale,scale,length*scale);
  city.position.set((west-margin+640*width-origin.x)*scale,-.24,
    (north-margin+3179*length-origin.z)*scale);
  const exterior=clipping.map(plane=>plane.clone().negate());
  city.traverse(object=>{
    if (!object.isMesh) return;
    // Four separate GLTF primitives carry the portrait, two slogans and emblem.
    if (modernTiananmenMaterials.has(parser.associations.get(object.material)?.materials)) {
      object.visible=false;
      return;
    }
    const terrain=object.name.startsWith('Outer_terrain') || object.parent?.name.startsWith('Outer_terrain');
    const water=object.name.startsWith('Outer_waterways');
    const roads=object.name.startsWith('Outer_roads');
    object.receiveShadow=true;
    object.castShadow=!terrain && !water && !roads;
    if (water) object.material=createPalaceWater();
    if (terrain) {
      const shade=material=>material.clone();
      object.material=Array.isArray(object.material)?object.material.map(shade):shade(object.material);
    }
    for (const material of [object.material].flat()) {
      if (terrain) outerTerrain.set(material,material.color.clone().multiplyScalar(.87));
      if (roads) {
        material.polygonOffset=true;
        material.polygonOffsetFactor=-2;
        material.polygonOffsetUnits=-2;
      }
      material.clippingPlanes=exterior;
      material.clipIntersection=true;
      material.clipShadows=true;
      if (!water) snow.apply(material);
      if (material.name==='-MB-WALL-白色涂料-A' || material.name==='瓦1') clearOuterLanding(material);
    }
  });
}

async function loadPalaceExterior(loader,config) {
  if (!config.parts) return loader.loadAsync('./assets/'+config.glb);
  const model=new Uint8Array(config.byteLength);
  const partSize=12*1024*1024;
  let next=0, received=0;
  await Promise.all(Array.from({length:4},async()=>{
    while (next<config.parts.length) {
      const index=next++;
      const response=await fetch('./assets/'+config.parts[index]+'?v=0.22.22');
      if (!response.ok) throw new Error('Cannot load palace model part '+index);
      const data=new Uint8Array(await response.arrayBuffer());
      const offset=index*partSize;
      if(data.byteLength!==Math.min(partSize,model.byteLength-offset)) {
        throw new Error('Incomplete palace model part '+index);
      }
      model.set(data,offset);
      received+=data.byteLength;
      status.textContent=`正在下载故宫外景… ${Math.round(received/model.length*100)}%`;
    }
  }));
  status.textContent='正在解析故宫外景…';
  return loader.parseAsync(model.buffer,'./assets/');
}

async function load() {
  status.textContent = '正在加载完整的故宫外景…';
  const response = await fetch('./assets/forbidden-city-model.json?v=0.22.22');
  if (!response.ok) throw new Error('Cannot load Forbidden City model manifest');
  const config = await response.json();
  const landscape=await (await fetch('./assets/forbidden-city-landscape.json')).json();
  const origin=new T.Vector3(...config.origin);
  const [west,east,north,south]=config.moat;
  const margin=28;
  const clipping = [
    new T.Plane(new T.Vector3(1,0,0),-(west-margin-origin.x)*config.scale),
    new T.Plane(new T.Vector3(-1,0,0),(east+margin-origin.x)*config.scale),
    new T.Plane(new T.Vector3(0,0,1),-(north-margin-origin.z)*config.scale),
    new T.Plane(new T.Vector3(0,0,-1),(south+margin-origin.z)*config.scale)
  ];
  displayBase=createPalaceGround(scene,config.moat,origin,config.scale,snow.apply);
  anchors=Object.fromEntries(Object.entries(config.anchors).map(([id,coords]) =>
    [id,new T.Vector3(...coords).sub(origin).multiplyScalar(config.scale)]
  ));
  for (const [,,entries] of districts) {
    for (const [id,,x,y] of entries) anchors[id]=new T.Vector3(...districtAnchor(x,y));
  }
  for (const [id,{position}] of Object.entries(hallPlaques)) {
    if (!anchors[id]) anchors[id]=new T.Vector3(...position).add(new T.Vector3(0,.7,0));
  }
  let model, outerCity, count;
  if (community) {
    model=createCommunityPalace(anchors,snow);
    count=model.children.length;
  } else {
    const loader=await createPalaceModelLoader();
    const [{scene:source,parser},{scene:periphery,parser:outerParser}]=await Promise.all([
    loadPalaceExterior(loader,config),
    loader.loadAsync('./assets/forbidden-city-outer-city.glb'),
  ]);
    outerCity=periphery;
    ({model,count}=await buildInstances(source,parser,clipping,displayBase.brick));
    placeOuterCity(outerCity,outerParser,clipping,origin,config.scale,config.moat,margin);
  }
  renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
  renderer.localClippingEnabled=true;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  $('#scene').append(renderer.domElement);
  const resize=() => {renderer.setSize(map.clientWidth,map.clientHeight,false);update();};
  new ResizeObserver(resize).observe(map);
  environment=createPalaceEnvironment(scene,landscape,coords=>new T.Vector3(...coords).sub(origin).multiplyScalar(config.scale),anchors);
  lighting();
  map.dataset.treeCount=String(environment.trees);
  map.dataset.lampCount=String(environment.lamps);
  scene.add(model);
  if (outerCity) scene.add(outerCity);
  addOpenTaiheLeaves(scene);
  if (!community) {
    const sidePlaqueIds=new Set(sites.filter((_,i)=>siteGroups[i]!=='axis').map(([id])=>id));
    plaqueDisplay=mountHallPlaques(scene,model,sidePlaqueIds);
    plaqueDisplay.hideSidePlaques();
  }
  const initial=sites.findIndex(([id]) => '#'+id===location.hash);
  if (initial>=0) showDetail(initial);
  resize();
  draw();
  map.removeAttribute('data-scene-loading');
  walkEntry.disabled=false;
  map.dataset.modelSource=community?'community':'forbidden-city-4';
  map.dataset.instanceCount=String(count);
  status.hidden=true;
}
select(current);
setView('overview');
load().catch(error => {
  status.textContent = '故宫模型加载失败，请刷新重试。';
  console.error(error);
});
