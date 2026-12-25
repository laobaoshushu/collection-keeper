# Collection Keeper 开发设计文档

> 面向后续维护者与二次开发者。说明项目的设计目标、分层结构、数据契约、本地持久化、GitHub 同步协议、关键算法、离线缓存策略与已知约束。
> 面向使用者的操作说明见 [USER_MANUAL.md](USER_MANUAL.md)，项目定位与功能概览见 [README.md](README.md)，历史变更见 [CHANGELOG.md](CHANGELOG.md)。
>
> 当前版本：**V1.2**（2026-12-18）· 主页面 `index.html` · 线上仓库 `laobaoshushu/collection-keeper` · 站点 `https://laobaoshushu.github.io/collection-keeper/`

---

## 1. 设计目标

这是一款「个人已购物品收藏夹」，核心诉求是：

1. **轻量、可静态托管**：原生 HTML/CSS/JavaScript，无构建步骤、无前端框架、无后端服务，直接由 GitHub Pages 托管。
2. **软件与数据分离**：页面本体不含任何个人物品数据；物品、图片、评级全部存放在仓库的 `data/` 与 `index_img/` 目录，软件可以被他人拿去单独部署。
3. **本机优先、云端备份**：日常浏览与编辑走浏览器本地存储（IndexedDB + localStorage）；管理员点「同步」后，完整增删改、分类、评级、评语、图片才写入 GitHub；清掉浏览器或换设备后，可从云端完整恢复。
4. **低录入成本**：支持淘宝 / 京东订单页 + 商品页双截图识别，自动填充标题、品牌、价格、日期、店铺、规格、分类；可再接可选的多模态大模型提高识别准确率。
5. **隐私可控**：令牌、AI Key 只存本机浏览器，不写进页面源码或仓库；公开仓库内不录敏感信息。

---

## 2. 技术选型与运行形态

| 维度 | 选型 | 说明 |
| --- | --- | --- |
| 页面 | 原生 HTML + 内联 CSS + 原生 JS | 主应用集中在单文件 `index.html`（样式 `<style>`、逻辑 `<script>`） |
| 渲染 | 直操 DOM + 事件委托 | 卡片分块渲染，避免一次性生成几百张卡片卡顿 |
| 本地数据库 | IndexedDB | 物品主体记录，`collection_db / items`，keyPath `id` |
| 本地键值 | localStorage | 登录态、AI 配置、dirty 标记、删除墓碑、分类时间戳、缓存清单 |
| 远程存储 | GitHub Contents API + raw CDN | 读写走 `api.github.com`，只读拉取走 `raw.githubusercontent.com` |
| 离线外壳 | Service Worker + Web App Manifest | PWA：独立窗口可秒开、断网可浏览外壳与已缓存图片 |
| 内置 OCR | Tesseract.js 5（jsDelivr CDN） | 中文 `chi_sim` + 英文 `eng`，离线可用的兜底识别 |
| 可选识别 | OpenAI 兼容多模态接口 | 方舟 / 百炼(通义 VL) / 智谱 / Moonshot 等，`/chat/completions` 传图 |
| 部署 | GitHub Pages 静态托管 | `main` 分支即发布分支，无需构建 |

**不引入**：打包工具、React/Vue、Node 运行时、数据库服务端、账号体系（鉴权直接复用 GitHub PAT）。

---

## 3. 仓库目录结构

