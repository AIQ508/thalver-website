# 璐鸣航空 THALVER AIRLINES

虚拟航空品牌概念网站（**不是**真实的航空公司，不提供真实航班、订票或账户服务）。
托管于 GitHub Pages，域名 https://thalver.xyz 。口号：响彻云端，温润如玉。

## 结构
- `index.html`：页面外壳；各页面由 `assets/js/` 渲染（哈希路由，无需构建工具）。
- `assets/js/data/`：站点数据来源（机场、民用机型目录、航司、联盟、内容、法律文本）。公开机队目录仅含民用机型，不发布机队数量、航司分配或非民用机型资料。
- `assets/js/art.js`：机型示意图；`cabin.js`：客舱与座位图；`map.js`：世界地图。
- `assets/css/`：样式；`assets/logos/`：品牌 Logo 原稿（请勿重绘）。
- `assets/favicon-*.png`、`assets/icon-*.png`、根目录 `favicon.ico` 与 `apple-touch-icon.png`：站点图标。
- `assets/photos/`：可选照片目录；当前未提供的照片会显示设计好的占位内容，配置见 `assets/js/data/photos.js`。
- `sitemap.xml`、`robots.txt`、`site.webmanifest`、`404.html`、`CNAME`：站点部署与索引文件。

## 页面
`#overview` 首页 · `#network` 全球基地 · `#destinations` 目的地 · `#fleet` 机队中心 · `#aircraft/<机型>` 机型详情 · `#cabin` 客舱 · `#brand` 品牌中心 · `#liveries` 涂装博物馆 · `#club` 璐鸣会员 · `#group` 关于集团 · `#alliance` 星天联盟 · `#help` 帮助 · `#legal/<notice|terms|privacy|ip>` 法律信息。

## 公开内容与说明
- 公开机型目录包含 23 个民用机型；不公开机队数量、航司分配或军用机型资料。
- 全球基地数据为 82 座，目的地为 24 个，星天联盟成员为 22 家（含洛辰航空）。
- 航线、机场归属、航班号、会员等级与联盟成员均为虚拟设定；机场坐标为示意数据。
- 机型示意图不是工程图纸，技术参数采用公开资料约值，部分细节仍在核验中。
- 世界地图海岸线、国界与湖泊来自 Natural Earth（公共领域）。
- 不使用外部字体、统计或 Cookie；浏览器本地存储仅保存语言、会员演示数据与精简模式开关。
- 公共联系邮箱：Contact@thalver.xyz。

更新记录见 `CHANGELOG.md`。
Cloudflare Workers deployment integration verified.
