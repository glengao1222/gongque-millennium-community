import {buildStageLabel} from './architecture-engine.js?v=0.22.0';
import {siteRecords,namedFoundations,forecourtFoundations} from './palace-layout.js?v=0.22.0';
import {initPalacePlan} from './palace-plan.js?v=0.22.0';
import {makeScene} from './scene.js?v=0.22.0';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const heritage='https://en.chinaculture.org/library/2008-02/15/content_36814.htm';
const report='https://isac.w3.kanazawa-u.ac.jp/en/publication/doc/3_8_wang_ziqi.pdf';
const courtsSource='https://img.dpm.org.cn/Uploads/file/2025/07/17/1752722606mrRKbMRSX218986.pdf';
const places=[
 {name:'丹凤门',role:'01 / 宫城正门',desc:'从南面进入宫城，丹凤门位于大明宫中轴线上。五条门道在模型中清晰可见，沿宫道向北便是含元殿。',person:'李治 · 宫城新启',story:'唐高宗扩建大明宫。南门与北侧高台把由入宫到临朝的行进过程串成一条轴线。此处用门道和墙体呈现宫城入口的尺度。',source:report},
 {name:'含元殿',role:'02 / 外朝正殿',desc:'含元殿位于前朝中轴，是举行大型朝会与典礼的正殿。外景按提供的含元殿模型原比例复现。殿内导览与营造使用示意模型。',person:'李治 · 由太极宫到大明宫',story:'663 年，大明宫扩建基本完成。唐高宗在这里开启新的朝政空间；含元殿是这套宫城礼仪格局中最醒目的建筑之一。',source:report},
 {name:'太液池',role:'03 / 宫苑水景',desc:'进入后苑后，空间从正殿轴线转向开阔水面。从南岸木廊可以近看水面、栏杆和水际植物，远望蓬莱岛。木廊和观水平台为示意。',person:'李隆基 · 由前朝入后苑',story:'唐玄宗在位的开元时期，是观察盛唐宫廷生活的一扇窗口。太液池位于大明宫北部宫苑；此处借水面讲述礼仪空间与游赏空间的区别，不指认某次游宴。',source:heritage},
 {name:'宣政殿',role:'中轴 / 正朝',desc:'宣政殿位于含元殿以北、紫宸殿以南。这一站可从殿前视角看主殿、台基和正朝庭院的空间关系。',person:'李治 · 从大朝到正朝',story:'高宗时期大明宫的朝政空间逐渐成形。沿中轴从含元殿走到宣政殿，可以比较大型典礼与日常朝政所用的空间。',source:courtsSource},
 {name:'紫宸殿',role:'中轴 / 内朝',desc:'紫宸殿在宣政殿以北。尺度更收敛的殿台、院墙和两侧廊子，用于表现从外朝进入内朝的空间变化。',person:'内朝 · 入阁议政',story:'紫宸殿与内朝、入阁等朝仪相关。此处将视角停在殿前，方便理解它与宣政殿的前后关系。',source:courtsSource}
,
 {name:'麟德殿',role:'宫苑 / 宴会建筑',desc:'麟德殿在太液池西侧。三座相接的殿体落在同一高台上。近景可看前殿、抬高的中部屋面与侧阁廊道。',person:'宫廷宴会 · 接待与礼仪',story:'麟德殿与宴会、会见活动相关。共同台基和前后相连的殿体按遗址布局示意。',source:report},
 {name:'玄武门',role:'宫城 / 北墙主门',desc:'沿中轴向北到达玄武门。过门后还有一段由墙线围住的空间，再向北才是重玄门。',person:'北门 · 通往夹城',story:'宫城北墙与北侧夹城的布局给入口形成纵深。当前门楼和门洞细部为艺术演绎。',source:report},
 {name:'重玄门',role:'北夹城 / 北端门址',desc:'重玄门位于北夹城北端。近景从夹城内部向北看，能看到门楼及相接的两侧墙体。',person:'北夹城 · 北端入口',story:'重玄门与南侧玄武门沿同一方向相对。由这两站对照，可以把总图上的北夹城与三维场景对应起来。',source:report}
,
 {name:'右银台门',role:'宫城 / 西墙侧门',desc:'右银台门位于宫城西侧。门前视角可以同时看到通道和两边延伸的宫墙，再与中轴南门的布局比较。',person:'宫城西侧 · 侧向出入',story:'布局图上的侧门与南北中轴分开。这里用一个较窄的门道连接西墙，门楼、铺石和尺度为示意。',source:report}
,
 {name:'长生殿',role:'内廷 / 寝居示意',desc:'以小型殿体示意寝居空间。位置、柱网与门窗为导览用演绎。',person:'唐肃宗 · 寝居',story:'研究指出，长生殿曾为唐肃宗在大明宫的寝殿。',source:'https://ih.sass.org.cn/_upload/article/files/19/a4/1252e7b14bf6a298ab7a393205fb/c202f5ef-3bd3-4dcd-a03f-39dc521dce69.pdf#page=10'},
 {name:'咸宁殿',role:'内廷 / 寝居示意',desc:'低台与较窄的开间用于呈现寝殿尺度。点位和具体构造为示意。',person:'唐宣宗、唐懿宗 · 寝居',story:'宫中寝殿研究将这处殿名与唐宣宗、唐懿宗的寝居联系起来。',source:'https://ih.sass.org.cn/_upload/article/files/19/a4/1252e7b14bf6a298ab7a393205fb/c202f5ef-3bd3-4dcd-a03f-39dc521dce69.pdf#page=10'},
 {name:'少阳院',role:'内廷 / 太子居所示意',desc:'用一处围合小院帮助理解太子居所的尺度。图中单院为示意，未指定为东院或西院的实测点位。',person:'太子 · 内廷居所',story:'研究提出大明宫内有东、西两处少阳院。这里以单院作导览示意。',source:'https://www.lsdlyj.com.cn/CN/abstract/abstract53776.shtml'}
,
 {name:'左银台门',role:'宫城 / 东墙侧门',desc:'东墙在这里斜向伸展。可从门外沿门道进入宫城，再回望墙线。门楼高度和屋面为示意。',person:'宫城东侧 · 侧向出入',story:'图一标绘了左银台门。这里沿东墙斜线落位，用示意门道组织进出体验。',source:courtsSource},
 {name:'建福门',role:'宫城 / 南墙西段',desc:'丹凤门以西的南墙门址。从门外穿入后，可沿南墙内侧走向望仙门。',person:'宫城南侧 · 建福门',story:'落位依据考古图一，门道、屋面及墙体高度为示意。',source:courtsSource},
 {name:'望仙门',role:'宫城 / 南墙东段',desc:'丹凤门以东的南墙门址。可在门道两侧观察南墙的延伸。',person:'宫城南侧 · 望仙门',story:'落位依据考古图一，门道、屋面及墙体高度为示意。',source:courtsSource},
 {name:'九仙门',role:'宫城 / 西墙北段',desc:'西墙北段的门址。可从城外穿门，再沿西北苑道望向三清殿方向。',person:'宫城西北 · 宫门与苑道',story:'门址依据考古图一。门楼及近景路径为示意。',source:courtsSource}
];
const events=[
 {year:634,label:'贞观开建',place:0,person:'李世民 · 初建宫苑',story:'唐太宗于贞观八年初建大明宫。此刻画面只保留场址示意：丹凤门和后世主殿未展示，标记只指向后来的南门位置。',source:heritage},
 {year:663,label:'龙朔扩建',place:1},
 {year:664,label:'二圣临朝',place:1,person:'武则天 · 自内廷走向朝政',story:'唐高宗时期，武后逐渐参与朝政，史称高宗与武后为「二圣」。含元殿在这里用作大明宫朝政的空间入口，不把某场具体听政活动落到该殿。',source:heritage},
 {year:713,label:'开元之初',place:2}
];
let current=1,era=1,light=new URLSearchParams(location.search).has('community')?'day':'night',season='spring',timer=null,scene,walkStep=-1,walkOpener=null;
const placeDetails=[{step:6,label:"近看丹凤门门道"},{step:3,label:"进入含元殿"},{step:7,label:"走到太液池木廊"},{step:8,label:"近看宣政殿"},{step:9,label:"近看紫宸殿"},{step:10,label:"近看麟德殿"},{step:11,label:"近看玄武门"},{step:12,label:"近看重玄门"},{step:13,label:"近看右银台门"},{step:19},{step:20},{step:21},{step:25},{step:27},{step:29},{step:31}];
const detailStepsByPlace = [[6],[3,4,5],[7],[8,17],[9,18],[10,16],[11],[12],[13],[19,22],[20,23],[21,24],[25,26],[27,28],[29,30],[31,32,33]];
const detailButtons = $$('[data-detail]');
const detailGroups = $$('.detail-grid');
const add=(root,label,handler,cls)=>{const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;b.addEventListener('click',handler);root.append(b);return b};
const choosePlace=i=>{stop();select(i,true);};
const nav=places.map((p,i)=>add($('#places'),p.name,()=>choosePlace(i)));
$('#places').append(...[0,1,3,4,2,5,6,7,8,9,10,11,12,13,14,15].map(index=>nav[index]));
const foundationNav=namedFoundations.map((site,index)=>{
 const button=add($('#places'),site.name,()=>enterFoundation(index,button,false),'foundation-nav-button');
 return button;
});
const pins=places.map((p,i)=>add($('#pins'),String(i+1).padStart(2,'0')+' · '+p.name,()=>choosePlace(i),'pin'));
const foundationPins=namedFoundations.map((site,index)=>add($('#pins'),site.name,()=>{
 if(walkStep>=0)closeWalk(false);
 if(era===0)setEra(1,false);
 enterFoundation(index,foundationNav[index],false);
},'pin'));
const eventButtons=events.map((ev,i)=>{const b=add($('#events'),'',()=>{stop();setEra(i,true)}),year=document.createElement('strong'),label=document.createElement('span');year.textContent=ev.year;label.textContent=ev.label;b.append(year,label);return b});
try{scene=makeScene($('#scene'),[...pins,...foundationPins]);}catch(error){console.warn('WebGL unavailable',error);$('#map').removeAttribute('data-scene-loading');$('#exterior-status').hidden=true;$('#scene').innerHTML='<p class="fallback">当前浏览器未能启动 3D 地图。仍可通过右侧导览阅读地点与故事，或改用开启图形加速的浏览器。</p>';for(const b of pins)b.hidden=true;$('#walk').disabled=true;for(const b of $$('.navigation button,.weather button,[data-detail],#full-plan,.foundation-nav-button'))b.disabled=true;}
function show(){
 const p=places[current],ev=events[era],linked=ev.place===current;
 $('#kicker').textContent=p.role+' ／ '+(era===0?'634 场址示意':ev.year+' '+ev.label);
 $('#place').textContent=p.name;
 $('#description').textContent=era===0?'当前是贞观开建纪元。导览地点是后世宫苑位置，用于对照；模型不推测初建时的准确格局。':p.desc;
 $('#person').textContent=linked&&ev.person?ev.person:p.person;
 $('#story').textContent=linked&&ev.story?ev.story:(era===0?'本地点在后续纪元展示。切换年份查看建筑和人物故事。':p.story);
 if(walkStep>=0){
  const w=walkStops[walkStep];
  $('#kicker').textContent=walkStep>=47?places[current].name+' ／ 近景导览':walkStep>=44?namedFoundations[walkStep-44].name+' ／ 示意复原':walkStep>=42?'清思殿 ／ 院落示意':walkStep>=40?'延英殿 ／ 院落示意':walkStep>=37?'前朝遗址 ／ 考古基址':walkStep>=34?'殿内近景 ／ 示意复原':axisTour.includes(walkStep)?'中轴导览 ／ '+places[current].name:'宫苑近景 ／ '+places[current].name;
  $('#place').textContent=w.title;$('#description').textContent=w.desc;
  $('#person').textContent=w.person||'唐高宗 · 扩建大明宫';$('#story').textContent=w.story;
 }
 if(walkStep<34&&siteRecords[current].estimated)$('#kicker').textContent+=' · 推定复原';
 if(walkStep<0&&builtExteriorPlace(current))$('#kicker').textContent+=' · 考古图定位';
 const detailButton=$('#place-detail');
 const built=era>0;
 const hasMultipleViews=detailStepsByPlace[current].length>1;
 $('#build-open').hidden=walkStep>=34||current!==1||!built||!scene;
 $('#built-era').hidden=built||!scene;
 $('#walk').disabled=!built||!scene;
 $('#full-plan').disabled=!built||!scene;
 $('.hall-details').hidden=walkStep>=34||!built||!scene||!hasMultipleViews;
 $('.mobile-details').hidden=!built||!scene;
 detailButton.hidden=walkStep>=0||!scene||!built||hasMultipleViews;
 detailButton.textContent='看近景';
 detailButton.setAttribute('aria-label','看'+p.name+'近景');
 $('#source').href=walkStep===7||walkStep===51?'https://www.mct.gov.cn/whzx/whyw/201111/t20111130_706907.htm':walkStep>=37?courtsSource:walkStep>=34?'https://www.dha.ac.cn/info/1425/3618.htm':walkStep>=19?p.source:walkStep===8||walkStep===9?courtsSource:walkStep>=0?report:linked&&ev.source?ev.source:p.source;
 [...nav,...pins].forEach((b,i)=>b.setAttribute('aria-pressed',String(walkStep<34&&i%places.length===current)));
 foundationNav.forEach((button,index)=>button.setAttribute('aria-pressed',String(walkStep===34+index||walkStep===44+index)));
 $('#map-gesture').textContent=walkStep>=0?'拖动转头 · 滚轮或双指缩放':'拖动平移 · 滚轮或双指缩放';
 $('#hall-details-title').textContent = '可看视角';
 for (const button of detailButtons) {
  const step = Number(button.dataset.detail);
  button.hidden = !detailStepsByPlace[current].includes(step);
  button.setAttribute('aria-pressed', String(step === walkStep));
 }
 for (const group of detailGroups) {
  const visibleCount = [...group.querySelectorAll('button')].filter(button => !button.hidden).length;
  group.hidden = visibleCount === 0;
  if (visibleCount) group.style.gridTemplateColumns = 'repeat(' + visibleCount + ', minmax(0, 1fr))';
 }
 eventButtons.forEach((b,i)=>b.setAttribute('aria-current',String(i===era)));
 $('#year').value=era;$('#year').setAttribute('aria-valuetext',ev.year+' '+ev.label);
}
function select(i,focus){if(walkStep>=0)closeWalk(false);current=i;if(focus)scene?.focus(i);show();}
function setEra(i,focus){era=i;scene?.era(i);select(events[i].place,focus);}
function stop(){if(timer!==null)clearInterval(timer);timer=null;$('#play').textContent='▶';$('#play').setAttribute('aria-label','播放纪年');}
$('#play').onclick=()=>{if(timer!==null){stop();return}setEra(era===events.length-1?0:era,true);$('#play').textContent='Ⅱ';$('#play').setAttribute('aria-label','暂停纪年');timer=setInterval(()=>{if(era>=events.length-1){stop();return}setEra(era+1,true)},2600);};
$('#year').oninput=e=>{stop();setEra(Number(e.target.value),true);};
function environment(){scene?.environment(light,season);$$('[data-light]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.light===light)));$$('[data-season]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.season===season)));}
$$('[data-light]').forEach(b=>b.onclick=()=>{light=b.dataset.light;environment()});
$$('[data-season]').forEach(b=>b.onclick=()=>{season=b.dataset.season;environment()});
const walkStops=[
 {title:'丹凤门外',desc:'在宫门前停下。抬头看城墙和楼阁，再从中央门道向北望。门洞的尺度和明暗为艺术演绎。',story:'高宗在龙朔年间扩建大明宫。丹凤门位于宫城南侧，从这里进入，向北就是通往外朝的主轴。'},
 {title:'穿过宫道',desc:'穿过门道，眼前由窄变宽。越过开阔的庭院，含元殿和两翼楼阁从低处的视野中抬升出来。',story:'外朝的开阔场地让入宫、集结与登殿有了清晰的空间顺序。这个镜头用于感受布局，不重演某次具体朝会。'},
 {title:'含元殿前',desc:'站在朝会广场上仰看，高台两侧的龙尾道通向殿庭。广场的地面铺装、灯具和建筑构件为示意。',story:'含元殿是举行大型朝会与典礼的正殿。高台抬高了主殿，也让庭院中的人从远处就能看清仪式的中心。'},
 {title:'殿内一瞥',desc:'从门槛向里看：两列朱柱划出中央空间，梁架在上方横跨柱间，格窗、铺砖和素色地毯把视线引到屏风与前方台座。',story:'含元殿是举行大型朝会的外朝正殿。这里用柱列与中轴解释殿内如何组织视线。屏风、台座、器物和色彩均为示意陈设，不代表已知的唐代原状。'},
 {title:'柱列与梁架',desc:'向右侧抬头：柱脚落在石础上，朱柱托起横梁，细密的椽子沿另一方向排开。地面的灯架与侧壁格扇帮你看清柱间的间距。',person:'李治 · 从营建看礼仪',story:'高宗扩建大明宫，为朝会建立新的空间。这里用柱网表现中央视线和两侧空间的分隔；柱距、梁架和灯架并非含元殿实测。'},
 {title:'屏风与陈设',desc:'走到台阶前，近看五扇绘屏、案几与两侧的器物。屏风上的山色是原创图案；青釉色和铜色用来区分器物材质。',person:'武则天 · 从殿内联想到朝政',story:'从纪年中的武后参政回望这组陈设，可以理解这里想呈现的礼仪秩序。但我们没有证据把某次听政放在含元殿，屏风、台座与器物也都是示意陈设。'},
 {title:'丹凤门 · 五道门洞',desc:'站在宫门前近看并列的五条门道。踏道铺石、墩台砖缝与两侧的木门扇，让人看清入口是怎样分出不同通道的。',person:'李治 · 从正门进入宫城',story:'丹凤门是大明宫南面的正门。门道与宫墙共同界定宫城入口；门扇、铜钉与铺石的具体形制是示意，并不复原某次出入仪仗。'},
 {title:'太液池 · 临水木廊',desc:'沿南岸木廊走到临水平台，近处可看木栏、坐凳、岸石与荷叶，隔水望向亭岛。',person:'李隆基 · 从前朝到后苑',story:'太液池属于大明宫后苑。考古发掘发现了沿岸临水廊道的遗迹。这里的木廊与观水平台为示意。'},
 {title:'宣政殿 · 正朝庭院',desc:'从偏东的庭院回看殿面，铺砖、栏杆与横向柱列形成清晰的层次。正朝空间位于含元殿和紫宸殿之间。',person:'李治 · 正朝空间',story:'把这一站与含元殿高台对照，可以看出正朝和大型朝会场地在空间组织上的区别。院落和柱檐按相对布局示意。'},
 {title:'紫宸殿 · 内朝院落',desc:'从院中向北看，低台、两侧廊墙和较小的庭院，把视线集中到主殿入口。',person:'内朝 · 入阁议政',story:'紫宸殿位于三殿中轴的北段。这里用更收敛的院落表现从朝会空间往内朝的过渡，廊墙和台基高度为艺术演绎。'}
,
 {title:'麟德殿 · 相连殿宇',desc:'从东南侧看共同的高台和前后相连的三座殿。斜侧镜头同时保留池岸方向，方便理解它与太液池的相对位置。',person:'宫廷宴会 · 接待与礼仪',story:'遗址的建筑组合比中轴正殿更长。这里用高低错落的屋面和侧廊表现殿宇组合，楼层高度、侧阁形制与栏杆为示意。'},
 {title:'玄武门 · 北宫墙',desc:'从宫城内朝北看，北墙从门楼两侧展开。通过这座门，路线进入两道北墙之间的夹城。',person:'北门 · 通往夹城',story:'玄武门是布局图上宫城北墙的主门标记。门宽和屋顶用于表达北门与墙线的关系。'},
 {title:'重玄门 · 北夹城',desc:'站在两道北墙之间向北看，重玄门处在夹城的尽头，侧墙把两座相对的北门连起来。',person:'北夹城 · 北端入口',story:'这里的墙线和两座门按相对布局示意。回到总览，可以从高处重新辨认夹城的边界。'}
,
 {title:'右银台门 · 西墙门道',desc:'从西侧外望，墙体沿南北伸展，通道穿过墙体向宫内打开。低角度可以看到门槛、铺石和柱檐。',person:'宫城西侧 · 侧向出入',story:'这一站用侧门与中轴正门做对照。建筑形制和墙线为示意，位置对应布局图上的西侧门址。'},
 {title:'太液池 · 南岸远望',desc:'从南岸看池水向东西两侧展开，蓬莱岛位于水面中央一带。',person:'李隆基 · 宫苑水景',story:'池岸与岛形依据论文图一，临水建筑为示意。'},
 {title:'北夹城 · 两门之间',desc:'从玄武门进入夹城后，沿铺地向北看重玄门。回身能看见刚经过的北宫墙。',person:'北夹城 · 城门的纵深',story:'两座相对的北门及其间的墙道显示出夹城的空间位置。路宽、墙体和铺地均为示意。'},
 {title:'麟德殿 · 宴席示意',desc:'进入中殿，沿中央通道看两侧低案、席面和器物。殿外的相连屋面与殿内的宴席分区一起说明空间怎样服务接待活动。',person:'宫廷宴会 · 席位与通道',story:'麟德殿与宴会、接待活动有关。这里的案几和宴席排布采用示意陈设，未对应到某一场唐代筵宴。'},
 {title:'宣政殿 · 中朝殿内',desc:'从中央通道向里看，左右各排案几，柱列把进退的通道与列坐空间隔开。',person:'中朝 · 日常朝政',story:'以开阔中线表达朝会秩序。席位、台座和格扇采用示意排布。'},
 {title:'紫宸殿 · 内朝殿内',desc:'穿过格扇，能看到尺度更收敛的通道、青色帷屏和两侧低案。',person:'内朝 · 入阁议政',story:'此镜头用于比较内朝与宣政殿的空间层次。屏风、灯具和器物均为示意。'},
 {title:'长生殿 · 寝居示意',desc:'在殿前看台基、门窗与屋面，感受寝殿与朝会大殿的尺度差异。',person:'唐肃宗 · 寝居',story:'史料记载的殿名和使用关系有依据，模型点位和形制为示意。'},
 {title:'咸宁殿 · 寝居示意',desc:'从小台前看朱柱与格扇。此处用简化殿体表现寝居，也可以从可看视角进入寝居内室。',person:'唐宣宗、唐懿宗 · 寝居',story:'此处表现大明宫中的咸宁殿这一名称。具体位置与构件形制为示意。'},
 {title:'少阳院 · 院落示意',desc:'从院道望向堂前，围墙和庭院显示出居所与朝会空间的区别。',person:'太子 · 内廷居所',story:'东、西少阳院的历史记载在起居导读中有出处，这里以一座院落合并示意。'},
 {title:'长生殿 · 寝居内室',desc:'看帷帐、寝榻和漆木屏风。寝榻在内，案几和照明靠近前部。',story:'用帷帐与屏风划分起居层次。陈设与位置为示意。'},
 {title:'咸宁殿 · 寝居内室',desc:'看低榻、铜色灯具、两侧案几和屏风。',story:'用较简洁的陈设表现日常起居。器物与位置为示意。'},
 {title:'少阳院 · 起居堂',desc:'从院内进入起居堂，席面、书案与屏风围出一处小型室内。',story:'以书案与坐席示意太子居所中的日常活动，院落及陈设为示意。'},
 {title:'左银台门 · 城外',desc:'从东边看向城门，门道与斜向宫墙相接。可按「向前走」穿门。',story:'门址依据考古图一，门楼与构件为示意。'},
 {title:'左银台门 · 宫城内',desc:'穿过门道就到了宫墙内侧。拖动转头，可回望刚刚穿过的城门。',story:'可沿原路回到门外。'},
 {title:'建福门 · 城外',desc:'从南面走进建福门，越过门道便到宫城内。',story:'门址据考古图一。'},
 {title:'建福门 · 南墙内侧',desc:'可沿南墙内侧向东步行，经丹凤门北侧走向望仙门。',story:'步行路径用来对照三处南门的位置。'},
 {title:'望仙门 · 城外',desc:'回望望仙门和南墙，比较它与丹凤门的相对位置。',story:'门址据考古图一。'},
 {title:'望仙门 · 南墙内侧',desc:'可穿门走到城外，或沿南墙内侧原路回到建福门。',story:'门楼与步行路径为示意。'},
 {title:'九仙门 · 城外',desc:'从西侧看九仙门和南北展开的西墙。点「向前走」即可穿门进城。',story:'门址据图一，门楼为示意。'},
 {title:'九仙门 · 西墙内侧',desc:'进入宫城后沿苑道向东，下一站可隔渠看三清殿。',story:'苑道是用于串联已知遗址的参观路径。'},
 {title:'西北苑道 · 望三清殿',desc:'在水渠南侧向北看三清殿方向。继续往后走可回到九仙门。',story:'三清殿位置依据图一，地上的殿体是示意复原。'},
 {title:'清思殿 · 帷屏与梁架',desc:'看帷帐、青绿屏风、柱脚和横梁。',person:'室内示意',story:'陈设参考唐代图像，屏风与帷帐的位置为演绎。'},
 {title:'三清殿 · 木作与器物',desc:'沿中央席面看木柱、叠置的承托构件与青釉色器物。',person:'室内示意',story:'梁架与陈设采用唐代风格演绎。'},
 {title:'延英殿 · 屏风与案卷',desc:'看案卷、灯具和后部屏风，抬头可看梁架。',person:'室内示意',story:'案卷与席面用来表现一种小殿内景，摆放为演绎。'},
 ...forecourtFoundations.map(site=>({title:site.name+' · 基址',desc:site.text,person:'考古基址',story:'轮廓按考古图一定位。'})),
 {title:'延英殿 · 殿外参观路径',desc:'从前朝院落一侧沿铺路向北。到门庭之后，继续穿过院门。',person:'院落示意',story:'参观路径和院门为演绎，殿址位置按考古图。'},
 {title:'延英殿 · 门庭与台阶',desc:'穿过院门后沿铺地走向正殿，可近看台阶、檐下和门窗。',person:'院落示意',story:'院墙、铺地与台阶做法为示意。'},
 {title:'清思殿 · 东苑参观路径',desc:'从左银台门一侧沿铺路向西北，走向清思殿入口。',person:'后苑 · 临水殿址',story:'殿址沿用考古图位置，铺路与庭院为示意。'},
 {title:'清思殿 · 殿前踏步',desc:'经护栏与台阶进殿。屋后靠太液池一侧设了低廊和栏杆。',person:'临水建筑 · 示意',story:'廊道、台阶和门窗为本版本的形制演绎。'},
 ...namedFoundations.map(site=>({title:site.name+' · 殿前',desc:site.text,person:'考古殿址 · 示意复原',story:'殿址参照考古图。屋顶、立面和室内陈设为示意。'})),
 ...['含元殿','宣政殿','紫宸殿','麟德殿'].map(name=>({
   title:name+(name==='含元殿'?' · 朝会广场':' · 登殿步道'),desc:name==='含元殿'?'从朝会广场沿中轴走向台阶，经殿前平台和门洞步入殿内。':'从台阶底部出发，经殿前平台和门洞步入殿内。',
   person:'示意复原',story:'此站使用带室内的导览模型，可沿台阶和门洞往返。'
 })),
 {title:'太液池 · 下层望水台',desc:'从木廊沿侧阶下到较低的平台，看近岸的芦苇、荷叶、石岸与水纹。',person:'后苑水景',story:'太液池发掘发现了临水廊道的遗迹。平台与植被为场景演绎。'},
 ...['含元殿','宣政殿','紫宸殿','麟德殿'].map(name=>({title:name+' · 走下台阶',desc:'从殿内穿回门槛，沿台阶回到殿外。',person:'殿前动线',story:'登殿和离殿共用同一条台阶与门道。'}))

];
const axisTour=[0,1,2,47,3,4,5,52,8,48,17,53,9,49,18,54];
const northTour=[14,7,51,10,50,16,55,11,15,12];
const qingsiTour=[42,44,43,34];
const yanyingTour=[40,46,41,36];
const sanqingTour=[45,35];
const forecourtTour=[37,38,39];
const northwestTour=[31,32,33];
const southTour=[27,28,30,29];
const residenceTours=[[19,22],[20,23],[21,24],[25,26]];
const routeFor=step=>sanqingTour.includes(step)?sanqingTour:qingsiTour.includes(step)?qingsiTour:yanyingTour.includes(step)?yanyingTour:forecourtTour.includes(step)?forecourtTour:northwestTour.includes(step)?northwestTour:southTour.includes(step)?southTour:residenceTours.find(route=>route.includes(step))||(northTour.includes(step)?northTour:axisTour);
const walkPlaces=[0,1,1,1,1,1,0,2,3,4,5,6,7,8,2,6,5,3,4,9,10,11,9,10,11,12,12,13,13,14,14,15,15,15];
const nextTitles={2:'切到含元殿广场步道',47:'沿台阶进入含元殿',3:'看柱梁',4:'近看陈设',5:'沿台阶出殿',52:'切到宣政殿前',8:'切到宣政殿登殿步道',48:'沿台阶进入宣政殿',17:'沿台阶出殿',53:'切到紫宸殿前',9:'切到紫宸殿登殿步道',49:'沿台阶进入紫宸殿',18:'沿台阶出殿',54:'完成导览',7:'走下望水台',51:'去麟德殿',10:'切到麟德殿登殿步道',50:'沿台阶进入麟德殿',16:'沿台阶出殿',55:'切到玄武门前',11:'进入北夹城',14:'从南岸看水亭',15:'去重玄门',12:'完成导览',19:'进入内室',20:'进入内室',21:'进入起居堂',22:'完成参观',23:'完成参观',24:'完成参观',25:'到宫墙内侧',26:'完成参观',27:'到南墙内侧',28:'前往望仙门',30:'到望仙门外',29:'完成参观',31:'进入西墙内侧',32:'去三清殿观景点',33:'完成参观',40:'到延英殿院内',41:'进入殿内',36:'完成参观',42:'到清思殿前',43:'进入殿内',34:'完成参观',44:'看殿前踏步',45:'进入三清殿',46:'走到正殿台阶',35:'完成参观'};
const walkControls=$('#walking-controls');
const walkBack=$('#walk-back'),walkForward=$('#walk-forward'),walkPause=$('#walk-pause');
const walkStatus=$('#walking-status');
function nextWalkingStop(direction){
 if(walkStep===2&&direction===1&&scene?.canTravel(2,8))return 8;
 if(walkStep===8&&direction===-1&&scene?.canTravel(8,2))return 2;
 if(walkStep===10&&direction===1&&scene?.canTravel(10,11))return 11;
 if(walkStep===11&&direction===-1&&scene?.canTravel(11,10))return 10;
 const route=routeFor(walkStep);
 return route[route.indexOf(walkStep)+direction];
}
function syncWalking(){
 walkBack.hidden=!scene?.canTravel(walkStep,nextWalkingStop(-1));
 walkForward.hidden=!scene?.canTravel(walkStep,nextWalkingStop(1));
 walkForward.textContent=walkStep===2?'步行去宣政殿':walkStep===10?'步行去玄武门':'向前走';
 walkBack.disabled=walkForward.disabled=false;
 walkPause.hidden=true;
 walkStatus.textContent='';
 walkControls.hidden=walkBack.hidden&&walkForward.hidden;
}
function startWalking(next){
 if(!walkPause.hidden||next===undefined)return false;
 if(!scene?.travelTo(next,()=>openWalk(next))){
  walkStatus.textContent='这段没有可通行的步道，请使用导览站点切换。';
  return false;
 }
 walkBack.disabled=walkForward.disabled=true;
 $('#tour-prev').disabled=$('#tour-next').disabled=true;
 walkPause.hidden=false;
 walkPause.textContent='暂停步行';
 walkStatus.textContent='前往'+walkStops[next].title;
 return true;
}
function moveOnFoot(direction){startWalking(nextWalkingStop(direction));}
walkBack.onclick=()=>moveOnFoot(-1);
walkForward.onclick=()=>moveOnFoot(1);
walkPause.onclick=()=>{walkPause.textContent=scene.toggleTravel()?'继续步行':'暂停步行';};
function openWalk(i,opener=null){
 if(!scene||era===0)return;stop();
 if(opener)walkOpener=opener;
 walkStep=i;current=({47:1,48:3,49:4,50:5,51:2,52:1,53:3,54:4,55:5})[i]??walkPlaces[i]??current;scene.walk(i);$('#map').dataset.walk=String(i);$('#map').toggleAttribute('data-interior',(i>=3&&i<=5)||(i>=16&&i<=18)||(i>=22&&i<=24)||(i>=34&&i<=36));
 $('#walk').hidden=true;$('#tour').hidden=false;
 const route=routeFor(i);
 const index=route.indexOf(i);
 const routeLabel=route===northTour?'后苑与北门':route===axisTour?'中轴导览':route===sanqingTour?'三清殿导览':qingsiTour.includes(i)?'清思殿导览':yanyingTour.includes(i)?'延英殿导览':i>=37?'前朝遗址':i>=31?'西北苑道':i>=27?'南墙步行':i>=25?'东门步行':'宫中起居';
 $('#tour-step').textContent=index<0?'宫苑近景':routeLabel+' · '+(index+1)+' / '+route.length;
 $('#tour-title').textContent=walkStops[i].title;
 $('#tour-stops').hidden=index<0;
 $('#tour-next').disabled=false;
 $('#tour-prev').disabled=index===0;$('#tour-prev').hidden=$('#tour-next').hidden=index<0;$('#tour-next').textContent=nextTitles[i]||'下一步';syncWalking();show();
}
function closeWalk(restore=false){
 if(walkStep<0)return;walkOpener=null;walkStep=-1;scene?.walk(-1);delete $('#map').dataset.walk;$('#map').removeAttribute('data-interior');
 $('#tour').hidden=true;$('#walk').hidden=false;if(restore)scene?.reset();show();
}
$$('[data-detail]').forEach(b=>b.onclick=()=>openWalk(Number(b.dataset.detail),b));
$('#place-detail').onclick=()=>{
 const button=$('#place-detail');
 openWalk(placeDetails[current].step,button);
 const next=$('#tour-next');
 $('#map').scrollIntoView({block:'nearest'});
 (next.hidden?$('#tour-exit'):next).focus({preventScroll:true});
};
function finishWalk(){
 const opener=walkOpener;
 const foundationIndex=walkStep>=44&&walkStep<=46?walkStep-44:walkStep>=34&&walkStep<=36?walkStep-34:null;
 closeWalk(true);
 if(foundationIndex!==null)scene?.locateFoundation(namedFoundations[foundationIndex],true);
 if(opener?.getClientRects().length)opener.focus({preventScroll:true});
 else $('#walk').focus({preventScroll:true});
}
$('#full-plan').onclick=()=>{
 if(era===0)return;
 stop();
 closeWalk(false);
 scene?.fullPlan();
};
$('#walk').onclick=()=>{openWalk(0,$('#walk'));$('#tour-next').focus()};
$('#tour-prev').onclick=()=>{
 const route=routeFor(walkStep);
 const previous=route.indexOf(walkStep)-1;
 if(previous<0)return;
 if(scene.canTravel(walkStep,route[previous]))startWalking(route[previous]);
 else openWalk(route[previous]);
 if(previous===0)$('#tour-next').focus();
};
$('#tour-next').onclick=()=>{
 const route=routeFor(walkStep);
 const next=route.indexOf(walkStep)+1;
 if(!next)return;
 if(next===route.length)finishWalk();
 else if(scene.canTravel(walkStep,route[next]))startWalking(route[next]);
 else openWalk(route[next]);
};
$('#tour-exit').onclick=finishWalk;
const stopsDialog=$('#tour-stops-dialog');
$('#tour-stops').onclick=()=>{
 const route=routeFor(walkStep);
 const list=$('#tour-stop-list');
 list.replaceChildren();
 for(const [index,stop] of route.entries()){
  const button=add(list,(index+1)+' · '+walkStops[stop].title,()=>{
   stopsDialog.close();
   openWalk(stop);
   $('#tour-stops').focus({preventScroll:true});
  },'tour-stop-choice');
  if(stop===walkStep)button.setAttribute('aria-current','step');
 }
 stopsDialog.showModal();
 list.querySelector('[aria-current=step]')?.focus();
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&walkStep>=0&&!$('#notes').open&&!$('#palace-plan').open&&!stopsDialog.open&&!$('#palace-life').open&&!$('#construction-dialog').open)finishWalk();});
$('#plus').onclick=()=>scene?.zoomBy(1.22);$('#minus').onclick=()=>scene?.zoomBy(1/1.22);$('#home').onclick=()=>{closeWalk(false);scene?.reset()};
$('#map').addEventListener('keydown',e=>{if(e.target!==$('#map'))return;if(walkStep>=0&&['w','s'].includes(e.key.toLowerCase())){moveOnFoot(e.key.toLowerCase()==='w'?1:-1);e.preventDefault();return;}const arrows={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]};if(arrows[e.key])scene?.pan(...arrows[e.key]);else if(['+','='].includes(e.key))$('#plus').click();else if(e.key==='-')$('#minus').click();else if(e.key==='Home')$('#home').click();else return;e.preventDefault();});
$('#about').onclick=()=>$('#notes').showModal();
const palaceLife=$('#palace-life');
$('#life-open').onclick=()=>{
 stop();
 palaceLife.showModal();
};
for(const button of $$('[data-life-site]')){
 button.onclick=()=>{
  palaceLife.close();
  choosePlace(Number(button.dataset.lifeSite));
  $('#map').scrollIntoView({block:'nearest'});
  $('#map').focus({preventScroll:true});
 };
}
$('#built-era').onclick=()=>{
 stop();
 const site=current;
 setEra(1,false);
 select(site,true);
 $('#place-detail').focus({preventScroll:true});
};
function builtExteriorPlace(index){return era>0&&scene&&!scene.hasExteriorAnchor(index);}
function enterFoundation(index,opener,interior=true){
 if(!scene)return;
 if(era===0)setEra(1,false);
 openWalk((interior?34:44)+index,opener);
 $('#map').scrollIntoView({block:'nearest'});
 $('#tour-next').focus({preventScroll:true});
}
initPalacePlan({
 getCurrent:()=>current,
 needsBuiltEra:()=>era===0,
 canVisit:()=>Boolean(scene),
 onOpen:stop,
 onOverhead:()=>{
  if(!scene)return;
  if(era===0)setEra(1,false);
  closeWalk(false);
  scene.fullPlan(true);
  $('#map').scrollIntoView({block:'nearest'});
  $('#map').focus({preventScroll:true});
 },
 onRoute:route=>{
  if(era===0)setEra(1,false);
  const first=route==='axis'?axisTour[0]:route==='south'?southTour[0]:route==='northwest'?northwestTour[0]:route==='forecourt'?forecourtTour[0]:route==='yanying'?yanyingTour[0]:route==='qingsi'?qingsiTour[0]:northTour[0];
  openWalk(first,$('#site-plan'));
  $('#map').scrollIntoView({block:'nearest'});
  $('#tour-next').focus({preventScroll:true});
 },
 onFoundationInterior:index=>enterFoundation(index,$('#site-plan')),
 onFoundation:(place,showModels)=>{
  stop();
  if(era===0)setEra(1,false);
  closeWalk(false);
  scene.locateFoundation(place,showModels);
  $('#map').scrollIntoView({block:'nearest'});
  $('#map').focus({preventScroll:true});
 },
 onVisit:site=>{
  stop();
  if(era===0)setEra(1,false);
  select(site,true);
  $('#map').scrollIntoView({block:'nearest'});
  $('#map').focus({preventScroll:true});
 }
});
const constructionDialog=$('#construction-dialog');
const progressInput=$('#construction-progress');
let constructionView=null;
function updateConstruction({progress,playing,view}){
 progressInput.value=Math.round(progress*1000);
 $('#construction-stage').textContent=buildStageLabel(progress)+' · '+Math.round(progress*100)+'%';
 $('#construction-play').textContent=playing?'暂停':'播放';
 for(const button of $$('[data-build-view]')){
  button.setAttribute('aria-pressed',String(button.dataset.buildView===view));
 }
}
$('#build-open').onclick=()=>{
 stop();
 constructionDialog.showModal();
 try{
  constructionView=scene.construction($('#construction-canvas'),updateConstruction);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)constructionView.preset('overview');
  else constructionView.replay();
 }catch(error){
  console.warn('Architecture viewer unavailable',error);
  $('#construction-stage').textContent='营造视图无法启动，请关闭后回到宫城。';
 }
};
constructionDialog.addEventListener('close',()=>{
 constructionView?.close();
 constructionView=null;
});
$('#construction-play').onclick=()=>constructionView?.toggle();
$('#construction-replay').onclick=()=>constructionView?.replay();
progressInput.oninput=()=>{
 const progress=Number(progressInput.value)/1000;
 constructionView?.pause();
 constructionView?.seek(progress);
};
for(const button of $$('[data-build-view]'))button.onclick=()=>constructionView?.preset(button.dataset.buildView);
setEra(1,false);environment();scene?.reset();
if(new URLSearchParams(location.search).has('qa'))window.palaceQA=()=>scene?.snapshot();