```
collection-keeper/
├── index.html            # 主收藏夹应用：样式 + 视图 + 领域逻辑 + 本地/远程持久化（单文件）
├── orders.html          # 订单跟踪页（独立小应用：网购订单/物流跟踪）
├── orders-app.js        # 订单跟踪页逻辑（云端读写、合并、渲染、识别调用）
├── orders-parse.js      # 订单截图文本解析（平台/单号/价格/地址/快递/时效/商品名）
├── manifest.json        # PWA 清单（名称、图标、standalone 外壳、主题色）
├── sw.js                # Service Worker：外壳/数据/图片/静态资源分路由缓存
├── VERSION              # 版本号与形态说明（页面侧栏徽标以此为准）
├── README.md            # 项目定位、功能概览、文档导航
├── USER_MANUAL.md       # 使用者操作说明
├── CHANGELOG.md         # 完整更新日志
├── DESIGN.md            # 本文档
├── data/
│   ├── items.json       # 完整物品清单（主数据源：全部字段、分类、删除墓碑）
│   ├── images.json      # 物品 ID → 商品图/封面图路径与更新时间的关联清单
│   ├── ratings.json     # 旧版兼容：评级与个人评语（已有完整记录的 ID 以 items.json 为准）
│   └── orders.json      # 订单跟踪页数据（{ version, updatedAt, orders: [] }）
├── index_img/           # 商品图 / 封面图（内容哈希命名）
├── icons/               # PWA 与主屏图标（192/512/maskable/apple-touch 等）
├── archive/v1-2026-12-09/  # V1.0 定版前「数据内嵌」形态快照，仅用于回滚，不参与线上运行
└── push/                # 本地开发/推送中间产物（非线上运行依赖）
```

---

## 4. 应用组成

### 4.1 主收藏夹页 `index.html`

用户日常使用的界面：侧栏（分类 / 星级 / 标签云 / 工具）+ 主区（搜索 + 统计行 + 卡片网格）+ 编辑模态框 + 管理员登录模态框。

页面内部分为五个逻辑层（代码中以注释分块）：

| 层 | 职责 | 主要代码位置 |
| --- | --- | --- |
| 视图层 | 渲染分类/品牌/星级/卡片网格、模态框、筛选 chips；事件委托；分块渲染 | `renderCats / renderBrands / renderRatings / renderGrid / cardHtml` |
| 识别层 | 图片预处理与裁剪、Tesseract OCR、AI 多模态调用、文本字段解析、自动分类、两图合并 | `recognizeImage / runOcrProductShot / aiOcr / parseOrderText / parseProductText / mergeInfo / guessCategory` |
| 领域层 | 物品模型、品牌归一、同款分组与复购历史、评分、备注拼装 | `canonicalBrand / groupKey / sameProduct / buildGroups / buildComment` |
| 本地持久层 | IndexedDB 读写、localStorage 键位（登录态、dirty、墓碑、分类时间） | `openDB / tx / dbAll / dbPut / dbDel / dbPutMany` 及各 `ck_*` 存取函数 |
| 远程同步层 | GitHub 鉴权、拉取 / 推送、冲突合并、图片上传与清单、评级兼容同步 | `loginWithToken / pullItems / pullImages / pullRatings / syncImages / syncItems / pushRatings` |

### 4.2 订单跟踪页 `orders.html / orders-app.js / orders-parse.js`

一个并行的轻量模块：记录网购订单的平台、状态、商品、规格、订单号、快递公司与单号、地址、预计送达、取件码，快递单号跳转快递 100 查询。

- 数据独立存 `data/orders.json`，结构 `{ version, updatedAt, orders: [] }`。
- 复用主站的同一套 PAT（`ck_token`）、同一仓库；合并规则为按 `updatedAt` 最后写入优先。
- 截图解析在 `orders-parse.js`：判定平台、抽订单号、价格、地址、联系人、电话、快递公司与单号、时效、状态、取件码、商品名。
- 与主收藏夹通过 `items.json` 解耦，互不读写对方记录。

---

## 5. 数据模型与契约

### 5.1 `data/items.json`（主数据源）

顶层结构：

