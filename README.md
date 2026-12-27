# 璐鸣航空 THALVER AIRLINES

虚拟航空品牌概念网站（**不是**真实的航空公司，不提供真实航班、订票或账户服务）。
托管于 GitHub Pages，域名 https://thalver.xyz 。口号：响彻云端，温润如玉。

## 结构
- `index.html`：页面外壳；各页面由 `assets/js/` 渲染（哈希路由，无需构建工具，可直接双击打开）
- `assets/js/data/`：**唯一数据来源**（机场、民用机型目录、航司、联盟、内容、法律文本）；机队公开目录仅保留民用机型名称，不发布机队数量、航司分配或非民用机型数据
- `assets/js/art.js`：按机型尺寸参数化生成的机型示意图；`cabin.js`：客舱与座位图；`map.js`：真实海岸线世界地图
- `assets/css/`：样式；`assets/logos/`：品牌 Logo 原稿（请勿重绘）；`assets/icons/`、`favicon.ico`、`apple-touch-icon.png`：站点图标（主 Logo）
- `assets/photos/`：照片位（目前为空，放入同名文件即自动显示，见 `assets/js/data/photos.js`）
- `sitemap.xml`、`robots.txt`、`site.webmanifest`、`404.html`、`CNAME`、`.nojekyll`

## 页面
`#overview` 首页 · `#network` 全球基地 · `#destinations` 目的地 · `#fleet` 机队中心 · `#aircraft/<机型>` 机型详情 · `#cabin` 客舱 · `#brand` 品牌中心 · `#liveries` 涂装博物馆 · `#club` 璐鸣会员 · `#group` 关于集团 · `#alliance` 星天联盟 · `#help` 帮助 · `#legal/<notice|terms|privacy|ip>`

## 说明
- 机队目录、基地、航线、会员、客舱配置均为虚拟设定；机型尺寸为现实机型的公开约值。公开机队页面仅展示民用机型名称。
- 世界地图海岸线、国界、湖泊来自 Natural Earth（公共领域）。
- 不使用外部字体、统计或 Cookie；浏览器本地存储只保存语言、会员演示数据与精简模式开关。

更新记录见 `CHANGELOG.md`。


## Public data reconciliation
- Alliance membership is reconciled to the V10-confirmed 22 members, including 洛辰航空.
- Public fleet data contains 23 civil aircraft types only; fleet counts and airline allocations are not published.
- Public contact is Contact@thalver.xyz.
