#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');
const { markedHighlight } = require('marked-highlight');
const hljs = require('highlight.js');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const SRC_DIR = path.join(ROOT, 'src');
const MODULES_DIR = path.join(ROOT, 'content', 'modules');

const MODULE_DEFS = [
  { id: 'm1', dir: '01-skills-in-30-minutes' },
  { id: 'm2', dir: '02-writing-your-first-skill' },
  { id: 'm3', dir: '03-evals' },
  { id: 'm4', dir: '04-skills-library' },
  { id: 'm5', dir: '05-rolling-out-to-a-team' },
];

marked.use(markedHighlight({
  langPrefix: 'hljs language-',
  highlight(code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  },
}));

marked.use({ gfm: true, breaks: false });

function stripHugoShortcodes(content) {
  return content.replace(/\{\{<\s*\/?[^>]+>\}\}/g, '').trim();
}

function readModule(def, index) {
  const src = path.join(MODULES_DIR, def.dir, '_index.md');
  const raw = fs.readFileSync(src, 'utf8');
  const { data: fm, content } = matter(raw);
  const html = marked.parse(stripHugoShortcodes(content));
  return {
    id: def.id,
    dir: def.dir,
    index,
    fm,
    html,
  };
}

// ── Shared chrome ──────────────────────────────────────────────────────────

function previewRibbon() {
  return `<div class="preview-ribbon">PREVIEW</div>`;
}

function siteHeader() {
  return `
<header class="site-header">
  <a href="/" class="site-logo" aria-label="Tessl Learn home">
    <svg width="90" height="22" viewBox="0 0 90 22" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="17" font-family="'Atkinson Hyperlegible Next',system-ui,sans-serif" font-size="18" font-weight="700" fill="#fafafa" letter-spacing="-0.5">tessl</text>
      <text x="50" y="17" font-family="'Atkinson Hyperlegible Next',system-ui,sans-serif" font-size="12" font-weight="400" fill="#04dd7c">learn</text>
    </svg>
  </a>
  <nav class="site-nav">
    <a href="https://docs.tessl.io" target="_blank" rel="noopener">Docs</a>
    <a href="https://tessl.io" target="_blank" rel="noopener">tessl.io</a>
  </nav>
  <button class="burger" id="burger" aria-label="Toggle menu">&#9776;</button>
</header>`;
}

function sidebar(modules, activeId) {
  const items = modules.map(m => {
    const num = m.fm.module?.number ?? m.index + 1;
    const title = m.fm.linkTitle ?? m.fm.title ?? `Module ${num}`;
    const isActive = m.id === activeId;
    return `
      <a href="/${m.id}/" class="nav-module${isActive ? ' active' : ''}" data-module="${m.id}">
        <span class="mod-num">${num}</span>
        <span class="mod-title">${escHtml(title)}</span>
        <span class="mod-status" id="status-${m.id}"></span>
      </a>`;
  }).join('');

  return `
<nav class="sidebar" id="sidebar">
  <div class="sidebar-inner">
    <div class="sidebar-brand">
      <span class="sidebar-title">Agent Skills Curriculum</span>
      <span class="sidebar-sub">Five modules, one through-line.</span>
    </div>
    <div class="sidebar-modules">
      <div class="sidebar-label">Core track</div>
      ${items}
    </div>
    <div class="sidebar-footer">
      <a href="https://docs.tessl.io" target="_blank" rel="noopener">docs.tessl.io ↗</a>
    </div>
  </div>
</nav>`;
}

// ── Module page ────────────────────────────────────────────────────────────