```json
{
  "version": 1,
  "updatedAt": "2026-12-16T09:07:10.000Z",
  "cats": ["数码电子", "服饰鞋包", "..."],
  "catsUpdatedAt": 1796825831450,
  "entries": { "seed_new_662": { ...条目... } }
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `version` | number | 数据格式版本，当前为 `1` |
| `updatedAt` | string(ISO) | 清单最近更新时间 |
| `cats` | string[] | 当前分类列表 |
| `catsUpdatedAt` | number(ms) | 分类列表最近修改时间戳，用于分类整体合并（见 §8.3） |
| `entries` | object | 以物品 `id` 为键的条目字典 |

### 5.2 物品条目字段

| 字段 | 类型 | 取值 / 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | string | `seed_new_xxx` / `it_...` | 物品唯一标识，IndexedDB keyPath |
| `name` | string | ≤90 字符 | 商品标题 |
| `brand` | string | 可空；规范形态：纯中文 / 纯英文 / `中文(英文)` | 品牌，归一后写入；自动作为一个标签参与标签筛选 |
| `tags` | string[] | 可空数组；去重、去空 | 自定义标签；详情里回车或中英文逗号 / 分号 / 顿号分隔添加，可单个删除；批量追加去重不覆盖 |
| `price` | number \| null | 单位元，两位小数 | 成交价；取不到留空，不猜测 |
| `purchaseDate` | string \| `""` | `YYYY-MM-DD` | 购买日期 |
| `expiryDate` | string \| `""` | `YYYY-MM-DD` | 到期日期（默认购买日 + 一年） |
| `status` | string | `全新` / `使用` / `已退役` / `退货` / `丢弃` | 物品状态 |
| `category` | string | 分类名，须在 `cats` 内 | 所属分类 |
| `source` | string | `淘宝` / `京东` / `其他` | 订单来源 |
| `rating` | number | `0`–`5` 整数 | 个人星级；`0` 表示未评分 |
| `comment` | string | — | **订单识别备注**：店铺、规格、订单号等，带 `[JD]` / `[T]` 前缀；由截图识别拼出 |
| `myNote` | string | — | **个人评语**（使用感受、优缺点、是否推荐），与订单备注分开 |
| `imgProduct` | string | 仓库相对路径，或 `data:image/...` 内联 | 商品图；内联 base64 表示尚未上传 |
| `imgCover` | string | 同上 | 封面图；缺省时回退 `imgProduct` |
| `imgOrder` | string | 路径 / `""` | 订单截图（当前版本不入库展示，多为空） |
| `createdAt` | string | `YYYY-MM-DD` 或 `""` | 创建日期 |
| `updatedAt` | number(ms) | 毫秒时间戳 | **冲突合并的依据**：比较本地与云端新旧 |
| `trashed` | boolean | 可空，默认 `false` | **软删除标记**：进入「已删除物品」特殊分类，默认列表与分类栏不可见；在该视图再次删除才写 `deleted` 墓碑彻底移除 |
| `hidden` | boolean | 可空，默认 `false` | **隐藏标记**：进入「隐藏」特殊分类，默认列表与分类栏不可见；与 `trashed` 互斥，恢复即同时清除两者 |
| `deleted` | boolean | 仅云端墓碑条目 | 彻底删除标记；被彻底删除的物品以墓碑形式保留在 `entries` 中，不保留完整条目 |

> 字段语义区分：`comment` 来自订单截图识别（店铺/规格/单号），`myNote` 是使用者自己写的评语；两者分别展示、分别同步。

### 5.3 关联与兼容清单

**`data/images.json`**：物品图片路径关联，`entries[id] = { imgProduct, imgCover, updatedAt(ISO) }`。

**`data/ratings.json`**：评级兼容层，`entries[id] = { rating, myNote }`。已有完整物品记录的 ID 以 `items.json` 为准；`pullRatings` 只补齐不在完整清单里的历史条目；推送时以云端为底增量合并，本机未评的条目不覆盖、不删除云端其他设备数据。

**`data/orders.json`**：订单跟踪页数据，`{ version, updatedAt, orders: [...] }`。订单条目字段：`id`、`platform`（淘宝/京东/拼多多/抖音/其他）、`status`（待发货/运输中/派送中/已签收/异常）、`itemName`、`spec`、`orderNo`、`expressCompany`、`expressNo`、`address`、`contact`、`phone`、`eta`、`pickup`、`updatedAt`。

### 5.4 枚举值约定

- **状态 `status`**：`全新` / `使用` / `已退役` / `退货` / `丢弃`
- **来源 `source`**：`淘宝` / `京东` / `其他`（卡片颜色：淘宝橙、京东红、其他灰）
- **评分 `rating`**：`0`（未评）/ `1`–`5`
- **默认分类**：数码电子、服饰鞋包、家居生活、个护健康、食品茶饮、车品出行、美妆个护、图书文具、收藏爱好、其他；AI 识别可选分类在此基础上含「订阅服务」。

---

## 6. 本地持久化

### 6.1 IndexedDB

- 库名 `collection_db`，对象仓库 `items`，`keyPath: 'id'`。
- 封装：`openDB()` 打开库；`tx(mode, fn)` 统一事务；`dbAll / dbPut / dbDel / dbPutMany` 读写。
- `dbPutMany` 一个事务批量写入，避免几百条种子逐条开事务拖慢首屏。
- 本地库只保留使用者自己的记录；启动时按删除墓碑清掉本机已删条目。

### 6.2 localStorage 键位

| 键 | 内容 | 说明 |
| --- | --- | --- |
| `ck_token` | GitHub PAT 明文 | 管理员令牌；**只存本机，不上传仓库、不写页面源码** |
| `ck_user` | 登录用户名 | 登录后展示 |
| `ck_ai_ocr` | `{ base, model, key }` | 可选 AI 多模态配置；只存本机，截图会发往该服务商 |
| `ck_deleted` | string[] | 已删除条目 ID 集合（墓碑） |
| `ck_deleted_times` | `{ id: ms }` | 每条删除时间，用于墓碑时间比较 |
| `ck_items_dirty` | string[] | 本地已改、尚未推送云端的物品 ID |
| `ck_image_dirty` | string[] | 本地图片待上传 / 待更新的物品 ID |
| `ck_cats_updated` | number(ms) | 分类列表本地修改时间 |
| `collection_cats` | string[] | 本机缓存的分类列表 |
| `ck_orders_v1` | `{ version, updatedAt, orders }` | 订单跟踪页本机缓存 |
| `ck_orders_deleted` | string[] | 订单跟踪页本机删除墓碑 |

> 判定管理员：`isAdmin() = !!getToken()`。无令牌时界面为只读：隐藏「添加收藏」、导入、新增分类等管理入口。

---

## 7. 启动与初始化流程

`index.html` 末尾的 `init()` 异步流程：

1. `openDB()` 打开 IndexedDB，读出本机现有物品。
2. 按 `ck_deleted` 墓碑清掉本机已删条目。
3. 从 `collection_cats` 恢复分类，与默认分类合并去重。
4. 物品按 `updatedAt` 降序排列，填充分类下拉，应用鉴权 UI，先渲染本机数据（离线也能看）。
5. 延迟 1.2 秒后依次拉取云端：`pullItems()` → `pullImages()` → `pullRatings()`，用云端数据补齐 / 更新本机。
6. `load` 事件后注册 `sw.js`；注册失败不影响页面使用。

---

## 8. 浏览、筛选与分组

### 8.1 筛选维度

`filteredItems()` 在本机 `items` 上叠加条件：分类、标签、星级、来源、状态、关键词。标签为多选集合 `activeTags`，物品须同时命中全部已选标签才通过（AND 交集）。默认列表排除 `trashed`（已删除）与 `hidden`（隐藏）条目。关键词由 `matchKeyword()` 判定：默认在名称 / 品牌 / 标签 / 订单备注 / 个人评语任一原文子串命中即通过；纯字母数字关键词再按名称、品牌的全拼子串与首字母缩写匹配（内联精简拼音字典，`WeakMap` 缓存拆分结果，未覆盖汉字回退原文包含匹配）。搜索前缀由 `parseSearch()` 解析：开头 `品牌 / brand ` 仅匹配品牌字段，`标签 / tag ` 仅匹配标签（品牌标签 + 自定义标签），前缀词在输入框倒影层分色（品牌蓝、标签红）；整词输入纯中文 `已删除` / `隐藏` 才分别进入两个受保护特殊分类视图，带后缀的普通关键词不触发。条件可叠加；卡片上的分类、来源、状态、标签可点击勾选 / 取消；统计行显示当前筛选 chips，标签 chip 可单项清除。

**特殊分类（软删除 / 隐藏）**：`trashed`、`hidden` 作为条目字段随 `items.json` 同步，默认不进分类栏、不进卡片流、不计入标签云与评级统计；仅搜索对应中文整词时暴露。已删除视图内的物品提供「恢复」（清除 `trashed/hidden` 并清本地墓碑）与「彻底删除」（写 `deleted` 墓碑、移出本机）两个操作；隐藏视图提供「恢复」。从这两个分类移除后物品回到正常收藏。

### 8.2 同款折叠与复购历史

同款条目折叠为一张卡片，最新一条为主条目，其余收入「同款记录」展开。分组分两层：

1. **确定性分组 `groupKey(it)`**
   - 手动归组：`MANUAL_MERGE` 中按 ID 指定同组（标题差异过大、通用规则认不出的个别同款）。
   - 货号分组：同品牌 + 名称中 6–8 位货号（`skuOf`）一致。
   - 否则按「规范化名称 + 品牌」分组。
2. **相似款合并 `sameProduct(a, b, cache)`**（同品牌前提下）
   - 品牌先规范化去空格 / 标点 / 大小写。
   - **规格指纹 `specsOf`**：抽出 `g/kg/ml/cm/只/卷/袋/包/片/张/支/瓶/盒…` 等规格组合；双方规格都 ≥2 且互相包含，主名二元组覆盖率 ≥0.6，判为同款。
   - **数字指纹 `numPrint`**：名称中所有数字（忽略 19xx/20xx 年份）；数字集合相同且主名二元组覆盖率 ≥0.75，判为同款。用于区分型号、容量、克重、号数（如 5 号与 7 号电池、50g 与 100g 金条）。
   - **主名相似度**：去掉规格、数字、标点后取二元组集合（`bigramSet`），双向取最大覆盖率。

组内按 `byDateDesc`（购买日期优先，兜底 `updatedAt`）取最新为主条目；历史记录按时间倒序。历史条目的名称差异用 `diffName` 去掉公共前缀，展示不同色 / 规格。

### 8.3 渲染性能

- 卡片分块渲染：首屏先出 30 张，之后每批 80 张 `setTimeout` 补入；`renderToken` 防止旧渲染循环覆盖新结果。
- 网格点击统一在 `#grid` 上事件委托，不为每张卡挂监听。
- 图片 `loading="lazy" decoding="async"`。
- 编辑保存后重建时一次性铺满，避免分批插入导致页面高度骤降、滚动位置跳走。

