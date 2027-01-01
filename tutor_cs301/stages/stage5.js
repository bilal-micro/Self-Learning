/* CS301 Stage 5 — Master Theorem for Decreasing & Dividing Functions + Non-Standard Recurrences */
(function () {
  "use strict";

  const EPS = 1e-9;

  const DECREASING_PRESETS = [
    { id: "q1", label: "Q1: T(n−50)+n²", a: 1, b: 50, k: 2 },
    { id: "q2", label: "Q2: 2T(n−1)+n", a: 2, b: 1, k: 1 },
    { id: "q3", label: "Q3: 2T(n−2)+1", a: 2, b: 2, k: 0 },
    { id: "q4", label: "Q4: 4T(n−1)+n²", a: 4, b: 1, k: 2 },
    { id: "q5", label: "Q5: ½T(n−1)+n", a: 0.5, b: 1, k: 1 }
  ];

  const DIVIDING_GROUPS = [
    {
      label: "Algo5 Slide 13 • Case 1",
      items: [
        { id: "c1_1", label: "2T(n/2)+1", a: 2, b: 2, k: 0, p: 0 },
        { id: "c1_2", label: "4T(n/2)+1", a: 4, b: 2, k: 0, p: 0 },
        { id: "c1_3", label: "4T(n/2)+n", a: 4, b: 2, k: 1, p: 0 },
        { id: "c1_4", label: "8T(n/2)+n²", a: 8, b: 2, k: 2, p: 0 },
        { id: "c1_5", label: "16T(n/2)+n²", a: 16, b: 2, k: 2, p: 0 }
      ]
    },
    {
      label: "Algo5 Slide 14 • Case 2",
      items: [
        { id: "c2_1", label: "T(n/2)+1", a: 1, b: 2, k: 0, p: 0 },
        { id: "c2_2", label: "2T(n/2)+n", a: 2, b: 2, k: 1, p: 0 },
        { id: "c2_3", label: "2T(n/2)+n log n", a: 2, b: 2, k: 1, p: 1 },
        { id: "c2_4", label: "4T(n/2)+n²", a: 4, b: 2, k: 2, p: 0 },
        { id: "c2_5", label: "4T(n/2)+(n log n)²", a: 4, b: 2, k: 2, p: 2 },
        { id: "c2_6", label: "2T(n/2)+n/log n", a: 2, b: 2, k: 1, p: -1 },
        { id: "c2_7", label: "2T(n/2)+n/log² n", a: 2, b: 2, k: 1, p: -2 }
      ]
    },
    {
      label: "Algo5 Slide 15 • Case 3",
      items: [
        { id: "c3_1", label: "T(n/2)+n", a: 1, b: 2, k: 1, p: 0 },
        { id: "c3_2", label: "2T(n/2)+n²", a: 2, b: 2, k: 2, p: 0 },
        { id: "c3_3", label: "2T(n/2)+n² log n", a: 2, b: 2, k: 2, p: 1 },
        { id: "c3_4", label: "4T(n/2)+n³ log² n", a: 4, b: 2, k: 3, p: 2 },
        { id: "c3_5", label: "2T(n/2)+n²/log n", a: 2, b: 2, k: 2, p: -1 }
      ]
    },
    {
      label: "Algo5 Slide 16 • Tasks (a–d)",
      items: [
        { id: "ta", label: "a) 2T(n/4)+1", a: 2, b: 4, k: 0, p: 0, isTask: true },
        { id: "tb", label: "b) 2T(n/4)+√n", a: 2, b: 4, k: 0.5, p: 0, isTask: true },
        { id: "tc", label: "c) 2T(n/4)+n", a: 2, b: 4, k: 1, p: 0, isTask: true },
        { id: "td", label: "d) 2T(n/4)+n²", a: 2, b: 4, k: 2, p: 0, isTask: true }
      ]
    }
  ];

  const SUBCASES = [
    { key: "1", title: "Case 1", cond: "log_b(a) > k", bound: "Θ(n^{log_b a})" },
    { key: "2a", title: "Case 2a", cond: "=, p > −1", bound: "Θ(n^k log^{p+1} n)" },
    { key: "2b", title: "Case 2b", cond: "=, p = −1", bound: "Θ(n^k log log n)" },
    { key: "2c", title: "Case 2c", cond: "=, p < −1", bound: "Θ(n^k)" },
    { key: "3a", title: "Case 3a", cond: "<, p ≥ 0", bound: "Θ(n^k log^p n)" },
    { key: "3b", title: "Case 3b", cond: "<, p < 0", bound: "Θ(n^k)†" }
  ];

  const SHIFTED_PROOFS = {
    "4.3-6": {
      title: "CLRS Exercise 4.3-6 (Lecture 5, Slide 38*)",
      eq: "T(n) = 2T(⌊n/2⌋ + 17) + n  ⇒  O(n lg n)",
      steps: [
        {
          label: "1. لماذا لا تنطبق ماستر؟",
          tone: "neutral",
          heading: "الحجم المزاح +17 يكسر الصيغة القياسية",
          body: "نظرية ماستر القياسية تشترط أن يكون حجم المشكلة الفرعية من الشكل n/b بالضبط (مع التقريب floor/ceil البسيط). هنا لدينا +17 داخل استدعاء التعاود، فلا نطبّق القالب أعمى بل نتحول لطريقة الاستقراء والتعويض (Substitution).",
          math: "T(n) = 2T(⌊n/2⌋ + 17) + n   ≠   aT(n/b) + f(n)"
        },
        {
          label: "2. التخمين الساذج (يفشل)",
          tone: "fail",
          heading: "محاولة T(n) ≤ c·n·lg n مباشرة تتعثر بحدّ متبقٍ موجب",
          body: "عند التعويض المباشر ومقارنة lg(n/2 + 17) بـ lg n، يظهر حدّ متبقٍ موجب +34c·lg n لا نستطيع التخلص منه لإثبات T(n) ≤ c·n·lg n بنفس الثابت c تماماً.",
          math: "T(n) ≤ 2c(⌊n/2⌋ + 17) lg(⌊n/2⌋ + 17) + n\n     ≤ 2c(n/2 + 17) lg n + n\n     = c·n·lg n  +  34c·lg n  +  n   ✗  (NOT ≤ c·n·lg n)"
        },
        {
          label: "3. تقوية الفرض بطرح d = 34",
          tone: "ok",
          heading: "الفكرة العبقرية: T(n) ≤ c(n − d)·lg(n − d) مع d = 34",
          body: "بطرح الثابت d = 34، يصبح الوسيط الداخلي أصغر أو مساوياً لنصف (n − 34) تماماً! وهنا يتلخص الإثبات بسحر جبري نظيف.",
          math: "m = ⌊n/2⌋ + 17 − 34 = ⌊n/2⌋ − 17 ≤ (n − 34) / 2"
        },
        {
          label: "4. خطوة الاستقراء النظيفة",
          tone: "ok",
          heading: "عامل −c(n − 34) يبتلع +n بسهولة",
          body: "بتطبيق فرض الاستقراء على الوسيط m ثم فك lg((n−34)/2) = lg(n−34) − 1، نحصل على طرح صريح −c(n−34) يكفي تماماً لابتلاع +n.",
          math: "T(n) ≤ 2c · ((n−34)/2) · lg((n−34)/2) + n\n     = c(n−34)·(lg(n−34) − 1) + n\n     = c(n−34)·lg(n−34) − [c(n−34) − n]\n     ≤ c(n−34)·lg(n−34)   ✓  (for c ≥ 2, n ≥ 68)"
        },
        {
          label: "5. حالة الأساس والنتيجة",
          tone: "ok",
          heading: "اكتمال البرهان: T(n) = O(n lg n)",
          body: "لكل n ≥ 69 يقع الوسيط ⌊n/2⌋ + 17 داخل النطاق [36, n − 1]. نختار c ≥ 2 وكبيراً بما يكفي ليغطي الحالات القاعدية k ∈ [36, 68] حيث k − 34 ≥ 2 و lg(k − 34) ≥ 1. وبذلك يثبت البرهان بالكامل.",
          math: "Base: c = max(2, max_{36≤k≤68} T(k) / ((k−34)lg(k−34)))\nConclusion: T(n) = O(n lg n)  ✓"
        }
      ]
    },
    "4.4-3": {
      title: "CLRS Exercise 4.4-3 (Lecture 5, Slide 38*)",
      eq: "T(n) = 4T(n/2 + 2) + n  ⇒  Θ(n²)",
      steps: [
        {
          label: "1. بناء شجرة التعاود",
          tone: "neutral",
          heading: "حجم العقدة عند المستوى i يتضاعف بنحو 4^i فرعاً",
          body: "كل عقدة تُفرّخ 4 أبناء بحجم n/2 + 2. بتكرار الفك i مرة نصل لحجم n/2^i + 2(1 + 1/2 + … + 1/2^(i−1)) < n/2^i + 4.",
          math: "Nodes at level i = 4^i\nSize at level i  < n/2^i + 4\nCost at level i  < 4^i(n/2^i + 4) = 2^i·n + 4^(i+1)"
        },
        {
          label: "2. جمع تكلفة المستويات",
          tone: "neutral",
          heading: "المتتالية الهندسية تتضخم عند الأوراق (4^h ≈ n²)",
          body: "عمق الشجرة h ≈ lg n، ومجموع 2^i·n يساوي n(2^h − 1) = Θ(n²)، ومجموع 4^(i+1) هو متتالية هندسية يسيطر عليها حدّها الأخير Θ(4^h) = Θ(n²).",
          math: "Total ≈ n(2^h − 1) + 4(4^h − 1)/3 + Θ(4^h) = Θ(n²)"
        },
        {
          label: "3. التخمين الساذج c·n² يفشل",
          tone: "fail",
          heading: "التعويض بـ c(n−4)² وحده يترك +n",
          body: "بعد إزاحة d = 4 نصل لـ c(n−4)² + n، وهذا أكبر من c(n−4)² بمقدار +n. لذا نطرح أيضاً حداً خطياً −b(n−4).",
          math: "4c((n−4)/2)² + n = c(n−4)² + n   ✗  (residual +n)"
        },
        {
          label: "4. التخمين المُقوّى ينجح",
          tone: "ok",
          heading: "T(n) ≤ c(n − 4)² − b(n − 4) مع b ≥ 2 و n ≥ 8",
          body: "التعويض يضاعف الحد الخطي من −b(n−4) إلى −2b(n−4)، فيظهر فائض سالب −[b(n−4) − n] يبتلع +n بسهولة تامة!",
          math: "T(n) ≤ 4[c((n−4)/2)² − b((n−4)/2)] + n\n     = c(n−4)² − 2b(n−4) + n\n     = [c(n−4)² − b(n−4)] − [b(n−4) − n]\n     ≤ c(n−4)² − b(n−4)   ✓  (b ≥ 2, n ≥ 8 ⇒ T(n) = O(n²))"
        }
      ]
    }
  };

  function fmt(num) {
    if (!Number.isFinite(num)) return "—";
    if (Math.abs(num - Math.round(num)) < 1e-6) return String(Math.round(num));
    return Number(num.toFixed(3)).toString();
  }

  function fmtPow(k) {
    if (Math.abs(k) < EPS) return "";
    if (Math.abs(k - 1) < EPS) return "n";
    if (Math.abs(k - 0.5) < EPS) return "√n";
    return `n^${fmt(k)}`;
  }

  function formatF(k, p, kind) {
    if (kind === "exp") return "2^n";
    if (kind === "trig") return "n·tan(n)";
    const base = fmtPow(k);
    if (Math.abs(p) < EPS) return base || "1";
    if (p > 0) {
      const lp = Math.abs(p - 1) < EPS ? "log n" : `log^${fmt(p)} n`;
      return base ? `${base} ${lp}` : lp;
    }
    const lp = Math.abs(p + 1) < EPS ? "log n" : `log^${fmt(-p)} n`;
    return `${base || "1"}/${lp}`;
  }

  function solveDecreasing(a, b, k) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(k) || a <= 0 || b <= 0 || k < 0) {
      return { valid: false, bound: "Invalid (need a>0, b>0, k≥0)", caseLabel: "INVALID", explain: "الدالة المتناقصة تتطلب a > 0 و b > 0 و k ≥ 0." };
    }
    const nk = fmtPow(k);
    if (a < 1 - EPS) {
      return {
        valid: true,
        caseLabel: "Case 1 (0 < a < 1)",
        bound: `O(${nk || "1"})`,
        explain: "لأن معامل التفرّع a < 1 تتناقص المساهمة هندسياً، فيسيطر عمل الجذر f(n) وحده."
      };
    }
    if (Math.abs(a - 1) <= EPS) {
      return {
        valid: true,
        caseLabel: "Case 2 (a = 1)",
        bound: `O(${fmtPow(k + 1)})`,
        explain: "عند a = 1 هناك فرع واحد فقط يتعمق n/b خطوة، فيتراكم عمل n/b مستوى متشابه ≈ O(n·f(n))."
      };
    }
    const expPart = Math.abs(b - 1) < EPS ? `${fmt(a)}^n` : `${fmt(a)}^(n/${fmt(b)})`;
    return {
      valid: true,
      caseLabel: "Case 3 (a > 1)",
      bound: nk ? `O(${nk}·${expPart})` : `O(${expPart})`,
      explain: "لأن a > 1 ينفجر عدد العقد أسّياً بمعدل a^(n/b)، مما يسيطر على التعقيد الكلي."
    };
  }

  function solveDividing(a, b, k, p, kind) {
    if (kind !== "poly") {
      return {
        valid: false,
        caseKey: "NA",
        logba: a >= 1 && b > 1 ? Math.log(a) / Math.log(b) : NaN,
        bound: "DOES NOT APPLY",
        explain: "الدالة f(n) ليست على الصورة كثير حدود × لوغاريتم Θ(n^k log^p n)؛ لذلك لا تنطبق نظرية ماستر القياسية أو الموسّعة هنا."
      };
    }
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(k) || !Number.isFinite(p) || a < 1 - EPS || b <= 1 + EPS || k < -EPS) {
      return {
        valid: false,
        caseKey: "INVALID",
        logba: NaN,
        bound: "DOES NOT APPLY (a≥1, b>1, k≥0)",
        explain: "شروط نظرية ماستر المقسّمة: a ≥ 1 و b > 1 و k ≥ 0. عند b ≤ 1 لا ينكمش حجم المسألة ويحدث RecursionError لا نهائي!"
      };
    }
    const logba = Math.log(a) / Math.log(b);
    if (logba > k + EPS) {
      return {
        valid: true,
        caseKey: "1",
        logba,
        bound: `Θ(${fmtPow(logba)})`,
        explain: `الأوراق أثقل من الجذر لأن log_${fmt(b)}(${fmt(a)}) = ${fmt(logba)} > k = ${fmt(k)}. التكلفة تُحسم بعدد الأوراق.`
      };
    }
    if (Math.abs(logba - k) <= EPS) {
      const base = fmtPow(k);
      if (p > -1 + EPS) {
        const lp = Math.abs(p + 1 - 1) < EPS ? "log n" : `log^${fmt(p + 1)} n`;
        return {
          valid: true,
          caseKey: "2a",
          logba,
          bound: `Θ(${base ? `${base} ${lp}` : lp})`,
          explain: `توازن تام بين الجذر والأوراق مع p = ${fmt(p)} > −1؛ نجمع log^p على log n مستويات فيزيد الأس بمقدار 1.`
        };
      }
      if (Math.abs(p + 1) <= EPS) {
        return {
          valid: true,
          caseKey: "2b",
          logba,
          bound: `Θ(${base ? `${base} log log n` : "log log n"})`,
          explain: `حالة حرجة (p = −1)! مجموع 1/i من 1 إلى log n يعطي المتسلسلة التوافقية H(log n) = Θ(log log n).`
        };
      }
      return {
        valid: true,
        caseKey: "2c",
        logba,
        bound: `Θ(${base || "1"})`,
        explain: `متسلسلة متقاربة (p = ${fmt(p)} < −1)! مجموع 1/i^|p| يتقارب إلى ثابت، فيبقى الحد Θ(n^k).`
      };
    }
    const base = fmtPow(k);
    if (p >= -EPS) {
      const lp = Math.abs(p) < EPS ? "" : Math.abs(p - 1) < EPS ? "log n" : `log^${fmt(p)} n`;
      return {
        valid: true,
        caseKey: "3a",
        logba,
        bound: `Θ(${lp ? `${base || "1"} ${lp}` : base || "1"})`,
        explain: `الجذر أثقل من الأوراق لأن k = ${fmt(k)} > log_${fmt(b)}(${fmt(a)}) = ${fmt(logba)} مع p ≥ 0، فيسيطر عمل الجذر f(n).`
      };
    }
    const exactBhs = Math.abs(p + 1) < EPS ? `${base || "1"}/log n` : `${base || "1"}/log^${fmt(-p)} n`;
    return {
      valid: true,
      caseKey: "3b",
      logba,
      bound: `Slide: Θ(${base || "1"})  |  Exact: Θ(${exactBhs})`,
      explain: `الجذر أثقل مع p = ${fmt(p)} < 0. جدول Algo5.pdf ص 12 يبسط النتيجة إلى Θ(n^k)، بينما الصيغة الدقيقة في CLRS/BHS تحتفظ بالعامل اللوغاريتمي السالب Θ(${exactBhs}).`
    };
  }

  function eval436(n) {
    const memo = new Map();
    function t(x) {
      if (x <= 35) return x;
      if (memo.has(x)) return memo.get(x);
      const val = 2 * t(Math.floor(x / 2) + 17) + x;
      memo.set(x, val);
      return val;
    }
    return t(n);
  }

  function registerStage5Sources() {
    window.LabApp.addSources("layer1", [
      {
        title: "Algo5.pdf (Section 5 — Slides 1–16)",
        status: "verified",
        badge: "موثّق محلياً",
        summary: "إعداد: Mohamed Fathy. جرى التحقق النصي والبصري من الشرائح: جدول Decreasing (ص 4–5)، أشجار التعاود (ص 6، 8، 10)، جدول Extended Master Theorem (ص 12)، الأمثلة (ص 13–15)، ومهام (a–d) (ص 16). رُصد خطأ شريط جانبي بصري في الشريحتين 8–9."
      },
      {
        title: "Algorithms Lecture 5.pdf (Slide 38 — CLRS 4.3-6 & 4.4-3)",
        status: "missing",
        badge: "مفقود محلياً",
        summary: "الملف غير موجود داخل Algo/SRC/ حالياً. تم توثيق تمارين CLRS 4.3-6 و4.4-3 رياضياً من مرجع CLRS Ch. 4 وبيان Bentley–Haken–Saxe (1980)، وموسومة صراحةً بـ (*) إلى حين إرفاق PDF المحاضرة."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "CLRS 4th Ed. — Ch. 4.3–4.5 (Substitution, Recursion Tree & Master Method)",
        status: "verified",
        badge: "Textbook",
        url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        summary: "المرجع الرسمي لتمارين 4.3-6 (T(n)=2T(⌊n/2⌋+17)+n) و4.4-3 (T(n)=4T(n/2+2)+n) وشروط انتظام نظرية ماستر."
      },
      {
        title: "Bentley, Haken, & Saxe (1980) — SIGACT News 12(3), pp. 36–44",
        status: "verified",
        badge: "Foundational Paper",
        summary: "«A General Method for Solving Divide-and-Conquer Recurrences» — الأساس النظري لأشجار التعاود والصيغة الموسّعة لنظرية ماستر."
      }
    ]);
    window.LabApp.addSources("layer3", [
      {
        title: "Jeff Erickson — Solving Recurrences & Tree Balance",
        status: "verified",
        badge: "University Notes",
        url: "https://jeffe.cs.illinois.edu/teaching/algorithms/",
        summary: "حدس ميزان الشجرة (الجذر مقابل الأوراق مقابل التوازن) قبل حفظ أي جدول."
      },
      {
        title: "MIT OCW 6.006 (Spring 2020) — Master Theorem Recitation",
        status: "verified",
        badge: "OCW",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        summary: "تطبيقات عملية لحالات ماستر وحالات عدم الانطباق."
      }
    ]);
  }

  function buildPlayground() {
    const wrap = document.createElement("section");
    wrap.className = "card";
    wrap.innerHTML = `
      <span class="eyebrow" dir="ltr">INTERACTIVE PLAYGROUND • STAGE 5</span>
      <h2 class="section-title">محلّل ماستر المزدوج، ميزان الشجرة، ومختبر الإزاحة</h2>
      <p class="section-sub">جرّب المعاملات بنفسك، شاهد كفة الميزان تميل بين الأوراق والجذر، وتتبع إثبات التمارين غير القياسية خطوةً بخطوة.</p>

      <div class="s5-tabs" role="tablist" aria-label="أقسام المختبر التفاعلي">
        <button type="button" class="s5-tab is-active" data-tab="dec" role="tab" aria-selected="true">1) المتناقصة T(n−b)</button>
        <button type="button" class="s5-tab" data-tab="div" role="tab" aria-selected="false">2) المقسّمة والميزان T(n/b)</button>
        <button type="button" class="s5-tab" data-tab="shift" role="tab" aria-selected="false">3) مُتدرّج إثبات 4.3-6 / 4.4-3</button>
      </div>

      <!-- Tab 1: Decreasing -->
      <div class="s5-pane" data-pane="dec">
        <div class="s5-preset-group">
          <div class="s5-preset-label">Algo5.pdf Slide 5 — Presets (Q1–Q5)</div>
          <div class="s5-presets" data-dec-presets></div>
        </div>
        <div class="s5-controls">
          <div class="s5-field"><label for="s5-da">a (branches &gt; 0)</label><input id="s5-da" type="number" step="0.5" min="0.1" value="2" /></div>
          <div class="s5-field"><label for="s5-db">b (step &gt; 0)</label><input id="s5-db" type="number" step="1" min="1" value="1" /></div>
          <div class="s5-field"><label for="s5-dk">k (f(n) = O(n^k))</label><input id="s5-dk" type="number" step="0.5" min="0" value="1" /></div>
        </div>
        <div class="s5-result-banner" data-dec-result></div>
      </div>

      <!-- Tab 2: Dividing -->
      <div class="s5-pane" data-pane="div" hidden>
        <div data-div-presets></div>
        <div class="s5-controls">
          <div class="s5-field"><label for="s5-a">a (≥ 1)</label><input id="s5-a" type="number" step="0.5" value="2" /></div>
          <div class="s5-field"><label for="s5-b">b (&gt; 1)</label><input id="s5-b" type="number" step="0.5" value="4" /></div>
          <div class="s5-field"><label for="s5-k">k (≥ 0)</label><input id="s5-k" type="number" step="0.5" value="0.5" /></div>
          <div class="s5-field"><label for="s5-p">p (log^p n)</label><input id="s5-p" type="number" step="0.5" value="0" /></div>
          <div class="s5-field">
            <label for="s5-fkind">f(n) form</label>
            <select id="s5-fkind">
              <option value="poly">Θ(n^k log^p n)</option>
              <option value="exp">2^n (non-poly)</option>
              <option value="trig">n·tan(n) (non-poly)</option>
            </select>
          </div>
        </div>
        <div class="s5-result-banner" data-div-result></div>
        <div class="s5-viz-grid">
          <div class="s5-viz-box">
            <h4>ميزان الشجرة: <span dir="ltr" class="inline-ltr">log_b(a) vs k</span></h4>
            <svg class="s5-scale-svg" viewBox="0 0 360 155" aria-label="ميزان مقارنة قوة الأوراق بقوة الجذر">
              <line x1="180" y1="92" x2="180" y2="140" stroke="#334155" stroke-width="5" stroke-linecap="round" />
              <rect x="135" y="138" width="90" height="10" rx="5" fill="#0f172a" />
              <g class="s5-scale-beam" data-scale-beam>
                <line x1="55" y1="92" x2="305" y2="92" stroke="#0f172a" stroke-width="5" stroke-linecap="round" />
                <line x1="72" y1="92" x2="72" y2="62" stroke="#64748b" stroke-width="2" />
                <rect x="26" y="28" width="92" height="36" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2" />
                <text x="72" y="43" text-anchor="middle" fill="#0369a1" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700">LEAVES log_b(a)</text>
                <text x="72" y="58" text-anchor="middle" fill="#0f172a" font-family="ui-monospace, monospace" font-size="12" font-weight="800" data-scale-left>0.5</text>

                <line x1="288" y1="92" x2="288" y2="62" stroke="#64748b" stroke-width="2" />
                <rect x="242" y="28" width="92" height="36" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="2" />
                <text x="288" y="43" text-anchor="middle" fill="#b45309" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700">ROOT WORK (k)</text>
                <text x="288" y="58" text-anchor="middle" fill="#0f172a" font-family="ui-monospace, monospace" font-size="12" font-weight="800" data-scale-right>0.5</text>
              </g>
              <circle cx="180" cy="92" r="8" fill="#059669" stroke="#ffffff" stroke-width="2" />
              <text x="180" y="122" text-anchor="middle" fill="#475569" font-family="ui-monospace, monospace" font-size="11" font-weight="700" data-scale-verdict>BALANCED</text>
            </svg>
          </div>
          <div class="s5-viz-box">
            <h4>تكلفة كل مستوى في الشجرة (<span dir="ltr" class="inline-ltr">n = 4096</span>)</h4>
            <div class="s5-bars" data-level-bars></div>
          </div>
        </div>
        <div class="s5-subcase-grid" data-subcase-grid></div>
      </div>

      <!-- Tab 3: Shifted-Recurrence Proof Stepper -->
      <div class="s5-pane" data-pane="shift" hidden>
        <div class="s5-stepper-bar">
          <div class="s5-presets">
            <button type="button" class="s5-preset-btn is-active" data-proof-pick="4.3-6">CLRS 4.3-6: 2T(⌊n/2⌋+17)+n</button>
            <button type="button" class="s5-preset-btn" data-proof-pick="4.4-3">CLRS 4.4-3: 4T(n/2+2)+n</button>
          </div>
          <div class="s5-presets">
            <button type="button" class="btn btn-secondary" data-step-prev>السابق</button>
            <button type="button" class="btn btn-primary" data-step-next>التالي</button>
          </div>
        </div>
        <div class="s5-step-dots" data-step-dots></div>
        <div data-step-view></div>
        <div class="callout-info" dir="ltr" style="text-align:left;" data-numeric-sanity></div>
      </div>
    `;

    // Tab switching
    const tabs = wrap.querySelectorAll(".s5-tab");
    const panes = wrap.querySelectorAll(".s5-pane");
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        tabs.forEach((t) => {
          const active = t === btn;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panes.forEach((p) => { p.hidden = p.dataset.pane !== target; });
      });
    });

    // --- Tab 1 Logic (Decreasing) ---
    const decPresetsWrap = wrap.querySelector("[data-dec-presets]");
    const da = wrap.querySelector("#s5-da");
    const db = wrap.querySelector("#s5-db");
    const dk = wrap.querySelector("#s5-dk");
    const decRes = wrap.querySelector("[data-dec-result]");

    function renderDecreasing() {
      const a = Number(da.value), b = Number(db.value), k = Number(dk.value);
      const r = solveDecreasing(a, b, k);
      decRes.className = `s5-result-banner${r.valid ? "" : " is-invalid"}`;
      decRes.innerHTML = `
        <span class="s5-result-eq">T(n) = ${fmt(a)}·T(n − ${fmt(b)}) + ${fmtPow(k) || "1"}</span>
        <span class="s5-result-bound">${r.bound}</span>
        <p class="s5-result-explain"><strong>${r.caseLabel}:</strong> ${r.explain}</p>
      `;
    }

    DECREASING_PRESETS.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "s5-preset-btn";
      btn.textContent = preset.label;
      btn.addEventListener("click", () => {
        da.value = String(preset.a);
        db.value = String(preset.b);
        dk.value = String(preset.k);
        decPresetsWrap.querySelectorAll("button").forEach((x) => x.classList.toggle("is-active", x === btn));
        renderDecreasing();
      });
      decPresetsWrap.appendChild(btn);
    });
    [da, db, dk].forEach((el) => el.addEventListener("input", renderDecreasing));
    renderDecreasing();

    // --- Tab 2 Logic (Dividing) ---
    const divPresetsWrap = wrap.querySelector("[data-div-presets]");
    const ia = wrap.querySelector("#s5-a");
    const ib = wrap.querySelector("#s5-b");
    const ik = wrap.querySelector("#s5-k");
    const ip = wrap.querySelector("#s5-p");
    const ikind = wrap.querySelector("#s5-fkind");
    const divRes = wrap.querySelector("[data-div-result]");
    const beam = wrap.querySelector("[data-scale-beam]");
    const sLeft = wrap.querySelector("[data-scale-left]");
    const sRight = wrap.querySelector("[data-scale-right]");
    const sVerdict = wrap.querySelector("[data-scale-verdict]");
    const barsWrap = wrap.querySelector("[data-level-bars]");
    const subGrid = wrap.querySelector("[data-subcase-grid]");

    SUBCASES.forEach((sc) => {
      const box = document.createElement("div");
      box.className = "s5-subcase";
      box.dataset.caseKey = sc.key;
      box.innerHTML = `<strong>${sc.title}</strong><span>${sc.cond}</span><span>${sc.bound}</span>`;
      subGrid.appendChild(box);
    });

    function renderLevelBars(a, b, k, p, valid, caseKey) {
      barsWrap.innerHTML = "";
      if (!valid) {
        barsWrap.innerHTML = `<p class="section-sub" style="margin:0;">لا يمكن رسم المستويات عند معاملات غير صالحة أو غير متعددة الحدود.</p>`;
        return;
      }
      const n0 = 4096;
      const levels = Math.min(6, Math.max(2, Math.floor(Math.log(n0) / Math.log(b))));
      const rows = [];
      for (let i = 0; i <= levels; i += 1) {
        const sub = Math.max(2, n0 / Math.pow(b, i));
        const lg = Math.max(1.01, Math.log2(sub));
        const cost = Math.pow(a, i) * Math.pow(sub, k) * Math.pow(lg, p);
        rows.push({ level: i, nodes: Math.pow(a, i), cost });
      }
      const maxCost = Math.max(...rows.map((r) => r.cost), 1e-9);
      rows.forEach((r) => {
        const pct = Math.max(4, Math.min(100, (r.cost / maxCost) * 100));
        const tone = caseKey === "1" ? " is-leaf" : caseKey.startsWith("3") ? " is-root" : "";
        const valText = r.cost >= 1e6 ? r.cost.toExponential(1) : Math.round(r.cost).toLocaleString("en-US");
        const row = document.createElement("div");
        row.className = "s5-bar-row";
        row.innerHTML = `
          <span>L${r.level} (${fmt(r.nodes)})</span>
          <div class="s5-bar-track"><div class="s5-bar-fill${tone}" style="width:${pct.toFixed(1)}%"></div></div>
          <span style="text-align:right">${valText}</span>
        `;
        barsWrap.appendChild(row);
      });
    }

    function renderDividing() {
      const a = Number(ia.value), b = Number(ib.value), k = Number(ik.value), p = Number(ip.value);
      const kind = ikind.value;
      const r = solveDividing(a, b, k, p, kind);
      divRes.className = `s5-result-banner${r.valid ? "" : " is-invalid"}`;
      divRes.innerHTML = `
        <span class="s5-result-eq">T(n) = ${fmt(a)}·T(n/${fmt(b)}) + ${formatF(k, p, kind)}</span>
        <span class="s5-result-bound">${r.bound}</span>
        <p class="s5-result-explain">${r.explain}</p>
      `;

      // SVG Balance Scale tilt
      if (Number.isFinite(r.logba) && r.valid) {
        const diff = r.logba - k;
        // Positive diff means leaves heavier -> tilt left side down (negative SVG rotate around fulcrum)
        const angle = Math.max(-14, Math.min(14, -diff * 9));
        beam.setAttribute("transform", `rotate(${angle.toFixed(1)} 180 92)`);
        sLeft.textContent = fmt(r.logba);
        sRight.textContent = fmt(k);
        sVerdict.textContent = Math.abs(diff) <= EPS ? "BALANCED (CASE 2)" : diff > 0 ? "LEAF-HEAVY (CASE 1)" : "ROOT-HEAVY (CASE 3)";
      } else {
        beam.setAttribute("transform", "rotate(0 180 92)");
        sLeft.textContent = Number.isFinite(r.logba) ? fmt(r.logba) : "ERR";
        sRight.textContent = kind === "poly" ? fmt(k) : "NON-POLY";
        sVerdict.textContent = "MASTER DOES NOT APPLY";
      }

      subGrid.querySelectorAll(".s5-subcase").forEach((el) => {
        el.classList.toggle("is-hit", el.dataset.caseKey === r.caseKey);
      });
      renderLevelBars(a, b, k, p, r.valid, r.caseKey);
    }

    DIVIDING_GROUPS.forEach((grp) => {
      const box = document.createElement("div");
      box.className = "s5-preset-group";
      box.innerHTML = `<div class="s5-preset-label">${grp.label}</div><div class="s5-presets"></div>`;
      const row = box.querySelector(".s5-presets");
      grp.items.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `s5-preset-btn${item.isTask ? " is-task" : ""}${item.id === "tb" ? " is-active" : ""}`;
        btn.textContent = item.label;
        btn.addEventListener("click", () => {
          ia.value = String(item.a);
          ib.value = String(item.b);
          ik.value = String(item.k);
          ip.value = String(item.p);
          ikind.value = "poly";
          divPresetsWrap.querySelectorAll("button").forEach((x) => x.classList.toggle("is-active", x === btn));
          renderDividing();
        });
        row.appendChild(btn);
      });
      divPresetsWrap.appendChild(box);
    });
    [ia, ib, ik, ip, ikind].forEach((el) => el.addEventListener("input", renderDividing));
    renderDividing();

    // --- Tab 3 Logic (Shifted Proof Stepper) ---
    let proofKey = "4.3-6";
    let stepIdx = 0;
    const dotsWrap = wrap.querySelector("[data-step-dots]");
    const stepView = wrap.querySelector("[data-step-view]");
    const sanityBox = wrap.querySelector("[data-numeric-sanity]");
    const prevBtn = wrap.querySelector("[data-step-prev]");
    const nextBtn = wrap.querySelector("[data-step-next]");

    function renderProof() {
      const proof = SHIFTED_PROOFS[proofKey];
      stepIdx = Math.max(0, Math.min(proof.steps.length - 1, stepIdx));
      dotsWrap.innerHTML = "";
      proof.steps.forEach((st, i) => {
        const d = document.createElement("button");
        d.type = "button";
        d.className = `s5-step-dot${i === stepIdx ? " is-active" : ""}`;
        d.textContent = st.label;
        d.addEventListener("click", () => { stepIdx = i; renderProof(); });
        dotsWrap.appendChild(d);
      });
      const cur = proof.steps[stepIdx];
      const cls = cur.tone === "fail" ? " is-fail" : cur.tone === "ok" ? " is-ok" : "";
      stepView.innerHTML = `
        <article class="s5-step-card${cls}">
          <div class="figure-head">
            <strong>${proof.title}</strong>
            <span class="chip ${cur.tone === "fail" ? "chip-danger" : cur.tone === "ok" ? "chip-emerald" : ""}" dir="ltr">${proof.eq}</span>
          </div>
          <h4 style="margin:0 0 6px;">${cur.heading}</h4>
          <p style="margin:0 0 10px; font-size:0.9375rem;">${cur.body}</p>
          <pre class="code-block" dir="ltr">${cur.math}</pre>
        </article>
      `;
      prevBtn.disabled = stepIdx === 0;
      nextBtn.disabled = stepIdx === proof.steps.length - 1;

      if (proofKey === "4.3-6") {
        const t1024 = eval436(1024);
        const t2048 = eval436(2048);
        const exp = Math.log2(t2048 / t1024).toFixed(3);
        sanityBox.textContent = `Live JS Recurrence Check (4.3-6): T(1024)=${Math.round(t1024).toLocaleString("en-US")}, T(2048)=${Math.round(t2048).toLocaleString("en-US")} | empirical log2(T(2n)/T(n)) = ${exp} (converging to 1 for n lg n)`;
      } else {
        const eval443 = (n) => (n <= 5 ? n : 4 * eval443(Math.floor(n / 2) + 2) + n);
        const t512 = eval443(512);
        const t1024 = eval443(1024);
        const exp = Math.log2(t1024 / t512).toFixed(3);
        sanityBox.textContent = `Live JS Recurrence Check (4.4-3): T(512)=${Math.round(t512).toLocaleString("en-US")}, T(1024)=${Math.round(t1024).toLocaleString("en-US")} | empirical log2(T(2n)/T(n)) = ${exp} (converging to 2 for Θ(n²))`;
      }
    }

    wrap.querySelectorAll("[data-proof-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        proofKey = btn.dataset.proofPick;
        stepIdx = 0;
        wrap.querySelectorAll("[data-proof-pick]").forEach((x) => x.classList.toggle("is-active", x === btn));
        renderProof();
      });
    });
    prevBtn.addEventListener("click", () => { stepIdx -= 1; renderProof(); });
    nextBtn.addEventListener("click", () => { stepIdx += 1; renderProof(); });
    renderProof();

    return wrap;
  }

  function buildLabCard() {
    const card = document.createElement("section");
    card.className = "card";
    const state = window.LabApp.getState();
    const verified = Boolean(state.labVerified && state.labVerified["5"]);

    const cmds = [
      { label: "Fixed Solver + CLRS 4.3-6 & 4.4-3 (Docker)", cmd: "docker compose -f lab/docker-compose.yml run --rm algo-lab python3 stage5_master_theorem/fixed_demo.py" },
      { label: "Reproduce 3 Real Failures (Docker)", cmd: "docker compose -f lab/docker-compose.yml run --rm algo-lab python3 stage5_master_theorem/broken_demo.py" },
      { label: "Local Python Alternative", cmd: "python3 lab/stage5_master_theorem/fixed_demo.py && python3 lab/stage5_master_theorem/broken_demo.py" }
    ];

    card.innerHTML = `
      <span class="eyebrow" dir="ltr">REAL RUNTIME LAB • STAGE 5</span>
      <h3 class="section-title">المختبر التنفيذي الحقيقي (Python 3.12 / Docker)</h3>
      <p class="section-sub">
        نفّذ ملفَّي <code dir="ltr" class="inline-ltr">lab/stage5_master_theorem/broken_demo.py</code> و
        <code dir="ltr" class="inline-ltr">fixed_demo.py</code> لتجربة انهيار <code dir="ltr" class="inline-ltr">RecursionError</code> عند <code dir="ltr" class="inline-ltr">b=1</code>
        ومراقبة تقارب الأس التجريبي <code dir="ltr" class="inline-ltr">log2(T(2n)/T(n))</code> نحو 1 و 2.
      </p>
      <div data-cmd-list></div>
      <div class="s5-verify-row">
        <label class="s5-verify-check">
          <input type="checkbox" data-lab-verified ${verified ? "checked" : ""} />
          <span>شغّلت مختبر Stage 5 وتحققّت من المخرجات (<span dir="ltr" class="inline-ltr">labVerified["5"]</span>)</span>
        </label>
        <span class="chip ${verified ? "chip-emerald" : "chip-amber"}" data-lab-chip>${verified ? "Lab Verified ✓" : "بانتظار التشغيل"}</span>
      </div>
    `;

    const list = card.querySelector("[data-cmd-list]");
    cmds.forEach((c) => {
      const row = document.createElement("div");
      row.innerHTML = `<div class="s5-preset-label" style="margin-top:10px;">${c.label}</div>`;
      const box = document.createElement("div");
      box.className = "s5-lab-cmd";
      const code = document.createElement("span");
      code.textContent = c.cmd;
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn btn-secondary";
      copy.style.minHeight = "32px";
      copy.style.padding = "4px 10px";
      copy.textContent = "نسخ";
      copy.addEventListener("click", () => {
        if (navigator.clipboard) navigator.clipboard.writeText(c.cmd).catch(() => {});
        copy.textContent = "تم النسخ ✓";
        window.setTimeout(() => { copy.textContent = "نسخ"; }, 1400);
      });
      box.append(code, copy);
      row.appendChild(box);
      list.appendChild(row);
    });

    const chk = card.querySelector("[data-lab-verified]");
    const chip = card.querySelector("[data-lab-chip]");
    chk.addEventListener("change", () => {
      const s = window.LabApp.getState();
      s.labVerified["5"] = chk.checked;
      window.LabApp.saveState(s);
      chip.className = `chip ${chk.checked ? "chip-emerald" : "chip-amber"}`;
      chip.textContent = chk.checked ? "Lab Verified ✓" : "بانتظار التشغيل";
    });
    return card;
  }

  function mountStage5(container) {
    container.innerHTML = "";

    const hero = document.createElement("header");
    hero.className = "stage-hero";
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr">STAGE 5 OF 14 • MASTER THEOREM &amp; PERTURBATIONS</span>
      <h1 class="stage-title">نظرية ماستر للدوال المتناقصة والمقسّمة + التمارين غير القياسية</h1>
      <p style="margin:0; color:var(--text-muted); font-size:0.97rem;">
        في هذه المرحلة نتقن تصنيف الدوال المتناقصة <span dir="ltr" class="inline-ltr">T(n)=aT(n−b)+f(n)</span>،
        ونحل الدوال المقسّمة <span dir="ltr" class="inline-ltr">T(n)=aT(n/b)+Θ(n^k log^p n)</span> عبر أشجار التعاود والنظرية الموسّعة
        (<span dir="ltr" class="inline-ltr">Bentley–Haken–Saxe, 1980</span>)، ونميّز متى <strong>لا تنطبق</strong> النظرية
        (مثل <span dir="ltr" class="inline-ltr">2^n</span> أو <span dir="ltr" class="inline-ltr">b≤1</span> أو التمارين المزاحة في
        <span dir="ltr" class="inline-ltr">CLRS 4.3-6 &amp; 4.4-3</span>).
      </p>
      <div class="meta-chips">
        <span class="chip chip-emerald">Algo5.pdf (pp. 1–16) — موثّق محلياً</span>
        <span class="chip chip-amber">Algorithms Lecture 5.pdf — مفقود محلياً (راجع مكتبة المصادر)</span>
        <span class="chip inline-ltr" dir="ltr">CLRS Ch. 4.3–4.5 • Bentley–Haken–Saxe (1980)</span>
      </div>
    `;
    container.appendChild(hero);

    // Figures 5.1 & 5.2
    window.LabApp.renderFigure(container, {
      title: "Figure 5.1 — Decreasing Master Theorem & Dividing Recursion Trees",
      src: "assets/stage5/fig5_1_decreasing_and_dividing_trees.svg",
      alt: "جدول نظرية ماستر للدوال المتناقصة وثلاث أشجار تعاود لـ T(n/2)+1 و T(n/2)+n و 2T(n/2)+n",
      caption: "Figure 5.1 — Decreasing Master Theorem & Dividing Recursion Trees (Source: Algo5.pdf, pp. 4–10).",
      badge: "SVG • موثّق"
    });

    window.LabApp.renderFigure(container, {
      title: "Figure 5.2 — Extended Master Theorem Decision Table & Perturbed Recurrences",
      src: "assets/stage5/fig5_2_extended_master_table.svg",
      alt: "جدول القرار للحالات الست في نظرية ماستر الموسعة وصندوق جانبي للتمارين المزاحة 4.3-6 و4.4-3",
      caption: "Figure 5.2 — Extended Master Theorem Decision Table & Perturbed Recurrences (Sources: Algo5.pdf, pp. 12–15; Lecture 5, p. 38*).",
      badge: "SVG • 6 Subcases",
      sourceNote: "*Lecture 5 PDF مفقود محلياً"
    });

    // Interactive 3-Tab Playground
    container.appendChild(buildPlayground());

    // Amber Slide Errata Notice
    const errata = document.createElement("aside");
    errata.className = "callout-amber";
    errata.innerHTML = `
      <h3>تنبيه تدقيق الشرائح (Slide Errata Notice — Algo5.pdf)</h3>
      <p>
        <strong>1) الشريحتان 8 و9 (خطأ بصري في الشريط الجانبي):</strong> يظهر التعبير بصيغة
        <code dir="ltr" class="inline-ltr">T(n/2 + n)</code> خطأً، بينما المقصود هو
        <code dir="ltr" class="inline-ltr">T(n/2) + n</code> كما هو محلول بدقة في صندوق الاشتقاق على اليسار.<br />
        <strong>2) الشريحة 13 (تنبيه OCR):</strong> تعرض الشريحة بصرياً النتيجة الصحيحة
        <code dir="ltr" class="inline-ltr">Θ(n⁴)</code> للعلاقة <code dir="ltr" class="inline-ltr">16T(n/2)+n²</code>، لكن أدوات استخراج النص (OCR) تخطئ أحياناً وتقرؤها
        <code dir="ltr" class="inline-ltr">Theta(pi^4)</code> — اعتمد القراءة البصرية <code dir="ltr" class="inline-ltr">Θ(n⁴)</code>.<br />
        <strong>3) الشريحة 12 (Case 3b):</strong> يبسط الجدول الحالة <code dir="ltr" class="inline-ltr">log_b(a) &lt; k, p &lt; 0</code> إلى
        <code dir="ltr" class="inline-ltr">Θ(n^k)</code>، بينما الحد التقاربي الدقيق في CLRS/BHS يحتفظ بالعامل اللوغاريتمي السالب
        <code dir="ltr" class="inline-ltr">Θ(n^k log^p n)</code>.
      </p>
    `;
    container.appendChild(errata);

    // Working vs. Failing (1 working + 3 failing)
    window.LabApp.renderWorkingVsFailing(container, {
      title: "مقارنة عملية: التطبيق الصحيح مقابل 3 أخطاء شائعة",
      subtitle: "نفس المعادلات تكشف الفرق بين الفحص الصارم للشروط وبين التطبيق الأعمى.",
      working: {
        title: "Extended Master (p = −1) + Strengthened Induction (d = 34)",
        summary: "فحص صريح لقيمة p السالبة يعطي Θ(n log log n)، وفي تمرين CLRS 4.3-6 نقوّي الفرض بطرح الثابت d = 34 ليتلاشى الانزياح +17 تماماً.",
        metrics: "2T(n/2)+n/log n ⇒ Θ(n log log n)   |   4.3-6 ⇒ c(n−34)lg(n−34) ✓",
        code: `# 1) Extended Master handles negative p cleanly:
