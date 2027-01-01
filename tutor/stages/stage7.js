/* ============================================================================
   Stage 7: Single-Source Shortest Paths — Weighted BFS Failure, Relaxation,
   Dijkstra's Algorithm & Bellman-Ford Algorithm with Loop Invariant Proof
   Sources: Algo7.pdf, Section 6,7.pdf (Slides 19–60), Dijkstra (1959),
            Bellman (1958), CLRS Ch. 22/24
   Registers into window.LabApp as 'stage-7' without mutating Stages 1–6
   ============================================================================ */
(function () {
  "use strict";

  const INF = Number.POSITIVE_INFINITY;
  const W_SCALES = [1, 10, 100, 10000, 1000000];

  /* Exact 6 graph presets matching lab/stage7_shortest_paths/seed_graphs.json */
  const GRAPH_PRESETS = {
    clrs_dijkstra: {
      id: "clrs_dijkstra",
      labelAr: "1. CLRS Dijkstra (موجب)",
      meta: "{s,t,x,y,z} • w ≥ 0 • Algo7 pp. 8–9",
      source: "Algo7.pdf Slides 4, 8–9",
      start: "s",
      hasNegativeEdge: false,
      hasNegativeCycle: false,
      synchronousTrace: false,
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
      meta: "Algo7 p. 12 • 4→2: −10 • No Cycle",
      source: "Algo7.pdf Slide 12",
      start: "1",
      hasNegativeEdge: true,
      hasNegativeCycle: false,
      synchronousTrace: false,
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
      meta: "{s,t,x,y,z} ≈ Sec 6,7 {z,u,v,x,y}",
      source: "Algo7.pdf pp. 15–16; Section 6,7.pdf pp. 39–43",
      start: "s",
      hasNegativeEdge: true,
      hasNegativeCycle: false,
      synchronousTrace: false,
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
    sec67_8vertex_invariant: {
      id: "sec67_8vertex_invariant",
      labelAr: "4. رسم 8 عُقد (Loop Invariant)",
      meta: "Sec 6,7 pp. 51–59 • {S, A..G} • 7 Passes",
      source: "Section 6,7.pdf Slides 51–59",
      start: "S",
      hasNegativeEdge: true,
      hasNegativeCycle: false,
      synchronousTrace: true,
      viewBox: "0 0 430 300",
      nodes: [
        { id: "S", x: 152, y: 54 },
        { id: "A", x: 274, y: 54 },
        { id: "B", x: 368, y: 134 },
        { id: "C", x: 368, y: 208 },
        { id: "D", x: 278, y: 258 },
        { id: "E", x: 152, y: 258 },
        { id: "F", x: 62, y: 196 },
        { id: "G", x: 62, y: 122 }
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
      milestoneNote: {
        3: "★ Sec 6,7 Slide 54: العقدة A ثَبُتت بقيمة 5 (المسار S→G→F→A، 3 حواف)!",
        5: "★ Sec 6,7 Slide 56: العقدة B ثَبُتت بقيمة 5 (المسار S→G→F→A→E→B، 5 حواف)!",
        7: "★ Sec 6,7 Slide 58: العقدة D (وجميع العقد) ثَبُتت بقيمة 9 (7 حواف = |V|−1)!"
      }
    },
    sec67_neg_cycle_abcde: {
      id: "sec67_neg_cycle_abcde",
      labelAr: "5. دورة سالبة {A,B,C,D,E}",
      meta: "Sec 6,7 pp. 34, 49 • D→E→C→D = −2",
      source: "Section 6,7.pdf Slides 34, 49",
      start: "A",
      hasNegativeEdge: true,
      hasNegativeCycle: true,
      synchronousTrace: false,
      viewBox: "0 0 430 300",
      nodes: [
        { id: "A", x: 66, y: 152 },
        { id: "B", x: 182, y: 78 },
        { id: "D", x: 328, y: 78 },
        { id: "C", x: 182, y: 226 },
        { id: "E", x: 328, y: 226 }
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
      labelAr: "6. تدريب 7 عُقد (Slide 18)",
      meta: "DAG • {1..7} • w ∈ {−2..6}",
      source: "Algo7.pdf Slide 18",
      start: "1",
      hasNegativeEdge: true,
      hasNegativeCycle: false,
      synchronousTrace: false,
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

  const WF_CONFIG = {
    idPrefix: "s7-wf",
    workingTitle: "heapq Dijkstra (with w ≥ 0 guard) + Full Bellman-Ford (pass |V|)",
    workingCode: `import heapq, math

def dijkstra_safe(nodes, edges, start):
    for u, v, w in edges:
        if w < 0:
            raise ValueError(f"Negative weight w={w} on {u}->{v}")
    adj = {u: [] for u in nodes}
    for u, v, w in edges: adj[u].append((v, w))
    dist = {u: math.inf for u in nodes}; dist[start] = 0
    pq = [(0, start)]
    while pq:
        d_u, u = heapq.heappop(pq)
        if d_u > dist[u]: continue  # O((V+E) log V), independent of W!
        for v, w in adj[u]:
            if d_u + w < dist[v]:
                dist[v] = d_u + w
                heapq.heappush(pq, (dist[v], v))
    return dist

def bellman_ford_full(nodes, edges, start):
    dist = {u: math.inf for u in nodes}; dist[start] = 0
    for _ in range(len(nodes) - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] != math.inf and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w; changed = True
        if not changed: break
    for u, v, w in edges:  # Pass |V|: mandatory negative-cycle check!
        if dist[u] != math.inf and dist[u] + w < dist[v]:
            raise RuntimeError(f"Negative cycle via ({u}->{v}, w={w})")
    return dist`,
    workingDesc: "زمن Dijkstra لا يعتمد إطلاقاً على كِبَر الأوزان (يحل W = 10⁹ بثلاث عمليات سحب فقط!) ويرفض الأوزان السالبة صراحةً؛ بينما يضمن Bellman-Ford صحة النتيجة ويكشف أي دورة سالبة في التمرير |V|.",
    failTabs: [
      {
        id: "weighted_bfs",
        label: "1. Weighted BFS",
        title: "فشل #1: تقسيم الحواف لوحدات BFS (Pseudo-Polynomial OOM)",
        code: `# Expanding triangle {A-B: W, B-C: W/2, A-C: 2W} at W = 2,000,000
for u, v, w in [("A","B", 2_000_000), ("B","C", 1_000_000), ("A","C", 4_000_000)]:
    prev = u
    for k in range(w - 1):  # Creates 6,999,997 dummy nodes on a 3-node graph!
        dummy = f"{u}_{v}_{k}"
        adj[prev].append(dummy); adj[dummy].append(prev)
        prev = dummy
# Result inside 128MB container: OOM / SIGALRM timeout!`,
        desc: "لأن زمن التشغيل هنا يعتمد على قيمة الأوزان O(Σw) وليس على عدد العقد |V|، ينفجر الاستهلاك للذاكرة والزمن على مثلث مكوّن من 3 عقد فقط!"
      },
      {
        id: "neg_dijkstra",
        label: "2. Dijkstra السالب",
        title: "فشل #2: ديكسترا على حافة سالبة (Silent Wrong Answer)",
        code: `def dijkstra_no_guard(adj, start):
    dist = {u: math.inf for u in adj}; dist[start] = 0
    settled = set(); pq = [(0, start)]
    while pq:
        d_u, u = heapq.heappop(pq)
        if u in settled: continue
        settled.add(u)  # ← Locks vertex 2 permanently at d[2] = 3!
        for v, w in adj[u]:
            if v in settled: continue  # ← Ignores 4 -> 2 (-10)!
            if d_u + w < dist[v]:
                dist[v] = d_u + w; heapq.heappush(pq, (dist[v], v))
    return dist  # Silently outputs d[2] = 3 instead of -3!`,
        desc: "أخطر الأعطال: لا يُصدر خطأ ولا ينهار، بل يعيد إجابة خاطئة بصمت تام لأن الافتراض الجشع (w ≥ 0) انكسر."
      },
      {
        id: "unchecked_cycle",
        label: "3. نسيان التمرير |V|",
        title: "فشل #3: بيلمان-فورد بدون التمرير |V| على دورة {A..E}",
        code: `def bellman_ford_no_check(nodes, edges, start):
    dist = {u: math.inf for u in nodes}; dist[start] = 0
    for _ in range(len(nodes) - 1):
        for u, v, w in edges:
            if dist[u] != math.inf and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    # ← Missing pass |V| on {A..E} (D->E:5, E->C:3, C->D:-10 = -2)!
    return dist  # Drifting garbage: -2, -4, -6, -8 ...`,
        desc: "في رسم Section 6,7 Slides 34 & 49، مجموع الدورة D→E→C→D يساوي −2. إغفال التمرير |V| يُعيد أرقاماً عشوائية تتناقص بلا نهاية."
      }
    ]
  };

  const LAB_ITEMS = [
    {
      id: "s7_weighted_bfs",
      title: "تشغيل --mode weighted_bfs (مهلة SIGALRM لتقسيم مثلث W=10,000,000)",
      fileLabel: "exit 1 • OOM/SIGALRM",
      cmdDocker: "docker run --rm --memory=128m --memory-swap=128m -v \"$PWD/lab:/lab\" -w /lab python:3.11-slim python stage7_shortest_paths/broken_demo.py --mode weighted_bfs",
      cmdLocal: "python3 lab/stage7_shortest_paths/broken_demo.py --mode weighted_bfs"
    },
    {
      id: "s7_neg_dijkstra",
      title: "تشغيل --mode neg_dijkstra (قفل ديكسترا الصامت d[2]=3 بدل -3)",
      fileLabel: "exit 1 • Silent Bug",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage7_shortest_paths/broken_demo.py --mode neg_dijkstra",
      cmdLocal: "python3 lab/stage7_shortest_paths/broken_demo.py --mode neg_dijkstra"
    },
    {
      id: "s7_unchecked_cycle",
      title: "تشغيل --mode unchecked_cycle (تناقص لا نهائي على دورة {A..E})",
      fileLabel: "exit 1 • Missed Cycle",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage7_shortest_paths/broken_demo.py --mode unchecked_cycle",
      cmdLocal: "python3 lab/stage7_shortest_paths/broken_demo.py --mode unchecked_cycle"
    },
    {
      id: "s7_fixed",
      title: "تشغيل fixed_demo.py (heapq Dijkstra على W=10⁹ + Bellman-Ford الكامل لـ 8 عُقد)",
      fileLabel: "exit 0 • 8 Assertions",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage7_shortest_paths/fixed_demo.py",
      cmdLocal: "python3 lab/stage7_shortest_paths/fixed_demo.py"
    }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) لماذا يفشل أسلوب تقسيم الحواف الموزونة إلى حواف وحدة لتشغيل BFS على الشبكات الحقيقية (Section 6,7.pdf Slides 27–31)؟",
      options: [
        { key: "a", text: "لأن زمن التشغيل والذاكرة يصبحان شبه-كثيرَي حدود (Pseudo-polynomial) ويعتمدان على قيمة الأوزان O(Σw) لا على |V| و|E|، فيُهدر BFS مئات أو ملايين المستويات الفارغة." },
        { key: "b", text: "لأن BFS لا يستطيع إطلاقاً إيجاد أقصر مسار حتى عندما تكون كل الأوزان مساوية لـ 1." },
        { key: "c", text: "لأن تقسيم الحواف يُدخل أوزاناً سالبة تلقائياً إلى الرسم البياني." }
      ],
      answer: "a",
      explainOk: "✓ دقيق! في مثلث {A-B: 100, B-C: 50, A-C: 200} يهدر BFS مئة مستوى فارغ قبل الوصول إلى B؛ وعند W=10⁷ ينهار الـ RAM بينما Dijkstra يحله بـ 3 عمليات سحب فقط.",
      explainNo: "✗ راجع Module A والشكل Figure 7.1: المشكلة الجوهرية هي اعتماد الزمن والذاكرة على مقدار الوزن W (تضخّم العقد الوهمية 3.5W − 3)."
    },
    {
      id: "q2",
      prompt: "2) اذكر ثابت الحلقة (Loop Invariant) في خوارزمية Bellman-Ford بعد التكرار رقم i، ولماذا يكفي |V| − 1 تكراراً عند غياب الدورات السالبة؟",
      options: [
        { key: "a", text: "بعد التكرار i، كل عقدة لها أقصر مسار من s مكوّن من ≤ i حافة تمتلك مسافتها الدقيقة δ(s,v). ولأن أي مسار بسيط يحتوي على |V|−1 حافة على الأكثر، فإن |V|−1 تكراراً تكفي دائماً." },
        { key: "b", text: "بعد التكرار i، تكون أول i حواف في الرسم قد حُذفت، و|V|−1 تكراراً تضمن إزالة كل الدورات." },
        { key: "c", text: "بعد التكرار i، تكون العقد ذات أقل درجة فقط مستقرة؛ ويكفي |V|−1 لأن كل رسم متصل يحتوي على شجرة." }
      ],
      answer: "a",
      explainOk: "✓ ممتاز! هذا بالضبط نص ثابت الحلقة في Section 6,7.pdf Slide 59، ويُثبت بالاستقراء الرياضي أن التكرار |V|−1 يُثبّت جميع المسارات البسيطة (مثل S→G→F→A→E→B→C→D ذي الـ 7 حواف).",
      explainNo: "✗ راجع Figure 7.4 ونص ثابت الحلقة: بعد التكرار i تضمن الخوارزمية دقة كل مسار أقصر طوله ≤ i حافة، وأطول مسار بسيط في رسم من |V| عقدة له |V|−1 حافة."
    },
    {
      id: "q3",
      prompt: "3) على رسم Algo7.pdf Slide 12 (1→2: 3, 1→3: 5, 3→4: 2, 4→2: −10)، ما القيمة الخاطئة التي يقفلها Dijkstra للعقدة 2 مقابل δ(1, 2) الحقيقية؟",
      options: [
        { key: "a", text: "يقفل d[2] = 3 (خطأ صامت)، بينما المسافة الحقيقية δ(1, 2) = −3 عبر المسار 1 → 3 → 4 → 2." },
        { key: "b", text: "يقفل d[2] = 7 (خطأ)، بينما المسافة الحقيقية δ(1, 2) = 3." },
        { key: "c", text: "يجد −3 تلقائياً لأن min-heap يعيد فتح العقد المقفلة عند اكتشاف حافة سالبة." }
      ],
      answer: "a",
      explainOk: "✓ صحيح تماماً! لأن 3 < 5، يسحب Dijkstra العقدة 2 ويقفلها في S قبل زيارة 3 ثم 4، فلا يلتقط الحافة 4→2 (−10) التي تُعطي 5 + 2 − 10 = −3.",
      explainNo: "✗ جرّب Preset #2 في Module B: العقدة 2 تُقفل خطأً بقيمة 3، بينما المسار الحقيقي 1→3→4→2 وزنه 5+2−10 = −3."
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
  function formatInt(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  /* Compute minimum-hop shortest-path lengths (for honest Loop Invariant badge) */
  function computeHopBoundGuaranteed(preset, passNum) {
    if (preset.hasNegativeCycle) return [];
    const nodes = preset.nodes.map((n) => n.id);
    const start = preset.start;
    const dist = {};
    nodes.forEach((u) => { dist[u] = INF; });
    dist[start] = 0;

    // Exact Bellman-Ford DP: dp[k][v] = shortest walk of <= k edges
    const dp = [cloneObj(dist)];
    for (let k = 1; k <= nodes.length - 1; k++) {
      const next = cloneObj(dp[k - 1]);
      preset.edges.forEach((e) => {
        if (dp[k - 1][e.from] !== INF && dp[k - 1][e.from] + e.weight < next[e.to]) {
          next[e.to] = dp[k - 1][e.from] + e.weight;
        }
      });
      dp.push(next);
    }
    const finalDist = dp[nodes.length - 1];
    const kClamped = Math.max(0, Math.min(passNum, nodes.length - 1));
    return nodes.filter((u) => dp[kClamped][u] === finalDist[u] && finalDist[u] !== INF);
  }

  /* Build step-by-step Dijkstra trace (locks settled set S — fails on w < 0) */
  function buildDijkstraSteps(preset) {
    const nodes = preset.nodes.map((n) => n.id);
    const adj = {};
    nodes.forEach((u) => { adj[u] = []; });
    preset.edges.forEach((e) => adj[e.from].push(e));

    const dist = {};
    const parent = {};
    nodes.forEach((u) => { dist[u] = INF; parent[u] = null; });
    dist[preset.start] = 0;

    const settled = [];
    const settledSet = new Set();
    const steps = [{
      phase: "INIT",
      activeEdge: null,
      edgeState: "none",
      relaxedNode: null,
      currentNode: preset.start,
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      settled: [],
      wrongNodes: [],
      note: `INITIALIZE-SINGLE-SOURCE (O(V)): d[${preset.start}] = 0 وباقي العقد ∞.`
    }];

    while (settledSet.size < nodes.length) {
      let bestU = null;
      let bestD = INF;
      for (const u of nodes) {
        if (!settledSet.has(u) && dist[u] < bestD) {
          bestD = dist[u];
          bestU = u;
        }
      }
      if (bestU === null) break;

      settled.push(bestU);
      settledSet.add(bestU);

      const wrongNow = nodes.filter((u) =>
        settledSet.has(u) &&
        preset.expected &&
        preset.expected[u] !== undefined &&
        dist[u] !== preset.expected[u]
      );

      steps.push({
        phase: `EXTRACT ${bestU}`,
        activeEdge: null,
        edgeState: "none",
        relaxedNode: null,
        currentNode: bestU,
        dist: cloneObj(dist),
        parent: cloneObj(parent),
        settled: settled.slice(),
        wrongNodes: wrongNow,
        note: wrongNow.length
          ? `✗ تم قفل ${bestU} في S بقيمة d[${bestU}]=${dist[bestU]} بينما القيمة الحقيقية δ(${preset.start},${bestU})=${preset.expected[bestU]}!`
          : `EXTRACT-MIN(Q) → قُفلت العقدة ${bestU} في S بقيمة d[${bestU}] = ${dist[bestU]}.`
      });

      for (const e of adj[bestU]) {
        const v = e.to;
        const w = e.weight;
        const cand = dist[bestU] + w;
        const alreadySettled = settledSet.has(v);

        if (!alreadySettled && cand < dist[v]) {
          const old = fmtDist(dist[v]);
          dist[v] = cand;
          parent[v] = bestU;
          steps.push({
            phase: `RELAX (${bestU}→${v})`,
            activeEdge: edgeKey(bestU, v),
            edgeState: "relaxed",
            relaxedNode: v,
            currentNode: bestU,
            dist: cloneObj(dist),
            parent: cloneObj(parent),
            settled: settled.slice(),
            wrongNodes: wrongNow,
            note: `RELAX(${bestU}, ${v}, ${w}): ${old} > ${dist[bestU]} + (${w}) ⇒ d[${v}] = ${cand}, π[${v}] = ${bestU}.`
          });
        } else {
          const missedNeg = alreadySettled && cand < dist[v];
          steps.push({
            phase: missedNeg ? `MISSED (${bestU}→${v})` : `SKIP (${bestU}→${v})`,
            activeEdge: edgeKey(bestU, v),
            edgeState: missedNeg ? "cycle" : "skipped",
            relaxedNode: missedNeg ? v : null,
            currentNode: bestU,
            dist: cloneObj(dist),
            parent: cloneObj(parent),
            settled: settled.slice(),
            wrongNodes: missedNeg ? Array.from(new Set([...wrongNow, v])) : wrongNow,
            note: missedNeg
              ? `✗ خطأ صامت! الحافة ${bestU}→${v} (${w}) تعطي ${cand} < ${dist[v]} لكن ${v} مقفلة في S ولن تُحدّث!`
              : `لا تحسّن عبر ${bestU}→${v} (${w}): ${fmtDist(dist[v])} ≤ ${fmtDist(cand)}.`
          });
        }
      }
    }

    const finalWrong = nodes.filter((u) =>
      preset.expected && preset.expected[u] !== undefined && dist[u] !== preset.expected[u]
    );
    steps.push({
      phase: finalWrong.length ? "WRONG OUTPUT ✗" : (preset.hasNegativeCycle ? "UNDEFINED" : "DONE ✓"),
      activeEdge: null,
      edgeState: finalWrong.length ? "cycle" : "none",
      relaxedNode: null,
      currentNode: null,
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      settled: settled.slice(),
      wrongNodes: finalWrong,
      note: finalWrong.length
        ? `✗ انتهى Dijkstra بصمت بإجابة خاطئة: ${finalWrong.map((u) => `d[${u}]=${dist[u]} (الصحيح ${preset.expected[u]})`).join("، ")}.`
        : preset.hasNegativeCycle
          ? "⚠️ يوجد دورة سالبة في الرسم؛ نتيجة Dijkstra لا معنى لها."
          : "✓ انتهى Dijkstra بنجاح؛ جميع المسافات مطابقة تماماً للقيمة δ(s,v)."
    });
    return steps;
  }

  /* Build Bellman-Ford trace (supports synchronous snapshot for Section 6,7 8-vertex graph!) */
  function buildBellmanFordSteps(preset) {
    const nodes = preset.nodes.map((n) => n.id);
    const dist = {};
    const parent = {};
    nodes.forEach((u) => { dist[u] = INF; parent[u] = null; });
    dist[preset.start] = 0;

    const steps = [{
      phase: "INIT (Iter 0)",
      passNum: 0,
      isCycleCheck: false,
      cycleDetected: false,
      activeEdge: null,
      edgeState: "none",
      relaxedNode: null,
      dist: cloneObj(dist),
      parent: cloneObj(parent),
      guaranteed: computeHopBoundGuaranteed(preset, 0),
      note: `Iteration 0 — INITIALIZE-SINGLE-SOURCE: d[${preset.start}] = 0 وباقي العقد ∞.`
    }];

    const maxPasses = nodes.length - 1;
    if (preset.synchronousTrace) {
      // Exact slide-by-slide synchronous relaxation matching Section 6,7 pp. 51–58
      for (let p = 1; p <= maxPasses; p++) {
        const baseDist = cloneObj(dist);
        const updated = [];
        let lastEdge = null;
        for (const e of preset.edges) {
          if (baseDist[e.from] !== INF && baseDist[e.from] + e.weight < dist[e.to]) {
            dist[e.to] = baseDist[e.from] + e.weight;
            parent[e.to] = e.from;
            updated.push(`${e.to}←${dist[e.to]}`);
            lastEdge = edgeKey(e.from, e.to);
          }
        }
        const milestone = (preset.milestoneNote && preset.milestoneNote[p]) || "";
        steps.push({
          phase: `ITER ${p} / ${maxPasses}`,
          passNum: p,
          isCycleCheck: false,
          cycleDetected: false,
          activeEdge: lastEdge,
          edgeState: updated.length ? "relaxed" : "skipped",
          relaxedNode: updated.length ? updated[0].split("←")[0] : null,
          updatedNodes: updated.map((s) => s.split("←")[0]),
          dist: cloneObj(dist),
          parent: cloneObj(parent),
          guaranteed: computeHopBoundGuaranteed(preset, p),
          note: milestone
            ? `${milestone} (تحديثات: ${updated.join(", ") || "لا يوجد"})`
            : `Iteration ${p}: تحديثات = ${updated.length ? updated.join(", ") : "لا يوجد (استقرار)"}.`
        });
      }
    } else {
      for (let p = 1; p <= maxPasses; p++) {
        let changed = false;
        for (const e of preset.edges) {
          const u = e.from, v = e.to, w = e.weight;
          if (dist[u] !== INF && dist[u] + w < dist[v]) {
            const old = fmtDist(dist[v]);
            dist[v] = dist[u] + w;
            parent[v] = u;
            changed = true;
            steps.push({
              phase: `PASS ${p} / ${maxPasses}`,
              passNum: p,
              isCycleCheck: false,
              cycleDetected: false,
              activeEdge: edgeKey(u, v),
              edgeState: "relaxed",
              relaxedNode: v,
              dist: cloneObj(dist),
              parent: cloneObj(parent),
              guaranteed: computeHopBoundGuaranteed(preset, p - 1),
              note: `Pass ${p} — RELAX(${u}, ${v}, ${w}): ${old} > ${dist[u]} + (${w}) ⇒ d[${v}] = ${dist[v]}.`
            });
          }
        }
        if (!changed) {
          steps.push({
            phase: `PASS ${p} (Stable)`,
            passNum: p,
            isCycleCheck: false,
            cycleDetected: false,
            activeEdge: null,
            edgeState: "skipped",
            relaxedNode: null,
            dist: cloneObj(dist),
            parent: cloneObj(parent),
            guaranteed: computeHopBoundGuaranteed(preset, p),
            note: `Pass ${p}: لم تتغير أي مسافة (Early convergence!). ننتقل لفحص الدورات السالبة.`
          });
          break;
        }
      }
    }

    // Mandatory pass |V|: Negative-Cycle Check
    let cycleEdge = null;
    for (const e of preset.edges) {
      if (dist[e.from] !== INF && dist[e.from] + e.weight < dist[e.to]) {
        cycleEdge = e;
        break;
      }
    }

    if (cycleEdge) {
      const cand = dist[cycleEdge.from] + cycleEdge.weight;
      steps.push({
        phase: `PASS |V|=${nodes.length} — CYCLE!`,
        passNum: nodes.length,
        isCycleCheck: true,
        cycleDetected: true,
        activeEdge: edgeKey(cycleEdge.from, cycleEdge.to),
        edgeState: "cycle",
        relaxedNode: cycleEdge.to,
        dist: cloneObj(dist),
        parent: cloneObj(parent),
        guaranteed: [],
        note: `✗ كُشفت دورة سالبة في التمرير |V|! الحافة (${cycleEdge.from}→${cycleEdge.to}, w=${cycleEdge.weight}) خفّضت d[${cycleEdge.to}] من ${dist[cycleEdge.to]} إلى ${cand}.`
      });
    } else {
      steps.push({
        phase: `PASS |V|=${nodes.length} — OK ✓`,
        passNum: nodes.length,
        isCycleCheck: true,
        cycleDetected: false,
        activeEdge: null,
        edgeState: "none",
        relaxedNode: null,
        dist: cloneObj(dist),
        parent: cloneObj(parent),
        guaranteed: nodes.filter((u) => dist[u] !== INF),
        note: "✓ التمرير |V|: لم تسترخِ أي حافة — لا توجد دورة سالبة قابلة للوصول؛ جميع المسافات دقيقة!"
      });
    }
    return steps;
  }

  /* Render Graph SVG inside a race lane */
  function renderGraphSvg(preset, stepData, mode) {
    const nodeMap = {};
    preset.nodes.forEach((n) => { nodeMap[n.id] = n; });
    const edgeSet = new Set(preset.edges.map((e) => edgeKey(e.from, e.to)));
    const settledSet = new Set(stepData.settled || []);
    const wrongSet = new Set(stepData.wrongNodes || []);
    const guarSet = new Set(stepData.guaranteed || []);
    const updatedSet = new Set(stepData.updatedNodes || []);

    const sptEdges = new Set();
    Object.entries(stepData.parent || {}).forEach(([v, u]) => {
      if (u !== null) sptEdges.add(edgeKey(u, v));
    });

    const markerId = `s7m-${mode}`;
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
      const r = 19;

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
      const isRelaxed = stepData.relaxedNode === n.id || updatedSet.has(n.id);
      const isSettled = settledSet.has(n.id) || guarSet.has(n.id);

      let fill = "#0f172a";
      let stroke = "#64748b";
      let sw = 2.1;
      let pillBg = "#1d4ed8";

      if (isWrong) {
        fill = "#4c0519"; stroke = "#f43f5e"; sw = 3; pillBg = "#be123c";
      } else if (isRelaxed && stepData.edgeState === "cycle") {
        fill = "#4c0519"; stroke = "#f43f5e"; sw = 3; pillBg = "#be123c";
      } else if (isRelaxed) {
        fill = "#0d2118"; stroke = "#22c55e"; sw = 2.9; pillBg = "#15803d";
      } else if (isSettled) {
        fill = mode === "dijk" ? "#102833" : "#0d2118";
        stroke = mode === "dijk" ? "#2dd4bf" : "#22c55e";
        sw = 2.5;
        pillBg = mode === "dijk" ? "#0f766e" : "#15803d";
      } else if (isSrc) {
        stroke = "#2dd4bf"; sw = 2.6;
      }

      const dLabel = fmtDist(d);
      const pw = dLabel.length >= 2 ? 30 : 24;
      return `
        <g>
          <circle cx="${n.x}" cy="${n.y}" r="18" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />
          <text x="${n.x}" y="${n.y + 4.5}" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace, monospace" font-size="13" font-weight="800">${n.id}</text>
          <rect x="${n.x - pw / 2}" y="${n.y - 34}" width="${pw}" height="15" rx="7.5" fill="${pillBg}" />
          <text x="${n.x}" y="${n.y - 23}" text-anchor="middle" fill="#ffffff" font-family="ui-monospace, monospace" font-size="9.5" font-weight="800">${dLabel}</text>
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
    const guarSet = new Set(stepData.guaranteed || []);

    const rows = preset.nodes.map((n) => {
      const id = n.id;
      const d = fmtDist(stepData.dist[id]);
      const p = stepData.parent[id] || "NIL";
      const cls = wrongSet.has(id)
        ? "is-wrong"
        : (stepData.relaxedNode === id)
          ? (stepData.edgeState === "cycle" ? "is-wrong" : "is-relaxed")
          : guarSet.has(id)
            ? "is-inv-locked"
            : settledSet.has(id)
              ? "is-settled"
              : "";
      const exp = preset.expected && preset.expected[id] !== undefined ? String(preset.expected[id]) : (preset.hasNegativeCycle ? "−∞" : "—");
      const status = mode === "dijk"
        ? (settledSet.has(id) ? (wrongSet.has(id) ? "LOCKED ✗" : "S") : "Q")
        : (stepData.isCycleCheck ? (stepData.cycleDetected ? "CYCLE!" : "OK ✓") : (guarSet.has(id) ? "LOCKED ✓" : `P${stepData.passNum}`));
      return `<tr><td class="is-settled">${id}</td><td class="${cls}">${d}</td><td>${p}</td><td>${exp}</td><td>${status}</td></tr>`;
    }).join("");

    return `
      <table class="s7-dist-table">
        <thead><tr><th>v</th><th>d[v]</th><th>π[v]</th><th>δ(s,v)</th><th>State</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  /* Module A SVG: Triangle {A-B: W, B-C: W/2, A-C: 2W} */
  function renderSubdivisionSvg(W) {
    const ab = W;
    const bc = W >= 2 ? W / 2 : 0.5;
    const ac = 2 * W;
    const showDots = W === 1 ? 0 : (W === 10 ? 4 : 5);

    // Draw evenly spaced yellow dummy dots along each edge
    function edgeDots(x1, y1, x2, y2, count) {
      if (count <= 0) return "";
      const out = [];
      for (let i = 1; i <= count; i++) {
        const t = i / (count + 1);
        out.push(`<circle cx="${(x1 + (x2 - x1) * t).toFixed(1)}" cy="${(y1 + (y2 - y1) * t).toFixed(1)}" r="5" fill="#facc15" stroke="#0f172a" stroke-width="1.2"/>`);
      }
      return out.join("");
    }

    const waveCount = W === 1 ? 1 : (W === 10 ? 3 : (W === 100 ? 4 : 6));
    let waves = "";
    for (let i = 1; i <= waveCount; i++) {
      const f = i / (waveCount + 1);
      const wx = 58 + f * 220;
      const qx = wx + 22;
      const topY = 148 - f * 78;
      const botY = 148 + f * 76;
      const op = (0.35 + f * 0.6).toFixed(2);
      waves += `<path d="M ${wx.toFixed(1)} ${topY.toFixed(1)} Q ${qx.toFixed(1)} 148 ${wx.toFixed(1)} ${botY.toFixed(1)}" fill="none" stroke="#f43f5e" stroke-width="${(1.6 + f * 1.6).toFixed(1)}" stroke-opacity="${op}"/>`;
    }

    const label = W === 1
      ? "W=1: لا توجد عقد وهمية تقريباً"
      : `BFS expands ${formatInt(W)} empty levels before touching B!`;

    return `
      <svg viewBox="0 0 430 270" width="430" height="270" role="img" aria-label="Weighted BFS subdivision triangle">
        <rect x="0" y="0" width="430" height="270" rx="10" fill="#080e1a"/>
        <!-- Edges -->
        <line x1="58" y1="148" x2="312" y2="54" stroke="#64748b" stroke-width="2.2" ${W > 10 ? 'stroke-dasharray="6 4"' : ""}/>
        <line x1="312" y1="54" x2="372" y2="214" stroke="#64748b" stroke-width="2.2" ${W > 10 ? 'stroke-dasharray="6 4"' : ""}/>
        <line x1="58" y1="148" x2="372" y2="214" stroke="#64748b" stroke-width="2.2" ${W > 10 ? 'stroke-dasharray="6 4"' : ""}/>

        ${edgeDots(58, 148, 312, 54, showDots)}
        ${edgeDots(312, 54, 372, 214, Math.max(0, showDots - 1))}
        ${edgeDots(58, 148, 372, 214, showDots)}

        <!-- Red BFS Frontier Waves -->
        ${waves}

        <!-- Weight Labels -->
        <rect x="118" y="66" width="128" height="20" rx="5" fill="#17233b" stroke="#fbbf24" stroke-opacity="0.5"/>
        <text x="182" y="80" text-anchor="middle" fill="#fbbf24" font-family="ui-monospace, monospace" font-size="10.5" font-weight="800">A–B: ${formatInt(ab)}</text>

        <rect x="330" y="122" width="90" height="20" rx="5" fill="#17233b" stroke="#fbbf24" stroke-opacity="0.5"/>
        <text x="375" y="136" text-anchor="middle" fill="#fbbf24" font-family="ui-monospace, monospace" font-size="10" font-weight="800">B–C: ${bc === 0.5 ? "0.5" : formatInt(bc)}</text>

        <rect x="148" y="198" width="136" height="20" rx="5" fill="#17233b" stroke="#fbbf24" stroke-opacity="0.5"/>
        <text x="216" y="212" text-anchor="middle" fill="#fbbf24" font-family="ui-monospace, monospace" font-size="10.5" font-weight="800">A–C: ${formatInt(ac)}</text>

        <!-- Real Vertices -->
        <g font-family="ui-monospace, monospace" font-size="14" font-weight="800" text-anchor="middle">
          <circle cx="58" cy="148" r="19" fill="#0d2a2b" stroke="#2dd4bf" stroke-width="2.6"/><text x="58" y="153" fill="#f8fafc">A</text>
          <circle cx="312" cy="54" r="19" fill="#13223b" stroke="#64748b" stroke-width="2.4"/><text x="312" y="59" fill="#f8fafc">B</text>
          <circle cx="372" cy="214" r="19" fill="#13223b" stroke="#64748b" stroke-width="2.4"/><text x="372" y="219" fill="#f8fafc">C</text>
        </g>

        <!-- Bottom Frontier Badge -->
        <rect x="24" y="238" width="382" height="22" rx="6" fill="${W >= 100 ? "#4c0519" : "#17233b"}" stroke="${W >= 100 ? "#f43f5e" : "#334155"}"/>
        <text x="215" y="253" text-anchor="middle" fill="${W >= 100 ? "#fecdd3" : "#cbd5e1"}" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700">${label}</text>
      </svg>
    `;
  }

  function buildMarkup(app) {
    return `
      <!-- Hero Banner -->
      <section class="hero-card">
        <span class="eyebrow-tag" dir="ltr">STAGE 7 / 9 • ALGO7.PDF • SECTION 6,7.PDF (PP. 19–60) • DIJKSTRA (1959) • BELLMAN (1958)</span>
        <h1 class="hero-title">أقصر مسار من مصدر واحد: <span class="ltr-inline">Weighted BFS Trap, Dijkstra &amp; Bellman-Ford</span></h1>
        <p class="hero-subtitle">
          تُبيّن هذه المرحلة لماذا ينهار تحويل الرسم الموزون إلى حواف وحدة لتشغيل <code class="ltr-inline">BFS</code> عند كِبَر الأوزان،
          وتعرّف وزن المسار <code class="ltr-inline">w(p)</code> والمسافة القصوى <code class="ltr-inline">δ(s,v)</code>،
          وتشرح الأساسين <code class="ltr-inline">INITIALIZE-SINGLE-SOURCE</code> و<code class="ltr-inline">RELAX(u,v,w)</code>،
          وتقارن جشع <code class="ltr-inline">Dijkstra</code> (ومخاطر الأوزان السالبة) مع إثبات صحة <code class="ltr-inline">Bellman-Ford</code> عبر <strong>ثابت الحلقة (Loop Invariant)</strong>.
        </p>
        <div class="s7-concept-grid">
          <div class="s7-concept-card">
            <h3><span class="ltr-inline">w(p) vs. δ(s, v)</span></h3>
            <p>وزن المسار <code class="ltr-inline">w(p)</code> هو مجموع أوزان حوافه، و<code class="ltr-inline">δ(s,v)</code> هو الحد الأدنى لـ <code class="ltr-inline">w(p)</code> بين <em>كل</em> المسارات من <code class="ltr-inline">s</code> إلى <code class="ltr-inline">v</code>.</p>
          </div>
          <div class="s7-concept-card">
            <h3><span class="ltr-inline">INITIALIZE-SINGLE-SOURCE</span></h3>
            <p>يضبط <code class="ltr-inline">d[s] = 0</code> و<code class="ltr-inline">d[v] = ∞</code> و<code class="ltr-inline">π[v] = NIL</code> لكل العُقد في زمن <code class="ltr-inline">O(V)</code>.</p>
          </div>
          <div class="s7-concept-card">
            <h3><span class="ltr-inline">RELAX(u, v, w)</span></h3>
            <p>إذا كان <code class="ltr-inline">d[v] &gt; d[u] + w(u,v)</code> يحدّث التقدير والأب في زمن ثابت <code class="ltr-inline">O(1)</code>.</p>
          </div>
          <div class="s7-concept-card">
            <h3><span class="ltr-inline">Heap vs. Naive</span></h3>
            <p><code class="ltr-inline">EXTRACT-MIN</code> عبر <span class="ltr-inline">binary heap</span> يعطي <code class="ltr-inline">Dijkstra O((V+E) log V)</code>، مقابل مسح مصفوفة التقديرات بالكامل في كل خطوة عند النسخة الساذجة <code class="ltr-inline">O(V²)</code>.</p>
          </div>
          <div class="s7-concept-card">
            <h3><span class="ltr-inline">OSPFv2 vs. RIPv2</span></h3>
            <p><code class="ltr-inline">Dijkstra O((V+E) log V)</code> في RFC 2328؛ و<code class="ltr-inline">Bellman-Ford O(|V||E|)</code> في RFC 2453.</p>
          </div>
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
          (<code class="ltr-inline">6, 7, −4, −3, −2, 8, 5, 9, 7, 2</code>) التي تُنتج <code class="ltr-inline">s=0, y=7, x=4, t=2, z=−2</code>.
          استُخدمت الأوزان الصحيحة في المحاكي أدناه وفي <code class="ltr-inline">seed_graphs.json</code>.
        </div>
      </section>

      <!-- 4 Source-Cited Figures -->
      <section class="card" aria-labelledby="s7-figs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">SOURCE-GROUNDED FIGURES • ALGO7.PDF &amp; SECTION 6,7.PDF</span>
            <h2 id="s7-figs-title" class="card-title">الأشكال المرجعية الموثقة من المحاضرات والسكاشن</h2>
          </div>
        </div>
        <div class="figures-grid">
          ${app.renderFigure("assets/stage7/fig7_1_weighted_bfs_subdivision_trap.svg", "Edge-Subdivision BFS and 100-level empty frontier trap", "Figure 7.1 — Edge-Subdivision BFS & Why Weight-Dependent Runtime Fails (Source: Section 6,7.pdf, pp. 24, 27–31).")}
          ${app.renderFigure("assets/stage7/fig7_2_relaxation_and_dijkstra.svg", "RELAX primitive and CLRS Dijkstra shortest-path tree", "Figure 7.2 — RELAX(u,v,w) Primitive & CLRS Dijkstra Execution (Sources: Algo7.pdf, pp. 6, 8–9; Section 6,7.pdf, p. 38).")}
          ${app.renderFigure("assets/stage7/fig7_3_negative_edge_and_cycles.svg", "Negative-edge Dijkstra killer and negative-weight cycles", "Figure 7.3 — Negative-Edge Trap & Negative-Weight Cycles (Sources: Algo7.pdf, pp. 12, 19; Section 6,7.pdf, pp. 34, 49).")}
          ${app.renderFigure("assets/stage7/fig7_4_bellman_ford_loop_invariant.svg", "Bellman-Ford 8-vertex 7-iteration trace and loop invariant", "Figure 7.4 — Bellman-Ford 7-Iteration Trace & Loop Invariant Convergence (Source: Section 6,7.pdf, pp. 51–59).")}
        </div>
      </section>

      <!-- MODULE A: Weighted-BFS Subdivision Stress Visualizer -->
      <section class="card" aria-labelledby="s7-mod-a-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MODULE A • SECTION 6,7.PDF SLIDES 22–31</span>
            <h2 id="s7-mod-a-title" class="card-title">محاكي انفجار تقسيم الحواف في <span class="ltr-inline">Weighted-BFS</span></h2>
            <p class="card-desc">
              حرّك مقياس الوزن <code class="ltr-inline">W</code> على المثلث <code class="ltr-inline">{A–B: W, B–C: W/2, A–C: 2W}</code> لملاحظة عدد العُقد الوهمية
              <code class="ltr-inline">3.5W − 3</code> وموجات <code class="ltr-inline">BFS</code> الفارغة مقابل ثبات استخراجات <code class="ltr-inline">Dijkstra</code> عند <strong>3 فقط</strong>!
            </p>
          </div>
        </div>
        <div class="s7-subdiv-wrap">
          <div class="s7-subdiv-controls">
            <label for="s7-w-slider" style="font-weight:700;font-size:0.92rem;">مقياس وزن الحواف (<span class="ltr-inline">W</span>): <span id="s7-w-label" class="ltr-inline" style="color:var(--accent-primary);">100</span></label>
            <input id="s7-w-slider" class="s7-range-input" type="range" min="0" max="4" step="1" value="2" aria-label="اختر مقياس الوزن W" />
            <div class="s7-scale-row" id="s7-scale-btns">
              ${W_SCALES.map((w, idx) => `<button type="button" class="s7-scale-btn${idx === 2 ? " is-active" : ""}" data-s7-widx="${idx}">W = ${formatInt(w)}</button>`).join("")}
            </div>
            <div class="s7-kpi-grid" id="s7-subdiv-kpis"></div>
            <p id="s7-subdiv-verdict" class="card-desc" style="margin:0;"></p>
          </div>
          <div class="s7-subdiv-stage" id="s7-subdiv-svg-wrap"></div>
        </div>
      </section>

      <!-- MODULE B: Dijkstra vs. Bellman-Ford Side-by-Side Race & Loop-Invariant Tracker -->
      <section class="card" aria-labelledby="s7-race-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MODULE B • 6-PRESET SYNCHRONIZED RACE &amp; LOOP-INVARIANT TRACKER</span>
            <h2 id="s7-race-title" class="card-title">سباق مباشر: <span class="ltr-inline">Dijkstra vs. Bellman-Ford</span> + مُتتبّع ثابت الحلقة</h2>
            <p class="card-desc">
              يتضمن جميع الرسوم الـ 6 من <code class="ltr-inline">Algo7.pdf</code> و<code class="ltr-inline">Section 6,7.pdf</code> بما فيها رسم الـ 8 عُقد <code class="ltr-inline">{S, A..G}</code>
              الذي يُثبت تقارب ثابت الحلقة تمريرًا بتمرير!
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
        <div id="s7-invariant-badge" class="s7-invariant-badge" style="margin-top:10px;" aria-live="polite"></div>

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

          <article id="s7-lane-bf" class="s7-lane">
            <div class="s7-lane-head">
              <h3 class="s7-lane-title">Bellman-Ford (|V|−1 Passes + Check)</h3>
              <span id="s7-bf-phase" class="s7-lane-badge is-bf">INIT</span>
            </div>
            <div class="s7-svg-stage"><svg id="s7-bf-svg" viewBox="0 0 430 300"></svg></div>
            <div class="s7-status-strip" id="s7-bf-strip"></div>
            <div id="s7-bf-table"></div>
            <div class="s7-step-note" id="s7-bf-note"></div>
          </article>
        </div>

        <!-- Loop Invariant Proof Summary -->
        <div class="s7-proof-grid">
          <div class="s7-proof-box">
            <h4>1. أساس الاستقراء (<span class="ltr-inline">Base: i = 0</span>)</h4>
            <p>قبل أي تكرار، <code class="ltr-inline">d[s] = 0</code> هو أقصر مسار من 0 حواف، وجميع العقد الأخرى <code class="ltr-inline">∞</code>.</p>
          </div>
          <div class="s7-proof-box">
            <h4>2. خطوة الصيانة (<span class="ltr-inline">Maintenance: i−1 → i</span>)</h4>
            <p>لأي أقصر مسار من ≤ <code class="ltr-inline">i</code> حافة ينتهي بالحافة <code class="ltr-inline">(u,v)</code>، قيمة <code class="ltr-inline">d[u]</code> دقيقة مسبقاً، واسترخاء <code class="ltr-inline">RELAX(u,v,w)</code> يُثبّت <code class="ltr-inline">d[v] = δ(s,v)</code>.</p>
          </div>
          <div class="s7-proof-box">
            <h4>3. الإنهاء والفحص (<span class="ltr-inline">Termination: |V|−1 &amp; |V|</span>)</h4>
            <p>بدون دورات سالبة، أطول مسار بسيط له ≤ <code class="ltr-inline">|V|−1</code> حافة؛ وأي تحسّن في التمرير <code class="ltr-inline">|V|</code> يبرهن وجود دورة سالبة.</p>
          </div>
        </div>
      </section>

      <!-- Side-by-Side Working vs. Failing Panel (3 Failing Cases) -->
      <section class="card" aria-labelledby="s7-contrast-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING • 1 PRODUCTION PATTERN VS. 3 REAL FAILURES</span>
            <h2 id="s7-contrast-title" class="card-title">مقارنة التنفيذ السليم مع الأعطال الثلاثة الحتمية</h2>
          </div>
        </div>
        ${app.renderWorkingVsFailing(WF_CONFIG)}
      </section>

      <!-- Real Runtime Lab Command Bridge -->
      <section class="card" aria-labelledby="s7-lab-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • LAB/STAGE7_SHORTEST_PATHS/</span>
            <h2 id="s7-lab-title" class="card-title">جسر المختبر الحقيقي (<code class="ltr-inline">Python / 128MB Docker</code>)</h2>
            <p class="card-desc">اختبر الأعطال الثلاثة الحقيقية على وقت تشغيل Python فعلي، ثم تحقّق من نجاح جميع الاختبارات الـ 8 في <code class="ltr-inline">fixed_demo.py</code>.</p>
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
                <span class="lab-file-pill" dir="ltr">${item.fileLabel}</span>
              </div>
              <div class="cmd-row">
                <code class="cmd-text">${item.cmdDocker}</code>
                <button type="button" class="btn btn-secondary btn-compact" data-s7-copy='${item.cmdDocker}'>نسخ</button>
              </div>
              <div class="cmd-row">
                <code class="cmd-text">${item.cmdLocal}</code>
                <button type="button" class="btn btn-secondary btn-compact" data-s7-copy="${item.cmdLocal}">نسخ</button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- 3-Question Micro-Check Gate -->
      <section class="card" aria-labelledby="s7-quiz-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • UNLOCKS STAGE 8 (GREEDY &amp; HUFFMAN)</span>
            <h2 id="s7-quiz-title" class="card-title">بوابة التحقق السريع (3 أسئلة حاسمة)</h2>
            <p class="card-desc">اجتز الأسئلة الثلاثة لفتح المرحلة 8 تلقائياً وحفظ تقدّمك في <code class="ltr-inline">CurriculumState.microChecks["7"]</code>.</p>
          </div>
        </div>
        <div id="s7-micro-check-mount"></div>
      </section>

      <!-- Verified Source References -->
      <section class="card" aria-labelledby="s7-sources-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">VERIFIED REFERENCES • ZERO FABRICATION</span>
            <h2 id="s7-sources-title" class="card-title">المصادر الرسمية والأوراق البحثية</h2>
          </div>
        </div>
        <div class="s7-source-grid">
          ${SOURCES_LIST.map((s) => `
            <div class="s7-source-card">
              <a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a>
              <span class="eyebrow-tag" style="margin:0;width:fit-content;">${s.tag}</span>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderStage7(container) {
    const app = window.LabApp;
    container.innerHTML = buildMarkup(app);

    /* Module A: Weighted-BFS Subdivision Stress Visualizer */
    const slider = container.querySelector("#s7-w-slider");
    const wLabel = container.querySelector("#s7-w-label");
    const kpiBox = container.querySelector("#s7-subdiv-kpis");
    const verdict = container.querySelector("#s7-subdiv-verdict");
    const svgWrap = container.querySelector("#s7-subdiv-svg-wrap");

    function updateSubdiv(idx) {
      const W = W_SCALES[Math.max(0, Math.min(W_SCALES.length - 1, Number(idx)))];
      slider.value = String(idx);
      wLabel.textContent = formatInt(W);
      container.querySelectorAll("[data-s7-widx]").forEach((b) => {
        b.classList.toggle("is-active", Number(b.dataset.s7Widx) === Number(idx));
      });

      const dummyCount = W === 1 ? 0 : Math.round(3.5 * W - 3);
      const approxMemMB = (dummyCount * 240) / (1024 * 1024); // Python dict/list entry rough overhead
      const memText = approxMemMB < 1 ? `${(approxMemMB * 1024).toFixed(1)} KB` : `${approxMemMB.toFixed(1)} MB`;

      kpiBox.innerHTML = `
        <div class="s7-kpi-box ${W >= 10000 ? "is-danger" : ""}">
          <span class="s7-kpi-label">العُقد الوهمية (3.5W − 3)</span>
          <span class="s7-kpi-value" style="color:${W >= 10000 ? "var(--danger)" : "var(--warning)"};">${formatInt(dummyCount)}</span>
        </div>
        <div class="s7-kpi-box ${W >= 100 ? "is-danger" : ""}">
          <span class="s7-kpi-label">مستويات BFS الفارغة قبل B</span>
          <span class="s7-kpi-value" style="color:${W >= 100 ? "var(--danger)" : "var(--text-primary)"};">${formatInt(W)}</span>
        </div>
        <div class="s7-kpi-box ${approxMemMB >= 100 ? "is-danger" : ""}">
          <span class="s7-kpi-label">ذاكرة تقديرية (Python adj)</span>
          <span class="s7-kpi-value">${memText}</span>
        </div>
        <div class="s7-kpi-box is-good">
          <span class="s7-kpi-label">سحبات Dijkstra (ثابتة!)</span>
          <span class="s7-kpi-value" style="color:var(--success);">3 pops</span>
        </div>
      `;

      verdict.innerHTML = W >= 1000000
        ? `<strong style="color:var(--danger);">انهيار OOM حتمي!</strong> ~${formatInt(dummyCount)} عقدة وهمية لمثلث من 3 عقد فقط، بينما <code class="ltr-inline">Dijkstra</code> يحلّها في <code class="ltr-inline">3</code> سحبات بأقل من <code class="ltr-inline">0.1 ms</code>.`
        : W >= 100
          ? `<strong style="color:var(--warning);">هدر واضح:</strong> تتوسع جبهة <code class="ltr-inline">BFS</code> عبر <code class="ltr-inline">${formatInt(W)}</code> مستوى فارغ دون تغيير واحد (Section 6,7 Slide 31).`
          : `عند الأوزان الصغيرة يبدو التقسيم مقبولاً، لكنه يظل معتمداً على قيمة <code class="ltr-inline">W</code> لا على <code class="ltr-inline">|V|</code>!`;

      svgWrap.innerHTML = renderSubdivisionSvg(W);
    }

    slider.addEventListener("input", () => updateSubdiv(slider.value));
    container.querySelectorAll("[data-s7-widx]").forEach((btn) => {
      btn.addEventListener("click", () => updateSubdiv(btn.dataset.s7Widx));
    });
    updateSubdiv(2);

    /* Module B: 6-Preset Race & Loop Invariant Visualizer */
    let activePreset = GRAPH_PRESETS.slide12_neg_edge;
    let dijkSteps = [];
    let bfSteps = [];
    let stepIdx = 0;
    let playTimer = null;

    const alertEl = container.querySelector("#s7-silent-alert");
    const invBadgeEl = container.querySelector("#s7-invariant-badge");
    const counterEl = container.querySelector("#s7-step-counter");
    const laneDijk = container.querySelector("#s7-lane-dijk");
    const laneBf = container.querySelector("#s7-lane-bf");
    const dijkPhase = container.querySelector("#s7-dijk-phase");
    const bfPhase = container.querySelector("#s7-bf-phase");
    const dijkSvg = container.querySelector("#s7-dijk-svg");
    const bfSvg = container.querySelector("#s7-bf-svg");
    const dijkStrip = container.querySelector("#s7-dijk-strip");
    const bfStrip = container.querySelector("#s7-bf-strip");
    const dijkTable = container.querySelector("#s7-dijk-table");
    const bfTable = container.querySelector("#s7-bf-table");
    const dijkNote = container.querySelector("#s7-dijk-note");
    const bfNote = container.querySelector("#s7-bf-note");

    const prevBtn = container.querySelector("#s7-prev-btn");
    const playBtn = container.querySelector("#s7-play-btn");
    const nextBtn = container.querySelector("#s7-next-btn");
    const endBtn = container.querySelector("#s7-end-btn");
    const resetBtn = container.querySelector("#s7-reset-btn");

    function stopPlay() {
      if (playTimer) {
        window.clearInterval(playTimer);
        playTimer = null;
      }
      playBtn.textContent = "تشغيل";
    }

    function maxSteps() {
      return Math.max(dijkSteps.length, bfSteps.length);
    }

    function renderStep() {
      const total = maxSteps();
      const dIdx = Math.min(stepIdx, dijkSteps.length - 1);
      const bIdx = Math.min(stepIdx, bfSteps.length - 1);
      const dData = dijkSteps[dIdx];
      const bData = bfSteps[bIdx];

      counterEl.textContent = `Step ${stepIdx + 1} / ${total}`;

      const hasSilentWrong = activePreset.id === "slide12_neg_edge" && dData.wrongNodes && dData.wrongNodes.length > 0;
      alertEl.hidden = !hasSilentWrong;
      if (hasSilentWrong) {
        alertEl.innerHTML = `
          <span aria-hidden="true" style="font-size:1.25rem;">🚨</span>
          <div>
            <strong>SILENT WRONG ANSWER DETECTED!</strong>
            قام <code class="ltr-inline">Dijkstra</code> بقفل العقدة <code class="ltr-inline">2</code> بقيمة خاطئة <code class="ltr-inline">d[2] = 3</code>
            قبل اكتشاف المسار الأرخص <code class="ltr-inline">1 → 3 → 4 → 2 = −3</code>!
          </div>
        `;
      }

      /* Loop Invariant Badge */
      if (bData.cycleDetected) {
        invBadgeEl.className = "s7-invariant-badge is-cycle";
        invBadgeEl.innerHTML = `<strong>✗ تم كشف دورة سالبة (Pass |V|):</strong> <span>لا يمكن تثبيت ثابت الحلقة — المسافات غير معرّفة (<span class="ltr-inline">−∞</span>).</span>`;
      } else {
        const guarList = bData.guaranteed || [];
        const iterLabel = bData.isCycleCheck ? `Pass |V| (${activePreset.nodes.length}) — Verified` : `Iteration i = ${bData.passNum}`;
        invBadgeEl.className = "s7-invariant-badge";
        invBadgeEl.innerHTML = `
          <span><strong>✓ Loop Invariant (${iterLabel}):</strong> العُقد المضمونة رياضياً (أقصر مسار ≤ ${bData.isCycleCheck ? activePreset.nodes.length - 1 : bData.passNum} حواف):</span>
          <div class="s7-invariant-nodes">
            ${guarList.length ? guarList.map((u) => `<span class="s7-inv-pill">${u}=${fmtDist(bData.dist[u])}</span>`).join("") : `<span class="s7-chip">—</span>`}
          </div>
        `;
      }

      laneDijk.classList.toggle("is-corrupted", hasSilentWrong || (dData.wrongNodes && dData.wrongNodes.length > 0));
      laneDijk.classList.toggle("is-ok", !hasSilentWrong && dIdx === dijkSteps.length - 1 && !activePreset.hasNegativeEdge);
      dijkPhase.textContent = dData.phase;
      dijkPhase.className = `s7-lane-badge ${dData.wrongNodes && dData.wrongNodes.length ? "is-danger" : "is-dijk"}`;
      dijkSvg.innerHTML = renderGraphSvg(activePreset, dData, "dijk");
      dijkStrip.innerHTML = `
        <span class="s7-chip">S = { ${dData.settled.join(", ") || "∅"} }</span>
        <span class="s7-chip">${activePreset.source}</span>
      `;
      dijkTable.innerHTML = renderDistTable(activePreset, dData, "dijk");
      dijkNote.textContent = dData.note;

      laneBf.classList.toggle("is-corrupted", bData.cycleDetected);
      laneBf.classList.toggle("is-ok", bData.isCycleCheck && !bData.cycleDetected);
      bfPhase.textContent = bData.phase;
      bfPhase.className = `s7-lane-badge ${bData.cycleDetected ? "is-danger" : "is-bf"}`;
      bfSvg.innerHTML = renderGraphSvg(activePreset, bData, "bf");
      bfStrip.innerHTML = `
        <span class="s7-chip ${bData.cycleDetected ? "is-cycle" : "is-pass"}">${bData.isCycleCheck ? `Pass |V| = ${activePreset.nodes.length}` : `Pass ${bData.passNum} / ${activePreset.nodes.length - 1}`}</span>
        <span class="s7-chip">${activePreset.synchronousTrace ? "Synchronous Snapshot" : "In-Place Relaxation"}</span>
      `;
      bfTable.innerHTML = renderDistTable(activePreset, bData, "bf");
      bfNote.textContent = bData.note;
    }

    function selectPreset(id) {
      stopPlay();
      activePreset = GRAPH_PRESETS[id] || GRAPH_PRESETS.slide12_neg_edge;
      dijkSteps = buildDijkstraSteps(activePreset);
      bfSteps = buildBellmanFordSteps(activePreset);
      stepIdx = 0;
      container.querySelectorAll("[data-s7-preset]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.s7Preset === activePreset.id);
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

    /* Bind Working vs. Failing 3-tab panel */
    app.bindWorkingVsFailing(container, WF_CONFIG.idPrefix, WF_CONFIG.failTabs);

    /* Lab Copy & Checkboxes -> update labChecklist & labVerified["7"] */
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
        const allDone = LAB_ITEMS.every((item) => Boolean(nextChecklist[item.id]));
        const nextLabVerified = { ...(latest.labVerified || {}), "7": allDone };
        app.updateState({ labChecklist: nextChecklist, labVerified: nextLabVerified });
      });
    });

    /* Micro-Check Gate (via window.LabApp.renderMicroCheck + mirrors microChecks["7"]) */
    const mcMount = container.querySelector("#s7-micro-check-mount");
    app.renderMicroCheck(mcMount, "stage-7", MICRO_CHECK, {
      passLabel: "ممتاز! تم فتح المرحلة 8 (الأسلوب الجشع وترميز هوفمان).",
      nextStageId: "stage-8",
      nextLabel: "الانتقال إلى المرحلة 8"
    });
    const submitMc = mcMount.querySelector("[data-mc-submit]");
    if (submitMc) {
      submitMc.addEventListener("click", () => {
        const latest = app.getState();
        const passed = Boolean(latest.completedMicroChecks && latest.completedMicroChecks["stage-7"]);
        const nextMicroChecks = { ...(latest.microChecks || {}), "7": passed };
        app.updateState({ microChecks: nextMicroChecks });
      });
    }

    selectPreset("sec67_8vertex_invariant");
  }

  window.LabApp.registerStage("stage-7", {
    title: "أقصر مسار: فشل BFS الموزون، ديكسترا، وبيلمان-فورد",
    render: renderStage7
  });
})();
