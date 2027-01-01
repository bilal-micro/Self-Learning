/* CS301 Stage 6 — Heaps, MAX-HEAPIFY, BUILD-MAX-HEAP, HEAPSORT & Priority Queues */
(function () {
  "use strict";

  const PRESETS = [
    {
      id: "lec4_maxify",
      label: "Lec 4 pp.17–27: MAX-HEAPIFY(A, 1)",
      mode: "max_heapify",
      target1Based: 1,
      arr: [2, 5, 7, 3, 1, 4, 6],
      note: "انتهاك وحيد عند الجذر A[1]=2 بينما أبناؤه [5, 7] يحققان خاصية الهيب."
    },
    {
      id: "lec4_build",
      label: "Lec 4 pp.37–67: BUILD-MAX-HEAP",
      mode: "build_max_heap",
      target1Based: 5,
      arr: [4, 1, 3, 2, 16, 9, 10, 14, 8, 7],
      note: "بناء Max-Heap من الأسفل للأعلى بدءاً من i = ⌊10/2⌋ = 5 نزولاً إلى 1."
    },
    {
      id: "lec4_heapsort",
      label: "Lec 4 p.74: Full HEAPSORT",
      mode: "heapsort",
      target1Based: 1,
      arr: [16, 14, 10, 8, 7, 9, 3, 2, 4, 1],
      note: "تبديل الجذر A[1] مع A[i] ثم تقليص heap_size = i − 1 وتعتيم الجزء المفروز."
    },
    {
      id: "lec4_task1",
      label: "Lec 4 Task 1: MAX-HEAPIFY(A, 3)",
      mode: "max_heapify",
      target1Based: 3,
      arr: [27, 17, 3, 16, 13, 10, 1, 5, 7, 12, 4, 8, 9, 0],
      note: "تتبع هبوط العنصر A[3]=3 عبر A[6]=10 ثم A[13]=9 حتى يستقر."
    },
    {
      id: "lec4_task2",
      label: "Lec 4 Task 2: Validator [23,17,...,12]",
      mode: "validate",
      target1Based: 4,
      arr: [23, 17, 14, 6, 13, 10, 1, 5, 7, 12],
      note: "فاحص خاصية Max-Heap: يرصد انتهاك A[4]=6 < A[9]=7 باللون الأحمر!"
    }
  ];

  const MODES = [
    { id: "max_heapify", label: "MAX-HEAPIFY" },
    { id: "build_max_heap", label: "BUILD-MAX-HEAP" },
    { id: "heapsort", label: "HEAPSORT" },
    { id: "increase_key", label: "HEAP-INCREASE-KEY" },
    { id: "extract_max", label: "EXTRACT-MAX" }
  ];

  const KWAY_STREAMS = [
    { name: "Stream 0", items: [2, 9, 14, 23] },
    { name: "Stream 1", items: [1, 7, 15, 20] },
    { name: "Stream 2", items: [4, 8, 12, 25] },
    { name: "Stream 3", items: [3, 6, 18, 22] }
  ];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function injectStyles() {
    if (document.getElementById("stage6-inline-styles")) return;
    const style = document.createElement("style");
    style.id = "stage6-inline-styles";
    style.textContent = `
      .s6-wrap { display: flex; flex-direction: column; gap: 20px; }
      .s6-erratum {
        background: var(--warn-soft); border: 1.5px solid var(--warn-amber);
        border-radius: var(--radius); padding: 14px 18px;
        display: flex; gap: 12px; align-items: flex-start;
      }
      .s6-erratum-icon { font-size: 1.25rem; line-height: 1.2; flex-shrink: 0; }
      .s6-toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
      .s6-pill {
        font-family: var(--font-mono); font-size: 0.78rem; font-weight: 600;
        padding: 6px 11px; border-radius: 999px; border: 1px solid var(--border-subtle);
        background: var(--bg-page); color: var(--text-primary); cursor: pointer;
        transition: all 140ms var(--ease-ui);
      }
      .s6-pill:hover { border-color: var(--accent-emerald); }
      .s6-pill.is-active { background: var(--accent-emerald); border-color: var(--accent-emerald); color: #fff; }
      .s6-pill.is-mode.is-active { background: var(--bg-code); border-color: var(--bg-code); color: #34d399; }
      .s6-studio-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 16px; align-items: stretch; }
      @media (max-width: 960px) { .s6-studio-grid { grid-template-columns: 1fr; } }
      .s6-svg-box {
        background: var(--bg-page); border: 1px solid var(--border-subtle); border-radius: var(--radius);
        padding: 10px; display: flex; align-items: center; justify-content: center; min-height: 290px; overflow: hidden;
      }
      .s6-svg-box svg { width: 100%; height: auto; max-height: 310px; }
      .s6-array-strip {
        display: flex; flex-wrap: wrap; gap: 6px; padding: 12px;
        background: var(--bg-page); border: 1px solid var(--border-subtle); border-radius: var(--radius);
        direction: ltr; justify-content: center;
      }
      .s6-cell {
        min-width: 44px; padding: 6px 4px; border-radius: 8px; text-align: center;
        border: 1.5px solid var(--border-subtle); background: var(--bg-card);
        font-family: var(--font-mono); transition: transform 150ms var(--ease-ui), background 150ms var(--ease-ui);
      }
      .s6-cell-val { font-size: 0.95rem; font-weight: 700; color: var(--text-primary); }
      .s6-cell-idx { font-size: 0.7rem; color: var(--text-muted); margin-top: 2px; }
      .s6-cell.is-active { background: var(--warn-soft); border-color: var(--warn-amber); transform: translateY(-2px); }
      .s6-cell.is-swap { background: var(--accent-emerald-soft); border-color: var(--accent-emerald); transform: translateY(-3px); }
      .s6-cell.is-bad { background: var(--danger-soft); border-color: var(--danger-red); }
      .s6-cell.is-sorted { background: #e2e8f0; border-color: #94a3b8; opacity: 0.7; }
      .s6-metrics {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 12px;
      }
      @media (max-width: 680px) { .s6-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .s6-stat {
        background: var(--bg-page); border: 1px solid var(--border-subtle); border-radius: 10px;
        padding: 10px 12px;
      }
      .s6-stat-k { font-size: 0.75rem; color: var(--text-muted); }
      .s6-stat-v { font-family: var(--font-mono); font-size: 1.05rem; font-weight: 700; color: var(--text-primary); }
      .s6-step-msg {
        background: var(--bg-code); color: #e2e8f0; border-radius: 10px;
        padding: 12px 14px; font-size: 0.875rem; display: flex; flex-direction: column; gap: 6px;
      }
      .s6-step-meta { font-family: var(--font-mono); font-size: 0.78rem; color: #34d399; }
      .s6-kway-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; direction: ltr; }
      @media (max-width: 720px) { .s6-kway-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .s6-stream-box {
        background: var(--bg-page); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 10px;
      }
      .s6-stream-title { font-family: var(--font-mono); font-size: 0.76rem; font-weight: 700; color: var(--text-muted); margin-bottom: 6px; }
      .s6-stream-items { display: flex; gap: 5px; flex-wrap: wrap; }
      .s6-tok {
        font-family: var(--font-mono); font-size: 0.82rem; font-weight: 700;
        padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border-subtle); background: var(--bg-card);
      }
      .s6-tok.is-head { background: var(--warn-soft); border-color: var(--warn-amber); color: #92400e; }
      .s6-tok.is-done { opacity: 0.35; text-decoration: line-through; }
      .s6-tok.is-out { background: var(--accent-emerald-soft); border-color: var(--accent-emerald); color: #065f46; }
      .s6-figs-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
      .s6-formula-row {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 10px;
      }
      @media (max-width: 720px) { .s6-formula-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .s6-formula-card {
        background: var(--bg-page); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 10px 12px;
      }
      .s6-formula-card code { display: block; font-size: 0.9rem; font-weight: 700; color: var(--accent-emerald); margin-top: 4px; }
    `;
    document.head.appendChild(style);
  }

  function findViolations(arr, heapSize) {
    const bad = [];
    for (let i = 0; i < heapSize; i++) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < heapSize && arr[l] > arr[i]) bad.push([i, l]);
      if (r < heapSize && arr[r] > arr[i]) bad.push([i, r]);
    }
    return bad;
  }

  function recordTrace(baseArr, mode, target1Based) {
    const A = baseArr.slice();
    const n = A.length;
    const steps = [];
    let comps = 0;
    let swaps = 0;

    function push(heapSize, msg, opts = {}) {
      steps.push({
        arr: A.slice(),
        heapSize,
        comps,
        swaps,
        active: opts.active || [],
        swapped: opts.swapped || [],
        bad: opts.bad || [],
        msg,
        code: opts.code || ""
      });
    }

    function maxHeapifyTrace(i, heapSize, label) {
      let cur = i;
      while (true) {
        const l = 2 * cur + 1;
        const r = 2 * cur + 2;
        let largest = cur;
        if (l < heapSize) {
          comps++;
          push(heapSize, `${label}: مقارنة الأب A[${cur + 1}]=${A[cur]} مع الابن الأيسر A[${l + 1}]=${A[l]}`, {
            active: [cur, l],
            code: `if l <= heap_size and A[l] > A[i]`
          });
          if (A[l] > A[largest]) largest = l;
        }
        if (r < heapSize) {
          comps++;
          push(heapSize, `${label}: مقارنة الأكبر الحالي A[${largest + 1}]=${A[largest]} مع الابن الأيمن A[${r + 1}]=${A[r]}`, {
            active: [largest, r],
            code: `if r <= heap_size and A[r] > A[largest]`
          });
          if (A[r] > A[largest]) largest = r;
        }
        if (largest !== cur) {
          const tmp = A[cur];
          A[cur] = A[largest];
          A[largest] = tmp;
          swaps++;
          push(heapSize, `${label}: تبديل A[${cur + 1}] ↔ A[${largest + 1}] لاستعادة خاصية Max-Heap`, {
            swapped: [cur, largest],
            code: `swap(A[${cur + 1}], A[${largest + 1}])`
          });
          cur = largest;
        } else {
          break;
        }
      }
    }

    if (mode === "validate") {
      const viols = findViolations(A, n);
      const flat = [];
      viols.forEach(([p, c]) => { flat.push(p, c); });
      if (viols.length) {
        const desc = viols.map(([p, c]) => `A[${p + 1}]=${A[p]} < A[${c + 1}]=${A[c]}`).join(" ، ");
        push(n, `فشل التحقق! المصفوفة ليست Max-Heap. الانتهاك المكتشف: ${desc}`, {
          bad: flat,
          code: `VIOLATION: Parent A[${viols[0][0] + 1}]=${A[viols[0][0]]} < Child A[${viols[0][1] + 1}]=${A[viols[0][1]]}`
        });
      } else {
        push(n, "المصفوفة تحقق شرط Max-Heap بالكامل (A[Parent(i)] ≥ A[i] لكل عقدة).", {
          code: "VALID MAX-HEAP ✓"
        });
      }
      return steps;
    }

    push(n, `الحالة الابتدائية (${n} عناصر) — الوضع: ${mode.toUpperCase()}`, {
      code: `heap_size = ${n}`
    });

    if (mode === "max_heapify") {
      const idx = Math.max(0, Math.min(n - 1, (target1Based || 1) - 1));
      maxHeapifyTrace(idx, n, `MAX-HEAPIFY(i=${idx + 1})`);
      push(n, `انتهى MAX-HEAPIFY عند i=${idx + 1}.`, { code: "DONE ✓" });
    } else if (mode === "build_max_heap") {
      const start = Math.floor(n / 2) - 1;
      for (let i = start; i >= 0; i--) {
        push(n, `بدء فحص العقدة الداخلية i=${i + 1} (قيمة ${A[i]})`, {
          active: [i],
          code: `for i = floor(${n}/2) downto 1  // i=${i + 1}`
        });
        maxHeapifyTrace(i, n, `BUILD i=${i + 1}`);
      }
      push(n, `اكتمل BUILD-MAX-HEAP! عدد المقارنات=${comps}، التبديلات=${swaps} (أقل بكثير من n lg n).`, {
        code: `BUILD-MAX-HEAP COMPLETE ✓  (swaps=${swaps} < 2n=${2 * n})`
      });
    } else if (mode === "heapsort") {
      const start = Math.floor(n / 2) - 1;
      for (let i = start; i >= 0; i--) maxHeapifyTrace(i, n, `BUILD i=${i + 1}`);
      push(n, "اكتمل بناء Max-Heap الأولي. نبدأ الآن مرحلة الاستخلاص والتصغير التدريجي لـ heap_size.", {
        code: "BUILD-MAX-HEAP done; starting HEAPSORT loop"
      });
      for (let i = n - 1; i > 0; i--) {
        const tmp = A[0];
        A[0] = A[i];
        A[i] = tmp;
        swaps++;
        push(i, `تبديل الجذر الأكبر A[1]=${A[i]} مع A[${i + 1}]=${A[0]}، وتثبيت ${A[i]} ضمن الجزء المفروز.`, {
          swapped: [0, i],
          code: `swap(A[1], A[${i + 1}]); heap_size = ${i}`
        });
        maxHeapifyTrace(0, i, `HEAPIFY(1, h=${i})`);
      }
      push(0, `اكتمل HEAPSORT في المكان! النتيجة المرتبة تصاعدياً: [${A.join(", ")}]`, {
        code: "HEAPSORT DONE ✓  O(n lg n) time, O(1) extra space"
      });
    } else if (mode === "increase_key") {
      const start = Math.floor(n / 2) - 1;
      for (let i = start; i >= 0; i--) maxHeapifyTrace(i, n, `BUILD`);
      const idx = Math.min(n - 1, 8);
      const newKey = Math.max(A[idx] + 11, A[0] - 1);
      push(n, `رفع مفتاح العقدة i=${idx + 1} من ${A[idx]} إلى ${newKey} (تحقق الحارس: ${newKey} ≥ ${A[idx]} ✓).`, {
        active: [idx],
        code: `HEAP-INCREASE-KEY(A, ${idx + 1}, ${newKey})`
      });
      A[idx] = newKey;
      let cur = idx;
      while (cur > 0) {
        const p = Math.floor((cur - 1) / 2);
        comps++;
        if (A[p] < A[cur]) {
          const tmp = A[p];
          A[p] = A[cur];
          A[cur] = tmp;
          swaps++;
          push(n, `صعود للأعلى: A[${cur + 1}] > A[${p + 1}] ⇒ تبديل مع الأب.`, {
            swapped: [cur, p],
            code: `swap(A[${cur + 1}], A[${p + 1}]); i = ${p + 1}`
          });
          cur = p;
        } else {
          push(n, `توقف الصعود: الأب A[${p + 1}]=${A[p]} ≥ A[${cur + 1}]=${A[cur]} ✓`, {
            active: [cur, p],
            code: "Max-Heap invariant restored ✓"
          });
          break;
        }
      }
    } else if (mode === "extract_max") {
      const start = Math.floor(n / 2) - 1;
      for (let i = start; i >= 0; i--) maxHeapifyTrace(i, n, `BUILD`);
      const mx = A[0];
      push(n, `قراءة الحد الأعلى A[1]=${mx} (بتكلفة Θ(1))، ثم نقله لخارج الهيب وتقليص heap_size.`, {
        active: [0],
        code: `max = A[1] (${mx}); A[1] = A[${n}]; heap_size = ${n - 1}`
      });
      A[0] = A[n - 1];
      A[n - 1] = mx;
      swaps++;
      push(n - 1, `تم استخلاص ${mx} ووضع ${A[0]} مؤقتاً عند الجذر. نستدعي MAX-HEAPIFY(A, 1).`, {
        swapped: [0, n - 1],
        code: `MAX-HEAPIFY(A, 1, heap_size=${n - 1})`
      });
      maxHeapifyTrace(0, n - 1, `EXTRACT-HEAPIFY`);
      push(n - 1, `اكتمل EXTRACT-MAX! القيمة المُستخرجة = ${mx} والهيب الجديد يحوي ${n - 1} عناصر.`, {
        code: `return ${mx}  // O(lg n)`
      });
    }

    return steps;
  }

  function renderTreeSvg(step, zeroBased) {
    const arr = step.arr;
    const n = arr.length;
    const W = 540;
    const H = 290;
    const levels = Math.floor(Math.log2(Math.max(1, n))) + 1;
    const coords = [];
    for (let i = 0; i < n; i++) {
      const depth = Math.floor(Math.log2(i + 1));
      const posInLevel = i + 1 - (1 << depth);
      const nodesInLevel = 1 << depth;
      const x = ((posInLevel + 0.5) / nodesInLevel) * (W - 40) + 20;
      const y = 34 + (depth / Math.max(1, levels - 1)) * (H - 72);
      coords.push({ x, y });
    }

    const activeSet = new Set(step.active);
    const swapSet = new Set(step.swapped);
    const badSet = new Set(step.bad);

    let edgesHtml = "";
    for (let i = 0; i < n; i++) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      [l, r].forEach((c) => {
        if (c < n) {
          const isBadEdge = badSet.has(i) && badSet.has(c);
          const isSortedEdge = c >= step.heapSize;
          const stroke = isBadEdge ? "#dc2626" : isSortedEdge ? "#cbd5e1" : "#64748b";
          const sw = isBadEdge ? 2.6 : 1.7;
          const dash = isSortedEdge ? ' stroke-dasharray="4 3"' : "";
          edgesHtml += `<line x1="${coords[i].x.toFixed(1)}" y1="${coords[i].y.toFixed(1)}" x2="${coords[c].x.toFixed(1)}" y2="${coords[c].y.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}"${dash} />`;
        }
      });
    }

    let nodesHtml = "";
    const rNode = n > 11 ? 16 : 19;
    for (let i = 0; i < n; i++) {
      const isSorted = i >= step.heapSize;
      const isBad = badSet.has(i);
      const isSwap = swapSet.has(i);
      const isAct = activeSet.has(i);

      let fill = "#ecfdf5";
      let stroke = "#059669";
      let txt = "#0f172a";
      if (isSorted) { fill = "#e2e8f0"; stroke = "#94a3b8"; txt = "#64748b"; }
      else if (isBad) { fill = "#fef2f2"; stroke = "#dc2626"; txt = "#991b1b"; }
      else if (isSwap) { fill = "#059669"; stroke = "#047857"; txt = "#ffffff"; }
      else if (isAct) { fill = "#fffbeb"; stroke = "#d97706"; txt = "#92400e"; }

      const idxLbl = zeroBased ? i : i + 1;
      nodesHtml += `
        <g>
          <circle cx="${coords[i].x.toFixed(1)}" cy="${coords[i].y.toFixed(1)}" r="${rNode}" fill="${fill}" stroke="${stroke}" stroke-width="2" />
          <text x="${coords[i].x.toFixed(1)}" y="${coords[i].y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace, Consolas, monospace" font-size="12" font-weight="700" fill="${txt}">${arr[i]}</text>
          <text x="${coords[i].x.toFixed(1)}" y="${(coords[i].y - rNode - 7).toFixed(1)}" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="9.5" font-weight="700" fill="#475569">${idxLbl}</text>
        </g>`;
    }

    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Binary Heap Tree">${edgesHtml}${nodesHtml}</svg>`;
  }

  function buildKwayTrace() {
    const ptrs = KWAY_STREAMS.map(() => 0);
    const out = [];
    const steps = [];

    function heapState() {
      const h = [];
      KWAY_STREAMS.forEach((s, si) => {
        if (ptrs[si] < s.items.length) h.push({ val: s.items[ptrs[si]], si, idx: ptrs[si] });
      });
      h.sort((a, b) => a.val - b.val || a.si - b.si);
      return h;
    }

    steps.push({
      ptrs: ptrs.slice(),
      heap: heapState(),
      out: out.slice(),
      msg: "بداية الدمج: نُدخل رأس كل قائمة من القوائم الأربع في Min-Heap بحجم k = 4."
    });

    while (true) {
      const h = heapState();
      if (!h.length) break;
      const minItem = h[0];
      out.push(minItem.val);
      ptrs[minItem.si] += 1;
      const nextVal = ptrs[minItem.si] < KWAY_STREAMS[minItem.si].items.length
        ? KWAY_STREAMS[minItem.si].items[ptrs[minItem.si]]
        : null;
      steps.push({
        ptrs: ptrs.slice(),
        heap: heapState(),
        out: out.slice(),
        picked: minItem,
        msg: `EXTRACT-MIN أخرج ${minItem.val} من Stream ${minItem.si}${nextVal !== null ? ` ثم أدرج العنصر التالي ${nextVal}` : " (انتهت هذه القائمة)"} — بتكلفة O(lg k).`
      });
    }
    return steps;
  }

  function mount(container) {
    injectStyles();

    if (window.LabApp && typeof window.LabApp.addSources === "function") {
      window.LabApp.addSources("layer1", [
        {
          title: "Algorithms Lecture 4.pdf & Lecture 5.pdf (Slides 39–40)",
          status: "missing",
          badge: "مقتبس من المواصفة*",
          summary: "ملفات المحاضرة 4 و5 الأصلية غير موجودة في Algo/SRC/. الأمثلة والأشكال (Figure 6.1–6.3) وملاحظة خطأ الشريحة 11 مبنية بدقة على مواصفة المنهج ومرتبطة مباشرةً بـ CLRS Ch. 6."
        }
      ]);
      window.LabApp.addSources("layer4", [
        {
          title: "Python heapq — Binary Min-Heap Library Docs",
          status: "verified",
          badge: "Python Docs",
          url: "https://docs.python.org/3/library/heapq.html",
          summary: "مرجع التنفيذ الرسمي لـ Min-Heap بفهرسة 0-based (parent=(i-1)//2, children=2i+1, 2i+2)."
        },
        {
          title: "NUS VisuAlgo — Binary Heap Visualizer",
          status: "verified",
          badge: "Interactive Ref",
          url: "https://visualgo.net/en/heap",
          summary: "مرجع بصري لتدفقات MAX-HEAPIFY وBUILD-MAX-HEAP وHEAPSORT."
        }
      ]);
    }

    container.innerHTML = `
      <div class="s6-wrap">
        <header class="card">
          <span class="eyebrow" dir="ltr">STAGE 6 OF 14 • CLRS CH. 6 • LECTURE 4 &amp; 5</span>
          <h2 class="stage-title">أكوام البيانات <span dir="ltr" class="inline-ltr">(Heaps)</span>، الفرز بالكومة <span dir="ltr" class="inline-ltr">HEAPSORT</span>، وطوابير الأولوية</h2>
          <p class="section-sub">
            الكومة الثنائية <span dir="ltr" class="inline-ltr">Binary Heap</span> هي شجرة ثنائية شبه مكتملة تُخزّن داخل مصفوفة مسطّحة دون مؤشرات إضافية.
            يتيح ذلك تنفيذ <span dir="ltr" class="inline-ltr">MAX-HEAPIFY</span> في <span dir="ltr" class="inline-ltr">O(lg n)</span>، وبناء الكومة <span dir="ltr" class="inline-ltr">BUILD-MAX-HEAP</span> في زمن خطي <span dir="ltr" class="inline-ltr">O(n)</span>، وفرز <span dir="ltr" class="inline-ltr">HEAPSORT</span> في المكان <span dir="ltr" class="inline-ltr">O(n lg n) / O(1) space</span>.
          </p>
          <div class="s6-formula-row">
            <div class="s6-formula-card"><div class="s6-stat-k">الأب (1-Based)</div><code dir="ltr">Parent(i) = ⌊i/2⌋</code></div>
            <div class="s6-formula-card"><div class="s6-stat-k">الأبناء (1-Based)</div><code dir="ltr">2i , 2i+1</code></div>
            <div class="s6-formula-card"><div class="s6-stat-k">آخر أب / بداية الأوراق</div><code dir="ltr">⌊n/2⌋ / ⌊n/2⌋+1</code></div>
            <div class="s6-formula-card"><div class="s6-stat-k">الارتفاع الأقصى</div><code dir="ltr">h = ⌊lg n⌋</code></div>
          </div>
        </header>

        <div class="s6-erratum" role="note" aria-label="تنبيه خطأ مطبعي موثّق">
          <span class="s6-erratum-icon" aria-hidden="true">⚠</span>
          <div>
            <strong>تنبيه خطأ مطبعي موثّق في الشريحة (Lecture 4, Slide 11 — Verified Erratum):</strong>
            <p style="margin:4px 0 0; font-size:0.9rem;">
              عند حساب الأب للعقدة <span dir="ltr" class="inline-ltr"><code>i = 2</code></span>، كُتب في الشريحة بالخطأ
              <span dir="ltr" class="inline-ltr"><code>Parent(2) = ⌊2/2⌋ = 2</code></span>!
              والصحيح رياضياً هو <span dir="ltr" class="inline-ltr"><code>Parent(2) = ⌊2/2⌋ = 1</code></span> (الجذر).
              تأكد دائماً من تطبيق قاعدة <span dir="ltr" class="inline-ltr"><code>⌊i/2⌋</code></span> في الفهرسة 1-based أو <span dir="ltr" class="inline-ltr"><code>(i-1)//2</code></span> في 0-based.
            </p>
          </div>
        </div>

        <section class="card" id="s6-module-a">
          <div class="figure-head">
            <div>
              <span class="eyebrow" dir="ltr">MODULE A • INTERACTIVE PLAYGROUND</span>
              <h3 class="section-title">استوديو الكومة المتزامن: <span dir="ltr" class="inline-ltr">Binary Tree ↔ Array</span></h3>
            </div>
            <button type="button" id="s6-index-toggle" class="s6-pill">الفهرسة: <span dir="ltr">1-based (CLRS)</span></button>
          </div>

          <div class="s6-toolbar" id="s6-presets" aria-label="أمثلة المحاضرة 4"></div>
          <div class="s6-toolbar" id="s6-modes" aria-label="أوضاع التشغيل"></div>

          <div class="s6-studio-grid">
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="s6-svg-box" id="s6-tree-box"></div>
              <div class="s6-array-strip" id="s6-array-box"></div>
            </div>
            <div style="display:flex; flex-direction:column; gap:10px; justify-content:space-between;">
              <div class="s6-step-msg">
                <div class="s6-step-meta" id="s6-step-counter" dir="ltr">Step 0 / 0</div>
                <div id="s6-step-text">اختر مثالاً واضغط تشغيل أو خطوة للأمام.</div>
                <code id="s6-step-code" dir="ltr" style="font-size:0.78rem; color:#93c5fd;"></code>
              </div>

              <div class="s6-toolbar" style="margin-bottom:0;">
                <button type="button" class="btn btn-secondary" id="s6-prev">السابق</button>
                <button type="button" class="btn btn-primary" id="s6-play">تشغيل</button>
                <button type="button" class="btn btn-secondary" id="s6-next">التالي</button>
                <button type="button" class="btn btn-secondary" id="s6-reset">إعادة</button>
              </div>

              <div class="s6-metrics">
                <div class="s6-stat"><div class="s6-stat-k">heap_size</div><div class="s6-stat-v tabular-nums" id="s6-m-hsize">0</div></div>
                <div class="s6-stat"><div class="s6-stat-k">مقارنات</div><div class="s6-stat-v tabular-nums" id="s6-m-comps">0</div></div>
                <div class="s6-stat"><div class="s6-stat-k">تبديلات (vs 2n)</div><div class="s6-stat-v tabular-nums" id="s6-m-swaps">0</div></div>
                <div class="s6-stat"><div class="s6-stat-k">سقف n lg n</div><div class="s6-stat-v tabular-nums" id="s6-m-nlogn">0</div></div>
              </div>
              <p id="s6-preset-note" class="section-sub" style="margin:0; font-size:0.84rem;"></p>
            </div>
          </div>
        </section>

        <section class="card" id="s6-module-b">
          <div class="figure-head">
            <div>
              <span class="eyebrow" dir="ltr">MODULE B • LECTURE 5 EXERCISE 6.5-9</span>
              <h3 class="section-title">محاكي دمج <span dir="ltr" class="inline-ltr">k</span> قوائم مرتّبة في <span dir="ltr" class="inline-ltr">O(n lg k)</span></h3>
            </div>
            <span class="chip chip-emerald inline-ltr" dir="ltr">Min-Heap Size k = 4</span>
          </div>
          <p class="section-sub">نحتفظ فقط برأس كل قائمة داخل <span dir="ltr" class="inline-ltr">Min-Heap</span> بحجم <span dir="ltr" class="inline-ltr">k=4</span>. في كل خطوة نستخلص الأصغر ثم نُدرج العنصر التالي من نفس القائمة.</p>
          <div class="s6-kway-grid" id="s6-kway-streams"></div>
          <div style="margin-top:12px; display:flex; flex-direction:column; gap:8px;">
            <div class="s6-step-msg" style="background:#0f172a;">
              <div class="s6-step-meta" dir="ltr" id="s6-kw-meta">Step 0</div>
              <div id="s6-kw-msg"></div>
              <div dir="ltr" style="font-family:var(--font-mono); font-size:0.8rem; color:#fcd34d;" id="s6-kw-heap"></div>
            </div>
            <div class="s6-array-strip" id="s6-kw-out" style="justify-content:flex-start;"></div>
            <div class="s6-toolbar" style="margin-bottom:0;">
              <button type="button" class="btn btn-primary" id="s6-kw-next">الخطوة التالية</button>
              <button type="button" class="btn btn-secondary" id="s6-kw-reset">إعادة المحاكي</button>
            </div>
          </div>
        </section>

        <section class="s6-figs-grid" id="s6-figures"></section>
        <div id="s6-wf-slot"></div>
        <div id="s6-mc-slot"></div>
      </div>
    `;

    // Render 3 Source-Cited SVG Figures
    const figs = container.querySelector("#s6-figures");
    window.LabApp.renderFigure(figs, {
      title: "Figure 6.1 — Max-Heap Tree-to-Array Mapping & Height Proof",
      src: "assets/stage6/fig6_1_heap_array_mapping_and_height.svg",
      badge: "Lecture 4*",
      badgeTone: "amber",
      caption: "Figure 6.1 — Max-Heap Tree-to-Array Mapping & Height Proof (Source: Algorithms Lecture 4.pdf, pp. 6–7, 13–15)."
    });
    window.LabApp.renderFigure(figs, {
      title: "Figure 6.2 — MAX-HEAPIFY Worst-Case Bound & In-Place HEAPSORT Execution",
      src: "assets/stage6/fig6_2_maxheapify_and_heapsort.svg",
      badge: "Lecture 4*",
      badgeTone: "amber",
      caption: "Figure 6.2 — MAX-HEAPIFY Worst-Case Bound & In-Place HEAPSORT Execution (Source: Algorithms Lecture 4.pdf, pp. 29–35, 74)."
    });
    window.LabApp.renderFigure(figs, {
      title: "Figure 6.3 — Priority Queue HEAP-INCREASE-KEY Upward Bubble Trace",
      src: "assets/stage6/fig6_3_priority_queue_increase_key.svg",
      badge: "Lecture 4*",
      badgeTone: "amber",
      caption: "Figure 6.3 — Priority Queue HEAP-INCREASE-KEY Upward Bubble Trace (Source: Algorithms Lecture 4.pdf, pp. 80–81)."
    });

    // Working vs. Failing Panel
    window.LabApp.renderWorkingVsFailing(container.querySelector("#s6-wf-slot"), {
      title: "مقارنة: النمط الصحيح مقابل الأخطاء الثلاثة القاتلة في الأكوام",
      subtitle: "نفس الأخطاء الثلاثة قابلة لإعادة الإنتاج فعلياً داخل مختبر Docker في lab/stage6_heaps/broken_demo.py.",
      working: {
        title: "0-Based Indexing + تقليص heap_size + حارس Increase-Key",
        summary: "تحويل صحيح من صيغ CLRS (1-based) إلى Python/JS (0-based)، مع تمرير heap_size متناقص في HEAPSORT والتحقق الصارم قبل رفع المفتاح.",
        code: `def left(i): return 2 * i + 1
def right(i): return 2 * i + 2

def heapsort(a):
    n = len(a)
    build_max_heap(a)
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        max_heapify(a, 0, end)   # <-- shrinks heap_size to end!

def increase_key(a, i, key):
    if key < a[i]:
        raise ValueError("new key is smaller than current key")
    a[i] = key
    while i > 0 and a[(i - 1) // 2] < a[i]:
        p = (i - 1) // 2
        a[i], a[p] = a[p], a[i]
        i = p`,
        metrics: "BUILD-MAX-HEAP: O(n) • HEAPSORT: O(n lg n) time, O(1) space"
      },
      failingList: [
        {
          title: "نسيان تقليص heap_size في HEAPSORT",
          summary: "استدعاء MAX-HEAPIFY(A, 0, n) بدلاً من end يعيد سحب العناصر العظمى المفروزة إلى الجذر ويدمّر الترتيب.",
          code: `for end in range(n - 1, 0, -1):
    a[0], a[end] = a[end], a[0]
    max_heapify(a, 0, n)  # BUG: ignores sorted suffix!`,
          impact: "AssertionError: output is NOT sorted"
        },
        {
          title: "نسخ صيغة 1-Based على مصفوفة 0-Based",
          summary: "عند i = 0 فإن left = 2*0 = 0 (العنصر نفسه!) مما يفسد الروابط بين الأبناء والآباء أو يسبب تكراراً لا نهائياً.",
          code: `def left(i): return 2 * i       # BUG: left(0) == 0!
def right(i): return 2 * i + 1  # BUG: misses index 2!`,
          impact: "RecursionError / Corrupted Heap Links"
        },
        {
          title: "غياب حارس التحقق في HEAP-INCREASE-KEY",
          summary: "تمرير قيمة أصغر من المفتاح الحالي بدون رفع خطأ يخرّب خاصية Max-Heap بصمت لأن الدالة تصعد للأعلى فقط.",
          code: `def bad_increase_key(a, i, key):
    a[i] = key  # BUG: no check if key < a[i]!
    # bubbles UP only -> children now > parent!`,
          impact: "Silent Max-Heap Invariant Corruption"
        }
      ]
    });

    // 3-Question Micro-Check Gate -> Unlocks Stage 7
    window.LabApp.renderMicroCheck(container.querySelector("#s6-mc-slot"), {
      stageId: 6,
      title: "بوابة التحقق السريع — فتح المرحلة 7",
      description: "أجب عن الأسئلة الثلاثة بدقة لاجتياز المرحلة 6 وفتح المرحلة 7.",
      questions: [
        {
          id: "s6_q1",
          prompt: "هل المصفوفة A = [23, 17, 14, 6, 13, 10, 1, 5, 7, 12] (Lecture 4 Task 2) تمثل Max-Heap صالحاً؟",
          options: [
            "نعم، لأن الجذر 23 هو أكبر عنصر في المصفوفة.",
            "لا، لأن A[4] = 6 أصغر من ابنها الأيمن A[9] = 7.",
            "لا، لأن A[2] = 17 أصغر من A[3] = 14.",
            "نعم، لأن جميع الأوراق أصغر من 13."
          ],
          answerIndex: 1,
          explanation: "في الفهرسة 1-based، أبناء A[4]=6 هما A[8]=5 و A[9]=7. بما أن 6 < 7 فقد انكسرت خاصية Max-Heap."
        },
        {
          id: "s6_q2",
          prompt: "لماذا يبدأ BUILD-MAX-HEAP من i = ⌊n/2⌋ نزولاً إلى 1 ويحقق O(n) بدلاً من O(n lg n)؟",
          options: [
            "لأن العناصر ⌊n/2⌋+1..n أوراق بالفعل (ارتفاعها 0)، ومعظم العقد الداخلية قريبة من الأوراق فيتقارب المجموع Σ(n/2^(h+1))·O(h) إلى O(n).",
            "لأن MAX-HEAPIFY يعمل في O(1) دائماً داخل BUILD-MAX-HEAP.",
            "لأن BUILD-MAX-HEAP يتخطى نصف المستويات العلوية تماماً.",
            "لأن المصفوفة تكون مرتبة مسبقاً في أسوأ حالة."
          ],
          answerIndex: 0,
          explanation: "أكثر من نصف العقد أوراق، وعدد العقد عند الارتفاع h لا يتجاوز ⌈n/2^(h+1)⌉، وبمجموع متسلسلة h/2^h = 2 نحصل على O(n)."
        },
        {
          id: "s6_q3",
          prompt: "هل كل مصفوفة مرتبة تصاعدياً تُعدّ تلقائياً Min-Heap صالحاً؟ (Lecture 5 Ex 6.1-5)",
          options: [
            "لا، لأن الأبناء قد يكونون غير متساويين في المستوى نفسه.",
            "نعم، لأن لكل عقدة i يكون فهرس الأب ⌊i/2⌋ < i مما يضمن دائماً A[Parent(i)] ≤ A[i].",
            "فقط إذا كان n قوة للعدد 2.",
            "لا، المصفوفة المرتبة تنازلياً فقط هي Min-Heap."
          ],
          answerIndex: 1,
          explanation: "بما أن الترتيب التصاعدي يحقق A[j] ≤ A[i] لكل j < i، وفهرس الأب أصغر دائماً من فهرس الابن، فشرط Min-Heap متحقق دائماً."
        }
      ]
    });

    // Wire Module A Interactive State
    let curPreset = PRESETS[0];
    let curMode = curPreset.mode;
    let zeroBased = false;
    let steps = [];
    let stepIdx = 0;
    let timer = null;

    const presetsEl = container.querySelector("#s6-presets");
    const modesEl = container.querySelector("#s6-modes");
    const treeBox = container.querySelector("#s6-tree-box");
    const arrBox = container.querySelector("#s6-array-box");
    const counterEl = container.querySelector("#s6-step-counter");
    const textEl = container.querySelector("#s6-step-text");
    const codeEl = container.querySelector("#s6-step-code");
    const noteEl = container.querySelector("#s6-preset-note");
    const mHsize = container.querySelector("#s6-m-hsize");
    const mComps = container.querySelector("#s6-m-comps");
    const mSwaps = container.querySelector("#s6-m-swaps");
    const mNlogn = container.querySelector("#s6-m-nlogn");
    const playBtn = container.querySelector("#s6-play");
    const idxBtn = container.querySelector("#s6-index-toggle");

    function stopPlay() {
      if (timer) { window.clearInterval(timer); timer = null; }
      playBtn.textContent = "تشغيل";
    }

    function renderStep() {
      const s = steps[stepIdx] || steps[0];
      if (!s) return;
      treeBox.innerHTML = renderTreeSvg(s, zeroBased);
      const act = new Set(s.active);
      const swp = new Set(s.swapped);
      const bad = new Set(s.bad);
      arrBox.innerHTML = s.arr.map((v, i) => {
        const cls = ["s6-cell"];
        if (i >= s.heapSize) cls.push("is-sorted");
        else if (bad.has(i)) cls.push("is-bad");
        else if (swp.has(i)) cls.push("is-swap");
        else if (act.has(i)) cls.push("is-active");
        return `<div class="${cls.join(" ")}"><div class="s6-cell-val">${v}</div><div class="s6-cell-idx">[${zeroBased ? i : i + 1}]</div></div>`;
      }).join("");

      const n = s.arr.length;
      const nlogn = Math.round(n * Math.log2(Math.max(2, n)));
      counterEl.textContent = `Step ${stepIdx + 1} / ${steps.length} • ${curMode.toUpperCase()}`;
      textEl.textContent = s.msg;
      codeEl.textContent = s.code;
      mHsize.textContent = String(s.heapSize);
      mComps.textContent = String(s.comps);
      mSwaps.textContent = `${s.swaps} / ${2 * n}`;
      mNlogn.textContent = String(nlogn);
    }

    function rebuild() {
      stopPlay();
      const effectiveMode = curPreset.id === "lec4_task2" && curMode === "validate" ? "validate" : curMode;
      steps = recordTrace(curPreset.arr, effectiveMode, curPreset.target1Based);
      stepIdx = 0;
      noteEl.textContent = curPreset.note;
      presetsEl.querySelectorAll(".s6-pill").forEach((b) => b.classList.toggle("is-active", b.dataset.id === curPreset.id));
      modesEl.querySelectorAll(".s6-pill").forEach((b) => b.classList.toggle("is-active", b.dataset.mode === curMode));
      renderStep();
    }

    PRESETS.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "s6-pill";
      b.dataset.id = p.id;
      b.textContent = p.label;
      b.addEventListener("click", () => { curPreset = p; curMode = p.mode; rebuild(); });
      presetsEl.appendChild(b);
    });

    MODES.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "s6-pill is-mode";
      b.dataset.mode = m.id;
      b.textContent = m.label;
      b.addEventListener("click", () => { curMode = m.id; rebuild(); });
      modesEl.appendChild(b);
    });

    idxBtn.addEventListener("click", () => {
      zeroBased = !zeroBased;
      idxBtn.innerHTML = `الفهرسة: <span dir="ltr">${zeroBased ? "0-based (Python)" : "1-based (CLRS)"}</span>`;
      renderStep();
    });
    container.querySelector("#s6-prev").addEventListener("click", () => { stopPlay(); stepIdx = Math.max(0, stepIdx - 1); renderStep(); });
    container.querySelector("#s6-next").addEventListener("click", () => { stopPlay(); stepIdx = Math.min(steps.length - 1, stepIdx + 1); renderStep(); });
    container.querySelector("#s6-reset").addEventListener("click", () => { stopPlay(); stepIdx = 0; renderStep(); });
    playBtn.addEventListener("click", () => {
      if (timer) { stopPlay(); return; }
      playBtn.textContent = "إيقاف مؤقت";
      timer = window.setInterval(() => {
        if (stepIdx < steps.length - 1) { stepIdx++; renderStep(); }
        else stopPlay();
      }, 650);
    });

    rebuild();

    // Wire Module B k-Way Merge Simulator
    const kwSteps = buildKwayTrace();
    let kwIdx = 0;
    const kwStreamsEl = container.querySelector("#s6-kway-streams");
    const kwMeta = container.querySelector("#s6-kw-meta");
    const kwMsg = container.querySelector("#s6-kw-msg");
    const kwHeap = container.querySelector("#s6-kw-heap");
    const kwOut = container.querySelector("#s6-kw-out");

    function renderKway() {
      const s = kwSteps[kwIdx];
      kwStreamsEl.innerHTML = KWAY_STREAMS.map((st, si) => {
        const ptr = s.ptrs[si];
        const itemsHtml = st.items.map((v, vi) => {
          const cls = vi < ptr ? "s6-tok is-done" : vi === ptr ? "s6-tok is-head" : "s6-tok";
          return `<span class="${cls}">${v}</span>`;
        }).join("");
        return `<div class="s6-stream-box"><div class="s6-stream-title">${esc(st.name)}</div><div class="s6-stream-items">${itemsHtml}</div></div>`;
      }).join("");
      kwMeta.textContent = `Merge Step ${kwIdx} / ${kwSteps.length - 1} • Output length: ${s.out.length} / 16`;
      kwMsg.textContent = s.msg;
      kwHeap.textContent = `Min-Heap (k=${s.heap.length}): [ ${s.heap.map((x) => `${x.val}(S${x.si})`).join(", ")} ]`;
      kwOut.innerHTML = s.out.length
        ? s.out.map((v) => `<span class="s6-tok is-out">${v}</span>`).join("")
        : `<span style="font-size:0.82rem; color:var(--text-muted);">المصفوفة المدمجة فارغة بعد — اضغط "الخطوة التالية"</span>`;
    }

    container.querySelector("#s6-kw-next").addEventListener("click", () => {
      kwIdx = Math.min(kwSteps.length - 1, kwIdx + 1);
      renderKway();
    });
    container.querySelector("#s6-kw-reset").addEventListener("click", () => {
      kwIdx = 0;
      renderKway();
    });
    renderKway();
  }

  window.LabApp.registerStage(6, { mount });
})();
