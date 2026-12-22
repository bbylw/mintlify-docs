# The Page-Turn Lab

Source for an interactive field guide on modern documentation frameworks (2026): **7 frameworks × 3 page-transition mechanisms × 6 readings**, built with Mintlify on the Sequoia v2 theme.

## What is in this repository

- **`index.mdx`** — custom landing page (`mode: custom`) with the Page-Turn Lab experiment: a three-machine page-transition bench (MPA / statically exported SPA / enhanced static transitions), a seven-specimen index, a readings strip and a three-question calibration flow. The bench and calibration are rendered and driven by plain JavaScript in `custom.js`.
- **`guide/`** — four selection-guide records: orientation, comparison table, page-transition mechanisms, and final recommendations.
- **`frameworks/`** — one profile per framework: Cloudflare Nimbus, Fumadocs, Blume, Astro Starlight, VitePress, Docusaurus and Mintlify. Each profile includes recent updates, highlights, pros & cons, a six-dimension summary and primary source links (checked through 2026-12-23).
- **`docs.json`** — Mintlify navigation, theme, colour, typography and contextual options.
- **`style.css`** — the visual system: warm paper `#F4EFE4`, ink `#161310`, vermilion `#B8402A`, dark `#12110F`; Noto Serif SC headings, Instrument Serif italic display, Noto Sans SC body, JetBrains Mono data labels.
- **`custom.js`** — deferred webfont loading, scroll reveal, the right-edge progress needle, and the interactive bench and calibration flow; follows Mintlify client-side navigation via `mintlify:navigate`.
- **`logo/`**, **`favicon.svg`** — custom wordmark and seal mark.

## Local preview

Requires the Mintlify CLI and Node.js.

```bash
npm i -g mint
mint dev
```

Open `http://localhost:3000`.

## Content conventions

- Facts, version numbers and dates are verified against official blogs, release notes, npm and project sites. The current snapshot is dated **2026-12-23**; re-check links and versions before publishing newer claims.
- No synthetic scores or weighted rankings: only sourced numbers (for example `180ms`, `4px`, `80%+`) and direct links.
- Page copy is written in Chinese; code identifiers and product names stay in their original form.
- Inline HTML blocks in MDX must keep raw text on a single line, otherwise MDX wraps it in nested `<p>` elements and breaks hydration. Use `<div>` rather than `<aside>` / `<footer>` for custom containers.

## License

MIT — see [LICENSE](./LICENSE).