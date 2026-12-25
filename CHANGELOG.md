# 好物完整更新日志

## 近期修订（2026-12-25）

- **物品状态枚举调整**：原「已用」更名为「已退役」；新增「退货」「丢弃」两种状态。状态选项现为 全新 / 使用 / 已退役 / 退货 / 丢弃；卡片标签配色：全新绿、使用蓝、已退役灰、退货橙、丢弃红。存量 52 条「已用」条目已批量迁移为「已退役」。

## 近期修订（2026-12-23）

- **标签反向陈列（排除 NOT）**：标签支持三态循环——未选 → 包含（蓝，✓，陈列带此标签的物品）→ 排除（红，⊘，反向陈列**不带此标签**的物品）→ 取消；即在选中标签后可切到“不含该标签”的视角。侧边标签云与卡片上的标签点击行为一致；筛选栏回显区分蓝色「标签：」与红色「排除：」，点 ✕ 可单独清除；清除筛选 / 回首页同时清空包含与排除。

## 近期修订（2026-12-18）

- **搜索框聚焦后光标可见**：输入框文字为透明（由倒影层显示分色文字），插入光标原先跟随文字变透明；单独设置 `caret-color` 为主题蓝，点击搜索框后可看到闪烁光标。
- **修复搜索框清除按钮点不动**：输入框层级铺满搜索框、压住右侧 ✕ 按钮，导致点击落不到按钮上；为清除按钮提升层级后可正常点击清空。
- **退出批量管理时清空表单**：关闭批量修改面板（退出或登出）后，品牌、追加标签输入框，品牌 / 标签 / 分类 / 评级 / 状态勾选，分类与状态下拉，以及星级选择全部复位，不再保留上一次输入的内容。
- **标签多选改为交集（AND）**：勾选多个标签后，物品须同时带上全部已选标签才列出；此前为任一命中（OR）。
- **新增「已删除物品」特殊分类**：删除物品改为软删除，先进入该分类，默认不进分类栏、不出现在正常列表；搜索框整词输入中文 `已删除` 才暴露。视图内提供 ♻️ 恢复与 🗑 彻底删除；二次删除才写 `deleted` 墓碑并移出本机。
- **新增「隐藏」特殊分类**：物品可通过卡片 👁、编辑弹窗「隐藏此物品」勾选，或批量面板「👁 隐藏所选」进入；默认列表不可见，整词搜索 `隐藏` 才暴露，♻️ 恢复回正常收藏。
- **状态随条目同步**：`trashed` / `hidden` 作为条目字段写入 `items.json`，跨设备一致；仅彻底删除走云端墓碑。导入备份视为恢复，自动清除删除 / 隐藏标记。
- **统计与侧栏排除**：标签云、星级统计、分类计数与卡片流均排除已删除 / 隐藏物品；特殊视图有独立空态提示与可清除筛选 chip。

## V1.1（2026-12-10）

- **新增订单截图识别**：在「添加收藏 / 物品修改」里增加独立的「订单截图」区域（`#slotOrder`）。点一下区域即进入粘贴模式，也可点「选择订单截图」从相册或文件里挑图；截图只参与识别，不会成为商品图或封面。
- **解析规则**：来源按「淘宝 / 天猫 / 京东」判定；价格优先取「实付款 / 合计 / 付款金额」，取不到才退化为任意带 ¥ 的金额；日期优先「下单时间 / 创建时间 / 付款时间 / 成交时间」；订单号优先「订单号：」后的串，退化为 18–20 位纯数字；店铺取以「店 / 工作室」结尾的短行；规格取「颜色分类 / 尺码 / 型号」行。
- **首轮实测后的三处修正**：① OCR 输出把中文按字切开（「珠光 满 天 星」），解析前先把汉字之间的空格合并，标题与店铺名才判得准；② 价格改为实付优先，此前会误取单价（模拟订单 ¥7.88 单价、实付 ¥15.76，首版填了 7.88）；③ 标题改为跨行拼接，此前只取最长一行导致标题缺前半段。
- **实测结果**：1080×1500 模拟淘宝订单截图，识别 202 字，填入标题「沉墨纸品明信片来图定制打印珠光满天星卡片镭射汤金印刷 diy 定做」、价格 15.76、日期 2024-07-09、来源淘宝、备注「店铺：沉墨纸品工作室；订单号 3962197334666835906」。
- **写入规则**：只填空字段，已有内容不覆盖；订单号、店铺、规格写入备注且保留原有评语。
- **已知局限**：字形相近的字会被认错（如「烫金」认成「汤金」），中文标题可能夹带空格，保存前必须人工核对。手机端首次识别需等待中文语言包下载。
- **配套**：页面版本徽标升为 V1.1 · 2026-12-10；README 版本段、`VERSION`、使用说明 7.4 节同步更新。

### 同日修订：商品页 + 订单页两张图一起用

- **商品页也参与识别**：长宽比 ≥1.55 的手机整屏截图判定为商品页截图，自动裁出主图当封面（取 11%–37.5% 高度、4:3 居中，状态栏和底部按钮都切掉），并对整图 OCR 取标题与规格。
- **新增 `parseProductText`**：商品页标题不在「最长行」这条路上（最长的往往是「续费享音视频年卡」这类 UI 噪音），改为先定位「店铺优惠后 / 已售 / 券满 / 平台红包」锚点，再取其后两行拼成标题；标题尾部被 OCR 串进来的孤字（例如「送礼」认成「曾」）会清掉。
- **金额解析重写为 `pickAmount`**：实付价 > 自动扣款 > 实付款（>0）> 合计 > 任意 ¥ 金额，并过滤「¥4.5 起」这类起价；实付价前面的 ¥ 常被 OCR 认成 Y，正则一并兼容。
- **规格补充包装识别**：除「规格/颜色/尺码」开头的行，还认 `【1个】【2件】` 这类写法，兼容半角 `[ ]`、全角 `【】` 和花括号混用。
- **分类自动判断 `guessCategory`**：11 个分类各配关键词表（温湿度计/收纳/垃圾袋归家居生活，瓜子/茶叶归食品茶饮，鞋袜/衣裤归服饰鞋包等），按命中关键词的总长度打分，分高者胜；只在用户没手动改过分类时生效。
- **店铺名三段式处理**：先匹配「xx店 / 工作室 / 生活馆」结尾的行，再回退到 88VIP 前方的店名；两者都不像店铺时，把店铺名那一行裁出来放大 2.5 倍二次识别，结果含英文或符号则判定认歪，留空并提示手填，不往数据里塞脏名字。
- **两图合并不分先后**：名称取更长的一条，金额和日期以订单页为准，来源按淘宝 / 京东特征取；备注按 `[T]/[JD] 店铺：…；规格：…；订单号 …` 自动拼一次，用户手动改过后不再覆盖。
- **实测（用户的 iPhone 截图 1170×2532）**：标题「新款彩屏温湿度计小型高精准室内家用婴儿房温度计数显干湿度计」、价格 10.50、日期 2026-12-08、来源淘宝、规格「1个」、订单号 5127467475011006732 全部正确；封面裁为 895×671（4:3）；店铺「小鹿家生活馆」在 OCR 原文里被认成「个展家生活从」，按规则留空并提示。

### 同日修订：可以接 AI 识别（可选）

- **新增 `aiOcr(dataUrl, kind)`**：走 OpenAI 兼容的 `/chat/completions`，一次请求把截图交给多模态模型，直接要求返回 JSON（source / price / date / orderNo / shop / spec / title / category）。方舟、百炼（通义 VL）、智谱、Moonshot 都能接，只认「基础地址 + 模型名 + Key」三项，不写死任何厂商。
- **配置入口**：管理员登录弹窗下方新增「AI 识别（可选）」区块（`#aiBase` / `#aiModel` / `#aiKey` + 保存、清除）。配置存 `localStorage['ck_ai_ocr']`，与 PAT 同样的思路——公开站点上只存各自浏览器的凭证，不硬编码进页面。
- **调用顺序**：`runOcrOrder` / `runOcrProductShot` 先试 AI，`catch` 到任何异常（HTTP 错误、CORS、30 秒超时、返回里没有 JSON）就原路回落 Tesseract，用户不会因为接口挂了而录不进去。
- **分类优先用 AI**：`mergeInfo` 里分类取值顺序改为 `infoProduct.category || infoOrder.category || guessCategory(...)`，AI 判得比关键词准；用户手动改过分类仍然不覆盖。
- **提示文案分开**：AI 生效时状态栏写「AI 识别完成，已填：…」，内置识别仍写「识别 N 字」，一眼能看出这次走的是哪条路。
- **实测**：本地配一个假 Key，10 秒内接口报错并回落内置识别，商品页仍填入正确标题并判出「家居生活」——说明回落链路可用；真实 key 的端到端识别需要用户自己的凭证才能验证。

## V1.0 版本基线（2026-12-09）

