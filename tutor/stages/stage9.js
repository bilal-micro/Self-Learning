/* ============================================================================
   Stage 9: Trees, Spanning Trees, MST Cut/Safe-Edge Theory, Prim & Kruskal
   Sources: Algo9_MST_Prim_Kruskal.pdf, Section 9.pdf (Slides 1–53),
            Prim (1957), Kruskal (1956), CLRS 4th Ed. Ch. 21/23
   Registers into window.LabApp as 'stage-9' without mutating Stages 1–8
   ============================================================================ */
(function () {
  "use strict";

  /* ── Module A Data: Sample Tree A..K (Section 9.pdf Slide 3) ─────────── */
  const TREE_NODES = [
    { id: "A", x: 185, y: 34, parent: null, children: ["B", "C"], level: 0 },
    { id: "B", x: 112, y: 88, parent: "A", children: ["D", "E"], level: 1 },
    { id: "C", x: 266, y: 88, parent: "A", children: ["F", "G", "H"], level: 1 },
    { id: "D", x: 74, y: 146, parent: "B", children: ["I", "J"], level: 2 },
    { id: "E", x: 152, y: 146, parent: "B", children: ["K"], level: 2 },
    { id: "F", x: 218, y: 146, parent: "C", children: [], level: 2 },
    { id: "G", x: 266, y: 146, parent: "C", children: [], level: 2 },
    { id: "H", x: 314, y: 146, parent: "C", children: [], level: 2 },
    { id: "I", x: 48, y: 204, parent: "D", children: [], level: 3 },
    { id: "J", x: 100, y: 204, parent: "D", children: [], level: 3 },
    { id: "K", x: 152, y: 204, parent: "E", children: [], level: 3 }
  ];
  const TREE_MAP = Object.fromEntries(TREE_NODES.map((n) => [n.id, n]));

  function getAncestors(id) {
    const out = [];
    let cur = TREE_MAP[id] && TREE_MAP[id].parent;
    while (cur) {
      out.push(cur);
      cur = TREE_MAP[cur].parent;
    }
    return out;
  }

  function getDescendants(id) {
    const out = [];
    const stack = [...(TREE_MAP[id] ? TREE_MAP[id].children : [])];
    while (stack.length) {
      const c = stack.shift();
      out.push(c);
      stack.push(...TREE_MAP[c].children);
    }
    return out;
  }

  function getSiblings(id) {
    const p = TREE_MAP[id] && TREE_MAP[id].parent;
    if (!p) return [];
    return TREE_MAP[p].children.filter((c) => c !== id);
  }

  function renderTreeInspectorSvg(selectedId) {
    const node = TREE_MAP[selectedId];
    const anc = new Set(getAncestors(selectedId));
    const desc = new Set(getDescendants(selectedId));
    const sib = new Set(getSiblings(selectedId));

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 236" direction="ltr" role="img" aria-label="Interactive Tree Terminology">`;
    // Level guide labels
    [34, 88, 146, 204].forEach((y, lvl) => {
      svg += `<line x1="12" y1="${y}" x2="348" y2="${y}" stroke="#1e293b" stroke-width="1" stroke-dasharray="3 4"/>`;
      svg += `<text x="14" y="${y - 6}" fill="#64748b" font-family="ui-monospace,monospace" font-size="8.2">L${lvl}</text>`;
    });

    TREE_NODES.forEach((n) => {
      if (!n.parent) return;
      const p = TREE_MAP[n.parent];
      const inSub = (n.id === selectedId || desc.has(n.id)) && (p.id === selectedId || desc.has(p.id));
      const onAnc = (n.id === selectedId || anc.has(n.id)) && anc.has(p.id);
      const stroke = inSub ? "#2dd4bf" : (onAnc ? "#fbbf24" : "#475569");
      const sw = (inSub || onAnc) ? 2.8 : 1.7;
      svg += `<line x1="${p.x}" y1="${p.y}" x2="${n.x}" y2="${n.y}" stroke="${stroke}" stroke-width="${sw}"/>`;
    });

    TREE_NODES.forEach((n) => {
      let fill = "#13223b";
      let stroke = "#475569";
      let txt = "#e2e8f0";
      if (n.id === selectedId) {
        fill = "#3b2606"; stroke = "#f59e0b"; txt = "#fef3c7";
      } else if (n.id === node.parent) {
        fill = "#3b2606"; stroke = "#fbbf24"; txt = "#fde68a";
      } else if (anc.has(n.id)) {
        fill = "#2d1f0a"; stroke = "#d97706"; txt = "#fde68a";
      } else if (desc.has(n.id)) {
        fill = "#0f2f2c"; stroke = "#2dd4bf"; txt = "#99f6e4";
      } else if (sib.has(n.id)) {
        fill = "#1e2952"; stroke = "#a78bfa"; txt = "#ddd6fe";
      }
      svg += `<g class="s9-tree-node" data-tree-id="${n.id}">`;
      svg += `<circle cx="${n.x}" cy="${n.y}" r="14" fill="${fill}" stroke="${stroke}" stroke-width="${n.id === selectedId ? 3 : 2}"/>`;
      svg += `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="${txt}" font-family="ui-monospace,monospace" font-size="11" font-weight="800">${n.id}</text>`;
      svg += `</g>`;
    });
    svg += `</svg>`;
    return svg;
  }

  /* ── Module A Data: Cut (S, V-S) & Safe/Light Edge Inspector ─────────── */
  const CUT_GRAPH = {
    nodes: [
      { id: "a", x: 52, y: 112 },
      { id: "b", x: 138, y: 46 },
      { id: "c", x: 244, y: 46 },
      { id: "h", x: 138, y: 178 },
      { id: "g", x: 244, y: 178 },
      { id: "f", x: 318, y: 112 }
    ],
    edges: [
      ["a", "b", 4], ["a", "h", 8], ["b", "c", 8], ["b", "h", 11],
      ["c", "f", 4], ["f", "g", 2], ["g", "h", 1], ["c", "g", 6]
    ]
  };

  function renderCutSvg(setS) {
    const nmap = Object.fromEntries(CUT_GRAPH.nodes.map((n) => [n.id, n]));
    const cross = CUT_GRAPH.edges.filter(([u, v]) => setS.has(u) !== setS.has(v));
    const minW = cross.length ? Math.min(...cross.map((e) => e[2])) : Infinity;
    const lights = cross.filter((e) => e[2] === minW);
    const lightKeys = new Set(lights.map(([u, v]) => eKey(u, v)));

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 364 224" direction="ltr" role="img" aria-label="Interactive Cut and Light Edge Graph">`;
    CUT_GRAPH.edges.forEach(([u, v, w]) => {
      const a = nmap[u];
      const b = nmap[v];
      const isCross = setS.has(u) !== setS.has(v);
      const isLight = lightKeys.has(eKey(u, v));
      const stroke = isLight ? "#2dd4bf" : (isCross ? "#f43f5e" : "#475569");
      const sw = isLight ? 4.2 : (isCross ? 2.6 : 1.7);
      const dash = (!isLight && isCross) ? 'stroke-dasharray="5 3"' : "";
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${sw}" ${dash}/>`;
      svg += `<rect x="${mx - 10}" y="${my - 8}" width="20" height="15" rx="4" fill="#080e1a" stroke="${isLight ? "#2dd4bf" : "none"}"/>`;
      svg += `<text x="${mx}" y="${my + 3.5}" text-anchor="middle" fill="${isLight ? "#2dd4bf" : (isCross ? "#fda4af" : "#94a3b8")}" font-family="ui-monospace,monospace" font-size="9.5" font-weight="800">${w}</text>`;
    });
    CUT_GRAPH.nodes.forEach((n) => {
      const inS = setS.has(n.id);
      svg += `<g class="s9-tree-node" data-cut-node="${n.id}">`;
      svg += `<circle cx="${n.x}" cy="${n.y}" r="14" fill="${inS ? "#163056" : "#2c1d09"}" stroke="${inS ? "#60a5fa" : "#fbbf24"}" stroke-width="2.4"/>`;
      svg += `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace,monospace" font-size="11" font-weight="800">${n.id}</text>`;
      svg += `</g>`;
    });
    svg += `</svg>`;
    return { svg, cross, lights, minW };
  }

  /* ── Module B Data: All 7 Graph Presets ──────────────────────────────── */
  const PRESETS = {
    algo9_7node: {
      id: "algo9_7node",
      labelAr: "1. رسم 7 رؤوس (Algo9)",
      meta: "MST = 99 • 6 edges",
      start: "1",
      disconnected: false,
      noteAr: "الرسم القياسي في Algo9 الشرائح 7–15: يرفض كروسكال الحافتين (4,7)=18 و(5,7)=24 لتجنب الدورات، ويبني كلاهما شجرة واحدة بتكلفة 99.",
      viewBox: [340, 250],
      nodes: [
        { id: "1", x: 162, y: 34 }, { id: "2", x: 244, y: 74 }, { id: "3", x: 280, y: 152 },
        { id: "4", x: 204, y: 218 }, { id: "5", x: 102, y: 190 }, { id: "6", x: 64, y: 108 },
        { id: "7", x: 170, y: 122 }
      ],
      edges: [
        ["1", "2", 28], ["1", "6", 10], ["6", "5", 25], ["5", "4", 22], ["5", "7", 24],
        ["4", "7", 18], ["4", "3", 12], ["3", "2", 16], ["2", "7", 14]
      ]
    },
    clrs_9node: {
      id: "clrs_9node",
      labelAr: "2. رسم CLRS (9 رؤوس)",
      meta: "{a..i} • MST = 37",
      start: "a",
      disconnected: false,
      noteAr: "مثال CLRS الكلاسيكي (Section 9 p.37 / Algo9 pp.19–20): لاحظ التعادل عند الوزن 8 بين (b,c) و(a,h)؛ كلتاهما تعطي التكلفة المثلى 37.",
      viewBox: [380, 240],
      nodes: [
        { id: "a", x: 34, y: 120 }, { id: "b", x: 104, y: 52 }, { id: "h", x: 104, y: 188 },
        { id: "c", x: 190, y: 52 }, { id: "i", x: 152, y: 120 }, { id: "g", x: 190, y: 188 },
        { id: "d", x: 276, y: 52 }, { id: "f", x: 276, y: 188 }, { id: "e", x: 346, y: 120 }
      ],
      edges: [
        ["a", "b", 4], ["a", "h", 8], ["b", "c", 8], ["b", "h", 11], ["c", "d", 7],
        ["c", "i", 2], ["c", "f", 4], ["d", "e", 9], ["d", "f", 14], ["e", "f", 10],
        ["f", "g", 2], ["g", "h", 1], ["g", "i", 6], ["h", "i", 7]
      ]
    },
    sec9_8node_AH: {
      id: "sec9_8node_AH",
      labelAr: "3. Section 9 ({A..H})",
      meta: "Prim Trace • MST = 46",
      start: "E",
      disconnected: false,
      noteAr: "مثال بريم في Section 9.pdf الشرائح 30–36: 8 رؤوس و10 حواف، تبدأ الشجرة وتصل للتكلفة 5+4+9+2+3+8+15 = 46 (7 حواف).",
      viewBox: [360, 236],
      nodes: [
        { id: "A", x: 46, y: 162 }, { id: "B", x: 118, y: 202 }, { id: "C", x: 46, y: 78 },
        { id: "D", x: 118, y: 36 }, { id: "E", x: 214, y: 78 }, { id: "F", x: 214, y: 162 },
        { id: "G", x: 314, y: 78 }, { id: "H", x: 314, y: 162 }
      ],
      edges: [
        ["A", "B", 3], ["A", "C", 14], ["B", "C", 10], ["B", "F", 8], ["C", "D", 6],
        ["C", "E", 5], ["D", "E", 4], ["E", "F", 2], ["E", "G", 9], ["F", "H", 15]
      ]
    },
    sec9_5node_ae: {
      id: "sec9_5node_ae",
      labelAr: "4. Section 9 ({a..e})",
      meta: "start e • MST = 15",
      start: "e",
      disconnected: false,
      noteAr: "مثال Rose Hoberman / Section 9.pdf الشرائح 20–25 و41–42: يبدأ Prim من الرأس e ليختار (d,e)=4 ثم (a,d)=2 و(c,d)=4 و(b,e)=5 بتكلفة 15.",
      viewBox: [340, 232],
      nodes: [
        { id: "a", x: 58, y: 78 }, { id: "b", x: 274, y: 54 },
        { id: "c", x: 84, y: 186 }, { id: "d", x: 148, y: 98 },
        { id: "e", x: 236, y: 168 }
      ],
      edges: [
        ["a", "d", 2], ["c", "d", 4], ["d", "e", 4], ["a", "c", 5],
        ["b", "e", 5], ["c", "e", 5], ["b", "d", 6], ["a", "b", 9]
      ]
    },
    task3_6node: {
      id: "task3_6node",
      labelAr: "5. Task 3 ({A..F})",
      meta: "Sec 9 & Algo9 • MST = 10",
      start: "A",
      disconnected: false,
      noteAr: "نفس الرسم في Section 9.pdf (pp.43–48) وAlgo9 Task 3 (p.22): الحواف (D,E)=1, (A,E)=2, (B,D)=2, (D,F)=2, (C,E)=3 ← التكلفة = 10.",
      viewBox: [360, 230],
      nodes: [
        { id: "A", x: 108, y: 48 }, { id: "B", x: 274, y: 48 }, { id: "C", x: 38, y: 116 },
        { id: "D", x: 192, y: 116 }, { id: "E", x: 108, y: 184 }, { id: "F", x: 274, y: 184 }
      ],
      edges: [
        ["A", "B", 5], ["A", "C", 4], ["A", "D", 6], ["A", "E", 2], ["B", "D", 2],
        ["B", "F", 3], ["C", "E", 3], ["D", "E", 1], ["D", "F", 2], ["E", "F", 4]
      ]
    },
    disconnected_7node: {
      id: "disconnected_7node",
      labelAr: "6. رسم منقطع (7 رؤوس)",
      meta: "Prim=3 • MSF=5 (15)",
      start: "1",
      disconnected: true,
      noteAr: "Algo9 p.17: لا توجد شجرة امتداد كاملة للرسم المنقطع! يغطي Prim مكوّن الرأس 1 فقط (3 حواف، 10)، بينما يبني Kruskal غابة MSF (5 حواف، 15).",
      viewBox: [360, 230],
      nodes: [
        { id: "1", x: 46, y: 68 }, { id: "2", x: 128, y: 48 }, { id: "3", x: 138, y: 152 },
        { id: "4", x: 52, y: 178 }, { id: "5", x: 224, y: 66 }, { id: "6", x: 318, y: 102 },
        { id: "7", x: 272, y: 182 }
      ],
      edges: [
        ["1", "2", 3], ["2", "3", 5], ["3", "4", 2], ["1", "4", 6], ["1", "3", 7],
        ["5", "6", 4], ["6", "7", 1], ["5", "7", 8]
      ]
    },
    tie_5node: {
      id: "tie_5node",
      labelAr: "7. أوزان متساوية (5 رؤوس)",
      meta: "2 MSTs • Cost = 12",
      start: "1",
      disconnected: false,
      noteAr: "Algo9 p.18: عند تساوي الأوزان، التكلفة المثلى (12) وحيدة لكن مجموعة الحواف غير وحيدة — يمكن اختيار (3,5)=4 أو (4,5)=4.",
      viewBox: [340, 230],
      nodes: [
        { id: "1", x: 48, y: 118 }, { id: "2", x: 136, y: 48 },
        { id: "3", x: 162, y: 152 }, { id: "4", x: 286, y: 178 },
        { id: "5", x: 286, y: 62 }
      ],
      edges: [
        ["1", "2", 2], ["1", "3", 5], ["2", "3", 3], ["2", "5", 6],
        ["3", "4", 3], ["3", "5", 4], ["4", "5", 4]
      ]
    }
  };

  const COMP_COLORS = ["#f59e0b", "#2dd4bf", "#60a5fa", "#a78bfa", "#34d399", "#fb7185", "#facc15", "#38bdf8", "#f472b6"];

  const FAIL_TABS = [
    {
      id: "visited_bug",
      label: "1. خطأ visited Set",
      title: "فشل #1: استبدال Union-Find بمجموعة visited يسقط الجسور",
      code: `def broken_kruskal(vertices, edges):
    visited = set()
    chosen = []
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        if u not in visited or v not in visited:  # BUG!
            chosen.append((u, v, w))
            visited.update([u, v])
    return chosen

# On Algo9 7-node graph:
# Drops (2,3)=16 and (5,6)=25 because both endpoints were visited!
# Returns ONLY 4 edges (cost 58) instead of 6 (cost 99) -> DISCONNECTED!`,
      desc: "مجموعة visited لا تميّز هل العقدتان في نفس المكوّن أم في مكوّنَين منفصلَين! لذا ترفض خطأً حافة الجسر التي تصل شجرتين فرعيتين."
    },
    {
      id: "prim_disconn",
      label: "2. بريم على رسم منقطع",
      title: "فشل #2: بريم يعيد شجرة جزئية بصمت على رسم منقطع",
      code: `mst = naive_prim(disconnected_7node, start="1")
# Returns 3 edges: (1,2):3, (2,3):5, (3,4):2 (cost = 10)
# Component {5, 6, 7} is silently ignored!
assert len(mst) == 7 - 1  # FAIL: 3 != 6`,
      desc: "بريم يبدأ من عقدة واحدة ولا يقفز عبر الفجوات. دون فحص صريح (len(mst) == |V| - 1) يمرّ الخطأ بصمت كأنه شجرة امتداد كاملة."
    },
    {
      id: "no_dsu_cycle",
      label: "3. بلا كشف دورات",
      title: "فشل #3: إضافة أرخص الحواف دون DSU تصنع دورة",
      code: `# Kruskal sorted prefix on Algo9 7-node graph:
# (1,6)=10 ✓, (3,4)=12 ✓, (2,7)=14 ✓, (2,3)=16 ✓
# Next edge: (4,7)=18  <-- NO cycle check!
# Adds (4,7)=18 => closes cycle 4 - 3 - 2 - 7!
# Violates tree invariant: |E| = |V|-1 AND acyclic.`,
      desc: "بدون FIND-SET(u) != FIND-SET(v)، تدخل الحافة (4,7)=18 وتُغلق الدورة 4-3-2-7 بدلاً من ربط بقية الرؤوس."
    }
  ];

  const SOURCES_LIST = [
    { title: "Prim (1957) — Shortest Connection Networks", meta: "Bell System Tech. J. 36(6), pp. 1389–1401", url: "https://doi.org/10.1002/j.1538-7305.1957.tb01515.x", tag: "Original Paper" },
    { title: "Kruskal (1956) — Shortest Spanning Subtree", meta: "Proc. AMS 7(1), pp. 48–50", url: "https://doi.org/10.1090/S0002-9939-1956-0078686-7", tag: "Original Paper" },
    { title: "CLRS 4th Ed. Ch. 21 & Ch. 23 — DSU & MST", meta: "Cormen, Leiserson, Rivest & Stein (MIT Press, 2022)", url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/", tag: "Textbook" },
    { title: "NUS VisuAlgo — Minimum Spanning Tree Visualizer", meta: "Interactive Prim & Kruskal reference", url: "https://visualgo.net/en/mst", tag: "Visual Ref" },
    { title: "MIT 6.006 Introduction to Algorithms — Assignments", meta: "Spring 2020 Exam Rigor Benchmark", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/assignments/", tag: "MIT OCW" },
    { title: "Sanfoundry — 1000 DSA Questions & Answers", meta: "MCQ Rigor Benchmark (100% original questions)", url: "https://www.sanfoundry.com/1000-data-structures-algorithms-questions-answers/", tag: "Benchmark" }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) لماذا يُعدّ تحليل MST-PRIM في Section 9.pdf الشريحتَين 28–29 (T(n) = V lg V) خاطئاً لبنية Binary Min-Heap، وما التعقيد الصحيح؟",
      options: [
        { key: "a", text: "لأن الحلقة الداخلية تفحص كل مداخل التجاور 2|E| وتجري حتى |E| عملية DECREASE-KEY (كل واحدة O(lg V))، فالتعقيد الصحيح هو O((V + E) lg V) = O(E lg V)." },
        { key: "b", text: "لأن EXTRACT-MIN يستغرق O(V²) في Binary Min-Heap." },
        { key: "c", text: "التحليل صحيح تماماً ولا علاقة لعدد الحواف |E| بزمن Prim." }
      ],
      answer: "a",
      explainOk: "✓ دقيق! يتوافق ذلك مع Algo9.pdf ص 11: مع Binary Min-Heap الزمن O((V+E) lg V) = O(E lg V). (الزمن O(E + V lg V) يتحقق فقط باستخدام Fibonacci Heap.)",
      explainNo: "✗ راجع بطاقة Critical Slide Errata Inspector: الحلقة الداخلية تمرّ على Σdeg(u) = 2|E| وتجري DECREASE-KEY بزمن O(lg V) مما يعطي O(E lg V)."
    },
    {
      id: "q2",
      prompt: "2) في Algo9 Task 2 (الحواف البرتقالية MST: (1,2)=2 و(2,3)=3 و(3,4)=4 و(1,4)=7)، ما أقل قيمتين صحيحتين للقطرين x=w(1,3) وy=w(2,4) حتى تبقى الحواف البرتقالية MST؟",
      options: [
        { key: "a", text: "x = 2 و y = 3" },
        { key: "b", text: "x = 3 و y = 4" },
        { key: "c", text: "x = 5 و y = 7" }
      ],
      answer: "b",
      explainOk: "✓ ممتاز! في الدورة 1-2-3 أكبر حافة برتقالية هي 3 لذا x ≥ 3، وفي الدورة 2-3-4 أكبر حافة هي 4 لذا y ≥ 4.",
      explainNo: "✗ اختبر ذلك في Module C: لو كان x=2 أو y=3 تنخفض التكلفة إلى 8 وتنهار الحواف البرتقالية."
    },
    {
      id: "q3",
      prompt: "3) ما الفرق بين Cut Edge (Bridge) وLight Edge وSafe Edge، ولماذا تحتاج Kruskal إلى FIND-SET/UNION بدل مجموعة visited؟",
      options: [
        { key: "a", text: "Cut Edge = حافة يفصل حذفها الرسم؛ Light Edge = أرخص حافة تعبر قطعاً (S,V−S)؛ Safe Edge = حافة تُضاف بأمان دون كسر أمثلية MST. ومجموعة visited تفشل لأنها لا تميّز إن كان الرأسان في نفس المكوّن فتُسقط الجسور." },
        { key: "b", text: "الثلاثة أسماء متطابقة تماماً لنفس الحافة، ومجموعة visited تعطي نتيجة مطابقة لـ DSU." },
        { key: "c", text: "Light Edge هي أثقل حافة في الدورة، وKruskal لا تحتاج كشف دورات." }
      ],
      answer: "a",
      explainOk: "✓ إجابة شاملة ومثالية! يمكنك الآن الانتقال مباشرةً إلى الاختبار النهائي الشامل ومقياس الإتقان.",
      explainNo: "✗ راجع Module A وFigure 9.2 وFailure #1 في lab/stage9_mst/broken_demo.py."
    }
  ];

  /* ── Shared MST/DSU Helpers ──────────────────────────────────────────── */
  function eKey(u, v) { return u < v ? `${u}-${v}` : `${v}-${u}`; }

  function makeDSU(items) {
    const parent = {};
    const rank = {};
    items.forEach((v) => { parent[v] = v; rank[v] = 0; });
    function find(x) {
      let r = x;
      while (parent[r] !== r) r = parent[r];
      while (parent[x] !== r) { const nxt = parent[x]; parent[x] = r; x = nxt; }
      return r;
    }
    function union(a, b) {
      const ra = find(a); const rb = find(b);
      if (ra === rb) return false;
      if (rank[ra] < rank[rb]) parent[ra] = rb;
      else if (rank[ra] > rank[rb]) parent[rb] = ra;
      else { parent[rb] = ra; rank[ra] += 1; }
      return true;
    }
    return { parent, rank, find, union };
  }

  function buildPrimTrace(preset) {
    const verts = preset.nodes.map((n) => n.id);
    const adj = {};
    verts.forEach((v) => { adj[v] = []; });
    preset.edges.forEach(([u, v, w]) => { adj[u].push({ to: v, w }); adj[v].push({ to: u, w }); });
    const key = {}; const pi = {}; const inMST = new Set();
    verts.forEach((v) => { key[v] = Infinity; pi[v] = null; });
    key[preset.start] = 0;

    const steps = [{
      addedEdge: null, inMST: [], chosen: [], cost: 0, key: { ...key }, pi: { ...pi },
      noteAr: `البداية من الجذر ${preset.start}: key[${preset.start}] = 0 وبقية الرؤوس ∞ داخل Min-Heap.`
    }];

    const chosen = []; let totalCost = 0;
    while (inMST.size < verts.length) {
      let u = null; let best = Infinity;
      verts.forEach((v) => { if (!inMST.has(v) && key[v] < best) { best = key[v]; u = v; } });
      if (u === null) {
        steps.push({
          addedEdge: null, inMST: [...inMST], chosen: chosen.map((e) => ({ ...e })), cost: totalCost,
          key: { ...key }, pi: { ...pi }, stoppedDisconnected: true,
          noteAr: `توقف! لا توجد حافة تصل بقية الرؤوس (${inMST.size}/${verts.length} فقط). الرسم منقطع!`
        });
        break;
      }
      inMST.add(u);
      let addedEdge = null;
      if (pi[u] !== null) {
        addedEdge = { u: pi[u], v: u, w: key[u], k: eKey(pi[u], u) };
        chosen.push(addedEdge); totalCost += key[u];
      }
      adj[u].forEach(({ to, w }) => { if (!inMST.has(to) && w < key[to]) { key[to] = w; pi[to] = u; } });
      if (addedEdge) {
        steps.push({
          addedEdge, inMST: [...inMST], chosen: chosen.map((e) => ({ ...e })), cost: totalCost,
          key: { ...key }, pi: { ...pi },
          noteAr: `سُحب ${u} بأقل key=${addedEdge.w} وأُضيفت (${addedEdge.u}, ${addedEdge.v}) = ${addedEdge.w}. التكلفة = ${totalCost}.`
        });
      }
    }
    return steps;
  }

  function buildKruskalTrace(preset) {
    const verts = preset.nodes.map((n) => n.id);
    const dsu = makeDSU(verts);
    const sorted = preset.edges
      .map(([u, v, w]) => ({ u, v, w, k: eKey(u, v) }))
      .sort((a, b) => (a.w - b.w) || a.u.localeCompare(b.u) || a.v.localeCompare(b.v));

    const snap = () => {
      const roots = {};
      verts.forEach((v) => { roots[v] = dsu.find(v); });
      return { parent: { ...dsu.parent }, rank: { ...dsu.rank }, roots, components: new Set(Object.values(roots)).size };
    };

    const steps = [{
      edge: null, decision: null, chosen: [], rejected: [], cost: 0, dsu: snap(), rows: [],
      noteAr: `MAKE-SET لكل رأس (${verts.length} مكوّنات)، وفرز ${sorted.length} حافة تصاعدياً حسب الوزن.`
    }];

    const chosen = []; const rejected = []; const rows = []; let totalCost = 0;
    for (let i = 0; i < sorted.length; i += 1) {
      const e = sorted[i];
      const ru = dsu.find(e.u); const rv = dsu.find(e.v);
      let decision; let noteAr;
      if (ru !== rv) {
        dsu.union(e.u, e.v); chosen.push(e); totalCost += e.w; decision = "accept";
        noteAr = `✓ قبول (${e.u}, ${e.v}) = ${e.w}: find(${e.u})=${ru} ≠ find(${e.v})=${rv} ← UNION.`;
      } else {
        rejected.push(e); decision = "reject";
        noteAr = `✗ رفض (${e.u}, ${e.v}) = ${e.w}: كلاهما في المكوّن (${ru}) ← تكوّن دورة!`;
      }
      rows.push({ ...e, decision });
      steps.push({
        edge: e, decision, chosen: chosen.map((x) => ({ ...x })), rejected: rejected.map((x) => ({ ...x })),
        cost: totalCost, dsu: snap(), rows: rows.map((x) => ({ ...x })), noteAr
      });
      if (chosen.length === verts.length - 1) break;
    }
    return steps;
  }

  function renderGraphSvg(preset, mode, stepData) {
    const [vw, vh] = preset.viewBox;
    const nodeMap = Object.fromEntries(preset.nodes.map((n) => [n.id, n]));
    const chosenSet = new Set((stepData.chosen || []).map((e) => e.k));
    const rejectedSet = new Set((stepData.rejected || []).map((e) => e.k));
    const activeEdge = mode === "prim" ? stepData.addedEdge : stepData.edge;
    const activeKey = activeEdge ? activeEdge.k : null;

    const compColorMap = {};
    if (mode === "kruskal" && stepData.dsu) {
      [...new Set(Object.values(stepData.dsu.roots))].sort().forEach((r, idx) => {
        compColorMap[r] = COMP_COLORS[idx % COMP_COLORS.length];
      });
    }

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" direction="ltr" role="img" aria-label="${mode} graph">`;
    preset.edges.forEach(([u, v, w]) => {
      const a = nodeMap[u]; const b = nodeMap[v]; const k = eKey(u, v);
      const isChosen = chosenSet.has(k); const isRej = rejectedSet.has(k); const isAct = k === activeKey;
      let stroke = "#334155"; let sw = 2; let dash = ""; let lblFill = "#64748b";
      if (isChosen) {
        stroke = mode === "prim" ? "#f59e0b" : "#2dd4bf"; sw = isAct ? 4.8 : 3.4;
        lblFill = mode === "prim" ? "#fde68a" : "#99f6e4";
      } else if (isRej) {
        stroke = "#f43f5e"; sw = isAct ? 3.8 : 2.2; dash = 'stroke-dasharray="5 3"'; lblFill = "#fda4af";
      }
      const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2;
      svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${sw}" ${dash}/>`;
      svg += `<rect x="${mx - 10}" y="${my - 8}" width="20" height="15" rx="4" fill="#080e1a" fill-opacity="0.92"/>`;
      svg += `<text x="${mx}" y="${my + 3.5}" text-anchor="middle" fill="${lblFill}" font-family="ui-monospace,Menlo,monospace" font-size="9.5" font-weight="800">${w}</text>`;
    });

    preset.nodes.forEach((n) => {
      let fill = "#13223b"; let stroke = "#475569"; let textFill = "#cbd5e1";
      if (mode === "prim" && (stepData.inMST || []).includes(n.id)) {
        fill = "#2c1d09"; stroke = "#f59e0b"; textFill = "#fef3c7";
      } else if (mode === "kruskal" && stepData.dsu) {
        stroke = compColorMap[stepData.dsu.roots[n.id]] || "#2dd4bf"; textFill = "#f8fafc";
      }
      svg += `<circle cx="${n.x}" cy="${n.y}" r="13.5" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>`;
      svg += `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="${textFill}" font-family="ui-monospace,Menlo,monospace" font-size="10.5" font-weight="800">${n.id}</text>`;
    });
    svg += `</svg>`;
    return svg;
  }

  /* ── Module C: Task 2 (x, y) Interactive Square Lab ──────────────────── */
  function solveTask2(x, y) {
    const verts = ["1", "2", "3", "4"];
    const edges = [
      { u: "1", v: "2", w: 2, k: "1-2", orange: true },
      { u: "2", v: "3", w: 3, k: "2-3", orange: true },
      { u: "3", v: "4", w: 4, k: "3-4", orange: true },
      { u: "1", v: "4", w: 7, k: "1-4", orange: false },
      { u: "1", v: "3", w: x, k: "1-3", orange: false },
      { u: "2", v: "4", w: y, k: "2-4", orange: false }
    ].sort((a, b) => (a.w - b.w) || (a.orange === b.orange ? 0 : (a.orange ? -1 : 1)));
    const dsu = makeDSU(verts);
    const chosen = [];
    for (const e of edges) { if (dsu.union(e.u, e.v)) { chosen.push(e); if (chosen.length === 3) break; } }
    const cost = chosen.reduce((s, e) => s + e.w, 0);
    return { chosen, cost, orangeKept: cost === 9 };
  }

  function renderTask2Svg(x, y, res) {
    const chosenSet = new Set(res.chosen.map((e) => e.k));
    const pts = { "1": [82, 46], "2": [258, 46], "3": [258, 174], "4": [82, 174] };
    const edges = [
      ["1", "2", 2, "1-2", 170, 32], ["2", "3", 3, "2-3", 276, 112], ["3", "4", 4, "3-4", 170, 192],
      ["1", "4", 7, "1-4", 64, 112], ["1", "3", `x=${x}`, "1-3", 132, 86], ["2", "4", `y=${y}`, "2-4", 208, 86]
    ];
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 220" direction="ltr" role="img" aria-label="Task 2 Cycle Property Lab">`;
    edges.forEach(([u, v, lbl, k, lx, ly]) => {
      const [x1, y1] = pts[u]; const [x2, y2] = pts[v];
      const inMst = chosenSet.has(k); const isDiag = k === "1-3" || k === "2-4";
      const stroke = inMst ? (isDiag ? "#f43f5e" : "#f59e0b") : "#334155";
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${inMst ? 4 : 2}" ${inMst ? "" : 'stroke-dasharray="5 3"'}/>`;
      svg += `<rect x="${lx - 18}" y="${ly - 10}" width="36" height="17" rx="4" fill="#080e1a" stroke="${inMst && isDiag ? "#f43f5e" : "#25344f"}"/>`;
      svg += `<text x="${lx}" y="${ly + 2.5}" text-anchor="middle" fill="${inMst ? (isDiag ? "#fda4af" : "#fbbf24") : "#94a3b8"}" font-family="ui-monospace,Menlo,monospace" font-size="10.5" font-weight="800">${lbl}</text>`;
    });
    Object.entries(pts).forEach(([id, [cx, cy]]) => {
      svg += `<circle cx="${cx}" cy="${cy}" r="15" fill="#13223b" stroke="#f59e0b" stroke-width="2.2"/>`;
      svg += `<text x="${cx}" y="${cy + 4.5}" text-anchor="middle" fill="#fef3c7" font-family="ui-monospace,Menlo,monospace" font-size="12" font-weight="800">${id}</text>`;
    });
    svg += `</svg>`;
    return svg;
  }

  /* ── Main Render ──────────────────────────────────────────────────────── */
  function renderStage9(container, app) {
    const wfHtml = app.renderWorkingVsFailing({
      idPrefix: "s9-wf",
      workingTitle: "Kruskal بـ DSU (Path Compression + Union by Rank) & Prim مع فحص الاتصال",
      workingCode: `class DSU:
    def find(self, x):  # Path compression
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a, b):  # Union by rank
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.rank[ra] < self.rank[rb]: self.parent[ra] = rb
        elif self.rank[ra] > self.rank[rb]: self.parent[rb] = ra
        else:
            self.parent[rb] = ra
            self.rank[ra] += 1
        return True

# Prim connectivity guard:
if len(mst) != len(vertices) - 1:
    raise DisconnectedGraphError("Graph is disconnected!")`,
      workingDesc: "تضمن DSU كشف الدورات بوقت شبه ثابت O(α(V))، مع زمن كلي O(E log E) لكروسكال وO(E log V) لبريم بـ Binary Min-Heap.",
      failTabs: FAIL_TABS
    });

    container.innerHTML = `
      <div class="s9-root">
        <header class="card hero-card">
          <div class="eyebrow-row">
            <span class="eyebrow-tag" dir="ltr">STAGE 9 / 9 • ALGO9_MST_PRIM_KRUSKAL.PDF + SECTION 9.PDF (SLIDES 1–53)</span>
            <span class="eyebrow-tag" dir="ltr" style="color:var(--accent-secondary)">PRIM (1957) • KRUSKAL (1956) • CLRS CH. 21/23</span>
          </div>
          <h1 class="stage-title">الأشجار، أشجار الامتداد، نظرية القطع (<span class="ltr-inline">Cut/Safe-Edge</span>)، وبريم وكروسكال</h1>
          <p class="stage-lead">
            في رسم بياني متصل وموزون، تختار <strong>شجرة الامتداد الصغرى</strong> (<span class="ltr-inline">MST</span>) بالضبط
            <span class="ltr-inline">|V| − 1</span> حافة بلا دورات وبأقل تكلفة كلية. نستعرض هنا مصطلحات الشجرة،
            <strong>القطع والـ Light/Safe Edge</strong>، ثم سباقاً حيّاً بين <strong>Prim</strong> و<strong>Kruskal</strong> على <strong>7 رسوم موثقة</strong>.
          </p>
          <div class="hero-metrics">
            <div class="metric-chip"><span class="metric-label">Algo9 (7 رؤوس)</span><span class="metric-val" dir="ltr">MST = 99</span></div>
            <div class="metric-chip"><span class="metric-label">Sec 9 ({A..H} / {a..e})</span><span class="metric-val" dir="ltr">46 / 15</span></div>
            <div class="metric-chip"><span class="metric-label">Prim (Binary Heap)</span><span class="metric-val" dir="ltr">O(E lg V)</span></div>
            <div class="metric-chip"><span class="metric-label">Kruskal (DSU)</span><span class="metric-val" dir="ltr">O(E lg E)</span></div>
          </div>
        </header>

        <!-- Source Figures (Section 9.pdf + Algo9.pdf) -->
        <section class="card">
          <h2 class="section-title">الرسوم المرجعية الموثّقة (<span class="ltr-inline">Section 9.pdf &amp; Algo9_MST_Prim_Kruskal.pdf</span>)</h2>
          <div class="figures-stack">
            ${app.renderFigure("assets/stage9/fig9_1_tree_and_spanning_properties.svg", "Figure 9.1 Tree Terminology and Spanning Properties", "Figure 9.1 — Tree Terminology, Spanning Tree Properties & Minimum Cost Comparison (Sources: Section 9.pdf, pp. 3, 8–10; Algo9_MST_Prim_Kruskal.pdf, pp. 3–5).")}
            ${app.renderFigure("assets/stage9/fig9_2_cut_safe_light_and_generic_mst.svg", "Figure 9.2 Cut Cross Light Safe Edge and GENERIC-MST", "Figure 9.2 — Cut Edge, Cross Edge, Light Edge, Safe Edge & GENERIC-MST (Source: Section 9.pdf, pp. 14–18, 39).")}
            ${app.renderFigure("assets/stage9/fig9_3_prim_vs_kruskal_benchmarks.svg", "Figure 9.3 Worked Prim and Kruskal Benchmarks", "Figure 9.3 — Worked Prim & Kruskal Benchmarks: 7-Node (99), 8-Node A–H (46) & 6-Node A–F (10) (Sources: Algo9_MST_Prim_Kruskal.pdf, pp. 10, 15; Section 9.pdf, pp. 30–36, 43–48).")}
            ${app.renderFigure("assets/stage9/fig9_4_edge_cases_clrs_and_xy.svg", "Figure 9.4 MST Edge Cases CLRS 9-Node and Unknown Weights", "Figure 9.4 — MST Edge Cases, CLRS 9-Node Graph (Cost 37) & Cycle-Property Unknown Weights x, y (Sources: Algo9_MST_Prim_Kruskal.pdf, pp. 17–21; Section 9.pdf, pp. 13, 37).")}
          </div>
        </section>

        <!-- Amber Critical Slide Errata Inspector -->
        <section class="s9-errata-card" aria-labelledby="s9-errata-title">
          <span class="s9-errata-badge">⚠ CRITICAL SLIDE ERRATA INSPECTOR • SECTION 9.PDF PP. 28–29 &amp; ALGO9 P. 4</span>
          <h2 id="s9-errata-title" class="card-title" style="margin:0;">تنبيه تدقيق حرج: خطأ تعقيد <code class="ltr-inline">MST-PRIM</code> في <code class="ltr-inline">Section 9.pdf</code> الشريحتَين 28–29</h2>
          <div class="s9-errata-grid">
            <div class="s9-errata-box wrong">
              <strong style="color:var(--danger);">✗ ما كُتب خطأً في الشريحتَين 28–29:</strong><br/>
              كتب السلايد للحلقة الداخلية <code class="ltr-inline">O(V)</code> وللتحديث <code class="ltr-inline">V lg V</code>، ثم خلص إلى:<br/>
              <code class="ltr-inline" style="font-weight:800;color:var(--danger);">T(n) = V lg V</code>
            </div>
            <div class="s9-errata-box right">
              <strong style="color:var(--success);">✓ التحليل الصحيح لـ Binary Min-Heap (مطابق لـ Algo9 p. 11):</strong><br/>
              الحلقة الداخلية تمرّ على مجموع درجات الرؤوس <code class="ltr-inline">Σ deg(u) = 2|E|</code> وتُجري حتى <code class="ltr-inline">|E|</code> عملية <code class="ltr-inline">DECREASE-KEY</code> (<code class="ltr-inline">O(lg V)</code> لكل واحدة):<br/>
              <code class="ltr-inline" style="font-weight:800;color:var(--success);">T(V, E) = O((V + E) lg V) = O(E lg V)</code>
            </div>
          </div>
          <p class="card-desc" style="margin:0;color:var(--text-primary);font-size:0.86rem;">
            ملاحظة إضافية: إذا استُخدمت بنية <span class="ltr-inline">Fibonacci Heap</span> يصبح الزمن <span class="ltr-inline">O(E + V lg V)</span>،
            أما في <span class="ltr-inline">Algo9.pdf p. 4</span> فالعدد الدقيق لأشجار <span class="ltr-inline">C₆ + chord(1,4)</span> هو <strong>15</strong> (وليس 19، وفق نظرية <span class="ltr-inline">Matrix-Tree</span>).
          </p>
          <div class="s9-typo-list">
            <span class="s9-typo-pill">Typo p.14: "Cute edge" → Cut edge (Bridge)</span>
            <span class="s9-typo-pill">Typo p.19/26: "Prime algorithm" → Prim's algorithm</span>
            <span class="s9-typo-pill">Algo9 p.4: C(7,5)−2 = 19 → 15 trees</span>
          </div>
        </section>

        <!-- Module A: Interactive Tree Terminology & Cut/Safe-Edge Inspector -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MODULE A • INTERACTIVE TREE TERMINOLOGY &amp; CUT / SAFE-EDGE INSPECTOR</span>
          <h2 class="section-title">فاحص مصطلحات الشجرة والقطع (<span class="ltr-inline">Cut (S, V−S) &amp; Light Edge</span>)</h2>
          <div class="s9-mod-a-grid">
            <!-- Tree Terminology -->
            <div class="s9-inspector-box">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>1. انقر أي عقدة على الشجرة (<span class="ltr-inline">Section 9 p. 3</span>)</strong>
                <span id="s9-tree-role" class="s9-cost-pill">Selected: D</span>
              </div>
              <div id="s9-tree-svg" class="s9-canvas-box"></div>
              <div id="s9-tree-info" class="s9-term-grid"></div>
            </div>

            <!-- Cut / Safe Edge -->
            <div class="s9-inspector-box">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>2. بدّل عضوية العقد في المجموعة <span class="ltr-inline">S</span></strong>
                <span class="s9-cost-pill" style="color:#2dd4bf;">Light = Safe Edge</span>
              </div>
              <div class="s9-cut-chips" id="s9-cut-chips"></div>
              <div id="s9-cut-svg" class="s9-canvas-box"></div>
              <div id="s9-cut-summary" class="s9-status-line"></div>
            </div>
          </div>
        </section>

        <!-- Module B: Side-by-Side Prim vs Kruskal Race & DSU Visualizer (7 Presets) -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MODULE B • SIDE-BY-SIDE PRIM VS. KRUSKAL RACE &amp; DSU VISUALIZER (7 PRESETS)</span>
          <h2 class="section-title">سباق <span class="ltr-inline">Prim</span> ضد <span class="ltr-inline">Kruskal</span> حيّاً خطوةً بخطوة</h2>
          <p class="card-desc" id="s9-preset-note"></p>

          <div class="s9-preset-grid" id="s9-preset-grid">
            ${Object.values(PRESETS).map((p, idx) => `
              <button type="button" class="s9-preset-btn${idx === 0 ? " is-active" : ""}" data-s9-preset="${p.id}">
                <strong>${p.labelAr}</strong>
                <small>${p.meta}</small>
              </button>
            `).join("")}
          </div>

          <div class="s9-controls">
            <button type="button" id="s9-reset" class="btn btn-secondary btn-compact">إعادة</button>
            <button type="button" id="s9-prev" class="btn btn-secondary btn-compact">السابق</button>
            <button type="button" id="s9-play" class="btn btn-primary btn-compact">تشغيل</button>
            <button type="button" id="s9-next" class="btn btn-secondary btn-compact">التالي</button>
            <button type="button" id="s9-end" class="btn btn-secondary btn-compact">النهاية</button>
            <span id="s9-step-label" class="ltr-inline" style="margin-inline-start:auto;font-family:var(--font-mono);font-size:0.84rem;color:var(--accent-primary);font-weight:800;">Step 0 / 0</span>
          </div>

          <div class="s9-race-grid">
            <article class="s9-algo-panel is-prim">
              <div class="s9-algo-head">
                <strong>Prim's Algorithm (Single Tree)</strong>
                <span id="s9-prim-cost" class="s9-cost-pill">Cost = 0</span>
              </div>
              <div id="s9-prim-svg" class="s9-canvas-box"></div>
              <div id="s9-prim-note" class="s9-status-line"></div>
              <div class="s9-table-wrap">
                <table class="s9-mini-table">
                  <thead><tr><th>v</th><th>in MST?</th><th>key[v]</th><th>π[v]</th></tr></thead>
                  <tbody id="s9-prim-tbody"></tbody>
                </table>
              </div>
            </article>

            <article class="s9-algo-panel is-kruskal">
              <div class="s9-algo-head">
                <strong>Kruskal's Algorithm (DSU Forest)</strong>
                <span id="s9-kruskal-cost" class="s9-cost-pill">Cost = 0</span>
              </div>
              <div id="s9-kruskal-svg" class="s9-canvas-box"></div>
              <div id="s9-kruskal-note" class="s9-status-line"></div>
              <div>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:5px;display:flex;justify-content:space-between;">
                  <span>حالة <span class="ltr-inline">MAKE-SET / FIND-SET / UNION</span></span>
                  <span id="s9-dsu-comps" class="ltr-inline" style="font-family:var(--font-mono);color:var(--accent-secondary);font-weight:700;">components: 0</span>
                </div>
                <div id="s9-dsu-chips" class="s9-dsu-chips"></div>
              </div>
              <div class="s9-table-wrap">
                <table class="s9-mini-table">
                  <thead><tr><th>#</th><th>Edge</th><th>W</th><th>Decision</th></tr></thead>
                  <tbody id="s9-kruskal-tbody"></tbody>
                </table>
              </div>
            </article>
          </div>
        </section>

        <!-- Module C: Cycle-Property Unknown Weights x, y -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MODULE C • INTERACTIVE CYCLE-PROPERTY WEIGHT LAB (ALGO9 TASK 2)</span>
          <h2 class="section-title">مختبر خاصية الدورة (<span class="ltr-inline">x = w(1,3), y = w(2,4)</span>)</h2>
          <p class="card-desc">
            حرّك منزلقَي الوزن المجهول <strong>x</strong> و<strong>y</strong> وشاهد إعادة حساب <span class="ltr-inline">Kruskal</span> الفورية:
            لماذا تنهار الحواف البرتقالية <span class="ltr-inline">{2, 3, 4}</span> لحظة نزول <code>x &lt; 3</code> أو <code>y &lt; 4</code>؟
          </p>
          <div class="s9-xy-grid">
            <div id="s9-xy-svg" class="s9-canvas-box"></div>
            <div class="s9-slider-box">
              <div class="s9-slider-row">
                <label for="s9-x-slider"><span>وزن القطر <span class="ltr-inline">x = w(1, 3)</span></span><span id="s9-x-val" class="ltr-inline" style="font-family:var(--font-mono);color:var(--accent-primary);">3</span></label>
                <input id="s9-x-slider" type="range" min="1" max="9" value="3" />
              </div>
              <div class="s9-slider-row">
                <label for="s9-y-slider"><span>وزن القطر <span class="ltr-inline">y = w(2, 4)</span></span><span id="s9-y-val" class="ltr-inline" style="font-family:var(--font-mono);color:var(--accent-secondary);">4</span></label>
                <input id="s9-y-slider" type="range" min="1" max="9" value="4" />
              </div>
              <div id="s9-xy-verdict" class="s9-verdict is-ok"></div>
              <div style="font-family:var(--font-mono);font-size:0.8rem;color:var(--text-muted);direction:ltr;text-align:left;" id="s9-xy-edges"></div>
            </div>
          </div>
        </section>

        <!-- Working vs Failing -->
        <section class="card">
          <h2 class="section-title">المقارنة المباشرة: الصحيح مقابل الأعطال الحتمية (<span class="ltr-inline">Working vs. Failing</span>)</h2>
          ${wfHtml}
        </section>

        <!-- Docker Lab Bridge -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • STAGE9_MST/ + UNIFIED RUNNER</span>
          <h2 class="section-title">التجربة العملية الحقيقية في <span class="ltr-inline">Docker / Python 3</span></h2>
          <div class="lab-command-list">
            <div class="lab-cmd-item">
              <div class="lab-cmd-top"><strong>1. إثبات 3 أعطال حتمية (visited bug + disconnected Prim + O(N) DSU)</strong><span class="pill-bad" dir="ltr">exit 1</span></div>
              <pre class="code-block"><code>python3 lab/stage9_mst/broken_demo.py</code></pre>
              <div><button type="button" class="btn btn-secondary btn-compact" data-copy-cmd="python3 lab/stage9_mst/broken_demo.py">نسخ الأمر</button></div>
            </div>
            <div class="lab-cmd-item">
              <div class="lab-cmd-top"><strong>2. تشغيل الحل الموثق (99 / 37 / 46 / 15 / 10 / MSF=15 / 12 / x=3,y=4)</strong><span class="pill-good" dir="ltr">exit 0</span></div>
              <pre class="code-block"><code>python3 lab/stage9_mst/fixed_demo.py</code></pre>
              <div><button type="button" class="btn btn-secondary btn-compact" data-copy-cmd="python3 lab/stage9_mst/fixed_demo.py">نسخ الأمر</button></div>
            </div>
            <div class="lab-cmd-item">
              <div class="lab-cmd-top"><strong>3. تشغيل التحقق الشامل لجميع المراحل 1–9 داخل حاوية 128MB</strong><span class="pill-good" dir="ltr">9/9 PASS</span></div>
              <pre class="code-block"><code>./lab/run_all.sh</code></pre>
              <div><button type="button" class="btn btn-secondary btn-compact" data-copy-cmd="./lab/run_all.sh">نسخ الأمر</button></div>
            </div>
          </div>
        </section>

        <!-- Sources -->
        <section class="card">
          <h2 class="section-title">المصادر العلمية الموثّقة للمرحلة 9</h2>
          <div class="s9-source-grid">
            ${SOURCES_LIST.map((s) => `
              <div class="s8-source-card">
                <span class="source-badge peer" style="width:fit-content;">${s.tag}</span>
                <strong dir="ltr" style="text-align:left;font-size:0.86rem;">${s.title}</strong>
                <span style="font-size:0.78rem;color:var(--text-muted);" dir="ltr">${s.meta}</span>
                <a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.url}</a>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- Micro-Check Gate -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • UNLOCKS CAPSTONE FINAL EXAM</span>
          <h2 class="section-title">اختبار التحقق السريع لفتح الاختبار النهائي الشامل</h2>
          <div id="s9-micro-check"></div>
        </section>
      </div>
    `;

    /* Bind Module A1: Tree Terminology Inspector */
    const treeSvgEl = container.querySelector("#s9-tree-svg");
    const treeInfoEl = container.querySelector("#s9-tree-info");
    const treeRoleEl = container.querySelector("#s9-tree-role");

    function updateTree(selectedId) {
      const n = TREE_MAP[selectedId];
      const anc = getAncestors(selectedId);
      const desc = getDescendants(selectedId);
      const sib = getSiblings(selectedId);
      const kind = !n.parent ? "Root (Internal)" : (n.children.length ? "Internal Node" : "Leaf / External");
      treeRoleEl.textContent = `${selectedId} • ${kind} • Level ${n.level}`;
      treeSvgEl.innerHTML = renderTreeInspectorSvg(selectedId);
      treeInfoEl.innerHTML = `
        <div class="s9-term-card"><strong>Parent</strong><span class="ltr-inline">${n.parent || "∅ (Root)"}</span></div>
        <div class="s9-term-card"><strong>Children</strong><span class="ltr-inline">${n.children.length ? n.children.join(", ") : "∅ (Leaf)"}</span></div>
        <div class="s9-term-card"><strong>Siblings</strong><span class="ltr-inline">${sib.length ? sib.join(", ") : "∅"}</span></div>
        <div class="s9-term-card"><strong>Ancestors</strong><span class="ltr-inline">${anc.length ? anc.join(" → ") : "∅"}</span></div>
        <div class="s9-term-card"><strong>Descendants</strong><span class="ltr-inline">${desc.length ? desc.join(", ") : "∅"}</span></div>
        <div class="s9-term-card"><strong>Subtree Size</strong><span class="ltr-inline">${desc.length + 1} nodes ({${[selectedId, ...desc].join(",")}})</span></div>
      `;
      treeSvgEl.querySelectorAll("[data-tree-id]").forEach((g) => {
        g.addEventListener("click", () => updateTree(g.dataset.treeId));
      });
    }
    updateTree("D");

    /* Bind Module A2: Cut (S, V-S) & Safe/Light Edge Toggle */
    const setS = new Set(["a", "b", "h"]);
    const cutChipsEl = container.querySelector("#s9-cut-chips");
    const cutSvgEl = container.querySelector("#s9-cut-svg");
    const cutSummaryEl = container.querySelector("#s9-cut-summary");

    function updateCut() {
      cutChipsEl.innerHTML = CUT_GRAPH.nodes.map((n) => `
        <button type="button" class="s9-cut-chip${setS.has(n.id) ? " is-in-s" : ""}" data-toggle-s="${n.id}">
          ${n.id} ∈ ${setS.has(n.id) ? "S" : "V−S"}
        </button>
      `).join("");
      const res = renderCutSvg(setS);
      cutSvgEl.innerHTML = res.svg;
      if (setS.size === 0 || setS.size === CUT_GRAPH.nodes.length) {
        cutSummaryEl.textContent = "اختر عقدة واحدة على الأقل داخل S وأخرى خارجها (V−S) لتشكيل قطع غير تافه.";
      } else {
        const crossTxt = res.cross.map(([u, v, w]) => `(${u},${v}):${w}`).join(" , ");
        const lightTxt = res.lights.map(([u, v, w]) => `(${u},${v})=${w}`).join(" أو ");
        cutSummaryEl.innerHTML = `<strong>Cross Edges (${res.cross.length}):</strong> <span class="ltr-inline">${crossTxt}</span><br/><strong style="color:var(--accent-secondary);">Light / Safe Edge:</strong> <span class="ltr-inline">${lightTxt}</span> — مضمونة داخل MST وفق نظرية القطع.`;
      }
      cutChipsEl.querySelectorAll("[data-toggle-s]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.toggleS;
          if (setS.has(id)) setS.delete(id); else setS.add(id);
          updateCut();
        });
      });
      cutSvgEl.querySelectorAll("[data-cut-node]").forEach((g) => {
        g.addEventListener("click", () => {
          const id = g.dataset.cutNode;
          if (setS.has(id)) setS.delete(id); else setS.add(id);
          updateCut();
        });
      });
    }
    updateCut();

    /* Bind Working vs Failing & Copy Buttons */
    app.bindWorkingVsFailing(container, "s9-wf", FAIL_TABS);
    container.querySelectorAll("[data-copy-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.copyCmd));
    });

    /* Bind Module B: Race Visualizer */
    let activePresetId = "algo9_7node";
    let primTrace = []; let kruskalTrace = []; let stepIdx = 0; let maxStep = 0; let timer = null;

    const notePresetEl = container.querySelector("#s9-preset-note");
    const stepLbl = container.querySelector("#s9-step-label");
    const primSvgEl = container.querySelector("#s9-prim-svg");
    const primCostEl = container.querySelector("#s9-prim-cost");
    const primNoteEl = container.querySelector("#s9-prim-note");
    const primTbody = container.querySelector("#s9-prim-tbody");
    const kruskalSvgEl = container.querySelector("#s9-kruskal-svg");
    const kruskalCostEl = container.querySelector("#s9-kruskal-cost");
    const kruskalNoteEl = container.querySelector("#s9-kruskal-note");
    const kruskalTbody = container.querySelector("#s9-kruskal-tbody");
    const dsuCompsEl = container.querySelector("#s9-dsu-comps");
    const dsuChipsEl = container.querySelector("#s9-dsu-chips");
    const playBtn = container.querySelector("#s9-play");

    function stopPlay() {
      if (timer) { window.clearInterval(timer); timer = null; }
      if (playBtn) playBtn.textContent = "تشغيل";
    }

    function renderRaceStep() {
      const preset = PRESETS[activePresetId];
      const pStep = primTrace[Math.min(stepIdx, primTrace.length - 1)];
      const kStep = kruskalTrace[Math.min(stepIdx, kruskalTrace.length - 1)];

      stepLbl.textContent = `Step ${stepIdx} / ${maxStep}`;
      notePresetEl.textContent = preset.noteAr;

      primSvgEl.innerHTML = renderGraphSvg(preset, "prim", pStep);
      primCostEl.textContent = `Cost = ${pStep.cost} (${pStep.chosen.length} edges)`;
      primNoteEl.textContent = pStep.noteAr;
      primNoteEl.classList.toggle("is-reject", Boolean(pStep.stoppedDisconnected));
      primTbody.innerHTML = preset.nodes.map((n) => {
        const inM = pStep.inMST.includes(n.id);
        const kVal = pStep.key[n.id] === Infinity ? "∞" : pStep.key[n.id];
        return `<tr class="${inM ? "is-ok" : ""}"><td>${n.id}</td><td>${inM ? "✓" : "Q"}</td><td>${kVal}</td><td>${pStep.pi[n.id] || "—"}</td></tr>`;
      }).join("");

      kruskalSvgEl.innerHTML = renderGraphSvg(preset, "kruskal", kStep);
      kruskalCostEl.textContent = `Cost = ${kStep.cost} (${kStep.chosen.length} edges)`;
      kruskalNoteEl.textContent = kStep.noteAr;
      kruskalNoteEl.classList.toggle("is-reject", kStep.decision === "reject");
      dsuCompsEl.textContent = `components: ${kStep.dsu.components}`;
      dsuChipsEl.innerHTML = preset.nodes.map((n) => `<span class="s9-dsu-chip">${n.id}:p=${kStep.dsu.parent[n.id]},r=${kStep.dsu.rank[n.id]}</span>`).join("");
      kruskalTbody.innerHTML = kStep.rows.length === 0
        ? `<tr><td colspan="4" style="color:#94a3b8;text-align:center;">اضغط (التالي) أو (تشغيل) لفحص الحواف المرتّبة</td></tr>`
        : kStep.rows.map((r, i) => `
          <tr class="${r.decision === "accept" ? "is-ok" : "is-reject"}${i === kStep.rows.length - 1 ? " is-cur" : ""}">
            <td>${i + 1}</td><td>(${r.u},${r.v})</td><td>${r.w}</td><td>${r.decision === "accept" ? "✓ include" : "✗ cycle"}</td>
          </tr>
        `).join("");
    }

    function loadPreset(id) {
      stopPlay();
      activePresetId = id;
      const preset = PRESETS[id];
      primTrace = buildPrimTrace(preset);
      kruskalTrace = buildKruskalTrace(preset);
      maxStep = Math.max(primTrace.length - 1, kruskalTrace.length - 1);
      stepIdx = 0;
      container.querySelectorAll("[data-s9-preset]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.s9Preset === id);
      });
      renderRaceStep();
    }

    container.querySelectorAll("[data-s9-preset]").forEach((btn) => btn.addEventListener("click", () => loadPreset(btn.dataset.s9Preset)));
    container.querySelector("#s9-reset").addEventListener("click", () => { stopPlay(); stepIdx = 0; renderRaceStep(); });
    container.querySelector("#s9-prev").addEventListener("click", () => { stopPlay(); stepIdx = Math.max(0, stepIdx - 1); renderRaceStep(); });
    container.querySelector("#s9-next").addEventListener("click", () => { stopPlay(); stepIdx = Math.min(maxStep, stepIdx + 1); renderRaceStep(); });
    container.querySelector("#s9-end").addEventListener("click", () => { stopPlay(); stepIdx = maxStep; renderRaceStep(); });
    playBtn.addEventListener("click", () => {
      if (timer) { stopPlay(); return; }
      if (stepIdx >= maxStep) stepIdx = 0;
      playBtn.textContent = "إيقاف";
      timer = window.setInterval(() => {
        if (stepIdx < maxStep) { stepIdx += 1; renderRaceStep(); } else { stopPlay(); }
      }, 950);
    });
    loadPreset("algo9_7node");

    /* Bind Module C: Task 2 (x, y) Sliders */
    const xSlider = container.querySelector("#s9-x-slider");
    const ySlider = container.querySelector("#s9-y-slider");
    const xVal = container.querySelector("#s9-x-val");
    const yVal = container.querySelector("#s9-y-val");
    const xySvg = container.querySelector("#s9-xy-svg");
    const xyVerdict = container.querySelector("#s9-xy-verdict");
    const xyEdges = container.querySelector("#s9-xy-edges");

    function updateXY() {
      const x = Number(xSlider.value); const y = Number(ySlider.value);
      xVal.textContent = String(x); yVal.textContent = String(y);
      const res = solveTask2(x, y);
      xySvg.innerHTML = renderTask2Svg(x, y, res);
      xyEdges.textContent = `Kruskal MST = { ${res.chosen.map((e) => `(${e.u},${e.v}):${e.w}`).join(", ")} }  •  Total = ${res.cost}`;
      if (res.orangeKept) {
        xyVerdict.className = "s9-verdict is-ok";
        xyVerdict.textContent = `✓ التكلفة المثلى لا تزال 9 — الحواف البرتقالية {2, 3, 4} تبقى MST صالحة! (الشرط: x ≥ 3 و y ≥ 4)`;
      } else {
        const why = x < 3 && y < 4 ? `x=${x} < 3 و y=${y} < 4` : (x < 3 ? `x=${x} < 3` : `y=${y} < 4`);
        xyVerdict.className = "s9-verdict is-bad";
        xyVerdict.textContent = `✗ انكسرت الحواف البرتقالية! لأن (${why}) دخل القطر الأرخص وهبطت التكلفة إلى ${res.cost} (< 9).`;
      }
    }
    xSlider.addEventListener("input", updateXY);
    ySlider.addEventListener("input", updateXY);
    updateXY();

    /* Micro-Check Gate */
    app.renderMicroCheck(container.querySelector("#s9-micro-check"), "stage-9", MICRO_CHECK, {
      passLabel: "ممتاز! تم فتح الاختبار النهائي الشامل ومقياس الإتقان.",
      nextStageId: "stage-exam",
      nextLabel: "الانتقال إلى الاختبار النهائي ★"
    });
  }

  if (window.LabApp) {
    window.LabApp.registerStage("stage-9", { render: renderStage9 });
  }
})();
