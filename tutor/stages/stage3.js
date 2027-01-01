/* ============================================================================
   Stage 3: Types of Time Functions & Asymptotic Notations (Algo3.pdf)
   Registers into window.LabApp as 'stage-3' without mutating Stages 1–2
   ============================================================================ */
(function () {
  "use strict";

  const LOG2_PREFIX = [0];
  function ensureLog2Fact(maxN) {
    for (let k = LOG2_PREFIX.length; k <= maxN; k++) {
      LOG2_PREFIX[k] = LOG2_PREFIX[k - 1] + Math.log2(k);
    }
    return LOG2_PREFIX[maxN];
  }
  function log10Fact(n) {
    return ensureLog2Fact(n) * Math.LOG10E * Math.LN2;
  }

  /* All 6 worked functions from Algo3.pdf Slides 6, 7, 9, 11, 13–16 */
  const WITNESS_FUNCS = [
    {
      id: "lin_2n3",
      label: "f(n) = 2n + 3   vs.   g(n) = n   (Slides 6, 9, 11)",
      slide: "Slides 6, 9, 11",
      fText: "2n + 3",
      gText: "n",
      boundLabel: "Θ(n)",
      defaultMode: "theta",
      valid: { mode: "theta", c1: 1, c2: 5, n0: 1 },
      broken: { mode: "bigO", c1: 1, c2: 2, n0: 1 },
      c1Min: 0.5, c1Max: 6, c1Step: 0.5,
      c2Min: 0.5, c2Max: 10, c2Step: 0.5,
      n0Min: 1, n0Max: 12,
      nPlotMax: 16,
      nCheckMax: 5000,
      logSpace: false,
      f: (n) => 2 * n + 3,
      g: (n) => n,
      proofNote: "للثبات: 2n + 3 ≤ 2n + 3n = 5n لكل n ≥ 1 (إذن c₂ = 5, n₀ = 1). ومن الأسفل: n ≤ 2n + 3 لكل n ≥ 0 (إذن c₁ = 1). وبذلك يتحقق Θ(n)."
    },
    {
      id: "quad_3n2",
      label: "f(n) = 3n² + 5n + 2   vs.   g(n) = n²   (Slide 7)",
      slide: "Slide 7",
      fText: "3n² + 5n + 2",
      gText: "n²",
      boundLabel: "O(n²) & Θ(n²)",
      defaultMode: "bigO",
      valid: { mode: "bigO", c1: 3, c2: 10, n0: 1 },
      broken: { mode: "bigO", c1: 3, c2: 3, n0: 1 },
      c1Min: 0.5, c1Max: 6, c1Step: 0.5,
      c2Min: 1, c2Max: 14, c2Step: 0.5,
      n0Min: 1, n0Max: 12,
      nPlotMax: 16,
      nCheckMax: 5000,
      logSpace: false,
      f: (n) => 3 * n * n + 5 * n + 2,
      g: (n) => n * n,
      proofNote: "لكل n ≥ 1: 5n ≤ 5n² و 2 ≤ 2n²، وبالتالي 3n² + 5n + 2 ≤ (3+5+2)n² = 10n² (c = 10, n₀ = 1). لاحظ أن c = 3 يفشل لأن 5n + 2 > 0 دائماً!"
    },
    {
      id: "quad_2n2",
      label: "f(n) = 2n² + 3n + 4   vs.   g(n) = n²   (Slide 13)",
      slide: "Slide 13",
      fText: "2n² + 3n + 4",
      gText: "n²",
      boundLabel: "Θ(n²)",
      defaultMode: "theta",
      valid: { mode: "theta", c1: 1, c2: 9, n0: 1 },
      broken: { mode: "theta", c1: 1, c2: 2.5, n0: 1 },
      c1Min: 0.5, c1Max: 5, c1Step: 0.5,
      c2Min: 1, c2Max: 14, c2Step: 0.5,
      n0Min: 1, n0Max: 12,
      nPlotMax: 16,
      nCheckMax: 5000,
      logSpace: false,
      f: (n) => 2 * n * n + 3 * n + 4,
      g: (n) => n * n,
      proofNote: "من الشريحة 13: n² ≤ 2n² + 3n + 4 ≤ (2+3+4)n² = 9n² لكل n ≥ 1. جرّب تقليص c₂ إلى 2.5 ثم رفع n₀ لتكتشف كيف يمكن تعويض ثابت أصغر برفع n₀!"
    },
    {
      id: "n2logn",
      label: "f(n) = n² log₂n + n   vs.   g(n) = n² log₂n   (Slide 14)",
      slide: "Slide 14",
      fText: "n² log₂n + n",
      gText: "n² log₂n",
      boundLabel: "Θ(n² log n)",
      defaultMode: "theta",
      valid: { mode: "theta", c1: 1, c2: 5, n0: 2 },
      broken: { mode: "theta", c1: 1, c2: 5, n0: 1 },
      c1Min: 0.5, c1Max: 3, c1Step: 0.5,
      c2Min: 1, c2Max: 8, c2Step: 0.5,
      n0Min: 1, n0Max: 10,
      nPlotMax: 16,
      nCheckMax: 5000,
      logSpace: false,
      f: (n) => n * n * Math.log2(n) + n,
      g: (n) => n * n * Math.log2(n),
      proofNote: "تنبيه دقة رياضي (Slide 14): عند n = 1 تكون log₂(1) = 0 فتصبح المتباينة 0 ≤ 1 ≤ 0 خاطئة! لذلك يجب اختيار n₀ ≥ 2 حيث تتحقق n²log₂n ≤ n²log₂n + n ≤ 5n²log₂n دائماً."
    },
    {
      id: "fact_n",
      label: "f(n) = n!   vs.   g(n) = nⁿ   (Slide 15 — log₁₀ scale)",
      slide: "Slide 15",
      fText: "n!",
      gText: "nⁿ",
      boundLabel: "O(nⁿ)  [and o(nⁿ)]",
      defaultMode: "bigO",
      valid: { mode: "bigO", c1: 0.5, c2: 1, n0: 1 },
      broken: { mode: "omega", c1: 0.5, c2: 1, n0: 1 },
      c1Min: 0.1, c1Max: 2, c1Step: 0.1,
      c2Min: 0.1, c2Max: 5, c2Step: 0.1,
      n0Min: 1, n0Max: 12,
      nPlotMax: 20,
      nCheckMax: 2000,
      logSpace: true,
      f: (n) => log10Fact(n),
      g: (n) => (n === 0 ? 0 : n * Math.log10(n)),
      proofNote: "تُعرض القيم هنا بمقياس log₁₀ لمنع تجاوز حدود الأرقام (171! = Infinity). بما أن 1 ≤ n! ≤ nⁿ، فإن n! = O(nⁿ) صحيح بـ c₂=1, n₀=1. أمّا Ω(nⁿ) فتفشل لأن lim(n!/nⁿ) = 0 أي أن n! = o(nⁿ)!"
    },
    {
      id: "log_fact_n",
      label: "f(n) = log₂(n!)   vs.   g(n) = n log₂n   (Slide 16)",
      slide: "Slide 16",
      fText: "log₂(n!)",
      gText: "n log₂n",
      boundLabel: "O(n log n) & Θ(n log n)",
      defaultMode: "theta",
      valid: { mode: "theta", c1: 0.5, c2: 1, n0: 2 },
      broken: { mode: "theta", c1: 0.9, c2: 1, n0: 2 },
      c1Min: 0.1, c1Max: 1.5, c1Step: 0.1,
      c2Min: 0.5, c2Max: 3, c2Step: 0.1,
      n0Min: 1, n0Max: 12,
      nPlotMax: 24,
      nCheckMax: 5000,
      logSpace: false,
      f: (n) => ensureLog2Fact(n),
      g: (n) => n * Math.log2(n),
      proofNote: "من الشريحة 16: log₂(n!) ≤ log₂(nⁿ) = n log₂n ⇒ O(n log n). كما يثبت الحد الأدنى ½ n log₂n ≤ log₂(n!) لكل n ≥ 2 أن log₂(n!) = Θ(n log n)! (تنبيه: 1 ≤ log₂(n!) تبدأ من n₀ = 2 لأن log₂(1!) = 0)."
    }
  ];

  /* Exact CLRS Problem 1-1 Data from Algo3.pdf Slide 3 */
  const CLRS_BUDGETS = [
    { key: "1s", labelAr: "ثانية واحدة", labelEn: "1 second", us: "10⁶ μs", insight: "في ثانية واحدة تعالج الخوارزمية الخطية مليون عنصر (10⁶)، بينما تنهار O(2ⁿ) عند 19 و O(n!) عند 9 فقط!" },
    { key: "1m", labelAr: "دقيقة واحدة", labelEn: "1 minute", us: "6 × 10⁷ μs", insight: "ضاعفت الميزانية 60 ضعفاً: O(n) قفزت إلى 60 مليون، بينما O(2ⁿ) لم تزد سوى +6 (من 19 إلى 25) و O(n!) سوى +2 (من 9 إلى 11)!" },
    { key: "1h", labelAr: "ساعة واحدة", labelEn: "1 hour", us: "3.6 × 10⁹ μs", insight: "في ساعة كاملة: O(n²) تعالج 60,000 عنصر، بينما O(2ⁿ) تصل 31 و O(n!) تصل 12 فقط." },
    { key: "1d", labelAr: "يوم واحد", labelEn: "1 day", us: "8.64 × 10¹⁰ μs", insight: "يوم كامل من المعالجة المستمرة يرفع O(n lg n) إلى 2.75 مليار، بينما O(n!) تقف عاجزة عند n = 13!" },
    { key: "1mo", labelAr: "شهر (30 يوماً)", labelEn: "1 month", us: "2.592 × 10¹² μs", insight: "بعد شهر كامل: O(n³) تحل 13,736 عنصراً، و O(2ⁿ) تحل 41 عنصراً، و O(n!) تحل 15 عنصراً." },
    { key: "1y", labelAr: "سنة (365 يوماً)", labelEn: "1 year", us: "3.1536 × 10¹³ μs", insight: "عام كامل من الحوسبة: O(n) تبلغ 31.5 تريليون، مقابل 44 فقط لـ O(2ⁿ) و 16 فقط لـ O(n!)." },
    { key: "1c", labelAr: "قرن (100 عام)", labelEn: "1 century", us: "3.1536 × 10¹⁵ μs", insight: "الخلاصة الصادمة: الانتظار 100 عام كامل يرفع O(2ⁿ) من 19 إلى 51 فقط (+32)، و O(n!) من 9 إلى 17 فقط (+8)! الخوارزمية تهزم العتاد دائماً." }
  ];

  const CLRS_ROWS = [
    { fn: "lg n", color: "#2dd4bf", vals: ["2^(10⁶)", "2^(6×10⁷)", "2^(3.6×10⁹)", "2^(8.64×10¹⁰)", "2^(2.592×10¹²)", "2^(3.1536×10¹³)", "2^(3.1536×10¹⁵)"], scores: [100, 100, 100, 100, 100, 100, 100] },
    { fn: "√n", color: "#38bdf8", vals: ["10¹²", "3.6 × 10¹⁵", "1.296 × 10¹⁹", "7.46 × 10²¹", "6.72 × 10²⁴", "9.95 × 10²⁶", "9.95 × 10³⁰"], scores: [82, 85, 87, 89, 91, 92, 94] },
    { fn: "n", color: "#60a5fa", vals: ["10⁶", "6 × 10⁷", "3.6 × 10⁹", "8.64 × 10¹⁰", "2.592 × 10¹²", "3.1536 × 10¹³", "3.1536 × 10¹⁵"], scores: [66, 70, 73, 76, 79, 81, 84] },
    { fn: "n lg n", color: "#c084fc", vals: ["62,746", "2,801,417", "133,378,058", "2,755,147,513", "71,870,856,404", "797,633,893,349", "68,610,956,750,570"], scores: [54, 59, 63, 66, 69, 71, 75] },
    { fn: "n²", color: "#fbbf24", vals: ["1,000", "7,745", "60,000", "293,938", "1,609,968", "5,615,692", "56,156,922"], scores: [40, 44, 48, 52, 55, 58, 62] },
    { fn: "n³", color: "#fb923c", vals: ["100", "391", "1,532", "4,420", "13,736", "31,593", "146,645"], scores: [27, 30, 34, 37, 40, 43, 47] },
    { fn: "2ⁿ", color: "#f43f5e", wall: true, vals: ["19", "25", "31", "36", "41", "44", "51"], scores: [10, 11.5, 13, 14.5, 16, 17, 18.5] },
    { fn: "n!", color: "#e879f9", wall: true, vals: ["9", "11", "12", "13", "15", "16", "17"], scores: [5, 6, 6.5, 7, 8, 8.5, 9] }
  ];

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) للدالة <code class='ltr-inline'>f(n) = 3n² + 5n + 2</code> (الشريحة 7)، لماذا يُثبت الشاهد <span class='ltr-inline'>(c = 10, n₀ = 1)</span> أن <span class='ltr-inline'>f(n) = O(n²)</span> بينما يفشل <span class='ltr-inline'>c = 3</span>؟",
      options: [
        { key: "a", text: "لأن الثابت c يجب أن يكون مضاعفاً للعدد 10 دائماً في تعريف Big-O." },
        { key: "b", text: "لأنه لكل n ≥ 1 تكون 5n ≤ 5n² و 2 ≤ 2n² فيتحقق 3n² + 5n + 2 ≤ 10n²؛ أما c = 3 فيعطي 3n² + 5n + 2 > 3n² لكل n." },
        { key: "c", text: "لأن c = 3 ينتج حداً أدنى Ω(n³) فقط ولا يصلح لـ O(n²)." },
        { key: "d", text: "لأن n₀ = 1 لا تعمل مع كثير الحدود من الدرجة الثانية." }
      ],
      answer: "b",
      explainOk: "ممتاز! باستبدال الحدود الأدنى بـ n² عند n ≥ 1 نحصل على (3+5+2)n² = 10n². أما c = 3 فيترك الفائض الموجب 5n + 2 > 0 دائماً لكل n مهما كبرت!",
      explainNo: "قارن مباشرةً: عند c = 3 تصبح المتباينة 3n² + 5n + 2 ≤ 3n² أي 5n + 2 ≤ 0 وهو مستحيل لكل n > 0! بينما c = 10 يغطي جميع الحدود لكل n ≥ 1."
    },
    {
      id: "q2",
      prompt: "2) كيف تثبت طريقة الإحاطة في <span class='ltr-inline'>Algo3.pdf</span> الشريحة 16 أن <code class='ltr-inline'>log(n!) = O(n log n)</code>؟",
      options: [
        { key: "a", text: "بإحاطة كل عامل في n! بـ n فنحصل على n! ≤ nⁿ، ثم أخذ اللوغاريتم: log(n!) ≤ log(nⁿ) = n log n." },
        { key: "b", text: "بتعويض n! ≈ 2ⁿ ثم أخذ اللوغاريتم فنحصل على n فقط." },
        { key: "c", text: "بحذف جميع العوامل الزوجية من المضروب n!." },
        { key: "d", text: "بافتراض أن log(a · b) = log(a) · log(b)." }
      ],
      answer: "a",
      explainOk: "صحيح 100%! n! = 1·2·…·n ≤ n·n·…·n = nⁿ، ولأن دالة اللوغاريتم متزايدة فإن log(n!) ≤ log(nⁿ) = n log n ⇒ O(n log n).",
      explainNo: "تذكّر قاعدة الشريحة 16: استبدل كل حدّ في 1·2·…·n بالحد الأكبر n فينتج nⁿ، وبأخذ اللوغاريتم نحصل على log(nⁿ) = n log n."
    },
    {
      id: "q3",
      prompt: "3) بالرجوع إلى جدول الرموز الخمسة (<span class='ltr-inline'>Algo3.pdf</span> الشريحة 12)، أي رمز يقابل المقارنة الصارمة <code class='ltr-inline'>a &lt; b</code> (أبطأ بصرامة ولا يكون مطابقاً أبداً)؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>O (Big-O)</span>" },
        { key: "b", text: "<span class='ltr-inline'>Θ (Big-Theta)</span>" },
        { key: "c", text: "<span class='ltr-inline'>o (little-o)</span>" },
        { key: "d", text: "<span class='ltr-inline'>ω (little-omega)</span>" }
      ],
      answer: "c",
      explainOk: "أحسنت! little-o (o) يقابل (<) الصارمة: lim f(n)/g(n) = 0. مثل 2n = o(n²)، بينما 2n² ليس o(n²).",
      explainNo: "في جدول الشريحة 12: Big-O يقابل (≤)، Big-Omega يقابل (≥)، Big-Theta يقابل (=)، little-o يقابل (<)، و little-omega يقابل (>)."
    }
  ];

  const LAB_ITEMS = [
    {
      id: "stage3-docker-broken",
      title: "Demo A (جدار النمو الأسي 2ⁿ و n! تحت سقف 1.0s) + Demo B (فشل الشاهد c=2)",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage03_asymptotics/broken_demo.py",
      cmdLocal: "python3 lab/stage03_asymptotics/broken_demo.py",
      fileLabel: "tutor/lab/stage03_asymptotics/broken_demo.py"
    },
    {
      id: "stage3-docker-fixed",
      title: "Fibonacci التكراري O(n) عند n=1000 (<1ms) + إثبات شهود Algo3.pdf الـ6 حتى n=10,000",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage03_asymptotics/fixed_demo.py",
      cmdLocal: "python3 lab/stage03_asymptotics/fixed_demo.py",
      fileLabel: "tutor/lab/stage03_asymptotics/fixed_demo.py"
    }
  ];

  function buildMarkup() {
    return `
      <!-- Stage 3 Hero -->
      <section class="stage-hero" aria-labelledby="s3-title">
        <div>
          <span class="eyebrow-tag" dir="ltr">STAGE 3 OF 9 • ALGO3.PDF (SLIDES 1–16)</span>
          <h1 id="s3-title" class="hero-title">أنواع دوال الزمن والرموز التقاربية (<span class="ltr-inline">O, Ω, Θ, o, ω</span>)</h1>
          <p class="hero-lead">
            تنتقل هذه المرحلة من عدّ الخطوات الفعلي إلى اللغة الرياضية الرسمية لتحليل الخوارزميات: ترتيب معدلات النمو،
            جدول <span class="ltr-inline">CLRS Problem 1-1</span> الصادم، والإثبات الصارم للحدود العلوية والسفلية والمحكمة باستخدام الثوابت الشاهدة
            <code class="ltr-inline">(c, c₁, c₂, n₀)</code>.
          </p>
          <ul class="objectives-list">
            <li>إتقان تسلسل النمو الكامل وتفسير لماذا يهزم اختيار الخوارزمية سرعة العتاد في <code>CLRS Problem 1-1</code>.</li>
            <li>التفريق الرياضي بين <code>O (≤)</code> و<code>Ω (≥)</code> و<code>Θ (=)</code> و<code>o (&lt;)</code> و<code>ω (&gt;)</code>.</li>
            <li>بناء واختبار براهين الثوابت الشاهدة لكثيرات الحدود و<code>n² log n + n</code> و<code>n!</code> و<code>log(n!)</code>.</li>
          </ul>
        </div>
        <div class="hero-meta-grid">
          <div class="meta-tile">
            <span class="meta-tile-label">المرجع الأساسي</span>
            <span class="meta-tile-value" dir="ltr">Algo3.pdf (S1–S16)</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">الأمثلة المُبرهَنة</span>
            <span class="meta-tile-value">6 دوال تفاعلية</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">مقارنة الجدول</span>
            <span class="meta-tile-value">1 ثانية ← 1 قرن</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">شرط فتح المرحلة 4</span>
            <span class="meta-tile-value">2 / 3 في Micro-Check</span>
          </div>
        </div>
      </section>

      <!-- Growth Hierarchy Strip -->
      <section class="card" aria-labelledby="s3-hier-title">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <span class="eyebrow-tag" dir="ltr">ASYMPTOTIC GROWTH HIERARCHY</span>
            <h2 id="s3-hier-title" class="card-title">سلّم ترتيب دوال النمو (من الأسرع إلى الأبطأ)</h2>
          </div>
        </div>
        <div class="s3-hierarchy-strip" aria-label="Growth hierarchy from 1 to n^n">
          <span class="s3-rank-chip fast">1</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip fast">log n</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip mid">√n</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip mid">n</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip mid">n log n</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip poly">n²</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip poly">n³</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip exp">cⁿ</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip exp">n!</span><span class="s3-rank-sep">&lt;</span>
          <span class="s3-rank-chip exp">nⁿ</span>
        </div>
      </section>

      <!-- Source Figures 3.1 – 3.4 -->
      <section class="card" aria-labelledby="s3-figs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">SOURCE-CITED FIGURES • ALGO3.PDF SLIDES 3, 5, 8, 10 &amp; 12</span>
            <h2 id="s3-figs-title" class="card-title">الأشكال والجداول المرجعية الموثقة</h2>
            <p class="card-desc">إعادة بناء بصرية مطابقة لشرائح <strong>Mohamed Fathy</strong> مع مراجع متقاطعة من <span class="ltr-inline">CLRS 4th Ed.</span> وورقة <span class="ltr-inline">Knuth (1976)</span> و<span class="ltr-inline">MIT 6.006</span>.</p>
          </div>
        </div>

        <div class="figure-grid">
          <figure class="source-figure is-wide">
            <img src="assets/fig3_1_growth_curves.svg" alt="Figure 3.1: Time/Space Consumption vs Input Growth curves from Algo3.pdf Slide 3" width="940" height="470" />
            <figcaption><strong>شكل 3.1:</strong> منحنيات استهلاك الزمن/الذاكرة وتصنيف دوال النمو (<span class="ltr-inline">Algo3.pdf</span>، الشريحة 3). لاحظ الانفجار العمودي لـ <code>O(cⁿ)</code> و<code>O(n!)</code>.</figcaption>
          </figure>
          <figure class="source-figure is-wide">
            <img src="assets/fig3_2_clrs_problem_1_1.svg" alt="Figure 3.2: Exact CLRS Problem 1-1 table from Algo3.pdf Slide 3" width="960" height="410" />
            <figcaption><strong>شكل 3.2:</strong> الجدول الدقيق لمسألة <span class="ltr-inline">CLRS Problem 1-1</span> (<span class="ltr-inline">Algo3.pdf</span>، الشريحة 3) — أكبر حجم مدخل <code>n</code> قابل للحل في زمن <code>t</code> بالميكروثانية.</figcaption>
          </figure>
          <figure class="source-figure">
            <img src="assets/fig3_3_asymptotic_bounds.svg" alt="Figure 3.3: Big-O, Big-Omega, and Big-Theta crossing threshold n0 graphs from Algo3.pdf Slides 5, 8, 10" width="960" height="390" />
            <figcaption><strong>شكل 3.3:</strong> هندسة الحدود التقاربية الثلاثة ونقطة التقاطع <code>n₀</code> (<span class="ltr-inline">Algo3.pdf</span>، الشرائح 5 و8 و10). ما يحدث قبل <code>n₀</code> لا يغيّر الرتبة.</figcaption>
          </figure>
          <figure class="source-figure">
            <img src="assets/fig3_4_five_notations_table.svg" alt="Figure 3.4: Five Asymptotic Notations comparison table from Algo3.pdf Slide 12" width="920" height="370" />
            <figcaption><strong>شكل 3.4:</strong> جدول الرموز الخمسة (<span class="ltr-inline">Algo3.pdf</span>، الشريحة 12) ومقابلها في متباينات الأعداد الحقيقية مع الشروط الرسمية.</figcaption>
          </figure>
        </div>

        <div class="s3-refs-line">
          <strong>مصادر موثّقة (مُتحقّق منها):</strong>
          <a href="https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/" target="_blank" rel="noopener noreferrer" dir="ltr">CLRS 4th Ed. (Ch. 3 &amp; Problem 1-1, MIT Press)</a> •
          <a href="https://doi.org/10.1145/1008328.1008329" target="_blank" rel="noopener noreferrer" dir="ltr">Knuth (1976), "Big Omicron and big Omega and big Theta", SIGACT News 8(2):18–24</a>
          (<a href="https://dl.acm.org/journal/sigact" target="_blank" rel="noopener noreferrer" dir="ltr">ACM SIGACT</a>) •
          <a href="https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" target="_blank" rel="noopener noreferrer" dir="ltr">MIT 6.006 Spring 2020</a>
          <br />
          <strong>ملاحظة تدقيق رياضي (Slides 14 &amp; 16):</strong> في الشريحة 14 لم يُكتب حدّ <code>n₀</code> صراحةً — عند <code>n = 1</code> تكون <code>log₂(1) = 0</code> فتفشل المتباينة وتصح بدءاً من <strong><code>n₀ ≥ 2</code></strong>. وكذلك في الشريحة 16 تبدأ <code>1 ≤ log₂(n!)</code> عند <strong><code>n₀ ≥ 2</code></strong> (و <code>n₀ ≥ 3</code> للوغاريتم الطبيعي <code>ln</code>).
        </div>
      </section>

      <!-- Interactive Witness Proof Playground (c1, c2, n0) -->
      <section class="card" aria-labelledby="s3-play-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">INTERACTIVE WITNESS PROOF PLAYGROUND • (c₁, c₂, n₀) VERIFIER</span>
            <h2 id="s3-play-title" class="card-title">مختبر إثبات الثوابت الشاهدة (<code class="ltr-inline">c₁·g(n) ≤ f(n) ≤ c₂·g(n)</code>)</h2>
            <p class="card-desc">اختر أي دالة من شرائح <code>Algo3.pdf</code> الست، وحرّك منزلقات <code>c₁</code> و<code>c₂</code> و<code>n₀</code> لمشاهدة تحقق المتباينة بالأخضر أو اكتشاف أول مثال مضاد <span class="ltr-inline">(Counter-example)</span> بالأحمر فوراً.</p>
          </div>
          <span class="eyebrow-tag" id="s3-func-slide" dir="ltr">Algo3.pdf • Slides 6, 9, 11</span>
        </div>

        <div class="s3-playground-top">
          <div class="s2-field">
            <label for="s3-func-select">اختر الدالة المُراد إثبات حدّها (6 أمثلة من <code class="ltr-inline">Algo3.pdf</code>):</label>
            <select id="s3-func-select" class="s2-select">
              ${WITNESS_FUNCS.map((w) => `<option value="${w.id}">${w.label}</option>`).join("")}
            </select>
          </div>
          <div class="s2-field">
            <label>نوع الحد المطلوب التحقق منه:</label>
            <div class="s3-mode-group" role="group" aria-label="اختر نوع الحد">
              <button type="button" class="s3-mode-btn is-active" data-s3-mode="theta">Θ (Tight)</button>
              <button type="button" class="s3-mode-btn" data-s3-mode="bigO">O (Upper)</button>
              <button type="button" class="s3-mode-btn" data-s3-mode="omega">Ω (Lower)</button>
            </div>
          </div>
        </div>

        <div class="s3-playground-grid">
          <div class="s3-sliders-panel">
            <div class="s3-ineq-banner" id="s3-ineq-banner">1·n ≤ 2n + 3 ≤ 5·n  ∀ n ≥ 1</div>

            <div class="s3-slider-row" id="s3-c1-row">
              <div class="s3-slider-head">
                <label for="s3-c1-slider">الثابت السفلي <code class="ltr-inline">c₁</code> (لـ Ω و Θ)</label>
                <span class="n-value-badge" id="s3-c1-badge">c₁ = 1</span>
              </div>
              <input type="range" id="s3-c1-slider" min="0.5" max="6" step="0.5" value="1" />
            </div>

            <div class="s3-slider-row" id="s3-c2-row">
              <div class="s3-slider-head">
                <label for="s3-c2-slider">الثابت العلوي <code class="ltr-inline">c₂</code> (لـ O و Θ)</label>
                <span class="n-value-badge" id="s3-c2-badge">c₂ = 5</span>
              </div>
              <input type="range" id="s3-c2-slider" min="0.5" max="10" step="0.5" value="5" />
            </div>

            <div class="s3-slider-row">
              <div class="s3-slider-head">
                <label for="s3-n0-slider">نقطة البداية <code class="ltr-inline">n₀</code> (Threshold)</label>
                <span class="n-value-badge" id="s3-n0-badge">n₀ = 1</span>
              </div>
              <input type="range" id="s3-n0-slider" min="1" max="12" step="1" value="1" />
            </div>

            <div class="s3-preset-row">
              <button type="button" id="s3-preset-valid" class="btn btn-secondary btn-compact">✓ ثوابت المحاضرة الصحيحة</button>
              <button type="button" id="s3-preset-broken" class="btn btn-secondary btn-compact">✗ تجربة شاهد خاطئ</button>
            </div>

            <div class="s3-verdict-box is-valid" id="s3-verdict-box" aria-live="polite"></div>
          </div>

          <div class="s3-canvas-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:0.9rem;">الرسم البياني الحي للثوابت (<span class="ltr-inline" id="s3-scale-label">Linear Scale</span>)</strong>
              <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr" id="s3-bound-badge">Θ(n)</span>
            </div>
            <div class="s3-canvas-wrap">
              <canvas id="s3-witness-canvas" width="620" height="340" aria-label="Interactive asymptotic witness plot"></canvas>
            </div>
            <div class="s2-chart-legend" style="justify-content:center;">
              <span class="s2-legend-chip"><span class="s2-legend-dot" style="background:#f43f5e"></span>f(n)</span>
              <span class="s2-legend-chip"><span class="s2-legend-dot" style="background:#60a5fa"></span>c₂·g(n) (Upper)</span>
              <span class="s2-legend-chip"><span class="s2-legend-dot" style="background:#2dd4bf"></span>c₁·g(n) (Lower)</span>
              <span class="s2-legend-chip"><span class="s2-legend-dot" style="background:#22c55e"></span>n₀ Threshold</span>
            </div>
            <p class="s3-proof-note" id="s3-proof-note"></p>
          </div>
        </div>
      </section>

      <!-- CLRS Problem 1-1 Time-Budget Explorer -->
      <section class="card" aria-labelledby="s3-clrs-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">INTERACTIVE EXPLORER • CLRS PROBLEM 1-1</span>
            <h2 id="s3-clrs-title" class="card-title">مستكشف ميزانية الزمن (<span class="ltr-inline">1 Second → 1 Century</span>)</h2>
            <p class="card-desc">انقر على أي ميزانية زمنية لمقارنة أقصى حجم مدخل <code>n</code> تستطيع كل خوارزمية حله (بفرض أن العملية الواحدة تستغرق ميكروثانية واحدة <code>1 μs</code>).</p>
          </div>
          <span class="n-value-badge" id="s3-budget-us">10⁶ μs</span>
        </div>

        <div class="s3-budget-tabs" role="tablist" aria-label="اختر ميزانية الزمن">
          ${CLRS_BUDGETS.map((b, idx) => `
            <button type="button" class="s3-budget-btn ${idx === 0 ? "is-active" : ""}" data-s3-budget="${idx}" role="tab" aria-selected="${idx === 0 ? "true" : "false"}">
              <span>${b.labelAr}</span>
              <span class="en">${b.labelEn}</span>
            </button>
          `).join("")}
        </div>

        <div class="s3-clrs-grid" id="s3-clrs-grid"></div>
        <div class="s3-clrs-summary" id="s3-clrs-summary"></div>
      </section>

      <!-- Working vs. Failing Side-by-Side Comparison Card -->
      <section class="card" aria-labelledby="s3-contrast-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING CONTRAST</span>
            <h2 id="s3-contrast-title" class="card-title">إثبات سليم مقابل أخطاء مفاهيمية شائعة</h2>
            <p class="card-desc">تجنّب الفخّين الأكثر انتشاراً في اختبارات الخوارزميات ومقابلات المهندسين.</p>
          </div>
        </div>

        <div class="contrast-grid">
          <article class="contrast-card working">
            <span class="contrast-badge working">✓ إثبات سليم — Working</span>
            <h3 style="margin:0;font-size:1rem;">اختيار ثوابت تغطي كل الحدود + إحاطة <span class="ltr-inline">log(n!)</span></h3>
            <pre class="code-block">// 1) Tight bound for f(n) = 2n + 3  (Slide 11)
c1 = 1, c2 = 5, n0 = 1:
   1*n &lt;= 2n + 3 &lt;= 5*n   for ALL n &gt;= 1
   =&gt; f(n) = Θ(n)         // ✓ Holds for n = 1, 10, 10^9

// 2) Bounding method for log(n!)    (Slide 16)
n! = 1 * 2 * ... * n &lt;= n * n * ... * n = n^n
log(n!) &lt;= log(n^n) = n * log(n)
   =&gt; log(n!) = O(n log n) // ✓ Monotonicity of log!</pre>
            <p style="margin:0;font-size:0.88rem;color:var(--text-muted);">
              القاعدة الذهبية: عند إثبات <code>O(g)</code> لكثير حدود، اجعل <code>c</code> مساوياً أو أكبر من <strong>مجموع المعاملات المطلقة</strong> وتأكد من صحة المتباينة لجميع <code>n ≥ n₀</code>.
            </p>
          </article>

          <article class="contrast-card failing">
            <span class="contrast-badge failing">✗ أخطاء شائعة — Failing</span>
            <div class="mini-tabs" role="tablist" aria-label="اختر الخطأ الشائع">
              <button type="button" class="mini-tab is-active" data-s3-fail="c2">(1) اختيار c = 2 لـ 2n+3</button>
              <button type="button" class="mini-tab" data-s3-fail="worst">(2) خرافة Big-O = Worst Case</button>
            </div>
            <div id="s3-failing-body"></div>
          </article>
        </div>
      </section>

      <!-- Real Runtime Lab Command Bridge -->
      <section class="card" aria-labelledby="s3-runtime-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • STAGE03_ASYMPTOTICS</span>
            <h2 id="s3-runtime-title" class="card-title">جسر المختبر الحقيقي (<code class="ltr-inline">lab/stage03_asymptotics/</code>)</h2>
            <p class="card-desc">شغّل <code>broken_demo.py</code> لتعيش بنفسك لحظة اصطدام الخوارزميات الأسية بسقف <code>1.0s</code> وفشل الشاهد <code>c = 2</code>، ثم شغّل <code>fixed_demo.py</code> لرؤية فرق <code>O(n)</code> وإثبات الأمثلة الـ6.</p>
          </div>
        </div>

        <div class="lab-command-list">
          ${LAB_ITEMS.map((item) => `
            <div class="lab-cmd-item">
              <div class="lab-cmd-top">
                <label class="lab-check-label">
                  <input type="checkbox" data-s3-lab-id="${item.id}" />
                  <span>${item.title}</span>
                </label>
                <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">${item.fileLabel}</span>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdDocker}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s3-copy="${item.cmdDocker}">نسخ Docker</button>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdLocal}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-s3-copy="${item.cmdLocal}">نسخ Python</button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Stage 3 Micro-Check Gate -->
      <section class="card" aria-labelledby="s3-quiz-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • PASS ≥ 2 / 3 TO UNLOCK STAGE 4</span>
            <h2 id="s3-quiz-title" class="card-title">بوابة التحقق السريع للمرحلة 3</h2>
            <p class="card-desc">اجتز 2 من 3 أسئلة لفتح المرحلة الرابعة (<code class="ltr-inline">Algo4.pdf</code>: فرّق تسُد وتحليله) تلقائياً.</p>
          </div>
        </div>

        <div class="quiz-questions">
          ${MICRO_CHECK.map((q) => `
            <article class="quiz-card" data-s3-q="${q.id}">
              <h3 class="quiz-q-title">${q.prompt}</h3>
              <div class="quiz-options">
                ${q.options.map((opt) => `
                  <label class="quiz-option">
                    <input type="radio" name="s3_${q.id}" value="${opt.key}" />
                    <span>${opt.text}</span>
                  </label>
                `).join("")}
              </div>
              <div class="quiz-feedback" hidden></div>
            </article>
          `).join("")}
        </div>

        <div class="quiz-actions">
          <button type="button" id="s3-submit-quiz" class="btn btn-primary">تصحيح الإجابات</button>
          <button type="button" id="s3-go-stage4" class="btn btn-accent-outline" hidden>الانتقال إلى المرحلة 4 ←</button>
        </div>
        <div id="s3-quiz-result" class="quiz-result-banner" hidden aria-live="polite"></div>
      </section>
    `;
  }

  function renderStage3(container, app) {
    container.innerHTML = buildMarkup();

    /* ---------- Interactive Witness Proof Playground ---------- */
    let activeFuncId = WITNESS_FUNCS[0].id;
    let mode = WITNESS_FUNCS[0].defaultMode;
    let c1 = WITNESS_FUNCS[0].valid.c1;
    let c2 = WITNESS_FUNCS[0].valid.c2;
    let n0 = WITNESS_FUNCS[0].valid.n0;

    const funcSel = container.querySelector("#s3-func-select");
    const slideTag = container.querySelector("#s3-func-slide");
    const boundBadge = container.querySelector("#s3-bound-badge");
    const scaleLabel = container.querySelector("#s3-scale-label");
    const ineqBanner = container.querySelector("#s3-ineq-banner");
    const c1Row = container.querySelector("#s3-c1-row");
    const c2Row = container.querySelector("#s3-c2-row");
    const c1Slider = container.querySelector("#s3-c1-slider");
    const c2Slider = container.querySelector("#s3-c2-slider");
    const n0Slider = container.querySelector("#s3-n0-slider");
    const c1Badge = container.querySelector("#s3-c1-badge");
    const c2Badge = container.querySelector("#s3-c2-badge");
    const n0Badge = container.querySelector("#s3-n0-badge");
    const verdictBox = container.querySelector("#s3-verdict-box");
    const proofNote = container.querySelector("#s3-proof-note");
    const canvas = container.querySelector("#s3-witness-canvas");

    function getFunc() {
      return WITNESS_FUNCS.find((w) => w.id === activeFuncId) || WITNESS_FUNCS[0];
    }

    function evalScaled(wf, c, n) {
      if (wf.logSpace) return Math.log10(Math.max(1e-9, c)) + wf.g(n);
      return c * wf.g(n);
    }

    function checkWitness(wf) {
      const eps = 1e-9;
      for (let n = n0; n <= wf.nCheckMax; n++) {
        const fv = wf.f(n);
        if (mode === "theta" || mode === "omega") {
          const lo = evalScaled(wf, c1, n);
          if (lo > fv + eps) {
            return { ok: false, side: "lower", n, fv, lo, hi: evalScaled(wf, c2, n) };
          }
        }
        if (mode === "theta" || mode === "bigO") {
          const hi = evalScaled(wf, c2, n);
          if (fv > hi + eps) {
            return { ok: false, side: "upper", n, fv, lo: evalScaled(wf, c1, n), hi };
          }
        }
      }
      return { ok: true };
    }

    function fmtNum(v, isLog) {
      if (isLog) return `10^${v.toFixed(2)}`;
      if (Math.abs(v) >= 10000) return v.toLocaleString(undefined, { maximumFractionDigits: 1 });
      return Number.isInteger(v) ? String(v) : v.toFixed(2);
    }

    function drawPlot(wf, checkRes) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = 620;
      const cssH = 340;
      if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
      }
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const padL = 56, padR = 20, padT = 20, padB = 38;
      const plotW = cssW - padL - padR;
      const plotH = cssH - padT - padB;
      const maxN = Math.max(wf.nPlotMax, n0 + 6, checkRes && !checkRes.ok && checkRes.n <= 40 ? checkRes.n + 3 : 0);

      let maxY = 1;
      for (let n = 1; n <= maxN; n++) {
        maxY = Math.max(maxY, wf.f(n));
        if (mode === "theta" || mode === "bigO") maxY = Math.max(maxY, evalScaled(wf, c2, n));
        if (mode === "theta" || mode === "omega") maxY = Math.max(maxY, evalScaled(wf, c1, n));
      }
      maxY *= 1.08;
      const sx = (n) => padL + ((n - 1) / (maxN - 1)) * plotW;
      const sy = (v) => padT + plotH - (Math.max(0, v) / maxY) * plotH;

      // Background
      ctx.fillStyle = "#080e1a";
      ctx.fillRect(0, 0, cssW, cssH);

      // Grid lines
      ctx.strokeStyle = "#18253d";
      ctx.lineWidth = 1;
      ctx.font = "10.5px ui-monospace, Menlo, monospace";
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "right";
      for (let i = 0; i <= 4; i++) {
        const yVal = (maxY * i) / 4;
        const y = sy(yVal);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(cssW - padR, y);
        ctx.stroke();
        const label = wf.logSpace ? `1e${yVal.toFixed(0)}` : yVal >= 1000 ? `${(yVal / 1000).toFixed(1)}k` : yVal.toFixed(0);
        ctx.fillText(label, padL - 7, y + 3.5);
      }

      // Shaded valid / invalid region starting at n0
      const xN0 = sx(n0);
      ctx.fillStyle = checkRes.ok ? "rgba(34, 197, 94, 0.08)" : "rgba(244, 63, 94, 0.08)";
      ctx.fillRect(xN0, padT, cssW - padR - xN0, plotH);

      // Axes
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, cssH - padB);
      ctx.lineTo(cssW - padR, cssH - padB);
      ctx.stroke();

      // X ticks
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      const stepTick = Math.max(1, Math.round(maxN / 8));
      for (let n = 1; n <= maxN; n += stepTick) {
        ctx.fillText(String(n), sx(n), cssH - 18);
      }
      ctx.fillText("Input size (n)", padL + plotW / 2, cssH - 4);

      function strokeCurve(fn, color, width, dash) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const n = 1 + ((maxN - 1) * i) / 140;
          const x = sx(n);
          const y = sy(fn(n));
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (mode === "theta" || mode === "omega") {
        strokeCurve((n) => evalScaled(wf, c1, n), "#2dd4bf", 2.3, [6, 4]);
      }
      if (mode === "theta" || mode === "bigO") {
        strokeCurve((n) => evalScaled(wf, c2, n), "#60a5fa", 2.3, [6, 4]);
      }
      strokeCurve((n) => wf.f(n), "#f43f5e", 3.0, null);

      // n0 vertical threshold line
      ctx.save();
      ctx.strokeStyle = checkRes.ok ? "#22c55e" : "#f43f5e";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xN0, padT);
      ctx.lineTo(xN0, cssH - padB);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = checkRes.ok ? "#4ade80" : "#fb7185";
      ctx.font = "bold 11px ui-monospace, Menlo, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`n₀=${n0}`, Math.min(cssW - 60, xN0 + 6), padT + 14);

      // Counter-example marker if visible
      if (!checkRes.ok && checkRes.n <= maxN) {
        const bx = sx(checkRes.n);
        const by = sy(checkRes.fv);
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(bx, by, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff1f2";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#fecdd3";
        ctx.textAlign = bx > cssW - 140 ? "right" : "left";
        ctx.fillText(`BREAK @ n=${checkRes.n}`, bx + (bx > cssW - 140 ? -10 : 10), Math.max(padT + 26, by - 8));
      }
    }

    function syncSlidersConfig(wf) {
      c1Slider.min = wf.c1Min; c1Slider.max = wf.c1Max; c1Slider.step = wf.c1Step;
      c2Slider.min = wf.c2Min; c2Slider.max = wf.c2Max; c2Slider.step = wf.c2Step;
      n0Slider.min = wf.n0Min; n0Slider.max = wf.n0Max;
      c1Slider.value = c1;
      c2Slider.value = c2;
      n0Slider.value = n0;
    }

    function renderPlayground() {
      const wf = getFunc();
      slideTag.textContent = `Algo3.pdf • ${wf.slide}`;
      boundBadge.textContent = wf.boundLabel;
      scaleLabel.textContent = wf.logSpace ? "log₁₀ Scale (prevents 171! overflow)" : "Linear Scale";
      proofNote.textContent = wf.proofNote;

      c1Row.classList.toggle("is-dimmed", mode === "bigO");
      c2Row.classList.toggle("is-dimmed", mode === "omega");
      c1Badge.textContent = `c₁ = ${c1}`;
      c2Badge.textContent = `c₂ = ${c2}`;
      n0Badge.textContent = `n₀ = ${n0}`;

      container.querySelectorAll("[data-s3-mode]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.s3Mode === mode);
      });

      if (mode === "theta") {
        ineqBanner.textContent = `${c1}·(${wf.gText})  ≤  ${wf.fText}  ≤  ${c2}·(${wf.gText})   ∀ n ≥ ${n0}`;
      } else if (mode === "bigO") {
        ineqBanner.textContent = `0  ≤  ${wf.fText}  ≤  ${c2}·(${wf.gText})   ∀ n ≥ ${n0}`;
      } else {
        ineqBanner.textContent = `0  ≤  ${c1}·(${wf.gText})  ≤  ${wf.fText}   ∀ n ≥ ${n0}`;
      }

      const res = checkWitness(wf);
      if (res.ok) {
        verdictBox.className = "s3-verdict-box is-valid";
        verdictBox.innerHTML = `
          <div class="s3-verdict-title">✓ الشاهد صحيح (Verified for n ∈ [${n0}, ${wf.nCheckMax.toLocaleString()}])</div>
          <div>تتحقق المتباينة بالكامل لكل قيم <code>n ≥ ${n0}</code>!
          ${mode === "theta" ? `<strong>⇒ ${wf.fText} = Θ(${wf.gText})</strong>` : mode === "bigO" ? `<strong>⇒ ${wf.fText} = O(${wf.gText})</strong>` : `<strong>⇒ ${wf.fText} = Ω(${wf.gText})</strong>`}
          </div>
        `;
      } else {
        const which = res.side === "upper"
          ? `فشل الحد العلوي: f(${res.n}) = ${fmtNum(res.fv, wf.logSpace)} > c₂·g(${res.n}) = ${fmtNum(res.hi, wf.logSpace)}`
          : `فشل الحد السفلي: c₁·g(${res.n}) = ${fmtNum(res.lo, wf.logSpace)} > f(${res.n}) = ${fmtNum(res.fv, wf.logSpace)}`;
        verdictBox.className = "s3-verdict-box is-invalid";
        verdictBox.innerHTML = `
          <div class="s3-verdict-title">✗ الشاهد خاطئ — تم رصد مثال مضاد عند n = ${res.n}</div>
          <div><span class="ltr-inline">${which}</span></div>
          <div style="margin-top:4px;font-size:0.82rem;color:var(--text-muted);">
            جرّب ${res.side === "upper" ? "زيادة c₂ أو رفع n₀" : "خفض c₁ أو رفع n₀"} — وإذا بقي أحمر عند كل الثوابت فالمقارنة نفسها مستحيلة تقاربياً!
          </div>
        `;
      }

      drawPlot(wf, res);
    }

    function applyPreset(kind) {
      const wf = getFunc();
      const p = kind === "broken" ? wf.broken : wf.valid;
      mode = p.mode;
      c1 = p.c1;
      c2 = p.c2;
      n0 = p.n0;
      syncSlidersConfig(wf);
      renderPlayground();
    }

    funcSel.addEventListener("change", () => {
      activeFuncId = funcSel.value;
      applyPreset("valid");
    });

    container.querySelectorAll("[data-s3-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.s3Mode;
        renderPlayground();
      });
    });

    c1Slider.addEventListener("input", () => { c1 = Number(c1Slider.value); renderPlayground(); });
    c2Slider.addEventListener("input", () => { c2 = Number(c2Slider.value); renderPlayground(); });
    n0Slider.addEventListener("input", () => { n0 = Number(n0Slider.value); renderPlayground(); });
    container.querySelector("#s3-preset-valid").addEventListener("click", () => applyPreset("valid"));
    container.querySelector("#s3-preset-broken").addEventListener("click", () => applyPreset("broken"));

    /* ---------- CLRS Problem 1-1 Time-Budget Explorer ---------- */
    const clrsGrid = container.querySelector("#s3-clrs-grid");
    const clrsSummary = container.querySelector("#s3-clrs-summary");
    const budgetUs = container.querySelector("#s3-budget-us");

    function renderClrsBudget(idx) {
      const b = CLRS_BUDGETS[idx] || CLRS_BUDGETS[0];
      budgetUs.textContent = b.us;
      container.querySelectorAll("[data-s3-budget]").forEach((btn) => {
        const active = Number(btn.dataset.s3Budget) === idx;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      clrsGrid.innerHTML = CLRS_ROWS.map((row) => `
        <div class="s3-clrs-row ${row.wall ? "is-wall" : ""}">
          <div class="s3-clrs-fn" style="color:${row.color}">${row.fn}</div>
          <div class="s3-bar-track" aria-hidden="true">
            <div class="s3-bar-fill" style="width:${row.scores[idx]}%;background:${row.color};"></div>
          </div>
          <div class="s3-clrs-val">${row.vals[idx]}</div>
        </div>
      `).join("");

      clrsSummary.innerHTML = `<strong>${b.labelAr} (<span class="ltr-inline">${b.labelEn}</span>):</strong> ${b.insight}`;
    }

    container.querySelectorAll("[data-s3-budget]").forEach((btn) => {
      btn.addEventListener("click", () => renderClrsBudget(Number(btn.dataset.s3Budget)));
    });

    /* ---------- Working vs. Failing Tabs ---------- */
    const failBody = container.querySelector("#s3-failing-body");
    const FAIL_CASES = {
      c2: {
        title: "تجربة c = 2 لإثبات 2n + 3 ≤ c·n",
        code: "Claim: 2n + 3 <= 2n   for some n >= n0\nSubtract 2n from both sides:\n   3 <= 0   // ✗ CONTRADICTION!\nAt n = 1:    5 > 2     (fails by +3)\nAt n = 1000: 2003 > 2000 (fails forever!)",
        desc: "الثابت c = 2 لا يغطي الحد الثابت (+3) أبداً مهما رفعت n₀! يجب اختيار c > 2 مثل c = 2.1 (n₀=30) أو c = 5 (n₀=1) كما في الشريحة 6."
      },
      worst: {
        title: "خرافة شائعة: Big-O ≠ Worst Case!",
        code: "// ✗ WRONG: \"Big-O always means worst-case runtime\"\n// ✓ RIGHT:\n//   Cases (Input):   Best Case | Average Case | Worst Case\n//   Bounds (Math):   O (≤)     | Θ (=)        | Ω (≥)\n\n// Example: Insertion Sort\n//   Best-case input:  O(n)  and  Θ(n)  and  Ω(n)\n//   Worst-case input: O(n²) and  Θ(n²) and  Ω(n²)",
        desc: "تصف Best / Worst / Average طبيعة المدخلات (Input Cases)، بينما تصف O و Ω و Θ الحدود الرياضية (Upper / Lower / Tight Bounds) لأي دالة زمنية سواء كانت أفضل أو أسوأ حالة!"
      }
    };

    function renderFailTab(key) {
      const item = FAIL_CASES[key] || FAIL_CASES.c2;
      container.querySelectorAll("[data-s3-fail]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.s3Fail === key);
      });
      failBody.innerHTML = `
        <h3 style="margin:0;font-size:1rem;">${item.title}</h3>
        <pre class="code-block">${item.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        <p style="margin:0;font-size:0.88rem;color:var(--text-muted);">${item.desc}</p>
      `;
    }

    container.querySelectorAll("[data-s3-fail]").forEach((b) => {
      b.addEventListener("click", () => renderFailTab(b.dataset.s3Fail));
    });

    /* ---------- Lab Commands & Copy ---------- */
    container.querySelectorAll("[data-s3-copy]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.s3Copy));
    });

    const initialState = app.getState();
    container.querySelectorAll("[data-s3-lab-id]").forEach((cb) => {
      const id = cb.dataset.s3LabId;
      cb.checked = Boolean(initialState.labChecklist && initialState.labChecklist[id]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        app.updateState({ labChecklist: { ...latest.labChecklist, [id]: cb.checked } });
      });
    });

    /* ---------- Micro-Check Gate (Unlocks Stage 4) ---------- */
    const submitBtn = container.querySelector("#s3-submit-quiz");
    const goStage4Btn = container.querySelector("#s3-go-stage4");
    const resultBanner = container.querySelector("#s3-quiz-result");

    function showPass(score) {
      resultBanner.hidden = false;
      resultBanner.className = "quiz-result-banner passed";
      resultBanner.innerHTML = `<span><strong>🎉 أحسنت! نتيجتك ${score} / 3</strong> — اجتزت بوابة التحقق وتم فتح المرحلة 4 (فرّق تسُد) تلقائياً!</span>`;
      goStage4Btn.hidden = false;
    }

    if (initialState.completedMicroChecks && initialState.completedMicroChecks["stage-3"]) {
      showPass(initialState.stageScores["stage-3"] ?? 3);
    }

    goStage4Btn.addEventListener("click", () => app.navigateTo("stage-4"));

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      MICRO_CHECK.forEach((q) => {
        const card = container.querySelector(`[data-s3-q="${q.id}"]`);
        const checked = container.querySelector(`input[name="s3_${q.id}"]:checked`);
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
      app.completeMicroCheck("stage-3", score, passed);

      if (passed) {
        showPass(score);
      } else {
        resultBanner.hidden = false;
        resultBanner.className = "quiz-result-banner failed";
        resultBanner.innerHTML = `<span><strong>نتيجتك ${score} / 3</strong> — تحتاج إلى 2/3 على الأقل لفتح المرحلة 4. راجع الملاحظات ثم أعد المحاولة.</span>`;
      }
    });

    /* Initialize Defaults */
    applyPreset("valid");
    renderClrsBudget(0);
    renderFailTab("c2");
  }

  window.LabApp.registerStage("stage-3", {
    title: "أنواع دوال الزمن والرموز التقاربية",
    render: renderStage3
  });
})();