- **定版时间**：2026-12-09，北京时间。
- **版本含义**：V1.0 是首个正式版本，本版同时完成「软件与数据分离」与主屏幕 PWA，功能范围冻结于此，后续变化按 V1.1、V1.2 递增记录。
- **形态变化**：内嵌的 234 KB 种子数据已从页面移除（页面 414,617 → 105,323 字节），物品全部来自 `data/items.json`，图片来自 `index_img/`。
- **历史快照**：`archive/v1-2026-12-09/`，其中 `index-legacy.html` 为定版前的「数据内嵌」页面（414,617 字节），同目录备份当时的 `items.json`（594 条）、`images.json`（218 条）、`ratings.json`（381 条），仅用于回滚。
- **冻结范围**：四维筛选（分类 / 品牌 / 星级 / 来源）、同款折叠与历史展开、增删改、商品图与封面、评级评语、GitHub 完整同步（含删除墓碑）、手机端抽屉、主屏幕 PWA（图标 / 全屏 / 离线外壳）。
- **演进路线**：V1.1 起为日常迭代；V1.2 计划支持数据源配置与他人独立部署。

---


本日志以 GitHub 仓库可核验的提交记录为依据，按时间正序记录项目从创建到编辑页名称前缀复制功能的全部 **136 次功能、数据及主要文档提交**。

## 记录口径

- **时间**：取自 Git 提交元数据，统一使用北京时间（UTC+8），精确到秒。
- **范围**：从 2026-11-26 16:42:08 的 Initial commit，到 2026-12-09 17:39:25 的订单来源标签与保存不跳动功能。
- **提交编号**：短 SHA 可点击，直接跳转到 GitHub 对应提交。
- **早期提交还原**：对 `Add files via upload` 等无具体标题的提交，额外核对文件变更、物品 ID 和数量后补充说明。
- **数据同步**：`sync: 评级与评语更新` 单独归类；它们属于用户数据写入，不代表页面功能迭代。
- **文档边界**：本地未提交试作无法提供可核验时间，因此不虚构补录；本次正式使用说明和更新日志整理属于后续文档提交。

## 总体概览

- 记录提交总数：**136 次**。
- 其中评级与个人评语同步：**35 次**；2026-12-02 引入删除墓碑后，同步数据也支持携带删除标记。
- 完整同步上线后：真实上传更新图片 **29 次**，完整物品清单同步 **5 次**，图片清单同步 **5 次**。
- 图片外链资源上传：**6 次，共 540 张图片**。
- 首个可运行页面：**117 条物品**。
- 早期最大单次批量导入：**新增 492 条，117 → 609**。
- 主要技术转折：单文件应用 → 管理员同步 → 复购与权限完善 → 图片外链与性能优化 → 剪贴板和商品链接辅助录入。

## 阶段摘要

| 阶段 | 主要进展 |
| --- | --- |
| 2026-11-26 | 仓库初始化、首个 117 条页面上线、订单批量导入至 609、折叠车补充至 610、酒水增加至 630 |
| 2026-11-27 | 品牌标签云、手机端抽屉、到期日期和状态、多批物品录入 |
| 2026-11-28 | 物品增至 764、星级修复、邮票清理、复购折叠、星级筛选和吸顶 |
| 2026-11-29 | 京东订单导入、重复衬衫清理、淘宝/京东来源标注 |
| 2026-11-30 | ratings.json 初始化、管理员鉴权、游客只读和在线同步 |
| 2026-12-02 | 访客详情大图、绿色同步图标、删除墓碑 |
| 2026-12-04 | 深度去重、搜索框残留问题第一轮修复 |
| 2026-12-08 | 搜索框第二轮修复、首屏加速、16 条删除、540 张图片外链 |
| 2026-12-09 | 搜索框根因修复、剪贴板图片、商品链接识别、权限和文档完善 |

## 逐次修改记录

