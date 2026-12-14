# 紫禁城 · 中轴入画

[打开三维故宫](https://rocktor.github.io/zijincheng-3d/) · [御花园](https://rocktor.github.io/zijincheng-3d/#garden) · [中和殿楹联](https://rocktor.github.io/zijincheng-3d/#zhonghe/couplets) · [乾清宫楹联](https://rocktor.github.io/zijincheng-3d/#qianqing/couplets) · [三台四门](https://rocktor.github.io/zijincheng-3d/#taihe/flanks) · [雨中三台](https://rocktor.github.io/zijincheng-3d/?weather=rain#taihe/12) · [红墙白雪](https://rocktor.github.io/zijincheng-3d/?weather=snow#qianqingmen/4) · [仙人走兽](https://rocktor.github.io/zijincheng-3d/#taihe/14) · [御路石龙](https://rocktor.github.io/zijincheng-3d/#taihe/22) · [云龙金柱](https://rocktor.github.io/zijincheng-3d/#taihe/24) · [神武门题字](https://rocktor.github.io/zijincheng-3d/#shenwu/2) · [人字柏](https://rocktor.github.io/zijincheng-3d/#garden/4) · [九龙壁](https://rocktor.github.io/zijincheng-3d/#jiulongbi) · [从午门漫游](https://rocktor.github.io/zijincheng-3d/#wumen/walk) · [查看全城](https://rocktor.github.io/zijincheng-3d/#city)

这是一座可旋转、缩放、步行游览的中文三维沙盘。网页使用原生 ES 模块和 WebGL 2。为避免浏览器拦截本地模块，请从项目根目录运行 `python3 -m http.server 8000`，通过 [本地预览](http://localhost:8000/) 打开。

## 匾额和养心殿座屏

| 想看什么 | 直接打开 |
| --- | --- |
| 对照匾心的大小和悬挂位置 | [乾清门](https://rocktor.github.io/zijincheng-3d/#qianqingmen/plaque) · [文华殿](https://rocktor.github.io/zijincheng-3d/#wenhua/plaque) · [文华门](https://rocktor.github.io/zijincheng-3d/#wenhuamen/plaque) |
| 比较不同的题字与读序 | [中和殿](https://rocktor.github.io/zijincheng-3d/#zhonghe/plaque) · [坤宁宫](https://rocktor.github.io/zijincheng-3d/#kunning/plaque) · [神武门](https://rocktor.github.io/zijincheng-3d/#shenwu/plaque) · [北侧院名](https://rocktor.github.io/zijincheng-3d/#shenwu/2) · [德洽六宮](https://rocktor.github.io/zijincheng-3d/#changchun/motto) |
| 从长春宫明间近看匾心 | [五扇竹画屏与宝座](https://rocktor.github.io/zijincheng-3d/#changchun/inside) · [德洽六宮](https://rocktor.github.io/zijincheng-3d/#changchun/motto) |
| 比较两门与御花园的匾额 | [昭德门](https://rocktor.github.io/zijincheng-3d/#zhaode/plaque) · [贞度门](https://rocktor.github.io/zijincheng-3d/#zhendu/plaque) · [集福门](https://rocktor.github.io/zijincheng-3d/#shunzhenmen/jifu) · [养性斋二层](https://rocktor.github.io/zijincheng-3d/#yangxingzhai/1) |
| 在养心殿座屏前读联 | [看全联](https://rocktor.github.io/zijincheng-3d/#yangxin/couplets) · [右幅「保泰常欽若」](https://rocktor.github.io/zijincheng-3d/#yangxin/rightleaf) · [左幅「調元益懋哉」](https://rocktor.github.io/zijincheng-3d/#yangxin/leftleaf) |

打开一方匾后，点「匾目」可跳到其他题字，点左下题名可看释文、读序和来源。按 `/` 搜索时可用繁简字或常见异写，例如「羲和门」指向「熙和門」。68 方匾之外，另列神武门北侧院名。养心殿座屏两翼可直接点读，点「看全联」回到正面。

[题字依据与重绘方法](docs/axis-ink.md) · [37 方外匾的尺度与挂点](docs/tablet-mounts.md) · [两翼与宁寿宫区](tools/east23.md) · [各宫门](tools/gates23.md)。沙盘依公开照片拟合，细部推绘与实物测量分开记录。可用 `npm run test:tablets` 验证字形、首屏、匾目、遮挡和点读。浏览器逐项检查可运行 `python3 tools/check-tablet-ui.py --all`，手机触屏检查加 `--phone`。

长春宫明间按一组正面照片陈设，宫灯有不同挂法。本版取四字无遮挡、双灯分列的布置。「六」按可见笔迹重画，小方印只表现外圈，印文未核。竹石画、灯穗、羽扇、白鹤、座垫和案几均为独立几何或手绘纹样。夹墙进深与各件尺寸由照片推定。详见[故宫照片](https://img.dpm.org.cn/Uploads/Picture/dc/1454%5B1024%5D.jpg)与[匾心图版](https://www.antiquekeeper.ca/wp-content/uploads/2023/05/AK-Gugong-Bianer-Image-9-3-1.jpg)。

## 键盘游览

打开[太和殿](https://rocktor.github.io/zijincheng-3d/#taihe)或[中和殿内](https://rocktor.github.io/zijincheng-3d/#zhonghe/couplets)后，可以直接用键盘看景。长按连续移动，轻按微调。例如按 D 将右联移到画面中央，再按 W 放大，也可以同时按住 D 和 W。

| 按键 | 看景和殿内 | 地面漫游 |
| --- | --- | --- |
| W / S | 围绕当前视角中心放大 / 缩小 | 前进 / 后退 |
| A / D | 视角向左 / 右平移 | 向左 / 右侧移 |
| ← / → | 左右转动视角 | 转身 |
| ↑ / ↓ | 调整俯仰 | 前进 / 后退 |
| Shift 加方向键 | 向对应方向平移 | 按住 Shift 加快行走 |
| + / − | 分步缩放 | 分步缩放 |
| R | 复位当前视角 | 回到本处漫游起点 |

按 / 搜索地点，回车前往。按 Esc 关闭弹窗或退出漫游，Home 返回全城。输入文字、打开导览或切出浏览器时，相机不会继续移动。鼠标和触屏手势仍可随时使用。

重测按键时，运行 `node tools/check-view-keys.mjs` 检查不同刷新率下的移动距离。运行 `npm run build` 后，可用安装了 Playwright 和 Chromium 的 Python 环境执行 `python3 tools/check-keyboard.py`。加 `--webgl` 走 WebGL 路径，加 `--touch --width 390 --height 844` 测试触屏窄布局下的外接键盘。

## 御花园和殿内楹联

- [御花园](https://rocktor.github.io/zijincheng-3d/#garden)可以直接到[钦安殿](https://rocktor.github.io/zijincheng-3d/#garden/1)、[人字柏](https://rocktor.github.io/zijincheng-3d/#garden/4)、[天一门](https://rocktor.github.io/zijincheng-3d/#tianyimen)或[地面漫游](https://rocktor.github.io/zijincheng-3d/#garden/walk)。在室外可用右键看向两旁。走路时，按住 WASD 移动，左右方向键连续转身。
- [乾清宫两副楹联](https://rocktor.github.io/zijincheng-3d/#qianqing/couplets)分挂在前后两对柱位。面朝宝座，先右后左。点某一幅可以细看，或在下方选择前联与后联。还可以从[匾下五龙](https://rocktor.github.io/zijincheng-3d/#qianqing/band)看到[五扇座屏](https://rocktor.github.io/zijincheng-3d/#qianqing/screens)。
- [太和殿](https://rocktor.github.io/zijincheng-3d/#taihe/couplets)、[中和殿](https://rocktor.github.io/zijincheng-3d/#zhonghe/couplets)、[保和殿](https://rocktor.github.io/zijincheng-3d/#baohe/couplets)各有一副。连同乾清宫的两副，五副共十幅书迹，按故宫[匾联展](https://www.dpm.org.cn/Uploads/wenhua/E44/E44b-1.html)各幅单独取笔形，保留可辨行款。小印、笔画细节和材质有近似处理。四座殿宇共用一份字帖。进殿时才展开当地书迹的轮廓，网络中断不会再让已经显现的楹联变成空白金板。
- 门窗、明间和内檐分开绘制。中和殿三面槛窗和明间门、保和殿前檐减柱和封闭山面依据各殿柱网定位。灯具、座屏、织物和香具参照不同时期照片按比例制作，细部不等同于实测。见[书迹出处和装饰图样许可](CREDITS.html#brushwork)。

### 中和殿明间

从[明间](https://rocktor.github.io/zijincheng-3d/#zhonghe/inside)看向御座，右侧是[「時乘六龍以御天所其無逸」](https://rocktor.github.io/zijincheng-3d/#zhonghe/rightleaf)，左侧是[「用敷五福而錫極彰厥有常」](https://rocktor.github.io/zijincheng-3d/#zhonghe/leftleaf)。点[任一幅](https://rocktor.github.io/zijincheng-3d/#zhonghe/couplets)看行款，点「看全联」回到柱间。上方[「允執厥中」](https://rocktor.github.io/zijincheng-3d/#zhonghe/motto)自右向左读。

- 题字和位置参照故宫博物院[匾联展](https://www.dpm.org.cn/Uploads/wenhua/E44/E44a-2.html)和[中和殿全景](https://pano.dpm.org.cn/#/panorama?regionId=20&secondAreaId=3&vpId=42&sphPicId=1943120536287363072)。双联和左幅两处印记按整幅笔迹建模。横匾分出大字、两行小款与朱印边框，难辨的印文留空。
- 金雕座屏的中冠、两侧挑头和木座靠背按正面照片刻出轮廓、开孔和起伏。陈设位置、雕刻厚度、槛窗配色和毯纹为拟合或示意。照片来源及衍生数据许可见[制作说明](https://rocktor.github.io/zijincheng-3d/CREDITS.html#state-seats)。
- `tools/zhonghe-sign.mjs`、`tools/zhonghe-cast.mjs` 记录照片校正和提取步骤。已有生成数据可直接构建。修改墨迹时，先执行 `npm run build` 更新字帖，运行 `python3 tools/swatches.py --zhonghe` 刷新首屏，再执行 `npm run build` 和 `npm test`。如首屏材料编号改变，运行 `node tools/palettes.mjs --zhonghe` 只刷新中和殿色板，然后再构建一次。
- `python3 tools/check-zhonghe.py --phone --blocked --more` 通过本地服务测试首屏、高清接续、触摸选联与返回。需要 Node、Pillow 和 Playwright Chromium。加 `--compat` 可检查软件渲染，`--no-gzip` 可模拟不支持浏览器原生解压的环境。

### 如何检查四处楹联

在中和殿、太和殿、保和殿、乾清宫，点任一幅楹联可单看整幅，点「看全联」返回。乾清宫还可切换前后两副。各处原迹的来源见[五副楹联的笔迹与位置](https://rocktor.github.io/zijincheng-3d/CREDITS.html#brushwork)。

- `npm test` 将四套来源数据和构建后的笔画轮廓、空心、印记、金龙横饰及三角面逐一比对，检查三个屏幕尺寸下的取景与点击遮挡。
- `python3 tools/check-zhonghe.py --phone --blocked --all-halls` 从中和殿出发，逐幅点读并返回。脚本按每行纸面投影检查深色墨迹和金底，同时确认没有独立请求分殿字迹。可加 `--hall qianqing` 从乾清宫前后两副起步。移除 `--phone` 使用桌面鼠标。字形和题句仍需对照原件图版。
- 153 份首屏模型沿用中和殿修订版的文件。中和殿室内首屏为 65,610 字节。加入其余八幅楹联后，后续高清启动包从 489,879 增至 520,368 字节，原先各殿单读的 29,941、36,413 和 127,637 字节不再重复下载。以上是静态文件大小，实际等待时间还取决于网络和设备。
- 完整构建使用现有资源即可。若要修改其余装饰文字，按 `tools/scene-type.py` 说明更新绘制程序所用的字体子集，再执行 `npm run build`。楹联一直使用各自整幅原迹的轮廓。底图保留公开的 `plan.json`，构建和测试都会逐字节核对解包结果。

### 切殿与回到御花园

从[中和殿](https://rocktor.github.io/zijincheng-3d/#zhonghe/couplets)切到[乾清宫](https://rocktor.github.io/zijincheng-3d/#qianqing/couplets)再回来看座屏，高清纹理重新载入时会先用上一次的雕花和织物。太和殿、中和殿、保和殿、乾清宫、养心殿、皇极殿共用这套逻辑。首次到访、兼容渲染或该殿纹理尚未载入成功时，仍可能先看到简化的雕刻。

WebGL 只在更换已载入的纹理时保留一层缩小图。中和殿和保和殿只共享适用于两殿的完整图集生成的缩小图。两殿各自的首屏图含有不同的窗花和毯纹，不互借。触屏或浏览器报告的设备内存不超过 4 GB 时最多留 2 张，其余最多 3 张。按 RGBA 各层像素计算，上限分别为 699,048 和 1,048,572 字节，未计驱动开销。

人在同一处短暂转头，旧纹理可复用。跨到御花园等看不到这些构件的地点时，立即释放殿内座屏、金柱和九龙壁的专用纹理。离开后才收到的图像不会上传到显卡。已发出的请求仍可能完成。纹理释放不代表浏览器已经把全部显存交还系统。

可运行 `python3 tools/check-room-textures.py` 检查高低两档。脚本对照原图集的缩小层逐像素检查切换结果，核对同地转向、离开时的回收、延迟到达的贴图和重新进入后的上传。耗时为调度与提交命令的时间，不能代替帧率。运行依赖与上面的楹联检查相同。

### 移动与加载

同一视角转头或平移时，普通 WebGL 可同时处理前后两帧。长时间等待、切景、雨雪和低内存档使用单帧。松开方向键和摇杆后，减速按实际时间计算。参见[同机对照与复测程序](docs/performance/frame-pacing/)。

[从御花园落地漫游](https://rocktor.github.io/zijincheng-3d/#garden/walk)。在园区转头时，已经生成的模型会按设备内存档短暂保留。停止大幅转头后自动回收，离开园区时按新视角清理。横屏当前画面可能占用更多网格。浏览器未提供内存档时，触屏设备只使用保守余量。

天一门香炉、斗栱、椽子和古柏的重复顶点采用分段索引。近景仍保留原来的接缝、法线和材质。按同一路线走五遍，390 × 844 竖屏从第二遍起无需重建、释放或上传网格。初次到达或转向新景物仍可能有停顿。

在[带性能读数的御花园](https://rocktor.github.io/zijincheng-3d/?perf=1#garden)可以看本机帧间隔、绘制次数、三角面数和网格缓存。数据只在当前标签页保留。控制台中 `window.gugongPerf.cache()` 查看网格驻留和最近一次回收，`window.gugongPerf.currentView()` 只统计当前地点、视角和屏幕尺寸，`window.gugongPerf.snapshot()` 汇总跨地点样本，`window.gugongPerf.frames()` 查看最近 160 次绘制及每帧的虚拟相机位置、角度和视野，`window.gugongPerf.reset()` 清空计数。正常游览不启用统计。

普通 WebGL 路径复用顶点并只画能进入水面倒影的区域。移动时按可见大小选择远景模型。天一门在竖屏靠近时保留精细轮廓。堆秀山在满足资源条件的设备上由后台线程准备相邻精度，离开后取消。低功耗、内存紧张和兼容路径仍可能出现首次建模停顿。

| 测试内容 | 结果 | 复核 |
| --- | --- | --- |
| 连续转身，1280 × 720 | 同一台 Mac 内置浏览器，御花园步行两遍的帧间隔中位数从 33.4 / 33.4 毫秒降至 16.7 / 16.6 毫秒。全园俯瞰的 P95 仍约 34 毫秒 | [三处交错对照](docs/performance/frame-pacing/) |
| 御花园地面，1364 × 736 | 当前使用的网格由 147.35 MB 降到 76.97 MB，再降至 64.38 MB。两轮优化的移动三角面中位数约为 272 万 | [全园对照](docs/performance/garden-v18/) · [步行对照](docs/performance/garden-walk/) |
| 御花园地面，390 × 844 | 当前使用的网格由 118.14 MB 降到 60.41 MB，再降至 50.24 MB。重复路线驻留峰值 52.72 MB，低于此场景的 53 MB 缓存目标 | [步行与跨区记录](docs/performance/garden-walk/) |
| 御花园大幅转头 | 8 GB 档桌面复走同一路线，第二遍网格上传从 143.18 MB 降至 0，临时驻留峰值由 87.98 增至 141.73 MB，回收后为 81.82 MB | [各内存档与回收对照](docs/performance/garden-turn/) |
| 园区跨镜头 | 九段小屏路线扩容拷贝合计 317.92 → 59.87 MB，桌面 551.19 → 94.96 MB。部分镜头的实际 CPU 时间增加 | [分配量、耗时与局限](docs/performance/garden-transition/) |
| 首次进入 | 2 Mbps 下行，110 ms 延迟。御花园、太和殿可见中位数为 806 和 843 毫秒，拖动生效中位数为 952 和 964 毫秒。14 次冷开中 10 次在 1 秒内拖动生效 | [限速加载](docs/performance/frame-pacing/#限速加载) · [上一轮](docs/performance/garden-turn/#首次进入与复访) · [首屏方法](docs/performance/entry-v18/) |
| 导览 | 67 处地点、734 个视角，13 档尺寸共 12,870 次排版检查 | [导览验收](docs/performance/navigation-v18/) |

上表采用固定机位和指定路线。小屏跨区测试仍有长帧，测试设备和运行顺序也会影响用时。网格计数是模型数据量，含多次渲染的面数代表提交工作量。浏览器和显卡的总体占用及实际帧率依设备而异。计时采用开发快照分项对照，无法保证在所有设备上点击后一秒内响应。

### 资源再生成

`npm run build` 会重建入口包、主程序和山石工作线程。普通室外入口材质由 `tools/entry-sheets.py` 选择，修改几何后可按该文件说明重新生成并逐包比对。生成书迹用 `tools/brushwork.mjs` 和 `tools/outlines.mjs`。它们检查图录文件的摘要，仓库只附生成结果与脚本。座屏和器物局部材质的来源、取样区域及变换见 `tools/qian-carving.mjs`、`tools/harmony-relief.mjs`。Jakub Hałun 的[中和殿](https://commons.wikimedia.org/wiki/File:20090528_Beijing_Forbidden_City_7789.jpg)和[乾清宫](https://commons.wikimedia.org/wiki/File:20090528_Beijing_Forbidden_City_7913.jpg)、Morio 的[保和殿](https://commons.wikimedia.org/wiki/File:Hall_of_Preserving_Harmony_interior_2010_April.jpg)照片经裁切、校正、调色并组合成 `qian-screen.webp` 和 `harmony-relief.webp`，两份衍生材质同原图按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 授权。

## 开始游览

首次打开会在左下方简要介绍手势。操作画面、点关闭或等八秒后会收起。在这个浏览器中再次打开时，直接进入沙盘。禁用浏览器存储时，仅保证同一页内不会重复出现。右上角的「游览说明」收录键盘、触屏与鼠标操作，也说明模型的复原范围。地点与构件标注默认收起，点右上方的定位图标可开关。

在安装了 Playwright 和 Chromium 的环境里，运行 `python3 tools/check-welcome.py` 可复查首次引导、回访、存储限制和标注开关。加 `--webgl` 检查 WebGL 路径，`CHROME` 可指定浏览器。直接进太和殿脊兽、走兽、垂兽或套兽时，首屏从单独的 `entry3h.bin` 读取同一段屋脊。普通首页不会请求这份几何。

默认从太和殿开始。选「导览」里的「主题」可进入「各处飞檐」。在檐角点走兽放大，打开标注能看名称、沿脊逐只看。在「选景」里可对准御路石龙，点「殿内」后可以查看金柱、宝座、楹联与藻井。点左下角标题可读当前构件的介绍。

[建筑核对录](survey.html)可以按地点或构件查到各处文献形制、全景可见、比例推定和未核范围。核对录是独立页面，游览时不预载全景或文献。

「导览」共 68 处地点，包含中轴十二站和两翼、御花园、城垣、西六宫等五十六处旁访。在「主题」下可选「三台四门」，从太和殿俯视三层台基和两翼甬道。另有以下路线。

- **匾额寻踪** 收录 60 块檐下匾额和 8 块殿内横匾。选择匾名后，可在「上一匾」「下一匾」之间切换，或从「匾目」直达。三大殿与乾清宫可以点「楹联」查看各幅原迹的轮廓。详见[各张底图、作者与许可](CREDITS.html)。部分满蒙字形尚待校勘。
- **殿内陈设** 收有八座宫殿的明间视角。**宫门瑞兽** 可切换六对铜狮及两处角兽。室内家具与动物细部为视觉推定。

- **建筑细看** 按构件分组。「各处飞檐」可在 53 处檐角间切换。太和殿还有垂兽、大吻、勾头滴水、斗栱、套兽和彩椽。选「丹陛」查看铜鹤、铜龟、日晷等六件陈设。去皇极门前的九龙壁可以点击龙身逐条近看。
- **雨中寻龙** 提供 22 处台基排水观察点。以三大殿台基为主，另可去内廷、御花园与两翼宫院。下雨时在各院之间切换，落水会从当前场景的螭首口中流出。日景下可以观察石刻和出水口。
- **红墙白雪** 在「导览」的「主题」中选择「红墙白雪」，抵达乾清门旁。可带着雪景去御花园看连理柏，或到神武门看北面的题字。雨雪都能切换大小、暂停和播放。启用系统的「减少动态」时默认暂停。兼容模式只显示静态效果。

默认单指或鼠标拖动平移。用双指捏合，或将鼠标移到想看的部位后滚轮缩放。转动双指、右键拖动或按住 Shift 拖动可以旋转。点右侧“平移 / 旋转”可切换拖动方式，双击局部放大。点建筑或底部标题查看建筑志。部分地点有「标示高度」选项。右侧圆箭头复位当前镜头，全城按钮或 Home 键回到总览。按 H 隐藏和显示界面。游览说明里可以导出当前画面，图片保留底图数据署名。

在任一地点的默认视图点“漫游”，从距离脚下约 1.65 米的视点观察建筑。拖动画面环顾，键盘 W、A、S、D 或左侧摇杆行走，左右方向键可同时转向，按住 Shift 加快。上一站、下一站可以直接切换起点。碰撞来自建筑的简化网格，能走上桥拱、台阶和部分门廊。栏杆、柱脚、立面和台阶使用近似边界，局部可能出现穿插或无法通行。这套路径不代表现场开放范围。

### 可直接访问的片段

| URL 片段 | 观察点 |
| --- | --- |
| #city | 全城 |
| #city/1 | 正俯视 |
| #wumen | 午门 |
| #wumen/walk | 午门外的漫游起点 |
| #jinshui/2 | 桥拱 |
| #qianqingmen/2 | 乾清门门厅 |
| #qianqingmen/bail | 乾清门鎏金铜缸兽环 |
| #qianqing/shrine | 乾清宫西侧铜亭 |
| #baohe/east | 保和殿东山墙 |
| #taihemen/lion | 太和门铜狮 |
| #huangjimen/vat | 皇极门前铜缸 |
| #taihe/1 | 从御道仰看太和殿 |
| #ciningmen/phoenix、#ciningmen/fire | 龙凤御路石与铜麒麟 |
| #cining/yard、#cining/paper | 甬道与四椀菱花 |
| #ningshoumen/steps、#ningshoumen/wind | 三出阶和方格风窗 |
| #huangji/inside、#huangji/leaves、#huangji/octagon | 明间、七扇座屏、八角藻井 |
| #ningshou/shutter、#ningshou/flues | 直棂吊搭窗及后院烟囱 |
| #taihe/2 | 匾额与斗栱 |
| #taihe/3 | 脊兽 |
| #taihe/4 | 丹陛 |
| #taihe/5 至 #taihe/10 | 铜鼎、铜鹤、铜龟、嘉量、日晷、铜缸 |
| #taihe/11 | 千龙吐水 · 螭首 |
| #taihe/12 | 千龙吐水 · 列水 |
| #taihe/13 | 千龙吐水 · 三台 |
| #taihe/14 | 从脊上逐只辨认仙人与十兽 |
| #taihe/15 至 #taihe/20 | 垂兽、大吻、瓦当、斗栱、套兽、彩椽 |
| #taihe/21、#taihe/22 | 太和殿前御路全貌、石龙近景 |
| #taihe/23 至 #taihe/26 | 太和殿内、金柱、宝座、藻井 |
| #taihe/posts、#taihe/scales、#taihe/talon、#taihe/eastgold、#taihe/plinth | 六柱、鳞甲、龙爪、东柱、柱脚 |
| #taihe/chair、#taihe/dais、#taihe/runner | 椅圈、座毯、踏跺与龙毯 |
| #taihe/votive、#taihe/crane、#taihe/elephant、#taihe/luduan、#taihe/tower | 珐琅、仙鹤、宝象、甪端、香亭 |
| #baohe/5、#baohe/6 | 保和殿后九龙大石雕、双龙与海水江崖 |
| #garden/2、#garden/4 | 万春亭、人字柏 |
| #shenwu/2 | 神武门外的「故宫博物院」石匾 |
| #jiulongbi、#jiulongbi/6 | 九龙壁全貌、正中黄龙 |
| #huangjimen/2 | 皇极门垂莲柱 |
| ?weather=rain#taihe/12 | 暴雨中看成排螭首吐水 |
| ?weather=snow#qianqingmen/4 | 乾清门旁的红墙白雪 |

地址记录观察点或漫游起点。可在片段前加查询参数 ?weather=day、?weather=evening、?weather=drizzle、?weather=rain、?weather=flurry 或 ?weather=snow 指定晴天、夕阳及雨雪强度。临时旋转、漫游位置和缩放只保留在本页。?compat=1 可验证缺少 WebGL 2 时的软件光栅化后备方案。此模式保留真实几何、深度与点选，材质、阴影与模型精度有所简化。

## 首次载入与画面稳定性

网页根据链接优先读取相应视角的三维网格、材质色样和天际线。首屏能旋转、缩放。主场景就绪后接续镜头方向和缩放，精细表面与阴影逐步显现。脚本传输中断时，浏览器先重试两次，仍无法获取时尝试使用独立源码模块。底图、题字和表面材质也会在网络中断时重试。进入场景后不再自动重新载入网页。

高清场景中，拖动、缩放、漫游和静止时共用固定的视口分辨率、模型选择和光照管线。切换站点直接定位。按下和松开指针都不触发画质切换，也没有延迟的精绘帧。阴影的投影中心对齐阴影纹素，过渡区内的水面反射和近景纹理按距离混合。显卡丢失上下文时停止绘制，手动进入兼容模式，不自动重新加载。


## 比例与边界

- 坐标原点在宫城中部，局部 X 向东，Y 向上，Z 向南，一个单位代表一米。以[宫墙资料](https://www.dpm.org.cn/explore/building/236441.html)的 961 米和 753 米校准平面，用四角的开放地图坐标估算仿射变换。在此基础上对中轴线和部分院落手动校正。
- 主要参考[故宫博物院导览](https://www.dpm.org.cn/Visit.html)和各建筑档案。建筑志里有逐站参考链接，保存在 atlas.js。太和殿按[建筑档案](https://www.dpm.org.cn/explore/building/236465.html)采用十一开间、进深五间、台基约 8.13 米和正脊标高 35.05 米。脊端吻兽另行建模。据[《行什相关问题讨论》](https://www.dpm.org.cn/journal/247037.html)，现存太和殿通面阔 60.11 米，通进深 33.33 米。[柱网记录](https://www.dpm.org.cn/explode/others/210282.html)的营造尺换算采用每尺 0.32 米的建模假设。比例标线用于比照公开尺寸，不提供现场测量结果。
- [太和门](https://www.dpm.org.cn/explore/building/236439.html)和[乾清门](https://www.dpm.org.cn/explore/building/236473.html)分别采用面阔九间、进深四间和面阔五间、进深三间的形制。后者的门扇置于后檐。开合状态、未公布的细部尺寸、色彩、日照、陈设位置、配院形制、植被及城外远景均含艺术推定。
- 这是建筑空间的示意沙盘。未逐件比对档案的部位有艺术推定。没有使用实地测绘、点云、实景摄影测量或室内扫描。模型未逐栋复原全部房屋和院内陈设，不应作为测量、考据、修缮或现场导航依据。屋面的每片瓦、每个榫卯和纹样没有逐件排查。远景屋顶矩形来自轮廓拟合，不能以生成的矩形数统计历史建筑数量。与故宫博物院没有隶属或官方合作关系。

### 细部依据

- [全景故宫](https://pano.dpm.org.cn/)用于校对位置、层次和轮廓。各条参考机位见 viewsources.js。乾清门前金缸的八方护栏、乾清宫前铜亭、九龙壁前透雕栏板及皇极门两面的门楼均按实景估计，现场照片没有用作全景贴图。保和殿内按[故宫博物院建筑档案](https://www.dpm.org.cn/explore/building/236434.html)省前檐金柱六根。外檐柱另外排列。其余室内准确落点仍待核定。

- 走兽的次序、形象和屋脊构件参考[太和殿殿顶上的大吻及小兽](https://www.dpm.org.cn/building/talk/223489.html)及[太和殿介绍](https://www.dpm.org.cn/show/225724.html)。骑凤仙人单列。十只走兽按龙、凤、狮子、天马、海马、狻猊、押鱼、獬豸、斗牛、行什排列。不同屋顶使用不同的队列长度。没有逐脊逐件测量。
- 根据[太和殿建筑档案](https://www.dpm.org.cn/explore/building/236465.html)，殿内围绕宝座设六根云龙金柱，上方配置蟠龙藻井。殿前御路和[保和殿后的大石雕](https://young.dpm.org.cn/node/170)分别建模。龙身曲线、鳞纹、云海与边饰由程序绘制，近景按高度生成浮雕网格。
- [御园赏幽](https://www.dpm.org.cn/classify_detail/253198.html)也称门内这一株为连理柏。本站按《故宫学刊》与古树平台分地点标注。园中另有[万春亭和千秋亭](https://www.dpm.org.cn/explore/building/236521.html)。一般树木以地图点位或场景布置为基础，枝干、冠层、树种与高度均含推定。
- [皇极门](https://www.dpm.org.cn/explore/building/236451.html)和门前的[九龙壁](https://www.dpm.org.cn/explore/building/236477.html)按相对方位布置。壁上九条龙的表面来自 Francesco Bini 的九张开放许可原照，按照片分段配准，估算浮雕深度并作网格细分。原片与相应改编遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，详见[署名与逐图链接](CREDITS.html#dragons)。可在两处观察点间直接切换。

螭首位置与望柱共用台基分段。造型参考[博物院藏图](https://img.dpm.org.cn/Uploads/Picture/2020/03/04/s5e5f0a83254d3.jpg)及[雨中螭首](https://p0.itc.cn/images01/20220607/73eb6710df184d368f2da43142ed4de8.jpeg)，均未分发照片。三大殿共享三层台基。其他宫院的排水口依据台基、栏杆与台阶的位置配置。数量与轮廓为示意。落水根据出口初速度及重力估算，未模拟实际降水量或全城水力系统。

## 数据来源与许可

- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 提供建筑、庭院、水系、道路等开放地图要素。提取范围为东经 116.3852° 到 116.3967°、北纬 39.9115° 到 39.9221°。原始来源为 [OSM API](https://api.openstreetmap.org/api/0.6/map?bbox=116.3852,39.9115,116.3967,39.9221)。衍生数据库 [plan.json](plan.json) 以 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。游览说明可下载这份数据。不要从界面或导出图片删除署名。
- 地面、墙面和天空素材取自 Poly Haven 的 [CC0 库](https://polyhaven.com/license)。使用 [Pavement 01](https://polyhaven.com/a/pavement_01)、[Seaworn Stone Tiles](https://polyhaven.com/a/seaworn_stone_tiles)、[Red Plaster Weathered](https://polyhaven.com/a/red_plaster_weathered)、[Stone Floor](https://polyhaven.com/a/stone_floor)、[Kloofendal 48d Partly Cloudy Puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) 和 [Belfast Sunset Puresky](https://polyhaven.com/a/belfast_sunset_puresky)。已将纹理打包为本地 WebP。天空素材用于环境照明，不能据此判断当地天气或日期。
- 太和殿明间的[尺寸依据、用图与推定范围](CREDITS.html#gold)可从金柱与宝座的介绍直接查阅。六柱共用一幅按公开照片重绘的云龙展开图，左右反向。柱背、绕柱的圈数、起伏高度和各柱的差异未实测。金柱可用 `node tools/powder.mjs assets` 重新生成。宝座、藻井与天花的浮雕图集改编自秋水平湖在 Wikimedia Commons 发布的三张原图，采用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 许可。先下载[宝座原图](https://commons.wikimedia.org/wiki/File:太和殿皇帝寶座.JPG)和[藻井原图](https://commons.wikimedia.org/wiki/File:太和殿藻井和軒轅鏡.JPG)和[明间原图](https://commons.wikimedia.org/wiki/File:太和殿內景.JPG)，用 `node tools/chasing.mjs throne.jpg assets well.jpg hall.jpg` 生成。两项离线工具需要 sharp 0.34.5。
- 神武门北侧五块石匾采用[郭沫若题字](https://www.dpm.org.cn/classify_detail/157426.html)的实景笔迹。图源为 Nikolaj Potanin（2012）的 [Exit from the Forbidden City](https://commons.wikimedia.org/wiki/File:Exit_from_the_Forbidden_City_%288094079975%29.jpg)，[本地副本](assets/shenwumen.jpg)保留 Wikimedia 提供的 1920 像素版本。inscription.js 在浏览器中逐块校正透视、提取墨迹并更换底色。原照及这些衍生字面纹理均以 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 提供。单独使用或改编该部分时请保留作者、出处、许可和修改说明。
- 部分补绘文字和界面题字使用 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) 及 [LXGW WenKai TC](https://github.com/google/fonts/tree/main/ofl/lxgwwenkaitc) 子集。两者均按 SIL OFL 1.1 许可分发，见 [OFL.txt](OFL.txt) 与 [OFL-kai.txt](OFL-kai.txt)。本地字体分别存为 brush.ttf 和 kai.ttf。门窗、和玺彩画和瓦当纹样为程序绘制。
- 铜龟的外形参考[故宫博物院藏图](https://img.dpm.org.cn/Uploads/Picture/dc/1607%5B1024%5D.jpg)及[实景照片](https://commons.wikimedia.org/wiki/File:Beijing_China_Forbidden-City-03.jpg)。仅用于观察形制，照片未作为模型贴图分发。


## 修改与部署

| 模块 | 用途 |
| --- | --- |
| tools/startup.mjs、begin.mjs、arrival.mjs、first.mjs、compact.mjs、primers.mjs | 从同一个三维场景烘焙小体积入口包，首帧渲染与手势 |
| tools/survey.mjs、survey.html | 建筑核对录、逐条资料和实景机位，单独生成 |
| deepgate.js、carvers.js、west.js、precinct.js | 宁寿门、慈宁门、门窗、踏跺及东西两处月台 |
| east-throne.js、tools/east-carving.mjs | 皇极殿明间和经许可的装饰材质 |
| visibility.js | 视点外与不透明墙体背后的遮挡剔除 |
| frames.js、rooms.js、viewsources.js | 柱网、各殿内景及参考全景坐标 |
| glazed.js、vessels.js、furnishings.js、guardians.js | 琉璃石作、门海、丹陛陈设和狮子 |
| model.js、geometry.js、scene.js | 装配世界、网格构造、视锥筛选、精度切换、缓存回收、三角形射线拾取 |
| terrain.js、district.js、plan.json | 地形、河槽、桥、路网、两翼院落和树木 |
| central.js、gates.js、garden.js | 中轴建筑、城门城墙、角楼、御花园和重点配院 |
| halls.js、roof.js、stone.js | 柱网、檐廊、门扇、斗栱、牌匾、曲面瓦顶、栏板、台阶和台基 |
| figures.js、bronze.js、exhibits.js | 脊兽雕塑、青铜陈设及其近景 |
| dragon.js、rain.js | 各处台基排水螭首、落水轨迹、飞溅与水面折射 |
| ceramic.js、eaves.js、chiwen.js、joinery.js | 琉璃雕塑、檐角瓦当、正脊大吻、斗栱和椽头 |
| arbor.js、tianyi-garden.js、pavilion.js | 树干、枝叶群、人字柏及连理柏、万春亭与千秋亭 |
| relief.js、fret.js、court.js | 御路石雕、木石纹饰、明间柱网与梁架 |
| powder.js、tools/powder.mjs | 云龙柱的高低精度浮线、金箔和柱础 |
| seat.js、relics.js、coffers.js、domains.js、tools/chasing.mjs | 宝座与座屏、御座陈设、藻井与轩辕镜、材质分区 |
| frames.js、rooms.js | 各殿柱列、墙面与室内陈设 |
| tablet.js、anchors.js、guardians.js | 匾额、视角锚点、铜狮和角兽 |
| yongshou.js | 永寿宫正殿、并列的三路踏跺、御路石围栏、白石影壁和阶前铁缸 |
| screen.js、east.js、inscription.js | 九龙壁、皇极门与神武门北侧题字 |
| weather.js | 雨雪粒子、屋檐滴水和积雪效果 |
| materials.js、webgl.js、raster.js | 生成纹样、实时光照与阴影、水面反射、环境遮蔽、景深、软件后备渲染 |
| atlas.js、shots.js | 地点名、资料链接、中文介绍、稳定的片段名与摄影机参数 |
| app.js、interface.js、controls.js、walk.js | 生命周期、导览、触控、键盘、地面视点和碰撞 |
| index.html、style.css、seal.svg | 中文界面、字号与响应式布局、印章 |

修改模块后，在本项目根目录下运行 `node bundle.mjs` 重新生成 palace.js，再用 `node bundle.mjs --check` 核验来源。首次构建需要从 npm 获取固定版本 esbuild 0.25.12。日常游览无需安装依赖。

修改时请保留 .nojekyll、OFL.txt、OFL-kai.txt、地图署名、题字照片来源与许可。发布目录位于 main 分支根目录。


### 建模与图像许可

[匾额、九龙壁原图与作者清单](CREDITS.html)列有原作、许可及改编方式。请一并保留。

可直接打开[御座上方的横匾](https://rocktor.github.io/zijincheng-3d/#taihe/motto)、[中和殿](https://rocktor.github.io/zijincheng-3d/#zhonghe/plaque)、[保和殿内](https://rocktor.github.io/zijincheng-3d/#baohe/inside)、[太和门铜狮](https://rocktor.github.io/zijincheng-3d/#taihemen/lion)。

改动模型后运行 node tools/catalog.mjs 更新视角锚点，再运行 node bundle.mjs。tools/ 下的 powder.mjs、chasing.mjs、facsimile.mjs 和 jiulong.mjs 记录离线字形和壁面重建方法，按文件头说明提供原图和依赖，公开版输出目录使用 ./assets。


### 首屏与操作

首帧直接绘制由建筑模型生成的可转动三维网格。按视点读取一个入口包。原分辨率纹理随后按需加载，漫游时可同时按 WASD 和左右方向键，松开会平滑停止。可直接看[乾清门兽环](https://rocktor.github.io/zijincheng-3d/#qianqingmen/bail)、[皇极门](https://rocktor.github.io/zijincheng-3d/#huangjimen)、[保和殿东侧](https://rocktor.github.io/zijincheng-3d/#baohe/east)和[铜亭](https://rocktor.github.io/zijincheng-3d/#qianqing/shrine)。

首屏网格、色样表和清单由 tools/arrival.mjs、first.mjs、compact.mjs 和 swatches.json 生成。日常改动使用 Node 22 或更新版本，依次运行 node tools/catalog.mjs、npm run build 和 npm test。修改图案的源数据时可用 python3 tools/swatches.py 重新取样，需安装 Playwright 和 Chromium。仅浏览页面无需构建。

### 太和殿明间

在[明间六柱](https://rocktor.github.io/zijincheng-3d/#taihe/posts)可切换[龙首](https://rocktor.github.io/zijincheng-3d/#taihe/24)、[龙爪](https://rocktor.github.io/zijincheng-3d/#taihe/talon)、鳞甲和柱础。可从[宝座](https://rocktor.github.io/zijincheng-3d/#taihe/25)进入陈设近景，或仰看[蟠龙藻井](https://rocktor.github.io/zijincheng-3d/#taihe/26)。


使用 tools/powder.mjs 生成两档柱身高度图，再生成座屏材质与首屏小样。更新美术资源后运行一次 npm run build 和 npm test。

### 宫院与实景校核

[核对录](survey.html)逐处列出文献记载、全景观察、推定、待查项，含故宫博物院实景入口。实景用于对照，未将馆方全景图作为模型纹理。

[宁寿门](https://rocktor.github.io/zijincheng-3d/#ningshoumen/steps) · [皇极殿](https://rocktor.github.io/zijincheng-3d/#huangji/inside) · [七扇座屏](https://rocktor.github.io/zijincheng-3d/#huangji/leaves) · [宁寿宫](https://rocktor.github.io/zijincheng-3d/#ningshou/shutter) · [慈宁宫](https://rocktor.github.io/zijincheng-3d/#cining/yard) · [慈宁门](https://rocktor.github.io/zijincheng-3d/#ciningmen/three)

改动实景索引后运行 node tools/survey.mjs。离线装饰采样详见 tools/east-carving.mjs，首屏材质详见 tools/primers.mjs。金柱、皇极殿陈设和底图小样变更后，在项目根目录运行 node tools/primers.mjs，再构建与测试。

### 养心殿、养性殿与两处院门

- [养心殿的卷棚抱厦](https://rocktor.github.io/zijincheng-3d/#yangxin/hood)前檐以三大间分成九段。东次间另设槛窗，西边有[立式日晷](https://rocktor.github.io/zijincheng-3d/#yangxin/dial)。转到[明间](https://rocktor.github.io/zijincheng-3d/#yangxin/inside)看御制诗、蓝套匣柜和座前陈设。
- [养心门](https://rocktor.github.io/zijincheng-3d/#yangxinmen/blooms)保留中央门洞。可近看琉璃九花、方灯、[狮座垂角](https://rocktor.github.io/zijincheng-3d/#yangxinmen/fold)、[鎏金雌狮](https://rocktor.github.io/zijincheng-3d/#yangxinmen/face)和两侧铁缸。
- [养性殿](https://rocktor.github.io/zijincheng-3d/#yangxing/hood)的抱厦偏西，方柱围出四间。中间玻璃门四扇，两边各两扇。另设[庭树](https://rocktor.github.io/zijincheng-3d/#yangxing/pines)与[石栏日晷](https://rocktor.github.io/zijincheng-3d/#yangxing/dial)。
- [养性门](https://rocktor.github.io/zijincheng-3d/#yangxingmen/doors)中三间各开一对门。近看[门钹、门钉和横闩](https://rocktor.github.io/zijincheng-3d/#yangxingmen/studs)。檐下蓝地竖匾据全景排布，文字组合及小字标为推定。
- [养心殿匾框](https://rocktor.github.io/zijincheng-3d/#yangxin/plaque)和[养性殿匾框](https://rocktor.github.io/zijincheng-3d/#yangxing/plaque)按两张独立照片建立边界。放大后才读取对应的浮雕采样图。镂空、厚度和高度均为视觉拟合。铭文、参考照片、作者和许可见[资料说明](CREDITS.html#frames)。
- 复建两处院落的专用纹理，请按 tools/frame-art.mjs、gate-art.mjs、study-art.mjs 中的说明准备原始文件。初次部署无需重新生成这些素材。运行 node tools/catalog.mjs 和 node tools/survey.mjs 更新机位及资料，再执行 npm run build 和 npm test。

自动测试会核验所有匾额的中心和八个边界采样点、门窗与方柱分段、铁缸内外壁、室内外导览、连续转向和步行碰撞。首帧和完整场景切换时保持镜头不变。室内近景按需读取当地陈设材质，移出殿内后再读高清外墙与天空。计时须分开记录首次看到可操作网格和精细模型就绪，公网还受网络延迟和设备性能影响。

### 午门、三座城门、顺贞门和四座角楼

- [午门北面的五道券洞](https://rocktor.github.io/zijincheng-3d/#wumen/vault)中，左右两条通道各[转过直角](https://rocktor.github.io/zijincheng-3d/#wumen/turn)，从雁翅楼内侧的[掖门](https://rocktor.github.io/zijincheng-3d/#wumen/yemen)进出。掖门每扇 72 颗钉，排列方向暂拟。券顶接合、门洞尺寸和门额文字未量测。
- [神武门](https://rocktor.github.io/zijincheng-3d/#shenwu/gallery)南檐按柱脚轴线放样。七段合长 41.740 米，西侧两廊和主体进深合计 17.960 米。院刊实测表及平面见[核对录](survey.html#shenwu)。
- [东华门](https://rocktor.github.io/zijincheng-3d/#donghua/gallery)山面据侧照处理柱廊。院方两份文字对进深间数的说法不同。[东华门门钉](https://rocktor.github.io/zijincheng-3d/#donghua/nails)每扇 72 颗，[西华门](https://rocktor.github.io/zijincheng-3d/#xihua/nails)每扇 81 颗。两座城楼分别设定尺寸，缺少实测的地方保留推定标记。
- 从[顺贞门](https://rocktor.github.io/zijincheng-3d/#shunzhenmen/court)转入门内的小院，依次看[承光门](https://rocktor.github.io/zijincheng-3d/#shunzhenmen/chengguang)、[延和门](https://rocktor.github.io/zijincheng-3d/#shunzhenmen/yanhe)、[集福门](https://rocktor.github.io/zijincheng-3d/#shunzhenmen/jifu)。匾额布置与门扇开合参照院方全景，字形拟写，满文有待校勘。
- [角楼抱厦](https://rocktor.github.io/zijincheng-3d/#setower/arms)按各自方位布置，朝内两间进深 3.98 米，朝外两间进深 1.60 米。可转到[西北角楼看斗栱](https://rocktor.github.io/zijincheng-3d/#nwtower/brackets)、[东北角楼看宝顶](https://rocktor.github.io/zijincheng-3d/#netower/peak)和[西南角楼看菱花](https://rocktor.github.io/zijincheng-3d/#swtower/linghua)。中部边长取 8.73 米。柱径、斗栱、宝顶及柱身倾斜据西北角楼修缮记录拟合，其他三座沿用同一参考。各楼内部梁架尚待核对。

北门柱网数据在 north-grid.js，城台和掖门分别在 city-gate.js 和 meridian.js。角楼柱列、窗棂、斗栱和屋顶分列在 tower-base.js 和 tower.js。tools/folio.mjs 负责合并和压缩首批字形与远景材质，解压内容与源文件逐字节比对。首次打开只读取当前视角的一个入口文件。近看门钉、匾额等部位时，打包程序沿取景区域裁切墙体与地坪，并保留真实模型上的门钉排列。

### 从文华门到文渊阁，从武英门到断虹桥

- [武英门前的三座桥](https://rocktor.github.io/zijincheng-3d/#wuyingmen/bridges)与[武英殿后的穿堂](https://rocktor.github.io/zijincheng-3d/#wuying/link)。武英殿、敬思殿各自使用独立的开间和进深数据。
- [文华殿槛窗](https://rocktor.github.io/zijincheng-3d/#wenhua/window)、[主敬殿](https://rocktor.github.io/zijincheng-3d/#wenhua/back)、[本仁殿](https://rocktor.github.io/zijincheng-3d/#wenhua/benren)与[集义殿](https://rocktor.github.io/zijincheng-3d/#wenhua/jiyi)。两块配殿外匾按各自的全景机位分别拟绘，深色字的转折与细笔仍待近照核实。
- [文渊阁六开间](https://rocktor.github.io/zijincheng-3d/#wenyuan/stairs)中，西尽间窄于其余五间。近看[书卷彩画](https://rocktor.github.io/zijincheng-3d/#wenyuan/books)、[鱼藻石刻](https://rocktor.github.io/zijincheng-3d/#wenyuan/fish)、[盔顶碑亭](https://rocktor.github.io/zijincheng-3d/#wenyuan/stele)和[阁后湖石](https://rocktor.github.io/zijincheng-3d/#wenyuan/rocks)。假山按院方文字与场地拟合，石孔和树位仍待实测。
- [奉先殿的穿堂](https://rocktor.github.io/zijincheng-3d/#fengxian/link)连通前后两殿，另可查看[诚肃门](https://rocktor.github.io/zijincheng-3d/#fengxian/chengsu)、[前星门](https://rocktor.github.io/zijincheng-3d/#fengxian/qianxing)、[奉先门](https://rocktor.github.io/zijincheng-3d/#fengxian/fengmen)、[琉璃九花](https://rocktor.github.io/zijincheng-3d/#fengxian/blossom)、[铜缸衔环](https://rocktor.github.io/zijincheng-3d/#fengxian/bail)。
- [协和门慢道](https://rocktor.github.io/zijincheng-3d/#xiehe/ramps)和[熙和门梢间](https://rocktor.github.io/zijincheng-3d/#xihe/casement)单独核对。西面可转到[断虹桥](https://rocktor.github.io/zijincheng-3d/#xihe/bridge)，分看[望柱石狮](https://rocktor.github.io/zijincheng-3d/#xihe/lionpost)、[搔首狮](https://rocktor.github.io/zijincheng-3d/#xihe/raised)、[穿花龙](https://rocktor.github.io/zijincheng-3d/#xihe/bloom)、[桥边垂柳](https://rocktor.github.io/zijincheng-3d/#xihe/willow)和[槐荫道](https://rocktor.github.io/zijincheng-3d/#xihe/road)。石狮采用两种基础姿态，大小、头颈转向和幼狮姿势另作变化。望柱数量、幼狮分布和穿花龙构图的依据与局限见[建筑志](https://rocktor.github.io/zijincheng-3d/survey.html#xihe)。

#### 维护本轮新增模型

- 配殿、前后殿和五开间门楼的参数放在 `wings-plan.js`，几何分别在 `wings.js`、`ancestral.js` 和 `plaza-gates.js`。文渊阁、方池和湖石分别见 `library.js`、`library-plan.js` 与 `lake-stone.js`。湖石由带洞的实体生成，各视距保持同一组叠石中心。
- `duanhong.js` 控制桥面、拱券和栏板。穿花龙用同一个高度场生成几何和细部法线，见 `bridge-relief.js`。树位、枝条和支护在 `grove.js`。两种石狮由 `tools/bridge-lions.py` 离线雕刻，可用 NumPy、SciPy 和 VTK 重新生成。更改后需把两个二进制文件的 SHA-256 前 12 位写到 `bridge-lions.js` 的资源版本中。网页直接读取预生成模型，不需要安装 Python。
- 入口按当前视角单独取包。桥、石狮和槐树与门楼按空间分开。色板和软件光栅扫描线裁切只改首屏。高清几何、控制与图像纹理继续在后台加载。真实用时受网络、设备和首字节等待影响。

### 御花园

点「导览」里的「御花园」进入三路游览。全站有 68 个漫游起点，58 处附院方全景对照，共 107 条参考视点。匾目收录 68 方匾，其中 8 方为殿内横匾。园中 9 方匾和两座桥亭的 2 方匾按所见笔形分别拟绘。细笔和满文尚未逐字核定。

- [万春亭 · 贴金盘龙](https://rocktor.github.io/zijincheng-3d/#wanchun/well)和[千秋亭 · 两重隔扇](https://rocktor.github.io/zijincheng-3d/#qianqiu/through)可从台阶看进亭内，再仰看双凤天花。四面门洞可步行穿过。东边从[摛藻堂](https://rocktor.github.io/zijincheng-3d/#chizao/walk)可以沿桥进入浮碧亭。
- [澄瑞亭 · 金龙天花](https://rocktor.github.io/zijincheng-3d/#chengrui/ceiling)、[浮碧亭 · 双龙戏珠](https://rocktor.github.io/zijincheng-3d/#fubi/well)和[浮碧亭 · 石桥](https://rocktor.github.io/zijincheng-3d/#fubi/pool)分别展示井心、藻井四周井板和水面上的券桥。两座亭的设色、纹样分别制作。
- [堆秀山 · 石狮水法](https://rocktor.github.io/zijincheng-3d/#yujing/jet)、[狮座](https://rocktor.github.io/zijincheng-3d/#yujing/basin)、[盆沿浮雕](https://rocktor.github.io/zijincheng-3d/#yujing/relief)、[仰首蟠龙](https://rocktor.github.io/zijincheng-3d/#yujing/mouth)展示山前的两座喷泉。水束为演示，石雕反面、山石叠砌、盘沿细节和通道尺寸均有推定。具体依据见[建筑核对录](survey.html#yujing)。
- [绛雪轩](https://rocktor.github.io/zijincheng-3d/#jiangxue/plaque)、[四神祠](https://rocktor.github.io/zijincheng-3d/#sishen/plaque)、[养性斋](https://rocktor.github.io/zijincheng-3d/#yangxingzhai/plaque)、[延晖阁](https://rocktor.github.io/zijincheng-3d/#yanhui/plaque)等亦可从匾额进入。

#### 维护御花园

圆亭和盘龙分见 `pavilion.js`、`spring-well.js`。桥亭构架、天花与池岸分见 `bridge-pavilions.js`、`garden-well.js` 和 `garden-pool.js`。山石水法在 `garden-hill.js` 和 `garden-fountains.js`。其余园内建筑见 `garden-rooms.js`、`garden-sides.js` 和 `garden.js`。如改动彩画纹样，使用 Chromium 与 Playwright 运行 `python3 tools/pavilion-paint.py` 更新入口调色表，再执行构建。网页已带生成文件。

首屏只取对应的轻量三维网格，进入漫游可以立即转动或行走。高清材质、阴影及复杂构件随后分批加载。部分远景和逆光在交接时会有细微变化，首次加载时间取决于网络和设备。

## 御花园中路与两座井亭

从[殿前六龙丹陛](https://rocktor.github.io/zijincheng-3d/#garden/steps)可以看到一整块斜石、三对相向的龙和两列踏步。再到[后檐正中](https://rocktor.github.io/zijincheng-3d/#garden/twins)，十五块栏板当中只有一块用双龙戏水纹。两侧有[穿花龙](https://rocktor.github.io/zijincheng-3d/#garden/floral)、[云龙](https://rocktor.github.io/zijincheng-3d/#garden/finial)和[凤鸟望柱](https://rocktor.github.io/zijincheng-3d/#garden/fengpost)。[盝顶与铜鎏金宝顶](https://rocktor.github.io/zijincheng-3d/#garden/crown)、[行龙和脊花](https://rocktor.github.io/zijincheng-3d/#garden/curb)可以从屋面另行观察。

- 钦安殿下层的柱脚轴距采用[故宫博物院院刊《故宫钦安殿大木结构尺度问题探析》图一、表二](https://www.dpm.org.cn/Uploads/File/2018/06/04/u5b1521c1583e4.pdf#page=2)。东西向五间为 4.030、4.150、4.710、4.150、4.030 米，南北向三间为 1.650、7.340、1.650 米。两档模型都验证了 16 根外围柱、4 根内柱及 4 处减柱。上层柱头另用表三。檐口、抱厦及石台独立建模。
- [《钦安殿综述》图三](https://www.dpm.org.cn/Uploads/File/2020/02/18/u5e4bb67fc7439.pdf#page=9)用于核对丹陛构图。[故宫钦安殿介绍](https://www.dpm.org.cn/explore/building/236494.html)和[摄影记录](https://k.sina.cn/article_7020834056_p1a2796d08001014nd6.html)用于比对前后石栏、挑出的螭首和抱厦。庭院以月台、三道台阶、东侧门、两座香亭、焚帛炉和夹杆石分区。切到[雨中后檐](https://rocktor.github.io/zijincheng-3d/?weather=rain#garden/5)可以看螭首出水。出水口共建模 40 处，数量和角度为按平面拟合。
- [东井亭天窗](https://rocktor.github.io/zijincheng-3d/#dongjing/sky)与[西井亭斑竹彩画](https://rocktor.github.io/zijincheng-3d/#xijing/beam)分开建模。四柱正方形柱网边长 1.94 米，八道垂脊向敞开的井心汇拢。西亭有一只打水滑轮。参见故宫博物院[《御花园井亭》](https://www.dpm.org.cn/building/talk/223440.html)。
- 承光门两侧的[跪象](https://rocktor.github.io/zijincheng-3d/#shunzhenmen/kneeling)和[云龙鞍鞯](https://rocktor.github.io/zijincheng-3d/#shunzhenmen/saddle)共用一份按需下载的三维雕塑。铜象的长、宽、高按[周乾的照片和记录](https://epaper.gmw.cn/gmrb/html/2019-03/16/nw.D110000gmrb_20190316_1-10.htm)取 1.6、0.8、1.1 米。重新烘焙使用 `python3 tools/garden-bronze.py`，需 NumPy、SciPy、VTK。修改后请同步更新 `garden-cast.js` 中的文件摘要。
- 详情可见[核对录](survey.html)。上述文献和全景仅供观察。浮雕深度、望柱逐根排列、链条、饰件背面、树冠、铜器磨损和未获测量的尺寸均为推定。实景可读范围有限，匾额有补绘。此项目是三维示意沙盘，无法用于测绘或修缮。

### 首屏与高清接管

进入时先加载可拖动的简化几何，接着加载高精度网格、匾额和材质。高清资源有合并的传输路径和逐文件回退。瓦、针叶与石雕等不依赖书法字稿的材质会提前绘制，上传完成后释放中间像素。

[加载对照试验](docs/performance/README.md)包含同一套 61 处几何上启用七项加载优化前后的原始数据、计时定义和复测方法。模拟 2 Mbps、往返 110 毫秒的 21 组冷开中，首幅模型中位数为 817 毫秒，首次触摸后看到视图变化的中位数为 986 毫秒，后者有 11 次在一秒内。另有[五轮材质预绘对照](docs/performance/texture/README.md)。这些数据只对应记录中的浏览器和构建。手机、网络和设备负载都会影响时间，高清接管另计。

## 天一门内外

从御花园中路向北，依次看[门外连理柏](https://rocktor.github.io/zijincheng-3d/#tianyimen/cypress)、[青铜香炉](https://rocktor.github.io/zijincheng-3d/#tianyimen/tripod)、[铜镀金獬豸](https://rocktor.github.io/zijincheng-3d/#tianyimen/bronze)、[云鹤影壁](https://rocktor.github.io/zijincheng-3d/#tianyimen/clouds)和[南面券门](https://rocktor.github.io/zijincheng-3d/#tianyimen/portal)。点建筑志可对照院方全景。手机点「导览」中的「御花园」，再选「天一门内外」。

- [故宫博物院的建筑档案及正背面照片](https://www.dpm.org.cn/explore/building/236541.html)用于校核券洞、门钉和两侧影壁。[天一門匾](https://rocktor.github.io/zijincheng-3d/#tianyimen/plaque)按细照重绘双栏笔画，卷云、边线和匾心各有厚度。小印只保留可见外缘，背架未核。
- [勾头与滴水](https://rocktor.github.io/zijincheng-3d/#tianyimen/goutou)的南面圆勾头按正面照片排成 29 枚，中央对正门轴。滴水、仰瓦及钉帽按可见造型推绘。排水从各片滴水末端开始，雨量影响落水密度。正面计数属于目视校核，背面、转角、檐口深度和纹样细节均为估计。
- [院方天一门全景](https://pano.dpm.org.cn/#/panorama?regionId=63&secondAreaId=105&vpId=3299&sphPicId=1943275791030800384)和[西南侧全景](https://pano.dpm.org.cn/#/panorama?regionId=63&secondAreaId=105&vpId=3774&sphPicId=1943291074428653568)用于判断方位、树池、炉、兽和门的先后关系。木栅、石栏内的树和御路尺度为拟合。[门外的老柏](https://www.bjgswh.com/node/11)和[门内的人字柏](https://rocktor.github.io/zijincheng-3d/#garden/4)分别建模。依[《故宫学刊》御花园考述](https://www.dpm.org.cn/Uploads/File/2024/07/22/u669dd30a7f61c.pdf#page=16)和[北京市古树平台](https://www.bjgswh.com/node/13)区分名称。[门内向北](https://pano.dpm.org.cn/#/panorama?regionId=63&secondAreaId=105&vpId=3679&sphPicId=1943343228891811840)能见到人字柏分跨石路与西侧横枝，[回望门洞](https://pano.dpm.org.cn/#/panorama?regionId=63&secondAreaId=106&vpId=3317&sphPicId=1943330470011981824)补看树结与两侧八方石座。树高、甬路与石座尺寸仍为拟合。
- [周乾《北京档案》2018 年第 9 期](https://m.fx361.com/news/2018/1023/4391576.html)记有獬豸约长 1.30 米、宽 0.35 米、高 1.35 米。文中未标明测宽部位。模型把宽度用于躯干，四爪外展、火焰鬃、眉卷和须尾为照片拟合。两尊共用雕塑网格，局部鎏金磨损分别生成。
- 更多记录见[天一门核对录](survey.html#tianyimen)。全景和院方照片用作观察资料。本站不提供全景影像下载。册页内各自列明实测或文献、目视、推定和待核范围。

### 维护与验证

`tianyi.js`、`tianyi-eaves.js`、`tianyi-frame.js`、`tianyi-ding.js` 和 `tianyi-garden.js` 分别控制门体、瓦、匾框、铜炉和树池。更新字形可按 `tools/facsimile.mjs` 的说明安装依赖，用 `QINAN_ONLY=assets/calligraphy.bin node tools/facsimile.mjs photos assets` 重建手绘的欽安殿、天一門及三台四门六方。生成獬豸使用 `python3 tools/xiezhi.py`，依赖 NumPy、SciPy 和 VTK。改动雕塑后同步更新 `garden-cast.js` 内的文件摘要。

浏览器丢失图形上下文时保留当前机位、漫游状态和天气，重建局部画布并转入兼容渲染。低配路径会简化材质与光照。压缩性能记录和重新测试说明见[入口、拖动与像素一致性对照](docs/performance/v15.md)。默认入口三次在一秒内可见拖动结果，包含深层链接的 24 次对照中为 5 次，完整高清接管另计。

## 三台与两翼四门

从[雨天俯瞰三台](https://rocktor.github.io/zijincheng-3d/?weather=rain#taihe/flanks)入手。沿太和殿的[东侧石阶](https://rocktor.github.io/zijincheng-3d/#taihe/eaststeps)和[西侧石阶](https://rocktor.github.io/zijincheng-3d/#taihe/weststeps)往下看，逐层转向。两座中门在更远处，自有台面和砖坡道。到[中和殿东阶](https://rocktor.github.io/zijincheng-3d/#zhonghe/longsteps)能看到贯穿三层的另一条阶梯。向北看[保和殿和掖墙](https://rocktor.github.io/zijincheng-3d/#baohe/courts)，两座后门与中门遥相对望。

| 东西两路 | 故宫博物院参考 | 观察内容 |
| --- | --- | --- |
| [中左门](https://rocktor.github.io/zijincheng-3d/#zhongzuo) | [院方全景](https://pano.dpm.org.cn/#/panorama?regionId=20&secondAreaId=2013779953911173122&vpId=1978&sphPicId=1943131446062137344) | 向北穿过明间，回望坡顶 |
| [后左门](https://rocktor.github.io/zijincheng-3d/#houzuo) | [院方全景](https://pano.dpm.org.cn/#/panorama?regionId=20&secondAreaId=2013779953911173124&vpId=2014585095820513280&sphPicId=2054033393736060928) | 门扇、窗格、西侧木凳 |
| [中右门](https://rocktor.github.io/zijincheng-3d/#zhongyou) | [院方全景](https://pano.dpm.org.cn/#/panorama?regionId=20&secondAreaId=2013779953911173123&vpId=1665&sphPicId=1943153407207194624) | 门簪、敞开的门扇和甬道 |
| [后右门](https://rocktor.github.io/zijincheng-3d/#houyou) | [院方全景](https://pano.dpm.org.cn/#/panorama?regionId=20&secondAreaId=2013779953911173125&vpId=1800&sphPicId=1943172481853210624) | 匾框、门扇、东侧槛窗 |

开间、门扇状态、槛窗样式与坡道来自图像观察。匾额根据细照手绘笔势。各门开合取自对应全景的拍摄时刻。台面高差、楼梯宽度、坡度及转角相接处是模型拟合值。门扇下沿有遮挡，门钉末行及背面结构尚未完全核定。查阅[实景来源及推定项](CREDITS.html#three-terraces)。

建筑与漫游地面共用 `court-plan.js` 中的坐标。门楼及廊庑见 `court-gates.js`。台阶、栏杆、泄水口和行走碰撞分别在 `stone.js`、`dragon.js`、`walk.js` 中核对。调整台阶时要同时检查侧面和上下两层的开口。浏览器从轻量场景切换到高清场景时，两个阶段共用 `glide.js` 的触点与视线计算。

### 四门首屏复核

[首屏对照、测试脚本与原始记录](docs/performance/v17-entry-review.zip)针对本轮开发中的同一组四门几何，早于最后的标签点击和全城缩放修正。四门入口仅建立当前模型实际使用的材质页，单个入口的 WebGL 基础纹理从 1,536,000 字节减至 204,800 字节。141 对画面逐像素校验相同。模拟手机下行 2 Mbps、延迟 110 毫秒，本机 20 次冷开有 13 次在一秒内看见模型，5 次在一秒内看见拖动反馈。可见中位数从 902.5 变为 906.5 毫秒。此项优化节省纹理分配，未能证明冷开更快。高清接管另计，实际公网和设备速度会有差异。
