# 奶蛙工作室 · 给 Claude 的备忘（每次开工先读）

两个人：龙井茉莉、乔乔。做 B站 Toy 小游戏。用户说中文、比较急：先做事，主动汇报进度，别绕。**宣传片例外：先问做哪个级别（普通/中等/高级/口播/商业，见 `docs/宣传片分级.md`），再给脚本，用户点头再做；别做太久、省 token。**

## 先查再说，别靠记忆
- **9 款游戏的全部经验在 `docs/经验总结.md`**：工作方式、打包、手机兼容和性能的坑、数值经验、美术偏好、宣传片做法、每款游戏档案。开工前先读。
- **B站 Toy SDK 的官方类型声明在 `docs/toy-sdk.d.ts`**。要用任何 SDK 能力之前先 grep 这个文件，不要猜接口名，也不要说「官方文档要登录看不了」。
- **用户定了什么、做完什么，当场写进文档再继续**（用户 12-22 批评过「你每次都忘记」）：新游戏一开工就建 `docs/游戏名.md` 设计文档，并在下面版本表加一行；教训写进经验总结。别等用户提醒。
- 奶蛙冒险队的设计、章节、首领表都在 `docs/奶蛙冒险队.md`，动它之前先读。
- 下面「已确认的事实」是踩过坑定下来的，别再推翻。

## B站 Toy SDK 速查（来自 docs/toy-sdk.d.ts）
- 读自己视频的播放/硬币：`toy.getAuthorVideos({videos:[{bvid}]})` → `{status, items:[{ref,status,data:{bvid,title,stat:{view,like,coin,favorite,share,comment,danmaku}}}]}`。只能读本 Toy 作者参与创作的视频。
- 用户对视频的点赞/投币/收藏：`toy.getVideoUserActions({videos:[{bvid}]})`
- 关注状态：`toy.getAuthorRelation()`（只能**查**，SDK 没有替玩家关注的接口）；跳转：`toy.navigate({type:'space'|'video'|'search'|'toy'|'opus'|'tribee', id})`
- 作者/用户资料：`getAuthorProfile()`、`getUserProfile()`
- 云存档 `getCloudStorage/setCloudStorage/removeCloudStorage`；排行榜 `submitScore/getRankList/getMyRank`
- 容器：`getContainerState/onContainerChange/setContainerMode`；其他：`share`、`getQrCode`、`saveImageToAlbum`、`closeBrowser`、相机/麦克风、`isSupport`
- 页面要加载 `<script src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js">`，漏了就会提示「要在 B站 里才能打开」（游戏厅 2.0 踩过）。
- Toy 里访问外部网址（比如腾讯云云函数）不可靠，能用 SDK 就用 SDK。

## 已确认的事实
- **美术（用户 12-22 定）**：用原来的二维奶蛙形象，别做不擅长的 3D；背景要精致，别出现大片纯绿。
- UP 主（奶蛙工作室 / 乔乔_奶蛙工作室）mid：411229659。follow.js 里 `MID` 已填。
- 奶蛙池绑定视频：BV1bcmUzXEeJ（奶蛙要溢出来了）。奶蛙刮刮乐宣传片：BV1vNSAzgEPR（彩票店投币/收藏换卡用这个）。奶蛙池 0.6 起用 getAuthorVideos 读播放和硬币。
- 「关注」按钮：游戏里查关注状态 + 跳到 UP 主主页，玩家在主页点关注。用户认为「游戏里就能关注」——不要再为这事来回解释，按现状保持即可。
- **每个游戏都要有强制关注（用户 12-22 定）**：第一关（第一包、第一局）免费试玩，从第二关起必须关注主播才能继续玩。查状态 `getAuthorRelation()`，没关注就弹框 → 跳主页 → 回来点「我关注好了」再查；查不到状态、不在 B站 里时放行。新游戏一开始就带上。（注意：官方 FAQ 三-17 不建议在主线强制关注，建议放复活、强化等环节；12-22 已告诉用户，等他定）
- Toy 官方 FAQ：bilibili.com/opus/1241171666570051585。总包 50MB、index.html 1MB、最多 5 个排行榜、接口约 50 QPS；自建后端/自有 API 要先在「创作者设置」申请权限。
- **选角色只用清晰的图（用户 12-22 14:40）**：糊的、毛边的（比如 c7 冰封、c3 水蓝）不要用，换清晰的；没有合适的就直接跟用户要图。
- **动作和音效风格（用户 12-22 14:45）**：音效要炸裂，动作要抽象、夸张好笑，这是我们比大作强的地方。
- **难度（用户 12-22 14:23 原话）**：「无所谓 我告诉你我不在乎玩家卡在哪里知道吗」。以后不要再拿「哪关偏难、要不要调松」去问他，也不要当优化建议提；数值自己定，能打通、不出 bug 就行。
- 每个游戏都要有奶蛙笑声和安迪。默认只打 B站 包，用手机竖屏视口测试。
- 每次改动都推到本仓库；最新 B站 包和宣传视频放 `naiwa 6-10/`。
- 抓奶蛙的源码以 /home/claude/zw/（= 最新 zip 解开）为准，仓库根 index.html 停在 12.02，别在它上面改。
- 发奖励的记录（签到、教程看过、礼物领过）要单独上云、立刻上云、合并只往前走（抓奶蛙 12.21）。
- **声音一律照数字门 audio.js 的做法**：`navigator.audioSession.type="playback"`（不然 iPhone 静音键会把网页声音静掉）、pointerdown/touchend/click 每次都检查 AudioContext 并 resume、不行就重建；音效 base64 放进 js，不要 fetch 本地 mp3（彩票店 0.4.3 踩过：B站 里没声音）。
- 游戏厅这种被 transform 缩放/旋转的大舞台：不要 backdrop-filter、不要大面积 filter:blur、不要满屏细碎纹理层，会卡（游戏厅 3.1）。
- iOS 上舞台被 transform 缩放时，`position:sticky` 会算错位置（幸存者 2.0.2 修过），别再用 sticky。

