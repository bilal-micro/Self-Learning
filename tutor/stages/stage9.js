/* ============================================================================
   Stage 9: Spanning Trees, MST (Prim & Kruskal) & Disjoint-Set Union (DSU)
   Sources: Algo9_MST_Prim_Kruskal.pdf, Prim (1957), Kruskal (1956), CLRS Ch. 21/23
   Registers into window.LabApp as 'stage-9' without mutating Stages 1–8
   ============================================================================ */
(function () {
  "use strict";

  const PRESETS = {
    algo9_7node: {
      id: "algo9_7node",
      labelAr: "1. رسم 7 رؤوس (Algo9)",
      meta: "MST = 99 • 6 edges",
      start: "1",
      disconnected: false,
      noteAr: "نفس الرسم القياسي في الشرائح 7–15: يرفض كروسكال الحافتين (4,7)=18 و(5,7)=24 لتجنب الدورات، بينما يبني كلاهما شجرة واحدة بتكلفة 99.",
      viewBox: [340, 250],
      nodes: [
        { id: "1", x: 162, y: 34 },
        { id: "2", x: 244, y: 74 },
        { id: "3", x: 280, y: 152 },
        { id: "4", x: 204, y: 218 },
        { id: "5", x: 102, y: 190 },
        { id: "6", x: 64, y: 108 },
        { id: "7", x: 170, y: 122 }
      ],
      edges: [
        ["1", "2", 28], ["1", "6", 10], ["6", "5", 25],
        ["5", "4", 22], ["5", "7", 24], ["4", "7", 18],
        ["4", "3", 12], ["3", "2", 16], ["2", "7", 14]
      ]
    },
    clrs_9node: {
      id: "clrs_9node",
      labelAr: "2. رسم CLRS (9 رؤوس)",
      meta: "{a..i} • MST = 37",
      start: "a",
      disconnected: false,
      noteAr: "مثال CLRS الكلاسيكي (الشرائح 19–20): لاحظ التعادل عند الوزن 8 بين (b,c) و(a,h)؛ كلتا الشجرتين تعطي التكلفة المثلى الوحيدة 37.",
      viewBox: [380, 240],
      nodes: [
        { id: "a", x: 34, y: 120 },
        { id: "b", x: 104, y: 52 },
        { id: "h", x: 104, y: 188 },
        { id: "c", x: 190, y: 52 },
        { id: "i", x: 152, y: 120 },
        { id: "g", x: 190, y: 188 },
        { id: "d", x: 276, y: 52 },
        { id: "f", x: 276, y: 188 },
        { id: "e", x: 346, y: 120 }
      ],
      edges: [
        ["a", "b", 4], ["a", "h", 8], ["b", "c", 8], ["b", "h", 11],
        ["c", "d", 7], ["c", "i", 2], ["c", "f", 4], ["d", "e", 9],
        ["d", "f", 14], ["e", "f", 10], ["f", "g", 2], ["g", "h", 1],
        ["g", "i", 6], ["h", "i", 7]
      ]
    },
    disconnected_7node: {
      id: "disconnected_7node",
      labelAr: "3. رسم منقطع (7 رؤوس)",
      meta: "Prim=3 • MSF=5 (15)",
      start: "1",
      disconnected: true,
      noteAr: "الشريحة 17: لا توجد شجرة امتداد للرسم المنقطع! يغطي بريم مكوّن الرأس 1 فقط (3 حواف، تكلفة 10)، بينما يبني كروسكال غابة امتداد صغرى (MSF: 5 حواف، تكلفة 15).",
      viewBox: [360, 230],
      nodes: [
        { id: "1", x: 46, y: 68 },
        { id: "2", x: 128, y: 48 },
        { id: "3", x: 138, y: 152 },
        { id: "4", x: 52, y: 178 },
        { id: "5", x: 224, y: 66 },
        { id: "6", x: 318, y: 102 },
        { id: "7", x: 272, y: 182 }
      ],
      edges: [
        ["1", "2", 3], ["2", "3", 5], ["3", "4", 2],
        ["1", "4", 6], ["1", "3", 7],
        ["5", "6", 4], ["6", "7", 1], ["5", "7", 8]
      ]
    },
    tie_5node: {
      id: "tie_5node",
      labelAr: "4. أوزان متساوية (5 رؤوس)",
      meta: "2 MSTs • Cost = 12",
      start: "1",
      disconnected: false,
      noteAr: "الشريحة 18: عند تساوي الأوزان، التكلفة المثلى (12) وحيدة دائماً لكن مجموعة الحواف ليست وحيدة — يمكن اختيار (4,5)=4 أو (3,5)=4.",
      viewBox: [340, 230],
      nodes: [
        { id: "1", x: 48, y: 118 },
        { id: "2", x: 136, y: 48 },
        { id: "3", x: 162, y: 152 },
        { id: "4", x: 286, y: 178 },
        { id: "5", x: 286, y: 62 }
      ],
      edges: [
        ["1", "2", 2], ["1", "3", 5], ["2", "3", 3],
        ["2", "5", 6], ["3", "4", 3], ["3", "5", 4], ["4", "5", 4]
      ]
    },
    task3_6node: {
      id: "task3_6node",
      labelAr: "5. مهمة 3 ({A..F})",
      meta: "Algo9 p.22 • MST = 10",
      start: "A",
      disconnected: false,
      noteAr: "Task 3 (الشريحة 22): تختار الخوارزميتان 5 حواف بتكلفة إجمالية 10: (D,E)=1, (A,E)=2, (B,D)=2, (D,F)=2, (C,E)=3.",
      viewBox: [360, 230],
      nodes: [
        { id: "A", x: 108, y: 48 },
        { id: "B", x: 274, y: 48 },
        { id: "C", x: 38, y: 116 },
        { id: "D", x: 192, y: 116 },
        { id: "E", x: 108, y: 184 },
        { id: "F", x: 274, y: 184 }
      ],
      edges: [
        ["A", "B", 5], ["A", "C", 4], ["A", "D", 6], ["A", "E", 2],
        ["B", "D", 2], ["B", "F", 3], ["C", "E", 3],
        ["D", "E", 1], ["D", "F", 2], ["E", "F", 4]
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
    {
      title: "Prim (1957) — Shortest Connection Networks and Some Generalizations",
      meta: "Bell System Technical Journal, 36(6), pp. 1389–1401",
      url: "https://doi.org/10.1002/j.1538-7305.1957.tb01515.x",
      tag: "Original Paper"
    },
    {
      title: "Kruskal (1956) — On the Shortest Spanning Subtree of a Graph",
      meta: "Proceedings of the AMS, 7(1), pp. 48–50",
      url: "https://doi.org/10.1090/S0002-9939-1956-0078686-7",
      tag: "Original Paper"
    },
    {
      title: "CLRS 4th Ed. Ch. 21 & Ch. 23 — Disjoint-Set Union & MST",
      meta: "Cormen, Leiserson, Rivest & Stein (MIT Press, 2022)",
      url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
      tag: "Textbook"
    },
    {
      title: "NUS VisuAlgo — Minimum Spanning Tree Visualizer",
      meta: "Interactive Prim & Kruskal reference",
      url: "https://visualgo.net/en/mst",
      tag: "Visual Ref"
    },
    {
      title: "MIT 6.006 Introduction to Algorithms — Assignments",
      meta: "Spring 2020 Exam Rigor Benchmark",
      url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/assignments/",
      tag: "MIT OCW"
    },
    {
      title: "Sanfoundry — 1000 Data Structures & Algorithms MCQs",
      meta: "MCQ Difficulty Benchmark (100% original questions synthesized)",
      url: "https://www.sanfoundry.com/1000-data-structures-algorithms-questions-answers/",
      tag: "Benchmark"
    }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) على رسم بياني غير متصل (Disconnected) مكوّن من مكوّنَين منفصلَين، ماذا تُعيد Prim وماذا تُعيد Kruskal؟",
      options: [
        { key: "a", text: "Prim تبني MST لمكوّن عقدة البداية فقط (ويجب رفع خطأ إن طُلبت شجرة امتداد كاملة)، بينما Kruskal تبني غابة امتداد صغرى (Minimum Spanning Forest) تضم MST لكل مكوّن." },
        { key: "b", text: "كلتاهما تربطان المكوّنَين تلقائياً بحافة افتراضية وزنها صفر." },
        { key: "c", text: "Kruskal تفشل فوراً بينما Prim تزور جميع المكوّنات دائماً." }
      ],
      answer: "a",
      explainOk: "✓ ممتاز! كما في Figure 9.3 (الشريحة 17)، Prim تغطي مكوّن الرأس 1 فقط (3 حواف، تكلفة 10)، بينما Kruskal تغطي المكوّنَين معاً (5 حواف = V−k، تكلفة 15).",
      explainNo: "✗ راجع Preset #3 (الرسم المنقطع) وFigure 9.3: Prim تبدأ من رأس واحد فلا تعبر الفجوة، بينما Kruskal تفحص كل الحواف وتبني MSF."
    },
    {
      id: "q2",
      prompt: "2) في Algo9 Task 2 (الحواف البرتقالية هي MST: (1,2)=2 و(2,3)=3 و(3,4)=4، و(1,4)=7)، ما أقل قيمتين صحيحتين للقطرين x=w(1,3) وy=w(2,4) حتى تبقى الحواف البرتقالية MST؟",
      options: [
        { key: "a", text: "x = 2 و y = 3" },
        { key: "b", text: "x = 3 و y = 4" },
        { key: "c", text: "x = 5 و y = 7" }
      ],
      answer: "b",
      explainOk: "✓ دقيق! وفق خاصية الدورة (Cycle Property): في الدورة 1-2-3 أكبر حافة هي w(2,3)=3 لذا x ≥ 3، وفي الدورة 2-3-4 أكبر حافة هي w(3,4)=4 لذا y ≥ 4.",
      explainNo: "✗ جرّب مختبر x/y أدناه: لو أصبحت x=2 تستبدل (2,3)=3 وتنخفض التكلفة إلى 8؛ إذن أقل قيمتين صحيحتين هما x=3 وy=4."
    },
    {
      id: "q3",
      prompt: "3) لماذا لا يمكن في Kruskal استخدام مجموعة visited بسيطة بدل بنية Disjoint-Set Union (Union-Find)؟",
      options: [
        { key: "a", text: "لأن مجموعة visited تزيد زمن الفرز من O(E log E) إلى O(2^V)." },
        { key: "b", text: "لأن visited تكتفي بمعرفة إن كان كل رأس قد زير، ولا تعرف إن كانا ينتميان لنفس المكوّن؛ فتُسقط خطأً حواف الجسور التي تدمج شجرتين منفصلتين." },
        { key: "c", text: "لأن visited لا تعمل مع الأوزان الصحيحة الموجبة." }
      ],
      answer: "b",
      explainOk: "✓ صحيح تماماً! في الرسم ذي 7 رؤوس، بعد أخذ (1,6) و(3,4) و(2,7) تصبح العقدتان 2 و3 مزارتَين رغم أنهما في مكوّنَين مختلفَين؛ فيُسقط خطأ visited الحافة (2,3)=16!",
      explainNo: "✗ راجع فشل #1 ومختبر stage9_mst/broken_demo.py: الشرط (u not in visited or v not in visited) يدمّر الاتصال عند دمج شجرتين فرعيتين."
    }
  ];

  function eKey(u, v) {
    return u < v ? `${u}-${v}` : `${v}-${u}`;
  }

  function makeDSU(items) {
    const parent = {};
    const rank = {};
    items.forEach((v) => { parent[v] = v; rank[v] = 0; });
    function find(x) {
      let r = x;
      while (parent[r] !== r) r = parent[r];
      while (parent[x] !== r) {
        const nxt = parent[x];
        parent[x] = r;
        x = nxt;
      }
      return r;
    }
    function union(a, b) {
      const ra = find(a);
      const rb = find(b);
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
    preset.edges.forEach(([u, v, w]) => {
      adj[u].push({ to: v, w });
      adj[v].push({ to: u, w });
    });

    const key = {};
    const pi = {};
    const inMST = new Set();
    verts.forEach((v) => { key[v] = Infinity; pi[v] = null; });
    key[preset.start] = 0;

    const steps = [{
      addedEdge: null,
      inMST: [],
      chosen: [],
      cost: 0,
      key: { ...key },
      pi: { ...pi },
      noteAr: `البداية من الجذر ${preset.start}: key[${preset.start}] = 0 وبقية الرؤوس ∞ داخل Min-Heap.`
    }];

    const chosen = [];
    let totalCost = 0;
    while (inMST.size < verts.length) {
      let u = null;
      let best = Infinity;
      verts.forEach((v) => {
        if (!inMST.has(v) && key[v] < best) {
          best = key[v];
          u = v;
        }
      });
      if (u === null) {
        steps.push({
          addedEdge: null,
          inMST: [...inMST],
          chosen: chosen.map((e) => ({ ...e })),
          cost: totalCost,
          key: { ...key },
          pi: { ...pi },
          stoppedDisconnected: true,
          noteAr: `توقف! لا توجد حافة تصل بقية الرؤوس (تم الوصول إلى ${inMST.size}/${verts.length} فقط). الرسم منقطع!`
        });
        break;
      }
      inMST.add(u);
      let addedEdge = null;
      if (pi[u] !== null) {
        addedEdge = { u: pi[u], v: u, w: key[u], k: eKey(pi[u], u) };
        chosen.push(addedEdge);
        totalCost += key[u];
      }
      adj[u].forEach(({ to, w }) => {
        if (!inMST.has(to) && w < key[to]) {
          key[to] = w;
          pi[to] = u;
        }
      });
      if (addedEdge) {
        steps.push({
          addedEdge,
          inMST: [...inMST],
          chosen: chosen.map((e) => ({ ...e })),
          cost: totalCost,
          key: { ...key },
          pi: { ...pi },
          noteAr: `سُحب الرأس ${u} بأقل key=${addedEdge.w} وأُضيفت الحافة (${addedEdge.u}, ${addedEdge.v}) = ${addedEdge.w}. التكلفة = ${totalCost}.`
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

    const snapshotDSU = () => {
      const roots = {};
      verts.forEach((v) => { roots[v] = dsu.find(v); });
      const uniqueRoots = new Set(Object.values(roots));
      return { parent: { ...dsu.parent }, rank: { ...dsu.rank }, roots, components: uniqueRoots.size };
    };

    const steps = [{
      edge: null,
      decision: null,
      chosen: [],
      rejected: [],
      cost: 0,
      dsu: snapshotDSU(),
      rows: [],
      noteAr: `MAKE-SET لكل رأس (${verts.length} مكوّنات منفصلة)، وفرز ${sorted.length} حافة تصاعدياً حسب الوزن.`
    }];

    const chosen = [];
    const rejected = [];
    const rows = [];
    let totalCost = 0;

    for (let i = 0; i < sorted.length; i += 1) {
      const e = sorted[i];
      const ru = dsu.find(e.u);
      const rv = dsu.find(e.v);
      let decision;
      let noteAr;
      if (ru !== rv) {
        dsu.union(e.u, e.v);
        chosen.push(e);
        totalCost += e.w;
        decision = "accept";
        noteAr = `✓ قبول (${e.u}, ${e.v}) = ${e.w}: find(${e.u})=${ru} ≠ find(${e.v})=${rv} ← دمج المكوّنَين.`;
      } else {
        rejected.push(e);
        decision = "reject";
        noteAr = `✗ رفض (${e.u}, ${e.v}) = ${e.w}: كلاهما في المكوّن (${ru}) ← تكوّن دورة!`;
      }
      rows.push({ ...e, decision });
      steps.push({
        edge: e,
        decision,
        chosen: chosen.map((x) => ({ ...x })),
        rejected: rejected.map((x) => ({ ...x })),
        cost: totalCost,
        dsu: snapshotDSU(),
        rows: rows.map((x) => ({ ...x })),
        noteAr
      });
      if (chosen.length === verts.length - 1) break;
    }
    return steps;
  }

  function renderGraphSvg(preset, mode, stepData) {
    const [vw, vh] = preset.viewBox;
    const nodeMap = {};
    preset.nodes.forEach((n) => { nodeMap[n.id] = n; });
    const chosenSet = new Set((stepData.chosen || []).map((e) => e.k));
    const rejectedSet = new Set((stepData.rejected || []).map((e) => e.k));
    const activeEdge = mode === "prim" ? stepData.addedEdge : stepData.edge;
    const activeKey = activeEdge ? activeEdge.k : null;

    // Color map for Kruskal DSU components
    const compColorMap = {};
    if (mode === "kruskal" && stepData.dsu) {
      const uniqueRoots = [...new Set(Object.values(stepData.dsu.roots))].sort();
      uniqueRoots.forEach((r, idx) => {
        compColorMap[r] = COMP_COLORS[idx % COMP_COLORS.length];
      });
    }

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" direction="ltr" role="img" aria-label="${mode} graph">`;

    preset.edges.forEach(([u, v, w]) => {
      const a = nodeMap[u];
      const b = nodeMap[v];
      const k = eKey(u, v);
      const isChosen = chosenSet.has(k);
      const isRej = rejectedSet.has(k);
      const isAct = k === activeKey;

      let stroke = "#334155";
      let sw = 2;
      let dash = "";
      let lblFill = "#64748b";

      if (isChosen) {
        stroke = mode === "prim" ? "#f59e0b" : "#2dd4bf";
        sw = isAct ? 4.8 : 3.4;
        lblFill = mode === "prim" ? "#fde68a" : "#99f6e4";
      } else if (isRej) {
        stroke = "#f43f5e";
        sw = isAct ? 3.8 : 2.2;
        dash = 'stroke-dasharray="5 3"';
        lblFill = "#fda4af";
      }

      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${sw}" ${dash}/>`;
      svg += `<rect x="${mx - 10}" y="${my - 8}" width="20" height="15" rx="4" fill="#080e1a" fill-opacity="0.92"/>`;
      svg += `<text x="${mx}" y="${my + 3.5}" text-anchor="middle" fill="${lblFill}" font-family="ui-monospace,Menlo,monospace" font-size="9.5" font-weight="800">${w}</text>`;
    });

    preset.nodes.forEach((n) => {
      let fill = "#13223b";
      let stroke = "#475569";
      let textFill = "#cbd5e1";

      if (mode === "prim") {
        if ((stepData.inMST || []).includes(n.id)) {
          fill = "#2c1d09";
          stroke = "#f59e0b";
          textFill = "#fef3c7";
        }
      } else if (stepData.dsu) {
        const root = stepData.dsu.roots[n.id];
        stroke = compColorMap[root] || "#2dd4bf";
        textFill = "#f8fafc";
        fill = "#13223b";
      }

      svg += `<circle cx="${n.x}" cy="${n.y}" r="13.5" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>`;
      svg += `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="${textFill}" font-family="ui-monospace,Menlo,monospace" font-size="10.5" font-weight="800">${n.id}</text>`;
    });

    svg += `</svg>`;
    return svg;
  }

  /* ── Task 2 (x, y) Interactive Square Lab ───────────────────────────── */
  function solveTask2(x, y) {
    const verts = ["1", "2", "3", "4"];
    const edges = [
      { u: "1", v: "2", w: 2, k: "1-2", orange: true },
      { u: "2", v: "3", w: 3, k: "2-3", orange: true },
      { u: "3", v: "4", w: 4, k: "3-4", orange: true },
      { u: "1", v: "4", w: 7, k: "1-4", orange: false },
      { u: "1", v: "3", w: x, k: "1-3", orange: false },
      { u: "2", v: "4", w: y, k: "2-4", orange: false }
    ];
    edges.sort((a, b) => (a.w - b.w) || (a.orange === b.orange ? 0 : (a.orange ? -1 : 1)));
    const dsu = makeDSU(verts);
    const chosen = [];
    for (const e of edges) {
      if (dsu.union(e.u, e.v)) {
        chosen.push(e);
        if (chosen.length === 3) break;
      }
    }
    const cost = chosen.reduce((s, e) => s + e.w, 0);
    const orangeKept = cost === 9;
    return { chosen, cost, orangeKept };
  }

  function renderTask2Svg(x, y, res) {
    const chosenSet = new Set(res.chosen.map((e) => e.k));
    const pts = { "1": [82, 46], "2": [258, 46], "3": [258, 174], "4": [82, 174] };
    const edges = [
      ["1", "2", 2, "1-2", 170, 32],
      ["2", "3", 3, "2-3", 276, 112],
      ["3", "4", 4, "3-4", 170, 192],
      ["1", "4", 7, "1-4", 64, 112],
      ["1", "3", `x=${x}`, "1-3", 132, 86],
      ["2", "4", `y=${y}`, "2-4", 208, 86]
    ];
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 220" direction="ltr" role="img" aria-label="Task 2 Cycle Property Lab">`;
    edges.forEach(([u, v, lbl, k, lx, ly]) => {
      const [x1, y1] = pts[u];
      const [x2, y2] = pts[v];
      const inMst = chosenSet.has(k);
      const isDiag = k === "1-3" || k === "2-4";
      const stroke = inMst ? (isDiag ? "#f43f5e" : "#f59e0b") : "#334155";
      const dash = inMst ? "" : 'stroke-dasharray="5 3"';
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${inMst ? 4 : 2}" ${dash}/>`;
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

# Prim assertion:
if len(mst) != len(vertices) - 1:
    raise DisconnectedGraphError("Graph is disconnected!")`,
      workingDesc: "تضمن بنية DSU كشف الدورات بوقت شبه ثابت O(α(V))، مع زمن كلي O(E log E) لكروسكال وO(E log V) لبريم بـ Min-Heap.",
      failTabs: FAIL_TABS
    });

    container.innerHTML = `
      <div class="s9-root">
        <header class="card hero-card">
          <div class="eyebrow-row">
            <span class="eyebrow-tag" dir="ltr">STAGE 9 / 9 • ALGO9_MST_PRIM_KRUSKAL.PDF</span>
            <span class="eyebrow-tag" dir="ltr" style="color:var(--accent-secondary)">PRIM (1957) • KRUSKAL (1956) • CLRS CH. 21/23</span>
          </div>
          <h1 class="stage-title">أشجار الامتداد الصغرى (<span class="ltr-inline">MST</span>): بريم وكروسكال وبنية <span class="ltr-inline">DSU</span></h1>
          <p class="stage-lead">
            في رسم بياني متصل وموزون، تختار <strong>شجرة الامتداد الصغرى</strong> (<span class="ltr-inline">Minimum Spanning Tree</span>)
            بالضبط <span class="ltr-inline">|V| − 1</span> حافة بلا أي دورة وبأقل مجموع أوزان.
            ستقارن هنا مباشرةً بين استراتيجية <strong>Prim</strong> (شجرة واحدة تنمو بـ <span class="ltr-inline">Min-Heap</span>)
            واستراتيجية <strong>Kruskal</strong> (فرز الحواف + غابة <span class="ltr-inline">Disjoint-Set Union</span>).
          </p>
          <div class="hero-metrics">
            <div class="metric-chip"><span class="metric-label">مثال 7 رؤوس</span><span class="metric-val" dir="ltr">MST = 99</span></div>
            <div class="metric-chip"><span class="metric-label">CLRS 9 رؤوس</span><span class="metric-val" dir="ltr">MST = 37</span></div>
            <div class="metric-chip"><span class="metric-label">Prim (Min-Heap)</span><span class="metric-val" dir="ltr">O(E log V)</span></div>
            <div class="metric-chip"><span class="metric-label">Kruskal (DSU)</span><span class="metric-val" dir="ltr">O(E log E)</span></div>
          </div>
        </header>

        <!-- Source Figures -->
        <section class="card">
          <h2 class="section-title">الرسوم المرجعية الموثّقة (<span class="ltr-inline">Algo9_MST_Prim_Kruskal.pdf</span>)</h2>
          <div class="figures-stack">
            ${app.renderFigure("assets/stage9/fig9_1_spanning_and_mst.svg", "Figure 9.1 Spanning Trees and MST Cost Comparison", "Figure 9.1 — Spanning Trees & Minimum Spanning Tree Cost Comparison (Source: Algo9_MST_Prim_Kruskal.pdf, Section 9, pp. 3–5).")}
            ${app.renderFigure("assets/stage9/fig9_2_prim_vs_kruskal_7node.svg", "Figure 9.2 Prim vs Kruskal 7-Vertex Benchmark", "Figure 9.2 — Prim's vs. Kruskal's MST on 7-Vertex Benchmark Graph, Cost = 99 (Source: Algo9_MST_Prim_Kruskal.pdf, Section 9, pp. 10, 15).")}
            ${app.renderFigure("assets/stage9/fig9_3_edge_cases_disconnected_tie.svg", "Figure 9.3 MST Edge Cases Disconnected and Ties", "Figure 9.3 — MST Edge Cases: Disconnected Graphs & Non-Unique MSTs (Source: Algo9_MST_Prim_Kruskal.pdf, Section 9, pp. 17–18).")}
            ${app.renderFigure("assets/stage9/fig9_4_clrs_9node_and_xy_task.svg", "Figure 9.4 CLRS 9-Vertex MST and Unknown Weights x y", "Figure 9.4 — CLRS 9-Vertex MST (Cost 37) & Cycle-Property Unknown Weights x, y (Source: Algo9_MST_Prim_Kruskal.pdf, Section 9, pp. 19–21).")}
          </div>
        </section>

        <!-- Module A: Side-by-Side Prim vs Kruskal Race & DSU Visualizer -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MODULE A • SIDE-BY-SIDE PRIM VS. KRUSKAL RACE &amp; DSU VISUALIZER</span>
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
            <!-- PRIM -->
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

            <!-- KRUSKAL -->
            <article class="s9-algo-panel is-kruskal">
              <div class="s9-algo-head">
                <strong>Kruskal's Algorithm (DSU Forest)</strong>
                <span id="s9-kruskal-cost" class="s9-cost-pill">Cost = 0</span>
              </div>
              <div id="s9-kruskal-svg" class="s9-canvas-box"></div>
              <div id="s9-kruskal-note" class="s9-status-line"></div>
              <div>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:5px;display:flex;justify-content:space-between;">
                  <span>حالة <span class="ltr-inline">DSU (parent[] / rank[])</span></span>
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

        <!-- Module B: Cycle-Property Unknown Weights x, y -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MODULE B • CYCLE-PROPERTY WEIGHT LAB (ALGO9 TASK 2)</span>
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
              <div class="lab-cmd-top"><strong>2. تشغيل الحل الموثق (99 / 37 / MSF=15 / 12 / 10 / x=3,y=4)</strong><span class="pill-good" dir="ltr">exit 0</span></div>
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

    /* Bind Working vs Failing */
    app.bindWorkingVsFailing(container, "s9-wf", FAIL_TABS);

    /* Bind Copy Buttons */
    container.querySelectorAll("[data-copy-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.copyCmd));
    });

    /* Bind Race Visualizer */
    let activePresetId = "algo9_7node";
    let primTrace = [];
    let kruskalTrace = [];
    let stepIdx = 0;
    let maxStep = 0;
    let timer = null;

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
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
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
      dsuChipsEl.innerHTML = preset.nodes.map((n) => {
        return `<span class="s9-dsu-chip">${n.id}:p=${kStep.dsu.parent[n.id]},r=${kStep.dsu.rank[n.id]}</span>`;
      }).join("");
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

    container.querySelectorAll("[data-s9-preset]").forEach((btn) => {
      btn.addEventListener("click", () => loadPreset(btn.dataset.s9Preset));
    });
    container.querySelector("#s9-reset").addEventListener("click", () => { stopPlay(); stepIdx = 0; renderRaceStep(); });
    container.querySelector("#s9-prev").addEventListener("click", () => { stopPlay(); stepIdx = Math.max(0, stepIdx - 1); renderRaceStep(); });
    container.querySelector("#s9-next").addEventListener("click", () => { stopPlay(); stepIdx = Math.min(maxStep, stepIdx + 1); renderRaceStep(); });
    container.querySelector("#s9-end").addEventListener("click", () => { stopPlay(); stepIdx = maxStep; renderRaceStep(); });
    playBtn.addEventListener("click", () => {
      if (timer) { stopPlay(); return; }
      if (stepIdx >= maxStep) stepIdx = 0;
      playBtn.textContent = "إيقاف";
      timer = window.setInterval(() => {
        if (stepIdx < maxStep) {
          stepIdx += 1;
          renderRaceStep();
        } else {
          stopPlay();
        }
      }, 950);
    });

    loadPreset("algo9_7node");

    /* Bind Task 2 (x, y) Sliders */
    const xSlider = container.querySelector("#s9-x-slider");
    const ySlider = container.querySelector("#s9-y-slider");
    const xVal = container.querySelector("#s9-x-val");
    const yVal = container.querySelector("#s9-y-val");
    const xySvg = container.querySelector("#s9-xy-svg");
    const xyVerdict = container.querySelector("#s9-xy-verdict");
    const xyEdges = container.querySelector("#s9-xy-edges");

    function updateXY() {
      const x = Number(xSlider.value);
      const y = Number(ySlider.value);
      xVal.textContent = String(x);
      yVal.textContent = String(y);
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
    window.LabApp.registerStage("stage-9", {
      render: renderStage9
    });
  }
})();
