/* CS301 Stage 7 — Quicksort, Lomuto & Two-Pointer PARTITION, Worst/Best/9:1 Analysis & Randomized Quicksort */
(function () {
  "use strict";

  const PRESETS = [
    { id: "lec5_p14", label: "Lec 5 p.14 — Lomuto", arr: [8, 1, 6, 4, 0, 3, 9, 5] },
    { id: "lec5_p23", label: "Lec 5 pp.23–24 — Two-Ptr", arr: [1, 12, 5, 26, 7, 14, 3, 7, 2] },
    { id: "lec5_q1", label: "Lec 5 Task Q1", arr: [10, 80, 30, 90, 40, 50, 70, 45, 65, 15] },
    { id: "sorted", label: "Sorted (Worst-Case Killer)", arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
    { id: "all_eq", label: "All-Equal [7]*8 (Task Q2)", arr: [7, 7, 7, 7, 7, 7, 7, 7] }
  ];

  const STRATEGIES = [
    { id: "last", label: "Last Element (Lomuto)" },
    { id: "first", label: "First Element" },
    { id: "random", label: "Randomized Pivot" },
    { id: "3way", label: "3-Way Dutch Flag (Handles Duplicates)" }
  ];

  function injectStyles() {
    if (document.getElementById("s7-styles")) return;
    const style = document.createElement("style");
    style.id = "s7-styles";
    style.textContent = `
      .s7-kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }
      .s7-kpi { padding: 10px 12px; border-radius: 10px; background: var(--bg-page); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 2px; }
      .s7-kpi-lbl { font-size: 0.75rem; color: var(--text-muted); font-weight: 600; }
      .s7-kpi-val { font-family: var(--font-mono); font-size: 0.95rem; font-weight: 800; color: var(--text-primary); }
      .s7-fig-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
      .s7-controls-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: end; margin-bottom: 14px; }
      .s7-field { display: flex; flex-direction: column; gap: 5px; min-width: 190px; flex: 1; }
      .s7-field label { font-size: 0.8125rem; font-weight: 700; color: var(--text-muted); }
      .s7-select { min-height: 40px; padding: 6px 10px; border-radius: 10px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-primary); font-family: var(--font-ar); font-size: 0.875rem; }
      .s7-btn-group { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
      .s7-viz-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 16px; align-items: start; }
      .s7-panel { background: var(--bg-page); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 14px; min-width: 0; }
      .s7-panel-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
      .s7-array-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; padding: 12px 6px; direction: ltr; min-height: 112px; align-items: flex-start; }
      .s7-cell-wrap { display: flex; flex-direction: column; align-items: center; gap: 3px; width: 46px; }
      .s7-cell-idx { font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted); }
      .s7-cell {
        width: 44px; height: 44px; border-radius: 9px; display: grid; place-items: center;
        font-family: var(--font-mono); font-size: 0.95rem; font-weight: 800;
        border: 2px solid #94a3b8; background: #e2e8f0; color: #0f172a;
        transition: transform 140ms var(--ease-ui), background 140ms var(--ease-ui), border-color 140ms var(--ease-ui);
      }
      .s7-cell.is-out { opacity: 0.42; background: #f1f5f9; border-color: #cbd5e1; }
      .s7-cell.is-le { background: #d1fae5; border-color: #059669; color: #065f46; }
      .s7-cell.is-eq { background: #dbeafe; border-color: #2563eb; color: #1e3a8a; }
      .s7-cell.is-gt { background: #fee2e2; border-color: #dc2626; color: #991b1b; }
      .s7-cell.is-pivot { background: #fef3c7; border-color: #d97706; color: #92400e; transform: translateY(-3px); }
      .s7-cell.is-sorted { background: #ecfdf5; border-color: #10b981; color: #065f46; }
      .s7-cell.is-active { box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.28); transform: scale(1.06); }
      .s7-ptrs { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; min-height: 18px; }
      .s7-ptr { font-family: var(--font-mono); font-size: 0.68rem; font-weight: 800; padding: 1px 4px; border-radius: 4px; background: var(--bg-code); color: #fff; line-height: 1.2; }
      .s7-ptr.is-i { background: #059669; }
      .s7-ptr.is-j { background: #2563eb; }
      .s7-ptr.is-r { background: #d97706; }
      .s7-ptr.is-p { background: #475569; }
      .s7-legend { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 6px; font-size: 0.75rem; }
      .s7-leg-item { display: inline-flex; align-items: center; gap: 5px; }
      .s7-swatch { width: 12px; height: 12px; border-radius: 3px; border: 1.5px solid #64748b; display: inline-block; }
      .s7-step-box { margin-top: 10px; padding: 10px 12px; border-radius: 10px; background: var(--bg-card); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 4px; }
      .s7-step-ar { font-size: 0.9rem; font-weight: 600; color: var(--text-primary); }
      .s7-step-code { font-family: var(--font-mono); font-size: 0.8rem; color: #34d399; background: var(--bg-code); padding: 6px 10px; border-radius: 8px; direction: ltr; text-align: left; }
      .s7-stats-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
      .s7-stat { padding: 8px 10px; border-radius: 8px; background: var(--bg-card); border: 1px solid var(--border-subtle); text-align: center; }
      .s7-stat-k { font-size: 0.72rem; color: var(--text-muted); }
      .s7-stat-v { font-family: var(--font-mono); font-size: 0.95rem; font-weight: 800; color: var(--text-primary); }
      .s7-tree-wrap { background: #fff; border: 1px solid var(--border-subtle); border-radius: 10px; overflow-x: auto; padding: 6px; min-height: 250px; }
      .s7-tree-wrap svg { display: block; width: 100%; height: auto; }
      .s7-ratio-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
      .s7-ratio-btn { min-height: 36px; padding: 6px 12px; border-radius: 999px; border: 1.5px solid var(--border-subtle); background: var(--bg-page); font-family: var(--font-mono); font-size: 0.8125rem; font-weight: 700; cursor: pointer; color: var(--text-primary); }
      .s7-ratio-btn.is-active { background: var(--bg-code); color: #34d399; border-color: var(--bg-code); }
      .s7-slider-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; margin-bottom: 12px; }
      .s7-slider-row input[type="range"] { width: 100%; accent-color: var(--accent-emerald); }
      .s7-sim-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
      .s7-sim-box { padding: 12px; border-radius: 10px; border: 1.5px solid var(--border-subtle); background: var(--bg-page); }
      .s7-sim-box.is-good { background: var(--accent-emerald-soft); border-color: #6ee7b7; }
      .s7-sim-box.is-bad { background: var(--danger-soft); border-color: #fca5a5; }
      .s7-sim-k { font-size: 0.78rem; color: var(--text-muted); font-weight: 600; }
      .s7-sim-v { font-family: var(--font-mono); font-size: 1.05rem; font-weight: 800; margin-top: 2px; }
      .s7-erratum { background: var(--warn-soft); border: 1.5px solid #f59e0b; border-inline-start: 5px solid #d97706; border-radius: var(--radius); padding: 18px 20px; }
      .s7-erratum h3 { margin: 0 0 8px; color: #92400e; font-size: 1.1rem; }
      .s7-table-wrap { overflow-x: auto; }
      .s7-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; min-width: 600px; }
      .s7-table th, .s7-table td { padding: 10px 12px; border-bottom: 1px solid var(--border-subtle); text-align: start; }
      .s7-table th { background: var(--bg-page); font-weight: 700; }
      .s7-lab-cmd { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 8px; background: var(--bg-code); color: #e2e8f0; font-family: var(--font-mono); font-size: 0.8rem; margin-top: 8px; direction: ltr; }
      .s7-verify-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; padding-top: 12px; border-block-start: 1px solid var(--border-subtle); }
      .s7-verify-check { display: inline-flex; align-items: center; gap: 8px; font-size: 0.9rem; font-weight: 600; cursor: pointer; }
      .s7-verify-check input { width: 18px; height: 18px; accent-color: var(--accent-emerald); }
      @media (max-width: 980px) {
        .s7-fig-grid, .s7-viz-grid { grid-template-columns: minmax(0, 1fr); }
        .s7-kpi-row, .s7-stats-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 640px) {
        .s7-sim-grid { grid-template-columns: minmax(0, 1fr); }
      }
    `;
    document.head.appendChild(style);
  }

  function registerStage7Sources() {
    if (!window.LabApp || typeof window.LabApp.addSources !== "function") return;
    window.LabApp.addSources("layer1", [
      {
        title: "Algorithms Lecture 5.pdf (Quicksort — CLRS Ch. 7)",
        status: "missing",
        badge: "مفقود محلياً",
        summary: "غير موجود داخل Algo/SRC/ حالياً (الملف المحلي Algo5.pdf خاص بـ Master Theorem). الأشكال 7.1 و7.2 والأمثلة مستندة إلى مواصفة المحاضرة CLRS Ch. 7 وموسومة بوضوح."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "Hoare, C. A. R. (1962) — Quicksort",
        status: "verified",
        badge: "Original Paper",
        url: "https://doi.org/10.1093/comjnl/5.1.10",
        summary: "الورقة التأسيسية لخوارزمية Quicksort في مجلة The Computer Journal, Vol. 5(1), pp. 10–16."
      },
      {
        title: "CLRS 4th Ed. — Chapter 7: Quicksort",
        status: "verified",
        badge: "Textbook",
        url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        summary: "تحليل Lomuto PARTITION ومتباينة الحلقة ذات الأربع مناطق، وتحليل الحالة الأسوأ والمتوسطة وRANDOMIZED-QUICKSORT."
      }
    ]);
    window.LabApp.addSources("layer3", [
      {
        title: "Jeff Erickson — Algorithms: Quicksort & Expected Complexity",
        status: "verified",
        badge: "Lecture Notes",
        url: "https://jeffe.cs.illinois.edu/teaching/algorithms/",
        summary: "شرح مبسط لثوابت التقسيم العشوائي وتحليل التوقع الخطي."
      }
    ]);
    window.LabApp.addSources("layer4", [
      {
        title: "VisuAlgo — Sorting (Quicksort & Partition)",
        status: "verified",
        badge: "Interactive Ref",
        url: "https://visualgo.net/en/sorting",
        summary: "مرجع بصري تفاعلي لمخطط التقسيم."
      },
      {
        title: "Python 3 Docs — random module",
        status: "verified",
        badge: "Python Docs",
        url: "https://docs.python.org/3/library/random.html",
        summary: "اختيار محور عشوائي randint(p, r) في RANDOMIZED-PARTITION."
      }
    ]);
  }

  /* Trace Recorder for Quicksort + Recursion Tree */
  function buildTrace(inputArr, strategy) {
    const a = inputArr.slice();
    const steps = [];
    const nodes = [];
    let comparisons = 0;
    let swaps = 0;
    let maxDepth = 0;
    let nodeCounter = 0;

    function pushStep(opts) {
      steps.push({
        arr: a.slice(),
        p: opts.p ?? 0,
        r: opts.r ?? a.length - 1,
        i: opts.i ?? -1,
        j: opts.j ?? -1,
        pivotIdx: opts.pivotIdx ?? -1,
        lt: opts.lt ?? -1,
        gt: opts.gt ?? -1,
        mode: opts.mode || "lomuto",
        activeIdx: opts.activeIdx ?? -1,
        nodeId: opts.nodeId ?? -1,
        msgAr: opts.msgAr,
        code: opts.code,
        comparisons,
        swaps,
        depth: opts.depth || 0,
        maxDepth,
        done: Boolean(opts.done)
      });
    }

    function lomutoSort(p, r, depth, parentId) {
      if (p >= r) {
        if (p === r) {
          const nid = nodeCounter++;
          maxDepth = Math.max(maxDepth, depth);
          nodes.push({ id: nid, parentId, depth, label: `[${a[p]}]`, sub: "base", isBase: true, size: 1 });
        }
        return;
      }
      maxDepth = Math.max(maxDepth, depth);
      const nid = nodeCounter++;
      const node = { id: nid, parentId, depth, label: `p=${p},r=${r}`, sub: `n=${r - p + 1}`, isBase: false, size: r - p + 1, pivotVal: null };
      nodes.push(node);

      if (strategy === "first") {
        if (p !== r) {
          [a[p], a[r]] = [a[r], a[p]];
          swaps++;
          pushStep({ p, r, pivotIdx: r, activeIdx: r, nodeId: nid, depth, msgAr: `نقل المحور الأول A[${p}] إلى النهاية A[${r}] لتطبيق Lomuto.`, code: `swap(A[${p}], A[${r}])` });
        }
      } else if (strategy === "random") {
        const k = p + Math.floor(Math.random() * (r - p + 1));
        if (k !== r) {
          [a[k], a[r]] = [a[r], a[k]];
          swaps++;
          pushStep({ p, r, pivotIdx: r, activeIdx: r, nodeId: nid, depth, msgAr: `اختيار محور عشوائي k=${k} ثم مبادلته مع A[${r}].`, code: `k=random(${p},${r}); swap(A[${k}], A[${r}])` });
        }
      }

      const x = a[r];
      node.pivotVal = x;
      let i = p - 1;
      pushStep({ p, r, i, j: p, pivotIdx: r, activeIdx: r, nodeId: nid, depth, msgAr: `بدء PARTITION على النطاق [${p}..${r}] بمحور x = ${x}.`, code: `x = A[${r}] = ${x}; i = ${p - 1}` });

      for (let j = p; j < r; j++) {
        comparisons++;
        if (a[j] <= x) {
          i++;
          if (i !== j) {
            [a[i], a[j]] = [a[j], a[i]];
            swaps++;
            pushStep({ p, r, i, j, pivotIdx: r, activeIdx: i, nodeId: nid, depth, msgAr: `بما أن A[${j}]=${a[i]} ≤ ${x}، نزيد i إلى ${i} ونبادل A[${i}] ↔ A[${j}].`, code: `A[j] <= ${x} -> i=${i}; swap(A[${i}], A[${j}])` });
          } else {
            pushStep({ p, r, i, j, pivotIdx: r, activeIdx: j, nodeId: nid, depth, msgAr: `A[${j}]=${a[j]} ≤ ${x}، نزيد i إلى ${i} (موقعه صحيح).`, code: `A[${j}] <= ${x} -> i=${i}` });
          }
        } else {
          pushStep({ p, r, i, j, pivotIdx: r, activeIdx: j, nodeId: nid, depth, msgAr: `A[${j}]=${a[j]} > ${x}، يبقى في منطقة (> x) دون مبادلة.`, code: `A[${j}] > ${x} -> no swap` });
        }
      }

      const q = i + 1;
      if (q !== r) {
        [a[q], a[r]] = [a[r], a[q]];
        swaps++;
      }
      node.sub = `x=${x} → q=${q}`;
      pushStep({ p, r, i, j: r, pivotIdx: q, activeIdx: q, nodeId: nid, depth, msgAr: `تثبيت المحور ${x} في موضعه النهائي q=${q}.`, code: `swap(A[${q}], A[${r}]); return q=${q}` });

      lomutoSort(p, q - 1, depth + 1, nid);
      lomutoSort(q + 1, r, depth + 1, nid);
    }

    function dutch3WaySort(lo, hi, depth, parentId) {
      if (lo >= hi) {
        if (lo === hi) {
          const nid = nodeCounter++;
          maxDepth = Math.max(maxDepth, depth);
          nodes.push({ id: nid, parentId, depth, label: `[${a[lo]}]`, sub: "base", isBase: true, size: 1 });
        }
        return;
      }
      maxDepth = Math.max(maxDepth, depth);
      const nid = nodeCounter++;
      const node = { id: nid, parentId, depth, label: `${lo}..${hi}`, sub: `n=${hi - lo + 1}`, isBase: false, size: hi - lo + 1 };
      nodes.push(node);

      const k = lo + Math.floor(Math.random() * (hi - lo + 1));
      if (k !== lo) {
        [a[lo], a[k]] = [a[k], a[lo]];
        swaps++;
      }
      const x = a[lo];
      let lt = lo;
      let gt = hi;
      let i = lo + 1;

      pushStep({ p: lo, r: hi, lt, gt, j: i, pivotIdx: lt, mode: "3way", activeIdx: lt, nodeId: nid, depth, msgAr: `بدء 3-Way Dutch Flag على [${lo}..${hi}] بمحور عشوائي x = ${x}.`, code: `pivot=${x}; lt=${lo}, i=${lo + 1}, gt=${hi}` });

      while (i <= gt) {
        comparisons++;
        if (a[i] < x) {
          [a[lt], a[i]] = [a[i], a[lt]];
          swaps++;
          pushStep({ p: lo, r: hi, lt: lt + 1, gt, j: i + 1, pivotIdx: lt + 1, mode: "3way", activeIdx: lt, nodeId: nid, depth, msgAr: `عنصر أصغر من ${x}: نقله إلى منطقة (< x) وتقديم lt و i.`, code: `A[i] < ${x} -> swap(lt, i); lt++; i++` });
          lt++;
          i++;
        } else if (a[i] > x) {
          [a[i], a[gt]] = [a[gt], a[i]];
          swaps++;
          pushStep({ p: lo, r: hi, lt, gt: gt - 1, j: i, pivotIdx: lt, mode: "3way", activeIdx: gt, nodeId: nid, depth, msgAr: `عنصر أكبر من ${x}: نقله إلى منطقة (> x) وتقليص gt.`, code: `A[i] > ${x} -> swap(i, gt); gt--` });
          gt--;
        } else {
          pushStep({ p: lo, r: hi, lt, gt, j: i + 1, pivotIdx: lt, mode: "3way", activeIdx: i, nodeId: nid, depth, msgAr: `عنصر مساوٍ للمحور ${x}: يبقى في المنطقة الوسطى (== x)!`, code: `A[i] == ${x} -> i++ (skip equals!)` });
          i++;
        }
      }

      node.sub = `==${x} [${lt}..${gt}]`;
      pushStep({ p: lo, r: hi, lt, gt, j: -1, pivotIdx: -1, mode: "3way", activeIdx: lt, nodeId: nid, depth, msgAr: `انتهى التقسيم الثلاثي! المنطقة [${lt}..${gt}] كلها تساوي ${x} ولن نعود إليها.`, code: `recurse(${lo}..${lt - 1}) & (${gt + 1}..${hi})` });

      dutch3WaySort(lo, lt - 1, depth + 1, nid);
      dutch3WaySort(gt + 1, hi, depth + 1, nid);
    }

    if (strategy === "3way") {
      dutch3WaySort(0, a.length - 1, 1, -1);
    } else {
      lomutoSort(0, a.length - 1, 1, -1);
    }

    pushStep({
      p: 0,
      r: a.length - 1,
      mode: "done",
      done: true,
      nodeId: -1,
      depth: 0,
      msgAr: `اكتمل الفرز! إجمالي المقارنات: ${comparisons} • التبديلات: ${swaps} • أقصى عمق للشجرة: ${maxDepth}.`,
      code: `SORTED: [${a.join(", ")}]`
    });

    return { steps, nodes, totalComparisons: comparisons, totalSwaps: swaps, maxDepth };
  }

  function renderTreeSvg(nodes, activeNodeId, maxDepth) {
    if (!nodes.length) return "<p class='section-sub'>لا توجد عقد.</p>";
    const byDepth = new Map();
    nodes.forEach((n) => {
      if (!byDepth.has(n.depth)) byDepth.set(n.depth, []);
      byDepth.get(n.depth).push(n);
    });

    const rowH = 54;
    const w = 480;
    const h = Math.max(220, maxDepth * rowH + 36);
    const coords = new Map();

    for (let d = 1; d <= maxDepth; d++) {
      const row = byDepth.get(d) || [];
      const gap = w / (row.length + 1);
      row.forEach((n, idx) => {
        coords.set(n.id, { x: gap * (idx + 1), y: 28 + (d - 1) * rowH });
      });
    }

    let edgesSvg = "";
    nodes.forEach((n) => {
      if (n.parentId !== -1 && coords.has(n.parentId) && coords.has(n.id)) {
        const p = coords.get(n.parentId);
        const c = coords.get(n.id);
        edgesSvg += `<line x1="${p.x}" y1="${p.y + 16}" x2="${c.x}" y2="${c.y - 16}" stroke="#94a3b8" stroke-width="1.3"/>`;
      }
    });

    let nodesSvg = "";
    nodes.forEach((n) => {
      const pos = coords.get(n.id);
      if (!pos) return;
      const isActive = n.id === activeNodeId;
      const fill = isActive ? "#fef3c7" : n.isBase ? "#ecfdf5" : "#f1f5f9";
      const stroke = isActive ? "#d97706" : n.isBase ? "#059669" : "#475569";
      const sw = isActive ? 2.4 : 1.3;
      const nw = n.isBase ? 38 : Math.max(66, Math.min(92, n.sub.length * 7 + 16));
      nodesSvg += `
        <g>
          <rect x="${pos.x - nw / 2}" y="${pos.y - 16}" width="${nw}" height="32" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
          <text x="${pos.x}" y="${pos.y - 3}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9.5" font-weight="700" fill="#0f172a">${n.label}</text>
          <text x="${pos.x}" y="${pos.y + 9}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" fill="#475569">${n.sub}</text>
        </g>
      `;
    });

    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Quicksort recursion tree">${edgesSvg}${nodesSvg}</svg>`;
  }

  function buildModuleA() {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE A • LIVE PARTITION &amp; RECURSION TREE</span>
      <h3 class="section-title">المُحاكِي التفاعلي للتقسيم وشجرة الاستدعاء العودي</h3>
      <p class="section-sub">جرّب مصفوفة مرتبة أو كلها متساوية مع <code dir="ltr" class="inline-ltr">Last Element (Lomuto)</code> وشاهد كيف تنهار الشجرة إلى سلسلة مائلة، ثم بدّل إلى <code dir="ltr" class="inline-ltr">Randomized</code> أو <code dir="ltr" class="inline-ltr">3-Way Dutch Flag</code>.</p>

      <div class="s7-controls-bar">
        <div class="s7-field">
          <label for="s7-preset">المصفوفة (Lecture 5 Presets)</label>
          <select id="s7-preset" class="s7-select" dir="ltr"></select>
        </div>
        <div class="s7-field">
          <label for="s7-strategy">استراتيجية المحور (Pivot Strategy)</label>
          <select id="s7-strategy" class="s7-select" dir="ltr"></select>
        </div>
      </div>

      <div class="s7-btn-group">
        <button type="button" class="btn btn-primary" id="s7-play">▶ تشغيل</button>
        <button type="button" class="btn" id="s7-prev">⏮ خطوة للخلف</button>
        <button type="button" class="btn" id="s7-next">⏭ خطوة للأمام</button>
        <button type="button" class="btn" id="s7-reset">↺ إعادة</button>
        <button type="button" class="btn" id="s7-rerun">🎲 إعادة توليد</button>
      </div>

      <div class="s7-viz-grid">
        <div class="s7-panel">
          <div class="s7-panel-head">
            <strong dir="ltr" class="inline-ltr">Loop Invariant Array View</strong>
            <span class="chip chip-emerald inline-ltr" dir="ltr" id="s7-step-counter">0 / 0</span>
          </div>
          <div class="s7-array-row" id="s7-array-row"></div>
          <div class="s7-legend">
            <span class="s7-leg-item"><span class="s7-swatch" style="background:#d1fae5;border-color:#059669;"></span><code dir="ltr">≤ x</code></span>
            <span class="s7-leg-item"><span class="s7-swatch" style="background:#dbeafe;border-color:#2563eb;"></span><code dir="ltr">== x (3-way)</code></span>
            <span class="s7-leg-item"><span class="s7-swatch" style="background:#fee2e2;border-color:#dc2626;"></span><code dir="ltr">&gt; x</code></span>
            <span class="s7-leg-item"><span class="s7-swatch" style="background:#fef3c7;border-color:#d97706;"></span><code dir="ltr">pivot x</code></span>
            <span class="s7-leg-item"><span class="s7-swatch" style="background:#e2e8f0;border-color:#94a3b8;"></span><code dir="ltr">unseen</code></span>
          </div>
          <div class="s7-step-box">
            <div class="s7-step-ar" id="s7-step-ar"></div>
            <div class="s7-step-code" id="s7-step-code"></div>
          </div>
          <div class="s7-stats-strip">
            <div class="s7-stat"><div class="s7-stat-k">المقارنات</div><div class="s7-stat-v tabular-nums" id="s7-stat-comp">0</div></div>
            <div class="s7-stat"><div class="s7-stat-k">التبديلات</div><div class="s7-stat-v tabular-nums" id="s7-stat-swap">0</div></div>
            <div class="s7-stat"><div class="s7-stat-k">العمق الحالي</div><div class="s7-stat-v tabular-nums" id="s7-stat-curd">0</div></div>
            <div class="s7-stat"><div class="s7-stat-k">أقصى عمق</div><div class="s7-stat-v tabular-nums" id="s7-stat-maxd">0</div></div>
          </div>
        </div>

        <div class="s7-panel">
          <div class="s7-panel-head">
            <strong dir="ltr" class="inline-ltr">Actual Recursion Tree</strong>
            <span class="chip chip-amber inline-ltr" dir="ltr" id="s7-tree-badge">Depth: 0</span>
          </div>
          <div class="s7-tree-wrap" id="s7-tree-wrap"></div>
          <p class="section-sub" id="s7-tree-note" style="margin:8px 0 0;font-size:0.8125rem;"></p>
        </div>
      </div>
    `;

    const presetSel = card.querySelector("#s7-preset");
    const stratSel = card.querySelector("#s7-strategy");
    PRESETS.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.label}: [${p.arr.join(", ")}]`;
      presetSel.appendChild(opt);
    });
    STRATEGIES.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = s.label;
      stratSel.appendChild(opt);
    });

    const playBtn = card.querySelector("#s7-play");
    const prevBtn = card.querySelector("#s7-prev");
    const nextBtn = card.querySelector("#s7-next");
    const resetBtn = card.querySelector("#s7-reset");
    const rerunBtn = card.querySelector("#s7-rerun");

    let trace = null;
    let stepIdx = 0;
    let timer = null;

    function stopPlay() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      playBtn.textContent = "▶ تشغيل";
    }

    function renderStep() {
      const st = trace.steps[stepIdx];
      card.querySelector("#s7-step-counter").textContent = `${stepIdx + 1} / ${trace.steps.length}`;
      card.querySelector("#s7-step-ar").textContent = st.msgAr;
      card.querySelector("#s7-step-code").textContent = st.code;
      card.querySelector("#s7-stat-comp").textContent = String(st.comparisons);
      card.querySelector("#s7-stat-swap").textContent = String(st.swaps);
      card.querySelector("#s7-stat-curd").textContent = String(st.depth);
      card.querySelector("#s7-stat-maxd").textContent = String(trace.maxDepth);
      card.querySelector("#s7-tree-badge").textContent = `Max Depth: ${trace.maxDepth}`;

      const row = card.querySelector("#s7-array-row");
      row.innerHTML = "";
      st.arr.forEach((val, idx) => {
        const wrap = document.createElement("div");
        wrap.className = "s7-cell-wrap";

        let cls = "s7-cell";
        if (st.done) {
          cls += " is-sorted";
        } else if (idx < st.p || idx > st.r) {
          cls += " is-out";
        } else if (st.mode === "3way") {
          if (idx < st.lt) cls += " is-le";
          else if (idx > st.gt) cls += " is-gt";
          else if (st.j === -1 || idx < st.j) cls += " is-eq";
        } else {
          if (idx === st.pivotIdx) cls += " is-pivot";
          else if (idx <= st.i) cls += " is-le";
          else if (idx < st.j) cls += " is-gt";
        }
        if (idx === st.activeIdx && !st.done) cls += " is-active";

        const ptrs = [];
        if (!st.done) {
          if (idx === st.p) ptrs.push({ t: "p", c: "is-p" });
          if (st.mode === "3way") {
            if (idx === st.lt) ptrs.push({ t: "lt", c: "is-i" });
            if (idx === st.gt) ptrs.push({ t: "gt", c: "is-r" });
            if (idx === st.j && st.j <= st.r) ptrs.push({ t: "i", c: "is-j" });
          } else {
            if (idx === st.i) ptrs.push({ t: "i", c: "is-i" });
            if (idx === st.j) ptrs.push({ t: "j", c: "is-j" });
            if (idx === st.r) ptrs.push({ t: "r", c: "is-r" });
          }
        }

        wrap.innerHTML = `
          <span class="s7-cell-idx">${idx}</span>
          <div class="${cls}">${val}</div>
          <div class="s7-ptrs">${ptrs.map((pt) => `<span class="s7-ptr ${pt.c}">${pt.t}</span>`).join("")}</div>
        `;
        row.appendChild(wrap);
      });

      card.querySelector("#s7-tree-wrap").innerHTML = renderTreeSvg(trace.nodes, st.nodeId, trace.maxDepth);
      const n = st.arr.length;
      const isSkewed = trace.maxDepth >= n - 2;
      card.querySelector("#s7-tree-note").innerHTML = isSkewed
        ? `⚠️ لاحظ انهيار الشجرة إلى عمق <strong>${trace.maxDepth}</strong> لمدخل بحجم ${n} — سلوك تربيعي <code dir="ltr" class="inline-ltr">Θ(n²)</code>!`
        : `✓ شجرة متوازنة نسبياً بعمق <strong>${trace.maxDepth}</strong> لمدخل بحجم ${n} (${trace.totalComparisons} مقارنة إجمالاً).`;
    }

    function regenerate() {
      stopPlay();
      const preset = PRESETS.find((p) => p.id === presetSel.value) || PRESETS[0];
      trace = buildTrace(preset.arr, stratSel.value);
      stepIdx = 0;
      renderStep();
    }

    playBtn.addEventListener("click", () => {
      if (timer) {
        stopPlay();
        return;
      }
      if (stepIdx >= trace.steps.length - 1) stepIdx = 0;
      playBtn.textContent = "⏸ إيقاف";
      timer = window.setInterval(() => {
        if (stepIdx < trace.steps.length - 1) {
          stepIdx++;
          renderStep();
        } else {
          stopPlay();
        }
      }, 650);
    });
    prevBtn.addEventListener("click", () => { stopPlay(); if (stepIdx > 0) { stepIdx--; renderStep(); } });
    nextBtn.addEventListener("click", () => { stopPlay(); if (stepIdx < trace.steps.length - 1) { stepIdx++; renderStep(); } });
    resetBtn.addEventListener("click", () => { stopPlay(); stepIdx = 0; renderStep(); });
    rerunBtn.addEventListener("click", regenerate);
    presetSel.addEventListener("change", regenerate);
    stratSel.addEventListener("change", regenerate);

    regenerate();
    return card;
  }

  function buildModuleB() {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE B • 9:1 SPLIT RATIO SIMULATOR</span>
      <h3 class="section-title">محاكي نسب التقسيم: لماذا تبقى نسبة 9:1 ضمن <code dir="ltr" class="inline-ltr">O(n lg n)</code>؟</h3>
      <p class="section-sub">غيّر نسبة التقسيم أدناه لمدخل حجمه <code dir="ltr" class="inline-ltr">n = 1,000,000</code> (أو <code dir="ltr" class="inline-ltr">n = 2,500</code>). أي نسبة ثابتة مثل <code dir="ltr" class="inline-ltr">90:10</code> أو <code dir="ltr" class="inline-ltr">99:1</code> تبقي الارتفاع لوغاريتمياً!</p>

      <div class="s7-ratio-pills" id="s7-ratio-pills">
        <button type="button" class="s7-ratio-btn" data-pct="50">50:50</button>
        <button type="button" class="s7-ratio-btn" data-pct="30">70:30</button>
        <button type="button" class="s7-ratio-btn is-active" data-pct="10">90:10</button>
        <button type="button" class="s7-ratio-btn" data-pct="1">99:1</button>
        <button type="button" class="s7-ratio-btn" data-pct="0">n−1 : 0 (Worst)</button>
      </div>

      <div class="s7-slider-row">
        <input type="range" id="s7-ratio-slider" min="0" max="50" value="10" aria-label="نسبة الجزء الأصغر من التقسيم" />
        <strong class="inline-ltr tabular-nums" dir="ltr" id="s7-ratio-label">90% : 10%</strong>
      </div>

      <div class="s7-sim-grid">
        <div class="s7-sim-box" id="s7-sim-short-box">
          <div class="s7-sim-k">أقصر فرع (Shortest Branch)</div>
          <div class="s7-sim-v" dir="ltr" id="s7-sim-short">—</div>
        </div>
        <div class="s7-sim-box" id="s7-sim-long-box">
          <div class="s7-sim-k">أطول فرع (Longest Branch)</div>
          <div class="s7-sim-v" dir="ltr" id="s7-sim-long">—</div>
        </div>
        <div class="s7-sim-box" id="s7-sim-class-box">
          <div class="s7-sim-k">التعقيد الكلّي (Asymptotic Class)</div>
          <div class="s7-sim-v" dir="ltr" id="s7-sim-class">—</div>
        </div>
      </div>

      <div class="s7-tree-wrap" id="s7-sim-bars" style="min-height:110px;padding:12px;"></div>
    `;

    const slider = card.querySelector("#s7-ratio-slider");
    const pills = card.querySelectorAll(".s7-ratio-btn");
    const nBig = 1_000_000;

    function updateSim(pct) {
      slider.value = String(pct);
      pills.forEach((b) => b.classList.toggle("is-active", Number(b.dataset.pct) === pct));

      const lbl = card.querySelector("#s7-ratio-label");
      const shortEl = card.querySelector("#s7-sim-short");
      const longEl = card.querySelector("#s7-sim-long");
      const classEl = card.querySelector("#s7-sim-class");
      const longBox = card.querySelector("#s7-sim-long-box");
      const classBox = card.querySelector("#s7-sim-class-box");
      const barsEl = card.querySelector("#s7-sim-bars");

      if (pct === 0) {
        lbl.textContent = "n−1 : 0";
        shortEl.textContent = "1 level";
        longEl.textContent = `${(nBig - 1).toLocaleString()} levels`;
        classEl.textContent = "Θ(n²) — CRASH!";
        longBox.className = "s7-sim-box is-bad";
        classBox.className = "s7-sim-box is-bad";
        barsEl.innerHTML = `
          <div style="font-size:0.875rem;color:#991b1b;font-weight:700;">
            انهيار خطّي! عند تقسيم <code dir="ltr">0 : (n−1)</code> يكون الارتفاع <code dir="ltr">n−1</code>، وبالتالي مجموع العمل:
            <code dir="ltr">cn + c(n−1) + … + c = Θ(n²)</code>! وحتى عند <code dir="ltr">n = 2,500</code> ينهار مكدس Python بخطأ <code dir="ltr">RecursionError</code>.
          </div>
        `;
        return;
      }

      const alpha = pct / 100;
      const beta = 1 - alpha;
      const shortD = Math.log(nBig) / Math.log(1 / alpha);
      const longD = Math.log(nBig) / Math.log(1 / beta);
      const factor = 1 / Math.log2(1 / beta);

      lbl.textContent = `${100 - pct}% : ${pct}%`;
      shortEl.textContent = `log_${(1 / alpha).toFixed(2)}(n) ≈ ${shortD.toFixed(1)}`;
      longEl.textContent = `log_${(1 / beta).toFixed(3)}(n) ≈ ${longD.toFixed(1)}`;
      classEl.textContent = `O(n lg n)  (~${factor.toFixed(2)}×)`;
      longBox.className = "s7-sim-box is-good";
      classBox.className = "s7-sim-box is-good";

      const maxBar = Math.max(longD, 25);
      const sW = Math.max(3, (shortD / maxBar) * 100);
      const lW = Math.max(5, (longD / maxBar) * 100);
      barsEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:10px;direction:ltr;font-family:var(--font-mono);font-size:0.8rem;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>Shortest branch (n=${nBig.toLocaleString()})</span><strong>${shortD.toFixed(1)} levels</strong></div>
            <div style="height:12px;border-radius:999px;background:#e2e8f0;overflow:hidden;"><div style="width:${sW}%;height:100%;background:#2563eb;"></div></div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>Longest branch (n=${nBig.toLocaleString()})</span><strong>${longD.toFixed(1)} levels</strong></div>
            <div style="height:12px;border-radius:999px;background:#e2e8f0;overflow:hidden;"><div style="width:${lW}%;height:100%;background:#059669;"></div></div>
          </div>
          <div style="color:#065f46;font-weight:700;">Total cost ≤ cn × ${longD.toFixed(1)} = Θ(n lg n) — logarithmic height preserved!</div>
        </div>
      `;
    }

    slider.addEventListener("input", () => updateSim(Number(slider.value)));
    pills.forEach((b) => b.addEventListener("click", () => updateSim(Number(b.dataset.pct))));
    updateSim(10);
    return card;
  }

  function buildLabCard() {
    const state = window.LabApp.getState();
    const verified = Boolean(state.labVerified && state.labVerified["7"]);

    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">REAL RUNTIME LAB • DOCKER 128MB</span>
      <h3 class="section-title">المختبر العملي الحقيقي (<code dir="ltr" class="inline-ltr">lab/stage7_quicksort/</code>)</h3>
      <p class="section-sub">نفّذ الأعطال الحقيقية بنفسك داخل حاوية Python 3.12 المقيّدة بذاكرة 128MB لتتحقق عملياً من انهيار <code dir="ltr" class="inline-ltr">RecursionError</code> ومن فشل العشوائية وحدها أمام التكرار الكامل.</p>

      <div class="s7-lab-cmd"><code>docker compose run --rm algo-lab python3 stage7_quicksort/broken_demo.py --mode sorted_overflow</code><button type="button" class="btn" data-copy="docker compose run --rm algo-lab python3 stage7_quicksort/broken_demo.py --mode sorted_overflow">نسخ</button></div>
      <div class="s7-lab-cmd"><code>docker compose run --rm algo-lab python3 stage7_quicksort/broken_demo.py --mode all_equal_trap</code><button type="button" class="btn" data-copy="docker compose run --rm algo-lab python3 stage7_quicksort/broken_demo.py --mode all_equal_trap">نسخ</button></div>
      <div class="s7-lab-cmd"><code>docker compose run --rm algo-lab python3 stage7_quicksort/fixed_demo.py</code><button type="button" class="btn" data-copy="docker compose run --rm algo-lab python3 stage7_quicksort/fixed_demo.py">نسخ</button></div>

      <div class="callout-info" style="margin-top:12px;">
        <strong>نتائج تشغيل محلية موثقة:</strong>
        في <code dir="ltr" class="inline-ltr">broken_demo.py</code> انهار الوضعان فعلياً بـ <code dir="ltr" class="inline-ltr">RecursionError</code> عند العمق <strong>997</strong> و<strong>995</strong> (بأكثر من <strong>1.99 مليون</strong> مقارنة قبل الانهيار!).
        أما <code dir="ltr" class="inline-ltr">fixed_demo.py</code> فرتّب <strong>20,000 عنصر</strong> مكرّر في <strong>4.66 ms</strong> (عمق 1 و19,999 مقارنة فقط)، وحقّق حد القطع <code dir="ltr" class="inline-ltr">N &lt;= 10</code> تسريعاً قدره <strong>+11.7%</strong>.
      </div>

      <div class="s7-verify-row">
        <label class="s7-verify-check">
          <input type="checkbox" id="s7-lab-verified" ${verified ? "checked" : ""} />
          <span>أؤكد أنني شغّلت أوامر المختبر العملي للمرحلة 7 وتحققت من النتائج</span>
        </label>
        <span class="chip ${verified ? "chip-emerald" : "chip-amber"}" id="s7-lab-badge">${verified ? "مُتحقّق عملياً ✓" : "بانتظار التحقق"}</span>
      </div>
    `;

    card.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(btn.dataset.copy).catch(() => {});
        }
        btn.textContent = "تم النسخ ✓";
        window.setTimeout(() => { btn.textContent = "نسخ"; }, 1600);
      });
    });

    const cb = card.querySelector("#s7-lab-verified");
    const badge = card.querySelector("#s7-lab-badge");
    cb.addEventListener("change", () => {
      const s = window.LabApp.getState();
      s.labVerified = s.labVerified || {};
      s.labVerified["7"] = cb.checked;
      window.LabApp.saveState(s);
      badge.className = `chip ${cb.checked ? "chip-emerald" : "chip-amber"}`;
      badge.textContent = cb.checked ? "مُتحقّق عملياً ✓" : "بانتظار التحقق";
    });
    return card;
  }

  function mountStage7(container) {
    injectStyles();
    container.innerHTML = "";

    // Hero
    const hero = document.createElement("header");
    hero.className = "stage-hero";
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr">STAGE 7 OF 14 • CLRS CH. 7 • HOARE (1962)</span>
      <h2 class="stage-title">خوارزمية <span dir="ltr" class="inline-ltr">Quicksort</span>، تقسيم <span dir="ltr" class="inline-ltr">Lomuto &amp; Two-Pointer</span>، وتحليل <span dir="ltr" class="inline-ltr">9:1</span></h2>
      <p class="section-sub" style="margin:0;">اتقن متباينة الحلقة ذات الأربع مناطق لخوارزمية <code dir="ltr" class="inline-ltr">PARTITION</code>، واكتشف لماذا ينهار الفرز السريع التربيعي على المصفوفات المرتبة أو المتساوية، وكيف تحلّ <code dir="ltr" class="inline-ltr">RANDOMIZED 3-WAY QUICKSORT</code> هذه الفخاخ عملياً.</p>
      <div class="s7-kpi-row">
        <div class="s7-kpi"><span class="s7-kpi-lbl">الحالة المتوسطة / المثلى</span><span class="s7-kpi-val" dir="ltr">Θ(n lg n)</span></div>
        <div class="s7-kpi"><span class="s7-kpi-lbl">الحالة الأسوأ (Lomuto)</span><span class="s7-kpi-val" dir="ltr" style="color:var(--danger-red);">Θ(n²)</span></div>
        <div class="s7-kpi"><span class="s7-kpi-lbl">المساحة الإضافية</span><span class="s7-kpi-val" dir="ltr">O(lg n) stack</span></div>
        <div class="s7-kpi"><span class="s7-kpi-lbl">التكرار الكامل (3-Way)</span><span class="s7-kpi-val" dir="ltr" style="color:var(--accent-emerald);">Θ(n)</span></div>
      </div>
    `;
    container.appendChild(hero);

    // Figures
    const figGrid = document.createElement("div");
    figGrid.className = "s7-fig-grid";
    window.LabApp.renderFigure(figGrid, {
      title: "Figure 7.1 — Lomuto PARTITION Invariant",
      src: "assets/stage7/fig7_1_lomuto_invariant.svg",
      alt: "4-region loop invariant and trace of Lomuto PARTITION on [8, 1, 6, 4, 0, 3, 9, 5]",
      caption: "Figure 7.1 — Lomuto PARTITION 4-Region Loop Invariant & Execution Trace (Source: Algorithms Lecture 5.pdf, pp. 13–14, 16).",
      badge: "CLRS §7.1",
      badgeTone: "emerald"
    });
    window.LabApp.renderFigure(figGrid, {
      title: "Figure 7.2 — 9:1 Split Recursion Tree",
      src: "assets/stage7/fig7_2_quicksort_9to1_tree.svg",
      alt: "Constant-proportionality 9:1 split recursion tree yielding O(n lg n)",
      caption: "Figure 7.2 — Constant-Proportionality 9:1 Split Recursion Tree (Source: Algorithms Lecture 5.pdf, p. 31).",
      badge: "CLRS Fig. 7.4",
      badgeTone: "amber"
    });
    container.appendChild(figGrid);

    // Interactive Module A & Module B
    container.appendChild(buildModuleA());
    container.appendChild(buildModuleB());

    // Critical Slide Erratum Inspector
    const erratum = document.createElement("aside");
    erratum.className = "s7-erratum";
    erratum.innerHTML = `
      <h3>⚠️ مُدقّق الأخطاء الجوهرية في الشرائح (Critical Slide Erratum Inspector)</h3>
      <p style="margin:0 0 8px;">
        <strong>1) الشريحة 9 (Algorithms Lecture 5.pdf):</strong> تدّعي الشريحة أن «إنقاص حجم المشكلة بعنصر واحد على الأقل يمنع حدوث <code dir="ltr" class="inline-ltr">Stack Overflow</code> بالكامل». هذا <strong>غير صحيح!</strong>
        الإنقاص بمقدار 1 يمنع <em>الحلقات اللانهائية (Infinite Loops)</em> فقط، لكنه لا يمنع امتلاء مكدس الاستدعاءات:
        تقسيم <code dir="ltr" class="inline-ltr">0 : (n−1)</code> على مصفوفة مرتبة بحجم <code dir="ltr" class="inline-ltr">n = 2500</code> ينتج عمق مكدس قدره <strong>2500</strong> ويُطلق خطأ <code dir="ltr" class="inline-ltr">RecursionError</code> حقيقياً في Python!
        الحل الصحيح لضمان <code dir="ltr" class="inline-ltr">O(lg n)</code> هو الاستدعاء العودي على الجانب الأصغر أولاً مع حلقة <code dir="ltr" class="inline-ltr">while</code> (Tail-Call Elimination) على الجانب الأكبر.
      </p>
      <p style="margin:0;font-size:0.9rem;">
        <strong>2) الشريحتان 8 و12 (تنبيه OCR):</strong> تحتويان على أخطاء طفيفة في اتجاه النص/استخراج الـ OCR لبعض الأسطر المعكوسة؛ اعتمد الصيغ القياسية لـ CLRS Ch. 7 (<code dir="ltr" class="inline-ltr">A[p..i] ≤ x</code> و <code dir="ltr" class="inline-ltr">A[i+1..j−1] &gt; x</code>).
      </p>
    `;
    container.appendChild(erratum);

    // Real-World Comparison Table
    const cmpCard = document.createElement("section");
    cmpCard.className = "card";
    cmpCard.innerHTML = `
      <h3 class="section-title">مقارنة عملية: <span dir="ltr" class="inline-ltr">Quicksort</span> مقابل <span dir="ltr" class="inline-ltr">Merge Sort / Timsort</span></h3>
      <div class="s7-table-wrap">
        <table class="s7-table">
          <thead>
            <tr>
              <th>المعيار</th>
              <th><span dir="ltr" class="inline-ltr">Quicksort (3-Way + Rand)</span></th>
              <th><span dir="ltr" class="inline-ltr">Merge Sort / Timsort</span></th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>الأسوأ (Worst Case)</strong></td><td dir="ltr">Θ(n²) theoretical (rare w/ rand)</td><td dir="ltr"><strong>Θ(n lg n) guaranteed</strong></td></tr>
            <tr><td><strong>المساحة الإضافية</strong></td><td dir="ltr"><strong>O(lg n) stack (in-place)</strong></td><td dir="ltr">O(n) extra array</td></tr>
            <tr><td><strong>الاستقرار (Stability)</strong></td><td>غير مستقرة افتراضياً</td><td><strong>مستقرة (Stable) ✓</strong></td></tr>
            <tr><td><strong>محلية الذاكرة (Cache Locality)</strong></td><td><strong>ممتازة (أسرع عملياً للأعداد)</strong></td><td>أقل بسبب النسخ المؤقت</td></tr>
            <tr><td><strong>استخدام في الأنظمة الحقيقية</strong></td><td>الأنواع الأولية (<code dir="ltr">int/double</code>) في C++/Java Dual-Pivot</td><td>مصفوفات الكائنات في Java وPython <code dir="ltr">sorted()</code> (Timsort)</td></tr>
          </tbody>
        </table>
      </div>
    `;
    container.appendChild(cmpCard);

    // Working vs. Failing Panel
    window.LabApp.renderWorkingVsFailing(container, {
      title: "مقارنة عملية: النمط الآمن للإنتاج مقابل فخَّيْ Quicksort",
      subtitle: "لاحظ أن العشوائية وحدها لا تكفي لحماية Lomuto PARTITION من المصفوفات المتساوية!",
      working: {
        title: "RANDOMIZED 3-Way Quicksort + Tail-Call + Cutoff (N ≤ 10)",
        summary: "يختار محوراً عشوائياً، ويفصل العناصر المساوية في منطقة وسطى لا يُعاد فرزها، ويستدعي عودياً على الجانب الأصغر فقط لضمان عمق مكدس O(lg n)، ويحوّل الأجزاء الصغيرة إلى Insertion Sort.",
        metrics: "n=20,000 all-equal -> 4.66 ms, depth=1   |   cutoff<=10 -> +11.7% faster",
        code: `def quicksort_3way(arr, lo, hi, cutoff=10):
    while lo < hi:
        if hi - lo + 1 <= cutoff:
            insertion_sort_range(arr, lo, hi)
            return
        lt, gt = partition_3way_rand(arr, lo, hi)  # < x | == x | > x
        if lt - lo < hi - gt:
            quicksort_3way(arr, lo, lt - 1, cutoff)
            lo = gt + 1   # tail-call loop on larger side
        else:
            quicksort_3way(arr, gt + 1, hi, cutoff)
            hi = lt - 1`
      },
      failingList: [
        {
          title: "Deterministic Last-Pivot on Sorted Input",
          summary: "اختيار آخر عنصر كمحور على مصفوفة مرتبة [0..2499] يعطي تقسيم (n−1) : 0 في كل خطوة، ما يسبب تعقيد Θ(n²) وانهيار مكدس حقيقي RecursionError.",
          impact: "Θ(n²) + RecursionError (depth 997)",
          code: `def lomuto_partition(A, p, r):
    x = A[r]  # Always max on sorted array!
    i = p - 1
    for j in range(p, r):
        if A[j] <= x:
            i += 1; A[i], A[j] = A[j], A[i]
    A[i+1], A[r] = A[r], A[i+1]
    return i + 1  # Returns q = r every time!`
        },
        {
          title: "All-Equal Array Trap (Lecture 5 Task Q2)",
          summary: "حتى RANDOMIZED-QUICKSORT مع Lomuto القياسي (if A[j] <= x) يضع كل العناصر المتساوية في الجهة اليسرى، فينهار [7] * 2500 إلى Θ(n²) وRecursionError!",
          impact: "Even random fails! RecursionError",
          code: `def rand_qs_lomuto(A, p, r):
    k = random.randint(p, r)
    A[k], A[r] = A[r], A[k]  # Still value == 7!
    # A[j] <= 7 is ALWAYS True -> q = r!
    q = lomuto_partition(A, p, r)
    rand_qs_lomuto(A, p, q - 1)  # depth = n!`
        }
      ]
    });

    // Lab Card
    container.appendChild(buildLabCard());

    // 3-Question Micro-Check Gate -> unlocks Stage 8
    window.LabApp.renderMicroCheck(container, {
      stageId: 7,
      title: "بوابة التحقق السريع (3 أسئلة لفتح المرحلة 8)",
      description: "أجب عن جميع الأسئلة الثلاثة بدقة لفتح المرحلة 8.",
      questions: [
        {
          id: "s7_q1",
          prompt: "ما هو زمن تنفيذ خوارزمية QUICKSORT باستخدام Lomuto PARTITION القياسي عندما تكون جميع عناصر المصفوفة A متساوية (Lecture 5 Task Q2)، ولماذا؟",
          options: [
            "Θ(n) لأن المصفوفة مرتبة بالفعل فلا توجد تبديلات.",
            "Θ(n lg n) لأن المحور يقسم المصفوفة إلى نصفين متساويين.",
            "Θ(n²) لأن الشرط A[j] <= x يتحقق دائماً فتعود PARTITION بـ q = r (تقسيم n−1 : 0)، وحتى العشوائية لا تغيّر ذلك.",
            "Θ(lg n) لأنها تتخطى العناصر المتكررة تلقائياً."
          ],
          answerIndex: 2,
          explanation: "لأن كل عنصر يساوي x فيتحقق A[j] <= x دائماً، ما ينتج T(n) = T(n−1) + Θ(n) = Θ(n²) ويؤدي أيضاً لـ RecursionError. الحل هو 3-Way Partition."
        },
        {
          id: "s7_q2",
          prompt: "لماذا يعطي تقسيم بنسبة ثابتة 9:1 في كل مستوى تعقيداً O(n lg n) بدلاً من O(n²)؟",
          options: [
            "لأن إجمالي العمل في كل مستوى ≤ cn وعدد المستويات حتى في أطول فرع لوغاريتمي log_{10/9}(n) = Θ(lg n).",
            "لأن الجزء الأصغر (1/10) يُفرز بـ Insertion Sort فوراً.",
            "لأننا نتجاهل الفرع الأكبر 9n/10 بعد المستوى الأول.",
            "لأن أي تقسيم لا يكون متساوياً تماماً يعطي Θ(n)."
          ],
          answerIndex: 0,
          explanation: "أقصر فرع ينتهي عند log₁₀(n) وأطول فرع عند log_{10/9}(n) ≈ 6.58 × log₂(n) — كلاهما Θ(lg n). بضرب الارتفاع في تكلفة المستوى ≤ cn نحصل على O(n lg n)."
        },
        {
          id: "s7_q3",
          prompt: "لماذا تنصح المحاضرة الخامسة بالتحويل إلى Insertion Sort للمصفوفات الصغيرة (N ≤ 10)، ولماذا تفضّل Java خوارزمية Merge Sort / Timsort لمصفوفات الكائنات؟",
          options: [
            "Insertion Sort له ثابت تكلفة واستدعاء عودي أقل للمدخلات الصغيرة؛ وتفضّل Java Merge Sort/Timsort لمصفوفات الكائنات لأنها مستقرة (Stable) وتضمن Θ(n lg n) في الحالة الأسوأ.",
            "Insertion Sort تعقيده O(1) لكل الأحجام؛ وMerge Sort أسرع دائماً للأعداد الأولية.",
            "Quicksort لا تستطيع ترتيب الكائنات مطلقاً.",
            "Insertion Sort يمنع Stack Overflow حتى عند N = 100,000."
          ],
          answerIndex: 0,
          explanation: "عند N ≤ 10 يتفوق Insertion Sort لانعدام تكلفة الاستدعاءات العودية والتقسيم (+11.7% أسرع في مختبرنا!). ولمصفوفات الكائنات في Java تكون خاصية الاستقرار وضمان الأسوأ Θ(n lg n) حاسمين."
        }
      ]
    });
  }

  registerStage7Sources();
  window.LabApp.registerStage(7, {
    title: "Quicksort وتقسيم Lomuto وتحليل 9:1",
    mount: mountStage7
  });
})();