### 8.4 品牌归一与建议

- `brandParts` 拆出中文段与英文段；`normBrand` 去空格 / 标点 / 大小写。
- `canonicalBrand`：输入写法若与已有品牌仅空格、括号、大小写差异，或中文段完全相同且库里唯一候选，统一成已有写法；否则保留原文。
- 输入品牌时 `brandMatches` 按规范化相等 > 包含 > 中文段匹配 > 英文段匹配打分，结合使用次数排序，浮最多 8 条建议。

---

## 9. 录入与识别链路

### 9.1 双截图分工

| 截图 | 负责字段 | 处理 |
| --- | --- | --- |
| 商品页截图（手机整屏，高宽比 ≥1.55） | 名称、规格、分类、封面 | `cropProductShot` 取 11%–37.5% 高度、4:3 居中裁出主图当封面；整图 OCR / AI 识别标题与规格 |
| 订单页截图 | 实付金额、下单日期、订单号、店铺、来源 | 预处理放大 + 提对比度后识别；只参与识别，不作为图片 |

上传入口合并为单一多选区（`#fileImages` multiple）：每张图先离线 OCR，`classifyShot()` 按订单号（12–24 位 / 18–20 位纯数字）与订单特征词（实付、合计、待收货、物流等 ≥2 词）判定 `order` / `product`；判类 OCR 带 5 秒超时兜底，失败时按「已有封面 → 订单，否则 → 商品」启发式分流。商品图走 `handleFile`（封面 + 商品识别），订单图走 `handleOrderFile`（缩略条 + 订单识别）。

