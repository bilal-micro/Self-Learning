/* CS301 Stage 1 — Intro to Algorithms & Frequency Count Method */
(function () {
  "use strict";

  const PIPELINE_STAGES = [
    {
      num: 1,
      ar: "فهم وصياغة المسألة",
      en: "Understand & Formulate",
      deliverables: [
        "تحديد المدخلات (Input) والمخرجات المتوقعة (Output) بدقة.",
        "توثيق القيود وحدود حجم البيانات n والحالات الحدية.",
        "صياغة معيار صحة واضح يسهل التحقق منه."
      ],
      note: "تطابق هذه المرحلة بداية التصميم في Algo1.pdf (Define & Analyse the problem)."
    },
    {
      num: 2,
      ar: "اختيار الاستراتيجية",
      en: "Strategy Selection",
      deliverables: [
        "اختيار النموذج الخوارزمي المناسب (Brute Force, Divide & Conquer, Greedy, DP...).",
        "اختيار تراكيب البيانات الملائمة للذاكرة والزمن.",
        "الهدف الصحيح لحلقة التغذية الراجعة عند اكتشاف عنق زجاجة بنيوي."
      ],
      note: "عندما يفشل الأداء في المرحلة 6 بسبب التعقيد الجوهري، نعود إلى هنا وليس إلى المرحلة 4."
    },
    {
      num: 3,
      ar: "التحليل النظري",
      en: "Theoretical Analysis",
      deliverables: [
        "اشتقاق دالة عدّ التكرار F(n) ودالة المساحة S(n) بطريقة Frequency Count.",
        "تصنيف النمو التقاربي باستخدام O / Ω / Θ باستقلالية عن العتاد.",
        "رفض الحلول ذات التعقيد غير المقبول قبل كتابة أي سطر كود."
      ],
      note: "يمثّل هذا الفاصل بين «الخوارزمية» (مرحلة التصميم) و«البرنامج» (مرحلة التنفيذ)."
    },
    {
      num: 4,
      ar: "التنفيذ البرمجي",
      en: "Implementation",
      deliverables: [
        "ترجمة الـ Pseudocode إلى برنامج بلغة فعلية مثل Python أو C++.",
        "الانتباه لتفاصيل اللغة، أنواع البيانات، والذاكرة الحقيقية.",
        "تحذير: لا ترقّع الكود هنا لحل مشكلة تعقيد O(n^3) أو تسريب مساحة!"
      ],
      note: "البرنامج مرتبط بالعتاد ولغة البرمجة وبيئة التشغيل."
    },
    {
      num: 5,
      ar: "التقييم التجريبي",
      en: "Empirical Evaluation",
      deliverables: [
        "تشغيل اختبارات أداء فعلية (Benchmarks) عبر أحجام مدخلات متزايدة.",
        "قياس زمن الساعة الحقيقي واستهلاك الذاكرة (Watch Time & Bytes).",
        "مقارنة السلوك الفعلي بالتنبؤ النظري من المرحلة 3."
      ],
      note: "في هذا المختبر ننفّذ ذلك داخل حاوية Docker مقيّدة بـ 128MB RAM."
    },
    {
      num: 6,
      ar: "التشخيص وعنق الزجاجة",
      en: "Profiling & Bottlenecks",
      deliverables: [
        "رصد الحلقات الداخلية الساخنة (Hotspots) والتخصيصات المفرطة للذاكرة.",
        "تحديد ما إذا كان البطء ناتجاً عن خطأ تنفيذي بسيط أم عن استراتيجية غير ملائمة.",
        "إطلاق حلقة التغذية الراجعة نحو المرحلة 2 عند ثبوت قصور الاستراتيجية."
      ],
      note: "نقطة انطلاق حلقة التغذية الراجعة (Feedback Loop Origin)."
    },
    {
      num: 7,
      ar: "النشر النهائي",
      en: "Final Deployment",
      deliverables: [
        "اعتماد النسخة المحقّقة وظيفياً وأدائياً في بيئة الإنتاج.",
        "مراقبة الزمن والذاكرة مع بيانات الواقع الحقيقية.",
        "توثيق الافتراضات وحدود التحجيم المستقبلية."
      ],
      note: "لا نصل لهذه المرحلة قبل اجتياز التحليل النظري والتقييم التجريبي معاً."
    }
  ];

  const ALGORITHMS = {
    Swap: {
      title: "Swap(a, b)",
      sourceRef: "Algo1.pdf, p. 5",
      timeBigO: "O(1)",
      spaceBigO: "O(1)",
      timeFormula: "F(n) = 3",
      spaceFormula: "S(n) = 3",
      spaceBreakdown: "a = 1, b = 1, temp = 1",
      evalTime: () => 3,
      evalSpace: () => 3,
      lines: [
        { code: "Algorithm Swap(a, b) {", sym: "—", eval: () => 0 },
        { code: "  temp = a;", sym: "1", eval: () => 1 },
        { code: "  a = b;", sym: "1", eval: () => 1 },
        { code: "  b = temp;", sym: "1", eval: () => 1 },
        { code: "}", sym: "—", eval: () => 0 }
      ]
    },
    Sum: {
      title: "Sum(arr, n)",
      sourceRef: "Algo1.pdf, p. 6",
      timeBigO: "O(n)",
      spaceBigO: "O(n)",
      timeFormula: "F(n) = 2n + 3",
      spaceFormula: "S(n) = n + 3",
      spaceBreakdown: "arr = n, n = 1, s = 1, i = 1",
      evalTime: (n) => 2 * n + 3,
      evalSpace: (n) => n + 3,
      lines: [
        { code: "Algorithm Sum(arr, n) {", sym: "—", eval: () => 0 },
        { code: "  s = 0;", sym: "1", eval: () => 1 },
        { code: "  for (i = 0; i < n; i++)", sym: "n + 1", eval: (n) => n + 1 },
        { code: "    s = s + arr[i];", sym: "n", eval: (n) => n },
        { code: "  return s;", sym: "1", eval: () => 1 },
        { code: "}", sym: "—", eval: () => 0 }
      ]
    },
    Add_matrix: {
      title: "Add_matrix(A, B, n)",
      sourceRef: "Algo1.pdf, p. 7",
      timeBigO: "O(n²)",
      spaceBigO: "O(n²)",
      timeFormula: "F(n) = 2n² + 2n + 1",
      spaceFormula: "S(n) = 3n² + 3",
      spaceBreakdown: "A = n², B = n², Res = n², n = 1, r = 1, c = 1",
      evalTime: (n) => 2 * n * n + 2 * n + 1,
      evalSpace: (n) => 3 * n * n + 3,
      lines: [
        { code: "Algorithm Add_matrix(A, B, n) {", sym: "—", eval: () => 0 },
        { code: "  for (r = 0; r < n; r++)", sym: "n + 1", eval: (n) => n + 1 },
        { code: "    for (c = 0; c < n; c++)", sym: "n(n + 1) = n² + n", eval: (n) => n * (n + 1) },
        { code: "      Res[r,c] = A[r,c] + B[r,c];", sym: "n × n = n²", eval: (n) => n * n },
        { code: "}", sym: "—", eval: () => 0 }
      ]
    },
    Multiply_matrix: {
      title: "Multiply_matrix(A, B, n)",
      sourceRef: "Algo1.pdf, p. 8",
      timeBigO: "O(n³)",
      spaceBigO: "O(n²)",
      timeFormula: "F(n) = 2n³ + 3n² + 2n + 1",
      spaceFormula: "S(n) = 3n² + 4",
      spaceBreakdown: "A = n², B = n², Res = n², n = 1, i = 1, j = 1, k = 1",
      evalTime: (n) => 2 * n * n * n + 3 * n * n + 2 * n + 1,
      evalSpace: (n) => 3 * n * n + 4,
      lines: [
        { code: "Algorithm Multiply_matrix(A, B, n) {", sym: "—", eval: () => 0 },
        { code: "  for (i = 0; i < n; i++)", sym: "n + 1", eval: (n) => n + 1 },
        { code: "    for (j = 0; j < n; j++) {", sym: "n(n + 1) = n² + n", eval: (n) => n * (n + 1) },
        { code: "      Res[i,j] = 0;", sym: "n²", eval: (n) => n * n },
        { code: "      for (k = 0; k < n; k++)", sym: "n²(n + 1) = n³ + n²", eval: (n) => n * n * (n + 1) },
        { code: "        Res[i,j] = Res[i,j] + A[i,k]*B[k,j];", sym: "n³", eval: (n) => n * n * n },
        { code: "    }", sym: "—", eval: () => 0 },
        { code: "}", sym: "—", eval: () => 0 }
      ]
    }
  };

  function buildCharacteristicsSection() {
    const el = document.createElement("section");
    el.className = "card";
    el.innerHTML = `
      <span class="eyebrow" dir="ltr">ALGO1.PDF • PAGE 4 (VERIFIED)</span>
      <h2 class="section-title">الخصائص الخمس للخوارزمية الصحيحة</h2>
      <p class="section-sub">أي إجراء حسابي لا يُعدّ خوارزمية بالمعنى العلمي ما لم يستوفِ هذه الشروط الخمسة مجتمعة.</p>
      <div class="grid-5">
        <div class="char-card">
          <span class="char-num">01</span>
          <span class="char-name">المدخلات <span dir="ltr" class="inline-ltr">(Input)</span></span>
          <span class="char-desc">صفر أو أكثر من القيم المُعطاة خارجياً عند بدء التنفيذ.</span>
        </div>
        <div class="char-card">
          <span class="char-num">02</span>
          <span class="char-name">المخرجات <span dir="ltr" class="inline-ltr">(Output)</span></span>
          <span class="char-desc">قيمة واحدة على الأقل تُنتج نتيجةً لمعالجة المدخلات.</span>
        </div>
        <div class="char-card">
          <span class="char-num">03</span>
          <span class="char-name">الوضوح <span dir="ltr" class="inline-ltr">(Definiteness)</span></span>
          <span class="char-desc">كل خطوة محدّدة بدقة وغير غامضة ولا تحتمل تأويلين.</span>
        </div>
        <div class="char-card">
          <span class="char-num">04</span>
          <span class="char-name">المحدودية <span dir="ltr" class="inline-ltr">(Finiteness)</span></span>
          <span class="char-desc">يجب أن تنتهي الخوارزمية بعد عدد محدود من الخطوات لجميع المدخلات الصالحة.</span>
        </div>
        <div class="char-card">
          <span class="char-num">05</span>
          <span class="char-name">الفاعلية <span dir="ltr" class="inline-ltr">(Effectiveness)</span></span>
          <span class="char-desc">عمليات أساسية قابلة للتنفيذ بكفاءة في الزمن (<span dir="ltr" class="inline-ltr">Time</span>) والمساحة (<span dir="ltr" class="inline-ltr">Space</span>).</span>
        </div>
      </div>
    `;
    return el;
  }

  function buildPipelineSimulator() {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">MODULE A • PIPELINE SIMULATOR</span>
          <h2 class="section-title">محاكي خط أنابيب هندسة الخوارزميات (7 مراحل)</h2>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-danger" id="s1-trigger-bottleneck">محاكاة عنق زجاجة عند المرحلة 6</button>
          <button type="button" class="btn btn-secondary" id="s1-reset-pipe">إعادة الضبط</button>
        </div>
      </div>
      <p class="section-sub">اضغط على أي مرحلة لفحص مخرجاتها الهندسية. لاحظ أين تقفز حلقة التغذية الراجعة عند اكتشاف عنق زجاجة في مرحلة <span dir="ltr" class="inline-ltr">Profiling</span>.</p>
      <div class="feedback-banner" id="s1-feedback-banner" role="status" aria-live="polite">
        <span>الحالة: استعراض طبيعي للمسار الهندسي (اضغط على أي مرحلة أو فعّل محاكاة عنق الزجاجة).</span>
      </div>
      <div class="pipeline-track" id="s1-pipeline-track" role="group" aria-label="مراحل هندسة الخوارزميات"></div>
      <div class="pipe-inspector" id="s1-pipe-inspector"></div>
    `;

    const track = card.querySelector("#s1-pipeline-track");
    const inspector = card.querySelector("#s1-pipe-inspector");
    const banner = card.querySelector("#s1-feedback-banner");
    let selected = 1;
    let bottleneckActive = false;

    function render() {
      track.innerHTML = "";
      PIPELINE_STAGES.forEach((st) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const cls = ["pipe-node"];
        if (bottleneckActive && st.num === 6) cls.push("is-origin");
        else if (bottleneckActive && st.num === 2) cls.push("is-target");
        else if (bottleneckActive && st.num === 4) cls.push("is-skipped");
        if (st.num === selected) cls.push("is-selected");
        btn.className = cls.join(" ");
        btn.innerHTML = `
          <span class="pipe-idx">${st.num}</span>
          <span class="pipe-label">${st.ar}</span>
          <span class="pipe-en" dir="ltr">${st.en}</span>
        `;
        btn.addEventListener("click", () => {
          selected = st.num;
          render();
        });
        track.appendChild(btn);
      });

      const activeStage = PIPELINE_STAGES.find((s) => s.num === selected) || PIPELINE_STAGES[0];
      inspector.innerHTML = `
        <h4>المرحلة ${activeStage.num}: ${activeStage.ar} <span class="chip" dir="ltr">${activeStage.en}</span></h4>
        <ul>${activeStage.deliverables.map((d) => `<li>${d}</li>`).join("")}</ul>
        <p style="margin:10px 0 0; font-size:0.875rem; color:var(--text-muted);"><strong>ملاحظة هندسية:</strong> ${activeStage.note}</p>
      `;

      if (bottleneckActive) {
        banner.className = "feedback-banner is-alert";
        banner.innerHTML = `
          <strong>⚠ تم رصد عنق زجاجة في المرحلة 6 (Profiling) — قفزت حلقة التغذية الراجعة مباشرةً إلى المرحلة 2 (Strategy Selection) متجاوزةً الترقيع السطحي في المرحلة 4!</strong>
          <span class="chip chip-danger inline-ltr" dir="ltr">Stage 6 ⟲ Stage 2</span>
        `;
      } else {
        banner.className = "feedback-banner";
        banner.innerHTML = `<span>الحالة: استعراض طبيعي للمسار الهندسي (المرجع: <span dir="ltr" class="inline-ltr">Lecture 1 pp. 23–25*</span>).</span>`;
      }
    }

    card.querySelector("#s1-trigger-bottleneck").addEventListener("click", () => {
      bottleneckActive = true;
      selected = 2;
      render();
    });
    card.querySelector("#s1-reset-pipe").addEventListener("click", () => {
      bottleneckActive = false;
      selected = 1;
      render();
    });

    render();
    return card;
  }

  function buildFrequencyProfiler() {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE B • FREQUENCY COUNT &amp; SPACE PROFILER</span>
      <h2 class="section-title">عدّاد التكرار سطراً بسطر ومحلل المساحة</h2>
      <p class="section-sub">اختر إحدى الخوارزميات الأربع من <span dir="ltr" class="inline-ltr">Algo1.pdf</span> وغيّر حجم المدخل <span dir="ltr" class="inline-ltr">n</span> لمشاهدة التكلفة الدقيقة لكل سطر والمجموع الفعلي.</p>
      <div class="algo-tabs" id="s1-algo-tabs" role="tablist"></div>
      <div class="slider-row">
        <label for="s1-n-slider"><strong>حجم المدخل <span dir="ltr" class="inline-ltr">n</span>:</strong></label>
        <input type="range" id="s1-n-slider" min="1" max="50" value="5" />
        <span class="chip chip-emerald tabular-nums" id="s1-n-value" dir="ltr">n = 5</span>
        <span class="chip" id="s1-algo-ref" dir="ltr"></span>
      </div>
      <div class="metric-grid" id="s1-metric-grid"></div>
      <div class="freq-table-wrap">
        <table class="freq-table">
          <thead>
            <tr>
              <th>السطر البرمجي (Pseudocode)</th>
              <th>التكلفة الرمزية</th>
              <th>القيمة عند n الحالي</th>
            </tr>
          </thead>
          <tbody id="s1-freq-tbody"></tbody>
        </table>
      </div>
      <div class="rule-strip">
        <span><strong>قاعدة التعبير المركّب (Algo1.pdf, p. 5):</strong> العبارة الواحدة ذات عدة عمليات حسابية تُعدّ خطوةً واحدة فقط!</span>
        <code class="inline-ltr" dir="ltr">x = 2 * 3 - (y + 2);  ≠ 4  →  = 1</code>
      </div>
      <p style="margin:10px 0 0; font-size:0.875rem; color:var(--text-muted);" id="s1-space-detail"></p>
    `;

    const tabsEl = card.querySelector("#s1-algo-tabs");
    const slider = card.querySelector("#s1-n-slider");
    const nLabel = card.querySelector("#s1-n-value");
    const refChip = card.querySelector("#s1-algo-ref");
    const metricGrid = card.querySelector("#s1-metric-grid");
    const tbody = card.querySelector("#s1-freq-tbody");
    const spaceDetail = card.querySelector("#s1-space-detail");

    let activeAlgo = "Multiply_matrix";

    function render() {
      const n = Number(slider.value);
      const algo = ALGORITHMS[activeAlgo];
      nLabel.textContent = `n = ${n}`;
      refChip.textContent = algo.sourceRef;

      tabsEl.innerHTML = "";
      Object.keys(ALGORITHMS).forEach((key) => {
        const b = document.createElement("button");
        b.type = "button";
        b.role = "tab";
        b.className = `algo-tab${key === activeAlgo ? " is-active" : ""}`;
        b.setAttribute("aria-selected", String(key === activeAlgo));
        b.textContent = key;
        b.addEventListener("click", () => {
          activeAlgo = key;
          render();
        });
        tabsEl.appendChild(b);
      });

      const fVal = algo.evalTime(n);
      const sVal = algo.evalSpace(n);
      metricGrid.innerHTML = `
        <div class="metric-box">
          <div class="metric-label" dir="ltr">${algo.timeFormula}</div>
          <div class="metric-value tabular-nums" dir="ltr">${fVal.toLocaleString("en-US")}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">Time Asymptotic</div>
          <div class="metric-value" dir="ltr">${algo.timeBigO}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label" dir="ltr">${algo.spaceFormula}</div>
          <div class="metric-value space tabular-nums" dir="ltr">${sVal.toLocaleString("en-US")}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">Space Asymptotic</div>
          <div class="metric-value space" dir="ltr">${algo.spaceBigO}</div>
        </div>
      `;

      tbody.innerHTML = algo.lines
        .map((line) => {
          const v = line.eval(n);
          return `
            <tr>
              <td><span class="code-line">${line.code.replace(/</g, "&lt;")}</span></td>
              <td><span class="inline-ltr" dir="ltr">${line.sym}</span></td>
              <td><span class="freq-num tabular-nums" dir="ltr">${line.sym === "—" ? "—" : v.toLocaleString("en-US")}</span></td>
            </tr>
          `;
        })
        .join("");

      spaceDetail.innerHTML = `<strong>تفصيل المساحة <span dir="ltr" class="inline-ltr">S(n)</span>:</strong> <span dir="ltr" class="inline-ltr">${algo.spaceBreakdown}</span>.`;
    }

    slider.addEventListener("input", render);
    render();
    return card;
  }

  function buildLabCallout() {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <span class="eyebrow" dir="ltr">REAL RUNTIME LAB • DOCKER (128MB RAM)</span>
      <h2 class="section-title">التجربة العملية الحقيقية على Python وDocker</h2>
      <p class="section-sub">جرّب الأعطال الحقيقية بنفسك داخل حاوية <code dir="ltr" class="inline-ltr">algo-lab</code> المقيّدة بـ <code dir="ltr" class="inline-ltr">128m</code> ذاكرة ونواة واحدة:</p>
      <pre class="code-block" dir="ltr">cd tutor_cs301/lab
# 1) Verify exact Frequency Count formulas against Algo1.pdf
docker compose run --rm algo-lab python3 stage1_freq_count/fixed_demo.py

# 2) Trigger real Finiteness Violation (caught by 2s SIGALRM)
docker compose run --rm algo-lab python3 stage1_freq_count/broken_demo.py --mode finiteness

# 3) Trigger real hidden O(n^3) space bloat inside 128MB container
docker compose run --rm algo-lab python3 stage1_freq_count/broken_demo.py --mode cubic_blowup</pre>
      <p style="margin:10px 0 0; font-size:0.875rem; color:var(--text-muted);">في حال عدم توفر Docker Daemon لديك، يمكنك تشغيل أوامر <code dir="ltr" class="inline-ltr">python3</code> مباشرةً من مجلد <code dir="ltr" class="inline-ltr">tutor_cs301/lab/</code>.</p>
    `;
    return card;
  }

  function mountStage1(container) {
    container.innerHTML = "";

    const hero = document.createElement("header");
    hero.className = "stage-hero";
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr">STAGE 1 OF 14 • CS301 FOUNDATIONS</span>
      <h1 class="stage-title">مقدمة في الخوارزميات وطريقة عدّ التكرار</h1>
      <p style="margin:0; color:var(--text-muted); font-size:0.97rem;">
        هدفنا في هذه المرحلة بناء النموذج الذهني الصحيح قبل كتابة أي شيفرة: التمييز بين
        <span dir="ltr" class="inline-ltr"><strong>Algorithm</strong></span> و<span dir="ltr" class="inline-ltr"><strong>Program</strong></span>،
        إتقان الخصائص الخمس، فهم خط أنابيب هندسة الخوارزميات وحلقة التغذية الراجعة
        (<span dir="ltr" class="inline-ltr">Stage 6 → Stage 2</span>)، تصنيف الفرز الداخلي والخارجي، واشتقاق دوال
        <span dir="ltr" class="inline-ltr">F(n)</span> و<span dir="ltr" class="inline-ltr">S(n)</span> بدقة تامة.
      </p>
      <div class="meta-chips">
        <span class="chip chip-emerald">Algo1.pdf (pp. 1–8) — موثّق محلياً</span>
        <span class="chip chip-amber">Algorithms Lecture 1.pdf — مفقود محلياً (راجع مكتبة المصادر)</span>
        <span class="chip inline-ltr" dir="ltr">CLRS Ch. 1 • MIT 6.006 L1</span>
      </div>
    `;
    container.appendChild(hero);

    // 5 Characteristics
    container.appendChild(buildCharacteristicsSection());

    // Figure 1.1
    window.LabApp.renderFigure(container, {
      title: "Figure 1.1 — Engineering Pipeline & Algorithm vs. Program",
      src: "assets/stage1/fig1_1_engineering_pipeline.svg",
      alt: "مخطط خط أنابيب هندسة الخوارزميات من 7 مراحل مع حلقة التغذية الراجعة الحمراء وجدول المقارنة بين الخوارزمية والبرنامج",
      caption: "Figure 1.1 — Algorithm Engineering Pipeline & Feedback Loop vs. Algorithm/Program Distinction (Sources: Lecture 1, pp. 23–25; Algo1.pdf, p. 3).",
      badge: "SVG • موثق",
      sourceNote: "*Lecture 1 PDF مفقود محلياً"
    });

    // Module A
    container.appendChild(buildPipelineSimulator());

    // Amber Slide Precision Note (Lecture 1 Slide 22)
    const precisionNote = document.createElement("aside");
    precisionNote.className = "callout-amber";
    precisionNote.innerHTML = `
      <h3>تنبيه دقة الشرائح — توضيح عبارة «Program is infinite» (Lecture 1, Slide 22*)</h3>
      <p>
        القول بأن البرنامج «لا نهائي» يُفهم بصيغته الهندسية الدقيقة كالتالي:
        <strong>البرنامج <em>قد</em> يعمل إلى ما لا نهاية</strong> (مثل أنظمة التشغيل، خوادم الويب، أو حلقات الاستماع للطلبات ما لم يُوقفه المستخدم أو النظام)،
        أما <strong>الخوارزمية فـ<em>يجب</em> أن تحقق خاصية المحدودية (<span dir="ltr" class="inline-ltr">Finiteness</span>)</strong> وتنتهي بعد عدد منتهٍ من الخطوات لكل مدخل صالح.
      </p>
    `;
    container.appendChild(precisionNote);

    // Figure 1.2
    window.LabApp.renderFigure(container, {
      title: "Figure 1.2 — Sorting Taxonomy & Frequency Count Derivations",
      src: "assets/stage1/fig1_2_sorting_taxonomy_and_freq.svg",
      alt: "مخطط تصنيف الفرز الداخلي والخارجي مع جداول عدّ التكرار الفعلي لـ Swap وSum وAdd_matrix وMultiply_matrix",
      caption: "Figure 1.2 — Sorting Taxonomy & Exact Frequency Count Derivations (Sources: Lecture 1, p. 27; Algo1.pdf, pp. 5–8).",
      badge: "SVG • 2 Panels",
      sourceNote: "*Lecture 1 PDF مفقود محلياً"
    });

    // Module B
    container.appendChild(buildFrequencyProfiler());

    // Working vs. Failing Panel
    window.LabApp.renderWorkingVsFailing(container, {
      title: "مقارنة عملية: النمط الصحيح مقابل نمطَي الفشل",
      subtitle: "نفس المهمة (ضرب مصفوفتين) توضّح الفرق بين احترام المحدودية والمساحة وبين كسرهما.",
      working: {
        title: "Multiply_matrix(A, B, n) — تطبيق منضبط ومحدود",
        summary: "جميع الحلقات الثلاث تتقدم نحو شرط توقف حتمي، مع إعادة استخدام مصفوفة النتيجة Res دون تخصيص مصفوفات وسيطة داخل الحلقة الداخلية k.",
        metrics: "F(n) = 2n³ + 3n² + 2n + 1   |   S(n) = 3n² + 4   |   Time O(n³), Space O(n²)",
        code: `def multiply_matrix(A, B, n):
    Res = [[0] * n for _ in range(n)]
    for i in range(n):              # n + 1
        for j in range(n):          # n(n + 1)
            Res[i][j] = 0           # n^2
            for k in range(n):      # n^2(n + 1)
                Res[i][j] += A[i][k] * B[k][j]  # n^3
    return Res`
      },
      failingList: [
        {
          title: "Finiteness Violation — كسر شرط المحدودية",
          summary: "غياب تحديث عدّاد الحلقة (أو تحديثه في الاتجاه الخاطئ) يجعل البرنامج يدور إلى الأبد حتى يتدخل SIGALRM أو يُقتل يدوياً.",
          impact: "تعليق كامل (Infinite Hang)",
          code: `i = 0
while i < n:
    # Bug: forgot i += 1 -> no termination progress!
    total += arr[i]`
        },
        {
          title: "Hidden O(n³) Space Bloat — تضخم مساحة خفي",
          summary: "تخصيص مخزن مؤقت جديد (buffer) داخل الحلقة الداخلية k يحوّل المساحة الإضافية من O(n²) إلى O(n³) ويستنزف ذاكرة حاوية 128MB.",
          impact: "ضغط ذاكرة / OOM في 128MB",
          code: `partials = []
for i in range(n):
    for j in range(n):
        for k in range(n):
            # Bug: allocating inside inner k-loop!
            partials.append([A[i][k] * B[k][j]] * 4)`
        }
      ]
    });

    // Real Runtime Lab Callout
    container.appendChild(buildLabCallout());

    // 3-Question Micro-Check Gate -> unlocks Stage 2
    window.LabApp.renderMicroCheck(container, {
      stageId: 1,
      title: "بوابة التحقق السريع (3 أسئلة لفتح المرحلة 2)",
      description: "أجب عن جميع الأسئلة الثلاثة بدقة لفتح المرحلة 2 في شريط التنقل.",
      questions: [
        {
          id: "s1_q1",
          prompt: "في خط أنابيب هندسة الخوارزميات (Lecture 1)، من أي مرحلة تنطلق حلقة التغذية الراجعة (Feedback Loop)، وإلى أي مرحلة تعود؟",
          options: [
            "من المرحلة 5 (Empirical Evaluation) إلى المرحلة 4 (Implementation).",
            "من المرحلة 6 (Profiling & Bottlenecks) إلى المرحلة 2 (Strategy Selection).",
            "من المرحلة 7 (Deployment) إلى المرحلة 1 (Understand & Formulate).",
            "من المرحلة 4 (Implementation) إلى المرحلة 3 (Theoretical Analysis)."
          ],
          answerIndex: 1,
          explanation: "تُكتشف الاختناقات الجوهرية في المرحلة 6 (Profiling)، فنعود مباشرة إلى المرحلة 2 لاختيار استراتيجية أو بنية بيانات أفضل بدلاً من ترقيع الكود في المرحلة 4."
        },
        {
          id: "s1_q2",
          prompt: "في خوارزمية Add_matrix(A, B, n)، لماذا تكون دالة المساحة S(n) = 3n² + 3 بينما دالة الزمن F(n) = 2n² + 2n + 1؟",
          options: [
            "لأن لدينا 3 مصفوفات ثنائية البُعد (A وB وRes بحجم n² لكل منها) إضافةً إلى 3 متغيرات مفردة (n, r, c)، بينما الزمن يجمع تكاليف الحلقات (n+1) و(n²+n) وجسم الحلقة الداخلية (n²).",
            "لأن كل عملية جمع تُخصّص خلية ذاكرة جديدة في كل تكرار من الحلقات.",
            "لأن S(n) تحسب حجم الكود فقط وليس المتغيرات والمدخلات.",
            "لأن n² في الزمن تمثل عدد المصفوفات وليس عدد التكرارات."
          ],
          answerIndex: 0,
          explanation: "حسب Algo1.pdf ص 7: A=n², B=n², Res=n², وn=r=c=1 ⇒ S(n)=3n²+3. أما الزمن: (n+1) + (n²+n) + n² = 2n²+2n+1."
        },
        {
          id: "s1_q3",
          prompt: "لماذا صُنّف Merge Sort ضمن الفرز الخارجي (External Sorting) في Lecture 1 بينما Quick Sort وHeap Sort ضمن الفرز الداخلي (Internal Sorting)؟",
          options: [
            "لأن Merge Sort لا يعمل على الأرقام الصحيحة داخل الـ RAM إطلاقاً.",
            "لأن Merge Sort يعتمد على دمج دفعات مرتّبة (Runs) ما يجعله مثالياً للبيانات الضخمة التي تفوق سعة RAM وتُخزَّن على القرص، بينما Quick Sort وHeap Sort يعملان عادةً داخل الـ RAM (In-place).",
            "لأن Quick Sort أبطأ من Merge Sort عند العمل على القرص الصلب في كل الحالات.",
            "لأن Heap Sort يتطلب ثلاثة أقراص صلبة متوازية."
          ],
          answerIndex: 1,
          explanation: "الفرز الخارجي مخصّص لمجموعات البيانات الأكبر من سعة الذاكرة الرئيسية عبر دمج مقاطع مرتبة من القرص (Natural/Merge/Multi-way/Balanced)، بينما الفرز الداخلي يعمل مباشرة داخل RAM."
        }
      ]
    });
  }

  window.LabApp.registerStage(1, {
    title: "مقدمة في الخوارزميات وطريقة عدّ التكرار",
    mount: mountStage1
  });
})();
