// Regenerate with node tools/survey.mjs. Each record is keyed by the
// numeric stop in atlas.js. Do not put a model estimate under published.
// Order: name, published, visual comparison, inferred, unknown, view keys.
import {strict as assert} from 'node:assert'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/atlas.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {places,sourceLink}=await import(new URL('atlas.js',root))
const {panorama,panoUrl,photographs,elevations}=await import(new URL('viewsources.js',root))
const notes={
  0:["午门","墩台高 12 米，正楼面阔九间。城门南面明三暗五，北面五道券门。中间三门每扇门钉九行九列，两掖门每扇七十二钉。","正楼两侧有转角的廊庑和翼楼。正面三洞，掖门藏在两翼内侧。北面五洞另见院刊两幅立面旧照。","居中的三道门敞开，左右掖门关闭。两道窄券转向两翼内侧，转角位置和交会处拱面按平面图与通行关系拟合。掖门每排八钉，沿用东华门正视照片的排列方向。","掖门石额文字、钉位横竖方向、券洞内壁和翼楼出挑尺寸。","午门城楼正楼 阙右门"],
  1:["内金水桥","五座石桥跨内金水河。","中桥居中，两旁各有两座较窄的桥。桥栏沿券弧起伏。","水面高程、拱圈和各桥净宽。","桥下券底及石刻背面。","内金水桥 太和门南"],
  2:["太和门","面阔九间，进深四间。","正面台阶、两只铜狮与左右门海分列，铜狮脚下的绣球和幼狮不同。","狮座高宽、铜缸深度和铜绿分布。","狮身内侧、倒口和背饰的细部。","太和门南 太和门 昭德门 贞度门"],
  3:["太和殿","通面阔 60.11 米，通进深 33.33 米。面阔十一间，进深五间。宝座两侧六柱直径 1 米。","三层石台、御路石、前檐柱列、御座和横匾的位置关系。","开间细分、六根金柱共用的沥粉底稿、浮线截面、金箔色差与台阶雕刻深浅。","柱背和上部被梁遮住的纹样。雨水流量尚无实测。","太和殿广场 太和殿南 太和殿 太和殿丹陛石 太和殿内 太和殿宝座 左翼门 右翼门"],
  4:["中和殿","殿身面阔、进深各三间，四面出廊。正面十二扇，另三面各四扇。","前檐和侧檐在角柱交接，门窗退在外廊内。南北各三路石阶，东西各一路。","外廊宽度和正中的开间按照片拟合。","斗栱内部、殿后局部榫卯与具体柱径。","中和殿 中和殿背面 中和殿内 中左门 中右门"],
  5:["保和殿","面阔九间，进深五间，高 29.50 米。减柱造减去殿内前檐金柱六根。","东西山墙到檐角，外檐柱保留。东侧山墙接掖墙。殿后有御路大石雕。","前排减柱总数有据，哪六个位置空出据影像推定。后排柱距、石雕的起伏按画面估计。","屏后和暗部的柱位，依次间、梢间逐位复原仍缺资料。","保和殿 保和殿东南侧 保和殿东阶 保和殿内 保和殿东次间 后左门 后右门"],
  6:["乾清门","面阔五间，进深三间。","门扇退至后檐。两面八字影壁、门前狮子、阶下两口大缸和八方石栏可辨。","影壁团花与缸体曲率、衔环断面。","缸底、铺首背面和透雕边缘。","乾清门前 乾清门"],
  7:["乾清宫","面阔九间，进深五间。殿内前檐减去两根金柱。","甬路接丹陛，四座香炉、铜亭、铜龟、铜鹤和门海分处台上台下。","丹陛升高、铜亭细柱和栏杆间距。","御座后暗格、檐下遮挡的连接做法。","乾清宫 乾清宫丹陛 乾清宫月台 乾清宫西炉 乾清宫内"],
  8:["交泰殿","方形殿身，四角攒尖顶。","殿前柱列退入门窗线，正面明间门与两侧窗区分。","窗棂密度、柱径、钟与宝座距离。","殿后被遮挡的开口和内部构造。","交泰殿 交泰殿内"],
  9:["坤宁宫","面阔九间，进深三间。","门从中间偏到东次间，吊搭窗与板门相接。","每扇窗的开启角度和板门厚度。","室内祭祀空间和东西暖阁。","坤宁宫 坤宁门"],
  10:["御花园","钦安殿五间三进深，重檐盝顶。前丹陛一石雕相向六龙，后檐正中一块双龙戏水栏板。院刊表二的 2004 年下层柱脚轴距，面阔合 21.07 米，进深合 10.64 米。表三的 2013 年上层柱头面阔合 17.6325 米，进深 7.1905 米。表八从柱础上皮量得檐柱净高 4.29 米、金柱净高 7.485 米。","现状前抱厦有方格窗，正殿两山用菱花窗。东侧门外有阶、缸，东墙有小门，后檐整面红墙。院方近照中，正面围脊有行龙与三朵并列的花饰，宝顶两边为分叉的金属饰件。承光门南能看到北侧螭首。玉翠亭檐下为红方柱，四神祠有八角屋面。天一门内一株人字柏，两脚跨着甬路，西有横枝，南有旧枝切面，路面平铺。","两档网格都按主体四角、外围十六柱与内堂四柱分开核对，保留四处减柱。宝顶的朝背、垂链和围脊两端据可见部分延展。院刊图二、七、八给出前抱厦、月台和台阶的关系。比照图中所画出水口布置，转角斜出。台基、缸、方炉、香亭和墙门的尺寸推定，西缸暂按对称布置。《御园赏幽》亦称门内古柏为连理柏。名称据《故宫学刊》和古树平台按地点区分。上层柱头与下层柱脚分别取值。后檐龙凤望柱次序参照公开摄影记录推拟。","各层侧脚、龙凤望柱和栏板逐块纹样、铜方炉是否为清代原物、室内神龛、庭树坐标和地坪石子画。","玉翠亭 四神祠 钦安殿 天一门北 钦安殿东南亭 钦安殿外东墙 承光门南"],
  11:["神武门","总高 31 米。楼身五间，进深一间，四面围廊。南面前檐柱脚从西到东间距为 2.850、6.500、6.650、9.740、6.630、6.490、2.880 米，合计 41.740 米。西山柱脚从南至北为 2.820、12.250、2.890 米。前后明间和两次间开菱花槅扇门。两山设双扇板门。","全景名为顺贞门，初始方向正对神武门内侧。中券更高，券间有两盏壁灯。上方为连续的灰砖墙，墙上露出红色廊柱和蓝绿彩画。","四边柱脚分别按院刊表一排布。柱头按表二平均值，内列柱脚由外围插值。两端梢间在平面图上标为墙身，北面照片可见上部格窗。窗高、踏跺宽度和券顶弧度按照片和图纸比例拟合。","楼上钟鼓、暗处斗栱和两山板门的铜活。","顺贞门"],
  12:["东华门","城楼面阔五间、进深三间，四周出廊。三座券门外方内圆。每扇门钉八路九颗。","","建筑条目写进深三间，内檐彩画论文写一间。侧照有六根檐柱，分成五段，两端为廊，中部依次见窗、门、窗。模型依照可见分段。每扇横向八颗、纵向九颗。柱距、门厚和钉径按照片拟合。","内部梁架和城墙接缝。未找到独立全景。",""],
  13:["西华门","与东华门形制相同，楼身五间、进深三间，四周出廊。三座券门外方内圆，门钉每扇九路九颗。","","正面柱距按西华门雪景照片独立拟合。进深分段和山面槛窗参照东华门侧照推定。","城台内侧、楼内陈设与门枢。未找到独立全景。",""],
  14:["体仁阁","面阔九间，楼高 25 米。","与弘义阁相对，南北接廊，阁前有铜缸。","楼梯及上下檐柱脚的具体进退、缸的深度。","楼上背墙和内部房间。","体仁阁"],
  15:["弘义阁","楼高 23.8 米。","与体仁阁隔广场相望，正面有铜缸，南北接廊。","下檐装折、楼板位置和远侧开间。","阁内楼梯及楼板下部。","弘义阁"],
  16:["武英殿","五间，进深三间，单檐歇山。石栏围台，前接甬路，后接敬思殿。东为凝道殿，西为焕章殿。","正面明间六扇隔扇，两侧四间各四扇槛窗。回身看向门楼，甬路两旁有石栏，靠近殿前留出下院阶口。","柱距、穿廊两侧窗扇与瓦作、月台出挑及东西配殿开口。","敬思殿北面开口、后殿隔断、梁架、恒寿斋与浴德堂内部。","武英殿 武英门"],
  17:["文华殿","前殿面阔五间、进深三间，东西山墙各开一方窗。后为主敬殿，进深稍浅，以穿廊相连。东本仁殿，西集义殿。","正殿中六扇门，四间各四扇窗。铜香炉在月台前沿，甬路两边没有武英院的连续石栏。两庑相向，明间各四扇门。自文渊阁回望主敬殿，北面六门，两旁各两组双扇小窗。","配殿外匾按全景位置及单列版式另制，借文楷补笔。山窗大小、明间比例、穿廊宽度、甬道坡度、树木与香炉间距。","经筵陈设、后殿内柱、穿廊内景及配殿背面。","文华殿 本仁殿 集义殿 文渊阁"],
  18:["文渊阁","面阔六间，外观两层，腰檐处另有暗层，西尽间设楼梯。黑琉璃瓦顶，绿剪边，两山为青砖高墙。前池石桥，东设盔顶碑亭。","西尽间明显窄于五间，楼上最西两扇，其余每间六扇。楼下绿檐柱、倒挂楣子、回纹栏杆。石桥与主敬殿后门相对。","据《文汇报》记述，楼身中点相对文华殿轴线偏 1.05 米。按西尽间位置向西取值。柱距、层高、梁枋、窗棂、鱼藻石刻、堆山、池岸及腰檐均为拟合。","暗层夹道、西楼梯内部、书架与碑文细字。","文渊阁"],
  19:["养心殿","前殿面阔 36 米、进深 12 米，各三间。每间前檐另加两根方柱。明间与西次间前出卷棚抱厦。","抱厦偏西。东次间前无抱厦，窗上有方格，窗下为玻璃。正中匾下是槅扇，前面有两座铜香炉。殿内“中正仁和”匾下有翎扇，两侧成排蓝色匣柜。","抱厦深度、方柱的横截面、卷棚弧线与台阶宽度。","三希堂、东西暖阁与后殿内部未逐室核对。","养心殿 养心殿东配殿 养心殿西配殿 养心殿内 养心门"],
  20:["慈宁宫","正殿七间，前后出廊。中间五间开门，两梢间安窗，各四扇。月台前出三阶、东西各一阶，四座鎏金铜香炉。","徽音左右门两个侧面都能看清宽甬道和侧阶。月台正面三路短阶都落在甬道上，旁置门海。两檐间悬三体宫额，槅扇有菱花格和金线如意裙板。","廊深、甬道宽度、门海位置和铜器表面。前扇依院方正面照片取闭合状态。","后檐门窗组合、门后隔断和后殿陈设。","慈宁宫 慈宁宫院落 慈宁门 徽音左门 徽音右门"],
  21:["皇极殿","面阔九间，进深五间，重檐庑殿，前檐出廊。四根贴金蟠龙柱，八角藻井。院方明确两铜亭今仅存座，旧设的铜龟、鹤、鼎炉均已不存。","甬路通月台，两侧见六方座、嘉量亭和日晷。殿前蓝地联，殿中「仁德大隆」下是双龙横披、渐次折回的七扇座屏和三路踏跺。","月台宽、柱距、六方座莲瓣和金柱纹深。联文用本地字形重排。座屏木雕与柱纹采样自许可近照，遮挡的角度用相邻纹饰补足。","柱背逐处纹饰、藻井龙身全貌、屏背及各间陈设未见全景。","皇极殿 皇极殿内"],
  22:["宁寿宫","七间，进深三间，单檐歇山顶，东次间设两扇光面板门，后檐三道门各四扇。殿后两座方烟囱有铜顶。","正面中心有直棂吊搭窗，门扇偏东。方檐柱与内排圆柱分开。可望见浑金雀替和两殿相接的台面。","直棂根数、铜顶曲线、东山门定位和连台透风墙的孔洞。依据院方记录重建后檐门和烟囱。","室内灶房、烟道及寝室，后院完整立面。","宁寿宫 皇极殿"],
  23:["奉先殿","正殿与寝殿各九间，进深依次为四间、两间。前檐正中五间设门，中五间穿堂相联。月台宽 40 米，深 12 米。馆方另记面积 500 平方米，沙盘按所列边长绘制。","诚肃门西向，与景运门相望。前星门朝南，位于两门之间的广场北侧。由奉先门入内，正殿三路踏跺之间各置一口铜缸，明间四扇门，尽间各两扇窗。回望南墙，三座券洞两旁另有小门。","墙高、前星门与诚肃门立面、灰瓦值房、柱距、檐高、金线旋子纹样、门海衔环、穿堂侧立面，以及按文献列举补入的日晷与嘉量的位置。","穿堂内侧、祭祀陈设、九室隔断、殿后门窗与月台仪器现状。","奉先殿 诚肃门"],
  24:["东南角楼","楼高 27.50 米。中部方亭每面三间，边长 8.73 米。四面各接一间抱厦，城外侧深 1.60 米、城内侧深 3.98 米。西北角楼修缮记录另载台明高 1.22 米、檐柱二十根，柱径 0.48 米、高 3.95 米。由城墙顶至正吻顶 16.91 米，宝顶高 1.90 米。这与地面至宝顶的总高是不同量法。","","西、北朝内，设长抱厦。柱径、收分、斗栱数量和宝顶比例参照西北角楼。外檐窗棂、山花和旋子彩画据实拍拟绘。翘角曲线、地坪标高、色泽和门扇开合为推定。","各层内部梁架及竖向连接，本楼逐根柱高与侧脚，各面彩画细部与修缮年代差异。",""],
  25:["西南角楼","楼高 27.50 米。中部方亭每面三间，边长 8.73 米。四面各接一间抱厦，城外侧深 1.60 米、城内侧深 3.98 米。西北角楼修缮记录另载台明高 1.22 米、檐柱二十根，柱径 0.48 米、高 3.95 米。由城墙顶至正吻顶 16.91 米，宝顶高 1.90 米。这与地面至宝顶的总高是不同量法。","","东、北朝内，设长抱厦。柱径、收分、斗栱数量和宝顶比例参照西北角楼。外檐窗棂、山花和旋子彩画据实拍拟绘。翘角曲线、地坪标高、色泽和门扇开合为推定。","各层内部梁架及竖向连接，本楼逐根柱高与侧脚，各面彩画细部与修缮年代差异。",""],
  26:["西北角楼","楼高 27.50 米。中部方亭每面三间，边长 8.73 米。四面各接一间抱厦，城外侧深 1.60 米、城内侧深 3.98 米。西北角楼修缮记录另载台明高 1.22 米、檐柱二十根，柱径 0.48 米、高 3.95 米。由城墙顶至正吻顶 16.91 米，宝顶高 1.90 米。这与地面至宝顶的总高是不同量法。","","东、南朝内，设长抱厦。其余三楼的斗栱数量以此楼为参照。外檐窗棂、山花和旋子彩画据实拍拟绘。翘角曲线、地坪标高、色泽和门扇开合为推定。","各层内部梁架及竖向连接，各柱的实际收分，各面彩画细部与修缮年代差异。",""],
  27:["东北角楼","楼高 27.50 米。中部方亭每面三间，边长 8.73 米。四面各接一间抱厦，城外侧深 1.60 米、城内侧深 3.98 米。西北角楼修缮记录另载台明高 1.22 米、檐柱二十根，柱径 0.48 米、高 3.95 米。由城墙顶至正吻顶 16.91 米，宝顶高 1.90 米。这与地面至宝顶的总高是不同量法。","","西、南朝内，设长抱厦。柱径、收分、斗栱数量和宝顶比例参照西北角楼。外檐窗棂、山花和旋子彩画据实拍拟绘。翘角曲线、地坪标高、色泽和门扇开合为推定。","各层内部梁架及竖向连接，本楼逐根柱高与侧脚，各面彩画细部与修缮年代差异。",""],
  28:["紫禁城城垣","宫城南北 961 米，东西 753 米，墙高 9.90 米。城垣下宽 8.62 米，上宽 6.66 米。","从午门城楼处可见城台上通道和护栏，城道向两侧展开。","墙顶铺装、水位、拐角接合方式和护城河桥的位置。","东西北各段墙顶细部及水下断面。","午门城楼正楼 阙右门"],
  29:["昭德门","位于太和门东侧。","从内金水桥朝北看，门与两侧庑房相接，方向和太和门一致。","两端收分，开间宽度、门钉和踏跺。","背面门板、门轴和廊内彩画。","昭德门 太和门南"],
  30:["贞度门","位于太和门西侧。","门朝南，与东侧昭德门隔太和门相望。","檐深、开间、阶宽及两端墙体。","门背的枢轴、扇面和檐下题记。","贞度门 太和门南"],
  31:["景运门","面向东，五开间，单檐歇山，中央三路设门，门扇在后排金柱之间。","从乾清门朝东可见门的西面。与隆宗门分处横街两端。","柱位与门洞宽、墙身后退距离和门扇角度。","檐下梁架、边间内侧及门内木作。","景运门 乾清门"],
  32:["隆宗门","面向西，形制与景运门相近。五开间，中三间开门，门扇在后檐金柱之间。","与乾清门、景运门分处广场的北、西、东三边。","柱径、梢间墙体、门扇角度和彩画深浅。","匾额细小遗痕和两端开间内部。","隆宗门 乾清门"],
  33:["协和门","东向，五间，进深两间。台明至正脊 11.43 米。台基高 2.62 米，两端慢道各长 17.75 米，广场侧下口宽 29.9 米。","从广场看，近河一边的坡脚外撇。东侧礓磋尽头两侧有石栏、立灯、柳树和列柏。","门道开口、石作分块、反面坡脚宽度、檐廊进深。","门扇背面、庑房室内和被树遮挡的局部。","协和门 协和门东侧 内金水桥"],
  34:["熙和门","西向，面阔五间，进深两间。台基高 2.62 米，前后慢道各长 17.75 米。梢间前后槛窗，侧面开门。断虹桥单拱，长 18.7 米，最宽 9.2 米。","从西侧看，慢道宽而平缓，石栏两侧为柏、柳和低灌木。通向武英门途中，断虹桥两侧有石狮望柱，东岸垂柳，西岸有花丛，桥北古槐有低处分杈、支木与拉索。","坡口宽度、门扇开合、两侧墙窗、廊柱间距及周围树位。桥栏按 2024 年市园林绿化局资料取每侧 10 柱、连幼狮共 34 只。幼狮位置、栏板花纹、古槐位置及树形据图推定。","梢间室内、柱脚、石狮逐尊表情、穿花龙各板细节与逐株树号。桥面可移动的花箱未建。2023 年资料把望柱记为 34 根，与次年记载有出入。","熙和门 熙和门西侧 断虹桥 十八槐"],
  35:["九龙壁","长 29.4 米，壁面由 270 块琉璃塑件组成。","正面九条龙分在五区。前有透雕栏板及须弥座，檐下有琉璃垫栱板。","壁面起伏由授权照片辅助重建，栏板厚度和脊龙的侧面造型为估计值。","背墙局部、琉璃接合深度和遮挡的爪趾。","九龙壁 皇极门"],
  36:["皇极门","券洞三座，三间七楼。","中央券洞开敞、左右关闭。前后两面均起门楼，南面两口铜缸分列门前。","券心高、墙体厚度和门扇转角取自画面比例。","门扇折入后遮挡的背面、门钉实际间距。","皇极门 皇极门内 九龙壁"],
  37:["宁寿门","面阔五间，进深三间。前檐当中三间开敞，后檐设门，梢间设方格风窗。中央丹陛，三出阶，左右各一只鎏金铜狮。","中央门扇闭合，次间门扇内开。两狮坐在三道踏跺之间，鼻额、耳和前爪见较多鎏金，脸颊及胸腹露出铜色。","门扇开启角度、金层磨损范围、风窗格数、狮鬃与颈饰。","铜狮的背面刻款、匾额满文细笔及暗处门枢。","宁寿门 皇极门"],
  38:["慈宁门","面阔五间，进深三间，单檐歇山，三出阶，中设龙凤御路石。朱门设在后檐金柱间，梢间前檐四扇槛窗。匾额有满、蒙、汉三体，汉文为篆书。","敞厅深处正中门扇打开，次间闭合。两座鎏金麒麟的鬃、尾呈火焰状，足分蹄瓣。阶前白石栏有莲蕾形柱头。 门后与宽甬道连通。","五间宽度按正面影像配比。龙凤御路石图案、麒麟残金分布、影壁团花及门额细笔为推绘。","御路石整幅俯视纹样，围栏背面、门扇内侧装饰。","慈宁门 慈宁宫院落 徽音左门 徽音右门"],
  39:["养性殿","面阔三间、进深四间。每间另加方柱，正面分成九间。前接四间卷棚抱厦。三处开门，中四扇，左右各两扇。","方柱之间的宽度有别。西侧多一间，内有朱色隔断。中部玻璃门描金，窗上有格。日晷在东边小石栏内，东边树的主干低处分叉。","抱厦柱距、门窗宽高、御路纹样、树种及枝干走向参考全景估算。","八角藻井、香雪堂、后檐门窗细部及室内壁画。","养性殿前院 养性殿正殿 养性门"],
  40:["长春宫","正面五间，前有廊。明间槅扇风门，裙板有竹纹。两侧槛窗用步步锦支窗。","","铜狮的鬃毛和项饰、台座尺寸、彩画用色。","戏台背面、侧殿和围廊内部。",""],
  41:["武英门","武英殿前门，甬道连通殿前月台。","从门外看，正中三开口，左右梢间各四扇槛窗，门叶在檐柱之内。三路阶陛带栏，中央设雕石，阶下有香炉、铁缸和方灯。","三桥弧线、门前阶宽、开间分配、门扇开合、炉盖纹样和石栏龙头间距。","门背五金、檐下内部构架与小型器物细字。","武英门 武英殿"],
  42:["文华门","文华殿南门，位于协和门以东。","明间及两次间设板门，梢间有槛窗。中间雕石带栏，左右两阶为素边，门外各有一口深色缸与一座方灯。","台高、柱距、两侧门轴、甬路宽度和海棠间距。","檐下梁架、门内小室、缸背铭文。","文华门 文华殿"],
  43:["位育斋","御花园西北，坐北面南。正面五间，黄琉璃瓦硬山顶。明间开门，两次间安支摘窗。","檐下有小横匾。上段窗有朱漆棂条，下段为玻璃，门两侧裙板描金。全景里的商店招牌与历史匾额分悬。","窗格间距、柱高、台明。模型省略现代店招。","室内隔断、后墙构造。","位育斋"],
  44:["天一门","青砖单券门，黄琉璃瓦歇山顶。两扇朱漆门各纵横九路门钉。明代旋花彩画，檐下为绿琉璃仿木椽、枋和斗栱。两侧影壁的盒子和岔角有云鹤。门前两尊铜镀金獬豸，正中一座青铜香炉。","由南看，券洞遮住门扇上角，正面没有悬环。正檐中线对准一枚勾头，院方正照可数二十九枚，间置滴水。匾上两列字分立，蓝底上方有一方小印，朱漆边框上宽下收，卷云收头。影壁中部两鹤穿云，四角另作小鹤。獬豸独角、火焰鬃，四爪分趾，前腿有节甲。炉为双圆檐、双耳、三足，炉窗镂空。自南向北，御路上先是石栏内两柏交枝，再见横路附近的香炉、门前两侧的獬豸、影壁与门。铜炉腹部大卷浪，下有三兽足、承盘、莲瓣与透孔。门内两侧各见一座八方石座。","额心两列笔画、漆框云头、门洞、斗栱、影壁和栏杆按院方照片拟合。獬豸文献尺寸约长 1.30 米、高 1.35 米、宽 0.35 米，宽度暂按躯干取值。爪间距及侧面细部参考多角度照片。两兽共用造型，分开拟绘金层磨蚀。香炉依据正侧轮廓与实景近照拟合，底座背面缺图。以横路及中路的交会处和铺地接缝估计树、炉、兽座相对位置。门外为树池内连理柏，门内为跨路人字柏。门内两座八方石座均以东侧近照为参考。","侧、后檐逐垄数量和滴水纹样，匾额印文、漆膜脱落区域、框背构造、獬豸基座精确尺度、背面刻纹、门砖勾缝、背后门闩、铜炉内腔、背面开孔总数和树木逐株坐标。","天一门 天一门西南三 天一门北 钦安殿"],
  45:["顺贞门","三座随墙琉璃门，每座两扇，每扇九行九列门钉。与延和门、集福门、承光门合围小院。","转向南面，中央门高，两翼门低。三座门嵌在同一堵高墙中。四枚门簪、角花和门前四座石灯可见。从承光门机位能看到小院三道门上的满汉文匾。门南的古柏和相向的铜镀金跪象收在石栏内。象鼻回卷，鞍下有成排垂穗。","转角短墙根据底图拟合。词条称承光门不开启，全景中这座门开着。沙盘选用全景的状态。两翼小匾右列为轮廓示意。","三门门轴和遮蔽面，跪象石座、栏杆的精确尺寸。","顺贞门 承光门 承光门南 承光门东侧铜镀金象 承光门西侧铜镀金象"],
  46:["坤宁门","朝北，三开间。中间安双扇门，两旁值房前为墙，后为方格槛窗，山墙斜接影壁。","正门与坤宁宫后阶相对，北面通御花园。","门旁值房宽、影壁夹角及风窗格数。","值房内外分隔和门扇背面。","坤宁门 坤宁宫"],
  47:["养心门","养心殿院门，位于乾清宫西侧。","正面有四枚六角门簪，两侧花心琉璃墙。门前左右为黑顶灯与石座，鎏金铜狮还要再向前。院内另有一重朱门。","琉璃花叶、灯罩、栏杆、狮座尺寸与金层磨耗。","灯柱石刻、铜狮背面和门框接缝。","养心门 养心殿东配殿 养心殿西配殿"],
  48:["养性门","宁寿宫后区通往养性殿的院门。","门前有双狮。中三间各一对朱门，门钉呈暗铜色，每扇九行九列。上有六角门簪、双语竖额，内院一侧是一道宽阶。","柱距、檐高、三路阶幅、铺首和门框线。门额按同院殿额和养心门的字形补绘。","满文末字、门扇背面、两翼接缝，铜狮背面的装饰。","养性门 养性殿正殿 宁寿宫"],
  49:["澄瑞亭","方亭三间，通面阔约 8 米。南出抱厦，绿瓦黄剪边，亭子建在单券洞石桥上，桥栏用蕉叶纹望柱头。","中间开口宽，两边窄，抱厦两侧开敞，沿石栏设坐凳。亭内金龙井口天花数得纵横各 11 格，中部 5 格见方改作八方藻井。个别方格颜色明显较亮。","各开间宽、桥拱曲率、台阶高、蕉叶纹、双龙造型和彩画笔触均据照片推绘。","水下石构、彩画修缮年代和遮蔽的榫卯。","澄瑞亭 澄瑞亭内 澄瑞亭藻井"],
  50:["浮碧亭","方亭三间，通面阔约 8 米。南接抱厦，石栏中间两级台阶。池壁雕石蟠首出水口，亭内为百花天花和双龙戏珠八方藻井。","红方柱下是石础，两边可见坐凳，隔着后阶能看到摛藻堂。红色井口纵横各 11 格，中央空 5 格见方，周围花卉各异。","桥身起拱、池深、花枝图案和龙纹为补绘。出水口位置与雨天水量为演示。","池水历史引流路径、各格花卉品种与每处纹样。","浮碧亭 浮碧亭内 浮碧亭藻井 摛藻堂"],
  51:["摛藻堂","御花园东北，五开间硬山顶，前出一廊，明间开门，两边次间、梢间装槛窗。","明间四扇门，窗外有独立的红柱，檐下竖匾。下方另悬书店的匾。","窗格与裙板、檐柱直径、门窗开关和堂前的两级踏步。省略现代店招。","西侧通耳房的小门、内檐和书架。","摛藻堂"],
  52:["万春亭","方亭四面出抱厦。下层单昂三踩斗栱，上层单昂五踩斗栱，圆顶用黄琉璃竹节瓦。","隔扇内外两重。两侧扇闭，正中两扇打开，上有三道横格。亭内可数出一圈十二处明窗、二十格团花井板。","上层竖匾、柱距、龟背锦槛墙与隔扇格数参照院方图。","宝瓶细部、窗内的支撑节点和每一块井板的原画。","万春亭 万春亭内 东井亭东侧"],
  53:["千秋亭","千秋亭与万春亭形制相同，方亭四面伸出抱厦，重檐圆攒尖顶。","门口有两重隔扇。槛墙为绿地黄边龟背锦，由方转八角再转圆井，十二处窗，二十格环板。","外檐竖匾、圆顶起翘、门窗和龟背锦依据院方照片推绘。","暗榫及与万春亭逐笔的彩画差异。","千秋亭 千秋亭内 西井亭"],
  54:["御景亭","堆秀山高约 10 米。山顶方亭四柱、四面设隔扇门，绿琉璃瓦黄剪边。山前有岩洞，东西有登道。","山前石栏转角包住山脚，山体上端留出一段围护。东侧小径紧靠池边。","山石孔隙、洞深、山道、两件石狮承盆水法及匾额笔形。","岩洞内石雕蟠龙藻井、亭内宝座和山内暗管。","堆秀山东南"],
  55:["玉翠亭","方亭四柱，三色琉璃瓦棋盘格，五彩百花天花，柱间设坐凳。","匾额用窄红直边框。前面两段低凳，中间留空。","檐口曲线、台明、三色瓦的排次和天花格数。","曾增设门窗的历史阶段与每格花样。","玉翠亭"],
  56:["四神祠","八角亭前接卷棚歇山抱厦，檐下无斗栱，周围出廊，青砖槛墙，廊内有坐凳。","卷棚檐下为三字双文匾，门前两侧是低凳和方柱，面向两边的树池。","八角亭檐宽、槛窗、莲花天花、构件比例和色泽。","靠南墙的砖台、供案、神牌及周围叠石原貌。","四神祠"],
  57:["延晖阁","三开间，黄瓦歇山顶。外观两层，中间有暗层。下层明间六扇门，上层回廊环绕。","","参照院方图片推定廊宽、门窗、匾位和层高。","室内暗层、楼梯和后部栏板。",""],
  58:["绛雪轩","面阔五间，三间卷棚歇山抱厦，楠木本色门窗，玻璃下窗，柱枋饰斑竹纹。","从琼苑东门一侧能看到卷棚山面和散水。廊柱与枋色浅，窗棂呈木色。","抱厦出挑、福寿纹支窗、琉璃花坛、山石和花木。","花坛西番莲与行龙逐砖图案，室内装修。","琼苑东门"],
  59:["养性斋","西向东开门，两层。正面七间，两端各接三间。前出月台，上层有廊。","自琼苑西门向北看，斋前古树、花木与大块叠石隔开直路。","依院方图片推定转角屋面衔接、上层廊宽、木窗、月台和叠石。","楼内各匾现存状态、两翼室内格局。","琼苑西门"],
  60:["凝香亭","方亭四柱，三色琉璃瓦棋盘格，五彩百花天花，柱间设坐凳。","","主要构造参照院方记载与玉翠亭照片。竹丛的位置和三色瓦的格次为推定。","匾额、天花具体纹样及与玉翠亭不同的细部。",""],
  61:["东井亭","故宫博物院记面阔 1.94 米。四根朱柱通过四道转角桁与四道悬挑桁支撑八角盝顶。四对合角吻，苏式花草彩画，覆莲柱础。","井口周边用矮石栏围合，井盖在亭心，柱后可见树木、竹篱和道路。","以 1.94 米布置相邻柱轴。按东井亭东侧视点校核朝向，根据照片比例估算亭高、挑檐、瓦垄与井栏尺寸。","屋面合角吻细节、梁内榫卯、井深、盖板下的状态。","东井亭东侧"],
  62:["西井亭","故宫博物院记面阔 1.94 米。上部为八角盝顶，柱间有白石栏，亭中有横木和滑轮。海墁斑竹彩画，井台有泄水沟。","西亭邻近千秋亭。矮栏在朱柱之外，栏板上半部透空。","西亭的色彩、斑点、枋梁、滑轮和支架据图文估算。两座井亭的路面标高与位置参照公开地图和实景推定。","滑轮是否仍在原位、近年修缮后的局部变化、井内未开放区域。","西井亭"]
}
const extra={
 10:[['摄影 · 后檐望柱排列的参考','https://weibo.com/2/detail/5352216551754635'],['摄影 · 栏板、柱头与檐下','https://k.sina.cn/article_7020834056_p1a2796d08001014nd6.html'],['钦安殿 · 栏板与月台','https://www.dpm.org.cn/explore/building/236494.html'],['《钦安殿综述》图三 · 六龙丹陛','https://www.dpm.org.cn/Uploads/File/2020/02/18/u5e4bb67fc7439.pdf#page=9'],['院刊图二 · 平面','https://www.dpm.org.cn/Uploads/File/2018/06/04/u5b1521c1583e4.pdf#page=2'],['表二、三 · 上下柱网','https://www.dpm.org.cn/Uploads/File/2018/06/04/u5b1521c1583e4.pdf#page=4'],['表八 · 高度','https://www.dpm.org.cn/Uploads/File/2018/06/04/u5b1521c1583e4.pdf#page=12'],['《故宫学刊》御花园古柏 · 第 76 页','https://www.dpm.org.cn/Uploads/File/2024/07/22/u669dd30a7f61c.pdf#page=16'],['北京市古树平台 · 天一门内人字柏','https://www.bjgswh.com/node/13'],['故宫博物院 · 御园赏幽，门内异名','https://www.dpm.org.cn/classify_detail/253198.html'],['道光二十年钦安殿陈设档 · 殿外方炉','https://www.dpm.org.cn/ancient/archive/153034.html']],
 61:[['《御花园井亭》','https://www.dpm.org.cn/building/talk/223440.html']],
 62:[['《御花园井亭》','https://www.dpm.org.cn/building/talk/223440.html']],
 54:[['堆秀山与登道','https://www.dpm.org.cn/explore/building/236429.html'],['石狮承盆喷泉图与说明','https://yllhj.beijing.gov.cn/ztxx/lhysh/sh/202308/t20230814_3221918.shtml']],
 23:[['前星门、诚肃门与景运门方位','https://www.dpm.org.cn/explore/building/236570.html'],['《皇朝文献通考》奉先殿','https://www.shidianguji.com/book/SK1151/chapter/1leqtdksmepsa']],
 34:[['断虹桥尺寸与石狮近照','https://www.dpm.org.cn/explore/building/236575.html'],['断虹桥与十八槐','https://www.dpm.org.cn/announce_detail/225334.html'],['古树文化平台 · 紫禁十八槐','https://www.bjgswh.com/node/6'],['栏板、望柱与石狮数量','https://yllhj.beijing.gov.cn/ztxx/lhysh/sh/202408/t20240808_3769866.shtml'],['东侧第四狮姿态','https://yllhj.beijing.gov.cn/ztxx/lhysh/sh/202309/t20230906_3252728.shtml']],
 18:[['《文汇报》文渊阁轴线与西端楼梯间','https://www.whb.cn/zhuzhan/kandian/20170315/86561.html'],['文渊阁的歇山顶与七阁比较','https://m.thepaper.cn/newsDetail_forward_9894528']],
 16:[['武英殿修缮工程','https://www.dpm.org.cn/Uploads/pdf/6221/T00036_00.pdf']],
 ...Object.fromEntries([24,25,26,27].map(id=>[id, [
   ['西北角楼尺度与檐柱','https://www.dpm.org.cn/Uploads/pdf/1520/T00093_00.pdf'],
   ['上下檐斗栱','https://www.dpm.org.cn/Uploads/pdf/1520/T00094_00.pdf'],
   ['正吻与梁架','https://www.dpm.org.cn/Uploads/pdf/1520/T00095_00.pdf'],
   ['宝顶与彩画','https://www.dpm.org.cn/Uploads/pdf/1520/T00096_00.pdf']
 ]])) ,
 3:[['现存太和殿尺寸','https://www.dpm.org.cn/journal/247037.html'],['匾联复原记录','https://www.dpm.org.cn/show/226011.html'],['金柱与座屏','CREDITS.html#gold']],
 0:[['南北立面与掖门','https://www.dpm.org.cn/Uploads/File/2020/10/23/u5f9254d1598ec.pdf#page=12'],['掖门与门钉','https://www.dpm.org.cn/Uploads/File/2020/10/23/u5f9254d1598ec.pdf#page=13'],['五门平面图','https://www.dpm.org.cn/Uploads/File/2020/10/23/u5f9254d1598ec.pdf#page=19'],['掖门通道','https://news.bjd.com.cn/2023/08/24/10540986.shtml']],
 12:[['侧面与内檐研究','https://www.dpm.org.cn/research_talk/252196.html'],['门钉正面照片','https://www.dpm.org.cn/Uploads/File/2020/10/23/u5f9254d1598ec.pdf#page=26']],
 11:[['柱脚与柱头实测','https://www.dpm.org.cn/Uploads/File/2018/06/05/u5b164a2ba5129.pdf#page=4'],['郭沫若题字','https://www.dpm.org.cn/classify_detail/157426.html']],
 13:[['城门门钉','https://www.dpm.org.cn/explore/building/236502.html']],
 21:[['月台陈设存佚','https://www.dpm.org.cn/show/225714.html'],['座屏和明间柱','CREDITS.html#huangji']],
 39:[['院方刊物正面照片','https://www.dpm.org.cn/Uploads/File/pdf/ec/82/7c/ec827cf20bcf39c1450442df5cae7ef0.pdf']],
 44:[['故宫古树名木 · 人字柏','https://young.dpm.org.cn/info/998'],['古树文化智慧化平台 · 门外连理柏','https://www.bjgswh.com/node/11'],['旧照 · 柏树后方的香炉和券门','https://commons.wikimedia.org/wiki/File:China-beijing-forbidden-city-P1000231.jpg'],['青铜炉外形近照','https://www.encirclephotos.com/image/incense-burner-at-forbidden-city-in-beijing-china/'],['周乾 · 天一门獬豸','https://m.fx361.com/news/2018/1023/4391576.html'],['天一门左右獬豸的多角度实照','https://mp.visitbeijing.com.cn/a1/4Paz5krDi5A']],
 45:[['周乾 · 铜象尺寸与装束','https://epaper.gmw.cn/gmrb/html/2019-03/16/nw.D110000gmrb_20190316_1-10.htm'],['承光门条目','https://www.dpm.org.cn/lemmas/245113.html']],
 35:[['壁面近照与浮雕工艺','CREDITS.html#dragons']]
}
const seen=new Set(),catalog=Object.keys(notes)
assert.equal(places.length,catalog.length)
let total=0
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(value,url,major=false)=>'<a'+(major?' class="open"':'')+' href="'+html(url)+'">'+html(value)+'</a>'
const card=(p)=>{
 const [name,published,visual,fit,unknown,angles]=notes[p.id]
 assert.equal(p.name,name)
 assert(published&&fit&&unknown)
 const refs=angles?angles.split(' '):[]
 if(refs.length)total++
 assert.equal(Boolean(visual),refs.length>0)
 assert.equal(new Set(refs).size,refs.length)
 const links=refs.map(k=>{
   assert.ok(panoUrl(k),'missing panorama '+k)
   seen.add(k)
   return link(k+' ↗',panoUrl(k))
 })
 const photoRefs=elevations[p.id]||[]
 const photoLinks=photoRefs.map(key=>{
   assert.ok(photographs[key])
   return link(key+' ↗',photographs[key])
 })
 const docs=[['故宫博物院 · 建筑资料',sourceLink(p)],...(extra[p.id]||[])].map(a=>link(...a))
 const number=(p.id+1).toString().padStart(2,'0')
 const parts=[['院方记录',published],['全景可见',visual||(photoRefs.length?'本条对照下列实拍照片。尚未找到这座建筑的专属全景。':'尚未按独立机位复核，暂按图文资料登记。')],['沙盘推定',fit],['仍待核实',unknown]]
 return '<article id="'+p.slug+'" data-place="'+(refs.length?'view':'text')+'"><header><span class="n">'+number+'</span><div><small>'+html(p.zone)+'</small><h2>'+name+'</h2></div>'+link('进入沙盘','./#'+p.slug,true)+'</header><dl>'+
  parts.map(([title,info])=>'<dt>'+title+'</dt><dd>'+html(info)+'</dd>').join('')+
  '</dl>'+(links.length?'<div class="pano"><span>实景机位</span>'+links.join('')+'</div>':'')+(photoLinks.length?'<div class="pano"><span>实拍照片</span>'+photoLinks.join('')+'</div>':'')+'<footer>'+docs.join('')+'</footer></article>'
}
const body=places.map(card).join('\n')
assert.deepEqual(seen,new Set(Object.keys(panorama)))
const page=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>建筑核对录 · 紫禁城</title><link rel="icon" href="seal.svg">
<style>
*{box-sizing:border-box}
:root{--paper:#f7f3e9;--ink:#292823;--clay:#8a301f;--ash:#6a5d4c;--rule:#c9b998;--serif:"Songti SC","Noto Serif CJK SC",STSong,serif}
body{margin:0 auto;padding:0 5% 84px;background:var(--paper);color:var(--ink);font:16px/1.75 -apple-system,BlinkMacSystemFont,"Microsoft YaHei",sans-serif;max-width:995px}
a{color:var(--clay);text-decoration-thickness:1px;text-underline-offset:5px}
nav{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;border-bottom:1px solid var(--rule);padding:1.2em 0;font-size:15px}
nav a:first-child{font-family:var(--serif);font-size:20px;letter-spacing:.13em;text-decoration:none}
.intro{margin:2.1em auto 1.26em}h1,h2{font-family:var(--serif);font-weight:600;line-height:1.33;letter-spacing:.09em;margin:0}h1{font-size:clamp(30px,6vw,44px)}
.intro p{margin:.86em 0 .55em;max-width:43em;color:var(--ash)}strong{color:var(--clay)}.toc{display:flex;flex-wrap:wrap;gap:0 18px;padding-bottom:14px;font-size:15px}
.toc a{padding:5px 0}form{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 0;background:var(--paper);border-bottom:2px solid var(--clay)}
input,select,button{font:inherit;background:transparent;color:inherit;min-height:44px;border-radius:4px;border:1px solid var(--rule);padding:5px 12px}button{cursor:pointer}
input{flex:2 1 14em;max-width:100%;min-width:0;background:#fffdf7}select{flex:1}output{font-variant-numeric:tabular-nums;font-size:14px;color:var(--ash);margin-left:auto}
article{padding:2.2em 0 1.55em;border-bottom:1px solid var(--rule);scroll-margin-top:10px}article:target{border-top:3px solid var(--clay)}
article:target h2,h1,.n{color:var(--clay)}header{display:flex;align-items:center;gap:15px}.n{font:23px/1 var(--serif);font-variant-numeric:tabular-nums;border-right:1px solid var(--rule);padding:10px 15px 10px 0}
h2{font-size:clamp(22px,4vw,30px)}small{color:var(--ash);font-size:14px}.open{margin-left:auto;display:block;text-decoration:none;line-height:1.35;white-space:nowrap;background:var(--clay);padding:12px 15px;color:#fffcee;border-radius:4px;font-size:15px}
dl{display:grid;grid-template-columns:5.48em 1fr;margin:1.18em 0 .95em;gap:.53em 0}dt{color:var(--ash);font-weight:600}dd{margin:0}
.pano,footer{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 18px;font-size:15px}
.pano{padding-top:6px;border-top:1px dotted var(--rule)}.pano span{color:var(--ash);font-size:14px}.pano a,footer a{padding:7px 0}footer a{color:#315450}
#up{display:inline-block;padding:16px 0}.end{color:var(--ash);font-size:14px}
:focus-visible{outline:2px solid var(--clay);outline-offset:3px}
@media(max-width:600px){
body{padding:0 5% 36px}.intro{margin-top:1.52em}.intro p{font-size:15px}.toc{font-size:14px}input{flex-basis:100%}article{padding-top:1.6em}.n{font-size:18px;padding-right:10px}header{gap:10px}dl{grid-template-columns:4.9em 1fr;font-size:15px}.open{font-size:14px;padding:11px 10px}form{gap:7px}
}
@media(max-width:360px){.n{display:none}}
@media print{nav,form,.toc,.open,#up{display:none}article{break-inside:avoid}}
</style></head><body>
<nav id="top"><a href="./">紫禁城 · 中轴入画</a><a href="CREDITS.html">图像与许可</a></nav>
<section class="intro"><h1>建筑核对录</h1><p>沙盘收录 <strong>${places.length}</strong> 处，其中 <strong>${total}</strong> 处已从全景逐项比对部分外观或陈设。下方共有 <strong>${seen.size}</strong> 个故宫博物院实景机位，包含从相邻建筑回望的角度。</p>
<p>院方记录列出文献中的形制和数字。实景能帮助判断前后、遮挡和朝向。沙盘中的位置、材质及纹饰仍有推定，不能作为测绘图使用。全景仅作对照，陈设和门扇开闭可能随拍摄时间变化。</p></section>
<div class="toc">${[0,3,5,19,20,21,35,37].map(i=>link(places[i].name,'#'+places[i].slug)).join('')}</div>
<form role="search" hidden id="filter"><input type="search" id="search" aria-label="按地点或构件筛选" placeholder="查建筑、门海、金柱、匾额…"><select id="state" aria-label="核对方式"><option value="all">全部地点</option><option value="view">有全景对照</option><option value="text">待对照全景</option></select><button type="reset">清除</button><output aria-live="polite" id="count"></output></form>
<main>${body}</main>
<p id="none" hidden>没有符合条件的记录。可试试“铜狮”或改选全部地点。</p>
<a id="up" href="#top">返回索引 ↑</a>
<p class="end">独立制作的三维示意沙盘 · 参考资料来自故宫博物院及文中所列作者。<a href="CREDITS.html">查看来源</a></p>
<script>
const $=id=>document.getElementById(id),list=[...document.querySelectorAll('article')]
const search=()=>{const k=$('search').value.trim().split(/\\s+/),v=$('state').value
 let n=0
 for(const a of list){
  a.hidden=(v!=='all'&&v!==a.dataset.place)||!k.every(u=>a.textContent.includes(u))
  if(!a.hidden)n++
 }
 $('none').hidden=n>0;$('count').value=n+' / '+list.length
}
$('filter').hidden=false
$('filter').addEventListener('input',search)
$('filter').addEventListener('submit',e=>{e.preventDefault();document.querySelector('article:not([hidden])')?.scrollIntoView()})
$('filter').addEventListener('reset',()=>{$('search').value='';$('state').value='all';search()})
for(const a of document.querySelectorAll('.toc a'))a.onclick=()=>{$('filter').reset();search()}
window.addEventListener('hashchange',()=>{const a=$(location.hash.slice(1));if(a?.hidden){$('filter').reset();search();a.scrollIntoView()}})
search()
</script></body></html>\n`
const output=new URL('survey.html',root)
if(process.argv.includes('--check'))assert.equal(readFileSync(output,'utf8'),page,'Update survey.html using node tools/survey.mjs')
else writeFileSync(output,page)
console.log(places.length+' stations | '+total+' with panorama references | '+seen.size+' panoramas')
