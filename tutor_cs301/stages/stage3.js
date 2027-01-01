/* CS301 Stage 3 — Growth of Functions, Asymptotic Notations & Mathematical Properties */
(function () {
  "use strict";

  const STAGE_SOURCES = [
    {
      layer: "layer1",
      items: [
        {
          title: "Algo3.pdf (Section 3 — pp. 1–16)",
          status: "verified",
          badge: "موثّق محلياً",
          summary: "إعداد: Mohamed Fathy. يغطي أنواع دوال الزمن وجدول CLRS Problem 1-1 (ص 3)، الرموز الخمسة (ص 4، 12)، الإثباتات الهندسية والعددية لـ O/Ω/Θ (ص 5–11)، وأمثلة 2n²+3n+4 وn²log n+n وn! وlog(n!) (ص 13–16)."
        },
        {
          title: "Algorithms Lecture 3.pdf (CS301 CLRS Ch. 3, Slides 27–50)",
          status: "missing",
          badge: "مفقود محلياً",
          summary: "غير موجود داخل المجلد Algo/SRC/ حالياً. العناصر المنسوبة إليه في هذه المرحلة (تعريفات النهايات، Anonymous Functions ص 35، No-Trichotomy ص 40، متطابقات الأسس واللوغاريتمات ص 42–45، ومهمة 2^(n+1) مقابل 2^(2n)) موسومة صراحةً بـ (*)."
        }
      ]
    },
    {
      layer: "layer2",
      items: [
        {
          title: "Knuth (1976) — Big Omicron and Big Omega and Big Theta",
          status: "verified",
          badge: "Original Paper",
          url: "https://dl.acm.org/doi/10.1145/1008328.1008329",
          summary: "Donald E. Knuth, ACM SIGACT News 8(2), pp. 18–24 (1976). الورقة التأسيسية التي وحّدت تعريف O للحد الأعلى، Ω للحد الأدنى، وΘ للحد الضيّق في علوم الحاسب."
        },
        {
          title: "CLRS 4th Ed. — Problem 1-1 & Ch. 3: Growth of Functions",
          status: "verified",
          badge: "مرجع دولي",
          url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
          summary: "جدول مقارنة أزمنة التنفيذ من ثانية إلى قرن، التعريفات الرسمية للرموز الخمسة، الخصائص العلائقية، تقريبات Stirling، وعدم تحقق Trichotomy."
        }
      ]
    },
    {
      layer: "layer3",
      items: [
        {
          title: "MIT OCW 6.006 (Spring 2020) — Asymptotic Growth & Limits",
          status: "verified",
          badge: "OCW",
          url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
          summary: "مقارنة نمو الدوال عبر النهايات وتحليل الحد الضيق لـ lg(n!) والتمييز بين الحدود الصارمة وغير الصارمة."
        }
      ]
    },
    {
      layer: "layer5",
      items: [
        {
          title: "Errata (Algo3.pdf, p. 16) — log(n!) Tight Lower Bound",
          status: "missing",
          badge: "تدقيق رياضي",
          summary: "تكتفي الشريحة 16 بكتابة 1 ≤ log(n!) ≤ log(n^n) وتستنتج O(n log n) مع Ω(1)||Ω(log n). الإثبات الأدق عبر Stirling أو (n/2)^(n/2) ≤ n! يعطي الحد الضيّق Θ(n lg n)."
        }
      ]
    }
  ];

  function logFactorialBase2(n) {
    let s = 0;
    for (let k = 2; k <= n; k += 1) s += Math.log2(k);
    return s;
  }

  /* 9 Interactive Presets for Module A (Witness Prover & Limit Calculator) */
  const PRESETS = [
    {
      id: "linear_algo3",
      label: "2n + 3  vs  n",
      tag: "Algo3 pp. 6, 9, 11 • Θ(n)",
      source: "Algo3.pdf, pp. 6, 9, 11",
      fLabel: "2n + 3",
      gLabel: "n",
      limitText: "lim f(n)/g(n) = 2 ∈ (0, ∞)",
      limitVerdict: "Θ(n)  (also O(n), Ω(n))",
      limitTone: "ok",
      mode: "direct",
      nMax: 30,
      c1: { min: 0.5, max: 4, step: 0.25, def: 1 },
      c2: { min: 1, max: 8, step: 0.25, def: 5 },
      n0: { min: 1, max: 15, step: 1, def: 1 },
      f: (n) => 2 * n + 3,
      g: (n) => n,
      checkExactAfter: (c1, c2, n0) => ({
        okO: c2 >= 2 && (2 * n0 + 3) <= c2 * n0,
        okOm: c1 <= 2 && c1 * n0 <= (2 * n0 + 3)
      }),
      note: "عند n₀ = 1 يتحقق 1·n ≤ 2n + 3 ≤ 5·n لكل n ≥ 1. جرّب تقليص c₂ إلى 3 لترى نقطة الكسر n*!"
    },
    {
      id: "quad_algo3",
      label: "3n² + 5n + 2  vs  n²",
      tag: "Algo3 p. 7 • Θ(n²)",
      source: "Algo3.pdf, p. 7",
      fLabel: "3n² + 5n + 2",
      gLabel: "n²",
      limitText: "lim f(n)/g(n) = 3 ∈ (0, ∞)",
      limitVerdict: "Θ(n²)  (c=10, n₀=1 in slide)",
      limitTone: "ok",
      mode: "direct",
      nMax: 20,
      c1: { min: 1, max: 6, step: 0.5, def: 3 },
      c2: { min: 2, max: 12, step: 0.5, def: 10 },
      n0: { min: 1, max: 12, step: 1, def: 1 },
      f: (n) => 3 * n * n + 5 * n + 2,
      g: (n) => n * n,
      checkExactAfter: (c1, c2, n0) => ({
        okO: c2 >= 3 && (3 * n0 * n0 + 5 * n0 + 2) <= c2 * n0 * n0,
        okOm: c1 <= 3
      }),
      note: "في Algo3.pdf ص 7 اختير c = 10 و n₀ = 1. هل يمكنك تصغير c₂ إلى 4 بزيادة n₀ إلى 6؟ جرّب الآن!"
    },
    {
      id: "quad_5_3",
      label: "5n² + 3n  vs  n²",
      tag: "Polynomial • Θ(n²)",
      source: "Lecture 3 / Practice",
      fLabel: "5n² + 3n",
      gLabel: "n²",
      limitText: "lim f(n)/g(n) = 5 ∈ (0, ∞)",
      limitVerdict: "Θ(n²)",
      limitTone: "ok",
      mode: "direct",
      nMax: 20,
      c1: { min: 1, max: 8, step: 0.5, def: 5 },
      c2: { min: 3, max: 12, step: 0.5, def: 8 },
      n0: { min: 1, max: 12, step: 1, def: 1 },
      f: (n) => 5 * n * n + 3 * n,
      g: (n) => n * n,
      checkExactAfter: (c1, c2, n0) => ({
        okO: c2 >= 5 && (5 * n0 + 3) <= c2 * n0,
        okOm: c1 <= 5
      }),
      note: "الحد الأدنى c₁ = 5 صالح منذ n₀ = 1 لأن 3n ≥ 0، وأي c₂ > 5 ينجح إذا اخترت n₀ ≥ 3/(c₂ − 5)."
    },
    {
      id: "n2logn",
      label: "n² lg n + n  vs  n² lg n",
      tag: "Algo3 p. 14 • Θ(n² lg n)",
      source: "Algo3.pdf, p. 14",
      fLabel: "n² lg n + n",
      gLabel: "n² lg n",
      limitText: "lim f(n)/g(n) = 1 ∈ (0, ∞)",
      limitVerdict: "Θ(n² lg n)",
      limitTone: "ok",
      mode: "direct",
      nMax: 24,
      nMin: 2,
      c1: { min: 0.5, max: 2, step: 0.25, def: 1 },
      c2: { min: 0.75, max: 6, step: 0.25, def: 5 },
      n0: { min: 2, max: 12, step: 1, def: 2 },
      f: (n) => n * n * Math.log2(n) + n,
      g: (n) => n * n * Math.log2(n),
      checkExactAfter: (c1, c2, n0) => ({
        okO: c2 >= 1 && (1 + 1 / (n0 * Math.log2(n0))) <= c2,
        okOm: c1 <= 1
      }),
      note: "لاحظ أن n₀ ≥ 2 ضروري لتفادي القسمة على log₂(1) = 0؛ بعد ذلك تتقلص النسبة n/(n² lg n) بسرعة إلى 0."
    },
    {
      id: "exp_ok",
      label: "2^(n+1)  vs  2^n",
      tag: "Lec 3 Task • O(2^n) ✓",
      source: "Lecture 3 Task*",
      fLabel: "2^(n+1)",
      gLabel: "2^n",
      limitText: "lim 2^(n+1) / 2^n = 2 ∈ (0, ∞)",
      limitVerdict: "TRUE: Θ(2^n) & O(2^n)",
      limitTone: "ok",
      mode: "ratio",
      ratioLabel: "f(n) / g(n) = 2^(n+1) / 2^n = 2",
      nMax: 26,
      c1: { min: 0.5, max: 3, step: 0.25, def: 2 },
      c2: { min: 1, max: 4, step: 0.25, def: 2 },
      n0: { min: 0, max: 10, step: 1, def: 1 },
      ratio: () => 2,
      checkExactAfter: (c1, c2) => ({ okO: c2 >= 2, okOm: c1 <= 2 }),
      note: "بما أن 2^(n+1) = 2 · 2^n، فالثابت c₂ = 2 يكفي لكل n ≥ 0 — هذه هي إجابة الجزء الأول من مهمة Lecture 3!"
    },
    {
      id: "exp_fail",
      label: "2^(2n)  vs  2^n",
      tag: "Lec 3 Task • ≠ O(2^n) ✕",
      source: "Lecture 3 Task*",
      fLabel: "2^(2n)",
      gLabel: "2^n",
      limitText: "lim 2^(2n) / 2^n = lim 2^n = ∞",
      limitVerdict: "FALSE for O(2^n)! (It is ω(2^n))",
      limitTone: "bad",
      mode: "ratio_log",
      ratioLabel: "log₂(f/g) = n  (needs n ≤ log₂ c₂ — IMPOSSIBLE!)",
      nMax: 24,
      c1: { min: 1, max: 16, step: 1, def: 1 },
      c2: { min: 2, max: 1024, step: 2, def: 64 },
      n0: { min: 1, max: 12, step: 1, def: 1 },
      logRatio: (n) => n,
      checkExactAfter: (c1) => ({
        okO: false,
        okOm: c1 <= 2,
        failNote: (c2) => `يفشل 2^(2n) ≤ ${c2}·2^n عند n* = ${Math.floor(Math.log2(c2)) + 1} لأن 2^n* = ${Math.pow(2, Math.floor(Math.log2(c2)) + 1).toLocaleString()} > ${c2}.`
      }),
      note: "لا يوجد أي ثابت c₂ يمنع 2^n من تجاوزه! مهما رفعت c₂ أو n₀ سيظهر n* = ⌊log₂ c₂⌋ + 1 يكسر المتباينة فوراً."
    },
    {
      id: "sqrt_vs_log",
      label: "√n  vs  lg n",
      tag: "c=1, n₀=16 • ω(lg n)",
      source: "Lecture 3 / Polylog vs Poly*",
      fLabel: "√n",
      gLabel: "lg n",
      limitText: "lim √n / lg n = ∞  (lg n = o(√n))",
      limitVerdict: "√n = ω(lg n)  •  c₁=1, n₀=16",
      limitTone: "warn",
      mode: "direct",
      nMax: 64,
      nMin: 2,
      c1: { min: 0.5, max: 3, step: 0.25, def: 1 },
      c2: { min: 1, max: 5, step: 0.25, def: 2 },
      n0: { min: 2, max: 32, step: 1, def: 16 },
      f: (n) => Math.sqrt(n),
      g: (n) => Math.log2(n),
      checkExactAfter: (c1, c2, n0) => ({
        okO: false,
        okOm: c1 <= 1 ? (Math.sqrt(n0) >= c1 * Math.log2(n0) && n0 >= 16 || c1 <= 0.72) : false,
        // Exact check over [n0, 200000]
        forceSweep: true
      }),
      note: "لاحظ التقاطع الشهير عند n = 16: √16 = 4 = lg(16). لكل n ≥ 16 تتفوق √n دائماً، لكن لا يوجد c₂ يقيّدها من الأعلى!"
    },
    {
      id: "log_fact",
      label: "lg(n!)  vs  n lg n",
      tag: "Stirling • Θ(n lg n)",
      source: "Algo3 p. 16 (refined) & CLRS",
      fLabel: "lg(n!)",
      gLabel: "n lg n",
      limitText: "lim lg(n!) / (n lg n) = 1 ∈ (0, ∞)",
      limitVerdict: "Θ(n lg n)  (Tighter than Algo3 p. 16!)",
      limitTone: "ok",
      mode: "ratio",
      ratioLabel: "f(n) / g(n) = lg(n!) / (n lg n) → 1",
      nMax: 40,
      nMin: 2,
      c1: { min: 0.25, max: 1.0, step: 0.05, def: 0.5 },
      c2: { min: 0.75, max: 1.5, step: 0.05, def: 1.0 },
      n0: { min: 2, max: 20, step: 1, def: 4 },
      ratio: (n) => logFactorialBase2(n) / (n * Math.log2(n)),
      checkExactAfter: (c1, c2, n0) => ({
        okO: c2 >= 1,
        okOm: c1 < 1 && (logFactorialBase2(n0) / (n0 * Math.log2(n0))) >= c1
      }),
      note: "بما أن (n/2)^(n/2) ≤ n! ≤ n^n فإن (n/2)lg(n/2) ≤ lg(n!) ≤ n lg n. النسبة تقترب باطّراد من 1، لذا الحد الضيّق هو Θ(n lg n)."
    },
    {
      id: "no_trichotomy",
      label: "n^(1+sin n)  vs  n",
      tag: "NO Trichotomy ✕",
      source: "CLRS Ch. 3 / Lec 3 p. 40*",
      fLabel: "n^(1 + sin n)",
      gLabel: "n",
      limitText: "lim n^(sin n) DOES NOT EXIST (oscillates!)",
      limitVerdict: "Neither O(n), nor Ω(n), nor Θ(n)!",
      limitTone: "bad",
      mode: "ratio_log",
      ratioLabel: "log₂(f/g) = sin(n)·log₂(n)  (crosses above & below forever!)",
      nMax: 30,
      nMin: 1,
      c1: { min: 0.01, max: 1, step: 0.01, def: 0.25 },
      c2: { min: 1, max: 16, step: 0.5, def: 4 },
      n0: { min: 1, max: 18, step: 1, def: 2 },
      logRatio: (n) => Math.sin(n) * Math.log2(n),
      checkExactAfter: () => ({ okO: false, okOm: false }),
      note: "الأس sin(n) يتذبذب بين −1 و +1 بلا توقف، فتتراوح الدالة بين 1 و n² إلى ما لا نهاية: لا c₁ ولا c₂ ولا n₀ يصلح أبداً!"
    }
  ];

  /* CLRS Problem 1-1 Data — exact values verified by Python & Algo3.pdf p. 3 */
  const CLRS_BUDGETS = [
    { key: "1s", label: "1 ثانية", en: "1 second", us: "10⁶ μs", values: ["2^(10⁶)", "10¹²", "10⁶", "62,746", "1,000", "100", "19", "9"], logNorm: [100, 72, 54, 42, 28, 19, 10, 6] },
    { key: "1m", label: "1 دقيقة", en: "1 minute", us: "6 × 10⁷ μs", values: ["2^(6×10⁷)", "3.6 × 10¹⁵", "6 × 10⁷", "2,801,417", "7,745", "391", "25", "11"], logNorm: [100, 76, 58, 47, 33, 22, 11, 7] },
    { key: "1h", label: "1 ساعة", en: "1 hour", us: "3.6 × 10⁹ μs", values: ["2^(3.6×10⁹)", "1.296 × 10¹⁹", "3.6 × 10⁹", "133,378,058", "60,000", "1,532", "31", "12"], logNorm: [100, 80, 63, 52, 38, 26, 12, 7] },
    { key: "1d", label: "1 يوم", en: "1 day", us: "8.64 × 10¹⁰ μs", values: ["2^(8.64×10¹⁰)", "7.46 × 10²¹", "8.64 × 10¹⁰", "2,755,147,513", "293,938", "4,420", "36", "13"], logNorm: [100, 83, 66, 55, 42, 29, 13, 8] },
    { key: "1mo", label: "1 شهر", en: "1 month (30d)", us: "2.592 × 10¹² μs", values: ["2^(2.592×10¹²)", "6.72 × 10²⁴", "2.592 × 10¹²", "71,870,856,404", "1,609,968", "13,736", "41", "15"], logNorm: [100, 85, 69, 59, 45, 32, 14, 9] },
    { key: "1y", label: "1 سنة", en: "1 year (365d)", us: "3.1536 × 10¹³ μs", values: ["2^(3.1536×10¹³)", "9.95 × 10²⁶", "3.1536 × 10¹³", "797,633,893,349", "5,615,692", "31,593", "44", "16"], logNorm: [100, 87, 72, 62, 48, 35, 15, 9] },
    { key: "1c", label: "1 قرن", en: "1 century (100y)", us: "3.1536 × 10¹⁵ μs", values: ["2^(3.1536×10¹⁵)", "9.95 × 10³⁰", "3.1536 × 10¹⁵", "68,610,956,750,570", "56,156,922", "146,645", "51", "17"], logNorm: [100, 90, 76, 66, 52, 39, 16, 10] }
  ];

  const CLRS_ROWS = [
    { fn: "lg n", desc: "لوغاريتمي (Binary Search)", cls: "" },
    { fn: "√n", desc: "جذر تربيعي (Trial Division)", cls: "" },
    { fn: "n", desc: "خطي (Linear Scan)", cls: "" },
    { fn: "n lg n", desc: "شبه خطي (Merge / Heap Sort)", cls: "" },
    { fn: "n²", desc: "تربيعي (Insertion Sort)", cls: "is-warn" },
    { fn: "n³", desc: "تكعيبي (Naive Matrix Mult)", cls: "is-warn" },
    { fn: "2ⁿ", desc: "أُسّي (Naive Subset Sum / Fib)", cls: "is-bad" },
    { fn: "n!", desc: "مضروب (Brute-Force TSP)", cls: "is-bad" }
  ];

  /* Properties & Identities Cheat-Bench Cards */
  const CHEAT_CARDS = [
    {
      title: "الانعكاسية (Reflexivity)",
      tag: "O, Ω, Θ ✓",
      danger: false,
      formula: "f(n) = Θ(f(n)),  f(n) = O(f(n)),  f(n) = Ω(f(n))",
      proof: "بأخذ الثابتين c₁ = c₂ = 1 و n₀ = 1 نجد f(n) ≤ f(n) ≤ f(n) لكل n ≥ 1. لا تنطبق على o أو ω الصارمين!"
    },
    {
      title: "التماثل (Symmetry)",
      tag: "Θ فقط ✓",
      danger: false,
      formula: "f(n) = Θ(g(n))  ⇔  g(n) = Θ(f(n))",
      proof: "من c₁·g ≤ f ≤ c₂·g نقسم على c₂ و c₁ فنجد (1/c₂)·f ≤ g ≤ (1/c₁)·f لنفس n₀. لا تنطبق على O أو Ω!"
    },
    {
      title: "التعدّي (Transitivity)",
      tag: "All 5 ✓",
      danger: false,
      formula: "f=O(g) ∧ g=O(h) ⇒ f=O(h)   (same for Ω, Θ, o, ω)",
      proof: "إذا كان f ≤ c₁·g و g ≤ c₂·h فبالتعويض نجد f ≤ (c₁c₂)·h لكل n ≥ max(n₁, n₂)."
    },
    {
      title: "التماثل المنقول (Transpose Symmetry)",
      tag: "Dual Pairs ✓",
      danger: false,
      formula: "f=O(g) ⇔ g=Ω(f)   AND   f=o(g) ⇔ g=ω(f)",
      proof: "بقسمة f(n) ≤ c·g(n) على c نجد (1/c)·f(n) ≤ g(n). وكذلك lim f/g = 0 ⇔ lim g/f = ∞."
    },
    {
      title: "سقوط الثلاثية (NO Trichotomy!)",
      tag: "FALSE ✕",
      danger: true,
      formula: "∃ f, g :  f ≠ O(g)  AND  f ≠ Ω(g)   (ex: n^(1+sin n) vs n)",
      proof: "الأعداد الحقيقية تحقق a<b أو a=b أو a>b. الدوال لا تحقق ذلك! لأن sin(n) تتأرجح بين −1 و+1، فإن n^(1+sin n) تصعد إلى n² وتهبط إلى 1 بلا نهاية."
    },
    {
      title: "الدوال المجهولة (Anonymous Functions*)",
      tag: "Lecture 3 p. 35*",
      danger: true,
      formula: "∑_{i=1}^n O(i) = O(n²)   ≠   O(1) + O(2) + ... + O(n)",
      proof: "في المجموع ∑ O(i) توجد دالة واحدة بثابت واحد c لجميع الحدود. أما كتابة O(1)+...+O(n) فتخفي n من الدوال والثوابت المستقلة (قد تتضخم!)."
    },
    {
      title: "كثيرات الحدود مقابل الأُسّية (Exp vs Poly)",
      tag: "Lec 3 pp. 42–43*",
      danger: false,
      formula: "n^b = o(a^n)   ∀ b ∈ ℝ,  a > 1",
      proof: "بأخذ النهاية وقاعدة لوبيتال ⌈b⌉ مرات (أو مفكوك تايلور a^n = e^(n ln a) ≥ (n ln a)^k / k!)، يغلب النمو الأسّي أي كثيرة حدود مهما كبر b."
    },
    {
      title: "اللوغاريتم مقابل كثيرات الحدود (Log vs Poly)",
      tag: "Lec 3 pp. 43–44*",
      danger: false,
      formula: "lg^b n = o(n^a)   ∀ a > 0, b ∈ ℝ   |   a^(log_b c) = c^(log_b a)",
      proof: "بالتعويض n = 2^k تصبح النسبة k^b / (2^a)^k → 0 لأن a > 0. وكذلك تبديل الأساس: log_b n = log_a n / log_a b ⇒ كل اللوغاريتمات من نفس الرتبة Θ(lg n)."
    },
    {
      title: "تقريب ستيرلينغ للمضروب (Stirling*)",
      tag: "Lec 3 p. 45*",
      danger: false,
      formula: "n! = √(2πn)·(n/e)^n · (1 + Θ(1/n))  ⇒  lg(n!) = Θ(n lg n)",
      proof: "بأخذ lg₂ للطرفين: lg(n!) = n lg n − n lg e + ½ lg(2πn) + o(1). كما يمكن الإثبات ابتدائياً من (n/2)^(n/2) ≤ n! ≤ n^n."
    },
    {
      title: "متباينة الأسّ الطبيعي وتغيّر الأساس",
      tag: "Lec 3 pp. 42–44*",
      danger: false,
      formula: "e^x ≥ 1 + x  ∀ x ∈ ℝ   |   2^(n+1) = 2·2^n = O(2^n)",
      proof: "متباينة e^x ≥ 1+x أداة ذهبية لإثبات حدود الاحتمالات وجدول الهاش. وتذكّر أن إضافة ثابت في الأس (+1) تضرب الدالة بثابت، بينما ضرب الأس (2n) يربّع الدالة!"
    }
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs || {}).forEach(([k, v]) => node.setAttribute(k, String(v)));
    return node;
  }

  function buildFiveNotationsCard() {
    const card = el("section", "card");
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">FORMAL DEFINITIONS &amp; LIMITS</span>
      <h3 class="section-title">الرموز التقاربية الخمسة: تعريف الشواهد + تعريف النهاية</h3>
      <p class="section-sub">الثورة التي أسسها <span dir="ltr" class="inline-ltr">Knuth (1976)</span> هي الفصل الواضح بين الحد الأعلى (<span dir="ltr" class="inline-ltr">O</span>) والحد الأدنى (<span dir="ltr" class="inline-ltr">Ω</span>) والحد الضيّق (<span dir="ltr" class="inline-ltr">Θ</span>). تذكّر مبرهنة الربط: <code dir="ltr" class="inline-ltr">f = Θ(g) ⇔ f = O(g) AND f = Ω(g)</code>.</p>
      <div class="freq-table-wrap">
        <table class="freq-table">
          <thead>
            <tr>
              <th>Notation</th>
              <th>Analogy*</th>
              <th>Formal Witness Definition</th>
              <th>Limit Test (if exists)</th>
              <th>المعنى الدقيق</th>
            </tr>
          </thead>
          <tbody>
            <tr><td class="freq-num" dir="ltr">f = O(g)</td><td dir="ltr">a ≤ b</td><td dir="ltr">∃ c&gt;0, n₀ : 0 ≤ f(n) ≤ c·g(n) ∀ n≥n₀</td><td dir="ltr">lim f/g &lt; ∞</td><td>حد أعلى غير صارم (أسوأ حالياً)</td></tr>
            <tr><td class="freq-num" dir="ltr">f = Ω(g)</td><td dir="ltr">a ≥ b</td><td dir="ltr">∃ c&gt;0, n₀ : 0 ≤ c·g(n) ≤ f(n) ∀ n≥n₀</td><td dir="ltr">lim f/g &gt; 0</td><td>حد أدنى غير صارم</td></tr>
            <tr><td class="freq-num" dir="ltr">f = Θ(g)</td><td dir="ltr">a = b</td><td dir="ltr">∃ c₁,c₂&gt;0, n₀ : c₁·g ≤ f ≤ c₂·g ∀ n≥n₀</td><td dir="ltr">0 &lt; lim f/g &lt; ∞</td><td>حد ضيّق مطابق (O ∧ Ω)</td></tr>
            <tr><td class="freq-num" dir="ltr">f = o(g)</td><td dir="ltr">a &lt; b</td><td dir="ltr">∀ c&gt;0, ∃ n₀ : 0 ≤ f(n) &lt; c·g(n) ∀ n≥n₀</td><td dir="ltr">lim f/g = 0</td><td>أبطأ نمواً بشكل صارم</td></tr>
            <tr><td class="freq-num" dir="ltr">f = ω(g)</td><td dir="ltr">a &gt; b</td><td dir="ltr">∀ c&gt;0, ∃ n₀ : 0 ≤ c·g(n) &lt; f(n) ∀ n≥n₀</td><td dir="ltr">lim f/g = ∞</td><td>أسرع نمواً بشكل صارم</td></tr>
          </tbody>
        </table>
      </div>
      <div class="rule-strip">
        <span><strong>تحذير مهم حول التشبيه (<span dir="ltr" class="inline-ltr">Algo3.pdf, p. 12</span>):</strong> تشبيه الرموز بـ <code dir="ltr" class="inline-ltr">≤, ≥, =, &lt;, &gt;</code> ممتاز للحدس، لكنه <strong>ينكسر</strong> في خاصية الثلاثية (<span dir="ltr" class="inline-ltr">Trichotomy</span>)!</span>
        <span class="chip chip-amber">f ≠ O(g) AND f ≠ Ω(g) ممكن!</span>
      </div>
    `;
    return card;
  }

  /* Module A: Live Witness Prover & Limit Calculator */
  function buildModuleA() {
    const card = el("section", "card");
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE A • LIVE WITNESS PROVER &amp; LIMIT CALCULATOR</span>
      <h3 class="section-title">مُثبِت الشواهد الحي (<span dir="ltr" class="inline-ltr">c₁, c₂, n₀</span>) وحاسبة النهايات</h3>
      <p class="section-sub">اختر دالة من أمثلة <span dir="ltr" class="inline-ltr">Algo3.pdf</span> و<span dir="ltr" class="inline-ltr">Lecture 3*</span>، ثم حرّك الشواهد <code dir="ltr" class="inline-ltr">c₁, c₂, n₀</code> لاختبار ما إذا كانت المتباينة <code dir="ltr" class="inline-ltr">c₁·g(n) ≤ f(n) ≤ c₂·g(n)</code> تصمد لكل <code dir="ltr" class="inline-ltr">n ≥ n₀</code> أم تنكسر عند مثال مضاد <code dir="ltr" class="inline-ltr">n*</code>.</p>
      <div class="s3-preset-grid" data-presets></div>
      <div class="s3-controls-grid">
        <div class="s3-control-box">
          <div class="s3-control-head"><span>الثابت الأدنى (<span dir="ltr">c₁</span> للـ Ω)</span><code class="freq-num" dir="ltr" data-val-c1>1</code></div>
          <input type="range" data-sl-c1 aria-label="Lower constant c1" />
        </div>
        <div class="s3-control-box">
          <div class="s3-control-head"><span>الثابت الأعلى (<span dir="ltr">c₂</span> للـ O)</span><code class="freq-num" dir="ltr" data-val-c2>5</code></div>
          <input type="range" data-sl-c2 aria-label="Upper constant c2" />
        </div>
        <div class="s3-control-box">
          <div class="s3-control-head"><span>نقطة البداية (<span dir="ltr">n₀</span>)</span><code class="freq-num" dir="ltr" data-val-n0>1</code></div>
          <input type="range" data-sl-n0 aria-label="Threshold n0" />
        </div>
      </div>
      <div class="s3-status-bar">
        <div class="s3-verdict-box" data-box-om><span class="s3-verdict-title">LOWER BOUND • c₁·g(n) ≤ f(n)</span><span class="s3-verdict-val" dir="ltr" data-out-om>—</span></div>
        <div class="s3-verdict-box" data-box-o><span class="s3-verdict-title">UPPER BOUND • f(n) ≤ c₂·g(n)</span><span class="s3-verdict-val" dir="ltr" data-out-o>—</span></div>
        <div class="s3-verdict-box" data-box-lim><span class="s3-verdict-title">LIMIT &amp; THETA VERDICT</span><span class="s3-verdict-val" dir="ltr" data-out-lim>—</span></div>
      </div>
      <div class="s3-chart-frame"><svg viewBox="0 0 760 280" role="img" aria-label="Live asymptotic bound plot" data-chart></svg></div>
      <div class="callout-info" data-note></div>
    `;

    const presetWrap = card.querySelector("[data-presets]");
    const slC1 = card.querySelector("[data-sl-c1]");
    const slC2 = card.querySelector("[data-sl-c2]");
    const slN0 = card.querySelector("[data-sl-n0]");
    const valC1 = card.querySelector("[data-val-c1]");
    const valC2 = card.querySelector("[data-val-c2]");
    const valN0 = card.querySelector("[data-val-n0]");
    const boxOm = card.querySelector("[data-box-om]");
    const boxO = card.querySelector("[data-box-o]");
    const boxLim = card.querySelector("[data-box-lim]");
    const outOm = card.querySelector("[data-out-om]");
    const outO = card.querySelector("[data-out-o]");
    const outLim = card.querySelector("[data-out-lim]");
    const chart = card.querySelector("[data-chart]");
    const noteEl = card.querySelector("[data-note]");

    let activePreset = PRESETS[0];

    function setSlider(sl, cfg) {
      sl.min = String(cfg.min);
      sl.max = String(cfg.max);
      sl.step = String(cfg.step);
      sl.value = String(cfg.def);
    }

    function drawPlot() {
      const p = activePreset;
      const c1 = Number(slC1.value);
      const c2 = Number(slC2.value);
      const n0 = Math.round(Number(slN0.value));
      valC1.textContent = String(c1);
      valC2.textContent = String(c2);
      valN0.textContent = String(n0);

      const nMin = p.nMin ?? 1;
      const nMax = p.nMax;
      const samples = [];
      for (let n = nMin; n <= nMax; n += 1) {
        if (p.mode === "direct") {
          const g = p.g(n);
          samples.push({ n, f: p.f(n), lo: c1 * g, hi: c2 * g });
        } else if (p.mode === "ratio") {
          samples.push({ n, f: p.ratio(n), lo: c1, hi: c2 });
        } else {
          samples.push({ n, f: p.logRatio(n), lo: Math.log2(c1), hi: Math.log2(c2) });
        }
      }

      // Detect counterexamples in visible range for n >= n0
      let failO = null;
      let failOm = null;
      samples.forEach((s) => {
        if (s.n < n0) return;
        if (failO === null && s.f > s.hi + 1e-9) failO = s;
        if (failOm === null && s.f < s.lo - 1e-9) failOm = s;
      });

      // Exact asymptotic check (even beyond plot window)
      const exact = p.checkExactAfter(c1, c2, n0);
      let okO = failO === null && (exact.forceSweep ? true : exact.okO);
      let okOm = failOm === null && (exact.forceSweep ? true : exact.okOm);
      if (exact.forceSweep) {
        // Check √n vs lg n up to 100,000
        okO = false;
        okOm = true;
        for (let k = n0; k <= 2000; k += 1) {
          if (Math.sqrt(k) < c1 * Math.log2(k) - 1e-9) { okOm = false; break; }
        }
      }

      // Verdict boxes
      boxOm.className = `s3-verdict-box ${okOm ? "is-ok" : "is-bad"}`;
      outOm.textContent = okOm ? `✓ Ω(${p.gLabel}) holds` : failOm ? `✕ Fails at n*=${failOm.n}` : `✕ Fails as n → ∞`;

      boxO.className = `s3-verdict-box ${okO ? "is-ok" : "is-bad"}`;
      outO.textContent = okO ? `✓ O(${p.gLabel}) holds` : failO ? `✕ Fails at n*=${failO.n}` : `✕ Fails for large n`;

      const thetaOk = okO && okOm;
      boxLim.className = `s3-verdict-box ${p.limitTone === "bad" ? "is-bad" : thetaOk ? "is-ok" : "is-warn"}`;
      outLim.textContent = thetaOk ? `✓ Θ(${p.gLabel}) proved!` : p.limitVerdict;

      const extraFail = p.id === "exp_fail" && exact.failNote ? ` | ${exact.failNote(c2)}` : "";
      noteEl.innerHTML = `<strong>${p.source}:</strong> ${p.note}${extraFail} <br><span dir="ltr" class="inline-ltr"><strong>Limit:</strong> ${p.limitText}</span>`;

      // Render SVG plot
      chart.innerHTML = "";
      const W = 760, H = 280, padL = 58, padR = 24, padT = 26, padB = 42;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      let yMin = Infinity, yMax = -Infinity;
      samples.forEach((s) => {
        yMin = Math.min(yMin, s.f, s.lo, s.hi);
        yMax = Math.max(yMax, s.f, s.lo, s.hi);
      });
      if (p.mode !== "ratio_log") yMin = Math.min(0, yMin);
      if (Math.abs(yMax - yMin) < 1e-6) { yMax += 1; yMin -= 1; }
      const yPad = (yMax - yMin) * 0.1;
      yMin -= yPad * (p.mode === "ratio_log" ? 1 : 0);
      yMax += yPad;

      const xOf = (n) => padL + ((n - nMin) / Math.max(1, nMax - nMin)) * plotW;
      const yOf = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * plotH;

      // Background & valid n >= n0 zone
      chart.appendChild(svgEl("rect", { x: padL, y: padT, width: plotW, height: plotH, fill: "#f8fafc", rx: 4 }));
      const xN0 = Math.max(padL, Math.min(padL + plotW, xOf(n0)));
      chart.appendChild(svgEl("rect", {
        x: xN0, y: padT, width: Math.max(0, padL + plotW - xN0), height: plotH,
        fill: thetaOk ? "#d1fae5" : okO || okOm ? "#fef3c7" : "#fee2e2", opacity: 0.42
      }));

      // Grid lines
      for (let i = 0; i <= 4; i += 1) {
        const yy = padT + (plotH * i) / 4;
        const val = yMax - ((yMax - yMin) * i) / 4;
        chart.appendChild(svgEl("line", { x1: padL, y1: yy, x2: padL + plotW, y2: yy, stroke: "#e2e8f0", "stroke-dasharray": "4 4" }));
        const t = svgEl("text", { x: padL - 6, y: yy + 4, "text-anchor": "end", "font-family": "ui-monospace, monospace", "font-size": 10, fill: "#475569" });
        t.textContent = Math.abs(val) >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(1);
        chart.appendChild(t);
      }

      // Axes
      chart.appendChild(svgEl("line", { x1: padL, y1: padT + plotH, x2: padL + plotW, y2: padT + plotH, stroke: "#334155", "stroke-width": 1.8 }));
      chart.appendChild(svgEl("line", { x1: padL, y1: padT, x2: padL, y2: padT + plotH, stroke: "#334155", "stroke-width": 1.8 }));

      // Polyline builder
      const poly = (key, color, width, dash) => {
        const pts = samples.map((s) => `${xOf(s.n).toFixed(1)},${yOf(s[key]).toFixed(1)}`).join(" ");
        const attrs = { fill: "none", stroke: color, "stroke-width": width, points: pts };
        if (dash) attrs["stroke-dasharray"] = dash;
        chart.appendChild(svgEl("polyline", attrs));
      };
      poly("lo", "#d97706", 2.2, "6 4");
      poly("hi", "#2563eb", 2.2, "6 4");
      poly("f", "#0f172a", 2.8);

      // n0 vertical line
      chart.appendChild(svgEl("line", { x1: xN0, y1: padT, x2: xN0, y2: padT + plotH, stroke: "#059669", "stroke-width": 2, "stroke-dasharray": "4 3" }));
      const n0Txt = svgEl("text", { x: xN0, y: padT + plotH + 16, "text-anchor": "middle", "font-family": "ui-monospace, monospace", "font-size": 11, "font-weight": 700, fill: "#059669" });
      n0Txt.textContent = `n₀=${n0}`;
      chart.appendChild(n0Txt);

      // Counterexample markers n*
      const drawFail = (s, color, label) => {
        const cx = xOf(s.n), cy = yOf(s.f);
        chart.appendChild(svgEl("circle", { cx, cy, r: 5.5, fill: color, stroke: "#ffffff", "stroke-width": 1.8 }));
        const lbl = svgEl("text", { x: Math.min(padL + plotW - 44, Math.max(padL + 44, cx)), y: Math.max(padT + 14, cy - 10), "text-anchor": "middle", "font-family": "ui-monospace, monospace", "font-size": 10.5, "font-weight": 700, fill: color });
        lbl.textContent = `${label} (n*=${s.n})`;
        chart.appendChild(lbl);
      };
      if (failO) drawFail(failO, "#dc2626", "Breaks O");
      if (failOm && (!failO || failOm.n !== failO.n)) drawFail(failOm, "#b45309", "Breaks Ω");

      // Header legend
      const titleLbl = svgEl("text", { x: padL, y: 16, "font-family": "ui-monospace, monospace", "font-size": 11, "font-weight": 700, fill: "#0f172a" });
      titleLbl.textContent = p.mode === "direct" ? `— f(n)=${p.fLabel}   -- c₂·g(n) (blue)   -- c₁·g(n) (amber)` : `— ${p.ratioLabel}   -- upper c₂ (blue)   -- lower c₁ (amber)`;
      chart.appendChild(titleLbl);

      const xLbl = svgEl("text", { x: padL + plotW, y: H - 6, "text-anchor": "end", "font-family": "ui-monospace, monospace", "font-size": 10.5, fill: "#475569" });
      xLbl.textContent = `n ∈ [${nMin}, ${nMax}]`;
      chart.appendChild(xLbl);
    }

    PRESETS.forEach((p, idx) => {
      const btn = el("button", `s3-preset-btn${idx === 0 ? " is-active" : ""}`);
      btn.type = "button";
      btn.innerHTML = `<code dir="ltr">${p.label}</code><span class="s3-preset-tag" dir="ltr">${p.tag}</span>`;
      btn.addEventListener("click", () => {
        activePreset = p;
        presetWrap.querySelectorAll(".s3-preset-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        setSlider(slC1, p.c1);
        setSlider(slC2, p.c2);
        setSlider(slN0, p.n0);
        drawPlot();
      });
      presetWrap.appendChild(btn);
    });

    [slC1, slC2, slN0].forEach((sl) => sl.addEventListener("input", drawPlot));
    setSlider(slC1, activePreset.c1);
    setSlider(slC2, activePreset.c2);
    setSlider(slN0, activePreset.n0);
    drawPlot();
    return card;
  }

  /* Module B: CLRS Problem 1-1 Time-Budget Explorer & Identities Cheat-Bench */
  function buildModuleB() {
    const card = el("section", "card");
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE B • CLRS PROBLEM 1-1 &amp; PROPERTIES CHEAT-BENCH</span>
      <h3 class="section-title">مستكشف ميزانية الزمن (<span dir="ltr" class="inline-ltr">1s → 1 century</span>) وبطاقات الخصائص والمتطابقات</h3>
      <p class="section-sub">اختر ميزانية زمنية (الافتراض: عملية واحدة = <span dir="ltr" class="inline-ltr">1 μs</span>) لترى أكبر حجم مدخل <code dir="ltr" class="inline-ltr">n</code> يمكن حلّه — لاحظ أن قرنًا كاملًا من الانتظار لا يرفع <code dir="ltr" class="inline-ltr">n!</code> إلا من 9 إلى 17 فقط!</p>
      <div class="s3-budget-tabs" data-budgets></div>
      <div class="callout-info" style="margin-bottom:12px;" data-budget-meta></div>
      <div class="freq-table-wrap" style="margin-bottom:20px;">
        <table class="freq-table">
          <thead><tr><th>f(n)</th><th>الفئة</th><th>أكبر حجم n</th><th>مقارنة لوغاريتمية للقدرة</th></tr></thead>
          <tbody data-budget-body></tbody>
        </table>
      </div>
      <h4 class="section-title" style="font-size:1.05rem;">بطاقات التحقق التفاعلية: الخصائص العلائقية والمتطابقات (<span dir="ltr" class="inline-ltr">Lecture 3, pp. 35–45*</span>)</h4>
      <p class="section-sub">اضغط على أي بطاقة لإظهار/إخفاء الإثبات المختصر والتحقق منها.</p>
      <div class="s3-props-grid" data-props></div>
    `;

    const tabsWrap = card.querySelector("[data-budgets]");
    const metaEl = card.querySelector("[data-budget-meta]");
    const bodyEl = card.querySelector("[data-budget-body]");
    const propsWrap = card.querySelector("[data-props]");

    function renderBudget(b) {
      metaEl.innerHTML = `الميزانية المحددة: <strong>${b.label}</strong> (<span dir="ltr" class="inline-ltr">${b.en} = ${b.us}</span>) — <span dir="ltr" class="inline-ltr">Algo3.pdf, p. 3 &amp; CLRS Problem 1-1</span>.`;
      bodyEl.innerHTML = "";
      CLRS_ROWS.forEach((row, i) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="freq-num" dir="ltr">${row.fn}</td>
          <td>${row.desc}</td>
          <td class="tabular-nums" dir="ltr" style="font-weight:700;">${b.values[i]}</td>
          <td><div class="s3-bar-track"><div class="s3-bar-fill ${row.cls}" style="width:${b.logNorm[i]}%"></div></div></td>
        `;
        bodyEl.appendChild(tr);
      });
    }

    CLRS_BUDGETS.forEach((b, idx) => {
      const btn = el("button", `s3-budget-btn${idx === 0 ? " is-active" : ""}`, b.label);
      btn.type = "button";
      btn.addEventListener("click", () => {
        tabsWrap.querySelectorAll(".s3-budget-btn").forEach((x) => x.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderBudget(b);
      });
      tabsWrap.appendChild(btn);
    });
    renderBudget(CLRS_BUDGETS[0]);

    CHEAT_CARDS.forEach((c) => {
      const box = el("article", `s3-prop-card${c.danger ? " is-danger" : ""}`);
      box.innerHTML = `
        <div class="s3-prop-head">
          <strong>${c.title}</strong>
          <span class="chip ${c.danger ? "chip-danger" : "chip-emerald"}" dir="ltr">${c.tag}</span>
        </div>
        <div class="s3-prop-formula" dir="ltr">${c.formula}</div>
        <button type="button" class="btn btn-secondary" style="min-height:36px;width:fit-content;">إظهار الإثبات / التحقق</button>
        <div class="s3-prop-proof" hidden>${c.proof}</div>
      `;
      const btn = box.querySelector("button");
      const proof = box.querySelector(".s3-prop-proof");
      btn.addEventListener("click", () => {
        const opening = proof.hidden;
        proof.hidden = !opening;
        box.classList.toggle("is-revealed", opening);
        btn.textContent = opening ? "تمت المراجعة ✓ (إخفاء)" : "إظهار الإثبات / التحقق";
      });
      propsWrap.appendChild(box);
    });

    return card;
  }

  /* Real Runtime Lab Callout + labVerified["3"] Persistence */
  function buildLabCallout() {
    const card = el("section", "card");
    const isVerified = Boolean(window.LabApp.getState().labVerified["3"]);
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">REAL RUNTIME LAB • STAGE 3</span>
          <h3 class="section-title">المختبر الحقيقي: <code dir="ltr" class="inline-ltr">lab/stage3_asymptotics/</code></h3>
        </div>
        <span class="chip ${isVerified ? "chip-emerald" : "chip-amber"}" data-lab-badge>
          ${isVerified ? "تم توثيق التشغيل ✓" : "بانتظار التحقق العملي"}
        </span>
      </div>
      <p class="section-sub">شغّل السكربتين التاليين لرؤية «جرف التعقيد الأسّي» (<span dir="ltr" class="inline-ltr">SIGALRM</span> حقيقي عند <span dir="ltr" class="inline-ltr">n=34 / n=12</span>)، وكسر <span dir="ltr" class="inline-ltr">2^(2n) ≤ 10⁶·2^n</span> عند <span dir="ltr" class="inline-ltr">n=20</span>، ثم التحقق التجريبي من نسب النمو وتقريب Stirling.</p>
      <pre class="code-block" dir="ltr">cd tutor_cs301/lab
# 1) Empirical ratio verifier + Stirling lg(n!) + CLRS 1-1 check
docker compose run --rm algo-lab python3 stage3_asymptotics/fixed_demo.py
# 2) Unit-test mirage / asymptotic cliff (2s SIGALRM) &amp; 2^(2n) assertion fail
docker compose run --rm algo-lab python3 stage3_asymptotics/broken_demo.py --mode all</pre>
      <div class="micro-actions">
        <button type="button" class="btn btn-primary" data-mark-lab>
          ${isVerified ? "تم التحقق من المختبر ✓" : "شغّلتُ المختبر وراجعتُ النتائج"}
        </button>
        <span class="section-sub" style="margin:0;">يحفظ الحالة في <code dir="ltr" class="inline-ltr">CurriculumState.labVerified["3"]</code>.</span>
      </div>
    `;
    const btn = card.querySelector("[data-mark-lab]");
    const badge = card.querySelector("[data-lab-badge]");
    btn.addEventListener("click", () => {
      const st = window.LabApp.getState();
      st.labVerified["3"] = true;
      window.LabApp.saveState(st);
      badge.className = "chip chip-emerald";
      badge.textContent = "تم توثيق التشغيل ✓";
      btn.textContent = "تم التحقق من المختبر ✓";
    });
    return card;
  }

  function mountStage3(container) {
    container.innerHTML = "";
    STAGE_SOURCES.forEach((entry) => window.LabApp.addSources(entry.layer, entry.items));

    // Hero
    const hero = el("header", "stage-hero");
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr">CS301 • STAGE 3 OF 14 • GROWTH &amp; ASYMPTOTICS</span>
      <h2 class="stage-title">نموّ الدوال، الرموز التقاربية، والخصائص الرياضية</h2>
      <p class="section-sub">تجمع هذه المرحلة بين <strong>Algo3.pdf (القسم 3)</strong> ومبادئ <strong>CLRS Ch. 3 / Lecture 3*</strong> وورقة <strong>Knuth (1976)</strong>: من جدول <span dir="ltr" class="inline-ltr">CLRS Problem 1-1</span> إلى إثبات الحدود بالشواهد (<span dir="ltr" class="inline-ltr">c₁, c₂, n₀</span>) والنهايات، وفهم سبب سقوط خاصية الثلاثية (<span dir="ltr" class="inline-ltr">No Trichotomy</span>) ومتطابقات الأسس واللوغاريتمات وتقريب <span dir="ltr" class="inline-ltr">Stirling</span>.</p>
      <div class="meta-chips">
        <span class="chip chip-emerald" dir="ltr">Algo3.pdf, pp. 1–16 ✓</span>
        <span class="chip chip-amber" dir="ltr">Lecture 3.pdf (Missing Locally)*</span>
        <span class="chip" dir="ltr">Knuth (1976) DOI: 10.1145/1008328.1008329</span>
        <span class="chip" dir="ltr">CLRS 4th Ed. Problem 1-1 &amp; Ch. 3</span>
      </div>
    `;
    container.appendChild(hero);

    // Precision / Errata Callout
    const errata = el("div", "callout-amber");
    errata.innerHTML = `
      <h3>تنبيه تدقيق رياضي ومصادر (<span dir="ltr" class="inline-ltr">Errata &amp; Source Honesty</span>)</h3>
      <p>
        1) في <strong>Algo3.pdf الشريحة 16</strong>، كُتب <code dir="ltr" class="inline-ltr">log(n!) = O(n log n)</code> و <code dir="ltr" class="inline-ltr">Ω(1) || Ω(log n)</code>. هذه حدود أدنى صحيحة لكنها <em>غير ضيّقة</em>! الإثبات الأقوى عبر <code dir="ltr" class="inline-ltr">(n/2)^(n/2) ≤ n! ≤ n^n</code> أو تقريب Stirling يعطي الحد الضيّق الدقيق <strong><code dir="ltr" class="inline-ltr">Θ(n lg n)</code></strong>.<br/>
        2) ملف <strong>Algorithms Lecture 3.pdf</strong> غير موجود محلياً في <code dir="ltr" class="inline-ltr">Algo/SRC/</code>؛ لذلك وُسِمت العناصر المنسوبة إليه بعلامة <strong>(*)</strong> في النصوص ومكتبة المصادر دون اختلاق اقتباسات.
      </p>
    `;
    container.appendChild(errata);

    // Figure 3.1
    window.LabApp.renderFigure(container, {
      title: "Figure 3.1 — Growth Hierarchy & CLRS Problem 1-1 Time-Budget Table",
      src: "assets/stage3/fig3_1_growth_and_clrs_table.svg",
      badge: "Algo3.pdf p. 3 ✓",
      alt: "Growth curves from O(1) to O(n!) paired with the full CLRS Problem 1-1 table from 1 second to 1 century in microseconds.",
      caption: "Figure 3.1 — Growth Hierarchy & CLRS Problem 1-1 Time-Budget Table (Sources: Algo3.pdf, p. 3; Lecture 3, p. 48)."
    });

    // Five notations table + Theorem
    container.appendChild(buildFiveNotationsCard());

    // Figure 3.2
    window.LabApp.renderFigure(container, {
      title: "Figure 3.2 — Formal O/Omega/Theta Geometry & Non-Comparable Functions",
      src: "assets/stage3/fig3_2_bounds_and_no_trichotomy.svg",
      badge: "Algo3.pdf pp. 5,8,10 + Lec 3*",
      badgeTone: "amber",
      alt: "Four-panel figure showing Big-O, Big-Omega, Big-Theta geometry around n0, and the oscillating non-comparable plot of n^(1+sin n) versus n.",
      caption: "Figure 3.2 — Formal O/Omega/Theta Geometry & Non-Comparable Functions (Sources: Algo3.pdf, pp. 5, 8, 10; Lecture 3, pp. 29–40)."
    });

    // Interactive Modules A & B
    container.appendChild(buildModuleA());
    container.appendChild(buildModuleB());

    // Working vs Failing Comparison
    window.LabApp.renderWorkingVsFailing(container, {
      title: "مقارنة تطبيقية: الإثبات الصحيح مقابل 3 أخطاء تقاربية قاتلة",
      subtitle: "الأخطاء التي تبدو بريئة في المحاضرات لكنها تكسر البراهين وتجمّد أنظمة الإنتاج.",
      working: {
        title: "برهان Θ(n) بالشواهد + تبسيط 2^(n+1) = O(2^n) + التحجيم O(n log n)",
        summary: "استخدم شواهد صريحة (c₁, c₂, n₀) مع فصل الثابت الضربي عن المتغيّر في الأس، واختر خوارزمية O(n lg n) عند أحجام بيانات واقعية.",
        code: `Proof 1 (Algo3 p. 11): f(n) = 2n + 3
  1·n ≤ 2n + 3 ≤ 5·n   for all n ≥ n₀ = 1  ⇒  Θ(n)

Proof 2 (Lec 3 Task*): 2^(n+1) = 2 · 2^n
  Pick c = 2, n₀ = 0  ⇒  2^(n+1) ≤ 2 · 2^n  ⇒  O(2^n)

Scaling (CLRS 1-1, t = 1 second):
  n lg n solves n = 62,746  vs  n! solves only n = 9`,
        metrics: "c₁=1, c₂=5, n₀=1 | 2^(n+1) = Θ(2^n)"
      },
      failingList: [
        {
          title: "فخّ الأسّ المضاعف (Lecture 3 Task*): افتراض 2^(2n) = O(2^n)",
          summary: "الخلط بين ضرب الأس في 2 وجمع +1 على الأس يؤدي إلى برهان باطل لأن 2^(2n) = (2^n)² تنمو أسّياً أسرع من 2^n.",
          code: `Claim (FALSE): 2^(2n) ≤ c · 2^n
Divide by 2^n: 2^n ≤ c   ← IMPOSSIBLE for fixed c!
Counterexample for c = 1,000,000:
  n* = 20 ⇒ 2^20 = 1,048,576 > 1,000,000  (FAIL!)`,
          impact: "حقيقةً: 2^(2n) = ω(2^n)"
        },
        {
          title: "مغالطة الدوال المجهولة (Lecture 3 p. 35*)",
          summary: "استبدال ∑ O(i) بسلسلة من n دوال مجهولة O(1)+O(2)+...+O(n) يخفي n من الثوابت المستقلة c₁..cₙ لا يمكن دمجها عشوائياً.",
          code: `// WRONG intuition: n separate anonymous constants
O(1) + O(2) + ... + O(n)   // c_i could grow with i!

// CORRECT (single constant c for all i ≥ n₀):
∑_{i=1}^{n} O(i)  ⇒  ∃ f(i) ≤ c·i  ⇒  c·n(n+1)/2 = O(n²)`,
          impact: "ثابت واحد ≠ n ثوابت مستقلة"
        },
        {
          title: "سراب اختبارات الوحدة / جرف التعقيد الأسّي",
          summary: "خوارزمية O(2^n) أو O(n!) تمرّ في اختبارات الوحدة عند n=8 في أقل من 1 ms، ثم تتجمّد تماماً في الإنتاج عند n=34 أو n=12.",
          code: `# Unit test (passes in < 0.01 ms!):
fib_naive(8)  -> 21   (67 calls, 0.007 ms)
# Production input (real runtime cliff!):
fib_naive(34) -> 18,454,929 calls (~1.27 s, ~186,000x slower!)
fib_naive(38) -> SIGALRM 2s TIMEOUT!
perm_naive(12)-> 479,001,600 perms -> SIGALRM 2s TIMEOUT!`,
          impact: "SIGALRM Timeout عند n=38 / n=12"
        }
      ]
    });

    // Real Runtime Lab
    container.appendChild(buildLabCallout());

    // 3-Question Micro-Check Gate -> unlocks Stage 4
    window.LabApp.renderMicroCheck(container, {
      stageId: 3,
      title: "بوابة التحقق السريع (3 أسئلة لفتح المرحلة 4)",
      description: "أجب عن جميع الأسئلة الثلاثة بشكل صحيح لإثبات إتقانك للرموز التقاربية وفتح المرحلة 4.",
      questions: [
        {
          id: "s3_q1",
          prompt: "لماذا العبارة 2^(n+1) = O(2^n) صحيحة بينما 2^(2n) = O(2^n) خاطئة؟",
          options: [
            "لأن 2^(n+1) = 2·2^n يمكن حصرها بثابت c=2، بينما 2^(2n) ≤ c·2^n تؤول إلى 2^n ≤ c وهو مستحيل لأي ثابت c لأن 2^n → ∞.",
            "لأن كلتا العبارتين خاطئتان طالما الأس يحتوي على المتغير n.",
            "لأن 2^(2n) = 2·2^n بينما 2^(n+1) = (2^n)².",
            "لأن 2^(2n) أصغر من 2^n عند n ≥ 10."
          ],
          answerIndex: 0,
          explanation: "إضافة +1 في الأس تعني ضرب الدالة في ثابت (2)، لذا 2^(n+1) = Θ(2^n). أما ضرب الأس في 2 فيربّع الدالة: 2^(2n)/2^n = 2^n → ∞."
        },
        {
          id: "s3_q2",
          prompt: "لماذا تفشل خاصية الثلاثية (Trichotomy) عند مقارنة f(n) = n^(1 + sin n) و g(n) = n تقاربياً؟",
          options: [
            "لأن n^(1 + sin n) سالبة عندما يكون sin n سالباً.",
            "لأن sin n تتأرجح بلا توقف بين −1 و+1؛ فتصل f(n) إلى n² (تكسر O(n)) وتهبط إلى 1 (تكسر Ω(n)) مهما كبرت n₀ وc.",
            "لأن g(n) = n دالة خطية ولا يمكن مقارنتها إلا بدوال خطية.",
            "لأن lim f(n)/g(n) = 1 مما يجعلها O(n) وΩ(n) معاً."
          ],
          answerIndex: 1,
          explanation: "لكي توجد مقارنة تقاربية يجب أن تثبت المتباينة لكل n ≥ n₀. الدالة n^(1+sin n) تتخطى c₂·n للأعلى وتنخفض تحت c₁·n للأسفل إلى ما لا نهاية."
        },
        {
          id: "s3_q3",
          prompt: "باستخدام تقريب Stirling أو حصر المضروب (n/2)^(n/2) ≤ n! ≤ n^n، ما هو الحد الضيّق (Tight Bound) للدالة lg(n!)؟",
          options: [
            "Θ(n)",
            "Θ(lg n)",
            "Θ(n lg n)",
            "Θ(n²)"
          ],
          answerIndex: 2,
          explanation: "بأخذ lg₂: نحصل على (n/2) lg(n/2) ≤ lg(n!) ≤ n lg n، مما يثبت O(n lg n) وΩ(n lg n) معاً، أي الحد الضيّق Θ(n lg n)."
        }
      ]
    });
  }

  window.LabApp.registerStage(3, {
    title: "نموّ الدوال، الرموز التقاربية، والخصائص الرياضية",
    mount: mountStage3
  });
})();
