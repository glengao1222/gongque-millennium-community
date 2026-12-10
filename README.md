# 宫阙千年 · Imperial Palace Atlas

一部可以走进去的中国宫苑图册。从秦阿房宫到清圆明园，用地图、纪年和三维步行讲述七处宫苑。现在已制作大明宫与故宫，欢迎一起考据、建模和完善导览。

Imperial Palace Atlas is a walkable 3D atlas of seven Chinese palace sites, from Epang Palace to the Old Summer Palace. The public edition lets you explore interactive versions of Daming Palace and the Forbidden City, including a continuous walk through Taihe Gate and three interior studies.

[在线参观](https://glengao1222.github.io/gongque-millennium-community/) · [版本记录](https://github.com/glengao1222/gongque-millennium-community/releases) · [反馈与协作](https://github.com/glengao1222/gongque-millennium-community/issues)

[Visit the atlas](https://glengao1222.github.io/gongque-millennium-community/) · [Releases](https://github.com/glengao1222/gongque-millennium-community/releases) · [Contribute](https://github.com/glengao1222/gongque-millennium-community/issues)

![《宫阙千年》七卷地图和时间轴](docs/media/atlas.jpg)

**直接游览** · [大明宫](https://glengao1222.github.io/gongque-millennium-community/local-index.html?v=0.22.0) · [故宫](https://glengao1222.github.io/gongque-millennium-community/forbidden-city.html)

**Play in your browser** · [Daming Palace](https://glengao1222.github.io/gongque-millennium-community/local-index.html?v=0.22.0) · [Forbidden City](https://glengao1222.github.io/gongque-millennium-community/forbidden-city.html)

## 两卷总览 · Palace overviews

| 大明宫 · Daming Palace | 故宫 · Forbidden City |
| --- | --- |
| ![大明宫完整外景总览](docs/media/daming-overview.jpg) | ![故宫完整外景总览](docs/media/forbidden-overview.jpg) |

上图为当前完整制作版的两张全宫总览。在线可切换昼夜与四季、查看布局、选站、沿路线步行并进入已完成的室内。

The screenshots show the complete exterior scenes of both playable chapters. Switch between day and night, change seasons, select sites, walk routes, and explore available interiors.

## 七秒看三处内景 · Interior tour

[![动画预览，依次进入太和殿、养心殿和军机处](docs/media/interior-preview.gif)](https://glengao1222.github.io/gongque-millennium-community/tour.html)

[播放完整视频](https://glengao1222.github.io/gongque-millennium-community/tour.html) · [下载 MP4](https://github.com/glengao1222/gongque-millennium-community/releases/download/v0.1.0/interior-tour.mp4)

| 卷 | 宫苑 | 当前进度 |
| --- | --- | --- |
| 一 | 秦 · 阿房宫<br>Epang Palace | 筹备中<br>In preparation |
| 二 | 西汉 · 汉长安宫苑<br>Palaces of Chang’an | 筹备中<br>In preparation |
| 三 | 唐 · 大明宫<br>Daming Palace | 宫城导览、太液池、含元殿营造与殿内示意<br>Palace grounds, Taiye Lake, and a reconstruction study of Hanyuan Hall |
| 四 | 北宋 · 汴京<br>Bianjing | 整理北宋东京城、御街和州桥的考古底图<br>Researching the city plan, Imperial Avenue, and Zhou Bridge |
| 五 | 南宋 · 临安<br>Lin’an | 筹备中<br>In preparation |
| 六 | 明清 · 故宫<br>Forbidden City | 宫城总览、中轴步行、47 个地点与太和殿、养心殿、军机处内景<br>Central axis, 47 stops, and three interior studies |
| 七 | 清 · 圆明园<br>Old Summer Palace | 筹备中<br>In preparation |


## 在本地参观 · Run locally

项目为原生 HTML、CSS、JavaScript 与 Three.js。将具备使用权限的场景素材放到对应的 `assets/` 路径，从项目目录启动静态服务器。

Start a static server from the repository root.

```sh
python3 -m http.server 8178 --bind 127.0.0.1
```

打开 [七卷首页](http://127.0.0.1:8178/atlas.html)。可从地图进入公开室内样板。具备本地素材时，可用 [完整开发入口](http://127.0.0.1:8178/local-index.html) 启动大明宫，或用 [故宫开发入口](http://127.0.0.1:8178/forbidden-city.html) 启动故宫。建议使用桌面浏览器查看三维场景。完整场景资源在 [v0.22.22 Release](https://github.com/glengao1222/gongque-millennium-community/releases/tag/v0.22.22)。本地运行时将 Release 中的场景文件放入 `assets/`。

Open [the atlas](http://127.0.0.1:8178/). For full local gameplay, download the scene files from the [v0.22.22 release](https://github.com/glengao1222/gongque-millennium-community/releases/tag/v0.22.22) and place them in `assets/`.

## 一起制作 · Contribute

- **史料与考据**：指出地点和具体问题，附原图、书名与页码，或可访问的馆方链接。欢迎校对城门、河道、斗匾和年代。
- **三维模型与美术**：可先提交低分辨率预览，带对象名称、时代、尺寸或单位、贴图来源以及再分发许可。OBJ 请保留 MTL 和贴图。
- **前端与导览**：可从相机、键盘操作、手机布局或步行路线入手。提交 Pull Request 时附测试步骤和前后截图。
- **体验反馈**：在 Issues 留下卷名、站点、操作步骤和截图。喜欢项目也可以点 Star，或把作品链接分享给感兴趣的人。

We welcome historical sources, 3D assets, code, and tour feedback. Cite your sources, include scale and redistribution terms for models, and add test steps and screenshots to pull requests. [Open an issue](https://github.com/glengao1222/gongque-millennium-community/issues/new).

[技术与迭代记录](docs/development-history.md) · [项目计划](项目计划.md) · [殿宇复原说明](殿宇复原核对.md)

## 复原与素材 · Reconstruction and licensing

考古可定位的遗迹、文献推定的形制和艺术示意，在场景与说明中分别标记。完整故宫外景和大明宫考古原图等材料的再分发权限须单独核对。本站原创源码采用 [MIT](LICENSE) 许可。第三方依赖和资料沿用各自的许可与署名。

The interiors are interpretive studies. Original source code is [MIT licensed](LICENSE). Third-party assets and references retain their own terms and credits.

- 首页地理底图基于 [Natural Earth](https://www.naturalearthdata.com/) 数据。
- 大明宫考古底图参考 [何岁利《唐大明宫考古新成果与宫城建筑布局》图一](https://img.dpm.org.cn/Uploads/file/2025/07/17/1752722606mrRKbMRSX218986.pdf#page=8)。
- 故宫纪年参考 [故宫博物院紫禁城建成六百年专题](https://www.dpm.org.cn/subject_600/index.html)。
