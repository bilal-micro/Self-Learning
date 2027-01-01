/* ============================================================================
   Stage 5: Master Theorem for Decreasing & Dividing Functions (Algo5.pdf)
   Registers into window.LabApp as 'stage-5' without mutating Stages 1–4
   ============================================================================ */
(function () {
  "use strict";

  const DECREASING_PRESETS = [
    { id: "dq1", label: "Q1: T(n−50) + n²", a: 1, b: 50, k: 2 },
    { id: "dq2", label: "Q2: 2T(n−1) + n", a: 2, b: 1, k: 1 },
    { id: "dq3", label: "Q3: 2T(n−2) + 1", a: 2, b: 2, k: 0 },
    { id: "dq4", label: "Q4: 4T(n−1) + n²", a: 4, b: 1, k: 2 },
    { id: "dq5", label: "Q5: ½T(n−1) + n", a: 0.5, b: 1, k: 1 }
  ];

  const DIVIDING_PRESETS = [
    // Slide 13 — Case 1
    { id: "c1_1", group: "Slide 13 • Case 1", label: "2T(n/2)+1", a: 2, b: 2, k: 0, p: 0 },
    { id: "c1_2", group: "Slide 13 • Case 1", label: "4T(n/2)+1", a: 4, b: 2, k: 0, p: 0 },
    { id: "c1_3", group: "Slide 13 • Case 1", label: "4T(n/2)+n", a: 4, b: 2, k: 1, p: 0 },
    { id: "c1_4", group: "Slide 13 • Case 1", label: "8T(n/2)+n²", a: 8, b: 2, k: 2, p: 0 },
    { id: "c1_5", group: "Slide 13 • Case 1", label: "16T(n/2)+n²", a: 16, b: 2, k: 2, p: 0 },
    // Slide 14 — Case 2
    { id: "c2_1", group: "Slide 14 • Case 2", label: "T(n/2)+1", a: 1, b: 2, k: 0, p: 0 },
    { id: "c2_2", group: "Slide 14 • Case 2", label: "2T(n/2)+n", a: 2, b: 2, k: 1, p: 0 },
    { id: "c2_3", group: "Slide 14 • Case 2", label: "2T(n/2)+n log n", a: 2, b: 2, k: 1, p: 1 },
    { id: "c2_4", group: "Slide 14 • Case 2", label: "4T(n/2)+n²", a: 4, b: 2, k: 2, p: 0 },
    { id: "c2_5", group: "Slide 14 • Case 2", label: "4T(n/2)+(n log n)²", a: 4, b: 2, k: 2, p: 2 },
    { id: "c2_6", group: "Slide 14 • Case 2", label: "2T(n/2)+n/log n", a: 2, b: 2, k: 1, p: -1 },
    { id: "c2_7", group: "Slide 14 • Case 2", label: "2T(n/2)+n/log² n", a: 2, b: 2, k: 1, p: -2 },
    // Slide 15 — Case 3
    { id: "c3_1", group: "Slide 15 • Case 3", label: "T(n/2)+n", a: 1, b: 2, k: 1, p: 0 },
    { id: "c3_2", group: "Slide 15 • Case 3", label: "2T(n/2)+n²", a: 2, b: 2, k: 2, p: 0 },
    { id: "c3_3", group: "Slide 15 • Case 3", label: "2T(n/2)+n² log n", a: 2, b: 2, k: 2, p: 1 },
    { id: "c3_4", group: "Slide 15 • Case 3", label: "4T(n/2)+n³ log² n", a: 4, b: 2, k: 3, p: 2 },
    { id: "c3_5", group: "Slide 15 • Case 3", label: "2T(n/2)+n²/log n", a: 2, b: 2, k: 2, p: -1 },
    // Slide 16 — Tasks (a–d)
    { id: "t_a", group: "Slide 16 • Tasks", label: "a) 2T(n/4)+1", a: 2, b: 4, k: 0, p: 0, isTask: true },
    { id: "t_b", group: "Slide 16 • Tasks", label: "b) 2T(n/4)+√n", a: 2, b: 4, k: 0.5, p: 0, isTask: true },
    { id: "t_c", group: "Slide 16 • Tasks", label: "c) 2T(n/4)+n", a: 2, b: 4, k: 1, p: 0, isTask: true },
    { id: "t_d", group: "Slide 16 • Tasks", label: "d) 2T(n/4)+n²", a: 2, b: 4, k: 2, p: 0, isTask: true }
  ];

  const SUBCASE_DEFS = [
    { key: "1", title: "Case 1", cond: "log_b(a) > k", bound: "Θ(n^{log_b a})" },
    { key: "2a", title: "Case 2a", cond: "log_b(a) = k, p > −1", bound: "Θ(nᵏ logᵖ⁺¹ n)" },
    { key: "2b", title: "Case 2b", cond: "log_b(a) = k, p = −1", bound: "Θ(nᵏ log log n)" },
    { key: "2c", title: "Case 2c", cond: "log_b(a) = k, p < −1", bound: "Θ(nᵏ)" },
    { key: "3a", title: "Case 3a", cond: "log_b(a) < k, p ≥ 0", bound: "Θ(nᵏ logᵖ n)" },
    { key: "3b", title: "Case 3b", cond: "log_b(a) < k, p < 0", bound: "Slide: Θ(nᵏ)*" }
  ];

  const FAIL_CASES = {
    naive: {
      title: "تطبيق ساذج بدون فحص p أو الشكل كثير الحدود",
      code: `# Failing #1: Naive 3-case Master Theorem classifier\ndef naive_master(a, b, k, p=0):\n    log_ba = math.log(a, b)\n    if log_ba == k:\n        return f"Theta(n^{k} log n)"  # WRONG for p = -1 or p = -2!\n\nnaive_master(2, 2, 1, p=-1)  # Returns Θ(n log n) instead of Θ(n log log n)!\n\n# Also non-polynomial f(n) = 2^n:\n# T(n) = 2T(n/2) + 2^n -> Master Theorem (basic) DOES NOT APPLY\n# (2^n is NOT Θ(n^k log^p n); cannot plug k=log_2(2)!)`,
      desc: "تجاهل الأس اللوغاريتمي p السالب (مثل n / log n أو n / log² n) يعطي تعقيداً خاطئاً تماماً؛ كما أن دوال مثل 2ⁿ أو tan(n) أو n/log n مع عدم التطابق لا تقع ضمن الصيغة Θ(nᵏ logᵖ n)."
    },
    invalid: {
      title: "معاملات غير صالحة (b = 1 أو a ≤ 0)",
      code: `def divide_solve(n: int, b: int = 1):\n    if n <= 1:\n        return 1\n    return 1 + divide_solve(n // b, b)\n\n# log_1(a) = ln(a) / ln(1) = ln(a) / 0 -> ZeroDivisionError!\ndivide_solve(16, b=1)  # calls divide_solve(16) forever!\n# ✗ RecursionError: maximum recursion depth exceeded`,
      desc: "في نظرية ماستر للدوال المقسمة يشترط a ≥ 1 و b > 1. إذا كانت b = 1 فإن حجم المشكلة لا يتناقص أبداً، مما يسبب قسمة على صفر في log_b(a) وانهيار RecursionError حقيقي في الكود."
    }
  };

  const LAB_ITEMS = [
    {
      id: "stage5-broken",
      title: "Broken Demo: فشل المصنّف الساذج + RecursionError عند b=1 + مقارنة a=4 vs a=2 عند n=1024",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage5_master_theorem/broken_demo.py",
      cmdLocal: "python3 lab/stage5_master_theorem/broken_demo.py",
      fileLabel: "lab/stage5_master_theorem/broken_demo.py"
    },
    {
      id: "stage5-fixed",
      title: "Fixed Demo: محلّل Extended Master Theorem المحقق + الأس التجريبي log₂(T(2n)/T(n))",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage5_master_theorem/fixed_demo.py",
      cmdLocal: "python3 lab/stage5_master_theorem/fixed_demo.py",
      fileLabel: "lab/stage5_master_theorem/fixed_demo.py"
    }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) ما هو الحد التقاربي المحكم للعلاقة <code class='ltr-inline'>T(n) = 2T(n/4) + √n</code> (من <span class='ltr-inline'>Algo5.pdf</span> الشريحة 16، المهمة <span class='ltr-inline'>b</span>)؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>Θ(√n)</span>" },
        { key: "b", text: "<span class='ltr-inline'>Θ(√n log n)</span>" },
        { key: "c", text: "<span class='ltr-inline'>Θ(n)</span>" },
        { key: "d", text: "<span class='ltr-inline'>Θ(n log n)</span>" }
      ],
      answer: "b",
      explainOk: "ممتاز! لدينا a=2, b=4 ⇒ log₄(2) = 0.5، و f(n) = √n = n^0.5 ⇒ k = 0.5, p = 0. إذن log_b(a) = k (Case 2a, p > -1) والناتج Θ(√n log n).",
      explainNo: "احسب log₄(2) = 0.5 وقارنه بأس √n وهو k = 0.5. يتساويان مع p = 0 ⇒ Case 2a ⇒ Θ(n^0.5 · log^(0+1) n) = Θ(√n log n)."
    },
    {
      id: "q2",
      prompt: "2) ما هو الحد التقاربي المحكم للعلاقة <code class='ltr-inline'>T(n) = 2T(n/2) + n / log n</code>؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>Θ(n log n)</span>" },
        { key: "b", text: "<span class='ltr-inline'>Θ(n)</span>" },
        { key: "c", text: "<span class='ltr-inline'>Θ(n log log n)</span>" },
        { key: "d", text: "<span class='ltr-inline'>Θ(n log² n)</span>" }
      ],
      answer: "c",
      explainOk: "دقيق! هنا log₂(2) = 1 = k و f(n) = n¹ · log⁻¹ n أي p = -1. هذه هي الحالة الممتدة Case 2b وتعطي Θ(n log log n).",
      explainNo: "انتبه أن n / log n = n¹ · log⁻¹ n لذا p = -1 (وليست 0!). عند تساوي log₂(2) = k = 1 و p = -1 نطبق Case 2b ⇒ Θ(n log log n)."
    },
    {
      id: "q3",
      prompt: "3) باستخدام نظرية ماستر للدوال المتناقصة، ما هو الحد للعلاقة <code class='ltr-inline'>T(n) = 2T(n−2) + 1</code>؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>O(2ⁿ)</span>" },
        { key: "b", text: "<span class='ltr-inline'>O(n)</span>" },
        { key: "c", text: "<span class='ltr-inline'>O(2^(n/2))</span>" },
        { key: "d", text: "<span class='ltr-inline'>O(n log n)</span>" }
      ],
      answer: "c",
      explainOk: "أحسنت! لدينا a=2 > 1 و b=2 و f(n)=1=O(n⁰). حسب Case 3 للدوال المتناقصة: O(f(n)·a^(n/b)) = O(1 · 2^(n/2)) = O(2^(n/2)).",
      explainNo: "لا تنس القسمة على b داخل الأس! صيغة الحالة a > 1 هي O(f(n)·a^(n/b)). بما أن b=2 و f(n)=1 فالناتج O(2^(n/2))."
    }
  ];

  function fmtNum(v) {
    if (!Number.isFinite(v)) return "∞";
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
    return Number(v.toFixed(3)).toString();
  }

  function formatPower(base, exp) {
    if (Math.abs(exp) < 1e-9) return "";
    if (Math.abs(exp - 1) < 1e-9) return base;
    if (Math.abs(exp - 0.5) < 1e-9) return `√${base}`;
    return `${base}^${fmtNum(exp)}`;
  }

  function formatNkLogP(k, p) {
    const nPart = formatPower("n", k);
    let logPart = "";
    if (Math.abs(p - 1) < 1e-9) logPart = "log n";
    else if (p > 0) logPart = `log^${fmtNum(p)} n`;
    else if (Math.abs(p + 1) < 1e-9) logPart = "/ log n";
    else if (p < 0) logPart = `/ log^${fmtNum(Math.abs(p))} n`;

    if (!nPart && !logPart) return "1";
    if (!nPart) return p < 0 ? `1 ${logPart}` : logPart;
    if (!logPart) return nPart;
    return p < 0 ? `${nPart} ${logPart}` : `${nPart} ${logPart}`;
  }

  function solveDecreasing(a, b, k) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(k)) {
      return { valid: false, error: "أدخل قيماً رقمية صالحة لـ a و b و k." };
    }
    if (a <= 0 || b <= 0 || k < 0) {
      return {
        valid: false,
        error: "شروط نظرية ماستر للدوال المتناقصة غير محققة: يجب أن يكون a > 0 و b > 0 و k ≥ 0."
      };
    }
    const fStr = formatPower("n", k) || "1";
    if (a < 1) {
      return {
        valid: true,
        caseKey: "case3",
        caseLabel: "Case 1 (a < 1) — العمل يتناقص هندسياً",
        bound: `O(${fStr})`,
        steps: [
          `الشكل القياسي: <code class="ltr-inline">T(n) = ${fmtNum(a)}·T(n − ${fmtNum(b)}) + ${fStr}</code>.`,
          `المعاملات: <code class="ltr-inline">a = ${fmtNum(a)}</code>، <code class="ltr-inline">b = ${fmtNum(b)}</code>، <code class="ltr-inline">k = ${fmtNum(k)}</code>.`,
          `بما أن <code class="ltr-inline">a &lt; 1</code> تتضاءل تكلفة الاستدعاءات الفرعية هندسياً، فيسيطر عمل الجذر <code class="ltr-inline">f(n)</code>.`,
          `الحد النهائي: <strong class="ltr-inline">O(f(n)) = O(${fStr})</strong>.`
        ]
      };
    }
    if (Math.abs(a - 1) < 1e-9) {
      const resStr = formatPower("n", k + 1) || "n";
      return {
        valid: true,
        caseKey: "case2",
        caseLabel: "Case 2 (a = 1) — شجرة خطية بعمق n/b",
        bound: `O(${resStr})`,
        steps: [
          `الشكل القياسي: <code class="ltr-inline">T(n) = T(n − ${fmtNum(b)}) + ${fStr}</code>.`,
          `عدد المستويات حتى الوصول إلى حالة الأساس هو <code class="ltr-inline">n / ${fmtNum(b)} = Θ(n)</code>.`,
          `بما أن <code class="ltr-inline">a = 1</code> فإن تكلفة كل مستوى تتجمع خطياً عبر <code class="ltr-inline">n</code> مستوى.`,
          `الحد النهائي: <strong class="ltr-inline">O(n · f(n)) = O(n^${fmtNum(k + 1)}) = O(${resStr})</strong>.`
        ]
      };
    }
    const expPart = Math.abs(b - 1) < 1e-9 ? `${fmtNum(a)}^n` : `${fmtNum(a)}^(n/${fmtNum(b)})`;
    const bound = Math.abs(k) < 1e-9 ? `O(${expPart})` : `O(${fStr} · ${expPart})`;
    return {
      valid: true,
      caseKey: "case1",
      caseLabel: "Case 3 (a > 1) — انفجار أسي في عدد الأوراق",
      bound,
      steps: [
        `الشكل القياسي: <code class="ltr-inline">T(n) = ${fmtNum(a)}·T(n − ${fmtNum(b)}) + ${fStr}</code>.`,
        `في كل مستوى يتضاعف عدد الاستدعاءات بمعامل <code class="ltr-inline">a = ${fmtNum(a)}</code> خلال <code class="ltr-inline">n / ${fmtNum(b)}</code> مستوى.`,
        `عدد الأوراق يصل إلى <code class="ltr-inline">${expPart}</code>، مما يجعل النمو أسياً.`,
        `الحد النهائي: <strong class="ltr-inline">O(f(n) · a^(n/b)) = ${bound}</strong>.`
      ]
    };
  }

  function solveDividing(a, b, k, p) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(k) || !Number.isFinite(p)) {
      return { valid: false, error: "أدخل قيماً رقمية صالحة لـ a و b و k و p." };
    }
    if (a < 1 || b <= 1 || k < 0) {
      return {
        valid: false,
        error: `نظرية ماستر لا تنطبق! الشروط: a ≥ 1 و b > 1 و k ≥ 0. (القيم الحالية: a=${a}, b=${b}, k=${k}${b === 1 ? " ← قسمة على صفر في log₁(a)!" : ""}).`
      };
    }
    const logBA = Math.log(a) / Math.log(b);
    const eps = 1e-7;
    const fStr = formatNkLogP(k, p);

    if (logBA > k + eps) {
      const nLog = formatPower("n", logBA);
      return {
        valid: true,
        caseKey: "case1",
        subcase: "1",
        logBA,
        bound: `Θ(${nLog})`,
        exactNote: null,
        tilt: -14,
        steps: [
          `المعادلة: <code class="ltr-inline">T(n) = ${fmtNum(a)}T(n/${fmtNum(b)}) + Θ(${fStr})</code>.`,
          `نحسب أس الأوراق: <code class="ltr-inline">log_${fmtNum(b)}(${fmtNum(a)}) = ${fmtNum(logBA)}</code> ونقارنه مع <code class="ltr-inline">k = ${fmtNum(k)}</code>.`,
          `بما أن <code class="ltr-inline">log_b(a) &gt; k</code> فإن عمل الأوراق هو المسيطر (Leaf-Heavy).`,
          `النتيجة (Case 1): <strong class="ltr-inline">Θ(n^{log_b a}) = Θ(${nLog})</strong> مهما كانت قيمة <code class="ltr-inline">p = ${fmtNum(p)}</code>.`
        ]
      };
    }

    if (Math.abs(logBA - k) <= eps) {
      if (p > -1 + eps) {
        const res = formatNkLogP(k, p + 1);
        return {
          valid: true,
          caseKey: "case2",
          subcase: "2a",
          logBA,
          bound: `Θ(${res})`,
          exactNote: null,
          tilt: 0,
          steps: [
            `المعادلة: <code class="ltr-inline">T(n) = ${fmtNum(a)}T(n/${fmtNum(b)}) + Θ(${fStr})</code>.`,
            `المقارنة متعادلة: <code class="ltr-inline">log_${fmtNum(b)}(${fmtNum(a)}) = ${fmtNum(logBA)} = k</code>.`,
            `بما أن <code class="ltr-inline">p = ${fmtNum(p)} &gt; −1</code> نطبق الحالة الممتدة <strong>Case 2a</strong>.`,
            `نزيد أس اللوغاريتم بمقدار 1: <strong class="ltr-inline">Θ(n^k log^(p+1) n) = Θ(${res})</strong>.`
          ]
        };
      }
      if (Math.abs(p + 1) <= eps) {
        const nPart = formatPower("n", k);
        const bound = nPart ? `Θ(${nPart} log log n)` : "Θ(log log n)";
        return {
          valid: true,
          caseKey: "case2",
          subcase: "2b",
          logBA,
          bound,
          exactNote: null,
          tilt: 0,
          steps: [
            `المعادلة: <code class="ltr-inline">T(n) = ${fmtNum(a)}T(n/${fmtNum(b)}) + Θ(${fStr})</code>.`,
            `المقارنة متعادلة: <code class="ltr-inline">log_${fmtNum(b)}(${fmtNum(a)}) = ${fmtNum(logBA)} = k</code>.`,
            `بما أن <code class="ltr-inline">p = −1</code> تتكون متسلسلة توافقية (Harmonic Sum) عبر المستويات، نطبق <strong>Case 2b</strong>.`,
            `النتيجة الدقيقة: <strong class="ltr-inline">Θ(n^k log log n) = ${bound}</strong>.`
          ]
        };
      }
      const nPart = formatPower("n", k) || "1";
      return {
        valid: true,
        caseKey: "case2",
        subcase: "2c",
        logBA,
        bound: `Θ(${nPart})`,
        exactNote: null,
        tilt: 0,
        steps: [
          `المعادلة: <code class="ltr-inline">T(n) = ${fmtNum(a)}T(n/${fmtNum(b)}) + Θ(${fStr})</code>.`,
          `المقارنة متعادلة: <code class="ltr-inline">log_${fmtNum(b)}(${fmtNum(a)}) = ${fmtNum(logBA)} = k</code>.`,
          `بما أن <code class="ltr-inline">p = ${fmtNum(p)} &lt; −1</code> تتقارب متسلسلة <code class="ltr-inline">Σ 1/i^|p|</code> إلى ثابت! نطبق <strong>Case 2c</strong>.`,
          `النتيجة الدقيقة: <strong class="ltr-inline">Θ(n^k) = Θ(${nPart})</strong>.`
        ]
      };
    }

    // Case 3: log_b(a) < k
    if (p >= -eps) {
      return {
        valid: true,
        caseKey: "case3",
        subcase: "3a",
        logBA,
        bound: `Θ(${fStr})`,
        exactNote: null,
        tilt: 14,
        steps: [
          `المعادلة: <code class="ltr-inline">T(n) = ${fmtNum(a)}T(n/${fmtNum(b)}) + Θ(${fStr})</code>.`,
          `أس الجذر أكبر: <code class="ltr-inline">log_${fmtNum(b)}(${fmtNum(a)}) = ${fmtNum(logBA)} &lt; k = ${fmtNum(k)}</code> (Root-Heavy).`,
          `بما أن <code class="ltr-inline">p = ${fmtNum(p)} ≥ 0</code> ويتحقق شرط الانتظام، نطبق <strong>Case 3a</strong>.`,
          `النتيجة الدقيقة: <strong class="ltr-inline">Θ(n^k log^p n) = Θ(${fStr})</strong>.`
        ]
      };
    }
    const nPart = formatPower("n", k) || "1";
    return {
      valid: true,
      caseKey: "case3",
      subcase: "3b",
      logBA,
      bound: `Θ(${nPart})`,
      exactNote: `ملاحظة دقة CLRS 4th Ed.: شريحة Algo5.pdf (ص 12 و15) تكتب Θ(${nPart}) كاختصار؛ لكن الحد الأدق رياضياً هو Θ(f(n)) = Θ(${fStr}) لأن a·f(n/b) ≤ c·f(n) متحقق.`,
      tilt: 14,
      steps: [
        `المعادلة: <code class="ltr-inline">T(n) = ${fmtNum(a)}T(n/${fmtNum(b)}) + Θ(${fStr})</code>.`,
        `أس الجذر أكبر: <code class="ltr-inline">log_${fmtNum(b)}(${fmtNum(a)}) = ${fmtNum(logBA)} &lt; k = ${fmtNum(k)}</code> (Root-Heavy).`,
        `بما أن <code class="ltr-inline">p = ${fmtNum(p)} &lt; 0</code> نطبق <strong>Case 3b</strong> حسب جدول المحاضرة.`,
        `حسب Algo5.pdf: <strong class="ltr-inline">Θ(${nPart})</strong> — والحد الأدق في CLRS 4th Ed. هو <strong class="ltr-inline">Θ(${fStr})</strong>.`
      ]
    };
  }

  function renderBalanceScaleSvg(res, k) {
    if (!res.valid) {
      return `<svg viewBox="0 0 420 190" width="420" height="190" role="img" aria-label="Invalid balance scale">
        <rect x="20" y="20" width="380" height="150" rx="12" fill="#2c1220" stroke="#f43f5e" stroke-dasharray="6 4"/>
        <text x="210" y="90" text-anchor="middle" fill="#fda4af" font-family="ui-monospace,Menlo,monospace" font-size="15" font-weight="700">INVALID PARAMETERS</text>
        <text x="210" y="116" text-anchor="middle" fill="#cbd5e1" font-family="ui-monospace,Menlo,monospace" font-size="11.5">Requires a ≥ 1, b &gt; 1, k ≥ 0</text>
      </svg>`;
    }
    const angle = res.tilt; // negative = leaf heavy (left down), positive = root heavy (right down)
    const leafCol = angle < 0 ? "#fb7185" : "#94a3b8";
    const rootCol = angle > 0 ? "#2dd4bf" : "#94a3b8";
    const eqCol = angle === 0 ? "#60a5fa" : "#64748b";
    const statusTxt = angle < 0 ? "LEAF-HEAVY (Case 1)" : angle > 0 ? "ROOT-HEAVY (Case 3)" : `BALANCED (Case ${res.subcase})`;
    const statusCol = angle < 0 ? "#fb7185" : angle > 0 ? "#2dd4bf" : "#60a5fa";

    return `<svg viewBox="0 0 420 205" width="420" height="205" role="img" aria-label="Balance scale comparing log_b(a) and k">
      <!-- Fulcrum -->
      <polygon points="210,132 184,174 236,174" fill="#17233b" stroke="${eqCol}" stroke-width="2"/>
      <rect x="136" y="174" width="148" height="10" rx="5" fill="#25344f"/>
      <!-- Beam group -->
      <g transform="rotate(${angle} 210 128)">
        <line x1="78" y1="128" x2="342" y2="128" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <!-- Left Pan: Leaf work log_b(a) -->
        <line x1="92" y1="128" x2="92" y2="90" stroke="${leafCol}" stroke-width="2"/>
        <rect x="34" y="48" width="116" height="44" rx="9" fill="#1e293b" stroke="${leafCol}" stroke-width="2"/>
        <text x="92" y="66" text-anchor="middle" fill="#cbd5e1" font-family="ui-monospace,Menlo,monospace" font-size="10">LEAF: log_b(a)</text>
        <text x="92" y="84" text-anchor="middle" fill="${leafCol}" font-family="ui-monospace,Menlo,monospace" font-size="15" font-weight="800">${fmtNum(res.logBA)}</text>
        <!-- Right Pan: Root work k -->
        <line x1="328" y1="128" x2="328" y2="90" stroke="${rootCol}" stroke-width="2"/>
        <rect x="270" y="48" width="116" height="44" rx="9" fill="#1e293b" stroke="${rootCol}" stroke-width="2"/>
        <text x="328" y="66" text-anchor="middle" fill="#cbd5e1" font-family="ui-monospace,Menlo,monospace" font-size="10">ROOT: k</text>
        <text x="328" y="84" text-anchor="middle" fill="${rootCol}" font-family="ui-monospace,Menlo,monospace" font-size="15" font-weight="800">${fmtNum(k)}</text>
      </g>
      <circle cx="210" cy="128" r="7" fill="${eqCol}" stroke="#080e1a" stroke-width="2"/>
      <!-- Status pill -->
      <rect x="112" y="10" width="196" height="24" rx="12" fill="#111a2e" stroke="${statusCol}" stroke-width="1.3"/>
      <text x="210" y="26" text-anchor="middle" fill="${statusCol}" font-family="ui-monospace,Menlo,monospace" font-size="11" font-weight="800">${statusTxt}</text>
      <text x="210" y="199" text-anchor="middle" fill="#94a3b8" font-family="ui-monospace,Menlo,monospace" font-size="10">heavier side dominates total T(n) cost</text>
    </svg>`;
  }

  function renderCostBarsSvg(a, b, k, p, res) {
    if (!res.valid) {
      return `<svg viewBox="0 0 420 190" width="420" height="190" role="img" aria-label="No cost chart"><text x="210" y="100" text-anchor="middle" fill="#94a3b8" font-family="ui-monospace,Menlo,monospace" font-size="12">Fix parameters to plot per-level cost</text></svg>`;
    }
    // Evaluate per-level cost at n = 4096 (or b^5) across 6 levels: i = 0..5
    const levels = 6;
    const n0 = Math.max(4096, Math.pow(b, levels));
    const vals = [];
    for (let i = 0; i < levels; i++) {
      const subN = n0 / Math.pow(b, i);
      const logPart = Math.pow(Math.max(1.05, Math.log2(subN)), p);
      const cost = Math.pow(a, i) * Math.pow(subN, k) * logPart;
      vals.push(cost);
    }
    const maxV = Math.max(...vals, 1e-9);
    const barColor = res.caseKey === "case1" ? "#fb7185" : res.caseKey === "case2" ? "#60a5fa" : "#2dd4bf";
    const trendTxt = res.caseKey === "case1" ? "Growing toward leaves ↑" : res.caseKey === "case2" ? "Near-equal per level →" : "Shrinking toward leaves ↓";

    const bars = vals.map((v, i) => {
      const bh = Math.max(8, (v / maxV) * 116);
      const x = 36 + i * 60;
      const y = 152 - bh;
      const pct = Math.round((v / maxV) * 100);
      return `<rect x="${x}" y="${y.toFixed(1)}" width="40" height="${bh.toFixed(1)}" rx="5" fill="${barColor}" fill-opacity="${0.45 + 0.55 * (v / maxV)}" stroke="${barColor}" stroke-width="1"/>
        <text x="${x + 20}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="#e2e8f0" font-family="ui-monospace,Menlo,monospace" font-size="9.5">${pct}%</text>
        <text x="${x + 20}" y="170" text-anchor="middle" fill="#94a3b8" font-family="ui-monospace,Menlo,monospace" font-size="10">L${i}</text>`;
    }).join("");

    return `<svg viewBox="0 0 420 205" width="420" height="205" role="img" aria-label="Level-by-level recurrence cost bars">
      <text x="20" y="22" fill="${barColor}" font-family="ui-monospace,Menlo,monospace" font-size="11" font-weight="700">${trendTxt}</text>
      <text x="400" y="22" text-anchor="end" fill="#64748b" font-family="ui-monospace,Menlo,monospace" font-size="9.5">relative cost (n=${Math.round(n0).toLocaleString()})</text>
      <line x1="24" y1="152" x2="396" y2="152" stroke="#334155" stroke-width="1.2"/>
      ${bars}
      <text x="210" y="196" text-anchor="middle" fill="#94a3b8" font-family="ui-monospace,Menlo,monospace" font-size="10">L0 (root)  →  L5 (deeper recursion level)</text>
    </svg>`;
  }

  function buildMarkup() {
    const groups = ["Slide 13 • Case 1", "Slide 14 • Case 2", "Slide 15 • Case 3", "Slide 16 • Tasks"];
    const dividingPresetHtml = groups.map((g) => `
      <div class="s5-preset-group-label">${g}</div>
      <div class="s5-presets-wrap">
        ${DIVIDING_PRESETS.filter((p) => p.group === g).map((p) => `
          <button type="button" class="s5-preset-chip${p.isTask ? " is-task" : ""}" data-s5-div-preset="${p.id}">${p.label}</button>
        `).join("")}
      </div>
    `).join("");

    return `
      <!-- Stage 5 Hero -->
      <section class="stage-hero" aria-labelledby="s5-title">
        <div>
          <span class="eyebrow-tag" dir="ltr">STAGE 5 OF 9 • ALGO5.PDF (SLIDES 1–16) • CLRS CH. 4.5</span>
          <h1 id="s5-title" class="hero-title">نظرية ماستر للدوال المتناقصة والمقسمة (<span class="ltr-inline">Master Theorem</span>)</h1>
          <p class="hero-lead">
            بدلاً من بناء شجرة الاستدعاء لكل معادلة من الصفر، تمنحك <strong>نظرية ماستر</strong> (<span class="ltr-inline">Bentley–Haken–Saxe, 1980</span>)
            قاعدة قرار فورية لتصنيف أي علاقة متناقصة <code class="ltr-inline">T(n)=aT(n−b)+f(n)</code> أو مقسمة <code class="ltr-inline">T(n)=aT(n/b)+Θ(nᵏ logᵖ n)</code>
            مع تمييز دقيق للحالات الممتدة (<code class="ltr-inline">p &gt; −1, p = −1, p &lt; −1</code>) والحالات التي <strong>لا تنطبق</strong> فيها النظرية.
          </p>
          <ul class="objectives-list">
            <li>تصنيف أي دالة متناقصة فوراً وفق <code class="ltr-inline">a &lt; 1</code> و<code class="ltr-inline">a = 1</code> و<code class="ltr-inline">a &gt; 1</code> وحل مهام Q1–Q5.</li>
            <li>ربط أشجار التقسيم الثلاث (<code class="ltr-inline">T(n/2)+1</code>، <code class="ltr-inline">T(n/2)+n</code>، <code class="ltr-inline">2T(n/2)+n</code>) بميزان القوى <code class="ltr-inline">log_b(a) vs k</code>.</li>
            <li>إتقان جميع فروع <strong>Extended Master Theorem</strong> وتمييز الفخاخ الشائعة (<code class="ltr-inline">p = −1</code>، <code class="ltr-inline">2ⁿ</code>، <code class="ltr-inline">b = 1</code>).</li>
          </ul>
        </div>
        <div class="hero-meta-grid">
          <div class="meta-tile">
            <span class="meta-tile-label">المرجع الأساسي</span>
            <span class="meta-tile-value" dir="ltr">Algo5.pdf (S1–S16)</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">الدوال المغطّاة</span>
            <span class="meta-tile-value">Decreasing + Dividing</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">مختبر التشغيل</span>
            <span class="meta-tile-value" dir="ltr">stage5_master_theorem/</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">شرط فتح المرحلة 6</span>
            <span class="meta-tile-value">2 / 3 في Micro-Check</span>
          </div>
        </div>
      </section>

      <!-- Source Figures 5.1, 5.2, 5.3 -->
      <section class="card" aria-labelledby="s5-figs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">SOURCE-CITED FIGURES • ALGO5.PDF PP. 4–15</span>
            <h2 id="s5-figs-title" class="card-title">الأشكال والجداول المرجعية الموثقة من المحاضرة</h2>
            <p class="card-desc">إعادة رسم SVG دقيقة لشرائح <strong>Mohamed Fathy</strong> ومقارنتها بمرجع <span class="ltr-inline">CLRS 4th Ed. Ch. 4.5</span>.</p>
          </div>
        </div>
        <div class="figure-grid">
          <figure class="source-figure is-wide">
            <img src="assets/stage5/fig5_1_decreasing_master.svg" alt="Figure 5.1 — Master Theorem for Decreasing Functions (Source: Algo5.pdf, Section 5, pp. 4–5)" width="980" height="430" />
            <figcaption><strong>Figure 5.1 — Master Theorem for Decreasing Functions</strong> (<span class="ltr-inline">Source: Algo5.pdf, Section 5, pp. 4–5</span>).</figcaption>
          </figure>
          <figure class="source-figure is-wide">
            <img src="assets/stage5/fig5_2_dividing_trees.svg" alt="Figure 5.2 — Dividing Recurrence Trees: Constant, Root-Dominated & Balanced (Source: Algo5.pdf, Section 5, pp. 6, 8, 10)" width="980" height="480" />
            <figcaption><strong>Figure 5.2 — Dividing Recurrence Trees: Constant, Root-Dominated &amp; Balanced</strong> (<span class="ltr-inline">Source: Algo5.pdf, Section 5, pp. 6, 8, 10</span>).</figcaption>
          </figure>
          <figure class="source-figure is-wide">
            <img src="assets/stage5/fig5_3_extended_master_table.svg" alt="Figure 5.3 — Extended Master Theorem Decision Table (Source: Algo5.pdf, Section 5, pp. 12–15)" width="980" height="480" />
            <figcaption><strong>Figure 5.3 — Extended Master Theorem Decision Table</strong> (<span class="ltr-inline">Source: Algo5.pdf, Section 5, pp. 12–15</span>).</figcaption>
          </figure>
        </div>
        <div class="s3-refs-line">
          <strong>مصادر موثّقة:</strong>
          <a href="https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/" target="_blank" rel="noopener noreferrer" dir="ltr">CLRS 4th Ed. — Ch. 4.5: The Master Method (MIT Press)</a> •
          <a href="https://jeffe.cs.illinois.edu/teaching/algorithms/" target="_blank" rel="noopener noreferrer" dir="ltr">Jeff Erickson — Solving Recurrences &amp; Tree Balance</a> •
          <a href="https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" target="_blank" rel="noopener noreferrer" dir="ltr">MIT 6.006 Spring 2020 — Master Theorem Recitation</a> •
          <a href="https://www.sanfoundry.com/1000-data-structures-algorithms-questions-answers/" target="_blank" rel="noopener noreferrer" dir="ltr">Sanfoundry 1000 DSA Q&amp;A (Original Questions Inspired)</a>
        </div>
      </section>

      <!-- Dual Master Theorem Solver & Tree-Balance Scale -->
      <section class="card" aria-labelledby="s5-solver-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">INTERACTIVE PLAYGROUND • DUAL MASTER THEOREM SOLVER</span>
            <h2 id="s5-solver-title" class="card-title">محلّل نظرية ماستر الثنائي وميزان توازن الشجرة</h2>
            <p class="card-desc">جرّب أي معاملات يدوياً أو اختر بنقرة واحدة أي مثال من <code>Algo5.pdf</code> (المهام Q1–Q5، أمثلة الشرائح 13–15، ومهام الشريحة 16).</p>
          </div>
        </div>

        <div class="s5-mode-tabs" role="tablist" aria-label="اختر نوع العلاقة">
          <button type="button" class="s5-mode-tab is-active" data-s5-tab="dividing" role="tab" aria-selected="true">
            <span>الدوال المقسمة (Dividing)</span>
            <span class="s5-mode-sub">T(n) = a·T(n/b) + Θ(nᵏ logᵖ n)</span>
          </button>
          <button type="button" class="s5-mode-tab" data-s5-tab="decreasing" role="tab" aria-selected="false">
            <span>الدوال المتناقصة (Decreasing)</span>
            <span class="s5-mode-sub">T(n) = a·T(n − b) + O(nᵏ)</span>
          </button>
        </div>

        <!-- TAB: Dividing -->
        <div id="s5-pane-dividing">
          ${dividingPresetHtml}
          <div class="s5-inputs-grid">
            <div class="s5-field">
              <label for="s5-div-a">a (subproblems ≥ 1)</label>
              <input id="s5-div-a" type="number" step="0.5" value="2" />
            </div>
            <div class="s5-field">
              <label for="s5-div-b">b (division factor &gt; 1)</label>
              <input id="s5-div-b" type="number" step="0.5" value="2" />
            </div>
            <div class="s5-field">
              <label for="s5-div-k">k (power of n ≥ 0)</label>
              <input id="s5-div-k" type="number" step="0.25" value="1" />
            </div>
            <div class="s5-field">
              <label for="s5-div-p">p (power of log n, any ℝ)</label>
              <input id="s5-div-p" type="number" step="0.5" value="-1" />
            </div>
          </div>

          <div id="s5-div-banner" class="s5-result-banner" aria-live="polite"></div>

          <div class="s5-viz-grid">
            <div class="s5-viz-card">
              <div class="s5-viz-head">
                <span>ميزان المقارنة: <code class="ltr-inline">log_b(a)</code> مقابل <code class="ltr-inline">k</code></span>
                <span class="eyebrow-tag" style="font-size:0.68rem;" dir="ltr">BALANCE SCALE</span>
              </div>
              <div id="s5-scale-svg"></div>
            </div>
            <div class="s5-viz-card">
              <div class="s5-viz-head">
                <span>تكلفة كل مستوى عبر الشجرة</span>
                <span class="eyebrow-tag" style="font-size:0.68rem;" dir="ltr">LEVEL COST BARS</span>
              </div>
              <div id="s5-bars-svg"></div>
            </div>
          </div>

          <div class="s5-steps-box" id="s5-div-steps"></div>
          <div class="s5-subcase-matrix" id="s5-subcase-matrix">
            ${SUBCASE_DEFS.map((s) => `
              <div class="s5-subcase-cell" data-s5-subcase="${s.key}">
                <strong>${s.title}</strong>
                <span>${s.cond}</span>
                <span style="color:var(--text-primary);font-weight:700;">${s.bound}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- TAB: Decreasing -->
        <div id="s5-pane-decreasing" hidden>
          <div class="s5-preset-group-label">Slide 5 • Worked Tasks Q1–Q5</div>
          <div class="s5-presets-wrap">
            ${DECREASING_PRESETS.map((p) => `
              <button type="button" class="s5-preset-chip is-task" data-s5-dec-preset="${p.id}">${p.label}</button>
            `).join("")}
          </div>
          <div class="s5-inputs-grid">
            <div class="s5-field">
              <label for="s5-dec-a">a (multiplier &gt; 0)</label>
              <input id="s5-dec-a" type="number" step="0.5" value="2" />
            </div>
            <div class="s5-field">
              <label for="s5-dec-b">b (step size &gt; 0)</label>
              <input id="s5-dec-b" type="number" step="1" value="2" />
            </div>
            <div class="s5-field">
              <label for="s5-dec-k">k (f(n) = O(nᵏ), k ≥ 0)</label>
              <input id="s5-dec-k" type="number" step="0.5" value="0" />
            </div>
          </div>
          <div id="s5-dec-banner" class="s5-result-banner" aria-live="polite"></div>
          <div class="s5-steps-box" id="s5-dec-steps"></div>
        </div>
      </section>

      <!-- When Master Theorem Does NOT Apply -->
      <section class="card" aria-labelledby="s5-na-title">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <span class="eyebrow-tag" dir="ltr">BOUNDARY CONDITIONS • WHEN MASTER THEOREM FAILS</span>
            <h2 id="s5-na-title" class="card-title">متى لا تنطبق نظرية ماستر؟</h2>
          </div>
        </div>
        <div class="s5-na-grid">
          <div class="s5-na-tile"><code>T(n) = 2T(n/2) + 2ⁿ</code>الجزء <span class="ltr-inline">f(n) = 2ⁿ</span> أسي وليس <span class="ltr-inline">Θ(nᵏ logᵖ n)</span> — نعود لطريقة الشجرة أو التعويض.</div>
          <div class="s5-na-tile"><code>T(n) = T(n/1) + 1  (b ≤ 1)</code>حجم المشكلة لا يتقلص؛ <span class="ltr-inline">log₁(a)</span> غير معرّف ويحدث <span class="ltr-inline">RecursionError</span>.</div>
          <div class="s5-na-tile"><code>T(n) = 0.5T(n/2) + n  (a &lt; 1)</code>للدوال المقسمة يشترط <span class="ltr-inline">a ≥ 1</span> (أما <span class="ltr-inline">a &lt; 1</span> فيُقبل في المتناقصة فقط).</div>
          <div class="s5-na-tile"><code>T(n) = 2ⁿ·T(n/2) + n</code>عدد الاستدعاءات <span class="ltr-inline">a(n) = 2ⁿ</span> غير ثابت، فلا يمكن تطبيق النظرية.</div>
        </div>
      </section>

      <!-- Amber Slide Errata Notice -->
      <section class="s4-errata-card" aria-labelledby="s5-errata-title">
        <span class="s4-errata-badge">⚠ SLIDE ERRATA &amp; OCR VERIFICATION NOTICE • ALGO5.PDF</span>
        <h2 id="s5-errata-title" class="card-title" style="margin-top:8px;">تنبيهات تدقيق شرائح <code class="ltr-inline">Algo5.pdf</code></h2>
        <div class="s5-errata-list">
          <div class="s5-errata-item">
            <h3>1) خطأ الشريط الجانبي — الشريحتان 8 و 9</h3>
            طُبعت العلاقة على اليمين بصورة <code class="ltr-inline">T(n/2 + n)</code> داخل الأقواس، والصحيح كما يظهر في الشجرة اليسرى هو <code class="ltr-inline">T(n/2) + n</code>.
          </div>
          <div class="s5-errata-item">
            <h3>2) تحقق OCR — الشريحة 13 (<code class="ltr-inline">16T(n/2)+n²</code>)</h3>
            بعض أدوات استخراج النص (<span class="ltr-inline">OCR</span>) تقرأ الناتج خطأً كـ <code class="ltr-inline">Θ(π⁴)</code>؛ بالفحص البصري للشريحة والرياضيات (<code class="ltr-inline">log₂(16)=4 &gt; 2</code>) الناتج الصحيح هو <strong class="ltr-inline">Θ(n⁴)</strong>.
          </div>
          <div class="s5-errata-item">
            <h3>3) خطأ مرحّل من المحاضرة 4 — الشريحة 3</h3>
            صف <code class="ltr-inline">T(n) = T(n−2) + 1</code> يعرض <code class="ltr-inline">n/2 → O(n³)</code>؛ الصحيح كما أثبتناه بالتعويض هو <strong class="ltr-inline">Θ(n)</strong>.
          </div>
          <div class="s5-errata-item">
            <h3>4) دقة <span class="ltr-inline">Case 3 (p &lt; 0)</span> — الشريحتان 12 و 15</h3>
            تكتب الشريحة <code class="ltr-inline">Θ(nᵏ)</code> (مثل <code class="ltr-inline">2T(n/2)+n²/log n → Θ(n²)</code>)، بينما الحد المحكم رياضياً في <span class="ltr-inline">CLRS 4th Ed.</span> هو <strong class="ltr-inline">Θ(nᵏ logᵖ n) = Θ(n²/log n)</strong>.
          </div>
        </div>
      </section>

      <!-- Side-by-Side Working vs. Failing Panel -->
      <section class="card" aria-labelledby="s5-contrast-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING CONTRAST</span>
            <h2 id="s5-contrast-title" class="card-title">التطبيق الصحيح مقابل الأخطاء القاتلة في نظرية ماستر</h2>
          </div>
        </div>
        <div class="contrast-grid">
          <article class="contrast-card working">
            <span class="contrast-badge working">✓ حل سليم — Working (Extended Master Theorem)</span>
            <h3 style="margin:0;font-size:1rem;">حل <span class="ltr-inline">T(n) = 2T(n/2) + n / log n</span> بدقة تامة</h3>
            <pre class="code-block">def extended_master(a, b, k, p=0.0):
    if a &lt; 1 or b &lt;= 1 or k &lt; 0:
        raise ValueError("Invalid Master Theorem parameters")
    log_ba = math.log(a, b)
    if math.isclose(log_ba, k):
        if p &gt; -1:  return f"Theta(n^{k} log^{p+1} n)"
        if p == -1: return f"Theta(n^{k} log log n)"  # ✓ Case 2b!
        return f"Theta(n^{k})"

