/* ============================================================================
   Stage 2 (v2): Loop Variations, Insertion Sort Cost Analysis & Loop Invariant
   Unifies Algo2.pdf (Section 2) + CLRS Ch. 2.1–2.2 (External Textbook Ref)
   Registers into window.LabApp as 'stage-2' without breaking Stage 1 or 3–9
   ============================================================================ */
(function () {
  "use strict";

  const PATTERNS = [
    {
      id: "linear",
      label: "1. Linear Loop (i++ / i--) — حلقة خطية",
      slide: "Algo2 Slides 3–4",
      bigO: "O(n)",
      curveKey: "n",
      formula: "F(n) = 2n + 1",
      code: "for (i = 0; i < n; i++) statement;\n// symmetric reverse: for (i = n; i > 0; i--) statement;",
      explain: "تنفّذ جسم الحلقة n مرة وتفحص الشرط n+1 مرة — سواءً بالعدّ التصاعدي (i++) أو التنازلي (i--) فالرتبة خطية O(n).",
      runTrace: (n) => {
        const rows = [];
        for (let i = 0; i < n; i++) {
          if (rows.length < 120) rows.push({ step: i + 1, vars: `i = ${i}`, cond: `${i} < ${n} (T)`, note: "body++" });
        }
        return { actual: n, truncated: n > rows.length, headers: ["#", "i", "Condition", "Action"], rows };
      }
    },
    {
      id: "stride_c",
      label: "2. Stride Loop (i += c) — قفزة ثابتة",
      slide: "Algo2 Slides 5–6",
      bigO: "O(n)",
      curveKey: "n",
      formula: "F(n) ≈ n / c",
      hasStepC: true,
      code: "for (i = 1; i < n; i += c) statement;",
      explain: "الثابت 1/c يُسقَط في التحليل التقاربي Big-O؛ تغيير القفزة من 1 إلى c لا يغيّر الرتبة الخطية O(n).",
      runTrace: (n, opts) => {
        const c = Math.max(1, Number(opts.c) || 2);
        const rows = [];
        let count = 0;
        for (let i = 1; i < n; i += c) {
          count++;
          if (rows.length < 120) rows.push({ step: count, vars: `i = ${i}`, cond: `${i} < ${n} (T)`, note: `i += ${c}` });
        }
        return { actual: count, truncated: count > rows.length, headers: ["#", "i", "Condition", "Update"], rows };
      }
    },
    {
      id: "tri_accum",
      label: "3. Triangular Accumulator (p += i) — O(√n)",
      slide: "Algo2 Slide 7",
      bigO: "O(√n)",
      curveKey: "sqrt",
      formula: "k(k+1)/2 > n ⇒ k ≈ √(2n)",
      code: "p = 0;\nfor (i = 1; p <= n; i++) {\n    p = p + i;\n}",
      explain: "المتراكم p ينمو مثلثياً: 1, 3, 6, 10, ..., k(k+1)/2 فيتخطى n بعد حوالي √(2n) خطوة فقط ⇒ O(√n).",
      runTrace: (n) => {
        const rows = [];
        let p = 0;
        let i = 1;
        while (p <= n) {
          const prev = p;
          p += i;
          rows.push({ step: i, vars: `i=${i}, p=${p}`, cond: `${prev} <= ${n} (T)`, note: `p += ${i}` });
          i++;
        }
        return { actual: rows.length, truncated: false, headers: ["#", "(i, p)", "Prev Check", "Update"], rows };
      }
    },
    {
      id: "nested_n2",
      label: "4. Independent Nested (n × n) — O(n²)",
      slide: "Algo2 Slide 8",
      bigO: "O(n²)",
      curveKey: "n2",
      formula: "F(n) = 2n² + 2n + 1",
      code: "for (i = 0; i < n; i++)\n    for (j = 0; j < n; j++)\n        statement;",
      explain: "حلقتان متداخلتان مستقلتان: كل دورة خارجية تشغّل الداخلية n مرة كاملة ⇒ المجموع n².",
      runTrace: (n) => {
        const total = n * n;
        const rows = [];
        let s = 0;
        for (let i = 0; i < n && rows.length < 120; i++) {
          for (let j = 0; j < n && rows.length < 120; j++) {
            rows.push({ step: ++s, vars: `i=${i}, j=${j}`, cond: `${j} < ${n} (T)`, note: "body++" });
          }
        }
        return { actual: total, truncated: total > rows.length, headers: ["#", "(i, j)", "Inner Cond", "Action"], rows };
      }
    },
    {
      id: "dep_triangle",
      label: "5. Dependent Triangular (j < i) — n(n-1)/2",
      slide: "Algo2 Slide 9",
      bigO: "O(n²)",
      curveKey: "n2",
      formula: "0+1+...+(n-1) = n(n-1)/2",
      code: "for (i = 0; i < n; i++)\n    for (j = 0; j < i; j++)\n        statement;",
      explain: "يتوقف العداد الداخلي عند i مشكّلاً مثلثاً: n(n-1)/2. (تضيف الشريحة 9 صفّاً i=n فتكتب (n²+n)/2 وكلاهما O(n²)).",
      runTrace: (n) => {
        const total = (n * (n - 1)) / 2;
        const rows = [];
        let s = 0;
        for (let i = 0; i < n && rows.length < 120; i++) {
          for (let j = 0; j < i && rows.length < 120; j++) {
            rows.push({ step: ++s, vars: `i=${i}, j=${j}`, cond: `${j} < ${i} (T)`, note: `row=${i}` });
          }
        }
        return { actual: total, truncated: total > rows.length, headers: ["#", "(i, j)", "Inner Cond", "Row Info"], rows };
      }
    },
    {
      id: "geometric_log",
      label: "6. Geometric Loop (i *= 2 / i /= 2) — O(log n)",
      slide: "Algo2 Slides 10–11",
      bigO: "O(log n)",
      curveKey: "logn",
      formula: "2ᵏ = n ⇒ k = log₂(n)",
      hasGeoDir: true,
      code: "// Multiply: for (i = 1; i < n; i *= 2) statement;\n// Divide:   for (i = n; i >= 1; i /= 2) statement;",
      explain: "التضاعف (i*=2 بدءاً من 1) والتنصيف (i/=2 حتى 1) كلاهما ينفّذ ≈ log₂(n) خطوة فقط.",
      runTrace: (n, opts) => {
        const rows = [];
        let s = 0;
        if (opts.geoDir === "div") {
          for (let i = n; i >= 1; i = Math.floor(i / 2)) {
            rows.push({ step: ++s, vars: `i = ${i}`, cond: `${i} >= 1 (T)`, note: `next=${Math.floor(i / 2)}` });
          }
        } else {
          for (let i = 1; i < n; i *= 2) {
            rows.push({ step: ++s, vars: `i = ${i} (2^${s - 1})`, cond: `${i} < ${n} (T)`, note: "i *= 2" });
          }
        }
        return { actual: rows.length, truncated: false, headers: ["#", "i", "Condition", "Update"], rows };
      }
    },
    {
      id: "sqrt_bound",
      label: "7. Square-Root Bound (i*i < n) — O(√n)",
      slide: "Algo2 Slide 12",
      bigO: "O(√n)",
      curveKey: "sqrt",
      formula: "i² < n ⇒ i < √n",
      code: "for (i = 0; i * i < n; i++) statement;",
      explain: "شرط التوقف التربيعي i*i < n يكافئ i < √n — يُستخدم بكثرة في فحص الأعداد الأولية.",
      runTrace: (n) => {
        const rows = [];
        for (let i = 0; i * i < n; i++) {
          rows.push({ step: i + 1, vars: `i=${i}, i²=${i * i}`, cond: `${i * i} < ${n} (T)`, note: "body++" });
        }
        return { actual: rows.length, truncated: false, headers: ["#", "i, i²", "Condition", "Action"], rows };
      }
    },
    {
      id: "seq_loglog",
      label: "8. Sequential (log n + log log n) — O(log n)",
      slide: "Algo2 Slide 14",
      bigO: "O(log n)",
      curveKey: "logn",
      formula: "F(n) = log₂n + log₂(log₂n)",
      code: "p = 0;\nfor (i = 1; i < n; i *= 2) p++;\nfor (j = 1; j < p; j *= 2) statement;",
      explain: "الحلقة الأولى تعطي p ≈ log₂(n)، والثانية تنفّذ log₂(p) = log log n. لأنهما متتاليتان نجمع ويُهيمن الحد الأكبر O(log n).",
      runTrace: (n) => {
        const rows = [];
        let s = 0;
        let p = 0;
        for (let i = 1; i < n; i *= 2) {
          p++;
          rows.push({ step: ++s, vars: `L1: i=${i}, p=${p}`, cond: `${i} < ${n} (T)`, note: "p++" });
        }
        for (let j = 1; j < p; j *= 2) {
          rows.push({ step: ++s, vars: `L2: j=${j}, p=${p}`, cond: `${j} < ${p} (T)`, note: "j *= 2" });
        }
        return { actual: rows.length, truncated: false, headers: ["#", "Phase & State", "Condition", "Action"], rows };
      }
    },
    {
      id: "nested_nlogn",
      label: "9. Nested Linear × Log — O(n log n)",
      slide: "Algo2 Slide 15",
      bigO: "O(n log n)",
      curveKey: "nlogn",
      formula: "F(n) = 2n log₂n + 2n + 1",
      code: "for (i = 0; i < n; i++)\n    for (j = 1; j < n; j *= 2)\n        statement;",
      explain: "خارجية خطية (n) × داخلية لوغاريتمية (log₂n) ⇒ O(n log n)، نفس رتبة Merge Sort وHeap Sort.",
      runTrace: (n) => {
        const innerCount = Math.max(0, Math.ceil(Math.log2(n)));
        const total = n * innerCount;
        const rows = [];
        let s = 0;
        for (let i = 0; i < n && rows.length < 120; i++) {
          for (let j = 1; j < n && rows.length < 120; j *= 2) {
            rows.push({ step: ++s, vars: `i=${i}, j=${j}`, cond: `${j} < ${n} (T)`, note: "j *= 2" });
          }
        }
        return { actual: total, truncated: total > rows.length, headers: ["#", "(i, j)", "Inner Cond", "Update"], rows };
      }
    },
    {
      id: "cond_branch",
      label: "10. Conditional Branch (if/else) — O(n) || O(1)",
      slide: "Algo2 Slide 16",
      bigO: "O(n) || O(1)",
      curveKey: "n",
      formula: "Best: O(1) | Worst: O(n)",
      code: "if (n < 5) statement;\nelse for (i = 0; i < n; i++) statement;",
      explain: "في الفروع الشرطية نحسب كلفة كل فرع: إذا تحقق الشرط (n < 5) فالزمن ثابت O(1)، وإلا فالحلقة O(n) هي الأسوأ.",
      runTrace: (n) => {
        if (n < 5) {
          return {
            actual: 1,
            truncated: false,
            headers: ["#", "Branch", "Condition", "Action"],
            rows: [{ step: 1, vars: `n=${n}`, cond: `${n} < 5 (T)`, note: "O(1) single stmt" }]
          };
        }
        const rows = [];
        for (let i = 0; i < n && rows.length < 120; i++) {
          rows.push({ step: i + 1, vars: `i=${i}, n=${n}`, cond: `${n} < 5 (F) -> loop`, note: "body++" });
        }
        return { actual: n, truncated: n > rows.length, headers: ["#", "State", "Branch", "Action"], rows };
      }
    },
    {
      id: "sub_gcd",
      label: "11. Subtraction GCD — Best O(1) vs Worst O(n)",
      slide: "Algo2 Slide 17",
      bigO: "O(n) || O(1)",
      curveKey: "n",
      formula: "Best: 1 check | Worst: n − 1",
      hasCaseMode: true,
      code: "while (m != n) {\n    if (m > n) m = m - n;\n    else       n = n - m;\n}",
      explain: "زمن التنفيذ هنا يعتمد على قيم المدخلين لا حجم n فقط: عند (n, n) يتوقف فوراً O(1)، وعند (1, n) يحتاج n−1 عملية طرح O(n).",
      runTrace: (n, opts) => {
        const mode = opts.caseMode || "worst";
        const rows = [];
        if (mode === "best") {
          rows.push({ step: 1, vars: `m=${n}, n=${n}`, cond: "m == n (stop)", note: "0 subtractions!" });
          return { actual: 1, truncated: false, headers: ["#", "(m, n)", "Branch", "Result"], rows };
        }
        let a = mode === "slide17" ? 2 : 1;
        let b = mode === "slide17" ? Math.max(4, n % 2 === 0 ? n : n + 1) : n;
        const exactTotal = mode === "slide17" ? Math.floor(b / 2) - 1 : Math.max(0, b - 1);
        let s = 0;
        while (a !== b && s < 120) {
          s++;
          if (a > b) {
            rows.push({ step: s, vars: `m=${a}, n=${b}`, cond: "m > n", note: `m = ${a - b}` });
            a -= b;
          } else {
            rows.push({ step: s, vars: `m=${a}, n=${b}`, cond: "m < n", note: `n = ${b - a}` });
            b -= a;
          }
        }
        return { actual: exactTotal, truncated: exactTotal > rows.length, headers: ["#", "(m, n)", "Branch", "Update"], rows };
      }
    }
  ];

  const TASKS = [
    {
      num: 1,
      slide: "Algo2 p. 18",
      title: "Task 1: حلقتان متتاليتان (i += 2 ثم j /= 2)",
      code: "for (int i = 0; i < n; i += 2) {\n    statement1;\n}\nfor (int j = n; j > 1; j /= 2) {\n    statement2;\n}",
      choices: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
      answer: "O(n)",
      steps: [
        "الحلقة الأولى: <code>i += 2</code> تنفّذ <code>⌈n/2⌉</code> مرة ⇒ <code>O(n)</code>.",
        "الحلقة الثانية: <code>j /= 2</code> تنفّذ <code>⌈log₂(n)⌉</code> مرة ⇒ <code>O(log n)</code>.",
        "حلقتان متتاليتان: نجمع <code>n/2 + log₂(n)</code> ويهيمن الأكبر ⇒ <strong>O(n)</strong>."
      ]
    },
    {
      num: 2,
      slide: "Algo2 p. 18",
      title: "Task 2: شرط if/else يطلق حلقة داخلية في النصف الثاني",
      code: "for (int i = 0; i < n; i++) {\n    if (i < n / 2) {\n        statement1;\n    } else {\n        for (int j = 0; j < n; j++) statement2;\n    }\n}",
      choices: ["O(n)", "O(n log n)", "O(n²)", "O(n³)"],
      answer: "O(n²)",
      steps: [
        "النصف الأول (<code>i &lt; n/2</code>): <code>n/2</code> خطوة ثابتة.",
        "النصف الثاني (<code>i ≥ n/2</code>): <code>(n/2) × n = n²/2</code> خطوة.",
        "بإهمال الثوابت والحد الأصغر ⇒ <strong>O(n²)</strong>."
      ]
    },
    {
      num: 3,
      slide: "Algo2 p. 18",
      title: "Task 3: خارجية تضاعف i *= 2 وداخلية تنصّف j /= 2 حتى i",
      code: "for (int i = 1; i < n; i *= 2) {\n    int j = n;\n    while (j > i) {\n        statement;\n        j /= 2;\n    }\n}",
      choices: ["O(log n)", "O(log² n)", "O(n)", "O(n log n)"],
      answer: "O(log² n)",
      steps: [
        "افترض <code>n = 2ᵏ</code> حيث <code>k = log₂(n)</code>. تمر الخارجية على <code>i = 2⁰, 2¹, ..., 2ᵏ⁻¹</code>.",
        "عند <code>i = 2ʳ</code> تدور الحلقة الداخلية <code>k − r</code> مرة.",
        "المجموع: <code>k + (k−1) + ... + 1 = k(k+1)/2</code> ⇒ <strong>O(log² n)</strong>."
      ]
    },
    {
      num: 4,
      slide: "Algo2 p. 19",
      title: "Task 4: خارجية i*i < n مع داخلية j *= 2",
      code: "for (int i = 1; i * i < n; i++) {\n    for (int j = 1; j < n; j *= 2) {\n        statement;\n    }\n}",
      choices: ["O(√n)", "O(log n)", "O(√n log n)", "O(n log n)"],
      answer: "O(√n log n)",
      steps: [
        "الخارجية: <code>i² &lt; n</code> تعني <code>i &lt; √n</code> ⇒ <code>O(√n)</code>.",
        "الداخلية المستقلة: <code>j *= 2</code> حتى <code>n</code> ⇒ <code>O(log n)</code>.",
        "تداخل مستقل يعني الضرب: <code>√n × log n</code> ⇒ <strong>O(√n log n)</strong>."
      ]
    },
    {
      num: 5,
      slide: "Algo2 p. 19",
      title: "Task 5: خارجية خطية i < n مع داخلية تبدأ من i وتُقسَّم على 2",
      code: "for (int i = 1; i < n; i++) {\n    int j = i;\n    while (j > 1) {\n        statement;\n        j /= 2;\n    }\n}",
      choices: ["O(n)", "O(√n log n)", "O(n log n)", "O(n²)"],
      answer: "O(n log n)",
      steps: [
        "لكل قيمة <code>i</code> تنفّذ الداخلية <code>⌊log₂(i)⌋</code> مرة.",
        "المجموع: <code>∑ log₂(i) = log₂((n−1)!)</code>.",
        "وفق تقريب Stirling: <code>log₂(n!) = Θ(n log n)</code> ⇒ <strong>O(n log n)</strong>."
      ]
    },
    {
      num: 6,
      slide: "Algo2 p. 19",
      title: "Task 6: فرع i % 3 == 0 يشغّل حلقة لوغاريتمية",
      code: "for (int i = 0; i < n; i++) {\n    if (i % 3 == 0) {\n        for (int j = 1; j < n; j *= 2) statement1;\n    } else {\n        statement2;\n    }\n}",
      choices: ["O(n)", "O(log² n)", "O(n log n)", "O(n²)"],
      answer: "O(n log n)",
      steps: [
        "الفرع <code>if</code> يتكرر <code>⌈n/3⌉</code> مرة وكل مرة يشغّل <code>log₂(n)</code> ⇒ <code>(n/3) log₂(n)</code>.",
        "الفرع <code>else</code> يتكرر <code>≈ 2n/3</code> مرة بزمن ثابت <code>O(1)</code>.",
        "المجموع مهيمن عليه بالحد الأول بعد إسقاط الثابت <code>1/3</code> ⇒ <strong>O(n log n)</strong>."
      ]
    }
  ];

  const IS_PRESETS = [
    { id: "lec2_ex1", label: "[7, 4, 5, 2] (Ex 1)", arr: [7, 4, 5, 2], kind: "Average/Sample" },
    { id: "clrs_22", label: "[5, 2, 4, 6, 1, 3] (CLRS Fig 2.2)", arr: [5, 2, 4, 6, 1, 3], kind: "CLRS Benchmark" },
    { id: "task_211", label: "[31, 41, 59, 26, 41, 58] (Ex 2.1-1)", arr: [31, 41, 59, 26, 41, 58], kind: "Duplicate Keys" },
    { id: "best", label: "[1, 2, 3, 4, 5, 6] (Best Case)", arr: [1, 2, 3, 4, 5, 6], kind: "Best Case Θ(n)" },
    { id: "worst", label: "[6, 5, 4, 3, 2, 1] (Worst Case)", arr: [6, 5, 4, 3, 2, 1], kind: "Worst Case Θ(n²)" }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) في أسوأ حالة لخوارزمية <span class='ltr-inline'>INSERTION-SORT</span> (مصفوفة مرتبة عكسياً)، ما هما المجموعان الدقيقان لـ <span class='ltr-inline'>∑ tⱼ</span> و<span class='ltr-inline'>∑ (tⱼ − 1)</span> من <span class='ltr-inline'>j = 2..n</span>؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>∑ tⱼ = n(n−1)/2 − 1</span> و <span class='ltr-inline'>∑ (tⱼ−1) = n(n+1)/2</span>" },
        { key: "b", text: "<span class='ltr-inline'>∑ tⱼ = n(n+1)/2 − 1</span> و <span class='ltr-inline'>∑ (tⱼ−1) = n(n−1)/2</span>" },
        { key: "c", text: "<span class='ltr-inline'>∑ tⱼ = n − 1</span> و <span class='ltr-inline'>∑ (tⱼ−1) = 0</span>" },
        { key: "d", text: "<span class='ltr-inline'>∑ tⱼ = n²</span> و <span class='ltr-inline'>∑ (tⱼ−1) = n² − n</span>" }
      ],
      answer: "b",
      explainOk: "ممتاز! بما أن tⱼ = j في أسوأ حالة: ∑_{j=2}^n j = (1+2+...+n) − 1 = n(n+1)/2 − 1، و∑_{j=2}^n (j−1) = 1+2+...+(n−1) = n(n−1)/2.",
      explainNo: "انتبه للفخ الشهير: تذكّر أن j تبدأ من 2 إلى n، لذا ∑ j = n(n+1)/2 − 1 (وليس n(n−1)/2 − 1)، بينما ∑(j−1) = n(n−1)/2."
    },
    {
      id: "q2",
      prompt: "2) ما التعقيد الزمني للمهمة <span class='ltr-inline'>Algo2 Task 4</span>: <code class='ltr-inline'>for (i=1; i*i&lt;n; i++) for (j=1; j&lt;n; j*=2)</code>؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>O(√n)</span>" },
        { key: "b", text: "<span class='ltr-inline'>O(n log n)</span>" },
        { key: "c", text: "<span class='ltr-inline'>O(√n log n)</span>" },
        { key: "d", text: "<span class='ltr-inline'>O(log² n)</span>" }
      ],
      answer: "c",
      explainOk: "صحيح! الحلقة الخارجية i*i < n تنفّذ O(√n) مرة والداخلية j*=2 المستقلة تنفّذ O(log n) مرة ⇒ الضرب O(√n log n).",
      explainNo: "الحلقتان متداخلتان ومستقلتان لذا نضرب عدد تكراراتهما: √n × log n = O(√n log n)."
    },
    {
      id: "q3",
      prompt: "3) في إثبات صحة <span class='ltr-inline'>INSERTION-SORT</span> عبر <span class='ltr-inline'>Loop Invariant</span>، لماذا يضمن الشرط الثابت عند الإنهاء (<span class='ltr-inline'>Termination: j = n + 1</span>) أن المصفوفة بأكملها مرتّبة؟",
      options: [
        { key: "a", text: "لأن الحلقة الداخلية تقوم بإرجاع قيمة منطقية تؤكد أن المصفوفة مرتبة." },
        { key: "b", text: "لأن بتعويض j = n+1 في العبارة الثابتة «A[1..j−1] يحتوي على نفس عناصر A[1..j−1] الأصلية لكن مرتّباً»، نحصل على أن المصفوفة الكاملة A[1..n] مرتّبة وبنفس عناصرها الأصلية." },
        { key: "c", text: "لأن عدد التكرارات يساوي n(n−1)/2 في كل الحالات." },
        { key: "d", text: "لأن Initialization يثبت الترتيب للعنصر الأول والأخير معاً منذ البداية." }
      ],
      answer: "b",
      explainOk: "دقيق 100%! القوة الكاملة لطريقة Loop Invariant تظهر في خطوة Termination: نعوّض قيمة الخروج j = n+1 في الخاصية المحفوظة فنحصل مباشرة على المطلوب إثباته للمصفوفة A[1..n].",
      explainNo: "تذكّر نص الـ Loop Invariant: قبل كل دورة، A[1..j−1] مرتّب ويضم العناصر الأصلية. عند توقف الحلقة تكون j = n+1 فيصبح A[1..n] مرتّباً بالكامل."
    }
  ];

  const CURVE_DEFS = [
    { key: "logn", label: "O(log n)", color: "#2dd4bf", fn: (n) => Math.log2(n) },
    { key: "sqrt", label: "O(√n)", color: "#a78bfa", fn: (n) => Math.sqrt(n) },
    { key: "n", label: "O(n)", color: "#f59e0b", fn: (n) => n },
    { key: "nlogn", label: "O(n log n)", color: "#fb923c", fn: (n) => n * Math.log2(n) },
    { key: "n2", label: "O(n²)", color: "#f43f5e", fn: (n) => n * n }
  ];

  const LAB_ITEMS = [
    {
      id: "s2v2-broken",
      title: "إعادة إنتاج الأعطال الـ3 (i=0 SIGALRM، GCD(1, 80M) SIGALRM، وA[-1] wrap)",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage2_loops_insertion/broken_demo.py",
      cmdLocal: "python3 lab/stage2_loops_insertion/broken_demo.py"
    },
    {
      id: "s2v2-fixed",
      title: "التحقق من Modulo GCD وInsertion Sort (Best/Worst/Stability) ومهام Algo2 الـ6",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage2_loops_insertion/fixed_demo.py",
      cmdLocal: "python3 lab/stage2_loops_insertion/fixed_demo.py"
    }
  ];

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function isSortedPrefix(arr, len) {
    for (let k = 1; k < len; k++) {
      if (arr[k] < arr[k - 1]) return false;
    }
    return true;
  }

  function buildCurveSvg(pattern, currentN, actualCount) {
    const W = 540, H = 250, padL = 54, padR = 20, padT = 18, padB = 36;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxN = 1024;
    const maxLogY = Math.log10(maxN * maxN + 1);
    const sx = (n) => padL + ((n - 4) / (maxN - 4)) * plotW;
    const sy = (val) => padT + plotH - (Math.log10(Math.max(0, val) + 1) / maxLogY) * plotH;
    const sampleNs = [4, 16, 32, 64, 128, 256, 384, 512, 640, 768, 896, 1024];
    const yTicks = [1, 10, 100, 1000, 10000, 100000, 1000000];

    const gridLines = yTicks.map((t) => {
      const y = sy(t).toFixed(1);
      const lbl = t >= 1000000 ? "1M" : t >= 1000 ? `${t / 1000}k` : String(t);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#1e2d48" stroke-width="1"/>
              <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" fill="#64748b" font-family="ui-monospace, monospace" font-size="10">${lbl}</text>`;
    }).join("");

    const xTicks = [4, 256, 512, 768, 1024].map((t) => {
      const x = sx(t).toFixed(1);
      return `<text x="${x}" y="${H - 12}" text-anchor="middle" fill="#64748b" font-family="ui-monospace, monospace" font-size="10">${t}</text>`;
    }).join("");

    const paths = CURVE_DEFS.map((c) => {
      const active = c.key === pattern.curveKey;
      const pts = sampleNs.map((x) => `${sx(x).toFixed(1)},${sy(c.fn(x)).toFixed(1)}`).join(" ");
      return `<polyline fill="none" stroke="${c.color}" stroke-width="${active ? 3 : 1.4}" stroke-opacity="${active ? 1 : 0.3}" points="${pts}"/>`;
    }).join("");

    const dotX = sx(currentN).toFixed(1);
    const dotY = sy(actualCount).toFixed(1);
    const activeCurve = CURVE_DEFS.find((c) => c.key === pattern.curveKey) || CURVE_DEFS[2];

    return `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Growth curve comparison log scale n=4..1024" direction="ltr">
        ${gridLines}
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#334155" stroke-width="1.2"/>
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#334155" stroke-width="1.2"/>
        ${xTicks}
        ${paths}
        <line x1="${dotX}" y1="${padT}" x2="${dotX}" y2="${padT + plotH}" stroke="${activeCurve.color}" stroke-dasharray="4,3" stroke-opacity="0.5"/>
        <circle cx="${dotX}" cy="${dotY}" r="6" fill="${activeCurve.color}" stroke="#0b1120" stroke-width="2"/>
        <text x="${W - padR}" y="${padT + 12}" text-anchor="end" fill="#94a3b8" font-family="ui-monospace, monospace" font-size="10">Y: log₁₀(ops) • X: n ∈ [4, 1024]</text>
      </svg>
    `;
  }

  /* Generate deterministic step-by-step snapshots for Insertion Sort + Loop Invariant */
  function buildInsertionSteps(initialArr) {
    const a = initialArr.slice();
    const n = a.length;
    const steps = [];
    const tjDone = []; // { j, tj, shifts }

    steps.push({
      arr: a.slice(),
      sortedLen: 1,
      keyIdx: -1,
      keyVal: null,
      compareIdx: -1,
      shiftedIdx: -1,
      phase: "init",
      curJ: 2,
      tjSnapshot: [],
      caption: `<strong>Initialization (j = 2):</strong> المصفوفة الجزئية <span class="ltr-inline">A[1..1] = [${a[0]}]</span> تتكوّن من عنصر واحد فقط، فهي مرتّبة تلقائياً وتحفظ عنصرها الأصلي.`
    });

    for (let j = 1; j < n; j++) {
      const key = a[j];
      let i = j - 1;
      let tj = 0;
      let shifts = 0;

      steps.push({
        arr: a.slice(),
        sortedLen: j,
        keyIdx: j,
        keyVal: key,
        compareIdx: i,
        shiftedIdx: -1,
        phase: "maint",
        curJ: j + 1,
        tjSnapshot: tjDone.slice(),
        caption: `<strong>Maintenance (j = ${j + 1}):</strong> اخترنا <span class="ltr-inline">key = A[${j + 1}] = ${key}</span>. الجزء الأخضر <span class="ltr-inline">A[1..${j}]</span> مرتّب: <strong>${isSortedPrefix(a, j) ? "✓ نعم" : "✗ لا"}</strong>.`
      });

      while (i >= 0) {
        tj += 1;
        if (a[i] > key) {
          a[i + 1] = a[i];
          shifts += 1;
          steps.push({
            arr: a.slice(),
            sortedLen: j + 1,
            keyIdx: -1,
            keyVal: key,
            compareIdx: -1,
            shiftedIdx: i + 1,
            phase: "maint",
            curJ: j + 1,
            tjSnapshot: [...tjDone, { j: j + 1, tj, shifts, partial: true }],
            caption: `مقارنة <span class="ltr-inline">A[${i + 1}] = ${a[i + 1]} &gt; key (${key})</span> ← صحيحة! أزحنا <span class="ltr-inline">${a[i + 1]}</span> إلى الموضع <span class="ltr-inline">A[${i + 2}]</span> (إجمالي الإزاحات لهذه الدورة: ${shifts}).`
          });
          i -= 1;
        } else {
          steps.push({
            arr: a.slice(),
            sortedLen: j,
            keyIdx: i + 1,
            keyVal: key,
            compareIdx: i,
            shiftedIdx: -1,
            phase: "maint",
            curJ: j + 1,
            tjSnapshot: [...tjDone, { j: j + 1, tj, shifts, partial: true }],
            caption: `مقارنة <span class="ltr-inline">A[${i + 1}] = ${a[i]} &gt; key (${key})</span> ← خطأ! انتهت حلقة while بعد <span class="ltr-inline">t_${j + 1} = ${tj}</span> فحص.`
          });
          break;
        }
      }

      if (i < 0) {
        tj += 1; // Final check when i == 0 (in 1-based CLRS) stops the while loop
      }
      a[i + 1] = key;
      tjDone.push({ j: j + 1, tj, shifts, partial: false });

      steps.push({
        arr: a.slice(),
        sortedLen: j + 1,
        keyIdx: i + 1,
        keyVal: key,
        compareIdx: -1,
        shiftedIdx: -1,
        phase: "maint",
        curJ: j + 1,
        tjSnapshot: tjDone.slice(),
        caption: `أدرجنا <span class="ltr-inline">key = ${key}</span> في <span class="ltr-inline">A[${i + 2}]</span>. تحقق <strong>Loop Invariant</strong>: الجزء <span class="ltr-inline">A[1..${j + 1}] = [${a.slice(0, j + 1).join(", ")}]</span> مرتّب بالكامل ✓ (<span class="ltr-inline">t_${j + 1} = ${tj}, shifts = ${shifts}</span>).`
      });
    }

    steps.push({
      arr: a.slice(),
      sortedLen: n,
      keyIdx: -1,
      keyVal: null,
      compareIdx: -1,
      shiftedIdx: -1,
      phase: "term",
      curJ: n + 1,
      tjSnapshot: tjDone.slice(),
      caption: `<strong>Termination (j = ${n + 1}):</strong> انتهت الحلقة الخارجية. بتعويض <span class="ltr-inline">j = n+1</span> في الـ Loop Invariant تصبح المصفوفة الكاملة <span class="ltr-inline">A[1..${n}] = [${a.join(", ")}]</span> مرتّبة تماماً ✓.`
    });

    return { steps, tjFinal: tjDone };
  }

  function buildMarkup(app) {
    const wfHtml = app.renderWorkingVsFailing({
      idPrefix: "s2v2-wf",
      workingTitle: "INSERTION-SORT الآمن + i = 1 + Modulo Euclid GCD",
      workingCode: escapeHtml(
`// 1. Safe Insertion Sort (0-based Python: i >= 0 guard + strict '>')
def insertion_sort(A):
    for j in range(1, len(A)):
        key = A[j]
        i = j - 1
        while i >= 0 and A[i] > key:   # stops cleanly, stable!
            A[i + 1] = A[i]
            i -= 1
        A[i + 1] = key

// 2. Safe Geometric Loop: i = 1 (O(log n))
for (i = 1; i < n; i *= 2) statement;

// 3. Modulo Euclid GCD: (1, 80_000_000) -> <= 2 steps O(log n)
while (b != 0) { t = a % b; a = b; b = t; }`
      ),
      workingDesc: "الحارس <code>i &gt;= 0</code> يمنع التفاف <code>A[-1]</code> في Python، والمقارنة الصارمة <code>&gt;</code> تحفظ استقرار العناصر المتساوية، بينما ينتهي <code>Modulo GCD</code> في خطوتين كحد أقصى حتى مع 80 مليون.",
      failTabs: [
        {
          id: "f1",
          label: "#1 Geometric i=0",
          title: "فخ التضاعف عند i = 0 (حلقة لا نهائية)",
          code: `for (i = 0; i < n; i *= 2) {\n    statement; // 0 * 2 == 0 forever!\n}`,
          desc: "تضاعف الصفر يظل صفراً إلى الأبد؛ يصطدم هذا الكود بمهلة SIGALRM (2s) في lab/stage2_loops_insertion/broken_demo.py."
        },
        {
          id: "f2",
          label: "#2 GCD Hang",
          title: "تعليق خوارزمية GCD بالطرح على (1, 80_000_000)",
          code: `while (m != n) {\n    if (m > n) m = m - n;\n    else       n = n - m;\n} // 79,999,999 subtractions -> Timeout!`,
          desc: "على المدخلين (1, 80M) تطرح الخوارزمية 1 في كل دورة فتفشل في مهلة 2s، بينما يحلّها Modulo Euclid في ≤ 2 خطوات."
        },
        {
          id: "f3",
          label: "#3 A[-1] & Stability",
          title: "غياب i >= 0 في Python وخطأ >= (كسر الاستقرار)",
          code: `# Bug A: missing i >= 0 -> wraps to A[-1] silently!\nwhile A[i] > key:\n    A[i + 1] = A[i]\n    i -= 1\n\n# Bug B: >= swaps equal keys (41b jumps before 41a!)\nwhile i >= 0 and A[i] >= key: ...`,
          desc: "في Python لا يعطي A[-1] خطأً بل يقرأ آخر عنصر ويفسد الترتيب بصمت! كما أن >= يكسر خاصية Stability للعناصر المتساوية."
        }
      ]
    });

    return `
      <div class="stage-stack">
        <!-- Hero -->
        <header class="card stage-hero">
          <div class="stage-hero-top">
            <div>
              <span class="eyebrow-tag" dir="ltr">STAGE 2 OF 14 • ALGO2.PDF (SEC 2) + CLRS CH. 2.1–2.2</span>
              <h1 class="stage-title">تنوعات الحلقات، تحليل كلفة Insertion Sort، وإثبات Loop Invariant</h1>
              <p class="stage-lead">
                ندمج هنا أنماط الحلقات الـ11 ومهام <span class="ltr-inline">Algo2.pdf</span> الست مع تحليل الأسطر الثمانية
                (<span class="ltr-inline">c₁…c₈, tⱼ</span>) لخوارزمية <span class="ltr-inline">INSERTION-SORT</span>
                وإثبات صحتها بالخطوات الثلاث: <span class="ltr-inline">Initialization → Maintenance → Termination</span>.
              </p>
            </div>
            <div class="stage-badge-row">
              <span class="pill-chip" dir="ltr">O(√n) • O(log n)</span>
              <span class="pill-chip" dir="ltr">Θ(n) vs Θ(n²)</span>
              <span class="pill-chip" dir="ltr">Loop Invariant</span>
            </div>
          </div>
        </header>

        <!-- Source-Cited Figures -->
        <section class="card">
          <div class="card-head">
            <div>
              <span class="eyebrow-tag" dir="ltr">SOURCE-CITED FIGURES</span>
              <h2 class="card-title">الأشكال المرجعية الموثّقة</h2>
            </div>
          </div>
          <div class="s2v2-figures-grid">
            ${app.renderFigure(
              "assets/stage2/fig2_1_loop_archetypes.svg",
              "Figure 2.1 Core Loop Archetypes and Best/Worst Case Divergence",
              "Figure 2.1 — Core Loop Archetypes & Best/Worst Case Divergence (Source: Algo2.pdf, pp. 7, 9, 17)."
            )}
            ${app.renderFigure(
              "assets/stage2/fig2_2_insertion_sort_and_costs.svg",
              "Figure 2.2 Insertion Sort Trace and Line-by-Line Cost Model",
              "Figure 2.2 — Insertion Sort Trace (CLRS Fig. 2.2) & Line-by-Line Cost Model (Source: CLRS 4th Ed. Ch. 2.1–2.2; local 'Algorithms Lecture 2.pdf' not in Algo/SRC/)."
            )}
          </div>
        </section>

        <!-- Amber Verified Slide Errata Inspector -->
        <section class="s2v2-errata-card" aria-label="تنبيهات تدقيق الشرائح والمراجع">
          <span class="s2v2-errata-badge">⚠ VERIFIED SLIDE ERRATA &amp; SOURCE AUDIT</span>
          <div class="s2v2-errata-grid">
            <article class="s2v2-errata-item">
              <h4>1. Algo2.pdf صـ 18 — تدقيق OCR بصري</h4>
              <p>بعد تحويل الشريحة 18 إلى صورة وفحصها بصرياً، يتّضح أن الكود المطبوع في المهمتين 1 و3 سليم ويكتب <code class="ltr-inline">j /= 2</code> بوضوح. أما قراءات النص الآلي (OCR) فهي التي تشوّهه أحياناً إلى <code class="ltr-inline">j=2</code> أو <code class="ltr-inline">j l=2</code>. تحقق دائماً من الكود بصرياً!</p>
            </article>
            <article class="s2v2-errata-item">
              <h4>2. Algo2.pdf صـ 9 — صف زيادة في المثلث</h4>
              <p>الكود ينفّذ <code class="ltr-inline">for(i=0; i&lt;n; i++) for(j=0; j&lt;i; j++)</code> ومجموعه الدقيق هو <code class="ltr-inline">n(n−1)/2</code>، بينما تضيف جدول الشريحة الصف <code class="ltr-inline">i=n</code> فتصل إلى <code class="ltr-inline">(n²+n)/2</code>. كلا التعبيرين يقع في <code class="ltr-inline">O(n²)</code>.</p>
            </article>
            <article class="s2v2-errata-item">
              <h4>3. خطأ شائع في c₅ لـ Insertion Sort (CLRS §2.2)</h4>
              <p>المرجع المحلي <code class="ltr-inline">Algorithms Lecture 2.pdf</code> غير موجود في <code class="ltr-inline">Algo/SRC/</code>؛ وتم التدقيق مقابل <code class="ltr-inline">CLRS 4th Ed. §2.2</code>: احذر الخطأ النسخي <code class="ltr-inline">c₅·(n(n−1)/2 − 1)</code>؛ الصحيح رياضياً هو <code class="ltr-inline">c₅·(n(n+1)/2 − 1)</code> لأن <code class="ltr-inline">∑_{j=2}^n j = n(n+1)/2 − 1</code>، بينما <code class="ltr-inline">c₆,c₇</code> هما <code class="ltr-inline">n(n−1)/2</code>.</p>
            </article>
          </div>
        </section>

        <!-- MODULE A: 11-Pattern Loop Stepper + 6-Task Solver -->
        <section class="card">
          <div class="card-head">
            <div>
              <span class="eyebrow-tag" dir="ltr">MODULE A • ALGO2.PDF (11 PATTERNS + 6 TASKS)</span>
              <h2 class="card-title">متتبّع أنماط الحلقات الـ11 ومحلّل المهام الست</h2>
            </div>
            <span id="s2-pattern-slide" class="pill-chip" dir="ltr">Algo2 Slides 3–4</span>
          </div>

          <div class="s2-lab-controls">
            <div class="s2-field" style="flex:1.4;min-width:240px;">
              <label for="s2-pattern-select">اختر نمط الحلقة (1–11)</label>
              <select id="s2-pattern-select" class="s2-select">
                ${PATTERNS.map((p) => `<option value="${p.id}">${p.label}</option>`).join("")}
              </select>
            </div>
            <div class="s2-field" style="flex:1;min-width:190px;">
              <label for="s2-n-slider">حجم المدخل <span class="ltr-inline">n ∈ [4, 1024]</span>: <strong id="s2-n-badge" class="ltr-inline">16</strong></label>
              <input id="s2-n-slider" type="range" min="4" max="1024" step="1" value="16" />
            </div>
            <div id="s2-extra-controls" class="s2-extra-controls" hidden></div>
          </div>

          <div class="metrics-strip" style="margin:14px 0;">
            <div class="metric-box"><span class="metric-label">Big-O</span><strong id="s2-metric-bigo" class="metric-val ltr-inline">O(n)</strong></div>
            <div class="metric-box"><span class="metric-label">الصيغة</span><strong id="s2-metric-formula" class="metric-val ltr-inline" style="font-size:0.88rem;">F(n) = 2n + 1</strong></div>
            <div class="metric-box"><span class="metric-label">التكرارات الفعلية</span><strong id="s2-metric-actual" class="metric-val ltr-inline tabular-nums">16</strong></div>
            <div class="metric-box"><span class="metric-label">المؤشّر</span><strong id="s2-metric-progress" class="metric-val ltr-inline tabular-nums">0 / 16</strong></div>
          </div>

          <div class="s2-lab-grid">
            <div class="s2-trace-box">
              <pre class="code-block" style="margin:0 0 10px;"><code id="s2-pattern-code"></code></pre>
              <p id="s2-pattern-explain" class="card-desc" style="margin:0 0 10px;font-size:0.9rem;"></p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <button type="button" id="s2-step-btn" class="btn btn-secondary btn-compact">خطوة</button>
                <button type="button" id="s2-play-btn" class="btn btn-primary btn-compact">تشغيل</button>
                <button type="button" id="s2-reset-btn" class="btn btn-secondary btn-compact">إعادة</button>
              </div>
              <div class="s2-trace-scroll">
                <table class="s2-trace-table">
                  <thead id="s2-trace-head"></thead>
                  <tbody id="s2-trace-body"></tbody>
                </table>
              </div>
              <p id="s2-trunc-note" class="card-desc" style="margin:8px 0 0;font-size:0.8rem;" hidden></p>
            </div>
            <div class="s2-chart-panel">
              <h3 style="margin:0 0 8px;font-size:0.95rem;">مقارنة منحنيات النمو (<span class="ltr-inline">n = 4..1024</span>)</h3>
              <div id="s2-chart-wrap" class="s2-chart-wrap"></div>
              <div id="s2-chart-legend" class="s2-chart-legend"></div>
            </div>
          </div>

          <!-- 6 Tasks Solver -->
          <div style="margin-top:22px;">
            <div class="card-head" style="margin-bottom:12px;">
              <div>
                <h3 style="margin:0;font-size:1.08rem;">تدرّب على مهام <span class="ltr-inline">Algo2.pdf</span> الست (صـ 18–19)</h3>
                <p class="card-desc" style="margin:2px 0 0;font-size:0.88rem;">اختر توقّعك أولاً قبل كشف الاشتقاق الكامل.</p>
              </div>
              <span id="s2-tasks-counter" class="s2-task-progress">0 / 6 مكتملة</span>
            </div>
            <div class="s2-tasks-grid">
              ${TASKS.map((t) => `
                <article class="s2-task-card" data-task-num="${t.num}">
                  <div class="s2-task-head">
                    <div>
                      <span class="eyebrow-tag" dir="ltr" style="font-size:0.7rem;">${t.slide}</span>
                      <h4 class="s2-task-title">${t.title}</h4>
                    </div>
                    <span class="s2-task-badge" data-task-badge="${t.num}">قيد الحل</span>
                  </div>
                  <pre class="code-block" style="margin:0;"><code>${escapeHtml(t.code)}</code></pre>
                  <div class="s2-predict-group">
                    ${t.choices.map((ch) => `
                      <button type="button" class="s2-choice-btn" data-task-choice="${t.num}" data-val="${ch}">${ch}</button>
                    `).join("")}
                  </div>
                  <div class="s2-task-actions">
                    <button type="button" class="btn btn-primary btn-compact" data-task-check="${t.num}">تحقق</button>
                    <button type="button" class="btn btn-secondary btn-compact" data-task-reveal="${t.num}">أظهر الاشتقاق</button>
                  </div>
                  <div class="s2-derivation" data-task-deriv="${t.num}" hidden>
                    <ol>${t.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
                  </div>
                </article>
              `).join("")}
            </div>
          </div>
        </section>

        <!-- MODULE B: Interactive Insertion Sort + Loop Invariant Verifier -->
        <section class="card">
          <div class="card-head">
            <div>
              <span class="eyebrow-tag" dir="ltr">MODULE B • CLRS CH. 2.1–2.2</span>
              <h2 class="card-title">محاكي <span class="ltr-inline">Insertion Sort</span> ومدقّق <span class="ltr-inline">Loop Invariant</span> وجدول <span class="ltr-inline">tⱼ</span></h2>
            </div>
            <span id="s2v2-is-kind" class="pill-chip" dir="ltr">CLRS Benchmark</span>
          </div>

          <div class="s2v2-is-controls">
            <div class="s2v2-preset-row" id="s2v2-preset-row">
              ${IS_PRESETS.map((p) => `
                <button type="button" class="s2v2-preset-btn${p.id === "clrs_22" ? " is-active" : ""}" data-is-preset="${p.id}">${p.label}</button>
              `).join("")}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="s2v2-prev-btn" class="btn btn-secondary btn-compact">السابق</button>
              <button type="button" id="s2v2-next-btn" class="btn btn-secondary btn-compact">التالي</button>
              <button type="button" id="s2v2-play-btn" class="btn btn-primary btn-compact">تشغيل</button>
              <button type="button" id="s2v2-reset-btn" class="btn btn-secondary btn-compact">إعادة</button>
            </div>
          </div>

          <div class="s2v2-is-stage" style="margin-top:14px;">
            <div class="s2v2-array-canvas">
              <div class="s2v2-array-row" id="s2v2-array-row"></div>
              <div class="s2v2-legend-row">
                <span><i class="s2v2-leg-dot" style="background:#10b981;"></i>الجزء المرتّب <span class="ltr-inline">A[1..j−1]</span></span>
                <span><i class="s2v2-leg-dot" style="background:#f59e0b;"></i><span class="ltr-inline">key = A[j]</span></span>
                <span><i class="s2v2-leg-dot" style="background:#38bdf8;"></i>مقارنة حالية</span>
                <span><i class="s2v2-leg-dot" style="background:#f43f5e;"></i>عنصر مُزاح</span>
              </div>
              <div id="s2v2-step-caption" class="s2v2-step-caption"></div>

              <!-- Live 3-Stage Loop Invariant Checkpoint -->
              <div class="s2v2-invariant-bar">
                <div class="s2v2-inv-step" id="s2v2-inv-init">
                  <strong>1. Initialization</strong>
                  قبل أول دورة (<span class="ltr-inline">j = 2</span>): <span class="ltr-inline">A[1..1]</span> عنصر واحد فهو مرتّب بداهةً.
                </div>
                <div class="s2v2-inv-step" id="s2v2-inv-maint">
                  <strong>2. Maintenance</strong>
                  إزاحة العناصر الأكبر من <span class="ltr-inline">key</span> ثم إدراجه تحفظ ترتيب <span class="ltr-inline">A[1..j]</span>.
                </div>
                <div class="s2v2-inv-step" id="s2v2-inv-term">
                  <strong>3. Termination</strong>
                  عند <span class="ltr-inline">j = n+1</span> تصبح <span class="ltr-inline">A[1..n]</span> كلها مرتّبة.
                </div>
              </div>
            </div>

            <!-- Live tj Cost Table -->
            <div class="s2v2-tj-panel">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:0.9rem;">جدول <span class="ltr-inline">tⱼ</span> التجريبي</strong>
                <span id="s2v2-step-idx" class="ltr-inline" style="font-size:0.78rem;color:var(--text-muted);">Step 0</span>
              </div>
              <table class="s2v2-tj-table">
                <thead><tr><th>j</th><th>tⱼ (checks)</th><th>tⱼ − 1 (shifts)</th></tr></thead>
                <tbody id="s2v2-tj-body"></tbody>
                <tfoot>
                  <tr style="font-weight:800;color:var(--accent-secondary);">
                    <td>Σ</td>
                    <td id="s2v2-sum-tj">0</td>
                    <td id="s2v2-sum-shifts">0</td>
                  </tr>
                </tfoot>
              </table>
              <div id="s2v2-formula-check" class="s2-note-box" style="margin:0;font-size:0.81rem;"></div>
              <div class="s2v2-cost-eq">T(n) = c₁n + (c₂+c₄+c₈)(n−1) + c₅∑tⱼ + (c₆+c₇)∑(tⱼ−1)</div>
            </div>
          </div>
        </section>

        <!-- Working vs Failing -->
        <section class="card">
          <div class="card-head">
            <div>
              <span class="eyebrow-tag" dir="ltr">CONTRAST • WORKING VS. FAILING</span>
              <h2 class="card-title">الأنماط الصحيحة مقابل الأخطاء الحتمية الـ3</h2>
            </div>
          </div>
          ${wfHtml}
        </section>

        <!-- Real Runtime Lab Bridge -->
        <section class="card">
          <div class="card-head">
            <div>
              <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • STAGE2_LOOPS_INSERTION</span>
              <h2 class="card-title">مختبر Python / Docker الحقيقي للمرحلة 2</h2>
            </div>
            <span id="s2v2-lab-badge" class="pill-chip">لم يتم التحقق بعد</span>
          </div>
          <p class="card-desc">
            شغّل الأوامر التالية من مجلد <code class="ltr-inline">tutor/</code> لمشاهدة مهلة <code class="ltr-inline">SIGALRM</code> الحقيقية وفساد <code class="ltr-inline">A[-1]</code> الصامت، ثم علّم الاختبارات بعد تنفيذها.
            (تم الاحتفاظ بـ <code class="ltr-inline">lab/stage02_loops/</code> كما هو لضمان استمرار نجاح <code class="ltr-inline">verify_all.py</code>).
          </p>
          <div style="display:grid;gap:12px;">
            ${LAB_ITEMS.map((item) => `
              <div class="lab-cmd-card">
                <label class="lab-check-row">
                  <input type="checkbox" data-s2v2-lab="${item.id}" />
                  <span><strong>${item.title}</strong></span>
                </label>
                <div class="cmd-row">
                  <code class="ltr-inline">${item.cmdDocker}</code>
                  <button type="button" class="btn btn-secondary btn-compact" data-copy-cmd="${item.cmdDocker}">نسخ Docker</button>
                </div>
                <div class="cmd-row">
                  <code class="ltr-inline">${item.cmdLocal}</code>
                  <button type="button" class="btn btn-secondary btn-compact" data-copy-cmd="${item.cmdLocal}">نسخ Python</button>
                </div>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- 3-Question Micro-Check Gate -->
        <section class="card">
          <div class="card-head">
            <div>
              <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • UNLOCKS STAGE 3</span>
              <h2 class="card-title">اختبار التحقق السريع (3 أسئلة لفتح المرحلة 3)</h2>
            </div>
          </div>
          <div id="s2v2-micro-check"></div>
        </section>
      </div>
    `;
  }

  function renderStage2(container, app) {
    container.innerHTML = buildMarkup(app);
    app.bindWorkingVsFailing(container, "s2v2-wf", [
      {
        id: "f1",
        title: "فخ التضاعف عند i = 0 (حلقة لا نهائية)",
        code: `for (i = 0; i < n; i *= 2) {\n    statement; // 0 * 2 == 0 forever!\n}`,
        desc: "تضاعف الصفر يظل صفراً إلى الأبد؛ يصطدم هذا الكود بمهلة SIGALRM (2s) في lab/stage2_loops_insertion/broken_demo.py."
      },
      {
        id: "f2",
        title: "تعليق خوارزمية GCD بالطرح على (1, 80_000_000)",
        code: `while (m != n) {\n    if (m > n) m = m - n;\n    else       n = n - m;\n} // 79,999,999 subtractions -> Timeout!`,
        desc: "على المدخلين (1, 80M) تطرح الخوارزمية 1 في كل دورة فتفشل في مهلة 2s، بينما يحلّها Modulo Euclid في ≤ 2 خطوات."
      },
      {
        id: "f3",
        title: "غياب i >= 0 في Python وخطأ >= (كسر الاستقرار)",
        code: `# Bug A: missing i >= 0 -> wraps to A[-1] silently!\nwhile A[i] > key:\n    A[i + 1] = A[i]\n    i -= 1\n\n# Bug B: >= swaps equal keys (41b jumps before 41a!)\nwhile i >= 0 and A[i] >= key: ...`,
        desc: "في Python لا يعطي A[-1] خطأً بل يقرأ آخر عنصر ويفسد الترتيب بصمت! كما أن >= يكسر خاصية Stability للعناصر المتساوية."
      }
    ]);

    /* ---- MODULE A: 11-Pattern Loop Stepper ---- */
    const sel = container.querySelector("#s2-pattern-select");
    const nSlider = container.querySelector("#s2-n-slider");
    const nBadge = container.querySelector("#s2-n-badge");
    const slideTag = container.querySelector("#s2-pattern-slide");
    const extraEl = container.querySelector("#s2-extra-controls");
    const bigOEl = container.querySelector("#s2-metric-bigo");
    const formulaEl = container.querySelector("#s2-metric-formula");
    const actualEl = container.querySelector("#s2-metric-actual");
    const progressEl = container.querySelector("#s2-metric-progress");
    const codeEl = container.querySelector("#s2-pattern-code");
    const explainEl = container.querySelector("#s2-pattern-explain");
    const headEl = container.querySelector("#s2-trace-head");
    const bodyEl = container.querySelector("#s2-trace-body");
    const truncNote = container.querySelector("#s2-trunc-note");
    const chartWrap = container.querySelector("#s2-chart-wrap");
    const legendEl = container.querySelector("#s2-chart-legend");
    const playBtn = container.querySelector("#s2-play-btn");

    let loopTimer = null;
    let cursor = 0;
    let traceResult = { actual: 0, headers: [], rows: [] };
    const opts = { c: 2, geoDir: "mult", caseMode: "worst" };

    function stopLoopPlay() {
      if (loopTimer) { window.clearInterval(loopTimer); loopTimer = null; }
      playBtn.textContent = "تشغيل";
    }

    function getPattern() {
      return PATTERNS.find((p) => p.id === sel.value) || PATTERNS[0];
    }

    function renderExtra(p) {
      if (p.hasStepC) {
        extraEl.hidden = false;
        extraEl.innerHTML = `<label class="ltr-inline" style="font-size:0.82rem;">c = <input id="s2-step-c" type="number" min="1" max="16" value="${opts.c}" style="width:56px;margin-inline-start:4px;"/></label>`;
        extraEl.querySelector("#s2-step-c").addEventListener("input", (e) => {
          opts.c = Math.max(1, Math.min(16, Number(e.target.value) || 1));
          recompute();
        });
      } else if (p.hasGeoDir) {
        extraEl.hidden = false;
        extraEl.innerHTML = `
          <select id="s2-geo-dir" class="s2-select" style="min-width:130px;padding:6px 8px;">
            <option value="mult"${opts.geoDir === "mult" ? " selected" : ""}>i *= 2 (Multiply)</option>
            <option value="div"${opts.geoDir === "div" ? " selected" : ""}>i /= 2 (Divide)</option>
          </select>`;
        extraEl.querySelector("#s2-geo-dir").addEventListener("change", (e) => {
          opts.geoDir = e.target.value;
          recompute();
        });
      } else if (p.hasCaseMode) {
        extraEl.hidden = false;
        extraEl.innerHTML = `
          <select id="s2-gcd-mode" class="s2-select" style="min-width:160px;padding:6px 8px;">
            <option value="worst"${opts.caseMode === "worst" ? " selected" : ""}>Worst: (1, n)</option>
            <option value="slide17"${opts.caseMode === "slide17" ? " selected" : ""}>Slide 17: (2, n)</option>
            <option value="best"${opts.caseMode === "best" ? " selected" : ""}>Best: (n, n)</option>
          </select>`;
        extraEl.querySelector("#s2-gcd-mode").addEventListener("change", (e) => {
          opts.caseMode = e.target.value;
          recompute();
        });
      } else {
        extraEl.hidden = true;
        extraEl.innerHTML = "";
      }
    }

    function renderTraceRows() {
      const shown = traceResult.rows;
      bodyEl.innerHTML = shown.map((r, i) => {
        const cls = i === cursor - 1 ? "is-current" : i < cursor ? "is-done-row" : "";
        return `<tr class="${cls}"><td>${r.step}</td><td>${r.vars}</td><td>${r.cond}</td><td>${r.note}</td></tr>`;
      }).join("");
      progressEl.textContent = `${cursor} / ${traceResult.actual.toLocaleString()}`;
    }

    function recompute() {
      stopLoopPlay();
      const p = getPattern();
      const n = Number(nSlider.value);
      nBadge.textContent = String(n);
      slideTag.textContent = p.slide;
      bigOEl.textContent = p.bigO;
      formulaEl.textContent = p.formula;
      codeEl.textContent = p.code;
      explainEl.textContent = p.explain;
      traceResult = p.runTrace(n, opts);
      actualEl.textContent = traceResult.actual.toLocaleString();
      cursor = Math.min(1, traceResult.rows.length);
      headEl.innerHTML = `<tr>${traceResult.headers.map((h) => `<th>${h}</th>`).join("")}</tr>`;
      renderTraceRows();
      if (traceResult.truncated) {
        truncNote.hidden = false;
        truncNote.textContent = `عرض أول ${traceResult.rows.length} صف من إجمالي ${traceResult.actual.toLocaleString()} تكراراً فعلياً للحفاظ على سرعة المتصفح.`;
      } else {
        truncNote.hidden = true;
      }
      chartWrap.innerHTML = buildCurveSvg(p, n, traceResult.actual);
      legendEl.innerHTML = CURVE_DEFS.map((c) => `
        <span class="s2-legend-chip${c.key === p.curveKey ? " is-active" : ""}">
          <span class="s2-legend-dot" style="background:${c.color};"></span>${c.label}
        </span>`).join("");
    }

    sel.addEventListener("change", () => { renderExtra(getPattern()); recompute(); });
    nSlider.addEventListener("input", recompute);
    container.querySelector("#s2-step-btn").addEventListener("click", () => {
      if (cursor < traceResult.rows.length) { cursor++; renderTraceRows(); }
      else stopLoopPlay();
    });
    container.querySelector("#s2-reset-btn").addEventListener("click", () => {
      stopLoopPlay();
      cursor = 0;
      renderTraceRows();
    });
    playBtn.addEventListener("click", () => {
      if (loopTimer) { stopLoopPlay(); return; }
      if (cursor >= traceResult.rows.length) cursor = 0;
      playBtn.textContent = "إيقاف";
      loopTimer = window.setInterval(() => {
        if (cursor < traceResult.rows.length) { cursor++; renderTraceRows(); }
        else stopLoopPlay();
      }, traceResult.rows.length > 50 ? 45 : 180);
    });

    renderExtra(getPattern());
    recompute();

    /* ---- 6-Task Solver ---- */
    const selectedChoices = {};
    const solvedTasks = new Set();
    const tasksCounter = container.querySelector("#s2-tasks-counter");

    container.querySelectorAll("[data-task-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const num = Number(btn.dataset.taskChoice);
        selectedChoices[num] = btn.dataset.val;
        container.querySelectorAll(`[data-task-choice="${num}"]`).forEach((b) => {
          b.classList.toggle("is-selected", b === btn);
          b.classList.remove("is-right", "is-wrong");
        });
      });
    });

    container.querySelectorAll("[data-task-check]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const num = Number(btn.dataset.taskCheck);
        const task = TASKS.find((t) => t.num === num);
        const picked = selectedChoices[num];
        if (!picked) { app.showToast("اختر إجابة أولاً قبل التحقق."); return; }
        const ok = picked === task.answer;
        const badge = container.querySelector(`[data-task-badge="${num}"]`);
        const deriv = container.querySelector(`[data-task-deriv="${num}"]`);
        const card = container.querySelector(`[data-task-num="${num}"]`);
        container.querySelectorAll(`[data-task-choice="${num}"]`).forEach((b) => {
          if (b.dataset.val === picked) b.classList.add(ok ? "is-right" : "is-wrong");
          if (!ok && b.dataset.val === task.answer) b.classList.add("is-right");
        });
        if (ok) {
          solvedTasks.add(num);
          card.classList.add("is-solved");
          badge.classList.add("ok");
          badge.textContent = "✓ صحيح";
          tasksCounter.textContent = `${solvedTasks.size} / 6 مكتملة`;
        } else {
          badge.classList.remove("ok");
          badge.textContent = "حاول مجدداً";
        }
        deriv.hidden = false;
      });
    });

    container.querySelectorAll("[data-task-reveal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const deriv = container.querySelector(`[data-task-deriv="${btn.dataset.taskReveal}"]`);
        if (deriv) deriv.hidden = !deriv.hidden;
      });
    });

    /* ---- MODULE B: Interactive Insertion Sort + Loop Invariant Verifier ---- */
    const arrRow = container.querySelector("#s2v2-array-row");
    const capEl = container.querySelector("#s2v2-step-caption");
    const kindEl = container.querySelector("#s2v2-is-kind");
    const tjBody = container.querySelector("#s2v2-tj-body");
    const sumTjEl = container.querySelector("#s2v2-sum-tj");
    const sumShiftsEl = container.querySelector("#s2v2-sum-shifts");
    const fCheckEl = container.querySelector("#s2v2-formula-check");
    const stepIdxEl = container.querySelector("#s2v2-step-idx");
    const invInit = container.querySelector("#s2v2-inv-init");
    const invMaint = container.querySelector("#s2v2-inv-maint");
    const invTerm = container.querySelector("#s2v2-inv-term");
    const isPlayBtn = container.querySelector("#s2v2-play-btn");

    let currentPreset = IS_PRESETS[1]; // CLRS Fig 2.2
    let sim = buildInsertionSteps(currentPreset.arr);
    let isIdx = 0;
    let isTimer = null;

    function stopIsPlay() {
      if (isTimer) { window.clearInterval(isTimer); isTimer = null; }
      isPlayBtn.textContent = "تشغيل";
    }

    function renderIsStep() {
      const s = sim.steps[isIdx];
      const maxVal = Math.max(...currentPreset.arr);
      const n = currentPreset.arr.length;

      arrRow.innerHTML = s.arr.map((val, idx) => {
        const h = Math.max(40, Math.round((val / maxVal) * 112));
        const classes = ["s2v2-bar-rect"];
        let tag = "";
        if (idx === s.keyIdx) { classes.push("is-key"); tag = "key"; }
        else if (idx === s.shiftedIdx) { classes.push("is-shifted"); tag = "shift"; }
        else if (idx === s.compareIdx) { classes.push("is-compare"); tag = "cmp"; }
        else if (idx < s.sortedLen) { classes.push("is-sorted"); }
        return `
          <div class="s2v2-bar-cell">
            <span class="s2v2-bar-tag">${tag}</span>
            <div class="${classes.join(" ")}" style="height:${h}px;">${val}</div>
            <span class="s2v2-bar-idx">A[${idx + 1}]</span>
          </div>`;
      }).join("");

      capEl.innerHTML = s.caption;
      stepIdxEl.textContent = `Step ${isIdx + 1} / ${sim.steps.length}`;
      invInit.classList.toggle("is-active", s.phase === "init");
      invMaint.classList.toggle("is-active", s.phase === "maint");
      invTerm.classList.toggle("is-active", s.phase === "term");

      const sumTj = s.tjSnapshot.reduce((acc, r) => acc + r.tj, 0);
      const sumSh = s.tjSnapshot.reduce((acc, r) => acc + r.shifts, 0);
      tjBody.innerHTML = s.tjSnapshot.length
        ? s.tjSnapshot.map((r) => `
            <tr class="${r.j === s.curJ ? "is-cur" : ""}">
              <td>${r.j}${r.partial ? "*" : ""}</td>
              <td>${r.tj}</td>
              <td>${r.shifts}</td>
            </tr>`).join("")
        : `<tr><td colspan="3" style="color:var(--text-muted);">اضغط «التالي» لبدء الحساب</td></tr>`;

      sumTjEl.textContent = String(sumTj);
      sumShiftsEl.textContent = String(sumSh);

      const bestTj = n - 1;
      const worstTj = (n * (n + 1)) / 2 - 1;
      const worstSh = (n * (n - 1)) / 2;
      fCheckEl.innerHTML = s.phase === "term"
        ? `<strong>التحقق النظري (n = ${n}):</strong> Best <span class="ltr-inline">Σtⱼ=${bestTj}</span> • Actual <span class="ltr-inline">Σtⱼ=${sumTj} (${sumSh} shifts)</span> • Worst <span class="ltr-inline">Σtⱼ=${worstTj} (${worstSh} shifts)</span>.`
        : `حدود <span class="ltr-inline">n=${n}</span>: الأفضل <span class="ltr-inline">Σtⱼ=${bestTj}, shifts=0</span> | الأسوأ <span class="ltr-inline">Σtⱼ=${worstTj}, shifts=${worstSh}</span>.`;
    }

    function loadPreset(presetId) {
      stopIsPlay();
      currentPreset = IS_PRESETS.find((p) => p.id === presetId) || IS_PRESETS[1];
      sim = buildInsertionSteps(currentPreset.arr);
      isIdx = 0;
      kindEl.textContent = currentPreset.kind;
      container.querySelectorAll("[data-is-preset]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.isPreset === currentPreset.id);
      });
      renderIsStep();
    }

    container.querySelectorAll("[data-is-preset]").forEach((btn) => {
      btn.addEventListener("click", () => loadPreset(btn.dataset.isPreset));
    });
    container.querySelector("#s2v2-prev-btn").addEventListener("click", () => {
      stopIsPlay();
      if (isIdx > 0) { isIdx--; renderIsStep(); }
    });
    container.querySelector("#s2v2-next-btn").addEventListener("click", () => {
      stopIsPlay();
      if (isIdx < sim.steps.length - 1) { isIdx++; renderIsStep(); }
    });
    container.querySelector("#s2v2-reset-btn").addEventListener("click", () => {
      stopIsPlay();
      isIdx = 0;
      renderIsStep();
    });
    isPlayBtn.addEventListener("click", () => {
      if (isTimer) { stopIsPlay(); return; }
      if (isIdx >= sim.steps.length - 1) isIdx = 0;
      isPlayBtn.textContent = "إيقاف";
      isTimer = window.setInterval(() => {
        if (isIdx < sim.steps.length - 1) { isIdx++; renderIsStep(); }
        else stopIsPlay();
      }, 650);
    });

    renderIsStep();

    /* ---- Lab Checklist + Copy Buttons ---- */
    const st = app.getState();
    const labBadge = container.querySelector("#s2v2-lab-badge");
    const syncLabBadge = (checklist) => {
      const bothDone = LAB_ITEMS.every((it) => Boolean(checklist[it.id]));
      if (labBadge) {
        labBadge.textContent = bothDone ? "✓ Lab Verified" : "لم يتم التحقق بعد";
        labBadge.style.color = bothDone ? "var(--success)" : "";
      }
      return bothDone;
    };
    syncLabBadge(st.labChecklist || {});

    container.querySelectorAll("[data-s2v2-lab]").forEach((cb) => {
      cb.checked = Boolean((st.labChecklist || {})[cb.dataset.s2v2Lab]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        const nextChecklist = { ...(latest.labChecklist || {}), [cb.dataset.s2v2Lab]: cb.checked };
        const bothDone = syncLabBadge(nextChecklist);
        const nextLabVerified = { ...(latest.labVerified || {}), "2": bothDone, "stage-2": bothDone };
        app.updateState({ labChecklist: nextChecklist, labVerified: nextLabVerified });
      });
    });

    container.querySelectorAll("[data-copy-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.copyCmd));
    });

    /* ---- 3-Question Micro-Check Gate ---- */
    const mcMount = container.querySelector("#s2v2-micro-check");
    app.renderMicroCheck(mcMount, "stage-2", MICRO_CHECK, {
      nextStageId: "stage-3",
      nextLabel: "الانتقال للمرحلة 3: الرموز التقاربية",
      passLabel: "أحسنت! أتقنت أنماط الحلقات وInsertion Sort وتم فتح المرحلة 3."
    });
    const mcSubmit = mcMount.querySelector("[data-mc-submit]");
    if (mcSubmit) {
      mcSubmit.addEventListener("click", () => {
        const latest = app.getState();
        const score = Number((latest.stageScores || {})["stage-2"] || 0);
        const passed = Boolean((latest.completedMicroChecks || {})["stage-2"]);
        const nextMicroChecks = { ...(latest.microChecks || {}), "2": { score, pct: score, passed } };
        app.updateState({ microChecks: nextMicroChecks });
      });
    }
  }

  window.LabApp.registerStage("stage-2", {
    render: renderStage2,
    onEnter: () => {
      /* Scroll-free safe entry hook */
    }
  });
})();
