/* CS301 Stage 14 — Trees, Spanning Trees, MST Cut/Safe-Edge Theory, Prim & Kruskal */
(function () {
  "use strict";

  const STAGE_ID = 14;

  const TREE_NODES = [
    { id: "R", parent: null, level: 0, x: 250, y: 38 },
    { id: "A", parent: "R", level: 1, x: 120, y: 108 },
    { id: "B", parent: "R", level: 1, x: 250, y: 108 },
    { id: "C", parent: "R", level: 1, x: 380, y: 108 },
    { id: "D", parent: "A", level: 2, x: 70, y: 180 },
    { id: "E", parent: "A", level: 2, x: 170, y: 180 },
    { id: "F", parent: "C", level: 2, x: 330, y: 180 },
    { id: "G", parent: "C", level: 2, x: 430, y: 180 },
    { id: "H", parent: "E", level: 3, x: 170, y: 248 }
  ];

  const CUT_GRAPH = {
    nodes: [
      { id: "a", x: 70, y: 65 },
      { id: "b", x: 210, y: 40 },
      { id: "c", x: 210, y: 155 },
      { id: "d", x: 370, y: 55 },
      { id: "e", x: 370, y: 165 }
    ],
    edges: [
      ["a", "b", 4], ["a", "c", 2], ["b", "c", 5],
      ["b", "d", 3], ["c", "d", 6], ["c", "e", 4], ["d", "e", 1]
    ]
  };

  const MST_PRESETS = {
    algo9_7node: {
      label: "Algo9 7-Node (cost=99)",
      start: "1",
      expectedCost: 99,
      nodes: [
        { id: "1", x: 75, y: 95 }, { id: "2", x: 215, y: 50 }, { id: "3", x: 345, y: 85 },
        { id: "4", x: 315, y: 190 }, { id: "5", x: 170, y: 210 }, { id: "6", x: 65, y: 185 },
        { id: "7", x: 225, y: 130 }
      ],
      edges: [
        ["1", "2", 28], ["1", "6", 10], ["6", "5", 25], ["5", "4", 22],
        ["5", "7", 24], ["4", "7", 18], ["4", "3", 12], ["3", "2", 16], ["2", "7", 14]
      ]
    },
    clrs_9node: {
      label: "CLRS 9-Node {a..i} (cost=37)",
      start: "a",
      expectedCost: 37,
      nodes: [
        { id: "a", x: 55, y: 125 }, { id: "b", x: 135, y: 55 }, { id: "c", x: 235, y: 55 },
        { id: "d", x: 335, y: 55 }, { id: "e", x: 405, y: 125 }, { id: "f", x: 335, y: 195 },
        { id: "g", x: 235, y: 195 }, { id: "h", x: 135, y: 195 }, { id: "i", x: 235, y: 125 }
      ],
      edges: [
        ["a", "b", 4], ["a", "h", 8], ["b", "c", 8], ["b", "h", 11],
        ["c", "d", 7], ["c", "i", 2], ["c", "f", 4], ["d", "e", 9],
        ["d", "f", 14], ["e", "f", 10], ["f", "g", 2], ["g", "h", 1],
        ["g", "i", 6], ["h", "i", 7]
      ]
    },
    sec9_8node: {
      label: "Section 9 8-Node {A..H} (cost=46)",
      start: "E",
      expectedCost: 46,
      nodes: [
        { id: "A", x: 60, y: 65 }, { id: "B", x: 150, y: 65 }, { id: "C", x: 245, y: 65 },
        { id: "D", x: 345, y: 65 }, { id: "E", x: 295, y: 165 }, { id: "F", x: 175, y: 165 },
        { id: "G", x: 395, y: 185 }, { id: "H", x: 80, y: 185 }
      ],
      edges: [
        ["A", "B", 3], ["A", "C", 14], ["B", "C", 10], ["B", "F", 8], ["C", "D", 6],
        ["C", "E", 5], ["D", "E", 4], ["E", "F", 2], ["E", "G", 9], ["F", "H", 15]
      ]
    },
    sec9_5node: {
      label: "Section 9 5-Node {a..e} (cost=15)",
      start: "e",
      expectedCost: 15,
      nodes: [
        { id: "a", x: 85, y: 70 }, { id: "b", x: 350, y: 65 }, { id: "c", x: 215, y: 55 },
        { id: "d", x: 145, y: 185 }, { id: "e", x: 300, y: 185 }
      ],
      edges: [
        ["a", "d", 2], ["c", "d", 4], ["d", "e", 4], ["a", "c", 5],
        ["b", "e", 5], ["c", "e", 5], ["b", "d", 6], ["a", "b", 9]
      ]
    },
    task3_6node: {
      label: "6-Node {A..F} (cost=10)",
      start: "A",
      expectedCost: 10,
      nodes: [
        { id: "A", x: 75, y: 120 }, { id: "B", x: 185, y: 55 }, { id: "C", x: 185, y: 190 },
        { id: "D", x: 295, y: 55 }, { id: "E", x: 295, y: 190 }, { id: "F", x: 400, y: 120 }
      ],
      edges: [
        ["A", "B", 5], ["A", "C", 4], ["A", "D", 6], ["A", "E", 2], ["B", "D", 2],
        ["B", "F", 3], ["C", "E", 3], ["D", "E", 1], ["D", "F", 2], ["E", "F", 4]
      ]
    },
    disconnected_7node: {
      label: "Disconnected 7-Node (MSF=15)",
      start: "1",
      expectedCost: 15,
      disconnected: true,
      nodes: [
        { id: "1", x: 65, y: 65 }, { id: "2", x: 175, y: 65 }, { id: "3", x: 175, y: 185 },
        { id: "4", x: 65, y: 185 }, { id: "5", x: 315, y: 65 }, { id: "6", x: 410, y: 125 },
        { id: "7", x: 315, y: 185 }
      ],
      edges: [
        ["1", "2", 3], ["2", "3", 5], ["3", "4", 2], ["1", "4", 6], ["1", "3", 7],
        ["5", "6", 4], ["6", "7", 1], ["5", "7", 8]
      ]
    },
    tie_5node: {
      label: "Tie-Weight 5-Node (cost=12)",
      start: "1",
      expectedCost: 12,
      nodes: [
        { id: "1", x: 80, y: 125 }, { id: "2", x: 195, y: 55 }, { id: "3", x: 225, y: 190 },
        { id: "4", x: 365, y: 190 }, { id: "5", x: 365, y: 55 }
      ],
      edges: [
        ["1", "2", 2], ["1", "3", 5], ["2", "3", 3], ["2", "5", 6],
        ["3", "4", 3], ["3", "5", 4], ["4", "5", 4]
      ]
    }
  };

  function injectStyles() {
    if (document.getElementById("stage14-styles")) return;
    const style = document.createElement("style");
    style.id = "stage14-styles";
    style.textContent = `
      .s14-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
      .s14-svg-box { background: #0f172a; border-radius: 10px; border: 1px solid var(--border-subtle); padding: 8px; overflow: hidden; }
      .s14-svg-box svg { width: 100%; height: auto; display: block; }
      .s14-controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 12px 0; }
      .s14-select { padding: 8px 10px; border: 1px solid var(--border-subtle); border-radius: 8px; background: var(--bg-card); color: var(--text-primary); font-family: inherit; }
      .s14-info-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin-top: 10px; }
      .s14-stat { padding: 10px; border: 1px solid var(--border-subtle); border-radius: 8px; background: var(--bg-page); font-size: 0.88rem; }
      .s14-stat strong { display: block; font-size: 0.78rem; color: var(--text-muted); margin-bottom: 2px; }
      .s14-table-wrap { overflow-x: auto; border: 1px solid var(--border-subtle); border-radius: 8px; margin-top: 10px; max-height: 220px; }
      .s14-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; text-align: start; }
      .s14-table th, .s14-table td { padding: 6px 8px; border-bottom: 1px solid var(--border-subtle); }
      .s14-table th { background: var(--bg-page); position: sticky; top: 0; }
      .s14-row-accept { background: var(--accent-emerald-soft); font-weight: 700; }
      .s14-row-reject { background: var(--danger-soft); color: var(--danger-red); text-decoration: line-through; }
      .s14-row-curr { outline: 2px solid var(--warn-amber); outline-offset: -2px; }
      .s14-forest { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      .s14-set-pill { padding: 4px 10px; border-radius: 999px; background: var(--bg-page); border: 1px solid var(--border-subtle); font-family: var(--font-mono); font-size: 0.82rem; }
      .s14-errata { background: var(--warn-soft); border: 1px solid #fcd34d; border-inline-start: 4px solid var(--warn-amber); border-radius: 10px; padding: 14px; }
      .s14-slider-row { display: grid; grid-template-columns: 110px 1fr 44px; gap: 10px; align-items: center; margin: 8px 0; }
      .s14-pill-btn { padding: 6px 12px; border-radius: 999px; border: 1px solid var(--border-subtle); background: var(--bg-card); cursor: pointer; font-family: var(--font-mono); font-size: 0.85rem; }
      .s14-pill-btn.is-in { background: var(--accent-emerald); color: #fff; border-color: var(--accent-emerald); }
      @media (max-width: 880px) { .s14-grid-2 { grid-template-columns: 1fr; } }
    `;
    document.head.appendChild(style);
  }

  function edgeKey(u, v) {
    return u < v ? `${u}-${v}` : `${v}-${u}`;
  }

  function computePrimTrace(preset) {
    const ids = preset.nodes.map((n) => n.id);
    const key = {};
    const pi = {};
    const inMst = new Set();
    ids.forEach((v) => { key[v] = Infinity; pi[v] = null; });
    key[preset.start] = 0;

    const adj = {};
    ids.forEach((v) => { adj[v] = []; });
    preset.edges.forEach(([u, v, w]) => {
      adj[u].push([v, w]);
      adj[v].push([u, w]);
    });

    const steps = [{
      label: `Start at ${preset.start} (key=0)`,
      visited: [],
      chosen: [],
      cost: 0,
      key: { ...key },
      pi: { ...pi }
    }];

    const chosen = [];
    let cost = 0;
    while (inMst.size < ids.length) {
      let best = null;
      ids.forEach((v) => {
        if (!inMst.has(v) && (best === null || key[v] < key[best])) best = v;
      });
      if (best === null || !Number.isFinite(key[best])) {
        steps.push({
          label: `STOP: remaining vertices unreachable (${inMst.size}/${ids.length})`,
          visited: Array.from(inMst),
          chosen: chosen.slice(),
          cost,
          key: { ...key },
          pi: { ...pi },
          halted: true
        });
        break;
      }
      inMst.add(best);
      if (pi[best] !== null) {
        chosen.push([pi[best], best, key[best]]);
        cost += key[best];
      }
      adj[best].forEach(([nv, nw]) => {
        if (!inMst.has(nv) && nw < key[nv]) {
          key[nv] = nw;
          pi[nv] = best;
        }
      });
      steps.push({
        label: pi[best] ? `Add ${best} via (${pi[best]},${best})=${key[best]}` : `Extract root ${best}`,
        visited: Array.from(inMst),
        chosen: chosen.slice(),
        cost,
        key: { ...key },
        pi: { ...pi }
      });
    }
    return steps;
  }

  function computeKruskalTrace(preset) {
    const ids = preset.nodes.map((n) => n.id);
    const parent = {};
    const rank = {};
    ids.forEach((v) => { parent[v] = v; rank[v] = 0; });

    function find(x) {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    }

    function union(a, b) {
      const ra = find(a), rb = find(b);
      if (ra === rb) return false;
      if (rank[ra] < rank[rb]) parent[ra] = rb;
      else if (rank[ra] > rank[rb]) parent[rb] = ra;
      else { parent[rb] = ra; rank[ra] += 1; }
      return true;
    }

    function snapshotSets() {
      const groups = {};
      ids.forEach((v) => {
        const r = find(v);
        if (!groups[r]) groups[r] = [];
        groups[r].push(v);
      });
      return Object.values(groups);
    }

    const sorted = preset.edges.slice().sort((a, b) => a[2] - b[2] || a[0].localeCompare(b[0]));
    const steps = [{
      label: `MAKE-SET on ${ids.length} vertices`,
      sortedIdx: -1,
      chosen: [],
      rejected: [],
      cost: 0,
      sets: snapshotSets(),
      lastOp: "MAKE-SET"
    }];

    const chosen = [];
    const rejected = [];
    let cost = 0;
    sorted.forEach(([u, v, w], idx) => {
      const ok = union(u, v);
      if (ok) {
        chosen.push([u, v, w]);
        cost += w;
      } else {
        rejected.push([u, v, w]);
      }
      steps.push({
        label: ok
          ? `UNION(${u},${v}) • Accept (${u},${v})=${w}`
          : `FIND(${u})==FIND(${v}) • Reject cycle (${u},${v})=${w}`,
        sortedIdx: idx,
        chosen: chosen.slice(),
        rejected: rejected.slice(),
        cost,
        sets: snapshotSets(),
        lastOp: ok ? "ACCEPT" : "REJECT"
      });
    });

    return { sorted, steps };
  }

  function renderGraphSvg(preset, chosenEdges, activeNodes, rejectedEdge) {
    const pos = {};
    preset.nodes.forEach((n) => { pos[n.id] = n; });
    const chosenSet = new Set(chosenEdges.map((e) => edgeKey(e[0], e[1])));
    const rejKey = rejectedEdge ? edgeKey(rejectedEdge[0], rejectedEdge[1]) : null;
    const activeSet = new Set(activeNodes || []);

    const edgeEls = preset.edges.map(([u, v, w]) => {
      const k = edgeKey(u, v);
      const isChosen = chosenSet.has(k);
      const isRej = rejKey === k;
      const stroke = isChosen ? "#2dd4bf" : isRej ? "#f87171" : "#475569";
      const sw = isChosen ? 3.5 : isRej ? 3 : 1.5;
      const dash = isChosen ? "" : 'stroke-dasharray="4 3"';
      const mx = (pos[u].x + pos[v].x) / 2;
      const my = (pos[u].y + pos[v].y) / 2;
      return `
        <line x1="${pos[u].x}" y1="${pos[u].y}" x2="${pos[v].x}" y2="${pos[v].y}" stroke="${stroke}" stroke-width="${sw}" ${dash} />
        <rect x="${mx - 11}" y="${my - 8}" width="22" height="16" rx="4" fill="#0f172a" stroke="${isChosen ? "#2dd4bf" : "#334155"}" />
        <text x="${mx}" y="${my + 4}" text-anchor="middle" fill="${isChosen ? "#99f6e4" : isRej ? "#fecaca" : "#e2e8f0"}" font-size="10" font-family="ui-monospace, monospace">${w}</text>
      `;
    }).join("");

    const nodeEls = preset.nodes.map((n) => {
      const inSet = activeSet.has(n.id);
      return `
        <circle cx="${n.x}" cy="${n.y}" r="15" fill="${inSet ? "#059669" : "#1e293b"}" stroke="${inSet ? "#a7f3d0" : "#64748b"}" stroke-width="2" />
        <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="ui-monospace, monospace">${n.id}</text>
      `;
    }).join("");

    return `<svg viewBox="0 0 470 245" role="img" aria-label="${preset.label}">${edgeEls}${nodeEls}</svg>`;
  }

  function mount(container) {
    injectStyles();
    if (window.LabApp && typeof window.LabApp.addSources === "function") {
      window.LabApp.addSources("layer1", [
        {
          title: "Algo9_MST_Prim_Kruskal.pdf (Section 9 — pp. 1–22)",
          status: "verified",
          badge: "CS301 Local",
          summary: "7-node benchmark (cost=99), CLRS 9-node {a..i} (cost=37), disconnected 7-node graph, tie-weight graph (cost=12), and Task 2 (x=3, y=4)."
        },
        {
          title: "Section 9.pdf (Slides 1–53)",
          status: "verified",
          badge: "CS301 Local",
          summary: "Tree terminology, spanning trees of K4 (16), Cut/Cross/Light/Safe edges, GENERIC-MST, Prim 8-node (46), and Kruskal 6-node (10). Flags Slides 28–29 erratum."
        }
      ]);
      window.LabApp.addSources("layer2", [
        {
          title: "Prim (1957) — Shortest Connection Networks",
          status: "verified",
          badge: "Paper",
          url: "https://doi.org/10.1002/j.1538-7305.1957.tb01515.x",
          summary: "Bell System Technical Journal, 36(6), 1389–1401. Original greedy single-tree MST construction."
        },
        {
          title: "Kruskal (1956) — Shortest Spanning Subtree",
          status: "verified",
          badge: "Paper",
          url: "https://doi.org/10.1090/S0002-9939-1956-0078686-7",
          summary: "Proc. AMS, 7(1), 48–50. Forest-merging edge-sorted MST algorithm."
        }
      ]);
    }

    container.innerHTML = `
      <div class="stage-hero card">
        <span class="eyebrow" dir="ltr">STAGE 14 OF 14 • LECTURE 9 & SECTION 9</span>
        <h2 class="stage-title">الأشجار الممتدة الصغرى (<span dir="ltr" class="inline-ltr">MST</span>): نظرية القطع وخوارزميتا <span dir="ltr" class="inline-ltr">Prim &amp; Kruskal</span></h2>
        <p class="section-sub">
          الربط الكامل بين تشريح الأشجار، وخاصية القطع والحافة الآمنة (<span dir="ltr" class="inline-ltr">Cut / Light / Safe Edge</span>)،
          والتشغيل المتزامن لخوارزمية <span dir="ltr" class="inline-ltr">Prim</span> (شجرة واحدة متنامية) مقابل <span dir="ltr" class="inline-ltr">Kruskal</span>
          (دمج غابة باستخدام <span dir="ltr" class="inline-ltr">DSU</span>).
        </p>
      </div>
      <div id="s14-figures"></div>

      <section class="card" id="s14-mod-a">
        <h3 class="section-title">الوحدة A — مستكشف تشريح الشجرة والقطع والحافة الآمنة</h3>
        <div class="s14-grid-2">
          <div>
            <p class="section-sub">اضغط على أي عقدة لاستعراض الأب، الأبناء، الأشقاء، الأسلاف، المستوى، والشجرة الفرعية.</p>
            <div class="s14-svg-box" id="s14-tree-svg"></div>
            <div class="s14-info-strip" id="s14-tree-info"></div>
          </div>
          <div>
            <p class="section-sub">اختر العقد التي تنتمي إلى المجموعة <span dir="ltr" class="inline-ltr">S</span> لتحديد حواف العبور والحافة الخفيفة الآمنة (<span dir="ltr" class="inline-ltr">Light Edge</span>).</p>
            <div class="s14-controls" id="s14-cut-toggles"></div>
            <div class="s14-svg-box" id="s14-cut-svg"></div>
            <div id="s14-cut-summary" class="s14-stat" style="margin-top:10px;"></div>
          </div>
        </div>
      </section>

      <section class="card" id="s14-mod-b">
        <h3 class="section-title">الوحدة B — سباق متزامن: <span dir="ltr" class="inline-ltr">Prim</span> مقابل <span dir="ltr" class="inline-ltr">Kruskal + DSU Forest</span></h3>
        <div class="s14-controls">
          <label for="s14-preset"><strong>الرسم البياني:</strong></label>
          <select id="s14-preset" class="s14-select"></select>
          <button type="button" class="btn btn-secondary" id="s14-prev">السابق</button>
          <button type="button" class="btn btn-primary" id="s14-next">التالي</button>
          <button type="button" class="btn btn-secondary" id="s14-play">تشغيل تلقائي</button>
          <button type="button" class="btn btn-secondary" id="s14-reset">إعادة ضبط</button>
          <span class="chip chip-emerald inline-ltr" dir="ltr" id="s14-step-badge">Step 0</span>
        </div>
        <div class="s14-grid-2">
          <div>
            <h4 style="margin:6px 0;" dir="ltr">Prim (Binary Min-Heap • Single Tree)</h4>
            <div class="s14-svg-box" id="s14-prim-svg"></div>
            <div class="s14-stat" id="s14-prim-status" style="margin-top:8px;"></div>
            <div class="s14-table-wrap"><table class="s14-table" dir="ltr"><thead><tr><th>v</th><th>key[v]</th><th>pi[v]</th></tr></thead><tbody id="s14-prim-table"></tbody></table></div>
          </div>
          <div>
            <h4 style="margin:6px 0;" dir="ltr">Kruskal (Sorted Edges • Union-Find Forest)</h4>
            <div class="s14-svg-box" id="s14-kruskal-svg"></div>
            <div class="s14-stat" id="s14-kruskal-status" style="margin-top:8px;"></div>
            <div class="s14-forest" id="s14-dsu-forest"></div>
            <div class="s14-table-wrap"><table class="s14-table" dir="ltr"><thead><tr><th>Edge</th><th>w</th><th>Decision</th></tr></thead><tbody id="s14-kruskal-table"></tbody></table></div>
          </div>
        </div>
      </section>

      <section class="card" id="s14-mod-c">
        <h3 class="section-title">الوحدة C — مختبر خاصية الدائرة والأوزان المجهولة (<span dir="ltr" class="inline-ltr">Algo9 Task 2: x, y</span>)</h3>
        <p class="section-sub">غيّر وزني القطرين <span dir="ltr" class="inline-ltr">x = w(1,3)</span> و<span dir="ltr" class="inline-ltr">y = w(2,4)</span> لترى متى تنكسر الشجرة البرتقالية <span dir="ltr" class="inline-ltr">{(1,2)=2, (2,3)=3, (3,4)=4}</span>.</p>
        <div class="s14-grid-2">
          <div>
            <div class="s14-slider-row">
              <label for="s14-x" dir="ltr"><strong>x = w(1,3)</strong></label>
              <input type="range" id="s14-x" min="1" max="8" value="3" />
              <span id="s14-x-val" class="tabular-nums" dir="ltr">3</span>
            </div>
            <div class="s14-slider-row">
              <label for="s14-y" dir="ltr"><strong>y = w(2,4)</strong></label>
              <input type="range" id="s14-y" min="1" max="8" value="4" />
              <span id="s14-y-val" class="tabular-nums" dir="ltr">4</span>
            </div>
            <div id="s14-xy-verdict" class="s14-stat" style="margin-top:12px;"></div>
          </div>
          <div class="s14-svg-box" id="s14-xy-svg"></div>
        </div>
      </section>

      <section class="s14-errata card">
        <h3 class="section-title" style="margin-top:0;">مفتش أخطاء الشرائح الحرجة (<span dir="ltr" class="inline-ltr">Section 9.pdf Slides 28–29</span>)</h3>
        <ul>
          <li><strong>خطأ تحليل <span dir="ltr" class="inline-ltr">MST-PRIM</span>:</strong> كتابة <span dir="ltr" class="inline-ltr">T(n) = V lg V</span> غير صحيحة عند استخدام <span dir="ltr" class="inline-ltr">Binary Min-Heap</span>! الحلقة الداخلية تفحص <span dir="ltr" class="inline-ltr">2|E|</span> حافة وقد تنفّذ حتى <span dir="ltr" class="inline-ltr">|E|</span> عملية <span dir="ltr" class="inline-ltr">DECREASE-KEY</span> بتكلفة <span dir="ltr" class="inline-ltr">O(lg V)</span> لكل واحدة، أي الإجمالي الصحيح هو <strong dir="ltr" class="inline-ltr">O((V + E) lg V) = O(E lg V)</strong> (مطابق لملف <span dir="ltr" class="inline-ltr">Algo9 p.11</span>).</li>
          <li><strong>أخطاء إملائية في الشرائح:</strong> العبارة <span dir="ltr" class="inline-ltr">"Cute edge"</span> الصحيح لها <span dir="ltr" class="inline-ltr">Cut edge</span>، والعبارة <span dir="ltr" class="inline-ltr">"Prime algorithm"</span> الصحيح لها <span dir="ltr" class="inline-ltr">Prim's algorithm</span>.</li>
        </ul>
      </section>

      <div id="s14-wf"></div>
      <div id="s14-micro"></div>
      <section class="card">
        <h3 class="section-title">التحقق العملي داخل حاوية <span dir="ltr" class="inline-ltr">Docker (128MB)</span></h3>
        <pre class="code-block" dir="ltr">cd tutor_cs301/lab
docker compose run --rm algo-lab python3 stage14_mst/broken_demo.py
docker compose run --rm algo-lab python3 stage14_mst/fixed_demo.py
./run_all.sh</pre>
      </section>
    `;

    // Figures
    const figBox = container.querySelector("#s14-figures");
    [
      {
        src: "assets/stage14/fig14_1_tree_and_spanning_properties.svg",
        title: "Figure 14.1 — Tree Anatomy & 16 Spanning Trees of K4",
        caption: "Figure 14.1 — Tree Terminology, Spanning Tree Properties & MST Cost Comparison (Sources: Section 9.pdf, pp. 3, 8–10; Algo9_MST_Prim_Kruskal.pdf, pp. 3–5).",
        badge: "Verified SVG"
      },
      {
        src: "assets/stage14/fig14_2_cut_safe_light_and_generic.svg",
        title: "Figure 14.2 — Cut/Cross/Light/Safe Edges & GENERIC-MST",
        caption: "Figure 14.2 — Cut/Cross/Light/Safe Edges & GENERIC-MST (Source: Section 9.pdf, pp. 14–18, 39).",
        badge: "Verified SVG"
      },
      {
        src: "assets/stage14/fig14_3_prim_vs_kruskal_benchmarks.svg",
        title: "Figure 14.3 — Worked Prim & Kruskal Benchmarks",
        caption: "Figure 14.3 — Worked Prim & Kruskal Benchmarks: 7-Node (99), 8-Node A–H (46) & 6-Node A–F (10) (Sources: Algo9, pp. 10, 15; Section 9.pdf, pp. 30–36, 43–48).",
        badge: "Verified SVG"
      },
      {
        src: "assets/stage14/fig14_4_edge_cases_clrs_and_xy.svg",
        title: "Figure 14.4 — Edge Cases, CLRS 9-Node (37) & Task 2 (x, y)",
        caption: "Figure 14.4 — MST Edge Cases, CLRS 9-Node Graph (37) & Unknown Weights x, y (Sources: Algo9, pp. 17–21; Section 9.pdf, pp. 13, 37).",
        badge: "Verified SVG"
      }
    ].forEach((f) => window.LabApp.renderFigure(figBox, f));

    // Module A1: Tree Terminology Inspector
    let selectedTreeId = "A";
    function drawTree() {
      const nodeMap = {};
      TREE_NODES.forEach((n) => { nodeMap[n.id] = n; });
      const sel = nodeMap[selectedTreeId];
      const ancestors = new Set();
      let cur = sel.parent;
      while (cur) { ancestors.add(cur); cur = nodeMap[cur].parent; }
      const children = TREE_NODES.filter((n) => n.parent === sel.id).map((n) => n.id);
      const siblings = TREE_NODES.filter((n) => n.parent === sel.parent && n.id !== sel.id && sel.parent !== null).map((n) => n.id);
      const descendants = new Set();
      function collect(id) {
        TREE_NODES.filter((n) => n.parent === id).forEach((c) => { descendants.add(c.id); collect(c.id); });
      }
      collect(sel.id);

      const lines = TREE_NODES.filter((n) => n.parent).map((n) => {
        const p = nodeMap[n.parent];
        const inSub = (n.id === sel.id || descendants.has(n.id)) && (n.parent === sel.id || descendants.has(n.parent));
        return `<line x1="${p.x}" y1="${p.y}" x2="${n.x}" y2="${n.y}" stroke="${inSub ? "#2dd4bf" : "#475569"}" stroke-width="${inSub ? 3 : 2}" />`;
      }).join("");

      const circles = TREE_NODES.map((n) => {
        let fill = "#1e293b";
        let stroke = "#64748b";
        if (n.id === sel.id) { fill = "#059669"; stroke = "#a7f3d0"; }
        else if (n.id === sel.parent) { fill = "#d97706"; stroke = "#fde68a"; }
        else if (children.includes(n.id)) { fill = "#0284c7"; stroke = "#bae6fd"; }
        else if (descendants.has(n.id)) { fill = "#0f766e"; stroke = "#99f6e4"; }
        else if (siblings.includes(n.id)) { fill = "#7c3aed"; stroke = "#ddd6fe"; }
        return `
          <g style="cursor:pointer" data-tnode="${n.id}">
            <circle cx="${n.x}" cy="${n.y}" r="18" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />
            <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="#fff" font-weight="700" font-size="13" font-family="ui-monospace, monospace">${n.id}</text>
          </g>
        `;
      }).join("");

      const svgBox = container.querySelector("#s14-tree-svg");
      svgBox.innerHTML = `<svg viewBox="0 0 500 285" role="img" aria-label="Interactive Tree Terminology">${lines}${circles}</svg>`;
      svgBox.querySelectorAll("[data-tnode]").forEach((g) => {
        g.addEventListener("click", () => {
          selectedTreeId = g.getAttribute("data-tnode");
          drawTree();
        });
      });

      container.querySelector("#s14-tree-info").innerHTML = `
        <div class="s14-stat"><strong>Node / Level</strong><span dir="ltr">${sel.id} (L${sel.level})</span></div>
        <div class="s14-stat"><strong>Parent</strong><span dir="ltr">${sel.parent || "None (Root)"}</span></div>
        <div class="s14-stat"><strong>Children</strong><span dir="ltr">${children.length ? children.join(", ") : "None (Leaf)"}</span></div>
        <div class="s14-stat"><strong>Siblings</strong><span dir="ltr">${siblings.length ? siblings.join(", ") : "None"}</span></div>
        <div class="s14-stat"><strong>Ancestors</strong><span dir="ltr">${ancestors.size ? Array.from(ancestors).join(", ") : "None"}</span></div>
        <div class="s14-stat"><strong>Subtree Size</strong><span dir="ltr">${descendants.size + 1}</span></div>
      `;
    }
    drawTree();

    // Module A2: Cut / Light Edge Inspector
    const cutS = new Set(["a", "b"]);
    function drawCut() {
      const toggles = container.querySelector("#s14-cut-toggles");
      toggles.innerHTML = CUT_GRAPH.nodes.map((n) => `
        <button type="button" class="s14-pill-btn ${cutS.has(n.id) ? "is-in" : ""}" data-cut="${n.id}">${n.id} ∈ ${cutS.has(n.id) ? "S" : "V−S"}</button>
      `).join("");
      toggles.querySelectorAll("[data-cut]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-cut");
          if (cutS.has(id) && cutS.size > 1) cutS.delete(id);
          else if (!cutS.has(id) && cutS.size < CUT_GRAPH.nodes.length - 1) cutS.add(id);
          drawCut();
        });
      });

      const pos = {};
      CUT_GRAPH.nodes.forEach((n) => { pos[n.id] = n; });
      const cross = CUT_GRAPH.edges.filter(([u, v]) => cutS.has(u) !== cutS.has(v));
      const minW = Math.min(...cross.map((e) => e[2]));
      const light = cross.filter((e) => e[2] === minW);
      const lightSet = new Set(light.map((e) => edgeKey(e[0], e[1])));
      const crossSet = new Set(cross.map((e) => edgeKey(e[0], e[1])));

      const lines = CUT_GRAPH.edges.map(([u, v, w]) => {
        const k = edgeKey(u, v);
        const isLight = lightSet.has(k);
        const isCross = crossSet.has(k);
        const mx = (pos[u].x + pos[v].x) / 2;
        const my = (pos[u].y + pos[v].y) / 2;
        return `
          <line x1="${pos[u].x}" y1="${pos[u].y}" x2="${pos[v].x}" y2="${pos[v].y}" stroke="${isLight ? "#2dd4bf" : isCross ? "#f59e0b" : "#475569"}" stroke-width="${isLight ? 4 : isCross ? 2.5 : 1.5}" ${isCross ? "" : 'stroke-dasharray="4 3"'} />
          <rect x="${mx - 11}" y="${my - 8}" width="22" height="16" rx="4" fill="#0f172a" />
          <text x="${mx}" y="${my + 4}" text-anchor="middle" fill="${isLight ? "#99f6e4" : isCross ? "#fde68a" : "#cbd5e1"}" font-size="10" font-family="ui-monospace, monospace">${w}</text>
        `;
      }).join("");

      const nodes = CUT_GRAPH.nodes.map((n) => `
        <circle cx="${n.x}" cy="${n.y}" r="16" fill="${cutS.has(n.id) ? "#059669" : "#334155"}" stroke="${cutS.has(n.id) ? "#a7f3d0" : "#94a3b8"}" stroke-width="2" />
        <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="#fff" font-weight="700" font-size="12" font-family="ui-monospace, monospace">${n.id}</text>
      `).join("");

      container.querySelector("#s14-cut-svg").innerHTML = `<svg viewBox="0 0 440 205" role="img" aria-label="Cut and Light Edge Inspector">${lines}${nodes}</svg>`;
      container.querySelector("#s14-cut-summary").innerHTML = `
        <strong>القطع (S, V−S)</strong>
        <div dir="ltr" class="inline-ltr">S = {${Array.from(cutS).join(",")}} | Cross: ${cross.map((e) => `(${e[0]},${e[1]})=${e[2]}`).join(", ")} | Light (Safe): ${light.map((e) => `(${e[0]},${e[1]})=${e[2]}`).join(", ")}</div>
      `;
    }
    drawCut();

    // Module B: Prim vs Kruskal Synchronized Race
    const presetSelect = container.querySelector("#s14-preset");
    Object.entries(MST_PRESETS).forEach(([k, p]) => {
      const opt = document.createElement("option");
      opt.value = k;
      opt.textContent = p.label;
      presetSelect.appendChild(opt);
    });

    let activeKey = "algo9_7node";
    let primTrace = computePrimTrace(MST_PRESETS[activeKey]);
    let kruskalData = computeKruskalTrace(MST_PRESETS[activeKey]);
    let stepIdx = 0;
    let playTimer = null;

    function stopPlay() {
      if (playTimer) {
        window.clearInterval(playTimer);
        playTimer = null;
        container.querySelector("#s14-play").textContent = "تشغيل تلقائي";
      }
    }

    function renderRace() {
      const preset = MST_PRESETS[activeKey];
      const maxSteps = Math.max(primTrace.length, kruskalData.steps.length) - 1;
      const pStep = primTrace[Math.min(stepIdx, primTrace.length - 1)];
      const kStep = kruskalData.steps[Math.min(stepIdx, kruskalData.steps.length - 1)];

      container.querySelector("#s14-step-badge").textContent = `Step ${stepIdx} / ${maxSteps}`;
      container.querySelector("#s14-prim-svg").innerHTML = renderGraphSvg(preset, pStep.chosen, pStep.visited, null);
      container.querySelector("#s14-prim-status").innerHTML = `<strong dir="ltr">${pStep.label}</strong> Cost: <span dir="ltr" class="tabular-nums">${pStep.cost}</span> | Edges: <span dir="ltr">${pStep.chosen.length}/${preset.nodes.length - 1}</span>`;
      container.querySelector("#s14-prim-table").innerHTML = preset.nodes.map((n) => `
        <tr class="${pStep.visited.includes(n.id) ? "s14-row-accept" : ""}"><td>${n.id}</td><td>${Number.isFinite(pStep.key[n.id]) ? pStep.key[n.id] : "∞"}</td><td>${pStep.pi[n.id] || "NIL"}</td></tr>
      `).join("");

      const lastRej = kStep.lastOp === "REJECT" ? kStep.rejected[kStep.rejected.length - 1] : null;
      const kActive = Array.from(new Set(kStep.chosen.flatMap((e) => [e[0], e[1]])));
      container.querySelector("#s14-kruskal-svg").innerHTML = renderGraphSvg(preset, kStep.chosen, kActive, lastRej);
      container.querySelector("#s14-kruskal-status").innerHTML = `<strong dir="ltr">${kStep.label}</strong> Cost: <span dir="ltr" class="tabular-nums">${kStep.cost}</span> | Sets: <span dir="ltr">${kStep.sets.length}</span>`;
      container.querySelector("#s14-dsu-forest").innerHTML = kStep.sets.map((s) => `<span class="s14-set-pill" dir="ltr">{${s.join(",")}}</span>`).join("");

      const acceptedKeys = new Set(kStep.chosen.map((e) => edgeKey(e[0], e[1])));
      const rejectedKeys = new Set(kStep.rejected.map((e) => edgeKey(e[0], e[1])));
      container.querySelector("#s14-kruskal-table").innerHTML = kruskalData.sorted.map(([u, v, w], idx) => {
        const k = edgeKey(u, v);
        const cls = acceptedKeys.has(k) ? "s14-row-accept" : rejectedKeys.has(k) ? "s14-row-reject" : "";
        const curr = idx === kStep.sortedIdx ? " s14-row-curr" : "";
        const dec = acceptedKeys.has(k) ? "UNION ✓" : rejectedKeys.has(k) ? "CYCLE ✕" : "Pending";
        return `<tr class="${cls}${curr}"><td>(${u}, ${v})</td><td>${w}</td><td>${dec}</td></tr>`;
      }).join("");
    }

    presetSelect.addEventListener("change", () => {
      stopPlay();
      activeKey = presetSelect.value;
      primTrace = computePrimTrace(MST_PRESETS[activeKey]);
      kruskalData = computeKruskalTrace(MST_PRESETS[activeKey]);
      stepIdx = 0;
      renderRace();
    });
    container.querySelector("#s14-prev").addEventListener("click", () => {
      stopPlay();
      stepIdx = Math.max(0, stepIdx - 1);
      renderRace();
    });
    container.querySelector("#s14-next").addEventListener("click", () => {
      const maxSteps = Math.max(primTrace.length, kruskalData.steps.length) - 1;
      stepIdx = Math.min(maxSteps, stepIdx + 1);
      renderRace();
    });
    container.querySelector("#s14-reset").addEventListener("click", () => {
      stopPlay();
      stepIdx = 0;
      renderRace();
    });
    container.querySelector("#s14-play").addEventListener("click", () => {
      if (playTimer) { stopPlay(); return; }
      const btn = container.querySelector("#s14-play");
      btn.textContent = "إيقاف";
      playTimer = window.setInterval(() => {
        const maxSteps = Math.max(primTrace.length, kruskalData.steps.length) - 1;
        if (stepIdx >= maxSteps) { stopPlay(); return; }
        stepIdx += 1;
        renderRace();
      }, 950);
    });
    renderRace();

    // Module C: Cycle Property Weight Lab (Task 2: x, y)
    const xSlider = container.querySelector("#s14-x");
    const ySlider = container.querySelector("#s14-y");
    function renderXY() {
      const x = Number(xSlider.value);
      const y = Number(ySlider.value);
      container.querySelector("#s14-x-val").textContent = String(x);
      container.querySelector("#s14-y-val").textContent = String(y);

      const g = {
        label: "Task 2 x,y",
        nodes: [
          { id: "1", x: 110, y: 55 }, { id: "2", x: 340, y: 55 },
          { id: "3", x: 340, y: 185 }, { id: "4", x: 110, y: 185 }
        ],
        edges: [
          ["1", "2", 2], ["2", "3", 3], ["3", "4", 4], ["1", "4", 7],
          ["1", "3", x], ["2", "4", y]
        ]
      };
      const k = computeKruskalTrace(g);
      const finalStep = k.steps[k.steps.length - 1];
      const chosenKeys = new Set(finalStep.chosen.map((e) => edgeKey(e[0], e[1])));
      const preserved = chosenKeys.has("1-2") && chosenKeys.has("2-3") && chosenKeys.has("3-4");

      container.querySelector("#s14-xy-svg").innerHTML = renderGraphSvg(g, finalStep.chosen, ["1", "2", "3", "4"], null);
      container.querySelector("#s14-xy-verdict").innerHTML = preserved
        ? `<strong>✓ الشجرة البرتقالية محفوظة (MST Cost = ${finalStep.cost})</strong><div>القيم الحالية تحقق شرط الدورة: <span dir="ltr" class="inline-ltr">x ≥ 3, y ≥ 4</span>.</div>`
        : `<strong style="color:var(--danger-red);">✕ انكسرت الشجرة البرتقالية! (MST Cost = ${finalStep.cost})</strong><div>الوزن ${x < 3 ? `x=${x}` : ""}${x < 3 && y < 4 ? " و " : ""}${y < 4 ? `y=${y}` : ""} أقل من أثقل حافة في الدورة، فاختاره <span dir="ltr" class="inline-ltr">Kruskal</span>.</div>`;
    }
    xSlider.addEventListener("input", renderXY);
    ySlider.addEventListener("input", renderXY);
    renderXY();

    // Working vs Failing
    window.LabApp.renderWorkingVsFailing(container.querySelector("#s14-wf"), {
      title: "مقارنة التطبيق العملي: النمط الصحيح مقابل 3 أخطاء MST شائعة",
      working: {
        title: "Kruskal بـ DSU (Path Compression + Union by Rank) & Prim مع حارس الاتصال",
        summary: "يضمن عدم تكوين دورات، ويكتشف الرسوم غير المتصلة صراحةً عبر DisconnectedGraphError.",
        code: `if dsu.union(u, v): chosen.append((u, v, w))\nif len(chosen) != len(vertices) - 1:\n    raise DisconnectedGraphError("Graph is disconnected")`,
        metrics: "Kruskal: O(E lg E) • Binary-Heap Prim: O(E lg V)"
      },
      failingList: [
        {
          title: "Kruskal باستخدام visited set بدلاً من Union-Find",
          summary: "يتجاهل حواف الجسر التي تربط مكوّنين تمّت زيارة طرفيهما مسبقاً، فينتج غابة منفصلة!",
          code: `if u not in visited or v not in visited:\n    chosen.append((u, v, w))\n    visited.update([u, v])`,
          impact: "Silent Disconnected Output"
        },
        {
          title: "Prim الساذج على رسم غير متصل (7 عقد)",
          summary: "يخرج بـ 3 حواف فقط في صمت دون رفع استثناء أو بناء Spanning Forest.",
          code: `while pq and len(visited) < len(vertices):\n    ...\nreturn chosen  # BUG: len(chosen)==3 != 6`,
          impact: "Partial Tree Bug"
        },
        {
          title: "اختيار أرخص الحواف دون فحص الدورات",
          summary: "يقبل الحافة (4,7)=18 على رسم Algo9 مما يغلق الدورة 4-3-2-7.",
          code: `for u, v, w in sorted(edges, key=lambda e: e[2]):\n    chosen.append((u, v, w))  # BUG: no DSU check`,
          impact: "Invalid Cycle in Tree"
        }
      ]
    });

    // 3-Question Micro-Check Gate -> unlocks #stage-exam
    window.LabApp.renderMicroCheck(container.querySelector("#s14-micro"), {
      stageId: STAGE_ID,
      title: "بوابة التحقق السريع — Stage 14 (تفتح الاختبار النهائي)",
      description: "أجب عن الأسئلة الثلاثة بشكل صحيح لفتح الاختبار النهائي الشامل (#stage-exam).",
      questions: [
        {
          id: "s14_q1",
          prompt: "لماذا تعقيد MST-PRIM باستخدام Binary Min-Heap هو O(E lg V) وليس O(V lg V) كما في خطأ Section 9 Slides 28–29؟",
          options: [
            "لأن الحلقة الداخلية قد تنفّذ حتى |E| عملية DECREASE-KEY بتكلفة O(lg V) لكل منها",
            "لأن بناء الهيب يستغرق O(E²) دائماً",
            "لأن خوارزمية Prim ترتب جميع الحواف أولاً"
          ],
          answerIndex: 0,
          explanation: "كل حافة تُفحص في الحلقة الداخلية وقد تستدعي DECREASE-KEY بتكلفة O(lg V)، لذا الإجمالي O((V+E) lg V) = O(E lg V)."
        },
        {
          id: "s14_q2",
          prompt: "في مسألة Algo9 Task 2 (الشجرة البرتقالية (1,2)=2 و(2,3)=3 و(3,4)=4)، ما أقل قيمتين صحيحتين لـ x=w(1,3) وy=w(2,4)؟",
          options: [
            "x = 2 و y = 3",
            "x = 3 و y = 4",
            "x = 4 و y = 7"
          ],
          answerIndex: 1,
          explanation: "في الدورة 1-2-3-1 أثقل حافة هي 3 لذا x ≥ 3، وفي الدورة 2-3-4-2 أثقل حافة هي 4 لذا y ≥ 4."
        },
        {
          id: "s14_q3",
          prompt: "لماذا لا يمكن استبدال Union-Find (DSU) بمجموعة visited بسيطة داخل Kruskal؟",
          options: [
            "لأن visited تستهلك ذاكرة O(V²)",
            "لأنها ترفض حواف الجسر الصحيحة بين مكوّنين منفصلين تمت زيارة طرفيهما مسبقاً",
            "لأن Kruskal لا يفرز الحواف حسب الوزن"
          ],
          answerIndex: 1,
          explanation: "قد يكون u و v قد زُيرا ضمن شجرتين مختلفتين؛ مجموعة visited لا تفرّق بين المجموعات المنفصلة فتسقط الجسر."
        }
      ]
    });
  }

  window.LabApp.registerStage(STAGE_ID, { mount });
})();