两图任意顺序上传，`mergeInfo()` 合并：标题取更长的一条；金额与日期以订单页为准；来源按淘宝 / 京东特征判定；分类在用户未手动改过时自动猜测。**只填空字段，已有内容不覆盖。**

### 9.2 文本解析规则

- **金额 `pickAmount`**：实付价 > 先用后付自动扣款 > 实付款(>0) > 合计/总计/付款金额 > 任意 ¥ 金额；过滤「¥4.5 起」这类起价；兼容 OCR 把 ¥ 认成 Y。
- **日期 `dateFromText`**：带年份优先；只有「12月8日」按当年推算，晚于今天则退回上一年。
- **订单号**：优先「订单号/编号：」后的串，退化 18–20 位纯数字。
- **店铺名**：优先「旗舰店/工作室/生活馆…」结尾短行，回退 88VIP/好评率前方店名；仍不确定时把店名行裁出放大 2.5 倍二次识别，结果含英文或符号判为认歪，留空提示手填。
- **规格**：认「规格/颜色/尺码/型号」行，兼容 `【1个】[2件]` 等包装写法。
- **标题**：剔除状态、金额、订单号、规格等噪音行；相邻两行拼接；商品页先定位「已售/优惠后/券满/月销」锚点，再取其后两行。
- **分类 `guessCategory`**：11 个分类各配关键词表，按命中关键词总长度打分，分高者胜；都不命中归「其他」。
- **来源 `inferSource`**：先看 `source` 字段；缺失时按备注前缀 `[JD]`→京东、`[T]`→淘宝，否则其他。
- **备注 `buildComment`**：拼成 `[JD]/[T] 店铺：…；规格：…；订单号 …`；用户手动改过后不再覆盖。

