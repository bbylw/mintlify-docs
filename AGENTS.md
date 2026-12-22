# Project instructions

## About this project

- Mintlify documentation project using `theme: sequoia`, `version: 2`.
- Public entry: `index.mdx` is a custom landing page (`mode: custom`); documentation lives under `guide/` (4 records) and `frameworks/` (7 specimen profiles).
- Configuration: `docs.json`. Global visual layer: `style.css`. Runtime helpers: `custom.js` (loaded on every page by Mintlify).
- Topics: comparison of seven modern documentation frameworks, current as of 2026-12-23.

## Writing rules

- Content pages are written in Chinese; product names, CLI flags and code identifiers stay verbatim.
- Every framework profile follows the same order: lead paragraph, `## 最新动态`, `## 核心亮点`, `## 优势与劣势` (`lab-vgrid` two-column block), `## 六维速览` table, `## 来源与延伸`, source note, next cards.
- Dates, version numbers and facts must cite a named primary source (official blog, release notes, npm, official site). Do not add invented scores, percentages or weighted rankings.
- Do not put arrow glyphs in link labels. Link labels for GitHub should read `GitHub`.
- Do not use the words `本站`, `中文站`, `上游`, `仓库`, `更新记录`, `更新日志`, `非官方` in page copy.
- The lab's voice is restrained and editorial: state the trade-off plainly, avoid hype and exclamation marks.

## MDX rules for this repo

- Custom containers use `className` and must be `<div>`; `<aside>` and `<footer>` are stripped by the Mintlify MDX pipeline.
- Any element containing raw text should keep that text on one line. Multi-line raw text inside HTML/JSX tags gets wrapped in an extra `<p>` by MDX, producing invalid nesting and a React hydration error (#418).
- The landing page keeps static containers (`data-lab-bench`, `data-lab-cal`); `custom.js` renders and drives the bench and calibration in plain JavaScript. Do not import `react` or React hooks in MDX or local components: Mintlify's strict build rejects non-local imports (`mint validate`).
- Landing-page styling is namespaced under `.lab-*` in `style.css`; article refinements target `[data-layout-item="article"]` and related theme hooks.

## Checks before shipping

- Run `mint dev` and load `/`, `/guide/overview`, `/guide/comparison`, `/guide/rendering`, `/guide/recommendation` and all seven `/frameworks/*` pages.
- Check the browser console for hydration or runtime errors.
- Verify the bench interactions: sample A resets sidebar + scroll, samples B and C preserve state, "同时翻页" advances all three, "全部复位" restores initial state.
- Verify the calibration flow emits the expected specimen tag and link.
- Check light/dark appearance and at least one narrow viewport.