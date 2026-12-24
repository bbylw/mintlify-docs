/* 换页手感实验室 — global runtime (loaded on every page) */
(function () {
  document.documentElement.lang = 'zh-CN';
  var FONT_ID = 'lab-webfonts';
  var runningInit = false;
  var mo = null;
  var moTimer = null;
  var tableRO = null;

  function pad(n, len) {
    return String(n).padStart(len, '0');
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------
     0. Route flag (used to prevent stale tab highlight on /)
     ------------------------------------------------------------ */
  function syncRouteClass() {
    var isHome = Boolean(document.querySelector('.pt-landing'));
    if (document.documentElement.classList.contains('lab-is-home') !== isHome) {
      document.documentElement.classList.toggle('lab-is-home', isHome);
    }
  }

  /* ------------------------------------------------------------
     1. Webfonts (Instrument Serif + JetBrains Mono)
     ------------------------------------------------------------ */
  function ensureFonts() {
    if (document.getElementById(FONT_ID)) return;
    var pre1 = document.createElement('link');
    pre1.rel = 'preconnect';
    pre1.href = 'https://fonts.googleapis.com';
    var pre2 = document.createElement('link');
    pre2.rel = 'preconnect';
    pre2.href = 'https://fonts.gstatic.com';
    pre2.crossOrigin = 'anonymous';
    var link = document.createElement('link');
    link.id = FONT_ID;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:ital,wght@0,400;0,500;0,600&display=swap';
    document.head.appendChild(pre1);
    document.head.appendChild(pre2);
    document.head.appendChild(link);
  }

  /* ------------------------------------------------------------
     2. Scroll reveal (immediately show items already in/above view)
     ------------------------------------------------------------ */
  var io = null;
  function initReveal() {
    var els = document.querySelectorAll('.lab-reveal:not(.is-in):not([data-lab-observed="1"])');
    if (!els.length) return;
    var cutoff = (window.innerHeight || 900) * 1.15;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 });
    }
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < cutoff) {
        el.classList.add('is-in');
        el.dataset.labObserved = '1';
        io.unobserve(el);
      } else {
        el.dataset.labObserved = '1';
        io.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------
     3. Right-edge scroll needle
     ------------------------------------------------------------ */
  var ticking = false;
  function updateEdge() {
    ticking = false;
    var el = document.querySelector('.lab-edge');
    if (!el) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    el.style.setProperty('--lab-progress', p.toFixed(4));
    var out = el.querySelector('.lab-edge-val');
    if (out) out.textContent = pad(Math.round(p * 100), 3);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateEdge);
  }

  /* ------------------------------------------------------------
     4. Lab Bench — three simulated miniature docs (A / B / C)
     ------------------------------------------------------------ */
  var MINI_PAGES = [
    {
      slug: 'overview',
      label: '概览',
      title: '概览',
      paras: [
        '三台样本机共用同一份迷你文档：内容完全一致，不同的只有换页时浏览器做了什么。',
        '点一下「下一页」，再留意左栏「深入」的展开状态、正文的滚动位置，以及每台底部的 STATE 读数。',
        'A 的整页重载会把侧栏与滚动一起清零，还会闪一下白；B 与 C 的外壳不销毁，状态被留在内存里。',
        '这份迷你文档只做机制演示，不是性能基准测试；真实的换页手感还要看网络、资源体积与页面复杂度。'
      ]
    },
    {
      slug: 'guide',
      label: '指南',
      title: '指南',
      paras: [
        '先在左栏展开「深入」，再把本页向下滚一点，让 STATE 里的滚动读数不再为零。',
        '现在依次点击 A、B、C 的「下一页」：A 的「深入」会自己合上，滚动回到 000px；B 与 C 则停在原位。',
        '再点一次上面的「同时翻页」：三台机器一起换页，差别会被并排放在同一秒里。',
        '如果哪台机器让你觉得「刚刚那一下很顺」，记住它的名字——翻到下一页，它就是你的候选样本。'
      ]
    },
    {
      slug: 'reference',
      label: '参考',
      title: '参考',
      paras: [
        '纯静态 MPA：每次点击都向服务器重新取一份 HTML，整页解析与渲染，轻但容易打断阅读。',
        '静态导出 SPA：构建时生成轻量页面数据，点击后只替换正文，外壳、侧栏状态与滚动位置都保留。',
        '增强型静态过渡：在静态 HTML 上叠加 View Transitions，180ms 淡入加 4px 上浮，同时保住轻量。',
        '机制只是起点；落地页与文档能否在一个项目里完成，还要看每个框架自己的边界与取舍。'
      ]
    }
  ];

  var MACHINES = [
    {
      id: 'A',
      letter: 'A',
      name: '纯静态 MPA',
      kind: '整页重载 · FULL RELOAD',
      fig: 'FIG. 01-A',
      note: '整页重载。每次点击，浏览器重新解析整份 HTML；侧栏展开与滚动位置一起清零，偶尔还会闪一下。'
    },
    {
      id: 'B',
      letter: 'B',
      name: '静态导出 SPA',
      kind: '软路由 · 只换正文',
      fig: 'FIG. 01-B',
      note: '只换正文。构建时生成轻量页面数据，点击只替换正文区域；外壳、侧栏状态与滚动位置留在内存里。代价是首屏要多下一些 JS。'
    },
    {
      id: 'C',
      letter: 'C',
      name: '增强型静态过渡',
      kind: '180ms 淡入 · 4px 上浮',
      fig: 'FIG. 01-C',
      note: '180ms 淡入 + 4px 上浮。在静态 HTML 之上叠加 View Transitions，侧栏状态持久化、滚动位置恢复，同时保持 Astro 的轻量。'
    }
  ];

  var BENCH_EVENTS = {
    A: { text: '整页重载 · 状态清空', cls: 'is-reset' },
    B: { text: '软路由瞬切 · 保态', cls: 'is-kept' },
    C: { text: '180ms 淡入 · 保态', cls: 'is-vt' }
  };

  function miniPageHTML(idx) {
    var p = MINI_PAGES[idx];
    var paras = p.paras.map(function (t) {
      return '<p class="lab-mini-p">' + t + '</p>';
    }).join('');
    return (
      '<div class="lab-mini-page is-active" data-page="' + idx + '">' +
        '<div class="lab-mini-page-title">' + p.title + '</div>' +
        paras +
        '<div class="lab-mini-nav">' +
          '<button type="button" class="lab-mini-link" data-dir="-1">上一页</button>' +
          '<button type="button" class="lab-mini-link" data-dir="1">下一页</button>' +
        '</div>' +
      '</div>'
    );
  }

  function benchMachineHTML(m) {
    var items = MINI_PAGES.map(function (p, i) {
      return '<button type="button" class="lab-mini-item' + (i === 0 ? ' is-active' : '') + '" data-goto="' + i + '">' + p.label + '</button>';
    }).join('');
    return (
      '<div class="lab-machine lab-machine--' + m.id.toLowerCase() + '" data-mode="' + m.id + '">' +
        '<div class="lab-machine-head">' +
          '<span class="lab-letter">' + m.letter + '</span>' +
          '<div class="lab-machine-titles">' +
            '<div class="lab-machine-name">' + m.name + '</div>' +
            '<div class="lab-machine-kind">' + m.kind + '</div>' +
          '</div>' +
          '<span class="lab-machine-fig">' + m.fig + '</span>' +
        '</div>' +
        '<div class="lab-window">' +
          '<div class="lab-window-bar"><b class="lab-window-path" data-page-path>/docs/overview</b><span data-page-indicator>01 / 03</span></div>' +
          '<div class="lab-window-body">' +
            '<div class="lab-mini-side">' +
              '<div class="lab-mini-brand">MINI DOC</div>' +
              items +
              '<button type="button" class="lab-mini-group" aria-expanded="true"><span>深入</span><span data-group-sign>−</span></button>' +
              '<div class="lab-mini-sub" data-mini-sub><span>组件</span><span>样式</span><span>部署</span></div>' +
            '</div>' +
            '<div class="lab-mini-viewport" data-viewport>' + miniPageHTML(0) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="lab-state" aria-live="polite">' +
          '<div class="lab-state-metrics">' +
            '<span><em>STATE</em>侧栏 <b data-state-sidebar class="is-on">展开</b></span>' +
            '<span>滚动 <b data-state-scroll>000px</b></span>' +
          '</div>' +
          '<span class="lab-state-event" data-state-event>就绪</span>' +
        '</div>' +
        '<p class="lab-machine-note">' + m.note + '</p>' +
      '</div>'
    );
  }

  function initLabBench() {
    var root = document.querySelector('[data-lab-bench]');
    if (!root || root.dataset.ready === '1') return;
    root.dataset.ready = '1';
    root.innerHTML =
      '<div class="lab-bench-bar">' +
        '<div class="lab-bench-hint"><i aria-hidden="true"></i>三台样本机内容相同，只有换页机制不同 — 点任意链接开始</div>' +
        '<div class="lab-bench-actions">' +
          '<button type="button" class="lab-btn lab-btn--sm" data-bench-sync>同时翻页</button>' +
          '<button type="button" class="lab-btn lab-btn--sm lab-btn--ghost" data-bench-reset>全部复位</button>' +
        '</div>' +
      '</div>' +
      '<div class="lab-machines">' + MACHINES.map(benchMachineHTML).join('') + '</div>' +
      '<p class="lab-bench-foot">机制演示，非基准测试：三台样本机均为状态模拟的迷你文档，不加载真实框架，也不测量加载耗时。三种机制的真实归属见下方「02 样本索引」与 <a href="/guide/rendering">《三种换页机制》</a>。</p>';

    var machines = Array.prototype.slice.call(root.querySelectorAll('.lab-machine'));
    var states = new Map();

    function setEvent(el, mode) {
      var ev = el.querySelector('[data-state-event]');
      if (!ev) return;
      ev.classList.remove('is-reset', 'is-kept', 'is-vt');
      if (!mode) {
        ev.textContent = '就绪';
        return;
      }
      var info = BENCH_EVENTS[mode];
      if (!info) return;
      ev.textContent = info.text;
      // Trigger subtle re-highlight on repeated page turns
      void ev.offsetWidth;
      ev.classList.add(info.cls);
    }

    function updateState(el, s) {
      var vp = el.querySelector('[data-viewport]');
      var side = el.querySelector('[data-state-sidebar]');
      if (side) {
        side.textContent = s.open ? '展开' : '收起';
        side.classList.toggle('is-on', s.open);
      }
      var sc = el.querySelector('[data-state-scroll]');
      if (sc) sc.textContent = pad(Math.round(vp ? vp.scrollTop : 0), 3) + 'px';
      var ind = el.querySelector('[data-page-indicator]');
      if (ind) ind.textContent = pad(s.page + 1, 2) + ' / 03';
      var pathEl = el.querySelector('[data-page-path]');
      if (pathEl && MINI_PAGES[s.page]) {
        pathEl.textContent = '/docs/' + MINI_PAGES[s.page].slug;
      }
      el.querySelectorAll('.lab-mini-item').forEach(function (b, i) {
        b.classList.toggle('is-active', i === s.page);
        if (i === s.page) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
      var grp = el.querySelector('.lab-mini-group');
      if (grp) grp.setAttribute('aria-expanded', String(s.open));
      var sign = el.querySelector('[data-group-sign]');
      if (sign) sign.textContent = s.open ? '−' : '+';
      var sub = el.querySelector('[data-mini-sub]');
      if (sub) sub.hidden = !s.open;
    }

    function applyPage(el, s, animate) {
      var vp = el.querySelector('[data-viewport]');
      if (vp) vp.innerHTML = miniPageHTML(s.page);
      var cur = el.querySelector('.lab-mini-page[data-page="' + s.page + '"]');
      if (cur && animate) {
        cur.classList.remove('lab-anim-fadeup');
        void cur.offsetWidth;
        cur.classList.add('lab-anim-fadeup');
      }
      var sub = el.querySelector('[data-mini-sub]');
      if (sub) sub.hidden = !s.open;
    }

    function flash(el) {
      var win = el.querySelector('.lab-window');
      if (!win) return;
      var old = win.querySelector('.lab-flash-layer');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var f = document.createElement('span');
      f.className = 'lab-flash-layer';
      win.appendChild(f);
      window.setTimeout(function () {
        if (f.parentNode) f.parentNode.removeChild(f);
      }, 230);
    }

    function setPage(el, s, next) {
      var n = ((next % 3) + 3) % 3;
      if (n === s.page) return;
      var mode = el.dataset.mode;
      var vp = el.querySelector('[data-viewport]');
      var top = vp ? vp.scrollTop : 0;
      if (mode === 'A') {
        s.open = false;
        s.page = n;
        applyPage(el, s, false);
        if (vp) vp.scrollTop = 0;
        flash(el);
      } else {
        s.page = n;
        applyPage(el, s, mode === 'C');
        if (vp) vp.scrollTop = top;
      }
      setEvent(el, mode);
      updateState(el, s);
    }

    machines.forEach(function (el) {
      var s = { page: 0, open: true };
      states.set(el, s);
      var vp = el.querySelector('[data-viewport]');
      if (vp) {
        vp.addEventListener('scroll', function () { updateState(el, s); }, { passive: true });
      }
      updateState(el, s);
    });

    root.addEventListener('click', function (e) {
      var t = e.target;
      if (!(t instanceof Element)) return;

      if (t.closest('[data-bench-sync]')) {
        machines.forEach(function (el) {
          var s = states.get(el);
          setPage(el, s, s.page + 1);
        });
        return;
      }
      if (t.closest('[data-bench-reset]')) {
        machines.forEach(function (el) {
          var s = states.get(el);
          s.page = 0;
          s.open = true;
          var vp = el.querySelector('[data-viewport]');
          if (vp) vp.scrollTop = 0;
          applyPage(el, s, false);
          setEvent(el, null);
          updateState(el, s);
        });
        return;
      }
      var mEl = t.closest('.lab-machine');
      if (!mEl || !root.contains(mEl)) return;
      var st = states.get(mEl);
      if (!st) return;

      var item = t.closest('.lab-mini-item');
      if (item) {
        setPage(mEl, st, Number(item.dataset.goto));
        return;
      }
      var dir = t.closest('.lab-mini-link');
      if (dir) {
        setPage(mEl, st, st.page + Number(dir.dataset.dir));
        return;
      }
      if (t.closest('.lab-mini-group')) {
        st.open = !st.open;
        updateState(mEl, st);
      }
    });
  }

  /* ------------------------------------------------------------
     5. Calibration — three questions, one specimen slip
     ------------------------------------------------------------ */
  var CAL_QUESTIONS = [
    {
      kicker: 'Q1 · 部署与运维',
      q: '部署和运维，你想自己扛，还是交给平台？',
      options: [
        { label: '我自己来', desc: '愿意自建自托管，掌控构建、部署与域名', next: 1 },
        { label: '不想折腾', desc: '挂在托管平台，省下部署与运维的心力', result: 'mintlify' }
      ]
    },
    {
      kicker: 'Q2 · 版本负担',
      q: '这份文档需要长期维护多个历史版本吗？',
      options: [
        { label: '要，v1 / v2 / v3 并行', desc: '旧版本文档长期保留、互不打扰', result: 'docusaurus' },
        { label: '不需要', desc: '只维护当前一份最新文档', next: 2 }
      ]
    },
    {
      kicker: 'Q3 · 最后一步',
      q: '剩下的选项里，你最在意哪一件事？',
      options: [
        { label: '押注未来潜力', desc: 'Astro 生态 + AI 原生 + 单项目落地页，愿意尝鲜', result: 'nimbus' },
        { label: '极致暗黑颜值 + 微交互', desc: '现代审美与丝滑体验优先，不介意 Next.js 体量', result: 'fumadocs' },
        { label: '最轻巧、个人项目零心智', desc: '稳定、飞快、省心，默认就足够好看', result: 'vitepress' },
        { label: '已有独立落地页，只挂纯静态文档', desc: '在 Monorepo 里拆出一份极简文档站', result: 'blume' },
        { label: '想要 Astro 的稳，不要 Pre-1.0 变动', desc: '开箱即用，AI 能力交给插件', result: 'starlight' }
      ]
    }
  ];

  var CAL_RESULTS = {
    mintlify: {
      no: '07',
      name: 'Mintlify',
      sig: '托管运行 · 原生无刷新切换',
      quote: '不想自己折腾部署与运维——挂上就可以写。',
      note: '开箱即用：搜索、API Playground、AI 问答与 llms.txt 都在；深度定制有限，高阶能力需付费。',
      href: '/frameworks/mintlify'
    },
    docusaurus: {
      no: '06',
      name: 'Docusaurus',
      sig: 'React SPA 软路由 · 瞬切保态',
      quote: '需要长期维护多版本文档（v1 / v2 / v3）的大型团队项目。',
      note: '多版本归档、国际化与插件体系成熟；默认界面偏旧，工程与维护成本更重。',
      href: '/frameworks/docusaurus'
    },
    nimbus: {
      no: '01',
      name: 'Cloudflare Nimbus',
      sig: 'View Transitions · 淡入上浮 180ms / 4px',
      quote: '追求 Astro 生态、AI 原生、单项目落地页与未来潜力——愿意尝鲜、常用 AI 改代码。',
      note: '记得锁版本：Pre-1.0 可能有破坏性更新；要求 Node.js 22.23.4+，新 Cloudflare 站点流程（cf CLI）要求 Node 24.22.0+（24.x）。',
      href: '/frameworks/cloudflare-nimbus'
    },
    fumadocs: {
      no: '02',
      name: 'Fumadocs',
      sig: 'React SPA 软路由 · 瞬切保态',
      quote: '追求极致现代暗黑颜值、最精致微交互与原生 AI 体验。',
      note: '前提是接受 Next.js / React 的工程体量，以及首屏水合的那部分 JS。',
      href: '/frameworks/fumadocs'
    },
    vitepress: {
      no: '05',
      name: 'VitePress',
      sig: 'Vue 3 SPA 软路由 · 轻快保态',
      quote: '追求最轻巧、同样丝滑、个人项目零心智——稳定、飞快、省心。',
      note: '默认清爽克制；AI 相关能力需要自己接插件。',
      href: '/frameworks/vitepress'
    },
    blume: {
      no: '03',
      name: 'Blume',
      sig: '零框架 JS · 纯静态 MPA',
      quote: '已有独立落地页，想用最简方式在 Monorepo 里拆分一份纯静态文档。',
      note: '参考 T3 Code 的架构：零配置起步、默认不载客户端框架 JS；顺滑度与微交互不如 SPA 派。',
      href: '/frameworks/blume'
    },
    starlight: {
      no: '04',
      name: 'Astro Starlight',
      sig: '纯静态 MPA · 可选 View Transitions',
      quote: '想要 Astro 的极简与稳定，又不想承担 Nimbus Pre-1.0 的升级变动。',
      note: '开箱即用的国际化、侧栏与 Pagefind；AI 能力靠插件，默认 MPA 想更顺需自己开 View Transitions。',
      href: '/frameworks/astro-starlight'
    }
  };

  function calQuestionsHTML() {
    return CAL_QUESTIONS.map(function (q, idx) {
      var opts = q.options.map(function (o, i) {
        var attr = o.result ? ' data-result="' + o.result + '"' : ' data-next="' + o.next + '"';
        return (
          '<button type="button" class="lab-cal-opt"' + attr + ' data-opt-label="' + escapeHTML(o.label) + '">' +
            '<span class="lab-cal-opt-key">' + String.fromCharCode(65 + i) + '</span>' +
            '<span class="lab-cal-opt-body">' +
              '<span class="lab-cal-opt-label">' + o.label + '</span>' +
              '<span class="lab-cal-opt-desc">' + o.desc + '</span>' +
            '</span>' +
          '</button>'
        );
      }).join('');
      return (
        '<div class="lab-cal-qblock" data-q="' + idx + '"' + (idx === 0 ? '' : ' hidden') + '>' +
          '<div class="lab-cal-kicker">' + q.kicker + '</div>' +
          '<h3 class="lab-cal-q">' + q.q + '</h3>' +
          '<div class="lab-cal-opts">' + opts + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function calTrailHTML(history) {
    return history.map(function (item) {
      return (
        '<span class="lab-cal-chip">' +
          '<b>Q' + (item.step + 1) + '</b>' +
          escapeHTML(item.label) +
        '</span>'
      );
    }).join('');
  }

  function calDoneHeading(count) {
    if (count <= 1) return '一问定锚，一份结论。';
    if (count === 2) return '两问收敛，一份结论。';
    return '三个问题，一份结论。';
  }

  function calSlipHTML(key) {
    var r = CAL_RESULTS[key];
    return (
      '<div class="lab-cal-result" data-result-slip="' + key + '">' +
        '<div class="lab-cal-result-no">Specimen <b>' + r.no + '</b> / 07</div>' +
        '<div class="lab-cal-result-name">' + r.name + '</div>' +
        '<div class="lab-cal-result-sig"><i></i>' + r.sig + '</div>' +
        '<div class="lab-cal-result-quote">' + r.quote + '<small>' + r.note + '</small></div>' +
        '<div class="lab-cal-result-foot">' +
          '<a class="lab-btn" href="' + r.href + '">打开样本档案</a>' +
          '<button type="button" class="lab-cal-clear" data-cal-back>返回上一题</button>' +
          '<button type="button" class="lab-cal-clear" data-cal-reset>重新校准</button>' +
        '</div>' +
      '</div>'
    );
  }

  function initLabCal() {
    var root = document.querySelector('[data-lab-cal]');
    if (!root || root.dataset.ready === '1') return;
    root.dataset.ready = '1';
    root.innerHTML =
      '<div class="lab-cal-left">' +
        '<div data-cal-questions>' +
          '<div class="lab-cal-meter">' +
            '<i data-meter-dot class="is-on"></i><i data-meter-dot></i><i data-meter-dot></i>' +
            '<span data-meter-label>Q1 / 03</span>' +
          '</div>' +
          '<div class="lab-cal-trail" data-cal-trail hidden></div>' +
          calQuestionsHTML() +
          '<div class="lab-cal-actions">' +
            '<button type="button" class="lab-cal-clear" data-cal-back hidden>返回上一题</button>' +
            '<button type="button" class="lab-cal-clear" data-cal-reset hidden>重新回答</button>' +
          '</div>' +
        '</div>' +
        '<div class="lab-cal-done" data-cal-done hidden>' +
          '<div class="lab-cal-kicker">校准完成 · Calibrated</div>' +
          '<h3 class="lab-cal-q" data-cal-done-title>三个问题，一份结论。</h3>' +
          '<div class="lab-cal-trail" data-cal-done-trail hidden></div>' +
          '<p class="lab-cal-done-text">结论签已经生成。它不是评分，只是把你刚才的取舍对准到一份样本档案上；如果哪一步犹豫了，可以返回上一题或重新校准。</p>' +
        '</div>' +
      '</div>' +
      '<div class="lab-cal-right">' +
        '<div class="lab-cal-slip-head"><b>校准签</b><span>Calibration Slip</span></div>' +
        '<div data-cal-body aria-live="polite"></div>' +
      '</div>';

    var step = 0;
    var result = null;
    var history = [];
    var qWrap = root.querySelector('[data-cal-questions]');
    var qBlocks = root.querySelectorAll('.lab-cal-qblock');
    var dots = root.querySelectorAll('[data-meter-dot]');
    var label = root.querySelector('[data-meter-label]');
    var trailEl = root.querySelector('[data-cal-trail]');
    var doneBox = root.querySelector('[data-cal-done]');
    var doneTitle = root.querySelector('[data-cal-done-title]');
    var doneTrail = root.querySelector('[data-cal-done-trail]');
    var inlineBack = root.querySelector('[data-cal-questions] [data-cal-back]');
    var inlineReset = root.querySelector('[data-cal-questions] [data-cal-reset]');
    var body = root.querySelector('[data-cal-body]');

    var EMPTY_HTML =
      '<div class="lab-cal-empty" data-cal-empty>' +
        '<span class="lab-mono">Awaiting answers</span>' +
        '<span class="lab-latin">Three questions, one specimen.</span>' +
        '<p>回答三个问题，得到属于你的框架结论签，并直达对应的样本档案。</p>' +
      '</div>';

    function renderCal() {
      var done = result !== null;
      var hasHist = history.length > 0;
      root.classList.toggle('is-calibrated', done);
      if (qWrap) qWrap.hidden = done;
      if (doneBox) doneBox.hidden = !done;
      qBlocks.forEach(function (b, i) { b.hidden = done || i !== step; });
      var activeDot = done ? Math.min(2, history.length - 1) : step;
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i <= activeDot); });
      if (label) label.textContent = 'Q' + (step + 1) + ' / 03';
      var trailMarkup = hasHist ? calTrailHTML(history) : '';
      if (trailEl) {
        trailEl.innerHTML = trailMarkup;
        trailEl.hidden = done || !hasHist;
      }
      if (doneTrail) {
        doneTrail.innerHTML = trailMarkup;
        doneTrail.hidden = !done || !hasHist;
      }
      if (done && doneTitle) {
        doneTitle.textContent = calDoneHeading(history.length);
      }
      if (body) body.innerHTML = done ? calSlipHTML(result) : EMPTY_HTML;
      if (inlineBack) inlineBack.hidden = done || !hasHist;
      if (inlineReset) inlineReset.hidden = done || !hasHist;
    }

    root.addEventListener('click', function (e) {
      var t = e.target;
      if (!(t instanceof Element)) return;
      var opt = t.closest('.lab-cal-opt');
      if (opt && root.contains(opt)) {
        var curQ = CAL_QUESTIONS[step];
        var optLabel = opt.dataset.optLabel || '';
        history.push({ step: step, kicker: curQ ? curQ.kicker : '', label: optLabel });
        if (opt.dataset.result) {
          result = opt.dataset.result;
        } else if (opt.dataset.next) {
          step = Number(opt.dataset.next);
          result = null;
        }
        renderCal();
        return;
      }
      var back = t.closest('[data-cal-back]');
      if (back && root.contains(back)) {
        if (history.length > 0) {
          var prev = history.pop();
          step = prev.step;
          result = null;
        }
        renderCal();
        return;
      }
      var reset = t.closest('[data-cal-reset]');
      if (reset && root.contains(reset)) {
        step = 0;
        result = null;
        history = [];
        renderCal();
      }
    });

    renderCal();
  }

  /* ------------------------------------------------------------
     5b. Docs tables — fit on phones, cue horizontal scroll when needed
     ------------------------------------------------------------ */
  function syncSingleTable(wrap) {
    var scroller = wrap.querySelector('[data-component-item="docs-table-scroller"]');
    var table = wrap.querySelector('table');
    if (!scroller || !table) return;
    var headRow = table.querySelector('thead tr') || table.querySelector('tr');
    var cols = headRow ? headRow.children.length : 0;
    if (!cols) return;
    if (wrap.getAttribute('data-lab-cols') !== String(cols)) {
      wrap.setAttribute('data-lab-cols', String(cols));
    }
    var overflow = scroller.scrollWidth > scroller.clientWidth + 2;
    wrap.classList.toggle('is-overflowing', overflow);
    var hint = wrap.querySelector('.lab-table-hint');
    if (overflow) {
      if (!hint) {
        hint = document.createElement('div');
        hint.className = 'lab-table-hint';
        hint.dataset.labOwned = '1';
        hint.innerHTML = '<span></span><i aria-hidden="true"></i>';
        wrap.appendChild(hint);
      }
      var txt = hint.querySelector('span');
      var msg = '左右滑动查看全部 ' + cols + ' 列';
      if (txt && txt.textContent !== msg) txt.textContent = msg;
      scroller.setAttribute('aria-label', '数据表格，' + msg);
    } else {
      if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
      scroller.removeAttribute('aria-label');
    }
    var end = !overflow || scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2;
    wrap.classList.toggle('is-at-end', end);

    if (!scroller.dataset.labTableBound) {
      scroller.dataset.labTableBound = '1';
      scroller.addEventListener('scroll', function () {
        var atEnd = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2;
        wrap.classList.toggle('is-at-end', atEnd);
      }, { passive: true });
    }

    if ('ResizeObserver' in window && !scroller.dataset.labObserved) {
      scroller.dataset.labObserved = '1';
      if (!tableRO) {
        tableRO = new ResizeObserver(function (entries) {
          entries.forEach(function (entry) {
            var targetWrap = entry.target.closest('[data-component-item="docs-table"]');
            if (targetWrap) syncSingleTable(targetWrap);
          });
        });
      }
      tableRO.observe(scroller);
      tableRO.observe(table);
    }
  }

  function initTables() {
    var wraps = document.querySelectorAll('[data-component-item="docs-table"]');
    wraps.forEach(syncSingleTable);
  }

  /* ------------------------------------------------------------
     5c. The Turning Sheet — interactive specimen deck
     ------------------------------------------------------------ */
  var PT_NAMES = ['封面', '整页重载', '软路由', '视图过渡', '卷尾'];
  var ptKeyBound = false;
  var ptMotionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var ptReduced = Boolean(ptMotionMQ && ptMotionMQ.matches);
  var ptMotionBound = false;

  if (ptMotionMQ && !ptMotionBound) {
    ptMotionBound = true;
    var onPtMotionChange = function (e) {
      ptReduced = Boolean(e.matches);
      if (ptReduced) {
        var activeArt = document.querySelector('.pt-landing .pt-hero-art');
        if (activeArt) {
          activeArt.style.setProperty('--pt-mx', '0');
          activeArt.style.setProperty('--pt-my', '0');
        }
      }
    };
    if (ptMotionMQ.addEventListener) ptMotionMQ.addEventListener('change', onPtMotionChange);
    else if (ptMotionMQ.addListener) ptMotionMQ.addListener(onPtMotionChange);
  }

  function setNextButtonLabel(btn, atEnd) {
    if (!btn) return;
    if (btn.lastChild && btn.lastChild.nodeType === 3) {
      if (!btn.dataset.ptDefaultLabel) btn.dataset.ptDefaultLabel = btn.lastChild.nodeValue;
      btn.lastChild.nodeValue = atEnd ? '重读一遍' : btn.dataset.ptDefaultLabel;
      return;
    }
    if (!btn.dataset.ptDefaultLabel) btn.dataset.ptDefaultLabel = btn.textContent;
    btn.textContent = atEnd ? '重读一遍' : btn.dataset.ptDefaultLabel;
  }

  function initPageDeck() {
    var landing = document.querySelector('.pt-landing');
    if (!landing) return;
    var deck = landing.querySelector('[data-pt-deck]');
    if (!deck) return;

    var wrap = landing.querySelector('.pt-hero-wrap');
    var art = landing.querySelector('.pt-hero-art');
    if (wrap && !wrap.dataset.ptParallax) {
      wrap.dataset.ptParallax = '1';
      var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (art && fine) {
        var frame = 0;
        var lastEvt = null;
        var resetParallax = function () {
          lastEvt = null;
          art.style.setProperty('--pt-mx', '0');
          art.style.setProperty('--pt-my', '0');
        };
        var applyParallax = function () {
          frame = 0;
          if (!lastEvt || ptReduced) return;
          var r = art.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var mx = Math.max(-1, Math.min(1, ((lastEvt.clientX - r.left) / r.width - 0.5) * 2));
          var my = Math.max(-1, Math.min(1, ((lastEvt.clientY - r.top) / r.height - 0.5) * 2));
          art.style.setProperty('--pt-mx', mx.toFixed(3));
          art.style.setProperty('--pt-my', my.toFixed(3));
        };
        wrap.addEventListener('pointermove', function (e) {
          if (ptReduced) return;
          lastEvt = e;
          if (!frame) frame = window.requestAnimationFrame(applyParallax);
        }, { passive: true });
        wrap.addEventListener('pointerleave', resetParallax, { passive: true });
      }
    }

    if (deck.dataset.ptDeck === '1') return;
    deck.dataset.ptDeck = '1';

    var sheets = Array.prototype.slice.call(deck.querySelectorAll('.pt-sheet'));
    var n = sheets.length;
    if (!n) return;
    var book = deck.parentNode;
    var countEl = book ? book.querySelector('[data-pt-count]') : null;
    var ticksEl = book ? book.querySelector('[data-pt-ticks]') : null;
    if (ticksEl && !ticksEl.children.length) {
      for (var k = 0; k < n; k++) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pt-tick';
        btn.dataset.ptJump = String(k);
        btn.setAttribute('aria-label', '翻到第 ' + pad(k + 1, 2) + ' 页：' + (PT_NAMES[k] || ''));
        btn.appendChild(document.createElement('i'));
        ticksEl.appendChild(btn);
      }
      ticksEl.removeAttribute('aria-hidden');
    }
    var ticks = ticksEl ? Array.prototype.slice.call(ticksEl.querySelectorAll('.pt-tick')) : [];
    var prevBtn = book ? book.querySelector('[data-pt-prev]') : null;
    var nextBtns = Array.prototype.slice.call(landing.querySelectorAll('[data-pt-next]'));
    var cur = 0;
    var zTimer = 0;

    function applyZ(anim) {
      for (var i = 0; i < n; i++) {
        if (sheets[i] === anim) {
          sheets[i].style.zIndex = '60';
        } else if (i < cur) {
          sheets[i].style.zIndex = String(5 + i);
        } else {
          sheets[i].style.zIndex = String(30 - i);
        }
      }
    }

    function apply(anim) {
      for (var i = 0; i < n; i++) {
        var active = i === cur;
        sheets[i].classList.toggle('is-turned', i < cur);
        sheets[i].classList.toggle('is-current', active);
        sheets[i].setAttribute('aria-hidden', active ? 'false' : 'true');
        if ('inert' in sheets[i]) sheets[i].inert = !active;
      }
      var isOpen = cur > 0;
      if (art) art.classList.toggle('is-open', isOpen);
      if (book && book.classList) book.classList.toggle('is-open', isOpen);
      applyZ(anim || null);
      if (countEl) {
        countEl.textContent = pad(cur + 1, 2) + ' / ' + pad(n, 2) + ' · ' + (PT_NAMES[cur] || '');
      }
      for (var t = 0; t < ticks.length; t++) {
        ticks[t].classList.toggle('is-past', t < cur);
        ticks[t].classList.toggle('is-current', t === cur);
        if (t === cur) ticks[t].setAttribute('aria-current', 'step');
        else ticks[t].removeAttribute('aria-current');
      }
      if (prevBtn) prevBtn.disabled = cur === 0;
      var atEnd = cur >= n - 1;
      for (var nb = 0; nb < nextBtns.length; nb++) {
        setNextButtonLabel(nextBtns[nb], atEnd);
      }
    }

    function settle() {
      window.clearTimeout(zTimer);
      zTimer = window.setTimeout(function () {
        applyZ(null);
      }, 1080);
    }

    function moveTo(target) {
      target = Math.max(0, Math.min(n - 1, target));
      if (target === cur) return;
      var anim = target > cur ? sheets[target - 1] : sheets[target];
      cur = target;
      apply(anim);
      settle();
    }

    function reset() {
      if (cur === 0) return;
      cur = 0;
      apply(null);
      settle();
    }

    function next() {
      if (cur >= n - 1) {
        reset();
      } else {
        moveTo(cur + 1);
      }
    }

    function prev() {
      if (cur > 0) moveTo(cur - 1);
    }

    /* Buttons & clickable ticks */
    Array.prototype.forEach.call(landing.querySelectorAll('[data-pt-next]'), function (btn) {
      btn.addEventListener('click', next);
    });
    Array.prototype.forEach.call(landing.querySelectorAll('[data-pt-prev]'), function (btn) {
      btn.addEventListener('click', prev);
    });
    Array.prototype.forEach.call(landing.querySelectorAll('[data-pt-restart]'), function (btn) {
      btn.addEventListener('click', reset);
    });
    if (ticksEl) {
      ticksEl.addEventListener('click', function (e) {
        var t = e.target;
        if (!(t instanceof Element)) return;
        var jump = t.closest('[data-pt-jump]');
        if (!jump) return;
        moveTo(Number(jump.dataset.ptJump));
      });
    }

    /* Corners — click or drag to turn */
    Array.prototype.forEach.call(deck.querySelectorAll('[data-pt-corner]'), function (corner) {
      var idx = sheets.indexOf(corner.closest('.pt-sheet'));
      if (idx < 0) return;
      var dragging = false;
      var startX = 0;
      var startY = 0;
      var moved = 0;
      var width = 1;
      var progress = 0;
      var pid = null;

      function onMove(e) {
        if (!dragging) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        moved = Math.max(moved, Math.abs(dx), Math.abs(dy));
        progress = Math.max(0, Math.min(1, -dx / (width * 0.55)));
        if (moved >= 4) {
          var sheet = sheets[idx];
          sheet.style.transition = 'none';
          sheet.style.transform = 'rotateY(' + (-118 * progress).toFixed(2) + 'deg)';
        }
      }

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        var isCancel = e && e.type === 'pointercancel';
        var sheet = sheets[idx];
        corner.removeEventListener('pointermove', onMove);
        corner.removeEventListener('pointerup', endDrag);
        corner.removeEventListener('pointercancel', endDrag);
        try { corner.releasePointerCapture(pid); } catch (err) {}
        var angle = (-118 * progress).toFixed(2);
        var isClick = !isCancel && moved < 8;
        if (!isCancel && idx === cur && (isClick || progress > 0.24)) {
          sheet.style.transition = '';
          if (isClick) {
            sheet.style.transform = '';
            moveTo(idx + 1);
          } else {
            sheet.style.transform = 'rotateY(' + angle + 'deg)';
            window.requestAnimationFrame(function () {
              sheet.style.transform = '';
              moveTo(idx + 1);
            });
          }
        } else {
          sheet.style.transition = '';
          sheet.style.transform = 'rotateY(' + angle + 'deg)';
          window.requestAnimationFrame(function () {
            sheet.style.transform = '';
          });
          settle();
        }
        progress = 0;
        moved = 0;
      }

      corner.addEventListener('pointerdown', function (e) {
        if (idx !== cur) return;
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        dragging = true;
        progress = 0;
        moved = 0;
        startX = e.clientX;
        startY = e.clientY;
        pid = e.pointerId;
        width = deck.clientWidth || 1;
        sheets[idx].style.zIndex = '60';
        try { corner.setPointerCapture(pid); } catch (err) {}
        corner.addEventListener('pointermove', onMove);
        corner.addEventListener('pointerup', endDrag);
        corner.addEventListener('pointercancel', endDrag);
      });
    });

    deck.__ptApi = { next: next, prev: prev, reset: reset, moveTo: moveTo, index: function () { return cur; } };

    if (!ptKeyBound) {
      ptKeyBound = true;
      window.addEventListener('keydown', function (e) {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
        var t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var d = document.querySelector('.pt-landing [data-pt-deck]');
        if (!d || !d.__ptApi) return;
        var r = d.getBoundingClientRect();
        if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return;
        if (e.key === 'ArrowRight') d.__ptApi.next();
        else d.__ptApi.prev();
      });
    }

    apply(null);
  }

  /* ------------------------------------------------------------
     6. Boot & SPA navigation resilience
     ------------------------------------------------------------ */
  var tableRefreshTimer = null;
  var fontsTablePending = false;
  function refreshTables() {
    initTables();
    if (!document.querySelector('[data-component-item="docs-table"]')) return;
    if (document.fonts && document.fonts.ready && document.fonts.status !== 'loaded' && !fontsTablePending) {
      fontsTablePending = true;
      document.fonts.ready.then(function () {
        fontsTablePending = false;
        initTables();
      });
    }
    window.clearTimeout(tableRefreshTimer);
    tableRefreshTimer = window.setTimeout(initTables, 420);
  }

  function initLab() {
    if (runningInit) return;
    runningInit = true;
    try {
      syncRouteClass();
      initLabBench();
      initLabCal();
      initPageDeck();
      initTables();
      initReveal();
      updateEdge();
    } finally {
      runningInit = false;
    }
  }

  function needsInit() {
    var isHome = Boolean(document.querySelector('.pt-landing'));
    if (document.documentElement.classList.contains('lab-is-home') !== isHome) return true;
    if (document.querySelector('[data-pt-deck]:not([data-pt-deck="1"])')) return true;
    if (document.querySelector('[data-lab-bench]:not([data-ready="1"])')) return true;
    if (document.querySelector('[data-lab-cal]:not([data-ready="1"])')) return true;
    if (document.querySelector('[data-component-item="docs-table"]:not([data-lab-cols])')) return true;
    if (document.querySelector('.lab-reveal:not(.is-in):not([data-lab-observed="1"])')) return true;
    return false;
  }

  function startObserver() {
    if (mo || !('MutationObserver' in window) || !document.body) return;
    mo = new MutationObserver(function (records) {
      if (runningInit) return;
      var relevant = false;
      for (var i = 0; i < records.length; i++) {
        var rec = records[i];
        var tgt = rec.target;
        if (tgt instanceof Element && (
          tgt.closest('[data-lab-bench]') ||
          tgt.closest('[data-lab-cal]') ||
          tgt.closest('[data-pt-deck]') ||
          tgt.closest('.lab-edge') ||
          tgt.dataset.labOwned === '1'
        )) {
          continue;
        }
        relevant = true;
        break;
      }
      if (!relevant) return;
      window.clearTimeout(moTimer);
      moTimer = window.setTimeout(function () {
        if (needsInit()) {
          var hasNewTable = Boolean(document.querySelector('[data-component-item="docs-table"]:not([data-lab-cols])'));
          ensureFonts();
          initLab();
          if (hasNewTable) refreshTables();
        }
      }, 80);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  function hasReactMount() {
    var targets = document.querySelectorAll('[data-lab-bench], [data-lab-cal], [data-pt-deck], [data-layout-item="article"]');
    if (!targets.length) {
      targets = document.querySelectorAll('main, #__next, #root');
    }
    for (var i = 0; i < targets.length; i++) {
      var keys = Object.keys(targets[i]);
      for (var j = 0; j < keys.length; j++) {
        if (
          keys[j].indexOf('__reactFiber$') === 0 ||
          keys[j].indexOf('__reactProps$') === 0 ||
          keys[j].indexOf('__reactContainer$') === 0
        ) {
          return true;
        }
      }
    }
    return false;
  }

  function boot() {
    ensureFonts();
    var booted = false;
    var deadline = Date.now() + 450;
    function finishBoot() {
      if (booted) return;
      booted = true;
      document.documentElement.classList.add('lab-ready');
      initLab();
      refreshTables();
      startObserver();
    }
    // Defer DOM writes until after React hydration, capped at 450ms.
    function waitForHydration() {
      if (booted) return;
      if (hasReactMount() || Date.now() >= deadline) {
        if (window.requestAnimationFrame) {
          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(finishBoot);
          });
          window.setTimeout(finishBoot, 64);
        } else {
          finishBoot();
        }
        return;
      }
      window.setTimeout(waitForHydration, 40);
    }
    waitForHydration();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    updateEdge();
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(initTables, 120);
  }, { passive: true });
  window.addEventListener('hashchange', function () {
    window.setTimeout(initReveal, 120);
  });
  window.addEventListener('popstate', function () {
    window.setTimeout(function () { ensureFonts(); initLab(); refreshTables(); }, 90);
  });
  window.addEventListener('mintlify:navigate', function () {
    setTimeout(function () { ensureFonts(); initLab(); refreshTables(); }, 90);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();