function metaStrip(fm) {
  const m = fm.module ?? {};
  const parts = [];

  if (m.duration) {
    parts.push(`<span class="meta-tag">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      ${escHtml(m.duration)}
    </span>`);
  }
  if (m.audience) {
    parts.push(`<span class="meta-tag">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      ${escHtml(m.audience)}
    </span>`);
  }

  let html = parts.length ? `<div class="module-meta">${parts.join('')}</div>` : '';

  if (m.ships) {
    // ships may contain backtick-wrapped code — convert inline markdown
    const shipsHtml = m.ships.replace(/`([^`]+)`/g, '<code>$1</code>');
    html += `<div class="ships-box">
      <span class="ships-label">What you keep</span>
      <span class="ships-value">${shipsHtml}</span>
    </div>`;
  }
  if (m.skill_install) {
    html += `<div class="install-box">
      <span class="install-label">Install</span>
      <code class="install-cmd">${escHtml(m.skill_install)}</code>
    </div>`;
  }

  return html;
}

function modulePageHtml(mod, allModules) {
  const num = mod.fm.module?.number ?? mod.index + 1;
  const title = mod.fm.title ?? `Module ${num}`;
  const prev = mod.index > 0 ? allModules[mod.index - 1] : null;
  const next = mod.index < allModules.length - 1 ? allModules[mod.index + 1] : null;

  const prevLink = prev
    ? `<a href="/${prev.id}/" class="nav-btn">&#8592; Module ${prev.fm.module?.number ?? prev.index + 1}</a>`
    : `<span></span>`;
  const nextLink = next
    ? `<a href="/${next.id}/" class="nav-btn">Module ${next.fm.module?.number ?? next.index + 1} &#8594;</a>`
    : `<span class="track-done">Track complete ✓</span>`;

  return page({
    title: `${escHtml(title)} — Tessl Learn`,
    activeId: mod.id,
    allModules,
    body: `
<article class="module-body">
  <div class="module-eyebrow">Module ${num}</div>
  <h1>${escHtml(title)}</h1>
  ${metaStrip(mod.fm)}
  <div class="module-prose">
    ${mod.html}
  </div>
  <div class="completion-area">
    <button class="complete-btn" id="complete-btn" data-module="${mod.id}">
      Mark module ${num} as complete
    </button>
    <span class="complete-check" id="complete-check">Module ${num} complete ✓</span>
  </div>
  <nav class="page-nav">
    ${prevLink}
    ${nextLink}
  </nav>
</article>`,
  });
}

function indexPageHtml(modules) {
  const cards = modules.map(m => {
    const num = m.fm.module?.number ?? m.index + 1;
    const rawTitle = m.fm.title ?? `Module ${num}`;
    // Strip "Module N — " prefix for the card heading
    const cardTitle = rawTitle.replace(/^Module \d+\s*[—–-]\s*/, '');
    const desc = m.fm.description ?? '';
    const duration = m.fm.module?.duration ?? '';
    const audience = m.fm.module?.audience ?? '';

    return `
    <a href="/${m.id}/" class="module-card" data-module="${m.id}">
      <div class="card-eyebrow">Module ${num}</div>
      <h2 class="card-title">${escHtml(cardTitle)}</h2>
      <p class="card-desc">${escHtml(desc)}</p>
      <div class="card-meta">
        ${duration ? `<span>${escHtml(duration)}</span>` : ''}
        ${audience ? `<span>${escHtml(audience)}</span>` : ''}
      </div>
      <span class="card-status" id="card-status-${m.id}"></span>
    </a>`;
  }).join('');

  return page({
    title: 'Tessl Learn — Agent Skills Curriculum',
    activeId: null,
    allModules: modules,
    extraClass: 'content--index',
    body: `
<div class="index-body">
  <div class="hero">
    <h1>Agent Skills Curriculum</h1>
    <p class="hero-sub">Five modules. One through-line. Build, evaluate, and roll out agent skills across your team.</p>
  </div>
  <div class="module-grid">
    ${cards}
  </div>
</div>`,
  });
}

// ── Page shell ─────────────────────────────────────────────────────────────

function page({ title, activeId, allModules, body, extraClass = '' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
${previewRibbon()}
${siteHeader()}
${sidebar(allModules, activeId)}
<main class="content${extraClass ? ' ' + extraClass : ''}" id="content">
  ${body}
</main>
<script src="/progress.js"></script>
</body>
</html>`;
}

// ── Utilities ──────────────────────────────────────────────────────────────

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// ── Build ──────────────────────────────────────────────────────────────────

function build() {
  console.log('Building Tessl Learn platform…');
  ensureDir(DIST);

  const modules = MODULE_DEFS.map((def, i) => {
    const m = readModule(def, i);
    console.log(`  read  ${def.dir}`);
    return m;
  });

  fs.writeFileSync(path.join(DIST, 'index.html'), indexPageHtml(modules));
  console.log('  wrote index.html');

  for (const mod of modules) {
    const dir = path.join(DIST, mod.id);
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, 'index.html'), modulePageHtml(mod, modules));
    console.log(`  wrote ${mod.id}/index.html`);
  }

  for (const asset of ['styles.css', 'progress.js']) {
    const src = path.join(SRC_DIR, asset);
    const dst = path.join(DIST, asset);
    fs.copyFileSync(src, dst);
    console.log(`  copied ${asset}`);
  }

  console.log(`\nDone → ${DIST}/`);
}

build();