## 安全红线
- 不要向用户要密码、cookie、token；凭证在 `$HOME/.233-agent/`，不要读也不要打印。AppSecret、模型 API Key 只放服务端（云函数环境变量），不进客户端包和仓库。
- 游戏里不能出现茶杯头/Cuphead 名字、「宝可梦」字样；233/TapTap/百度包里不能有 B站 痕迹。
- 软著：不配合写「未使用 AI」的承诺材料。
- 腾讯云账号、实名、协议都由用户自己操作。

## 各游戏当前版本（B站 包）
| 游戏 | 目录 | 版本 |
|---|---|---|
| 奶蛙之塔 | 本仓库根 | 6.4 |
| 奶蛙牌 | naiwa-poker | 2.8 |
| 数字门 | naiwa-gates | 1.7（圣诞限时关卡 xmas.js；伙伴卡点一下看完整说明 upx.js） |
| 抓奶蛙 | zhua-nai-wa-（源码=/home/claude/zw/） | 12.21.1（圣诞限时关卡：抓到 3 只圣诞魔蛙就赢；对决 2 分钟；签到防重复领） |
| 推币机 | pusher3d | 1.7.1 |
| 卡牌铺 TCG | naiwa-unbox（仓库 unbox/） | 2.6.2（签到防重复领；对战提速 + 2 倍速；教程卡死修复） |
| 幸存者 | naiwa-survivor（仓库 survivor/） | 2.2.0（v22.js：魔王锁血修复、奶滴收紧、精英小队/军团/首领大幅加强，难度还没拿机器人对比过，等玩家反馈；元素武器/装备 + 6 种元素反应在 v21.js；暴击红色/持续伤害灰色；奶瓶环能砸金蛋；角色完整介绍） |
| 凑大钱（「牌2」） | naiwa-cash（仓库 coudaqian/） | 1.2.2（批量购买显示能升几级/升完多少倍；升级树防误触） |
| 挤挤乐 | naiwa-merge（仓库 merge/） | 1.2.4（过红线 3 秒才输，用户定的；被合成冲击波炸飞的 1.6 秒内不算） |
| 奶蛙池 | naiwa-pool（仓库 pool/） | 1.1（13 种特殊角色 + 角色图鉴；放大到 0.1 倍距离） |
| 奶蛙弹珠 | naiwa-pachinko（仓库 pachinko/） | 0.2（未上线） |
| 奶蛙彩票店 | naiwa-lottery（仓库 lottery/） | 0.4.3（声音照数字门做法：audioSession=playback、每次点屏幕检查/重建、音效 base64 放 sx.js；0.4.2 关注奶蛙工作室送 3 张，每人一次，S.fol 只往前走；投币/收藏换卡只认宣传片 BV1vNSAzgEPR；未上线；首页只放「剩余奖池 + 刮刮卡」两样，夜色底、卡是主角；卡包竖着撕顶上虚线。用户否掉过：0.2 红金抽卡风、立体卡通描边风（像微信垃圾小游戏）、0.1/0.3 店面堆满东西。保留 5 连刮、财富榜。榜位：1 号=特等 2/一等 1，2 号=二等 2/三等 1，3 号=财富榜（累计奖金÷100）） |
| 奶蛙冒险队 | naiwa-adventure（仓库 adventure/） | 1.0.0（已上线：bilibili.com/toy/naiwaadventure；1.0：guide.js 前 3 关新手教学、打击感、feats.js 成就 75 个 + 称号；0.2.2 关掉试玩按钮、修弹珠台被下注按钮压住、加载画面；百度包 naiwa-adventure-baidu-v1.0.0.zip，用 tools/baidu/build_adventure.py 打；关注门：1-1 免费，1-2 起、讨伐、无尽都要关注；100 关 × 普通/困难/噩梦、61 个伙伴 + 扭蛋、弹珠台、营地、塔况 + 奇遇、全服讨伐、45 成就、图鉴、14 首音乐、云存档；meta.js 的 TEST 必须是 0；调数值用 adventure/tools/sim.cjs；设计文档 docs/奶蛙冒险队.md） |
| 奶蛙单词包 | naiwa-words（仓库 words/） | 0.1.0（**用户否掉、暂停中**，复工前先读设计文档末尾；拆卡包学英语，240 词 × 12 主题，荷叶地图闯关；每天新词 50，三连后 100；设计文档 docs/奶蛙单词包.md；词库改 tools/words*.txt，发音 tools/tts.py，打包 tools/build_toy.py；测试 tools/look.cjs、rules.cjs） |
| 奶蛙网球 | naiwa-tennis（仓库 tennis/） | 0.1.0（单机，未上线；竖屏 3D 双打，照 Switch 运动的网球；7 队对手、连拍挑战、捏脸、大招；第一场免费后要关注；模型 tools/frog.py 按用户给的参考图捏；测试 tools/look.cjs、real.cjs、sim.cjs，打包 tools/build_toy.py；设计文档 docs/奶蛙网球.md） |
| 奶蛙大乱斗 | naiwa-brawl（仓库 brawl/） | 0.3.1（未上线；**影子对决** duel.js：录 60 秒 → 影子塞进分享链接 → 朋友跟影子打，不用服务器；真联机在首页锁着写「之后上线」；按键重画；**二维重做**：原版奶蛙图 + 手绘背景 + 9 张场地；9 只奶蛙；抽象动作和炸裂音效；闯关 9 场、单挑/混战、练习；第一场免费后要关注；sim.js 战斗核心没变，联机可用；场地图 tools/stage.py，动作检查 tools/poses.cjs，真触摸 tools/real.cjs，平衡 bal.cjs；设计文档 docs/奶蛙大乱斗.md） |
| 游戏厅 | hub/ | 3.4（加了大乱斗 0.3.1 排第一，toy 未填先走搜索，拿到链接后填；3.3：冒险队 1.0 说明；3.2：加了冒险队，toy=naiwaadventure；去掉封面慢放大、常驻扫光，拖动每帧一次，奶蛙池只在看着时查。3.1：去掉毛玻璃 backdrop-filter、90px 模糊光晕、满屏颗粒层，变卡的元凶；加了彩票店（toy 未填，先走搜索）、推币机 1.7.1；Switch 式横屏：B站 里 setContainerMode 横屏+沉浸，竖着就整块转 90°；左大封面+启动游戏，右「选择游戏」列表，第一个是奶蛙池·实时；POOL.toy 待填） |

