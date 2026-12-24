import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const errors = [];

function fail(scope, msg) {
  errors.push(`[${scope}] ${msg}`);
}

function readText(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

function listMdx(dir) {
  if (!exists(dir)) return [];
  return fs
    .readdirSync(path.join(root, dir))
    .filter((f) => f.endsWith('.mdx'))
    .sort()
    .map((f) => `${dir}/${f}`);
}

function stripFrontmatter(src) {
  return src.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
}

function stripCodeAndComments(src) {
  return src
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '');
}

function lineOf(src, index) {
  return src.slice(0, index).split('\n').length;
}

// 1. Validate docs.json & referenced pages/assets
let docsConfig = null;
try {
  docsConfig = JSON.parse(readText('docs.json'));
} catch (err) {
  fail('docs.json', `JSON 解析失败: ${err.message}`);
}

if (docsConfig) {
  const assetPaths = [
    docsConfig.logo?.light,
    docsConfig.logo?.dark,
    docsConfig.favicon,
  ].filter(Boolean);
  for (const asset of assetPaths) {
    const rel = asset.replace(/^\//, '');
    if (!exists(rel)) {
      fail('docs.json', `静态资源不存在: ${asset}`);
    }
  }
  const navPages = [];
  for (const tab of docsConfig.navigation?.tabs ?? []) {
    for (const group of tab.groups ?? []) {
      for (const page of group.pages ?? []) {
        navPages.push(page);
      }
    }
  }
  for (const page of navPages) {
    if (!exists(`${page}.mdx`)) {
      fail('docs.json', `导航页面缺失: ${page}.mdx`);
    }
  }
}

// 2. Syntax check custom.js and verify internal hrefs inside it
try {
  execFileSync(process.execPath, ['--check', path.join(root, 'custom.js')], {
    stdio: 'pipe',
  });
} catch (err) {
  fail('custom.js', `语法错误: ${err.stderr?.toString().trim() || err.message}`);
}

const customJs = readText('custom.js');
for (const m of customJs.matchAll(/href\s*:\s*['"](\/[^'"#?]*)[^'"]*['"]/g)) {
  const route = m[1];
  const target = route === '/' ? 'index.mdx' : `${route.replace(/^\//, '')}.mdx`;
  if (!exists(target)) {
    fail('custom.js', `内部链接目标不存在: ${route} (行 ${lineOf(customJs, m.index)})`);
  }
}

// 3. Check MDX writing, syntax & link rules
const guideFiles = listMdx('guide');
const frameworkFiles = listMdx('frameworks');
const mdxFiles = ['index.mdx', ...guideFiles, ...frameworkFiles];

const FORBIDDEN_WORDS = ['本站', '中文站', '上游', '仓库', '更新记录', '更新日志', '非官方'];
const ARROW_RE = /[→←↗↘⇒➜➝➔⟶]/;
const MULTILINE_TAG_RE = /<(div|span|p|a|b|h[1-6]|button|em|small|strong|li)\b[^>]*>\s*\r?\n\s*[^<\s{]/g;
const REQUIRED_HEADINGS = [
  '## 最新动态',
  '## 核心亮点',
  '## 优势与劣势',
  '## 六维速览',
  '## 来源与延伸',
];

for (const file of mdxFiles) {
  const raw = readText(file);
  const body = stripFrontmatter(raw);
  const prose = stripCodeAndComments(body);

  // Forbidden words
  for (const word of FORBIDDEN_WORDS) {
    const idx = prose.indexOf(word);
    if (idx !== -1) {
      fail(file, `包含禁用词「${word}」(正文行 ${lineOf(prose, idx)})`);
    }
  }

  // Disallowed HTML tags
  for (const m of prose.matchAll(/<(aside|footer)\b/gi)) {
    fail(file, `使用了会被 MDX 剥离的标签 <${m[1]}>`);
  }

  // Disallowed import statements
  for (const m of body.matchAll(/^\s*import\s+/gm)) {
    fail(file, `禁止在 MDX 中使用 import 语句 (正文行 ${lineOf(body, m.index)})`);
  }

  // Multi-line raw text inside HTML/JSX elements (hydration #418 risk)
  for (const m of body.matchAll(MULTILINE_TAG_RE)) {
    fail(
      file,
      `标签 <${m[1]}> 内存在换行原始文本，可能触发 React #418 水合错误 (正文行 ${lineOf(body, m.index)})`
    );
  }

  // Exclamation marks in prose (skip Markdown images ![ and JSX operators !=)
  const noImages = prose.replace(/!\[[^\]]*\]\([^)]*\)/g, '');
  const noOperators = noImages.replace(/!==?/g, '');
  const exclMatch = noOperators.match(/[!！]/);
  if (exclMatch) {
    fail(file, `正文中出现感叹号「${exclMatch[0]}」`);
  }

  // Markdown links: arrows, GitHub label rule, internal target existence
  for (const m of prose.matchAll(/(?<!!)\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    const [, label, href] = m;
    if (ARROW_RE.test(label)) {
      fail(file, `链接文案包含箭头字符: [${label}](${href})`);
    }
    if (/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(href) && label.trim() !== 'GitHub') {
      fail(file, `GitHub 首页链接文案必须为 GitHub: [${label}](${href})`);
    }
    if (href.startsWith('/') && !href.startsWith('//')) {
      const clean = href.split('#')[0].split('?')[0];
      const target = clean === '/' ? 'index.mdx' : `${clean.replace(/^\//, '')}.mdx`;
      if (!exists(target)) {
        fail(file, `内部链接目标不存在: ${href}`);
      }
    }
  }

  // HTML <a> links: arrows, GitHub label rule, internal target existence
  for (const m of body.matchAll(/<a\b[^>]*href=(?:"([^"]+)"|'([^']+)')[^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = m[1] ?? m[2] ?? '';
    const innerText = m[3].replace(/<[^>]+>/g, '').trim();
    if (ARROW_RE.test(innerText)) {
      fail(file, `HTML 链接文案包含箭头字符: ${innerText} -> ${href}`);
    }
    if (/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(href) && innerText !== 'GitHub') {
      fail(file, `GitHub 首页链接文案必须为 GitHub: ${innerText} -> ${href}`);
    }
    if (href.startsWith('/') && !href.startsWith('//')) {
      const clean = href.split('#')[0].split('?')[0];
      const target = clean === '/' ? 'index.mdx' : `${clean.replace(/^\//, '')}.mdx`;
      if (!exists(target)) {
        fail(file, `HTML 内部链接目标不存在: ${href}`);
      }
    }
  }
}

// 4. Framework profile required structure order
for (const file of frameworkFiles) {
  const body = stripFrontmatter(readText(file));
  let lastIdx = -1;
  for (const heading of REQUIRED_HEADINGS) {
    const idx = body.indexOf(heading);
    if (idx === -1) {
      fail(file, `缺少章节标题: ${heading}`);
    } else if (idx < lastIdx) {
      fail(file, `章节顺序错误: ${heading}`);
    } else {
      lastIdx = idx;
    }
  }
  for (const cls of ['lab-vgrid', 'lab-sources', 'lab-nextgrid']) {
    if (!body.includes(cls)) {
      fail(file, `缺少结构容器: .${cls}`);
    }
  }
}

// 5. Cross-file version consistency driven by guide/comparison.mdx
const comparison = readText('guide/comparison.mdx');
const indexSrc = readText('index.mdx');
const readmeSrc = readText('README.md');
const versionRows = [];

for (const line of comparison.split('\n')) {
  const m = line.match(
    /^\|\s*\[([^\]]+)\]\(\/frameworks\/([a-z0-9-]+)\)\s*\|\s*([^|]+)\|/
  );
  if (!m) continue;
  const [, name, slug, versionCell] = m;
  const backtickVersions = [...versionCell.matchAll(/`([^`]+)`/g)].map((v) => v[1]);
  const majorTag = versionCell.match(/\b(V\d+)\b/);
  versionRows.push({ name, slug, backtickVersions, majorTag: majorTag ? majorTag[1] : null });
}

if (versionRows.length !== 7) {
  fail('versions', `期望在 guide/comparison.mdx 解析到 7 行版本记录，实际为 ${versionRows.length} 行`);
}

for (const row of versionRows) {
  const profilePath = `frameworks/${row.slug}.mdx`;
  if (!exists(profilePath)) continue;
  const profile = readText(profilePath);
  const cardMatch = indexSrc.match(
    new RegExp(`<a className="pt-card[^"]*"[^>]*href="/frameworks/${row.slug}"[\\s\\S]*?</a>`)
  );
  const cardHtml = cardMatch ? cardMatch[0] : '';
  if (!cardHtml) {
    fail('index.mdx', `缺少样本卡片: /frameworks/${row.slug}`);
  }

  for (const ver of row.backtickVersions) {
    if (!profile.includes(ver)) {
      fail(profilePath, `未包含 comparison.mdx 中的版本 ${ver}`);
    }
    if (!readmeSrc.includes(ver)) {
      fail('README.md', `(${row.name}) 未包含 comparison.mdx 中的版本 ${ver}`);
    }
  }

  const indexToken = row.majorTag ?? row.backtickVersions[0];
  if (cardHtml && indexToken && !cardHtml.includes(indexToken)) {
    fail('index.mdx', `(${row.name}) 样本卡片缺少版本标记 ${indexToken}`);
  }
}

if (errors.length > 0) {
  console.error(`校验失败，共 ${errors.length} 项问题：\n`);
  for (const err of errors) console.error(`- ${err}`);
  process.exit(1);
}

console.log(
  `校验通过：${mdxFiles.length} 篇 MDX、${versionRows.length} 款框架版本、docs.json 与 custom.js 均无异常。`
);
