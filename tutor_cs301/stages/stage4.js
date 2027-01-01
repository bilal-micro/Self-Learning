/* CS301 Stage 4 — Divide & Conquer, Merge Sort (Sentinels & Tree) & Decreasing Recurrences */
(function () {
  "use strict";

  const MERGE_PRESETS = [
    {
      id: "lec3",
      label: "Lec 3 pp. 9–21*",
      arr: [99, 6, 86, 15, 58, 35, 86, 4, 0]
    },
    {
      id: "lec2_36",
      label: "Lec 2 p. 36*",
      arr: [38, 16, 27, 39, 12, 27]
    },
    {
      id: "lec2_231",
      label: "Lec 2 Assn 2.3-1*",
      arr: [3, 41, 52, 26, 38, 57, 9, 49]
    }
  ];

  const DECREASING_PRESETS = {
    lin1: {
      id: "lin1",
      label: "T(n−1) + 1",
      ref: "Algo4.pdf, pp. 5–6",
      base: "T(0) = 1",
      closedForm: "T(n) = 1 + n = Θ(n)",
      treeKind: "linear",
      levelLabel: (k) => (k === 0 ? "1" : "1"),
      nodeLabel: (k) => (k === 0 ? "T(n)" : `T(n−${k})`),
      lines: [
        "T(n) = T(n − 1) + 1                          [initial recurrence]",
        "T(n) = [T(n − 2) + 1] + 1 = T(n − 2) + 2     [k = 2]",
        "T(n) = [T(n − 3) + 1] + 2 = T(n − 3) + 3     [k = 3]",
        "T(n) = [T(n − 4) + 1] + 3 = T(n − 4) + 4     [k = 4]",
        "T(n) = T(n − k) + k                          [general k-th step]",
        "Base case: n − k = 0 ⇒ k = n ⇒ T(0) + n = 1 + n = Θ(n)"
      ]
    },
    linN: {
      id: "linN",
      label: "T(n−1) + n",
      ref: "Algo4.pdf, pp. 7–8",
      base: "T(0) = 1",
      closedForm: "T(n) = 1 + n(n+1)/2 = Θ(n²)",
      treeKind: "linear",
      levelLabel: (k) => (k === 0 ? "n" : `n−${k}`),
      nodeLabel: (k) => (k === 0 ? "T(n)" : `T(n−${k})`),
      lines: [
        "T(n) = T(n − 1) + n                                        [k = 1]",
        "T(n) = [T(n − 2) + (n − 1)] + n                            [k = 2]",
        "T(n) = T(n − 3) + (n − 2) + (n − 1) + n                    [k = 3]",
        "T(n) = T(n − 4) + (n − 3) + (n − 2) + (n − 1) + n          [k = 4]",
        "T(n) = T(n − k) + (n − (k−1)) + … + (n − 1) + n            [general k]",
        "Base: k = n ⇒ T(0) + 1 + 2 + … + n = 1 + n(n+1)/2 = Θ(n²)"
      ]
    },
    linLog: {
      id: "linLog",
      label: "T(n−1) + log n",
      ref: "Algo4.pdf, pp. 9–10",
      base: "T(0) = 1",
      closedForm: "T(n) = 1 + log(n!) ≤ 1 + n log n = O(n log n)",
      treeKind: "linear",
      levelLabel: (k) => (k === 0 ? "log n" : `log(n−${k})`),
      nodeLabel: (k) => (k === 0 ? "T(n)" : `T(n−${k})`),
      lines: [
        "T(n) = T(n − 1) + log n                                    [k = 1]",
        "T(n) = T(n − 2) + log(n − 1) + log n                       [k = 2]",
        "T(n) = T(n − 3) + log(n − 2) + log(n − 1) + log n          [k = 3]",
        "T(n) = T(n − 4) + log(n − 3) + … + log n                   [k = 4]",
        "T(n) = T(n − k) + log(n − (k−1)) + … + log n               [general k]",
        "Base: k = n ⇒ T(0) + log(n!) ≤ 1 + log(nⁿ) = O(n log n)"
      ]
    },
    exp2: {
      id: "exp2",
      label: "2T(n−1) + 1",
      ref: "Algo4.pdf, pp. 12–13",
      base: "T(0) = 1",
      closedForm: "T(n) = 2^(n+1) − 1 = Θ(2ⁿ)",
      treeKind: "binary",
      levelLabel: (k) => `2^${k} = ${1 << k}`,
      nodeLabel: (k) => (k === 0 ? "T(n)" : `T(n−${k})`),
      lines: [
        "T(n) = 2T(n − 1) + 1                                       [k = 1: 2⁰]",
        "T(n) = 2[2T(n − 2) + 1] + 1 = 2²T(n − 2) + 2 + 1           [k = 2: 2¹]",
        "T(n) = 2³T(n − 3) + 2² + 2 + 1                             [k = 3: 2²]",
        "T(n) = 2⁴T(n − 4) + 2³ + 2² + 2 + 1                        [k = 4: 2³]",
        "T(n) = 2ᵏT(n − k) + 2^(k−1) + … + 2² + 2 + 1               [general k]",
        "Base: k = n ⇒ 2ⁿT(0) + 2ⁿ⁻¹ + … + 1 = 2^(n+1) − 1 = Θ(2ⁿ)"
      ]
    }
  };

  function generateMergeSteps(initial) {
    const arr = initial.slice();
    const steps = [];
    const treeEvents = [];

    function snapshot(payload) {
      steps.push(
        Object.assign(
          {
            arr: arr.slice(),
            treeEvents: treeEvents.slice()
          },
          payload
        )
      );
    }

    function merge(p, q, r, depth) {
      const n1 = q - p + 1;
      const n2 = r - q;
      const L = arr.slice(p, q + 1).concat([Infinity]);
      const R = arr.slice(q + 1, r + 1).concat([Infinity]);
      treeEvents.push({ kind: "merge", text: `M[${p + 1}..${q + 1}|${q + 2}..${r + 1}]`, depth });

      let i = 0;
      let j = 0;
      for (let k = p; k <= r; k += 1) {
        const lv = L[i];
        const rv = R[j];
        const takeLeft = lv <= rv;
        const lvStr = lv === Infinity ? "∞" : String(lv);
        const rvStr = rv === Infinity ? "∞" : String(rv);
        arr[k] = takeLeft ? lv : rv;
        snapshot({
          phase: "merge",
          depth,
          p,
          q,
          r,
          k,
          n1,
          n2,
          L: L.slice(),
          R: R.slice(),
          i,
          j,
          winner: takeLeft ? "L" : "R",
          message: `دمج A[${p + 1}..${r + 1}]: مقارنة L[${i + 1}]=${lvStr} <= R[${j + 1}]=${rvStr} ← ننسخ ${takeLeft ? lvStr : rvStr} إلى A[${k + 1}]`
        });
        if (takeLeft) i += 1;
        else j += 1;
      }
    }

    function sort(p, r, depth) {
      if (p >= r) return;
      const q = Math.floor((p + r) / 2);
      treeEvents.push({ kind: "divide", text: `D[${p + 1}..${r + 1}]→${q + 1}`, depth });
      snapshot({
        phase: "divide",
        depth,
        p,
        q,
        r,
        message: `تقسيم (Divide) عند العمق ${depth}: A[${p + 1}..${r + 1}] إلى النصفين [${p + 1}..${q + 1}] و [${q + 2}..${r + 1}]`
      });
      sort(p, q, depth + 1);
      sort(q + 1, r, depth + 1);
      merge(p, q, r, depth);
    }

    sort(0, arr.length - 1, 0);
    snapshot({
      phase: "done",
      depth: 0,
      p: 0,
      q: Math.floor((arr.length - 1) / 2),
      r: arr.length - 1,
      message: `اكتمل الفرز! النتيجة المرتّبة: [${arr.join(", ")}] — عدد الخطوات: ${steps.length}`
    });
    return steps;
  }

  function buildStage4Sources() {
    window.LabApp.addSources("layer1", [
      {
        title: "Algo4.pdf (Section 4 — pp. 1–13)",
        status: "verified",
        badge: "موثّق محلياً",
        summary: "إعداد: Mohamed Fathy. يغطي تعريف فرّق تسُد وشفرة DivideAndConquer (ص 3)، أشجار العودية والاستبدال لـ T(n-1)+1، T(n-1)+n، T(n-1)+log n، 2T(n-1)+1 (ص 4–13)، وتنبيه خطأ الشريحة 11 لـ T(n-2)+1."
      },
      {
        title: "Algorithms Lecture 2 & Lecture 3 PDFs (Merge Sort Slides 3–26)",
        status: "missing",
        badge: "مفقود محلياً",
        summary: "غير موجودَين في Algo/SRC/ حالياً. الأمثلة المأخوذة منهما وملاحظات أخطاء الشرائح 3–5 موثقة بوسم (*) وتستند إلى CLRS Ch. 2.3 والمواصفة المقدَّمة دون اختلاق."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "CLRS 4th Ed. — Ch. 2.3 (Merge Sort, Fig. 2.5, Ex. 2.3-3) & Ch. 4",
        status: "verified",
        badge: "مرجع دولي",
        url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        summary: "خوارزمية MERGE بالحراس ∞، إثبات شجرة العودية T(n)=2T(n/2)+cn ذات lg n + 1 مستويات، وإثبات الاستقراء الرياضي لـ T(n)=n lg n."
      },
      {
        title: "Jeff Erickson — Algorithms, Ch. 1 (Recursion & Mergesort)",
        status: "verified",
        badge: "مرجع حر",
        url: "https://jeffe.cs.illinois.edu/teaching/algorithms/",
        summary: "استراتيجية Simplify & Delegate، والتحليل التكراري لخوارزمية Merge Sort."
      }
    ]);
    window.LabApp.addSources("layer3", [
      {
        title: "MIT OCW 6.006 (Spring 2020) — Merge Sort & Recurrences",
        status: "verified",
        badge: "OCW",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        summary: "تحليل T(n)=2T(n/2)+Θ(n) بطريقة شجرة العودية وطريقة الاستبدال."
      }
    ]);
    window.LabApp.addSources("layer4", [
      {
        title: "Python 3 Docs — sys.getrecursionlimit / sys.setrecursionlimit",
        status: "verified",
        badge: "Python Docs",
        url: "https://docs.python.org/3/library/sys.html",
        summary: "الحد الافتراضي لمكدس الاستدعاء في Python (غالباً 1000 إطار) وسبب رمي RecursionError عند تجاوزه."
      }
    ]);
  }

  function buildConceptsSection() {
    const el = document.createElement("section");
    el.className = "card";
    el.innerHTML = `
      <span class="eyebrow" dir="ltr">ALGO4.PDF P.3 • CLRS CH. 2.3 • EX. 2.3-3</span>
      <h2 class="section-title">المراحل الثلاث لـ «فرّق تسُد» وإثبات الاستقراء الرياضي</h2>
      <div class="grid-3" style="margin-bottom:14px;">
        <div class="char-card">
          <span class="char-num">01 • DIVIDE</span>
          <span class="char-name">التقسيم</span>
          <span class="char-desc">تقسيم المسألة <span dir="ltr" class="inline-ltr">P</span> إلى مسائل فرعية أصغر من نفس النوع: في <span dir="ltr" class="inline-ltr">Merge Sort</span> نحسب الوسط <span dir="ltr" class="inline-ltr">q = ⌊(p+r)/2⌋</span> بتكلفة <span dir="ltr" class="inline-ltr">Θ(1)</span>.</span>
        </div>
        <div class="char-card">
          <span class="char-num">02 • CONQUER</span>
          <span class="char-name">الغزو / الحل العودي</span>
          <span class="char-desc">حل المسألتين الفرعيتين عودياً حتى حالة الأساس (<span dir="ltr" class="inline-ltr">p ≥ r</span>) بتكلفة <span dir="ltr" class="inline-ltr">2T(n/2)</span>.</span>
        </div>
        <div class="char-card">
          <span class="char-num">03 • COMBINE</span>
          <span class="char-name">الدمج</span>
          <span class="char-desc">دمج النصفين المرتّبين عبر <span dir="ltr" class="inline-ltr">MERGE(A,p,q,r)</span> مع حراس <span dir="ltr" class="inline-ltr">∞</span> بتكلفة خطية <span dir="ltr" class="inline-ltr">Θ(n)</span>.</span>
        </div>
      </div>
      <div class="grid-2">
        <div class="s4-induction-box">
          <strong style="font-size:0.9375rem;">الشفرة العامة <span dir="ltr" class="inline-ltr">(Algo4.pdf, p. 3)</span></strong>
          <pre class="code-block" dir="ltr">MERGE-SORT(A, p, r)
  if p &lt; r
    q = floor((p + r) / 2)
    MERGE-SORT(A, p, q)
    MERGE-SORT(A, q + 1, r)
    MERGE(A, p, q, r)

// Recurrence: T(n) = 2T(n/2) + cn  (T(1) = c)</pre>
        </div>
        <div class="s4-induction-box">
          <strong style="font-size:0.9375rem;">إثبات الاستقراء الرياضي <span dir="ltr" class="inline-ltr">(CLRS 2.3-3 / Lec 2*)</span></strong>
          <p style="margin:0; font-size:0.875rem; color:var(--text-muted);">نثبت أنه عند <span dir="ltr" class="inline-ltr">n = 2ᵏ</span> فإن حل <span dir="ltr" class="inline-ltr">T(2)=2, T(n)=2T(n/2)+n</span> هو <span dir="ltr" class="inline-ltr">T(n)=n lg n</span>:</p>
          <pre class="code-block" dir="ltr">Base (k=1, n=2):  T(2) = 2 = 2 lg 2  ✓
IH (assume k):    T(2^k) = 2^k · k
Step (k+1):       T(2^(k+1)) = 2·T(2^k) + 2^(k+1)
                = 2·(2^k · k) + 2^(k+1)
                = 2^(k+1)·(k + 1) = n lg n  ■</pre>
        </div>
      </div>
    `;
    return el;
  }

  function buildModuleA() {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">MODULE A • INTERACTIVE MERGE SORT VISUALIZER</span>
          <h2 class="section-title">محاكي التقسيم والدمج خطوةً بخطوة مع حراس اللانهاية <span dir="ltr" class="inline-ltr">(∞)</span></h2>
        </div>
        <span class="chip chip-emerald tabular-nums" id="s4-ms-counter" dir="ltr">Step 1 / 1</span>
      </div>
      <p class="section-sub">اختر إحدى المجموعات الثلاث من المحاضرتين 2 و3، ثم تتبّع انقسامات الشجرة، وحركة المؤشرات <code dir="ltr" class="inline-ltr">i, j, k</code>، ومقارنات الحارس <code dir="ltr" class="inline-ltr">∞</code> داخل المصفوفتين <code dir="ltr" class="inline-ltr">L[1..n1+1]</code> و<code dir="ltr" class="inline-ltr">R[1..n2+1]</code>.</p>
      <div class="s4-preset-tabs" id="s4-ms-presets" role="tablist"></div>
      <div class="s4-controls">
        <button type="button" class="btn btn-secondary" id="s4-ms-prev">السابق</button>
        <button type="button" class="btn btn-primary" id="s4-ms-next">الخطوة التالية</button>
        <button type="button" class="btn btn-secondary" id="s4-ms-play">تشغيل تلقائي</button>
        <button type="button" class="btn btn-secondary" id="s4-ms-reset">إعادة الضبط</button>
      </div>
      <div class="callout-info" id="s4-ms-msg" role="status" aria-live="polite" style="margin-bottom:12px;"></div>
      <div class="s4-array-panel">
        <div class="s4-array-head">
          <span>المصفوفة الرئيسية <span dir="ltr" class="inline-ltr">A[1..n]</span></span>
          <span class="chip" id="s4-ms-range" dir="ltr"></span>
        </div>
        <div class="s4-cells" id="s4-ms-main-arr"></div>
      </div>
      <div class="grid-2" id="s4-ms-lr-wrap">
        <div class="s4-array-panel" style="margin-bottom:0;">
          <div class="s4-array-head">
            <span dir="ltr" class="inline-ltr">L[1..n1+1]</span>
            <span class="chip chip-emerald" id="s4-ms-i-badge" dir="ltr"></span>
          </div>
          <div class="s4-cells" id="s4-ms-left-arr"></div>
        </div>
        <div class="s4-array-panel" style="margin-bottom:0;">
          <div class="s4-array-head">
            <span dir="ltr" class="inline-ltr">R[1..n2+1]</span>
            <span class="chip chip-amber" id="s4-ms-j-badge" dir="ltr"></span>
          </div>
          <div class="s4-cells" id="s4-ms-right-arr"></div>
        </div>
      </div>
      <div style="margin-top:12px;">
        <span style="font-size:0.8125rem; font-weight:700; color:var(--text-muted);">سجل شجرة التقسيم والدمج (<span dir="ltr" class="inline-ltr">D</span> = تقسيم، <span dir="ltr" class="inline-ltr">M</span> = دمج):</span>
        <div class="s4-tree-log" id="s4-ms-tree-log"></div>
      </div>
    `;

    const presetsWrap = card.querySelector("#s4-ms-presets");
    const counter = card.querySelector("#s4-ms-counter");
    const msgBox = card.querySelector("#s4-ms-msg");
    const rangeChip = card.querySelector("#s4-ms-range");
    const mainArrEl = card.querySelector("#s4-ms-main-arr");
    const leftArrEl = card.querySelector("#s4-ms-left-arr");
    const rightArrEl = card.querySelector("#s4-ms-right-arr");
    const iBadge = card.querySelector("#s4-ms-i-badge");
    const jBadge = card.querySelector("#s4-ms-j-badge");
    const lrWrap = card.querySelector("#s4-ms-lr-wrap");
    const treeLog = card.querySelector("#s4-ms-tree-log");
    const playBtn = card.querySelector("#s4-ms-play");

    let activePreset = MERGE_PRESETS[0];
    let steps = generateMergeSteps(activePreset.arr);
    let idx = 0;
    let timer = null;

    function stopPlay() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      playBtn.textContent = "تشغيل تلقائي";
    }

    function renderCells(el, values, opts) {
      el.innerHTML = values
        .map((val, pos) => {
          const isInf = val === Infinity;
          const classes = ["s4-cell"];
          if (opts.kind === "main") {
            if (opts.phase === "done") classes.push("is-sorted");
            else if (pos >= opts.p && pos <= opts.r) classes.push("is-in-window");
            if (opts.phase === "merge" && pos === opts.k) classes.push("is-written");
          } else {
            if (isInf) classes.push("is-sentinel");
            if (pos < opts.ptr) classes.push("is-consumed");
            if (pos === opts.ptr) classes.push(opts.kind === "left" ? "is-left-ptr" : "is-right-ptr");
          }
          const ptrTag =
            opts.kind === "main" && opts.phase === "merge" && pos === opts.k
              ? `<span class="s4-cell-ptr">k=${pos + 1}</span>`
              : opts.kind === "left" && pos === opts.ptr
              ? `<span class="s4-cell-ptr">i=${pos + 1}</span>`
              : opts.kind === "right" && pos === opts.ptr
              ? `<span class="s4-cell-ptr">j=${pos + 1}</span>`
              : "";
          return `<div class="${classes.join(" ")}"><span class="s4-cell-idx">[${pos + 1}]</span><span class="s4-cell-val">${isInf ? "∞" : val}</span>${ptrTag}</div>`;
        })
        .join("");
    }

    function render() {
      presetsWrap.innerHTML = "";
      MERGE_PRESETS.forEach((p) => {
        const b = document.createElement("button");
        b.type = "button";
        b.role = "tab";
        b.className = `s4-tab${p.id === activePreset.id ? " is-active" : ""}`;
        b.setAttribute("aria-selected", String(p.id === activePreset.id));
        b.textContent = `${p.label}  [${p.arr.slice(0, 3).join(",")},…]`;
        b.addEventListener("click", () => {
          stopPlay();
          activePreset = p;
          steps = generateMergeSteps(p.arr);
          idx = 0;
          render();
        });
        presetsWrap.appendChild(b);
      });

      const st = steps[idx];
      counter.textContent = `Step ${idx + 1} / ${steps.length}`;
      msgBox.textContent = st.message;
      rangeChip.textContent = `p=${st.p + 1}, q=${st.q + 1}, r=${st.r + 1}`;
      renderCells(mainArrEl, st.arr, { kind: "main", phase: st.phase, p: st.p, r: st.r, k: st.k });

      if (st.phase === "merge") {
        lrWrap.hidden = false;
        iBadge.textContent = `n1 = q−p+1 = ${st.n1} | i = ${st.i + 1}`;
        jBadge.textContent = `n2 = r−q = ${st.n2} | j = ${st.j + 1}`;
        renderCells(leftArrEl, st.L, { kind: "left", ptr: st.i });
        renderCells(rightArrEl, st.R, { kind: "right", ptr: st.j });
      } else {
        lrWrap.hidden = true;
      }

      treeLog.innerHTML = st.treeEvents
        .map((ev, ei) => {
          const isCur = ei === st.treeEvents.length - 1;
          return `<span class="s4-tree-chip ${ev.kind === "divide" ? "is-divide" : "is-merge"}${isCur ? " is-current" : ""}">${ev.text}</span>`;
        })
        .join("");

      card.querySelector("#s4-ms-prev").disabled = idx === 0;
      card.querySelector("#s4-ms-next").disabled = idx === steps.length - 1;
    }

    card.querySelector("#s4-ms-prev").addEventListener("click", () => {
      stopPlay();
      if (idx > 0) idx -= 1;
      render();
    });
    card.querySelector("#s4-ms-next").addEventListener("click", () => {
      if (idx < steps.length - 1) idx += 1;
      render();
    });
    card.querySelector("#s4-ms-reset").addEventListener("click", () => {
      stopPlay();
      idx = 0;
      render();
    });
    playBtn.addEventListener("click", () => {
      if (timer) {
        stopPlay();
        return;
      }
      if (idx >= steps.length - 1) idx = 0;
      playBtn.textContent = "إيقاف مؤقت";
      timer = window.setInterval(() => {
        if (idx >= steps.length - 1) {
          stopPlay();
          return;
        }
        idx += 1;
        render();
      }, 650);
    });

    render();
    return card;
  }

  function renderDynamicTreeSvg(preset, kStep) {
    const shownLevels = Math.min(kStep + 1, 5);
    const showBase = kStep >= 5;
    if (preset.treeKind === "linear") {
      const h = shownLevels * 52 + (showBase ? 52 : 24);
      let body = "";
      for (let i = 0; i < shownLevels; i += 1) {
        const y = 18 + i * 52;
        const x = 30 + i * 38;
        if (i > 0) {
          const px = 30 + (i - 1) * 38 + 42;
          const py = y - 26;
          body += `<line x1="${px}" y1="${py}" x2="${x + 42}" y2="${y}" stroke="#64748b" stroke-width="1.8"/>`;
        }
        const costText = preset.levelLabel(i);
        const isLast = i === shownLevels - 1 && !showBase;
        body += `
          <rect x="${x}" y="${y}" width="84" height="26" rx="7" fill="${isLast ? "#0f172a" : "#ecfdf5"}" stroke="#059669" stroke-width="1.8"/>
          <text x="${x + 42}" y="${y + 17}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="${isLast ? "#34d399" : "#065f46"}">${preset.nodeLabel(i)}</text>
          <line x1="${x + 88}" y1="${y + 13}" x2="310" y2="${y + 13}" stroke="#cbd5e1" stroke-dasharray="3 3"/>
          <rect x="314" y="${y + 1}" width="86" height="24" rx="6" fill="#eff6ff" stroke="#93c5fd"/>
          <text x="357" y="${y + 17}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#1e40af">${costText}</text>
        `;
      }
      if (showBase) {
        const y = 18 + shownLevels * 52;
        body += `
          <line x1="224" y1="${y - 26}" x2="258" y2="${y}" stroke="#d97706" stroke-width="1.8" stroke-dasharray="4 3"/>
          <rect x="216" y="${y}" width="84" height="26" rx="7" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
          <text x="258" y="${y + 17}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#92400e">T(0) = 1</text>
          <text x="357" y="${y + 17}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#92400e">k = n</text>
        `;
      }
      return `<svg viewBox="0 0 420 ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dynamic recursion tree for ${preset.label}">${body}</svg>`;
    }

    // Binary branching tree for 2T(n-1) + 1
    const levels = Math.min(kStep + 1, 4);
    const showDots = kStep >= 4;
    const h = levels * 58 + (showDots ? 64 : 24);
    let body = "";
    for (let lv = 0; lv < levels; lv += 1) {
      const count = 1 << lv;
      const y = 16 + lv * 58;
      const span = 300;
      for (let m = 0; m < count; m += 1) {
        const cx = 20 + (span / (count * 2)) * (2 * m + 1);
        if (lv > 0) {
          const pcx = 20 + (span / count) * (2 * Math.floor(m / 2) + 1);
          body += `<line x1="${pcx}" y1="${y - 34}" x2="${cx}" y2="${y}" stroke="#dc2626" stroke-width="1.4"/>`;
        }
        const bw = count >= 8 ? 32 : count >= 4 ? 54 : 62;
        const txt = count >= 8 ? "n−3" : preset.nodeLabel(lv);
        body += `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="24" rx="5" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
          <text x="${cx}" y="${y + 16}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="${count >= 8 ? 9 : 10}" font-weight="700" fill="#991b1b">${txt}</text>`;
      }
      body += `<rect x="330" y="${y}" width="76" height="24" rx="6" fill="#fef2f2" stroke="#fca5a5"/>
        <text x="368" y="${y + 16}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#991b1b">${preset.levelLabel(lv)}</text>`;
    }
    if (showDots) {
      const y = 16 + levels * 58;
      body += `<text x="170" y="${y + 10}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" fill="#64748b">⋮  k = n → 2ⁿ leaves T(0)  ⋮</text>
        <rect x="60" y="${y + 22}" width="220" height="26" rx="7" fill="#dc2626"/>
        <text x="170" y="${y + 39}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" fill="#ffffff">Total = 2^(n+1) − 1</text>
        <text x="368" y="${y + 39}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#dc2626">Θ(2ⁿ)</text>`;
    }
    return `<svg viewBox="0 0 420 ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dynamic binary recursion tree for ${preset.label}">${body}</svg>`;
  }

  function buildModuleB() {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">MODULE B • DUAL-MODE DECREASING RECURRENCE ANIMATOR</span>
          <h2 class="section-title">التحريك المزدوج: شجرة العودية + فكّ الاستبدال الجبري</h2>
        </div>
        <span class="chip chip-emerald tabular-nums" id="s4-rec-step-badge" dir="ltr">k = 0 / 5</span>
      </div>
      <p class="section-sub">اضغط «الخطوة التالية» لتوسيع مستوى جديد في الشجرة وفي الوقت ذاته إضافة سطر الفك الجبري المقابل حتى الوصول إلى حالة الأساس <code dir="ltr" class="inline-ltr">n − k = 0</code>.</p>
      <div class="s4-preset-tabs is-four" id="s4-rec-presets" role="tablist"></div>
      <div class="s4-controls">
        <button type="button" class="btn btn-secondary" id="s4-rec-prev">الخطوة السابقة</button>
        <button type="button" class="btn btn-primary" id="s4-rec-next">الخطوة التالية (k → k+1)</button>
        <button type="button" class="btn btn-secondary" id="s4-rec-all">عرض الحل الكامل</button>
        <button type="button" class="btn btn-secondary" id="s4-rec-reset">إعادة الضبط</button>
        <span class="chip" id="s4-rec-ref" dir="ltr"></span>
      </div>
      <div class="s4-dual-grid">
        <div>
          <div style="font-weight:700; font-size:0.875rem; margin-bottom:6px;">شجرة العودية (<span dir="ltr" class="inline-ltr">Recursion Tree</span>)</div>
          <div class="s4-svg-box" id="s4-rec-svg"></div>
        </div>
        <div>
          <div style="font-weight:700; font-size:0.875rem; margin-bottom:6px;">فك الاستبدال الجبري (<span dir="ltr" class="inline-ltr">Substitution Unrolling</span>)</div>
          <div class="s4-sub-lines" id="s4-rec-lines"></div>
        </div>
      </div>
      <div class="rule-strip" id="s4-rec-result"></div>
    `;

    const tabsEl = card.querySelector("#s4-rec-presets");
    const badge = card.querySelector("#s4-rec-step-badge");
    const refChip = card.querySelector("#s4-rec-ref");
    const svgBox = card.querySelector("#s4-rec-svg");
    const linesBox = card.querySelector("#s4-rec-lines");
    const resultBar = card.querySelector("#s4-rec-result");

    let activeKey = "lin1";
    let kStep = 0;

    function render() {
      const preset = DECREASING_PRESETS[activeKey];
      tabsEl.innerHTML = "";
      Object.keys(DECREASING_PRESETS).forEach((key) => {
        const p = DECREASING_PRESETS[key];
        const b = document.createElement("button");
        b.type = "button";
        b.role = "tab";
        b.className = `s4-tab${key === activeKey ? " is-active" : ""}`;
        b.setAttribute("aria-selected", String(key === activeKey));
        b.textContent = p.label;
        b.addEventListener("click", () => {
          activeKey = key;
          kStep = 0;
          render();
        });
        tabsEl.appendChild(b);
      });

      badge.textContent = kStep >= 5 ? "Base Case: n−k = 0 ✓" : `k = ${kStep} / 5`;
      refChip.textContent = `${preset.ref} • ${preset.base}`;
      svgBox.innerHTML = renderDynamicTreeSvg(preset, kStep);
      const visibleLines = preset.lines.slice(0, kStep + 1);
      linesBox.innerHTML = visibleLines
        .map((line, i) => {
          const isBase = i === 5;
          const isLatest = i === visibleLines.length - 1;
          return `<div class="s4-sub-line${isBase ? " is-base" : isLatest ? " is-latest" : ""}">${line}</div>`;
        })
        .join("");
      resultBar.innerHTML =
        kStep >= 5
          ? `<span><strong>النتيجة المغلقة بعد الوصول لحالة الأساس:</strong></span><code class="inline-ltr" dir="ltr">${preset.closedForm}</code>`
          : `<span>اضغط «الخطوة التالية» للوصول إلى حالة الأساس <code dir="ltr" class="inline-ltr">n − k = 0</code>.</span><code class="inline-ltr" dir="ltr">${preset.label}</code>`;

      card.querySelector("#s4-rec-prev").disabled = kStep === 0;
      card.querySelector("#s4-rec-next").disabled = kStep >= 5;
    }

    card.querySelector("#s4-rec-prev").addEventListener("click", () => {
      if (kStep > 0) kStep -= 1;
      render();
    });
    card.querySelector("#s4-rec-next").addEventListener("click", () => {
      if (kStep < 5) kStep += 1;
      render();
    });
    card.querySelector("#s4-rec-all").addEventListener("click", () => {
      kStep = 5;
      render();
    });
    card.querySelector("#s4-rec-reset").addEventListener("click", () => {
      kStep = 0;
      render();
    });

    render();
    return card;
  }

  function buildLabSection() {
    const card = document.createElement("section");
    card.className = "card";
    const isVerified = Boolean(window.LabApp.getState().labVerified["4"]);
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">REAL RUNTIME LAB • STAGE 4 PYTHON / DOCKER</span>
      <h2 class="section-title">التحقق العملي الحقيقي في المختبر</h2>
      <p class="section-sub">شغّل الأوامر التالية داخل <code dir="ltr" class="inline-ltr">tutor_cs301/lab/</code> لإعادة إنتاج الأعطال الثلاثة الحقيقية ثم التحقق من الحلول الصحيحة:</p>
      <pre class="code-block" dir="ltr">cd tutor_cs301/lab
# Verified Merge Sort (all 3 Lecture 2/3 datasets), n log n check, stack-safe &amp; memoized solvers:
docker compose run --rm algo-lab python3 stage4_recurrences_mergesort/fixed_demo.py

# Real Failure #1: Missing infinity sentinels in MERGE -> IndexError
docker compose run --rm algo-lab python3 stage4_recurrences_mergesort/broken_demo.py --mode missing_sentinel

# Real Failure #2: Linear call-stack overflow test_linear(2500) -> RecursionError
docker compose run --rm algo-lab python3 stage4_recurrences_mergesort/broken_demo.py --mode stack_overflow

# Real Failure #3: Exponential branching 2T(n-1)+1 at n=29 -> 2s SIGALRM timeout
docker compose run --rm algo-lab python3 stage4_recurrences_mergesort/broken_demo.py --mode exp_explosion</pre>
      <div class="s4-lab-check">
        <span id="s4-lab-status" style="font-size:0.875rem; font-weight:600;">${
          isVerified
            ? "✓ تم تأكيد تشغيل مختبر المرحلة 4 في سجل تقدّمك (labVerified['4'] = true)."
            : "بعد تشغيل الأوامر بنجاح محلياً أو عبر Docker، اضغط لتسجيل التحقق العملي:"
        }</span>
        <button type="button" class="btn ${isVerified ? "btn-secondary" : "btn-primary"}" id="s4-lab-verify-btn">${
          isVerified ? "مؤكَّد ✓ (إلغاء)" : "تأكيد تحقق المختبر"
        }</button>
      </div>
    `;
    const btn = card.querySelector("#s4-lab-verify-btn");
    const status = card.querySelector("#s4-lab-status");
    btn.addEventListener("click", () => {
      const state = window.LabApp.getState();
      const next = !Boolean(state.labVerified["4"]);
      state.labVerified["4"] = next;
      window.LabApp.saveState(state);
      btn.textContent = next ? "مؤكَّد ✓ (إلغاء)" : "تأكيد تحقق المختبر";
      btn.className = `btn ${next ? "btn-secondary" : "btn-primary"}`;
      status.textContent = next
        ? "✓ تم تأكيد تشغيل مختبر المرحلة 4 في سجل تقدّمك (labVerified['4'] = true)."
        : "بعد تشغيل الأوامر بنجاح محلياً أو عبر Docker، اضغط لتسجيل التحقق العملي:";
    });
    return card;
  }

  function mountStage4(container) {
    container.innerHTML = "";

    // Hero
    const hero = document.createElement("header");
    hero.className = "stage-hero";
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr">STAGE 4 OF 14 • DIVIDE &amp; CONQUER, MERGE SORT &amp; RECURRENCES</span>
      <h1 class="stage-title">فرّق تسُد، الفرز بالدمج (<span dir="ltr" class="inline-ltr">Merge Sort</span>)، وعلاقات العودية التناقصية</h1>
      <p style="margin:0; color:var(--text-muted); font-size:0.97rem;">
        يتوحّد هنا محتوى <span dir="ltr" class="inline-ltr">Algo4.pdf</span> (Section 4) مع مقدمة المحاضرة 2 والمحاضرة 3 (<span dir="ltr" class="inline-ltr">Merge Sort</span>):
        إتقان دورة <span dir="ltr" class="inline-ltr">Divide / Conquer / Combine</span>، وتتبع حراس اللانهاية <span dir="ltr" class="inline-ltr">∞</span> في <span dir="ltr" class="inline-ltr">MERGE(A,p,q,r)</span>،
        وإثبات <span dir="ltr" class="inline-ltr">Θ(n lg n)</span> بشجرة العودية والاستقراء الرياضي، وحل العلاقات التناقصية الأربع بالأشجار وفك الاستبدال.
      </p>
      <div class="meta-chips">
        <span class="chip chip-emerald">Algo4.pdf (pp. 1–13) — موثّق محلياً</span>
        <span class="chip chip-amber">Lecture 2 &amp; 3 PDFs — مفقودان محلياً (*)</span>
        <span class="chip inline-ltr" dir="ltr">CLRS Ch. 2.3 &amp; 4 • MIT 6.006 • Erickson Ch. 1</span>
      </div>
    `;
    container.appendChild(hero);

    container.appendChild(buildConceptsSection());

    window.LabApp.renderFigure(container, {
      title: "Figure 4.1 — D&C Architecture & CLRS Fig. 2.5 Merge Sort Recursion Tree",
      src: "assets/stage4/fig4_1_dac_and_mergesort_tree.svg",
      alt: "مخطط من لوحتين يجمع بنية فرّق تسُد من Algo4.pdf ص 3 مع شجرة عودية Merge Sort من CLRS الشكل 2.5",
      caption: "Figure 4.1 — Divide-and-Conquer Architecture & CLRS Fig. 2.5 Merge Sort Recursion Tree (Sources: Algo4.pdf, p. 3; Lecture 3, p. 26).",
      badge: "SVG • 2 Panels",
      sourceNote: "*Lecture 3 PDF مفقود محلياً"
    });

    container.appendChild(buildModuleA());

    window.LabApp.renderFigure(container, {
      title: "Figure 4.2 — Decreasing Recurrence Trees (Algo4.pdf)",
      src: "assets/stage4/fig4_2_decreasing_recurrence_trees.svg",
      alt: "أربع لوحات لأشجار العودية التناقصية من Algo4.pdf: T(n-1)+1 وT(n-1)+n وT(n-1)+log n و2T(n-1)+1",
      caption: "Figure 4.2 — Recursion Trees for Decreasing Recurrences (Source: Algo4.pdf, Section 4, pp. 5, 7, 9, 12).",
      badge: "SVG • 4 Panels"
    });

    container.appendChild(buildModuleB());

    // Amber Verified Slide Errata Inspector
    const errata = document.createElement("aside");
    errata.className = "callout-amber";
    errata.innerHTML = `
      <h3>مدقّق أخطاء الشرائح الموثّق (Verified Slide Errata Inspector)</h3>
      <ul class="s4-errata-list">
        <li>
          <strong>(1) خطأ موثّق في <span dir="ltr" class="inline-ltr">Algo4.pdf</span> — الشريحة 11:</strong>
          الجدول يكتب <code dir="ltr" class="inline-ltr">T(n) = T(n − 2) + 1 ⇒ n/2 → O(n³)</code>!
          التصحيح الجبري: بعد <code dir="ltr" class="inline-ltr">k</code> خطوات يصبح <code dir="ltr" class="inline-ltr">T(n − 2k) + k</code>، وعند الأساس <code dir="ltr" class="inline-ltr">k = n/2</code> يكون المجموع
          <code dir="ltr" class="inline-ltr">1 + n/2 = Θ(n)</code> وليس <code dir="ltr" class="inline-ltr">O(n³)</code>.
        </li>
        <li>
          <strong>(2) أخطاء شرائح <span dir="ltr" class="inline-ltr">Lecture 3 (Slides 3–5)*</span>:</strong>
          تظهر في المخططات الثلاثية: (أ) <code dir="ltr" class="inline-ltr">n1 = q − p − 1</code> والصحيح <code dir="ltr" class="inline-ltr">n1 = q − p + 1</code>،
          (ب) <code dir="ltr" class="inline-ltr">R[1..n1+1]</code> والصحيح <code dir="ltr" class="inline-ltr">R[1..n2+1]</code>،
          (ج) العلاقة <code dir="ltr" class="inline-ltr">r = n1 + n2</code> تصحّ فقط عندما <code dir="ltr" class="inline-ltr">p = 1</code> (وبشكل عام <code dir="ltr" class="inline-ltr">r − p + 1 = n1 + n2</code>).
        </li>
      </ul>
    `;
    container.appendChild(errata);

    // Working vs. Failing Panel
    window.LabApp.renderWorkingVsFailing(container, {
      title: "مقارنة عملية: التنفيذ السليم مقابل الأعطال الثلاثة الحقيقية",
      subtitle: "جرّب كل عطل فعلياً عبر Python/Docker في lab/stage4_recurrences_mergesort/broken_demo.py.",
      working: {
        title: "MERGE بالحراس ∞ + حل تكراري/محفوظ (Memoized)",
        summary: "استخدام حراس math.inf يمنع تجاوز حدود L وR، بينما يحمي الحل التكراري من فيضان المكدس ويختصر التفرّع الأسي إلى زمن خطي O(n).",
        metrics: "Merge Sort: Θ(n lg n) time, Θ(n) aux space  |  Iterative linear: O(1) stack  |  Memoized 2T(n-1)+1: O(n)",
        code: `def merge_with_sentinels(A, p, q, r):
    L = A[p:q+1] + [math.inf]
    R = A[q+1:r+1] + [math.inf]
    i = j = 0
    for k in range(p, r + 1):
        if L[i] <= R[j]: A[k] = L[i]; i += 1
        else:            A[k] = R[j]; j += 1`
      },
      failingList: [
        {
          title: "حذف حراس ∞ بدون فحص الحدود في MERGE",
          summary: "بمجرد نفاد L أو R تتجاوز الحلقة طول المصفوفة وترمي IndexError حقيقياً في منتصف الدمج.",
          impact: "IndexError فوري",
          code: `L = A[p:q+1]      # Missing math.inf!
R = A[q+1:r+1]    # Missing math.inf!
for k in range(p, r + 1):
    if L[i] <= R[j]: ...  # IndexError!`
        },
        {
          title: "فيضان مكدس الاستدعاء (Call-Stack Overflow)",
          summary: "رغم أن T(n)=T(n-1)+1 زمنها خطي O(n)، فإن استدعاء test_linear(2500) يتجاوز حد Python الافتراضي (~1000).",
          impact: "RecursionError",
          code: `def test_linear(n):
    if n <= 0: return 1
    return 1 + test_linear(n - 1)
test_linear(2500)  # RecursionError!`
        },
        {
          title: "انفجار التفرّع الأسي (2T(n−1) + 1)",
          summary: "دون حفظ النتائج الوسيطة، يولّد n=29 أكثر من مليار استدعاء (2³⁰−1 = 1,073,741,823) ويضرب مهلة SIGALRM.",
          impact: "SIGALRM Timeout (2s)",
          code: `def exp_rec(n):
    if n <= 0: return 1
    return exp_rec(n-1) + exp_rec(n-1) + 1
exp_rec(29)  # > 1B calls -> Timeout!`
        }
      ]
    });

    container.appendChild(buildLabSection());

    // 3-Question Micro-Check Gate -> unlocks Stage 5
    window.LabApp.renderMicroCheck(container, {
      stageId: 4,
      title: "بوابة التحقق السريع (3 أسئلة لفتح المرحلة 5)",
      description: "أجب عن جميع الأسئلة الثلاثة بدقة لاجتياز المرحلة 4 وفتح المرحلة 5.",
      questions: [
        {
          id: "s4_q1",
          prompt: "في خوارزمية CLRS MERGE(A, p, q, r)، ما دور حراس ∞ في نهاية L وR، وما الصيغة الصحيحة لطول النصف الأيسر n1؟",
          options: [
            "الحراس يسرّعون الفرز إلى O(n)، والصيغة الصحيحة n1 = q − p − 1.",
            "الحراس يضمنون عدم نفاد إحدى المصفوفتين قبل الأخرى دون فحص حدود إضافي داخل الحلقة (∞ > أي عدد)، والصيغة الصحيحة n1 = q − p + 1.",
            "الحراس يحذفون العناصر المكررة تلقائياً، والصيغة الصحيحة n1 = r − q + 1.",
            "لا حاجة للحراس في الحلقة for k = p..r، والصيغة n1 = q − p."
          ],
          answerIndex: 1,
          explanation: "القيمة ∞ تعمل كـ Sentinel فتضمن بقاء المؤشر الآخر يتحرك فقط عند فراغ إحدى المصفوفتين. وطول النصف A[p..q] شامل الطرفين هو q − p + 1 (مصحّحاً خطأ شريحة Lecture 3)."
        },
        {
          id: "s4_q2",
          prompt: "ما الحد التقاربي الدقيق (Tight Bound) لعلاقة العودية T(n) = T(n − 2) + 1 مع T(0) = 1 (تصحيح خطأ الشريحة 11 في Algo4.pdf)؟",
          options: [
            "O(n³)",
            "Θ(n²)",
            "Θ(n) لأنها تصل للأساس بعد n/2 خطوة بتكلفة ثابتة 1 لكل خطوة: T(n) = 1 + n/2.",
            "Θ(log n)"
          ],
          answerIndex: 2,
          explanation: "كل خطوة تنقص n بمقدار 2 بتكلفة 1 فقط، لذا عدد الخطوات k = n/2 والمجموع 1 + n/2 = Θ(n). كتابة O(n³) في Algo4.pdf ص 11 خطأ مطبعي."
        },
        {
          id: "s4_q3",
          prompt: "في شجرة العودية الخاصة بـ Merge Sort لـ T(n) = 2T(n/2) + cn (CLRS Fig. 2.5)، كم عدد المستويات الكلي وما التكلفة الإجمالية؟",
          options: [
            "lg n مستوى، والتكلفة الإجمالية cn lg n.",
            "lg n + 1 مستوى (من المستوى 0 حتى lg n)، وتكلفة كل مستوى cn، فالإجمالي cn(lg n + 1) = Θ(n lg n).",
            "n مستوى، والتكلفة الإجمالية Θ(n²).",
            "2 lg n مستوى، والتكلفة الإجمالية Θ(2ⁿ)."
          ],
          answerIndex: 1,
          explanation: "الارتفاع هو lg n لكن العدّ يبدأ من المستوى 0 (الجذر)، إذن يوجد lg n + 1 مستويات، وكل مستوى ينجز عملاً قدره cn ⇒ الإجمالي cn lg n + cn = Θ(n lg n)."
        }
      ]
    });
  }

  buildStage4Sources();
  window.LabApp.registerStage(4, {
    title: "فرّق تسُد، Merge Sort، وعلاقات العودية التناقصية",
    mount: mountStage4
  });
})();
