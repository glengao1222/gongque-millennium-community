import {sites,siteRecords,namedFoundations,forecourtFoundations,figureWorld,worldLayers,planSize,planPoint,metresPerPixel,palaceDimensions,dimensionSource} from './palace-layout.js?v=0.22.0';
const {width,height}=planSize;
const marker=index=>planPoint(sites[index][0],sites[index][2]);
const places = [
  { name:'重玄门', align:'above', kind:'gate', scene:7, text:'位于玄武门以北。两门之间是北夹城，在图上由独立的北侧墙线表示。' },
  { name:'玄武门', align:'below', kind:'gate', scene:6, text:'大明宫北侧主门。沿中轴向北经过玄武门，再到夹城北侧的重玄门。' },
  { name:'太液池', kind:'water', scene:2, text:'可对照图一的池岸与蓬莱岛。水亭为场景演绎。' },
  { name:'麟德殿', kind:'hall', scene:5, text:'位于太液池西侧。可查看共用高台的三维场景。' },
  { name:'右银台门', kind:'gate', scene:8, align:'inside-left', text:'宫城西侧的一处宫门。可在三维场景查看它与西墙相接的门道。' },
  { name:'左银台门', kind:'gate', scene:12, text:'位于斜向东宫墙。可进入三维查看门楼，再从城外沿门道步行进宫城。' },
  { name:'紫宸殿', kind:'hall', scene:4, text:'位于宣政殿以北。沿中轴从含元殿经过宣政殿后到达此处。' },
  { name:'宣政殿', kind:'hall', scene:3, text:'位于含元殿和紫宸殿之间。可在三维场景查看正朝庭院。' },
  { name:'含元殿', kind:'hall', scene:1, text:'从丹凤门进入宫城后，越过殿前开阔地便到含元殿。可进入三维场景查看台基和殿内。' },
  { name:'丹凤门', kind:'gate', scene:0, text:'宫城南面的正门。丹凤门至含元殿展开了南段的中轴和殿前空间。' },
  { name:'九仙门', align:'inside-left', kind:'gate', scene:15, text:'西墙北段的门址。沿西北苑道可到三清殿观景点。' },
  { name:'建福门', align:'above', kind:'gate', scene:13, text:'南墙西段门址。可从门外走入宫城。' },
  { name:'望仙门', align:'above', kind:'gate', scene:14, text:'南墙东段门址，可沿南墙内侧到建福门。' },
  { name:'长生殿', kind:'hall', scene:9, text:'寝居示意。标记及殿体位置用于导览。' },
  { name:'咸宁殿', kind:'hall', scene:10, text:'寝居示意。标记及殿体位置用于导览。' },
  { name:'少阳院', kind:'hall', scene:11, text:'以单院示意东、西少阳院的居住性质，点位待考证。' },
].map(place=>{const [x,y]=marker(place.scene);return {...place,x,y};}).concat(
  [...namedFoundations,...forecourtFoundations].map((place,index)=>{const [x,y]=planPoint(...figureWorld(place.point));return {...place,x,y,foundation:true,reconstructed:index<namedFoundations.length};})
);

export function drawMap(canvas) {
  const ctx=canvas.getContext('2d');
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  ctx.fillStyle='#202720';
  ctx.fillRect(0,0,width,height);
  function draw(key,{fill,stroke,lineWidth=1}){
    for(const points of worldLayers[key]){
      ctx.beginPath();
      points.map(([x,z])=>planPoint(x,z)).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}
    }
  }
  draw('outline',{fill:'#424738'});
  draw('roads',{stroke:'#c4a373',lineWidth:1.5});
  ctx.setLineDash([3,2]);
  draw('visitorPaths',{stroke:'#d7cda0',lineWidth:1.25});
  ctx.setLineDash([]);
  draw('channels',{stroke:'#74a29a',lineWidth:1.6});
  draw('pools',{fill:'#466f69',stroke:'#8fb7a4'});
  draw('islands',{fill:'#7d8860',stroke:'#abb691'});
  draw('walls',{stroke:'#d6b58a',lineWidth:2.2});
  ctx.setLineDash([5,3]);
  draw('brokenWalls',{stroke:'#d6b58a',lineWidth:1.7});
  ctx.setLineDash([]);
  draw('footprints',{fill:'#b0916a',stroke:'#edd2ab',lineWidth:.65});
  ctx.fillStyle='#eddcbb';ctx.font='13px sans-serif';
  ctx.fillText('↑ 北',47,109);
  const scale=500/metresPerPixel;
  ctx.fillText('0',273,753);ctx.fillText('500 米',273+scale-20,753);
  ctx.fillRect(276,767,scale,1);
  for(let i=0;i<=5;i++)ctx.fillRect(276+scale*i/5,762,1,6);
}

