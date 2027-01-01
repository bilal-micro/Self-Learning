/* ============================================================================
   Stage 2: Loop Variations, While Loops & Conditional Branching (Algo2.pdf)
   Registers into window.LabApp as 'stage-2' without mutating Stage 1 or shell
   ============================================================================ */
(function () {
  "use strict";

  const PATTERNS = [
    {
      id: "simple_inc",
      label: "1. Simple Loop (i++) — حلقة بسيطة متزايدة",
      slide: "Slide 3",
      bigO: "O(n)",
      curveKey: "n",
      formula: "F(n) = 2n + 1",
      code: "for (i = 0; i < n; i++) {\n    statement;\n}\n// equiv: i=0; while(i<n){ statement; i++; }",
      explain: "تنفّذ جسم الحلقة n مرة مع فحص شرط n+1 مرة — نمو خطي مباشر.",
      runTrace: (n) => {
        const rows = [];
        for (let i = 0; i < n; i++) rows.push({ step: i + 1, vars: `i = ${i}`, cond: `${i} < ${n} (T)`, note: "body++" });
        return { actual: rows.length, headers: ["#", "i", "Condition", "Action"], rows, totalTheory: (x) => x };
      }
    },
    {
      id: "simple_dec",
      label: "2. Reverse Loop (i--) — حلقة عكسية متناقصة",
      slide: "Slide 4",
      bigO: "O(n)",
      curveKey: "n",
      formula: "F(n) = 2n + 1",
      code: "for (i = n; i > 0; i--) {\n    statement;\n}",
      explain: "العدّ العكسي من n إلى 1 لا يغيّر الرتبة الزمنية: نفس عدد التكرارات n.",
      runTrace: (n) => {
        const rows = [];
        let s = 0;
        for (let i = n; i > 0; i--) rows.push({ step: ++s, vars: `i = ${i}`, cond: `${i} > 0 (T)`, note: "body++" });
        return { actual: rows.length, headers: ["#", "i", "Condition", "Action"], rows, totalTheory: (x) => x };
      }
    },
    {
      id: "step_c",
      label: "3. Additive Step (i += c) — قفزة ثابتة",
      slide: "Slides 5–6",
      bigO: "O(n)",
      curveKey: "n",
      formula: "F(n) ≈ n / c",
      hasStepC: true,
      code: "for (i = 1; i < n; i += c) {\n    statement;\n}",
      explain: "الثابت 1/c يُسقَط في الرمز التقاربي Big-O، فتظل الحلقة خطية O(n).",
      runTrace: (n, opts) => {
        const c = Math.max(1, Number(opts.c) || 2);
        const rows = [];
        let s = 0;
        for (let i = 1; i < n; i += c) rows.push({ step: ++s, vars: `i = ${i}`, cond: `${i} < ${n} (T)`, note: `i += ${c}` });
        return { actual: rows.length, headers: ["#", "i", "Condition", "Update"], rows, totalTheory: (x) => x / c };
      }
    },
    {
      id: "accumulator_sqrt",
      label: "4. Accumulator Loop (p += i) — متراكم مثلثي O(√n)",
      slide: "Slide 7",
      bigO: "O(√n)",
      curveKey: "sqrt",
      formula: "k(k+1)/2 > n ⇒ k > √n",
      code: "p = 0;\nfor (i = 1; p <= n; i++) {\n    p = p + i;\n}",
      explain: "المتراكم p ينمو مثلثياً: 1, 3, 6, 10, ..., k(k+1)/2، فيتجاوز n بعد ≈ √(2n) خطوة فقط.",
      runTrace: (n) => {
        const rows = [];
        let p = 0;
        let i = 1;
        while (p <= n) {
          p += i;
          rows.push({ step: i, vars: `i=${i}, p=${p}`, cond: `${p - i} <= ${n} (T)`, note: `p += ${i}` });
          i++;
        }
        return { actual: rows.length, headers: ["#", "State (i, p)", "Prev Check", "Update"], rows, totalTheory: (x) => Math.sqrt(2 * x) };
      }
    },
    {
      id: "sqrt_bound",
      label: "5. Square Root Bound (i*i < n) — حد الجذر التربيعي",
      slide: "Slide 12",
      bigO: "O(√n)",
      curveKey: "sqrt",
      formula: "i² < n ⇒ i < √n",
      code: "for (i = 0; i * i < n; i++) {\n    statement;\n}",
      explain: "شرط التوقف i² < n يكافئ i < √n، وهو النمط الأساسي لفحص الأعداد الأولية.",
      runTrace: (n) => {
        const rows = [];
        for (let i = 0; i * i < n; i++) {
          rows.push({ step: i + 1, vars: `i=${i}, i²=${i * i}`, cond: `${i * i} < ${n} (T)`, note: "body++" });
        }
        return { actual: rows.length, headers: ["#", "i, i²", "Condition", "Action"], rows, totalTheory: (x) => Math.sqrt(x) };
      }
    },
    {
      id: "indep_nested",
      label: "6. Independent Nested — حلقتان متداخلتان مستقلتان O(n²)",
      slide: "Slide 8",
      bigO: "O(n²)",
      curveKey: "n2",
      formula: "F(n) = 2n² + 2n + 1",
      code: "for (i = 0; i < n; i++) {\n    for (j = 0; j < n; j++) {\n        statement;\n    }\n}",
      explain: "كل تكرار للحلقة الخارجية يشغّل الداخلية n مرة كاملة ⇒ إجمالي جسم الحلقة n².",
      runTrace: (n) => {
        let count = 0;
        const rows = [];
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            count++;
            if (rows.length < 180) {
              rows.push({ step: count, vars: `i=${i}, j=${j}`, cond: `${j} < ${n} (T)`, note: "body++" });
            }
          }
        }
        return { actual: count, truncated: count > rows.length, headers: ["#", "(i, j)", "Inner Cond", "Action"], rows, totalTheory: (x) => x * x };
      }
    },
    {
      id: "dep_triangular",
      label: "7. Dependent Triangular (j < i) — مثلثية O(n²)",
      slide: "Slide 9",
      bigO: "O(n²)",
      curveKey: "n2",
      formula: "0+1+...+(n-1) = n(n-1)/2",
      code: "for (i = 0; i < n; i++) {\n    for (j = 0; j < i; j++) {\n        statement;\n    }\n}",
      explain: "رغم أن الداخلية تتوقف عند i (نصف المربع)، يظل المجموع تربيعياً n(n-1)/2 = O(n²). ملاحظة: الشريحة 9 تكتب (n²+n)/2 وكلاهما O(n²).",
      runTrace: (n) => {
        let count = 0;
        const rows = [];
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < i; j++) {
            count++;
            if (rows.length < 180) {
              rows.push({ step: count, vars: `i=${i}, j=${j}`, cond: `${j} < ${i} (T)`, note: `row sum=${i}` });
            }
          }
        }
        return { actual: count, truncated: count > rows.length, headers: ["#", "(i, j)", "Inner Cond", "Row Info"], rows, totalTheory: (x) => (x * (x - 1)) / 2 };
      }
    },
    {
      id: "mult_log",
      label: "8. Multiplicative Loop (i *= 2) — تضاعف لوغاريتمي O(log n)",
      slide: "Slide 10",
      bigO: "O(log n)",
      curveKey: "logn",
      formula: "2ᵏ = n ⇒ k = log₂(n)",
      code: "for (i = 1; i < n; i *= 2) {\n    statement;\n}",
      explain: "يتضاعف المؤشر i كقوى العدد 2: 1, 2, 4, 8, ... فيصل إلى n في log₂(n) خطوة فقط!",
      runTrace: (n) => {
        const rows = [];
        let s = 0;
        for (let i = 1; i < n; i *= 2) {
          rows.push({ step: ++s, vars: `i = ${i} (2^${s - 1})`, cond: `${i} < ${n} (T)`, note: "i *= 2" });
        }
        return { actual: rows.length, headers: ["#", "i (power)", "Condition", "Update"], rows, totalTheory: (x) => Math.log2(x) };
      }
    },
    {
      id: "div_log",
      label: "9. Divisive Loop (i /= 2) — تنصيف لوغاريتمي O(log n)",
      slide: "Slide 11",
      bigO: "O(log n)",
      curveKey: "logn",
      formula: "n / 2ᵏ < 1 ⇒ k ≈ log₂(n) + 1",
      code: "for (i = n; i >= 1; i /= 2) {\n    statement;\n}",
      explain: "ينقسم المؤشر إلى النصف في كل تكرار حتى يصل إلى 1 ثم 0؛ نفس سرعة البحث الثنائي.",
      runTrace: (n) => {
        const rows = [];
        let s = 0;
        for (let i = n; i >= 1; i = Math.floor(i / 2)) {
          rows.push({ step: ++s, vars: `i = ${i}`, cond: `${i} >= 1 (T)`, note: `next=${Math.floor(i / 2)}` });
        }
        return { actual: rows.length, headers: ["#", "i", "Condition", "Halved"], rows, totalTheory: (x) => Math.log2(x) + 1 };
      }
    },
    {
      id: "chained_loglog",
      label: "10. Chained Loops (log n + log log n) — متتابعة O(log n)",
      slide: "Slide 14",
      bigO: "O(log n)",
      curveKey: "logn",
      formula: "F(n) = log n + log log n",
      code: "p = 0;\nfor (i = 1; i < n; i *= 2) p++;\nfor (j = 1; j < p; j *= 2) statement;",
      explain: "الحلقة الأولى تعطي p ≈ log₂(n)، والثانية تنفّذ log₂(p) = log log n. نأخذ الحد الأكبر ⇒ O(log n).",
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
        return {
          actual: rows.length,
          headers: ["#", "Phase & State", "Condition", "Action"],
          rows,
          totalTheory: (x) => Math.log2(x) + Math.log2(Math.max(2, Math.log2(x)))
        };
      }
    },
    {
      id: "nested_nlogn",
      label: "11. Nested (n log n) — خطية × لوغاريتمية O(n log n)",
      slide: "Slide 15",
      bigO: "O(n log n)",
      curveKey: "nlogn",
      formula: "F(n) = 2n log n + 2n + 1",
      code: "for (i = 0; i < n; i++) {\n    for (j = 1; j < n; j = j * 2) {\n        statement;\n    }\n}",
      explain: "خارجية خطية (n) × داخلية لوغاريتمية (log n) ⇒ O(n log n) مثل Merge Sort وHeap Sort.",
      runTrace: (n) => {
        let count = 0;
        const rows = [];
        for (let i = 0; i < n; i++) {
          for (let j = 1; j < n; j *= 2) {
            count++;
            if (rows.length < 180) {
              rows.push({ step: count, vars: `i=${i}, j=${j}`, cond: `${j} < ${n} (T)`, note: "j *= 2" });
            }
          }
        }
        return { actual: count, truncated: count > rows.length, headers: ["#", "(i, j)", "Inner Cond", "Update"], rows, totalTheory: (x) => x * Math.log2(x) };
      }
    },
    {
      id: "cond_gcd",
      label: "12. Conditional if/else & Subtraction GCD — O(1) vs O(n)",
      slide: "Slides 16–17",
      bigO: "O(n) || O(1)",
      curveKey: "n",
      formula: "Best: O(1) | Worst: O(n)",
      hasCaseMode: true,
      code: "// Subtraction GCD (Slide 17):\nwhile (m != n) {\n    if (m > n) m = m - n;\n    else       n = n - m;\n}",
      explain: "زمن التنفيذ يعتمد على قيم المدخلات لا حجمها فقط: إذا تساوى m وn يتوقف فوراً O(1)، وإذا كان m=1 يتباطأ إلى n-1 خطوة O(n).",
      runTrace: (n, opts) => {
        const mode = opts.caseMode || "worst";
        const rows = [];
        let a = mode === "best" ? n : mode === "slide17" ? 2 : 1;
        let b = mode === "slide17" ? Math.max(4, n % 2 === 0 ? n : n + 1) : n;
        let s = 0;
        while (a !== b && s < 500) {
          s++;
          if (a > b) {
            rows.push({ step: s, vars: `m=${a}, n=${b}`, cond: "m > n", note: `m = ${a - b}` });
            a -= b;
          } else {
            rows.push({ step: s, vars: `m=${a}, n=${b}`, cond: "m < n", note: `n = ${b - a}` });
            b -= a;
          }
        }
        if (rows.length === 0) {
          rows.push({ step: 1, vars: `m=${a}, n=${b}`, cond: "m == n (stop)", note: "0 subtractions!" });
          return { actual: 1, headers: ["#", "State (m, n)", "Branch", "Result"], rows, totalTheory: () => 1 };
        }
        return { actual: rows.length, headers: ["#", "State (m, n)", "Branch", "Next"], rows, totalTheory: (x) => (mode === "best" ? 1 : mode === "slide17" ? x / 2 : x - 1) };
      }
    }
  ];

  const TASKS = [
    {
      num: 1,
      slide: "Slide 18",
      title: "Task 1: حلقتان متتاليتان (i+=2 ثم j/=2)",
      code: `for (int i = 0; i < n; i += 2) {\n    statement1;\n}\nfor (int j = n; j > 1; j /= 2) {\n    statement2;\n}`,
      choices: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
      answer: "O(n)",
      steps: [
        "الحلقة الأولى: قفزة ثابتة <code>i += 2</code> ⇒ عدد التكرارات <code>⌈n / 2⌉</code> أي <span class='ltr-inline'>O(n)</span>.",
        "الحلقة الثانية: قسمة على 2 <code>j /= 2</code> ⇒ عدد التكرارات <code>⌈log₂(n)⌉</code> أي <span class='ltr-inline'>O(log n)</span>.",
        "الحلقتان <strong>متتاليتان</strong> (Sequential) نجمع: <code>n/2 + log₂(n)</code> ويهيمن الحد الأكبر ⇒ <strong>O(n)</strong>."
      ]
    },
    {
      num: 2,
      slide: "Slide 18",
      title: "Task 2: حلقة خارجية بشرط if/else يحتوي حلقة داخلية",
      code: `for (int i = 0; i < n; i++) {\n    if (i < n / 2) {\n        statement1;\n    } else {\n        for (int j = 0; j < n; j++) {\n            statement2;\n        }\n    }\n}`,
      choices: ["O(n)", "O(n log n)", "O(n²)", "O(n³)"],
      answer: "O(n²)",
      steps: [
        "النصف الأول (<code>i &lt; n/2</code>): ينفّذ جملة ثابتة واحدة <code>n/2 × 1 = n/2</code>.",
        "النصف الثاني (<code>i ≥ n/2</code>): يشغّل حلقة داخلية بطول <code>n</code> ⇒ <code>(n/2) × n = n²/2</code>.",
        "المجموع الدقيق: <code>n/2 + n²/2</code>؛ الثابت <code>1/2</code> يُهمل ⇒ <strong>O(n²)</strong>."
      ]
    },
    {
      num: 3,
      slide: "Slide 18",
      title: "Task 3: خارجية تضاعف i*=2 مع داخلية تنصّف j/=2 حتى i",
      code: `for (int i = 1; i < n; i *= 2) {\n    int j = n;\n    while (j > i) {\n        statement;\n        j /= 2;\n    }\n}`,
      choices: ["O(log n)", "O(log² n)", "O(n)", "O(n log n)"],
      answer: "O(log² n)",
      steps: [
        "افترض <code>n = 2ᵏ</code> حيث <code>k = log₂(n)</code>. تمر الخارجية بالقيم <code>i = 2⁰, 2¹, ..., 2ᵏ⁻¹</code>.",
        "عند <code>i = 2ʳ</code>، تُقسم <code>j</code> بدءاً من <code>2ᵏ</code> على 2 حتى <code>j ≤ 2ʳ</code> فتدور <code>k − r</code> مرة.",
        "المجموع: <code>k + (k−1) + ... + 1 = k(k+1)/2 = (log n)(log n + 1)/2</code> ⇒ <strong>O(log² n)</strong>."
      ]
    },
    {
      num: 4,
      slide: "Slide 19",
      title: "Task 4: خارجية جذر تربيعي i*i<n مع داخلية لوغاريتمية j*=2",
      code: `for (int i = 1; i * i < n; i++) {\n    for (int j = 1; j < n; j *= 2) {\n        statement;\n    }\n}`,
      choices: ["O(√n)", "O(log n)", "O(√n log n)", "O(n log n)"],
      answer: "O(√n log n)",
      steps: [
        "الحلقة الخارجية: الشرط <code>i² &lt; n</code> يكافئ <code>i &lt; √n</code> ⇒ عدد التكرارات <code>O(√n)</code>.",
        "الحلقة الداخلية (مستقلة عن <code>i</code>): تتضاعف <code>j *= 2</code> من 1 حتى <code>n</code> ⇒ <code>O(log n)</code>.",
        "بما أنهما متداخلتان ومستقلتان نضرب التكرارين ⇒ <strong>O(√n log n)</strong>."
      ]
    },
    {
      num: 5,
      slide: "Slide 19",
      title: "Task 5: خارجية خطية i<n مع داخلية تبدأ من i وتُقسَّم على 2",
      code: `for (int i = 1; i < n; i++) {\n    int j = i;\n    while (j > 1) {\n        statement;\n        j /= 2;\n    }\n}`,
      choices: ["O(n)", "O(√n log n)", "O(n log n)", "O(n²)"],
      answer: "O(n log n)",
      steps: [
        "لكل قيمة <code>i</code> من 1 إلى <code>n−1</code>، تنقسم <code>j = i</code> على 2 عدد <code>⌊log₂(i)⌋</code> مرة.",
        "المجموع الكلي: <code>∑ ⌊log₂(i)⌋ = log₂((n−1)!)</code>.",
        "وفق تقريب ستيرلينغ (Stirling): <code>log₂(n!) = Θ(n log n)</code> ⇒ <strong>O(n log n)</strong>."
      ]
    },
    {
      num: 6,
      slide: "Slide 19",
      title: "Task 6: فرع شرطي i % 3 == 0 يشغّل حلقة لوغاريتمية",
      code: `for (int i = 0; i < n; i++) {\n    if (i % 3 == 0) {\n        for (int j = 1; j < n; j *= 2) {\n            statement1;\n        }\n    } else {\n        statement2;\n    }\n}`,
      choices: ["O(n)", "O(log² n)", "O(n log n)", "O(n²)"],
      answer: "O(n log n)",
      steps: [
        "الفرع <code>if</code> يتحقق في ثلث التكرارات تقريباً (<code>⌈n / 3⌉</code>) ويشغّل حلقة <code>log₂(n)</code> ⇒ <code>(n/3) log₂(n)</code>.",
        "الفرع <code>else</code> يتحقق في الثلثين (<code>≈ 2n/3</code>) بزمن ثابت <code>O(1)</code> ⇒ <code>2n/3</code>.",
        "المجموع: <code>(n/3) log n + (2n/3)</code>؛ الثابت <code>1/3</code> يُهمل ⇒ <strong>O(n log n)</strong>."
      ]
    }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) لماذا تأخذ الحلقة <code class='ltr-inline'>for (i = 1; p &lt;= n; i++) p = p + i;</code> زمناً قدره <span class='ltr-inline'>O(√n)</span> بدلاً من <span class='ltr-inline'>O(n)</span>؟",
      options: [
        { key: "a", text: "لأن المتغير i يتضاعف بمقدار 2 في كل تكرار مثل الحلقات اللوغاريتمية." },
        { key: "b", text: "لأن المتراكم p يساوي مجموع الأعداد من 1 إلى k أي k(k+1)/2، وعندما يتجاوز n تكون k² > n ومنها k > √n." },
        { key: "c", text: "لأن شرط الحلقة p <= n يُلغي نصف عدد التكرارات فقط فيبقى O(n/2)." },
        { key: "d", text: "لأنها حلقة عكسية تبدأ من n وتصل إلى الصفر." }
      ],
      answer: "b",
      explainOk: "ممتاز! كما في الشكل 2.1 (Algo2.pdf الشريحة 7): يتسارع p مثلثياً k(k+1)/2 فيتخطى n بعد ≈ √n خطوة فقط.",
      explainNo: "تذكّر جدول الشريحة 7: p = 1 + 2 + ... + k = k(k+1)/2. يتوقف التكرار عندما k(k+1)/2 > n أي تقريباً k > √n ⇒ O(√n)."
    },
    {
      id: "q2",
      prompt: "2) ما التعقيد الزمني للحلقتين المتتابعتين من <span class='ltr-inline'>Algo2.pdf</span> الشريحة 14: الأولى تزيد <code>p++</code> بمقدار <span class='ltr-inline'>log n</span> مرة، والثانية <code class='ltr-inline'>for (j = 1; j &lt; p; j *= 2)</code>؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>O(log n · log log n)</span>" },
        { key: "b", text: "<span class='ltr-inline'>O(log log n)</span>" },
        { key: "c", text: "<span class='ltr-inline'>O(log n)</span>" },
        { key: "d", text: "<span class='ltr-inline'>O(n log n)</span>" }
      ],
      answer: "c",
      explainOk: "صحيح 100%! الحلقتان متتاليتان وليستا متداخلتين: F(n) = log n + log log n، ويهيمن الحد الأكبر ⇒ O(log n).",
      explainNo: "انتبه إلى أنهما متتاليتان (Sequential) وليس متداخلتين: نجمع log n + log log n، وعند الإزالة التقاربية يبقى الحد الأكبر O(log n)."
    },
    {
      id: "q3",
      prompt: "3) ما أسوأ تعقيد زمني دقيق (<span class='ltr-inline'>Tight Worst-Case</span>) للمهمة <span class='ltr-inline'>Task 4</span> من الشريحة 19: خارجية <code class='ltr-inline'>i*i &lt; n</code> وداخلية <code class='ltr-inline'>j *= 2</code> حتى <code>n</code>؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>O(n log n)</span>" },
        { key: "b", text: "<span class='ltr-inline'>O(√n log n)</span>" },
        { key: "c", text: "<span class='ltr-inline'>O(√n + log n)</span>" },
        { key: "d", text: "<span class='ltr-inline'>O(log² n)</span>" }
      ],
      answer: "b",
      explainOk: "أحسنت! الخارجية تنفّذ O(√n) مرة والداخلية المستقلة تنفّذ O(log n) مرة لكل تكرار خارجي ⇒ الضرب O(√n log n).",
      explainNo: "بما أن الحلقتين متداخلتان ومستقلتان نضرب التكرارين لا نجمعهما: √n × log n = O(√n log n)."
    }
  ];

  const LAB_ITEMS = [
    {
      id: "stage2-docker-broken",
      title: "إعادة إنتاج الأعطال الـ3 (i=0 stall، i>=0 hang، GCD(1, 5_000_000))",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage02_loops/broken_demo.py",
      cmdLocal: "python3 lab/stage02_loops/broken_demo.py",
      fileLabel: "tutor/lab/stage02_loops/broken_demo.py"
    },
    {
      id: "stage2-docker-fixed",
      title: "الحلول الصحيحة + جدول النسب التجريبي للمهام 1–6 (n ∈ {16, 64, 256, 1024})",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage02_loops/fixed_demo.py",
      cmdLocal: "python3 lab/stage02_loops/fixed_demo.py",
      fileLabel: "tutor/lab/stage02_loops/fixed_demo.py"
    }
  ];

  const CURVE_DEFS = [
    { key: "logn", label: "O(log n)", color: "#2dd4bf", fn: (n) => Math.log2(n) },
    { key: "sqrt", label: "O(√n)", color: "#a78bfa", fn: (n) => Math.sqrt(n) },
    { key: "n", label: "O(n)", color: "#f59e0b", fn: (n) => n },
    { key: "nlogn", label: "O(n log n)", color: "#fb923c", fn: (n) => n * Math.log2(n) },
    { key: "n2", label: "O(n²)", color: "#f43f5e", fn: (n) => n * n }
  ];

  function buildCurveSvg(pattern, currentN, actualCount) {
    const W = 540;
    const H = 260;
    const padL = 52;
    const padR = 22;
    const padT = 20;
    const padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxN = 256;

    // Use logarithmic Y scaling so O(log n) and O(n^2) are both visually readable together
    const maxLogY = Math.log10(maxN * maxN + 1);
    const sx = (n) => padL + ((n - 4) / (maxN - 4)) * plotW;
    const sy = (val) => padT + plotH - (Math.log10(Math.max(0, val) + 1) / maxLogY) * plotH;

    const sampleNs = [4, 8, 16, 24, 32, 48, 64, 96, 128, 160, 192, 224, 256];
    const yTicks = [1, 10, 100, 1000, 10000, 65536];

    const gridLines = yTicks.map((t) => {
      const y = sy(t).toFixed(1);
      const lbl = t >= 1000 ? `${Math.round(t / 1000)}k` : String(t);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#1e2d48" stroke-width="1"/>
              <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" fill="#64748b" font-family="ui-monospace, monospace" font-size="10">${lbl}</text>`;
    }).join("");

    const xTicks = [4, 64, 128, 192, 256].map((t) => {
      const x = sx(t).toFixed(1);
      return `<text x="${x}" y="${H - 14}" text-anchor="middle" fill="#64748b" font-family="ui-monospace, monospace" font-size="10">${t}</text>`;
    }).join("");

    const paths = CURVE_DEFS.map((c) => {
      const isActive = c.key === pattern.curveKey;
      const pts = sampleNs.map((n) => `${sx(n).toFixed(1)},${sy(c.fn(n)).toFixed(1)}`).join(" ");
      return `<polyline fill="none" stroke="${c.color}" stroke-width="${isActive ? 3.2 : 1.5}" stroke-opacity="${isActive ? 1 : 0.35}" points="${pts}"/>`;
    }).join("");

    const dotX = sx(currentN).toFixed(1);
    const dotY = sy(actualCount).toFixed(1);
    const activeCurve = CURVE_DEFS.find((c) => c.key === pattern.curveKey) || CURVE_DEFS[2];

    return `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Growth comparison chart (log10 Y-axis)" direction="ltr">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#080e1a"/>
        ${gridLines}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.2"/>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.2"/>
        ${xTicks}
        <text x="${W / 2 + 12}" y="${H - 2}" text-anchor="middle" fill="#94a3b8" font-family="ui-monospace, monospace" font-size="10">Input size (n)  [4 .. 256]</text>
        <text x="14" y="${H / 2 - 4}" text-anchor="middle" fill="#94a3b8" font-family="ui-monospace, monospace" font-size="10" transform="rotate(-90 14 ${H / 2 - 4})">Steps (log₁₀ scale)</text>
        ${paths}
        <line x1="${dotX}" y1="${padT}" x2="${dotX}" y2="${H - padB}" stroke="#f59e0b" stroke-opacity="0.35" stroke-dasharray="3 3"/>
        <circle cx="${dotX}" cy="${dotY}" r="6.5" fill="${activeCurve.color}" stroke="#080e1a" stroke-width="2"/>
        <text x="${Math.min(W - padR - 4, Number(dotX) + 10)}" y="${Math.max(padT + 14, Number(dotY) - 8)}" fill="#f8fafc" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="${Number(dotX) > W - 120 ? "end" : "start"}">${actualCount.toLocaleString()} steps</text>
      </svg>
    `;
  }

  function buildMarkup() {
    return `
      <!-- Stage 2 Hero -->
      <section class="stage-hero" aria-labelledby="s2-title">
        <div>
          <span class="eyebrow-tag" dir="ltr">STAGE 2 OF 9 • ALGO2.PDF (SLIDES 1–19)</span>
          <h1 id="s2-title" class="hero-title">تنوعات الحلقات، حلقات <code class="ltr-inline">while</code>، والتفرّع الشرطي</h1>
          <p class="hero-lead">
            في هذه المرحلة ستتجاوز الحلقات البسيطة لتشتق بدقة التعقيد الزمني لكل أنماط التكرار الحقيقية: القفزة الثابتة،
            المتراكم المثلثي (<span class="ltr-inline">O(√n)</span>)، الحلقات المعتمدة، التضاعف والتنصيف (<span class="ltr-inline">O(log n)</span>)،
            التفرّع الشرطي و<code class="ltr-inline">GCD</code>، وحل جميع مهام <code class="ltr-inline">Algo2.pdf</code> الست (الشرائح 18–19).
          </p>
          <ul class="objectives-list">
            <li>اشتقاق <code>O(√n)</code> جبرياً من المتراكم المثلثي ومن شرط <code>i*i &lt; n</code>.</li>
            <li>التمييز بين <code>O(log n)</code> المتتالية و<code>O(n log n)</code> المتداخلة و<code>O(log² n)</code> في المهمة 3.</li>
            <li>تحليل الحلقات الشرطية: أفضل حالة <code>O(1)</code> مقابل أسوأ حالة <code>O(n)</code> في خوارزمية <code>GCD</code> بالطرح.</li>
          </ul>
        </div>
        <div class="hero-meta-grid">
          <div class="meta-tile">
            <span class="meta-tile-label">المرجع الأساسي</span>
            <span class="meta-tile-value" dir="ltr">Algo2.pdf (S1–S19)</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">أنماط الحلقات</span>
            <span class="meta-tile-value">12 نمطاً تفاعلياً</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">مهام المقرر</span>
            <span class="meta-tile-value">6 تمارين محلولة</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">شرط فتح المرحلة 3</span>
            <span class="meta-tile-value">2 / 3 في Micro-Check</span>
          </div>
        </div>
      </section>

      <!-- Source Figures 2.1 – 2.4 -->
      <section class="card" aria-labelledby="s2-figs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">SOURCE-CITED FIGURES • ALGO2.PDF SLIDES 7, 9, 10 &amp; 17</span>
            <h2 id="s2-figs-title" class="card-title">الأشكال المرجعية وجداول التتبع الدقيقة</h2>
            <p class="card-desc">إعادة بناء بصرية مطابقة لشرائح <strong>Mohamed Fathy</strong> مع مراجع متقاطعة من <span class="ltr-inline">MIT 6.006 (Spring 2020)</span> وكتاب <span class="ltr-inline">Jeff Erickson</span>.</p>
          </div>
        </div>

        <div class="figure-grid">
          <figure class="source-figure">
            <img src="assets/fig2_1_sqrt_accumulator.svg" alt="Figure 2.1: Accumulator Loop O(sqrt(n)) trace table from Algo2.pdf Slide 7" width="920" height="440" />
            <figcaption><strong>شكل 2.1:</strong> المتراكم المثلثي (<span class="ltr-inline">Algo2.pdf</span>، الشريحة 7): عندما يتجاوز <code>p = k(k+1)/2</code> القيمة <code>n</code> يكون <code>k &gt; √n</code>.</figcaption>
          </figure>
          <figure class="source-figure">
            <img src="assets/fig2_2_dependent_nested.svg" alt="Figure 2.2: Dependent triangular nested loop table from Algo2.pdf Slide 9" width="920" height="440" />
            <figcaption><strong>شكل 2.2:</strong> الحلقة المثلثية المعتمدة <code>j &lt; i</code> (<span class="ltr-inline">Algo2.pdf</span>، الشريحة 9): نصف مساحة المربع لا يغيّر الرتبة <code>O(n²)</code>.</figcaption>
          </figure>
          <figure class="source-figure">
            <img src="assets/fig2_3_log_powers.svg" alt="Figure 2.3: Multiplicative powers of 2 progression from Algo2.pdf Slide 10" width="920" height="420" />
            <figcaption><strong>شكل 2.3:</strong> التضاعف الهندسي <code>i *= 2</code> (<span class="ltr-inline">Algo2.pdf</span>، الشريحة 10): حل <code>2ᵏ = n</code> يعطي مباشرة <code>k = log₂(n)</code>.</figcaption>
          </figure>
          <figure class="source-figure">
            <img src="assets/fig2_4_gcd_worstcase.svg" alt="Figure 2.4: Subtraction GCD best vs worst case trace from Algo2.pdf Slide 17" width="920" height="460" />
            <figcaption><strong>شكل 2.4:</strong> تتبّع <code>GCD(m, n)</code> بالطرح (<span class="ltr-inline">Algo2.pdf</span>، الشريحة 17): <code>(16,16)</code> تتوقف فوراً، بينما <code>(2,16)</code> تحتاج 7 عمليات طرح.</figcaption>
          </figure>
        </div>

        <div class="s2-note-box">
          <strong>مصادر إضافية موثّقة (مُتحقق منها):</strong>
          <span class="ltr-inline">MIT 6.006 Spring 2020 (Lecture 1: Birthday Matching summation)</span> •
          <span class="ltr-inline">Jeff Erickson — Algorithms (Summations &amp; Loop Invariants)</span> •
          <span class="ltr-inline">Python Docs: Time complexity of built-in operations</span> (الملاحظة: صفحة <code class="ltr-inline">wiki.python.org/moin/TimeComplexity</code> تم تحديثها ونقلها في توثيق Python 3 الرسمي إلى <code class="ltr-inline">docs.python.org/3/library/time-complexity.html</code>).
        </div>
      </section>

      <!-- Interactive 12-Pattern Loop Laboratory -->
      <section class="card" aria-labelledby="s2-lab-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">INTERACTIVE VISUALIZER • ALL 12 LOOP PATTERNS</span>
            <h2 id="s2-lab-title" class="card-title">مختبر أنماط الحلقات التفاعلي (<span class="ltr-inline">Trace Table + Big-O Curves</span>)</h2>
            <p class="card-desc">اختر أي نمط من الـ12، حرّك شريط <code>n</code> بين 4 و256، وشغّل التتبّع المتحرك لمقارنة عدد التكرارات الفعلي بمنحنى النمو النظري.</p>
          </div>
          <span class="eyebrow-tag" id="s2-pattern-slide" dir="ltr">Algo2.pdf • Slide 3</span>
        </div>

        <div class="s2-lab-controls">
          <div class="s2-field">
            <label for="s2-pattern-select">اختر نمط الحلقة (12 نمطاً من <code class="ltr-inline">Algo2.pdf</code>):</label>
            <select id="s2-pattern-select" class="s2-select">
              ${PATTERNS.map((p) => `<option value="${p.id}">${p.label}</option>`).join("")}
            </select>
          </div>
          <div class="s2-field">
            <label for="s2-n-slider">حجم المدخل <code class="ltr-inline">n</code> (4 إلى 256): <span id="s2-n-badge" class="n-value-badge">n = 16</span></label>
            <input type="range" id="s2-n-slider" min="4" max="256" value="16" style="width:100%;accent-color:var(--accent-primary);" />
          </div>
          <div class="playback-buttons">
            <button type="button" id="s2-step-btn" class="btn btn-primary btn-compact">خطوة</button>
            <button type="button" id="s2-play-btn" class="btn btn-secondary btn-compact">تشغيل</button>
            <button type="button" id="s2-run-btn" class="btn btn-secondary btn-compact">إنهاء</button>
            <button type="button" id="s2-reset-btn" class="btn btn-secondary btn-compact">إعادة</button>
          </div>
        </div>

        <div id="s2-extra-controls" class="s2-extra-controls" hidden></div>

        <div class="metric-pair" style="margin-bottom:14px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));">
          <div class="metric-card">
            <span class="metric-label">التعقيد النظري</span>
            <div class="metric-formula" id="s2-metric-bigo">O(n)</div>
            <div class="metric-sub" id="s2-metric-formula">F(n) = 2n + 1</div>
          </div>
          <div class="metric-card">
            <span class="metric-label">عدد التكرارات الفعلي</span>
            <div class="metric-live" id="s2-metric-actual">16</div>
            <div class="metric-sub" id="s2-metric-progress">Step 0 / 16</div>
          </div>
        </div>

        <div class="s2-lab-grid">
          <div class="s2-trace-box">
            <pre class="code-block" id="s2-pattern-code"></pre>
            <p id="s2-pattern-explain" style="margin:0;font-size:0.86rem;color:var(--text-muted);"></p>
            <div class="s2-trace-scroll">
              <table class="s2-trace-table" aria-label="جدول تتبّع تنفيذ الحلقة">
                <thead id="s2-trace-head"></thead>
                <tbody id="s2-trace-body"></tbody>
              </table>
            </div>
            <p id="s2-trunc-note" style="margin:0;font-size:0.78rem;color:var(--text-muted);" hidden>
              ملاحظة عرض: تُعرض أول 180 خطوة فقط في الجدول للحفاظ على سرعة المتصفح، بينما العداد الفعلي والمنحنى يعكسان الرقم الكامل الدقيق.
            </p>
          </div>

          <div class="s2-chart-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:0.9rem;">مقارنة منحنيات النمو (<span class="ltr-inline">log₁₀ Y-axis</span>)</strong>
              <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">ACTUAL VS. BIG-O</span>
            </div>
            <div class="s2-chart-wrap" id="s2-chart-wrap"></div>
            <div class="s2-chart-legend" id="s2-chart-legend"></div>
          </div>
        </div>
      </section>

      <!-- All 6 Course Tasks Interactive Solver (Slides 18-19) -->
      <section class="card" aria-labelledby="s2-tasks-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">ALL 6 COURSE TASKS • ALGO2.PDF SLIDES 18–19</span>
            <h2 id="s2-tasks-title" class="card-title">محلّل مهام المقرر الست التفاعلي (خمّن أولاً ثم اكشف الاشتقاق!)</h2>
            <p class="card-desc">جرّب التنبؤ بالتعقيد الزمني لكل مهمة من الشرائح 18 و19 قبل إظهار الحل الرياضي المفصّل بالعربية والإنجليزية.</p>
          </div>
          <span class="s2-task-progress" id="s2-tasks-counter">0 / 6 محلولة</span>
        </div>

        <div class="s2-tasks-grid" id="s2-tasks-grid">
          ${TASKS.map((t) => `
            <article class="s2-task-card" data-task-num="${t.num}">
              <div class="s2-task-head">
                <h3 class="s2-task-title">${t.title}</h3>
                <span class="s2-task-badge" data-task-badge="${t.num}">${t.slide}</span>
              </div>
              <pre class="code-block">${t.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
              <div class="s2-predict-group" role="group" aria-label="اختر توقعك للمهمة ${t.num}">
                ${t.choices.map((ch) => `<button type="button" class="s2-choice-btn" data-task-choice="${t.num}" data-val="${ch}">${ch}</button>`).join("")}
              </div>
              <div class="s2-task-actions">
                <button type="button" class="btn btn-primary btn-compact" data-task-check="${t.num}">تحقق من توقعي</button>
                <button type="button" class="btn btn-secondary btn-compact" data-task-reveal="${t.num}">إظهار الاشتقاق</button>
              </div>
              <div class="s2-derivation" data-task-deriv="${t.num}" hidden>
                <div><strong>الإجابة الدقيقة: <span class="ltr-inline">${t.answer}</span></strong></div>
                <ol>${t.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- Working vs. Failing Side-by-Side Comparison Card -->
      <section class="card" aria-labelledby="s2-contrast-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING CONTRAST</span>
            <h2 id="s2-contrast-title" class="card-title">مثال سليم مقابل 3 أعطال حقيقية شائعة في الحلقات</h2>
            <p class="card-desc">خطأ بسيط في قيمة البداية أو شرط التوقف يحوّل خوارزمية <code>O(log n)</code> إلى حلقة لا نهائية!</p>
          </div>
        </div>

        <div class="contrast-grid">
          <article class="contrast-card working">
            <span class="contrast-badge working">✓ مثال سليم — Working</span>
            <h3 style="margin:0;font-size:1rem;">حدود آمنة + <span class="ltr-inline">Modulo Euclid GCD</span></h3>
            <pre class="code-block">// 1) Multiplicative loop starts at i = 1
for (i = 1; i &lt; n; i *= 2) { statement; } // O(log n)

// 2) Divisive loop stops at i &gt;= 1
for (i = n; i &gt;= 1; i /= 2) { statement; } // O(log n)

// 3) Modulo Euclid GCD: (1, 5_000_000) -> 1 step!
while (b != 0) {
    a, b = b, a % b;
}
return a;                                  // O(log min(a,b))</pre>
            <p style="margin:0;font-size:0.88rem;color:var(--text-muted);">
              البدء من <code>i = 1</code> والتوقف عند <code>i &gt;= 1</code> يضمنان التقدم الهندسي المستمر.
              أما <code>a % b</code> فيختزل <code>5,000,000</code> إلى <code>0</code> في <strong>خطوة واحدة</strong>!
            </p>
          </article>

          <article class="contrast-card failing">
            <span class="contrast-badge failing">✗ أمثلة معطوبة — Failing</span>
            <div class="mini-tabs" role="tablist" aria-label="اختر العطل">
              <button type="button" class="mini-tab is-active" data-s2-fail="mult0">(1) i=0 مع i*=2</button>
              <button type="button" class="mini-tab" data-s2-fail="div0">(2) i&gt;=0 مع i/=2</button>
              <button type="button" class="mini-tab" data-s2-fail="gcd">(3) GCD بالطرح</button>
            </div>
            <div id="s2-failing-body"></div>
          </article>
        </div>
      </section>

      <!-- Real Runtime Lab Command Bridge -->
      <section class="card" aria-labelledby="s2-runtime-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • STAGE02_LOOPS</span>
            <h2 id="s2-runtime-title" class="card-title">جسر المختبر الحقيقي (<code class="ltr-inline">lab/stage02_loops/</code>)</h2>
            <p class="card-desc">شغّل <code>broken_demo.py</code> لترى الأعطال الـ3 فعلياً، ثم شغّل <code>fixed_demo.py</code> لمشاهدة جداول النسب التجريبية لجميع المهام الـ6 عند <span class="ltr-inline">n ∈ {16, 64, 256, 1024}</span>.</p>
          </div>
        </div>

        <div class="lab-command-list">
          ${LAB_ITEMS.map((item) => `
            <div class="lab-cmd-item">
              <div class="lab-cmd-top">
                <label class="lab-check-label">
                  <input type="checkbox" data-s2-lab-id="${item.id}" />
                  <span>${item.title}</span>
                </label>
                <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">${item.fileLabel}</span>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdDocker}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s2-copy="${item.cmdDocker}">نسخ Docker</button>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdLocal}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s2-copy="${item.cmdLocal}">نسخ Python</button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Stage 2 Micro-Check Gate -->
      <section class="card" aria-labelledby="s2-quiz-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • PASS ≥ 2 / 3 TO UNLOCK STAGE 3</span>
            <h2 id="s2-quiz-title" class="card-title">بوابة التحقق السريع للمرحلة 2</h2>
            <p class="card-desc">اجتز 2 من 3 أسئلة لفتح المرحلة الثالثة (<code class="ltr-inline">Algo3.pdf</code>: الرموز التقاربية) تلقائياً.</p>
          </div>
        </div>

        <div class="quiz-questions">
          ${MICRO_CHECK.map((q) => `
            <article class="quiz-card" data-s2-q="${q.id}">
              <h3 class="quiz-q-title">${q.prompt}</h3>
              <div class="quiz-options">
                ${q.options.map((opt) => `
                  <label class="quiz-option">
                    <input type="radio" name="s2_${q.id}" value="${opt.key}" />
                    <span>${opt.text}</span>
                  </label>
                `).join("")}
              </div>
              <div class="quiz-feedback" hidden></div>
            </article>
          `).join("")}
        </div>

        <div class="quiz-actions">
          <button type="button" id="s2-submit-quiz" class="btn btn-primary">تصحيح الإجابات</button>
          <button type="button" id="s2-go-stage3" class="btn btn-accent-outline" hidden>الانتقال إلى المرحلة 3 ←</button>
        </div>
        <div id="s2-quiz-result" class="quiz-result-banner" hidden aria-live="polite"></div>
      </section>
    `;
  }

  function renderStage2(container, app) {
    container.innerHTML = buildMarkup();

    /* ---------- Loop Pattern Laboratory ---------- */
    let currentPatternId = "simple_inc";
    let nVal = 16;
    let stepC = 2;
    let caseMode = "worst";
    let traceResult = { actual: 0, headers: [], rows: [] };
    let cursor = 0;
    let timerId = null;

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

    function stopPlay() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      playBtn.textContent = "تشغيل";
    }

    function getPattern() {
      return PATTERNS.find((p) => p.id === currentPatternId) || PATTERNS[0];
    }

    function renderExtraControls(p) {
      if (p.hasStepC) {
        extraEl.hidden = false;
        extraEl.innerHTML = `
          <label for="s2-step-c" style="font-weight:700;">قيمة الخطوة <code class="ltr-inline">c</code>:</label>
          <input type="range" id="s2-step-c" min="1" max="8" value="${stepC}" style="accent-color:var(--accent-secondary);" />
          <span class="n-value-badge">c = ${stepC}</span>
        `;
        const cIn = extraEl.querySelector("#s2-step-c");
        cIn.addEventListener("input", () => {
          stepC = Number(cIn.value);
          recompute();
        });
      } else if (p.hasCaseMode) {
        extraEl.hidden = false;
        extraEl.innerHTML = `
          <strong style="margin-inline-end:6px;">حالة الإدخال:</strong>
          <button type="button" class="mini-tab ${caseMode === "best" ? "is-active" : ""}" data-gcd-mode="best">Best: (n, n) → O(1)</button>
          <button type="button" class="mini-tab ${caseMode === "slide17" ? "is-active" : ""}" data-gcd-mode="slide17">Slide 17: (2, n)</button>
          <button type="button" class="mini-tab ${caseMode === "worst" ? "is-active" : ""}" data-gcd-mode="worst">Worst: (1, n) → O(n)</button>
        `;
        extraEl.querySelectorAll("[data-gcd-mode]").forEach((b) => {
          b.addEventListener("click", () => {
            caseMode = b.dataset.gcdMode;
            recompute();
          });
        });
      } else {
        extraEl.hidden = true;
        extraEl.innerHTML = "";
      }
    }

    function renderTraceRows() {
      const shownCount = Math.min(traceResult.rows.length, 180);
      headEl.innerHTML = `<tr>${traceResult.headers.map((h) => `<th>${h}</th>`).join("")}</tr>`;
      const visible = traceResult.rows.slice(0, shownCount);
      bodyEl.innerHTML = visible.map((r, i) => {
        const cls = i === cursor - 1 ? "is-current" : i < cursor ? "is-done-row" : "";
        return `<tr class="${cls}"><td>${r.step}</td><td>${r.vars}</td><td>${r.cond}</td><td>${r.note}</td></tr>`;
      }).join("");
      truncNote.hidden = !traceResult.truncated;
      progressEl.textContent = `Step ${cursor} / ${traceResult.rows.length}${traceResult.truncated ? " (preview)" : ""}`;
      const curRow = bodyEl.querySelector("tr.is-current");
      if (curRow && timerId !== null) curRow.scrollIntoView({ block: "nearest" });
    }

    function recompute() {
      stopPlay();
      const p = getPattern();
      renderExtraControls(p);
      traceResult = p.runTrace(nVal, { c: stepC, caseMode });
      cursor = 0;

      slideTag.textContent = `Algo2.pdf • ${p.slide}`;
      bigOEl.textContent = p.bigO;
      formulaEl.textContent = p.formula;
      actualEl.textContent = traceResult.actual.toLocaleString();
      codeEl.textContent = p.code;
      explainEl.textContent = p.explain;

      chartWrap.innerHTML = buildCurveSvg(p, nVal, traceResult.actual);
      legendEl.innerHTML = CURVE_DEFS.map((c) => `
        <span class="s2-legend-chip ${c.key === p.curveKey ? "is-active" : ""}">
          <span class="s2-legend-dot" style="background:${c.color}"></span>
          ${c.label}
        </span>
      `).join("");

      renderTraceRows();
    }

    function stepOnce() {
      if (cursor >= traceResult.rows.length) {
        stopPlay();
        return false;
      }
      cursor += 1;
      renderTraceRows();
      if (cursor >= traceResult.rows.length) stopPlay();
      return true;
    }

    sel.addEventListener("change", () => {
      currentPatternId = sel.value;
      recompute();
    });

    nSlider.addEventListener("input", () => {
      nVal = Number(nSlider.value);
      nBadge.textContent = `n = ${nVal}`;
      recompute();
    });

    container.querySelector("#s2-step-btn").addEventListener("click", stepOnce);
    container.querySelector("#s2-run-btn").addEventListener("click", () => {
      stopPlay();
      cursor = traceResult.rows.length;
      renderTraceRows();
    });
    container.querySelector("#s2-reset-btn").addEventListener("click", () => {
      stopPlay();
      cursor = 0;
      renderTraceRows();
    });
    playBtn.addEventListener("click", () => {
      if (timerId !== null) {
        stopPlay();
        return;
      }
      if (cursor >= traceResult.rows.length) cursor = 0;
      playBtn.textContent = "إيقاف";
      const speed = traceResult.rows.length > 80 ? 35 : traceResult.rows.length > 25 ? 90 : 220;
      timerId = window.setInterval(() => {
        if (!stepOnce()) stopPlay();
      }, speed);
    });

    /* ---------- All 6 Course Tasks Solver ---------- */
    const selectedChoices = {};
    const solvedTasks = new Set();
    const tasksCounter = container.querySelector("#s2-tasks-counter");

    function updateTaskCounter() {
      tasksCounter.textContent = `${solvedTasks.size} / 6 محلولة`;
    }

    container.querySelectorAll("[data-task-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const num = btn.dataset.taskChoice;
        selectedChoices[num] = btn.dataset.val;
        container.querySelectorAll(`[data-task-choice="${num}"]`).forEach((b) => {
          b.classList.remove("is-selected", "is-right", "is-wrong");
        });
        btn.classList.add("is-selected");
      });
    });

    container.querySelectorAll("[data-task-check]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const num = Number(btn.dataset.taskCheck);
        const task = TASKS.find((t) => t.num === num);
        const picked = selectedChoices[num];
        if (!picked) {
          app.showToast(`اختر توقعك للمهمة Task ${num} أولاً.`);
          return;
        }
        const ok = picked === task.answer;
        const card = container.querySelector(`[data-task-num="${num}"]`);
        const badge = container.querySelector(`[data-task-badge="${num}"]`);
        const deriv = container.querySelector(`[data-task-deriv="${num}"]`);

        container.querySelectorAll(`[data-task-choice="${num}"]`).forEach((b) => {
          b.classList.remove("is-selected", "is-right", "is-wrong");
          if (b.dataset.val === task.answer) b.classList.add("is-right");
          else if (b.dataset.val === picked && !ok) b.classList.add("is-wrong");
        });

        deriv.hidden = false;
        if (ok) {
          solvedTasks.add(num);
          card.classList.add("is-solved");
          badge.classList.add("ok");
          badge.textContent = `✓ ${task.answer}`;
          app.showToast(`إجابة صحيحة! Task ${num} = ${task.answer}`);
        } else {
          badge.textContent = `جرّب مرة أخرى (${task.slide})`;
          app.showToast(`ليست ${picked} — راجع الاشتقاق أسفل المهمة ${num}.`);
        }
        updateTaskCounter();
      });
    });

    container.querySelectorAll("[data-task-reveal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const num = btn.dataset.taskReveal;
        const deriv = container.querySelector(`[data-task-deriv="${num}"]`);
        deriv.hidden = !deriv.hidden;
        btn.textContent = deriv.hidden ? "إظهار الاشتقاق" : "إخفاء الاشتقاق";
      });
    });

    /* ---------- Working vs. Failing Tabs ---------- */
    const failBody = container.querySelector("#s2-failing-body");
    const FAIL_CASES = {
      mult0: {
        title: "خطأ البدء من i = 0 في حلقة الضرب",
        code: "i = 0;\nwhile (i < n) {   // ✗ BUG: 0 * 2 == 0 forever!\n    i = i * 2;\n}\n// Watchdog: RuntimeError: Infinite multiplicative stall",
        desc: "لأن الصفر مضروباً في 2 يساوي صفراً دائماً، لا يتحرك العداد أبداً! يجب أن تبدأ حلقات الضرب من i = 1."
      },
      div0: {
        title: "خطأ الشرط i >= 0 في حلقة القسمة الصحيحة",
        code: "i = n;\nwhile (i >= 0) {  // ✗ BUG: 0 // 2 == 0 satisfies >= 0!\n    i = i // 2;\n}\n// Watchdog: caught infinite loop stuck at i == 0",
        desc: "عندما تصل القسمة الصحيحة إلى 0، يبقى الشرط 0 >= 0 صحيحاً للأبد! التصحيح: while (i >= 1)."
      },
      gcd: {
        title: "تدهور GCD بالطرح عند (m=1, n=5_000_000)",
        code: "m, n = 1, 5_000_000\nwhile m != n:\n    if m > n: m -= n\n    else:     n -= m   # subtracts 1 four million 999k times!\n// Result: 4,999,999 iterations -> FAIL (< 100 SLA)",
        desc: "على مدخلين متباعدين بشدة مثل (1, 5,000,000) تنهار خوارزمية الطرح إلى O(n) وتستغرق 4,999,999 خطوة، بينما Modulo Euclid يحلها في خطوة واحدة!"
      }
    };

    function renderFailTab(key) {
      const c = FAIL_CASES[key] || FAIL_CASES.mult0;
      container.querySelectorAll("[data-s2-fail]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.s2Fail === key);
      });
      failBody.innerHTML = `
        <h3 style="margin:0;font-size:1rem;">${c.title}</h3>
        <pre class="code-block">${c.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        <p style="margin:0;font-size:0.88rem;color:var(--text-muted);">${c.desc}</p>
      `;
    }

    container.querySelectorAll("[data-s2-fail]").forEach((b) => {
      b.addEventListener("click", () => renderFailTab(b.dataset.s2Fail));
    });

    /* ---------- Lab Commands & Copy ---------- */
    container.querySelectorAll("[data-s2-copy]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.s2Copy));
    });

    const initialState = app.getState();
    container.querySelectorAll("[data-s2-lab-id]").forEach((cb) => {
      const id = cb.dataset.s2LabId;
      cb.checked = Boolean(initialState.labChecklist && initialState.labChecklist[id]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        app.updateState({ labChecklist: { ...latest.labChecklist, [id]: cb.checked } });
      });
    });

    /* ---------- Micro-Check Gate ---------- */
    const submitBtn = container.querySelector("#s2-submit-quiz");
    const goStage3Btn = container.querySelector("#s2-go-stage3");
    const resultBanner = container.querySelector("#s2-quiz-result");

    function showPass(score) {
      resultBanner.hidden = false;
      resultBanner.className = "quiz-result-banner passed";
      resultBanner.innerHTML = `<span><strong>🎉 أحسنت! نتيجتك ${score} / 3</strong> — اجتزت بوابة التحقق وتم فتح المرحلة 3 (الرموز التقاربية) تلقائياً!</span>`;
      goStage3Btn.hidden = false;
    }

    if (initialState.completedMicroChecks && initialState.completedMicroChecks["stage-2"]) {
      showPass(initialState.stageScores["stage-2"] ?? 3);
    }

    goStage3Btn.addEventListener("click", () => app.navigateTo("stage-3"));

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      MICRO_CHECK.forEach((q) => {
        const card = container.querySelector(`[data-s2-q="${q.id}"]`);
        const checked = container.querySelector(`input[name="s2_${q.id}"]:checked`);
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
      app.completeMicroCheck("stage-2", score, passed);

      if (passed) {
        showPass(score);
      } else {
        resultBanner.hidden = false;
        resultBanner.className = "quiz-result-banner failed";
        resultBanner.innerHTML = `<span><strong>نتيجتك ${score} / 3</strong> — تحتاج إلى 2/3 على الأقل لفتح المرحلة 3. راجع الملاحظات ثم أعد المحاولة.</span>`;
      }
    });

    /* Initialize Defaults */
    recompute();
    renderFailTab("mult0");
  }

  window.LabApp.registerStage("stage-2", {
    title: "تنوعات الحلقات والشروط",
    render: renderStage2
  });
})();
