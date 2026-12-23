# 七款现代文档框架

2026 年最值得关注的七款文档框架与平台，按样本编号排列。版本与动态均对照官方来源核对，截至 **2026-12-23**。

## 01 · Cloudflare Nimbus

**最值得押注的新星 · Astro（MIT）**

Docs for humans and agents, built on Astro。它保留了 Astro 的轻量，同时把 SPA 级换页手感（视图过渡、180ms 淡入 + 4px 上浮）与 AI 原生能力（每页 `.md`、`llms.txt` / `llms-full.txt`、MCP / WebMCP）做成默认项。源码归属模式让组件直接落在项目里，适合配合 AI 工具二次定制；单个项目用 `mode: custom` 即可写落地页。

**最新动态**：`@cloudflare/nimbus-docs` 0.21.1（2026-12-21）让 `ApiExample` 以页面自身代码块展示请求与响应；0.21.0 新增 `api-example`、`api-fields`、`api-operations` 三个 API 组件，新建 Cloudflare 站点改用 `cf` CLI。仍处 Pre-1.0，小版本可能有破坏性更新，建议锁版本。

**完整档案**：[frameworks/cloudflare-nimbus](https://page-turn-lab.mintlify.site/frameworks/cloudflare-nimbus)

## 02 · Fumadocs

**现代颜值与丝滑体验标杆 · React / Next.js**

React / Next.js 生态下设计感最强、微交互最精致的现代文档框架。通过静默预加载与客户端软路由实现「只替换正文、外壳不销毁、侧栏状态保留」的 SPA 体验，目录指示条、折叠动画、搜索弹窗与包管理器标签记忆都开箱即用；落地页与文档可在同一个 Next.js 项目里自由完成。

**最新动态**：Fumadocs 17 于 2026-12-11 发布，UI 默认迁到 Base UI，代码高亮由 Shiki 换为 Highlights，构建更快、客户端包更小；当前版本 `17.0.4`（2026-12-22）。代价是首屏需下载较多 JS 水合，工程体量重于 Astro / VitePress 方案。

**完整档案**：[frameworks/fumadocs](https://page-turn-lab.mintlify.site/frameworks/fumadocs)

## 03 · Blume

**极简 AI 原生代表 · T3 Code 同款**

零配置的超轻量 Astro + Vite 文档引擎，把一个目录的 Markdown 变成极快、极干净的静态文档。核心主题默认零客户端框架 JS，内置 Orama / Pagefind 双搜索，开箱即带 `Copy as Markdown`、页面 `.md` 原始地址、`llms.txt` 与可选 MCP；尤其适合已有独立落地页、只想在 Monorepo 里挂载纯静态 `/docs` 的团队。

**最新动态**：`blume` 2.3.2（2026-12-19）为当前版本；2.3.0（2026-12-10）起，自定义 `.astro` 页面也会生成 Markdown 镜像并进入 `llms.txt`。默认走纯静态 MPA，连续翻页与微交互不如 SPA 派框架，生态仍在积累。

**完整档案**：[frameworks/blume](https://page-turn-lab.mintlify.site/frameworks/blume)

## 04 · Astro Starlight

**稳健的 Astro 一体化方案 · 官方维护**

Astro 官方长期维护的标准文档主题。它不追逐新概念，而是把多语言、侧边栏、目录、Pagefind 搜索与深浅色做成一套可以放心升级的默认答案；同一个 Astro 项目里，首页可用 `.astro` 完全自由手写，`/docs` 交给 Starlight。默认 MPA 手感，可手动开启 View Transitions 补齐过渡。

**最新动态**：`@astrojs/starlight` 0.43.4（2026-12-21）新增高棉语、孟加拉语等支持；0.43.0 遵循 Astro 的 `scopedStyleStrategy`（默认值由 `where` 改为 `attribute`，属破坏性变更，升级前需检查自定义样式）。AI 文档能力需插件或脚本自行补齐。

**完整档案**：[frameworks/astro-starlight](https://page-turn-lab.mintlify.site/frameworks/astro-starlight)

## 05 · VitePress

**个人轻量项目综合最优解 · Vue 3 + Vite**

基于 Vite + Vue 3 的极简静态站点生成器，把「丝滑翻页、低心智负担、稳定生态」放进同一个小盒子。它采用静态预渲染 HTML + 客户端 SPA 软路由，部署在静态托管上同样零延迟切换、状态不丢，体积却远轻于 Next.js；内置首页模式与自定义组件，落地页和文档可在同一项目中完成。

**最新动态**：稳定线为 `1.6.4`，尝鲜线 `2.0.0-alpha.21`（2026-10-25）；2026-11-10 官方入门文档开始推荐 `vitepress@next` 并要求 Node.js 22+。默认设计偏清爽克制，`llms.txt` 等 AI 能力需借助社区插件补齐。

**完整档案**：[frameworks/vitepress](https://page-turn-lab.mintlify.site/frameworks/vitepress)

## 06 · Docusaurus

**老牌企业级多版本标杆 · Meta 开源**

Meta 开源的 React 文档框架。当一份文档需要同时维护 v1、v2、v3，还要处理复杂国际化时，它仍是最稳妥的答案：多版本归档、国际化、插件生态扎实，`src/pages/index.tsx` 可写任意 React 落地页；翻页同样是 React 预渲染 + 客户端 SPA 软路由，无整页刷新闪烁。

**最新动态**：稳定版 `3.10.2`（2026-07-10）是 v3 系列的最后一个版本，可通过 `future.v4: true` 提前体验 v4 行为；v4 尚未正式发布，npm canary 为 `4.0.0-canary-7275-3f427e7`。默认 UI 偏上一代、AI 能力需社区插件，v4 将不再支持 React 18。

**完整档案**：[frameworks/docusaurus](https://page-turn-lab.mintlify.site/frameworks/docusaurus)

## 07 · Mintlify

**专注文档的商业托管平台标杆 · SaaS**

主打极高颜值与 AI 体验的商业托管文档平台，而非单纯的自建框架。只需写 Markdown / MDX 与简单配置，托管、搜索、API Playground 与 AI 问答全部开箱即用；内置 `llms.txt`、每页 Markdown 版本与面向 coding agent 的结构化输出，零部署运维。代价是深度定制受限、高阶功能付费，通常挂在 `docs.` 子域名下与主站分离。

**最新动态**：Mintlify V2 于 2026-12-10 发布，为 Agent 时代重建——Autopilot 正式 GA，官方文档运行 Sequoia v2 主题，前端由 Next.js 迁到 Vite、站点加载快 34%；官方称 AI Agent 已占文档流量 80%+。CLI 当前版本 `4.3.204`。

**完整档案**：[frameworks/mintlify](https://page-turn-lab.mintlify.site/frameworks/mintlify)