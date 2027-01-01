/* CS301 Stage 11 — Optimization Problems, Greedy Algorithms, Activity Selection & Huffman Coding
 * Grounded in: Algo8_Greedy_Huffman.pdf (Section 8), Section 8.pdf (Slides 1–71),
 * Algorithms Lecture 8.pdf (marked missing locally — items sourced from prompt spec),
 * Huffman (1952), RFC 1951, CLRS Ch. 16, Jeff Erickson, Python heapq docs.
 */
(function () {
  "use strict";

  const STAGE_ID = 11;

  const ACTIVITY_PRESETS = {
    lec8: {
      label: "Lecture 8 (A1..A8)",
      note: "في هذا المثال يختار Earliest Finish المجموعة المثلى {A1, A4, A6, A7} (4 أنشطة)، بينما Shortest Duration يفشل بوضوح ويختار {A6, A7} فقط (نشاطان!).",
      items: [
        { id: "A1", s: 1, e: 4 },
        { id: "A2", s: 2, e: 9 },
        { id: "A3", s: 7, e: 15 },
        { id: "A4", s: 5, e: 8 },
        { id: "A5", s: 10, e: 18 },
        { id: "A6", s: 16, e: 17 },
        { id: "A7", s: 21, e: 27 },
        { id: "A8", s: 23, e: 30 }
      ]
    },
    start_fail: {
      label: "Earliest-Start Trap",
      note: "مثال مضاد قاتل لاستراتيجية Earliest Start: النشاط الطويل (0,10) يبدأ أولاً فيُقصي الثلاثة أنشطة القصيرة { (1,3), (4,6), (7,9) }!",
      items: [
        { id: "X1", s: 0, e: 10 },
        { id: "X2", s: 1, e: 3 },
        { id: "X3", s: 4, e: 6 },
        { id: "X4", s: 7, e: 9 }
      ]
    },
    dur_fail: {
      label: "Shortest-Duration Trap",
      note: "مثال مضاد قاتل لاستراتيجية Shortest Duration: النشاط (4,7) مدته 3 فقط فيتوسط النشاطين (0,5) و(6,11) ويمنع اختيار الاثنين معاً!",
      items: [
        { id: "Y1", s: 0, e: 5 },
        { id: "Y2", s: 4, e: 7 },
        { id: "Y3", s: 6, e: 11 }
      ]
    }
  };

  const ROOMS_CODES = { O: "00", S: "01", N: "10", M: "110", P: "1110", R: "1111" };
  const CLRS_FREQS = { a: 45, b: 13, c: 12, d: 16, e: 9, f: 5 };
  const EERIE_CODES = {
    E: "0000", i: "0001", y: "0010", l: "0011", k: "0100", ".": "0101",
    " ": "011", e: "10", r: "1100", s: "1101", n: "1110", a: "1111"
  };
  const ALGO8_CODES = { A: "001", B: "10", C: "11", D: "01", E: "000" };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function injectStage11Styles() {
    if (document.getElementById("stage11-styles")) return;
    const style = document.createElement("style");
    style.id = "stage11-styles";
    style.textContent = `
      .s11-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      .s11-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
      .s11-mini { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; padding: 12px; background: var(--bg-page, #f8fafc); min-width: 0; }
      .s11-mini h4 { margin: 0 0 6px; font-size: 0.95rem; }
      .s11-mini p { margin: 0; font-size: 0.875rem; color: var(--text-muted, #475569); line-height: 1.6; }
      .s11-toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
      .s11-pill { border: 1px solid var(--border-subtle, #cbd5e1); background: #fff; color: #0f172a; padding: 6px 12px; border-radius: 999px; font-size: 0.83rem; font-weight: 600; cursor: pointer; }
      .s11-pill.is-active { background: #0f172a; color: #fff; border-color: #0f172a; }
      .s11-pill.is-opt.is-active { background: #059669; border-color: #047857; }
      .s11-pill.is-bad.is-active { background: #dc2626; border-color: #b91c1c; }
      .s11-svg-wrap { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: #f8fafc; overflow-x: auto; padding: 10px; }
      .s11-svg-wrap svg { width: 100%; height: auto; display: block; min-width: 560px; }
      .s11-kpi-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 12px 0; }
      .s11-kpi { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; padding: 10px 12px; background: #fff; text-align: center; }
      .s11-kpi-lbl { font-size: 0.78rem; color: var(--text-muted, #475569); }
      .s11-kpi-val { font-size: 1.2rem; font-weight: 800; margin-top: 2px; font-variant-numeric: tabular-nums; }
      .s11-kpi.good { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
      .s11-kpi.bad { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
      .s11-input { padding: 6px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: var(--font-mono, monospace); font-size: 0.85rem; background: #fff; color: #0f172a; }
      .s11-table-wrap { overflow-x: auto; margin-top: 10px; }
      .s11-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
      .s11-table th, .s11-table td { border: 1px solid var(--border-subtle, #e2e8f0); padding: 6px 8px; text-align: center; font-variant-numeric: tabular-nums; }
      .s11-table th { background: #0f172a; color: #fff; }
      .s11-bitstream { direction: ltr; font-family: var(--font-mono, monospace); font-size: 0.82rem; background: #0f172a; color: #a7f3d0; padding: 10px 12px; border-radius: 10px; word-break: break-all; line-height: 1.65; }
      .s11-bit-active { background: #f59e0b; color: #0f172a; border-radius: 3px; padding: 0 2px; font-weight: 700; }
      .s11-heap-box { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; direction: ltr; }
      .s11-node-chip { border: 1px solid #0284c7; background: #e0f2fe; color: #0c4a6e; border-radius: 8px; padding: 4px 8px; font-family: var(--font-mono, monospace); font-size: 0.8rem; font-weight: 700; }
      .s11-node-chip.is-min { border-color: #059669; background: #d1fae5; color: #065f46; }
      .s11-errata { border: 1px solid #f59e0b; background: #fffbeb; color: #78350f; border-radius: 12px; padding: 12px 16px; font-size: 0.88rem; line-height: 1.6; }
      .s11-coin { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 999px; font-family: var(--font-mono, monospace); font-weight: 800; font-size: 0.85rem; margin: 2px; }
      .s11-coin.bad { background: #fee2e2; border: 2px solid #dc2626; color: #991b1b; }
      .s11-coin.good { background: #d1fae5; border: 2px solid #059669; color: #065f46; }
      @media (max-width: 900px) {
        .s11-grid-2, .s11-grid-3, .s11-kpi-row { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  function registerStage11Sources() {
    if (!window.LabApp || typeof window.LabApp.addSources !== "function") return;
    window.LabApp.addSources("layer1", [
      {
        title: "Algo8_Greedy_Huffman.pdf (Section 8 — pp. 1–19)",
        status: "verified",
        badge: "موثّق محلياً",
        summary: "إعداد: Mohamed Fathy. يغطي Feasible vs. Optimal، مثال تغيير العملة {1,3,4} للهدف 6، مثال BCCABBDDAECCBBAEDDCC (160 مقابل 115 مقابل 97 بت)، ومهام CLRS 100k وROOMS."
      },
      {
        title: "Section 8.pdf (Huffman Code — Slides 1–71)",
        status: "verified",
        badge: "موثّق محلياً",
        summary: "يغطي شجرة \"Eerie eyes seen near lake.\" الكاملة (ص 27، 40 — 84 بت مقابل 208 ASCII)، والترميز حرفاً بحرف، وجدول تكلفة HUFFMAN(C) التفصيلي O(n lg n) (ص 69)."
      },
      {
        title: "Algorithms Lecture 8.pdf (CS301 — Activity Selection & Paradigms)",
        status: "missing",
        badge: "مفقود محلياً",
        summary: "غير موجود داخل المجلد Algo/SRC/ حالياً. العناصر المستندة إليه (A1..A8، جدول المقارنة ص 23، وتطبيقات الإنترنت ص 24) مأخوذة من مواصفة المنهج مع التحقق الحسابي الكامل."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "Huffman (1952) — A Method for the Construction of Minimum-Redundancy Codes",
        status: "verified",
        badge: "ورقة تأسيسية",
        url: "https://doi.org/10.1109/JRPROC.1952.273898",
        summary: "الورقة الأصلية لـ David A. Huffman التي أسست ترميز البادئات (Prefix-Free) الأمثل."
      },
      {
        title: "CLRS 4th Ed. — Chapter 16/15: Greedy Algorithms",
        status: "verified",
        badge: "مرجع دولي",
        url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        summary: "خاصية الاختيار الجشع، البنية الفرعية المثلى، إثبات الاستبدال لـ Activity Selection، وخوارزمية HUFFMAN(C)."
      }
    ]);
    window.LabApp.addSources("layer3", [
      {
        title: "Jeff Erickson — Greedy Algorithms & Exchange Proofs",
        status: "verified",
        badge: "كتاب جامعي مفتوح",
        url: "https://jeffe.cs.illinois.edu/teaching/algorithms/",
        summary: "منهجية واضحة لصياغة براهين الاستبدال (Exchange Arguments) وتصميم أمثلة مضادة."
      }
    ]);
    window.LabApp.addSources("layer4", [
      {
        title: "IETF RFC 1951 — DEFLATE Compressed Data Format",
        status: "verified",
        badge: "RFC Standard",
        url: "https://datatracker.ietf.org/doc/html/rfc1951",
        summary: "الاستخدام الواقعي لترميز Huffman داخل gzip وPNG وHTTP compression."
      },
      {
        title: "Python heapq — Min-Priority Queue Documentation",
        status: "verified",
        badge: "Python Docs",
        url: "https://docs.python.org/3/library/heapq.html",
        summary: "التنفيذ الفعلي لطابور الأولوية الأصغري لبناء شجرة Huffman بزمن O(n lg n)."
      }
    ]);
  }

  /* ---------- Activity Selection Logic ---------- */
  function runActivityStrategy(items, mode) {
    const sorted = items.slice().sort((a, b) => {
      if (mode === "finish") return a.e - b.e || a.s - b.s;
      if (mode === "start") return a.s - b.s || a.e - b.e;
      return (a.e - a.s) - (b.e - b.s) || a.e - b.e;
    });
    const picked = [];
    let lastEnd = -Infinity;
    for (const act of sorted) {
      if (act.s >= lastEnd) {
        picked.push(act);
        lastEnd = act.e;
      }
    }
    return picked;
  }

  /* ---------- Coin Change Logic ---------- */
  function solveCoinsGreedy(denoms, target) {
    const coins = denoms.slice().sort((a, b) => b - a);
    const chosen = [];
    let rem = target;
    for (const c of coins) {
      while (rem >= c) {
        chosen.push(c);
        rem -= c;
      }
    }
    return rem === 0 ? chosen : null;
  }

  function solveCoinsDP(denoms, target) {
    if (target < 0 || !denoms.length) return null;
    const INF = 1e9;
    const dp = new Array(target + 1).fill(INF);
    const prev = new Array(target + 1).fill(-1);
    dp[0] = 0;
    for (let x = 1; x <= target; x++) {
      for (const c of denoms) {
        if (c > 0 && c <= x && dp[x - c] + 1 < dp[x]) {
          dp[x] = dp[x - c] + 1;
          prev[x] = c;
        }
      }
    }
    if (dp[target] >= INF) return null;
    const chosen = [];
    let cur = target;
    while (cur > 0) {
      chosen.push(prev[cur]);
      cur -= prev[cur];
    }
    return chosen.sort((a, b) => b - a);
  }

  /* ---------- Huffman Min-Heap Builder ---------- */
  function buildHuffmanTrace(freqMap, fixedCodes) {
    if (fixedCodes) {
      const entries = Object.entries(fixedCodes);
      return {
        codes: Object.assign({}, fixedCodes),
        steps: [],
        extractOps: 0,
        insertOps: 0,
        n: entries.length,
        singleChar: entries.length === 1
      };
    }
    const entries = Object.entries(freqMap).filter(([, v]) => v > 0);
    if (!entries.length) return { codes: {}, steps: [], extractOps: 0, insertOps: 0, n: 0, singleChar: false };
    let seq = 0;
    const heap = entries.map(([ch, freq]) => ({ id: seq++, label: ch, freq, ch, left: null, right: null }));
    const sortHeap = () => heap.sort((a, b) => a.freq - b.freq || a.id - b.id);
    sortHeap();
    const steps = [{
      desc: `BUILD-MIN-HEAP(C): initialized ${heap.length} leaf nodes.`,
      heapSnapshot: heap.map((n) => ({ label: n.label, freq: n.freq }))
    }];
    let extractOps = 0;
    let insertOps = 0;
    while (heap.length > 1) {
      sortHeap();
      const x = heap.shift();
      const y = heap.shift();
      extractOps += 2;
      const z = {
        id: seq++,
        label: `(${x.label}+${y.label})`,
        freq: x.freq + y.freq,
        ch: null,
        left: x,
        right: y
      };
      heap.push(z);
      insertOps += 1;
      sortHeap();
      steps.push({
        desc: `Merge ${formatSym(x.label)}:${x.freq} + ${formatSym(y.label)}:${y.freq} → ${z.freq}`,
        heapSnapshot: heap.map((n) => ({ label: n.label, freq: n.freq }))
      });
    }
    const root = heap[0];
    const codes = {};
    if (root.ch !== null) {
      codes[root.ch] = "0";
    } else {
      (function dfs(node, path) {
        if (!node) return;
        if (node.ch !== null) {
          codes[node.ch] = path;
          return;
        }
        dfs(node.left, path + "0");
        dfs(node.right, path + "1");
      })(root, "");
    }
    return { codes, steps, extractOps, insertOps, n: entries.length, singleChar: entries.length === 1 };
  }

  function formatSym(s) {
    if (s === " ") return "sp";
    if (s === "\n") return "\\n";
    return s;
  }

  function decodeWithCodes(bits, codes) {
    const rev = {};
    Object.entries(codes).forEach(([ch, code]) => { rev[code] = ch; });
    let buf = "";
    let out = "";
    for (let i = 0; i < bits.length; i++) {
      buf += bits[i];
      if (Object.prototype.hasOwnProperty.call(rev, buf)) {
        out += rev[buf];
        buf = "";
      }
    }
    return { decoded: out, leftover: buf };
  }

  /* ---------- Module A Renderer ---------- */
  function mountModuleA(root) {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE A • ACTIVITY SELECTION &amp; EXCHANGE ARGUMENT</span>
      <h3 class="section-title">معركة استراتيجيات اختيار الأنشطة (Lecture 8)</h3>
      <p class="section-sub">قارن بين <strong>Earliest Finish Time</strong> المثلى دائماً والاستراتيجيتين الخادعتين على مجموعة <span dir="ltr" class="inline-ltr">A1..A8</span> والأمثلة المضادة.</p>
      <div class="s11-toolbar" data-presets></div>
      <div class="s11-toolbar" data-strategies></div>
      <div class="s11-kpi-row" data-kpis></div>
      <div class="s11-svg-wrap" data-svg></div>
      <p class="section-sub" data-note style="margin-top:10px;"></p>
    `;
    root.appendChild(card);

    let activePreset = "lec8";
    let activeStrat = "finish";

    const presetWrap = card.querySelector("[data-presets]");
    const stratWrap = card.querySelector("[data-strategies]");
    const kpiWrap = card.querySelector("[data-kpis]");
    const svgWrap = card.querySelector("[data-svg]");
    const noteEl = card.querySelector("[data-note]");

    function render() {
      presetWrap.innerHTML = "";
      Object.entries(ACTIVITY_PRESETS).forEach(([key, p]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `s11-pill${key === activePreset ? " is-active" : ""}`;
        b.dir = "ltr";
        b.textContent = p.label;
        b.addEventListener("click", () => { activePreset = key; render(); });
        presetWrap.appendChild(b);
      });

      const strats = [
        { key: "finish", label: "Earliest Finish Time (Optimal ✓)", cls: "is-opt" },
        { key: "start", label: "Earliest Start Time (Fails ✗)", cls: "is-bad" },
        { key: "dur", label: "Shortest Duration (Fails ✗)", cls: "is-bad" }
      ];
      stratWrap.innerHTML = "";
      strats.forEach((s) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `s11-pill ${s.cls}${s.key === activeStrat ? " is-active" : ""}`;
        b.dir = "ltr";
        b.textContent = s.label;
        b.addEventListener("click", () => { activeStrat = s.key; render(); });
        stratWrap.appendChild(b);
      });

      const preset = ACTIVITY_PRESETS[activePreset];
      const optPicked = runActivityStrategy(preset.items, "finish");
      const curPicked = runActivityStrategy(preset.items, activeStrat);
      const curSet = new Set(curPicked.map((x) => x.id));
      const isOptimal = curPicked.length === optPicked.length;

      kpiWrap.innerHTML = `
        <div class="s11-kpi ${isOptimal ? "good" : "bad"}">
          <div class="s11-kpi-lbl">عدد الأنشطة المختارة</div>
          <div class="s11-kpi-val" dir="ltr">${curPicked.length} / ${optPicked.length} ${isOptimal ? "✓" : "✗"}</div>
        </div>
        <div class="s11-kpi">
          <div class="s11-kpi-lbl">المجموعة المختارة</div>
          <div class="s11-kpi-val" dir="ltr" style="font-size:0.95rem;">{${curPicked.map((x) => x.id).join(", ")}}</div>
        </div>
        <div class="s11-kpi good">
          <div class="s11-kpi-lbl">الحل الأمثل (Earliest Finish)</div>
          <div class="s11-kpi-val" dir="ltr" style="font-size:0.95rem;">{${optPicked.map((x) => x.id).join(", ")}}</div>
        </div>
      `;

      const maxE = Math.max(...preset.items.map((x) => x.e));
      const leftPad = 95;
      const plotW = 600;
      const rowH = 32;
      const topPad = 24;
      const h = topPad + preset.items.length * rowH + 34;
      const scale = (t) => leftPad + (t / maxE) * plotW;

      let svg = `<svg viewBox="0 0 740 ${h}" xmlns="http://www.w3.org/2000/svg" dir="ltr">`;
      svg += `<rect width="740" height="${h}" fill="#f8fafc" />`;
      const step = maxE <= 12 ? 2 : 5;
      for (let t = 0; t <= maxE; t += step) {
        const x = scale(t);
        svg += `<line x1="${x}" y1="${topPad - 6}" x2="${x}" y2="${h - 24}" stroke="#e2e8f0" stroke-dasharray="3,3"/>`;
        svg += `<text x="${x - 4}" y="${h - 8}" font-family="monospace" font-size="10.5" fill="#475569">${t}</text>`;
      }
      preset.items.forEach((act, idx) => {
        const y = topPad + idx * rowH;
        const x1 = scale(act.s);
        const w = Math.max(14, scale(act.e) - x1);
        const picked = curSet.has(act.id);
        const fill = picked ? (isOptimal ? "#10b981" : "#f59e0b") : "#cbd5e1";
        const stroke = picked ? (isOptimal ? "#047857" : "#b45309") : "#64748b";
        const txtFill = picked ? "#ffffff" : "#1e293b";
        svg += `<text x="12" y="${y + 15}" font-family="monospace" font-size="11" font-weight="700" fill="#0f172a">${esc(act.id)} [${act.s},${act.e}]</text>`;
        svg += `<rect x="${x1}" y="${y + 2}" width="${w}" height="20" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`;
        svg += `<text x="${x1 + w / 2}" y="${y + 16}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="${txtFill}">${esc(act.id)}</text>`;
      });
      svg += `</svg>`;
      svgWrap.innerHTML = svg;
      noteEl.textContent = preset.note;
    }

    render();
  }

  /* ---------- Module B Renderer ---------- */
  function mountModuleB(root) {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE B • GREEDY COIN-CHANGE COUNTEREXAMPLE</span>
      <h3 class="section-title">اختبر فشل الجشع في تغيير العملة (Algo8 Slide 9)</h3>
      <p class="section-sub">جرّب تعديل فئات العملات أو المبلغ الهدف لمقارنة الخيار الجشع (أكبر عملة أولاً) بالحل الأمثل الدقيق via <span dir="ltr" class="inline-ltr">Dynamic Programming</span>.</p>
      <div class="s11-toolbar">
        <label>الفئات: <input type="text" class="s11-input" data-denoms value="1, 3, 4" dir="ltr" style="width:150px;" /></label>
        <label>المبلغ الهدف: <input type="number" class="s11-input" data-target value="6" min="1" max="200" dir="ltr" style="width:84px;" /></label>
        <button type="button" class="btn btn-primary" data-run>احسب وقارن</button>
        <button type="button" class="s11-pill" data-preset-trap dir="ltr">{1,3,4} → 6</button>
        <button type="button" class="s11-pill" data-preset-us dir="ltr">{1,5,10,25} → 41</button>
      </div>
      <div class="s11-grid-2" data-out></div>
    `;
    root.appendChild(card);

    const denomsInput = card.querySelector("[data-denoms]");
    const targetInput = card.querySelector("[data-target]");
    const outWrap = card.querySelector("[data-out]");

    function run() {
      const denoms = denomsInput.value.split(",").map((x) => parseInt(x.trim(), 10)).filter((x) => Number.isFinite(x) && x > 0);
      const target = parseInt(targetInput.value, 10);
      if (!denoms.length || !Number.isFinite(target) || target < 1 || target > 200) {
        outWrap.innerHTML = `<div class="s11-mini"><p>أدخل فئات موجبة صحيحة وهدفاً بين 1 و200.</p></div>`;
        return;
      }
      const g = solveCoinsGreedy(denoms, target);
      const d = solveCoinsDP(denoms, target);
      const matches = g && d && g.length === d.length;
      outWrap.innerHTML = `
        <div class="s11-mini" style="background:${matches ? "#ecfdf5" : "#fef2f2"};border-color:${matches ? "#a7f3d0" : "#fecaca"};">
          <h4>Greedy (أكبر عملة أولاً): ${g ? `${g.length} عملات` : "فشل!"} ${matches ? "✓" : "✗"}</h4>
          <div dir="ltr">${g ? g.map((c) => `<span class="s11-coin ${matches ? "good" : "bad"}">${c}</span>`).join("") : "No valid greedy solution"}</div>
          <p style="margin-top:6px;">${matches ? "وافق الحل الأمثل على هذه الحالة، لكن ذلك لا يضمن الصحة لجميع الفئات." : "اختيار العملة الأكبر محلياً ضيّع الحل الأقصر!"}</p>
        </div>
        <div class="s11-mini" style="background:#ecfdf5;border-color:#a7f3d0;">
          <h4>Exact DP (الحل الأمثل المضمون): ${d ? `${d.length} عملات` : "لا يوجد حل"} ✓</h4>
          <div dir="ltr">${d ? d.map((c) => `<span class="s11-coin good">${c}</span>`).join("") : "Impossible"}</div>
          <p style="margin-top:6px;">الفرق: <strong dir="ltr">${g && d ? `${g.length - d.length} coin(s)` : "N/A"}</strong></p>
        </div>
      `;
    }

    card.querySelector("[data-run]").addEventListener("click", run);
    card.querySelector("[data-preset-trap]").addEventListener("click", () => { denomsInput.value = "1, 3, 4"; targetInput.value = "6"; run(); });
    card.querySelector("[data-preset-us]").addEventListener("click", () => { denomsInput.value = "1, 5, 10, 25"; targetInput.value = "41"; run(); });
    run();
  }

  /* ---------- Module C Renderer ---------- */
  function mountModuleC(root) {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE C • INTERACTIVE HUFFMAN PRIORITY-QUEUE &amp; BITSTREAM CODEC</span>
      <h3 class="section-title">بناء شجرة Huffman ومحرك التشفير/فك التشفير</h3>
      <p class="section-sub">اختر أحد الأمثلة المرجعية الخمسة أو اكتب نصك الخاص، وتتبّع خطوات <span dir="ltr" class="inline-ltr">Min-Heap</span> وعدّاد العمليات المؤكِّد لـ <span dir="ltr" class="inline-ltr">O(n lg n)</span>.</p>
      <div class="s11-toolbar" data-presets></div>
      <div class="s11-toolbar" data-custom-row hidden>
        <input type="text" class="s11-input" data-custom-input value="hello huffman compression" dir="ltr" style="flex:1;min-width:220px;" />
        <button type="button" class="btn btn-primary" data-custom-apply>بناء الشجرة</button>
      </div>
      <div class="s11-kpi-row" data-kpis></div>
      <div class="s11-mini" style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h4 style="margin:0;" dir="ltr">Min-Heap Merge Animator &amp; O(n lg n) Counter</h4>
          <div style="display:flex;gap:6px;">
            <button type="button" class="s11-pill" data-prev>السابق</button>
            <button type="button" class="s11-pill is-active" data-next>الخطوة التالية</button>
          </div>
        </div>
        <p data-step-desc style="margin:6px 0 0;direction:ltr;font-family:var(--font-mono,monospace);font-size:0.83rem;"></p>
        <div class="s11-heap-box" data-heap-box></div>
      </div>
      <div class="s11-grid-2">
        <div class="s11-mini">
          <h4 dir="ltr">Code Table &amp; Frequency Histogram</h4>
          <div class="s11-table-wrap" data-table></div>
        </div>
        <div class="s11-mini">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <h4 style="margin:0;" dir="ltr">Bitstream Codec (Encode &amp; Decode)</h4>
            <button type="button" class="s11-pill is-opt is-active" data-anim-btn>تشغيل الترميز حرفاً بحرف</button>
          </div>
          <p data-sample-label style="margin:6px 0;direction:ltr;font-family:var(--font-mono,monospace);font-size:0.8rem;"></p>
          <div class="s11-bitstream" data-bitstream></div>
          <p data-decoded style="margin:8px 0 0;font-size:0.84rem;"></p>
        </div>
      </div>
    `;
    root.appendChild(card);

    const presets = [
      { id: "algo8", label: "Algo8: BCCABBDDAECCBBAEDDCC" },
      { id: "eerie", label: "Section 8: Eerie eyes..." },
      { id: "clrs", label: "CLRS 100k Task 1" },
      { id: "rooms", label: "Algo8 Task 2: ROOMS / SNOOP" },
      { id: "custom", label: "Custom Text" }
    ];

    let active = "algo8";
    let stepIdx = 0;
    let animTimer = null;
    let currentData = null;

    const presetWrap = card.querySelector("[data-presets]");
    const customRow = card.querySelector("[data-custom-row]");
    const customInput = card.querySelector("[data-custom-input]");
    const kpiWrap = card.querySelector("[data-kpis]");
    const stepDesc = card.querySelector("[data-step-desc]");
    const heapBox = card.querySelector("[data-heap-box]");
    const tableWrap = card.querySelector("[data-table]");
    const sampleLabel = card.querySelector("[data-sample-label]");
    const bitstreamEl = card.querySelector("[data-bitstream]");
    const decodedEl = card.querySelector("[data-decoded]");

    function getPresetData(id) {
      if (id === "algo8") {
        const text = "BCCABBDDAECCBBAEDDCC";
        const freq = {};
        for (const ch of text) freq[ch] = (freq[ch] || 0) + 1;
        const trace = buildHuffmanTrace(freq, ALGO8_CODES);
        const msgBits = text.split("").map((c) => ALGO8_CODES[c]).join("");
        const tableBits = 5 * 8 + Object.values(ALGO8_CODES).reduce((a, c) => a + c.length, 0);
        return {
          text, freq, codes: ALGO8_CODES, steps: buildHuffmanTrace(freq).steps,
          extractOps: 8, insertOps: 4, n: 5, msgBits,
          totalBits: msgBits.length + tableBits,
          asciiBits: text.length * 8,
          note: `Message: ${msgBits.length} + Table: ${tableBits} = ${msgBits.length + tableBits} bits (vs 160 ASCII, 115 fixed 3-bit)`
        };
      }
      if (id === "eerie") {
        const text = "Eerie eyes seen near lake.";
        const freq = {};
        for (const ch of text) freq[ch] = (freq[ch] || 0) + 1;
        const build = buildHuffmanTrace(freq);
        const msgBits = text.split("").map((c) => EERIE_CODES[c]).join("");
        return {
          text, freq, codes: EERIE_CODES, steps: build.steps,
          extractOps: build.extractOps, insertOps: build.insertOps, n: build.n, msgBits,
          totalBits: msgBits.length,
          asciiBits: text.length * 8,
          note: `Encoded message = 84 bits vs 208 ASCII bits (59.6% saved, Section 8 Slides 27 & 40)`
        };
      }
      if (id === "clrs") {
        const build = buildHuffmanTrace(CLRS_FREQS);
        const huffBits = (45 * 1 + 13 * 3 + 12 * 3 + 16 * 3 + 9 * 4 + 5 * 4) * 1000;
        const fixedBits = 100 * 3 * 1000;
        return {
          text: "CLRS 100,000-char file", freq: CLRS_FREQS, codes: build.codes, steps: build.steps,
          extractOps: build.extractOps, insertOps: build.insertOps, n: build.n, msgBits: "(100k chars → 224,000 bits)",
          totalBits: huffBits, asciiBits: fixedBits,
          note: `224,000 bits vs 300,000 fixed 3-bit → 76,000 bits saved! (Algo8 Task 1)`
        };
      }
      if (id === "rooms") {
        const encRooms = "ROOMS".split("").map((c) => ROOMS_CODES[c]).join("");
        const snoopBits = "011000001110";
        const decSnoop = decodeWithCodes(snoopBits, ROOMS_CODES).decoded;
        return {
          text: "ROOMS", freq: { O: 2, R: 1, M: 1, S: 1, N: 0, P: 0 }, codes: ROOMS_CODES,
          steps: [{ desc: "Given fixed prefix table: {O:00, S:01, N:10, M:110, P:1110, R:1111}", heapSnapshot: Object.entries(ROOMS_CODES).map(([k, v]) => ({ label: `${k}=${v}`, freq: v.length })) }],
          extractOps: 0, insertOps: 0, n: 6, msgBits: encRooms,
          totalBits: encRooms.length, asciiBits: 5 * 8,
          note: `Decode 011000001110 → "${decSnoop}" | Encode "ROOMS" → ${encRooms} (${encRooms.length} bits)`
        };
      }
      const text = customInput.value || "a";
      const freq = {};
      for (const ch of text) freq[ch] = (freq[ch] || 0) + 1;
      const build = buildHuffmanTrace(freq);
      const msgBits = text.split("").map((c) => build.codes[c]).join("");
      return {
        text, freq, codes: build.codes, steps: build.steps,
        extractOps: build.extractOps, insertOps: build.insertOps, n: build.n, msgBits,
        totalBits: msgBits.length, asciiBits: text.length * 8,
        note: build.singleChar ? "حالة حرف وحيد: تمت حمايته بإعطائه الرمز \"0\" بدلاً من السلسلة الفارغة \"\"!" : `Custom Huffman: ${msgBits.length} bits vs ${text.length * 8} ASCII bits`
      };
    }

    function renderStep() {
      const steps = currentData.steps;
      const s = steps[stepIdx] || steps[0];
      stepDesc.textContent = `[Step ${stepIdx + 1}/${steps.length}] ${s.desc}`;
      heapBox.innerHTML = s.heapSnapshot
        .map((n, i) => `<span class="s11-node-chip${i < 2 ? " is-min" : ""}">${esc(formatSym(n.label))}:${n.freq}</span>`)
        .join("");
    }

    function render() {
      if (animTimer) { clearInterval(animTimer); animTimer = null; }
      presetWrap.innerHTML = "";
      presets.forEach((p) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `s11-pill${p.id === active ? " is-active" : ""}`;
        b.dir = "ltr";
        b.textContent = p.label;
        b.addEventListener("click", () => { active = p.id; stepIdx = 0; render(); });
        presetWrap.appendChild(b);
      });
      customRow.hidden = active !== "custom";
      currentData = getPresetData(active);
      stepIdx = Math.min(stepIdx, currentData.steps.length - 1);

      const savedPct = currentData.asciiBits > 0
        ? (((currentData.asciiBits - currentData.totalBits) / currentData.asciiBits) * 100).toFixed(1)
        : "0.0";

      kpiWrap.innerHTML = `
        <div class="s11-kpi good">
          <div class="s11-kpi-lbl">حجم Huffman</div>
          <div class="s11-kpi-val" dir="ltr">${currentData.totalBits.toLocaleString()} bits</div>
        </div>
        <div class="s11-kpi">
          <div class="s11-kpi-lbl">المقارنة المرجعية (ASCII / Fixed)</div>
          <div class="s11-kpi-val" dir="ltr">${currentData.asciiBits.toLocaleString()} bits (${savedPct}% saved)</div>
        </div>
        <div class="s11-kpi">
          <div class="s11-kpi-lbl">عمليات Min-Heap</div>
          <div class="s11-kpi-val" dir="ltr" style="font-size:0.95rem;">${currentData.extractOps} EXTRACT + ${currentData.insertOps} INSERT</div>
        </div>
      `;

      renderStep();

      const rows = Object.entries(currentData.codes).map(([ch, code]) => {
        const f = currentData.freq[ch] || 0;
        return `<tr><td dir="ltr"><strong>${esc(formatSym(ch))}</strong></td><td>${f}</td><td dir="ltr"><code>${esc(code)}</code></td><td>${code.length}</td><td>${f * code.length}</td></tr>`;
      }).join("");
      tableWrap.innerHTML = `
        <table class="s11-table">
          <thead><tr><th>Char</th><th>Freq</th><th>Code</th><th>Len</th><th>Bits</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `;

      sampleLabel.textContent = currentData.note;
      bitstreamEl.textContent = currentData.msgBits;
      if (active === "clrs") {
        decodedEl.innerHTML = `تحقق: <span dir="ltr" class="inline-ltr">100,000 × 2.24 = 224,000 bits</span> مقابل <span dir="ltr" class="inline-ltr">300,000 bits</span>.`;
      } else {
        const dec = decodeWithCodes(currentData.msgBits, currentData.codes);
        decodedEl.innerHTML = `فك التشفير (Round-Trip): <strong dir="ltr" class="inline-ltr">"${esc(dec.decoded)}"</strong> ${dec.decoded === currentData.text ? "✓" : "✗"}`;
      }
    }

    card.querySelector("[data-prev]").addEventListener("click", () => {
      if (stepIdx > 0) { stepIdx -= 1; renderStep(); }
    });
    card.querySelector("[data-next]").addEventListener("click", () => {
      if (stepIdx < currentData.steps.length - 1) { stepIdx += 1; renderStep(); }
    });
    card.querySelector("[data-custom-apply]").addEventListener("click", () => { stepIdx = 0; render(); });
    card.querySelector("[data-anim-btn]").addEventListener("click", () => {
      if (active === "clrs" || !currentData) return;
      if (animTimer) clearInterval(animTimer);
      let idx = 0;
      const chars = currentData.text.split("");
      animTimer = setInterval(() => {
        if (idx >= chars.length) {
          clearInterval(animTimer);
          animTimer = null;
          bitstreamEl.textContent = currentData.msgBits;
          return;
        }
        const before = chars.slice(0, idx).map((c) => currentData.codes[c]).join("");
        const cur = currentData.codes[chars[idx]];
        bitstreamEl.innerHTML = `${esc(before)}<span class="s11-bit-active">${esc(cur)}</span>`;
        idx += 1;
      }, 260);
    });

    render();
  }

  function mountStage11(container) {
    injectStage11Styles();
    registerStage11Sources();
    container.innerHTML = "";

    const header = document.createElement("div");
    header.className = "card";
    header.innerHTML = `
      <span class="eyebrow" dir="ltr">STAGE 11 OF 14 • GREEDY ALGORITHMS, ACTIVITY SELECTION &amp; HUFFMAN CODING</span>
      <h2 class="stage-title">مسائل التحسين والخوارزميات الجشعة وترميز هوفمان</h2>
      <p class="section-sub">
        يمزج هذا الدرس بين <span dir="ltr" class="inline-ltr">Algo8_Greedy_Huffman.pdf</span> و<span dir="ltr" class="inline-ltr">Section 8.pdf</span>
        ومحاضرة <span dir="ltr" class="inline-ltr">Activity Selection</span> لتفهم متى ينجح الاختيار الجشع ومتى ينهار.
      </p>
      <div class="s11-grid-3" style="margin-top:12px;">
        <div class="s11-mini">
          <h4>Feasible vs. Optimal</h4>
          <p><strong>الحل الممكن</strong> يحقق القيود فقط، أما <strong>الحل الأمثل</strong> فهو حل ممكن يحقق القيمة الدنيا أو القصوى للهدف.</p>
        </div>
        <div class="s11-mini">
          <h4>Greedy-Choice Property</h4>
          <p>يمكن الوصول إلى حل أمثل عالمياً عبر اتخاذ أفضل خيار محلي حالياً دون التراجع عنه أو انتظار نتائج المسائل الفرعية.</p>
        </div>
        <div class="s11-mini">
          <h4>Optimal Substructure</h4>
          <p>الحل الأمثل للمسألة الكبيرة يحتوي داخله على حلول مثلى لمسائلها الفرعية — وهو القاسم المشترك مع البرمجة الديناميكية.</p>
        </div>
      </div>
      <div class="s11-errata" style="margin-top:12px;">
        <strong>ملاحظة توثيقية (Zero Fabrication):</strong>
        الملفان <span dir="ltr" class="inline-ltr">Algo8_Greedy_Huffman.pdf</span> و<span dir="ltr" class="inline-ltr">Section 8.pdf</span> موثّقان محلياً وتم استخراج كل أرقامهما مباشرةً،
        أما <span dir="ltr" class="inline-ltr">Algorithms Lecture 8.pdf</span> فغير مرفق حالياً في <span dir="ltr" class="inline-ltr">Algo/SRC/</span> وتم تمييزه بتنبيه داخل مكتبة المصادر.
      </div>
    `;
    container.appendChild(header);

    // Embed 3 Source-Cited SVG Figures
    if (window.LabApp && typeof window.LabApp.renderFigure === "function") {
      window.LabApp.renderFigure(container, {
        title: "Figure 11.1 — Activity Selection Exchange Proof & Paradigm Comparison",
        badge: "Lecture 8 • pp. 16, 18, 23–24",
        badgeTone: "amber",
        src: "assets/stage11/fig11_1_activity_selection_and_paradigms.svg",
        caption: "Figure 11.1 — Activity Selection Exchange Proof & Paradigm Comparison (Source: Algorithms Lecture 8.pdf, pp. 16, 18, 23–24)."
      });
      window.LabApp.renderFigure(container, {
        title: "Figure 11.2 — Feasible/Optimal Space, Coin Trap & Huffman O(n lg n)",
        badge: "Algo8 + Section 8 p.69",
        badgeTone: "emerald",
        src: "assets/stage11/fig11_2_feasible_coin_and_huffman_cost.svg",
        caption: "Figure 11.2 — Feasible/Optimal Space, Greedy Counterexample & Huffman O(n lg n) Analysis (Sources: Algo8_Greedy_Huffman.pdf, pp. 3–4, 9, 15–16; Section 8.pdf, p. 69)."
      });
      window.LabApp.renderFigure(container, {
        title: "Figure 11.3 — Full Huffman Tree for 'Eerie eyes seen near lake.'",
        badge: "Section 8 • Slides 27 & 40",
        badgeTone: "emerald",
        src: "assets/stage11/fig11_3_eerie_eyes_tree.svg",
        caption: "Figure 11.3 — Full Huffman Tree for 'Eerie eyes seen near lake.' (Source: Section 8.pdf, pp. 27, 40)."
      });
    }

    // Interactive Playgrounds
    mountModuleA(container);
    mountModuleB(container);
    mountModuleC(container);

    // Side-by-Side Working vs. Failing
    if (window.LabApp && typeof window.LabApp.renderWorkingVsFailing === "function") {
      window.LabApp.renderWorkingVsFailing(container, {
        title: "النمط الصحيح مقابل 4 أعطال حقيقية في الخوارزميات الجشعة وهوفمان",
        subtitle: "كل حالة فشل هنا مُعاد إنتاجها فعلياً داخل lab/stage11_greedy_huffman/broken_demo.py.",
        working: {
          title: "Earliest-Finish Activity Selection + Prefix-Free heapq Huffman",
          summary: "فرز الأنشطة حسب وقت الانتهاء E_i يضمن حلاً أمثل بـ O(n log n)، وبناء شجرة Huffman عبر heapq مع حماية حالة الحرف الوحيد (\"0\") يضمن فك تشفير خالٍ من الالتباس.",
          code: `def activity_selection(acts):
    picked, last_end = [], -math.inf
    for name, s, e in sorted(acts, key=lambda x: (x[2], x[1])):
        if s >= last_end:
            picked.append((name, s, e))
            last_end = e
    return picked

def build_huffman_codes(text):
    freq = Counter(text)
    if len(freq) == 1:
        return {next(iter(freq)): "0"}  # single-symbol guard`,
          metrics: "Activity: O(n log n) | Huffman: O(n lg n) | 97 vs 160 bits | 84 vs 208 bits"
        },
        failingList: [
          {
            title: "Wrong Greedy Heuristic (Activity Selection)",
            summary: "الفرز حسب Earliest Start أو Shortest Duration قد يختار نشاطاً طويلاً أو متوسطاً يمنع أنشطة أخرى.",
            code: `# Earliest Start on [(0,10),(1,3),(4,6),(7,9)]
picked = [(0,10)]  # count=1 != optimal 3!`,
            impact: "فشل المثالية: --mode wrong_activity"
          },
          {
            title: "Coin Change Greedy Suboptimality",
            summary: "في نظام العملات {1, 3, 4} للهدف 6، اختيار أكبر عملة أولاً ينتج 4+1+1 (3 عملات) بدل 3+3 (عملتان).",
            code: `greedy_coins([1, 3, 4], 6)  # -> [4, 1, 1] (3 != 2)`,
            impact: "حل غير أمثل: --mode coin_change"
          },
          {
            title: "Non-Prefix Code Corruption",
            summary: "إسناد A=0, B=1, C=01 يجعل الكود 01 غير فريد؛ \"CAB\" يُرمَّز \"0101\" ويُفَك صامتاً إلى \"ABAB\".",
            code: `codes = {"A": "0", "B": "1", "C": "01"}
decode(encode("CAB"))  # -> "ABAB" != "CAB"!`,
            impact: "تلف بيانات صامت: --mode non_prefix"
          },
          {
            title: "Single-Character Huffman Crash",
            summary: "الخوارزمية الساذجة على \"AAAAA\" لا تنفذ حلقة الدمج فتُرجِع كوداً فارغاً \"\" وتنتج 0 بت.",
            code: `naive_huffman("AAAAA")  # -> {"A": ""}
encode("AAAAA")  # -> "" (fails round-trip!)`,
            impact: "فشل Round-Trip: --mode single_char"
          }
        ]
      });
    }

    // Real Runtime Lab Card
    const labCard = document.createElement("section");
    labCard.className = "card";
    labCard.innerHTML = `
      <span class="eyebrow" dir="ltr">REAL RUNTIME LAB • lab/stage11_greedy_huffman/</span>
      <h3 class="section-title">تشغيل المختبر الحقيقي في Docker / Python</h3>
      <pre class="code-block" dir="ltr">cd tutor_cs301/lab
# Verified solution (Lecture 8, Algo8 97 bits, Section 8 84 bits, CLRS 224k, sample_text.txt)
docker compose run --rm algo-lab python3 stage11_greedy_huffman/fixed_demo.py

# Reproduce all 4 real failures
docker compose run --rm algo-lab python3 stage11_greedy_huffman/broken_demo.py --mode wrong_activity
docker compose run --rm algo-lab python3 stage11_greedy_huffman/broken_demo.py --mode coin_change
docker compose run --rm algo-lab python3 stage11_greedy_huffman/broken_demo.py --mode non_prefix
docker compose run --rm algo-lab python3 stage11_greedy_huffman/broken_demo.py --mode single_char</pre>
    `;
    container.appendChild(labCard);

    // 3-Question Micro-Check Gate
    if (window.LabApp && typeof window.LabApp.renderMicroCheck === "function") {
      window.LabApp.renderMicroCheck(container, {
        stageId: STAGE_ID,
        title: "بوابة التحقق السريع للمرحلة 11 (تفتح المرحلة 12)",
        description: "أجب عن الأسئلة الثلاثة بدقة لفتح المرحلة التالية وحفظ تقدّمك في CurriculumState.microChecks[\"11\"].",
        questions: [
          {
            id: "s11_q1",
            prompt: "في مسألة اختيار الأنشطة (Activity Selection)، لماذا يضمن الفرز حسب وقت الانتهاء المبكر E_i الحل الأمثل بينما يفشل الفرز حسب S_i أو أقصر مدة؟",
            options: [
              "لأنه يترك أكبر قدر ممكن من الوقت المتبقي للأنشطة القادمة (ويُثبت عبر Exchange Argument بتبديل أول نشاط مختلف دون تقليل حجم الحل).",
              "لأن الأنشطة التي تنتهي مبكراً تكون دائماً أقصر مدة زمنية.",
              "لأن الفرز حسب S_i يتطلب زمناً أسّياً O(2^n).",
              "لأن Earliest Finish يضمن عدم وجود أي تداخل حتى لو لم نتحقق من الشرط s >= last_end."
            ],
            answerIndex: 0,
            explanation: "باستخدام Exchange Argument، استبدال نشاط في حل أمثل S' بالنشاط الذي ينتهي مبكراً E_i يحافظ على عدم التداخل وحجم الحل |S| = |S'|."
          },
          {
            id: "s11_q2",
            prompt: "ما السبب الدقيق لتعقيد الزمن T(n) = O(n lg n) في خوارزمية HUFFMAN(C) باستخدام Min-Heap (Section 8.pdf p. 69)؟",
            options: [
              "لأن BUILD-MIN-HEAP يستغرق O(n²) والحلقة تنفذ n مرة.",
              "لأن BUILD-MIN-HEAP يستغرق O(n)، ثم الحلقة تنفذ (n-1) تكراراً وفي كل تكرار عمليتا EXTRACT-MIN وعملية INSERT بتكلفة O(lg n).",
              "لأن البحث عن الرموز في الشجرة يستهلك O(n²) عند فك التشفير.",
              "لأن الفرز الأولي يعيد بناء الكومة في كل خطوة."
            ],
            answerIndex: 1,
            explanation: "التكلفة الإجمالية هي O(n) + 3(n-1)O(lg n) = O(n lg n)."
          },
          {
            id: "s11_q3",
            prompt: "في مهمة CLRS 100k (Algo8 Task 1: a:45, b:13, c:12, d:16, e:9, f:5 بالآلاف)، كم يستهلك ترميز Huffman مقارنة بالترميز الثابت 3-bit؟",
            options: [
              "300,000 بت لـ Huffman مقابل 224,000 بت للثابت.",
              "240,000 بت لـ Huffman مقابل 300,000 بت للثابت (توفير 60,000).",
              "224,000 بت لـ Huffman مقابل 300,000 بت للثابت (توفير 76,000 بت).",
              "160,000 بت لـ Huffman مقابل 208,000 بت لـ ASCII."
            ],
            answerIndex: 2,
            explanation: "(45×1 + 13×3 + 12×3 + 16×3 + 9×4 + 5×4) × 1000 = 224,000 بت مقابل 100,000 × 3 = 300,000 بت (توفير 76,000 بت)."
          }
        ]
      });
    }
  }

  window.LabApp.registerStage(STAGE_ID, {
    mount: mountStage11
  });
})();