extended_master(2, 2, k=1, p=-1)
# ✓ Output: "Theta(n^1 log log n)" -> matches real simulation!</pre>
            <p style="margin:0;font-size:0.87rem;color:var(--text-muted);">
              فحص <code class="ltr-inline">p = −1</code> يكشف الحالة التوافقية <strong>Case 2b</strong> ويحمي تحليلك من خطأ عامل <code class="ltr-inline">log n / log log n</code>.
            </p>
          </article>

          <article class="contrast-card failing">
            <span class="contrast-badge failing">✗ حالات فشل حقيقية — Failing</span>
            <div class="mini-tabs" role="tablist" aria-label="اختر حالة الفشل">
              <button type="button" class="mini-tab is-active" data-s5-fail="naive">(1) Naive Misapplication</button>
              <button type="button" class="mini-tab" data-s5-fail="invalid">(2) Invalid b=1 / a≤0</button>
            </div>
            <div id="s5-failing-body"></div>
          </article>
        </div>
      </section>

      <!-- Real Runtime Lab Command Bridge -->
      <section class="card" aria-labelledby="s5-runtime-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • STAGE5_MASTER_THEOREM</span>
            <h2 id="s5-runtime-title" class="card-title">جسر المختبر الحقيقي (<code class="ltr-inline">lab/stage5_master_theorem/</code>)</h2>
            <p class="card-desc">تحقق من الفشلين ومقارنة <code class="ltr-inline">a=4</code> مقابل <code class="ltr-inline">a=2</code> عند <code class="ltr-inline">n=1024</code>، ثم قِس الأس التجريبي <code class="ltr-inline">log₂(T(2n)/T(n))</code> فعلياً.</p>
          </div>
        </div>
        <div class="lab-command-list">
          ${LAB_ITEMS.map((item) => `
            <div class="lab-cmd-item">
              <div class="lab-cmd-top">
                <label class="lab-check-label">
                  <input type="checkbox" data-s5-lab-id="${item.id}" />
                  <span>${item.title}</span>
                </label>
                <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">${item.fileLabel}</span>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdDocker}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s5-copy="${item.cmdDocker}">نسخ Docker</button>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdLocal}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s5-copy="${item.cmdLocal}">نسخ Python</button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Stage 5 Micro-Check Gate -->
      <section class="card" aria-labelledby="s5-quiz-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • PASS ≥ 2 / 3 TO UNLOCK STAGE 6</span>
            <h2 id="s5-quiz-title" class="card-title">بوابة التحقق السريع للمرحلة 5</h2>
            <p class="card-desc">اجتز 2 من 3 أسئلة لفتح المرحلة السادسة (<code class="ltr-inline">Algo6.pdf</code>: الرسوم البيانية واجتيازها) تلقائياً.</p>
          </div>
        </div>
        <div class="quiz-questions">
          ${MICRO_CHECK.map((q) => `
            <article class="quiz-card" data-s5-q="${q.id}">
              <h3 class="quiz-q-title">${q.prompt}</h3>
              <div class="quiz-options">
                ${q.options.map((opt) => `
                  <label class="quiz-option">
                    <input type="radio" name="s5_${q.id}" value="${opt.key}" />
                    <span>${opt.text}</span>
                  </label>
                `).join("")}
              </div>
              <div class="quiz-feedback" hidden></div>
            </article>
          `).join("")}
        </div>
        <div class="quiz-actions">
          <button type="button" id="s5-submit-quiz" class="btn btn-primary">تصحيح الإجابات</button>
          <button type="button" id="s5-go-stage6" class="btn btn-accent-outline" hidden>الانتقال إلى المرحلة 6 ←</button>
        </div>
        <div id="s5-quiz-result" class="quiz-result-banner" hidden aria-live="polite"></div>
      </section>
    `;
  }

  function renderStage5(container, app) {
    container.innerHTML = buildMarkup();

    /* ---------- Mode Tabs ---------- */
    const tabBtns = container.querySelectorAll("[data-s5-tab]");
    const paneDiv = container.querySelector("#s5-pane-dividing");
    const paneDec = container.querySelector("#s5-pane-decreasing");

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.s5Tab;
        tabBtns.forEach((b) => {
          const on = b.dataset.s5Tab === mode;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        paneDiv.hidden = mode !== "dividing";
        paneDec.hidden = mode !== "decreasing";
      });
    });

    /* ---------- Dividing Solver ---------- */
    const dA = container.querySelector("#s5-div-a");
    const dB = container.querySelector("#s5-div-b");
    const dK = container.querySelector("#s5-div-k");
    const dP = container.querySelector("#s5-div-p");
    const dBanner = container.querySelector("#s5-div-banner");
    const dSteps = container.querySelector("#s5-div-steps");
    const scaleSvg = container.querySelector("#s5-scale-svg");
    const barsSvg = container.querySelector("#s5-bars-svg");

    function updateDividing(activeId) {
      const a = Number(dA.value);
      const b = Number(dB.value);
      const k = Number(dK.value);
      const p = Number(dP.value);
      const res = solveDividing(a, b, k, p);

      container.querySelectorAll("[data-s5-div-preset]").forEach((ch) => {
        ch.classList.toggle("is-active", activeId ? ch.dataset.s5DivPreset === activeId : false);
      });

      if (!res.valid) {
        dBanner.className = "s5-result-banner is-invalid";
        dBanner.innerHTML = `<span style="font-weight:700;color:var(--danger);">✗ ${res.error}</span><span class="s5-bound-pill">N/A</span>`;
        dSteps.innerHTML = `<strong>تحقق من الشروط الأساسية:</strong> لا تُطبَّق نظرية ماستر للدوال المقسمة إلا عندما يكون <code class="ltr-inline">a ≥ 1</code> و<code class="ltr-inline">b &gt; 1</code> و<code class="ltr-inline">k ≥ 0</code>.`;
      } else {
        dBanner.className = `s5-result-banner is-${res.caseKey}`;
        const label = SUBCASE_DEFS.find((s) => s.key === res.subcase)?.title || "Case";
        dBanner.innerHTML = `
          <div>
            <strong style="display:block;font-size:0.98rem;">${label} • <code class="ltr-inline">log_${fmtNum(b)}(${fmtNum(a)}) = ${fmtNum(res.logBA)}</code> مقابل <code class="ltr-inline">k = ${fmtNum(k)}</code> (<code class="ltr-inline">p = ${fmtNum(p)}</code>)</strong>
            ${res.exactNote ? `<span style="display:block;font-size:0.8rem;color:var(--warning);margin-top:3px;">${res.exactNote}</span>` : ""}
          </div>
          <span class="s5-bound-pill">${res.bound}</span>
        `;
        dSteps.innerHTML = `<strong>خطوات الحل:</strong><ol>${res.steps.map((s) => `<li>${s}</li>`).join("")}</ol>`;
      }

      scaleSvg.innerHTML = renderBalanceScaleSvg(res, k);
      barsSvg.innerHTML = renderCostBarsSvg(a, b, k, p, res);

      container.querySelectorAll("[data-s5-subcase]").forEach((cell) => {
        cell.classList.toggle("is-matched", res.valid && cell.dataset.s5Subcase === res.subcase);
      });
    }

    [dA, dB, dK, dP].forEach((inp) => inp.addEventListener("input", () => updateDividing(null)));
    container.querySelectorAll("[data-s5-div-preset]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const p = DIVIDING_PRESETS.find((item) => item.id === chip.dataset.s5DivPreset);
        if (!p) return;
        dA.value = p.a;
        dB.value = p.b;
        dK.value = p.k;
        dP.value = p.p;
        updateDividing(p.id);
      });
    });

    /* ---------- Decreasing Solver ---------- */
    const cA = container.querySelector("#s5-dec-a");
    const cB = container.querySelector("#s5-dec-b");
    const cK = container.querySelector("#s5-dec-k");
    const cBanner = container.querySelector("#s5-dec-banner");
    const cSteps = container.querySelector("#s5-dec-steps");

    function updateDecreasing(activeId) {
      const a = Number(cA.value);
      const b = Number(cB.value);
      const k = Number(cK.value);
      const res = solveDecreasing(a, b, k);

      container.querySelectorAll("[data-s5-dec-preset]").forEach((ch) => {
        ch.classList.toggle("is-active", activeId ? ch.dataset.s5DecPreset === activeId : false);
      });

      if (!res.valid) {
        cBanner.className = "s5-result-banner is-invalid";
        cBanner.innerHTML = `<span style="font-weight:700;color:var(--danger);">✗ ${res.error}</span><span class="s5-bound-pill">N/A</span>`;
        cSteps.innerHTML = `<strong>تحقق من الشروط:</strong> يجب أن يكون <code class="ltr-inline">a &gt; 0</code> و<code class="ltr-inline">b &gt; 0</code> و<code class="ltr-inline">k ≥ 0</code>.`;
      } else {
        cBanner.className = `s5-result-banner is-${res.caseKey}`;
        cBanner.innerHTML = `<strong style="font-size:0.98rem;">${res.caseLabel}</strong><span class="s5-bound-pill">${res.bound}</span>`;
        cSteps.innerHTML = `<strong>خطوات الحل:</strong><ol>${res.steps.map((s) => `<li>${s}</li>`).join("")}</ol>`;
      }
    }

    [cA, cB, cK].forEach((inp) => inp.addEventListener("input", () => updateDecreasing(null)));
    container.querySelectorAll("[data-s5-dec-preset]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const p = DECREASING_PRESETS.find((item) => item.id === chip.dataset.s5DecPreset);
        if (!p) return;
        cA.value = p.a;
        cB.value = p.b;
        cK.value = p.k;
        updateDecreasing(p.id);
      });
    });

    /* ---------- Working vs. Failing Tabs ---------- */
    const failBody = container.querySelector("#s5-failing-body");
    function renderFailTab(key) {
      const item = FAIL_CASES[key] || FAIL_CASES.naive;
      container.querySelectorAll("[data-s5-fail]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.s5Fail === key);
      });
      failBody.innerHTML = `
        <h3 style="margin:0;font-size:1rem;">${item.title}</h3>
        <pre class="code-block">${item.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        <p style="margin:0;font-size:0.87rem;color:var(--text-muted);">${item.desc}</p>
      `;
    }
    container.querySelectorAll("[data-s5-fail]").forEach((b) => {
      b.addEventListener("click", () => renderFailTab(b.dataset.s5Fail));
    });

    /* ---------- Lab Commands & Copy ---------- */
    container.querySelectorAll("[data-s5-copy]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.s5Copy));
    });
    const initialState = app.getState();
    container.querySelectorAll("[data-s5-lab-id]").forEach((cb) => {
      const id = cb.dataset.s5LabId;
      cb.checked = Boolean(initialState.labChecklist && initialState.labChecklist[id]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        app.updateState({ labChecklist: { ...latest.labChecklist, [id]: cb.checked } });
      });
    });

    /* ---------- Micro-Check Gate (Unlocks Stage 6) ---------- */
    const submitBtn = container.querySelector("#s5-submit-quiz");
    const goStage6Btn = container.querySelector("#s5-go-stage6");
    const resultBanner = container.querySelector("#s5-quiz-result");

    function showPass(score) {
      resultBanner.hidden = false;
      resultBanner.className = "quiz-result-banner passed";
      resultBanner.innerHTML = `<span><strong>🎉 أحسنت! نتيجتك ${score} / 3</strong> — اجتزت بوابة التحقق وتم فتح المرحلة 6 (الرسوم البيانية واجتيازها) تلقائياً!</span>`;
      goStage6Btn.hidden = false;
    }

    if (initialState.completedMicroChecks && initialState.completedMicroChecks["stage-5"]) {
      showPass(initialState.stageScores["stage-5"] ?? 3);
    }

    goStage6Btn.addEventListener("click", () => app.navigateTo("stage-6"));

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      MICRO_CHECK.forEach((q) => {
        const card = container.querySelector(`[data-s5-q="${q.id}"]`);
        const checked = container.querySelector(`input[name="s5_${q.id}"]:checked`);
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
      app.completeMicroCheck("stage-5", score, passed);

      if (passed) {
        showPass(score);
      } else {
        resultBanner.hidden = false;
        resultBanner.className = "quiz-result-banner failed";
        resultBanner.innerHTML = `<span><strong>نتيجتك ${score} / 3</strong> — تحتاج إلى 2/3 على الأقل لفتح المرحلة 6. راجع الملاحظات ثم أعد المحاولة.</span>`;
      }
    });

    /* Initialize Defaults (show Case 2b: 2T(n/2)+n/log n and Q3: 2T(n-2)+1) */
    updateDividing("c2_6");
    updateDecreasing("dq3");
    renderFailTab("naive");
  }

  window.LabApp.registerStage("stage-5", {
    title: "نظرية ماستر للدوال المتناقصة والمقسمة",
    render: renderStage5
  });
})();