### 9.3 识别通道

1. **AI 多模态（可选，优先）**：`aiOcr` 按订单 / 商品两类 prompt 要求模型只返回 JSON；`callAiChat` 走 OpenAI 兼容 `/chat/completions`，30 秒超时；解析后做字段清洗与日期校正（`fixAiDate` 只信月日，年份按今年 / 去年重算）。
2. **内置离线 OCR（兜底）**：`Tesseract.js` 中英双语 worker；识别失败、超时或未配置 AI 时回落。
3. **连接测试**：现场画一张带文字的图发给模型，能读出来才算连通；`aiErrHint` 把 401/403/404/429/400/402/CORS/超时翻成可读提示。

### 9.4 图片压缩与命名

- 上传前 `compressImage`：画布等比缩到最长边 1280，JPEG 0.82 质量转 dataURL。
- 入库图片命名：`index_img/{safeId}_{hash}.{ext}`，`hash` 为图片字节 SHA-256 前 12 位（`imageDataHash`）。
- 上传前先 GET 同路径，仓库已存在同图则直接复用，不重复提交。

---

## 10. GitHub 同步协议

### 10.1 鉴权与端点

- 鉴权：请求头 `Authorization: Bearer <PAT>`；令牌来自 `ck_token`。
- 常量：`REPO`、`ITEMS_PATH=data/items.json`、`IMAGES_PATH=data/images.json`、`RATINGS_PATH=data/ratings.json`。
- 只读拉取：`raw.githubusercontent.com/<repo>/main/<path>?t=<时间戳>`（绕中间缓存，仍可能有 1–5 分钟 CDN 滞后）。
- 读写：`api.github.com/repos/<repo>/contents/<path>`；写回需带当前 blob `sha`（先 GET 取 `sha`，404 视为新文件）。
- 编码：文本用 UTF-8 base64（`encodeBase64Utf8` / `decodeBase64Utf8`）；图片直接传 base64。

### 10.2 拉取（启动时）

- `pullItems()`：拉完整清单。跳过本机 dirty（未推送修改）的条目；云端 `deleted` 条目并入墓碑并从本机移除；带 `trashed` / `hidden` 的软状态条目作为完整记录保留，字段随条目覆盖；非墓碑条目按 `updatedAt` 比较，云端更新则覆盖本机；云端有、本机无则补回；分类列表按 `catsUpdatedAt` 整体更新。
- `pullImages()`：按图片清单补齐本机图片路径；跳过本机 dirty 与已在完整清单中的 ID。
- `pullRatings()`：为不在完整清单里的历史条目补齐评级 / 评语；云端墓碑条目本机一并移除。

### 10.3 推送（点同步按钮）

`pushCloud` 固定顺序：

