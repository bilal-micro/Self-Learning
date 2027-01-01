/* CS301 Stage 10 — Dynamic Programming: Overlapping Subproblems, Principle of Optimality,
 * Multi-Stage Shortest Path (NY→LA), Airplane Inventory Scheduling & 4-Course Resource Allocation.
 */
(function () {
  "use strict";

  const STAGE_ID = 10;

  const CITY_META = {
    1: { name: "New York", stage: 1, x: 76, y: 175 },
    2: { name: "Columbus", stage: 2, x: 242, y: 78 },
    3: { name: "Nashville", stage: 2, x: 242, y: 175 },
    4: { name: "Louisville", stage: 2, x: 242, y: 272 },
    5: { name: "Kansas City", stage: 3, x: 422, y: 78 },
    6: { name: "Omaha", stage: 3, x: 422, y: 175 },
    7: { name: "Dallas", stage: 3, x: 422, y: 272 },
    8: { name: "Denver", stage: 4, x: 602, y: 122 },
    9: { name: "San Antonio", stage: 4, x: 602, y: 230 },
    10: { name: "Los Angeles", stage: 5, x: 764, y: 175 }
  };

  const DEFAULT_EDGES = [
    [1, 2, 550], [1, 3, 900], [1, 4, 770],
    [2, 5, 680], [2, 6, 790], [2, 7, 1050],
    [3, 5, 580], [3, 6, 760], [3, 7, 660],
    [4, 5, 510], [4, 6, 700], [4, 7, 830],
    [5, 8, 610], [5, 9, 790], [6, 8, 540], [7, 9, 270],
    [8, 10, 1030], [9, 10, 1390]
  ];

  const DEFAULT_POINTS = [
    [3, 5, 6],
    [5, 5, 8],
    [2, 6, 7],
    [2, 6, 7]
  ];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function injectStage10Styles() {
    if (document.getElementById("stage10-styles")) return;
    const style = document.createElement("style");
    style.id = "stage10-styles";
    style.textContent = `
      .s10-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      .s10-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .s10-mini-card { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; padding: 12px; background: var(--bg-page, #f8fafc); min-width: 0; }
      .s10-mini-card h4 { margin: 0 0 6px; font-size: 0.95rem; }
      .s10-mini-card p { margin: 0; font-size: 0.875rem; color: var(--text-muted, #475569); line-height: 1.55; }
      .s10-errata { border: 1px solid #f59e0b; background: #fffbeb; color: #78350f; border-radius: 12px; padding: 14px 16px; }
      .s10-errata h3 { margin: 0 0 8px; font-size: 1rem; color: #92400e; }
      .s10-errata ul { margin: 0; padding-inline-start: 20px; font-size: 0.9rem; line-height: 1.65; }
      .s10-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 12px; }
      .s10-svg-wrap { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: #f8fafc; overflow-x: auto; padding: 8px; }
      .s10-svg-wrap svg { width: 100%; height: auto; display: block; min-width: 640px; }
      .s10-edge-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 8px; margin-top: 12px; }
      .s10-edge-item { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 8px; border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 8px; background: #fff; font-size: 0.82rem; font-family: var(--font-mono, monospace); }
      .s10-edge-item.is-opt { border-color: #059669; background: #ecfdf5; color: #065f46; font-weight: 700; }
      .s10-edge-item input, .s10-num-input { width: 58px; padding: 3px 5px; border: 1px solid #cbd5e1; border-radius: 6px; font-family: var(--font-mono, monospace); font-size: 0.82rem; text-align: center; background: #fff; color: #0f172a; }
      .s10-table-wrap { overflow-x: auto; margin-top: 10px; }
      .s10-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
      .s10-table th, .s10-table td { border: 1px solid var(--border-subtle, #e2e8f0); padding: 7px 9px; text-align: center; font-variant-numeric: tabular-nums; }
      .s10-table th { background: #0f172a; color: #fff; font-weight: 600; white-space: nowrap; }
      .s10-table tr.is-opt td { background: #d1fae5; color: #065f46; font-weight: 700; }
      .s10-table td.is-opt { background: #d1fae5; color: #065f46; font-weight: 700; }
      .s10-trace-strip { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; align-items: center; }
      .s10-trace-step { padding: 7px 10px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; font-size: 0.82rem; direction: ltr; transition: transform 180ms ease, background 180ms ease; }
      .s10-trace-step.is-active { background: #059669; border-color: #047857; color: #fff; font-weight: 700; transform: translateY(-2px); }
      .s10-kpi-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 12px 0; }
      .s10-kpi { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; padding: 10px 12px; background: #fff; text-align: center; }
      .s10-kpi-label { font-size: 0.78rem; color: var(--text-muted, #475569); }
      .s10-kpi-val { font-size: 1.25rem; font-weight: 800; color: #0f172a; margin-top: 2px; font-variant-numeric: tabular-nums; }
      .s10-kpi.is-good { background: #ecfdf5; border-color: #a7f3d0; }
      .s10-kpi.is-good .s10-kpi-val { color: #065f46; }
      .s10-kpi.is-bad { background: #fef2f2; border-color: #fecaca; }
      .s10-kpi.is-bad .s10-kpi-val { color: #991b1b; }
      .s10-inv-tables { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 10px; }
      .s10-alloc-tables { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }
      @media (max-width: 900px) {
        .s10-grid-2, .s10-grid-4, .s10-inv-tables, .s10-alloc-tables { grid-template-columns: 1fr; }
        .s10-kpi-row { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  function registerStage10Sources() {
    if (!window.LabApp || typeof window.LabApp.addSources !== "function") return;
    window.LabApp.addSources("layer1", [
      {
        title: "Algorithms Lecture 7.pdf (CS301 — Dynamic Programming, pp. 1–33)",
        status: "missing",
        badge: "مفقود محلياً",
        summary: "الملف غير موجود داخل Algo/SRC/ حالياً (الموجود باسم Algo7.pdf هو Section 7 الخاص بخوارزميات Dijkstra وBellman-Ford). تم بناء الشرح والأرقام والأخطاء الموثقة (ص 17، 18، 20) بناءً على مواصفة المستخدم مع التحقق الحسابي الكامل بالبرمجة."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "CLRS 4th Ed. — Chapter 15/14: Dynamic Programming",
        status: "verified",
        badge: "مرجع دولي",
        url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        summary: "الخصائص الأساسية (Optimal Substructure & Overlapping Subproblems)، والخطوات الأربع لبناء خوارزمية برمجة ديناميكية."
      }
    ]);
    window.LabApp.addSources("layer3", [
      {
        title: "MIT OCW 6.006 (Spring 2020) — Dynamic Programming (SRTBOT)",
        status: "verified",
        badge: "OCW",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        summary: "إطار SRTBOT: Subproblems, Relate, Topological order, Base cases, Original problem, Time analysis."
      },
      {
        title: "Jeff Erickson — Algorithms, Ch. 3: Dynamic Programming",
        status: "verified",
        badge: "Open Book",
        url: "https://jeffe.cs.illinois.edu/teaching/algorithms/",
        summary: "بناء علاقات التكرار (Recurrence)، إزالة الاعتماد غير الضروري، وإعادة بناء الحل الأمثل."
      }
    ]);
  }

  function solveNyLa(edgeWeights) {
    const f = { 10: 0 };
    const nextNode = {};
    const stageDetails = { 4: [], 3: [], 2: [], 1: [] };
    const stagesOrder = [
      { t: 4, nodes: [8, 9] },
      { t: 3, nodes: [5, 6, 7] },
      { t: 2, nodes: [2, 3, 4] },
      { t: 1, nodes: [1] }
    ];

    stagesOrder.forEach(({ t, nodes }) => {
      nodes.forEach((u) => {
        const cands = [];
        edgeWeights.forEach(([a, b, c]) => {
          if (a === u && Number.isFinite(f[b])) {
            cands.push({ v: b, c, total: c + f[b] });
          }
        });
        cands.sort((x, y) => x.total - y.total);
        const best = cands[0];
        f[u] = best.total;
        nextNode[u] = best.v;
        stageDetails[t].push({ u, best, cands });
      });
    });

    const path = [1];
    while (path[path.length - 1] !== 10 && path.length <= 6) {
      path.push(nextNode[path[path.length - 1]]);
    }
    const optEdges = new Set();
    for (let i = 0; i < path.length - 1; i++) {
      optEdges.add(`${path[i]}-${path[i + 1]}`);
    }
    return { f, nextNode, stageDetails, path, optEdges, totalCost: f[1] };
  }

  function solveAirplaneInventory(holdingCost) {
    const d = [1, 2, 1];
    const p = [3, 5, 4];
    const K = 10;
    const maxP = 3;
    const maxI = 2;
    const INF = 1e9;
    const f = [null, {}, {}, {}, { 0: 0, 1: 0, 2: 0 }];
    const xStar = [null, {}, {}, {}];
    const rowsByStage = { 3: [], 2: [], 1: [] };

    for (let t = 3; t >= 1; t--) {
      const states = t === 1 ? [0] : [0, 1, 2];
      states.forEach((i) => {
        let bestCost = INF;
        let bestX = null;
        const tries = [];
        for (let x = 0; x <= maxP; x++) {
          const j = i + x - d[t - 1];
          if (j >= 0 && j <= maxI) {
            const prodCost = x > 0 ? K + p[t - 1] * x : 0;
            const holdCost = holdingCost * j;
            const total = prodCost + holdCost + f[t + 1][j];
            tries.push({ x, j, prodCost, holdCost, total });
            if (total < bestCost) {
              bestCost = total;
              bestX = x;
            }
          }
        }
        f[t][i] = bestCost;
        xStar[t][i] = bestX;
        rowsByStage[t].push({ i, bestCost, bestX, tries });
      });
    }

    const schedule = [];
    let inv = 0;
    for (let t = 1; t <= 3; t++) {
      const x = xStar[t][inv];
      const nextInv = inv + x - d[t - 1];
      schedule.push({ t, i: inv, x, d: d[t - 1], nextInv });
      inv = nextInv;
    }

    const naiveCost = d.reduce((acc, qty, idx) => acc + (qty > 0 ? K + p[idx] * qty : 0), 0);
    return { f, xStar, rowsByStage, schedule, optCost: f[1][0], naiveCost, savings: naiveCost - f[1][0] };
  }

  function solveAllocation(pts) {
    const f = [null, {}, {}, {}, {}, { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }];
    const xStar = [null, {}, {}, {}, {}];
    const feasibleStates = { 4: [1, 2, 3], 3: [2, 3, 4], 2: [3, 4, 5], 1: [6] };
    const tables = {};

    for (let n = 4; n >= 1; n--) {
      tables[n] = [];
      feasibleStates[n].forEach((s) => {
        let bestVal = -1;
        let bestX = [];
        const cands = [];
        for (let x = 1; x <= 3; x++) {
          const rem = s - x;
          if (rem >= 0 && f[n + 1][rem] !== undefined) {
            const val = pts[n - 1][x - 1] + f[n + 1][rem];
            cands.push({ x, rem, val });
            if (val > bestVal) {
              bestVal = val;
              bestX = [x];
            } else if (val === bestVal) {
              bestX.push(x);
            }
          }
        }
        f[n][s] = bestVal;
        xStar[n][s] = bestX[0];
        tables[n].push({ s, bestVal, bestX, cands });
      });
    }

    const trace = [];
    let rem = 6;
    for (let n = 1; n <= 4; n++) {
      const x = xStar[n][rem];
      const gain = pts[n - 1][x - 1];
      trace.push({ n, s: rem, x, gain, nextS: rem - x });
      rem -= x;
    }
    return { f, xStar, tables, trace, totalPoints: f[1][6] };
  }

  function mountStage10(container) {
    injectStage10Styles();
    registerStage10Sources();
    container.innerHTML = "";

    // Hero
    const hero = document.createElement("header");
    hero.className = "card stage-hero";
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr">STAGE 10 • DYNAMIC PROGRAMMING (CLRS CH. 15 / LECTURE 7)</span>
      <h2 class="stage-title">البرمجة الديناميكية: المسائل الفرعية المتداخلة ومبدأ المثالية</h2>
      <p class="section-sub">تعرّف على الفرق الجوهري بين <span dir="ltr" class="inline-ltr">Divide &amp; Conquer</span> و<span dir="ltr" class="inline-ltr">Dynamic Programming</span>، وطبّق منهجية الخطوات الأربع على مسائل المحاضرة السابعة الثلاث كاملةً: أقصر مسار من نيويورك إلى لوس أنجلوس، وجدولة مخزون الطائرات، وتوزيع أيام المذاكرة.</p>
      <div class="meta-chips">
        <span class="chip chip-emerald inline-ltr" dir="ltr">NY→LA: 2870 mi</span>
        <span class="chip chip-emerald inline-ltr" dir="ltr">Inventory: 33 vs 47</span>
        <span class="chip chip-emerald inline-ltr" dir="ltr">Allocation: 20 pts</span>
        <span class="chip chip-amber">ملاحظة مصدر: Algo7.pdf المحلي هو Dijkstra/Bellman-Ford وليس Lecture 7</span>
      </div>
    `;
    container.appendChild(hero);

    // Core Foundations
    const core = document.createElement("section");
    core.className = "card";
    core.innerHTML = `
      <h3 class="section-title">الأساس النظري: مقارنة <span dir="ltr" class="inline-ltr">D&amp;C</span> مقابل <span dir="ltr" class="inline-ltr">DP</span> ومنهجية الخطوات الأربع</h3>
      <div class="s10-grid-2" style="margin-bottom:14px;">
        <div class="s10-mini-card">
          <h4>فرّق تسُد (<span dir="ltr" class="inline-ltr">Divide &amp; Conquer</span>)</h4>
          <p>تقسم المسألة إلى مسائل فرعية <strong>مستقلة غير متداخلة</strong> (<span dir="ltr" class="inline-ltr">disjoint</span>)، تحل كل واحدة منها بشكل منفصل (مثل <span dir="ltr" class="inline-ltr">Merge Sort</span>) ولا حاجة لتخزين نتائجها.</p>
        </div>
        <div class="s10-mini-card" style="border-color:#a7f3d0;background:#ecfdf5;">
          <h4>البرمجة الديناميكية (<span dir="ltr" class="inline-ltr">Dynamic Programming</span>)</h4>
          <p>تعالج مسائل ذات <strong>مسائل فرعية متداخلة</strong> (<span dir="ltr" class="inline-ltr">overlapping subproblems</span>) وبنية مثالية (<span dir="ltr" class="inline-ltr">optimal substructure</span>)، فتحل كل <span dir="ltr" class="inline-ltr">(stage, state)</span> مرة واحدة وتخزّنها في جدول لتحويل الزمن الأسّي إلى كثير حدود.</p>
        </div>
      </div>
      <div class="s10-grid-4">
        <div class="s10-mini-card"><h4>1) البنية المثالية</h4><p>توصيف هيكل الحل الأمثل ومبدأ المثالية: أي ذيل لمسار أمثل يجب أن يكون أمثل لنفس الحالة.</p></div>
        <div class="s10-mini-card"><h4>2) التعريف التكراري</h4><p>تحديد <span dir="ltr" class="inline-ltr">Stage, State, Decision</span> ومعادلة بلمان: <span dir="ltr" class="inline-ltr">f_t(s)</span>.</p></div>
        <div class="s10-mini-card"><h4>3) بناء الجدول</h4><p>حساب القيم من الأسفل للأعلى أو بالرجوع للخلف (<span dir="ltr" class="inline-ltr">Backward Recursion</span>) دون تكرار.</p></div>
        <div class="s10-mini-card"><h4>4) إعادة البناء</h4><p>تتبع القرارات المحفوظة <span dir="ltr" class="inline-ltr">x_t*</span> للأمام لاستخراج المسار أو الجدول الكامل.</p></div>
      </div>
    `;
    container.appendChild(core);

    // Verified Slide Errata Notice
    const errata = document.createElement("aside");
    errata.className = "s10-errata";
    errata.setAttribute("role", "note");
    errata.innerHTML = `
      <h3>⚠ تنبيه تصحيحات شرائح المحاضرة السابعة (<span dir="ltr" class="inline-ltr">Verified Slide Errata Notice</span>)</h3>
      <ul>
        <li><strong>ص 17–18:</strong> خطأ طباعي في الأدلة السفلية <span dir="ltr" class="inline-ltr">c_35, c_25</span> — المقصود الصحيح هو <span dir="ltr" class="inline-ltr">c_25, c_26</span>.</li>
        <li><strong>ص 18:</strong> كُتب <span dir="ltr" class="inline-ltr">c_39</span> — والمقصود الصحيح هو الحافة الفعلية <span dir="ltr" class="inline-ltr">c_37</span> (من ناشفيل إلى دالاس).</li>
        <li><strong>ص 20:</strong> ظهر الجمع <span dir="ltr" class="inline-ltr">900 + 220 = 3120</span> — والصحيح حسابياً هو <span dir="ltr" class="inline-ltr">900 + 2220 = 3120</span> لأن <span dir="ltr" class="inline-ltr">f_2(3) = 2220</span>.</li>
      </ul>
    `;
    container.appendChild(errata);

    // Source Figure 10.1
    window.LabApp.renderFigure(container, {
      title: "Figure 10.1 — 5-Stage NY-to-LA Shortest Path Network",
      src: "assets/stage10/fig10_1_ny_to_la_network.svg",
      badge: "Lecture 7, pp. 11, 20*",
      badgeTone: "emerald",
      alt: "5-Stage NY-to-LA Shortest Path Network with 10 cities and 18 edges showing optimal path 1-2-5-8-10 totaling 2870 miles",
      caption: "Figure 10.1 — 5-Stage NY-to-LA Shortest Path Network & Backward DP Solution (Source: Algorithms Lecture 7.pdf, pp. 11, 20).",
      sourceNote: "*المحاضرة المحلية مفقودة من Algo/SRC/"
    });

    // MODULE A: NY -> LA Backward Recursion Stepper
    const modA = document.createElement("section");
    modA.className = "card";
    modA.innerHTML = `
      <h3 class="section-title">الوحدة A — خطوة بخطوة: شبكة <span dir="ltr" class="inline-ltr">NY → LA</span> بالعودة للخلف (<span dir="ltr" class="inline-ltr">Backward Recursion</span>)</h3>
      <p class="section-sub">تنقّل بين المراحل من <span dir="ltr" class="inline-ltr">Stage 4</span> إلى <span dir="ltr" class="inline-ltr">Stage 1</span>، أو عدّل أي مسافة طريق حيّة لملاحظة إعادة حساب المسار الأمثل فوراً.</p>
      <div class="s10-toolbar">
        <button type="button" class="btn btn-secondary" data-step="4">Stage 4 (8,9)</button>
        <button type="button" class="btn btn-secondary" data-step="3">Stage 3 (5,6,7)</button>
        <button type="button" class="btn btn-secondary" data-step="2">Stage 2 (2,3,4)</button>
        <button type="button" class="btn btn-primary" data-step="1">Stage 1 (Optimal)</button>
        <button type="button" class="btn btn-secondary" id="s10-ny-reset">إعادة الأوزان الأصلية</button>
      </div>
      <div class="s10-svg-wrap" id="s10-ny-svg"></div>
      <div id="s10-ny-calc" class="callout-info" style="margin-top:12px;"></div>
      <details style="margin-top:10px;">
        <summary style="cursor:pointer;font-weight:700;font-size:0.9rem;">تعديل أوزان الحواف الـ 18 مباشرةً (Live Highway Mileages)</summary>
        <div class="s10-edge-grid" id="s10-edge-grid"></div>
      </details>
    `;
    container.appendChild(modA);

    let nyEdges = DEFAULT_EDGES.map((e) => e.slice());
    let nyActiveStage = 1;

    function renderNyModule() {
      const sol = solveNyLa(nyEdges);
      const svgWrap = modA.querySelector("#s10-ny-svg");
      const lines = nyEdges.map(([u, v, c]) => {
        const a = CITY_META[u], b = CITY_META[v];
        const isOpt = sol.optEdges.has(`${u}-${v}`);
        const isStageActive = a.stage === nyActiveStage;
        const stroke = isOpt && nyActiveStage === 1 ? "#059669" : isStageActive ? "#2563eb" : "#94a3b8";
        const width = isOpt && nyActiveStage === 1 ? 3.5 : isStageActive ? 2.4 : 1.3;
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        return `
          <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${width}" opacity="${isStageActive || (isOpt && nyActiveStage === 1) ? 1 : 0.45}"/>
          <rect x="${mx - 18}" y="${my - 8}" width="36" height="16" rx="4" fill="${isOpt && nyActiveStage === 1 ? "#d1fae5" : "#fff"}" stroke="${isOpt && nyActiveStage === 1 ? "#059669" : "#cbd5e1"}" stroke-width="0.9"/>
          <text x="${mx}" y="${my + 3.5}" text-anchor="middle" font-size="9.5" font-weight="${isOpt ? 700 : 500}" fill="${isOpt && nyActiveStage === 1 ? "#065f46" : "#334155"}">${c}</text>
        `;
      }).join("");

      const nodes = Object.keys(CITY_META).map((idStr) => {
        const id = Number(idStr);
        const m = CITY_META[id];
        const inStage = m.stage === nyActiveStage;
        const onOpt = nyActiveStage === 1 && sol.path.includes(id);
        const computed = m.stage >= nyActiveStage;
        const fill = onOpt ? "#059669" : inStage ? "#2563eb" : "#fff";
        const stroke = onOpt ? "#064e3b" : inStage ? "#1e40af" : "#64748b";
        const textFill = onOpt || inStage ? "#fff" : "#0f172a";
        return `
          <g>
            <circle cx="${m.x}" cy="${m.y}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
            <text x="${m.x}" y="${m.y + 4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="${textFill}">${id}</text>
            <text x="${m.x}" y="${m.y + 34}" text-anchor="middle" font-size="10" font-weight="600" fill="#0f172a">${m.name}</text>
            ${computed ? `<text x="${m.x}" y="${m.y + 46}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${onOpt ? "#065f46" : "#2563eb"}">f=${sol.f[id]}</text>` : ""}
          </g>
        `;
      }).join("");

      svgWrap.innerHTML = `<svg viewBox="0 0 840 340" dir="ltr" font-family="ui-sans-serif, system-ui, sans-serif">${lines}${nodes}</svg>`;

      const details = sol.stageDetails[nyActiveStage];
      const calcEl = modA.querySelector("#s10-ny-calc");
      calcEl.innerHTML = `
        <strong>حسابات <span dir="ltr" class="inline-ltr">Stage ${nyActiveStage}</span>:</strong>
        <div dir="ltr" style="margin-top:6px;font-family:var(--font-mono,monospace);font-size:0.84rem;line-height:1.7;">
          ${details.map((d) => {
            const opts = d.cands.map((k) => `${k.c}+${sol.f[k.v]}=${k.total}${k.v === d.best.v ? "*" : ""}`).join(", ");
            return `f<sub>${nyActiveStage}</sub>(${d.u} ${CITY_META[d.u].name}) = min{ ${opts} } = <strong>${d.best.total}</strong> → via ${d.best.v}`;
          }).join("<br/>")}
          ${nyActiveStage === 1 ? `<div style="margin-top:6px;color:#065f46;"><strong>Optimal Path: ${sol.path.join(" → ")} | Total = ${sol.totalCost} miles</strong></div>` : ""}
        </div>
      `;

      const edgeGrid = modA.querySelector("#s10-edge-grid");
      edgeGrid.innerHTML = nyEdges.map(([u, v, c], idx) => `
        <label class="s10-edge-item${sol.optEdges.has(`${u}-${v}`) ? " is-opt" : ""}" dir="ltr">
          <span>${u}→${v}</span>
          <input type="number" min="1" max="9999" value="${c}" data-edge-idx="${idx}" aria-label="Mileage ${u} to ${v}"/>
        </label>
      `).join("");

      edgeGrid.querySelectorAll("input").forEach((inp) => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.edgeIdx);
          const val = Math.max(1, Number(inp.value) || 1);
          nyEdges[idx][2] = val;
          renderNyModule();
        });
      });

      modA.querySelectorAll("[data-step]").forEach((btn) => {
        const s = Number(btn.dataset.step);
        btn.className = `btn ${s === nyActiveStage ? "btn-primary" : "btn-secondary"}`;
      });
    }

    modA.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        nyActiveStage = Number(btn.dataset.step);
        renderNyModule();
      });
    });
    modA.querySelector("#s10-ny-reset").addEventListener("click", () => {
      nyEdges = DEFAULT_EDGES.map((e) => e.slice());
      nyActiveStage = 1;
      renderNyModule();
    });
    renderNyModule();

    // MODULE B: Airplane Inventory DP Table Solver
    const modB = document.createElement("section");
    modB.className = "card";
    modB.innerHTML = `
      <h3 class="section-title">الوحدة B — محلل جدولة مخزون الطائرات (<span dir="ltr" class="inline-ltr">Airplane Inventory DP</span> — المحاضرة 7 ص 26)</h3>
      <p class="section-sub">البيانات المسبقة: الطلب <span dir="ltr" class="inline-ltr">[1, 2, 1]</span>، تكلفة الوحدة <span dir="ltr" class="inline-ltr">[3, 5, 4]</span>، تكلفة التجهيز <span dir="ltr" class="inline-ltr">K = 10</span>، أقصى إنتاج <span dir="ltr" class="inline-ltr">3</span>، أقصى مخزون <span dir="ltr" class="inline-ltr">2</span>، المخزون الابتدائي <span dir="ltr" class="inline-ltr">I₀ = 0</span>.</p>
      <div class="s10-toolbar">
        <label for="s10-hold-slider" style="font-size:0.9rem;font-weight:600;">تكلفة التخزين للوحدة (<span dir="ltr" class="inline-ltr">h</span>):</label>
        <input type="range" id="s10-hold-slider" min="0" max="10" step="1" value="0" />
        <strong id="s10-hold-val" class="inline-ltr" dir="ltr">0</strong>
      </div>
      <div class="s10-kpi-row" id="s10-inv-kpis"></div>
      <div class="s10-inv-tables" id="s10-inv-tables"></div>
      <div id="s10-inv-sched" class="callout-info" style="margin-top:12px;"></div>
    `;
    container.appendChild(modB);

    function renderInvModule() {
      const h = Number(modB.querySelector("#s10-hold-slider").value);
      modB.querySelector("#s10-hold-val").textContent = String(h);
      const sol = solveAirplaneInventory(h);
      modB.querySelector("#s10-inv-kpis").innerHTML = `
        <div class="s10-kpi is-good"><div class="s10-kpi-label">DP Optimal Cost</div><div class="s10-kpi-val">${sol.optCost}</div></div>
        <div class="s10-kpi is-bad"><div class="s10-kpi-label">Greedy (Produce = Demand)</div><div class="s10-kpi-val">${sol.naiveCost}</div></div>
        <div class="s10-kpi"><div class="s10-kpi-label">Savings (Greedy − DP)</div><div class="s10-kpi-val">${sol.savings}</div></div>
      `;
      modB.querySelector("#s10-inv-tables").innerHTML = [3, 2, 1].map((t) => {
        const rows = sol.rowsByStage[t].map((r) => `
          <tr class="${t === 1 && r.i === 0 ? "is-opt" : ""}">
            <td>${r.i}</td>
            <td>${r.bestX}</td>
            <td>${r.bestCost}</td>
            <td dir="ltr" style="font-size:0.76rem;">${r.tries.map((k) => `x=${k.x}→${k.total}${k.x === r.bestX ? "*" : ""}`).join(", ")}</td>
          </tr>
        `).join("");
        return `
          <div class="s10-mini-card">
            <h4 dir="ltr">Stage ${t} (f<sub>${t}</sub>)</h4>
            <div class="s10-table-wrap">
              <table class="s10-table"><thead><tr><th>I</th><th>x*</th><th>f*</th><th>Options</th></tr></thead><tbody>${rows}</tbody></table>
            </div>
          </div>
        `;
      }).join("");
      const schedStr = sol.schedule.map((s) => `P${s.t}: produce <strong>${s.x}</strong> (inv ${s.i}→${s.nextInv})`).join("  |  ");
      modB.querySelector("#s10-inv-sched").innerHTML = `<strong>الجدول الأمثل:</strong> <span dir="ltr" class="inline-ltr">${schedStr}</span> — إجمالي الإنتاج: <span dir="ltr" class="inline-ltr">(${sol.schedule.map((s) => s.x).join(", ")})</span> بتكلفة <strong>${sol.optCost}</strong>.`;
    }
    modB.querySelector("#s10-hold-slider").addEventListener("input", renderInvModule);
    renderInvModule();

    // Source Figure 10.2
    window.LabApp.renderFigure(container, {
      title: "Figure 10.2 — 4-Course / 6-Day Backward DP Tables & Forward Trace",
      src: "assets/stage10/fig10_2_resource_allocation_tables.svg",
      badge: "Lecture 7, pp. 28–33*",
      badgeTone: "emerald",
      alt: "4-Course 6-Day Grade-Points matrix with backward DP summary tables Stage 4 to Stage 1 and forward trace x*=(1,1,2,2) totaling 20 points",
      caption: "Figure 10.2 — 4-Course / 6-Day Backward DP Tables & Forward Trace (Source: Algorithms Lecture 7.pdf, pp. 28–33).",
      sourceNote: "*المحاضرة المحلية مفقودة من Algo/SRC/"
    });

    // MODULE C: 4-Course / 6-Day Study Allocation Interactive Table
    const modC = document.createElement("section");
    modC.className = "card";
    modC.innerHTML = `
      <h3 class="section-title">الوحدة C — توزيع الموارد التفاعلي (<span dir="ltr" class="inline-ltr">4 Courses / 6 Days</span>)</h3>
      <p class="section-sub">عدّل مصفوفة النقاط لتحديث الجداول العكسية <span dir="ltr" class="inline-ltr">Stage 4 → Stage 1</span> لحظياً، ثم اضغط لتشغيل التتبع الأمامي خطوة بخطوة.</p>
      <div class="s10-toolbar">
        <button type="button" class="btn btn-primary" id="s10-anim-trace">تشغيل التتبع الأمامي (Animate Forward Trace)</button>
        <button type="button" class="btn btn-secondary" id="s10-alloc-reset">إعادة المصفوفة الأصلية</button>
      </div>
      <div class="s10-table-wrap" id="s10-pts-wrap"></div>
      <div class="s10-alloc-tables" id="s10-alloc-tables"></div>
      <div class="s10-trace-strip" id="s10-trace-strip"></div>
    `;
    container.appendChild(modC);

    let pts = DEFAULT_POINTS.map((r) => r.slice());
    let traceTimer = null;

    function renderAllocModule() {
      const sol = solveAllocation(pts);
      const optByCourse = {};
      sol.trace.forEach((step) => { optByCourse[step.n] = step.x; });

      const ptsRows = pts.map((row, ci) => `
        <tr>
          <th>Course ${ci + 1}</th>
          ${row.map((val, di) => `
            <td class="${optByCourse[ci + 1] === di + 1 ? "is-opt" : ""}">
              <input class="s10-num-input" type="number" min="0" max="20" value="${val}" data-c="${ci}" data-d="${di}" aria-label="Course ${ci + 1} days ${di + 1}"/>
            </td>
          `).join("")}
        </tr>
      `).join("");
      modC.querySelector("#s10-pts-wrap").innerHTML = `<table class="s10-table" dir="ltr"><thead><tr><th>Course \\ Days</th><th>x = 1</th><th>x = 2</th><th>x = 3</th></tr></thead><tbody>${ptsRows}</tbody></table>`;

      modC.querySelectorAll("#s10-pts-wrap input").forEach((inp) => {
        inp.addEventListener("input", () => {
          pts[Number(inp.dataset.c)][Number(inp.dataset.d)] = Math.max(0, Number(inp.value) || 0);
          renderAllocModule();
        });
      });

      const traceStateByStage = {};
      sol.trace.forEach((st) => { traceStateByStage[st.n] = st.s; });

      modC.querySelector("#s10-alloc-tables").innerHTML = [4, 3, 2, 1].map((n) => `
        <div class="s10-mini-card">
          <h4 dir="ltr">Stage ${n} (f<sub>${n}</sub>)</h4>
          <table class="s10-table" dir="ltr">
            <thead><tr><th>s</th><th>f*</th><th>x*</th></tr></thead>
            <tbody>
              ${sol.tables[n].map((r) => `
                <tr class="${traceStateByStage[n] === r.s ? "is-opt" : ""}">
                  <td>${r.s}</td><td>${r.bestVal}</td><td>${r.bestX.join(",")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `).join("");

      modC.querySelector("#s10-trace-strip").innerHTML = sol.trace.map((st, idx) => `
        <div class="s10-trace-step" data-trace-idx="${idx}">s<sub>${st.n}</sub>=${st.s} → x<sub>${st.n}</sub>*=${st.x} (+${st.gain})</div>
      `).join("") + `<div class="s10-trace-step is-active" data-trace-idx="4">Total = ${sol.totalPoints} pts</div>`;
    }

    modC.querySelector("#s10-anim-trace").addEventListener("click", () => {
      if (traceTimer) window.clearInterval(traceTimer);
      const chips = modC.querySelectorAll(".s10-trace-step");
      chips.forEach((c) => c.classList.remove("is-active"));
      let step = 0;
      chips[0].classList.add("is-active");
      traceTimer = window.setInterval(() => {
        step += 1;
        if (step >= chips.length) {
          window.clearInterval(traceTimer);
          return;
        }
        chips[step].classList.add("is-active");
      }, 450);
    });
    modC.querySelector("#s10-alloc-reset").addEventListener("click", () => {
      pts = DEFAULT_POINTS.map((r) => r.slice());
      renderAllocModule();
    });
    renderAllocModule();

    // Working vs Failing Panel
    window.LabApp.renderWorkingVsFailing(container, {
      title: "مقارنة: البرمجة الديناميكية الصحيحة مقابل الأنماط الفاشلة",
      subtitle: "لماذا تنهار المحاولة العودية بدون تخزين (Memoization) ولماذا يفشل القرار الجشع؟",
      working: {
        title: "Bottom-Up / Backward DP Tabulation",
        summary: "يُحسب كل زوج (stage, state) مرة واحدة فقط داخل جدول في زمن كثير حدود O(Stages × States × Decisions).",
        code: `dp = {target: 0}\nfor stage in reversed(range(N)):\n    for u in nodes[stage]:\n        dp[u] = min(w + dp[v] for v, w in adj[u])`,
        metrics: "26-Stage & 10,000-Stage DAG: < 5 ms"
      },
      failingList: [
        {
          title: "Naive Overlapping Recursion Without Memoization",
          summary: "إعادة حل نفس العقدة الفرعية في كل مسار تؤدي إلى تعقيد أسّي O(2^N) وتجميد البرنامج.",
          code: `def sp_naive(u):\n    if u == target: return 0\n    return min(w + sp_naive(v) for v, w in adj[u])`,
          impact: "2^26 calls → SIGALRM 2s timeout"
        },
        {
          title: "Myopic Greedy on Airplane Inventory",
          summary: "إنتاج الكمية المطلوبة كل فترة فقط يدفع رسوم تجهيز K=10 ثلاث مرات بدلاً من مرتين.",
          code: `naive = sum(K + p[t]*d[t] for t in range(3) if d[t] > 0)\n# produces (1, 2, 1) -> cost = 47`,
          impact: "47 != 33 (suboptimal by +14)"
        }
      ]
    });

    // Docker Lab Box
    const labBox = document.createElement("section");
    labBox.className = "card";
    labBox.innerHTML = `
      <h3 class="section-title">المختبر العملي الحقيقي (<span dir="ltr" class="inline-ltr">lab/stage10_dp/</span>)</h3>
      <p class="section-sub">شغّل السكربتات داخل حاوية <span dir="ltr" class="inline-ltr">Docker 128MB</span> لإعادة إنتاج الفشلين الحقيقيين ثم التحقق من جميع حلول المحاضرة السابعة.</p>
      <pre class="code-block" dir="ltr">cd tutor_cs301/lab
docker compose run --rm algo-lab python3 stage10_dp/fixed_demo.py
docker compose run --rm algo-lab python3 stage10_dp/broken_demo.py --mode unmemoized_dag
docker compose run --rm algo-lab python3 stage10_dp/broken_demo.py --mode myopic_inventory</pre>
    `;
    container.appendChild(labBox);

    // 3-Question Micro-Check Gate (unlocks Stage 11)
    window.LabApp.renderMicroCheck(container, {
      stageId: STAGE_ID,
      title: "بوابة التحقق السريع — المرحلة 10 (تفتح المرحلة 11)",
      description: "أجب عن الأسئلة الثلاثة بدقة لاجتياز المرحلة 10 وفتح المرحلة 11.",
      questions: [
        {
          id: "s10_q1",
          prompt: "ما الفرق الهيكلي الأهم بين Divide & Conquer وDynamic Programming، وماذا ينص عليه Principle of Optimality؟",
          options: [
            "البرمجة الديناميكية تتعامل مع مسائل فرعية متداخلة وتخزّن نتائجها في جدول؛ وينص مبدأ المثالية على أن السياسة المثلى تتكون من قرارات مثالية للمسائل الفرعية المتبقية.",
            "فرّق تسُد تخزّن دائماً النتائج في جدول؛ ومبدأ المثالية يعني اختيار أقل تكلفة محلية في الخطوة الأولى فقط.",
            "لا يوجد فرق بينهما سوى استخدام الحلقات التكرارية بدلاً من الدوال العودية.",
            "البرمجة الديناميكية تتطلب أن تكون المسائل الفرعية مستقلة تماماً وغير متداخلة."
          ],
          answerIndex: 0,
          explanation: "DP تحل كل مسألة فرعية متداخلة مرة واحدة وتعتمد على البنية المثالية (Principle of Optimality)."
        },
        {
          id: "s10_q2",
          prompt: "في مسألة توزيع أيام المذاكرة (4 Courses / 6 Days)، ما هي المرحلة (Stage) والحالة (s_n) والقرار (x_n) وإجمالي النقاط الأمثل؟",
          options: [
            "المرحلة = عدد الأيام، الحالة = اسم المادة، القرار = الدرجة، الإجمالي = 18 نقطة.",
            "المرحلة = المادة n، الحالة = الأيام المتبقية، القرار = الأيام المخصصة من {1,2,3}، والإجمالي الأمثل = 20 نقطة.",
            "المرحلة = المادة n، الحالة = الأيام المستخدمة، القرار = من {0,1,2,3}، والإجمالي الأمثل = 24 نقطة.",
            "المرحلة = اليوم، الحالة = إجمالي النقاط، القرار = اختيار مادة عشوائية، الإجمالي = 15 نقطة."
          ],
          answerIndex: 1,
          explanation: "الحل الأمثل هو x* = (1, 1, 2, 2) بإجمالي 3 + 5 + 6 + 6 = 20 نقطة."
        },
        {
          id: "s10_q3",
          prompt: "في مسألة مخزون الطائرات (setup=10, demands=[1,2,1], unit costs=[3,5,4], max prod=3, max inv=2)، لماذا إنتاج 3 في الفترة 1 و0 في الفترة 2 أرخص (33) من إنتاج الطلب تماماً (47)؟",
          options: [
            "لأن تكلفة الوحدة في الفترة الثانية أعلى، وتجنّب فتح خط الإنتاج في الفترة 2 وفّر رسوم تجهيز (10) بالإضافة لفرق سعر الوحدة (4) → توفير 14.",
            "لأن الطلب في الفترة الثانية يُلغى تلقائياً عندما يكون المخزون ممتلئاً.",
            "لأن تكلفة التجهيز تُدفع مرة واحدة فقط لكل الوحدات في بداية المشروع دائماً.",
            "لأن الإنتاج في الفترة 3 لا يحسب تكلفة التجهيز."
          ],
          answerIndex: 0,
          explanation: "إنتاج (3,0,1) يكلف (10+9)+0+(10+4)=33، بينما (1,2,1) يكلف (10+3)+(10+10)+(10+4)=47 — التوفير 14."
        }
      ],
      onResult: ({ passed }) => {
        if (passed && window.LabApp.getState) {
          const st = window.LabApp.getState();
          st.labVerified["10"] = Boolean(st.labVerified["10"]);
          window.LabApp.saveState(st);
        }
      }
    });
  }

  window.LabApp.registerStage(STAGE_ID, {
    title: "Dynamic Programming",
    mount: mountStage10
  });
})();