### 2026-11-26

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 16:42:08 | 工程 | 创建 GitHub 仓库并新增 README，正式建立项目。 | [`7b755ba`](https://github.com/laobaoshushu/collection-keeper/commit/7b755bae64e67fa8e914a34e67d98acf4c5cda24) |
| 16:44:43 | 工程 | 新增 probe.txt，验证仓库文件上传链路。 | [`dafc87e`](https://github.com/laobaoshushu/collection-keeper/commit/dafc87e62951a68cf992c6bbcb7b04109566b4d3) |
| 16:45:27 | 工程 | 新增 probe2.txt，验证工作区路径与上传流程。 | [`c5b5cd0`](https://github.com/laobaoshushu/collection-keeper/commit/c5b5cd015299c235ec2e65b8e98ed1e16db2170f) |
| 16:55:53 | 数据 | 首次上传收藏夹 index.html；页面包含 117 条物品记录，形成可浏览、可编辑的基础版本。 | [`03b4ff2`](https://github.com/laobaoshushu/collection-keeper/commit/03b4ff244d698b08be1e5cf8c022761d2b6c2833) |
| 17:09:02 | 工程 | 删除 probe2.txt，清理路径测试文件。 | [`18e8bf5`](https://github.com/laobaoshushu/collection-keeper/commit/18e8bf5600f30ac8feead9a12f819fa2f4bba3d6) |
| 17:09:12 | 工程 | 删除 probe.txt，完成上传测试文件清理。 | [`2bddc62`](https://github.com/laobaoshushu/collection-keeper/commit/2bddc624fbfb91448646475fc5f22749ca0c7559) |
| 18:07:38 | 数据 | 批量导入订单候选物品，新增 492 条记录；物品总数由 117 增至 609。 | [`5a0349a`](https://github.com/laobaoshushu/collection-keeper/commit/5a0349add9382aedc6779c4305244808f7f8ca40) |
| 21:09:01 | 数据 | 补充 1 条折叠车相关物品记录，物品总数由 609 增至 610。 | [`6d1eebe`](https://github.com/laobaoshushu/collection-keeper/commit/6d1eebea9f56db043604c2be5b65dfbe83ade0e8) |
| 21:28:35 | 功能 | 核对酒水截图并新增 20 条酒水记录，物品总数增至 630。 | [`d0699e3`](https://github.com/laobaoshushu/collection-keeper/commit/d0699e35332b03ec0073f2d8a8c63f5852e8ee3f) |

### 2026-11-27

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 08:59:11 | 功能 | 左侧新增品牌标签云，可按品牌及未填品牌筛选 630 条物品。 | [`8743e81`](https://github.com/laobaoshushu/collection-keeper/commit/8743e81f0ffb26246dfa1e3694b68ced4bda5f3b) |
| 11:13:00 | 功能 | 手机端侧栏改为抽屉式隐藏，增加窄屏菜单交互，改善移动浏览。 | [`8b45acc`](https://github.com/laobaoshushu/collection-keeper/commit/8b45acc65c5d2a46673481539142a0e00aa818bb) |
| 18:14:59 | 功能 | 详情页新增到期日期和全新/使用/已用状态，默认到期规则为购买后一年；移除订单截图展示。 | [`4136538`](https://github.com/laobaoshushu/collection-keeper/commit/4136538413220feeaf3d2b988b880628764ce4b4) |
| 20:55:14 | 数据 | 追加鳄鱼恤、杉杉、雅戈尔三件商务衬衫，物品总数增至 633。 | [`9914c5c`](https://github.com/laobaoshushu/collection-keeper/commit/9914c5ce1bd77f9524e19675f364186c85ded1bc) |
| 21:05:05 | 数据 | 追加网盘、iCloud、坚果云、绿钻、Office 等 8 条电子订阅会员，总数增至 641。 | [`1a4e3dc`](https://github.com/laobaoshushu/collection-keeper/commit/1a4e3dc6a0fa793228e9a195f8dda9a58ee71422) |
| 21:32:10 | 数据 | 追加杜康酒、咖啡豆、鱼胶、毛巾、电池、手电等 14 件杂物，总数增至 655。 | [`7fd7818`](https://github.com/laobaoshushu/collection-keeper/commit/7fd781850fdf82b674a6176ec8f938274a26b883) |
| 21:49:22 | 数据 | 追加阿司匹林、真空袋卷、头孢呋辛酯、太阳能板、折叠水桶 5 件应急杂物，总数增至 660。 | [`6b35748`](https://github.com/laobaoshushu/collection-keeper/commit/6b35748d9dac1f9c6393d09a8fabb3d87ef4824d) |

### 2026-11-28

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 10:40:48 | 数据 | 追加王南建筑史诗系列、读库、财经学习类等 20 本图书，总数增至 680。 | [`307e919`](https://github.com/laobaoshushu/collection-keeper/commit/307e9199402ea53a91fd7f77cebcb8c21815b496) |
| 11:11:58 | 数据 | 追加图书、家电、数码、鞋履、金饰和日用品等 84 件物品，总数增至 764。 | [`ed7cb58`](https://github.com/laobaoshushu/collection-keeper/commit/ed7cb584e34cc54bec3b4b0a3d9df99c790a4401) |
| 12:42:55 | 修复 | 修复星级评分点击无反应；点击后即时高亮，再次点击同一星级可取消。 | [`2c24e2e`](https://github.com/laobaoshushu/collection-keeper/commit/2c24e2e1eb42dd5dc2f0eeb9e73edba82d6429ec) |
| 17:48:00 | 数据 | 删除 212 条纯邮票收藏条目，保留极限片、首日封、集邮册、明信片和纪念币，物品总数调整为 552。 | [`e17ec27`](https://github.com/laobaoshushu/collection-keeper/commit/e17ec270f05343300bd64ba2a875e5f23d572274) |
| 17:57:40 | 功能 | 初始化时自动清理已被种子移除的旧条目，同时保留用户自建和本地编辑记录。 | [`71e0df1`](https://github.com/laobaoshushu/collection-keeper/commit/71e0df162a9b3f4a24f19f61a9577c2ebd342e97) |
| 18:23:46 | 功能 | 同品多次购买聚合为一张主卡片，历史购买记录支持折叠与展开。 | [`a915cdb`](https://github.com/laobaoshushu/collection-keeper/commit/a915cdb4b2f546b4b5d3232197e22c2cbc11bcf1) |
| 20:01:45 | 功能 | 新增回顶浮动按钮、侧栏星级筛选和顶栏搜索区吸顶。 | [`9ea83d9`](https://github.com/laobaoshushu/collection-keeper/commit/9ea83d94bbf947d8bf5b508d86ff31ad540bb38e) |

### 2026-11-29

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 10:36:11 | 功能 | 为星级筛选栏增加各档推荐度说明文案。 | [`4301f7f`](https://github.com/laobaoshushu/collection-keeper/commit/4301f7f1c814e2a864b030fde8e9844439677052) |
| 10:50:29 | 数据 | 导入 64 条京东订单，并在订单备注中统一添加 [JD] 来源标记。 | [`f8332da`](https://github.com/laobaoshushu/collection-keeper/commit/f8332da1e832cddb0ed8d9d06b462eba51deca32) |
| 21:01:21 | 数据 | 删除重复录入的杉杉衬衫旧记录，白色 40 码以京东订单为准。 | [`6667268`](https://github.com/laobaoshushu/collection-keeper/commit/6667268fdd065cc65ff8bd855212d470dc955ce3) |

### 2026-11-30

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 00:01:08 | 功能 | 统一标注订单来源：淘宝使用 [T]、京东使用 [JD]，已有 JD 标记不重复添加。 | [`015017a`](https://github.com/laobaoshushu/collection-keeper/commit/015017a4605a4e1ad020d01d9e0326f87bdc87a9) |
| 13:13:48 | 功能 | 创建 data/ratings.json，初始化评级与评语同步数据结构。 | [`2d906f3`](https://github.com/laobaoshushu/collection-keeper/commit/2d906f31304da8d346b0f1f70dedfeeac7474964) |
| 13:14:42 | 功能 | 新增管理员 PAT 鉴权、游客只读和编辑权限控制，评级与评语可回传 ratings.json。 | [`ea5e6db`](https://github.com/laobaoshushu/collection-keeper/commit/ea5e6dbaeb76586c74ef5c4eea3223d8a80af3a1) |

### 2026-12-02

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 11:58:52 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`029a937`](https://github.com/laobaoshushu/collection-keeper/commit/029a93784b592d8369692eeadfdf51440dfe1c59) |
| 11:58:58 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`e7aa47f`](https://github.com/laobaoshushu/collection-keeper/commit/e7aa47fe7b9b5f8fa2fdb2a5fb885e86f53c5830) |
| 11:59:01 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`229b7e6`](https://github.com/laobaoshushu/collection-keeper/commit/229b7e649d77acbef27148e5711bebceae80411a) |
| 11:59:41 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`4e4c945`](https://github.com/laobaoshushu/collection-keeper/commit/4e4c94567875ee5b05e32c75a7c33a2ea888e473) |
| 12:00:04 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`b427ab1`](https://github.com/laobaoshushu/collection-keeper/commit/b427ab17372be42fa5c417cc138c34297658edd4) |
| 12:00:18 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`d439dd8`](https://github.com/laobaoshushu/collection-keeper/commit/d439dd8905de577864e388e16831b2738644c3cb) |
| 12:00:38 | 功能 | 访客打开物品显示「物品详情」，管理员显示「物品修改」，并突出商品大图。 | [`6a8ab21`](https://github.com/laobaoshushu/collection-keeper/commit/6a8ab2147e8a5071384c7e7d4b95656736a3a65a) |
| 13:06:02 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`9aa6e95`](https://github.com/laobaoshushu/collection-keeper/commit/9aa6e95e787bb81f8291fdafab9d4b33b55b4dff) |
| 13:06:07 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`65937f2`](https://github.com/laobaoshushu/collection-keeper/commit/65937f2b49ab6d7dd1165237925459a2ae2c581c) |
| 13:08:02 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`7d5631d`](https://github.com/laobaoshushu/collection-keeper/commit/7d5631d87952109d1f4cfdcaa7d6c5cee815bca1) |
| 13:11:27 | 功能 | 同步评级入口由文字链接改为绿色同步图标。 | [`4a4e783`](https://github.com/laobaoshushu/collection-keeper/commit/4a4e783058714a309c912ec0b8e8cd6276c7a87e) |
| 14:23:09 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`43b9d9f`](https://github.com/laobaoshushu/collection-keeper/commit/43b9d9f1fe94bdf43cb6e4f17deea57c3dd944c1) |
| 17:13:40 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`88259e7`](https://github.com/laobaoshushu/collection-keeper/commit/88259e742fc591f2f1ba688681b5533f0c50d04c) |
| 17:19:54 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`2bea594`](https://github.com/laobaoshushu/collection-keeper/commit/2bea5945ed37a6a1827da70cbb3e467759367072) |
| 17:25:43 | 数据 | 引入删除墓碑机制，删除标记随评级同步上传，避免其他设备刷新后补回已删条目。 | [`f70d178`](https://github.com/laobaoshushu/collection-keeper/commit/f70d178060450563f14867b17d2609825e894e55) |

### 2026-12-04

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 00:16:31 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`6f0e516`](https://github.com/laobaoshushu/collection-keeper/commit/6f0e516ae605e6f086a8a383b71ec2512803ee04) |
| 00:32:21 | 数据 | 深度合并 12 条重复登记，保留有图记录和有用订单信息，种子物品数调整为 603。 | [`77df61d`](https://github.com/laobaoshushu/collection-keeper/commit/77df61d58957acd946977a01b51e415c07e7dc9d) |
| 08:43:36 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`b6e4050`](https://github.com/laobaoshushu/collection-keeper/commit/b6e405061ab12b50c076c559d44c9ab5e01c3f30) |
| 09:02:33 | 修复 | 搜索框增加一键清空按钮，并尝试清除浏览器残留搜索值。 | [`84b0179`](https://github.com/laobaoshushu/collection-keeper/commit/84b0179540850bf3ce7baebba7247dea53b4ba17) |

### 2026-12-08

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 11:57:03 | 修复 | 通过随机化输入框名称、聚焦检测和延时清理，进一步阻止浏览器回填旧搜索词。 | [`fc282bf`](https://github.com/laobaoshushu/collection-keeper/commit/fc282bfea322e6f001ab3144229693f0ee9f5bb2) |
| 14:52:15 | 性能 | 首屏性能优化：卡片分块渲染、事件委托、图片懒加载、批量入库，并剥离未展示的订单截图。 | [`3c5ee40`](https://github.com/laobaoshushu/collection-keeper/commit/3c5ee40319987b5c1f3aedc1eb1f36e0dc85b50f) |
| 14:54:20 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`0776244`](https://github.com/laobaoshushu/collection-keeper/commit/0776244da9082adf2d3107476f95b36a5a551917) |
| 14:56:02 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`0911a34`](https://github.com/laobaoshushu/collection-keeper/commit/0911a349b886a7b3239d276ae4cfcedfa80645ac) |
| 14:59:42 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`a564ebd`](https://github.com/laobaoshushu/collection-keeper/commit/a564ebd1dc55a35e0965e43fc18dbbab8669b585) |
| 15:04:46 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`d98d8c4`](https://github.com/laobaoshushu/collection-keeper/commit/d98d8c487b64ecc3114193cddf68cecc7879f5b4) |
| 15:21:50 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`bee4d56`](https://github.com/laobaoshushu/collection-keeper/commit/bee4d5631ed99de5540927f9bb66a9d43ad9b227) |
| 15:24:40 | 数据 | 按截图批量删除 16 条无图片的极限片、明信片条目。 | [`9ff7368`](https://github.com/laobaoshushu/collection-keeper/commit/9ff73682f972f8b9229a1a164ba68a193ada3ae2) |
| 15:25:09 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`381c2ca`](https://github.com/laobaoshushu/collection-keeper/commit/381c2caaf0c18f97067d583c6722ecaa72845dcb) |
| 15:31:21 | 性能 | 上传第 1/6 批、每批 90 张商品图片到 index_img/，为图片外链改造准备静态资源。 | [`cf4ee39`](https://github.com/laobaoshushu/collection-keeper/commit/cf4ee39841b33e78204451f8963cf28374944bc6) |
| 15:33:45 | 性能 | 上传第 2/6 批、每批 90 张商品图片到 index_img/，为图片外链改造准备静态资源。 | [`9a379f6`](https://github.com/laobaoshushu/collection-keeper/commit/9a379f672e443f070c0c595e0fee6dc653a102a2) |
| 15:35:30 | 性能 | 上传第 3/6 批、每批 90 张商品图片到 index_img/，为图片外链改造准备静态资源。 | [`2b93dd1`](https://github.com/laobaoshushu/collection-keeper/commit/2b93dd17287c46304e2cfbad2e6e1490d2940214) |
| 15:38:06 | 性能 | 上传第 4/6 批、每批 90 张商品图片到 index_img/，为图片外链改造准备静态资源。 | [`cdee594`](https://github.com/laobaoshushu/collection-keeper/commit/cdee594e1923bb5d9f0f781ef7df745298ee3b85) |
| 15:40:23 | 性能 | 上传第 5/6 批、每批 90 张商品图片到 index_img/，为图片外链改造准备静态资源。 | [`a73db5b`](https://github.com/laobaoshushu/collection-keeper/commit/a73db5b43d0a118b7c8379740e48ef34900366ad) |
| 15:42:03 | 性能 | 上传第 6/6 批、每批 90 张商品图片到 index_img/，为图片外链改造准备静态资源。 | [`3afc873`](https://github.com/laobaoshushu/collection-keeper/commit/3afc8738c2d8f427ed3e5f70aeb31ca617398b8c) |
| 15:43:39 | 性能 | 完成图片外链改造；HTML 降至约 362K，商品图改为 index_img 相对路径并按需加载。 | [`9ea41eb`](https://github.com/laobaoshushu/collection-keeper/commit/9ea41ebd67aadf6b5c66e54013101af91d0b548a) |
| 17:58:47 | 功能 | 删除星级评价说明末尾句号；选择图片支持优先读取剪贴板，并支持编辑页直接粘贴图片。 | [`1f710e5`](https://github.com/laobaoshushu/collection-keeper/commit/1f710e5366fcae96e993492a4f07ae778c33c300) |

### 2026-12-09

| 时间 | 类型 | 修改内容 | 提交 |
| --- | --- | --- | --- |
| 11:24:44 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`79a7148`](https://github.com/laobaoshushu/collection-keeper/commit/79a71488371742646c2ee371fcdd4dfffc9e8580) |
| 11:28:09 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`6fe14ed`](https://github.com/laobaoshushu/collection-keeper/commit/6fe14ed935b47f12e279ac46868ad14a21e39585) |
| 11:28:38 | 修复 | 彻底修复搜索框自动回填：拦截 insertReplacementText、延长聚焦看守，并处理刷新和前进后退的表单恢复。 | [`5887da3`](https://github.com/laobaoshushu/collection-keeper/commit/5887da3e9dda3da48a2de911e48c32c46a234a8a) |
| 11:50:14 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`9ca1011`](https://github.com/laobaoshushu/collection-keeper/commit/9ca1011675596cecfe243e49dc21ff3c8a885891) |
| 11:52:08 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`16bccb2`](https://github.com/laobaoshushu/collection-keeper/commit/16bccb24b6edaabc095f8f1252de7e5331823324) |
| 11:55:17 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`587fbaf`](https://github.com/laobaoshushu/collection-keeper/commit/587fbaf99e38cd3d352b1d64807f6b01d8600206) |
| 11:55:23 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`661e05a`](https://github.com/laobaoshushu/collection-keeper/commit/661e05ada6b76b17b939b7e961bd3e18d16768e6) |
| 12:07:51 | 功能 | 添加收藏可识别剪贴板中的淘宝、天猫和京东链接，尽力填充名称、主图和公开价格；添加按钮改为默认隐藏、仅管理员显示。 | [`8f91d9e`](https://github.com/laobaoshushu/collection-keeper/commit/8f91d9e400d9127e2e10caaff9c225f07b4aba36) |
| 12:53:20 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`597733b`](https://github.com/laobaoshushu/collection-keeper/commit/597733b828ae8e1c0c05a73377efb1adeb328c9b) |
| 13:04:58 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`dc0a80e`](https://github.com/laobaoshushu/collection-keeper/commit/dc0a80ee9a5baf1af8738b9e57e662204715b70b) |
| 13:07:30 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`6cb9a2c`](https://github.com/laobaoshushu/collection-keeper/commit/6cb9a2c5c72fda96b1a08c9c09350b45c4773042) |
| 13:08:44 | 功能 | 三星评价说明由「用着不错」改为「用着还行」。 | [`617e9d1`](https://github.com/laobaoshushu/collection-keeper/commit/617e9d154f907527f63690ed097bfcd3de6453dd) |
| 13:12:08 | 功能 | 品牌标签标题旁新增折叠/展开按钮，折叠时保留品牌筛选状态。 | [`824ca1c`](https://github.com/laobaoshushu/collection-keeper/commit/824ca1c03d5db9ba1ee77ccc5c9f7e9cf6e23d8c) |
| 14:13:45 | 数据同步 | 管理员执行评级与个人评语同步，写入 data/ratings.json；该提交属于用户数据更新。 | [`c742d39`](https://github.com/laobaoshushu/collection-keeper/commit/c742d391989a00b3ccb3592152ece955d0331c2e) |
| 14:15:45 | 文档 | 重写 README，补充本轮功能、性能、权限、同步边界和已知限制说明。 | [`a6b0ee3`](https://github.com/laobaoshushu/collection-keeper/commit/a6b0ee3c1643f218e06f838683c491018b370b2d) |
| 14:24:42 | 文档 | 发布正式 README、完整使用说明和更新日志；线上三份文档与本地 MD5 一致。 | [`aa0d03e`](https://github.com/laobaoshushu/collection-keeper/commit/aa0d03e4b34fb582d0f5d75cae5386830879ec14) |
| 14:38:56 | 功能 | 新增更新图片的 GitHub 增量同步：待同步队列、内容哈希命名、图片上传、data/images.json 清单、跨设备拉取、封面同步更新、未同步图片保护和失败重试状态保留。 | [`b936013`](https://github.com/laobaoshushu/collection-keeper/commit/b936013a0024c91738affa5c7b336df09ec5de66) |
| 14:42:19 | 文档 | README 补充更新图片的仓库路径、同步范围、本地限制和隐私说明。 | [`de6d19b`](https://github.com/laobaoshushu/collection-keeper/commit/de6d19b80e9d87b342333164912ed353925940c1) |
| 14:43:15 | 文档 | 使用说明增加图片上传、跨设备拉取、失败重试及未同步图片保护章节。 | [`0f086e0`](https://github.com/laobaoshushu/collection-keeper/commit/0f086e0c2869be80844c6ff3887786f8f9e0e620) |
| 14:44:13 | 文档 | 更新日志补记图片增量同步功能及相关验证。 | [`ecf6215`](https://github.com/laobaoshushu/collection-keeper/commit/ecf62155836744a55193900e45d8875fed52556c) |
| 14:45:47 | 功能 | 初始化空的 data/images.json，避免未使用过图片同步的设备在打开页面时产生清单 404。 | [`381f50a`](https://github.com/laobaoshushu/collection-keeper/commit/381f50a3d7b5f5e89beb2dbd3247433ed105afe9) |
| 14:46:51 | 文档 | 校正图片清单初始化说明，明确初始为空、首次更新图片时写入关联。 | [`061ad0c`](https://github.com/laobaoshushu/collection-keeper/commit/061ad0caa1738d3ce35c2da4ea366a8b915c8cc2) |
| 14:57:11 | 功能 | 实现完整物品增删改同步与恢复：data/items.json 全字段备份、分类同步、删除时间墓碑、最后写入优先、未同步修改保护、历史 Base64 图片上传、无 JSON 云端恢复及旧评级兼容；16 项模拟场景通过。 | [`6a948af`](https://github.com/laobaoshushu/collection-keeper/commit/6a948affed8ce47c80cec98924ba0913c451a3c7) |
| 14:58:11 | 功能 | 初始化完整物品同步清单 data/items.json，包含分类、分类修改时间和物品 entries 数据结构。 | [`ef8d12b`](https://github.com/laobaoshushu/collection-keeper/commit/ef8d12b5322bcfbec0a30aad8cdbbf7dfa82a282) |
| 14:59:52 | 文档 | 使用说明加入完整同步、无 JSON 恢复、Fine-grained PAT 创建教程、安全排错及豆包开发与 Token 统计限制说明。 | [`3620417`](https://github.com/laobaoshushu/collection-keeper/commit/3620417db439740470a165c1b20e1f8762611e16) |
| 15:00:51 | 文档 | README 升级为完整物品增删改同步与恢复口径，补充 PAT 教程入口和隐私边界。 | [`f5e5ff1`](https://github.com/laobaoshushu/collection-keeper/commit/f5e5ff1e465627931b6aa208dac16893279e649b) |
| 15:01:48 | 文档 | 更新日志记录完整物品同步功能及初始清单。 | [`7e61dfa`](https://github.com/laobaoshushu/collection-keeper/commit/7e61dfa45a77c3f3be224c34ec3c10254c2f2ca9) |
| 15:08:56 | 数据同步 | 管理员上传物品 it_mxfnvgsycqznn 的更新图片到 index_img/，供完整物品记录引用。 | [`f2f5a42`](https://github.com/laobaoshushu/collection-keeper/commit/f2f5a42ba3387d1408b9e933d3da27cd0e592551) |
| 15:08:58 | 数据同步 | 管理员上传物品 seed_new_016 的更新图片到 index_img/，供完整物品记录引用。 | [`7178072`](https://github.com/laobaoshushu/collection-keeper/commit/7178072d59fd914a87a10ef74ddf3106a5370b89) |
| 15:09:01 | 数据同步 | 管理员上传物品 seed_new_022 的更新图片到 index_img/，供完整物品记录引用。 | [`151ba10`](https://github.com/laobaoshushu/collection-keeper/commit/151ba1045efb394b3bf662bd68a82f3b82cf6dd2) |
| 15:09:04 | 数据同步 | 管理员上传物品 seed_new_028 的更新图片到 index_img/，供完整物品记录引用。 | [`ac4b173`](https://github.com/laobaoshushu/collection-keeper/commit/ac4b173d1db1d9ec06177dd8f8dc470ad03171d6) |
| 15:09:07 | 数据同步 | 管理员上传物品 seed_new_027 的更新图片到 index_img/，供完整物品记录引用。 | [`3c40613`](https://github.com/laobaoshushu/collection-keeper/commit/3c40613a274d8779040671c3129d45ad74e9fa48) |
| 15:09:09 | 数据同步 | 管理员上传物品 seed_new_021 的更新图片到 index_img/，供完整物品记录引用。 | [`8f27be4`](https://github.com/laobaoshushu/collection-keeper/commit/8f27be48d664bf5d387bc834b4eb89b6cf1bef62) |
| 15:09:11 | 数据同步 | 管理员执行完整同步，更新 data/images.json 图片路径清单。 | [`2c82deb`](https://github.com/laobaoshushu/collection-keeper/commit/2c82debb779a33796c59577332e65539a135b292) |
| 15:09:14 | 数据同步 | 管理员执行完整物品增删改同步，写入 data/items.json；已验证真实 PAT 写入链路。 | [`40a7fa6`](https://github.com/laobaoshushu/collection-keeper/commit/40a7fa661a5bf59bc443723b46264c6b20cb576b) |
| 15:09:16 | 数据同步 | 管理员同步评级、个人评语和删除标记到旧版 data/ratings.json 兼容文件。 | [`f95ffb2`](https://github.com/laobaoshushu/collection-keeper/commit/f95ffb21e574cd93279d6ebffffe3d3a1c0a2501) |
| 15:13:38 | 数据同步 | 管理员上传物品 seed_304 的更新图片到 index_img/，供完整物品记录引用。 | [`db8e98c`](https://github.com/laobaoshushu/collection-keeper/commit/db8e98c39850281cbc1f980e30344c5f68a19b2a) |
| 15:13:39 | 数据同步 | 管理员执行完整同步，更新 data/images.json 图片路径清单。 | [`ea2e5ea`](https://github.com/laobaoshushu/collection-keeper/commit/ea2e5eafbc4ca49f2ea92201442d6c1bc0cd6f88) |
| 15:13:44 | 数据同步 | 管理员执行完整物品增删改同步，写入 data/items.json；已验证真实 PAT 写入链路。 | [`d627b30`](https://github.com/laobaoshushu/collection-keeper/commit/d627b3083bb46f9c6837aaa9b4d4678b0f4ea822) |
| 15:13:46 | 数据同步 | 管理员同步评级、个人评语和删除标记到旧版 data/ratings.json 兼容文件。 | [`0894248`](https://github.com/laobaoshushu/collection-keeper/commit/089424823c2d9aba1c5cb966d0385098f69ae084) |
| 15:15:52 | 数据同步 | 管理员上传物品 seed_new_016 的更新图片到 index_img/，供完整物品记录引用。 | [`93a6a16`](https://github.com/laobaoshushu/collection-keeper/commit/93a6a16412a2c734ca1fb4eebe0645f1c42b9ec3) |
| 15:15:56 | 数据同步 | 管理员上传物品 seed_new_023 的更新图片到 index_img/，供完整物品记录引用。 | [`28e2a05`](https://github.com/laobaoshushu/collection-keeper/commit/28e2a05c3207cfbee5158949c212cf5d22be5d2e) |
| 15:15:57 | 数据同步 | 管理员执行完整同步，更新 data/images.json 图片路径清单。 | [`6ad609c`](https://github.com/laobaoshushu/collection-keeper/commit/6ad609ca828cf446a956ce9040367e11b21cd91c) |
| 15:16:01 | 数据同步 | 管理员执行完整物品增删改同步，写入 data/items.json；已验证真实 PAT 写入链路。 | [`d73e7d8`](https://github.com/laobaoshushu/collection-keeper/commit/d73e7d81119e5b1fd7ee21c0f095593920c6afb1) |
| 15:16:03 | 数据同步 | 管理员同步评级、个人评语和删除标记到旧版 data/ratings.json 兼容文件。 | [`a158c00`](https://github.com/laobaoshushu/collection-keeper/commit/a158c006000f7c4a69c4f6ac3f4bf8eb93a0aee8) |
| 15:25:01 | 数据同步 | 管理员上传物品 seed_new_029 的更新图片到 index_img/，供完整物品记录引用。 | [`0f0b0f3`](https://github.com/laobaoshushu/collection-keeper/commit/0f0b0f3706a48c5cbe9f1cb0fb1b0b39207638e9) |
| 15:25:04 | 数据同步 | 管理员上传物品 seed_new_032 的更新图片到 index_img/，供完整物品记录引用。 | [`9e2d0d0`](https://github.com/laobaoshushu/collection-keeper/commit/9e2d0d020dc0c55a94e0f07d5f73cd5b079766bc) |
| 15:25:07 | 数据同步 | 管理员上传物品 seed_new_031 的更新图片到 index_img/，供完整物品记录引用。 | [`c31b955`](https://github.com/laobaoshushu/collection-keeper/commit/c31b9552a8d1c907b49efbf78effbb1dec2b7537) |
| 15:25:10 | 数据同步 | 管理员上传物品 seed_new_034 的更新图片到 index_img/，供完整物品记录引用。 | [`eaa7cec`](https://github.com/laobaoshushu/collection-keeper/commit/eaa7cec62a78b40a5ec5b0d4cd867ecc5f01fcd7) |
| 15:25:13 | 数据同步 | 管理员上传物品 seed_new_035 的更新图片到 index_img/，供完整物品记录引用。 | [`19d5085`](https://github.com/laobaoshushu/collection-keeper/commit/19d50855604af6eee68d9590e4d550539f79a977) |
| 15:25:15 | 数据同步 | 管理员执行完整同步，更新 data/images.json 图片路径清单。 | [`0f6e7f9`](https://github.com/laobaoshushu/collection-keeper/commit/0f6e7f9a3086cf482849d2b35a679d12628aaee8) |
| 15:25:19 | 数据同步 | 管理员执行完整物品增删改同步，写入 data/items.json；已验证真实 PAT 写入链路。 | [`589d5fe`](https://github.com/laobaoshushu/collection-keeper/commit/589d5fe8cfef7d8348d41129e81f4c58f325b3c6) |
| 15:25:22 | 数据同步 | 管理员同步评级、个人评语和删除标记到旧版 data/ratings.json 兼容文件。 | [`55b77d8`](https://github.com/laobaoshushu/collection-keeper/commit/55b77d82f77db6a223f8fb5944ed8c11fe02a590) |
| 15:35:19 | 数据同步 | 管理员上传物品 seed_new_036 的更新图片到 index_img/，供完整物品记录引用。 | [`5e02902`](https://github.com/laobaoshushu/collection-keeper/commit/5e0290275326c7ba5c0caa7e57b2dcd3ecdbb0a3) |
| 15:35:22 | 数据同步 | 管理员上传物品 seed_new_037 的更新图片到 index_img/，供完整物品记录引用。 | [`d0b8536`](https://github.com/laobaoshushu/collection-keeper/commit/d0b85361ca90b39a92d768291c754b56f520d6af) |
| 15:35:25 | 数据同步 | 管理员上传物品 seed_new_038 的更新图片到 index_img/，供完整物品记录引用。 | [`eac66f5`](https://github.com/laobaoshushu/collection-keeper/commit/eac66f5d1c6841cb45738d05e1e98159a1abcef6) |
| 15:35:28 | 数据同步 | 管理员上传物品 seed_new_039 的更新图片到 index_img/，供完整物品记录引用。 | [`9bdb81c`](https://github.com/laobaoshushu/collection-keeper/commit/9bdb81cced8de1e40ff625d913984b3dac1ee807) |
| 15:35:30 | 数据同步 | 管理员上传物品 seed_new_043 的更新图片到 index_img/，供完整物品记录引用。 | [`f73a8e5`](https://github.com/laobaoshushu/collection-keeper/commit/f73a8e50887debb3573f9d9f79e8a5976a5b7207) |
| 15:35:34 | 数据同步 | 管理员上传物品 seed_new_045 的更新图片到 index_img/，供完整物品记录引用。 | [`22e8b7e`](https://github.com/laobaoshushu/collection-keeper/commit/22e8b7eb321ad7b6d1ec39d15061c9704dbdd79a) |
| 15:35:37 | 数据同步 | 管理员上传物品 seed_new_130 的更新图片到 index_img/，供完整物品记录引用。 | [`31d35e8`](https://github.com/laobaoshushu/collection-keeper/commit/31d35e894410ced16499737a3c76126022995443) |
| 15:35:40 | 数据同步 | 管理员上传物品 seed_new_131 的更新图片到 index_img/，供完整物品记录引用。 | [`e2a9938`](https://github.com/laobaoshushu/collection-keeper/commit/e2a99380c666211b26f5d4f3adc14b4699ed98f4) |
| 15:35:43 | 数据同步 | 管理员上传物品 seed_new_132 的更新图片到 index_img/，供完整物品记录引用。 | [`413a7e0`](https://github.com/laobaoshushu/collection-keeper/commit/413a7e0fd280e5ec3765d7ee20e0401efa5027b7) |
| 15:35:46 | 数据同步 | 管理员上传物品 seed_new_133 的更新图片到 index_img/，供完整物品记录引用。 | [`21bdda5`](https://github.com/laobaoshushu/collection-keeper/commit/21bdda56a975dab8bfa8eefdbb99903c6156811f) |
| 15:35:49 | 数据同步 | 管理员上传物品 seed_new_136 的更新图片到 index_img/，供完整物品记录引用。 | [`aad4a83`](https://github.com/laobaoshushu/collection-keeper/commit/aad4a836b5af896f433e4c0cc2208e3dc7e920fd) |
| 15:35:52 | 数据同步 | 管理员上传物品 seed_new_137 的更新图片到 index_img/，供完整物品记录引用。 | [`c4bed41`](https://github.com/laobaoshushu/collection-keeper/commit/c4bed41f4fb07159beed57b486938f73b50d6af5) |
| 15:35:55 | 数据同步 | 管理员上传物品 seed_new_162 的更新图片到 index_img/，供完整物品记录引用。 | [`57c480f`](https://github.com/laobaoshushu/collection-keeper/commit/57c480fc06b1f8723a2849aabf4ffaa4838a2227) |
| 15:35:58 | 数据同步 | 管理员上传物品 seed_new_164 的更新图片到 index_img/，供完整物品记录引用。 | [`2474ef1`](https://github.com/laobaoshushu/collection-keeper/commit/2474ef1e6426ee589c2ef60745890d28b62f08ab) |
| 15:36:00 | 数据同步 | 管理员执行完整同步，更新 data/images.json 图片路径清单。 | [`50a2cb2`](https://github.com/laobaoshushu/collection-keeper/commit/50a2cb208f10f39595b9e27799f4fe5cd364f90d) |
| 15:36:04 | 数据同步 | 管理员执行完整物品增删改同步，写入 data/items.json；已验证真实 PAT 写入链路。 | [`a5a248f`](https://github.com/laobaoshushu/collection-keeper/commit/a5a248f4aaf3503bc18eb614bb796aa3351c07d3) |
| 15:36:06 | 数据同步 | 管理员同步评级、个人评语和删除标记到旧版 data/ratings.json 兼容文件。 | [`f1a05bc`](https://github.com/laobaoshushu/collection-keeper/commit/f1a05bc22188b7cf43d1cd60b76d55ac8aae9aed) |
| 15:38:43 | 功能 | 管理员打开物品修改时自动复制名称前 10 个 Unicode 字符；访客和新增物品不复制，支持兼容复制与失败提示。 | [`4c8dbe3`](https://github.com/laobaoshushu/collection-keeper/commit/4c8dbe3ee2834b6e385f9f8bf33b02406fb9675b) |

| 17:39:25 | 功能 | 商品卡片新增「淘宝 / 京东 / 其他」订单来源标签（橙、红、灰三色）：存量条目按评语前缀 `[T]`/`[JD]` 自动推断，编辑弹窗新增「订单来源」下拉可改；同时保存后主页面滚动位置保持不变，不再跳回顶部。 | [`fb6d118`](https://github.com/laobaoshushu/collection-keeper/commit/fb6d118) |

| 18:02:25 | 数据整理 | 统一 data/items.json 品牌字段格式为「只有中文 / 只有英文 / 中文(英文)」，半角括号、无空格。共改写 102 条：优衣库三种写法并为 `优衣库(UNIQLO)`（10 条）、亚瑟士并为 `亚瑟士(ASICS)`（4 条）、维德两种并为 `维德(WELLDAY)`、罗技、小熊、四万公里、格兰昆奇等同步归一；`—` 占位 10 条清空为「未填品牌」；`苹果 Apple iCloud` 单独保留为 `苹果(Apple iCloud)`。品牌去重 207 → 197，仅店铺名「尚轩 SOTRADE茶叶旗舰店」保持原文。 | [`41e84b5`](https://github.com/laobaoshushu/collection-keeper/commit/41e84b5) |

| 18:15:48 | 功能 | 折叠规则从「规范化名称 + 品牌」升级为「同品牌同货号优先」：名称中含 6～8 位独立货号且品牌相同时即视为同款，同款不同色/不同尺码自动折叠为一张卡片。优衣库货号 482606 的深海蓝 / 海蓝 / 湖蓝三双袜子（同为 2026-01-03、各 ¥60）已合并为一条。折叠区文案由「复购 N 次」改为中性的「同款记录 N 条」，展开后每条补充名称差异（如「91 海蓝色 S /M/25～27 cm」）。全量校验：559 条聚为 517 组、20 组多条目，无异常合并。 | [`index.html`](https://github.com/laobaoshushu/collection-keeper/commits/main/index.html) |

| 18:40:14 | 功能 | 卡片上的分类、来源、状态三个标签改为可点击筛选：点分类等同切换左侧分类（侧栏同步高亮），点「淘宝 / 京东 / 其他」筛订单来源，点「全新 / 使用 / 已用」筛物品状态；同一标签再点一次取消。新增来源与状态两项筛选条件，可与分类、品牌、星级、搜索叠加。顶部统计行回显当前所有筛选条件（如「分类：食品茶饮 ✕」「来源：京东 ✕」），点 ✕ 单项清除。 | [`index.html`](https://github.com/laobaoshushu/collection-keeper/commits/main/index.html) |

| 19:01:45 | 功能 | 同款折叠新增「相似名称」识别：同品牌、规格组合（数字+单位，如 `418g×5袋`、`45×50cm×3卷`）互相包含、且去掉规格后的主名二元组覆盖度 ≥ 0.6 时即视为同款。首批生效三组：京东京造抽绳垃圾袋 45×50cm×3卷（11.9 / 18.6，2 条）、京东京造原味大瓜子 418g×5袋（59.8 / 58.9，2 条）、京东京造原味瓜子 750g(5袋)（39.89 / 39.89，2 条）。全量校验：554 条由 512 组降到 509 组，仅这三组新增合并，无其他误合并。 | [`index.html`](https://github.com/laobaoshushu/collection-keeper/commits/main/index.html) |

| 19:10:55 | 功能 | 同款识别再加一道「数字指纹」：提取名称里的全部数字（忽略 19xx/20xx 年份）作为型号指纹，指纹相同且去掉数字后的主名覆盖度 ≥ 75% 即视为同款，解决标题营销词差异大、规格不足两项的情况。新增合并：中国黄金 Au9999 100g 金条 4 笔（40750/40750/41610/42300）、漢墨书画墨汁 500g（18.21/21.1）、海澜之家冰丝床笠 浅灰/海清蓝（65/68.99）；另用 `MANUAL_MERGE` 表把得力 QH53 230 张标签纸两条（21.89/21）归组。反向验证：超霸 5 号/7 号电池、嘉德隆真空袋两种规格、iPhone 各代、Garmin 255/45 均未被合并。全量：554 条由 509 组降到 504 组。 | [`index.html`](https://github.com/laobaoshushu/collection-keeper/commits/main/index.html) |

| 19:23:00 | 功能 | 品牌录入防重复。新增/修改物品时，品牌框下方浮出已有品牌建议：新建默认显示 8 个最常用品牌（带件数），随输入实时匹配（支持忽略空格、括号、大小写的包含匹配，也支持中文段或英文段命中），点一下即填入规范写法；保存时再归一一次——与已有品牌只差空格/括号/大小写（`优衣库 UNIQLO` → `优衣库(UNIQLO)`），或只写中文段且库里该中文段唯一（`亚瑟士` → `亚瑟士(ASICS)`、`零食大户` → `零食大户(Sweetener)`），自动替换并提示「品牌已统一为…」；同中文段存在多个品牌（`苹果(Apple)` 与 `苹果(Apple iCloud)`）时不擅自改写。访客只读模式不显示建议。 | [`index.html`](https://github.com/laobaoshushu/collection-keeper/commits/main/index.html) |

| 20:32:12 | 功能 | 项目定名「好物」（普通话 hǎo wù，潮汕话 ho2 muêh8），仓库英文名 `collection-keeper` 保留不改；接入抽象标识：蓝色渐变底 + 白色圆角徽章 + 橙色五角星 + 两圈同心环，纯图形不含文字；据此重出全套 PWA 图标（192 / 512 / maskable / 180 / 1024），`manifest.json`、侧栏与文档名称同步更新。 | [`794a3a1812`](https://github.com/laobaoshushu/collection-keeper/commit/794a3a1812) |

| 20:53:10 | 功能 | 批量多选与批量修改：批量模式下点卡片或勾选框选中整组（主条目 + 同款复购历史），顶部全选并实时显示「已选 X 件」；左侧面板可批量改品牌 / 分类 / 评级 / 状态，未勾选属性保持不变，单事务批量写入并标记待同步；多选在主页与各筛选结果下生效，仅管理员可用。 | [`2e5aa05f9a`](https://github.com/laobaoshushu/collection-keeper/commit/2e5aa05f9a) |

| 20:53:41 | 文档 | 使用说明补充批量多选与批量修改操作章节（8.3 节）。 | [`1a3639267e`](https://github.com/laobaoshushu/collection-keeper/commit/1a3639267e) |

| 21:34:20 | 功能 | 卡片区域禁用文本选择与图片拖拽：拖曳不再选中图片和文字，只作用于物品卡片（`user-select:none`、图片 `-webkit-user-drag:none`、`draggable=false`）。 | [`fd117cfa92`](https://github.com/laobaoshushu/collection-keeper/commit/fd117cfa92) |

| 21:38:21 | 功能 | 修复搜索框被浏览器自动回填历史值（如莫名出现 `main`）：页面初始化与加载完成后各清一次残留值，正常手动输入不受影响。 | [`bd4d7640ff`](https://github.com/laobaoshushu/collection-keeper/commit/bd4d7640ff) |

| 21:46:56 | 功能 | 左键拖曳拉框多选：批量模式下按住左键拖出蓝色半透明矩形，框到的卡片实时高亮并归入选中集，可多次叠加；点选与框选混用，单击（位移≈0）仍走点选切换；矩形与卡片按 `getBoundingClientRect` 相交判定。 | [`22a1239900`](https://github.com/laobaoshushu/collection-keeper/commit/22a1239900) |

| 21:49:30 | 文档 | 使用说明补充拖拽拉框多选操作说明。 | [`b1679782f2`](https://github.com/laobaoshushu/collection-keeper/commit/b1679782f2) |

| 22:00:11 | 功能 | 拉框起点放宽到整个主区（侧边栏右边缘起即可，不必先落到卡片上）；顶部「批量管理」按钮改为开关——再点一次即退出，与侧栏「退出」同效，进入后按钮文案变为「✓ 完成」。 | [`6df7e54b5d`](https://github.com/laobaoshushu/collection-keeper/commit/6df7e54b5d) |

| 22:00:14 | 文档 | 使用说明补充批量按钮开关与边缘起框选说明。 | [`5c77e21e30`](https://github.com/laobaoshushu/collection-keeper/commit/5c77e21e30) |

| 22:50:28 | 文档 | README 更新：补充批量多选 / 框选 / 批量修改功能、好物标识与 PWA 图标、架构目录。 | [`97e68335db`](https://github.com/laobaoshushu/collection-keeper/commit/97e68335db) |

| 00:14:35 | 功能 | 批量管理新增「合并所选为同款」：勾选 ≥2 件物品后合并成一张卡片，购买日期最新者为主条目，其余折叠进该卡「同款记录」；仅建立手动同款分组（条目新增可选 `mergeKey` 标识），不删除任何物品数据，单条编辑保存后分组关系保留。主页及分类 / 品牌 / 星级 / 状态 / 搜索筛选结果下均可用。 | [`c8376df39f`](https://github.com/laobaoshushu/collection-keeper/commit/c8376df39f) |
| 00:14:35 | 文档 | README 批量小节与使用说明 8.3 补充合并为同款步骤、主条目取最新日期与分组保留说明。 | [`745efa3720`](https://github.com/laobaoshushu/collection-keeper/commit/745efa3720) · [`eb30e8662e`](https://github.com/laobaoshushu/collection-keeper/commit/eb30e8662e) |

| 00:31:52 | 修复 | 物品清单超过 1MB 后，GitHub Contents API 不再内联返回 content（encoding 为 none、content 为空），页面直接解析空内容报「Unexpected end of JSON input」导致同步失败。新增统一读取：contents API 取不到 content 时回退 raw 站点拉取物品 / 图片清单，同时保留 sha 供后续写入。 | [`41275e39c3`](https://github.com/laobaoshushu/collection-keeper/commit/41275e39c3) |

| 08:46:32 | 界面 | 物品编辑弹窗调整排版：商品图与订单截图上传区从大图预览下方移到表单字段（名称、品牌、价格、日期、状态、分类、来源、评级、评语）之后，置于弹窗最下端；各上传控件与事件绑定不变。 | [`dab9e6a2d9`](https://github.com/laobaoshushu/collection-keeper/commit/dab9e6a2d9) |

| 08:59:39 | 修复 | 同步鉴权：自动清洗令牌中混入的空白、换行与中英文引号，避免粘贴脏值被 GitHub 判为 Bad credentials；401 / 403 给出明确提示（令牌无效或过期请重新登录 / 无仓库权限），不再只显示笼统的 HTTP 状态码。 | [`59c41795b1`](https://github.com/laobaoshushu/collection-keeper/commit/59c41795b1) |
| 09:02:46 | 界面 | 左上角「好物」logo 与副标题整体可点击：点击返回首页，一键清除分类、品牌、星级、来源、状态与搜索词等全部筛选条件并回到页面顶部；移动端同时收起侧栏抽屉。 | [`eae18e3215`](https://github.com/laobaoshushu/collection-keeper/commit/eae18e3215) |
| 10:02:01 | 界面 | 调整 logo 入口悬停效果：移除灰底背景与变色反馈，鼠标移过仅显示可点击手型指针，配色保持不变。 | [`2400fc6d31`](https://github.com/laobaoshushu/collection-keeper/commit/2400fc6d31) |
| 10:04:56 | 维护 | 页面头加入禁止缓存标记（no-cache / no-store），避免浏览器加载旧版 HTML，导致样式改动不生效。 | [`578d51f72f`](https://github.com/laobaoshushu/collection-keeper/commit/578d51f72f) |
| 10:17:41 | 功能 | 品牌标签升级为通用标签体系：① 详情弹窗新增「标签」编辑区，回车或中英文逗号 / 分号 / 顿号即可添加，已有标签以可删除小标签（✕）移除；② 批量管理新增「追加标签」，勾选后可给所选物品批量追加标签，保留原有标签、不覆盖；③ 侧边栏「品牌标签」改为「标签」，标签云聚合品牌与自定义标签，点击按标签筛选，卡片标签也可点击筛选；④ 标签纳入搜索范围。旧数据无标签时自动兼容为空。 | [`aea25761f2`](https://github.com/laobaoshushu/collection-keeper/commit/aea25761f2) |
| 10:36:25 | 功能 | 商品图与订单截图合并为一个多选上传入口：`#fileImages` 支持一次选多张，系统离线 OCR 后由 `classifyShot()` 按订单号、实付金额、待收货、物流等特征自动判定订单页 / 商品页，商品图作封面与详情大图，订单截图入缩略条仅用于识别金额、日期、订单号；判类 OCR 带 5 秒超时兜底，失败按「已有封面 → 订单，否则 → 商品」分流。同时修复移动端点击「选择图片」无反应：按钮不再先读剪贴板，直接拉起本地选图；上传区禁用文本选择与长按系统粘贴菜单（`user-select:none` / `contextmenu` 拦截 / `touch-action:manipulation`）。移除旧双区域 DOM、`orderPasteMode`、`chooseProductImage`、`readClipboardImage` 等遗留代码。 | [`233e84b6ba`](https://github.com/laobaoshushu/collection-keeper/commit/233e84b6ba) |
| 10:37:58 | 文档 | README、使用手册、设计文档同步多选上传与自动判类分流说明，移除旧的「商品图 / 订单截图双区域」「点区域高亮等待粘贴」等过时描述。 | [`9c5682b6b9`](https://github.com/laobaoshushu/collection-keeper/commit/9c5682b6b9) · [`7a0e5814a3`](https://github.com/laobaoshushu/collection-keeper/commit/7a0e5814a3) · [`8962c92716`](https://github.com/laobaoshushu/collection-keeper/commit/8962c92716) |
| 11:02:16 | 修复 | 排查手机端新物品封面暂显问号：核对云端清单与 `index_img/` 目录，747 个引用图片 0 缺失、文件完好，桌面端加载正常；判断为 GitHub Pages 新图发布延迟、边缘节点 503 与本地缓存所致。① 页面增加全局图片 `error` 捕获，加载失败 1.2 秒后自动重试一次（追加时间戳绕缓存），同图只重试一次；② Service Worker 商品图由缓存优先改为网络优先、失败回退缓存，避免旧缓存长期占位，缓存版本升至 v1.2。 | [`7048611c51`](https://github.com/laobaoshushu/collection-keeper/commit/7048611c51) · [`deae3fd5dd`](https://github.com/laobaoshushu/collection-keeper/commit/deae3fd5dd) |
| 11:14:52 | 修复 | 价格识别只认订单页成交价：① 商品页解析（`parseProductText`）不再回带价格，商品页的划线价 / 券前价 / 规格起价不会再被当成成交价填入价格框；纯商品 OCR 路径（`fillFromOcr`）同步移除商品页取价。② 订单页兜底取价跳过同行含「单价 / 原价 / 划线 / 优惠 / 红包 / 运费 / 券 / 已售 / 补贴 / 抵扣 / 积分 / 满减 / 立减 / 起价」的非成交行；成交档位仍按实付价 > 自动扣款 > 实付款(>0) > 合计 > 可信成交行顺序取值。单测覆盖实付优先、合计兜底、划线价剔除、先用后付 0 元、红包行跳过、纯单价行留空。 | [`d7ec695946`](https://github.com/laobaoshushu/collection-keeper/commit/d7ec695946) |
| 11:19:55 | 修复 | 手机端「添加收藏」按钮不再弹出系统粘贴菜单：① 移除按钮点击时自动 `navigator.clipboard.readText()` 读剪贴板的行为（iOS 会据此弹粘贴授权浮层）；商品链接改由弹窗内粘贴事件带入（`clipboardData` 随事件给出，无需剪贴板授权），拆出 `importProductLink(text)` 复用；② 按钮、弹窗、上传槽、卡片统一加 `-webkit-touch-callout:none` 与 `user-select:none`，并全局拦截 `contextmenu`（输入框 / 文本域 / 下拉除外），禁用长按弹出的复制 / 粘贴上下文菜单。 | [`3090726e85`](https://github.com/laobaoshushu/collection-keeper/commit/3090726e85) |
| 11:40:00 | 优化 | 同步由全量覆盖改为轻量增量：① 评级（`ratings.json`）先拉远端为底深拷贝，只把本机有评分 / 评语且与远端不同的条目合并覆盖；本机未评的条目不覆盖、也不删除其他设备已存评级；墓碑置 `deleted`；无差异则跳过整文件写入（抽出纯函数 `mergeRatingsEntries` 便于单测）。② 物品清单保持「远端为底 + 时间戳 / 墓碑合并 + JSON 比对，无变化不 PUT」；图片文件维持逐条脏集合增量上传。受 GitHub Contents API 单文件限制，读取仍需全量拉取，增量体现在写入侧。 | [`6fd1d822ed`](https://github.com/laobaoshushu/collection-keeper/commit/6fd1d822ed) |
| 11:48:00 | 文档 | README 同步说明改为增量语义并补 2026-12-18 迭代记录；DESIGN §10.3 推送步骤、§10.1 ratings 数据契约与「读取全量、写入增量」约束同步对齐。 | [`315753bada`](https://github.com/laobaoshushu/collection-keeper/commit/315753bada) · [`6c5f8b7c49`](https://github.com/laobaoshushu/collection-keeper/commit/6c5f8b7c49) |
| 12:05:00 | 修复 | 手机端批量管理选择框点选无效：探针发现真实触摸只触发 `mousedown/mouseup`、合成 `click` 丢失——根因是拉框 `mouseup` 末尾无条件 `render()` 重建卡片 DOM，销毁了即将接收 click 的元素。改为：① 拉框元素延迟到第一次 `mousemove` 再创建，单击时 `mousedown` 不改动 DOM；② `mouseup` 仅在发生拖拽位移（拉框）时才框选并重渲染，单纯单击不重渲染。点选 / 再点取消、桌面拉框多选回归验证通过。 | [`a55eae82f8`](https://github.com/laobaoshushu/collection-keeper/commit/a55eae82f8) |
| 12:12:00 | 样式 | 减弱批量管理点选抖动：批量模式下禁用卡片 hover 的 `translateY(-3px)` 上浮位移，避免选中 / 取消时上浮回弹造成抖动，仅保留描边与阴影反馈；普通浏览的 hover 上浮保持不变。 | [`67ac83c5d9`](https://github.com/laobaoshushu/collection-keeper/commit/67ac83c5d9) |
| 12:26:00 | 性能 | 消除批量点选整列表重绘：点选 / 全选 / 清空原先每次触发全量 `render()` 重建网格，手机端反复重绘与图片重解码导致闪跳；抽出 `refreshSelectionUI()` 只局部切换卡片勾选样式与已选计数，不再重建网格 DOM。批量模式卡片过渡收紧为只保留 `box-shadow`，去掉残留 transform 过渡。点选 / 全选 / 清空 / 拉框多选回归通过。 | [`27525a144f`](https://github.com/laobaoshushu/collection-keeper/commit/27525a144f) |
| 12:38:00 | 性能 | 拖拽拉框选择消除抖动：拉框进行中给 `body` 挂 `boxing` 标记并禁用卡片一切过渡，避免 `mousemove` 反复切换选中态触发阴影 / 位移动画；拖拽结束后由 `refreshSelectionUI()` 局部刷新选中态与计数，不再全量重建网格。完整拉框多选回归通过。 | [`6481830137`](https://github.com/laobaoshushu/collection-keeper/commit/6481830137) |
| 12:52:00 | 性能 | 彻底取消批量模式动画：① 进入 / 退出批量不再全量 `render()` 重建网格，抽出 `renderStatLine()` 只刷新顶部统计行，配合 `refreshSelectionUI()` 局部同步卡片勾选样式，网格卡片 DOM 保持不变；② 批量模式下卡片及其操作按钮 `transition` 全部禁用，`transform` 置 none，不做位移 / 阴影闪动；拉框、点选、全选、清空回归通过。 | [`0336b2075d`](https://github.com/laobaoshushu/collection-keeper/commit/0336b2075d) |

| 13:10:00 | 功能 | 搜索框优化：① 标签作为独立匹配维度，名称 / 品牌 / 标签 / 评论 / 备注任一命中即出结果；② 输入英文字母时，按名称、品牌的全拼子串与首字母缩写匹配中文物品（内联 1534 个当前用字的精简拼音字典，`WeakMap` 缓存拆分结果，未覆盖汉字回退原文包含匹配，不影响中文检索）。桌面回归：中文原名、品牌英文型号、全拼、首字母缩写、标签词命中正确，噪声词 0 结果，610 条中文名首两字 0 漏搜。 | [`e6c710b8a1`](https://github.com/laobaoshushu/collection-keeper/commit/e6c710b8a1) |
| 13:12:00 | 文档 | README、使用手册搜索小节与设计文档补充标签维度、拼音全拼 / 首字母缩写匹配说明。 | [`8d3a50354c`](https://github.com/laobaoshushu/collection-keeper/commit/8d3a50354c) · [`a551efcae2`](https://github.com/laobaoshushu/collection-keeper/commit/a551efcae2) · [`cd5bfaf71a`](https://github.com/laobaoshushu/collection-keeper/commit/cd5bfaf71a) |

| 13:40:00 | 界面 | 侧栏两处调整：① 标签云区分品牌标签与自定义（非品牌）标签，自定义标签以蓝色描边 + 浅蓝底排在最上方，品牌标签保持灰色样式，点击筛选与高亮逻辑不变；② 分类栏新增折叠按钮（⌄/⌃），与标签云折叠模式一致，可整体收起 / 展开分类列表与新增分类输入框，折叠不清空已选分类。 | [`6d3503aa6a`](https://github.com/laobaoshushu/collection-keeper/commit/6d3503aa6a) |
| 13:42:00 | 文档 | README 与使用手册补充分类折叠、自定义标签蓝框置顶说明。 | [`2b2f5ae38c`](https://github.com/laobaoshushu/collection-keeper/commit/2b2f5ae38c) · [`41148c2386`](https://github.com/laobaoshushu/collection-keeper/commit/41148c2386) |

| 14:20:00 | 功能 | 搜索框前缀限定 + 标签多选：① 输入 `品牌 ` / `brand ` 后仅搜品牌字段，输入 `标签 ` / `tag ` 后仅搜标签（品牌标签 + 自定义标签），前缀词在输入框内分色（品牌蓝、标签红，倒影层实现）；② 标签筛选由单选改为多选，可勾选多个标签，物品命中任一即列出（OR），卡片标签与侧栏标签云均可勾选 / 取消，顶部按标签逐个显示可清除 chip；修复卡片标签点击时内层变量遮蔽导致的报错。 | [`ed400f2b34`](https://github.com/laobaoshushu/collection-keeper/commit/ed400f2b34) |
| 14:22:00 | 文档 | README、使用手册、设计文档同步搜索前缀限定与标签多选说明。 | [`d05a6e39b1`](https://github.com/laobaoshushu/collection-keeper/commit/d05a6e39b1) · [`b18e743baa`](https://github.com/laobaoshushu/collection-keeper/commit/b18e743baa) · [`82c95c3c2d`](https://github.com/laobaoshushu/collection-keeper/commit/82c95c3c2d) |

## 后续维护约定

后续每次发布建议继续记录：北京时间、修改类型、具体内容、影响范围、验证方式和提交 SHA。功能修改、物品数据变更、用户评级同步和纯文档维护应分开标注，便于快速定位历史。
