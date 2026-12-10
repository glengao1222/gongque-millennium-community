// Coordinates are aligned to identifiable roofs in the Forbidden City 4 plan.
export const districts = [
  ['west','西路',[
    ['xihua','西华门',355,772,'紫禁城西门。'],
    ['wuying-gate','武英门',455,763,'武英殿院落的南门。'],
    ['wuying','武英殿',455,731,'外朝西路的主要殿宇，与东路文华殿相对。'],
    ['cining-gate','慈宁门',445,493,'慈宁宫南面的宫门。'],
    ['cining','慈宁宫',445,455,'清代太皇太后、皇太后居住的宫院。'],
    ['shoukang','寿康宫',396,415,'位于慈宁宫西侧的宫院。'],
    ['shouan','寿安宫',407,210,'紫禁城内廷外西路北部的宫院。'],
    ['yinghua','英华殿',454,210,'内廷西北部的佛堂建筑。'],
    ['junji','军机处',557,443,'军机处值房位于乾清门西侧、隆宗门内北侧。清代军机大臣在此入值，承旨办理军国政务。'],
    ['yangxin','养心殿',530,420,'位于乾清宫西南，清代多位皇帝在此理政和起居。'],
    ['chonghua','重华宫',542,209,'乾隆即位前在紫禁城内的居所。'],
    ['jianfu','建福宫',453,232,'位于紫禁城西北的宫院。'],
    ['shufang','漱芳斋',573,213,'位于重华宫东侧。'],
    ['tihe','体和殿',541,294,'位于储秀宫和翊坤宫之间。'],
    ['chuxiu','储秀宫',541,276,'西六宫之一，位于西六宫东北。'],
    ['yikun','翊坤宫',541,311,'西六宫之一，位于储秀宫南侧。'],
    ['yongshou','永寿宫',541,341,'西六宫之一，位于翊坤宫南侧。'],
    ['xianfu','咸福宫',498,275,'西六宫之一，位于西六宫西北。'],
    ['changchun','长春宫',499,315,'西六宫之一，位于咸福宫南侧。'],
    ['taiji','太极殿',498,347,'西六宫之一，位于长春宫南侧。'],
  ]],
  ['east','东路',[
    ['donghua','东华门',868,772,'紫禁城东门。'],
    ['wenhua-gate','文华门',750,758,'位于文华殿院落南端。'],
    ['wenhua','文华殿',749,716,'外朝东路的主要殿宇，明清时期在此举行经筵。'],
    ['wenyuan','文渊阁',746,684,'文华殿北侧的藏书楼。'],
    ['fengxian','奉先殿',745,427,'紫禁城内廷东路供奉皇室祖先的殿宇。'],
    ['huangji','皇极殿',820,400,'宁寿宫区前部的主要殿宇。'],
    ['ningshou','宁寿宫',820,358,'位于皇极殿以北，是宁寿宫区前部的后殿。'],
    ['leshou','乐寿堂',820,267,'宁寿宫区后寝的殿宇。'],
    ['zhaigong','斋宫',681,416,'皇帝祭祀前斋戒时使用的宫院。'],
    ['zhongcui','钟粹宫',681,271,'东六宫之一，位于东六宫西北。'],
    ['chengqian','承乾宫',681,314,'东六宫之一，位于钟粹宫南侧。'],
    ['jingren','景仁宫',681,357,'东六宫之一，位于承乾宫南侧。'],
    ['jingyang','景阳宫',723,271,'东六宫之一，位于东六宫东北。'],
    ['yonghe','永和宫',723,311,'东六宫之一，位于景阳宫南侧。'],
    ['yanxi','延禧宫',758,355,'东六宫之一，院内保留未完工的灵沼轩。'],
  ]],
];

// The survey image spans 124 scene units vertically from a 1536×1024 viewport.
export function districtAnchor(pixelX,pixelY) {
  const unit=124/854;
  return [(pixelX-612)*unit, 1.65, (pixelY-497)*unit];
}

export const sideRoutes = {
  west:['xihua','wuying-gate','wuying','cining-gate','cining','shoukang','junji','yangxin','yongshou','taiji','changchun',
    'yikun','tihe','chuxiu','chonghua','shufang','xianfu','jianfu','yinghua','shouan'],
  east:['donghua','wenhua-gate','wenhua','wenyuan','huangji','ningshou','leshou','fengxian','zhaigong',
    'jingren','yanxi','yonghe','chengqian','zhongcui','jingyang'],
};
