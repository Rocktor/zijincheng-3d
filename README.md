# 紫禁城 · 中轴入画

[打开三维故宫](https://rocktor.github.io/zijincheng-3d/) · [千龙吐水](https://rocktor.github.io/zijincheng-3d/#taihe/11) · [从午门漫游](https://rocktor.github.io/zijincheng-3d/#wumen/walk) · [查看全城](https://rocktor.github.io/zijincheng-3d/#city)

这是一座可旋转、缩放、步行游览的中文三维沙盘。网页使用原生 ES 模块和 WebGL 2。为避免浏览器拦截本地模块，请从项目根目录运行 `python3 -m http.server 8000`，通过 [本地预览](http://localhost:8000/) 打开。

## 开始游览

默认是太和殿全貌。点左上方的“千龙吐水”，可在螭首、列水与三台间切换，点雨量按钮调整水流。水流动画可以暂停，系统偏好减少动态时默认暂停。兼容模式只显示静态水流。拖动旋转，按住鼠标右键拖动平移。滚轮向鼠标所指的表面缩放，双击可重设观察中心。手机单指拖动，双指捏合或同向移动。选建筑或点左下角名称可以查看建筑志。日景和夕照切换太阳方向、色温和天空。右侧圆箭头复位当前镜头，全城按钮或 Home 键回到宫城总览。按 H 隐藏界面，按 Esc 或右上角按钮恢复。

导览有中轴十二站和两翼、城垣等二十三处旁访。点击太和殿的“脊兽”，用名称两侧的箭头辨认骑凤仙人及十兽，点名称放大。选择“丹陛”，点浮签进入六种陈设近景，也可以从建筑志进入。手机空间有限时相邻标签会避让。建筑志内带“标示高度”的地点可叠加资料标线。游览说明里可以导出当前画面，图片保留底图数据署名。

在十二处中轴站点点“漫游”，从距离脚下约 1.65 米的视点观察建筑。拖动画面环顾，键盘 W、A、S、D 或左侧摇杆行走，按住 Shift 加快。上一站、下一站可以直接切换起点。碰撞来自建筑的简化网格，能走上桥拱、台阶和部分门廊。栏杆、柱脚、立面和台阶使用近似边界，局部可能出现穿插或无法通行。这套路径不代表现场开放范围。

### 可直接访问的片段

| URL 片段 | 观察点 |
| --- | --- |
| #city | 全城 |
| #city/1 | 正俯视 |
| #wumen | 午门 |
| #wumen/walk | 午门外的漫游起点 |
| #jinshui/2 | 桥拱 |
| #qianqingmen/2 | 乾清门门厅 |
| #taihe/1 | 从御道仰看太和殿 |
| #taihe/2 | 匾额与斗栱 |
| #taihe/3 | 脊兽 |
| #taihe/4 | 丹陛 |
| #taihe/5 至 #taihe/10 | 铜鼎、铜鹤、铜龟、嘉量、日晷、铜缸 |
| #taihe/11 | 千龙吐水 · 螭首 |
| #taihe/12 | 千龙吐水 · 列水 |
| #taihe/13 | 千龙吐水 · 三台 |
| #garden | 御花园 |
| #shenwu | 神武门 |

地址片段记录观察点或漫游起点。临时旋转、漫游位置、时段和缩放只保留在本页。可用查询参数 ?compat=1 验证无 WebGL 2 时的软件光栅化后备方案。该模式保留真实几何、深度与点选，材质、阴影与模型精度有所简化。

## 画面稳定性

拖动、缩放、漫游和静止时共用固定的视口分辨率、模型选择和光照管线。切换站点直接定位。按下和松开指针都不触发画质切换，也没有延迟的精绘帧。阴影的投影中心对齐阴影纹素，过渡区内的水面反射和近景纹理按距离混合。显卡丢失上下文时停止绘制，手动进入兼容模式，不自动重新加载。


## 比例与边界

- 坐标原点在宫城中部，局部 X 向东，Y 向上，Z 向南，一个单位代表一米。以[宫墙资料](https://www.dpm.org.cn/explore/building/236441.html)的 961 米和 753 米校准平面，用四角的开放地图坐标估算仿射变换。在此基础上对中轴线和部分院落手动校正。
- 主要参考[故宫博物院导览](https://www.dpm.org.cn/Visit.html)和各建筑档案。建筑志里有逐站参考链接，保存在 atlas.js。太和殿按[建筑档案](https://www.dpm.org.cn/explore/building/236465.html)采用十一开间、进深五间、台基约 8.13 米和正脊标高 35.05 米。脊端吻兽另行建模。[柱网记录](https://www.dpm.org.cn/explode/others/210282.html)的营造尺换算采用每尺 0.32 米的建模假设。比例标线用于比照公开尺寸，不提供现场测量结果。
- [太和门](https://www.dpm.org.cn/explore/building/236439.html)和[乾清门](https://www.dpm.org.cn/explore/building/236473.html)分别采用面阔九间、进深四间和面阔五间、进深三间的形制。后者的门扇置于后檐。开合状态、未公布的细部尺寸、色彩、日照、陈设位置、配院形制、植被及城外远景均含艺术推定。
- 这是建筑外观示意沙盘。没有使用实地测绘、点云、实景摄影测量或室内扫描。模型未逐栋复原全部房屋和院内陈设，不应作为测量、考据、修缮或现场导航依据。屋面的每片瓦、每个榫卯和纹样没有逐件排查。远景屋顶矩形来自轮廓拟合，不能以生成的矩形数统计历史建筑数量。与故宫博物院没有隶属或官方合作关系。

螭首位置与望柱共用台基分段。造型参考[博物院藏图](https://img.dpm.org.cn/Uploads/Picture/2020/03/04/s5e5f0a83254d3.jpg)及[雨中螭首](https://p0.itc.cn/images01/20220607/73eb6710df184d368f2da43142ed4de8.jpeg)，均未分发照片。数量与轮廓为示意。落水根据出口初速度及重力估算，未模拟实际降水量或全城水力系统。

## 数据来源与许可

- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 提供建筑、庭院、水系、道路等开放地图要素。提取范围为东经 116.3852° 到 116.3967°、北纬 39.9115° 到 39.9221°。原始来源为 [OSM API](https://api.openstreetmap.org/api/0.6/map?bbox=116.3852,39.9115,116.3967,39.9221)。衍生数据库 [plan.json](plan.json) 以 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。游览说明可下载这份数据。不要从界面或导出图片删除署名。
- 地面、墙面和天空素材取自 Poly Haven 的 [CC0 库](https://polyhaven.com/license)。使用 [Pavement 01](https://polyhaven.com/a/pavement_01)、[Seaworn Stone Tiles](https://polyhaven.com/a/seaworn_stone_tiles)、[Red Plaster Weathered](https://polyhaven.com/a/red_plaster_weathered)、[Stone Floor](https://polyhaven.com/a/stone_floor)、[Kloofendal 48d Partly Cloudy Puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) 和 [Belfast Sunset Puresky](https://polyhaven.com/a/belfast_sunset_puresky)。已将纹理打包为本地 WebP。天空素材用于环境照明，不能据此判断当地天气或日期。
- 题字来自 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng)，使用 [SIL OFL 1.1](OFL.txt) 许可。用 fonttools 的 pyftsubset 生成 brush.ttf。匾额、门窗、和玺彩画和瓦当纹样为程序绘制。
- 铜龟的外形参考[故宫博物院藏图](https://img.dpm.org.cn/Uploads/Picture/dc/1607%5B1024%5D.jpg)及[实景照片](https://commons.wikimedia.org/wiki/File:Beijing_China_Forbidden-City-03.jpg)。仅用于观察形制，照片未作为模型贴图分发。


## 修改与部署

建筑几何见 halls.js、roof.js、stone.js，螭首与水流见 dragon.js、rain.js。导览及机位见 atlas.js、shots.js。发布目录位于 main 分支根目录。保留 .nojekyll、OFL.txt、地图署名和素材出处。
