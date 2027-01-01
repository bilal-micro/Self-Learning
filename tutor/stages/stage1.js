/* ============================================================================
   Stage 1: Introduction to Algorithms & Frequency Count Method (Algo1.pdf)
   Registers into window.LabApp as 'stage-1' without mutating app shell
   ============================================================================ */
(function () {
  "use strict";

  const CHARACTERISTICS = [
    { num: 1, en: "Input", ar: "المدخلات", desc: "تستقبل صفر أو أكثر من المدخلات المحددة بوضوح قبل أو أثناء التشغيل." },
    { num: 2, en: "Output", ar: "المخرجات", desc: "يجب أن تنتج نتيجة واحدة على الأقل (1+ Output) مرتبطة بالمدخلات." },
    { num: 3, en: "Definiteness", ar: "الوضوح وعدم الغموض", desc: "كل خطوة واضحة ومحددة بدقة تامة دون أي تفسير مزدوج." },
    { num: 4, en: "Finiteness", ar: "النهائية", desc: "لا بد أن تتوقف الخوارزمية بعد عدد محدود ومنتهٍ من الخطوات." },
    { num: 5, en: "Effectiveness", ar: "الفاعلية (Time & Space)", desc: "كل عملية أساسية قابلة للتنفيذ عملياً بكفاءة في الزمن والمساحة." }
  ];

  const ALGOS = {
    swap: {
      id: "swap",
      label: "Swap(a, b)",
      meta: "O(1) Time • O(1) Space",
      slide: "Slide 5",
      fFormula: "F(n) = 3",
      sFormula: "S(n) = 3",
      bigO: "O(1)",
      spaceO: "O(1)",
      lines: [
        { code: "temp = a;", formula: "1", role: "body" },
        { code: "a = b;", formula: "1", role: "body" },
        { code: "b = temp;", formula: "1", role: "body" }
      ],
      calcF: () => 3,
      calcS: () => 3,
      spaceParts: () => ["a = 1", "b = 1", "temp = 1"],
      buildTrace: () => [
        { line: 0, exit: false, note: "نسخ قيمة a إلى المتغير المؤقت temp (خطوة 1)." },
        { line: 1, exit: false, note: "تحديث a لتصبح مساوية لقيمة b (خطوة 2)." },
        { line: 2, exit: false, note: "إسناد القيمة المؤقتة temp إلى b — اكتمل التبديل في 3 خطوات ثابتة." }
      ]
    },
    sum: {
      id: "sum",
      label: "Sum(arr, n)",
      meta: "O(n) Time • O(n) Space",
      slide: "Slide 6",
      fFormula: "F(n) = 2n + 3",
      sFormula: "S(n) = n + 3",
      bigO: "O(n)",
      spaceO: "O(n)",
      lines: [
        { code: "s = 0;", formula: "1", role: "body" },
        { code: "for (i = 0; i < n; i++)", formula: "n + 1", role: "loop" },
        { code: "    s = s + arr[i];", formula: "n", role: "body" },
        { code: "return s;", formula: "1", role: "body" }
      ],
      calcF: (n) => 2 * n + 3,
      calcS: (n) => n + 3,
      spaceParts: (n) => [`arr = ${n}`, "n = 1", "s = 1", "i = 1"],
      buildTrace: (n) => {
        const t = [{ line: 0, exit: false, note: "تهيئة المجموع s = 0 قبل بدء الحلقة." }];
        for (let i = 0; i < n; i++) {
          t.push({ line: 1, exit: false, note: `فحص شرط الحلقة: i=${i} < ${n} → TRUE (دخول التكرار #${i + 1}).` });
          t.push({ line: 2, exit: false, note: `جسم الحلقة: إضافة arr[${i}] إلى المجموع s.` });
        }
        t.push({ line: 1, exit: true, note: `فحص الخروج: i=${n} < ${n} → FALSE! هذه هي المرة الـ (+1) الإضافية التي يغفلها الكثيرون.` });
        t.push({ line: 3, exit: false, note: "إرجاع الناتج النهائي s." });
        return t;
      }
    },
    add_matrix: {
      id: "add_matrix",
      label: "Add_matrix(A, B, n)",
      meta: "O(n²) Time • O(n²) Space",
      slide: "Slide 7",
      fFormula: "F(n) = 2n² + 2n + 1",
      sFormula: "S(n) = 3n² + 3",
      bigO: "O(n²)",
      spaceO: "O(n²)",
      lines: [
        { code: "for (r = 0; r < n; r++)", formula: "n + 1", role: "loop" },
        { code: "    for (c = 0; c < n; c++)", formula: "n(n+1) = n²+n", role: "loop" },
        { code: "        Res[r,c] = A[r,c] + B[r,c];", formula: "n²", role: "body" }
      ],
      calcF: (n) => 2 * n * n + 2 * n + 1,
      calcS: (n) => 3 * n * n + 3,
      spaceParts: (n) => [`A = ${n * n}`, `B = ${n * n}`, `Res = ${n * n}`, "n = 1", "r = 1", "c = 1"],
      buildTrace: (n) => {
        const t = [];
        for (let r = 0; r < n; r++) {
          t.push({ line: 0, exit: false, note: `الحلقة الخارجية: r=${r} < ${n} → TRUE (صف #${r + 1}).` });
          for (let c = 0; c < n; c++) {
            t.push({ line: 1, exit: false, note: `الحلقة الداخلية (r=${r}): c=${c} < ${n} → TRUE.` });
            t.push({ line: 2, exit: false, note: `حساب Res[${r},${c}] = A[${r},${c}] + B[${r},${c}].` });
          }
          t.push({ line: 1, exit: true, note: `خروج الحلقة الداخلية (r=${r}): c=${n} < ${n} → FALSE (+1 لكل صف).` });
        }
        t.push({ line: 0, exit: true, note: `خروج الحلقة الخارجية: r=${n} < ${n} → FALSE (المرة +1 الأخيرة).` });
        return t;
      }
    },
    multiply_matrix: {
      id: "multiply_matrix",
      label: "Multiply_matrix(A, B, n)",
      meta: "O(n³) Time • O(n²) Space",
      slide: "Slide 8",
      fFormula: "F(n) = 2n³ + 3n² + 2n + 1",
      sFormula: "S(n) = 3n² + 4",
      bigO: "O(n³)",
      spaceO: "O(n²)",
      lines: [
        { code: "for (i = 0; i < n; i++)", formula: "n + 1", role: "loop" },
        { code: "    for (j = 0; j < n; j++)", formula: "n(n+1) = n²+n", role: "loop" },
        { code: "        Res[i,j] = 0;", formula: "n²", role: "body" },
        { code: "        for (k = 0; k < n; k++)", formula: "n²(n+1) = n³+n²", role: "loop" },
        { code: "            Res[i,j] += A[i,k]*B[k,j];", formula: "n³", role: "body" }
      ],
      calcF: (n) => 2 * n * n * n + 3 * n * n + 2 * n + 1,
      calcS: (n) => 3 * n * n + 4,
      spaceParts: (n) => [`A = ${n * n}`, `B = ${n * n}`, `Res = ${n * n}`, "n = 1", "i = 1", "j = 1", "k = 1"],
      buildTrace: (n) => {
        const t = [];
        for (let i = 0; i < n; i++) {
          t.push({ line: 0, exit: false, note: `حلقة i الخارجية: i=${i} < ${n} → TRUE.` });
          for (let j = 0; j < n; j++) {
            t.push({ line: 1, exit: false, note: `حلقة j الوسطى (i=${i}): j=${j} < ${n} → TRUE.` });
            t.push({ line: 2, exit: false, note: `تصفير العنصر Res[${i},${j}] = 0.` });
            for (let k = 0; k < n; k++) {
              t.push({ line: 3, exit: false, note: `حلقة k الداخلية: k=${k} < ${n} → TRUE.` });
              t.push({ line: 4, exit: false, note: `ضرب وجمع: Res[${i},${j}] += A[${i},${k}] * B[${k},${j}].` });
            }
            t.push({ line: 3, exit: true, note: `خروج حلقة k: k=${n} < ${n} → FALSE (+1 لكل خلية).` });
          }
          t.push({ line: 1, exit: true, note: `خروج حلقة j: j=${n} < ${n} → FALSE (+1 لكل صف).` });
        }
        t.push({ line: 0, exit: true, note: `خروج حلقة i: i=${n} < ${n} → FALSE (+1 الأخيرة).` });
        return t;
      }
    }
  };

  const MICRO_CHECK = [
    {
      id: "q1",
      prompt: "1) في طريقة <span class='ltr-inline'>Frequency Count Method</span>، لماذا نعدّ السطر <code class='ltr-inline'>for(i = 0; i &lt; n; i++)</code> بقيمة <code class='ltr-inline'>n + 1</code> بينما يُعدّ جسم الحلقة بقيمة <code class='ltr-inline'>n</code>؟",
      options: [
        { key: "a", text: "لأن المتغير i يستهلك خانة ذاكرة إضافية داخل الجدول." },
        { key: "b", text: "لأن شرط الحلقة يُفحص n مرة وتكون نتيجته TRUE (فيدخل الجسم)، ثم يُفحص مرة أخيرة (+1) وتكون FALSE فيخرج من الحلقة." },
        { key: "c", text: "لأن المترجم (Compiler) يكرر تنفيذ الحلقة الأولى دائماً مرتين في البداية." },
        { key: "d", text: "لأن جملة return داخل الدالة تُدمج حسابياً مع رأس الحلقة." }
      ],
      answer: "b",
      explainOk: "ممتاز! الفحوصات الـ n الأولى تعيد TRUE وتُشغّل الجسم، ثم الفحص رقم (n+1) يعيد FALSE ويكسر الحلقة دون تنفيذ الجسم.",
      explainNo: "السبب الحقيقي هو الفحص الأخير الفاشل: يتحقق الشرط i < n عدد n من المرات بنجاح (TRUE)، ثم يُفحص مرة أخيرة (+1) عندما تصبح i == n فيعيد FALSE للخروج."
    },
    {
      id: "q2",
      prompt: "2) وفقاً للشريحة 8 من <code class='ltr-inline'>Algo1.pdf</code>، ما هي المعادلة الدقيقة لكلٍّ من <code class='ltr-inline'>F(n)</code> و <code class='ltr-inline'>S(n)</code> لخوارزمية <code class='ltr-inline'>Multiply_matrix(A, B, n)</code>؟",
      options: [
        { key: "a", text: "<span class='ltr-inline'>F(n) = 2n³ + 2n² + n</span> و <span class='ltr-inline'>S(n) = 3n² + 3</span>" },
        { key: "b", text: "<span class='ltr-inline'>F(n) = n³ + n² + n</span> و <span class='ltr-inline'>S(n) = n³ + 4</span>" },
        { key: "c", text: "<span class='ltr-inline'>F(n) = 2n³ + 3n² + 2n + 1</span> و <span class='ltr-inline'>S(n) = 3n² + 4</span>" },
        { key: "d", text: "<span class='ltr-inline'>F(n) = 2n² + 2n + 1</span> و <span class='ltr-inline'>S(n) = 3n² + 3</span>" }
      ],
      answer: "c",
      explainOk: "دقيق 100%! مجموع الأسطر: (n+1) + (n²+n) + n² + (n³+n²) + n³ = 2n³ + 3n² + 2n + 1. والمساحة: ثلاث مصفوفات (3n²) + 4 متغيرات (n, i, j, k).",
      explainNo: "تذكّر أن لدينا ثلاث حلقات متداخلة مع تصفير Res[i,j]=0 (n²) و4 متغيرات قياسية (n, i, j, k). الصحيح هو F(n)=2n³+3n²+2n+1 وS(n)=3n²+4."
    },
    {
      id: "q3",
      prompt: "3) أيٌّ من العبارات التالية تُمثّل الفرق الصحيح بين تحليل الخوارزمية (<span class='ltr-inline'>Algorithm Analysis</span>) واختبار البرنامج (<span class='ltr-inline'>Program Testing</span>)؟",
      options: [
        { key: "a", text: "التحليل يستخدم دوال الزمن والمساحة (Time/Space Functions) وهو مستقل عن العتاد، بينما الاختبار يقيس الوقت الفعلي والبايتات وهو مرتبط بالعتاد." },
        { key: "b", text: "التحليل يتطلب كتابة الكود بلغة C أو Python وتشغيله على جهاز سريع أولاً." },
        { key: "c", text: "الاختبار مستقل تماماً عن نوع المعالج أو نظام التشغيل بينما التحليل يعتمد عليهما." },
        { key: "d", text: "كلاهما يعطي نفس الرقم الثابت بالثواني على كل أجهزة الحاسوب." }
      ],
      answer: "a",
      explainOk: "إجابة صحيحة! كما في Algo1.pdf الشريحة 3: التحليل مرحلة تصميم (Hardware Independent) بدوال F(n)/S(n)، والاختبار مرحلة تنفيذ (Hardware Dependent) بـ Watch Time وBytes.",
      explainNo: "راجع الشكل 1.1: تحليل الخوارزمية يتم نظرياً عبر دوال F(n) و S(n) بمعزل عن العتاد، أما اختبار البرنامج فيقيس Watch Time و Bytes ويتأثر مباشرة بالجهاز."
    }
  ];

  const LAB_ITEMS = [
    {
      id: "stage1-docker-broken",
      title: "تشغيل التجربة المعطوبة (Finiteness Violation + O(n³) SLA Breach)",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage01_frequency/broken_demo.py",
      cmdLocal: "python3 lab/stage01_frequency/broken_demo.py"
    },
    {
      id: "stage1-docker-fixed",
      title: "التحقق من العدادات الدقيقة (Exact Assertions: Swap, Sum, Add, Multiply)",
      cmdDocker: "docker compose -f lab/docker-compose.yml run --rm daa-lab python stage01_frequency/fixed_demo.py",
      cmdLocal: "python3 lab/stage01_frequency/fixed_demo.py"
    }
  ];

  function buildMarkup() {
    return `
      <!-- Hero Banner -->
      <section class="stage-hero" aria-labelledby="s1-title">
        <div>
          <span class="eyebrow-tag" dir="ltr">STAGE 1 OF 9 • ALGO1.PDF (SLIDES 1–8)</span>
          <h1 id="s1-title" class="hero-title">مقدمة في الخوارزميات وطريقة عدّ التكرار (<span class="ltr-inline">Frequency Count Method</span>)</h1>
          <p class="hero-lead">
            في هذه المرحلة الأولى ستتعلم كيف تفكر كمهندس خوارزميات لا كمجرّد كاتب كود: ما الفرق الجوهري بين
            <span class="ltr-inline">Algorithm</span> و<span class="ltr-inline">Program</span>، ما الخصائص الخمس التي تجعل
            الحل خوارزمية صحيحة، وكيف تحسب <code class="ltr-inline">F(n)</code> و<code class="ltr-inline">S(n)</code> سطراً بسطر بدقة رياضية.
          </p>
          <ul class="objectives-list">
            <li>التمييز العملي بين مرحلة التصميم (<span class="ltr-inline">Hardware Independent</span>) ومرحلة التنفيذ (<span class="ltr-inline">Hardware Dependent</span>).</li>
            <li>استيعاب الخصائص الـ5 للخوارزمية مع التركيز على <span class="ltr-inline">Finiteness</span> و<span class="ltr-inline">Effectiveness</span>.</li>
            <li>إتقان حساب الزمن والمساحة على <code>Swap</code> و<code>Sum</code> و<code>Add_matrix</code> و<code>Multiply_matrix</code>.</li>
          </ul>
        </div>
        <div class="hero-meta-grid">
          <div class="meta-tile">
            <span class="meta-tile-label">المرجع الأساسي</span>
            <span class="meta-tile-value" dir="ltr">Algo1.pdf (S1–S8)</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">الخوارزميات المغطّاة</span>
            <span class="meta-tile-value">4 أمثلة + تمرين</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">شرط فتح المرحلة 2</span>
            <span class="meta-tile-value">2 / 3 في Micro-Check</span>
          </div>
          <div class="meta-tile">
            <span class="meta-tile-label">المختبر الحقيقي</span>
            <span class="meta-tile-value" dir="ltr">Docker + Python 3.11</span>
          </div>
        </div>
      </section>

      <!-- Source Figures 1.1 & 1.2 + 5 Characteristics -->
      <section class="card" aria-labelledby="s1-concepts-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">CONCEPTUAL FOUNDATIONS • SOURCE FIGURES</span>
            <h2 id="s1-concepts-title" class="card-title">الخوارزمية مقابل البرنامج ودورة حل المشكلات</h2>
            <p class="card-desc">
              تعريف المقرر (<code class="ltr-inline">Algo1.pdf</code>، الشريحة 3): <strong>الخوارزمية</strong> هي مجموعة محددة ومنتهية
              من الخطوات الواضحة لحل مشكلة أو إجراء حساب، ومستقلة تماماً عن سرعة الجهاز أو لغة البرمجة.
            </p>
          </div>
          <button type="button" class="btn btn-accent-outline btn-compact" data-open-source-layer="1">عرض مصدر الشريحة</button>
        </div>

        <div class="figure-grid">
          <figure class="source-figure">
            <img src="assets/fig1_1_algo_vs_program.svg" alt="Figure 1.1: Algorithm vs Program 5-row comparison from Algo1.pdf Slide 3" width="920" height="430" />
            <figcaption><strong>شكل 1.1:</strong> المقارنة الدقيقة ذات الصفوف الخمسة بين <span class="ltr-inline">Algorithm</span> و<span class="ltr-inline">Program</span> من <span class="ltr-inline">Algo1.pdf</span> (الشريحة 3). لاحظ كيف يُقاس التصميم بدوال <span class="ltr-inline">F(n)/S(n)</span> وليس بالثواني.</figcaption>
          </figure>
          <figure class="source-figure">
            <img src="assets/fig1_2_problem_solving_cycle.svg" alt="Figure 1.2: 7-Step Problem Solving Cycle from Algo1.pdf Slide 3" width="960" height="400" />
            <figcaption><strong>شكل 1.2:</strong> دورة حل المشكلات من 7 خطوات (<span class="ltr-inline">Algo1.pdf</span>، الشريحة 3). الخطوات 1–5 تقع في مرحلة التصميم (الخوارزمية)، بينما الخطوتان 6–7 في مرحلة التنفيذ (البرنامج).</figcaption>
          </figure>
        </div>

        <h3 style="margin:22px 0 4px;font-size:1.05rem;">الخصائص الخمس الأساسية للخوارزمية (<span class="ltr-inline">Algo1.pdf</span> — الشريحة 4)</h3>
        <div class="char-grid">
          ${CHARACTERISTICS.map((c) => `
            <article class="char-card">
              <span class="char-num">${c.num}</span>
              <span class="char-title-en">${c.en}</span>
              <span class="char-title-ar">${c.ar}</span>
              <p class="char-desc">${c.desc}</p>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- Interactive Frequency Count Line-by-Line Stepper -->
      <section class="card" aria-labelledby="s1-stepper-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">INTERACTIVE LAB • FREQUENCY COUNT STEPPER</span>
            <h2 id="s1-stepper-title" class="card-title">محاكي عدّ التكرار سطراً بسطر (<span class="ltr-inline">F(n)</span> و<span class="ltr-inline">S(n)</span>)</h2>
            <p class="card-desc">
              اختر إحدى الخوارزميات الأربع وحرّك شريط <code class="ltr-inline">n</code> بين 1 و10، ثم اضغط
              <strong>خطوة (Step)</strong> لتشاهد لحظياً كيف يُعدّ كل سطر، ولماذا ينتهي رأس الحلقة بقيمة <code class="ltr-inline">n + 1</code>.
            </p>
          </div>
          <span class="eyebrow-tag" id="fc-slide-tag" dir="ltr">Algo1.pdf • Slide 6</span>
        </div>

        <div class="algo-tabs" id="fc-algo-tabs" role="tablist" aria-label="اختر الخوارزمية">
          ${Object.values(ALGOS).map((a) => `
            <button type="button" class="algo-tab" role="tab" data-algo="${a.id}">
              <span class="algo-tab-name">${a.label}</span>
              <span class="algo-tab-meta">${a.meta}</span>
            </button>
          `).join("")}
        </div>

        <div class="stepper-controls-bar">
          <div class="n-slider-group">
            <label for="fc-n-slider" style="font-weight:700;font-size:0.9rem;">حجم المدخل <code class="ltr-inline">n</code>:</label>
            <input type="range" id="fc-n-slider" min="1" max="10" value="3" />
            <span id="fc-n-badge" class="n-value-badge">n = 3</span>
          </div>
          <div class="playback-buttons">
            <button type="button" id="fc-step-btn" class="btn btn-primary btn-compact">خطوة (Step)</button>
            <button type="button" id="fc-play-btn" class="btn btn-secondary btn-compact">تشغيل تدريجي</button>
            <button type="button" id="fc-run-btn" class="btn btn-secondary btn-compact">تشغيل كامل (Run)</button>
            <button type="button" id="fc-reset-btn" class="btn btn-secondary btn-compact">إعادة</button>
          </div>
        </div>

        <div class="fc-workspace">
          <div class="fc-table-wrap">
            <table class="fc-table" aria-label="جدول عدّ التكرار للخوارزمية المختارة">
              <thead>
                <tr>
                  <th>Pseudocode Statement</th>
                  <th style="text-align:center">Role</th>
                  <th style="text-align:center">Formula</th>
                  <th style="text-align:center">Executed</th>
                </tr>
              </thead>
              <tbody id="fc-tbody"></tbody>
            </table>
          </div>

          <div class="fc-side-panel">
            <div class="metric-pair">
              <div class="metric-card">
                <span class="metric-label">الزمن <span class="ltr-inline">Time F(n)</span></span>
                <div class="metric-formula" id="fc-f-formula">F(n) = 2n + 3</div>
                <div class="metric-live" id="fc-f-live">0 / 9</div>
                <div class="metric-sub" id="fc-f-bigo">Asymptotic: O(n)</div>
              </div>
              <div class="metric-card">
                <span class="metric-label">المساحة <span class="ltr-inline">Space S(n)</span></span>
                <div class="metric-formula space" id="fc-s-formula">S(n) = n + 3</div>
                <div class="metric-live" id="fc-s-live">6</div>
                <div class="metric-sub" id="fc-s-bigo">Asymptotic: O(n)</div>
              </div>
            </div>

            <div class="spotlight-box" id="fc-spotlight" aria-live="polite">
              اضغط <strong>خطوة</strong> أو <strong>تشغيل</strong> لبدء تتبّع التنفيذ سطراً بسطر.
            </div>

            <div class="space-breakdown">
              <h4>تفصيل وحدات المساحة (<span class="ltr-inline">Space Complexity</span>):</h4>
              <div class="space-chips" id="fc-space-chips"></div>
              <div class="progress-bar-track" aria-hidden="true">
                <div class="progress-bar-fill" id="fc-progress-fill"></div>
              </div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:5px;" id="fc-progress-text" class="tabular-nums">التقدم: 0 من 0 خطوة</div>
            </div>
          </div>
        </div>

        <div class="slide5-note">
          <span><strong>قاعدة ذهبية من الشريحة 5 (<code class="ltr-inline">Algo1.pdf</code>):</strong> في <span class="ltr-inline">Frequency Count Method</span> تُحسب عبارة الإسناد الحسابي المركّبة كخطوة واحدة فقط:</span>
          <span class="ltr-inline" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <code>x = 2 * 3 - (y + 2);</code>
            <span class="pill-bad">≠ 4</span>
            <span class="pill-good">= 1 step</span>
          </span>
        </div>
      </section>

      <!-- Source Figure 1.3 Complete Reference Sheet -->
      <section class="card" aria-labelledby="s1-fig13-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REFERENCE CHEAT SHEET • FIGURE 1.3</span>
            <h2 id="s1-fig13-title" class="card-title">الملخص البصري الكامل لجداول الشرائح 5–8</h2>
            <p class="card-desc">احتفظ بهذه المقارنة كمرجع سريع أثناء حل التمارين والاختبارات؛ الصفوف الكهرمانية تمثّل رؤوس الحلقات (<span class="ltr-inline">n+1</span>).</p>
          </div>
        </div>
        <figure class="source-figure is-wide">
          <img src="assets/fig1_3_frequency_tables.svg" alt="Figure 1.3: Frequency Count tables for Swap, Sum, Add_matrix, and Multiply_matrix from Algo1.pdf Slides 5 to 8" width="980" height="620" />
          <figcaption><strong>شكل 1.3:</strong> جداول <span class="ltr-inline">Time F(n)</span> و<span class="ltr-inline">Space S(n)</span> الدقيقة للخوارزميات الأربع من <span class="ltr-inline">Algo1.pdf</span> (الشرائح 5–8)، بما في ذلك تمرين الشريحة 8 (<code class="ltr-inline">Multiply_matrix</code>).</figcaption>
        </figure>
      </section>

      <!-- Working vs. Failing Side-by-Side Comparison Card -->
      <section class="card" aria-labelledby="s1-contrast-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">WORKING VS. FAILING CONTRAST</span>
            <h2 id="s1-contrast-title" class="card-title">مثال سليم مقابل مثال معطوب: أين ينهار التحليل أو التنفيذ؟</h2>
            <p class="card-desc">تعلّم التمييز بين خوارزمية سليمة مكتملة الشروط، وبين أشهر خطأين يقع فيهما المبتدئون عملياً ونظرياً.</p>
          </div>
        </div>

        <div class="contrast-grid">
          <article class="contrast-card working">
            <span class="contrast-badge working">✓ مثال سليم — Working</span>
            <h3 style="margin:0;font-size:1.02rem;"><code>Sum(arr, n)</code> — تحقق كل الخصائص + عدّ دقيق</h3>
            <pre class="code-block">Algorithm Sum(arr, n) {
  s = 0;                  // 1
  for (i = 0; i &lt; n; i++) // n + 1  (n TRUE + 1 FALSE)
    s = s + arr[i];       // n
  return s;               // 1
}
// Exact F(n) = 2n + 3    → O(n)
// Exact S(n) = n + 3     → O(n)</pre>
            <p style="margin:0;font-size:0.89rem;color:var(--text-muted);">
              الشرط <code>i &lt; n</code> مضمون التوقف (<strong>Finiteness</strong>)، وخطوة الزيادة <code>i++</code> واضحة (<strong>Definiteness</strong>)،
              والفحص الأخير الفاشل محسوب بدقة في <code>F(n)</code>.
            </p>
          </article>

          <article class="contrast-card failing">
            <span class="contrast-badge failing">✗ مثال معطوب — Failing</span>
            <div class="mini-tabs" role="tablist" aria-label="أنواع الخطأ">
              <button type="button" class="mini-tab is-active" data-fail-tab="finiteness">(a) خرق Finiteness</button>
              <button type="button" class="mini-tab" data-fail-tab="offbyone">(b) خطأ +1 Off-By-One</button>
            </div>
            <div id="failing-pane-body"></div>
          </article>
        </div>
      </section>

      <!-- Real Runtime Lab Command Bridge -->
      <section class="card" aria-labelledby="s1-lab-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">REAL RUNTIME LAB • DOCKER + PYTHON 3.11</span>
            <h2 id="s1-lab-title" class="card-title">جسر المختبر الحقيقي (<code class="ltr-inline">lab/stage01_frequency/</code>)</h2>
            <p class="card-desc">
              لا تكتفِ بالمحاكاة داخل المتصفح! شغّل الكود الحقيقي على جهازك لترى <code class="ltr-inline">TimeoutError: Finiteness violated</code>
              وانهيار زمن <code class="ltr-inline">O(n³)</code> مقارنةً بـ <code class="ltr-inline">O(n²)</code> عند <code class="ltr-inline">n=180</code>،
              ثم تحقّق من تطابق العدادات الدقيقة في <code class="ltr-inline">fixed_demo.py</code>.
            </p>
          </div>
          <button type="button" class="btn btn-secondary btn-compact" data-open-source-layer="4">توثيق Python / Docker</button>
        </div>

        <div class="lab-command-list" id="s1-lab-list">
          ${LAB_ITEMS.map((item) => `
            <div class="lab-cmd-item">
              <div class="lab-cmd-top">
                <label class="lab-check-label">
                  <input type="checkbox" data-lab-id="${item.id}" />
                  <span>${item.title}</span>
                </label>
                <span class="eyebrow-tag" style="font-size:0.7rem;" dir="ltr">tutor/${item.id.includes("broken") ? "lab/stage01_frequency/broken_demo.py" : "lab/stage01_frequency/fixed_demo.py"}</span>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdDocker}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-copy-cmd="${item.cmdDocker}">نسخ Docker</button>
              </div>
              <div class="cmd-row">
                <pre><code>${item.cmdLocal}</code></pre>
                <button type="button" class="btn btn-secondary btn-compact" data-copy-cmd="${item.cmdLocal}">نسخ Python</button>
              </div>
            </div>
          `).join("")}
        </div>
        <p style="margin:12px 0 0;font-size:0.84rem;color:var(--text-muted);">
          ملاحظة: شغّل الأوامر من داخل مجلد <code class="ltr-inline">tutor/</code>. تُحفظ علامات الإنجاز تلقائياً في <code class="ltr-inline">CurriculumState.labChecklist</code>.
        </p>
      </section>

      <!-- Stage 1 Micro-Check Gate -->
      <section class="card" aria-labelledby="s1-quiz-title">
        <div class="card-header">
          <div>
            <span class="eyebrow-tag" dir="ltr">MICRO-CHECK GATE • PASS ≥ 2 / 3 TO UNLOCK STAGE 2</span>
            <h2 id="s1-quiz-title" class="card-title">بوابة التحقق السريع للمرحلة 1</h2>
            <p class="card-desc">أجب عن الأسئلة الثلاثة التالية لتأكيد إتقانك للمرحلة وفتح المرحلة الثانية (<code class="ltr-inline">Algo2.pdf</code>) تلقائياً.</p>
          </div>
        </div>

        <div class="quiz-questions" id="s1-quiz-questions">
          ${MICRO_CHECK.map((q) => `
            <article class="quiz-card" data-q-id="${q.id}">
              <h3 class="quiz-q-title">${q.prompt}</h3>
              <div class="quiz-options">
                ${q.options.map((opt) => `
                  <label class="quiz-option">
                    <input type="radio" name="s1_${q.id}" value="${opt.key}" />
                    <span>${opt.text}</span>
                  </label>
                `).join("")}
              </div>
              <div class="quiz-feedback" hidden></div>
            </article>
          `).join("")}
        </div>

        <div class="quiz-actions">
          <button type="button" id="s1-submit-quiz" class="btn btn-primary">تصحيح الإجابات</button>
          <button type="button" id="s1-go-stage2" class="btn btn-accent-outline" hidden>الانتقال إلى المرحلة 2 ←</button>
        </div>
        <div id="s1-quiz-result" class="quiz-result-banner" hidden aria-live="polite"></div>
      </section>
    `;
  }

  function renderStage1(container, app) {
    container.innerHTML = buildMarkup();

    /* ---------- State for Interactive Frequency Count Stepper ---------- */
    let currentAlgoId = "sum";
    let nVal = 3;
    let trace = [];
    let stepIndex = 0;
    let lineCounts = [];
    let timerId = null;

    const tbody = container.querySelector("#fc-tbody");
    const slideTag = container.querySelector("#fc-slide-tag");
    const nSlider = container.querySelector("#fc-n-slider");
    const nBadge = container.querySelector("#fc-n-badge");
    const fFormulaEl = container.querySelector("#fc-f-formula");
    const fLiveEl = container.querySelector("#fc-f-live");
    const fBigOEl = container.querySelector("#fc-f-bigo");
    const sFormulaEl = container.querySelector("#fc-s-formula");
    const sLiveEl = container.querySelector("#fc-s-live");
    const sBigOEl = container.querySelector("#fc-s-bigo");
    const spotlightEl = container.querySelector("#fc-spotlight");
    const spaceChipsEl = container.querySelector("#fc-space-chips");
    const progressFill = container.querySelector("#fc-progress-fill");
    const progressText = container.querySelector("#fc-progress-text");
    const playBtn = container.querySelector("#fc-play-btn");

    function stopAutoPlay() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      playBtn.textContent = "تشغيل تدريجي";
    }

    function resetTrace() {
      stopAutoPlay();
      const algo = ALGOS[currentAlgoId];
      trace = algo.buildTrace(nVal);
      stepIndex = 0;
      lineCounts = algo.lines.map(() => 0);
      renderStepperTable(-1, false);
      updateMetrics("اضغط <strong>خطوة (Step)</strong> أو <strong>تشغيل كامل</strong> لمشاهدة تنفيذ كل سطر والعدّ الحقيقي.");
    }

    function renderStepperTable(activeLine, isExit) {
      const algo = ALGOS[currentAlgoId];
      tbody.innerHTML = algo.lines.map((line, idx) => {
        const classes = ["fc-row"];
        if (line.role === "loop") classes.push("is-loop-header");
        if (idx === activeLine) classes.push(isExit ? "is-exit-check" : "is-active-step");
        const roleLabel = line.role === "loop" ? "رأس حلقة (+1)" : "عملية / جسم";
        return `
          <tr class="${classes.join(" ")}">
            <td class="fc-code-cell">${line.code}</td>
            <td style="text-align:center"><span class="fc-role-badge ${line.role}">${roleLabel}</span></td>
            <td class="fc-formula-cell">${line.formula}</td>
            <td class="fc-count-cell">${lineCounts[idx]}</td>
          </tr>
        `;
      }).join("");
    }

    function updateMetrics(noteHtml) {
      const algo = ALGOS[currentAlgoId];
      const expectedF = algo.calcF(nVal);
      const currentF = lineCounts.reduce((acc, v) => acc + v, 0);
      const expectedS = algo.calcS(nVal);

      slideTag.textContent = `Algo1.pdf • ${algo.slide}`;
      fFormulaEl.textContent = algo.fFormula;
      fLiveEl.textContent = `${currentF} / ${expectedF}`;
      fBigOEl.textContent = `Asymptotic: ${algo.bigO}`;

      sFormulaEl.textContent = algo.sFormula;
      sLiveEl.textContent = `${expectedS}`;
      sBigOEl.textContent = `Asymptotic: ${algo.spaceO}`;

      spotlightEl.innerHTML = noteHtml;
      spaceChipsEl.innerHTML = algo.spaceParts(nVal).map((p) => `<span class="space-chip">${p}</span>`).join("");

      const pct = trace.length ? Math.round((stepIndex / trace.length) * 100) : 0;
      progressFill.style.width = `${pct}%`;
      progressText.textContent = `التقدم: ${stepIndex} من ${trace.length} خطوة (${pct}%)`;
    }

    function advanceOneStep() {
      if (stepIndex >= trace.length) {
        stopAutoPlay();
        return false;
      }
      const ev = trace[stepIndex];
      lineCounts[ev.line] += 1;
      stepIndex += 1;
      renderStepperTable(ev.line, ev.exit);
      const prefix = ev.exit
        ? "<strong>⚠ لحظة الخروج (+1):</strong> "
        : "<strong>تتبع السطر:</strong> ";
      updateMetrics(prefix + ev.note);
      if (stepIndex >= trace.length) {
        stopAutoPlay();
      }
      return true;
    }

    function runAll() {
      stopAutoPlay();
      const algo = ALGOS[currentAlgoId];
      trace = algo.buildTrace(nVal);
      lineCounts = algo.lines.map(() => 0);
      trace.forEach((ev) => {
        lineCounts[ev.line] += 1;
      });
      stepIndex = trace.length;
      const last = trace[trace.length - 1] || { line: -1, exit: false };
      renderStepperTable(last.line, last.exit);
      updateMetrics(
        `<strong>✓ اكتمل الحساب الكامل عند <code class="ltr-inline">n=${nVal}</code>:</strong> تطابقت الخطوات المنفّذة (${algo.calcF(nVal)}) تماماً مع معادلة <code>${algo.fFormula}</code>.`
      );
    }

    function syncAlgoTabs() {
      container.querySelectorAll("[data-algo]").forEach((btn) => {
        const active = btn.dataset.algo === currentAlgoId;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    container.querySelectorAll("[data-algo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentAlgoId = btn.dataset.algo;
        syncAlgoTabs();
        resetTrace();
      });
    });

    nSlider.addEventListener("input", () => {
      nVal = Number(nSlider.value);
      nBadge.textContent = `n = ${nVal}`;
      resetTrace();
      renderFailingPane(currentFailTab);
    });

    container.querySelector("#fc-step-btn").addEventListener("click", advanceOneStep);
    container.querySelector("#fc-run-btn").addEventListener("click", runAll);
    container.querySelector("#fc-reset-btn").addEventListener("click", resetTrace);
    playBtn.addEventListener("click", () => {
      if (timerId !== null) {
        stopAutoPlay();
        return;
      }
      if (stepIndex >= trace.length) resetTrace();
      const speed = trace.length > 200 ? 16 : trace.length > 40 ? 45 : 280;
      playBtn.textContent = "إيقاف مؤقت";
      timerId = window.setInterval(() => {
        if (!advanceOneStep()) stopAutoPlay();
      }, speed);
    });

    /* ---------- Failing Pane Switcher ---------- */
    let currentFailTab = "finiteness";
    const failBody = container.querySelector("#failing-pane-body");

    function renderFailingPane(tab) {
      currentFailTab = tab;
      container.querySelectorAll("[data-fail-tab]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.failTab === tab);
      });

      if (tab === "finiteness") {
        failBody.innerHTML = `
          <h3 style="margin:0;font-size:1.02rem;">خرق خاصية النهائية (<span class="ltr-inline">Finiteness Violation</span>)</h3>
          <pre class="code-block">Algorithm Broken_Sum(arr, n) {
  i = 0; s = 0;
  while (i != n) {        // ✗ BUG: never terminates for odd n!
    s = s + arr[i % n];
    i = i + 2;            // skips n when n is odd (e.g. n = 5)
  }
  return s;
}
// Runtime Result: TimeoutError: Finiteness violated (alarm=2s)</pre>
          <p style="margin:0;font-size:0.89rem;color:var(--text-muted);">
            عندما يكون <code>n</code> فردياً يقفز <code>i</code> من <code>0 → 2 → 4 → 6</code> متجاوزاً <code>5</code> للأبد!
            هذا يُبطل تعريف الخوارزمية ويظهر حقيقياً في <code>broken_demo.py</code>.
          </p>
        `;
      } else {
        const addExact = 2 * nVal * nVal + 2 * nVal + 1;
        const addWrong = 2 * nVal * nVal + nVal;
        const mulExact = 2 * nVal ** 3 + 3 * nVal ** 2 + 2 * nVal + 1;
        const mulWrong = 2 * nVal ** 3 + 2 * nVal ** 2 + nVal;
        failBody.innerHTML = `
          <h3 style="margin:0;font-size:1.02rem;">الخطأ الكلاسيكي: عدّ رأس الحلقة <code class="ltr-inline">n</code> بدل <code class="ltr-inline">n+1</code> (عند <code class="ltr-inline">n=${nVal}</code>)</h3>
          <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">
            إهمال فحص الخروج الفاشل (<code class="ltr-inline">+1</code>) يُسقط <code class="ltr-inline">n+1</code> خطوة في جمع المصفوفات و<code class="ltr-inline">n²+n+1</code> في ضرب المصفوفات:
          </p>
          <table class="delta-table">
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>Exact F(n)</th>
                <th>Student Mistake</th>
                <th>Error Delta (Δ)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Add_matrix</td>
                <td>${addExact}</td>
                <td>${addWrong}</td>
                <td class="delta-err">-${nVal + 1} (n+1)</td>
              </tr>
              <tr>
                <td>Multiply_matrix</td>
                <td>${mulExact}</td>
                <td>${mulWrong}</td>
                <td class="delta-err">-${nVal * nVal + nVal + 1} (n²+n+1)</td>
              </tr>
            </tbody>
          </table>
          <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">
            حرّك شريط <code>n</code> بالأعلى لملاحظة كيف يتضخم الفرق <code>Δ</code> تربيعياً في <code>Multiply_matrix</code>!
          </p>
        `;
      }
    }

    container.querySelectorAll("[data-fail-tab]").forEach((btn) => {
      btn.addEventListener("click", () => renderFailingPane(btn.dataset.failTab));
    });

    /* ---------- Source Drawer & Copy Command Bindings ---------- */
    container.querySelectorAll("[data-open-source-layer]").forEach((btn) => {
      btn.addEventListener("click", () => app.openSourceDrawer(btn.dataset.openSourceLayer));
    });

    container.querySelectorAll("[data-copy-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => app.copyText(btn.dataset.copyCmd));
    });

    /* ---------- Lab Checklist Persistence ---------- */
    const initialState = app.getState();
    container.querySelectorAll("[data-lab-id]").forEach((cb) => {
      const id = cb.dataset.labId;
      cb.checked = Boolean(initialState.labChecklist && initialState.labChecklist[id]);
      cb.addEventListener("change", () => {
        const latest = app.getState();
        app.updateState({
          labChecklist: { ...latest.labChecklist, [id]: cb.checked }
        });
      });
    });

    /* ---------- Micro-Check Gate ---------- */
    const submitBtn = container.querySelector("#s1-submit-quiz");
    const goStage2Btn = container.querySelector("#s1-go-stage2");
    const resultBanner = container.querySelector("#s1-quiz-result");

    function showPassBanner(score) {
      resultBanner.hidden = false;
      resultBanner.className = "quiz-result-banner passed";
      resultBanner.innerHTML = `
        <span><strong>🎉 رائع! نتيجتك ${score} / 3</strong> — اجتزت بوابة التحقق وتم فتح المرحلة 2 تلقائياً وحفظ التقدم.</span>
      `;
      goStage2Btn.hidden = false;
    }

    if (initialState.completedMicroChecks && initialState.completedMicroChecks["stage-1"]) {
      const savedScore = initialState.stageScores["stage-1"] ?? 3;
      showPassBanner(savedScore);
    }

    goStage2Btn.addEventListener("click", () => app.navigateTo("stage-2"));

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      MICRO_CHECK.forEach((q) => {
        const card = container.querySelector(`[data-q-id="${q.id}"]`);
        const checked = container.querySelector(`input[name="s1_${q.id}"]:checked`);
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
      app.completeMicroCheck("stage-1", score, passed);

      if (passed) {
        showPassBanner(score);
      } else {
        resultBanner.hidden = false;
        resultBanner.className = "quiz-result-banner failed";
        resultBanner.innerHTML = `
          <span><strong>نتيجتك ${score} / 3</strong> — تحتاج إلى 2/3 على الأقل لفتح المرحلة 2. راجع الملاحظات بالأعلى ثم أعد المحاولة.</span>
        `;
      }
    });

    /* Initialize Defaults */
    syncAlgoTabs();
    resetTrace();
    renderFailingPane("finiteness");
  }

  window.LabApp.registerStage("stage-1", {
    title: "مقدمة في الخوارزميات وطريقة عدّ التكرار",
    render: renderStage1
  });
})();