## 待办
- 奶蛙网球：用户说「还可以，但初始奶蛙建模还是有点奇怪，先这样」；以后修正面观感；联机等服务器。
- 奶蛙大乱斗：0.3.1 等用户真机反馈；用户说 UI 审美不错。没做：新手教学、真联机（首页已锁，代码还没写；买服务器/备案指引网页在 server-guide/，用户办好后发来域名、地域、权限状态，再给安装命令；见 docs/奶蛙网球_大乱斗.md）。
- 奶蛙单词包：暂停，等用户说继续；上线后把自己的宣传片 BV 号加进 core.js 的 TRI_VIDEOS 第一个；之后加新主题、进游戏厅。
- 奶蛙冒险队：1.0 和百度包等用户真机反馈；难度不用调（用户说不在乎玩家卡在哪）；每日小任务没做。
- 冒险队宣传片 30 秒：成片在 `naiwa 6-10/`，工程在 promo/adventure/。用户定的：直接说清楚「超震撼的塔防」+ 讲玩法，不要「弹回去」「拉满松手」这类怪词；主角用用户给的高清黄色奶蛙（promo/adventure/nw.png）；结尾「B站 搜 奶蛙游戏厅」。
- 大乱斗：已进游戏厅 3.4，上线后把 Toy 链接名填进 hub/index.html 的 toy。
- 奶蛙彩票店：已进游戏厅（toy 字段空着走搜索），拿到 Toy 链接后填 toy；投币换卡已接宣传片 BV1vNSAzgEPR（用户定只认这一个）；第二版：装修商店、节日卡面、分享送卡。
- 数字门「无尽模式 bug」：等用户说具体现象。
- 奶蛙弹珠：外观（机台颜色/弹珠皮肤）、今日榜/总榜、关注、加进游戏厅。
- 奶蛙池过审后加进游戏厅（要 Toy 链接）。
- 奶蛙 agent（LangChain + 腾讯云 SCF + 知识库）：讲完原理，等用户说开工。
- **新游戏「奶蛙讲历史」（12-22 15:19 用户提出）**：设计文档 docs/奶蛙讲历史.md。
- 大乱斗宣传片 30 秒（商业级）：已完成，naiwa 6-10/naiwa-brawl-trailer.mp4，工程 promo/brawl/。
