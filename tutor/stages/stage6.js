/* ============================================================================
   Stage 6: Graphs, Representations & Traversals (BFS & DFS) — Algo6.pdf
   Registers into window.LabApp as 'stage-6' without mutating Stages 1–5
   ============================================================================ */
(function () {
  "use strict";

  /* Exact graph definitions matching lab/stage6_graphs/seed_graphs.json */
  const GRAPH_PRESETS = {
    directed_weighted_4: {
      id: "directed_weighted_4",
      labelAr: "رسم Algo6 الموجّه الموزون",
      meta: "4 nodes • Directed • Weighted",
      source: "Algo6.pdf Slides 12 & 14",
      directed: true,
      weighted: true,
      cyclic: true,
      connectedLabel: "Weakly Connected",
      defaultStart: "D",
      viewBox: "0 0 540 350",
      nodes: [
        { id: "A", index: 0, x: 105, y: 145 },
        { id: "B", index: 1, x: 405, y: 78 },
        { id: "C", index: 2, x: 290, y: 192 },
        { id: "D", index: 3, x: 330, y: 300 }
      ],
      edges: [
        { from: "A", to: "B", weight: 3 },
        { from: "A", to: "C", weight: 2 },
        { from: "C", to: "B", weight: 1 },
        { from: "D", to: "A", weight: 4 }
      ]
    },
    algo6_10node: {
      id: "algo6_10node",
      labelAr: "رسم Algo6 (10 عُقد)",
      meta: "10 nodes • Undirected • Slides 17, 20",
      source: "Algo6.pdf Slides 17 & 20",
      directed: false,
      weighted: false,
      cyclic: true,
      connectedLabel: "Connected",
      defaultStart: "1",
      viewBox: "0 0 540 350",
      nodes: [
        { id: "1", index: 0, x: 165, y: 88 },
        { id: "2", index: 1, x: 280, y: 135 },
        { id: "3", index: 2, x: 150, y: 225 },
        { id: "4", index: 3, x: 82, y: 155 },
        { id: "5", index: 4, x: 378, y: 78 },
        { id: "6", index: 5, x: 478, y: 42 },
        { id: "7", index: 6, x: 465, y: 145 },
        { id: "8", index: 7, x: 378, y: 215 },
        { id: "9", index: 8, x: 228, y: 305 },
        { id: "10", index: 9, x: 82, y: 305 }
      ],
      edges: [
        { from: "1", to: "2" },
        { from: "1", to: "4" },
        { from: "2", to: "3" },
        { from: "2", to: "5" },
        { from: "2", to: "7" },
        { from: "2", to: "8" },
        { from: "3", to: "4" },
        { from: "3", to: "9" },
        { from: "3", to: "10" },
        { from: "5", to: "6" },
        { from: "5", to: "7" },
        { from: "5", to: "8" },
        { from: "7", to: "8" }
      ]
    },
    algo6_9node: {
      id: "algo6_9node",
      labelAr: "رسم المهمة (A..I)",
      meta: "9 nodes • 13 edges • Slide 22",
      source: "Algo6.pdf Slides 22 & 23",
      directed: false,
      weighted: false,
      cyclic: true,
      connectedLabel: "Connected",
      defaultStart: "A",
      viewBox: "0 0 540 350",
      nodes: [
        { id: "A", index: 0, x: 110, y: 68 },
        { id: "B", index: 1, x: 270, y: 68 },
        { id: "C", index: 2, x: 430, y: 68 },
        { id: "D", index: 3, x: 110, y: 175 },
        { id: "E", index: 4, x: 270, y: 175 },
        { id: "F", index: 5, x: 430, y: 175 },
        { id: "G", index: 6, x: 110, y: 282 },
        { id: "H", index: 7, x: 270, y: 282 },
        { id: "I", index: 8, x: 430, y: 282 }
      ],
      edges: [
        { from: "A", to: "B" },
        { from: "B", to: "C" },
        { from: "A", to: "D" },
        { from: "A", to: "E" },
        { from: "B", to: "E" },
        { from: "C", to: "E" },
        { from: "D", to: "E" },
        { from: "E", to: "F" },
        { from: "D", to: "H" },
        { from: "E", to: "H" },
        { from: "F", to: "I" },
        { from: "G", to: "H" },
        { from: "H", to: "I" }
      ]
    },
    chord_4node: {
      id: "chord_4node",
      labelAr: "رسم الوتر (Chord)",
      meta: "A-B, A-C, B-C, C-D • DFS Probe",
      source: "Push-vs-Pop DFS Divergence Probe",
      directed: false,
      weighted: false,
      cyclic: true,
      connectedLabel: "Connected",
      defaultStart: "A",
      viewBox: "0 0 540 350",
      nodes: [
        { id: "A", index: 0, x: 105, y: 175 },
        { id: "B", index: 1, x: 240, y: 78 },
        { id: "C", index: 2, x: 280, y: 255 },
        { id: "D", index: 3, x: 445, y: 255 }
      ],
      edges: [
        { from: "A", to: "B" },
        { from: "A", to: "C" },
        { from: "B", to: "C" },
        { from: "C", to: "D" }
      ]
    }
  };

  const FAIL_CASES = {
    no_visited: {
      title: "Failing #1 — غياب مجموعة visited في رسم يحتوي دورة",
      code: `# Broken BFS: missing visited set on cyclic graph (A-B-A-B...)\nqueue = deque(["A"])\nwhile queue:\n    u = queue.popleft()\n    for v in adj[u]:\n        queue.append(v)  # BUG: re-enqueues visited vertices forever!\n# ✗ Hits SIGALRM 2-second timeout after millions of duplicate pops!`,
      desc: "في أي رسم يحتوي دورة (مثل A–B أو A–B–C)، يؤدي غياب فحص visited إلى إعادة إدخال العقد نفسها بلا نهاية وتضخم الطابور حتى نفاذ المهلة أو الذاكرة."
    },
    oom_matrix: {
      title: "Failing #2 — مصفوفة المجاورة على رسم متناثر (V = 15,000)",
      code: `V = 15_000  # e.g. sparse social graph with avg degree = 4\nmatrix = [[0] * V for _ in range(V)]\n# Cells = 225,000,000  |  64-bit pointers alone ≈ 1.68 GiB!\n# ✗ Inside 128 MB Docker container: Linux OOMKill (exit code 137)!`,
      desc: "تستهلك مصفوفة المجاورة مساحة Θ(|V|²) بغض النظر عن عدد الحواف الفعلي |E|. على رسم متناثر، تكون أكثر من 99.9% من الخلايا أصفاراً مهدرة!"
    },
    push_dfs: {
      title: "Failing #3 — وسم visited عند الـ Push في DFS التكراري (الشريحة 21)",
      code: `# Algo6.pdf Slide 21 quirk: marks neighbor visited UPON PUSHING\nvisited = {start}; stack = [start]\nwhile stack:\n    u = stack.pop()\n    order.append(u)\n    for v in adj[u]:            # Literal Slide 21 loop (not reversed)\n        if v not in visited:\n            visited.add(v)      # BUG: locks v before popping/exploring!\n            stack.append(v)\n# Chord (A-B,A-C,B-C,C-D): Push-DFS ['A','C','D','B'] ≠ Rec ['A','B','C','D']\n# Algo6 9-node (even reversed!): ['A','B','C','D','H','G','I','F','E']\n#   ✗ IMPOSSIBLE DFS order (C backtracks while adjacent E is unvisited)!`,
      desc: "في DFS التكراري الصحيح يجب وسم العقدة عند السحب (Pop) ودفع الجيران بالترتيب المعكوس ليطابق DFS العودي (Recursive) تماماً؛ الوسم عند الدفع يُجبر العقدة على فقدان أولوية التعمّق عند وجود حواف متقاطعة/وترية."
    },
    list_pop0: {
      title: "Failing #4 — استخدام list.pop(0) كطابور في BFS",
      code: `# Silent quadratic bug in Python!\nqueue = [start]\nwhile queue:\n    u = queue.pop(0)   # O(V) memory shift on EVERY dequeue!\n    for v in adj[u]:\n        if v not in visited:\n            visited.add(v)\n            queue.append(v)\n# Total BFS time degrades silently from O(|V| + |E|) to O(|V|²)!`,
      desc: "قائمة Python هي مصفوفة متصلة بالذاكرة؛ حذف العنصر 0 يُزيح كل العناصر التالية خطوة لليسار. الحل الجذري هو collections.deque وpopleft() بزمن O(1) حقيقي."
    }
  };

  const LAB_ITEMS = [
    {
      id: "stage6-oom",
      title: "Failure 1 (OOMKill): مصفوفة 15,000×15,000 داخل حاوية 128 MB (Exit 137)",
      cmdDocker: "docker run --rm --memory=128m --memory-swap=128m -v \"$PWD/lab:/lab\" -w /lab python:3.11-slim python stage6_graphs/broken_demo.py --mode oom_matrix",
      cmdLocal: "python3 lab/stage6_graphs/broken_demo.py --mode oom_matrix",
      fileLabel: "broken_demo.py --mode oom_matrix"
    },
    {
      id: "stage6-novisited",
      title: "Failure 2 (Infinite Loop): BFS بدون visited على رسم دوري (SIGALRM 2s)",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage6_graphs/broken_demo.py --mode no_visited",
      cmdLocal: "python3 lab/stage6_graphs/broken_demo.py --mode no_visited",
      fileLabel: "broken_demo.py --mode no_visited"
    },
    {
      id: "stage6-pushdfs",
      title: "Failure 3 (Push-DFS & list.pop(0)): انحراف الشريحة 21 + تباطؤ O(V²) عند V=40,000",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage6_graphs/broken_demo.py --mode push_dfs",
      cmdLocal: "python3 lab/stage6_graphs/broken_demo.py --mode push_dfs",
      fileLabel: "broken_demo.py --mode push_dfs"
    },
    {
      id: "stage6-fixed",
      title: "Fixed Demo: قائمة متناثرة V=50,000 (<30 MiB) + deque BFS + Pop-DFS مطابق للعودي",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage6_graphs/fixed_demo.py",
      cmdLocal: "python3 lab/stage6_graphs/fixed_demo.py",
      fileLabel: "lab/stage6_graphs/fixed_demo.py"
    }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) لشبكة تواصل اجتماعي متناثرة (<code class='ltr-inline'>V = 100,000</code>, <code class='ltr-inline'>E = 500,000</code>)، ما الفرق الجوهري في استهلاك الذاكرة بين <span class='ltr-inline'>Adjacency Matrix</span> و<span class='ltr-inline'>Adjacency List</span>؟",
      options: [
        { key: "a", text: "كلاهما يستهلك نفس الذاكرة تقريباً لأن عدد العُقد متساوٍ." },
        { key: "b", text: "المصفوفة تحتاج <span class='ltr-inline'>10¹⁰</span> خلية (عشرات الـ GB!) بينما القائمة تحتاج فقط <span class='ltr-inline'>O(|V| + |E|)</span> (بضعة MB)." },
        { key: "c", text: "القائمة تستهلك ذاكرة أكبر لأنها تخزّن كل الأزواج المفقودة." },
        { key: "d", text: "المصفوفة أفضل للشبكات المتناثرة لأن <span class='ltr-inline'>|E| &lt; |V|²</span>." }
      ],
      answer: "b",
      explainOk: "ممتاز! مصفوفة 100,000×100,000 تحتوي 10 مليار خلية (نحو 9.3 GiB حتى بمصفوفة بايت واحد، و~75 GiB لمؤشرات 64-bit!) مقابل O(V+E) الضئيلة في Adjacency List.",
      explainNo: "احسب V² = 100,000² = 10,000,000,000 خلية! في الشبكات المتناثرة، Adjacency List بمساحة O(|V|+|E|) هي الخيار الوحيد العملي."
    },
    {
      id: "q2",
      prompt: "2) أي خوارزمية اجتياز تضمن إيجاد أقصر مسار (بأقل عدد قفزات <span class='ltr-inline'>hops</span>) في رسم <strong>غير موزون</strong>، وما هي بنية البيانات التي تفرض ذلك؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>DFS</span> باستخدام <span class='ltr-inline'>Stack (LIFO)</span>" },
        { key: "b", text: "<span class='ltr-inline'>BFS</span> باستخدام <span class='ltr-inline'>Queue (FIFO)</span>" },
        { key: "c", text: "<span class='ltr-inline'>DFS</span> العودي لأنه يصل للأوراق أسرع" },
        { key: "d", text: "<span class='ltr-inline'>BFS</span> باستخدام <span class='ltr-inline'>list.pop()</span> من نهاية القائمة" }
      ],
      answer: "b",
      explainOk: "دقيق! BFS يستكشف الرسم طبقة تلو طبقة بفضل طابور FIFO، لذا فإن أول مرة نصل فيها إلى أي عقدة تكون حتماً بأقل عدد ممكن من الحواف.",
      explainNo: "السر في طابور FIFO (collections.deque): جميع العقد عند المسافة d تُسحب قبل أي عقدة عند المسافة d+1، وهذا خاص بـ BFS وليس DFS أو pop()."
    },
    {
      id: "q3",
      prompt: "3) لماذا قد يعطي وسم <code class='ltr-inline'>visited</code> <strong>عند الدفع (<span class='ltr-inline'>Push</span>)</strong> في <span class='ltr-inline'>DFS</span> التكراري ترتيباً مختلفاً (أو حتى غير صالح كـ DFS) مقارنةً بـ <span class='ltr-inline'>DFS</span> العودي على الرسوم ذات الحواف الوترية؟",
      options: [
        { key: "a", text: "لأنه يحوّل DFS إلى BFS تماماً." },
        { key: "b", text: "لأنه يحجز الجار في visited قبل سحبه الفعلي، فيمنع المسار الأعمق من عبوره عند اكتشافه عبر حافة وترية لاحقة." },
        { key: "c", text: "لأن المكدس يضاعف تعقيد الزمن إلى <span class='ltr-inline'>O(|V|²)</span>." },
        { key: "d", text: "لأن الخوارزمية العودية لا تستخدم مجموعة visited." }
      ],
      answer: "b",
      explainOk: "أحسنت! كما أثبتنا على رسم Algo6 ذي الـ9 عقد (A-B-C-D-H-G-I-F-E)، الوسم المبكر عند Push قفل العقدة E بينما كان المسار C→E لا يزال ممكناً؛ الصحيح هو الوسم عند Pop.",
      explainNo: "في DFS الحقيقي، العقدة لا تُحجز كـ visited إلا عند دخولها فعلياً (Pop). الوسم عند Push يحجز الجيران مبكراً ويمنع التعمق الصحيح نحوهم عبر حواف وترية."
    }
  ];

  /* Helpers */
  function sortNodeIds(a, b) {
    const an = /^\d+$/.test(a);
    const bn = /^\d+$/.test(b);
    if (an && bn) return Number(a) - Number(b);
    return String(a).localeCompare(String(b));
  }

  function buildAdjacency(preset) {
    const adj = {};
    preset.nodes.forEach((n) => { adj[n.id] = []; });
    preset.edges.forEach((e) => {
      adj[e.from].push({ to: e.to, weight: e.weight ?? null });
      if (!preset.directed) {
        adj[e.to].push({ to: e.from, weight: e.weight ?? null });
      }
    });
    Object.keys(adj).forEach((k) => {
      adj[k].sort((x, y) => sortNodeIds(x.to, y.to));
    });
    return adj;
  }

  function buildAdjMatrix(preset) {
    const n = preset.nodes.length;
    const idxMap = {};
    preset.nodes.forEach((nd, i) => { idxMap[nd.id] = i; });
    const mat = Array.from({ length: n }, () => Array(n).fill(null));
    preset.edges.forEach((e) => {
      const i = idxMap[e.from];
      const j = idxMap[e.to];
      const val = preset.weighted ? e.weight : 1;
      mat[i][j] = val;
      if (!preset.directed) mat[j][i] = val;
    });
    return { mat, idxMap };
  }

  function edgeKey(u, v, directed) {
    if (directed) return `${u}->${v}`;
    return sortNodeIds(u, v) <= 0 ? `${u}-${v}` : `${v}-${u}`;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes.toFixed(0)} B`;
    if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KiB`;
    if (bytes < 1024 ** 3) return `${(bytes / (1024 ** 2)).toFixed(2)} MiB`;
    return `${(bytes / (1024 ** 3)).toFixed(2)} GiB`;
  }

  /* Step-by-step Trace Generator for All 4 Algorithms */
  function generateTrace(preset, startId, algo) {
    const adj = buildAdjacency(preset);
    const steps = [];
    const output = [];
    const visited = new Set();

    const snap = (current, frontier, activeEdge, note, scannedRow) => {
      steps.push({
        current,
        frontier: [...frontier],
        visited: [...visited],
        output: [...output],
        activeEdge: activeEdge || null,
        scannedRow: scannedRow || current || null,
        note
      });
    };

    if (algo === "bfs") {
      const queue = [startId];
      visited.add(startId);
      snap(null, queue, null, `تهيئة BFS: نضع عقدة البداية <code class="ltr-inline">${startId}</code> في الطابور <code class="ltr-inline">Q</code> ونسمها كـ <code class="ltr-inline">visited</code>.`, startId);

      while (queue.length > 0) {
        const u = queue.shift();
        output.push(u);
        snap(u, queue, null, `نسحب <code class="ltr-inline">${u}</code> من مقدمة الطابور (<code class="ltr-inline">popleft()</code>) ونضيفها إلى ناتج الاجتياز.`, u);

        adj[u].forEach((nb) => {
          const ek = edgeKey(u, nb.to, preset.directed);
          if (!visited.has(nb.to)) {
            visited.add(nb.to);
            queue.push(nb.to);
            snap(u, queue, ek, `نفحص الجار <code class="ltr-inline">${nb.to}</code> عبر الحافة <code class="ltr-inline">${ek}</code>: غير مزور ← نسمه ونُدخله مؤخرة الطابور.`, u);
          } else {
            snap(u, queue, ek, `نفحص الجار <code class="ltr-inline">${nb.to}</code> عبر الحافة <code class="ltr-inline">${ek}</code>: مزور مسبقاً ← نتجاهله لمنع الدورة.`, u);
          }
        });
      }
      snap(null, [], null, `اكتمل BFS! الترتيب النهائي: <code class="ltr-inline">${output.join(" → ")}</code>.`, null);
      return { steps, output };
    }

    if (algo === "dfs_rec") {
      const callStack = [];
      function dfs(u, fromNode) {
        visited.add(u);
        callStack.push(u);
        output.push(u);
        const ek = fromNode ? edgeKey(fromNode, u, preset.directed) : null;
        snap(u, callStack, ek, `استدعاء <code class="ltr-inline">dfs(${u})</code>: نسم العقدة عند الدخول ونضيفها للمكدس الضمني (Call Stack).`, u);
        adj[u].forEach((nb) => {
          const ek2 = edgeKey(u, nb.to, preset.directed);
          if (!visited.has(nb.to)) {
            dfs(nb.to, u);
          } else {
            snap(u, callStack, ek2, `من <code class="ltr-inline">${u}</code>، الجار <code class="ltr-inline">${nb.to}</code> مزور مسبقاً ← نستمر للجار التالي.`, u);
          }
        });
        callStack.pop();
        snap(callStack.length ? callStack[callStack.length - 1] : null, callStack, null, `إنهاء <code class="ltr-inline">dfs(${u})</code> والتراجع (Backtrack) إلى الأعلى في المكدس.`, callStack.length ? callStack[callStack.length - 1] : null);
      }
      dfs(startId, null);
      snap(null, [], null, `اكتمل DFS العودي! الترتيب النهائي: <code class="ltr-inline">${output.join(" → ")}</code>.`, null);
      return { steps, output };
    }

    if (algo === "dfs_iter_pop") {
      const stack = [startId];
      snap(null, stack, null, `تهيئة DFS التكراري الصحيح (Pop-Visited): ندفع <code class="ltr-inline">${startId}</code> دون وسمها بعد.`, startId);
      while (stack.length > 0) {
        const u = stack.pop();
        if (visited.has(u)) {
          snap(u, stack, null, `نسحب <code class="ltr-inline">${u}</code> لكنها زيرت مسبقاً ← نتخطاها فوراً.`, u);
          continue;
        }
        visited.add(u);
        output.push(u);
        snap(u, stack, null, `نسحب <code class="ltr-inline">${u}</code> ونسمها <strong>الآن عند السحب (Pop)</strong> — مطابق تماماً للعودي!`, u);

        const revNeighbors = [...adj[u]].reverse();
        revNeighbors.forEach((nb) => {
          const ek = edgeKey(u, nb.to, preset.directed);
          if (!visited.has(nb.to)) {
            stack.push(nb.to);
            snap(u, stack, ek, `ندفع الجار <code class="ltr-inline">${nb.to}</code> (بترتيب معكوس ليُعالج الأصغر أولاً) <strong>دون</strong> وسمه مبكراً.`, u);
          }
        });
      }
      snap(null, [], null, `اكتمل Pop-Marked DFS! الترتيب: <code class="ltr-inline">${output.join(" → ")}</code> (مطابق تماماً للعودي!).`, null);
      return { steps, output };
    }

    /* algo === "dfs_iter_push" — literal Algo6 Slide 21 quirk */
    const stack = [startId];
    visited.add(startId);
    snap(null, stack, null, `تهيئة DFS (Algo6 Slide 21 Push-Visited): نسم <code class="ltr-inline">${startId}</code> وندفعها للمكدس.`, startId);
    while (stack.length > 0) {
      const u = stack.pop();
      output.push(u);
      snap(u, stack, null, `نسحب <code class="ltr-inline">${u}</code> ونضيفها للناتج.`, u);
      adj[u].forEach((nb) => {
        const ek = edgeKey(u, nb.to, preset.directed);
        if (!visited.has(nb.to)) {
          visited.add(nb.to);
          stack.push(nb.to);
          snap(u, stack, ek, `تحذير (Slide 21): نسم <code class="ltr-inline">${nb.to}</code> كـ <code class="ltr-inline">visited</code> <strong>قبل سحبها</strong> ثم ندفعها للمكدس!`, u);
        } else {
          snap(u, stack, ek, `الجار <code class="ltr-inline">${nb.to}</code> محجوز مسبقاً في <code class="ltr-inline">visited</code> ← لا يُعاد دفعه.`, u);
        }
      });
    }
    snap(null, [], null, `اكتمل Push-Marked DFS! الترتيب: <code class="ltr-inline">${output.join(" → ")}</code>.`, null);
    return { steps, output };
  }

  /* Quick order-only runner for divergence alert */
  function quickOrder(preset, startId, algo) {
    return generateTrace(preset, startId, algo).output;
  }

  /* Exact Slide 23 Validator on Algo6 9-Node Graph {A..I} */
  function validateOrderOn9Node(rawInput) {
    const tokens = rawInput
      .toUpperCase()
      .split(/[\s,\-→>]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const g9 = GRAPH_PRESETS.algo6_9node;
    const validNodes = new Set(g9.nodes.map((n) => n.id));
    const adj = {};
    g9.nodes.forEach((n) => { adj[n.id] = []; });
    g9.edges.forEach((e) => { adj[e.from].push(e.to); adj[e.to].push(e.from); });

    if (tokens.length === 0) {
      return { ok: false, cls: "is-invalid", title: "المدخل فارغ", detail: "أدخل ترتيباً مكوّناً من العقد A..I مثل: A-B-D-E-C-H-F-G-I" };
    }
    const badTok = tokens.find((t) => !validNodes.has(t));
    if (badTok) {
      return { ok: false, cls: "is-invalid", title: `عقدة غير موجودة: ${badTok}`, detail: "العقد المسموحة فقط في الرسم هي A, B, C, D, E, F, G, H, I." };
    }
    if (tokens[0] !== "A") {
      return { ok: false, cls: "is-invalid", title: `يجب أن يبدأ الترتيب من A (وُجد ${tokens[0]})`, detail: "مسألة Algo6.pdf الشريحة 22 تطلب بدء الاجتياز من العقدة A." };
    }
    const seenDup = new Set();
    for (let i = 0; i < tokens.length; i++) {
      if (seenDup.has(tokens[i])) {
        return { ok: false, cls: "is-invalid", title: `تكرار العقدة ${tokens[i]} في الموضع #${i + 1}`, detail: "كل عقدة يجب أن تظهر مرة واحدة فقط في الاجتياز الكامل." };
      }
      seenDup.add(tokens[i]);
    }
    if (tokens.length !== 9) {
      const missing = [...validNodes].filter((v) => !seenDup.has(v));
      return { ok: false, cls: "is-invalid", title: `ترتيب ناقص (${tokens.length}/9 عقد)`, detail: `العقد المفقودة: ${missing.join(", ")}` };
    }

    /* Check exact BFS validity */
    function checkBfs() {
      const seen = new Set(["A"]);
      const q = ["A"];
      let pos = 1;
      while (q.length > 0 && pos < tokens.length) {
        const u = q.shift();
        const unvis = adj[u].filter((v) => !seen.has(v));
        const unvisSet = new Set(unvis);
        const slice = tokens.slice(pos, pos + unvis.length);
        for (let k = 0; k < slice.length; k++) {
          if (!unvisSet.has(slice[k])) {
            return {
              valid: false,
              reason: `عند الموضع #${pos + k + 1} (العقدة <strong>${slice[k]}</strong>): كان الطابور يعالج جيران <strong>${u}</strong> غير المزورين ({${unvis.join(", ")}})، لكن ${slice[k]} ليست منهم!`
            };
          }
        }
        slice.forEach((v) => { seen.add(v); q.push(v); });
        pos += unvis.length;
      }
      return { valid: true };
    }

    /* Check exact DFS validity */
    function checkDfs() {
      const seen = new Set(["A"]);
      const stack = ["A"];
      for (let i = 1; i < tokens.length; i++) {
        const nxt = tokens[i];
        let placed = false;
        while (stack.length > 0) {
          const top = stack[stack.length - 1];
          const unvis = adj[top].filter((v) => !seen.has(v));
          if (unvis.includes(nxt)) {
            seen.add(nxt);
            stack.push(nxt);
            placed = true;
            break;
          }
          if (unvis.length > 0) {
            return {
              valid: false,
              reason: `عند الموضع #${i + 1} (العقدة <strong>${nxt}</strong>): لا يمكن التراجع عن <strong>${top}</strong> لأن لديها جيران غير مزورين (${unvis.join(", ")}) وليست متصلة مباشرةً بـ ${nxt}.`
            };
          }
          stack.pop();
        }
        if (!placed) {
          return { valid: false, reason: `عند الموضع #${i + 1} (العقدة <strong>${nxt}</strong>): غير قابلة للوصول من المكدس الحالي.` };
        }
      }
      return { valid: true };
    }

    const bfsRes = checkBfs();
    const dfsRes = checkDfs();

    if (bfsRes.valid && dfsRes.valid) {
      return { ok: true, cls: "is-both", title: "صالح كـ BFS وDFS معاً!", detail: `الترتيب ${tokens.join("-")} يحقق قيود الطابور (BFS) والمكدس (DFS) على رسم الشريحة 22.` };
    }
    if (bfsRes.valid) {
      return { ok: true, cls: "is-bfs", title: "✓ ترتيب BFS صالح (ضمن الـ 29 ترتيباً الممكنة في Slide 23)!", detail: `الترتيب <code class="ltr-inline">${tokens.join("-")}</code> يلتزم تماماً بمستويات المسافة وترتيب FIFO من العقدة A (بينما يفشل كـ DFS: ${dfsRes.reason}).` };
    }
    if (dfsRes.valid) {
      return { ok: true, cls: "is-dfs", title: "✓ ترتيب DFS صالح (ضمن الـ 94 ترتيباً الممكنة في Slide 23)!", detail: `الترتيب <code class="ltr-inline">${tokens.join("-")}</code> يلتزم تماماً بالتعمق والتراجع LIFO من العقدة A (بينما يفشل كـ BFS: ${bfsRes.reason}).` };
    }
    return {
      ok: false,
      cls: "is-invalid",
      title: "✗ ترتيب غير صالح لا لـ BFS ولا لـ DFS",
      detail: `<strong>سبب فشل BFS:</strong> ${bfsRes.reason}<br/><strong>سبب فشل DFS:</strong> ${dfsRes.reason}`
    };
  }

  /* Render Graph SVG Canvas */
  function renderGraphSvg(preset, stepData, startId) {
    const visitedSet = new Set(stepData ? stepData.visited : []);
    const frontierSet = new Set(stepData ? stepData.frontier : []);
    const outputSet = new Set(stepData ? stepData.output : []);
    const current = stepData ? stepData.current : null;
    const activeEdge = stepData ? stepData.activeEdge : null;

    const nodeMap = {};
    preset.nodes.forEach((n) => { nodeMap[n.id] = n; });
    const r = preset.nodes.length >= 9 ? 20 : 24;

    const edgesSvg = preset.edges.map((e) => {
      const a = nodeMap[e.from];
      const b = nodeMap[e.to];
      const ek = edgeKey(e.from, e.to, preset.directed);
      const isAct = activeEdge === ek;
      let x1 = a.x, y1 = a.y, x2 = b.x, y2 = b.y;
      if (preset.directed) {
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        x1 = a.x + (dx / len) * (r + 2);
        y1 = a.y + (dy / len) * (r + 2);
        x2 = b.x - (dx / len) * (r + 5);
        y2 = b.y - (dy / len) * (r + 5);
      }
      const stroke = isAct ? "#fbbf24" : "#475569";
      const sw = isAct ? 4 : 2.3;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const marker = preset.directed ? `marker-end="url(#${isAct ? "s6-arr-act" : "s6-arr"})"` : "";
      const weightSvg = preset.weighted
        ? `<rect x="${mx - 11}" y="${my - 10}" width="22" height="19" rx="5" fill="#0f172a" stroke="#fbbf24" stroke-opacity="0.75"/><text x="${mx}" y="${my + 4}" text-anchor="middle" fill="#fbbf24" font-family="ui-monospace, Menlo, monospace" font-size="11.5" font-weight="800">${e.weight}</text>`
        : "";
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${marker}/>${weightSvg}`;
    }).join("");

    const nodesSvg = preset.nodes.map((n) => {
      let fill = "#17233b";
      let stroke = "#94a3b8";
      let textFill = "#f8fafc";
      let sw = 2.2;
      if (n.id === current) {
        fill = "#f59e0b";
        stroke = "#fef3c7";
        textFill = "#0b1120";
        sw = 3.2;
      } else if (outputSet.has(n.id)) {
        fill = "#10291a";
        stroke = "#22c55e";
        textFill = "#bbf7d0";
        sw = 2.8;
      } else if (frontierSet.has(n.id)) {
        fill = "#0d2626";
        stroke = "#2dd4bf";
        textFill = "#99f6e4";
        sw = 2.8;
      } else if (visitedSet.has(n.id)) {
        fill = "#1e3a5f";
        stroke = "#60a5fa";
        textFill = "#dbeafe";
      }
      const startRing = n.id === startId
        ? `<circle cx="${n.x}" cy="${n.y}" r="${r + 5}" fill="none" stroke="#2dd4bf" stroke-opacity="0.45" stroke-dasharray="4 3" stroke-width="1.5"/>`
        : "";
      return `${startRing}<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/><text x="${n.x}" y="${n.y + 5}" text-anchor="middle" fill="${textFill}" font-family="ui-monospace, Menlo, monospace" font-size="${preset.nodes.length >= 9 ? 14 : 16}" font-weight="800">${n.id}</text>`;
    }).join("");

    return `
      <defs>
        <marker id="s6-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#64748b"/>
        </marker>
        <marker id="s6-arr-act" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#fbbf24"/>
        </marker>
      </defs>
      ${edgesSvg}
      ${nodesSvg}
    `;
  }

  function buildMarkup() {
    return `
      <!-- Stage 6 Hero -->
      <section class="stage-hero" aria-labelledby="s6-hero-title">
        <div>
          <span class="eyebrow-tag" dir="ltr">STAGE 6 OF 9 • ALGO6.PDF • TARJAN (1972) • CLRS CH. 20</span>
          <h1 id="s6-hero-title" class="hero-title">الرسوم البيانية، تمثيلها، وخوارزميات الاجتياز (<span class="ltr-inline">BFS &amp; DFS</span>)</h1>
          <p class="hero-lead">
            في هذه المرحلة ننتقل من البُنى الخطية إلى الشبكات غير الخطية: كيف نصنّف خصائص الرسم، ولماذا تُدمّر
            <code class="ltr-inline">Adjacency Matrix</code> الذاكرة في الرسوم المتناثرة، وكيف نتحكّم في <code class="ltr-inline">BFS</code> (الطابور) و<code class="ltr-inline">DFS</code> (المكدس/العودية) مع كشف أدق الأخطاء الواقعية.
          </p>
          <ul class="objectives-list">
            <li>تصنيف أي رسم وفق المحاور الأربعة: الموجّه/غير الموجّه، الموزون/غير الموزون، الدوري/اللا دوري، والمتصل/المنفصل.</li>
            <li>المفاضلة الهندسية بين <code class="ltr-inline">Adjacency List O(|V|+|E|)</code> و<code class="ltr-inline">Adjacency Matrix O(|V|²)</code> بالأرقام والذاكرة الحقيقية.</li>
            <li>تتبع <code class="ltr-inline">BFS</code> (أقصر قفزات) و<code class="ltr-inline">DFS</code> (التعمق والتراجع) والتحقق من صحة الترتيبات الواردة في <span class="ltr-inline">Algo6.pdf</span> الشريحة 23.</li>
            <li>تشخيص 4 أعطال حقيقية: غياب <code class="ltr-inline">visited</code>، انهيار <code class="ltr-inline">OOM</code>، خطأ <code class="ltr-inline">push-visited DFS</code> في الشريحة 21، وتباطؤ <code class="ltr-inline">list.pop(0)</code>.</li>
          </ul>
        </div>
        <div class="hero-meta-grid">
          <div class="meta-tile">
            <span class="meta-tile-label">التمثيل الموصى به (Sparse)</span>
            <span class="meta-tile-value" dir="ltr">O(|V| + |E|)</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">تعقيد BFS / DFS</span>
            <span class="meta-tile-value" dir="ltr">O(|V| + |E|)</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">بنية BFS / DFS</span>
            <span class="meta-tile-value" dir="ltr">deque / Stack</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">أقصر قفزات (Unweighted)</span>
            <span class="meta-tile-value" dir="ltr">BFS Guarantee</span>
          </div>
        </div>
      </section>

      <!-- Source Figures 6.1, 6.2, 6.3 -->
      <section class="card" aria-labelledby="s6-figs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">VERIFIED SOURCE FIGURES • ALGO6.PDF</span>
            <h2 id="s6-figs-title" class="card-title">الأشكال المرجعية الموثّقة من المحاضرة</h2>
            <p class="card-desc">إعادة رسم دقيقة بالـ SVG للرسوم الواردة في <span class="ltr-inline">Algo6.pdf</span> (الشرائح 6–9، 12، 14، 22–23) مع التوثيق الأكاديمي المباشر.</p>
          </div>
        </div>
        <div class="figure-grid">
          <figure class="source-figure is-wide">
            <img src="assets/stage6/fig6_1_graph_taxonomy.svg" alt="تصنيف أنواع الرسوم البيانية الأربعة من Algo6.pdf الشرائح 6 إلى 9" loading="lazy" />
            <figcaption><strong>Figure 6.1</strong> — Graph Classification Taxonomy (Source: <span class="ltr-inline">Algo6.pdf</span>, Section 6, pp. 6–9).</figcaption>
          </figure>
          <figure class="source-figure is-wide">
            <img src="assets/stage6/fig6_2_list_vs_matrix.svg" alt="تمثيل الرسم الموجه الموزون بقائمة المجاورة ومصفوفة المجاورة" loading="lazy" />
            <figcaption><strong>Figure 6.2</strong> — Directed Weighted Graph: Adjacency List vs. Adjacency Matrix (Source: <span class="ltr-inline">Algo6.pdf</span>, Section 6, pp. 12, 14).</figcaption>
          </figure>
          <figure class="source-figure is-wide">
            <img src="assets/stage6/fig6_3_traversal_task_graph.svg" alt="رسم المهمة من 9 عقد A إلى I لاختبار ترتيبات BFS و DFS" loading="lazy" />
            <figcaption><strong>Figure 6.3</strong> — 9-Vertex Benchmark Graph for Valid BFS &amp; DFS Orderings (Source: <span class="ltr-inline">Algo6.pdf</span>, Section 6, p. 22).</figcaption>
          </figure>
        </div>
        <div class="s6-props-strip" style="margin-top:14px;">
          <a class="s6-prop-pill is-accent" href="https://www.w3schools.com/dsa/dsa_theory_graphs.php" target="_blank" rel="noopener noreferrer">W3Schools DSA Graphs (Algo6 p.5)</a>
          <a class="s6-prop-pill is-accent" href="https://doi.org/10.1137/0201010" target="_blank" rel="noopener noreferrer">Tarjan (1972) DOI: 10.1137/0201010</a>
          <a class="s6-prop-pill is-accent" href="https://visualgo.net/en/dfsbfs" target="_blank" rel="noopener noreferrer">NUS VisuAlgo BFS/DFS</a>
          <a class="s6-prop-pill is-accent" href="https://docs.python.org/3/library/collections.html" target="_blank" rel="noopener noreferrer">Python collections.deque Docs</a>
          <a class="s6-prop-pill is-accent" href="https://cp-algorithms.com/" target="_blank" rel="noopener noreferrer">cp-algorithms.com</a>
        </div>
      </section>

      <!-- Dual-Representation & Live BFS/DFS Traversal Studio -->
      <section class="card" aria-labelledby="s6-studio-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">INTERACTIVE STUDIO • REPRESENTATION + LIVE TRAVERSAL</span>
            <h2 id="s6-studio-title" class="card-title">استوديو التمثيل المزدوج واجتياز <span class="ltr-inline">BFS / DFS</span> خطوة بخطوة</h2>
            <p class="card-desc">بدّل بين الرسوم الـ4، وراقب فحص الخلايا لحظياً في <code class="ltr-inline">Adjacency List</code> أو <code class="ltr-inline">Adjacency Matrix</code> بالتزامن مع حركة الطابور/المكدس.</p>
          </div>
        </div>

        <div class="s6-preset-grid" id="s6-presets">
          ${Object.values(GRAPH_PRESETS).map((p) => `
            <button type="button" class="s6-preset-btn" data-s6-preset="${p.id}">
              <span class="s6-preset-title">${p.labelAr}</span>
              <span class="s6-preset-meta">${p.meta}</span>
            </button>
          `).join("")}
        </div>

        <div id="s6-active-props" class="s6-props-strip" style="margin-bottom:12px;"></div>

        <div class="s6-control-bar">
          <div class="s6-control-group">
            <label for="s6-algo-select" style="font-size:0.84rem;font-weight:700;">الخوارزمية:</label>
            <select id="s6-algo-select" class="s6-select">
              <option value="bfs">BFS (Queue — FIFO)</option>
              <option value="dfs_rec">DFS Recursive (Call Stack)</option>
              <option value="dfs_iter_pop">DFS Iterative (Pop-visited — True DFS)</option>
              <option value="dfs_iter_push">DFS Iterative (Push-visited — Slide 21 quirk)</option>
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
              <span id="s6-graph-caption">Graph Canvas</span>
              <div class="s6-legend">
                <span><i class="s6-legend-dot" style="background:#f59e0b;"></i>Current</span>
                <span><i class="s6-legend-dot" style="background:#2dd4bf;"></i>Frontier</span>
                <span><i class="s6-legend-dot" style="background:#60a5fa;"></i>Visited</span>
                <span><i class="s6-legend-dot" style="background:#22c55e;"></i>Output</span>
              </div>
            </div>
            <svg id="s6-graph-svg" viewBox="0 0 540 350" role="img" aria-label="الرسم البياني التفاعلي لاجتياز BFS و DFS"></svg>
          </div>

          <div class="s6-rep-panel">
            <div class="s6-rep-tabs" role="tablist" aria-label="عرض تمثيل الرسم">
              <button type="button" class="s6-rep-tab is-active" data-s6-rep="list">Adjacency List</button>
              <button type="button" class="s6-rep-tab" data-s6-rep="matrix">Adjacency Matrix</button>
            </div>
            <div id="s6-rep-body"></div>
          </div>
        </div>

        <div class="s6-state-grid">
          <div class="s6-state-box">
            <span class="s6-state-label" id="s6-frontier-label">Frontier Queue Q (FIFO)</span>
            <div id="s6-frontier-strip" class="s6-chip-strip"></div>
          </div>
          <div class="s6-state-box">
            <span class="s6-state-label">visited Set</span>
            <div id="s6-visited-strip" class="s6-chip-strip"></div>
          </div>
          <div class="s6-state-box">
            <span class="s6-state-label">Output Order</span>
            <div id="s6-output-strip" class="s6-chip-strip"></div>
          </div>
        </div>

        <div id="s6-step-note" class="s6-step-note"></div>
        <div id="s6-divergence-alert" class="s6-divergence-alert" hidden></div>
      </section>

      <!-- Interactive Memory Calculator -->
      <section class="card" aria-labelledby="s6-mem-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">SPACE COMPLEXITY EXPLORER • O(|V|²) VS O(|V|+|E|)</span>
            <h2 id="s6-mem-title" class="card-title">حاسبة الذاكرة التفاعلية: متى تنفجر <span class="ltr-inline">Adjacency Matrix</span>؟</h2>
            <p class="card-desc">حرّك عدد العقد <code class="ltr-inline">|V|</code> من 10 إلى 50,000 وشاهد كيف تتجاوز المصفوفة حدّ حاوية <code class="ltr-inline">128 MiB</code> سريعاً إلى عدة <code class="ltr-inline">GiB</code> بينما تبقى القائمة المتناثرة ضئيلة.</p>
          </div>
        </div>
        <div class="stepper-controls-bar">
          <div class="n-slider-group">
            <label for="s6-v-slider" style="font-weight:700;">عدد العقد <code class="ltr-inline">|V|</code>:</label>
            <input type="range" id="s6-v-slider" min="10" max="50000" step="10" value="15000" />
            <span id="s6-v-badge" class="n-value-badge">15,000</span>
          </div>
          <div class="n-slider-group">
            <label for="s6-deg-slider" style="font-weight:700;">متوسط الدرجة (Edges/node):</label>
            <input type="range" id="s6-deg-slider" min="2" max="20" step="1" value="4" />
            <span id="s6-deg-badge" class="n-value-badge">deg=4</span>
          </div>
        </div>
        <div id="s6-mem-grid" class="s6-mem-grid"></div>
      </section>

      <!-- Algo6 Slide 23 Traversal Order Validator -->
      <section class="card" aria-labelledby="s6-val-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">ALGO6 SLIDE 23 • INTERACTIVE ORDER VALIDATOR</span>
            <h2 id="s6-val-title" class="card-title">مدقّق ترتيب الاجتياز على رسم المهمة (<span class="ltr-inline">A..I</span>)</h2>
            <p class="card-desc">أدخل أي ترتيب يبدأ بـ <code class="ltr-inline">A</code> على رسم الشريحة 22، وسيختبر المدقّق برمجياً إن كان <strong>BFS صالحاً</strong> (من الـ 29 ترتيباً)، أو <strong>DFS صالحاً</strong> (من الـ 94 ترتيباً)، أو غير صالح مع تحديد العقدة التي كسرت القاعدة بدقة.</p>
          </div>
        </div>
        <div class="s5-presets-wrap" style="margin-bottom:6px;">
          <button type="button" class="s5-preset-chip" data-s6-sample="A-B-D-E-C-H-F-G-I">BFS: A-B-D-E-C-H-F-G-I</button>
          <button type="button" class="s5-preset-chip" data-s6-sample="A-E-D-B-C-F-H-I-G">BFS: A-E-D-B-C-F-H-I-G</button>
          <button type="button" class="s5-preset-chip" data-s6-sample="A-B-C-E-D-H-G-I-F">DFS: A-B-C-E-D-H-G-I-F</button>
          <button type="button" class="s5-preset-chip" data-s6-sample="A-B-C-D-H-G-I-F-E">Push-DFS Bug: A-B-C-D-H-G-I-F-E</button>
          <button type="button" class="s5-preset-chip" data-s6-sample="A-B-G-D-E-C-F-H-I">Invalid Jump: A-B-G-...</button>
        </div>
        <div class="s6-validator-row">
          <input id="s6-order-input" class="s6-order-input" type="text" value="A-B-D-E-C-H-F-G-I" placeholder="مثال: A-B-D-E-C-H-F-G-I" aria-label="أدخل ترتيب العقد" />
          <button type="button" id="s6-validate-btn" class="btn btn-primary">تحقق من الترتيب</button>
        </div>
        <div id="s6-validator-result" class="s6-validator-result" aria-live="polite"></div>
      </section>

      <!-- Side-by-Side Working vs. Failing Panel -->
      <section class="card" aria-labelledby="s6-contrast-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING • 4 REAL-WORLD GRAPH BUGS</span>
            <h2 id="s6-contrast-title" class="card-title">مقارنة التنفيذ السليم مع الأخطاء الأربعة الحقيقية</h2>
          </div>
        </div>
        <div class="contrast-grid">
          <article class="contrast-card working">
            <span class="contrast-badge working">✓ تنفيذ سليم — O(|V| + |E|)</span>
            <h3 style="margin:0;font-size:1rem;">Sparse Adjacency List + <code class="ltr-inline">deque</code> BFS + Pop-Visited DFS</h3>
            <pre class="code-block">from collections import deque

def bfs(adj, start):
    visited = {start}
    q = deque([start])          # O(1) popleft!
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            if v not in visited:
                visited.add(v)
                q.append(v)
    return order

def dfs_iter_exact(adj, start):
    visited, stack, order = set(), [start], []
    while stack:
        u = stack.pop()
        if u in visited: continue
        visited.add(u)          # Mark ON POP!
        order.append(u)
        for v in reversed(adj[u]):
            if v not in visited:
                stack.append(v)
    return order</pre>
            <p style="margin:0;font-size:0.87rem;color:var(--text-muted);">
              يعالج <code class="ltr-inline">V = 50,000</code> في أقل من <code class="ltr-inline">30 MiB</code> ويضمن مطابقة <code class="ltr-inline">DFS</code> التكراري للعودي بنسبة 100% على كل الرسوم.
            </p>
          </article>

          <article class="contrast-card failing">
            <span class="contrast-badge failing">✗ 4 حالات فشل حقيقية — Failing</span>
            <div class="s6-fail-tabs" role="tablist" aria-label="اختر حالة الفشل">
              <button type="button" class="mini-tab is-active" data-s6-fail="no_visited">(1) Missing visited</button>
              <button type="button" class="mini-tab" data-s6-fail="oom_matrix">(2) Matrix OOM</button>
              <button type="button" class="mini-tab" data-s6-fail="push_dfs">(3) Push-DFS Quirk</button>
              <button type="button" class="mini-tab" data-s6-fail="list_pop0">(4) list.pop(0) O(V²)</button>
            </div>
            <div id="s6-failing-body"></div>
          </article>
        </div>
      </section>

      <!-- Real Runtime Lab Command Bridge -->
      <section class="card" aria-labelledby="s6-runtime-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • STAGE6_GRAPHS</span>
            <h2 id="s6-runtime-title" class="card-title">جسر المختبر الحقيقي (<code class="ltr-inline">lab/stage6_graphs/</code>)</h2>
            <p class="card-desc">اختبر <code class="ltr-inline">OOMKill (137)</code> داخل حاوية 128 MB ومهلة <code class="ltr-inline">SIGALRM</code> وتباطؤ <code class="ltr-inline">list.pop(0)</code>، ثم تحقق من الحل في <code class="ltr-inline">fixed_demo.py</code>.</p>
          </div>
        </div>
        <div class="lab-command-list">
          ${LAB_ITEMS.map((item) => `
            <div class="lab-cmd-item">
              <div class="lab-cmd-top">
                <label class="lab-check-label">
                  <input type="checkbox" data-s6-lab-id="${item.id}" />
                  <span>${item.title}</span>
                </label>
                <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">${item.fileLabel}</span>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdDocker}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s6-copy='${item.cmdDocker}'>نسخ Docker</button>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdLocal}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s6-copy='${item.cmdLocal}'>نسخ Python</button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Stage 6 Micro-Check Gate -->
      <section class="card" aria-labelledby="s6-quiz-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • PASS ≥ 2 / 3 TO UNLOCK STAGE 7</span>
            <h2 id="s6-quiz-title" class="card-title">بوابة التحقق السريع للمرحلة 6</h2>
            <p class="card-desc">اجتز 2 من 3 أسئلة لفتح المرحلة السابعة (<code class="ltr-inline">Algo7.pdf</code>: أقصر مسار — ديكسترا وبيلمان-فورد) تلقائياً.</p>
          </div>
        </div>
        <div class="quiz-questions">
          ${MICRO_CHECK.map((q) => `
            <article class="quiz-card" data-s6-q="${q.id}">
              <h3 class="quiz-q-title">${q.prompt}</h3>
              <div class="quiz-options">
                ${q.options.map((opt) => `
                  <label class="quiz-option">
                    <input type="radio" name="s6_${q.id}" value="${opt.key}" />
                    <span>${opt.text}</span>
                  </label>
                `).join("")}
              </div>
              <div class="quiz-feedback" hidden></div>
            </article>
          `).join("")}
        </div>
        <div class="quiz-actions">
          <button type="button" id="s6-submit-quiz" class="btn btn-primary">تصحيح الإجابات</button>
          <button type="button" id="s6-go-stage7" class="btn btn-accent-outline" hidden>الانتقال إلى المرحلة 7 ←</button>
        </div>
        <div id="s6-quiz-result" class="quiz-result-banner" hidden aria-live="polite"></div>
      </section>
    `;
  }

  function renderStage6(container, app) {
    container.innerHTML = buildMarkup();

    /* Studio State */
    let activePresetId = "algo6_9node";
    let activeAlgo = "bfs";
    let activeStart = GRAPH_PRESETS[activePresetId].defaultStart;
    let activeRep = "list";
    let trace = { steps: [], output: [] };
    let stepIdx = 0;
    let playTimer = null;

    const propsEl = container.querySelector("#s6-active-props");
    const algoSelect = container.querySelector("#s6-algo-select");
    const startSelect = container.querySelector("#s6-start-select");
    const prevBtn = container.querySelector("#s6-prev-btn");
    const playBtn = container.querySelector("#s6-play-btn");
    const nextBtn = container.querySelector("#s6-next-btn");
    const resetBtn = container.querySelector("#s6-reset-btn");
    const stepCounter = container.querySelector("#s6-step-counter");
    const graphCaption = container.querySelector("#s6-graph-caption");
    const graphSvg = container.querySelector("#s6-graph-svg");
    const repBody = container.querySelector("#s6-rep-body");
    const frontierLabel = container.querySelector("#s6-frontier-label");
    const frontierStrip = container.querySelector("#s6-frontier-strip");
    const visitedStrip = container.querySelector("#s6-visited-strip");
    const outputStrip = container.querySelector("#s6-output-strip");
    const stepNote = container.querySelector("#s6-step-note");
    const divAlert = container.querySelector("#s6-divergence-alert");

    function stopPlayback() {
      if (playTimer) {
        window.clearInterval(playTimer);
        playTimer = null;
      }
      playBtn.textContent = "تشغيل";
    }

    function renderProps(preset) {
      const V = preset.nodes.length;
      const E = preset.edges.length;
      const maxE = preset.directed ? V * (V - 1) : (V * (V - 1)) / 2;
      const density = maxE > 0 ? ((E / maxE) * 100).toFixed(0) : "0";
      propsEl.innerHTML = `
        <span class="s6-prop-pill is-accent">${preset.directed ? "Directed" : "Undirected"}</span>
        <span class="s6-prop-pill is-accent">${preset.weighted ? "Weighted" : "Unweighted"}</span>
        <span class="s6-prop-pill is-warn">${preset.cyclic ? "Cyclic" : "Acyclic"}</span>
        <span class="s6-prop-pill">${preset.connectedLabel}</span>
        <span class="s6-prop-pill">|V|=${V}, |E|=${E}</span>
        <span class="s6-prop-pill">Density: ${density}%</span>
        <span class="s6-prop-pill">${preset.source}</span>
      `;
    }

    function renderRepresentation(preset, stepData) {
      const scanned = stepData ? stepData.scannedRow : null;
      const activeEdge = stepData ? stepData.activeEdge : null;
      const adj = buildAdjacency(preset);

      if (activeRep === "list") {
        repBody.innerHTML = `
          <div class="s6-adj-list">
            ${preset.nodes.map((nd) => {
              const rowCls = scanned === nd.id ? "s6-adj-row is-scanning" : "s6-adj-row";
              const items = adj[nd.id].map((nb) => {
                const ek = edgeKey(nd.id, nb.to, preset.directed);
                const chCls = activeEdge === ek ? "s6-adj-chip is-active" : "s6-adj-chip";
                const lbl = preset.weighted ? `(${nb.to}, w=${nb.weight})` : nb.to;
                return `<span class="${chCls}">${lbl}</span>`;
              }).join("");
              return `<div class="${rowCls}"><span class="s6-adj-head">${nd.id}</span><span>→</span>${items || '<span style="color:var(--text-muted)">null</span>'}</div>`;
            }).join("")}
          </div>
        `;
        return;
      }

      const { mat } = buildAdjMatrix(preset);
      let activePair = null;
      if (activeEdge) {
        const parts = activeEdge.split(preset.directed ? "->" : "-");
        activePair = [parts[0], parts[1]];
      }
      repBody.innerHTML = `
        <div class="s6-matrix-wrap">
          <table class="s6-matrix-table">
            <thead>
              <tr><th></th>${preset.nodes.map((n) => `<th>${n.id}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${preset.nodes.map((rowN, i) => `
                <tr>
                  <th>${rowN.id}</th>
                  ${preset.nodes.map((colN, j) => {
                    const val = mat[i][j];
                    const isCellAct = activePair && ((rowN.id === activePair[0] && colN.id === activePair[1]) || (!preset.directed && rowN.id === activePair[1] && colN.id === activePair[0]));
                    const cls = [
                      val !== null ? "has-edge" : "",
                      scanned === rowN.id ? "is-row-scan" : "",
                      isCellAct ? "is-cell-active" : ""
                    ].filter(Boolean).join(" ");
                    return `<td class="${cls}">${val !== null ? val : "0"}</td>`;
                  }).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderCurrentStep() {
      const preset = GRAPH_PRESETS[activePresetId];
      const stepData = trace.steps[stepIdx] || null;
      stepCounter.textContent = `${stepIdx + 1} / ${trace.steps.length}`;
      prevBtn.disabled = stepIdx <= 0;
      nextBtn.disabled = stepIdx >= trace.steps.length - 1;

      graphCaption.textContent = `${preset.labelAr} — ${preset.source}`;
      graphSvg.setAttribute("viewBox", preset.viewBox);
      graphSvg.innerHTML = renderGraphSvg(preset, stepData, activeStart);
      renderRepresentation(preset, stepData);

      frontierLabel.textContent = activeAlgo === "bfs"
        ? "Frontier Queue Q (FIFO)"
        : activeAlgo === "dfs_rec"
          ? "Recursive Call Stack"
          : "Explicit Stack S (LIFO)";

      const chips = (arr, cls) => arr.length
        ? arr.map((v) => `<span class="s6-node-chip ${cls}">${v}</span>`).join("")
        : `<span style="font-size:0.78rem;color:var(--text-muted);">—</span>`;

      frontierStrip.innerHTML = chips(stepData ? stepData.frontier : [], "is-frontier");
      visitedStrip.innerHTML = chips(stepData ? stepData.visited : [], "is-visited");
      outputStrip.innerHTML = chips(stepData ? stepData.output : [], "is-output");
      stepNote.innerHTML = stepData ? stepData.note : "";
    }

    function updateDivergenceBanner() {
      const preset = GRAPH_PRESETS[activePresetId];
      if (activeAlgo !== "dfs_iter_push") {
        divAlert.hidden = true;
        return;
      }
      const rec = quickOrder(preset, activeStart, "dfs_rec");
      const push = quickOrder(preset, activeStart, "dfs_iter_push");
      const same = rec.length === push.length && rec.every((v, i) => v === push[i]);
      if (same) {
        divAlert.hidden = true;
        return;
      }
      const firstDiff = rec.findIndex((v, i) => v !== push[i]);
      divAlert.hidden = false;
      divAlert.innerHTML = `
        <strong>⚠ كشف انحراف Push-Visited DFS (Algo6 Slide 21)!</strong><br/>
        الترتيب العودي الصحيح (<code class="ltr-inline">Rec</code>): <code class="ltr-inline">${rec.join(" → ")}</code><br/>
        ترتيب <code class="ltr-inline">Push-Marked</code>: <code class="ltr-inline">${push.join(" → ")}</code>
        — أول اختلاف عند الخطوة <strong>#${firstDiff + 1}</strong> (<code class="ltr-inline">${push[firstDiff]}</code> بدل <code class="ltr-inline">${rec[firstDiff]}</code>).
      `;
    }

    function rebuildTrace() {
      stopPlayback();
      const preset = GRAPH_PRESETS[activePresetId];
      trace = generateTrace(preset, activeStart, activeAlgo);
      stepIdx = 0;
      renderProps(preset);
      updateDivergenceBanner();
      renderCurrentStep();
    }

    function selectPreset(presetId) {
      activePresetId = presetId;
      const preset = GRAPH_PRESETS[presetId];
      activeStart = preset.defaultStart;
      container.querySelectorAll("[data-s6-preset]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.s6Preset === presetId);
      });
      startSelect.innerHTML = preset.nodes.map((n) => `<option value="${n.id}" ${n.id === activeStart ? "selected" : ""}>${n.id}</option>`).join("");
      rebuildTrace();
    }

    container.querySelectorAll("[data-s6-preset]").forEach((btn) => {
      btn.addEventListener("click", () => selectPreset(btn.dataset.s6Preset));
    });
    algoSelect.addEventListener("change", () => { activeAlgo = algoSelect.value; rebuildTrace(); });
    startSelect.addEventListener("change", () => { activeStart = startSelect.value; rebuildTrace(); });

    container.querySelectorAll("[data-s6-rep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeRep = btn.dataset.s6Rep;
        container.querySelectorAll("[data-s6-rep]").forEach((b) => b.classList.toggle("is-active", b.dataset.s6Rep === activeRep));
        renderCurrentStep();
      });
    });

    prevBtn.addEventListener("click", () => { stopPlayback(); if (stepIdx > 0) { stepIdx -= 1; renderCurrentStep(); } });
    nextBtn.addEventListener("click", () => { stopPlayback(); if (stepIdx < trace.steps.length - 1) { stepIdx += 1; renderCurrentStep(); } });
    resetBtn.addEventListener("click", () => { stopPlayback(); stepIdx = 0; renderCurrentStep(); });
    playBtn.addEventListener("click", () => {
      if (playTimer) { stopPlayback(); return; }
      if (stepIdx >= trace.steps.length - 1) stepIdx = 0;
      playBtn.textContent = "إيقاف";
      playTimer = window.setInterval(() => {
        if (stepIdx < trace.steps.length - 1) {
          stepIdx += 1;
          renderCurrentStep();
        } else {
          stopPlayback();
        }
      }, 650);
    });

    /* Memory Calculator */
    const vSlider = container.querySelector("#s6-v-slider");
    const degSlider = container.querySelector("#s6-deg-slider");
    const vBadge = container.querySelector("#s6-v-badge");
    const degBadge = container.querySelector("#s6-deg-badge");
    const memGrid = container.querySelector("#s6-mem-grid");

    function updateMemoryCalc() {
      const V = Number(vSlider.value);
      const deg = Number(degSlider.value);
      const E = Math.round((V * deg) / 2);
      vBadge.textContent = V.toLocaleString("en-US");
      degBadge.textContent = `deg=${deg}`;

      const matrixCells = V * V;
      const matrixPyBytes = matrixCells * 8 + V * 56;
      const matrixBoolBytes = matrixCells;
      const listCompactBytes = V * 64 + 2 * E * 4;
      const containerCap = 128 * 1024 ** 2;
      const isOom = matrixPyBytes > containerCap;
      const maxBar = Math.max(matrixPyBytes, listCompactBytes, containerCap);
      const matPct = Math.min(100, Math.max(2, (matrixPyBytes / maxBar) * 100));
      const listPct = Math.min(100, Math.max(2, (listCompactBytes / maxBar) * 100));

      memGrid.innerHTML = `
        <div class="s6-mem-card ${isOom ? "is-oom" : ""}">
          <span class="eyebrow-tag" dir="ltr">ADJACENCY MATRIX — O(|V|²)</span>
          <div class="s6-mem-big" style="color:${isOom ? "var(--danger)" : "var(--warning)"};">${formatBytes(matrixPyBytes)}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);" dir="ltr">
            ${matrixCells.toLocaleString("en-US")} cells (Python 64-bit ptrs) • 1-byte bool: ${formatBytes(matrixBoolBytes)}
          </div>
          <div class="s6-mem-bar-track"><div class="s6-mem-bar-fill" style="width:${matPct.toFixed(1)}%;background:${isOom ? "var(--danger)" : "var(--warning)"};"></div></div>
          <div style="font-size:0.82rem;font-weight:700;color:${isOom ? "var(--danger)" : "var(--text-muted)"};">
            ${isOom ? "✗ يتجاوز حد 128 MiB ← OOMKill (Exit 137)!" : "✓ ضمن حد 128 MiB"}
          </div>
        </div>
        <div class="s6-mem-card is-safe">
          <span class="eyebrow-tag" dir="ltr">SPARSE ADJACENCY LIST — O(|V| + |E|)</span>
          <div class="s6-mem-big" style="color:var(--success);">${formatBytes(listCompactBytes)}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);" dir="ltr">
            |E| ≈ ${E.toLocaleString("en-US")} undirected edges • array('I') compact storage
          </div>
          <div class="s6-mem-bar-track"><div class="s6-mem-bar-fill" style="width:${listPct.toFixed(1)}%;background:var(--success);"></div></div>
          <div style="font-size:0.82rem;font-weight:700;color:var(--success);">
            ✓ أصغر من المصفوفة بـ ${(matrixPyBytes / Math.max(listCompactBytes, 1)).toFixed(0)}× مرة!
          </div>
        </div>
      `;
    }
    vSlider.addEventListener("input", updateMemoryCalc);
    degSlider.addEventListener("input", updateMemoryCalc);

    /* Slide 23 Validator */
    const orderInput = container.querySelector("#s6-order-input");
    const valBtn = container.querySelector("#s6-validate-btn");
    const valResult = container.querySelector("#s6-validator-result");

    function runValidation() {
      const res = validateOrderOn9Node(orderInput.value);
      valResult.className = `s6-validator-result ${res.cls}`;
      valResult.innerHTML = `<strong style="display:block;margin-bottom:4px;font-size:0.98rem;">${res.title}</strong><div>${res.detail}</div>`;
    }
    valBtn.addEventListener("click", runValidation);
    orderInput.addEventListener("keydown", (e) => { if (e.key === "Enter") runValidation(); });
    container.querySelectorAll("[data-s6-sample]").forEach((ch) => {
      ch.addEventListener("click", () => {
        orderInput.value = ch.dataset.s6Sample;
        runValidation();
      });
    });

    /* Failing Tabs */
    const failBody = container.querySelector("#s6-failing-body");
    function renderFailTab(key) {
      const item = FAIL_CASES[key] || FAIL_CASES.no_visited;
      container.querySelectorAll("[data-s6-fail]").forEach((b) => b.classList.toggle("is-active", b.dataset.s6Fail === key));
      failBody.innerHTML = `
        <h3 style="margin:0;font-size:0.98rem;">${item.title}</h3>
        <pre class="code-block">${item.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">${item.desc}</p>
      `;
    }
    container.querySelectorAll("[data-s6-fail]").forEach((b) => {
      b.addEventListener("click", () => renderFailTab(b.dataset.s6Fail));
    });

    /* Lab Copy & Checkboxes */
    container.querySelectorAll("[data-s6-copy]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.s6Copy));
    });
    const initialState = app.getState();
    container.querySelectorAll("[data-s6-lab-id]").forEach((cb) => {
      const id = cb.dataset.s6LabId;
      cb.checked = Boolean(initialState.labChecklist && initialState.labChecklist[id]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        app.updateState({ labChecklist: { ...latest.labChecklist, [id]: cb.checked } });
      });
    });

    /* Micro-Check Gate (Unlocks Stage 7) */
    const submitBtn = container.querySelector("#s6-submit-quiz");
    const goStage7Btn = container.querySelector("#s6-go-stage7");
    const resultBanner = container.querySelector("#s6-quiz-result");

    function showPass(score) {
      resultBanner.hidden = false;
      resultBanner.className = "quiz-result-banner passed";
      resultBanner.innerHTML = `<span><strong>🎉 أحسنت! نتيجتك ${score} / 3</strong> — اجتزت بوابة التحقق وتم فتح المرحلة 7 (أقصر مسار: ديكسترا وبيلمان-فورد) تلقائياً!</span>`;
      goStage7Btn.hidden = false;
    }

    if (initialState.completedMicroChecks && initialState.completedMicroChecks["stage-6"]) {
      showPass(initialState.stageScores["stage-6"] ?? 3);
    }

    goStage7Btn.addEventListener("click", () => app.navigateTo("stage-7"));

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      MICRO_CHECK.forEach((q) => {
        const card = container.querySelector(`[data-s6-q="${q.id}"]`);
        const checked = container.querySelector(`input[name="s6_${q.id}"]:checked`);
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
      app.completeMicroCheck("stage-6", score, passed);

      if (passed) {
        showPass(score);
      } else {
        resultBanner.hidden = false;
        resultBanner.className = "quiz-result-banner failed";
        resultBanner.innerHTML = `<span><strong>نتيجتك ${score} / 3</strong> — تحتاج إلى 2/3 على الأقل لفتح المرحلة 7. راجع الملاحظات ثم أعد المحاولة.</span>`;
      }
    });

    /* Initialize */
    selectPreset("chord_4node");
    updateMemoryCalc();
    runValidation();
    renderFailTab("no_visited");
  }

  window.LabApp.registerStage("stage-6", {
    title: "الرسوم البيانية، تمثيلها، واجتيازها (BFS & DFS)",
    render: renderStage6
  });
})();
