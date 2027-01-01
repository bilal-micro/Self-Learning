/* ============================================================================
   Stage 8: Optimization Problems, The Greedy Method & Huffman Coding
   Sources: Algo8_Greedy_Huffman.pdf, Section 8.pdf (Slides 1–71),
            Huffman (1952), CLRS Ch. 15/16, IETF RFC 1951
   Registers into window.LabApp as 'stage-8' without mutating Stages 1–7
   ============================================================================ */
(function () {
  "use strict";

  const SOURCES_LIST = [
    {
      label: "Huffman (1952) — A Method for the Construction of Minimum-Redundancy Codes",
      meta: "Proceedings of the IRE, Vol. 40, No. 9, pp. 1098–1101",
      url: "https://doi.org/10.1109/JRPROC.1952.273898",
      tag: "Original Paper"
    },
    {
      label: "IETF RFC 1951 — DEFLATE Compressed Data Format Specification (Sec. 3.2.2)",
      meta: "Canonical Huffman codes used in gzip, ZIP, and PNG",
      url: "https://datatracker.ietf.org/doc/html/rfc1951",
      tag: "RFC Standard"
    },
    {
      label: "CLRS 4th Ed. Ch. 15 / 3rd Ed. Ch. 16 — Greedy Algorithms & Huffman Codes",
      meta: "Cormen, Leiserson, Rivest & Stein (MIT Press, 2022)",
      url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
      tag: "Textbook"
    },
    {
      label: "Jeff Erickson — Algorithms: Greedy Algorithms & Counterexamples",
      meta: "University of Illinois Urbana-Champaign",
      url: "https://jeffe.cs.illinois.edu/teaching/algorithms/",
      tag: "University Text"
    },
    {
      label: "Python 3 Official Docs — heapq (Min-Priority Queue)",
      meta: "O(n log n) HUFFMAN(C) implementation reference",
      url: "https://docs.python.org/3/library/heapq.html",
      tag: "Official Docs"
    }
  ];

  const FAIL_CASES = {
    greedy_coin: {
      title: "فشل #1: جشع الفكة غير الأمثل (Greedy Suboptimality)",
      code: `def greedy_coin_change(coins, amount):
    chosen = []
    for coin in sorted(coins, reverse=True):
        while amount >= coin:
            chosen.append(coin)
            amount -= coin
    return chosen

greedy_coin_change([1, 3, 4], 6)
# -> [4, 1, 1]  (3 coins ✗)
# Optimal DP: [3, 3] (2 coins ✓)`,
      desc: "الاختيار المحلي الأفضل (4) غير قابل للتراجع، ولا تملك هذه الفئات خاصية الاختيار الجشع (Greedy-Choice Property)؛ لذا ينتج حلاً صحيحاً لكنه ليس الأمثل."
    },
    non_prefix: {
      title: "فشل #2: كود غير خالٍ من البادئات (Non-Prefix-Free Corruption)",
      code: `table = {"A": "0", "B": "1", "C": "01"}  # '0' is prefix of '01'!
encoded = "".join(table[c] for c in "CAB")  # "01" + "0" + "1" = "0101"

# Naive greedy prefix decoder:
# "0" -> A | "1" -> B | "0" -> A | "1" -> B
# decoded == "ABAB" != "CAB"  (Silent data corruption!)`,
      desc: "لأن كود A ('0') يبدأ به كود C ('01')، يفشل المفكك في تحديد حدود الرموز دون فواصل، فيعيد نصاً مختلفاً تماماً بصمت."
    },
    single_char: {
      title: "فشل #3: حالة الرمز الواحد (Single-Character Empty Code Crash)",
      code: `text = "AAAAA"  # |C| == 1
# while len(heap) > 1:  # Loop NEVER executes!
# walk(root, "") -> codes["A"] = ""  (0 bits!)

bitstream = "".join(codes[c] for c in text)  # "" (empty!)
assert len(bitstream) > 0  # FAIL! Ambiguous: 0, 1, or 5000 'A's?`,
      desc: "عند وجود حرف واحد فقط، يكون الجذر هو الورقة الوحيدة؛ بدون حارس صريح يُعيّن كود '0' للحرف، ينتج ترميز 0-بت ويفشل فك الضغط تماماً."
    },
    naive_resort: {
      title: "فشل #4: إعادة الفرز الساذج O(n² log n) بدل Min-Heap O(n log n)",
      code: `# ANTI-PATTERN: Re-sorting the entire list on every merge!
while len(nodes) > 1:
    nodes.sort(key=lambda x: x.freq)  # O(n log n) EACH iteration!
    x, y = nodes.pop(0), nodes.pop(0) # O(n) shift!
    nodes.append(Node(x.freq + y.freq, left=x, right=y))
# Total: (n - 1) * O(n log n) = O(n^2 log n)  ✗

# FIX: Binary Min-Heap (heapq) -> BUILD O(n) + (n-1)*O(log n) = O(n log n) ✓`,
      desc: "إعادة ترتيب القائمة كاملةً داخل الحلقة تُضاعف الكلفة إلى O(n² log n) للأبجديات الكبيرة (مثل رموز Unicode أو كلمات/بايتات DEFLATE)، بينما يحافظ Min-Heap على O(n log n)."
    }
  };

  const LAB_ITEMS = [
    {
      id: "s8_broken",
      title: "تشغيل broken_demo.py (3 أعطال حتمية: جشع الفكة + Non-Prefix + الرمز الواحد)",
      fileLabel: "exit 1 • 3 Failures",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage8_greedy_huffman/broken_demo.py",
      cmdLocal: "python3 lab/stage8_greedy_huffman/broken_demo.py"
    },
    {
      id: "s8_fixed",
      title: "تشغيل fixed_demo.py (heapq Huffman + Eerie eyes 84b + ضغط sample_text.txt)",
      fileLabel: "exit 0 • 7 Assertions",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage8_greedy_huffman/fixed_demo.py",
      cmdLocal: "python3 lab/stage8_greedy_huffman/fixed_demo.py"
    }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) استناداً إلى Section 8.pdf (شريحة 69)، لماذا يكون التعقيد الزمني لـ HUFFMAN(C) هو O(n lg n) عند استخدام Binary Min-Heap؟",
      options: [
        { key: "a", text: "لأن BUILD-MIN-HEAP يستغرق O(n)، ثم تدور الحلقة (n − 1) مرة وتنفّذ عمليتَي EXTRACT-MIN وعمليّة INSERT بتكلفة O(lg n) لكل واحدة، فيصبح المجموع O(n) + O(n lg n) = O(n lg n)." },
        { key: "b", text: "لأننا نُعيد فرز المصفوفة كاملةً (n log n) داخل كل تكرار من الحلقة." },
        { key: "c", text: "لأن استخراج العنصر الأصغر من Min-Heap يستغرق O(n) في كل مرة." }
      ],
      answer: "a",
      explainOk: "✓ دقيق تماماً! O(n) لبناء الـ Heap + (n-1) × [2·EXTRACT-MIN + INSERT] = 3(n-1) lg n + lg n ⇒ T(n) = O(n lg n).",
      explainNo: "✗ راجع Figure 8.2 (Panel B) وشريحة 69: إعادة الفرز داخل الحلقة هي الخطأ O(n² lg n)، أما Min-Heap فيكلّف O(n) للبناء + (n-1)·O(lg n) للدمج = O(n lg n)."
    },
    {
      id: "q2",
      prompt: "2) في الجملة \"Eerie eyes seen near lake.\" (26 حرفاً، Section 8.pdf)، لماذا يحصل الحرف 'e' (تكرار 8) على كود 2-بت (10) بينما يحصل 'E' (تكرار 1) على كود 4-بت (0000)، وما إجمالي البتات المشفّرة؟",
      options: [
        { key: "a", text: "لأن هوفمان يضع الرموز الأكثر تكراراً أقرب إلى الجذر بأكواد أقصر والرموز النادرة في الأعماق، والمجموع 84 بت مقابل 208 بت بترميز ASCII." },
        { key: "b", text: "لأن هوفمان يفرز الحروف أبجدياً فقط، والمجموع 160 بت مقابل 208 بت." },
        { key: "c", text: "لأن كل الحروف يجب أن تحصل على نفس طول الكود (4 بت)، والمجموع 104 بت." }
      ],
      answer: "a",
      explainOk: "✓ ممتاز! 'e' تكرر 8 مرات فحصل على كود '10' (8×2=16 بت)، والرموز النادرة نزلت للعمق 4، فبلغ المجموع 84 بت مقابل 208 بت بـ ASCII (توفير 59.6%!).",
      explainNo: "✗ راجع Figure 8.3 وجرّب Preset #2 في المختبر أعلاه: 26 حرفاً × 8 = 208 بت ASCII، بينما ترميز هوفمان يحتاج 84 بت فقط!"
    },
    {
      id: "q3",
      prompt: "3) لماذا يفشل الأسلوب الجشع في مسألة الفكة {1, 3, 4} للمبلغ 6 بينما ينجح في ترميز هوفمان؟",
      options: [
        { key: "a", text: "لأن مسألة الفكة {1, 3, 4} تفتقر إلى خاصية الاختيار الجشع (Greedy-Choice Property) فالقرار المحلي غير القابل للتراجع (4) يمنع الحل الأمثل (3 + 3)، بينما يثبت هوفمان خاصيتَي الاختيار الجشع والبنية الفرعية المثلى." },
        { key: "b", text: "لأن مسألة الفكة لا تمتلك أي حل ممكن (Feasible Solution)." },
        { key: "c", text: "لأن هوفمان يستخدم البرمجة الديناميكية وتجربة كل الأشجار الممكنة." }
      ],
      answer: "a",
      explainOk: "✓ رائع! الحل {4, 1, 1} ممكن (Feasible) لكنه ليس الأمثل لغياب Greedy-Choice Property، بينما دمج أصغر تكرارين في هوفمان يحقق الأمثلية دائماً.",
      explainNo: "✗ راجع Figure 8.1 وModule A: الاختيار الجشع ينجح فقط حين تتحقق خاصية الاختيار الجشع (Greedy-Choice Property) مع البنية الفرعية المثلى (Optimal Substructure)."
    }
  ];

  const HUFF_PRESETS = {
    algo8_msg: {
      id: "algo8_msg",
      labelAr: "1. مثال Algo8 (20 حرف)",
      meta: "BCCABBDDAECCBBAEDDCC • 97b vs 160b",
      mode: "text",
      text: "BCCABBDDAECCBBAEDDCC",
      encodeSample: "BCCABBDD",
      sampleBits: "",
      scale: 1,
      fixedNote: "ASCII: 160b | Fixed 3-bit: 60+55 = 115b | Huffman: 45+52 = 97b (tie-break may flip sibling 0/1 with identical optimal cost)"
    },
    eerie_eyes: {
      id: "eerie_eyes",
      labelAr: "2. Section 8 — Eerie eyes",
      meta: "26 chars • 84b vs 208b ASCII",
      mode: "fixed_eerie",
      text: "Eerie eyes seen near lake.",
      freq: { E: 1, i: 1, y: 1, l: 1, k: 1, ".": 1, " ": 4, e: 8, r: 2, s: 2, n: 2, a: 2 },
      table: { E: "0000", i: "0001", y: "0010", l: "0011", k: "0100", ".": "0101", " ": "011", e: "10", r: "1100", s: "1101", n: "1110", a: "1111" },
      encodeSample: "Eerie eyes seen near lake.",
      sampleBits: "000010110000011001110001010110101111011010111001111101011111100011001111110100100101",
      scale: 1,
      fixedNote: "Section 8.pdf pp. 27, 40, 67: 26 chars • ASCII=208b | Huffman payload=84b (saves 59.6% payload!) | Exact root=26, Left=10, Right=16"
    },
    clrs_100k: {
      id: "clrs_100k",
      labelAr: "3. Task 1 — CLRS (100k)",
      meta: "{a:45,b:13,c:12,d:16,e:9,f:5} ×1000",
      mode: "freq",
      freq: { a: 45, b: 13, c: 12, d: 16, e: 9, f: 5 },
      text: "abcdef",
      sampleBits: "",
      scale: 1000,
      fixedNote: "Fixed 3-bit: 300,000 bits | Huffman: 224,000 bits | Saved: 76,000 bits (25.3%)"
    },
    task2_rooms: {
      id: "task2_rooms",
      labelAr: "4. Task 2 — ROOMS / SNOOP",
      meta: "011000001110 → SNOOP (13b)",
      mode: "fixed_table",
      table: { O: "00", S: "01", N: "10", M: "110", P: "1110", R: "1111" },
      text: "ROOMS",
      sampleBits: "011000001110",
      scale: 1,
      fixedNote: "Decoded 011000001110 → SNOOP | Encoded ROOMS → 1111000011001 (13 bits)"
    },
    custom: {
      id: "custom",
      labelAr: "5. نص مخصص (جرّب AAAAA)",
      meta: "Custom text • Live histogram",
      mode: "custom",
      text: "HUFFMAN CODING",
      sampleBits: "",
      scale: 1,
      fixedNote: "اكتب أي نص لحساب جدول التكرار وبناء شجرة هوفمان فوراً — جرّب 'AAAAA' لرؤية حارس الرمز الواحد!"
    }
  };

  /* Helpers */
  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function displayChar(ch) {
    if (ch === " ") return "␠";
    if (ch === "\n") return "↵";
    if (ch === "\t") return "⇥";
    return ch;
  }

  function localRenderFigure(src, alt, caption) {
    return `
      <figure class="figure-frame">
        <img src="${src}" alt="${alt}" loading="lazy" />
        <figcaption class="figure-caption" dir="ltr">${caption}</figcaption>
      </figure>
    `;
  }

  /* ── Coin Change Solvers (Module A) ───────────────────────────────────── */
  function solveGreedyCoins(coins, amount) {
    const sorted = [...new Set(coins)].filter((c) => c > 0).sort((a, b) => b - a);
    let rem = amount;
    const picked = [];
    for (const c of sorted) {
      while (rem >= c) {
        picked.push(c);
        rem -= c;
      }
    }
    return rem === 0 ? picked : null;
  }

  function solveDpCoins(coins, amount) {
    const uniq = [...new Set(coins)].filter((c) => c > 0);
    const INF = amount + 1;
    const dp = new Array(amount + 1).fill(INF);
    const choice = new Array(amount + 1).fill(-1);
    dp[0] = 0;
    for (let s = 1; s <= amount; s += 1) {
      for (const c of uniq) {
        if (c <= s && dp[s - c] + 1 < dp[s]) {
          dp[s] = dp[s - c] + 1;
          choice[s] = c;
        }
      }
    }
    if (dp[amount] === INF) return null;
    const out = [];
    let cur = amount;
    while (cur > 0) {
      out.push(choice[cur]);
      cur -= choice[cur];
    }
    out.sort((a, b) => b - a);
    return out;
  }

  /* ── Huffman Tree Builder & Merge Trace (Module B) ────────────────────── */
  function buildFreqMap(text) {
    const map = {};
    for (const ch of text) {
      map[ch] = (map[ch] || 0) + 1;
    }
    return map;
  }

  function cloneTree(node) {
    if (!node) return null;
    return {
      id: node.id,
      freq: node.freq,
      char: node.char,
      label: node.label,
      left: cloneTree(node.left),
      right: cloneTree(node.right)
    };
  }

  function buildHuffmanTrace(freqMap) {
    const entries = Object.entries(freqMap)
      .filter(([, f]) => f > 0)
      .sort((a, b) => (a[1] - b[1]) || a[0].localeCompare(b[0]));

    if (entries.length === 0) {
      return { steps: [], finalRoot: null, codes: {}, singleGuard: false };
    }

    let nextId = 1;
    let heap = entries.map(([ch, freq]) => ({
      id: nextId++,
      freq,
      char: ch,
      label: `${displayChar(ch)}:${freq}`,
      left: null,
      right: null
    }));

    const steps = [{
      title: "الخطوة 0 — تهيئة Min-Heap بالأوراق المرتبة تصاعدياً",
      noteAr: `يحتوي الطابور على ${heap.length} رمزاً مرتّباً حسب التكرار. ${heap.length === 1 ? "حالة رمز واحد: سيفعّل حارس '0' تلقائياً!" : "في كل خطوة نسحب أصغر عقدتين."}`,
      heap: heap.map((n) => ({ id: n.id, label: n.label, freq: n.freq, status: "normal" })),
      forest: heap.map(cloneTree),
      mergedId: null
    }];

    let stepNum = 1;
    while (heap.length > 1) {
      heap.sort((a, b) => (a.freq - b.freq) || (a.id - b.id));
      const x = heap.shift();
      const y = heap.shift();
      const parent = {
        id: nextId++,
        freq: x.freq + y.freq,
        char: null,
        label: String(x.freq + y.freq),
        left: x,
        right: y
      };
      const heapView = [
        { id: x.id, label: `min1:${x.label}`, freq: x.freq, status: "extract" },
        { id: y.id, label: `min2:${y.label}`, freq: y.freq, status: "extract" },
        { id: parent.id, label: `z=${parent.freq}`, freq: parent.freq, status: "merged" },
        ...heap.map((n) => ({ id: n.id, label: n.label, freq: n.freq, status: "normal" }))
      ];
      heap.push(parent);
      heap.sort((a, b) => (a.freq - b.freq) || (a.id - b.id));

      steps.push({
        title: `الدمج #${stepNum}: ${x.label} + ${y.label} = ${parent.freq}`,
        noteAr: `سُحب أصغر عنصرين (${x.label} و ${y.label}) من Min-Heap ودُمجا تحت عقدة جديدة z.freq = ${parent.freq} ثم أُعيد إدراجها.`,
        heap: heapView,
        forest: heap.map(cloneTree),
        mergedId: parent.id
      });
      stepNum += 1;
    }

    const finalRoot = heap[0];
    const codes = {};
    const singleGuard = entries.length === 1;
    if (singleGuard) {
      codes[finalRoot.char] = "0";
    } else {
      (function walk(node, prefix) {
        if (node.char !== null) {
          codes[node.char] = prefix;
          return;
        }
        walk(node.left, `${prefix}0`);
        walk(node.right, `${prefix}1`);
      })(finalRoot, "");
    }

    return { steps, finalRoot, codes, singleGuard };
  }

  function buildTreeFromCodeTable(table) {
    let nextId = 1;
    const root = { id: nextId++, freq: null, char: null, label: "root", left: null, right: null };
    const items = Object.entries(table).sort((a, b) => a[0].localeCompare(b[0]));
    for (const [ch, code] of items) {
      let cur = root;
      for (let i = 0; i < code.length; i += 1) {
        const bit = code[i];
        const branch = bit === "0" ? "left" : "right";
        if (!cur[branch]) {
          cur[branch] = { id: nextId++, freq: null, char: null, label: bit, left: null, right: null };
        }
        cur = cur[branch];
      }
      cur.char = ch;
      cur.label = `${ch} (${code})`;
    }
    return root;
  }

  /* Dynamic SVG renderer for a forest or single tree */
  function renderForestSvg(forest, opts) {
    const activeNodeId = opts && opts.activeNodeId;
    const activeEdgeIds = (opts && opts.activeEdgeIds) || new Set();
    const mergedId = opts && opts.mergedId;
    const singleGuard = opts && opts.singleGuard;

    if (!forest || forest.length === 0) {
      return `<svg viewBox="0 0 600 180" role="img" aria-label="Empty tree"><text x="300" y="95" text-anchor="middle" fill="#94a3b8" font-family="ui-monospace,monospace" font-size="14">No symbols to build tree</text></svg>`;
    }

    // Assign clean in-order leaf x positions
    let cursor = 0;
    let maxDepth = 0;
    const nodes = [];
    const edges = [];

    function layout(node, depth) {
      if (depth > maxDepth) maxDepth = depth;
      if (!node.left && !node.right) {
        const x = cursor++;
        const item = { node, x, y: depth };
        nodes.push(item);
        return item;
      }
      const l = node.left ? layout(node.left, depth + 1) : null;
      const r = node.right ? layout(node.right, depth + 1) : null;
      const x = l && r ? (l.x + r.x) / 2 : (l ? l.x : r.x);
      const item = { node, x, y: depth };
      nodes.push(item);
      if (l) edges.push({ from: item, to: l, bit: "0", key: `${node.id}->${l.node.id}` });
      if (r) edges.push({ from: item, to: r, bit: "1", key: `${node.id}->${r.node.id}` });
      return item;
    }

    forest.forEach((root, idx) => {
      if (idx > 0) cursor += 0.65;
      layout(root, 0);
    });

    const totalLeaves = Math.max(cursor, 2);
    const xSpacing = Math.max(54, Math.min(82, 620 / totalLeaves));
    const ySpacing = Math.max(56, Math.min(72, 240 / Math.max(maxDepth, 1)));
    const padX = 48;
    const padY = 44;
    const width = Math.max(460, Math.round(totalLeaves * xSpacing + padX * 2));
    const height = Math.max(185, Math.round(maxDepth * ySpacing + padY * 2 + (singleGuard ? 24 : 0)));

    function px(gx) { return padX + (gx + 0.5) * xSpacing; }
    function py(gy) { return padY + gy * ySpacing; }

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" direction="ltr" role="img" aria-label="Huffman Binary Tree">`;

    // Edges
    edges.forEach((e) => {
      const x1 = px(e.from.x);
      const y1 = py(e.from.y);
      const x2 = px(e.to.x);
      const y2 = py(e.to.y);
      const isActive = activeEdgeIds.has(e.key);
      const stroke = isActive ? (e.bit === "0" ? "#2dd4bf" : "#f59e0b") : "#475569";
      const sw = isActive ? 3.4 : 2;
      const mx = (x1 + x2) / 2 + (e.bit === "0" ? -10 : 10);
      const my = (y1 + y2) / 2 - 4;
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"/>`;
      svg += `<text x="${mx}" y="${my}" text-anchor="middle" fill="${e.bit === "0" ? "#2dd4bf" : "#f59e0b"}" font-family="ui-monospace,Menlo,monospace" font-size="11.5" font-weight="800">${e.bit}</text>`;
    });

    // Nodes
    nodes.forEach((item) => {
      const n = item.node;
      const cx = px(item.x);
      const cy = py(item.y);
      const isLeaf = !n.left && !n.right;
      const isActive = activeNodeId && n.id === activeNodeId;
      const isMerged = mergedId && n.id === mergedId;

      let fill = isLeaf ? "#13223b" : "#17233b";
      let stroke = isLeaf ? "#2dd4bf" : "#60a5fa";
      let textColor = isLeaf ? "#5eead4" : "#f8fafc";
      let r = isLeaf ? 20 : 18;

      if (isMerged) {
        fill = "#0d2a1b";
        stroke = "#22c55e";
        textColor = "#86efac";
      }
      if (isActive) {
        fill = "#3a2509";
        stroke = "#f59e0b";
        textColor = "#fef3c7";
        r += 3;
      }

      const txt = isLeaf
        ? (n.freq !== null ? `${displayChar(n.char)}:${n.freq}` : displayChar(n.char))
        : (n.freq !== null ? String(n.freq) : "•");

      svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isActive ? 3.2 : 2.1}"/>`;
      svg += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="${textColor}" font-family="ui-monospace,Menlo,monospace" font-size="${txt.length > 4 ? 10 : 11.5}" font-weight="800">${escapeHtml(txt)}</text>`;
    });

    if (singleGuard && forest.length === 1) {
      svg += `<text x="${width / 2}" y="${height - 14}" text-anchor="middle" fill="#fbbf24" font-family="ui-monospace,Menlo,monospace" font-size="11.5" font-weight="700">Single-symbol guard active: '${escapeHtml(displayChar(forest[0].char))}' → "0" (prevents empty 0-bit code!)</text>`;
    }

    svg += `</svg>`;
    return svg;
  }

  /* ── Stage 8 Render ───────────────────────────────────────────────────── */
  function renderStage8(container, app) {
    const renderFigure = (app && typeof app.renderFigure === "function") ? app.renderFigure : localRenderFigure;
    const initState = app.getState();

    container.innerHTML = `
      <div class="s8-root">
        <!-- Hero -->
        <header class="card hero-card">
          <div class="eyebrow-row">
            <span class="eyebrow-tag" dir="ltr">STAGE 8 / 9 • ALGO8_GREEDY_HUFFMAN.PDF</span>
            <span class="eyebrow-tag" dir="ltr" style="color:var(--accent-secondary)">HUFFMAN (1952) • RFC 1951 • CLRS CH. 15/16</span>
          </div>
          <h1 class="stage-title">مسائل التحسين، الأسلوب الجشع وترميز هوفمان</h1>
          <p class="stage-lead">
            في مسائل التحسين (<span class="ltr-inline">Optimization Problems</span>) نبحث عن <strong>الحل الأمثل</strong> داخل مجموعة الحلول الممكنة (<span class="ltr-inline">Optimal ⊆ Feasible ⊆ All</span>).
            تتعلّم هنا كيف يبني الأسلوب الجشع (<span class="ltr-inline">Greedy Method</span>) الحل بخطوات محلية لا رجعة فيها، ومتى <strong>يفشل</strong> بالبرهان المعاكس (<span class="ltr-inline">{1, 3, 4} → 6</span>)،
            وكيف يقدّم <strong>ترميز هوفمان</strong> (<span class="ltr-inline">Prefix-Free Optimal Merge Tree</span>) ضغطاً مثالياً بلا فقدان بوقت <span class="ltr-inline">O(n log n)</span>.
          </p>
          <div class="hero-metrics">
            <div class="metric-chip"><span class="metric-label">قالب الجشع</span><span class="metric-val" dir="ltr">Select + Feasible</span></div>
            <div class="metric-chip"><span class="metric-label">مثال Algo8 (20 حرف)</span><span class="metric-val" dir="ltr">97b vs 160b</span></div>
            <div class="metric-chip"><span class="metric-label">CLRS Task 1 (100k)</span><span class="metric-val" dir="ltr">224k vs 300k</span></div>
            <div class="metric-chip"><span class="metric-label">زمن البناء (Heap)</span><span class="metric-val" dir="ltr">O(n log n)</span></div>
          </div>
        </header>

        <!-- Source Figures -->
        <section class="card">
          <h2 class="section-title">الرسوم المرجعية الموثّقة (<span class="ltr-inline">Algo8_Greedy_Huffman.pdf &amp; Section 8.pdf</span>)</h2>
          <div class="figures-stack">
            ${renderFigure("assets/stage8/fig8_1_feasible_vs_optimal.svg", "Figure 8.1 Feasible vs Optimal Space, Greedy Template and Coin-Change Counterexample", "Figure 8.1 — Feasible vs. Optimal Space, Greedy Template & Coin-Change Counterexample (Source: Algo8_Greedy_Huffman.pdf, pp. 3–4, 6, 9).")}
            ${renderFigure("assets/stage8/fig8_2_huffman_comparison_and_analysis.svg", "Figure 8.2 Huffman Tree Compression Comparison and O(n lg n) Line-by-Line Complexity Analysis", "Figure 8.2 — Huffman Tree Compression Comparison & O(n lg n) Line-by-Line Complexity Analysis (Sources: Algo8_Greedy_Huffman.pdf, pp. 15–16; Section 8.pdf, p. 69).")}
            ${renderFigure("assets/stage8/fig8_3_eerie_eyes_tree.svg", "Figure 8.3 Full Sentence Huffman Tree and Prefix Codes for Eerie eyes seen near lake.", "Figure 8.3 — Full Sentence Huffman Tree & Prefix Codes for 'Eerie eyes seen near lake.' (Source: Section 8.pdf, pp. 27, 40).")}
          </div>
        </section>

        <!-- Module A: Greedy Coin-Change Counterexample Tester -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MODULE A • INTERACTIVE COUNTEREXAMPLE TESTER</span>
          <h2 class="section-title">مختبر الفكة: الجشع (<span class="ltr-inline">Greedy</span>) مقابل البرمجة الديناميكية (<span class="ltr-inline">Exact DP</span>)</h2>
          <p class="card-desc">
            عدّل فئات العملات أو المبلغ المستهدف، وراقب الحالات التي يفشل فيها <span class="ltr-inline">Greedy</span> في إيجاد أقل عدد عملات لأن القرار المحلي غير قابل للتراجع.
          </p>

          <div class="s8-preset-row">
            <button type="button" class="mini-tab is-active" data-s8-coin-preset="1,3,4|6">{1, 3, 4} → 6 (Algo8)</button>
            <button type="button" class="mini-tab" data-s8-coin-preset="1,4,6|8">{1, 4, 6} → 8</button>
            <button type="button" class="mini-tab" data-s8-coin-preset="1,3,4,5|7">{1, 3, 4, 5} → 7</button>
            <button type="button" class="mini-tab" data-s8-coin-preset="1,5,10,25|30">{1, 5, 10, 25} → 30 (US ✓)</button>
          </div>

          <div class="s8-coin-controls">
            <div class="s8-field">
              <label for="s8-coins-input">فئات العملات (مفصولة بفاصلة)</label>
              <input id="s8-coins-input" class="s8-input" type="text" value="1, 3, 4" />
            </div>
            <div class="s8-field">
              <label for="s8-target-input">المبلغ المستهدف (Target)</label>
              <input id="s8-target-input" class="s8-input" type="number" min="1" max="200" value="6" />
            </div>
            <button type="button" id="s8-run-coins" class="btn btn-primary">قارن الآن</button>
            <button type="button" id="s8-scan-coins" class="btn btn-secondary">امسح 1..40</button>
          </div>

          <div class="s8-compare-grid">
            <article id="s8-greedy-card" class="s8-sol-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>الأسلوب الجشع (<span class="ltr-inline">Greedy</span>)</strong>
                <span id="s8-greedy-count" class="ltr-inline" style="font-family:var(--font-mono);font-weight:800;">—</span>
              </div>
              <div id="s8-greedy-coins" class="s8-coin-strip"></div>
              <p style="margin:0;font-size:0.8rem;color:var(--text-muted);">القاعدة: اختر دائماً أكبر عملة ≤ المتبقي (بلا تراجع).</p>
            </article>

            <article id="s8-dp-card" class="s8-sol-card is-optimal">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>الحل الأمثل (<span class="ltr-inline">Exact DP</span>)</strong>
                <span id="s8-dp-count" class="ltr-inline" style="font-family:var(--font-mono);font-weight:800;">—</span>
              </div>
              <div id="s8-dp-coins" class="s8-coin-strip"></div>
              <p style="margin:0;font-size:0.8rem;color:var(--text-muted);">يختبر جميع الحلول الجزئية ويضمن الحد الأدنى رياضياً.</p>
            </article>
          </div>

          <div id="s8-coin-verdict" class="s8-verdict-banner is-fail"></div>
          <div id="s8-scan-output" hidden>
            <p style="margin:12px 0 4px;font-size:0.84rem;color:var(--text-muted);">
              المبالغ الملوّنة بالأحمر هي حالات فشل <span class="ltr-inline">Greedy</span> (اضغط أي مبلغ لمعاينته):
            </p>
            <div id="s8-scan-strip" class="s8-scan-strip"></div>
          </div>
        </section>

        <!-- Module B: Interactive Huffman Tree Builder & Live Bitstream Codec -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MODULE B • HUFFMAN TREE ANIMATOR &amp; LIVE CODEC</span>
          <h2 class="section-title">باني شجرة هوفمان التفاعلي ومفكّك البتات المباشر</h2>
          <p class="card-desc">
            تتبّع سحب أصغر عقدتين من <span class="ltr-inline">Min-Heap</span> ودمجهما خطوة بخطوة، قارن حجم <span class="ltr-inline">ASCII</span> مقابل <span class="ltr-inline">Fixed</span> مقابل <span class="ltr-inline">Huffman</span>، واضغط على البتات لمشاهدة فك الترميز الحي من الجذر إلى الورقة!
          </p>

          <div class="s8-huff-presets" role="tablist" aria-label="اختر مثال هوفمان">
            ${Object.values(HUFF_PRESETS).map((p, idx) => `
              <button type="button" class="mini-tab${idx === 0 ? " is-active" : ""}" data-s8-preset="${p.id}">
                <strong>${p.labelAr}</strong>
                <div class="ltr-inline" style="font-size:0.72rem;opacity:0.85;">${p.meta}</div>
              </button>
            `).join("")}
          </div>

          <div id="s8-custom-input-wrap" class="s8-field" hidden style="margin-bottom:10px;">
            <label for="s8-custom-text">أدخل نصك المخصص (جرّب <code class="ltr-inline">AAAAA</code> لاختبار حارس الرمز الواحد)</label>
            <div style="display:flex;gap:8px;">
              <input id="s8-custom-text" class="s8-input" type="text" value="HUFFMAN CODING" />
              <button type="button" id="s8-build-custom" class="btn btn-primary">ابنِ الشجرة</button>
            </div>
          </div>

          <div class="s8-play-controls">
            <button type="button" id="s8-step-reset" class="btn btn-secondary btn-compact">البداية</button>
            <button type="button" id="s8-step-prev" class="btn btn-secondary btn-compact">السابق</button>
            <button type="button" id="s8-step-play" class="btn btn-primary btn-compact">تشغيل</button>
            <button type="button" id="s8-step-next" class="btn btn-secondary btn-compact">التالي</button>
            <button type="button" id="s8-step-end" class="btn btn-secondary btn-compact">الشجرة النهائية</button>
            <span id="s8-step-badge" class="ltr-inline" style="font-family:var(--font-mono);font-size:0.82rem;color:var(--accent-primary);font-weight:700;margin-inline-start:auto;">Step 0 / 0</span>
          </div>

          <div id="s8-step-note" class="s8-step-note"></div>
          <div id="s8-ops-bar" class="s8-ops-bar" style="margin-top:8px;"></div>

          <div class="s8-huff-grid" style="margin-top:12px;">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="font-size:0.8rem;font-weight:700;color:var(--text-muted);">حالة طابور الأولوية (<span class="ltr-inline">Min-Heap Priority Queue</span>):</div>
              <div id="s8-heap-strip" class="s8-heap-strip"></div>
              <div id="s8-tree-canvas" class="s8-canvas-box"></div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="font-size:0.8rem;font-weight:700;color:var(--text-muted);">جدول التكرار والأكواد (<span class="ltr-inline">Prefix-Free Code Table</span>):</div>
              <div class="s8-table-wrap">
                <table class="s8-code-table">
                  <thead>
                    <tr><th>Char</th><th>Freq</th><th>Code</th><th>Len</th><th>Freq × Len</th></tr>
                  </thead>
                  <tbody id="s8-code-tbody"></tbody>
                </table>
              </div>
              <div id="s8-bar-chart" class="s8-bar-chart"></div>
              <div id="s8-preset-note" class="ltr-inline" style="font-family:var(--font-mono);font-size:0.78rem;color:var(--accent-secondary);padding:6px 8px;border-radius:6px;background:#080e1a;border:1px solid #25344f;"></div>
            </div>
          </div>

          <!-- Live Step-by-Step Character Encoder (Section 8.pdf pp. 41-67) -->
          <div class="s8-codec-box" style="margin-top:12px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
              <strong>التشفير الحي حرفاً بحرف (<span class="ltr-inline">Step-by-Step Encoder • Section 8.pdf pp. 41–67</span>)</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" id="s8-enc-step" class="btn btn-primary btn-compact">شفّر الحرف التالي</button>
                <button type="button" id="s8-enc-play" class="btn btn-secondary btn-compact">تشغيل التشفير</button>
                <button type="button" id="s8-enc-all" class="btn btn-secondary btn-compact">شفّر الكل</button>
                <button type="button" id="s8-enc-reset" class="btn btn-secondary btn-compact">تصفير</button>
              </div>
            </div>
            <div id="s8-char-strip" class="s8-char-strip" aria-label="أحرف النص للتشفير المتدرّج"></div>
            <div id="s8-enc-status" class="ltr-inline" style="font-family:var(--font-mono);font-size:0.78rem;color:#cbd5e1;"></div>
          </div>

          <!-- Live Bitstream Codec -->
          <div class="s8-codec-box">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
              <strong>فكّ الترميز الحي بتاً ببت (<span class="ltr-inline">Live Root-to-Leaf Bitstream Decoder</span>)</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" id="s8-decode-step" class="btn btn-primary btn-compact">فكّ البت التالي</button>
                <button type="button" id="s8-decode-all" class="btn btn-secondary btn-compact">فكّ الكل</button>
                <button type="button" id="s8-decode-reset" class="btn btn-secondary btn-compact">تصفير</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="s8-field">
                <label for="s8-encode-input">شفّر نصاً بالجدول الحالي (Encode Text):</label>
                <div style="display:flex;gap:6px;">
                  <input id="s8-encode-input" class="s8-input" type="text" value="BCCABBDD" />
                  <button type="button" id="s8-do-encode" class="btn btn-secondary btn-compact">شفّر</button>
                </div>
              </div>
              <div class="s8-field">
                <label for="s8-bits-input">أو أدخل تيار بتات لفكّ ترميزه (Bitstream):</label>
                <div style="display:flex;gap:6px;">
                  <input id="s8-bits-input" class="s8-input" type="text" value="10111100110100101" />
                  <button type="button" id="s8-load-bits" class="btn btn-secondary btn-compact">حمّل</button>
                </div>
              </div>
            </div>
            <div id="s8-bit-strip" class="s8-bit-strip" aria-label="تيار البتات القابل للنقر"></div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:0.84rem;">
              <span>المسار الحالي: <code id="s8-active-buf" class="ltr-inline" style="color:var(--accent-primary);font-weight:800;">—</code></span>
              <span>إجمالي البتات: <code id="s8-bits-count" class="ltr-inline" style="color:var(--accent-secondary);font-weight:800;">0</code></span>
            </div>
            <div id="s8-decoded-out" class="s8-decoded-out"></div>
          </div>
        </section>

        <!-- Working vs Failing Contrast -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING CONTRAST</span>
          <h2 class="section-title">المقارنة الصارمة: ترميز سليم مقابل 3 أعطال حقيقية</h2>
          <div class="contrast-grid">
            <article class="contrast-card working">
              <span class="contrast-badge working">✓ تنفيذ سليم — Production Safe</span>
              <h3 style="margin:0;font-size:0.96rem;">Prefix-Free Huffman + Single-Symbol Guard ("0")</h3>
              <pre class="code-block">def generate_codes(root):
    if root.char is not None:
        return {root.char: "0"}  # Single-symbol guard!
    codes = {}
    def walk(node, prefix):
        if node.char is not None:
            codes[node.char] = prefix
            return
        walk(node.left, prefix + "0")
        walk(node.right, prefix + "1")
    walk(root, "")
    return codes

assert decode(encode(s, codes), codes) == s</pre>
              <p style="margin:0;font-size:0.85rem;color:var(--text-muted);">
                تحفظ دالة <code class="ltr-inline">generate_codes</code> خاصية <span class="ltr-inline">Prefix-Free</span>، وتحمي حالة <code class="ltr-inline">|C| = 1</code> بترميز 1-بت مضمون الفكّ بلا أي فقدان بيانات.
              </p>
            </article>

            <article class="contrast-card failing">
              <span class="contrast-badge failing">✗ 4 حالات فشل حتمية — Failing</span>
              <div class="s8-fail-tabs" role="tablist" aria-label="اختر حالة الفشل">
                <button type="button" class="mini-tab is-active" data-s8-fail="greedy_coin">#1 Greedy Fail</button>
                <button type="button" class="mini-tab" data-s8-fail="non_prefix">#2 Non-Prefix</button>
                <button type="button" class="mini-tab" data-s8-fail="single_char">#3 Single-Char</button>
                <button type="button" class="mini-tab" data-s8-fail="naive_resort">#4 O(n² lg n)</button>
              </div>
              <div id="s8-failing-body"></div>
            </article>
          </div>
        </section>

        <!-- Real Runtime Lab Bridge -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • LAB/STAGE8_GREEDY_HUFFMAN/</span>
          <h2 class="section-title">المختبر العملي الحقيقي (<span class="ltr-inline">Docker / Python 3.11</span>)</h2>
          <p class="card-desc">شغّل السكربتات الفعلية لإثبات الأعطال الثلاثة على Python ثم قياس نسبة الضغط الحقيقية بالبايت على <span class="ltr-inline">sample_text.txt</span>.</p>
          <div class="lab-grid">
            ${LAB_ITEMS.map((item) => `
              <article class="lab-card">
                <div class="lab-card-head">
                  <strong>${item.title}</strong>
                  <span class="lab-pill ltr-inline">${item.fileLabel}</span>
                </div>
                <div class="cmd-row">
                  <code class="ltr-inline">${item.cmdDocker}</code>
                  <button type="button" class="btn btn-secondary btn-compact" data-s8-copy="${escapeHtml(item.cmdDocker)}">نسخ</button>
                </div>
                <div class="cmd-row">
                  <code class="ltr-inline">${item.cmdLocal}</code>
                  <button type="button" class="btn btn-secondary btn-compact" data-s8-copy="${escapeHtml(item.cmdLocal)}">نسخ</button>
                </div>
                <label class="lab-check-row">
                  <input type="checkbox" data-s8-lab-id="${item.id}" />
                  <span>تم التشغيل والتحقق من المخرجات</span>
                </label>
              </article>
            `).join("")}
          </div>
        </section>

        <!-- Verified Sources -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">VERIFIED REFERENCES</span>
          <h2 class="section-title">المصادر الأكاديمية والرسمية الموثّقة</h2>
          <div class="s8-source-grid">
            ${SOURCES_LIST.map((s) => `
              <article class="s8-source-card">
                <span class="eyebrow-tag" dir="ltr" style="font-size:0.7rem">${s.tag}</span>
                <strong class="ltr-inline" style="font-size:0.86rem;">${s.label}</strong>
                <span class="ltr-inline" style="font-size:0.76rem;color:var(--text-muted);">${s.meta}</span>
                <a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.url}</a>
              </article>
            `).join("")}
          </div>
        </section>

        <!-- Micro-Check Gate -->
        <section class="card">
          <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • UNLOCKS STAGE 9</span>
          <h2 class="section-title">بوابة التحقق السريع (3 أسئلة لفتح المرحلة 9)</h2>
          <div class="quiz-stack">
            ${MICRO_CHECK.map((q) => `
              <article class="quiz-card" data-s8-q="${q.id}">
                <p class="quiz-q">${q.prompt}</p>
                <div class="quiz-options">
                  ${q.options.map((opt) => `
                    <label class="quiz-option">
                      <input type="radio" name="s8_${q.id}" value="${opt.key}" />
                      <span>${opt.text}</span>
                    </label>
                  `).join("")}
                </div>
                <div class="quiz-feedback" hidden></div>
              </article>
            `).join("")}
          </div>
          <div class="quiz-actions">
            <button type="button" id="s8-submit-quiz" class="btn btn-primary">تصحيح الإجابات</button>
            <button type="button" id="s8-go-stage9" class="btn btn-secondary" hidden>الانتقال إلى المرحلة 9 (MST) ←</button>
          </div>
          <div id="s8-quiz-result" class="quiz-result-banner" hidden></div>
        </section>
      </div>
    `;

    /* ── Wire Module A (Coin Change) ────────────────────────────────────── */
    const coinsInput = container.querySelector("#s8-coins-input");
    const targetInput = container.querySelector("#s8-target-input");
    const runCoinsBtn = container.querySelector("#s8-run-coins");
    const scanCoinsBtn = container.querySelector("#s8-scan-coins");
    const greedyCard = container.querySelector("#s8-greedy-card");
    const greedyCount = container.querySelector("#s8-greedy-count");
    const greedyStrip = container.querySelector("#s8-greedy-coins");
    const dpCount = container.querySelector("#s8-dp-count");
    const dpStrip = container.querySelector("#s8-dp-coins");
    const verdict = container.querySelector("#s8-coin-verdict");
    const scanOutput = container.querySelector("#s8-scan-output");
    const scanStrip = container.querySelector("#s8-scan-strip");

    function parseCoins() {
      return coinsInput.value.split(/[\s,]+/).map(Number).filter((n) => Number.isInteger(n) && n > 0);
    }

    function renderCoinsCompare() {
      const coins = parseCoins();
      const target = Math.max(1, Math.min(200, Number(targetInput.value) || 6));
      targetInput.value = String(target);
      if (coins.length === 0) {
        verdict.className = "s8-verdict-banner is-fail";
        verdict.textContent = "أدخل فئة عملة موجبة واحدة على الأقل.";
        return;
      }
      const gSol = solveGreedyCoins(coins, target);
      const dSol = solveDpCoins(coins, target);

      greedyCount.textContent = gSol ? `${gSol.length} coins` : "No solution";
      dpCount.textContent = dSol ? `${dSol.length} coins` : "No solution";

      const isFail = (!gSol && dSol) || (gSol && dSol && gSol.length > dSol.length);
      greedyCard.classList.toggle("is-suboptimal", Boolean(isFail));
      greedyCard.classList.toggle("is-optimal", !isFail && Boolean(gSol));

      greedyStrip.innerHTML = gSol
        ? gSol.map((c) => `<span class="s8-coin-pill${isFail ? " is-bad" : ""}">${c}</span>`).join("")
        : `<span style="color:var(--danger);font-size:0.84rem;">فشل Greedy في تكوين المبلغ ${target}</span>`;

      dpStrip.innerHTML = dSol
        ? dSol.map((c) => `<span class="s8-coin-pill">${c}</span>`).join("")
        : `<span style="color:var(--text-muted);font-size:0.84rem;">لا يوجد حل ممكن لهذا المبلغ بهذه الفئات.</span>`;

      if (isFail) {
        verdict.className = "s8-verdict-banner is-fail";
        verdict.textContent = gSol
          ? `✗ فشل الجشع! أعاد ${gSol.length} عملات [${gSol.join("+")}] بينما الحل الأمثل هو ${dSol.length} عملات [${dSol.join("+")}] (زيادة ${gSol.length - dSol.length} عملة).`
          : `✗ فشل الجشع تماماً في إيجاد حل بينما يوجد حل أمثل [${dSol.join("+")}]!`;
      } else if (dSol) {
        verdict.className = "s8-verdict-banner is-ok";
        verdict.textContent = `✓ تطابق عند المبلغ ${target}: كلا الحلّين استخدم ${dSol.length} عملات (انتبه: التطابق على حالة واحدة لا يثبت صحّة الجشع دائماً!).`;
      } else {
        verdict.className = "s8-verdict-banner is-fail";
        verdict.textContent = `المبلغ ${target} غير قابل للتمثيل بالفئات {${coins.join(", ")}}.`;
      }
    }

    function runCounterexampleScan() {
      const coins = parseCoins();
      if (coins.length === 0) return;
      const curTarget = Number(targetInput.value) || 6;
      scanOutput.hidden = false;
      let html = "";
      for (let amt = 1; amt <= 40; amt += 1) {
        const g = solveGreedyCoins(coins, amt);
        const d = solveDpCoins(coins, amt);
        const bad = (!g && d) || (g && d && g.length > d.length);
        const cls = `s8-scan-cell${bad ? " is-fail" : ""}${amt === curTarget ? " is-selected" : ""}`;
        const label = bad ? `${g ? g.length : "✗"}≠${d.length}` : (d ? `${d.length}` : "—");
        html += `<button type="button" class="${cls}" data-s8-scan-amt="${amt}" title="Target=${amt}: Greedy=${g ? g.length : "fail"}, DP=${d ? d.length : "none"}"><div>${amt}</div><div style="font-size:0.65rem">${label}</div></button>`;
      }
      scanStrip.innerHTML = html;
      scanStrip.querySelectorAll("[data-s8-scan-amt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          targetInput.value = btn.dataset.s8ScanAmt;
          renderCoinsCompare();
          runCounterexampleScan();
        });
      });
    }

    container.querySelectorAll("[data-s8-coin-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [cStr, tStr] = btn.dataset.s8CoinPreset.split("|");
        coinsInput.value = cStr.split(",").join(", ");
        targetInput.value = tStr;
        container.querySelectorAll("[data-s8-coin-preset]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderCoinsCompare();
        if (!scanOutput.hidden) runCounterexampleScan();
      });
    });

    runCoinsBtn.addEventListener("click", () => { renderCoinsCompare(); if (!scanOutput.hidden) runCounterexampleScan(); });
    scanCoinsBtn.addEventListener("click", () => { renderCoinsCompare(); runCounterexampleScan(); });

    /* ── Wire Module B (Huffman Builder & Live Bitstream Codec) ─────────── */
    const customWrap = container.querySelector("#s8-custom-input-wrap");
    const customInput = container.querySelector("#s8-custom-text");
    const buildCustomBtn = container.querySelector("#s8-build-custom");
    const stepBadge = container.querySelector("#s8-step-badge");
    const stepNote = container.querySelector("#s8-step-note");
    const opsBar = container.querySelector("#s8-ops-bar");
    const heapStrip = container.querySelector("#s8-heap-strip");
    const treeCanvas = container.querySelector("#s8-tree-canvas");
    const codeTbody = container.querySelector("#s8-code-tbody");
    const barChart = container.querySelector("#s8-bar-chart");
    const presetNote = container.querySelector("#s8-preset-note");
    const resetBtn = container.querySelector("#s8-step-reset");
    const prevBtn = container.querySelector("#s8-step-prev");
    const playBtn = container.querySelector("#s8-step-play");
    const nextBtn = container.querySelector("#s8-step-next");
    const endBtn = container.querySelector("#s8-step-end");

    const charStrip = container.querySelector("#s8-char-strip");
    const encStatus = container.querySelector("#s8-enc-status");
    const encStepBtn = container.querySelector("#s8-enc-step");
    const encPlayBtn = container.querySelector("#s8-enc-play");
    const encAllBtn = container.querySelector("#s8-enc-all");
    const encResetBtn = container.querySelector("#s8-enc-reset");

    const encodeInput = container.querySelector("#s8-encode-input");
    const doEncodeBtn = container.querySelector("#s8-do-encode");
    const bitsInput = container.querySelector("#s8-bits-input");
    const loadBitsBtn = container.querySelector("#s8-load-bits");
    const bitStrip = container.querySelector("#s8-bit-strip");
    const activeBufEl = container.querySelector("#s8-active-buf");
    const bitsCountEl = container.querySelector("#s8-bits-count");
    const decodedOut = container.querySelector("#s8-decoded-out");
    const decStepBtn = container.querySelector("#s8-decode-step");
    const decAllBtn = container.querySelector("#s8-decode-all");
    const decResetBtn = container.querySelector("#s8-decode-reset");

    let activePresetId = "algo8_msg";
    let trace = { steps: [], finalRoot: null, codes: {}, singleGuard: false };
    let freqMap = {};
    let scaleFactor = 1;
    let stepIdx = 0;
    let playTimer = null;

    // Live bitstream decoder state
    let currentBits = "";
    let decodeCursor = 0;
    let activeTreeNode = null;
    let activeEdgeIds = new Set();
    let activeBuf = "";
    let decodedTokens = [];

    // Live char-by-char encoder state (Section 8.pdf pp. 41-67)
    let encText = "";
    let encCursor = 0;
    let encPlayTimer = null;

    function stopPlay() {
      if (playTimer) {
        window.clearInterval(playTimer);
        playTimer = null;
      }
      playBtn.textContent = "تشغيل";
    }

    function stopEncPlay() {
      if (encPlayTimer) {
        window.clearInterval(encPlayTimer);
        encPlayTimer = null;
      }
      encPlayBtn.textContent = "تشغيل التشفير";
    }

    function renderEncoderState() {
      const chars = encText.split("");
      if (!chars.length) {
        charStrip.innerHTML = `<span style="color:#94a3b8;font-size:0.8rem;">لا يوجد نص للتشفير.</span>`;
        encStatus.textContent = "";
        return;
      }
      charStrip.innerHTML = chars.map((ch, idx) => {
        const cls = `s8-char-btn${idx < encCursor ? " is-done" : ""}${idx === encCursor - 1 ? " is-active" : ""}`;
        const code = trace.codes[ch] || "?";
        return `<button type="button" class="${cls}" data-s8-enc-idx="${idx}" title="'${escapeHtml(displayChar(ch))}' → ${code}">${escapeHtml(displayChar(ch))}</button>`;
      }).join("");
      charStrip.querySelectorAll("[data-s8-enc-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          stopEncPlay();
          encCursor = Number(btn.dataset.s8EncIdx) + 1;
          syncEncodedBitsFromCursor();
        });
      });

      const lastIdx = encCursor - 1;
      const builtBits = chars.slice(0, encCursor).map((c) => trace.codes[c] || "").join("");
      if (encCursor === 0) {
        encStatus.textContent = `Ready to encode ${chars.length} chars (${chars.length * 8} ASCII bits) — click 'شفّر الحرف التالي'.`;
      } else {
        const lastCh = chars[lastIdx];
        const lastCode = trace.codes[lastCh] || "?";
        encStatus.textContent = `Encoded ${encCursor}/${chars.length}: '${displayChar(lastCh)}' → ${lastCode} | Stream length so far: ${builtBits.length} bits (vs ${encCursor * 8} ASCII bits)`;
      }
    }

    function syncEncodedBitsFromCursor() {
      const builtBits = encText.slice(0, encCursor).split("").map((c) => trace.codes[c] || "").join("");
      currentBits = builtBits;
      bitsInput.value = builtBits;
      renderEncoderState();
      resetDecoder();
    }

    function renderOpsBar() {
      const n = Object.keys(trace.codes).length;
      if (n === 0) { opsBar.innerHTML = ""; return; }
      const merges = Math.max(0, n - 1);
      const extracts = merges * 2;
      const inserts = merges;
      const nLgN = Math.round(n * Math.log2(Math.max(2, n)));
      const n2LgN = Math.round(n * n * Math.log2(Math.max(2, n)));
      opsBar.innerHTML = `
        <span class="s8-ops-pill">n = |C| = ${n}</span>
        <span class="s8-ops-pill">BUILD-MIN-HEAP: O(n)</span>
        <span class="s8-ops-pill">Merges: ${merges}</span>
        <span class="s8-ops-pill">EXTRACT-MIN: ${extracts}</span>
        <span class="s8-ops-pill">INSERT: ${inserts}</span>
        <span class="s8-ops-pill is-good">Heap ~n lg n ≈ ${nLgN}</span>
        <span class="s8-ops-pill is-bad">Naive re-sort ~n² lg n ≈ ${n2LgN}</span>
      `;
    }

    function resetDecoder() {
      decodeCursor = 0;
      activeTreeNode = trace.finalRoot;
      activeEdgeIds = new Set();
      activeBuf = "";
      decodedTokens = [];
      renderDecoderState();
      renderCurrentTree();
    }

    function renderDecoderState() {
      bitsCountEl.textContent = `${currentBits.length} bits`;
      activeBufEl.textContent = activeBuf || "—";

      bitStrip.innerHTML = currentBits
        ? currentBits.split("").map((b, i) => {
            const cls = `s8-bit-btn${i < decodeCursor ? " is-read" : ""}${i === decodeCursor ? " is-current" : ""}`;
            return `<button type="button" class="${cls}" data-s8-bit-idx="${i}">${b}</button>`;
          }).join("")
        : `<span style="color:#94a3b8;font-size:0.8rem;">أدخل نصاً واضغط (شفّر) أو ألصق سلسلة بتات 0/1.</span>`;

      bitStrip.querySelectorAll("[data-s8-bit-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.s8BitIdx);
          resetDecoder();
          while (decodeCursor <= idx && decodeCursor < currentBits.length) {
            advanceOneBit(false);
          }
          renderDecoderState();
          renderCurrentTree();
        });
      });

      decodedOut.innerHTML = decodedTokens.length
        ? decodedTokens.map((t) => `<span class="s8-dec-token">${escapeHtml(displayChar(t.ch))} <span style="opacity:0.75;font-size:0.72rem;">(${t.bits})</span></span>`).join("")
        : `<span style="color:#94a3b8;font-size:0.8rem;">النص المفكوك سيظهر هنا حرفاً بحرف...</span>`;
    }

    function advanceOneBit(shouldRender = true) {
      if (!trace.finalRoot || decodeCursor >= currentBits.length) return;
      const bit = currentBits[decodeCursor];
      if (bit !== "0" && bit !== "1") return;

      if (trace.singleGuard) {
        activeBuf = bit;
        decodedTokens.push({ ch: trace.finalRoot.char, bits: bit });
        activeBuf = "";
        activeTreeNode = trace.finalRoot;
        activeEdgeIds = new Set();
        decodeCursor += 1;
      } else {
        if (!activeTreeNode) activeTreeNode = trace.finalRoot;
        const nextNode = bit === "0" ? activeTreeNode.left : activeTreeNode.right;
        if (!nextNode) {
          app.showToast(`البت '${bit}' غير صالح عند المسار '${activeBuf}'!`);
          return;
        }
        activeEdgeIds.add(`${activeTreeNode.id}->${nextNode.id}`);
        activeTreeNode = nextNode;
        activeBuf += bit;
        decodeCursor += 1;

        if (!nextNode.left && !nextNode.right && nextNode.char !== null) {
          decodedTokens.push({ ch: nextNode.char, bits: activeBuf });
          activeBuf = "";
          activeTreeNode = trace.finalRoot;
          activeEdgeIds = new Set();
        }
      }

      if (shouldRender) {
        renderDecoderState();
        renderCurrentTree();
      }
    }

    function renderCurrentTree() {
      const steps = trace.steps;
      const isFinalStep = steps.length === 0 || stepIdx === steps.length - 1;
      const forest = isFinalStep ? (trace.finalRoot ? [trace.finalRoot] : []) : steps[stepIdx].forest;
      const mergedId = (!isFinalStep && steps[stepIdx]) ? steps[stepIdx].mergedId : null;

      treeCanvas.innerHTML = renderForestSvg(forest, {
        activeNodeId: (isFinalStep && (activeBuf.length > 0 || (decodeCursor === 0 && trace.finalRoot))) ? (activeTreeNode && activeTreeNode.id) : null,
        activeEdgeIds: isFinalStep ? activeEdgeIds : new Set(),
        mergedId,
        singleGuard: trace.singleGuard
      });
    }

    function renderCodeAndChart() {
      const rows = Object.entries(trace.codes).sort((a, b) => a[0].localeCompare(b[0]));
      let totalChars = 0;
      let msgBits = 0;
      let sumCodeLens = 0;

      codeTbody.innerHTML = rows.map(([ch, code]) => {
        const f = (freqMap[ch] || 0) * scaleFactor;
        totalChars += f;
        msgBits += f * code.length;
        sumCodeLens += code.length;
        return `<tr>
          <td><strong>${escapeHtml(displayChar(ch))}</strong></td>
          <td>${freqMap[ch] !== undefined ? f.toLocaleString() : "—"}</td>
          <td style="color:#fbbf24;font-weight:800;">${code}</td>
          <td>${code.length}</td>
          <td>${freqMap[ch] !== undefined ? (f * code.length).toLocaleString() : "—"}</td>
        </tr>`;
      }).join("");

      const numSymbols = rows.length;
      if (numSymbols === 0 || totalChars === 0) {
        barChart.innerHTML = `<div style="font-size:0.8rem;color:#94a3b8;">جدول معطى بدون تكرارات — اختر Preset #1 أو #2 أو #4 لعرض مقارنة الأحجام.</div>`;
        return;
      }

      const asciiTotal = totalChars * 8;
      const fixedWidth = Math.max(1, Math.ceil(Math.log2(Math.max(2, numSymbols))));
      const isScaledClrs = scaleFactor > 1;

      const fixedMsg = totalChars * fixedWidth;
      const fixedTbl = isScaledClrs ? 0 : numSymbols * (8 + fixedWidth);
      const fixedTotal = fixedMsg + fixedTbl;

      const huffTbl = isScaledClrs ? 0 : numSymbols * 8 + sumCodeLens;
      const huffTotal = msgBits + huffTbl;
      const maxVal = Math.max(asciiTotal, fixedTotal, huffTotal, 1);

      const savedVsAscii = ((1 - huffTotal / asciiTotal) * 100).toFixed(1);
      const savedVsFixed = fixedTotal - huffTotal;

      barChart.innerHTML = `
        <div style="font-size:0.78rem;font-weight:700;color:#cbd5e1;margin-bottom:2px;">
          مقارنة الحجم الإجمالي (${isScaledClrs ? "Message Only — CLRS 100k" : "Message + Table Overhead, bits"}):
        </div>
        <div class="s8-bar-row">
          <span>ASCII 8-bit</span>
          <div class="s8-bar-track"><div class="s8-bar-fill-ascii" style="width:${(asciiTotal / maxVal) * 100}%"></div></div>
          <span style="text-align:right;">${asciiTotal.toLocaleString()} b</span>
        </div>
        <div class="s8-bar-row">
          <span>Fixed ${fixedWidth}-bit</span>
          <div class="s8-bar-track">
            <div class="s8-bar-fill-fixed" style="width:${(fixedMsg / maxVal) * 100}%"></div>
            <div class="s8-bar-fill-tbl" style="width:${(fixedTbl / maxVal) * 100}%"></div>
          </div>
          <span style="text-align:right;">${fixedTotal.toLocaleString()} b</span>
        </div>
        <div class="s8-bar-row">
          <span style="color:#fbbf24;font-weight:800;">Huffman ★</span>
          <div class="s8-bar-track">
            <div class="s8-bar-fill-msg" style="width:${(msgBits / maxVal) * 100}%"></div>
            <div class="s8-bar-fill-tbl" style="width:${(huffTbl / maxVal) * 100}%"></div>
          </div>
          <span style="text-align:right;color:#fbbf24;font-weight:800;">${huffTotal.toLocaleString()} b</span>
        </div>
        <div style="font-family:var(--font-mono);font-size:0.74rem;color:#86efac;direction:ltr;text-align:center;margin-top:4px;">
          ${isScaledClrs
            ? `Saved vs Fixed 3-bit: ${savedVsFixed.toLocaleString()} bits (${((savedVsFixed / fixedTotal) * 100).toFixed(1)}%)`
            : `Huffman: ${msgBits} msg + ${huffTbl} tbl = ${huffTotal}b • Saves ${savedVsAscii}% vs ASCII`}
        </div>
      `;
    }

    function renderStepView() {
      const total = trace.steps.length;
      if (total === 0) {
        stepBadge.textContent = "Static Table";
        stepNote.textContent = "جدول Task 2 محمّل مباشرة — اضغط (فكّ البت التالي) لتتبّع 011000001110 → SNOOP أو شفّر ROOMS!";
        heapStrip.innerHTML = `<span class="s8-heap-chip">Fixed Prefix-Free Tree (6 leaves)</span>`;
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        resetBtn.disabled = true;
        endBtn.disabled = true;
        playBtn.disabled = true;
      } else {
        prevBtn.disabled = stepIdx === 0;
        resetBtn.disabled = stepIdx === 0;
        nextBtn.disabled = stepIdx === total - 1;
        endBtn.disabled = stepIdx === total - 1;
        playBtn.disabled = total <= 1;

        const cur = trace.steps[stepIdx];
        stepBadge.textContent = `Step ${stepIdx + 1} / ${total}`;
        stepNote.innerHTML = `<strong>${escapeHtml(cur.title)}</strong> — ${escapeHtml(cur.noteAr)}`;
        heapStrip.innerHTML = cur.heap.map((h) => {
          const cls = `s8-heap-chip${h.status === "extract" ? " is-extract" : ""}${h.status === "merged" ? " is-merged" : ""}`;
          return `<span class="${cls}">${escapeHtml(h.label)}</span>`;
        }).join("");
      }
      renderCurrentTree();
    }

    function loadPreset(id) {
      stopPlay();
      stopEncPlay();
      activePresetId = id;
      const preset = HUFF_PRESETS[id];
      container.querySelectorAll("[data-s8-preset]").forEach((b) => b.classList.toggle("is-active", b.dataset.s8Preset === id));
      customWrap.hidden = (id !== "custom");
      scaleFactor = preset.scale || 1;
      presetNote.textContent = preset.fixedNote;

      if (preset.mode === "fixed_table") {
        freqMap = {};
        const treeRoot = buildTreeFromCodeTable(preset.table);
        trace = { steps: [], finalRoot: treeRoot, codes: { ...preset.table }, singleGuard: false };
        stepIdx = 0;
        encText = preset.text;
        encCursor = 0;
        encodeInput.value = preset.text;
        currentBits = preset.sampleBits;
        bitsInput.value = currentBits;
      } else if (preset.mode === "fixed_eerie") {
        freqMap = { ...preset.freq };
        const traceBuilt = buildHuffmanTrace(freqMap);
        const exactRoot = buildTreeFromCodeTable(preset.table);
        // Attach exact frequencies from Section 8.pdf p. 27 onto leaves/internal nodes
        (function fillFreq(node) {
          if (!node) return 0;
          if (node.char !== null) {
            node.freq = freqMap[node.char] || 0;
            node.label = `${displayChar(node.char)}:${node.freq}`;
            return node.freq;
          }
          node.freq = fillFreq(node.left) + fillFreq(node.right);
          node.label = String(node.freq);
          return node.freq;
        })(exactRoot);
        trace = { steps: traceBuilt.steps, finalRoot: exactRoot, codes: { ...preset.table }, singleGuard: false };
        stepIdx = trace.steps.length - 1;
        encText = preset.text;
        encCursor = preset.text.length;
        encodeInput.value = preset.text;
        currentBits = preset.sampleBits;
        bitsInput.value = currentBits;
      } else if (preset.mode === "freq") {
        freqMap = { ...preset.freq };
        trace = buildHuffmanTrace(freqMap);
        stepIdx = trace.steps.length - 1;
        encText = preset.text;
        encCursor = preset.text.length;
        encodeInput.value = preset.text;
        currentBits = preset.text.split("").map((ch) => trace.codes[ch] || "").join("");
        bitsInput.value = currentBits;
      } else {
        const srcText = (id === "custom" ? customInput.value : preset.text) || "A";
        freqMap = buildFreqMap(srcText);
        trace = buildHuffmanTrace(freqMap);
        stepIdx = trace.steps.length - 1;
        encText = preset.encodeSample || srcText.slice(0, 12);
        encCursor = encText.length;
        encodeInput.value = encText;
        currentBits = preset.sampleBits || encText.split("").map((ch) => trace.codes[ch] || "").join("");
        bitsInput.value = currentBits;
      }

      renderOpsBar();
      renderCodeAndChart();
      renderEncoderState();
      resetDecoder();
      renderStepView();
    }

    container.querySelectorAll("[data-s8-preset]").forEach((btn) => {
      btn.addEventListener("click", () => loadPreset(btn.dataset.s8Preset));
    });

    buildCustomBtn.addEventListener("click", () => loadPreset("custom"));
    customInput.addEventListener("keydown", (e) => { if (e.key === "Enter") loadPreset("custom"); });

    resetBtn.addEventListener("click", () => { stopPlay(); stepIdx = 0; renderStepView(); });
    prevBtn.addEventListener("click", () => { stopPlay(); if (stepIdx > 0) { stepIdx -= 1; renderStepView(); } });
    nextBtn.addEventListener("click", () => { stopPlay(); if (stepIdx < trace.steps.length - 1) { stepIdx += 1; renderStepView(); } });
    endBtn.addEventListener("click", () => { stopPlay(); stepIdx = Math.max(0, trace.steps.length - 1); renderStepView(); });
    playBtn.addEventListener("click", () => {
      if (playTimer) { stopPlay(); return; }
      if (trace.steps.length <= 1) return;
      if (stepIdx >= trace.steps.length - 1) stepIdx = 0;
      playBtn.textContent = "إيقاف";
      playTimer = window.setInterval(() => {
        if (stepIdx < trace.steps.length - 1) {
          stepIdx += 1;
          renderStepView();
        } else {
          stopPlay();
        }
      }, 900);
    });

    encStepBtn.addEventListener("click", () => {
      stopEncPlay();
      if (encCursor < encText.length) {
        encCursor += 1;
        syncEncodedBitsFromCursor();
      }
    });
    encAllBtn.addEventListener("click", () => {
      stopEncPlay();
      encCursor = encText.length;
      syncEncodedBitsFromCursor();
    });
    encResetBtn.addEventListener("click", () => {
      stopEncPlay();
      encCursor = 0;
      syncEncodedBitsFromCursor();
    });
    encPlayBtn.addEventListener("click", () => {
      if (encPlayTimer) { stopEncPlay(); return; }
      if (!encText.length) return;
      if (encCursor >= encText.length) encCursor = 0;
      encPlayBtn.textContent = "إيقاف";
      encPlayTimer = window.setInterval(() => {
        if (encCursor < encText.length) {
          encCursor += 1;
          syncEncodedBitsFromCursor();
        } else {
          stopEncPlay();
        }
      }, 420);
    });

    doEncodeBtn.addEventListener("click", () => {
      stopEncPlay();
      const text = encodeInput.value;
      const missing = [];
      let bits = "";
      for (const ch of text) {
        if (!trace.codes[ch]) {
          missing.push(ch);
        } else {
          bits += trace.codes[ch];
        }
      }
      if (missing.length > 0) {
        app.showToast(`رموز غير موجودة في الجدول الحالي: ${[...new Set(missing)].join(", ")}`);
      }
      encText = text;
      encCursor = text.length;
      currentBits = bits;
      bitsInput.value = bits;
      stepIdx = Math.max(0, trace.steps.length - 1);
      renderStepView();
      renderEncoderState();
      resetDecoder();
    });

    loadBitsBtn.addEventListener("click", () => {
      const clean = bitsInput.value.replace(/[^01]/g, "");
      bitsInput.value = clean;
      currentBits = clean;
      stepIdx = Math.max(0, trace.steps.length - 1);
      renderStepView();
      resetDecoder();
    });

    decStepBtn.addEventListener("click", () => {
      if (trace.steps.length > 0 && stepIdx !== trace.steps.length - 1) {
        stepIdx = trace.steps.length - 1;
        renderStepView();
      }
      advanceOneBit(true);
    });
    decAllBtn.addEventListener("click", () => {
      if (trace.steps.length > 0 && stepIdx !== trace.steps.length - 1) {
        stepIdx = trace.steps.length - 1;
        renderStepView();
      }
      while (decodeCursor < currentBits.length) {
        const prev = decodeCursor;
        advanceOneBit(false);
        if (decodeCursor === prev) break;
      }
      renderDecoderState();
      renderCurrentTree();
    });
    decResetBtn.addEventListener("click", resetDecoder);

    /* ── Working vs Failing Tabs ────────────────────────────────────────── */
    const failBody = container.querySelector("#s8-failing-body");
    function renderFailTab(key) {
      const item = FAIL_CASES[key] || FAIL_CASES.greedy_coin;
      container.querySelectorAll("[data-s8-fail]").forEach((b) => b.classList.toggle("is-active", b.dataset.s8Fail === key));
      failBody.innerHTML = `
        <h3 style="margin:0;font-size:0.94rem;">${item.title}</h3>
        <pre class="code-block">${escapeHtml(item.code)}</pre>
        <p style="margin:0;font-size:0.85rem;color:var(--text-muted);">${item.desc}</p>
      `;
    }
    container.querySelectorAll("[data-s8-fail]").forEach((b) => b.addEventListener("click", () => renderFailTab(b.dataset.s8Fail)));

    /* ── Lab Copy & Verification Checkboxes ─────────────────────────────── */
    container.querySelectorAll("[data-s8-copy]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.s8Copy));
    });
    container.querySelectorAll("[data-s8-lab-id]").forEach((cb) => {
      const id = cb.dataset.s8LabId;
      cb.checked = Boolean(initState.labChecklist && initState.labChecklist[id]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        const nextChecklist = { ...latest.labChecklist, [id]: cb.checked };
        const bothDone = Boolean(nextChecklist.s8_broken && nextChecklist.s8_fixed);
        const nextLabVerified = { ...(latest.labVerified || {}), "8": bothDone };
        app.updateState({ labChecklist: nextChecklist, labVerified: nextLabVerified });
      });
    });

    /* ── Micro-Check Gate (Unlocks Stage 9) ─────────────────────────────── */
    const submitBtn = container.querySelector("#s8-submit-quiz");
    const goStage9Btn = container.querySelector("#s8-go-stage9");
    const resultBanner = container.querySelector("#s8-quiz-result");

    function showPass(score) {
      resultBanner.hidden = false;
      resultBanner.className = "quiz-result-banner passed";
      resultBanner.innerHTML = `<span><strong>🎉 أحسنت! نتيجتك ${score} / 3</strong> — اجتزت بوابة التحقق وتم فتح المرحلة 9 (شجرة الامتداد الصغرى: Prim &amp; Kruskal) تلقائياً!</span>`;
      goStage9Btn.hidden = false;
    }

    if (initState.completedMicroChecks && initState.completedMicroChecks["stage-8"]) {
      showPass(initState.stageScores["stage-8"] ?? 3);
    }

    goStage9Btn.addEventListener("click", () => app.navigateTo("stage-9"));

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      MICRO_CHECK.forEach((q) => {
        const card = container.querySelector(`[data-s8-q="${q.id}"]`);
        const checked = container.querySelector(`input[name="s8_${q.id}"]:checked`);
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
      const latest = app.getState();
      const nextMicroChecks = { ...(latest.microChecks || {}), "8": { score, passed } };
      app.updateState({ microChecks: nextMicroChecks });
      app.completeMicroCheck("stage-8", score, passed);

      if (passed) {
        showPass(score);
      } else {
        resultBanner.hidden = false;
        resultBanner.className = "quiz-result-banner failed";
        resultBanner.innerHTML = `<span><strong>نتيجتك ${score} / 3</strong> — تحتاج إلى 2/3 على الأقل لفتح المرحلة 9. راجع الملاحظات ثم أعد المحاولة.</span>`;
      }
    });

    /* Initialize */
    renderCoinsCompare();
    loadPreset("algo8_msg");
    renderFailTab("greedy_coin");
  }

  window.LabApp.registerStage("stage-8", {
    title: "الأسلوب الجشع وترميز هوفمان",
    render: renderStage8
  });
})();