solve_dividing(a=2, b=2, k=1, p=-1)  # -> Case 2b: Θ(n log log n)

# 2) Strengthened inductive guess for CLRS 4.3-6:
# T(n) <= c(n - 34) * lg(n - 34)
# m = floor(n/2) + 17 - 34 <= (n - 34) / 2
# => 2c * m * lg(m) + n <= c(n - 34) * lg(n - 34) - [c(n - 34) - n]  ✓`
      },
      failingList: [
        {
          title: "Naive 3-Case Master Theorem Misapplication",
          summary: "تجاهل p = −1 يعيد Θ(n log n) بدلاً من Θ(n log log n)، وتطبيق القالب على f(n) = 2^n غير صالح لأنها ليست كثير حدود.",
          impact: "تصنيف تقاربي خاطئ",
          code: `naive_master(2, 2, 1, p=-1)  # WRONG: returns Θ(n log n)!
# T(n) = 2T(n/2) + 2^n -> NOT Θ(n^k log^p n)!
# Extended Master MUST reject non-polynomial f(n).`
        },
        {
          title: "Invalid Parameter b = 1",
          summary: "إذا كان b = 1 فإن حجم المسألة لا ينكمش (n // 1 == n) وlog_1(a) يسبب قسمة على صفر ثم RecursionError حقيقي.",
          impact: "ZeroDivisionError + RecursionError",
          code: `def divide(n, b=1):
    if n <= 1: return 1
    return 1 + divide(n // b, b)  # infinite recursion!
math.log(2, 1)  # ZeroDivisionError`
        },
        {
          title: "Weak Induction Guess on CLRS 4.3-6",
          summary: "التخمين المباشر T(n) ≤ c·n·lg n يترك حدّاً متبقياً موجباً +34c·lg n يعيق إغلاق خطوة الاستقراء بالثابت نفسه.",
          impact: "تعثر البرهان (+34c·lg n)",
          code: `# Weak guess: T(n) <= c * n * lg(n)
# 2c(n/2 + 17)lg(n/2 + 17) + n
# <= c*n*lg(n) + 34c*lg(n) + n   # STUCK!
# Fix: subtract lower-order shift d = 34`
        }
      ]
    });

    // Lab Card
    container.appendChild(buildLabCard());

    // 3-Question Micro-Check Gate -> unlocks Stage 6
    window.LabApp.renderMicroCheck(container, {
      stageId: 5,
      title: "بوابة التحقق السريع (3 أسئلة لفتح المرحلة 6)",
      description: "أجب عن جميع الأسئلة الثلاثة بدقة لفتح المرحلة 6.",
      questions: [
        {
          id: "s5_q1",
          prompt: "ما هو الحد التقاربي المحكم للعلاقة T(n) = 2T(n/4) + √n (مهمة Algo5.pdf Slide 16 Task b)؟",
          options: [
            "Θ(√n)",
            "Θ(√n log n)",
            "Θ(n)",
            "Θ(n log n)"
          ],
          answerIndex: 1,
          explanation: "لدينا log₄(2) = 0.5 و √n = n^0.5 ⇒ k = 0.5 و p = 0. يتساويان في Case 2a (p > −1)، فالنتيجة Θ(√n log n)."
        },
        {
          id: "s5_q2",
          prompt: "ما هو الحد التقاربي المحكم للعلاقة T(n) = 2T(n/2) + n / log n؟",
          options: [
            "Θ(n)",
            "Θ(n log n)",
            "Θ(n log log n)",
            "Θ(n log² n)"
          ],
          answerIndex: 2,
          explanation: "لدينا log₂(2) = 1 = k و p = −1، أي الحالة الحرجة Case 2b من النظرية الموسعة، والمجموع التوافقي يعطي Θ(n log log n)."
        },
        {
          id: "s5_q3",
          prompt: "لماذا يفشل التخمين المباشر T(n) ≤ c·n·lg n في إثبات تمرين CLRS 4.3-6: T(n) = 2T(⌊n/2⌋ + 17) + n، وكيف نقوّي الفرض الاستقرائي؟",
          options: [
            "لأن المعادلة أسّية O(2^n) وليست O(n lg n).",
            "لأن التعويض المباشر يترك حدّاً متبقياً موجباً (+34c·lg n)، ونحلّه بطرح ثابت من الحجم: T(n) ≤ c(n − d)·lg(n − d) مع d ≥ 34 (مثل d = 34).",
            "لأن نظرية ماستر تتطلب تغيير a إلى 4 ليتلاشى +17.",
            "لأننا يجب أن نضيف +17 بدلاً من طرحها: T(n) ≤ c(n + 17)·lg n."
          ],
          answerIndex: 1,
          explanation: "مع d = 34 يصبح m = ⌊n/2⌋ + 17 − 34 ≤ (n − 34)/2، فتظهر الإشارة السالبة −c(n − 34) وتبتلع +n عند c ≥ 2 و n ≥ 68."
        }
      ]
    });
  }

  registerStage5Sources();
  window.LabApp.registerStage(5, {
    title: "نظرية ماستر والتمارين غير القياسية",
    mount: mountStage5
  });
})();
