/* CS301 Stage 13 — Single-Source Shortest Paths:
 * Weighted-BFS Subdivision Failure, Edge Relaxation, Dijkstra's Algorithm & Bellman-Ford (Loop Invariant Proof)
 * Grounded in Algo7.pdf (Section 7), Section 6,7.pdf (Slides 19–60), Dijkstra (1959), Bellman (1958), CLRS Ch. 22/24.
 */
(function () {
  "use strict";

  const STAGE_ID = 13;

  const PRESET_ORDER = [
    "clrs_dijkstra",
    "slide12_neg_edge",
    "clrs_bellman_ford",
    "sec67_8vertex_invariant",
    "sec67_neg_cycle_abcde",
    "slide18_7vertex"
  ];

  const GRAPHS = {
    clrs_dijkstra: {
      id: "clrs_dijkstra",
      label: "1. CLRS Dijkstra {s,t,x,y,z}",
      source: "Algo7.pdf Slides 4, 8–9",
      start: "s",
      hasNegEdge: false,
      hasNegCycle: false,
      nodes: [
        { id: "s", x: 56, y: 140 },
        { id: "t", x: 174, y: 62 },
        { id: "x", x: 332, y: 62 },
        { id: "y", x: 174, y: 214 },
        { id: "z", x: 332, y: 214 }
      ],
      edges: [
        { from: "s", to: "t", weight: 10 },
        { from: "s", to: "y", weight: 5 },
        { from: "t", to: "x", weight: 1 },
        { from: "t", to: "y", weight: 2 },
        { from: "y", to: "t", weight: 3 },
        { from: "y", to: "x", weight: 9 },
        { from: "y", to: "z", weight: 2 },
        { from: "x", to: "z", weight: 4 },
        { from: "z", to: "x", weight: 6 },
        { from: "z", to: "s", weight: 7 }
      ],
      expected: { s: 0, y: 5, z: 7, t: 8, x: 9 }
    },
    slide12_neg_edge: {
      id: "slide12_neg_edge",
      label: "2. Algo7 Slide 12 Negative-Edge Trap",
      source: "Algo7.pdf Slide 12",
      start: "1",
      hasNegEdge: true,
      hasNegCycle: false,
      nodes: [
        { id: "1", x: 96, y: 74 },
        { id: "2", x: 304, y: 74 },
        { id: "3", x: 96, y: 208 },
        { id: "4", x: 304, y: 208 }
      ],
      edges: [
        { from: "1", to: "2", weight: 3 },
        { from: "1", to: "3", weight: 5 },
        { from: "3", to: "4", weight: 2 },
        { from: "4", to: "2", weight: -10 }
      ],
      expected: { "1": 0, "2": -3, "3": 5, "4": 7 }
    },
    clrs_bellman_ford: {
      id: "clrs_bellman_ford",
      label: "3. CLRS Bellman-Ford {s,t,x,y,z}",
      source: "Algo7.pdf pp. 15–16; Section 6,7.pdf pp. 39–43",
      start: "s",
      hasNegEdge: true,
      hasNegCycle: false,
      nodes: [
        { id: "s", x: 56, y: 140 },
        { id: "t", x: 174, y: 62 },
        { id: "x", x: 332, y: 62 },
        { id: "y", x: 174, y: 214 },
        { id: "z", x: 332, y: 214 }
      ],
      edges: [
        { from: "t", to: "x", weight: 5 },
        { from: "t", to: "y", weight: 8 },
        { from: "t", to: "z", weight: -4 },
        { from: "x", to: "t", weight: -2 },
        { from: "y", to: "x", weight: -3 },
        { from: "y", to: "z", weight: 9 },
        { from: "z", to: "x", weight: 7 },
        { from: "z", to: "s", weight: 2 },
        { from: "s", to: "t", weight: 6 },
        { from: "s", to: "y", weight: 7 }
      ],
      expected: { s: 0, t: 2, x: 4, y: 7, z: -2 }
    },
    sec67_8vertex_invariant: {
      id: "sec67_8vertex_invariant",
      label: "4. Section 6,7 8-Vertex {S,A..G} (7 Passes)",
      source: "Section 6,7.pdf Slides 51–59",
      start: "S",
      hasNegEdge: true,
      hasNegCycle: false,
      syncTrace: true,
      nodes: [
        { id: "S", x: 140, y: 46 },
        { id: "A", x: 256, y: 46 },
        { id: "B", x: 342, y: 120 },
        { id: "C", x: 342, y: 186 },
        { id: "D", x: 256, y: 238 },
        { id: "E", x: 140, y: 238 },
        { id: "F", x: 54, y: 178 },
        { id: "G", x: 54, y: 108 }
      ],
      edges: [
        { from: "S", to: "A", weight: 10 },
        { from: "S", to: "G", weight: 8 },
        { from: "G", to: "F", weight: 1 },
        { from: "F", to: "A", weight: -4 },
        { from: "F", to: "E", weight: -1 },
        { from: "A", to: "E", weight: 2 },
        { from: "E", to: "B", weight: -2 },
        { from: "B", to: "A", weight: 1 },
        { from: "B", to: "C", weight: 1 },
        { from: "C", to: "D", weight: 3 },
        { from: "D", to: "E", weight: -1 }
      ],
      expected: { S: 0, A: 5, B: 5, C: 6, D: 9, E: 7, F: 9, G: 8 },
      lockedByIter: {
        0: ["S"],
        1: ["S", "G"],
        2: ["S", "G", "F"],
        3: ["S", "G", "F", "A"],
        4: ["S", "G", "F", "A", "E"],
        5: ["S", "G", "F", "A", "E", "B"],
        6: ["S", "G", "F", "A", "E", "B", "C"],
        7: ["S", "G", "F", "A", "E", "B", "C", "D"]
      }
    },
    sec67_neg_cycle_abcde: {
      id: "sec67_neg_cycle_abcde",
      label: "5. Section 6,7 Negative Cycle {A..E}",
      source: "Section 6,7.pdf Slides 34, 49 (D→E→C→D = -2)",
      start: "A",
      hasNegEdge: true,
      hasNegCycle: true,
      nodes: [
        { id: "A", x: 56, y: 140 },
        { id: "B", x: 168, y: 68 },
        { id: "D", x: 312, y: 68 },
        { id: "C", x: 168, y: 210 },
        { id: "E", x: 312, y: 210 }
      ],
      edges: [
        { from: "A", to: "B", weight: 1 },
        { from: "A", to: "C", weight: 10 },
        { from: "B", to: "D", weight: 1 },
        { from: "D", to: "E", weight: 5 },
        { from: "E", to: "C", weight: 3 },
        { from: "C", to: "D", weight: -10 }
      ],
      expected: null
    },
    slide18_7vertex: {
      id: "slide18_7vertex",
      label: "6. Algo7 Slide 18 7-Vertex {1..7}",
      source: "Algo7.pdf Slide 18",
      start: "1",
      hasNegEdge: true,
      hasNegCycle: false,
      nodes: [
        { id: "1", x: 46, y: 140 },
        { id: "2", x: 152, y: 58 },
        { id: "3", x: 152, y: 140 },
        { id: "4", x: 152, y: 224 },
        { id: "5", x: 274, y: 58 },
        { id: "6", x: 274, y: 224 },
        { id: "7", x: 356, y: 140 }
      ],
      edges: [
        { from: "1", to: "2", weight: 6 },
        { from: "1", to: "3", weight: 5 },
        { from: "1", to: "4", weight: 5 },
        { from: "2", to: "5", weight: -1 },
        { from: "3", to: "2", weight: -2 },
        { from: "3", to: "5", weight: 1 },
        { from: "4", to: "3", weight: -2 },
        { from: "4", to: "6", weight: -1 },
        { from: "5", to: "7", weight: 3 },
        { from: "6", to: "7", weight: 3 }
      ],
      expected: { "1": 0, "2": 1, "3": 3, "4": 5, "5": 0, "6": 4, "7": 3 }
    }
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtDist(v) {
    return v === Infinity ? "∞" : String(v);
  }

  function injectStage13Styles() {
    if (document.getElementById("stage13-styles")) return;
    const style = document.createElement("style");
    style.id = "stage13-styles";
    style.textContent = `
      .s13-hero { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: #f8fafc; border-radius: 14px; padding: 20px 22px; border: 1px solid #334155; }
      .s13-hero h2 { margin: 6px 0 8px; font-size: 1.45rem; color: #f8fafc; }
      .s13-hero p { margin: 0; color: #cbd5e1; line-height: 1.7; font-size: 0.95rem; }
      .s13-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
      .s13-badge { padding: 3px 10px; border-radius: 999px; font-size: 0.78rem; font-family: var(--font-mono, monospace); background: rgba(16,185,129,0.16); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.35); direction: ltr; }
      .s13-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      .s13-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .s13-mini-card { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; padding: 12px; background: var(--bg-page, #f8fafc); min-width: 0; }
      .s13-mini-card h4 { margin: 0 0 6px; font-size: 0.94rem; }
      .s13-mini-card p { margin: 0; font-size: 0.86rem; color: var(--text-muted, #475569); line-height: 1.6; }
      .s13-errata { border: 1px solid #f59e0b; background: #fffbeb; color: #78350f; border-radius: 12px; padding: 14px 16px; }
      .s13-errata h3 { margin: 0 0 6px; font-size: 1rem; color: #92400e; }
      .s13-errata p { margin: 0; font-size: 0.9rem; line-height: 1.65; }
      .s13-danger-banner { border: 2px solid #dc2626; background: #fef2f2; color: #991b1b; border-radius: 10px; padding: 12px 14px; margin: 12px 0; font-weight: 700; font-size: 0.92rem; }
      .s13-ok-banner { border: 1px solid #059669; background: #ecfdf5; color: #065f46; border-radius: 10px; padding: 10px 14px; margin: 10px 0; font-weight: 600; font-size: 0.9rem; }
      .s13-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 12px; }
      .s13-select { padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; color: #0f172a; font-size: 0.86rem; direction: ltr; }
      .s13-scale-btns { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
      .s13-scale-btn { padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; color: #0f172a; font-family: var(--font-mono, monospace); font-size: 0.84rem; cursor: pointer; }
      .s13-scale-btn.is-active { background: #0f172a; color: #f8fafc; border-color: #0f172a; font-weight: 700; }
      .s13-kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 10px 0; }
      .s13-kpi { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; padding: 10px 12px; background: #fff; text-align: center; }
      .s13-kpi-label { font-size: 0.78rem; color: var(--text-muted, #475569); }
      .s13-kpi-val { font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-top: 2px; font-variant-numeric: tabular-nums; direction: ltr; }
      .s13-kpi.is-bad { background: #fef2f2; border-color: #fecaca; }
      .s13-kpi.is-bad .s13-kpi-val { color: #b91c1c; }
      .s13-kpi.is-good { background: #ecfdf5; border-color: #a7f3d0; }
      .s13-kpi.is-good .s13-kpi-val { color: #047857; }
      .s13-race-panel { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; padding: 12px; background: #fff; min-width: 0; }
      .s13-race-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 8px; }
      .s13-race-head h4 { margin: 0; font-size: 0.96rem; }
      .s13-svg-box { background: #0f172a; border-radius: 10px; padding: 6px; overflow: hidden; }
      .s13-svg-box svg { width: 100%; height: auto; display: block; }
      .s13-table-wrap { overflow-x: auto; margin-top: 8px; }
      .s13-table { width: 100%; border-collapse: collapse; font-size: 0.82rem; font-family: var(--font-mono, monospace); direction: ltr; }
      .s13-table th, .s13-table td { border: 1px solid var(--border-subtle, #e2e8f0); padding: 5px 7px; text-align: center; font-variant-numeric: tabular-nums; }
      .s13-table th { background: #1e293b; color: #f8fafc; }
      .s13-table td.is-locked { background: #ecfdf5; color: #065f46; font-weight: 700; }
      .s13-table td.is-wrong { background: #fef2f2; color: #991b1b; font-weight: 700; }
      .s13-table td.is-active { background: #fef3c7; color: #92400e; font-weight: 700; }
      .s13-log { margin-top: 8px; padding: 8px 10px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0; font-family: var(--font-mono, monospace); font-size: 0.8rem; color: #0f172a; direction: ltr; min-height: 36px; }
      .s13-invariant { margin-top: 8px; padding: 7px 10px; border-radius: 8px; background: #eff6ff; border: 1px solid #bfdbfe; color: #1e3a8a; font-size: 0.82rem; font-weight: 600; }
      .s13-cli { background: #0f172a; color: #e2e8f0; border-radius: 10px; padding: 12px 14px; font-family: var(--font-mono, monospace); font-size: 0.8rem; direction: ltr; overflow-x: auto; line-height: 1.6; white-space: pre; }
      .s13-bar-track { height: 14px; border-radius: 999px; background: #e2e8f0; overflow: hidden; margin-top: 4px; }
      .s13-bar-fill { height: 100%; border-radius: 999px; transition: width 260ms ease; }
      @media (max-width: 960px) {
        .s13-grid-2, .s13-grid-4, .s13-kpi-row { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  function registerStage13Sources() {
    if (!window.LabApp || typeof window.LabApp.addSources !== "function") return;
    window.LabApp.addSources("layer1", [
      {
        title: "Algo7.pdf (Section 7 — Shortest Paths, Dijkstra & Bellman-Ford)",
        status: "verified",
        badge: "موثّق محلياً",
        summary: "متوفر في Algo/SRC/Algo7.pdf. يغطي Relaxation (ص 6)، CLRS Dijkstra (ص 4، 8–9)، مثال الفشل السالب (ص 12)، Bellman-Ford (ص 15–16 مع التنبيه من خطأ أوزان الشريحة 16)، تمرين 7 عقد (ص 18)، والدورة السالبة (ص 19)."
      },
      {
        title: "Section 6,7.pdf (Slides 19–60 — Weighted BFS, Dijkstra, Bellman-Ford & Loop Invariant)",
        status: "verified",
        badge: "موثّق محلياً",
        summary: "متوفر في Algo/SRC/Section 6,7.pdf. يغطي تقسيم الحواف لـ BFS (ص 24، 27–31)، الدورة السالبة {A..E} (ص 34، 49)، وتتبع 8 عقد {S,A..G} عبر 7 دورات مع إثبات Loop Invariant (ص 51–59)."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "Dijkstra (1959) — A Note on Two Problems in Connexion with Graphs",
        status: "verified",
        badge: "Paper",
        url: "https://doi.org/10.1007/BF01386390",
        summary: "الورقة التأسيسية لخوارزمية ديكسترا للطرق الأقصر ذات الأوزان غير السالبة."
      },
      {
        title: "Bellman (1958) — On a Routing Problem",
        status: "verified",
        badge: "Paper",
        url: "https://doi.org/10.1090/qam/102435",
        summary: "الورقة التأسيسية لصياغة البرمجة الديناميكية وتكرار الاسترخاء لمعالجة الأوزان السالبة."
      }
    ]);
    window.LabApp.addSources("layer4", [
      {
        title: "W3Schools DSA — Dijkstra's Algorithm",
        status: "verified",
        badge: "Cited in Algo7 p.7",
        url: "https://www.w3schools.com/dsa/dsa_algo_graphs_dijkstra.php",
        summary: "المرجع التعليمي المشار إليه في Algo7.pdf صفحة 7."
      },
      {
        title: "W3Schools DSA — Bellman-Ford Algorithm",
        status: "verified",
        badge: "Cited in Algo7 p.14",
        url: "https://www.w3schools.com/dsa/dsa_algo_graphs_bellmanford.php",
        summary: "المرجع التعليمي المشار إليه في Algo7.pdf صفحة 14."
      },
      {
        title: "IETF RFC 2328 — OSPF Version 2 (Production Dijkstra)",
        status: "verified",
        badge: "RFC",
        url: "https://datatracker.ietf.org/doc/html/rfc2328",
        summary: "بروتوكول التوجيه Link-State المعتمد على خوارزمية Dijkstra في شبكات الإنترنت الإنتاجية."
      },
      {
        title: "IETF RFC 2453 — RIP Version 2 (Distance-Vector / Bellman-Ford)",
        status: "verified",
        badge: "RFC",
        url: "https://datatracker.ietf.org/doc/html/rfc2453",
        summary: "بروتوكول التوجيه Distance-Vector المبني على معادلات Bellman-Ford."
      },
      {
        title: "Python Docs — heapq (Priority Queue Algorithm)",
        status: "verified",
        badge: "Python Docs",
        url: "https://docs.python.org/3/library/heapq.html",
        summary: "تطبيق Min-Heap في المكتبة القياسية لتحقيق تعقيد O((V+E) lg V) لخوارزمية Dijkstra."
      }
    ]);
  }

  /* ---------- Trace Builders ---------- */
  function cloneObj(o) {
    return Object.assign({}, o);
  }

  function buildDijkstraSteps(graph) {
    const ids = graph.nodes.map((n) => n.id);
    const dist = {};
    const parent = {};
    ids.forEach((id) => {
      dist[id] = Infinity;
      parent[id] = null;
    });
    dist[graph.start] = 0;
    const settled = new Set();
    const steps = [{
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      settled: Array.from(settled),
      activeNode: null,
      activeEdge: null,
      done: false,
      wrongAnswer: false,
      msg: `INIT: d[${graph.start}] = 0, others = ∞. Q = {${ids.join(", ")}}`
    }];

    while (settled.size < ids.length) {
      let u = null;
      let best = Infinity;
      for (const id of ids) {
        if (!settled.has(id) && dist[id] < best) {
          best = dist[id];
          u = id;
        }
      }
      if (u === null) break;
      settled.add(u);
      steps.push({
        dist: cloneObj(dist),
        parent: cloneObj(parent),
        settled: Array.from(settled),
        activeNode: u,
        activeEdge: null,
        done: false,
        wrongAnswer: false,
        msg: `EXTRACT-MIN: lock u=${u} with d[${u}]=${dist[u]} into S.`
      });

      for (const e of graph.edges) {
        if (e.from !== u) continue;
        const v = e.to;
        const cand = dist[u] + e.weight;
        if (settled.has(v)) {
          const missedBetter = cand < dist[v];
          steps.push({
            dist: cloneObj(dist),
            parent: cloneObj(parent),
            settled: Array.from(settled),
            activeNode: u,
            activeEdge: e,
            done: false,
            wrongAnswer: missedBetter,
            msg: missedBetter
              ? `SKIPPED LOCKED v=${v}! (${u}->${v}, w=${e.weight}) gives ${cand} < locked ${dist[v]}!`
              : `Check (${u}->${v}, w=${e.weight}): v=${v} already settled in S.`
          });
          continue;
        }
        if (cand < dist[v]) {
          const old = dist[v];
          dist[v] = cand;
          parent[v] = u;
          steps.push({
            dist: cloneObj(dist),
            parent: cloneObj(parent),
            settled: Array.from(settled),
            activeNode: u,
            activeEdge: e,
            done: false,
            wrongAnswer: false,
            msg: `RELAX(${u}->${v}, w=${e.weight}): d[${v}] improved ${fmtDist(old)} -> ${cand}`
          });
        } else {
          steps.push({
            dist: cloneObj(dist),
            parent: cloneObj(parent),
            settled: Array.from(settled),
            activeNode: u,
            activeEdge: e,
            done: false,
            wrongAnswer: false,
            msg: `RELAX(${u}->${v}, w=${e.weight}): unchanged (${fmtDist(cand)} >= ${fmtDist(dist[v])})`
          });
        }
      }
    }

    let wrong = false;
    if (graph.expected) {
      for (const k of Object.keys(graph.expected)) {
        if (dist[k] !== graph.expected[k]) {
          wrong = true;
          break;
        }
      }
    } else if (graph.hasNegCycle) {
      wrong = true;
    }

    steps.push({
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      settled: Array.from(settled),
      activeNode: null,
      activeEdge: null,
      done: true,
      wrongAnswer: wrong,
      msg: wrong
        ? (graph.id === "slide12_neg_edge"
          ? `FINISHED WITH SILENT WRONG ANSWER: d[2]=${dist["2"]} (true δ(1,2) = -3)!`
          : "FINISHED WITH INVALID RESULT: graph contains negative weights / negative cycle.")
        : "DONE: all shortest paths match exact distances."
    });
    return steps;
  }

  function buildBellmanFordSteps(graph) {
    const ids = graph.nodes.map((n) => n.id);
    const dist = {};
    const parent = {};
    ids.forEach((id) => {
      dist[id] = Infinity;
      parent[id] = null;
    });
    dist[graph.start] = 0;

    const steps = [{
      pass: 0,
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      activeEdge: null,
      negCycleEdge: null,
      done: false,
      msg: `INIT (Pass 0): d[${graph.start}] = 0, all other vertices = ∞.`
    }];

    const maxPass = ids.length - 1;
    for (let i = 1; i <= maxPass; i++) {
      const base = graph.syncTrace ? cloneObj(dist) : dist;
      let changedCount = 0;
      for (const e of graph.edges) {
        if (base[e.from] !== Infinity && base[e.from] + e.weight < dist[e.to]) {
          const old = dist[e.to];
          dist[e.to] = base[e.from] + e.weight;
          parent[e.to] = e.from;
          changedCount += 1;
          steps.push({
            pass: i,
            dist: cloneObj(dist),
            parent: cloneObj(parent),
            activeEdge: e,
            negCycleEdge: null,
            done: false,
            msg: `Pass ${i}/${maxPass} RELAX(${e.from}->${e.to}, w=${e.weight}): ${fmtDist(old)} -> ${dist[e.to]}`
          });
        }
      }
      if (changedCount === 0) {
        steps.push({
          pass: i,
          dist: cloneObj(dist),
          parent: cloneObj(parent),
          activeEdge: null,
          negCycleEdge: null,
          done: false,
          msg: `Pass ${i}/${maxPass}: no edge improved (converged early).`
        });
      }
    }

    // Pass |V|: negative-cycle check
    let cycleEdge = null;
    for (const e of graph.edges) {
      if (dist[e.from] !== Infinity && dist[e.from] + e.weight < dist[e.to]) {
        cycleEdge = e;
        break;
      }
    }

    if (cycleEdge) {
      steps.push({
        pass: ids.length,
        dist: cloneObj(dist),
        parent: cloneObj(parent),
        activeEdge: cycleEdge,
        negCycleEdge: cycleEdge,
        done: true,
        msg: `PASS |V|=${ids.length}: NEGATIVE CYCLE DETECTED via (${cycleEdge.from}->${cycleEdge.to}, w=${cycleEdge.weight})!`
      });
    } else {
      steps.push({
        pass: ids.length,
        dist: cloneObj(dist),
        parent: cloneObj(parent),
        activeEdge: null,
        negCycleEdge: null,
        done: true,
        msg: `PASS |V|=${ids.length}: Verified clean — no reachable negative-weight cycle.`
      });
    }
    return steps;
  }

  function renderGraphSvg(graph, state, mode) {
    const map = {};
    graph.nodes.forEach((n) => { map[n.id] = n; });
    const markerId = `s13-arr-${mode}-${graph.id}`;
    const markerHot = `s13-arr-hot-${mode}-${graph.id}`;
    const markerBad = `s13-arr-bad-${mode}-${graph.id}`;

    const edgeEls = graph.edges.map((e) => {
      const a = map[e.from];
      const b = map[e.to];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const hasRev = graph.edges.some((o) => o.from === e.to && o.to === e.from);
      const nx = -uy * (hasRev ? 8 : 0);
      const ny = ux * (hasRev ? 8 : 0);
      const x1 = a.x + ux * 20 + nx;
      const y1 = a.y + uy * 20 + ny;
      const x2 = b.x - ux * 22 + nx;
      const y2 = b.y - uy * 22 + ny;
      const mx = (x1 + x2) / 2 + nx * 1.15;
      const my = (y1 + y2) / 2 + ny * 1.15 - 4;

      const isActive = state.activeEdge && state.activeEdge.from === e.from && state.activeEdge.to === e.to;
      const isCycle = state.negCycleEdge && state.negCycleEdge.from === e.from && state.negCycleEdge.to === e.to;
      const isTree = state.parent && state.parent[e.to] === e.from;
      const stroke = isCycle ? "#f43f5e" : isActive ? "#f59e0b" : isTree ? "#10b981" : e.weight < 0 ? "#fb7185" : "#64748b";
      const sw = isCycle || isActive ? 3 : isTree ? 2.4 : 1.5;
      const mk = isCycle ? markerBad : isActive ? markerHot : markerId;

      return `
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
              stroke="${stroke}" stroke-width="${sw}" marker-end="url(#${mk})" />
        <rect x="${(mx - 12).toFixed(1)}" y="${(my - 9).toFixed(1)}" width="24" height="16" rx="4" fill="#0f172a" fill-opacity="0.92"/>
        <text x="${mx.toFixed(1)}" y="${(my + 3).toFixed(1)}" text-anchor="middle" fill="${e.weight < 0 ? "#fda4af" : "#e2e8f0"}"
              font-family="ui-monospace, Menlo, monospace" font-size="10.5" font-weight="700">${e.weight}</text>
      `;
    }).join("");

    const nodeEls = graph.nodes.map((n) => {
      const d = state.dist[n.id];
      const settled = mode === "dijk" && state.settled && state.settled.includes(n.id);
      const isActive = mode === "dijk" && state.activeNode === n.id;
      const isWrongNode = mode === "dijk" && state.wrongAnswer && graph.expected && d !== graph.expected[n.id];
      const fill = isWrongNode ? "#7f1d1d" : isActive ? "#78350f" : settled ? "#064e3b" : "#1e293b";
      const stroke = isWrongNode ? "#f43f5e" : isActive ? "#f59e0b" : settled ? "#10b981" : "#94a3b8";
      return `
        <circle cx="${n.x}" cy="${n.y}" r="19" fill="${fill}" stroke="${stroke}" stroke-width="${isActive || isWrongNode ? 2.8 : 2}"/>
        <text x="${n.x}" y="${n.y - 2}" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace, Menlo, monospace" font-size="11.5" font-weight="700">${esc(n.id)}</text>
        <text x="${n.x}" y="${n.y + 11}" text-anchor="middle" fill="#fde68a" font-family="ui-monospace, Menlo, monospace" font-size="9.5" font-weight="700">${fmtDist(d)}</text>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 404 276" direction="ltr" role="img" aria-label="${esc(mode)} graph trace">
        <defs>
          <marker id="${markerId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/>
          </marker>
          <marker id="${markerHot}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b"/>
          </marker>
          <marker id="${markerBad}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"/>
          </marker>
        </defs>
        ${edgeEls}
        ${nodeEls}
      </svg>
    `;
  }

  function renderDistTable(graph, state, mode) {
    const ids = graph.nodes.map((n) => n.id);
    const head = ids.map((id) => `<th>${esc(id)}</th>`).join("");
    const dRow = ids.map((id) => {
      const val = state.dist[id];
      const locked = mode === "dijk" && state.settled && state.settled.includes(id);
      const isWrong = mode === "dijk" && state.wrongAnswer && graph.expected && val !== graph.expected[id];
      const isActive = state.activeEdge && state.activeEdge.to === id;
      const cls = isWrong ? "is-wrong" : isActive ? "is-active" : locked ? "is-locked" : "";
      return `<td class="${cls}">${fmtDist(val)}</td>`;
    }).join("");
    const pRow = ids.map((id) => `<td>${state.parent[id] ?? "—"}</td>`).join("");
    return `
      <table class="s13-table">
        <thead><tr><th>v</th>${head}</tr></thead>
        <tbody>
          <tr><th>d[v]</th>${dRow}</tr>
          <tr><th>π[v]</th>${pRow}</tr>
        </tbody>
      </table>
    `;
  }

  /* ---------- Mount Stage 13 ---------- */
  function mountStage13(container) {
    injectStage13Styles();
    registerStage13Sources();

    container.innerHTML = "";

    // Hero
    const hero = document.createElement("header");
    hero.className = "s13-hero";
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr" style="color:#6ee7b7;">STAGE 13 OF 14 • SINGLE-SOURCE SHORTEST PATHS</span>
      <h2>أقصر المسارات من مصدر واحد: فشل تقسيم <span dir="ltr" class="inline-ltr">BFS</span> الموزون، الاسترخاء، <span dir="ltr" class="inline-ltr">Dijkstra</span> و<span dir="ltr" class="inline-ltr">Bellman-Ford</span></h2>
      <p>
        في هذه المرحلة نفهم لماذا يعمل <span dir="ltr" class="inline-ltr">BFS</span> على الحواف متساوية الوزن فقط، ولماذا ينهار حلّ تقسيم الحافة ذات الوزن <span dir="ltr" class="inline-ltr">w</span> إلى <span dir="ltr" class="inline-ltr">w</span> عقد وهمية (زمن شبه كثير حدود)، ثم نُتقن <span dir="ltr" class="inline-ltr">INITIALIZE-SINGLE-SOURCE</span> و<span dir="ltr" class="inline-ltr">RELAX(u,v,w)</span>، ونقارن بين <span dir="ltr" class="inline-ltr">Dijkstra</span> المبنية على <span dir="ltr" class="inline-ltr">Min-Heap</span> (امتداد مباشر للمرحلة 6!) و<span dir="ltr" class="inline-ltr">Bellman-Ford</span> مع إثبات <span dir="ltr" class="inline-ltr">Loop Invariant</span> واكتشاف الدورات السالبة.
      </p>
      <div class="s13-badges">
        <span class="s13-badge">Algo7.pdf (Section 7)</span>
        <span class="s13-badge">Section 6,7.pdf (Slides 19–60)</span>
        <span class="s13-badge">Dijkstra (1959) • O((V+E) lg V)</span>
        <span class="s13-badge">Bellman (1958) • O(|V||E|)</span>
        <span class="s13-badge">CLRS Ch. 22 / 24</span>
      </div>
    `;
    container.appendChild(hero);

    // Core Foundations Grid
    const foundations = document.createElement("section");
    foundations.className = "card";
    foundations.innerHTML = `
      <h3 class="section-title">الأساسيات الأربع لأقصر مسار من مصدر واحد (<span dir="ltr" class="inline-ltr">SSSP</span>)</h3>
      <div class="s13-grid-4">
        <article class="s13-mini-card">
          <h4>1. فخ <span dir="ltr" class="inline-ltr">Weighted-BFS</span></h4>
          <p>تقسيم كل حافة وزنها <span dir="ltr" class="inline-ltr">w</span> إلى <span dir="ltr" class="inline-ltr">w-1</span> عقدة وهمية يحوّل الرسم إلى رسم غير موزون، لكنه يجعل الزمن <span dir="ltr" class="inline-ltr">O(V + E + Σw)</span> شبه كثير حدود فينهار مع الأوزان الكبيرة.</p>
        </article>
        <article class="s13-mini-card">
          <h4>2. التهيئة والاسترخاء</h4>
          <p><span dir="ltr" class="inline-ltr">INITIALIZE-SINGLE-SOURCE</span> بزمن <span dir="ltr" class="inline-ltr">O(V)</span> تضع <span dir="ltr" class="inline-ltr">d[s]=0</span> وباقي العقد <span dir="ltr" class="inline-ltr">∞</span>. وعملية <span dir="ltr" class="inline-ltr">RELAX(u,v,w)</span> بزمن <span dir="ltr" class="inline-ltr">O(1)</span> تحسّن التقدير إذا كان <span dir="ltr" class="inline-ltr">d[u]+w &lt; d[v]</span>.</p>
        </article>
        <article class="s13-mini-card">
          <h4>3. <span dir="ltr" class="inline-ltr">Dijkstra</span> (جشعة)</h4>
          <p>تستخدم <span dir="ltr" class="inline-ltr">Min-Priority Queue</span> (المرحلة 6) لتحقيق <span dir="ltr" class="inline-ltr">O((V+E) lg V)</span> مستقلاً عن قيمة الوزن <span dir="ltr" class="inline-ltr">w</span>. لكنها تقفل العقدة للأبد وتُخطئ بصمت مع أي حافة سالبة!</p>
        </article>
        <article class="s13-mini-card">
          <h4>4. <span dir="ltr" class="inline-ltr">Bellman-Ford</span></h4>
          <p>تكرر استرخاء كل الحواف <span dir="ltr" class="inline-ltr">|V|-1</span> مرة بزمن <span dir="ltr" class="inline-ltr">O(|V||E|)</span>. والدورة رقم <span dir="ltr" class="inline-ltr">|V|</span> ضرورية لاكتشاف أي دورة ذات مجموع أوزان سالب يمكن الوصول إليها.</p>
        </article>
      </div>
    `;
    container.appendChild(foundations);

    // Figures 13.1 & 13.2
    const figBox = document.createElement("div");
    container.appendChild(figBox);
    window.LabApp.renderFigure(figBox, {
      title: "Figure 13.1 — Weighted-BFS Subdivision Trap",
      badge: "Section 6,7.pdf pp. 24, 27–31",
      src: "assets/stage13/fig13_1_weighted_bfs_trap.svg",
      alt: "Edge-subdivision BFS trap on 5-node graph and 3-node triangle",
      caption: "Figure 13.1 — Edge-Subdivision BFS & Why Weight-Dependent Runtime Fails (Source: Section 6,7.pdf, pp. 24, 27–31)."
    });
    window.LabApp.renderFigure(figBox, {
      title: "Figure 13.2 — RELAX(u,v,w) & CLRS Dijkstra",
      badge: "Algo7.pdf pp. 6, 8–9",
      src: "assets/stage13/fig13_2_relaxation_and_dijkstra.svg",
      alt: "Relaxation primitive and CLRS Dijkstra shortest-path tree",
      caption: "Figure 13.2 — RELAX(u,v,w) Primitive & CLRS Dijkstra Execution (Sources: Algo7.pdf, pp. 6, 8–9; Section 6,7.pdf, p. 38)."
    });

    // Module A: Weighted-BFS Subdivision Stress Visualizer
    const modA = document.createElement("section");
    modA.className = "card";
    modA.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE A • PSEUDO-POLYNOMIAL BLOWUP</span>
      <h3 class="section-title">مختبر ضغط تقسيم الحواف (<span dir="ltr" class="inline-ltr">Weighted-BFS Subdivision Stress Visualizer</span>)</h3>
      <p class="section-sub">اختر قيمة المقياس <span dir="ltr" class="inline-ltr">W</span> على المثلث <span dir="ltr" class="inline-ltr">{A-B: W, B-C: W/2, A-C: 2W}</span> وقارن عدد العقد الوهمية في <span dir="ltr" class="inline-ltr">BFS</span> مقابل استخراجات الكومة الثابتة في <span dir="ltr" class="inline-ltr">Dijkstra</span>:</p>
      <div class="s13-scale-btns" id="s13-scale-btns"></div>
      <div class="s13-kpi-row" id="s13-scale-kpis"></div>
      <div id="s13-scale-bars"></div>
    `;
    container.appendChild(modA);

    const scales = [1, 10, 100, 10000, 1000000];
    let activeW = 100;
    const scaleBtnsWrap = modA.querySelector("#s13-scale-btns");
    const scaleKpis = modA.querySelector("#s13-scale-kpis");
    const scaleBars = modA.querySelector("#s13-scale-bars");

    function renderScaleModule() {
      scaleBtnsWrap.innerHTML = "";
      scales.forEach((w) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `s13-scale-btn${w === activeW ? " is-active" : ""}`;
        b.textContent = `W = ${w.toLocaleString()}`;
        b.addEventListener("click", () => {
          activeW = w;
          renderScaleModule();
        });
        scaleBtnsWrap.appendChild(b);
      });

      const wAB = activeW;
      const wBC = Math.max(1, Math.floor(activeW / 2));
      const wAC = 2 * activeW;
      const dummies = (wAB - 1) + (wBC - 1) + (wAC - 1);
      const totalV = 3 + dummies;
      const approxMb = ((totalV * 120) / (1024 * 1024)).toFixed(totalV < 10000 ? 4 : 1);
      const bfsPct = Math.min(100, Math.round((Math.log10(Math.max(1, dummies + 1)) / 6.6) * 100));

      scaleKpis.innerHTML = `
        <div class="s13-kpi is-bad">
          <div class="s13-kpi-label">العقد الوهمية (3.5W − 3)</div>
          <div class="s13-kpi-val">${dummies.toLocaleString()}</div>
        </div>
        <div class="s13-kpi is-bad">
          <div class="s13-kpi-label">مستويات BFS الفارغة قبل B</div>
          <div class="s13-kpi-val">${wAB.toLocaleString()}</div>
        </div>
        <div class="s13-kpi is-bad">
          <div class="s13-kpi-label">الذاكرة التقريبية لتمثيل القائمة</div>
          <div class="s13-kpi-val">~${approxMb} MB</div>
        </div>
        <div class="s13-kpi is-good">
          <div class="s13-kpi-label">استخراجات Min-Heap في Dijkstra</div>
          <div class="s13-kpi-val">3 (ثابتة!)</div>
        </div>
      `;

      scaleBars.innerHTML = `
        <div style="margin-top:8px;font-size:0.84rem;">
          <strong dir="ltr" class="inline-ltr">Weighted-BFS dummy vertices (${dummies.toLocaleString()} nodes):</strong>
          <div class="s13-bar-track"><div class="s13-bar-fill" style="width:${bfsPct}%;background:#dc2626;"></div></div>
        </div>
        <div style="margin-top:8px;font-size:0.84rem;">
          <strong dir="ltr" class="inline-ltr">Dijkstra Min-Heap pops (always 3 regardless of W!):</strong>
          <div class="s13-bar-track"><div class="s13-bar-fill" style="width:4%;background:#059669;"></div></div>
        </div>
      `;
    }
    renderScaleModule();

    // Figures 13.3 & 13.4
    const figBox2 = document.createElement("div");
    container.appendChild(figBox2);
    window.LabApp.renderFigure(figBox2, {
      title: "Figure 13.3 — Negative-Edge Counterexample & Negative-Weight Cycles",
      badge: "Algo7 pp. 12, 19 • Sec 6,7 pp. 34, 49",
      badgeTone: "amber",
      src: "assets/stage13/fig13_3_negative_edge_and_cycles.svg",
      alt: "Negative edge Dijkstra trap and negative weight cycles",
      caption: "Figure 13.3 — Negative-Edge Counterexample & Negative-Weight Cycles (Sources: Algo7.pdf, pp. 12, 19; Section 6,7.pdf, pp. 34, 49)."
    });
    window.LabApp.renderFigure(figBox2, {
      title: "Figure 13.4 — Bellman-Ford 7-Iteration Trace & Loop Invariant Proof",
      badge: "Section 6,7.pdf pp. 51–59",
      src: "assets/stage13/fig13_4_bellman_ford_loop_invariant.svg",
      alt: "Bellman-Ford 8-vertex convergence and loop invariant",
      caption: "Figure 13.4 — Bellman-Ford 7-Iteration Trace & Loop Invariant Proof (Source: Section 6,7.pdf, pp. 51–59)."
    });

    // Verified Slide Erratum Notice
    const errata = document.createElement("aside");
    errata.className = "s13-errata";
    errata.innerHTML = `
      <h3>⚠️ تنبيه خطأ موثّق في الشرائح (Verified Slide Erratum Notice)</h3>
      <p>
        في ملف <span dir="ltr" class="inline-ltr">Algo7.pdf</span> الشريحة رقم <strong>16</strong>، أُعيد عرض أوزان رسم <span dir="ltr" class="inline-ltr">Dijkstra</span> (مثل <span dir="ltr" class="inline-ltr">s→t: 10</span> و<span dir="ltr" class="inline-ltr">s→y: 5</span>) بجانب جدول تتبّع <span dir="ltr" class="inline-ltr">Bellman-Ford</span> الذي يعتمد فعلياً على أوزان <span dir="ltr" class="inline-ltr">CLRS Fig. 24.4</span> (<span dir="ltr" class="inline-ltr">s→t: 6, s→y: 7, t→z: -4, x→t: -2, y→x: -3</span>). في السباق التفاعلي أدناه استخدمنا الأوزان الصحيحة المطابقة للجدول (<span dir="ltr" class="inline-ltr">s=0, t=2, x=4, y=7, z=-2</span>).
      </p>
    `;
    container.appendChild(errata);

    // Module B: Dijkstra vs Bellman-Ford Side-by-Side Race
    const modB = document.createElement("section");
    modB.className = "card";
    modB.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE B • SIDE-BY-SIDE RACE &amp; LOOP INVARIANT TRACKER</span>
      <h3 class="section-title">سباق <span dir="ltr" class="inline-ltr">Dijkstra</span> مقابل <span dir="ltr" class="inline-ltr">Bellman-Ford</span> خطوةً بخطوة</h3>
      <div class="s13-toolbar">
        <select id="s13-preset-select" class="s13-select" aria-label="اختر الرسم البياني">
          ${PRESET_ORDER.map((id) => `<option value="${id}">${esc(GRAPHS[id].label)}</option>`).join("")}
        </select>
        <button type="button" class="btn btn-secondary" id="s13-reset-btn">إعادة التعيين</button>
        <button type="button" class="btn btn-secondary" id="s13-prev-btn">◀ الخطوة السابقة</button>
        <button type="button" class="btn btn-primary" id="s13-next-btn">الخطوة التالية ▶</button>
        <button type="button" class="btn btn-secondary" id="s13-run-btn">تشغيل للنهاية ⏭</button>
      </div>
      <div id="s13-race-banner"></div>
      <div class="s13-grid-2" id="s13-race-grid">
        <div class="s13-race-panel">
          <div class="s13-race-head">
            <h4><span dir="ltr" class="inline-ltr">Dijkstra (Greedy Min-Heap)</span></h4>
            <span class="chip chip-emerald" id="s13-dijk-step-chip" dir="ltr">0 / 0</span>
          </div>
          <div class="s13-svg-box" id="s13-dijk-svg"></div>
          <div class="s13-table-wrap" id="s13-dijk-table"></div>
          <div class="s13-log" id="s13-dijk-log"></div>
        </div>
        <div class="s13-race-panel">
          <div class="s13-race-head">
            <h4><span dir="ltr" class="inline-ltr">Bellman-Ford (|V|−1 + Verify Pass)</span></h4>
            <span class="chip chip-emerald" id="s13-bf-step-chip" dir="ltr">0 / 0</span>
          </div>
          <div class="s13-svg-box" id="s13-bf-svg"></div>
          <div class="s13-table-wrap" id="s13-bf-table"></div>
          <div class="s13-invariant" id="s13-bf-invariant"></div>
          <div class="s13-log" id="s13-bf-log"></div>
        </div>
      </div>
    `;
    container.appendChild(modB);

    const presetSel = modB.querySelector("#s13-preset-select");
    const bannerEl = modB.querySelector("#s13-race-banner");
    let currentGraph = GRAPHS[PRESET_ORDER[0]];
    let dijkSteps = [];
    let bfSteps = [];
    let stepIdx = 0;

    function loadPreset(id) {
      currentGraph = GRAPHS[id] || GRAPHS.clrs_dijkstra;
      dijkSteps = buildDijkstraSteps(currentGraph);
      bfSteps = buildBellmanFordSteps(currentGraph);
      stepIdx = 0;
      renderRace();
    }

    function renderRace() {
      const maxSteps = Math.max(dijkSteps.length, bfSteps.length) - 1;
      const dSt = dijkSteps[Math.min(stepIdx, dijkSteps.length - 1)];
      const bSt = bfSteps[Math.min(stepIdx, bfSteps.length - 1)];

      modB.querySelector("#s13-dijk-step-chip").textContent = `S={${dSt.settled.join(",")}} • ${Math.min(stepIdx, dijkSteps.length - 1)}/${dijkSteps.length - 1}`;
      modB.querySelector("#s13-bf-step-chip").textContent = `Pass ${bSt.pass} • ${Math.min(stepIdx, bfSteps.length - 1)}/${bfSteps.length - 1}`;

      modB.querySelector("#s13-dijk-svg").innerHTML = renderGraphSvg(currentGraph, dSt, "dijk");
      modB.querySelector("#s13-bf-svg").innerHTML = renderGraphSvg(currentGraph, bSt, "bf");

      modB.querySelector("#s13-dijk-table").innerHTML = renderDistTable(currentGraph, dSt, "dijk");
      modB.querySelector("#s13-bf-table").innerHTML = renderDistTable(currentGraph, bSt, "bf");

      modB.querySelector("#s13-dijk-log").textContent = dSt.msg;
      modB.querySelector("#s13-bf-log").textContent = bSt.msg;

      const invEl = modB.querySelector("#s13-bf-invariant");
      const lockedSet = currentGraph.lockedByIter ? currentGraph.lockedByIter[Math.min(bSt.pass, currentGraph.nodes.length - 1)] : null;
      if (bSt.negCycleEdge) {
        invEl.textContent = "🚨 PASS |V| NEGATIVE CYCLE DETECTED — المسافات تنخفض بلا حدود (-∞).";
      } else if (lockedSet) {
        invEl.textContent = `Loop Invariant (Pass ${bSt.pass}): كل مسار أقصر بطول ≤ ${bSt.pass} حواف صحيح نهائياً. العقد المثبتة: {${lockedSet.join(", ")}}.`;
      } else {
        invEl.textContent = `Loop Invariant (Pass ${bSt.pass}): بعد الدورة ${bSt.pass}، كل عقدة لها مسار أقصر من ≤ ${bSt.pass} حواف تملك قيمتها الدقيقة δ(s,v).`;
      }

      if (dSt.wrongAnswer && currentGraph.id === "slide12_neg_edge") {
        bannerEl.innerHTML = `<div class="s13-danger-banner" dir="ltr">🚨 SILENT WRONG ANSWER DETECTED! Dijkstra locked d[2] = 3 permanently before 1→3→4→2 = -3 was ever reached!</div>`;
      } else if (bSt.negCycleEdge) {
        bannerEl.innerHTML = `<div class="s13-danger-banner">🚨 اكتشف <span dir="ltr" class="inline-ltr">Bellman-Ford</span> دورة سالبة في الدورة رقم <span dir="ltr" class="inline-ltr">|V|</span> (<span dir="ltr" class="inline-ltr">${esc(bSt.negCycleEdge.from)}→${esc(bSt.negCycleEdge.to)}, w=${bSt.negCycleEdge.weight}</span>).</div>`;
      } else if (stepIdx >= maxSteps) {
        bannerEl.innerHTML = `<div class="s13-ok-banner">✓ اكتمل التتبّع بنجاح على الرسم: <span dir="ltr" class="inline-ltr">${esc(currentGraph.source)}</span></div>`;
      } else {
        bannerEl.innerHTML = "";
      }
    }

    presetSel.addEventListener("change", (e) => loadPreset(e.target.value));
    modB.querySelector("#s13-reset-btn").addEventListener("click", () => { stepIdx = 0; renderRace(); });
    modB.querySelector("#s13-prev-btn").addEventListener("click", () => { stepIdx = Math.max(0, stepIdx - 1); renderRace(); });
    modB.querySelector("#s13-next-btn").addEventListener("click", () => {
      const maxSteps = Math.max(dijkSteps.length, bfSteps.length) - 1;
      stepIdx = Math.min(maxSteps, stepIdx + 1);
      renderRace();
    });
    modB.querySelector("#s13-run-btn").addEventListener("click", () => {
      stepIdx = Math.max(dijkSteps.length, bfSteps.length) - 1;
      renderRace();
    });

    loadPreset(PRESET_ORDER[0]);

    // Working vs Failing Comparison
    const wfHost = document.createElement("div");
    container.appendChild(wfHost);
    window.LabApp.renderWorkingVsFailing(wfHost, {
      title: "النمط الصحيح مقابل الأخطاء الثلاثة القاتلة في أقصر المسارات",
      subtitle: "قارن التنفيذ الإنتاجي المحقّق في lab/stage13_shortest_paths/ مع الأخطاء التي تعيد إنتاج الأعطال فعلياً داخل Docker.",
      working: {
        title: "Production heapq Dijkstra (w >= 0 guard) + Full Bellman-Ford (Pass |V|)",
        summary: "تحقق مبكر يمنع تشغيل Dijkstra على الأوزان السالبة، واستخدام heapq لتحقيق O((V+E) lg V) مستقل عن W، مع دورة |V| إلزامية في Bellman-Ford لرفع NegativeCycleError.",
        code: `def dijkstra_safe(graph):
    for e in graph["edges"]:
        if e["weight"] < 0:
            raise ValueError("Dijkstra requires w >= 0")
    pq = [(0, start)]
    while pq:
        d_u, u = heapq.heappop(pq)
        if d_u > dist[u]: continue  # lazy deletion
        for v, w in adj[u]:
            if d_u + w < dist[v]:
                dist[v] = d_u + w
                heapq.heappush(pq, (dist[v], v))`,
        metrics: "W=10^9 solved in < 0.1 ms (3 pops) • NegativeCycleError verified"
      },
      failingList: [
        {
          title: "Pseudo-Polynomial Weighted BFS (W = 10,000,000)",
          summary: "تقسيم حواف مثلث من 3 عقد بأوزان (10M, 5M, 20M) إلى 34,999,997 عقدة وهمية يستهلك الذاكرة ويتجاوز مهلة SIGALRM.",
          code: `for u, v, w in undirected:
    prev = u
    for _ in range(w - 1):  # 35M dummy nodes!
        dummy = f"d{next_id}"; next_id += 1
        adj[dummy] = [prev]; adj[prev].append(dummy)`,
          impact: "SIGALRM timeout / OOM on just 3 vertices!"
        },
        {
          title: "Dijkstra on Negative Edges (Algo7 Slide 12)",
          summary: "إقفال العقدة 2 داخل المجموعة S بالقيمة 3 يمنع تحديثها لاحقاً عندما يصل المسار السالب 1→3→4→2 = -3.",
          code: `settled.add(u)  # permanently locked!
for v, w in adj[u]:
    if v in settled: continue  # misses 4->2 (-10)!`,
          impact: "Silent wrong answer: d[2] = 3 instead of -3"
        },
        {
          title: "Bellman-Ford Missing Pass |V| (Sec 6,7 {A..E})",
          summary: "إرجاع القيم مباشرة بعد |V|-1 دورة يغفل اكتشاف الدورة السالبة D→E(5)→C(3)→D(-10) = -2.",
          code: `for _ in range(len(nodes) - 1):
    relax_all_edges()
return dist  # BUG: skipped pass |V| cycle check!`,
          impact: "Drifting garbage (-2, -4, -6, ...) undetected"
        }
      ]
    });

    // Real Runtime Lab CLI card
    const labCard = document.createElement("section");
    labCard.className = "card";
    labCard.innerHTML = `
      <span class="eyebrow" dir="ltr">REAL RUNTIME LAB • tutor_cs301/lab/stage13_shortest_paths/</span>
      <h3 class="section-title">تشغيل المختبر الحقيقي في Docker / Python</h3>
      <div class="s13-cli">cd tutor_cs301/lab
# 1) الفشل #1: Weighted-BFS على مثلث بأوزان 10M (SIGALRM 2s)
docker compose run --rm algo-lab python3 stage13_shortest_paths/broken_demo.py --mode weighted_bfs
# 2) الفشل #2: Dijkstra على حافة سالبة (d[2]=3 != -3)
docker compose run --rm algo-lab python3 stage13_shortest_paths/broken_demo.py --mode neg_dijkstra
# 3) الفشل #3: Bellman-Ford بدون دورة |V| على {A..E}
docker compose run --rm algo-lab python3 stage13_shortest_paths/broken_demo.py --mode unchecked_cycle
# 4) الحل الإنتاجي والتحقق الكامل من 8 اختبارات
docker compose run --rm algo-lab python3 stage13_shortest_paths/fixed_demo.py</div>
    `;
    container.appendChild(labCard);

    // 3-Question Micro-Check Gate
    const microHost = document.createElement("div");
    container.appendChild(microHost);
    window.LabApp.renderMicroCheck(microHost, {
      stageId: STAGE_ID,
      title: "بوابة التحقق السريع — المرحلة 13 (تفتح المرحلة 14)",
      description: "أجب عن جميع الأسئلة الثلاثة بدقة لاجتياز المرحلة 13 وفتح المرحلة 14.",
      questions: [
        {
          id: "s13_q1",
          prompt: "لماذا يفشل أسلوب تقسيم الحواف الموزونة إلى عقد وهمية ذات وزن 1 لتشغيل BFS في التطبيق العملي (Section 6,7 Slides 27–31)؟",
          options: [
            "لأن BFS لا تستطيع زيارة أكثر من 10 عقد في أي رسم بياني",
            "لأن عدد العقد الوهمية يصبح متناسباً مع مجموع الأوزان Σw (زمن شبه كثير حدود)، ما يسبب استنزاف الذاكرة وتجاوز المهلة على أوزان كبيرة حتى لرسم من 3 عقد فقط",
            "لأن BFS تنتج مسارات خاطئة دائماً على الأوزان الموجبة الصحيحة",
            "لأن تقسيم الحواف يحوّل الرسم الموجه إلى شجرة ثنائية"
          ],
          answerIndex: 1,
          explanation: "التكلفة تصبح O(V + E + Σw) معتمدةً على قيمة الوزن نفسه لا على حجم المدخل بالبتات، فتنهار مع أوزان مثل 10,000,000."
        },
        {
          id: "s13_q2",
          prompt: "ما هي الخاصية الثابتة (Loop Invariant) لخوارزمية Bellman-Ford بعد الدورة i، ولماذا تكفي |V|−1 دورات عند غياب الدورات السالبة؟",
          options: [
            "بعد الدورة i تكون جميع العقد في الرسم قد وصلت لقيمتها النهائية دائماً",
            "بعد الدورة i تكون كل عقدة لها مسار أقصر من المصدر يتكون من ≤ i حواف قد حصلت على مسافتها الدقيقة δ(s,v)؛ وأي مسار بسيط بلا دورات سالبة يضم على الأكثر |V|−1 حواف",
            "بعد الدورة i تُكتشف كل الدورات الموجبة ويُحذف أكبر وزن",
            "بعد الدورة i تكون المسافات مرتبة تنازلياً في المصفوفة"
          ],
          answerIndex: 1,
          explanation: "بما أن أطول مسار بسيط في رسم من |V| عقدة يمر بـ |V| عقدة كحد أقصى، فإنه يحوي على الأكثر |V|−1 حواف."
        },
        {
          id: "s13_q3",
          prompt: "على رسم Algo7 Slide 12: 1→2(3), 1→3(5), 3→4(2), 4→2(-10)، ما القيمة الخاطئة التي تقفلها Dijkstra للعقدة 2 مقابل المسافة الحقيقية δ(1,2)؟",
          options: [
            "Dijkstra تقفل 3، والمسافة الحقيقية هي -3",
            "Dijkstra تقفل 5، والمسافة الحقيقية هي 3",
            "Dijkstra تقفل -3، والمسافة الحقيقية هي 3",
            "Dijkstra تقفل 7، والمسافة الحقيقية هي -5"
          ],
          answerIndex: 0,
          explanation: "تستخرج Dijkstra العقدة 2 مبكراً بتكلفة 3 فتقفلها في S، ثم لا تعيد فتحها عندما يصل المسار 1→3→4→2 بمجموع 5 + 2 - 10 = -3."
        }
      ]
    });
  }

  window.LabApp.registerStage(STAGE_ID, { mount: mountStage13 });
})();
