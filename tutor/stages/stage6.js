/* ============================================================================
   Stage 6: Graphs — Complete Taxonomy, Representations & Traversals (BFS & DFS)
   Grounded in: Algo6.pdf (pp. 1–23), Section 6,7.pdf (pp. 1–18), Tarjan (1972),
   and CLRS 4th Ed. Ch. 20/22. Registers as 'stage-6' without mutating Stages 1–5.
   ============================================================================ */
(function () {
  "use strict";

  /* ── Module A: Taxonomy Classifier Presets (Algo6 pp.6-9 + Sec 6,7 pp.5-11) ── */
  const TAX_PRESETS = {
    null_graph: {
      id: "null_graph", labelAr: "Null Graph", meta: "|V|=4, |E|=0",
      directed: false, weighted: false,
      noteAr: "رسم صفري (Null): يضم 4 عقد معزولة دون أي حواف على الإطلاق (E = ∅).",
      nodes: [{ id: "A", x: 95, y: 65 }, { id: "B", x: 245, y: 65 }, { id: "C", x: 95, y: 165 }, { id: "D", x: 245, y: 165 }],
      edges: []
    },
    trivial_graph: {
      id: "trivial_graph", labelAr: "Trivial Graph", meta: "|V|=1, |E|=0",
      directed: false, weighted: false,
      noteAr: "رسم بديهي (Trivial): أصغر رسم بياني ممكن، يتكوّن من عقدة واحدة فقط بلا حواف.",
      nodes: [{ id: "v1", x: 170, y: 115 }],
      edges: []
    },
    regular_2_cycle: {
      id: "regular_2_cycle", labelAr: "2-Regular & Cycle (C4)", meta: "deg=2 • Sec 6,7 p.8–9",
      directed: false, weighted: false,
      noteAr: "رسم منتظم من الدرجة 2 (2-Regular) وهو نفسه رسم دورة C4 — وكل دورة زوجية الطول تكون Bipartite!",
      nodes: [{ id: "3", x: 170, y: 40 }, { id: "1", x: 260, y: 115 }, { id: "4", x: 170, y: 190 }, { id: "5", x: 80, y: 115 }],
      edges: [{ from: "3", to: "1" }, { from: "1", to: "4" }, { from: "4", to: "5" }, { from: "5", to: "3" }]
    },
    complete_k4: {
      id: "complete_k4", labelAr: "Complete Graph (K4)", meta: "3-Regular • |E|=6",
      directed: false, weighted: false,
      noteAr: "رسم كامل K4: كل عقدة متصلة بجميع العقد الأخرى (n(n-1)/2 = 6 حواف)، ويحتوي مثلثات فليس Bipartite.",
      nodes: [{ id: "3", x: 170, y: 40 }, { id: "1", x: 260, y: 115 }, { id: "4", x: 170, y: 190 }, { id: "5", x: 80, y: 115 }],
      edges: [
        { from: "3", to: "1" }, { from: "1", to: "4" }, { from: "4", to: "5" },
        { from: "5", to: "3" }, { from: "3", to: "4" }, { from: "5", to: "1" }
      ]
    },
    cyclic_not_cycle: {
      id: "cyclic_not_cycle", labelAr: "Cyclic (Not Cycle)", meta: "Has cycle + branch",
      directed: false, weighted: false,
      noteAr: "رسم دوري (Cyclic) وليس Cycle Graph: يحتوي على دورة 3–1–4 ولكن توجد عقدة 5 متفرعة بدرجة 1.",
      nodes: [{ id: "3", x: 170, y: 40 }, { id: "1", x: 260, y: 115 }, { id: "4", x: 170, y: 190 }, { id: "5", x: 80, y: 115 }],
      edges: [{ from: "3", to: "1" }, { from: "1", to: "4" }, { from: "3", to: "4" }, { from: "3", to: "5" }]
    },
    dag_diamond: {
      id: "dag_diamond", labelAr: "DAG (Acyclic Digraph)", meta: "Directed • No Cycle",
      directed: true, weighted: false,
      noteAr: "رسم موجّه لا دوري (DAG) من Section 6,7 p.10: لا يمكن العودة لأي عقدة عبر اتباع الأسهم، ويقبل Topological Sort.",
      nodes: [{ id: "3", x: 170, y: 40 }, { id: "1", x: 260, y: 115 }, { id: "4", x: 170, y: 190 }, { id: "5", x: 80, y: 115 }],
      edges: [{ from: "5", to: "3" }, { from: "3", to: "1" }, { from: "5", to: "4" }, { from: "4", to: "1" }]
    },
    bipartite_uv: {
      id: "bipartite_uv", labelAr: "Bipartite (U ⊥ V)", meta: "2-Colorable • p.10",
      directed: false, weighted: false,
      noteAr: "رسم ثنائي التجزئة: يُقسّم إلى مجموعتين U (أخضر) وV (وردي) دون أي حافة داخل المجموعة الواحدة.",
      nodes: [
        { id: "U1", x: 95, y: 50 }, { id: "U2", x: 95, y: 115 }, { id: "U3", x: 95, y: 180 },
        { id: "V1", x: 245, y: 50 }, { id: "V2", x: 245, y: 115 }, { id: "V3", x: 245, y: 180 }
      ],
      edges: [
        { from: "U1", to: "V1" }, { from: "U1", to: "V2" }, { from: "U2", to: "V2" },
        { from: "U2", to: "V3" }, { from: "U3", to: "V1" }, { from: "U3", to: "V3" }
      ]
    },
    odd_cycle_c5: {
      id: "odd_cycle_c5", labelAr: "Odd Cycle (C5)", meta: "Not Bipartite!",
      directed: false, weighted: false,
      noteAr: "دورة فردية الطول (5 حواف): يستحيل تلوينها بلونين فقط دون تصادم حافة (لون واحد للطرفين).",
      nodes: [
        { id: "1", x: 170, y: 36 }, { id: "2", x: 256, y: 98 }, { id: "3", x: 224, y: 192 },
        { id: "4", x: 116, y: 192 }, { id: "5", x: 84, y: 98 }
      ],
      edges: [{ from: "1", to: "2" }, { from: "2", to: "3" }, { from: "3", to: "4" }, { from: "4", to: "5" }, { from: "5", to: "1" }]
    },
    selfloop_6: {
      id: "selfloop_6", labelAr: "CLRS Self-Loop (6)", meta: "Directed • 6→6",
      directed: true, weighted: false,
      noteAr: "رسم CLRS (Section 6,7 p.16): يحتوي حلقة ذاتية 6→6 (تُعد دورة بطول 1) ودورة 2→5→4→2.",
      nodes: [
        { id: "1", x: 75, y: 65 }, { id: "2", x: 170, y: 65 }, { id: "3", x: 265, y: 65 },
        { id: "4", x: 75, y: 165 }, { id: "5", x: 170, y: 165 }, { id: "6", x: 265, y: 165 }
      ],
      edges: [
        { from: "1", to: "2" }, { from: "1", to: "4" }, { from: "2", to: "5" },
        { from: "3", to: "5" }, { from: "3", to: "6" }, { from: "4", to: "2" },
        { from: "5", to: "4" }, { from: "6", to: "6" }
      ]
    },
    disconnected: {
      id: "disconnected", labelAr: "Disconnected", meta: "2 Components",
      directed: false, weighted: false,
      noteAr: "رسم غير متصل: ينقسم إلى مكوّنين منفصلين {A,B} و{C,D} فلا يوجد مسار بين A وC.",
      nodes: [{ id: "A", x: 85, y: 70 }, { id: "B", x: 120, y: 160 }, { id: "C", x: 220, y: 70 }, { id: "D", x: 255, y: 160 }],
      edges: [{ from: "A", to: "B" }, { from: "C", to: "D" }]
    }
  };

  /* ── Module B: Traversal Studio Presets (Exact 5 requested presets) ── */
  const GRAPH_PRESETS = {
    directed_weighted_4: {
      id: "directed_weighted_4",
      labelAr: "1. رسم Algo6 الموجّه الموزون",
      meta: "4 nodes • Directed • Weighted",
      source: "Algo6.pdf Slides 12 & 14",
      directed: true, weighted: true, defaultStart: "D",
      nodes: [
        { id: "A", index: 0, x: 105, y: 145 }, { id: "B", index: 1, x: 405, y: 78 },
        { id: "C", index: 2, x: 290, y: 192 }, { id: "D", index: 3, x: 330, y: 300 }
      ],
      edges: [
        { from: "A", to: "B", weight: 3 }, { from: "A", to: "C", weight: 2 },
        { from: "C", to: "B", weight: 1 }, { from: "D", to: "A", weight: 4 }
      ]
    },
    clrs_directed_selfloop_6: {
      id: "clrs_directed_selfloop_6",
      labelAr: "2. رسم CLRS ذو الحلقة الذاتية",
      meta: "6 nodes • Self-Loop 6→6 • Sec 6,7 p.16",
      source: "Section 6,7.pdf Slide 16 (CLRS Ch. 20/22)",
      directed: true, weighted: false, defaultStart: "1",
      nodes: [
        { id: "1", index: 0, x: 115, y: 95 }, { id: "2", index: 1, x: 265, y: 95 }, { id: "3", index: 2, x: 415, y: 95 },
        { id: "4", index: 3, x: 115, y: 245 }, { id: "5", index: 4, x: 265, y: 245 }, { id: "6", index: 5, x: 415, y: 245 }
      ],
      edges: [
        { from: "1", to: "2" }, { from: "1", to: "4" }, { from: "2", to: "5" },
        { from: "3", to: "5" }, { from: "3", to: "6" }, { from: "4", to: "2" },
        { from: "5", to: "4" }, { from: "6", to: "6" }
      ]
    },
    algo6_10node: {
      id: "algo6_10node",
      labelAr: "3. رسم Algo6 (10 عُقد)",
      meta: "10 nodes • Undirected • Slides 17 & 20",
      source: "Algo6.pdf Slides 17 & 20",
      directed: false, weighted: false, defaultStart: "1",
      nodes: [
        { id: "1", index: 0, x: 165, y: 88 }, { id: "2", index: 1, x: 280, y: 135 },
        { id: "3", index: 2, x: 150, y: 225 }, { id: "4", index: 3, x: 82, y: 155 },
        { id: "5", index: 4, x: 378, y: 78 }, { id: "6", index: 5, x: 478, y: 42 },
        { id: "7", index: 6, x: 465, y: 145 }, { id: "8", index: 7, x: 378, y: 215 },
        { id: "9", index: 8, x: 228, y: 305 }, { id: "10", index: 9, x: 82, y: 305 }
      ],
      edges: [
        { from: "1", to: "2" }, { from: "1", to: "4" }, { from: "2", to: "3" },
        { from: "2", to: "5" }, { from: "2", to: "7" }, { from: "2", to: "8" },
        { from: "3", to: "4" }, { from: "3", to: "9" }, { from: "3", to: "10" },
        { from: "5", to: "6" }, { from: "5", to: "7" }, { from: "5", to: "8" }, { from: "7", to: "8" }
      ]
    },
    algo6_9node: {
      id: "algo6_9node",
      labelAr: "4. رسم المهمة (A..I)",
      meta: "9 nodes • 13 edges • Slide 22",
      source: "Algo6.pdf Slides 22 & 23",
      directed: false, weighted: false, defaultStart: "A",
      nodes: [
        { id: "A", index: 0, x: 110, y: 68 }, { id: "B", index: 1, x: 270, y: 68 }, { id: "C", index: 2, x: 430, y: 68 },
        { id: "D", index: 3, x: 110, y: 175 }, { id: "E", index: 4, x: 270, y: 175 }, { id: "F", index: 5, x: 430, y: 175 },
        { id: "G", index: 6, x: 110, y: 282 }, { id: "H", index: 7, x: 270, y: 282 }, { id: "I", index: 8, x: 430, y: 282 }
      ],
      edges: [
        { from: "A", to: "B" }, { from: "B", to: "C" }, { from: "A", to: "D" },
        { from: "A", to: "E" }, { from: "B", to: "E" }, { from: "C", to: "E" },
        { from: "D", to: "E" }, { from: "E", to: "F" }, { from: "D", to: "H" },
        { from: "E", to: "H" }, { from: "F", to: "I" }, { from: "G", to: "H" }, { from: "H", to: "I" }
      ]
    },
    chord_4node: {
      id: "chord_4node",
      labelAr: "5. رسم الوتر (Chord)",
      meta: "A-B, A-C, B-C, C-D • DFS Probe",
      source: "Push-vs-Pop DFS Divergence Probe",
      directed: false, weighted: false, defaultStart: "A",
      nodes: [
        { id: "A", index: 0, x: 110, y: 175 }, { id: "B", index: 1, x: 245, y: 78 },
        { id: "C", index: 2, x: 285, y: 255 }, { id: "D", index: 3, x: 440, y: 255 }
      ],
      edges: [{ from: "A", to: "B" }, { from: "A", to: "C" }, { from: "B", to: "C" }, { from: "C", to: "D" }]
    }
  };

  /* ── Shared Helpers ── */
  function sortIds(a, b) {
    const na = /^\d+$/.test(a), nb = /^\d+$/.test(b);
    return (na && nb) ? Number(a) - Number(b) : String(a).localeCompare(String(b));
  }

  function buildAdjacency(preset) {
    const adj = {};
    preset.nodes.forEach((n) => { adj[n.id] = []; });
    preset.edges.forEach((e) => {
      const w = e.weight !== undefined ? e.weight : 1;
      adj[e.from].push({ to: e.to, weight: w });
      if (!preset.directed && e.from !== e.to) {
        adj[e.to].push({ to: e.from, weight: w });
      }
    });
    Object.keys(adj).forEach((k) => { adj[k].sort((x, y) => sortIds(x.to, y.to)); });
    return adj;
  }

  function edgeKey(u, v, directed) {
    return directed ? `${u}->${v}` : ([u, v].sort(sortIds).join("--"));
  }

  /* ── Live Graph Property Analyzer (Module A) ── */
  function analyzeGraph(g) {
    const adj = buildAdjacency(g);
    const ids = g.nodes.map((n) => n.id);
    const n = ids.length;
    const m = g.edges.length;
    const hasSelfLoop = g.edges.some((e) => e.from === e.to);
    const isNull = m === 0;
    const isTrivial = n === 1 && m === 0;

    /* Undirected adjacency for connectivity & 2-coloring */
    const uAdj = {};
    ids.forEach((id) => { uAdj[id] = []; });
    g.edges.forEach((e) => {
      uAdj[e.from].push(e.to);
      if (e.from !== e.to) uAdj[e.to].push(e.from);
    });

    let components = 0;
    const compSeen = new Set();
    ids.forEach((s) => {
      if (compSeen.has(s)) return;
      components += 1;
      const q = [s];
      compSeen.add(s);
      while (q.length) {
        const u = q.shift();
        uAdj[u].forEach((v) => { if (!compSeen.has(v)) { compSeen.add(v); q.push(v); } });
      }
    });
    const isConnected = n > 0 && components === 1;

    /* Degrees */
    const degs = ids.map((id) => (g.directed ? adj[id].length : uAdj[id].length));
    const uniqueDegs = new Set(degs);
    const isRegular = n > 0 && uniqueDegs.size === 1 && !hasSelfLoop;
    const regularK = isRegular ? degs[0] : null;
    const expectedComplete = g.directed ? n * (n - 1) : (n * (n - 1)) / 2;
    const isComplete = n > 0 && !hasSelfLoop && m === expectedComplete;

    /* Cycle detection */
    let hasCycle = hasSelfLoop;
    if (!hasCycle) {
      if (g.directed) {
        const color = {};
        const dfsDir = (u) => {
          color[u] = 1;
          for (const e of adj[u]) {
            const v = e.to;
            if (color[v] === 1) return true;
            if (!color[v] && dfsDir(v)) return true;
          }
          color[u] = 2;
          return false;
        };
        for (const id of ids) { if (!color[id] && dfsDir(id)) { hasCycle = true; break; } }
      } else {
        const seen = new Set();
        const dfsUnd = (u, parent) => {
          seen.add(u);
          for (const v of uAdj[u]) {
            if (!seen.has(v)) { if (dfsUnd(v, u)) return true; }
            else if (v !== parent) return true;
          }
          return false;
        };
        for (const id of ids) { if (!seen.has(id) && dfsUnd(id, null)) { hasCycle = true; break; } }
      }
    }

    const isCycleGraph = !g.directed && isConnected && n >= 3 && !hasSelfLoop && degs.every((d) => d === 2);
    const isDAG = g.directed && !hasCycle;

    /* BFS 2-coloring for Bipartite */
    const twoColor = {};
    let isBipartite = true;
    let conflictEdge = null;
    for (const s of ids) {
      if (twoColor[s] !== undefined) continue;
      twoColor[s] = 0;
      const q = [s];
      while (q.length && isBipartite) {
        const u = q.shift();
        for (const v of uAdj[u]) {
          if (u === v) { isBipartite = false; conflictEdge = [u, v]; break; }
          if (twoColor[v] === undefined) { twoColor[v] = 1 - twoColor[u]; q.push(v); }
          else if (twoColor[v] === twoColor[u]) { isBipartite = false; conflictEdge = [u, v]; break; }
        }
      }
    }

    return {
      n, m, isNull, isTrivial, hasSelfLoop, components, isConnected,
      isRegular, regularK, isComplete, hasCycle, isCycleGraph, isDAG,
      isBipartite, twoColor, conflictEdge
    };
  }

  /* ── Traversal Trace Generator (Module B) ── */
  function buildTrace(preset, startId, algo) {
    const adj = buildAdjacency(preset);
    const steps = [];
    const snap = (o) => steps.push({
      current: o.current || null, frontier: [...o.frontier], visited: [...o.visited],
      output: [...o.output], activeEdge: o.activeEdge || null,
      scanRow: o.scanRow || null, scanCol: o.scanCol || null, note: o.note
    });

    if (algo === "bfs") {
      const visited = new Set([startId]);
      const q = [startId];
      const out = [];
      snap({ frontier: q, visited, output: out, scanRow: startId, note: `تهيئة BFS: نضع البداية <strong>${startId}</strong> في الطابور Q ونُعلّمها كمزارة.` });
      while (q.length) {
        const u = q.shift();
        out.push(u);
        snap({ current: u, frontier: q, visited, output: out, scanRow: u, note: `إخراج <strong>${u}</strong> من مقدّمة الطابور بـ <code class="ltr-inline">deque.popleft()</code> وإضافتها للخرج.` });
        for (const e of adj[u]) {
          const v = e.to;
          const isNew = !visited.has(v);
          const selfTxt = u === v ? " (حلقة ذاتية!)" : "";
          if (isNew) { visited.add(v); q.push(v); }
          snap({
            current: u, frontier: q, visited, output: out,
            activeEdge: edgeKey(u, v, preset.directed), scanRow: u, scanCol: v,
            note: isNew
              ? `فحص الحافة <strong>${u} → ${v}</strong>: جديدة ⇒ إضافة إلى <code>visited</code> و<code>Q</code>.`
              : `فحص الحافة <strong>${u} → ${v}</strong>${selfTxt}: موجودة مسبقاً في <code>visited</code> ⇒ تخطٍّ آمن يمنع الدوران اللانهائي.`
          });
        }
      }
      snap({ frontier: [], visited, output: out, note: `اكتمل BFS بزمن <code class="ltr-inline">O(|V|+|E|)</code>. الترتيب: <strong dir="ltr">${out.join(" → ")}</strong>.` });
      return steps;
    }

    if (algo === "dfs_rec") {
      const visited = new Set();
      const out = [];
      const callStack = [];
      const dfs = (u) => {
        visited.add(u);
        out.push(u);
        callStack.push(u);
        snap({ current: u, frontier: callStack, visited, output: out, scanRow: u, note: `دخول نداء <code>DFS(${u})</code>: تعليم وزيارة العقدة وإضافتها إلى مكدس النداءات.` });
        for (const e of adj[u]) {
          const v = e.to;
          if (!visited.has(v)) {
            snap({ current: u, frontier: callStack, visited, output: out, activeEdge: edgeKey(u, v, preset.directed), scanRow: u, scanCol: v, note: `استدعاء عودي عميق عبر الحافة <strong>${u} → ${v}</strong>.` });
            dfs(v);
          } else {
            snap({ current: u, frontier: callStack, visited, output: out, activeEdge: edgeKey(u, v, preset.directed), scanRow: u, scanCol: v, note: `تخطي <strong>${u} → ${v}</strong>${u === v ? " (حلقة ذاتية)" : ""} لأنها زيرت مسبقاً.` });
          }
        }
        callStack.pop();
        snap({ current: u, frontier: callStack, visited, output: out, note: `العودة (Backtrack) من <strong>${u}</strong> بعد إنهاء جميع جيرانها.` });
      };
      dfs(startId);
      snap({ frontier: [], visited, output: out, note: `اكتمل DFS العودي (المرجع القياسي). الترتيب: <strong dir="ltr">${out.join(" → ")}</strong>.` });
      return steps;
    }

    if (algo === "dfs_iter_pop") {
      const visited = new Set();
      const stack = [startId];
      const out = [];
      snap({ frontier: stack, visited, output: out, scanRow: startId, note: `DFS تكراري صحيح (Pop-marked): دفع <strong>${startId}</strong> دون تعليمها بعد.` });
      while (stack.length) {
        const u = stack.pop();
        if (visited.has(u)) {
          snap({ current: u, frontier: stack, visited, output: out, note: `سحب نسخة مكررة من <strong>${u}</strong>؛ نتجاهلها لأنها زيرت مسبقاً عند سحب أسبق.` });
          continue;
        }
        visited.add(u);
        out.push(u);
        snap({ current: u, frontier: stack, visited, output: out, scanRow: u, note: `سحب <strong>${u}</strong> وتعليمها <strong>الآن</strong> عند الـ pop ثم دفع جيرانها بترتيب عكسي.` });
        const rev = [...adj[u]].reverse();
        for (const e of rev) {
          if (!visited.has(e.to)) {
            stack.push(e.to);
            snap({ current: u, frontier: stack, visited, output: out, activeEdge: edgeKey(u, e.to, preset.directed), scanRow: u, scanCol: e.to, note: `دفع <strong>${e.to}</strong> للمكدس دون تعليم مبكر.` });
          }
        }
      }
      snap({ frontier: [], visited, output: out, note: `اكتمل DFS التكراري الصحيح مطابقاً للعودي 100%: <strong dir="ltr">${out.join(" → ")}</strong>.` });
      return steps;
    }

    /* Push-marked DFS (Algo6 Slide 21 quirk) */
    const visited = new Set([startId]);
    const stack = [startId];
    const out = [];
    snap({ frontier: stack, visited, output: out, scanRow: startId, note: `⚠️ وضع Algo6 الشريحة 21: تعليم العقدة فور الدفع (push) مما قد يغيّر الترتيب!` });
    while (stack.length) {
      const u = stack.pop();
      out.push(u);
      snap({ current: u, frontier: stack, visited, output: out, scanRow: u, note: `سحب <strong>${u}</strong> من المكدس (تم تعليمها مسبقاً عند الدفع).` });
      for (const e of adj[u]) {
        if (!visited.has(e.to)) {
          visited.add(e.to);
          stack.push(e.to);
          snap({ current: u, frontier: stack, visited, output: out, activeEdge: edgeKey(u, e.to, preset.directed), scanRow: u, scanCol: e.to, note: `⚠️ تم تعليم <strong>${e.to}</strong> مبكراً فور الدفع — هذا يحجزها مبكراً عن المسار الأعمق!` });
        }
      }
    }
    snap({ frontier: [], visited, output: out, note: `انتهى Push-marked DFS. الترتيب: <strong dir="ltr">${out.join(" → ")}</strong>.` });
    return steps;
  }

  /* ── Algo6 Slide 23 Validator (Module C) ── */
  function validateSlide23Order(rawInput) {
    const g = GRAPH_PRESETS.algo6_9node;
    const adjObj = buildAdjacency(g);
    const adj = {};
    Object.keys(adjObj).forEach((k) => { adj[k] = adjObj[k].map((x) => x.to); });
    const validNodes = new Set(g.nodes.map((n) => n.id));
    const tokens = String(rawInput || "").toUpperCase().split(/[\s,\-→>]+/).filter(Boolean);

    if (!tokens.length) return { cls: "is-invalid", title: "المدخل فارغ", detail: "أدخل ترتيباً مثل A-B-D-E-C-H-F-G-I" };
    const badTok = tokens.find((t) => !validNodes.has(t));
    if (badTok) return { cls: "is-invalid", title: `عقدة غير صالحة: ${badTok}`, detail: "العقد المسموحة فقط: A..I" };
    if (tokens[0] !== "A") return { cls: "is-invalid", title: `يجب البدء بـ A (وُجد ${tokens[0]})`, detail: "الشريحة 22 تطلب بدء الاجتياز من A." };
    const seen = new Set();
    for (let i = 0; i < tokens.length; i++) {
      if (seen.has(tokens[i])) return { cls: "is-invalid", title: `تكرار العقدة ${tokens[i]} في الموضع #${i + 1}`, detail: "كل عقدة يجب أن تظهر مرة واحدة فقط." };
      seen.add(tokens[i]);
    }
    if (tokens.length !== 9) {
      const miss = [...validNodes].filter((v) => !seen.has(v));
      return { cls: "is-invalid", title: `ترتيب ناقص (${tokens.length}/9)`, detail: `العقد المفقودة: ${miss.join(", ")}` };
    }

    const checkBfs = () => {
      const vis = new Set(["A"]), q = ["A"];
      let pos = 1;
      while (q.length && pos < tokens.length) {
        const u = q.shift();
        const unvis = adj[u].filter((v) => !vis.has(v));
        const setU = new Set(unvis);
        const slice = tokens.slice(pos, pos + unvis.length);
        for (let k = 0; k < slice.length; k++) {
          if (!setU.has(slice[k])) {
            return { valid: false, reason: `عند الموضع #${pos + k + 1} (<strong>${slice[k]}</strong>): كان الطابور ينتظر جيران <strong>${u}</strong> ({${unvis.join(", ")}}).` };
          }
        }
        slice.forEach((v) => { vis.add(v); q.push(v); });
        pos += unvis.length;
      }
      return { valid: true };
    };

    const checkDfs = () => {
      const vis = new Set(["A"]), stack = ["A"];
      for (let i = 1; i < tokens.length; i++) {
        const nxt = tokens[i];
        let placed = false;
        while (stack.length) {
          const top = stack[stack.length - 1];
          const unvis = adj[top].filter((v) => !vis.has(v));
          if (unvis.includes(nxt)) { vis.add(nxt); stack.push(nxt); placed = true; break; }
          if (unvis.length) {
            return { valid: false, reason: `عند الموضع #${i + 1} (<strong>${nxt}</strong>): لا يمكن التراجع عن <strong>${top}</strong> بينما لديها جيران غير مزورين (${unvis.join(", ")}) و<strong>${nxt}</strong> غير متصلة بها.` };
          }
          stack.pop();
        }
        if (!placed) return { valid: false, reason: `عند الموضع #${i + 1} (<strong>${nxt}</strong>): غير قابلة للوصول من المكدس.` };
      }
      return { valid: true };
    };

    const b = checkBfs(), d = checkDfs();
    if (b.valid && d.valid) return { cls: "is-both", title: "صالح كـ BFS وDFS معاً!", detail: `الترتيب ${tokens.join("-")} يحقق شروط الطابور والمكدس على رسم A..I.` };
    if (b.valid) return { cls: "is-bfs", title: "✓ ترتيب BFS صالح (Level-by-Level)", detail: `يحقق قيد BFS. غير صالح كـ DFS لأن: ${d.reason}` };
    if (d.valid) return { cls: "is-dfs", title: "✓ ترتيب DFS صالح (Backtracking)", detail: `يحقق قيد DFS. غير صالح كـ BFS لأن: ${b.reason}` };
    return { cls: "is-invalid", title: "✗ ترتيب غير صالح (لا BFS ولا DFS)", detail: `BFS: ${b.reason}<br/>DFS: ${d.reason}` };
  }

  /* ── SVG Renderer Helpers ── */
  function renderEdgeSvg(e, nodeMap, directed, stroke, width, markerUrl, labelText) {
    const a = nodeMap[e.from], b = nodeMap[e.to];
    if (e.from === e.to) {
      const path = `M ${a.x + 12} ${a.y - 12} C ${a.x + 50} ${a.y - 46}, ${a.x + 52} ${a.y + 38}, ${a.x + 14} ${a.y + 12}`;
      return `<path d="${path}" fill="none" stroke="${stroke}" stroke-width="${width}" ${markerUrl ? `marker-end="url(#${markerUrl})"` : ""} />
              <text x="${a.x + 36}" y="${a.y - 24}" fill="${stroke}" font-size="10" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">${a.id}→${a.id}</text>`;
    }
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const pad = directed ? 22 : 18;
    const x1 = a.x + (dx / len) * (directed ? 20 : 0);
    const y1 = a.y + (dy / len) * (directed ? 20 : 0);
    const x2 = b.x - (dx / len) * (directed ? pad : 0);
    const y2 = b.y - (dy / len) * (directed ? pad : 0);
    let lbl = "";
    if (labelText !== null && labelText !== undefined) {
      const mx = (a.x + b.x) / 2 - (dy / len) * 11;
      const my = (a.y + b.y) / 2 + (dx / len) * 11;
      lbl = `<rect x="${mx - 10}" y="${my - 9}" width="20" height="16" rx="4" fill="#0f172a" stroke="${stroke}" stroke-width="1"/>
             <text x="${mx}" y="${my + 3}" fill="#fde68a" font-size="10.5" font-weight="700" font-family="ui-monospace, monospace" text-anchor="middle">${labelText}</text>`;
    }
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${markerUrl ? `marker-end="url(#${markerUrl})"` : ""} />${lbl}`;
  }

  /* ── Stage 6 Render ── */
  function renderStage6(container, app) {
    let taxId = "bipartite_uv";
    let presetId = "clrs_directed_selfloop_6";
    let algo = "bfs";
    let repMode = "list";
    let startNode = GRAPH_PRESETS[presetId].defaultStart;
    let trace = buildTrace(GRAPH_PRESETS[presetId], startNode, algo);
    let stepIdx = 0;
    let timer = null;

    const failTabs = [
      {
        id: "f1",
        label: "Failing #1: No visited",
        title: "غياب مجموعة visited على رسم ذي حلقة ذاتية أو دورة",
        code: `def bfs_broken(adj, start="6"):
    q = deque([start])
    while q:
        u = q.popleft()          # 6 -> 6 -> 6 -> 6...
        for v in adj[u]:
            q.append(v)          # BUG: لا يوجد فحص visited!`,
        desc: "على رسم CLRS (الشريحة 16، الحلقة الذاتية 6→6) يدخل البرنامج في دوران لا نهائي ويُقتل بمهلة SIGALRM (ثانيتين) في lab/stage6_graphs/broken_demo.py --mode no_visited."
      },
      {
        id: "f2",
        label: "Failing #2: Matrix OOM",
        title: "مصفوفة مجاورة على رسم متناثر V = 15,000",
        code: `V = 15_000
# 225,000,000 خلية × 8 بايت ≈ 1.8 GiB للمؤشرات فقط!
matrix = [[0] * V for _ in range(V)]
# Inside 128 MB Docker container -> Exit 137 (OOMKill)`,
        desc: "حتى لو كان عدد الحواف الفعلي ضئيلاً جداً، تحجز المصفوفة O(V²) ذاكرةً حتماً، فتنفد ذاكرة الحاوية (128 MB) وتنهار بالقتل القسري OOMKill."
      },
      {
        id: "f3",
        label: "Failing #3: Push-DFS",
        title: "تعليم visited عند الدفع (Push) — Algo6 الشريحة 21",
        code: `visited = {start}; stack = [start]
while stack:
    u = stack.pop(); order.append(u)
    for v in adj[u]:
        if v not in visited:
            visited.add(v)       # BUG: حجز مبكر قبل الزيارة!
            stack.append(v)`,
        desc: "على رسم الوتر (A-B, A-C, B-C, C-D) ينحرف عن DFS العودي، وعلى رسم A..I يُنتج ترتيباً مستحيلاً رياضياً كأي DFS صحيح."
      },
      {
        id: "f4",
        label: "Failing #4: list.pop(0)",
        title: "استخدام list.pop(0) بدل deque.popleft() في BFS",
        code: `queue = [start]
while queue:
    u = queue.pop(0)             # O(V) إزاحة في كل مرة!
    ...                          # المجموع: O(V²) بدل O(V + E)`,
        desc: "على V = 40,000، إزاحة عناصر القائمة في كل سحب تُحوّل BFS الخطي إلى تربيعي بطيء بعشرات الأضعاف — راجع التوثيق الرسمي لـ collections.deque."
      }
    ];

    container.innerHTML = `
      <!-- Hero -->
      <section class="stage-hero" aria-labelledby="s6-hero-title">
        <div class="hero-copy">
          <span class="eyebrow-tag" dir="ltr">STAGE 6 OF 9 • Algo6.pdf + Section 6,7.pdf (Slides 1–18) • Tarjan (1972) • CLRS Ch. 20/22</span>
          <h1 id="s6-hero-title" class="hero-title">الرسوم البيانية: التصنيف الكامل، التمثيل المزدوج، واجتياز <span class="ltr-inline">BFS &amp; DFS</span></h1>
          <p class="hero-desc">
            أتقن جميع أنواع الرسوم البيانية الـ14، وقارن تكلفة كل عملية بين <span class="ltr-inline">Adjacency Matrix</span> و<span class="ltr-inline">Adjacency List</span>،
            وتتبّع <span class="ltr-inline">BFS</span> و<span class="ltr-inline">DFS</span> خطوةً بخطوة بما يشمل الحلقات الذاتية (<span class="ltr-inline">6→6</span>) وانحراف <span class="ltr-inline">Push-DFS</span>.
          </p>
        </div>
        <div class="hero-metrics">
          <div class="metric-pill"><span class="metric-k">التصنيف الكامل</span><span class="metric-v">14 نوعاً</span></div>
          <div class="metric-pill"><span class="metric-k">الاجتياز</span><span class="metric-v" dir="ltr">O(|V| + |E|)</span></div>
          <div class="metric-pill"><span class="metric-k">ذاكرة المصفوفة</span><span class="metric-v" dir="ltr">O(|V|²)</span></div>
        </div>
      </section>

      <!-- Source Figures -->
      <section class="card" aria-labelledby="s6-figs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">SOURCE-GROUNDED FIGURES</span>
            <h2 id="s6-figs-title" class="card-title">الأشكال المرجعية الموثّقة من المحاضرة والسكشن</h2>
          </div>
        </div>
        <div style="display:grid;gap:16px;">
          ${app.renderFigure("assets/stage6/fig6_1_full_graph_taxonomy.svg", "التصنيف الكامل للرسوم البيانية الـ14 من Algo6 وSection 6,7", "Figure 6.1 — Complete Graph Taxonomy (Sources: Algo6.pdf, pp. 6–9; Section 6,7.pdf, pp. 5–11).")}
          ${app.renderFigure("assets/stage6/fig6_2_representations_and_costs.svg", "مقارنة قائمة ومصفوفة المجاورة مع رسم CLRS ذي الحلقة الذاتية وجدول التكاليف", "Figure 6.2 — Adjacency List vs. Matrix Representations & Operation Costs (Sources: Algo6.pdf, pp. 12, 14; Section 6,7.pdf, pp. 15–18).")}
          ${app.renderFigure("assets/stage6/fig6_3_traversal_task_graph.svg", "رسم المهمة ذو الـ9 عقد A..I من الشريحة 22", "Figure 6.3 — 9-Vertex Benchmark Graph for Valid BFS & DFS Orderings (Source: Algo6.pdf, Section 6, p. 22).")}
        </div>
        <div class="s6-s2-refs" dir="ltr">
          <a class="s6-prop-pill is-accent" href="https://www.w3schools.com/dsa/dsa_theory_graphs.php" target="_blank" rel="noopener noreferrer">W3Schools DSA Graphs (Algo6 p.5)</a>
          <a class="s6-prop-pill is-accent" href="https://doi.org/10.1137/0201010" target="_blank" rel="noopener noreferrer">Tarjan (1972) DOI: 10.1137/0201010</a>
          <a class="s6-prop-pill is-accent" href="https://visualgo.net/en/dfsbfs" target="_blank" rel="noopener noreferrer">NUS VisuAlgo BFS/DFS</a>
          <a class="s6-prop-pill is-accent" href="https://docs.python.org/3/library/collections.html" target="_blank" rel="noopener noreferrer">Python collections.deque Docs</a>
          <a class="s6-prop-pill is-accent" href="https://cp-algorithms.com/" target="_blank" rel="noopener noreferrer">cp-algorithms.com</a>
        </div>
      </section>

      <!-- Module A: Interactive Graph Property Classifier -->
      <section class="card" aria-labelledby="s6-modA-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MODULE A • INTERACTIVE GRAPH PROPERTY CLASSIFIER</span>
            <h2 id="s6-modA-title" class="card-title">مصنّف خصائص الرسوم البيانية التفاعلي</h2>
            <p class="card-desc">اختر أي نوع رسم وشغّل فحوصاً حية: <span class="ltr-inline">2-Coloring Bipartite</span>، واكتشاف الدورات (<span class="ltr-inline">DAG / Cyclic / Cycle</span>)، والانتظام <span class="ltr-inline">K-Regular</span>، والاكتمال <span class="ltr-inline">Complete</span>.</p>
          </div>
        </div>
        <div class="s6-tax-presets" id="s6-tax-presets">
          ${Object.values(TAX_PRESETS).map((p) => `
            <button type="button" class="s6-tax-btn${p.id === taxId ? " is-active" : ""}" data-tax-id="${p.id}">
              <strong>${p.labelAr}</strong><span>${p.meta}</span>
            </button>
          `).join("")}
        </div>
        <div class="s6-tax-grid">
          <div class="s6-canvas-card">
            <div class="s6-canvas-head">
              <span id="s6-tax-caption" dir="ltr">Graph Preview</span>
              <div class="s6-legend">
                <span><i class="s6-legend-dot" style="background:#34d399;"></i>Set U</span>
                <span><i class="s6-legend-dot" style="background:#fb7185;"></i>Set V / Conflict</span>
              </div>
            </div>
            <svg id="s6-tax-svg" viewBox="0 0 340 230" role="img" aria-label="معاينة تصنيف الرسم البياني"></svg>
            <p id="s6-tax-note" class="card-desc" style="margin:8px 0 0;font-size:0.84rem;"></p>
          </div>
          <div id="s6-checks-list" class="s6-checks-list"></div>
        </div>
      </section>

      <!-- Module B: Dual-Representation & Live BFS/DFS Studio -->
      <section class="card" aria-labelledby="s6-studio-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MODULE B • DUAL-REPRESENTATION &amp; LIVE BFS / DFS STUDIO</span>
            <h2 id="s6-studio-title" class="card-title">استوديو التمثيل المزدوج واجتياز <span class="ltr-inline">BFS / DFS</span></h2>
          </div>
        </div>
        <div class="s6-preset-grid" id="s6-presets">
          ${Object.values(GRAPH_PRESETS).map((p) => `
            <button type="button" class="s6-preset-btn${p.id === presetId ? " is-active" : ""}" data-s6-preset="${p.id}">
              <span class="s6-preset-title">${p.labelAr}</span>
              <span class="s6-preset-meta">${p.meta}</span>
            </button>
          `).join("")}
        </div>
        <div class="s6-control-bar">
          <div class="s6-control-group">
            <label for="s6-algo-select" style="font-size:0.84rem;font-weight:700;">الخوارزمية:</label>
            <select id="s6-algo-select" class="s6-select">
              <option value="bfs">BFS (Queue — Shortest Hops)</option>
              <option value="dfs_rec">DFS Recursive (Call Stack)</option>
              <option value="dfs_iter_pop">DFS Iterative (Pop-visited — True DFS)</option>
              <option value="dfs_iter_push">DFS Iterative (Push-visited — Slide 21 Quirk)</option>
            </select>
            <label for="s6-start-select" style="font-size:0.84rem;font-weight:700;">البداية:</label>
            <select id="s6-start-select" class="s6-select"></select>
          </div>
          <div class="s6-control-group">
            <button type="button" id="s6-prev-btn" class="btn btn-secondary btn-compact">السابق</button>
            <button type="button" id="s6-play-btn" class="btn btn-primary btn-compact">تشغيل</button>
            <button type="button" id="s6-next-btn" class="btn btn-secondary btn-compact">خطوة ←</button>
            <button type="button" id="s6-reset-btn" class="btn btn-secondary btn-compact">إعادة</button>
            <span id="s6-step-counter" class="n-value-badge">0 / 0</span>
          </div>
        </div>
        <div class="s6-studio-grid">
          <div class="s6-canvas-card">
            <div class="s6-canvas-head">
              <span id="s6-graph-caption" dir="ltr">Graph Canvas</span>
              <div class="s6-legend">
                <span><i class="s6-legend-dot" style="background:#f59e0b;"></i>Current</span>
                <span><i class="s6-legend-dot" style="background:#2dd4bf;"></i>Frontier</span>
                <span><i class="s6-legend-dot" style="background:#60a5fa;"></i>Visited</span>
                <span><i class="s6-legend-dot" style="background:#22c55e;"></i>Output</span>
              </div>
            </div>
            <svg id="s6-graph-svg" viewBox="0 0 540 350" role="img" aria-label="الرسم البياني التفاعلي"></svg>
          </div>
          <div class="s6-rep-panel">
            <div class="s6-rep-tabs" role="tablist">
              <button type="button" class="s6-rep-tab is-active" data-s6-rep="list" role="tab">Adjacency List</button>
              <button type="button" class="s6-rep-tab" data-s6-rep="matrix" role="tab">Adjacency Matrix</button>
            </div>
            <div id="s6-rep-body"></div>
          </div>
        </div>
        <div class="s6-state-grid">
          <div class="s6-state-box"><span class="s6-state-label" id="s6-frontier-label">Frontier Queue Q</span><div id="s6-frontier-strip" class="s6-chip-strip"></div></div>
          <div class="s6-state-box"><span class="s6-state-label">visited Set</span><div id="s6-visited-strip" class="s6-chip-strip"></div></div>
          <div class="s6-state-box"><span class="s6-state-label">Output Order</span><div id="s6-output-strip" class="s6-chip-strip"></div></div>
        </div>
        <div id="s6-step-note" class="s6-step-note"></div>
        <div id="s6-divergence-alert" class="s6-divergence-alert" hidden></div>

        <!-- Operation Costs Table + Memory Calculator -->
        <div class="s6-cost-table-wrap">
          <table class="s6-cost-table">
            <thead>
              <tr><th>العملية / المقياس</th><th dir="ltr">Adjacency Matrix</th><th dir="ltr">Adjacency List</th><th>متى يتفوّق؟</th></tr>
            </thead>
            <tbody>
              <tr><td>إضافة حافة (<span class="ltr-inline">Add Edge</span>)</td><td class="s6-cost-win" dir="ltr">O(1)</td><td class="s6-cost-win" dir="ltr">O(1)</td><td>تعادل في الإدراج عند رأس القائمة</td></tr>
              <tr><td>حذف حافة (<span class="ltr-inline">Remove Edge</span>)</td><td class="s6-cost-win" dir="ltr">O(1)</td><td class="s6-cost-warn" dir="ltr">O(N)</td><td>المصفوفة أسرع بالحذف المباشر <span class="ltr-inline">M[u][v]=0</span></td></tr>
              <tr><td>التهيئة (<span class="ltr-inline">Initialize</span>)</td><td class="s6-cost-bad" dir="ltr">O(V²) / O(N²)</td><td class="s6-cost-win" dir="ltr">O(V) / O(N)</td><td>القائمة تتفوّق كثيراً في الرسوم المتناثرة</td></tr>
              <tr><td>الذاكرة (<span class="ltr-inline">Space</span>)</td><td class="s6-cost-bad" dir="ltr">O(V²)</td><td class="s6-cost-win" dir="ltr">O(V + E)</td><td>المصفوفة تنفجر بالذاكرة عند <span class="ltr-inline">V ≥ 15,000</span></td></tr>
            </tbody>
          </table>
        </div>

        <div style="margin-top:18px;display:grid;gap:12px;">
          <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;">
            <label style="font-size:0.86rem;font-weight:700;">عدد العُقد <span dir="ltr">V</span>: <span id="s6-v-val" dir="ltr" class="n-value-badge">15,000</span>
              <input type="range" id="s6-v-slider" min="10" max="50000" step="10" value="15000" style="width:180px;vertical-align:middle;" />
            </label>
            <label style="font-size:0.86rem;font-weight:700;">الكثافة: <span id="s6-d-val" dir="ltr" class="n-value-badge">Sparse (E=2V)</span>
              <input type="range" id="s6-d-slider" min="0" max="100" step="1" value="0" style="width:160px;vertical-align:middle;" />
            </label>
          </div>
          <div class="s6-mem-grid">
            <div class="s6-mem-card"><span class="s6-state-label">Adjacency Matrix (8B pointers)</span><div id="s6-mem-mat" class="s6-mem-big" dir="ltr">—</div><div class="s6-mem-bar-track"><div id="s6-bar-mat" class="s6-mem-bar-fill" style="background:#f43f5e;width:0%;"></div></div><small id="s6-mem-mat-note" style="color:var(--text-muted);"></small></div>
            <div class="s6-mem-card"><span class="s6-state-label">Adjacency List (compact 4B/edge)</span><div id="s6-mem-lst" class="s6-mem-big" dir="ltr">—</div><div class="s6-mem-bar-track"><div id="s6-bar-lst" class="s6-mem-bar-fill" style="background:#2dd4bf;width:0%;"></div></div><small id="s6-mem-lst-note" style="color:var(--text-muted);"></small></div>
          </div>
        </div>
      </section>

      <!-- Amber Slide Precision Note -->
      <div class="s6-precision-note" role="note" aria-label="ملاحظة دقة أكاديمية حول الشريحة 18">
        <span style="font-size:1.35rem;" aria-hidden="true">⚠</span>
        <div>
          <strong>ملاحظة دقة علمية (Section 6,7.pdf — الشريحة 18):</strong>
          تدّعي الشريحة أن استخدام <span class="ltr-inline">Adjacency Matrix</span> يمنح تعقيداً أقل لخوارزميّتي <span class="ltr-inline">Prim</span> و<span class="ltr-inline">Dijkstra</span>.
          هذا <strong>صحيح فقط في الرسوم الكثيفة (Dense Graphs)</strong> حيث <span class="ltr-inline">E ≈ V²</span>
          (لأن المصفوفة البسيطة تعطي <span class="ltr-inline">O(V²)</span> مقابل <span class="ltr-inline">O(V² log V)</span> مع كومة ثنائية).
          أما في <strong>الرسوم المتناثرة (Sparse Graphs)</strong> حيث <span class="ltr-inline">E ≈ V</span> فإن <span class="ltr-inline">Adjacency List + Binary Heap</span>
          تتفوّق جذرياً بزمن <span class="ltr-inline">O((V + E) log V) = O(V log V)</span> مقابل <span class="ltr-inline">O(V²)</span>!
        </div>
      </div>

      <!-- Module C: Algo6 Slide 23 Order Validator -->
      <section class="card" aria-labelledby="s6-val-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MODULE C • ALGO6 SLIDE 23 TRAVERSAL ORDER VALIDATOR</span>
            <h2 id="s6-val-title" class="card-title">مدقّق ترتيبات <span class="ltr-inline">BFS &amp; DFS</span> على رسم <span class="ltr-inline">A..I</span></h2>
            <p class="card-desc">أدخل ترتيباً يبدأ من <span class="ltr-inline">A</span> ليتحقق المحرك برمجياً إن كان صحيحاً ويُشير للعقدة التي كُسِر عندها الشرط.</p>
          </div>
        </div>
        <div class="s6-validator-row">
          <input type="text" id="s6-order-input" class="s6-order-input" dir="ltr" value="A-B-D-E-C-H-F-G-I" aria-label="ترتيب الاجتياز من A" />
          <button type="button" id="s6-validate-btn" class="btn btn-primary btn-compact">تحقق</button>
          <button type="button" class="btn btn-secondary btn-compact" data-s6-sample="A-B-D-E-C-H-F-G-I">BFS صحيح</button>
          <button type="button" class="btn btn-secondary btn-compact" data-s6-sample="A-B-C-E-D-H-G-I-F">DFS صحيح</button>
          <button type="button" class="btn btn-secondary btn-compact" data-s6-sample="A-B-C-D-H-G-I-F-E">Push-DFS فاشل</button>
        </div>
        <div id="s6-validator-result" class="s6-validator-result"></div>
      </section>

      <!-- Working vs. Failing Contrast -->
      <section class="card" aria-labelledby="s6-wf-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING CONTRAST</span>
            <h2 id="s6-wf-title" class="card-title">المقارنة المباشرة: التنفيذ الإنتاجي مقابل الأخطاء الأربعة</h2>
          </div>
        </div>
        ${app.renderWorkingVsFailing({
          idPrefix: "s6wf",
          workingTitle: "Sparse Adjacency List + deque BFS + Pop-Checked DFS",
          workingCode: `def bfs_shortest_hops(adj, start):
    visited = {start}
    dist = {start: 0}
    q = deque([start])           # O(1) popleft
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            if v not in visited: # آمن ضد الحلقات الذاتية 6->6
                visited.add(v)
                dist[v] = dist[u] + 1
                q.append(v)
    return order, dist`,
          workingDesc: "يعالج V=50,000 في أقل من 30 MiB ذاكرة وبزمن O(|V|+|E|)، ويتعامل بأمان مع الحلقات الذاتية والدورات، ويُطابق DFS التكراري العوديّ تماماً عند التعليم لحظة السحب (Pop).",
          failTabs
        })}
      </section>

      <!-- Real Runtime Lab Bridge -->
      <section class="card" aria-labelledby="s6-lab-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • tutor/lab/stage6_graphs/</span>
            <h2 id="s6-lab-title" class="card-title">التحقّق العملي داخل حاوية <span class="ltr-inline">Docker 128 MB</span></h2>
          </div>
        </div>
        <div class="code-block" dir="ltr" style="display:grid;gap:6px;">
          <code># 1) OOMKill (Exit 137) on 15,000 x 15,000 Matrix inside 128MB cap</code>
          <code>docker run --rm --memory=128m --memory-swap=128m -v "$PWD/lab:/lab" -w /lab python:3.11-slim python stage6_graphs/broken_demo.py --mode oom_matrix</code>
          <code># 2) Self-loop 6->6 SIGALRM timeout & Push-DFS / list.pop(0) divergence</code>
          <code>python3 lab/stage6_graphs/broken_demo.py --mode no_visited</code>
          <code>python3 lab/stage6_graphs/broken_demo.py --mode push_dfs</code>
          <code># 3) Fixed: Sparse list (<30 MiB), deque BFS, exact DFS, Bipartite 2-coloring</code>
          <code>python3 lab/stage6_graphs/fixed_demo.py</code>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">
          <button type="button" class="btn btn-secondary btn-compact" id="s6-copy-lab">نسخ أوامر المختبر</button>
          <button type="button" class="btn btn-primary btn-compact" id="s6-mark-lab-btn">تأكيد تشغيل المختبر محلياً</button>
        </div>
      </section>

      <!-- 3-Question Micro-Check Gate -->
      <section class="card" aria-labelledby="s6-mc-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • UNLOCKS STAGE 7</span>
            <h2 id="s6-mc-title" class="card-title">اختبار التحقّق السريع (3 أسئلة)</h2>
          </div>
        </div>
        <div id="s6-micro-check"></div>
      </section>
    `;

    app.bindWorkingVsFailing(container, "s6wf", failTabs);

    /* ── Bind Module A (Classifier) ── */
    function renderTax() {
      const g = TAX_PRESETS[taxId];
      const info = analyzeGraph(g);
      container.querySelector("#s6-tax-caption").textContent = `${g.labelAr} (${g.nodes.length}V, ${g.edges.length}E)`;
      container.querySelector("#s6-tax-note").textContent = g.noteAr;
      const nodeMap = Object.fromEntries(g.nodes.map((n) => [n.id, n]));
      const defs = `<defs><marker id="s6t-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#2dd4bf"/></marker></defs>`;
      const conflictKey = info.conflictEdge ? edgeKey(info.conflictEdge[0], info.conflictEdge[1], g.directed) : null;
      const edgesHtml = g.edges.map((e) => {
        const isConf = conflictKey && edgeKey(e.from, e.to, g.directed) === conflictKey;
        return renderEdgeSvg(e, nodeMap, g.directed, isConf ? "#fb7185" : "#64748b", isConf ? 3.2 : 2.1, g.directed ? "s6t-arr" : null, null);
      }).join("");
      const nodesHtml = g.nodes.map((n) => {
        const c = info.twoColor[n.id];
        const fill = info.isBipartite ? (c === 0 ? "#064e3b" : "#4c0519") : "#0f172a";
        const stroke = info.isBipartite ? (c === 0 ? "#34d399" : "#fb7185") : "#2dd4bf";
        return `<circle cx="${n.x}" cy="${n.y}" r="18" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
                <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="800" font-family="ui-monospace, monospace">${n.id}</text>`;
      }).join("");
      container.querySelector("#s6-tax-svg").innerHTML = defs + edgesHtml + nodesHtml;

      const checks = [
        { name: "Bipartite (2-Coloring)", ok: info.isBipartite, detail: info.isBipartite ? "قابل للتلوين بلونين (U وV) بلا تصادم." : `غير ثنائي التجزئة — تصادم عند (${info.conflictEdge.join(", ")}).` },
        { name: "DAG (Directed Acyclic)", ok: info.isDAG, detail: g.directed ? (info.hasCycle ? "موجّه لكنه يحتوي دورة." : "موجّه وخالٍ تماماً من الدورات!") : "غير موجّه (DAG يتطلب Directed)." },
        { name: "K-Regular", ok: info.isRegular, detail: info.isRegular ? `كل عقدة لها نفس الدرجة K = ${info.regularK}.` : "درجات العُقد غير متساوية أو توجد حلقة ذاتية." },
        { name: "Complete Graph", ok: info.isComplete, detail: info.isComplete ? `مكتمل K${info.n} (${info.m} حافة).` : `يحتوي ${info.m} حافة فقط (ليس كل زوج متصل).` },
        { name: "Connected", ok: info.isConnected, detail: info.isConnected ? (g.directed ? "متصل ضعيفاً (1 مكوّن)." : "متصل بالكامل (1 مكوّن).") : `غير متصل (${info.components} مكوّنات).` },
        { name: "Cycle vs Cyclic", ok: info.hasCycle, detail: info.isCycleGraph ? "Cycle Graph نقي (كل الدرجات = 2)." : (info.hasCycle ? "Cyclic: يحتوي دورة على الأقل." : "Acyclic: خالٍ من الدورات.") }
      ];
      container.querySelector("#s6-checks-list").innerHTML = checks.map((ck) => `
        <div class="s6-check-card ${ck.ok ? "is-yes" : "is-no"}">
          <div class="s6-check-head"><span dir="ltr">${ck.name}</span><span class="s6-check-badge ${ck.ok ? "is-yes" : "is-no"}">${ck.ok ? "YES ✓" : "NO ✗"}</span></div>
          <div class="s6-check-detail">${ck.detail}</div>
        </div>
      `).join("");
    }

    container.querySelectorAll("[data-tax-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        taxId = btn.dataset.taxId;
        container.querySelectorAll("[data-tax-id]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderTax();
      });
    });

    /* ── Bind Module B (Traversal Studio) ── */
    function stopPlay() {
      if (timer) { clearInterval(timer); timer = null; }
      const pb = container.querySelector("#s6-play-btn");
      if (pb) pb.textContent = "تشغيل";
    }

    function syncStartSelect() {
      const sel = container.querySelector("#s6-start-select");
      const preset = GRAPH_PRESETS[presetId];
      sel.innerHTML = preset.nodes.map((n) => `<option value="${n.id}"${n.id === startNode ? " selected" : ""}>${n.id}</option>`).join("");
    }

    function renderStudio() {
      const preset = GRAPH_PRESETS[presetId];
      const st = trace[stepIdx] || trace[0];
      const nodeMap = Object.fromEntries(preset.nodes.map((n) => [n.id, n]));
      container.querySelector("#s6-graph-caption").textContent = `${preset.source} • ${preset.nodes.length}V, ${preset.edges.length}E`;
      container.querySelector("#s6-step-counter").textContent = `${stepIdx} / ${Math.max(0, trace.length - 1)}`;

      const defs = `<defs>
        <marker id="s6-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#64748b"/></marker>
        <marker id="s6-arr-act" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#f59e0b"/></marker>
      </defs>`;
      const edgesHtml = preset.edges.map((e) => {
        const isAct = st.activeEdge === edgeKey(e.from, e.to, preset.directed);
        return renderEdgeSvg(e, nodeMap, preset.directed, isAct ? "#f59e0b" : "#475569", isAct ? 3.4 : 2.1, preset.directed ? (isAct ? "s6-arr-act" : "s6-arr") : null, preset.weighted ? e.weight : null);
      }).join("");
      const visSet = new Set(st.visited), frSet = new Set(st.frontier), outSet = new Set(st.output);
      const nodesHtml = preset.nodes.map((n) => {
        let stroke = "#94a3b8", fill = "#0f172a";
        if (outSet.has(n.id)) { stroke = "#22c55e"; fill = "#052e16"; }
        else if (visSet.has(n.id)) { stroke = "#60a5fa"; fill = "#172554"; }
        if (frSet.has(n.id)) stroke = "#2dd4bf";
        if (st.current === n.id) { stroke = "#f59e0b"; fill = "#451a03"; }
        return `<circle cx="${n.x}" cy="${n.y}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="${st.current === n.id ? 3.4 : 2.4}"/>
                <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="800" font-family="ui-monospace, monospace">${n.id}</text>`;
      }).join("");
      container.querySelector("#s6-graph-svg").innerHTML = defs + edgesHtml + nodesHtml;

      /* Representation Panel */
      const adj = buildAdjacency(preset);
      const repBody = container.querySelector("#s6-rep-body");
      if (repMode === "list") {
        repBody.innerHTML = `<div class="s6-adj-list" dir="ltr">${preset.nodes.map((n) => `
          <div class="s6-adj-row${st.scanRow === n.id ? " is-active" : ""}">
            <span class="s6-adj-head">${n.id}</span>
            <span style="color:#64748b;">→</span>
            ${adj[n.id].length ? adj[n.id].map((e) => `<span class="s6-adj-chip${st.scanRow === n.id && st.scanCol === e.to ? " is-active" : ""}">${preset.weighted ? `(${e.to},${e.weight})` : e.to}</span>`).join("") : `<span style="color:#64748b;font-size:0.78rem;">∅</span>`}
          </div>`).join("")}</div>`;
      } else {
        const wMap = {};
        preset.edges.forEach((e) => {
          wMap[`${e.from}->${e.to}`] = preset.weighted ? e.weight : 1;
          if (!preset.directed) wMap[`${e.to}->${e.from}`] = preset.weighted ? e.weight : 1;
        });
        repBody.innerHTML = `<div class="s6-matrix-wrap" dir="ltr"><table class="s6-matrix-table"><thead><tr><th></th>${preset.nodes.map((c) => `<th>${c.id}</th>`).join("")}</tr></thead><tbody>${preset.nodes.map((r) => `<tr><th>${r.id}</th>${preset.nodes.map((c) => {
          const val = wMap[`${r.id}->${c.id}`];
          const isScan = st.scanRow === r.id && st.scanCol === c.id;
          return `<td class="${val ? "is-nz" : ""}${isScan ? " is-scan" : ""}">${val !== undefined ? val : (preset.weighted ? "∞" : 0)}</td>`;
        }).join("")}</tr>`).join("")}</tbody></table></div>`;
      }

      /* State strips */
      const fLabel = algo === "bfs" ? "Frontier Queue Q (FIFO)" : (algo === "dfs_rec" ? "Call Stack" : "Explicit Stack S (LIFO)");
      container.querySelector("#s6-frontier-label").textContent = fLabel;
      const chips = (arr, cls) => arr.length ? arr.map((x) => `<span class="s6-node-chip ${cls}">${x}</span>`).join("") : `<span style="color:var(--text-muted);font-size:0.78rem;">∅</span>`;
      container.querySelector("#s6-frontier-strip").innerHTML = chips(st.frontier, "is-frontier");
      container.querySelector("#s6-visited-strip").innerHTML = chips(st.visited, "is-visited");
      container.querySelector("#s6-output-strip").innerHTML = chips(st.output, "is-output");
      container.querySelector("#s6-step-note").innerHTML = st.note;

      /* Divergence alert */
      const divAlert = container.querySelector("#s6-divergence-alert");
      if (algo === "dfs_iter_push") {
        const recOut = buildTrace(preset, startNode, "dfs_rec").slice(-1)[0].output.join("-");
        const pushOut = trace.slice(-1)[0].output.join("-");
        divAlert.hidden = false;
        divAlert.innerHTML = recOut !== pushOut
          ? `⚠️ <strong>انحراف مُثبت!</strong> DFS العودي: <code dir="ltr">${recOut}</code> ≠ Push-marked DFS: <code dir="ltr">${pushOut}</code>.`
          : `ℹ️ على هذا الرسم البسيط تطابق الترتيبان (<code dir="ltr">${pushOut}</code>) — جرّب رسم <strong>الوُتر (Chord)</strong> أو <strong>A..I</strong> لترى الانحراف!`;
      } else {
        divAlert.hidden = true;
      }
    }

    function rebuildTrace() {
      stopPlay();
      trace = buildTrace(GRAPH_PRESETS[presetId], startNode, algo);
      stepIdx = 0;
      renderStudio();
    }

    container.querySelectorAll("[data-s6-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        presetId = btn.dataset.s6Preset;
        startNode = GRAPH_PRESETS[presetId].defaultStart;
        container.querySelectorAll("[data-s6-preset]").forEach((b) => b.classList.toggle("is-active", b === btn));
        syncStartSelect();
        rebuildTrace();
      });
    });
    container.querySelector("#s6-algo-select").addEventListener("change", (e) => { algo = e.target.value; rebuildTrace(); });
    container.querySelector("#s6-start-select").addEventListener("change", (e) => { startNode = e.target.value; rebuildTrace(); });
    container.querySelectorAll("[data-s6-rep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        repMode = btn.dataset.s6Rep;
        container.querySelectorAll("[data-s6-rep]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderStudio();
      });
    });
    container.querySelector("#s6-prev-btn").addEventListener("click", () => { stopPlay(); stepIdx = Math.max(0, stepIdx - 1); renderStudio(); });
    container.querySelector("#s6-next-btn").addEventListener("click", () => { stopPlay(); stepIdx = Math.min(trace.length - 1, stepIdx + 1); renderStudio(); });
    container.querySelector("#s6-reset-btn").addEventListener("click", () => { stopPlay(); stepIdx = 0; renderStudio(); });
    container.querySelector("#s6-play-btn").addEventListener("click", () => {
      if (timer) { stopPlay(); return; }
      if (stepIdx >= trace.length - 1) stepIdx = 0;
      container.querySelector("#s6-play-btn").textContent = "إيقاف";
      timer = setInterval(() => {
        if (stepIdx < trace.length - 1) { stepIdx += 1; renderStudio(); }
        else stopPlay();
      }, 650);
    });

    /* Memory Calculator */
    function updateMem() {
      const v = Number(container.querySelector("#s6-v-slider").value);
      const dPct = Number(container.querySelector("#s6-d-slider").value);
      const maxE = v * (v - 1) / 2;
      const e = dPct === 0 ? Math.min(maxE, 2 * v) : Math.round(maxE * (dPct / 100));
      container.querySelector("#s6-v-val").textContent = v.toLocaleString("en-US");
      container.querySelector("#s6-d-val").textContent = dPct === 0 ? `Sparse (E≈2V)` : `Density ${dPct}% (${e.toLocaleString("en-US")}E)`;
      const matMB = (v * v * 8) / (1024 * 1024);
      const lstMB = (v * 64 + e * 8) / (1024 * 1024);
      const fmt = (mb) => mb >= 1024 ? `${(mb / 1024).toFixed(2)} GiB` : `${mb.toFixed(2)} MiB`;
      container.querySelector("#s6-mem-mat").textContent = fmt(matMB);
      container.querySelector("#s6-mem-lst").textContent = fmt(lstMB);
      container.querySelector("#s6-bar-mat").style.width = `${Math.min(100, (matMB / 128) * 100)}%`;
      container.querySelector("#s6-bar-lst").style.width = `${Math.min(100, (lstMB / 128) * 100)}%`;
      container.querySelector("#s6-mem-mat-note").textContent = matMB > 128 ? "⚠ يتجاوز سقف 128 MB → OOMKill!" : "ضمن حد 128 MB";
      container.querySelector("#s6-mem-lst-note").textContent = lstMB > 128 ? "يتجاوز حد 128 MB" : "✓ ضمن حد 128 MB بأمان";
    }
    container.querySelector("#s6-v-slider").addEventListener("input", updateMem);
    container.querySelector("#s6-d-slider").addEventListener("input", updateMem);

    /* Module C (Validator) */
    const runVal = () => {
      const res = validateSlide23Order(container.querySelector("#s6-order-input").value);
      const el = container.querySelector("#s6-validator-result");
      el.className = `s6-validator-result ${res.cls}`;
      el.innerHTML = `<strong>${res.title}</strong><div style="margin-top:4px;font-size:0.86rem;">${res.detail}</div>`;
    };
    container.querySelector("#s6-validate-btn").addEventListener("click", runVal);
    container.querySelectorAll("[data-s6-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelector("#s6-order-input").value = btn.dataset.s6Sample;
        runVal();
      });
    });

    /* Lab Buttons */
    container.querySelector("#s6-copy-lab").addEventListener("click", () => {
      const txt = `docker run --rm --memory=128m --memory-swap=128m -v "$PWD/lab:/lab" -w /lab python:3.11-slim python stage6_graphs/broken_demo.py --mode oom_matrix\npython3 lab/stage6_graphs/broken_demo.py --mode no_visited\npython3 lab/stage6_graphs/broken_demo.py --mode push_dfs\npython3 lab/stage6_graphs/fixed_demo.py`;
      app.copyText(txt, "تم نسخ أوامر مختبر المرحلة 6!");
    });
    container.querySelector("#s6-mark-lab-btn").addEventListener("click", () => {
      const st = app.getState();
      const lv = { ...(st.labVerified || {}), "stage-6": true, "6": true };
      app.updateState({ labVerified: lv });
      app.showToast("تم تسجيل التحقّق العملي من مختبر المرحلة 6 ✓");
    });

    /* 3-Question Micro-Check Gate */
    app.renderMicroCheck(container.querySelector("#s6-micro-check"), "stage-6", [
      {
        id: "q1",
        prompt: "1) ما الفرق بين Cycle Graph وCyclic Graph، ولماذا لا يمكن أن يحتوي Bipartite Graph على دورة فردية الطول؟",
        options: [
          { key: "a", text: "Cycle Graph هو الرسم بالكامل دورة واحدة (كل درجة = 2)، بينما Cyclic Graph يكفي أن يحتوي دورة واحدة على الأقل؛ والدورة الفردية تكسر التلوين الثنائي لأن طرفي الحافة الأخيرة يأخذان نفس اللون." },
          { key: "b", text: "لا يوجد فرق بينهما، وBipartite Graph يمنع فقط الدورات الزوجية الطول." },
          { key: "c", text: "Cyclic Graph يعني أن الرسم بلا دورات، وCycle Graph يعني أنه موجّه." }
        ],
        answer: "a",
        explainOk: "دقيق! في Cycle Graph كل العقد بدرجة 2 وتُشكّل دورة واحدة، وفي Bipartite التلوين يتناوب U→V→U لذلك الدورة الفردية تعود لنفس المجموعة!",
        explainNo: "تذكّر مثال Section 6,7 p.9–10: Cycle C4 بدرجة 2 للجميع، بينما Cyclic يحوي دورة + فرع. والدورة الفردية C5 تكسر التلوين الثنائي!"
      },
      {
        id: "q2",
        prompt: "2) قارن Adjacency Matrix مقابل Adjacency List عند حذف حافة (Remove Edge) وتهيئة رسم متناثر (Initialize):",
        options: [
          { key: "a", text: "الحذف: Matrix O(N) وList O(1) — التهيئة: Matrix O(N) وList O(N²)." },
          { key: "b", text: "الحذف: Matrix O(1) وList O(N) — التهيئة: Matrix O(V²) وList O(V)." },
          { key: "c", text: "كلتاهما O(1) في الحذف وO(V+E) في التهيئة." }
        ],
        answer: "b",
        explainOk: "ممتاز! جدول Section 6,7.pdf الشريحة 18: الحذف مباشر في المصفوفة O(1) وبحث في القائمة O(N)، والتهيئة O(V²) مقابل O(V).",
        explainNo: "راجع Figure 6.2(c): المصفوفة تُصفّر خلية مباشرةً O(1) لكنها تهيّئ V×V خلية O(V²)."
      },
      {
        id: "q3",
        prompt: "3) لماذا قد يُنتج تعليم visited عند الدفع (Push-time) في DFS التكراري ترتيباً مختلفاً عن DFS العودي في الرسوم ذات الحواف الوترية (Chord edges)؟",
        options: [
          { key: "a", text: "لأن الدفع يغيّر ترتيب الطابور FIFO إلى LIFO." },
          { key: "b", text: "لأن الحجز المبكر للعقدة عند دفعها يمنع استكشافها من مسار أعمق مجاور لها لاحقاً قبل سحبها الفعلي." },
          { key: "c", text: "لأن DFS التكراري يتجاهل الحلقات الذاتية بينما العودي لا يتجاهلها." }
        ],
        answer: "b",
        explainOk: "صحيح 100%! التعليم عند الـ Pop فقط (مع عكس ترتيب الدفع) يضمن مطابقة DFS العودي على جميع الرسوم.",
        explainNo: "في رسم الوتر (A-B, A-C, B-C, C-D)، تعليم C فور دفعها من A يمنع B من النزول إليها مباشرةً!"
      }
    ], { nextStageId: "stage-7", nextLabel: "الانتقال إلى المرحلة 7: أقصر مسار ←" });

    /* Initial paint */
    renderTax();
    syncStartSelect();
    renderStudio();
    updateMem();
    runVal();
  }

  if (window.LabApp && typeof window.LabApp.registerStage === "function") {
    window.LabApp.registerStage("stage-6", {
      title: "الرسوم البيانية، التمثيل المزدوج، وBFS/DFS",
      render: renderStage6
    });
  }
})();
