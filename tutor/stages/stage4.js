/* ============================================================================
   Stage 4: Divide & Conquer and Decreasing Recurrence Analysis (Algo4.pdf)
   Registers into window.LabApp as 'stage-4' without mutating Stages 1–3
   ============================================================================ */
(function () {
  "use strict";

  const PRESETS = [
    {
      id: "ex1",
      title: "Ex 1 • Slide 5–6",
      eq: "T(n) = T(n-1) + 1",
      bound: "Θ(n)",
      type: "linear",
      maxN: 10,
      defaultN: 4,
      workLabel: "1",
      closedFormulaText: "T(n) = 1 + n = Θ(n)",
      nodeCost: () => "1",
      levelSumText: (lvl) => `1`,
      totalWork: (n) => n + 1,
      callsCount: (n) => n + 1,
      subLine: (k, n) => {
        if (k === 0) return `T(${n}) = T(${n - 1}) + 1`;
        if (k < n) return `     = T(${n - k}) + ${k}`;
        return `     = T(0) + ${n} = 1 + ${n} = ${n + 1}   ⇒ Θ(n)`;
      },
      symLine: (k) => {
        if (k === 0) return "T(n) = T(n-1) + 1";
        return `     = T(n-${k}) + ${k}`;
      },
      symBase: "n - k = 0 ⇒ k = n  ⇒  T(n) = T(0) + n = 1 + n = Θ(n)",
      explainAr: "في كل مستوى يتقلص حجم المشكلة بمقدار 1 مع عمل ثابت (1). شجرة خطية عمقها n وإجمالي التكلفة n + 1 = Θ(n)."
    },
    {
      id: "ex2",
      title: "Ex 2 • Slide 7–8",
      eq: "T(n) = T(n-1) + n",
      bound: "Θ(n²)",
      type: "linear",
      maxN: 10,
      defaultN: 4,
      workLabel: "n",
      closedFormulaText: "T(n) = 1 + n(n+1)/2 = Θ(n²)",
      nodeCost: (sz) => String(sz),
      levelSumText: (lvl, n) => String(Math.max(0, n - lvl)),
      totalWork: (n) => 1 + (n * (n + 1)) / 2,
      callsCount: (n) => n + 1,
      subLine: (k, n) => {
        if (k === 0) return `T(${n}) = T(${n - 1}) + ${n}`;
        const terms = [];
        for (let i = 0; i < k; i++) terms.push(n - i);
        const partial = terms.reduce((a, b) => a + b, 0);
        if (k < n) return `     = T(${n - k}) + ${terms.reverse().join(" + ")}   [sum=${partial}]`;
        return `     = T(0) + 1 + ... + ${n} = 1 + ${n}(${n}+1)/2 = ${1 + (n * (n + 1)) / 2}   ⇒ Θ(n²)`;
      },
      symLine: (k) => {
        if (k === 0) return "T(n) = T(n-1) + n";
        if (k === 1) return "     = T(n-1) + n   [k=1]";
        if (k === 2) return "     = T(n-2) + (n-1) + n";
        return `     = T(n-${k}) + (n-${k - 1}) + ... + (n-1) + n`;
      },
      symBase: "n - k = 0 ⇒ k = n  ⇒  T(n) = T(0) + n(n+1)/2 = Θ(n²)",
      explainAr: "في كل استدعاء يُنفَّذ حلقة داخلية تكلفتها الحالية (n, n-1, ..., 1). المجموع الحسابي هو n(n+1)/2 إضافةً إلى T(0)=1 فالناتج Θ(n²)."
    },
    {
      id: "ex3",
      title: "Ex 3 • Slide 9–10",
      eq: "T(n) = T(n-1) + log n",
      bound: "O(n log n)",
      type: "linear",
      maxN: 10,
      defaultN: 4,
      workLabel: "log₂ n",
      closedFormulaText: "T(n) = 1 + log₂(n!) ≤ 1 + n log₂ n = O(n log n)",
      nodeCost: (sz) => `log ${sz}`,
      levelSumText: (lvl, n) => `log(${n - lvl})`,
      totalWork: (n) => {
        let s = 1;
        for (let i = 1; i <= n; i++) s += Math.log2(i);
        return s;
      },
      callsCount: (n) => n + 1,
      subLine: (k, n) => {
        if (k === 0) return `T(${n}) = T(${n - 1}) + log(${n})`;
        const terms = [];
        for (let i = 0; i < k; i++) terms.push(`log(${n - i})`);
        if (k < n) return `     = T(${n - k}) + ${terms.reverse().join(" + ")}`;
        let logFact = 0;
        for (let i = 1; i <= n; i++) logFact += Math.log2(i);
        return `     = T(0) + log(${n}!) = 1 + ${logFact.toFixed(2)} = ${(1 + logFact).toFixed(2)}   ≤ 1 + ${n}·log₂(${n})   ⇒ O(n log n)`;
      },
      symLine: (k) => {
        if (k === 0) return "T(n) = T(n-1) + log n";
        if (k === 1) return "     = T(n-1) + log n   [k=1]";
        if (k === 2) return "     = T(n-2) + log(n-1) + log n";
        return `     = T(n-${k}) + log(n-${k - 1}) + ... + log(n-1) + log n`;
      },
      symBase: "n - k = 0 ⇒ k = n  ⇒  T(n) = 1 + log(n!) ≤ 1 + log(nⁿ) = O(n log n)",
      explainAr: "حاصل جمع اللوغاريتمات يتحول إلى لوغاريتم المضروب: log n + log(n-1) + ... + log 1 = log(n!). وبما أن n! ≤ nⁿ فإن log(n!) ≤ n log n."
    },
    {
      id: "ex4",
      title: "Ex 4 • Slide 12–13",
      eq: "T(n) = 2T(n-1) + 1",
      bound: "Θ(2ⁿ)",
      type: "binary",
      maxN: 6,
      defaultN: 4,
      workLabel: "1",
      closedFormulaText: "T(n) = 2^(n+1) − 1 = Θ(2ⁿ)",
      nodeCost: () => "1",
      levelSumText: (lvl) => `2^${lvl} = ${Math.pow(2, lvl)}`,
      totalWork: (n) => Math.pow(2, n + 1) - 1,
      callsCount: (n) => Math.pow(2, n + 1) - 1,
      subLine: (k, n) => {
        if (k === 0) return `T(${n}) = 2·T(${n - 1}) + 1`;
        const series = [];
        for (let i = k - 1; i >= 0; i--) series.push(String(Math.pow(2, i)));
        if (k < n) return `     = 2^${k}·T(${n - k}) + ${series.join(" + ")}`;
        const total = Math.pow(2, n + 1) - 1;
        return `     = 2^${n}·T(0) + (2^${n} - 1) = 2^(${n}+1) - 1 = ${total}   ⇒ Θ(2ⁿ)`;
      },
      symLine: (k) => {
        if (k === 0) return "T(n) = 2T(n-1) + 1";
        if (k === 1) return "     = 2¹ T(n-1) + 1   [k=1]";
        if (k === 2) return "     = 2² T(n-2) + 2 + 1";
        return `     = 2^${k} T(n-${k}) + 2^${k - 1} + ... + 2 + 1`;
      },
      symBase: "n - k = 0 ⇒ k = n  ⇒  T(n) = 2ⁿ + 2^(n-1) + ... + 1 = 2^(n+1) - 1 = Θ(2ⁿ)",
      explainAr: "التفريع المزدوج يضاعف عدد العُقَد في كل مستوى (1, 2, 4, ..., 2ⁿ). مجموع المتسلسلة الهندسية يساوي 2^(n+1) - 1 أي نمو أسي كارثي Θ(2ⁿ)."
    }
  ];

  const FAIL_CASES = {
    stack: {
      title: "انهيار المكدس الحقيقي (Stack Overflow @ n = 2500)",
      code: `def test_linear(n: int) -> int:\n    if n > 0:\n        return 1 + test_linear(n - 1)\n    return 1\n\ntest_linear(2500)  # Default Python limit ≈ 1000 frames\n# ✗ RecursionError: maximum recursion depth exceeded`,
      desc: "حتى لو كان التعقيد الزمني خطياً O(n)، فإن عمق الاستدعاء الذاتي يحتل O(n) من ذاكرة المكدس (Call Stack). عند n = 2500 تنهار Python بخطأ RecursionError حقيقي لأن سقف الإطارات الافتراضي 1000!"
    },
    exp: {
      title: "انفجار التفريع الأسي (Exponential Explosion @ n = 29)",
      code: `def test_branching(n: int) -> int:\n    if n > 0:\n        return 1 + test_branching(n - 1) + test_branching(n - 1)\n    return 1\n\ntest_branching(29)\n# Exact calls = 2^(29+1) - 1 = 1,073,741,823 calls!\n# ✗ TimeoutError via signal.SIGALRM (2.0s budget exceeded)`,
      desc: "بدون Memoization يُعاد حساب نفس القيمة الفرعية ملايين المرات! عند n = 29 فقط يُولَّد أكثر من مليار استدعاء (1,073,741,823) ويتوقف التنفيذ بمهلة النظام الحقيقية."
    }
  };

  const LAB_ITEMS = [
    {
      id: "stage4-broken-stack",
      title: "Failure 1 (--mode stack_overflow): انهيار test_linear(2500) بخطأ RecursionError",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage4_recurrences/broken_demo.py --mode stack_overflow",
      cmdLocal: "python3 lab/stage4_recurrences/broken_demo.py --mode stack_overflow",
      fileLabel: "lab/stage4_recurrences/broken_demo.py"
    },
    {
      id: "stage4-broken-exp",
      title: "Failure 2 (--mode exp_explosion): تعلّق test_branching(29) وسقف signal.SIGALRM (2s)",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage4_recurrences/broken_demo.py --mode exp_explosion",
      cmdLocal: "python3 lab/stage4_recurrences/broken_demo.py --mode exp_explosion",
      fileLabel: "lab/stage4_recurrences/broken_demo.py"
    },
    {
      id: "stage4-fixed",
      title: "Fixed Demo: حلقة تكرارية (n=100,000) + Memoization + Assertions لـ Ex 1, 2, 4",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage4_recurrences/fixed_demo.py",
      cmdLocal: "python3 lab/stage4_recurrences/fixed_demo.py",
      fileLabel: "lab/stage4_recurrences/fixed_demo.py"
    }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) عند فك علاقة التكرار <code class='ltr-inline'>T(n) = 2T(n-1) + 1</code> (بشرط <span class='ltr-inline'>T(0) = 1</span>) بمقدار <span class='ltr-inline'>k</span> خطوة حتى الوصول إلى <span class='ltr-inline'>n - k = 0</span>، ما هو المجموع الدقيق في صورته المغلقة؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>2ⁿ − 1  ⇒  Θ(2ⁿ)</span>" },
        { key: "b", text: "<span class='ltr-inline'>2^(n+1) − 1  ⇒  Θ(2ⁿ)</span>" },
        { key: "c", text: "<span class='ltr-inline'>n(n+1)/2  ⇒  Θ(n²)</span>" },
        { key: "d", text: "<span class='ltr-inline'>2n + 1  ⇒  Θ(n)</span>" }
      ],
      answer: "b",
      explainOk: "ممتاز! بالتعويض k = n نحصل على 2ⁿ·T(0) + 2^(n-1) + ... + 2 + 1 = 1 + 2 + ... + 2ⁿ = 2^(n+1) − 1 = Θ(2ⁿ).",
      explainNo: "تذكّر أن مجموع المتسلسلة الهندسية من 2⁰ حتى 2ⁿ يساوي 2^(n+1) − 1 (مثلاً عند n = 3: 1+2+4+8 = 15 = 2⁴ − 1)."
    },
    {
      id: "q2",
      prompt: "2) ما هو الحد التقاربي المحكم الصحيح للعلاقة <code class='ltr-inline'>T(n) = T(n-2) + 1</code> (انتبه للخطأ المطبعي في <span class='ltr-inline'>Algo4.pdf</span> الشريحة 11 و<span class='ltr-inline'>Algo5.pdf</span> الشريحة 3)؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>O(n³)</span> كما كُتب في الشريحة" },
        { key: "b", text: "<span class='ltr-inline'>Θ(log n)</span> لأن الخطوة أكبر من 1" },
        { key: "c", text: "<span class='ltr-inline'>Θ(n)</span> لأن <span class='ltr-inline'>n − 2k = 0 ⇒ k = n/2</span> وتصبح <span class='ltr-inline'>T(n) = T(0) + n/2</span>" },
        { key: "d", text: "<span class='ltr-inline'>Θ(n²)</span>" }
      ],
      answer: "c",
      explainOk: "دقيق 100%! إنقاص n بمقدار ثابت (2) يقلّص عدد المستويات إلى النصف (n/2) فقط، وليس للوغاريتم ولا للتكعيب! إذن T(n) = 1 + n/2 = Θ(n). وكتابة O(n³) في الشريحة كانت خطأ نسخ من الصف الذي يعلوه T(n-1)+n².",
      explainNo: "جرّب فك العلاقة: T(n)=T(n-2)+1=T(n-4)+2=...=T(n-2k)+k. عند n-2k=0 تكون k=n/2 فتصبح T(n)=1+n/2=Θ(n)!"
    },
    {
      id: "q3",
      prompt: "3) لماذا تتبسط العلاقة <code class='ltr-inline'>T(n) = T(n-1) + log n</code> إلى <code class='ltr-inline'>O(n log n)</code>؟",
      options: [
        { key: "a", text: "لأن مجموع اللوغاريتمات يساوي <span class='ltr-inline'>log(n!) ≤ log(nⁿ) = n log n</span>" },
        { key: "b", text: "لأن عدد المستويات يساوي <span class='ltr-inline'>log n</span> وتكلفة كل مستوى <span class='ltr-inline'>n</span>" },
        { key: "c", text: "لأن <span class='ltr-inline'>log n + log(n-1) = log(2n - 1)</span>" },
        { key: "d", text: "لأن المضروب <span class='ltr-inline'>n!</span> يساوي تقريباً <span class='ltr-inline'>n²</span>" }
      ],
      answer: "a",
      explainOk: "أحسنت! بالخصائص الأساسية للوغاريتم: log 1 + log 2 + ... + log n = log(1·2·...·n) = log(n!) ≤ log(nⁿ) = n log n.",
      explainNo: "عدد المستويات هو n (وليس log n)، ومجموع اللوغاريتمات يتحول إلى ضرب بداخل لوغاريتم واحد: log(n!) ≤ log(nⁿ) = n log n."
    }
  ];

  function buildMarkup() {
    return `
      <!-- Stage 4 Hero -->
      <section class="stage-hero" aria-labelledby="s4-title">
        <div>
          <span class="eyebrow-tag" dir="ltr">STAGE 4 OF 9 • ALGO4.PDF (SLIDES 1–13)</span>
          <h1 id="s4-title" class="hero-title">فرّق تسُد وتحليل علاقات التكرار المتناقصة (<span class="ltr-inline">Divide &amp; Conquer</span>)</h1>
          <p class="hero-lead">
            في هذه المرحلة نُتقن نموذج <strong>Divide → Conquer → Combine</strong> ونتعلم حل علاقات التكرار المتناقصة بطريقتين متكاملتين:
            بناء <strong>شجرة الاستدعاء (<span class="ltr-inline">Recursion Tree</span>)</strong> وفك العلاقة جبرياً بـ <strong>طريقة التعويض (<span class="ltr-inline">Substitution Method</span>)</strong>.
          </p>
          <ul class="objectives-list">
            <li>فهم مراحل <code>Divide → Conquer → Combine</code> والقالب العام <code>DivideAndConquer(P)</code> وأشهر 5 خوارزميات.</li>
            <li>حل العلاقات الأربع الأساسية في <code>Algo4.pdf</code>: <code>T(n-1)+1</code>، <code>T(n-1)+n</code>، <code>T(n-1)+log n</code>، و<code>2T(n-1)+1</code>.</li>
            <li>رصد الخطأ المطبعي في الشريحة 11 وربط عمق المكدس والتفريع الأسي بانهيارات وقت التشغيل الحقيقية.</li>
          </ul>
        </div>
        <div class="hero-meta-grid">
          <div class="meta-tile">
            <span class="meta-tile-label">المرجع الأساسي</span>
            <span class="meta-tile-value" dir="ltr">Algo4.pdf (S1–S13)</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">طرق التحليل</span>
            <span class="meta-tile-value">Tree + Substitution</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">تنبيه تدقيق حرج</span>
            <span class="meta-tile-value" dir="ltr">Slide 11 Erratum</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">شرط فتح المرحلة 5</span>
            <span class="meta-tile-value">2 / 3 في Micro-Check</span>
          </div>
        </div>
      </section>

      <!-- 3-Phase Paradigm Strip -->
      <section class="card" aria-labelledby="s4-phases-title">
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <span class="eyebrow-tag" dir="ltr">THE 3-PHASE PARADIGM</span>
            <h2 id="s4-phases-title" class="card-title">الأركان الثلاثة لنموذج فرّق تسُد</h2>
          </div>
        </div>
        <div class="s4-phases-strip">
          <article class="s4-phase-card divide">
            <span class="s4-phase-badge">01 • DIVIDE</span>
            <h3 class="s4-phase-title">التقسيم (Divide)</h3>
            <p class="s4-phase-desc">تقسيم المشكلة الأصلية <code>P</code> إلى مشكلات فرعية أصغر <code>P₁..Pₖ</code> من <strong>نفس النوع</strong> تماماً حتى تصبح بسيطة.</p>
          </article>
          <article class="s4-phase-card conquer">
            <span class="s4-phase-badge">02 • CONQUER</span>
            <h3 class="s4-phase-title">الحل / الغزو (Conquer)</h3>
            <p class="s4-phase-desc">حل المشكلات الفرعية <strong>تكرارياً (Recursion)</strong>، وعند تحقق شرط التوقف <code>Small(P)</code> تُحل مباشرة بـ <code>S(P)</code>.</p>
          </article>
          <article class="s4-phase-card combine">
            <span class="s4-phase-badge">03 • COMBINE</span>
            <h3 class="s4-phase-title">الدمج (Combine)</h3>
            <p class="s4-phase-desc">دمج حلول المشكلات الفرعية <code>Combine(S₁..Sₖ)</code> لإنتاج الحل النهائي للمشكلة الأصلية. بدون استراتيجية دمج/حل لا ينطبق النموذج.</p>
          </article>
        </div>
      </section>

      <!-- Source Figures 4.1 & 4.2 -->
      <section class="card" aria-labelledby="s4-figs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">SOURCE-CITED FIGURES • ALGO4.PDF PP. 3, 5, 7, 9, 12</span>
            <h2 id="s4-figs-title" class="card-title">الأشكال المرجعية الموثقة من المحاضرة</h2>
            <p class="card-desc">إعادة رسم SVG دقيقة ومطابقة لشرائح <strong>Mohamed Fathy</strong> مع ربطها بمراجع أكاديمية موثقة.</p>
          </div>
        </div>
        <div class="figure-grid">
          <figure class="source-figure is-wide">
            <img src="assets/stage4/fig4_1_dac_architecture.svg" alt="Figure 4.1 — Divide and Conquer Architecture & Generic Template (Source: Algo4.pdf, Section 4, p. 3)" width="960" height="470" />
            <figcaption><strong>Figure 4.1 — Divide and Conquer Architecture &amp; Generic Template</strong> (<span class="ltr-inline">Source: Algo4.pdf, Section 4, p. 3</span>). يوضّح تدفق المراحل الثلاث مع قالب <code>DivideAndConquer(P)</code> والخوارزميات الخمس الكلاسيكية.</figcaption>
          </figure>
          <figure class="source-figure is-wide">
            <img src="assets/stage4/fig4_2_decreasing_trees.svg" alt="Figure 4.2 — Recursion Trees for Decreasing Recurrences (Source: Algo4.pdf, Section 4, pp. 5, 7, 9, 12)" width="980" height="510" />
            <figcaption><strong>Figure 4.2 — Recursion Trees for Decreasing Recurrences</strong> (<span class="ltr-inline">Source: Algo4.pdf, Section 4, pp. 5, 7, 9, 12</span>). مقارنة بصرية كاملة بين الأشجار الخطية الثلاث والشجرة الأسية ذات التفريع المزدوج.</figcaption>
          </figure>
        </div>
        <div class="s3-refs-line">
          <strong>مصادر موثّقة:</strong>
          <a href="https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/" target="_blank" rel="noopener noreferrer" dir="ltr">CLRS 4th Ed. — Ch. 4: Divide-and-Conquer (MIT Press)</a> •
          <a href="https://jeffe.cs.illinois.edu/teaching/algorithms/" target="_blank" rel="noopener noreferrer" dir="ltr">Jeff Erickson — Ch. 1: Recursion &amp; Divide-and-Conquer</a> •
          <a href="https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" target="_blank" rel="noopener noreferrer" dir="ltr">MIT 6.006 Spring 2020 (Recurrence Solving)</a> •
          <a href="https://docs.python.org/3/library/sys.html" target="_blank" rel="noopener noreferrer" dir="ltr">Python 3 Docs — sys.setrecursionlimit()</a>
        </div>
      </section>

      <!-- Dual-Mode Recurrence Animator -->
      <section class="card" aria-labelledby="s4-anim-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">INTERACTIVE PLAYGROUND • DUAL-MODE RECURRENCE ANIMATOR</span>
            <h2 id="s4-anim-title" class="card-title">محرّك تحليل التكرار الثنائي (<span class="ltr-inline">Recursion Tree + Substitution Unroller</span>)</h2>
            <p class="card-desc">اختر أي مثال من <code>Algo4.pdf</code>، واضبط قيمة <code>n</code>، ثم اضغط <strong>الخطوة التالية (k → k+1)</strong> لمشاهدة توسّع مستوى جديد من الشجرة على اليمين وسطر فك جبري مطابق على اليسار في نفس اللحظة!</p>
          </div>
          <span class="n-value-badge" id="s4-step-badge">k = 0 / 4</span>
        </div>

        <div class="s4-preset-tabs" role="tablist" aria-label="اختر علاقة التكرار">
          ${PRESETS.map((p, i) => `
            <button type="button" class="s4-preset-btn ${i === 0 ? "is-active" : ""}" data-s4-preset="${p.id}" role="tab" aria-selected="${i === 0 ? "true" : "false"}">
              <span class="s4-preset-eq">${p.eq}</span>
              <span class="s4-preset-bound">${p.title} • ${p.bound}</span>
            </button>
          `).join("")}
        </div>

        <div class="s4-controls-bar">
          <div class="n-slider-group">
            <label for="s4-n-slider"><strong>حجم المدخل <code class="ltr-inline">n</code>:</strong></label>
            <input type="range" id="s4-n-slider" min="1" max="10" step="1" value="4" />
            <span class="n-value-badge" id="s4-n-badge">n = 4</span>
          </div>
          <div class="s4-step-btns">
            <button type="button" id="s4-prev-step" class="btn btn-secondary btn-compact">← خطوة للخلف</button>
            <button type="button" id="s4-next-step" class="btn btn-primary btn-compact">الخطوة التالية (k → k+1)</button>
            <button type="button" id="s4-expand-all" class="btn btn-secondary btn-compact">فك كامل (k = n)</button>
            <button type="button" id="s4-reset-step" class="btn btn-secondary btn-compact">إعادة ضبط</button>
          </div>
        </div>

        <div class="s4-dual-grid">
          <!-- Left Pane: Substitution Unroller -->
          <div class="s4-pane">
            <div class="s4-pane-head">
              <h3 class="s4-pane-title">1) الفك الجبري بالتعويض (<span class="ltr-inline">Substitution Unroller</span>)</h3>
              <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">LEFT PANE</span>
            </div>
            <div class="s4-sub-lines" id="s4-sub-lines" aria-live="polite"></div>
            <p class="s3-proof-note" id="s4-anim-note" dir="rtl"></p>
          </div>

          <!-- Right Pane: Live SVG Recursion Tree -->
          <div class="s4-pane">
            <div class="s4-pane-head">
              <h3 class="s4-pane-title">2) شجرة الاستدعاء التفاعلية (<span class="ltr-inline">SVG Recursion Tree</span>)</h3>
              <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">RIGHT PANE</span>
            </div>
            <div class="s4-tree-wrap" id="s4-tree-wrap"></div>
          </div>
        </div>

        <div class="s4-stats-row">
          <div class="s4-stat-tile">
            <span class="s4-stat-label">إجمالي استدعاءات الدالة (<span class="ltr-inline">Calls</span>)</span>
            <span class="s4-stat-value" id="s4-stat-calls">5</span>
          </div>
          <div class="s4-stat-tile">
            <span class="s4-stat-label">التكلفة الدقيقة <span class="ltr-inline">T(n)</span> (مع <span class="ltr-inline">T(0)=1</span>)</span>
            <span class="s4-stat-value" id="s4-stat-total">5</span>
          </div>
          <div class="s4-stat-tile">
            <span class="s4-stat-label">الصورة المغلقة والحد (<span class="ltr-inline">Closed Form</span>)</span>
            <span class="s4-stat-value" id="s4-stat-formula" style="color:var(--accent-primary);">Θ(n)</span>
          </div>
        </div>
      </section>

      <!-- Amber Critical Slide Errata Inspector -->
      <section class="s4-errata-card" aria-labelledby="s4-errata-title">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <span class="s4-errata-badge">⚠ CRITICAL SLIDE ERRATA INSPECTOR • ALGO4.PDF P. 11 &amp; ALGO5.PDF P. 3</span>
            <h2 id="s4-errata-title" class="card-title" style="margin-top:8px;">تنبيه تدقيق حرج: خطأ مطبعي في الشريحة 11 (<code class="ltr-inline">T(n) = T(n-2) + 1</code>)</h2>
          </div>
        </div>
        <p style="margin:8px 0 0;font-size:0.93rem;color:var(--text-primary);line-height:1.65;">
          في جدول <strong>Direct Complexity Analysis</strong> في <code class="ltr-inline">Algo4.pdf</code> الشريحة 11 (وتكرر حرفياً في <code class="ltr-inline">Algo5.pdf</code> الشريحة 3)،
          كُتبت نتيجة العلاقة <code class="ltr-inline">T(n) = T(n-2) + 1</code> على أنها <code class="ltr-inline">n/2 → O(n³)</code>!
          هذا <strong>خطأ نسخ ولصق (copy-paste typo)</strong> من الصف الذي يعلوه مباشرةً: <code class="ltr-inline">T(n) = T(n-1) + n² → O(n³)</code>.
        </p>

        <div class="s4-errata-grid">
          <div class="s4-errata-box wrong">
            <strong style="color:var(--danger);display:block;margin-bottom:6px;">✗ ما كُتب في الشريحة (خطأ)</strong>
            <pre class="code-block" style="margin:0;">Row 4: T(n) = T(n - 1) + n²  →  O(n³)
Row 5: T(n) = T(n - 2) + 1   →  n/2 → O(n³)  // ✗ Copy-paste typo!</pre>
          </div>
          <div class="s4-errata-box right">
            <strong style="color:var(--success);display:block;margin-bottom:6px;">✓ الإثبات الدقيق بالتعويض (الصحيح)</strong>
            <pre class="code-block" style="margin:0;">T(n) = T(n - 2) + 1 = T(n - 4) + 2 = ... = T(n - 2k) + k
Base case: n - 2k = 0  ⇒  k = n / 2
T(n) = T(0) + n/2 = 1 + n/2  ⇒  Θ(n)  // ✓ Tight bound!</pre>
          </div>
        </div>

        <div class="s4-errata-compare">
          <div class="n-slider-group">
            <label for="s4-errata-n"><strong>اختبر الفرق رقمياً عند <code class="ltr-inline">n</code>:</strong></label>
            <input type="range" id="s4-errata-n" min="10" max="1000" step="10" value="100" />
            <span class="n-value-badge" id="s4-errata-n-val">n = 100</span>
          </div>
          <div class="s4-errata-metrics">
            <span style="color:var(--success);">True (1 + n/2): <strong id="s4-errata-true">51</strong></span>
            <span style="color:var(--danger);">Typo (n³): <strong id="s4-errata-cubic">1,000,000</strong></span>
            <span style="color:var(--warning);">Error Factor: <strong id="s4-errata-ratio">19,608×</strong></span>
          </div>
        </div>
      </section>

      <!-- Side-by-Side Working vs. Failing Panel -->
      <section class="card" aria-labelledby="s4-contrast-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING CONTRAST</span>
            <h2 id="s4-contrast-title" class="card-title">الحل الآمن مقابل الانهيارات الحقيقية في وقت التشغيل</h2>
            <p class="card-desc">الفرق العملي بين الكود التكراري/المحفوظ والكود العودي غير المحمي على الذاكرة والوقت.</p>
          </div>
        </div>
        <div class="contrast-grid">
          <article class="contrast-card working">
            <span class="contrast-badge working">✓ حل سليم — Working (Iterative &amp; Memoized)</span>
            <h3 style="margin:0;font-size:1rem;">حلقة تكرارية بذاكرة <span class="ltr-inline">O(1)</span> + <span class="ltr-inline">Memoization</span> لـ <span class="ltr-inline">2T(n-1)+1</span></h3>
            <pre class="code-block"># 1) Stack-safe iterative replacement for Test(n)
def test_linear_iterative(n: int) -> int:
    total = 1  # T(0)
    for _ in range(n):
        total += 1
    return total  # ✓ n=100,000 runs cleanly with O(1) stack!

# 2) Memoized branching recurrence: T(n) = 2T(n-1) + 1
def test_branching_memo(n: int, memo=None) -> int:
    memo = {} if memo is None else memo
    if n == 0:
        return 1
    if n not in memo:
        memo[n] = 1 + 2 * test_branching_memo(n - 1, memo)
    return memo[n]  # ✓ Only n+1 states instead of 2^(n+1)-1!</pre>
            <p style="margin:0;font-size:0.87rem;color:var(--text-muted);">
              الاستبدال التكراري يزيل خطر <code>RecursionError</code> تماماً، و<code>Memoization</code> تخفض زمن <code>2T(n-1)+1</code> من أسي <code>O(2ⁿ)</code> إلى خطي <code>O(n)</code>.
            </p>
          </article>

          <article class="contrast-card failing">
            <span class="contrast-badge failing">✗ حالات فشل حقيقية — Failing</span>
            <div class="mini-tabs" role="tablist" aria-label="اختر حالة الفشل">
              <button type="button" class="mini-tab is-active" data-s4-fail="stack">(1) Stack Overflow (n=2500)</button>
              <button type="button" class="mini-tab" data-s4-fail="exp">(2) 2^n Explosion (n=29)</button>
            </div>
            <div id="s4-failing-body"></div>
          </article>
        </div>
      </section>

      <!-- Real Runtime Lab Command Bridge -->
      <section class="card" aria-labelledby="s4-runtime-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • STAGE4_RECURRENCES</span>
            <h2 id="s4-runtime-title" class="card-title">جسر المختبر الحقيقي (<code class="ltr-inline">lab/stage4_recurrences/</code>)</h2>
            <p class="card-desc">اختبر بنفسك الانهيارين داخل بيئة Docker أو Python المحلية: <code>RecursionError</code> حقيقي عند <code>n=2500</code> ومهلة نظام <code>signal.SIGALRM</code> عند <code>n=29</code>، ثم تحقق من <code>fixed_demo.py</code>.</p>
          </div>
        </div>
        <div class="lab-command-list">
          ${LAB_ITEMS.map((item) => `
            <div class="lab-cmd-item">
              <div class="lab-cmd-top">
                <label class="lab-check-label">
                  <input type="checkbox" data-s4-lab-id="${item.id}" />
                  <span>${item.title}</span>
                </label>
                <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">${item.fileLabel}</span>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdDocker}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s4-copy="${item.cmdDocker}">نسخ Docker</button>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdLocal}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s4-copy="${item.cmdLocal}">نسخ Python</button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Stage 4 Micro-Check Gate -->
      <section class="card" aria-labelledby="s4-quiz-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • PASS ≥ 2 / 3 TO UNLOCK STAGE 5</span>
            <h2 id="s4-quiz-title" class="card-title">بوابة التحقق السريع للمرحلة 4</h2>
            <p class="card-desc">اجتز 2 من 3 أسئلة لفتح المرحلة الخامسة (<code class="ltr-inline">Algo5.pdf</code>: نظرية ماستر) تلقائياً.</p>
          </div>
        </div>
        <div class="quiz-questions">
          ${MICRO_CHECK.map((q) => `
            <article class="quiz-card" data-s4-q="${q.id}">
              <h3 class="quiz-q-title">${q.prompt}</h3>
              <div class="quiz-options">
                ${q.options.map((opt) => `
                  <label class="quiz-option">
                    <input type="radio" name="s4_${q.id}" value="${opt.key}" />
                    <span>${opt.text}</span>
                  </label>
                `).join("")}
              </div>
              <div class="quiz-feedback" hidden></div>
            </article>
          `).join("")}
        </div>
        <div class="quiz-actions">
          <button type="button" id="s4-submit-quiz" class="btn btn-primary">تصحيح الإجابات</button>
          <button type="button" id="s4-go-stage5" class="btn btn-accent-outline" hidden>الانتقال إلى المرحلة 5 ←</button>
        </div>
        <div id="s4-quiz-result" class="quiz-result-banner" hidden aria-live="polite"></div>
      </section>
    `;
  }

  function renderTreeSvg(preset, n, stepK) {
    if (preset.type === "binary") {
      // Binary recursion tree for 2T(n-1)+1 expanded up to level stepK (capped visually at depth 4)
      const visualDepth = Math.min(stepK, 4);
      const truncated = stepK > 4;
      const w = 620;
      const rowH = 56;
      const topY = 34;
      const h = Math.max(250, topY + (visualDepth + 1) * rowH + (truncated ? 58 : 34));
      const nodes = [];
      const edges = [];

      for (let d = 0; d <= visualDepth; d++) {
        const count = Math.pow(2, d);
        const usableW = w - 120;
        const y = topY + d * rowH;
        const isBase = d === n;
        const stroke = isBase ? "#22c55e" : d === stepK ? "#fbbf24" : "#f43f5e";
        const fill = isBase ? "#052e16" : d === stepK ? "#291d06" : "#17233b";
        const boxW = count <= 4 ? 54 : count === 8 ? 44 : 26;
        const fontSz = count <= 4 ? 10 : count === 8 ? 8.5 : 7.5;

        for (let i = 0; i < count; i++) {
          const x = 22 + ((i + 0.5) / count) * usableW;
          const label = count <= 8 ? `T(${n - d})` : `${n - d}`;
          nodes.push(
            `<rect x="${(x - boxW / 2).toFixed(1)}" y="${y - 12}" width="${boxW}" height="24" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="${d === stepK ? 2 : 1.3}"/>` +
            `<text x="${x.toFixed(1)}" y="${y + 4}" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace,Menlo,monospace" font-size="${fontSz}" font-weight="700">${label}</text>`
          );
          if (d < visualDepth) {
            const cCount = count * 2;
            for (const offset of [0, 1]) {
              const cx = 22 + ((i * 2 + offset + 0.5) / cCount) * usableW;
              edges.push(`<line x1="${x.toFixed(1)}" y1="${y + 12}" x2="${cx.toFixed(1)}" y2="${y + rowH - 12}" stroke="#fb7185" stroke-opacity="0.58" stroke-width="1.2"/>`);
            }
          }
        }
        nodes.push(`<text x="${w - 14}" y="${y + 4}" text-anchor="end" fill="#fda4af" font-family="ui-monospace,Menlo,monospace" font-size="10" font-weight="700">2^${d}=${count}</text>`);
      }

      if (truncated) {
        const y = topY + (visualDepth + 1) * rowH + 6;
        nodes.push(`<text x="${(w - 96) / 2}" y="${y}" text-anchor="middle" fill="#94a3b8" font-family="ui-monospace,Menlo,monospace" font-size="12">⋮  expanded to k=${stepK}: ${Math.pow(2, stepK)} nodes at level ${stepK}  ⋮</text>`);
        if (stepK === n) {
          nodes.push(`<rect x="130" y="${y + 12}" width="280" height="24" rx="6" fill="#052e16" stroke="#22c55e"/><text x="270" y="${y + 28}" text-anchor="middle" fill="#bbf7d0" font-family="ui-monospace,Menlo,monospace" font-size="10.5" font-weight="700">Base level k=${n}: ${Math.pow(2, n)} × T(0) = ${Math.pow(2, n)}</text>`);
        }
      }

      return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Binary recursion tree">${edges.join("")}${nodes.join("")}</svg>`;
    }

    // Linear chain tree (Ex 1, 2, 3)
    const w = 520;
    const rowH = 44;
    const topY = 28;
    const h = Math.max(250, topY + (stepK + 1) * rowH + 28);
    const items = [];

    for (let d = 0; d <= stepK; d++) {
      const sz = n - d;
      const x = 135 + d * Math.min(26, 220 / Math.max(1, n));
      const y = topY + d * rowH;
      const isBase = sz === 0;
      const isLatest = d === stepK;
      const stroke = isBase ? "#22c55e" : isLatest ? "#fbbf24" : "#60a5fa";
      const fill = isBase ? "#052e16" : isLatest ? "#291d06" : "#17233b";

      if (d < stepK) {
        const nx = 135 + (d + 1) * Math.min(26, 220 / Math.max(1, n));
        items.push(`<line x1="${x}" y1="${y + 12}" x2="${nx}" y2="${y + rowH - 12}" stroke="#64748b" stroke-width="1.5"/>`);
        items.push(`<line x1="${x}" y1="${y + 12}" x2="${x - 52}" y2="${y + 24}" stroke="#475569" stroke-width="1.2"/>`);
        items.push(`<rect x="${x - 84}" y="${y + 14}" width="44" height="19" rx="4" fill="#1e3a8a" fill-opacity="0.7" stroke="#60a5fa" stroke-width="1"/>`);
        items.push(`<text x="${x - 62}" y="${y + 27}" text-anchor="middle" fill="#dbeafe" font-family="ui-monospace,Menlo,monospace" font-size="9" font-weight="700">${preset.nodeCost(sz)}</text>`);
      }

      items.push(`<line x1="${x + 36}" y1="${y}" x2="${w - 104}" y2="${y}" stroke="#334155" stroke-width="1" stroke-dasharray="3 3"/>`);
      items.push(`<rect x="${x - 36}" y="${y - 12}" width="72" height="24" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isLatest ? 2 : 1.4}"/>`);
      items.push(`<text x="${x}" y="${y + 4}" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace,Menlo,monospace" font-size="10.5" font-weight="700">${isBase ? "T(0)=1" : `T(${sz})`}</text>`);
      items.push(`<text x="${w - 14}" y="${y + 4}" text-anchor="end" fill="${isBase ? "#4ade80" : "#fde68a"}" font-family="ui-monospace,Menlo,monospace" font-size="10.5" font-weight="700">cost: ${isBase ? "1" : preset.levelSumText(d, n)}</text>`);
    }

    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Linear recursion tree">${items.join("")}</svg>`;
  }

  function renderStage4(container, app) {
    container.innerHTML = buildMarkup();

    /* ---------- Dual-Mode Recurrence Animator ---------- */
    let activePresetId = PRESETS[0].id;
    let nVal = PRESETS[0].defaultN;
    let stepK = 1;

    const nSlider = container.querySelector("#s4-n-slider");
    const nBadge = container.querySelector("#s4-n-badge");
    const stepBadge = container.querySelector("#s4-step-badge");
    const subLinesEl = container.querySelector("#s4-sub-lines");
    const treeWrap = container.querySelector("#s4-tree-wrap");
    const animNote = container.querySelector("#s4-anim-note");
    const statCalls = container.querySelector("#s4-stat-calls");
    const statTotal = container.querySelector("#s4-stat-total");
    const statFormula = container.querySelector("#s4-stat-formula");
    const prevBtn = container.querySelector("#s4-prev-step");
    const nextBtn = container.querySelector("#s4-next-step");

    function getPreset() {
      return PRESETS.find((p) => p.id === activePresetId) || PRESETS[0];
    }

    function renderAnimator() {
      const p = getPreset();
      if (nVal > p.maxN) nVal = p.maxN;
      nSlider.max = p.maxN;
      nSlider.value = nVal;
      if (stepK > nVal) stepK = nVal;

      nBadge.textContent = `n = ${nVal}`;
      stepBadge.textContent = `k = ${stepK} / ${nVal}`;
      prevBtn.disabled = stepK <= 0;
      nextBtn.disabled = stepK >= nVal;

      container.querySelectorAll("[data-s4-preset]").forEach((btn) => {
        const active = btn.dataset.s4Preset === activePresetId;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      const lines = [];
      for (let k = 0; k <= stepK; k++) {
        const isBase = k === nVal;
        const isLatest = k === stepK;
        const cls = `s4-sub-line${isBase ? " is-base" : isLatest ? " is-latest" : ""}`;
        const tag = k === 0 ? "start" : isBase ? "base " : `k=${k}  `;
        lines.push(`<div class="${cls}"><span class="s4-sub-k">[${tag}]</span>${p.subLine(k, nVal)}</div>`);
      }
      if (stepK === nVal) {
        lines.push(`<div class="s4-sub-line is-base" style="margin-top:6px;"><span class="s4-sub-k">[rule ]</span>${p.symBase}</div>`);
      } else {
        lines.push(`<div class="s4-sub-line" style="color:#94a3b8;margin-top:6px;"><span class="s4-sub-k">[form ]</span>${p.symLine(stepK)}</div>`);
      }
      subLinesEl.innerHTML = lines.join("");
      subLinesEl.scrollTop = subLinesEl.scrollHeight;

      treeWrap.innerHTML = renderTreeSvg(p, nVal, stepK);
      animNote.textContent = p.explainAr;

      const total = p.totalWork(nVal);
      statCalls.textContent = p.callsCount(nVal).toLocaleString();
      statTotal.textContent = Number.isInteger(total) ? total.toLocaleString() : total.toFixed(2);
      statFormula.textContent = p.bound;
    }

    container.querySelectorAll("[data-s4-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activePresetId = btn.dataset.s4Preset;
        const p = getPreset();
        nVal = Math.min(p.defaultN, p.maxN);
        stepK = 1;
        renderAnimator();
      });
    });

    nSlider.addEventListener("input", () => {
      nVal = Number(nSlider.value);
      if (stepK > nVal) stepK = nVal;
      renderAnimator();
    });
    prevBtn.addEventListener("click", () => { if (stepK > 0) { stepK -= 1; renderAnimator(); } });
    nextBtn.addEventListener("click", () => { if (stepK < nVal) { stepK += 1; renderAnimator(); } });
    container.querySelector("#s4-expand-all").addEventListener("click", () => { stepK = nVal; renderAnimator(); });
    container.querySelector("#s4-reset-step").addEventListener("click", () => { stepK = 0; renderAnimator(); });

    /* ---------- Errata Comparator ---------- */
    const errSlider = container.querySelector("#s4-errata-n");
    const errNVal = container.querySelector("#s4-errata-n-val");
    const errTrue = container.querySelector("#s4-errata-true");
    const errCubic = container.querySelector("#s4-errata-cubic");
    const errRatio = container.querySelector("#s4-errata-ratio");

    function updateErrataCalc() {
      const en = Number(errSlider.value);
      const t = 1 + en / 2;
      const c = Math.pow(en, 3);
      errNVal.textContent = `n = ${en}`;
      errTrue.textContent = t.toLocaleString();
      errCubic.textContent = c.toLocaleString();
      errRatio.textContent = `${Math.round(c / t).toLocaleString()}×`;
    }
    errSlider.addEventListener("input", updateErrataCalc);

    /* ---------- Working vs. Failing Tabs ---------- */
    const failBody = container.querySelector("#s4-failing-body");
    function renderFailTab(key) {
      const item = FAIL_CASES[key] || FAIL_CASES.stack;
      container.querySelectorAll("[data-s4-fail]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.s4Fail === key);
      });
      failBody.innerHTML = `
        <h3 style="margin:0;font-size:1rem;">${item.title}</h3>
        <pre class="code-block">${item.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        <p style="margin:0;font-size:0.87rem;color:var(--text-muted);">${item.desc}</p>
      `;
    }
    container.querySelectorAll("[data-s4-fail]").forEach((b) => {
      b.addEventListener("click", () => renderFailTab(b.dataset.s4Fail));
    });

    /* ---------- Lab Commands & Copy ---------- */
    container.querySelectorAll("[data-s4-copy]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.s4Copy));
    });
    const initialState = app.getState();
    container.querySelectorAll("[data-s4-lab-id]").forEach((cb) => {
      const id = cb.dataset.s4LabId;
      cb.checked = Boolean(initialState.labChecklist && initialState.labChecklist[id]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        app.updateState({ labChecklist: { ...latest.labChecklist, [id]: cb.checked } });
      });
    });

    /* ---------- Micro-Check Gate (Unlocks Stage 5) ---------- */
    const submitBtn = container.querySelector("#s4-submit-quiz");
    const goStage5Btn = container.querySelector("#s4-go-stage5");
    const resultBanner = container.querySelector("#s4-quiz-result");

    function showPass(score) {
      resultBanner.hidden = false;
      resultBanner.className = "quiz-result-banner passed";
      resultBanner.innerHTML = `<span><strong>🎉 أحسنت! نتيجتك ${score} / 3</strong> — اجتزت بوابة التحقق وتم فتح المرحلة 5 (نظرية ماستر) تلقائياً!</span>`;
      goStage5Btn.hidden = false;
    }

    if (initialState.completedMicroChecks && initialState.completedMicroChecks["stage-4"]) {
      showPass(initialState.stageScores["stage-4"] ?? 3);
    }

    goStage5Btn.addEventListener("click", () => app.navigateTo("stage-5"));

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      MICRO_CHECK.forEach((q) => {
        const card = container.querySelector(`[data-s4-q="${q.id}"]`);
        const checked = container.querySelector(`input[name="s4_${q.id}"]:checked`);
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
      app.completeMicroCheck("stage-4", score, passed);

      if (passed) {
        showPass(score);
      } else {
        resultBanner.hidden = false;
        resultBanner.className = "quiz-result-banner failed";
        resultBanner.innerHTML = `<span><strong>نتيجتك ${score} / 3</strong> — تحتاج إلى 2/3 على الأقل لفتح المرحلة 5. راجع الملاحظات ثم أعد المحاولة.</span>`;
      }
    });

    /* Initialize Defaults */
    renderAnimator();
    updateErrataCalc();
    renderFailTab("stack");
  }

  window.LabApp.registerStage("stage-4", {
    title: "فرّق تسُد وتحليل علاقات التكرار المتناقصة",
    render: renderStage4
  });
})();
