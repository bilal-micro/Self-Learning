/* CS301 Stage 8 — Sorting in Linear Time: Decision Trees, Counting, Radix, Bucket & Master Comparison */
(function () {
  "use strict";

  const STAGE_ID = 8;

  const COUNTING_INPUT = [
    { val: 2, tag: "2a", cls: "s8-tag-2" },
    { val: 5, tag: "5", cls: "s8-tag-5" },
    { val: 3, tag: "3a", cls: "s8-tag-3" },
    { val: 0, tag: "0a", cls: "s8-tag-0" },
    { val: 2, tag: "2b", cls: "s8-tag-2" },
    { val: 3, tag: "3b", cls: "s8-tag-3" },
    { val: 0, tag: "0b", cls: "s8-tag-0" },
    { val: 3, tag: "3c", cls: "s8-tag-3" }
  ];
  const COUNTING_K = 5;

  const RADIX_PRESETS = {
    lecture: {
      label: "Lecture 6: [326, 453, ...]",
      kind: "num",
      digits: 3,
      items: [326, 453, 608, 835, 751, 435, 704, 690]
    },
    task: {
      label: "Slide Task: [121, 432, ...]",
      kind: "num",
      digits: 3,
      items: [121, 432, 564, 23, 1, 45, 788]
    },
    dates: {
      label: "Slide 32: Dates (D→M→Y)",
      kind: "date",
      digits: 3,
      items: [
        { y: 2024, m: 5, d: 14 },
        { y: 2023, m: 12, d: 2 },
        { y: 2024, m: 5, d: 3 },
        { y: 2022, m: 1, d: 29 },
        { y: 2023, m: 5, d: 14 },
        { y: 2024, m: 1, d: 2 },
        { y: 2022, m: 12, d: 10 },
        { y: 2023, m: 5, d: 3 }
      ]
    }
  };

  const BUCKET_DATASETS = {
    uniform: {
      label: "Lecture 6 Uniform [.78, .17, ...]",
      data: [0.78, 0.17, 0.39, 0.26, 0.72, 0.94, 0.21, 0.12, 0.23, 0.68],
      note: "توزيع منتظم على [0, 1): كل دلو يحتوي بين 0 و 3 عناصر، فيكون عمل Insertion Sort شبه ثابت O(1) لكل دلو → المجموع المتوسط Θ(n)."
    },
    skewed: {
      label: "Clustered / Skewed [0.01..0.09]",
      data: [0.09, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03, 0.02, 0.01, 0.015],
      note: "توزيع مكدّس في النطاق [0, 0.1): جميع العناصر الـ n سقطت في B[0] وحده! يتحوّل Insertion Sort الداخلي إلى أسوأ حالة O(n²)."
    }
  };

  const MASTER_TABLE_ROWS = [
    ["Bubble Sort", "Ω(n)", "Θ(n²)", "O(n²)", "O(1)", "Yes ✓", ""],
    ["Selection Sort", "Ω(n²)", "Θ(n²)", "O(n²)", "O(1)", "No ✗", ""],
    ["Insertion Sort", "Ω(n)", "Θ(n²)", "O(n²)", "O(1)", "Yes ✓", ""],
    ["Merge Sort", "Ω(n lg n)", "Θ(n lg n)", "O(n lg n)", "O(n)", "Yes ✓", ""],
    ["Quick Sort", "Ω(n lg n)", "Θ(n lg n)", "O(n²)", "O(lg n)", "No ✗", ""],
    ["Heap Sort", "Ω(n lg n)", "Θ(n lg n)", "O(n lg n)", "O(1)", "No ✗", ""],
    ["Counting Sort", "Ω(n + k)", "Θ(n + k)", "O(n + k)", "O(n + k)", "Yes ✓", "is-linear"],
    ["Radix Sort*", "Ω(d(n + k))", "Θ(d(n + k))", "O(d(n + k))", "O(n + k)", "Yes ✓", "is-radix"],
    ["Bucket Sort", "Ω(n + k)", "Θ(n + k)", "O(n²)", "O(n + k)", "Yes ✓", "is-linear"]
  ];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function registerStage8Sources() {
    if (!window.LabApp || typeof window.LabApp.addSources !== "function") return;
    window.LabApp.addSources("layer1", [
      {
        title: "Algorithms Lecture 6.pdf (CLRS Ch. 8 — Sorting in Linear Time)",
        status: "missing",
        badge: "مفقود محلياً",
        summary: "غير موجود داخل Algo/SRC/ (الملف Algo6.pdf الموجود حالياً هو Section 6 للرسوم البيانية). تم بناء شروحات وأخطاء الشرائح (35، 38، 40) وتتبع الأمثلة استناداً لمواصفة المستخدم الموثقة مع وسمها بـ (*)."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "CLRS 4th Ed. — Chapter 8: Sorting in Linear Time",
        status: "verified",
        badge: "مرجع دولي",
        url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        summary: "§8.1 Lower bounds for sorting (Decision Trees), §8.2 Counting Sort, §8.3 Radix Sort, §8.4 Bucket Sort."
      }
    ]);
    window.LabApp.addSources("layer3", [
      {
        title: "MIT OCW 6.006 (Spring 2020) — Linear-Time Sorting",
        status: "verified",
        badge: "OCW",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        summary: "Direct-access arrays, Counting Sort stability, Radix Sort tuple sorting, and the Ω(n lg n) comparison lower bound."
      },
      {
        title: "VisuAlgo — Sorting (Counting & Radix Visualization)",
        status: "verified",
        badge: "Visualizer",
        url: "https://visualgo.net/en/sorting",
        summary: "مرجع بصري لتتبّع مصفوفات Counting Sort وتمرير الخانات في Radix Sort."
      }
    ]);
  }

  function buildCountingTrace(backward) {
    const n = COUNTING_INPUT.length;
    const baseC = new Array(COUNTING_K + 1).fill(0);
    COUNTING_INPUT.forEach((it) => { baseC[it.val] += 1; });
    const prefixC = baseC.slice();
    for (let i = 1; i <= COUNTING_K; i++) prefixC[i] += prefixC[i - 1];

    const workC = prefixC.slice();
    const outB = new Array(n).fill(null);
    const steps = [];
    const order = backward
      ? Array.from({ length: n }, (_, idx) => n - 1 - idx)
      : Array.from({ length: n }, (_, idx) => idx);

    order.forEach((j) => {
      const item = COUNTING_INPUT[j];
      const pos = workC[item.val] - 1;
      outB[pos] = item;
      workC[item.val] -= 1;
      steps.push({
        j,
        item,
        pos,
        cAfter: workC.slice(),
        bAfter: outB.slice()
      });
    });

    return { baseC, prefixC, steps, finalB: outB };
  }

  function checkStabilityOrder(arr) {
    const seen = {};
    for (const it of arr) {
      if (!it) continue;
      if (!seen[it.val]) seen[it.val] = [];
      seen[it.val].push(it.tag);
    }
    const invertedKeys = [];
    Object.entries(seen).forEach(([k, tags]) => {
      const sorted = tags.slice().sort();
      if (tags.join(",") !== sorted.join(",")) invertedKeys.push(`${k}: [${tags.join(", ")}]`);
    });
    return invertedKeys;
  }

  function mountCountingModule(parent) {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">MODULE A • COUNTING-SORT STABILITY</span>
          <h3 class="section-title">متتبّع الاستقرار ومؤشرات <span dir="ltr" class="inline-ltr">COUNTING-SORT</span></h3>
        </div>
        <span class="chip chip-emerald inline-ltr" dir="ltr">Θ(n + k) • NOT in-place</span>
      </div>
      <p class="section-sub">
        نُرفق وسوماً ملوّنة للعناصر المتساوية (<span dir="ltr" class="inline-ltr">0a, 0b / 2a, 2b / 3a, 3b, 3c</span>).
        بدّل بين الحلقة الخلفية الصحيحة والحلقة الأمامية المعيبة لمراقبة انقلاب ترتيب <span dir="ltr" class="inline-ltr">3a, 3b, 3c</span>!
      </p>
      <div class="s8-toolbar">
        <div class="s8-toggle-group">
          <button type="button" class="s8-mode-btn is-active" data-dir="back">حلقة خلفية: <span dir="ltr" class="inline-ltr">j = n downto 1</span> (Stable ✓)</button>
          <button type="button" class="s8-mode-btn is-danger" data-dir="fwd">حلقة أمامية: <span dir="ltr" class="inline-ltr">j = 1 to n</span> (Unstable ✗)</button>
        </div>
        <div class="s8-toggle-group">
          <button type="button" class="btn btn-secondary" data-step="reset">إعادة (0)</button>
          <button type="button" class="btn btn-secondary" data-step="prev">السابق</button>
          <button type="button" class="btn btn-primary" data-step="next">خطوة التالية</button>
          <button type="button" class="btn btn-secondary" data-step="end">النهاية (8)</button>
        </div>
      </div>
      <div data-mount="body"></div>
    `;
    parent.appendChild(card);

    let backward = true;
    let stepIndex = COUNTING_INPUT.length;
    const body = card.querySelector("[data-mount='body']");

    function render() {
      const trace = buildCountingTrace(backward);
      const currentStep = stepIndex > 0 ? trace.steps[stepIndex - 1] : null;
      const shownC = currentStep ? currentStep.cAfter : trace.prefixC;
      const shownB = currentStep ? currentStep.bAfter : new Array(COUNTING_INPUT.length).fill(null);
      const inverted = checkStabilityOrder(shownB);

      const inputHtml = COUNTING_INPUT.map((it, idx) => {
        const isCur = currentStep && currentStep.j === idx;
        return `<div class="s8-cell ${it.cls}${isCur ? " is-current" : ""}">
          <span class="s8-cell-idx">${idx + 1}</span>
          <span class="s8-cell-val">${it.tag}</span>
        </div>`;
      }).join("");

      const baseCHtml = trace.baseC.map((c, idx) => `<div class="s8-cell">
        <span class="s8-cell-idx">i=${idx}</span><span class="s8-cell-val">${c}</span>
      </div>`).join("");

      const cHtml = shownC.map((c, idx) => {
        const isCur = currentStep && currentStep.item.val === idx;
        return `<div class="s8-cell${isCur ? " is-current" : ""}">
          <span class="s8-cell-idx">C[${idx}]</span><span class="s8-cell-val">${c}</span>
        </div>`;
      }).join("");

      const bHtml = shownB.map((it, idx) => {
        const isCur = currentStep && currentStep.pos === idx;
        const isInv = !backward && it && (it.val === 3 || it.val === 2 || it.val === 0) && stepIndex === COUNTING_INPUT.length;
        const cls = it ? `${it.cls}${isCur ? " is-current" : ""}${isInv ? " is-inverted" : ""}` : "";
        return `<div class="s8-cell ${cls}">
          <span class="s8-cell-idx">B[${idx + 1}]</span>
          <span class="s8-cell-val">${it ? it.tag : "—"}</span>
        </div>`;
      }).join("");

      const banner = inverted.length
        ? `<div class="s8-banner is-bad">✕ فُقد الاستقرار (UNSTABLE): انعكس ترتيب العناصر المتساوية ← <span dir="ltr" class="inline-ltr">${esc(inverted.join(" | "))}</span>. لهذا السبب تفشل <span dir="ltr" class="inline-ltr">RADIX-SORT</span> إذا استخدمت الحلقة الأمامية!</div>`
        : `<div class="s8-banner is-ok">✓ الترتيب مستقر (STABLE): الخطوة ${stepIndex} من ${COUNTING_INPUT.length}. ${currentStep ? `تم وضع <span dir="ltr" class="inline-ltr">A[${currentStep.j + 1}]=${currentStep.item.tag}</span> في الموضع <span dir="ltr" class="inline-ltr">B[${currentStep.pos + 1}]</span> ثم إنقاص <span dir="ltr" class="inline-ltr">C[${currentStep.item.val}]</span>.` : "اضغط «خطوة التالية» لبدء التتبع."}</div>`;

      body.innerHTML = `
        <div class="s8-array-label">Input A[1..8] (with satellite tags):</div>
        <div class="s8-array-row">${inputHtml}</div>
        <div class="s8-array-label">Raw Counts C[0..5]:</div>
        <div class="s8-array-row">${baseCHtml}</div>
        <div class="s8-array-label">Prefix Sum / Live Pointer C'[0..5]:</div>
        <div class="s8-array-row">${cHtml}</div>
        <div class="s8-array-label">Output B[1..8] (${backward ? "j = 8 downto 1" : "j = 1 to 8"}):</div>
        <div class="s8-array-row">${bHtml}</div>
        ${banner}
      `;
    }

    card.querySelectorAll("[data-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        backward = btn.dataset.dir === "back";
        card.querySelectorAll("[data-dir]").forEach((b) => b.classList.toggle("is-active", b === btn));
        stepIndex = COUNTING_INPUT.length;
        render();
      });
    });

    card.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.step;
        if (action === "reset") stepIndex = 0;
        else if (action === "prev") stepIndex = Math.max(0, stepIndex - 1);
        else if (action === "next") stepIndex = Math.min(COUNTING_INPUT.length, stepIndex + 1);
        else if (action === "end") stepIndex = COUNTING_INPUT.length;
        render();
      });
    });

    render();
  }

  function stableCountingPass(arr, keyFn) {
    const maxK = Math.max(...arr.map(keyFn));
    const C = new Array(maxK + 1).fill(0);
    arr.forEach((x) => { C[keyFn(x)] += 1; });
    for (let i = 1; i <= maxK; i++) C[i] += C[i - 1];
    const B = new Array(arr.length);
    for (let j = arr.length - 1; j >= 0; j--) {
      const k = keyFn(arr[j]);
      B[C[k] - 1] = arr[j];
      C[k] -= 1;
    }
    return B;
  }

  function unstableForwardCountingPass(arr, keyFn) {
    const maxK = Math.max(...arr.map(keyFn));
    const C = new Array(maxK + 1).fill(0);
    arr.forEach((x) => { C[keyFn(x)] += 1; });
    for (let i = 1; i <= maxK; i++) C[i] += C[i - 1];
    const B = new Array(arr.length);
    for (let j = 0; j < arr.length; j++) {
      const k = keyFn(arr[j]);
      B[C[k] - 1] = arr[j];
      C[k] -= 1;
    }
    return B;
  }

  function formatItemWithHighlight(presetKind, item, passIdx, isBad) {
    if (presetKind === "date") {
      const parts = [String(item.y), String(item.m).padStart(2, "0"), String(item.d).padStart(2, "0")];
      const hlPos = passIdx === 1 ? 2 : passIdx === 2 ? 1 : passIdx === 3 ? 0 : -1;
      const cls = isBad ? "s8-digit-bad" : "s8-digit-hl";
      return parts.map((p, i) => (i === hlPos ? `<span class="${cls}">${p}</span>` : p)).join("-");
    }
    const s = String(item).padStart(3, "0");
    if (passIdx === 0) return s;
    const pos = 3 - passIdx;
    const cls = isBad ? "s8-digit-bad" : "s8-digit-hl";
    return s.split("").map((ch, i) => (i === pos ? `<span class="${cls}">${ch}</span>` : ch)).join("");
  }

  function isSortedOrder(presetKind, arr) {
    for (let i = 1; i < arr.length; i++) {
      const prev = presetKind === "date"
        ? arr[i - 1].y * 10000 + arr[i - 1].m * 100 + arr[i - 1].d
        : arr[i - 1];
      const cur = presetKind === "date"
        ? arr[i].y * 10000 + arr[i].m * 100 + arr[i].d
        : arr[i];
      if (prev > cur) return false;
    }
    return true;
  }

  function mountRadixModule(parent) {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">MODULE B • LSD RADIX-SORT &amp; DATES</span>
          <h3 class="section-title">محاكي <span dir="ltr" class="inline-ltr">LSD RADIX-SORT</span> وجدول التواريخ متعدد الحقول</h3>
        </div>
        <span class="chip chip-amber inline-ltr" dir="ltr">Θ(d(n + k))</span>
      </div>
      <p class="section-sub">
        تبدأ <span dir="ltr" class="inline-ltr">RADIX-SORT</span> من الخانة الأقل أهمية (<span dir="ltr" class="inline-ltr">LSD</span>) وتصعد لليسار.
        جرّب تبديل الروتين الفرعي إلى <strong>غير مستقر</strong> وشاهد كيف تنهار النتيجة النهائية بصمت!
      </p>
      <div class="s8-toolbar">
        <div class="s8-toggle-group" data-group="presets">
          ${Object.entries(RADIX_PRESETS).map(([k, p], idx) =>
            `<button type="button" class="s8-mode-btn${idx === 0 ? " is-active" : ""}" data-preset="${k}"><span dir="ltr" class="inline-ltr">${esc(p.label)}</span></button>`
          ).join("")}
        </div>
        <div class="s8-toggle-group" data-group="stability">
          <button type="button" class="s8-mode-btn is-active" data-stable="true">روتين فرعي مستقر (Stable ✓)</button>
          <button type="button" class="s8-mode-btn is-danger" data-stable="false">روتين فرعي غير مستقر (Unstable ✗)</button>
        </div>
      </div>
      <div data-mount="radix-body"></div>
    `;
    parent.appendChild(card);

    let presetKey = "lecture";
    let useStable = true;
    const body = card.querySelector("[data-mount='radix-body']");

    function render() {
      const preset = RADIX_PRESETS[presetKey];
      const passFn = useStable ? stableCountingPass : unstableForwardCountingPass;
      const passes = [preset.items.slice()];
      const labels = preset.kind === "date"
        ? ["Input (Y-M-D)", "Pass 1: Day (d)", "Pass 2: Month (m)", "Pass 3: Year (y)"]
        : ["Input", "Pass 1: Units (1s)", "Pass 2: Tens (10s)", "Pass 3: Hundreds (100s)"];

      let cur = preset.items.slice();
      for (let p = 1; p <= 3; p++) {
        const keyFn = preset.kind === "date"
          ? (p === 1 ? (x) => x.d : p === 2 ? (x) => x.m : (x) => x.y - 2020)
          : (x) => Math.floor(x / Math.pow(10, p - 1)) % 10;
        cur = passFn(cur, keyFn);
        passes.push(cur);
      }

      const finalOk = isSortedOrder(preset.kind, passes[3]);
      const colsHtml = passes.map((list, idx) => {
        const isLast = idx === 3;
        const colCls = isLast ? (finalOk ? "is-active" : "is-bad") : "";
        const itemsHtml = list.map((it) =>
          `<div class="s8-pass-item"><span>${formatItemWithHighlight(preset.kind, it, idx, isLast && !finalOk)}</span></div>`
        ).join("");
        return `<div class="s8-pass-col ${colCls}">
          <div class="s8-pass-head">${labels[idx]}</div>
          ${itemsHtml}
        </div>`;
      }).join("");

      const banner = finalOk
        ? `<div class="s8-banner is-ok">✓ النتيجة النهائية مرتّبة بالكامل لأن الروتين الفرعي حافظ على ترتيب الخانات السابقة عند التعادل.</div>`
        : `<div class="s8-banner is-bad">✕ فشل صامت! الناتج النهائي <strong>غير مرتّب</strong> لأن التمرير غير المستقر دمّر الترتيب الجزئي الذي حققته الجولات السابقة (مثال: يُعاد ترتيب القيم المتساوية في خانة المئات/السنة بعكس ترتيب العشرات/الشهر).</div>`;

      body.innerHTML = `<div class="s8-radix-grid">${colsHtml}</div>${banner}`;
    }

    card.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        presetKey = btn.dataset.preset;
        card.querySelectorAll("[data-preset]").forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      });
    });
    card.querySelectorAll("[data-stable]").forEach((btn) => {
      btn.addEventListener("click", () => {
        useStable = btn.dataset.stable === "true";
        card.querySelectorAll("[data-stable]").forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      });
    });

    render();
  }

  function mountBucketModule(parent) {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">MODULE C • BUCKET-SORT DISTRIBUTION STRESS LAB</span>
          <h3 class="section-title">مختبر ضغط التوزيع في <span dir="ltr" class="inline-ltr">BUCKET-SORT</span></h3>
        </div>
        <span class="chip chip-emerald inline-ltr" dir="ltr">Avg Θ(n) vs Worst O(n²)</span>
      </div>
      <p class="section-sub">
        يفترض <span dir="ltr" class="inline-ltr">BUCKET-SORT</span> أن المدخلات موزّعة بانتظام على <span dir="ltr" class="inline-ltr">[0, 1)</span>.
        قارن توزيع المحاضرة المنتظم بحالة التكدّس في الدلو <span dir="ltr" class="inline-ltr">B[0]</span>.
      </p>
      <div class="s8-toolbar">
        <div class="s8-toggle-group">
          <button type="button" class="s8-mode-btn is-active" data-dist="uniform"><span dir="ltr" class="inline-ltr">${BUCKET_DATASETS.uniform.label}</span></button>
          <button type="button" class="s8-mode-btn is-danger" data-dist="skewed"><span dir="ltr" class="inline-ltr">${BUCKET_DATASETS.skewed.label}</span></button>
        </div>
      </div>
      <div data-mount="bucket-body"></div>
    `;
    parent.appendChild(card);

    let distKey = "uniform";
    const body = card.querySelector("[data-mount='bucket-body']");

    function render() {
      const ds = BUCKET_DATASETS[distKey];
      const buckets = Array.from({ length: 10 }, () => []);
      ds.data.forEach((v) => {
        const idx = Math.min(9, Math.floor(v * 10));
        buckets[idx].push(v);
      });
      buckets.forEach((b) => b.sort((a, c) => a - c));
      const maxLen = Math.max(...buckets.map((b) => b.length));
      const hot = maxLen >= ds.data.length * 0.8;

      const rowsHtml = buckets.map((b, i) => {
        const pct = Math.round((b.length / ds.data.length) * 100);
        const listStr = b.length ? b.map((x) => x.toFixed(3).replace(/^0/, "")).join(" → ") : "empty (/)";
        return `<div>
          <div class="s8-bucket-row">
            <strong>B[${i}]</strong>
            <div class="s8-bucket-bar-wrap"><div class="s8-bucket-bar${b.length >= 6 ? " is-hot" : ""}" style="width:${pct}%"></div></div>
            <span class="tabular-nums">${b.length} / ${ds.data.length}</span>
          </div>
          <div class="s8-bucket-items" style="padding-left:68px;">${listStr}</div>
        </div>`;
      }).join("");

      const banner = hot
        ? `<div class="s8-banner is-bad">⚠ تدهور إلى <span dir="ltr" class="inline-ltr">O(n²)</span>: ${esc(ds.note)}</div>`
        : `<div class="s8-banner is-ok">✓ أداء خطي متوسط <span dir="ltr" class="inline-ltr">Θ(n)</span>: ${esc(ds.note)}</div>`;

      body.innerHTML = `<div class="s8-bucket-list">${rowsHtml}</div>${banner}`;
    }

    card.querySelectorAll("[data-dist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        distKey = btn.dataset.dist;
        card.querySelectorAll("[data-dist]").forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      });
    });

    render();
  }

  function mountErrataAndMasterTable(parent) {
    const errata = document.createElement("section");
    errata.className = "s8-errata-card";
    errata.innerHTML = `
      <h3>⚠ مدقّق أخطاء الشرائح الموثّق (<span dir="ltr" class="inline-ltr">Verified Slide Errata Inspector — Lecture 6*</span>)</h3>
      <ul class="s8-errata-list">
        <li>
          <strong>الشريحة 38 مقابل الشريحة 35 (Bucket Sort):</strong>
          ورد في كود الشريحة 38 عبارة <code dir="ltr" class="inline-ltr">sort list B[i] with quicksort sort</code>،
          بينما عرّفت الشريحة 35 نفس الخطوة باستخدام <code dir="ltr" class="inline-ltr">insertion sort</code> (وهو المعتمد في CLRS §8.4 للحفاظ على الاستقرار والكفاءة على الدلاء الصغيرة).
        </li>
        <li>
          <strong>الشريحة 40 (Master Table — Radix Sort):</strong>
          كتب الجدول زمن <code dir="ltr" class="inline-ltr">Radix Sort</code> بالصيغة <code dir="ltr" class="inline-ltr">O(nk)</code> حيث قصد بالرمز <code dir="ltr" class="inline-ltr">k</code> عدد الخانات <code dir="ltr" class="inline-ltr">d</code>،
          بينما الشريحة 30 وCLRS §8.3 يعرّفانه بدقة: <code dir="ltr" class="inline-ltr">Θ(d(n + k))</code> حيث <code dir="ltr" class="inline-ltr">d</code> عدد الخانات و<code dir="ltr" class="inline-ltr">k</code> أساس النظام العددي (مثلاً 10 للعشري).
        </li>
      </ul>
    `;
    parent.appendChild(errata);

    const tableCard = document.createElement("section");
    tableCard.className = "card";
    const rowsHtml = MASTER_TABLE_ROWS.map((r) => `
      <tr class="${r[6]}">
        <td><strong>${esc(r[0])}</strong></td>
        <td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td>
        <td>${esc(r[4])}</td><td>${esc(r[5])}</td>
      </tr>
    `).join("");

    tableCard.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">MASTER 9-SORT COMPARISON MATRIX</span>
          <h3 class="section-title">الجدول الشامل لاختيار خوارزمية الفرز (9 خوارزميات)</h3>
        </div>
        <span class="chip chip-emerald">6 مقارنة + 3 خطية</span>
      </div>
      <div class="s8-table-wrap">
        <table class="s8-master-table">
          <thead>
            <tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th><th>Stable?</th></tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <p class="section-sub" style="margin-top:8px;">* الملاحظة: <span dir="ltr" class="inline-ltr">Radix Sort</span> بزمن <span dir="ltr" class="inline-ltr">Θ(d(n + k))</span>. الخوارزميات الست الأولى تخضع لقيد القرار <span dir="ltr" class="inline-ltr">Ω(n lg n)</span>.</p>
    `;
    parent.appendChild(tableCard);
  }

  function mountLabBox(parent) {
    const state = window.LabApp.getState();
    const verified = Boolean(state.labVerified && state.labVerified[String(STAGE_ID)]);

    const card = document.createElement("section");
    card.className = "card s8-lab-box";
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">REAL RUNTIME DOCKER LAB • 128MB</span>
          <h3 class="section-title">مختبر التشغيل الحقيقي (<span dir="ltr" class="inline-ltr">lab/stage8_linear_sorts/</span>)</h3>
        </div>
        <span class="chip ${verified ? "chip-emerald" : "chip-amber"}" data-lab-badge>${verified ? "تم التحقق من المختبر ✓" : "بانتظار التشغيل"}</span>
      </div>
      <pre class="code-block" dir="ltr"># 1) Fixed verified implementations + 100k benchmark vs Python sorted()
docker compose run --rm algo-lab python3 stage8_linear_sorts/fixed_demo.py

# 2) Failure #1: Sparse key-range OOM / MemoryError (k = 50,000,000)
docker compose run --rm algo-lab python3 stage8_linear_sorts/broken_demo.py --mode sparse_oom

# 3) Failure #2: Unstable Radix subroutine breaks sortedness assertion
docker compose run --rm algo-lab python3 stage8_linear_sorts/broken_demo.py --mode unstable_radix

# 4) Failure #3: Clustered floats [0.001..0.009] trigger O(n^2) slowdown
docker compose run --rm algo-lab python3 stage8_linear_sorts/broken_demo.py --mode skewed_bucket</pre>
      <label class="s8-verify-label">
        <input type="checkbox" data-lab-check ${verified ? "checked" : ""} />
        <span>قمتُ بتشغيل أوامر المختبر الحقيقي وتحققتُ من الفشل والحل بنفسي (<span dir="ltr" class="inline-ltr">labVerified["8"]</span>).</span>
      </label>
    `;

    const check = card.querySelector("[data-lab-check]");
    const badge = card.querySelector("[data-lab-badge]");
    check.addEventListener("change", () => {
      const s = window.LabApp.getState();
      s.labVerified = s.labVerified || {};
      s.labVerified[String(STAGE_ID)] = check.checked;
      window.LabApp.saveState(s);
      badge.className = `chip ${check.checked ? "chip-emerald" : "chip-amber"}`;
      badge.textContent = check.checked ? "تم التحقق من المختبر ✓" : "بانتظار التشغيل";
    });

    parent.appendChild(card);
  }

  function mountStage8(container) {
    registerStage8Sources();
    container.innerHTML = "";
    const stack = document.createElement("div");
    stack.className = "s8-stack";

    // Hero Overview
    const hero = document.createElement("section");
    hero.className = "card";
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr">STAGE 8 • CLRS CH. 8 / ALGORITHMS LECTURE 6*</span>
      <h2 class="stage-title">الفرز في زمن خطّي (<span dir="ltr" class="inline-ltr">Sorting in Linear Time</span>)</h2>
      <p class="section-sub">
        يثبت نموذج <strong>شجرة القرار (Decision Tree)</strong> أن أي خوارزمية فرز تعتمد على المقارنات الثنائية وحدها لا تستطيع كسر الحد الأدنى
        <span dir="ltr" class="inline-ltr">Ω(n lg n)</span> في أسوأ حالة (<span dir="ltr" class="inline-ltr">n! ≤ l ≤ 2ʰ ⇒ h ≥ lg(n!)</span>).
        لكسر هذا القيد، نستغل خصائص المفاتيح (أعداد صحيحة محدودة، خانات رقمية، أو توزيع منتظم) عبر ثلاث خوارزميات:
        <span dir="ltr" class="inline-ltr">Counting Sort</span> و<span dir="ltr" class="inline-ltr">Radix Sort</span> و<span dir="ltr" class="inline-ltr">Bucket Sort</span>.
      </p>
      <div class="s8-hero-grid">
        <div class="s8-stat-card"><strong>Ω(n lg n)</strong><span>الحد الأدنى العالمي لجميع خوارزميات المقارنة</span></div>
        <div class="s8-stat-card"><strong>Θ(n + k) / Θ(d(n+k))</strong><span>زمن Counting وRadix باستغلال الفهرسة المباشرة</span></div>
        <div class="s8-stat-card"><strong>Θ(n) Avg → O(n²)</strong><span>Bucket Sort عند التوزيع المنتظم مقابل المكدّس</span></div>
      </div>
    `;
    stack.appendChild(hero);

    // 3 Source Figures
    window.LabApp.renderFigure(stack, {
      title: "Figure 8.1 — Decision Tree Lower Bound (n = 3)",
      src: "assets/stage8/fig8_1_decision_tree_lower_bound.svg",
      badge: "CLRS §8.1",
      caption: "Figure 8.1 — Comparison-Sort Decision Tree Model & Omega(n lg n) Lower Bound (Source: Algorithms Lecture 6.pdf, pp. 9–11*).",
      sourceNote: "PDF محلي غير مرفق"
    });
    window.LabApp.renderFigure(stack, {
      title: "Figure 8.2 — Counting Sort & LSD Radix Sort Traces",
      src: "assets/stage8/fig8_2_counting_and_radix_traces.svg",
      badge: "CLRS §§8.2–8.3",
      caption: "Figure 8.2 — Counting Sort Prefix-Sum Placement & LSD Radix Sort Passes (Source: Algorithms Lecture 6.pdf, pp. 14, 29*)."
    });
    window.LabApp.renderFigure(stack, {
      title: "Figure 8.3 — Bucket Sort & 9-Algorithm Matrix",
      src: "assets/stage8/fig8_3_bucket_and_master_table.svg",
      badge: "CLRS §8.4",
      caption: "Figure 8.3 — Bucket Sort Linked Lists & 9-Algorithm Complexity Matrix (Source: Algorithms Lecture 6.pdf, pp. 35, 40*)."
    });

    // Interactive Playgrounds
    mountCountingModule(stack);
    mountRadixModule(stack);
    mountBucketModule(stack);
    mountErrataAndMasterTable(stack);

    // Working vs Failing
    window.LabApp.renderWorkingVsFailing(stack, {
      title: "مقارنة عملية: النمط الصحيح مقابل الإخفاقات الثلاثة في الفرز الخطي",
      subtitle: "كل خوارزمية خطية تعتمد على فرضية صارمة؛ كسرها يؤدي إلى استنزاف ذاكرة، خطأ صامت، أو تدهور تربيعي.",
      working: {
        title: "Stable Counting Sort + Stable LSD Radix + Uniform Bucket Sort",
        summary: "حلقة خلفية (n−1 downto 0) تحفظ الاستقرار، فحص نطاق المفتاح k قبل التخصيص، وتوزيع منتظم للدلاء.",
        code: `for j in range(len(A) - 1, -1, -1):  # backward => STABLE!
    pos = C[A[j]] - 1
    B[pos] = A[j]
    C[A[j]] -= 1`,
        metrics: "Θ(n + k) • Stable ✓ • Safe Guard ✓"
      },
      failingList: [
        {
          title: "Huge Key-Range OOM in Counting Sort",
          summary: "تخصيص مصفوفة C[0..k] لثلاثة أرقام فقط [1, 5, 50_000_000] يهدر مئات الميجابايتات!",
          code: `A = [0, 7, 50_000_000]
C = [0] * (max(A) + 1)  # 50M ints -> OOMKill (137) in 128MB!`,
          impact: "MemoryError / Exit 137"
        },
        {
          title: "Unstable Subroutine in Radix Sort",
          summary: "استخدام حلقة أمامية أو Selection Sort كروتين فرعي يدمّر ترتيب الخانات السابقة.",
          code: `for j in range(len(A)):  # forward => UNSTABLE!
    B[C[digit(A[j])] - 1] = A[j]
    C[digit(A[j])] -= 1  # Output is UNSORTED!`,
          impact: "Silent Wrong Output"
        },
        {
          title: "Skewed Distribution in Bucket Sort",
          summary: "إدخال قيم مكدّسة [0.001..0.009] يضع جميع العناصر في B[0] ويفعّل Insertion Sort التربيعي.",
          code: `A = [random.uniform(0.001, 0.009) for _ in range(12000)]
# All 12,000 items land in B[0] -> O(n^2) slowdown!`,
          impact: "Θ(n) → O(n²)"
        }
      ]
    });

    // Docker Lab Box
    mountLabBox(stack);

    // 3-Question Micro-Check Gate (Unlocks Stage 9)
    window.LabApp.renderMicroCheck(stack, {
      stageId: STAGE_ID,
      title: "بوابة التحقق السريع للمرحلة 8 (تفتح المرحلة 9)",
      description: "أجب عن الأسئلة الثلاثة بدقة لتوثيق فهمك لنموذج شجرة القرار والاستقرار ومخاطر التوزيع.",
      questions: [
        {
          id: "s8_q1",
          prompt: "لماذا تتطلّب أي خوارزمية فرز قائمة على المقارنات (Comparison Sort) ما لا يقل عن Ω(n lg n) مقارنة في أسوأ حالة؟",
          options: [
            "لأن جميع مصفوفات الدخل تحتوي على عناصر مكررة.",
            "لأن شجرة القرار الثنائية يجب أن تمتلك على الأقل n! ورقة قابلة للوصول، وعدد الأوراق في شجرة ارتفاعها h لا يتجاوز 2ʰ، لذا h ≥ lg(n!) = Ω(n lg n).",
            "لأن استخدام الذاكرة الإضافية ممنوع في خوارزميات المقارنة."
          ],
          answerIndex: 1,
          explanation: "كل تبديل من التبديلات الـ n! يمثّل مساراً مختلفاً إلى ورقة، ووفق ستيرلنغ فإن lg(n!) = Ω(n lg n)."
        },
        {
          id: "s8_q2",
          prompt: "في COUNTING-SORT، لماذا يجب أن تسير حلقة الوضع النهائي للخلف (j = n downto 1)، وماذا ينكسر في RADIX-SORT إذا سارت للأمام؟",
          options: [
            "لتحقيق الاستقرار (Stability) بوضع العناصر المتساوية الأحدث في المواضع الأعلى أولاً؛ ولو سارت للأمام ينعكس ترتيب التعادل فتُنتج RADIX-SORT مخرجات غير مرتّبة بصمت.",
            "لتوفير نصف الذاكرة وجعل الخوارزمية In-Place.",
            "لا فرق في النتيجة، الحلقة الخلفية مجرّد تفضيل في أسلوب الكتابة."
          ],
          answerIndex: 0,
          explanation: "RADIX-SORT تعتمد كلياً على استقرار الروتين الفرعي للحفاظ على ترتيب الخانات الأقل أهمية عند تساوي الخانة الأعلى."
        },
        {
          id: "s8_q3",
          prompt: "متى يتدهور Bucket Sort من Θ(n) إلى O(n²)، ومتى يصبح Counting Sort أسوأ من Merge Sort؟",
          options: [
            "يتدهور Bucket Sort عندما تكون المدخلات مرتّبة مسبقاً، ويصبح Counting Sort أسوأ عند وجود عناصر صفرية.",
            "يتدهور Bucket Sort عندما تتكدّس معظم العناصر في دلو واحد (توزيع غير منتظم/Skewed)، ويصبح Counting Sort أسوأ عندما يكون نطاق المفاتيح k ضخماً جداً مقارنةً بـ n log n.",
            "كلاهما يضمن O(n) في أسوأ الحالات دون أي شروط على المدخلات."
          ],
          answerIndex: 1,
          explanation: "تكدّس العناصر يحوّل Bucket Sort إلى Insertion Sort على كامل المصفوفة O(n²)، ونطاق k ≫ n lg n يجعل Θ(n+k) أبطأ وأكثر استهلاكاً للذاكرة من Merge Sort."
        }
      ]
    });

    container.appendChild(stack);
  }

  window.LabApp.registerStage(STAGE_ID, { mount: mountStage8 });
})();