1. `queueDataImagesForSync()`：把仍为 `data:image/` 内联图的条目排入图片待同步集合。
2. `syncImages()`：只传本次改动（dirty 集合）的图片文件到 `index_img/`，把条目内联图换成仓库路径，再整体写回 `images.json` 清单。
3. `syncItems()`：以云端清单为底合并本机条目、分类、墓碑，按时间戳 / 墓碑判冲突；JSON 比对无差异则跳过 `items.json` 写入，不做整文件覆盖。
4. `pushRatings()`：以云端 `ratings.json` 为底深拷贝，只把本机有评分 / 评语且与云端不同的条目合并覆盖；本机未评的条目不覆盖、不删除其他设备数据；墓碑置 `deleted`；无差异跳过 `ratings.json` 写入（合并规则见纯函数 `mergeRatingsEntries`）。

### 10.4 冲突合并规则

- **增量写入约束**：GitHub Contents API 单文件只支持整文件读取 / 覆盖，无法片段更新；读取仍需全量拉取，增量体现在写入侧——无改动 / 无差异不发起整文件 PUT。

- **时间戳优先**：比较双方 `updatedAt`（毫秒），新的覆盖旧的；`itemTime` 兼容数字、数字字符串、ISO 日期。
- **本机未推送修改保护**：`ck_items_dirty` / `ck_image_dirty` 内的条目，云端旧清单不得覆盖。
- **删除墓碑**：被删 ID 记入 `ck_deleted` + `ck_deleted_times`；墓碑随清单上传，防止种子数据或其他设备把已删条目补回。另一设备在本地删除后又更新，则按最后写入优先恢复该物品。
- **分类整体合并**：分类列表作为一个整体按 `catsUpdatedAt` 比较，不用简单并集复活被删分类；本地新于云端则以本机为准推上去。
- **无字段级合并**：冲突粒度为整条条目，最后写入优先，不做逐字段三方合并。

### 10.5 图片与清单一致性

- 条目内联图必须先上传转成路径，`cloudItem` 检测到仍为 `data:image/` 会中断并提示「图片尚未上传完成」。
- 图片清单只存路径与更新时间；图片本体按内容哈希去重，同图多条目复用同一文件。

---

## 11. 离线与缓存策略（`sw.js`）

缓存名 `ck-v1.1`，安装时预缓存外壳，激活时清掉旧版本缓存并立即接管。fetch 按请求类型分路由：

| 请求类型 | 策略 | 说明 |
| --- | --- | --- |
| 页面导航 `navigate` | 网络优先，断网回退外壳 | 打开页面优先取最新 HTML，失败用缓存外壳 |
| `data/*.json` 数据清单 | 网络优先 + 缓存兜底 | 保证拿到最新数据，离线时用上次缓存 |
| `index_img/` 图片 | 缓存优先，未命中下载留存 | 已看过的图离线可见，减少重复请求 |
| 其余同源静态（图标、manifest） | 缓存优先，未命中再网络 | — |
| 跨域资源 | 不接管 | 如 jsDelivr 上的 Tesseract，直接放行 |

> Service Worker 只缓存外壳与已访问资源；数据同步仍由页面自身走 GitHub API，SW 不拦截、不代办写入。

`manifest.json` 配置 `standalone` 外壳、`portrait` 方向、背景 / 主题色与 192/512/maskable 图标。

---

## 12. 安全与隐私边界

- **PAT 权限**：建议只授权本仓库、Contents 读写；令牌仅存本机浏览器 localStorage，不写入页面源码、不上传仓库、不进公开数据。
- **AI Key**：仅本机保存；开启 AI 识别后，截图会上传到所选第三方服务商，需用户知情。
- **公开仓库**：物品名称、价格、备注、评语、图片都可被他人读取，不录入地址、电话等敏感信息。
- **输入转义**：所有渲染到 DOM 的文本经 `esc` 转义 HTML 实体，防止注入。
- **匿名接口限流**：未登录访问 GitHub API 约 60 次/小时，登录后 5000 次/小时。

---

## 13. 已知约束与局限

