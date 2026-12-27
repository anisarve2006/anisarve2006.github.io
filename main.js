document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileToggle.textContent = open ? 'Close' : 'Menu';
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.textContent = 'Menu';
      });
    });
  }

  // Topbar Scroll-Spy Highlighting
  const navItems = document.querySelectorAll('.nav-item[data-section]');
  const observedSections = Array.from(navItems)
    .map((el) => document.getElementById(el.getAttribute('data-section')))
    .filter(Boolean);

  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    let activeId = '';

    for (const sec of observedSections) {
      if (scrollY >= sec.offsetTop) {
        activeId = sec.id;
      }
    }

    navItems.forEach((item) => {
      item.classList.toggle('active', item.getAttribute('data-section') === activeId);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // List vs Graph View Switch
  const viewButtons = document.querySelectorAll('.view-btn');
  const listView = document.getElementById('projectsListView');
  const graphView = document.getElementById('projectGraphView');

  // Domain Filter Bars + Top 4 / Show All Toggle
  const domainBars = document.querySelectorAll('.domain-bar');
  const projectRows = document.querySelectorAll('.proj-row');
  const toggleMoreBtn = document.getElementById('toggleMoreProjects');
  let isExpanded = false;
  let currentFilter = 'all';

  function updateProjectsList() {
    projectRows.forEach((row) => {
      const categories = (row.getAttribute('data-category') || '').split(' ');
      const isExtra = row.classList.contains('extra-project');
      const matchesFilter = currentFilter === 'all' || categories.includes(currentFilter);

      if (currentFilter !== 'all') {
        row.classList.remove('collapsed');
        row.classList.toggle('hidden', !matchesFilter);
      } else {
        row.classList.remove('hidden');
        row.classList.toggle('collapsed', isExtra && !isExpanded);
      }
    });

    if (toggleMoreBtn) {
      if (currentFilter !== 'all') {
        toggleMoreBtn.classList.add('hidden');
      } else {
        toggleMoreBtn.classList.remove('hidden');
        toggleMoreBtn.textContent = isExpanded ? 'Show fewer systems ↑' : 'Show 4 more systems ↓';
        toggleMoreBtn.setAttribute('aria-expanded', String(isExpanded));
      }
    }
  }

  domainBars.forEach((bar) => {
    bar.addEventListener('click', () => {
      currentFilter = bar.getAttribute('data-filter') || 'all';
      domainBars.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      bar.classList.add('active');
      bar.setAttribute('aria-selected', 'true');
      updateProjectsList();
    });
  });

  if (toggleMoreBtn) {
    toggleMoreBtn.addEventListener('click', () => {
      isExpanded = !isExpanded;
      updateProjectsList();
    });
  }

  // Email clipboard copy with toast notification
  const copyButtons = document.querySelectorAll('.js-copy-email');
  const toast = document.getElementById('copyToast');
  let toastTimer = null;

  async function copyEmailToClipboard(email = 'anisarve2006@gmail.com') {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const tmp = document.createElement('input');
      tmp.value = email;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
    }

    if (toast) {
      toast.classList.add('visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove('visible');
      }, 2200);
    }
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-email') || 'anisarve2006@gmail.com';
      copyEmailToClipboard(email);
    });
  });

  // Keyboard shortcuts: 1-4 jump sections, R opens Resume, C copies email
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) return;

    const key = e.key.toLowerCase();
    const sectionMap = { '1': 'experience', '2': 'projects', '3': 'stack', '4': 'credentials' };
    if (sectionMap[key]) {
      const target = document.getElementById(sectionMap[key]);
      if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else if (key === 'r') {
      window.open('resumes/Anirudh_Sarve_Silicon_Valley_Resume.pdf', '_blank', 'noopener');
    } else if (key === 'c') {
      copyEmailToClipboard('anisarve2006@gmail.com');
    }
  });

  // Interactive Project Architecture Graph (Shown cleanly when Graph view is selected)
  const graphCanvas = document.getElementById('graphCanvas');
  const graphReadout = document.getElementById('graphReadout');
  let graphInitialized = false;

  const graphData = {
    domains: [
      { id: 'd-sys', title: 'Systems & C++', sub: 'C++20 · Rust · TUN/TAP', mobSub: 'C++ / Rust / Kernel' },
      { id: 'd-ai', title: 'AI & Vision', sub: 'PyTorch · ResU-Net · NLP', mobSub: 'PyTorch / CV / NLP' },
      { id: 'd-edge', title: 'Edge Runtimes', sub: 'ONNX · ARM · WASM', mobSub: 'ONNX / ARM / WASM' },
      { id: 'd-back', title: 'Backend & Search', sub: 'FastAPI · FTS5 · PDF', mobSub: 'FastAPI / FTS5 / MCP' }
    ],
    projects: [
      { id: 'p-0', title: '01 NAViGO', sub: 'ESKF · ≤1.85 m', info: 'NAViGO — 15-state ESKF + 24.6 KB ONNX (<3 ms ARM, 98.4% drift drop)' },
      { id: 'p-1', title: '02 TCP/IP Stack', sub: 'RFC-793 · C++20', info: 'TCP/IP Stack — Zero-dep Ethernet/ARP/IPv4/TCP FSM over Linux TUN/TAP' },
      { id: 'p-2', title: '03 Optical-SAR', sub: '32.09 dB PSNR', info: 'Optical-SAR — Cross-modal ResU-Net with SAM loss (0.7167 SSIM, 6.17° SAM)' },
      { id: 'p-3', title: '04 StandIQ BIS', sub: '19,423 docs', info: 'StandIQ BIS — BM25 + regex + dense ONNX via RRF (99.28% OCR accuracy)' },
      { id: 'p-4', title: '05 PDF Compiler', sub: '<150 ms · Rust', info: 'Vector PDF Compiler & MCP — <40 MB RAM (88% less vs headless Chromium)' },
      { id: 'p-5', title: '06 VisualDedup', sub: 'PyPI · BK-Trees', info: 'VisualDedup — Sub-quadratic Hamming hash deduplication on PyPI' },
      { id: 'p-6', title: '07 Loan Engine', sub: '99.8% tabular', info: 'Bank Statement Analyser — Coordinate PDF slicing cutting review 45m → <90s' },
      { id: 'p-7', title: '08 Idiom & Speech', sub: '108k · <12 ms', info: 'Idiom & Speech — NLLB-200 (93.8% preservation) + Whisper SQLite BLOB' }
    ],
    outcomes: [
      { id: 'm-lat', title: 'Low Latency', sub: '<3 ms · <12 ms · <150 ms', mobSub: 'Real-Time Execution' },
      { id: 'm-acc', title: 'High Accuracy', sub: '98.4% · 99.3% · 99.8%', mobSub: 'Verified Precision' },
      { id: 'm-eff', title: 'Compute Efficiency', sub: '88% RAM drop · O(N log N)', mobSub: 'Lean Resource Budget' },
      { id: 'm-prod', title: 'ISRO & Production', sub: 'PS 26168 · PS 26108 · PyPI', mobSub: 'Deployed / Audited' }
    ],
    edges: [
      ['d-sys', 'p-0'], ['d-ai', 'p-0'], ['d-edge', 'p-0'], ['p-0', 'm-lat'], ['p-0', 'm-acc'], ['p-0', 'm-prod'],
      ['d-sys', 'p-1'], ['d-back', 'p-1'], ['p-1', 'm-lat'],
      ['d-ai', 'p-2'], ['p-2', 'm-acc'], ['p-2', 'm-prod'],
      ['d-edge', 'p-3'], ['d-back', 'p-3'], ['p-3', 'm-acc'], ['p-3', 'm-prod'],
      ['d-sys', 'p-4'], ['d-back', 'p-4'], ['p-4', 'm-lat'], ['p-4', 'm-eff'],
      ['d-sys', 'p-5'], ['d-ai', 'p-5'], ['p-5', 'm-eff'], ['p-5', 'm-prod'],
      ['d-ai', 'p-6'], ['d-back', 'p-6'], ['p-6', 'm-acc'],
      ['d-ai', 'p-7'], ['d-back', 'p-7'], ['p-7', 'm-lat']
    ]
  };

  let selectedId = null;
  let mobileFocusProjectId = 'p-0';

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function renderMobileGraph() {
    graphCanvas.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'mob-graph-wrap';

    const chipGrid = document.createElement('div');
    chipGrid.className = 'mob-chip-grid';

    const traceBox = document.createElement('div');

    function drawFocusedTrace(projId) {
      traceBox.innerHTML = '';
      const proj = graphData.projects.find((p) => p.id === projId) || graphData.projects[0];
      const connectedDomains = graphData.domains.filter((d) =>
        graphData.edges.some(([f, t]) => f === d.id && t === proj.id)
      );
      const connectedOutcomes = graphData.outcomes.filter((m) =>
        graphData.edges.some(([f, t]) => f === proj.id && t === m.id)
      );

      const W = 360;
      const H = 202;
      const svg = createSvgEl('svg', {
        viewBox: `0 0 ${W} ${H}`,
        class: 'graph-svg',
        role: 'img',
        'aria-label': `Architecture trace for ${proj.title}`
      });

      const edgeLayer = createSvgEl('g');
      const nodeLayer = createSvgEl('g');
      svg.appendChild(edgeLayer);
      svg.appendChild(nodeLayer);

      const padX = 4;
      const gap = 6;
      const totalW = W - padX * 2;
      const dCount = connectedDomains.length;
      const dWidth = (totalW - gap * (dCount - 1)) / dCount;
      const dY = 6;
      const dH = 38;
      const pW = totalW;
      const pH = 42;
      const pY = 80;
      const mCount = connectedOutcomes.length;
      const mWidth = (totalW - gap * (mCount - 1)) / mCount;
      const mY = 158;
      const mH = 38;

      connectedDomains.forEach((d, i) => {
        const x = padX + i * (dWidth + gap);
        const x1 = x + dWidth / 2;
        const y1 = dY + dH;
        const x2 = padX + pW / 2 + (i - (dCount - 1) / 2) * 36;
        const cy = (y1 + pY) / 2;

        edgeLayer.appendChild(createSvgEl('path', {
          d: `M ${x1} ${y1} C ${x1} ${cy}, ${x2} ${cy}, ${x2} ${pY}`,
          class: 'g-edge active'
        }));

        const g = createSvgEl('g', { class: 'g-node active' });
        g.appendChild(createSvgEl('rect', { x, y: dY, width: dWidth, height: dH, class: 'g-node-box' }));
        const t1 = createSvgEl('text', { x: x + dWidth / 2, y: dY + 16, 'text-anchor': 'middle', class: 'g-node-title' });
        t1.textContent = d.title;
        const t2 = createSvgEl('text', { x: x + dWidth / 2, y: dY + 30, 'text-anchor': 'middle', class: 'g-node-sub' });
        t2.textContent = d.mobSub;
        g.appendChild(t1);
        g.appendChild(t2);
        nodeLayer.appendChild(g);
      });

      const pg = createSvgEl('g', { class: 'g-node selected' });
      pg.appendChild(createSvgEl('rect', { x: padX, y: pY, width: pW, height: pH, class: 'g-node-box' }));
      const pt1 = createSvgEl('text', { x: padX + 12, y: pY + 25, class: 'g-node-title' });
      pt1.textContent = proj.title;
      const pt2 = createSvgEl('text', { x: padX + pW - 12, y: pY + 25, 'text-anchor': 'end', class: 'g-node-sub' });
      pt2.textContent = proj.sub;
      pg.appendChild(pt1);
      pg.appendChild(pt2);
      nodeLayer.appendChild(pg);

      connectedOutcomes.forEach((m, i) => {
        const x = padX + i * (mWidth + gap);
        const x1 = padX + pW / 2 + (i - (mCount - 1) / 2) * 36;
        const y1 = pY + pH;
        const x2 = x + mWidth / 2;
        const cy = (y1 + mY) / 2;

        edgeLayer.appendChild(createSvgEl('path', {
          d: `M ${x1} ${y1} C ${x1} ${cy}, ${x2} ${cy}, ${x2} ${mY}`,
          class: 'g-edge active'
        }));

        const g = createSvgEl('g', { class: 'g-node active' });
        g.appendChild(createSvgEl('rect', { x, y: mY, width: mWidth, height: mH, class: 'g-node-box' }));
        const t1 = createSvgEl('text', { x: x + mWidth / 2, y: mY + 16, 'text-anchor': 'middle', class: 'g-node-title' });
        t1.textContent = m.title;
        const t2 = createSvgEl('text', { x: x + mWidth / 2, y: mY + 30, 'text-anchor': 'middle', class: 'g-node-sub' });
        t2.textContent = m.mobSub;
        g.appendChild(t1);
        g.appendChild(t2);
        nodeLayer.appendChild(g);
      });

      traceBox.appendChild(svg);
      if (graphReadout) graphReadout.textContent = proj.info;
    }

    const chipEls = [];
    graphData.projects.forEach((proj) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mob-chip' + (proj.id === mobileFocusProjectId ? ' active' : '');
      btn.setAttribute('data-id', proj.id);

      const numSpan = document.createElement('span');
      numSpan.className = 'mob-chip-num';
      numSpan.textContent = proj.title.slice(0, 2);

      const nameSpan = document.createElement('span');
      nameSpan.className = 'mob-chip-name';
      nameSpan.textContent = proj.title.slice(3);

      btn.appendChild(nameSpan);
      btn.appendChild(numSpan);

      btn.addEventListener('click', () => {
        mobileFocusProjectId = proj.id;
        chipEls.forEach((c) => c.classList.toggle('active', c.getAttribute('data-id') === proj.id));
        drawFocusedTrace(proj.id);
      });

      chipGrid.appendChild(btn);
      chipEls.push(btn);
    });

    wrap.appendChild(chipGrid);
    wrap.appendChild(traceBox);
    graphCanvas.appendChild(wrap);
    drawFocusedTrace(mobileFocusProjectId);
  }

  function renderGraph() {
    if (!graphCanvas) return;
    if (window.innerWidth < 720) {
      renderMobileGraph();
      return;
    }

    graphCanvas.innerHTML = '';
    const W = 1040;
    const H = 304;
    const svg = createSvgEl('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'graph-svg',
      role: 'img',
      'aria-label': 'Interactive project architecture and domain dependency graph'
    });

    const pos = {};
    graphData.domains.forEach((d, i) => {
      pos[d.id] = { x: 12, y: 18 + i * 72, w: 215, h: 52 };
    });
    graphData.projects.forEach((p, i) => {
      pos[p.id] = { x: 350, y: 10 + i * 36.5, w: 320, h: 29, inline: true };
    });
    graphData.outcomes.forEach((m, i) => {
      pos[m.id] = { x: 800, y: 18 + i * 72, w: 228, h: 52 };
    });

    const edgeLayer = createSvgEl('g');
    const nodeLayer = createSvgEl('g');
    svg.appendChild(edgeLayer);
    svg.appendChild(nodeLayer);

    const edgeEls = [];
    graphData.edges.forEach(([fromId, toId]) => {
      const a = pos[fromId];
      const b = pos[toId];
      const x1 = a.x + a.w;
      const y1 = a.y + a.h / 2;
      const x2 = b.x;
      const y2 = b.y + b.h / 2;
      const dx = (x2 - x1) * 0.52;

      const path = createSvgEl('path', {
        d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
        class: 'g-edge',
        'data-from': fromId,
        'data-to': toId
      });
      edgeLayer.appendChild(path);
      edgeEls.push(path);
    });

    const allNodes = [...graphData.domains, ...graphData.projects, ...graphData.outcomes];
    const nodeEls = new Map();

    function highlightGraph(focusId) {
      const connected = new Set([focusId]);
      edgeEls.forEach((edge) => {
        const f = edge.getAttribute('data-from');
        const t = edge.getAttribute('data-to');
        const match = f === focusId || t === focusId;
        edge.classList.toggle('active', match);
        edge.classList.toggle('dim', !match);
        if (match) {
          connected.add(f);
          connected.add(t);
        }
      });

      nodeEls.forEach((g, id) => {
        g.classList.toggle('active', connected.has(id) && id !== focusId);
        g.classList.toggle('selected', id === focusId);
        g.classList.toggle('dim', !connected.has(id));
      });

      const focusNode = allNodes.find((n) => n.id === focusId);
      if (graphReadout && focusNode) {
        graphReadout.textContent = focusNode.info || `${focusNode.title} · ${focusNode.sub}`;
      }
    }

    function clearHighlight() {
      edgeEls.forEach((e) => e.classList.remove('active', 'dim'));
      nodeEls.forEach((g) => g.classList.remove('active', 'selected', 'dim'));
      if (graphReadout) graphReadout.textContent = 'All 8 systems active';
    }

    allNodes.forEach((node) => {
      const box = pos[node.id];
      const g = createSvgEl('g', {
        class: 'g-node',
        'data-id': node.id,
        tabindex: '0',
        role: 'button',
        'aria-label': `${node.title} ${node.sub}`
      });

      g.appendChild(createSvgEl('rect', {
        x: box.x,
        y: box.y,
        width: box.w,
        height: box.h,
        class: 'g-node-box'
      }));

      if (box.inline) {
        const t1 = createSvgEl('text', { x: box.x + 12, y: box.y + 18.5, class: 'g-node-title' });
        t1.textContent = node.title;
        const t2 = createSvgEl('text', { x: box.x + box.w - 12, y: box.y + 18.5, 'text-anchor': 'end', class: 'g-node-sub' });
        t2.textContent = node.sub;
        g.appendChild(t1);
        g.appendChild(t2);
      } else {
        const t1 = createSvgEl('text', { x: box.x + 10, y: box.y + 21, class: 'g-node-title' });
        t1.textContent = node.title;
        const t2 = createSvgEl('text', { x: box.x + 10, y: box.y + 39, class: 'g-node-sub' });
        t2.textContent = node.sub;
        g.appendChild(t1);
        g.appendChild(t2);
      }

      g.addEventListener('mouseenter', () => {
        if (!selectedId) highlightGraph(node.id);
      });
      g.addEventListener('mouseleave', () => {
        if (!selectedId) clearHighlight();
      });
      g.addEventListener('click', () => {
        if (selectedId === node.id) {
          selectedId = null;
          clearHighlight();
        } else {
          selectedId = node.id;
          highlightGraph(node.id);
        }
      });
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          g.click();
        }
      });

      nodeLayer.appendChild(g);
      nodeEls.set(node.id, g);
    });

    graphCanvas.appendChild(svg);
    if (selectedId) highlightGraph(selectedId);
  }

  // Toggle between Clean List and Architecture Graph
  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.getAttribute('data-view');
      viewButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      if (view === 'graph') {
        listView.classList.add('hidden-view');
        graphView.classList.remove('hidden-view');
        renderGraph();
        graphInitialized = true;
      } else {
        graphView.classList.add('hidden-view');
        listView.classList.remove('hidden-view');
      }
    });
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (!graphInitialized || graphView.classList.contains('hidden-view')) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderGraph, 150);
  });
});
