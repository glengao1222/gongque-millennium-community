// He Suili, Palace Museum Journal 2025(4), figure 1, printed p. 11 (PDF p. 8).
// Coordinates below refer to the 1600 px tall page raster. The source crop is
// [467,154]–[1164,934]. The original scale bar spans x=743–890 at y=921.
export const sourceURL='https://img.dpm.org.cn/Uploads/file/2025/07/17/1752722606mrRKbMRSX218986.pdf#page=8';
export const planSize={width:697,height:780};
export const metresPerPixel=500/147;
export const metresPerWorldUnit=10;
// Local engineering grid: origin at the Hanyuan main platform, east and south positive.
export const figureMetres=([x,y])=>[(x-800)*metresPerPixel,(y-683)*metresPerPixel];
export const figureWorld=point=>figureMetres(point).map(m=>m/metresPerWorldUnit);
export const planPoint=(x,z)=>[x*metresPerWorldUnit/metresPerPixel+333,z*metresPerWorldUnit/metresPerPixel+529];

export const dimensionSource='https://www.cuhk.edu.hk/ics/journal/articles/v26p111.pdf#page=10';
export const palaceDimensions={
  1:{width:75.9,depth:42.3,part:'主殿台基',note:'不含两翼阁和斜廊。此处为文献尺寸，三维外景采用用户提供模型的等比几何。'},
  3:{width:65,depth:37,part:'图示基址（约）',source:sourceURL,note:'按图一比例尺估读的轮廓范围，面阔和立面尚无可对应的测绘数值。'},
  4:{width:71,depth:58,part:'图示基址（约）',source:sourceURL,note:'按图一比例尺估读的轮廓范围。现有殿身与屋面为示意。'},
  5:{width:77.55,depth:130.41,part:'主体共用台基',frontWidth:58,frontBays:11,note:'前殿柱网面阔约 58 米、十一间。侧阁、廊道和屋顶高度为示意。'},
};
const outline=[[598,247],[926,246],[1012,583],[1016,867],[608,867]];
const outerWalls=[
  [[598,247],[926,246]],[[926,246],[1002,544]],
  [[1012,583],[1100,583],[1100,573]],
  [[1100,583],[1103,806]],[[1014,867],[488,868]],
  [[605,740],[598,247]],[[583,741],[581,670]],[[581,671],[469,671]],
];
const enclosure=[[598,247],[597,203],[925,199],[926,246]];
const internalWalls=[
  [[606,598],[703,598]],[[780,598],[819,598]],
  [[606,691],[698,691]],[[710,691],[879,691]],[[970,690],[1101,690]],
];
// Separate broken traces retain the publication's linework convention.
const brokenWalls=[
  [[1002,544],[1012,583]],[[1100,573],[1137,573]],[[1103,806],[1104,867]],
  [[1014,867],[1156,867]],[[605,740],[608,867]],
  [[583,741],[585,867]],[[581,670],[581,535],[475,535]],
  [[703,598],[780,598]],[[819,598],[1012,597]],
  [[879,691],[970,690]],[[667,651],[931,650]],
];
const paths=[
  [[803,864],[801,702]],
  [[665,850],[664,836]],[[929,850],[929,836]],
  [[675,371],[675,407]],[[680,371],[680,407]],
  [[1012,591],[1015,865]],[[948,250],[1012,527]],
];
// Visitor approaches, drafted for this reconstruction from the traced map.
const visitorPaths=[
  [[675,291],[676,299],[691,300],[699,287],[704,260],[729,256],[756,254]],
  [[919,454],[920,462],[937,468],[950,468],[965,472],[981,477]],
  [[737,576],[737,584],[750,592],[772,591],[780,585],[794,580]],
];
const channels=[
  [[538,263],[567,267],[594,277],[613,298],[634,317],[664,338],[694,357],[711,373],[722,392],[737,405],[751,407],[766,401]],
  [[728,397],[724,412],[721,432],[720,448]],
  [[629,729],[697,729]],[[715,729],[765,729],[831,729],[877,729]],[[904,729],[975,729]],
  [[1050,629],[1060,630],[1070,638],[1081,660]],
];
const pools=[
  [[728,411],[733,404],[745,408],[758,405],[768,399],[773,391],[787,383],[804,378],[817,379],[837,390],[852,393],[867,402],[886,405],[902,403],[909,399],[912,394],[908,381],[909,373],[915,365],[925,359],[940,355],[947,352],[953,346],[952,363],[956,379],[958,395],[955,402],[945,413],[936,413],[931,407],[918,409],[899,406],[889,410],[877,419],[862,428],[851,438],[835,447],[827,455],[816,463],[805,463],[793,472],[776,475],[761,470],[748,468],[733,462],[729,452],[729,440],[727,429]],
  [[1020,622],[1025,615],[1032,613],[1043,617],[1053,625],[1058,631],[1052,639],[1048,650],[1041,658],[1032,659],[1023,655],[1019,645]],
];
const islands=[
  [[797,422],[799,417],[805,417],[808,413],[816,412],[819,415],[826,415],[828,421],[823,423],[821,427],[813,426],[809,427],[800,425]],
];
const rectangle=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
// The named locations use the symbol/platform centre as printed. No coordinate
// is assigned to the three residences absent from this figure.
export const siteRecords=[
  ['丹凤门',[803,867],rectangle(786,863,819,871)],
  ['含元殿',[800,683],[[789,679],[810,679],[810,689],[819,690],[819,701],[824,701],[824,695],[829,695],[829,702],[820,705],[814,705],[814,697],[787,697],[787,705],[779,705],[770,701],[770,696],[776,696],[776,700],[781,700],[781,691],[789,691]]],
  ['太液池',[810,420]],
  ['宣政殿',[801,598],rectangle(792,593,811,604)],
  ['紫宸殿',[801,561],rectangle(791,553,812,570)],
  ['麟德殿',[644,447],[[626,430],[655,430],[655,442],[660,442],[660,465],[626,465],[626,451],[620,451],[620,441],[626,441]]],
  ['玄武门',[757,246],rectangle(748,243,766,251)],
  ['重玄门',[757,201],rectangle(740,198,774,206)],
  ['右银台门',[603,525],rectangle(600,519,606,532)],
  ['长生殿',[855,477],null,true],['咸宁殿',[878,477],null,true],['少阳院',[900,477],null,true],
  ['左银台门',[985,477],rectangle(982,473,988,482)],
  ['建福门',[673,867],rectangle(666,864,680,871)],
  ['望仙门',[932,867],rectangle(925,864,940,871)],
  ['九仙门',[599,316],rectangle(597,312,602,321)],
].map(([name,point,footprint,estimated=false])=>({name,point,footprint,estimated,world:figureWorld(point)}));
// Centres of the two projecting wing-platform symbols in the traced Hanyuan outline.
export const hanyuanWingAnchors=[[776,700],[824,700]].map(figureWorld);
// Named remains read from Figure 1. Coordinates are local map labels over the traced bases.
export const namedFoundations=[
  {name:'清思殿',point:[919,447],bounds:[910,439,928,454],text:'太液池东南，图一标有殿址。'},
  {name:'三清殿',point:[675,281],bounds:[664,270,683,290],text:'北部宫苑西侧，九仙门东北一带。'},
  {name:'延英殿',point:[737,551],bounds:[715,542,761,576],text:'紫宸殿西侧，图一标有院落和基址。图中院落范围与殿体宽度分开处理，立面尺寸为示意。'},
].map(({bounds,...site})=>({...site,outline:rectangle(...bounds).map(figureWorld)}));
export const forecourtFoundations=[
  {name:'西朝堂',point:[752,708],bounds:[741,705,764,712],text:'含元殿前西侧，图一所绘西朝堂基址。地上廊殿和铺地为视觉示意。'},
  {name:'东朝堂',point:[846,708],bounds:[833,705,856,711],text:'含元殿前东侧，图一所绘东朝堂基址。地上廊殿和铺地为视觉示意。'},
  {name:'望仙台',point:[836,572],bounds:[832,568,839,575],text:'紫宸殿东侧、宣政殿以北，图一所绘望仙台遗址。'},
].map(({bounds,...site})=>({...site,outline:rectangle(...bounds).map(figureWorld)}));
const otherGatePoints=[
  [654,247],[872,246],[602,490],[598,867],
  [706,691],[884,691],[708,598],[889,598],[716,651],[888,651],
];
const foundations=[
  rectangle(514,573,528,582),rectangle(664,270,683,290),rectangle(678,310,711,330),
  [[604,347],[635,347],[635,371],[624,371],[624,394],[616,394],[616,378],[611,378],[611,362],[604,362]],
  [[715,357],[715,349],[736,349],[736,335],[755,335],[755,349],[765,349],[765,357]],
  [[727,288],[731,288],[731,301],[736,301],[736,278],[740,278],[740,291],[745,291],[745,295],[735,295],[735,328],[727,328]],
  [[781,275],[808,275],[808,294],[804,294],[804,299],[791,299],[791,294],[781,294]],
  [[803,329],[820,329],[820,338],[824,338],[824,346],[814,346],[814,342],[803,342]],
  [[887,280],[911,280],[911,285],[899,285],[899,290],[887,290]],
  [[909,299],[917,299],[917,306],[927,306],[927,315],[919,315],[919,338],[924,338],[924,352],[898,349],[898,330],[909,330]],
  rectangle(940,418,964,438),rectangle(910,439,928,454),
  [[863,382],[886,382],[886,397],[880,397],[880,404],[863,400]],
  [[663,479],[670,479],[670,473],[683,473],[683,497],[670,497],[663,489]],
  rectangle(723,480,738,489),rectangle(751,486,765,494),
  [[708,493],[720,499],[720,531],[708,531]],
  [[727,496],[743,496],[743,508],[757,508],[761,501],[774,501],[774,496],[784,496],[784,530],[768,530],[768,521],[745,521],[745,530],[731,530]],
  [[802,476],[805,476],[805,495],[826,495],[826,507],[839,507],[839,514],[820,514],[820,537],[813,537],[813,515],[806,515],[806,506],[802,506]],
  rectangle(857,469,883,497),[[891,483],[903,483],[903,487],[921,490],[921,502],[891,500]],
  [[938,485],[957,485],[957,513],[938,513],[938,498],[931,498],[931,493],[938,493]],
  rectangle(715,542,761,576),rectangle(830,543,850,557),rectangle(862,542,886,563),rectangle(895,542,919,557),
  rectangle(832,568,839,575),rectangle(981,580,995,590),
  [[764,640],[764,632],[771,632],[771,622],[783,622],[783,640]],
  [[931,625],[956,625],[956,682],[930,682]],
  rectangle(741,705,764,712),rectangle(833,705,856,711),rectangle(1038,583,1055,594),
];
export const figureGates=[...siteRecords.filter((_,i)=>[0,6,7,8,12,13,14,15].includes(i)).map(site=>site.point),...otherGatePoints];
export const worldGates=figureGates.map(figureWorld);
export const figureLayers={outline:[outline],walls:[...outerWalls,enclosure,...internalWalls],brokenWalls,roads:paths,visitorPaths,channels,pools,islands,
  footprints:[...foundations,...siteRecords.flatMap(site=>site.footprint?[site.footprint]:[]) ,...otherGatePoints.map(([x,y])=>rectangle(x-2,y-2,x+2,y+2))]};
export const worldLayers=Object.fromEntries(Object.entries(figureLayers).map(([key,lines])=>[key,lines.map(line=>line.map(figureWorld))]));
const heights=[3.4,5,1,3,3,3,2.8,2.8,2.8,2.5,2.5,2.5,2.8,2.5,2.5,2.5];
export const sites=siteRecords.map(({world:[x,z]},i)=>[x,heights[i],z]);
