# 宫阙千年 · Imperial Palace Atlas

[English](README.en.md)

一部可以走进去的中国宫苑图册。从秦阿房宫到清圆明园，用地图、纪年和三维步行讲述七处宫苑。现在已制作大明宫与故宫，欢迎一起考据、建模和完善导览。

[在线参观](https://glengao1222.github.io/gongque-millennium-community/) · [v0.1.0 社区预览](https://github.com/glengao1222/gongque-millennium-community/releases/tag/v0.1.0) · [反馈与协作](https://github.com/glengao1222/gongque-millennium-community/issues)

![《宫阙千年》七卷地图和时间轴](docs/media/atlas.jpg)

### 公开版演示

[![养心殿西暖阁，点击打开演示视频](docs/media/yangxin-hall.jpg)](https://github.com/glengao1222/gongque-millennium-community/releases/download/v0.1.0/interior-tour.mp4)

[观看室内导览 MP4](https://github.com/glengao1222/gongque-millennium-community/releases/download/v0.1.0/interior-tour.mp4) · 依次参观太和殿、养心殿和军机处。

| 卷 | 宫苑 | 当前进度 |
| --- | --- | --- |
| 一 | 秦 · 阿房宫 | 筹备中 |
| 二 | 西汉 · 汉长安宫苑 | 筹备中 |
| 三 | 唐 · 大明宫 | 宫城导览、太液池、含元殿营造与殿内示意 |
| 四 | 北宋 · 汴京 | 整理北宋东京城、御街和州桥的考古底图 |
| 五 | 南宋 · 临安 | 筹备中 |
| 六 | 明清 · 故宫 | 宫城总览、中轴步行、47 个地点与太和殿、养心殿、军机处内景 |
| 七 | 清 · 圆明园 | 筹备中 |


## 在本地参观

项目为原生 HTML、CSS、JavaScript 与 Three.js。将具备使用权限的场景素材放到对应的 `assets/` 路径，从项目目录启动静态服务器。

```sh
python3 -m http.server 8178 --bind 127.0.0.1
```

打开 [七卷首页](http://127.0.0.1:8178/atlas.html)。可从地图进入公开室内样板。具备本地素材时，可用 [完整开发入口](http://127.0.0.1:8178/local-index.html) 启动大明宫，或用 [故宫开发入口](http://127.0.0.1:8178/forbidden-city.html) 启动故宫。建议使用桌面浏览器查看三维场景。公开版保留七卷地图和三个原创室内样板，可直接运行。完整宫城导览依赖另行取得授权的模型。

## 一起制作

- **史料与考据**：指出地点和具体问题，附原图、书名与页码，或可访问的馆方链接。欢迎校对城门、河道、斗匾和年代。
- **三维模型与美术**：可先提交低分辨率预览，带对象名称、时代、尺寸或单位、贴图来源以及再分发许可。OBJ 请保留 MTL 和贴图。
- **前端与导览**：可从相机、键盘操作、手机布局或步行路线入手。提交 Pull Request 时附测试步骤和前后截图。
- **体验反馈**：在 Issues 留下卷名、站点、操作步骤和截图。喜欢项目也可以点 Star，或把作品链接分享给感兴趣的人。

[技术与迭代记录](docs/development-history.md) · [项目计划](项目计划.md) · [殿宇复原说明](殿宇复原核对.md)

## 复原与素材

考古可定位的遗迹、文献推定的形制和艺术示意，在场景与说明中分别标记。完整故宫外景和大明宫考古原图等材料的再分发权限须单独核对。本站原创源码采用 [MIT](LICENSE) 许可。第三方依赖和资料沿用各自的许可与署名。

- 首页地理底图基于 [Natural Earth](https://www.naturalearthdata.com/) 数据。
- 大明宫考古底图参考 [何岁利《唐大明宫考古新成果与宫城建筑布局》图一](https://img.dpm.org.cn/Uploads/file/2025/07/17/1752722606mrRKbMRSX218986.pdf#page=8)。
- 故宫纪年参考 [故宫博物院紫禁城建成六百年专题](https://www.dpm.org.cn/subject_600/index.html)。
