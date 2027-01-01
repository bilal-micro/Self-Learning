/* ============================================================================
   Stage 7: Single-Source Shortest Paths — Dijkstra & Bellman-Ford (Algo7.pdf)
   Registers into window.LabApp as 'stage-7' without mutating Stages 1–6
   ============================================================================ */
(function () {
  "use strict";

  const INF = Number.POSITIVE_INFINITY;

  /* Exact 5 graph presets matching lab/stage7_shortest_paths/seed_graphs.json */
  const GRAPH_PRESETS = {
    clrs_dijkstra: {
      id: "clrs_dijkstra",
      labelAr: "1. CLRS Dijkstra (موجب)",
      meta: "{s,t,x,y,z} • w ≥ 0 • Slides 8–9",
      source: "Algo7.pdf Slides 4, 8–9",
      start: "s",
      hasNegativeEdge: false,
      hasNegativeCycle: false,
      viewBox: "0 0 430 300",
      nodes: [
        { id: "s", x: 58, y: 146 },
        { id: "t", x: 188, y: 66 },
        { id: "x", x: 356, y: 66 },
        { id: "y", x: 188, y: 214 },
        { id: "z", x: 356, y: 214 }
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
      labelAr: "2. فخ ديكسترا السالب",
      meta: "Slide 12 • 4->2: -10 • NO Cycle",
      source: "Algo7.pdf Slide 12",
      start: "1",
      hasNegativeEdge: true,
      hasNegativeCycle: false,
      viewBox: "0 0 430 300",
      nodes: [
        { id: "1", x: 100, y: 80 },
        { id: "2", x: 330, y: 80 },
        { id: "3", x: 100, y: 222 },
        { id: "4", x: 330, y: 222 }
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
      labelAr: "3. CLRS Bellman-Ford",
      meta: "{s,t,x,y,z} • -4, -3, -2 • Slide 15",
      source: "Algo7.pdf Slides 15–16 (CLRS Fig. 24.4)",
      start: "s",
      hasNegativeEdge: true,
      hasNegativeCycle: false,
      viewBox: "0 0 430 300",
      nodes: [
        { id: "s", x: 58, y: 146 },
        { id: "t", x: 188, y: 66 },
        { id: "x", x: 356, y: 66 },
        { id: "y", x: 188, y: 214 },
        { id: "z", x: 356, y: 214 }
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
    slide19_neg_cycle: {
      id: "slide19_neg_cycle",
      labelAr: "4. دورة سالبة (Slide 19)",
      meta: "2->4->3->2 = 5+3-10 = -2",
      source: "Algo7.pdf Slide 19 (note Slide 17 has no 2->4 edge)",
      start: "1",
      hasNegativeEdge: true,
      hasNegativeCycle: true,
      viewBox: "0 0 430 300",
      nodes: [
        { id: "1", x: 100, y: 80 },
        { id: "2", x: 330, y: 80 },
        { id: "4", x: 100, y: 222 },
        { id: "3", x: 330, y: 222 }
      ],
      edges: [
        { from: "1", to: "2", weight: 4 },
        { from: "1", to: "4", weight: 5 },
        { from: "2", to: "4", weight: 5 },
        { from: "4", to: "3", weight: 3 },
        { from: "3", to: "2", weight: -10 }
      ],
      expected: null
    },
    slide18_7vertex: {
      id: "slide18_7vertex",
      labelAr: "5. تدريب 7 عُقد (Slide 18)",
      meta: "DAG • {1..7} • w ∈ {-2,-1,1,3,5,6}",
      source: "Algo7.pdf Slide 18",
      start: "1",
      hasNegativeEdge: true,
      hasNegativeCycle: false,
      viewBox: "0 0 430 300",
      nodes: [
        { id: "1", x: 46, y: 150 },
        { id: "2", x: 162, y: 60 },
        { id: "3", x: 162, y: 150 },
        { id: "4", x: 162, y: 242 },
        { id: "5", x: 298, y: 60 },
        { id: "6", x: 298, y: 242 },
        { id: "7", x: 390, y: 150 }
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

  const SOURCES_LIST = [
    { label: "W3Schools — Dijkstra's Algorithm (Algo7 p. 7)", url: "https://www.w3schools.com/dsa/dsa_algo_graphs_dijkstra.php", tag: "Course Link" },
    { label: "W3Schools — Bellman-Ford Algorithm (Algo7 p. 14)", url: "https://www.w3schools.com/dsa/dsa_algo_graphs_bellmanford.php", tag: "Course Link" },
    { label: "Dijkstra (1959) — Numerische Mathematik 1(1): 269–271", url: "https://doi.org/10.1007/BF01386390", tag: "Original Paper" },
    { label: "Bellman (1958) — On a Routing Problem, QAM 16(1): 87–90", url: "https://doi.org/10.1090/qam/102435", tag: "Original Paper" },
    { label: "IETF RFC 2328 — OSPFv2 (Production Dijkstra)", url: "https://datatracker.ietf.org/doc/html/rfc2328", tag: "RFC Standard" },
    { label: "IETF RFC 2453 — RIPv2 (Distance-Vector / Bellman-Ford)", url: "https://datatracker.ietf.org/doc/html/rfc2453", tag: "RFC Standard" },
    { label: "Python 3 Docs — heapq (Min-Heap Priority Queue)", url: "https://docs.python.org/3/library/heapq.html", tag: "Official Docs" }
  ];

  const FAIL_CASES = {
    dijkstra_neg: {
      title: "فشل #1: ديكسترا بدون حارس للأوزان السالبة (Silent Corruption)",
      code: `def dijkstra_no_guard(adj, start):
    dist = {u: math.inf for u in adj}; dist[start] = 0
    settled = set(); pq = [(0, start)]
    while pq:
        d_u, u = heapq.heappop(pq)
        if u in settled: continue
        settled.add(u)  # ← يقفل العقدة 2 مبكراً بقيمة d[2]=3!
        for v, w in adj[u]:
            if v in settled: continue  # ← يتجاهل 4 -> 2 (-10)
            if d_u + w < dist[v]:
                dist[v] = d_u + w
                heapq.heappush(pq, (dist[v], v))
    return dist  # يعيد d[2]=3 بدل -3 دون أي خطأ!`,
      desc: "أخطر أنواع الأعطال: لا يرفع استثناءً ولا ينهار، بل يعيد إجابة خاطئة بصمت تام لأن الافتراض الجشع (لا توجد أوزان سالبة) قد انكسر."
    },
    bf_no_check: {
      title: "فشل #2: بيلمان-فورد بدون التمرير |V| (Missed Negative Cycle)",
      code: `def bellman_ford_no_check(nodes, edges, start):
    dist = {u: math.inf for u in nodes}; dist[start] = 0
    for _ in range(len(nodes) - 1):
        for u, v, w in edges:
            if dist[u] != math.inf and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    # ← نسي التمرير |V| للتحقق من الدورات السالبة!
    return dist  # أرقام وهمية تتناقص: -2, -4, -6, -8 ...`,
      desc: "على رسم الشريحة 19 (الدورة 2→4→3→2 مجموعها 5+3-10 = -2)، كل تمرير إضافي يخفض المسافة بمقدار 2 بلا نهاية. بدون التمرير |V| تُرجع الخوارزمية أرقاماً بلا معنى."
    }
  };

  const LAB_ITEMS = [
    {
      id: "s7_broken",
      title: "تشغيل broken_demo.py (خطأ ديكسترا الصامت + تجاهل الدورة السالبة)",
      fileLabel: "exit 1 • 2 Failures",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage7_shortest_paths/broken_demo.py",
      cmdLocal: "python3 lab/stage7_shortest_paths/broken_demo.py"
    },
    {
      id: "s7_fixed",
      title: "تشغيل fixed_demo.py (heapq Dijkstra الآمن + Bellman-Ford الكامل)",
      fileLabel: "exit 0 • 6 Assertions",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage7_shortest_paths/fixed_demo.py",
      cmdLocal: "python3 lab/stage7_shortest_paths/fixed_demo.py"
    }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) على رسم الشريحة 12 (1→2: 3, 1→3: 5, 3→4: 2, 4→2: -10)، ما القيمة الخاطئة التي يقفلها Dijkstra للعقدة 2 مقابل δ(1, 2) الحقيقية؟",
      options: [
        { key: "a", text: "يقفل d[2] = 3 (خطأ)، بينما القيمة الحقيقية δ(1, 2) = -3 عبر المسار 1 → 3 → 4 → 2." },
        { key: "b", text: "يقفل d[2] = 7 (خطأ)، بينما القيمة الحقيقية δ(1, 2) = 3." },
        { key: "c", text: "يعيد -3 بشكل صحيح لأن الأولوية بالـ min-heap تعالج الأوزان السالبة تلقائياً." }
      ],
      answer: "a",
      explainOk: "✓ دقيق! لأن d[2]=3 < d[3]=5، يسحب Dijkstra العقدة 2 ويقفلها في S قبل زيارة 3 ثم 4 واكتشاف الحافة -10 التي تصنع المسار 5+2-10 = -3.",
      explainNo: "✗ راجع Preset #2 في المحاكي: العقدة 2 تُسحب بقيمة 3 قبل العقدة 3 (5)، فلا يعيد Dijkstra فتحها عندما تصل الحافة 4→2 (-10) لتخفيضها إلى -3."
    },
    {
      id: "q2",
      prompt: "2) لماذا ينفّذ Bellman-Ford exactly (|V| - 1) تمريراً (Passes) لاسترخاء جميع الحواف قبل الفحص النهائي؟",
      options: [
        { key: "a", text: "لأن كل مسار بسيط (Simple Path) يحتوي على |V| - 1 حافة على الأكثر؛ ففي كل تمرير تتثبّت المسارات الأقصر بمقدار حافة إضافية." },
        { key: "b", text: "لأن عدد الحواف |E| يساوي دائماً |V| - 1 في الرسوم الموجّهة." },
        { key: "c", text: "لتسريع الخوارزمية لتصبح O(|V| log |V|) بدل O(|V|²)." }
      ],
      answer: "a",
      explainOk: "✓ صحيح تماماً! بدون دورات سالبة، أطول مسار بسيط يمرّ عبر |V| عقدة وبالتالي |V|-1 حافة فقط؛ التمرير k يضمن استقرار جميع أقصر المسارات ذات k حافة أو أقل.",
      explainNo: "✗ السبب الهيكلي هو أن أي مسار بسيط بين عقدتين لا يكرر عقدة، لذا أقصى عدد لحوافه هو |V| - 1 (وليس له علاقة بـ |E|)."
    },
    {
      id: "q3",
      prompt: "3) ماذا يثبت استرخاء (تحديث) أي حافة واحدة خلال التمرير رقم |V| في خوارزمية Bellman-Ford؟",
      options: [
        { key: "a", text: "يثبت أن الرسم غير متصل (Disconnected) ويحتاج لإعادة تشغيل BFS." },
        { key: "b", text: "يثبت وجود دورة ذات وزن سالب (Negative-Weight Cycle) يمكن الوصول إليها من المصدر، وبالتالي أقصر المسارات غير معرّفة (-∞)." },
        { key: "c", text: "يثبت أن ترتيب الحواف كان سيئاً فقط ويكفي تنفيذ تمرير إضافي واحد." }
      ],
      answer: "b",
      explainOk: "✓ ممتاز! بما أن كل مسار بسيط لا يتجاوز |V|-1 حافة، فإن تحسّن المسافة في التمرير |V| يعني بالضرورة تكرار عقدة ضمن دورة مجموع أوزانها سالب (< 0).",
      explainNo: "✗ تذكّر نظرية الشريحة 15 و19: أي تحسّن بعد |V|-1 تمريراً يُعدّ دليلاً رياضياً قاطعاً على وجود دورة سالبة قابلة للوصول من s."
    }
  ];

  /* Helpers */
  function fmtDist(v) {
    return v === INF ? "∞" : String(v);
  }

  function cloneObj(o) {
    return Object.assign({}, o);
  }

  function edgeKey(u, v) {
    return `${u}->${v}`;
  }

  /* Local wrappers fulfilling figure / working-vs-failing / micro-check contracts */
  function renderFigure(src, alt, caption) {
    return `
      <figure class="figure-frame">
        <img src="${src}" alt="${alt}" loading="lazy" />
        <figcaption class="figure-caption" dir="ltr">${caption}</figcaption>
      </figure>
    `;
  }

  function renderWorkingVsFailing() {
    return `
      <div class="contrast-grid">
        <article class="contrast-card working">
          <span class="contrast-badge working">✓ تنفيذ سليم — Production Safe</span>
          <h3 style="margin:0;font-size:0.98rem;">heapq Dijkstra (with guard) + Full Bellman-Ford (pass |V|)</h3>
          <pre class="code-block">import heapq

def dijkstra_safe(nodes, edges, start):
    for u, v, w in edges:
        if w &lt; 0:
            raise ValueError(f"Negative weight w={w} on {u}->{v}")
    adj = {u: [] for u in nodes}
    for u, v, w in edges: adj[u].append((v, w))
    dist = {u: float("inf") for u in nodes}; dist[start] = 0
    pq = [(0, start)]
    while pq:
        d_u, u = heapq.heappop(pq)
        if d_u &gt; dist[u]: continue  # O((V+E) log V)
        for v, w in adj[u]:
            if d_u + w &lt; dist[v]:
                dist[v] = d_u + w
                heapq.heappush(pq, (dist[v], v))
    return dist

def bellman_ford_full(nodes, edges, start):
    dist = {u: float("inf") for u in nodes}; dist[start] = 0
    for _ in range(len(nodes) - 1):
        for u, v, w in edges:
            if dist[u] + w &lt; dist[v]: dist[v] = dist[u] + w
    for u, v, w in edges:  # Pass |V| check!
        if dist[u] + w &lt; dist[v]:
            raise RuntimeError("Negative-weight cycle detected")
    return dist</pre>
          <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">
            استخدم <code class="ltr-inline">Dijkstra</code> للأوزان غير السالبة فقط (<code class="ltr-inline">OSPFv2</code>)، و<code class="ltr-inline">Bellman-Ford</code> عند احتمال وجود أوزان أو دورات سالبة.
          </p>
        </article>

        <article class="contrast-card failing">
          <span class="contrast-badge failing">✗ حالتا فشل حقيقيتان — Failing</span>
          <div class="s7-fail-tabs" role="tablist" aria-label="اختر حالة الفشل">
            <button type="button" class="mini-tab is-active" data-s7-fail="dijkstra_neg">Failing #1: Unchecked Dijkstra</button>
            <button type="button" class="mini-tab" data-s7-fail="bf_no_check">Failing #2: Missing Pass |V|</button>
          </div>
          <div id="s7-failing-body"></div>
        </article>
      </div>
    `;
  }

  /* Trace Generators */
  function buildDijkstraTrace(preset) {
    const nodes = preset.nodes.map((n) => n.id);
    const adj = {};
    nodes.forEach((u) => { adj[u] = []; });
    preset.edges.forEach((e) => adj[e.from].push(e));

    const dist = {};
    const parent = {};
    nodes.forEach((u) => { dist[u] = INF; parent[u] = null; });
    dist[preset.start] = 0;

    const settled = new Set();
    const steps = [{
      phase: "INIT",
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      settled: [],
      activeNode: preset.start,
      activeEdge: null,
      edgeState: null,
      relaxedNode: null,
      wrongNodes: [],
      note: `التهيئة: <code class="ltr-inline">d[${preset.start}] = 0</code> وباقي العقد <code class="ltr-inline">∞</code>. المجموعة <code class="ltr-inline">S = ∅</code>.`
    }];

    while (settled.size < nodes.length) {
      let bestU = null;
      let bestD = INF;
      for (const u of nodes) {
        if (!settled.has(u) && dist[u] < bestD) {
          bestD = dist[u];
          bestU = u;
        }
      }
      if (bestU === null) break;

      settled.add(bestU);
      const isPrematureLock = preset.expected && preset.expected[bestU] !== undefined && dist[bestU] !== preset.expected[bestU];
      const wrongList = [];
      if (preset.expected) {
        for (const s of settled) {
          if (dist[s] !== preset.expected[s]) wrongList.push(s);
        }
      }

      steps.push({
        phase: `EXTRACT ${bestU}`,
        dist: cloneObj(dist),
        parent: cloneObj(parent),
        settled: Array.from(settled),
        activeNode: bestU,
        activeEdge: null,
        edgeState: null,
        relaxedNode: null,
        wrongNodes: wrongList,
        note: isPrematureLock
          ? `⚠ <strong>خطأ صامت!</strong> سُحبت العقدة <code class="ltr-inline">${bestU}</code> وأُقفلت نهائياً في <code class="ltr-inline">S</code> بقيمة <code class="ltr-inline">d[${bestU}] = ${dist[bestU]}</code> رغم أن <code class="ltr-inline">δ = ${preset.expected[bestU]}</code>!`
          : `سحب العقدة الأقرب <code class="ltr-inline">u = ${bestU}</code> (<code class="ltr-inline">d = ${dist[bestU]}</code>) وإضافتها إلى <code class="ltr-inline">S</code>.`
      });

      for (const e of adj[bestU]) {
        const v = e.to;
        const w = e.weight;
        const cand = dist[bestU] + w;
        let state = "skipped";
        let relaxedNode = null;
        let note = "";

        if (settled.has(v)) {
          if (cand < dist[v]) {
            state = "cycle";
            note = `✗ الحافة <code class="ltr-inline">${bestU}→${v} (${w})</code> تعطي <strong>${cand} &lt; ${dist[v]}</strong>، لكن العقدة <code class="ltr-inline">${v}</code> مقفلة داخل <code class="ltr-inline">S</code>! ديكسترا يتجاهلها بصمت.`;
          } else {
            note = `تجاهل <code class="ltr-inline">${bestU}→${v} (${w})</code>: العقدة <code class="ltr-inline">${v}</code> داخل <code class="ltr-inline">S</code> مسبقاً.`;
          }
        } else if (cand < dist[v]) {
          const prev = fmtDist(dist[v]);
          dist[v] = cand;
          parent[v] = bestU;
          state = "relaxed";
          relaxedNode = v;
          note = `✓ <code class="ltr-inline">RELAX(${bestU}, ${v}, ${w})</code>: تحسّنت المسافة <code class="ltr-inline">d[${v}]</code> من <strong>${prev}</strong> إلى <strong>${cand}</strong>.`;
        } else {
          note = `فحص <code class="ltr-inline">${bestU}→${v} (${w})</code>: <code class="ltr-inline">${fmtDist(dist[v])} ≤ ${cand}</code> — لا تغيير.`;
        }

        const curWrong = [];
        if (preset.expected) {
          for (const s of settled) {
            if (dist[s] !== preset.expected[s]) curWrong.push(s);
          }
        }

        steps.push({
          phase: `EXTRACT ${bestU}`,
          dist: cloneObj(dist),
          parent: cloneObj(parent),
          settled: Array.from(settled),
          activeNode: bestU,
          activeEdge: edgeKey(bestU, v),
          edgeState: state,
          relaxedNode,
          wrongNodes: curWrong,
          note
        });
      }
    }

    const finalWrong = [];
    if (preset.expected) {
      nodes.forEach((u) => {
        if (dist[u] !== preset.expected[u]) finalWrong.push(u);
      });
    }

    steps.push({
      phase: "DONE",
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      settled: Array.from(settled),
      activeNode: null,
      activeEdge: null,
      edgeState: null,
      relaxedNode: null,
      wrongNodes: finalWrong,
      note: finalWrong.length
        ? `✗ انتهى Dijkstra بإجابة <strong>خاطئة بصمت</strong> على العقد: <code class="ltr-inline">${finalWrong.join(", ")}</code>!`
        : preset.hasNegativeCycle
          ? `✗ انتهى Dijkstra بدون كشف الدورة السالبة <code class="ltr-inline">2→4→3→2 (-2)</code>!`
          : `✓ انتهى Dijkstra بنجاح — جميع المسافات <code class="ltr-inline">d[v] = δ(${preset.start}, v)</code>.`
    });

    return steps;
  }

  function buildBellmanFordTrace(preset) {
    const nodes = preset.nodes.map((n) => n.id);
    const edges = preset.edges;
    const dist = {};
    const parent = {};
    nodes.forEach((u) => { dist[u] = INF; parent[u] = null; });
    dist[preset.start] = 0;

    const steps = [{
      passLabel: "INIT",
      passNum: 0,
      isCycleCheck: false,
      cycleDetected: false,
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      activeEdge: null,
      edgeState: null,
      relaxedNode: null,
      note: `التهيئة: <code class="ltr-inline">d[${preset.start}] = 0</code> وباقي العقد <code class="ltr-inline">∞</code>. عدد التمريرات المطلوبة <code class="ltr-inline">|V|-1 = ${nodes.length - 1}</code> + فحص <code class="ltr-inline">|V|</code>.`
    }];

    for (let pass = 1; pass <= nodes.length - 1; pass += 1) {
      let anyChange = false;
      for (const e of edges) {
        const u = e.from;
        const v = e.to;
        const w = e.weight;
        let state = "skipped";
        let relaxedNode = null;
        let note = "";

        if (dist[u] !== INF && dist[u] + w < dist[v]) {
          const prev = fmtDist(dist[v]);
          dist[v] = dist[u] + w;
          parent[v] = u;
          anyChange = true;
          state = "relaxed";
          relaxedNode = v;
          note = `✓ Pass ${pass} — <code class="ltr-inline">RELAX(${u}, ${v}, ${w})</code>: <code class="ltr-inline">d[${v}]</code>: ${prev} → <strong>${dist[v]}</strong>.`;
        } else if (dist[u] === INF) {
          note = `Pass ${pass} — تخطي <code class="ltr-inline">${u}→${v} (${w})</code>: العقدة <code class="ltr-inline">${u}</code> ما زالت <code class="ltr-inline">∞</code>.`;
        } else {
          note = `Pass ${pass} — فحص <code class="ltr-inline">${u}→${v} (${w})</code>: <code class="ltr-inline">${fmtDist(dist[v])} ≤ ${dist[u] + w}</code>.`;
        }

        steps.push({
          passLabel: `PASS ${pass} / ${nodes.length - 1}`,
          passNum: pass,
          isCycleCheck: false,
          cycleDetected: false,
          dist: cloneObj(dist),
          parent: cloneObj(parent),
          activeEdge: edgeKey(u, v),
          edgeState: state,
          relaxedNode,
          note
        });
      }
      if (!anyChange) {
        steps.push({
          passLabel: `PASS ${pass} / ${nodes.length - 1}`,
          passNum: pass,
          isCycleCheck: false,
          cycleDetected: false,
          dist: cloneObj(dist),
          parent: cloneObj(parent),
          activeEdge: null,
          edgeState: null,
          relaxedNode: null,
          note: `لا تغييرات في التمرير ${pass} — تقاربت القيم مبكراً (ننتقل لفحص Pass |V| للتأكيد).`
        });
        break;
      }
    }

    // Pass |V|: Negative-weight cycle check
    let cycleFound = false;
    for (const e of edges) {
      const u = e.from;
      const v = e.to;
      const w = e.weight;
      if (dist[u] !== INF && dist[u] + w < dist[v]) {
        cycleFound = true;
        steps.push({
          passLabel: `PASS |V| = ${nodes.length} (CHECK)`,
          passNum: nodes.length,
          isCycleCheck: true,
          cycleDetected: true,
          dist: cloneObj(dist),
          parent: cloneObj(parent),
          activeEdge: edgeKey(u, v),
          edgeState: "cycle",
          relaxedNode: v,
          note: `🚨 <strong>كشف دورة سالبة في Pass |V|!</strong> الحافة <code class="ltr-inline">${u}→${v} (${w})</code> ما زالت تسترخي (<code class="ltr-inline">${dist[u] + w} &lt; ${dist[v]}</code>)!`
        });
        break;
      }
    }

    if (!cycleFound) {
      steps.push({
        passLabel: `PASS |V| = ${nodes.length} (CHECK)`,
        passNum: nodes.length,
        isCycleCheck: true,
        cycleDetected: false,
        dist: cloneObj(dist),
        parent: cloneObj(parent),
        activeEdge: null,
        edgeState: null,
        relaxedNode: null,
        note: `✓ <strong>تم التحقق (Pass |V|):</strong> لم تسترخِ أي حافة! لا توجد دورة سالبة قابلة للوصول — جميع القيم نهائية وصحيحة.`
      });
    }

    return steps;
  }

  /* SVG Graph Renderer for Both Race Lanes */
  function renderLaneSvg(preset, stepData, mode) {
    const markerId = mode === "dijk" ? "s7d" : "s7b";
    const nodeMap = {};
    preset.nodes.forEach((n) => { nodeMap[n.id] = n; });
    const edgeSet = new Set(preset.edges.map((e) => edgeKey(e.from, e.to)));

    // Build SPT parent edges set
    const sptEdges = new Set();
    Object.keys(stepData.parent).forEach((v) => {
      const p = stepData.parent[v];
      if (p) sptEdges.add(edgeKey(p, v));
    });

    const settledSet = new Set(stepData.settled || []);
    const wrongSet = new Set(stepData.wrongNodes || []);

    const edgeMarkup = preset.edges.map((e) => {
      const a = nodeMap[e.from];
      const b = nodeMap[e.to];
      const ek = edgeKey(e.from, e.to);
      const isAct = stepData.activeEdge === ek;
      const isSpt = sptEdges.has(ek);

      let stroke = "#475569";
      let sw = 1.9;
      let marker = `url(#${markerId}-norm)`;
      let badgeFill = "#17233b";
      let badgeStroke = "#334155";
      let badgeText = e.weight < 0 ? "#fda4af" : "#cbd5e1";

      if (isSpt) {
        stroke = mode === "dijk" ? "#2dd4bf" : "#22c55e";
        sw = 2.8;
        marker = `url(#${markerId}-spt)`;
      }
      if (isAct && stepData.edgeState === "relaxed") {
        stroke = "#22c55e";
        sw = 3.6;
        marker = `url(#${markerId}-ok)`;
        badgeFill = "#0d2118";
        badgeStroke = "#22c55e";
        badgeText = "#86efac";
      } else if (isAct && stepData.edgeState === "cycle") {
        stroke = "#f43f5e";
        sw = 3.8;
        marker = `url(#${markerId}-bad)`;
        badgeFill = "#4c0519";
        badgeStroke = "#f43f5e";
        badgeText = "#fecdd3";
      } else if (isAct && stepData.edgeState === "skipped") {
        stroke = "#94a3b8";
        sw = 2.8;
        marker = `url(#${markerId}-skip)`;
      }

      // Curved z -> s arc in CLRS 5-node graphs
      if ((preset.id === "clrs_dijkstra" || preset.id === "clrs_bellman_ford") && e.from === "z" && e.to === "s") {
        const path = `M ${a.x - 12} ${a.y + 18} Q 190 296 ${b.x + 8} ${b.y + 20}`;
        return `
          <path d="${path}" fill="none" stroke="${stroke}" stroke-width="${sw}" marker-end="${marker}" />
          <rect x="176" y="253" width="26" height="17" rx="4" fill="${badgeFill}" stroke="${badgeStroke}" />
          <text x="189" y="265" text-anchor="middle" fill="${badgeText}" font-family="ui-monospace, monospace" font-size="10.5" font-weight="800">${e.weight}</text>
        `;
      }

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const r = 20;

      // Slight offset for bidirectional pairs
      const hasRev = edgeSet.has(edgeKey(e.to, e.from));
      const perpX = hasRev ? -uy * 7.5 : 0;
      const perpY = hasRev ? ux * 7.5 : 0;

      const x1 = a.x + ux * r + perpX;
      const y1 = a.y + uy * r + perpY;
      const x2 = b.x - ux * (r + 2) + perpX;
      const y2 = b.y - uy * (r + 2) + perpY;
      const mx = (x1 + x2) / 2 + (hasRev ? -uy * 8 : 0);
      const my = (y1 + y2) / 2 + (hasRev ? ux * 8 : 0);
      const bw = e.weight < 0 || Math.abs(e.weight) >= 10 ? 28 : 22;

      return `
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" marker-end="${marker}" />
        <rect x="${(mx - bw / 2).toFixed(1)}" y="${(my - 8.5).toFixed(1)}" width="${bw}" height="17" rx="4" fill="${badgeFill}" stroke="${badgeStroke}" />
        <text x="${mx.toFixed(1)}" y="${(my + 4).toFixed(1)}" text-anchor="middle" fill="${badgeText}" font-family="ui-monospace, monospace" font-size="10.5" font-weight="800">${e.weight}</text>
      `;
    }).join("");

    const nodeMarkup = preset.nodes.map((n) => {
      const d = stepData.dist[n.id];
      const isSrc = n.id === preset.start;
      const isWrong = wrongSet.has(n.id);
      const isRelaxed = stepData.relaxedNode === n.id;
      const isSettled = settledSet.has(n.id);

      let fill = "#0f172a";
      let stroke = "#64748b";
      let sw = 2.2;
      let pillBg = "#1d4ed8";

      if (isWrong) {
        fill = "#4c0519";
        stroke = "#f43f5e";
        sw = 3;
        pillBg = "#be123c";
      } else if (isRelaxed && stepData.edgeState === "cycle") {
        fill = "#4c0519";
        stroke = "#f43f5e";
        sw = 3;
        pillBg = "#be123c";
      } else if (isRelaxed) {
        fill = "#0d2118";
        stroke = "#22c55e";
        sw = 3;
        pillBg = "#15803d";
      } else if (isSettled) {
        fill = "#102833";
        stroke = "#2dd4bf";
        sw = 2.6;
        pillBg = "#0f766e";
      } else if (isSrc) {
        stroke = "#2dd4bf";
        sw = 2.6;
      }

      const dLabel = fmtDist(d);
      const pw = dLabel.length >= 2 ? 32 : 26;
      return `
        <g>
          <circle cx="${n.x}" cy="${n.y}" r="19" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />
          <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace, monospace" font-size="13.5" font-weight="800">${n.id}</text>
          <rect x="${n.x - pw / 2}" y="${n.y - 36}" width="${pw}" height="16" rx="8" fill="${pillBg}" />
          <text x="${n.x}" y="${n.y - 24.5}" text-anchor="middle" fill="#ffffff" font-family="ui-monospace, monospace" font-size="10" font-weight="800">${dLabel}</text>
        </g>
      `;
    }).join("");

    return `
      <defs>
        <marker id="${markerId}-norm" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#475569"/></marker>
        <marker id="${markerId}-spt" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="${mode === "dijk" ? "#2dd4bf" : "#22c55e"}"/></marker>
        <marker id="${markerId}-ok" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#22c55e"/></marker>
        <marker id="${markerId}-bad" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#f43f5e"/></marker>
        <marker id="${markerId}-skip" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#94a3b8"/></marker>
      </defs>
      ${edgeMarkup}
      ${nodeMarkup}
    `;
  }

  function renderDistTable(preset, stepData, mode) {
    const settledSet = new Set(stepData.settled || []);
    const wrongSet = new Set(stepData.wrongNodes || []);
    const rows = preset.nodes.map((n) => {
      const id = n.id;
      const d = fmtDist(stepData.dist[id]);
      const p = stepData.parent[id] || "NIL";
      const cls = wrongSet.has(id)
        ? "is-wrong"
        : stepData.relaxedNode === id
          ? (stepData.edgeState === "cycle" ? "is-wrong" : "is-relaxed")
          : settledSet.has(id)
            ? "is-settled"
            : "";
      const exp = preset.expected && preset.expected[id] !== undefined ? String(preset.expected[id]) : (preset.hasNegativeCycle ? "−∞" : "—");
      const status = mode === "dijk"
        ? (settledSet.has(id) ? (wrongSet.has(id) ? "LOCKED ✗" : "S") : "Q")
        : (stepData.isCycleCheck ? (stepData.cycleDetected ? "CYCLE!" : "OK") : `P${stepData.passNum}`);
      return `<tr><td class="is-settled">${id}</td><td class="${cls}">${d}</td><td>${p}</td><td>${exp}</td><td>${status}</td></tr>`;
    }).join("");

    return `
      <table class="s7-dist-table">
        <thead><tr><th>v</th><th>d[v]</th><th>π[v]</th><th>δ(s,v)</th><th>State</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function buildMarkup() {
    return `
      <!-- Hero Banner -->
      <section class="hero-card">
        <span class="eyebrow-tag" dir="ltr">STAGE 7 / 9 • ALGO7.PDF • DIJKSTRA (1959) • BELLMAN (1958) • CLRS CH. 22/24</span>
        <h1 class="hero-title">أقصر مسار من مصدر واحد: <span class="ltr-inline">Relaxation, Dijkstra &amp; Bellman-Ford</span></h1>
        <p class="hero-subtitle">
          يتعلّم هذا القسم وزن المسار <code class="ltr-inline">w(p)</code> وأقصر مسافة <code class="ltr-inline">δ(u,v)</code>،
          والعملية الأساسية <code class="ltr-inline">RELAX(u,v,w)</code>،
          ولماذا يُحقق <code class="ltr-inline">Dijkstra</code> كفاءة <code class="ltr-inline">O((V+E) log V)</code> عبر <code class="ltr-inline">min-heap</code> لكنه <strong>يخطئ بصمت</strong> عند وجود أوزان سالبة،
          وكيف يعالج <code class="ltr-inline">Bellman-Ford</code> الأوزان السالبة ويكشف الدورات السالبة في زمن <code class="ltr-inline">O(|V||E|)</code>.
        </p>
        <div class="stat-chips" style="margin-top:12px;">
          <span class="stat-chip">Dijkstra: <strong>O((V+E) log V)</strong> heap / <strong>O(V²)</strong> naive</span>
          <span class="stat-chip">Bellman-Ford: <strong>O(|V||E|)</strong></span>
          <span class="stat-chip">OSPFv2 (RFC 2328) vs. RIPv2 (RFC 2453)</span>
        </div>
      </section>

      <!-- Amber Slide Errata Notice (Algo7 Slide 16) -->
      <section class="s7-errata-banner" role="note" aria-label="تنبيه خطأ في شريحة 16">
        <span class="s7-errata-icon" aria-hidden="true">⚠️</span>
        <div>
          <strong>تنبيه تدقيق علمي (<span class="ltr-inline">Slide Errata Notice — Algo7.pdf, Slide 16</span>):</strong>
          في الشريحة 16 من المحاضرة، أعاد الرسم البياني على اليسار استخدام أوزان رسم <code class="ltr-inline">Dijkstra</code> بالخطأ
          (<code class="ltr-inline">10, 5, 1, 2, 3, 9, 4, 6, 7</code>)،
          بينما استخدم جدول التتبع على اليمين أوزان <code class="ltr-inline">Bellman-Ford</code> الصحيحة
          (<code class="ltr-inline">6, 7, -4, -3, -2, 8, 5, 9, 7, 2</code>) التي تُنتج <code class="ltr-inline">s=0, y=7, x=4, t=2, z=-2</code>.
          استُخدم الرسم الصحيح أدناه في الشكل <code class="ltr-inline">Figure 7.4</code> وفي ملف المختبر <code class="ltr-inline">seed_graphs.json</code>.
        </div>
      </section>

      <!-- 4 Source-Grounded Figures -->
      <section class="card" aria-labelledby="s7-figs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">SOURCE-GROUNDED FIGURES • ALGO7.PDF &amp; CLRS</span>
            <h2 id="s7-figs-title" class="card-title">الأشكال المرجعية الدقيقة من المحاضرة (<code class="ltr-inline">Algo7.pdf</code>)</h2>
          </div>
        </div>
        <div class="figures-grid">
          ${renderFigure("assets/stage7/fig7_1_relaxation.svg", "RELAX primitive two cases", "Figure 7.1 — Edge Relaxation Primitive RELAX(u,v,w) (Source: Algo7.pdf, Section 7, p. 6).")}
          ${renderFigure("assets/stage7/fig7_2_dijkstra_clrs.svg", "CLRS Dijkstra execution and shortest path tree", "Figure 7.2 — CLRS Dijkstra Execution & Shortest-Path Tree (Source: Algo7.pdf, Section 7, pp. 8–9).")}
          ${renderFigure("assets/stage7/fig7_3_negative_edge_and_cycle.svg", "Negative edge Dijkstra killer and negative weight cycle", "Figure 7.3 — Negative-Edge Counterexample & Negative-Weight Cycle (Source: Algo7.pdf, Section 7, pp. 12, 19).")}
          ${renderFigure("assets/stage7/fig7_4_bellman_ford_clrs.svg", "CLRS Bellman-Ford 4-pass convergence", "Figure 7.4 — CLRS Bellman-Ford 4-Pass Convergence (Source: Algo7.pdf, Section 7, p. 15).")}
        </div>
      </section>

      <!-- Interactive Race Visualizer -->
      <section class="card" aria-labelledby="s7-race-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">INTERACTIVE PLAYGROUND • SIDE-BY-SIDE RACE VISUALIZER</span>
            <h2 id="s7-race-title" class="card-title">سباق مباشر: <span class="ltr-inline">Dijkstra vs. Bellman-Ford</span></h2>
            <p class="card-desc">
              اختر أي رسم من رسوم <code class="ltr-inline">Algo7.pdf</code> الخمسة وشاهد التحديثات المتزامنة.
              اللون <strong style="color:var(--success);">الأخضر</strong> = استرخاء ناجح،
              <strong>الرمادي</strong> = تم تخطيها،
              و<strong style="color:var(--danger);">الأحمر</strong> = خطأ قفل صامت أو دورة سالبة مكتشفة.
            </p>
          </div>
        </div>

        <div class="s7-preset-grid" id="s7-preset-grid">
          ${Object.values(GRAPH_PRESETS).map((p) => `
            <button type="button" class="s7-preset-btn" data-s7-preset="${p.id}">
              <strong>${p.labelAr}</strong>
              <span>${p.meta}</span>
            </button>
          `).join("")}
        </div>

        <div id="s7-silent-alert" class="s7-silent-alert" hidden aria-live="assertive"></div>

        <div class="s7-controls-bar">
          <div class="s7-step-controls">
            <button type="button" id="s7-prev-btn" class="btn btn-secondary btn-compact">السابق</button>
            <button type="button" id="s7-play-btn" class="btn btn-primary btn-compact">تشغيل</button>
            <button type="button" id="s7-next-btn" class="btn btn-secondary btn-compact">التالي</button>
            <button type="button" id="s7-end-btn" class="btn btn-secondary btn-compact">النتيجة النهائية</button>
            <button type="button" id="s7-reset-btn" class="btn btn-secondary btn-compact">إعادة</button>
          </div>
          <span id="s7-step-counter" class="n-value-badge" dir="ltr">Step 1 / 1</span>
        </div>

        <div class="s7-race-grid">
          <!-- Dijkstra Lane -->
          <article id="s7-lane-dijk" class="s7-lane">
            <div class="s7-lane-head">
              <h3 class="s7-lane-title">Dijkstra (Greedy Min-PQ)</h3>
              <span id="s7-dijk-phase" class="s7-lane-badge is-dijk">INIT</span>
            </div>
            <div class="s7-svg-stage"><svg id="s7-dijk-svg" viewBox="0 0 430 300"></svg></div>
            <div class="s7-status-strip" id="s7-dijk-strip"></div>
            <div id="s7-dijk-table"></div>
            <div class="s7-step-note" id="s7-dijk-note"></div>
          </article>

          <!-- Bellman-Ford Lane -->
          <article id="s7-lane-bf" class="s7-lane">
            <div class="s7-lane-head">
              <h3 class="s7-lane-title">Bellman-Ford (|V|-1 Passes + Check)</h3>
              <span id="s7-bf-phase" class="s7-lane-badge is-bf">INIT</span>
            </div>
            <div class="s7-svg-stage"><svg id="s7-bf-svg" viewBox="0 0 430 300"></svg></div>
            <div class="s7-status-strip" id="s7-bf-strip"></div>
            <div id="s7-bf-table"></div>
            <div class="s7-step-note" id="s7-bf-note"></div>
          </article>
        </div>
      </section>

      <!-- Side-by-Side Working vs. Failing Panel -->
      <section class="card" aria-labelledby="s7-contrast-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING • SILENT WRONG ANSWERS &amp; NEGATIVE CYCLES</span>
            <h2 id="s7-contrast-title" class="card-title">مقارنة التنفيذ الآمن مع الأعطال الخوارزمية الحقيقية</h2>
          </div>
        </div>
        ${renderWorkingVsFailing()}
      </section>

      <!-- Real Runtime Lab Command Bridge -->
      <section class="card" aria-labelledby="s7-lab-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • LAB/STAGE7_SHORTEST_PATHS/</span>
            <h2 id="s7-lab-title" class="card-title">جسر المختبر الحقيقي (<code class="ltr-inline">Python / Docker</code>)</h2>
            <p class="card-desc">تحقق فعلياً من فشل ديكسترا الصامت وتناقص المسافات إلى <code class="ltr-inline">-∞</code> في بيئة Python حقيقية، ثم تأكد من اجتياز الاختبارات الـ 6 في <code class="ltr-inline">fixed_demo.py</code>.</p>
          </div>
        </div>
        <div class="lab-command-list">
          ${LAB_ITEMS.map((item) => `
            <div class="lab-cmd-item">
              <div class="lab-cmd-top">
                <label class="lab-check-label">
                  <input type="checkbox" data-s7-lab-id="${item.id}" />
                  <span>${item.title}</span>
                </label>
                <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">${item.fileLabel}</span>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdDocker}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s7-copy='${item.cmdDocker}'>نسخ Docker</button>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdLocal}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s7-copy='${item.cmdLocal}'>نسخ Python</button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Verified Sources Reference Card -->
      <section class="card" aria-labelledby="s7-src-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">VERIFIED PAPERS, RFCS &amp; DOCS</span>
            <h2 id="s7-src-title" class="card-title">مراجع المرحلة 7 الموثّقة</h2>
          </div>
        </div>
        <div class="s7-source-grid">
          ${SOURCES_LIST.map((s) => `
            <div class="s7-source-card">
              <span class="eyebrow-tag" style="font-size:0.68rem;" dir="ltr">${s.tag}</span>
              <strong style="font-size:0.88rem;" dir="ltr">${s.label}</strong>
              <a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.url}</a>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Micro-Check Gate (Unlocks Stage 8) -->
      <section class="card" aria-labelledby="s7-quiz-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • PASS ≥ 2 / 3 TO UNLOCK STAGE 8</span>
            <h2 id="s7-quiz-title" class="card-title">بوابة التحقق السريع للمرحلة 7</h2>
            <p class="card-desc">اجتز 2 من 3 أسئلة لفتح المرحلة الثامنة (<code class="ltr-inline">Algo8_Greedy_Huffman.pdf</code>: الأسلوب الجشع وترميز هوفمان) تلقائياً.</p>
          </div>
        </div>
        <div class="quiz-questions">
          ${MICRO_CHECK.map((q) => `
            <article class="quiz-card" data-s7-q="${q.id}">
              <h3 class="quiz-q-title">${q.prompt}</h3>
              <div class="quiz-options">
                ${q.options.map((opt) => `
                  <label class="quiz-option">
                    <input type="radio" name="s7_${q.id}" value="${opt.key}" />
                    <span>${opt.text}</span>
                  </label>
                `).join("")}
              </div>
              <div class="quiz-feedback" hidden></div>
            </article>
          `).join("")}
        </div>
        <div class="quiz-actions">
          <button type="button" id="s7-submit-quiz" class="btn btn-primary">تصحيح الإجابات</button>
          <button type="button" id="s7-go-stage8" class="btn btn-accent-outline" hidden>الانتقال إلى المرحلة 8 ←</button>
        </div>
        <div id="s7-quiz-result" class="quiz-result-banner" hidden aria-live="polite"></div>
      </section>
    `;
  }

  function renderStage7(container, app) {
    container.innerHTML = buildMarkup();

    let activePresetId = "slide12_neg_edge";
    let dijkSteps = [];
    let bfSteps = [];
    let stepIdx = 0;
    let playTimer = null;

    const prevBtn = container.querySelector("#s7-prev-btn");
    const playBtn = container.querySelector("#s7-play-btn");
    const nextBtn = container.querySelector("#s7-next-btn");
    const endBtn = container.querySelector("#s7-end-btn");
    const resetBtn = container.querySelector("#s7-reset-btn");
    const stepCounter = container.querySelector("#s7-step-counter");
    const silentAlert = container.querySelector("#s7-silent-alert");

    const dijkLane = container.querySelector("#s7-lane-dijk");
    const dijkPhase = container.querySelector("#s7-dijk-phase");
    const dijkSvg = container.querySelector("#s7-dijk-svg");
    const dijkStrip = container.querySelector("#s7-dijk-strip");
    const dijkTable = container.querySelector("#s7-dijk-table");
    const dijkNote = container.querySelector("#s7-dijk-note");

    const bfLane = container.querySelector("#s7-lane-bf");
    const bfPhase = container.querySelector("#s7-bf-phase");
    const bfSvg = container.querySelector("#s7-bf-svg");
    const bfStrip = container.querySelector("#s7-bf-strip");
    const bfTable = container.querySelector("#s7-bf-table");
    const bfNote = container.querySelector("#s7-bf-note");

    function maxSteps() {
      return Math.max(dijkSteps.length, bfSteps.length, 1);
    }

    function stopPlay() {
      if (playTimer) {
        window.clearInterval(playTimer);
        playTimer = null;
      }
      playBtn.textContent = "تشغيل";
    }

    function renderStep() {
      const preset = GRAPH_PRESETS[activePresetId];
      const total = maxSteps();
      const dStep = dijkSteps[Math.min(stepIdx, dijkSteps.length - 1)];
      const bStep = bfSteps[Math.min(stepIdx, bfSteps.length - 1)];

      stepCounter.textContent = `Step ${stepIdx + 1} / ${total}`;
      prevBtn.disabled = stepIdx <= 0;
      nextBtn.disabled = stepIdx >= total - 1;

      const dHasWrong = (dStep.wrongNodes || []).length > 0 || (dStep.edgeState === "cycle");
      dijkLane.className = `s7-lane${dHasWrong ? " is-corrupted" : (dStep.phase === "DONE" ? " is-ok" : "")}`;
      dijkPhase.className = `s7-lane-badge ${dHasWrong ? "is-danger" : "is-dijk"}`;
      dijkPhase.textContent = dHasWrong ? "WRONG ANSWER ✗" : dStep.phase;
      dijkSvg.setAttribute("viewBox", preset.viewBox);
      dijkSvg.innerHTML = renderLaneSvg(preset, dStep, "dijk");
      dijkStrip.innerHTML = `<span style="color:var(--text-muted);">S =</span> ${dStep.settled.length ? dStep.settled.map((v) => `<span class="s7-chip">${v}</span>`).join("") : "<span>∅</span>"}`;
      dijkTable.innerHTML = renderDistTable(preset, dStep, "dijk");
      dijkNote.innerHTML = dStep.note;

      bfLane.className = `s7-lane${bStep.cycleDetected ? " is-corrupted" : (bStep.isCycleCheck ? " is-ok" : "")}`;
      bfPhase.className = `s7-lane-badge ${bStep.cycleDetected ? "is-danger" : "is-bf"}`;
      bfPhase.textContent = bStep.cycleDetected ? "NEGATIVE CYCLE!" : bStep.passLabel;
      bfSvg.setAttribute("viewBox", preset.viewBox);
      bfSvg.innerHTML = renderLaneSvg(preset, bStep, "bf");
      bfStrip.innerHTML = bStep.cycleDetected
        ? `<span class="s7-chip is-cycle">Pass |V|=${preset.nodes.length}: NEGATIVE CYCLE DETECTED!</span>`
        : `<span class="s7-chip is-pass">${bStep.passLabel}</span> <span style="color:var(--text-muted);">|E|=${preset.edges.length} edges/pass</span>`;
      bfTable.innerHTML = renderDistTable(preset, bStep, "bf");
      bfNote.innerHTML = bStep.note;

      // Silent wrong answer crimson banner specifically triggered on Preset #2 (and warning on #4)
      if (preset.id === "slide12_neg_edge" && (dHasWrong || dStep.settled.includes("2"))) {
        silentAlert.hidden = false;
        silentAlert.innerHTML = `
          <strong>🚨 SILENT WRONG ANSWER DETECTED!</strong>
          في هذا الرسم (<code class="ltr-inline">1→2: 3, 1→3: 5, 3→4: 2, 4→2: -10</code>)،
          أقفل <code class="ltr-inline">Dijkstra</code> العقدة <code class="ltr-inline">2</code> نهائياً داخل المجموعة <code class="ltr-inline">S</code>
          بقيمة <code class="ltr-inline">d[2] = 3</code> <strong>قبل</strong> اكتشاف المسار الأرخص
          <code class="ltr-inline">1 → 3 → 4 → 2</code> ذي التكلفة الحقيقية <strong><code class="ltr-inline">-3</code></strong>!
          شاهد على اليسار كيف يلتقط <code class="ltr-inline">Bellman-Ford</code> القيمة الصحيحة <code class="ltr-inline">-3</code>.
        `;
      } else if (preset.id === "slide19_neg_cycle" && bStep.cycleDetected) {
        silentAlert.hidden = false;
        silentAlert.innerHTML = `
          <strong>🚨 دورة سالبة مكتشفة (<span class="ltr-inline">Algo7.pdf Slide 19</span>):</strong>
          الدورة <code class="ltr-inline">2 → 4 → 3 → 2</code> تساوي <code class="ltr-inline">5 + 3 + (-10) = -2 &lt; 0</code>.
          لا يمكن لأي خوارزمية إيجاد أقصر مسار لأن المسافات تتناقص بلا نهاية (<code class="ltr-inline">-∞</code>)،
          وقد كشفها <code class="ltr-inline">Bellman-Ford</code> في التمرير <code class="ltr-inline">|V| = 4</code> بينما عجز <code class="ltr-inline">Dijkstra</code> عن كشفها!
        `;
      } else if (preset.id === "slide12_neg_edge") {
        silentAlert.hidden = false;
        silentAlert.innerHTML = `
          <strong>⚠ تحذير مسبق — اضغط "التالي" أو "تشغيل":</strong>
          هذا هو فخ الشريحة 12 الشهير؛ راقب لحظة سحب العقدة <code class="ltr-inline">2</code> بقيمة <code class="ltr-inline">3</code> في <code class="ltr-inline">Dijkstra</code>!
        `;
      } else {
        silentAlert.hidden = true;
      }
    }

    function selectPreset(id) {
      stopPlay();
      activePresetId = id;
      const preset = GRAPH_PRESETS[id];
      dijkSteps = buildDijkstraTrace(preset);
      bfSteps = buildBellmanFordTrace(preset);
      stepIdx = 0;
      container.querySelectorAll("[data-s7-preset]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.s7Preset === id);
      });
      renderStep();
    }

    container.querySelectorAll("[data-s7-preset]").forEach((btn) => {
      btn.addEventListener("click", () => selectPreset(btn.dataset.s7Preset));
    });

    prevBtn.addEventListener("click", () => { stopPlay(); if (stepIdx > 0) { stepIdx -= 1; renderStep(); } });
    nextBtn.addEventListener("click", () => { stopPlay(); if (stepIdx < maxSteps() - 1) { stepIdx += 1; renderStep(); } });
    endBtn.addEventListener("click", () => { stopPlay(); stepIdx = maxSteps() - 1; renderStep(); });
    resetBtn.addEventListener("click", () => { stopPlay(); stepIdx = 0; renderStep(); });
    playBtn.addEventListener("click", () => {
      if (playTimer) { stopPlay(); return; }
      if (stepIdx >= maxSteps() - 1) stepIdx = 0;
      playBtn.textContent = "إيقاف";
      playTimer = window.setInterval(() => {
        if (stepIdx < maxSteps() - 1) {
          stepIdx += 1;
          renderStep();
        } else {
          stopPlay();
        }
      }, 650);
    });

    /* Working vs Failing Tabs */
    const failBody = container.querySelector("#s7-failing-body");
    function renderFailTab(key) {
      const item = FAIL_CASES[key] || FAIL_CASES.dijkstra_neg;
      container.querySelectorAll("[data-s7-fail]").forEach((b) => b.classList.toggle("is-active", b.dataset.s7Fail === key));
      failBody.innerHTML = `
        <h3 style="margin:0;font-size:0.96rem;">${item.title}</h3>
        <pre class="code-block">${item.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">${item.desc}</p>
      `;
    }
    container.querySelectorAll("[data-s7-fail]").forEach((b) => {
      b.addEventListener("click", () => renderFailTab(b.dataset.s7Fail));
    });

    /* Lab Copy & Verification Checkboxes */
    container.querySelectorAll("[data-s7-copy]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.s7Copy));
    });
    const initState = app.getState();
    container.querySelectorAll("[data-s7-lab-id]").forEach((cb) => {
      const id = cb.dataset.s7LabId;
      cb.checked = Boolean(initState.labChecklist && initState.labChecklist[id]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        const nextChecklist = { ...latest.labChecklist, [id]: cb.checked };
        const bothDone = Boolean(nextChecklist.s7_broken && nextChecklist.s7_fixed);
        const nextLabVerified = { ...(latest.labVerified || {}), "7": bothDone };
        app.updateState({ labChecklist: nextChecklist, labVerified: nextLabVerified });
      });
    });

    /* Micro-Check Gate (Unlocks Stage 8) */
    const submitBtn = container.querySelector("#s7-submit-quiz");
    const goStage8Btn = container.querySelector("#s7-go-stage8");
    const resultBanner = container.querySelector("#s7-quiz-result");

    function showPass(score) {
      resultBanner.hidden = false;
      resultBanner.className = "quiz-result-banner passed";
      resultBanner.innerHTML = `<span><strong>🎉 أحسنت! نتيجتك ${score} / 3</strong> — اجتزت بوابة التحقق وتم فتح المرحلة 8 (الأسلوب الجشع وترميز هوفمان) تلقائياً!</span>`;
      goStage8Btn.hidden = false;
    }

    if (initState.completedMicroChecks && initState.completedMicroChecks["stage-7"]) {
      showPass(initState.stageScores["stage-7"] ?? 3);
    }

    goStage8Btn.addEventListener("click", () => app.navigateTo("stage-8"));

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      MICRO_CHECK.forEach((q) => {
        const card = container.querySelector(`[data-s7-q="${q.id}"]`);
        const checked = container.querySelector(`input[name="s7_${q.id}"]:checked`);
        const feedback = card.querySelector(".quiz-feedback");
        card.classList.remove("is-correct", "is-wrong");

        if (!checked) {
          unanswered += 1;
          feedback.hidden = false;
          feedback.className = "quiz-feedback wrong";
          feedback.textContent = "اختر إجابة لهذا السؤال أولاً قبل التصحيح.";
          return;
        }

        const ok = checked.value === q.answer;
        if (ok) score += 1;
        card.classList.add(ok ? "is-correct" : "is-wrong");
        feedback.hidden = false;
        feedback.className = `quiz-feedback ${ok ? "correct" : "wrong"}`;
        feedback.textContent = ok ? q.explainOk : q.explainNo;
      });

      if (unanswered > 0) {
        app.showToast("أكمل الإجابة على جميع الأسئلة الثلاثة ثم اضغط تصحيح.");
        return;
      }

      const passed = score >= 2;
      app.completeMicroCheck("stage-7", score, passed);

      if (passed) {
        showPass(score);
      } else {
        resultBanner.hidden = false;
        resultBanner.className = "quiz-result-banner failed";
        resultBanner.innerHTML = `<span><strong>نتيجتك ${score} / 3</strong> — تحتاج إلى 2/3 على الأقل لفتح المرحلة 8. راجع الملاحظات ثم أعد المحاولة.</span>`;
      }
    });

    /* Initialize */
    selectPreset("slide12_neg_edge");
    renderFailTab("dijkstra_neg");
  }

  window.LabApp.registerStage("stage-7", {
    title: "أقصر مسار: ديكسترا وبيلمان-فورد",
    render: renderStage7
  });
})();