- **识别误差**：OCR 存在形近字认错、标题夹带空格；AI 也可能误判字段，保存前必须人工核对。
- **单文件逻辑集中**：主应用视图、领域、持久化都在 `index.html`，体量增大后可考虑拆分模块。
- **CDN 滞后**：raw 静态资源有 1–5 分钟缓存；刚推送后页面可能短暂读到旧清单，刷新或清站点数据后恢复。
- **冲突粒度**：整条最后写入优先，无字段级合并；多人同时编辑同一物品可能互相覆盖。
- **图片体积**：历史条目内嵌的 base64 图片已逐步转存 `index_img/`；新条目图片必须先上传才能完整同步。
- **平台风控**：电商链接读取可能因登录、跨域、风控或隐藏价格返回不全；隐藏价格留空不猜测。

---

## 14. 扩展点与演进路线

- **数据源可配置（V1.2 计划）**：把仓库地址、令牌、数据路径做成可配置项，便于他人独立部署自己的收藏夹。
- **模块拆分**：将识别层、同步层、分组算法从单文件抽出为独立 JS，便于测试与复用。
- **字段级合并**：在时间戳之外支持按字段最后写入，降低多人同时编辑的覆盖风险。
- **更多识别通道**：接入其他多模态服务商，或本地模型；统一识别结果 schema。

---

## 15. 关键函数索引（主收藏夹页）

| 模块 | 函数 | 职责 |
| --- | --- | --- |
| 本地库 | `openDB / tx / dbAll / dbPut / dbDel / dbPutMany` | IndexedDB 打开与事务读写 |
| 工具 | `$ / uid / esc / fmtDate / defaultExpiry / daysBetween / toast` | DOM 取值、ID、转义、日期、提示 |
| 图片 | `compressImage / loadImage / cropProductShot / ocrShopName` | 压缩、加载、封面裁剪、店名放大二辨 |
| OCR | `getOcrWorker / recognizeImage / runOcr / runOcrProductShot` | Tesseract worker 与识别流程 |
| AI | `callAiChat / aiErrHint / aiOcr / fixAiDate / getAiCfg` | 多模态调用、错误翻译、字段清洗、配置读取 |
| 解析 | `extractPrice / extractDate / extractBrand / extractTitle / pickAmount / dateFromText / parseOrderText / parseProductText / guessCategory` | 文本字段抽取与自动分类 |
| 合并 | `mergeInfo / buildComment / fillFromOcr` | 两图信息合并、备注拼装、表单回填 |
| 分组 | `groupKey / skuOf / normBrand / specsOf / mainName / bigramSet / coverRatio / statsOf / numPrint / sameProduct / byDateDesc / diffName / buildGroups` | 同款识别、指纹、历史聚合 |
| 品牌 | `brandIndex / brandParts / canonicalBrand / brandMatches / renderBrandSuggest` | 品牌归一与输入建议 |
| 标签 | `splitTags / normTag / dedupTags / itemAllTags / tagChipsHtml / renderTagChips / addTagFromInput` | 标签解析、去重、聚合与详情编辑 |
| 筛选 | `filteredItems / inferSource / renderCats / renderTags / renderRatings / renderGrid / cardHtml / filterChips` | 条件过滤与各区域渲染 |
| 物品 | `openModal / closeModal / removeItem / persist / copyItemNamePrefix` | 详情/编辑/删除/本地缓存 |
| 鉴权 | `getToken / getUser / isAdmin / applyAuthUI / loginWithToken / logout` | PAT 校验与管理员 UI |
| 墓碑/dirty | `getDelSet / saveDelSet / getDelTimes / saveDelTimes / addDel / getItemDirtySet / markItemDirty / getImageDirtySet / markImageDirty / clearImageDirty` | 删除墓碑与待同步标记 |
| 图片同步 | `imageDataHash / uploadImageToGitHub / syncImages / pullImages / queueDataImagesForSync / cloudItem` | 图片哈希、上传、清单同步 |
| 物品同步 | `itemFromCloud / putLocalFromCloud / pullItems / syncItems` | 完整清单拉取、合并、推送 |
| 评级兼容 | `pullRatings / pushRatings` | 旧版评级评语兼容同步 |
| 备份 | 导出 / 导入 JSON | 离线备份与迁移 |
| 初始化 | `init` | 开库、清墓碑、恢复分类、渲染、延迟拉取、注册 SW |