export function initPalacePlan({getCurrent,needsBuiltEra,canVisit,onOpen,onVisit,onRoute,onOverhead,onFoundation,onFoundationInterior}) {
  const dialog=document.querySelector('#palace-plan');
  const container=document.querySelector('#plan-sites');
  const title=document.querySelector('#plan-site-title');
  const dimensions=document.querySelector('#plan-dimensions');
  const description=document.querySelector('#plan-site-description');
  const visit=document.querySelector('#plan-visit');
  const enterFoundation=document.querySelector('#plan-enter-foundation');
  const baseOnly=document.querySelector('#plan-base-only');
  const openButtons=document.querySelectorAll('#site-plan,#tour-plan');
  const routeButtons=dialog.querySelectorAll('[data-plan-route]');
  const eraHint=document.querySelector('#plan-era-hint');
  for(const button of routeButtons){
    button.addEventListener('click',()=>{
      dialog.close();
      onRoute(button.dataset.planRoute);
    });
  }
  drawMap(document.querySelector('#plan-drawing'));
  document.querySelector('#plan-map-version').textContent='考古校准版 · v0.22.0';
  const overlay=document.querySelector('#plan-source');
  const opacity=document.querySelector('#plan-source-opacity');
  const toggle=document.querySelector('#plan-source-toggle');
  const updateOverlay=()=>{
    overlay.hidden=!toggle.checked;
    opacity.disabled=!toggle.checked;
    overlay.style.opacity=opacity.value/100;
    opacity.setAttribute('aria-valuetext',opacity.value+'%');
  };
  toggle.addEventListener('change',updateOverlay);
  opacity.addEventListener('input',updateOverlay);
  updateOverlay();
  const overhead=document.querySelector('#plan-overhead');
  overhead.onclick=()=>{dialog.close();onOverhead();};
  let selected=places.find(place=>place.scene===1);
  const buttons=places.map(place=>{
    const button=document.createElement('button');
    button.type='button';
    const estimated=siteRecords[place.scene]?.estimated;
    button.textContent=place.name;
    button.addEventListener('click',()=>show(place));
    const marker=place.foundation?document.createElement('button'):estimated?document.createElement('span'):button;
    marker.className=place.foundation?'plan-foundation-label':estimated?'plan-estimated-dot':'plan-site'+(place.align?' '+place.align:'');
    marker.style.left=(place.x / width * 100)+'%';
    marker.style.top=(place.y / height * 100)+'%';
    container.append(marker);
    if(estimated){
      marker.setAttribute('aria-hidden','true');
      button.title='推定复原';
      document.querySelector('#plan-estimates').append(button);
    }else if(place.foundation){
      marker.type='button';
      marker.textContent=place.name;
      marker.setAttribute('aria-label','地图上的'+place.name+'基址');
      marker.addEventListener('click',()=>show(place));
      document.querySelector(place.reconstructed?'#plan-foundations':'#plan-forecourt').append(button);
    }
    return button;
  });
  function show(place) {
    selected=place;
    title.textContent=place.name;
    description.textContent=(place.foundation?(place.reconstructed?'图一已标绘 · 外观和殿内为示意，可切回考古基址。':'图一已标绘 · 当前开放基址定位。'):siteRecords[place.scene]?.estimated?'推定复原 · 图一未标注位置。':'图一已标绘。')+place.text;
    const size=palaceDimensions[place.scene];
    dimensions.hidden=!size;
    dimensions.replaceChildren();
    if(size){
      const measure=document.createElement('strong');
      measure.textContent=size.part+' · '+size.width+' × '+size.depth+' 米';
      const note=document.createElement('p');
      note.textContent='东西 × 南北。'+size.note;
      const source=document.createElement('a');
      source.href=size.source||dimensionSource;source.target='_blank';source.rel='noopener noreferrer';source.textContent='查看尺寸记录 ↗';
      dimensions.append(measure,note,source);
    }
    visit.hidden=(place.scene===undefined&&!place.foundation)||!canVisit();
    enterFoundation.hidden=baseOnly.hidden=!place.reconstructed||!canVisit();
    visit.textContent=place.foundation?(place.reconstructed?'查看三维示意':'在三维中定位基址'):needsBuiltEra()?'切到 663 年并在三维查看':'在三维宫城中查看';
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(places[i]===place));
      container.children[i].classList.toggle('selected',places[i]===place);
    });
  }
  for(const open of openButtons){
    open.addEventListener('click',()=>{
      onOpen();
      show(selected.foundation?selected:places.find(place=>place.scene===getCurrent())||selected);
      eraHint.hidden=!needsBuiltEra()||!canVisit();
      routeButtons.forEach(button=>button.disabled=!canVisit());
      overhead.disabled=!canVisit();
      dialog.showModal();
    });
  }
  enterFoundation.onclick=()=>{dialog.close();onFoundationInterior(namedFoundations.findIndex(site=>site.name===selected.name));};
  baseOnly.onclick=()=>{dialog.close();onFoundation(selected,false);};
  visit.addEventListener('click',()=>{
    dialog.close();
    if(selected.foundation)onFoundation(selected,selected.reconstructed);
    else onVisit(selected.scene);
  });
}
