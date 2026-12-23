# 换页手感实验室

一份关于 2026 年现代文档框架的选型实验：**7 款框架 × 3 种换页机制 × 6 项核心读数**。所有版本号、日期与结论均对照官方来源核对，数据截至 **2026-12-23**。

它想回答的问题很简单——同样部署在静态托管上，为什么有的文档站翻页像换了一张纸，有的却像从未离开过？差距不在服务器，而在浏览器拿到文件之后做了什么。

在线访问：[page-turn-lab.mintlify.site](https://page-turn-lab.mintlify.site/)

## 内容地图

### 选型指南 · 4 篇

| 篇目 | 讲什么 |
| :--- | :--- |
| [00 导读：文档站的两位读者](https://page-turn-lab.mintlify.site/guide/overview) | 同一份文档同时服务人类读者与 AI Agent，2026 年的文档站要兼顾哪两套能力 |
| [01 读数表：核心指标横向对比](https://page-turn-lab.mintlify.site/guide/comparison) | 7 款框架 × 6 栏读数：技术栈与形态、换页手感、落地页一体化、AI 原生能力、维护成熟度 |
| [02 实验解析：三种换页机制](https://page-turn-lab.mintlify.site/guide/rendering) | 整页重载、软路由与 View Transitions 到底差在哪，以及各自适合谁 |
| [03 结论：最终选型建议](https://page-turn-lab.mintlify.site/guide/recommendation) | 7 条结论对应 7 种优先级，也写明了每种选择要接受的代价 |

### 框架档案 · 7 篇

每份档案都包含 **最新动态**、**核心亮点**、**优势与劣势**、**六维速览** 与 **来源与延伸** 五个部分，版本核对截至 2026-12-23。

| 编号 | 框架 | 一句话定位 | 核对版本 |
| :--- | :--- | :--- | :--- |
| 01 | [Cloudflare Nimbus](https://page-turn-lab.mintlify.site/frameworks/cloudflare-nimbus) | 最值得押注的新星：Docs for humans and agents, built on Astro | `0.21.1`（npm，2026-12-21） |
| 02 | [Fumadocs](https://page-turn-lab.mintlify.site/frameworks/fumadocs) | 现代颜值与丝滑体验标杆：React / Next.js 生态里最精致的文档框架 | `17.0.4`（2026-12-22） |
| 03 | [Blume](https://page-turn-lab.mintlify.site/frameworks/blume) | 极简 AI 原生代表，T3 Code 同款：零配置的 Astro + Vite 文档引擎 | `2.3.2`（npm，2026-12-19） |
| 04 | [Astro Starlight](https://page-turn-lab.mintlify.site/frameworks/astro-starlight) | 稳健的 Astro 一体化方案：官方长期维护的标准文档主题 | `0.43.4`（2026-12-21） |
| 05 | [VitePress](https://page-turn-lab.mintlify.site/frameworks/vitepress) | 个人轻量项目综合最优解：Vite + Vue 3 的极简静态站点生成器 | `1.6.4` 稳定 / `2.0.0-alpha.21`（2026-10-25） |
| 06 | [Docusaurus](https://page-turn-lab.mintlify.site/frameworks/docusaurus) | 老牌企业级多版本标杆：Meta 开源的 React 文档框架 | `3.10.2`（2026-07-10，v3 最后一版） |
| 07 | [Mintlify](https://page-turn-lab.mintlify.site/frameworks/mintlify) | 专注文档的商业托管平台标杆：极高颜值与 AI 体验，开箱即用 | Mintlify V2（2026-12-10）/ CLI `4.3.204` |

## 三个核心结论

- **换页手感不由托管平台决定。** GitHub Pages 只负责分发静态文件；拉开差距的是浏览器拿到文件之后的机制——纯静态 MPA 每次整页重载、首屏最轻，静态导出 SPA 预加载数据只替换正文、外壳与状态常驻内存，增强型静态过渡则在静态 HTML 之上叠加 View Transitions。
- **成熟度不等于适合度。** Pre-1.0 的 Nimbus 换来最快的迭代速度；稳定的 VitePress 把心智负担压到最低；Mintlify 把部署与运维整个接了过去。
- **AI 原生正在变成默认项。** Nimbus、Fumadocs、Blume、Mintlify 开箱即带纯 `.md`、`llms.txt` 或 MCP；VitePress、Starlight、Docusaurus 仍需插件或脚本补齐。

## 两条阅读路径

- **十分钟选型**：先看[核心指标横向对比](https://page-turn-lab.mintlify.site/guide/comparison)，再读[最终选型建议](https://page-turn-lab.mintlify.site/guide/recommendation)，最后打开对应样本档案核对最新动态。
- **深度研究**：从[三种换页机制](https://page-turn-lab.mintlify.site/guide/rendering)读起，再逐一看完 7 份样本档案。首页还提供可亲手翻页的样本册、三台换页机制试验台，以及一张由三个问题生成的[选型校准签](https://page-turn-lab.mintlify.site/#calibrate)。

## 编写原则

- 只写有来源的数字与事实，不设加权评分与虚构排名。
- 版本与动态以官方博客、发布说明、npm 与项目官网为准；数据快照为 2026-12-23，引用前请留意更新。
- 文案保持克制、编辑感，直接说明取舍，不喊口号。

## 本地运行

需要 Node.js 与 Mintlify CLI：

```bash
npm i -g mint
mint dev
```

打开 `http://localhost:3000`。

## 许可

MIT，详见 [LICENSE](./LICENSE)。