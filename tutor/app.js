/* ============================================================================
   Design & Analysis of Algorithms — Core App Shell & window.LabApp API
   Persistence Key: daa_curriculum_state_v1 | Zero External Dependencies
   ============================================================================ */
(function () {
  "use strict";

  const STORAGE_KEY = "daa_curriculum_state_v1";

  const STAGE_DEFS = [
    { id: "stage-1", num: "1", titleAr: "مقدمة وعدّ التكرار", titleEn: "Intro & Frequency Count", pdf: "Algo1.pdf" },
    { id: "stage-2", num: "2", titleAr: "تنوعات الحلقات والشروط", titleEn: "Loop Variations & While", pdf: "Algo2.pdf" },
    { id: "stage-3", num: "3", titleAr: "دوال الزمن والرموز التقاربية", titleEn: "Asymptotic Notations", pdf: "Algo3.pdf" },
    { id: "stage-4", num: "4", titleAr: "فرّق تسُد وتحليله", titleEn: "Divide & Conquer", pdf: "Algo4.pdf" },
    { id: "stage-5", num: "5", titleAr: "نظرية ماستر", titleEn: "Master Theorem", pdf: "Algo5.pdf" },
    { id: "stage-6", num: "6", titleAr: "الرسوم البيانية واجتيازها", titleEn: "Graphs & Traversal", pdf: "Algo6.pdf" },
    { id: "stage-7", num: "7", titleAr: "أقصر مسار", titleEn: "Dijkstra & Bellman-Ford", pdf: "Algo7.pdf" },
    { id: "stage-8", num: "8", titleAr: "الأسلوب الجشع وهوفمان", titleEn: "Greedy & Huffman Coding", pdf: "Algo8_Greedy_Huffman.pdf" },
    { id: "stage-9", num: "9", titleAr: "شجرة الامتداد الصغرى", titleEn: "MST: Prim & Kruskal", pdf: "Algo9_MST_Prim_Kruskal.pdf" },
    { id: "stage-exam", num: "★", titleAr: "الاختبار النهائي", titleEn: "Final Exam & Mastery", pdf: "All Sources" }
  ];

  /* 5-Layer Verified Source Pack — zero fabricated URLs or citations */
  const SOURCE_PACK = [
    {
      layer: 1,
      layerLabel: "Layer 1 • المنهج الأساسي",
      title: "Algo1.pdf — Section 1: Introduction to Algorithms & Frequency Count Method",
      author: "Mohamed Fathy (Local Course Syllabus)",
      status: "Course Primary",
      badgeClass: "primary",
      url: "../Algo/SRC/Algo1.pdf",
      note: "الشرائح 1–8: تعريف الخوارزمية، جدول Algorithm vs. Program، دورة حل المشكلات (7 خطوات)، الخصائص الـ5، وتحليل Swap, Sum, Add_matrix, Multiply_matrix."
    },
    {
      layer: 1,
      layerLabel: "Layer 1 • المنهج الأساسي",
      title: "Algo2.pdf – Algo9_MST_Prim_Kruskal.pdf (Course Sequence)",
      author: "Mohamed Fathy (Local Course Syllabus)",
      status: "Course Primary",
      badgeClass: "primary",
      url: "../Algo/SRC/Algo2.pdf",
      note: "السلسلة المحلية الكاملة في Algo/SRC/: الحلقات، الرموز التقاربية، فرّق تسُد، نظرية ماستر، الرسوم البيانية، أقصر مسار، Greedy/Huffman، وMST."
    },
    {
      layer: 2,
      layerLabel: "Layer 2 • مراجع أكاديمية محكّمة",
      title: "Introduction to Algorithms, 4th Edition (CLRS) — Ch. 1 & 2",
      author: "Cormen, Leiserson, Rivest & Stein (MIT Press, 2022)",
      status: "Peer-Reviewed Textbook",
      badgeClass: "peer",
      url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
      note: "ISBN-13: 9780262046305 (1312 pages). المرجع التأسيسي لتحليل الخوارزميات وإثبات صحتها واستقلالية التحليل عن العتاد."
    },
    {
      layer: 3,
      layerLabel: "Layer 3 • محاضرات جامعية مفتوحة",
      title: "MIT 6.006 Introduction to Algorithms (Spring 2020) — Lecture 1",
      author: "Dr. Jason Ku, Prof. Erik Demaine, Prof. Justin Solomon",
      status: "University OCW",
      badgeClass: "ocw",
      url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
      note: "Lecture 1: Algorithms and Computation — يشرح نماذج الحوسبة، الإثبات بالاستقراء، وعدّ العمليات الأولية المستقل عن سرعة الجهاز."
    },
    {
      layer: 4,
      layerLabel: "Layer 4 • توثيق وقت التشغيل الرسمي",
      title: "Python 3 Standard Library — time.perf_counter()",
      author: "Python Software Foundation (Official Docs)",
      status: "Official Docs",
      badgeClass: "ocw",
      url: "https://docs.python.org/3/library/time.html",
      note: "ساعة monotonic بأعلى دقة متاحة لقياس الفروق الزمنية القصيرة في مختبر stage01_frequency/broken_demo.py (الفرق بين استدعاءين فقط صالح)."
    },
    {
      layer: 4,
      layerLabel: "Layer 4 • توثيق وقت التشغيل الرسمي",
      title: "Docker Compose Specification — Services & Resource Limits",
      author: "Docker Inc. (Official Docs)",
      status: "Official Docs",
      badgeClass: "ocw",
      url: "https://docs.docker.com/compose/",
      note: "بناء بيئة المختبر المعزولة docker-compose.yml بحد ذاكرة 512M لملاحظة قيود الزمن والذاكرة على برمجيات حقيقية."
    },
    {
      layer: 5,
      layerLabel: "Layer 5 • تنبيهات وتدقيق (Errata)",
      title: "Errata #1 — Algo1.pdf Slide 5: Complex Assignment Counts as 1 Step",
      author: "Verified against Algo1.pdf Slide 5",
      status: "Errata Notice",
      badgeClass: "errata",
      url: "../Algo/SRC/Algo1.pdf",
      note: "تنبيه مهم للطلبة: السطر x = 2 * 3 - (y + 2); في Frequency Count Method يُعدّ خطوة واحدة (= 1) وليس 4 عمليات (≠ 4)."
    },
    {
      layer: 5,
      layerLabel: "Layer 5 • تنبيهات وتدقيق (Errata)",
      title: "Errata #2 — Algo1.pdf Slide 8: Multiply_matrix Exact Formula Verification",
      author: "Verified line-by-line & by fixed_demo.py",
      status: "Errata Notice",
      badgeClass: "errata",
      url: "../Algo/SRC/Algo1.pdf",
      note: "الشريحة 8 تعرض الناتج النهائي فقط (Task) دون جدول الأسطر. تم التحقق برمجياً من أن (n+1)+n(n+1)+n²+n²(n+1)+n³ = 2n³+3n²+2n+1 وS(n)=3n²+4."
    },
    {
      layer: 5,
      layerLabel: "Layer 5 • تنبيهات وتدقيق (Errata)",
      title: "Errata #3 — Docker Compose mem_limit vs. deploy.resources.limits.memory",
      author: "Verified against Compose Specification",
      status: "Errata Notice",
      badgeClass: "errata",
      url: "https://docs.docker.com/compose/",
      note: "يستخدم lab/docker-compose.yml خاصية mem_limit: 512m كما هو مطلوب للتوافق السريع مع compose run؛ بينما توصي مواصفة Compose الحديثة بـ deploy.resources.limits.memory."
    },
    {
      layer: 2,
      layerLabel: "Layer 2 • مراجع أكاديمية محكّمة",
      title: "Prim (1957) — Shortest Connection Networks & Some Generalizations",
      author: "Robert C. Prim (Bell System Technical Journal, 36(6), pp. 1389–1401)",
      status: "Original Paper",
      badgeClass: "peer",
      url: "https://doi.org/10.1002/j.1538-7305.1957.tb01515.x",
      note: "الورقة التأسيسية لخوارزمية Prim لبناء شجرة الامتداد الصغرى بتوسيع شجرة واحدة متصلة."
    },
    {
      layer: 2,
      layerLabel: "Layer 2 • مراجع أكاديمية محكّمة",
      title: "Kruskal (1956) — On the Shortest Spanning Subtree of a Graph",
      author: "Joseph B. Kruskal (Proc. AMS, 7(1), pp. 48–50)",
      status: "Original Paper",
      badgeClass: "peer",
      url: "https://doi.org/10.1090/S0002-9939-1956-0078686-7",
      note: "الورقة التأسيسية لخوارزمية Kruskal لفرز الحواف وتجميع الغابة دون تكوين دورات."
    },
    {
      layer: 2,
      layerLabel: "Layer 2 • مراجع أكاديمية محكّمة",
      title: "CLRS 4th Ed. Ch. 21 & Ch. 23 — Disjoint Sets & Minimum Spanning Trees",
      author: "Cormen, Leiserson, Rivest & Stein (MIT Press, 2022)",
      status: "Peer-Reviewed Textbook",
      badgeClass: "peer",
      url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
      note: "بنية Disjoint-Set Union (Path Compression + Union by Rank) وخوارزميتا MST-PRIM وMST-KRUSKAL."
    },
    {
      layer: 3,
      layerLabel: "Layer 3 • محاضرات جامعية مفتوحة",
      title: "VisuAlgo MST & MIT 6.006 Assignments / Sanfoundry DSA Benchmarks",
      author: "NUS VisuAlgo • MIT OCW • Sanfoundry",
      status: "Visual & Exam Ref",
      badgeClass: "ocw",
      url: "https://visualgo.net/en/mst",
      note: "مراجع بصرية ومعايير صعوبة للاختبار النهائي (100% أسئلة أصلية مصاغة للمنهج)."
    },
    {
      layer: 5,
      layerLabel: "Layer 5 • تنبيهات وتدقيق (Errata)",
      title: "Errata #4 — Algo9.pdf Slide 4: Spanning Tree Count on C₆ + Chord (1,4)",
      author: "Verified by Matrix-Tree Theorem",
      status: "Errata Notice",
      badgeClass: "errata",
      url: "../Algo/SRC/Algo9_MST_Prim_Kruskal.pdf",
      note: "تكتب الشريحة 4 الناتج C(7,5) − 2 = 19؛ العدد الرياضي الدقيق هو 15 (21 − 6 = 15 لأن كل دورة رباعية تشترك مع 3 حواف إضافية لتكوين مجموعات من 5 حواف)."
    },
    {
      layer: 5,
      layerLabel: "Layer 5 • تنبيهات وتدقيق (Errata)",
      title: "Errata #5 — Section 9.pdf Slides 28–29: MST-PRIM Complexity",
      author: "Verified against Algo9.pdf p. 11 & CLRS Ch. 23",
      status: "Errata Notice",
      badgeClass: "errata",
      url: "../Algo/SRC/Section 9.pdf",
      note: "تحلل الشريحتان 28–29 زمن MST-PRIM على أنه T(n) = V lg V، وهو خاطئ لبنية Binary Min-Heap. لأن الحلقة الداخلية تمسح 2|E| مدخلاً مع حتى |E| عملية DECREASE-KEY بزمن O(lg V)، التعقيد الصحيح هو O((V + E) lg V) = O(E lg V)."
    }
  ];

  const DEFAULT_STATE = {
    currentStage: "stage-1",
    unlockedStages: ["stage-1"],
    completedMicroChecks: {},
    microChecks: {},
    stageScores: {},
    examAttempt: null,
    labChecklist: {},
    labVerified: {},
    freeExplore: false,
    theme: "dark"
  };

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        currentStage: typeof parsed.currentStage === "string" ? parsed.currentStage : "stage-1",
        unlockedStages: Array.isArray(parsed.unlockedStages) && parsed.unlockedStages.length
          ? Array.from(new Set(["stage-1", ...parsed.unlockedStages]))
          : ["stage-1"],
        completedMicroChecks: parsed.completedMicroChecks && typeof parsed.completedMicroChecks === "object"
          ? parsed.completedMicroChecks : {},
        microChecks: parsed.microChecks && typeof parsed.microChecks === "object"
          ? parsed.microChecks : {},
        stageScores: parsed.stageScores && typeof parsed.stageScores === "object"
          ? parsed.stageScores : {},
        examAttempt: parsed.examAttempt || null,
        labChecklist: parsed.labChecklist && typeof parsed.labChecklist === "object"
          ? parsed.labChecklist : {},
        labVerified: parsed.labVerified && typeof parsed.labVerified === "object"
          ? parsed.labVerified : {},
        freeExplore: Boolean(parsed.freeExplore),
        theme: parsed.theme === "light" ? "light" : "dark"
      };
    } catch (_err) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (_err) {
      /* Ignore storage quota or private-mode errors safely */
    }
  }

  let state = loadState();
  const stageRegistry = new Map();
  let activeDrawerLayer = "all";

  function showToast(message) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    region.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", resolved);
  }

  function isStageAccessible(stageId) {
    return state.freeExplore || state.unlockedStages.includes(stageId);
  }

  function renderStepper() {
    const ol = document.getElementById("stage-stepper");
    if (!ol) return;
    ol.innerHTML = "";

    STAGE_DEFS.forEach((def) => {
      const li = document.createElement("li");
      li.className = "stepper-item";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stepper-btn";
      btn.dataset.targetStage = def.id;

      const accessible = isStageAccessible(def.id);
      const completed = Boolean(state.completedMicroChecks[def.id]);
      const active = state.currentStage === def.id;

      if (active) btn.classList.add("is-active");
      if (completed) btn.classList.add("is-completed");
      if (!accessible) btn.classList.add("is-locked");
      btn.setAttribute("aria-current", active ? "step" : "false");
      btn.setAttribute("aria-disabled", accessible ? "false" : "true");
      btn.title = accessible
        ? `${def.titleAr} (${def.titleEn})`
        : "مقفلة — اجتز اختبار التحقق (Micro-Check) في المرحلة السابقة لفتحها، أو فعّل وضع الاستكشاف الحر";

      const num = document.createElement("span");
      num.className = "stepper-num";
      num.textContent = completed ? "✓" : def.num;

      const label = document.createElement("span");
      label.textContent = def.titleAr;

      btn.appendChild(num);
      btn.appendChild(label);

      if (!accessible) {
        const lock = document.createElement("span");
        lock.className = "stepper-status-icon";
        lock.setAttribute("aria-hidden", "true");
        lock.textContent = "🔒";
        btn.appendChild(lock);
      }

      btn.addEventListener("click", () => {
        if (!isStageAccessible(def.id)) {
          showToast("هذه المرحلة مقفلة حالياً — اجتز Micro-Check المرحلة السابقة أو فعّل (استكشاف حر).");
          return;
        }
        navigateTo(def.id);
      });

      li.appendChild(btn);
      ol.appendChild(li);
    });

    const completedCount = STAGE_DEFS
      .filter((s) => s.id !== "stage-exam" && state.completedMicroChecks[s.id])
      .length;
    const progressEl = document.getElementById("overall-progress-label");
    if (progressEl) {
      progressEl.textContent = `${completedCount} / 9`;
    }
  }

  function renderPlaceholderStage(stageDef) {
    const container = document.getElementById(stageDef.id);
    if (!container || stageRegistry.has(stageDef.id)) return;
    container.innerHTML = `
      <div class="card stage-placeholder">
        <div class="stage-placeholder-icon" aria-hidden="true">${stageDef.num}</div>
        <span class="eyebrow-tag" dir="ltr">COMING IN NEXT CURRICULUM PROMPT • ${stageDef.pdf}</span>
        <h2 class="card-title">${stageDef.titleAr}</h2>
        <p class="card-desc">
          <span class="ltr-inline">${stageDef.titleEn}</span> —
          هذا القسم مُجهّز للربط المباشر عبر <code class="ltr-inline">window.LabApp.registerStage('${stageDef.id}', config)</code>
          دون المساس بالمراحل السابقة.
        </p>
        <button type="button" class="btn btn-secondary" data-back-stage="stage-1">العودة إلى المرحلة 1</button>
      </div>
    `;
    const backBtn = container.querySelector("[data-back-stage]");
    if (backBtn) {
      backBtn.addEventListener("click", () => navigateTo("stage-1"));
    }
  }

  function navigateTo(stageId) {
    const targetDef = STAGE_DEFS.find((d) => d.id === stageId);
    if (!targetDef) return false;
    if (!isStageAccessible(stageId)) {
      showToast("المرحلة مقفلة. اجتز Micro-Check السابق أو فعّل الاستكشاف الحر.");
      return false;
    }

    state.currentStage = stageId;
    saveState(state);

    STAGE_DEFS.forEach((def) => {
      const panel = document.getElementById(def.id);
      if (!panel) return;
      const isTarget = def.id === stageId;
      panel.hidden = !isTarget;
      panel.classList.toggle("is-active", isTarget);
    });

    const registered = stageRegistry.get(stageId);
    if (registered && typeof registered.onEnter === "function") {
      registered.onEnter(getState());
    } else {
      renderPlaceholderStage(targetDef);
    }

    renderStepper();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }

  function registerStage(id, config) {
    if (!id || !config) return;
    stageRegistry.set(id, config);
    const container = document.getElementById(id);
    if (container && typeof config.render === "function") {
      config.render(container, window.LabApp);
    }
    if (state.currentStage === id && typeof config.onEnter === "function") {
      config.onEnter(getState());
    }
    renderStepper();
  }

  function getState() {
    return clone(state);
  }

  function updateState(patch) {
    if (!patch || typeof patch !== "object") return getState();
    state = { ...state, ...patch };
    if (Array.isArray(patch.unlockedStages)) {
      state.unlockedStages = Array.from(new Set(["stage-1", ...patch.unlockedStages]));
    }
    if (patch.theme) {
      applyTheme(state.theme);
    }
    saveState(state);
    renderStepper();
    return getState();
  }

  function unlockStage(stageId) {
    if (!STAGE_DEFS.some((d) => d.id === stageId)) return getState();
    if (!state.unlockedStages.includes(stageId)) {
      state.unlockedStages = [...state.unlockedStages, stageId];
      saveState(state);
      renderStepper();
    }
    return getState();
  }

  function completeMicroCheck(stageId, score, passed) {
    state.stageScores = { ...state.stageScores, [stageId]: score };
    if (passed) {
      state.completedMicroChecks = { ...state.completedMicroChecks, [stageId]: true };
      const idx = STAGE_DEFS.findIndex((d) => d.id === stageId);
      if (idx >= 0 && idx + 1 < STAGE_DEFS.length) {
        const nextId = STAGE_DEFS[idx + 1].id;
        if (!state.unlockedStages.includes(nextId)) {
          state.unlockedStages = [...state.unlockedStages, nextId];
          showToast(`أحسنت! تم فتح ${STAGE_DEFS[idx + 1].titleAr} 🎉`);
        }
      }
    }
    saveState(state);
    renderStepper();
    return getState();
  }

  /* Source Library Drawer */
  function renderDrawerTabs() {
    const tabsEl = document.getElementById("source-layer-tabs");
    if (!tabsEl) return;
    const errCount = SOURCE_PACK.filter((s) => s.layer === 5).length;
    const tabs = [
      { id: "all", label: `الكل (${SOURCE_PACK.length})` },
      { id: "1", label: "Layer 1 • المنهج" },
      { id: "2", label: "Layer 2 • CLRS" },
      { id: "3", label: "Layer 3 • MIT OCW" },
      { id: "4", label: "Layer 4 • Python/Docker" },
      { id: "5", label: `Layer 5 • Errata (${errCount})` }
    ];
    tabsEl.innerHTML = "";
    tabs.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `drawer-tab${String(activeDrawerLayer) === t.id ? " is-active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(activeDrawerLayer) === t.id ? "true" : "false");
      btn.textContent = t.label;
      btn.addEventListener("click", () => {
        activeDrawerLayer = t.id;
        renderDrawerTabs();
        renderDrawerBody();
      });
      tabsEl.appendChild(btn);
    });
  }

  function renderDrawerBody() {
    const body = document.getElementById("source-drawer-body");
    if (!body) return;
    const items = activeDrawerLayer === "all"
      ? SOURCE_PACK
      : SOURCE_PACK.filter((s) => String(s.layer) === String(activeDrawerLayer));

    body.innerHTML = items.map((item) => `
      <article class="source-item">
        <div class="source-item-top">
          <span class="source-badge ${item.badgeClass}">${item.status}</span>
          <span class="eyebrow-tag" style="font-size:0.7rem">${item.layerLabel}</span>
        </div>
        <h3 class="source-item-title" dir="ltr" style="text-align:left">${item.title}</h3>
        <p class="source-item-note"><strong>المؤلف / المصدر:</strong> <span class="ltr-inline">${item.author}</span></p>
        <p class="source-item-note">${item.note}</p>
        <a class="source-link" href="${item.url}" ${item.url.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${item.url}</a>
      </article>
    `).join("");
  }

  function openSourceDrawer(filterLayer) {
    activeDrawerLayer = filterLayer ? String(filterLayer) : "all";
    renderDrawerTabs();
    renderDrawerBody();
    const drawer = document.getElementById("source-library-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (drawer) drawer.hidden = false;
    if (backdrop) backdrop.hidden = false;
    const closeBtn = document.getElementById("close-sources-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeSourceDrawer() {
    const drawer = document.getElementById("source-library-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast("تم نسخ الأمر بنجاح"))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("تم نسخ الأمر بنجاح");
    } catch (_err) {
      showToast("انسخ الأمر يدوياً من المربع.");
    }
    ta.remove();
  }

  /* Bind Shell Controls */
  function initShell() {
    applyTheme(state.theme);

    const errataBadge = document.getElementById("errata-badge");
    if (errataBadge) {
      errataBadge.textContent = String(SOURCE_PACK.filter((s) => s.layer === 5).length);
    }

    const freeToggle = document.getElementById("free-explore-toggle");
    if (freeToggle) {
      freeToggle.checked = state.freeExplore;
      freeToggle.addEventListener("change", () => {
        state.freeExplore = freeToggle.checked;
        saveState(state);
        renderStepper();
        showToast(state.freeExplore
          ? "تم تفعيل الاستكشاف الحر — يمكنك معاينة كل المراحل."
          : "تم العودة لنظام البوابات (Micro-Check Gates).");
      });
    }

    const themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        applyTheme(state.theme);
        saveState(state);
      });
    }

    const openSourcesBtn = document.getElementById("open-sources-btn");
    if (openSourcesBtn) openSourcesBtn.addEventListener("click", () => openSourceDrawer("all"));

    const closeSourcesBtn = document.getElementById("close-sources-btn");
    if (closeSourcesBtn) closeSourcesBtn.addEventListener("click", closeSourceDrawer);

    const backdrop = document.getElementById("drawer-backdrop");
    if (backdrop) backdrop.addEventListener("click", closeSourceDrawer);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSourceDrawer();
    });

    const initialStage = isStageAccessible(state.currentStage) ? state.currentStage : "stage-1";
    renderStepper();
    STAGE_DEFS.forEach((def) => {
      if (def.id !== "stage-1") renderPlaceholderStage(def);
    });
    if (initialStage !== "stage-1") {
      navigateTo(initialStage);
    }
  }

  /* Shared Reusable Render Helpers (used by Stage 9 & Exam; non-breaking for Stages 1–8) */
  function renderFigure(src, alt, caption) {
    return `
      <figure class="figure-frame">
        <img src="${src}" alt="${alt}" loading="lazy" />
        <figcaption class="figure-caption" dir="ltr">${caption}</figcaption>
      </figure>
    `;
  }

  function renderWorkingVsFailing(cfg) {
    const idPrefix = cfg.idPrefix || "wf";
    const failTabs = Array.isArray(cfg.failTabs) ? cfg.failTabs : [];
    const firstFail = failTabs[0] || { id: "f1", label: "فشل", title: "", code: "", desc: "" };
    return `
      <div class="contrast-grid">
        <article class="contrast-card working">
          <span class="contrast-badge working">✓ الحل الصحيح — Working Pattern</span>
          <h3 style="margin:0;font-size:1.02rem;">${cfg.workingTitle}</h3>
          <pre class="code-block"><code>${cfg.workingCode}</code></pre>
          <p class="card-desc" style="margin:0;">${cfg.workingDesc}</p>
        </article>
        <article class="contrast-card failing">
          <span class="contrast-badge failing">✗ أخطاء حتمية — Failing Patterns</span>
          <div class="mini-tabs" id="${idPrefix}-tabs" role="tablist">
            ${failTabs.map((t, i) => `
              <button type="button" class="mini-tab${i === 0 ? " is-active" : ""}" data-wf-tab="${t.id}" role="tab" aria-selected="${i === 0 ? "true" : "false"}">${t.label}</button>
            `).join("")}
          </div>
          <h3 id="${idPrefix}-fail-title" style="margin:0;font-size:1.02rem;color:var(--danger);">${firstFail.title}</h3>
          <pre class="code-block"><code id="${idPrefix}-fail-code">${firstFail.code}</code></pre>
          <p id="${idPrefix}-fail-desc" class="card-desc" style="margin:0;">${firstFail.desc}</p>
        </article>
      </div>
    `;
  }

  function bindWorkingVsFailing(root, idPrefix, failTabs) {
    const map = new Map(failTabs.map((t) => [t.id, t]));
    const tabs = root.querySelectorAll(`#${idPrefix}-tabs [data-wf-tab]`);
    const titleEl = root.querySelector(`#${idPrefix}-fail-title`);
    const codeEl = root.querySelector(`#${idPrefix}-fail-code`);
    const descEl = root.querySelector(`#${idPrefix}-fail-desc`);
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = map.get(btn.dataset.wfTab);
        if (!item) return;
        tabs.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        if (titleEl) titleEl.textContent = item.title;
        if (codeEl) codeEl.textContent = item.code;
        if (descEl) descEl.textContent = item.desc;
      });
    });
  }

  function renderMicroCheck(mountEl, stageId, questions, opts) {
    if (!mountEl || !Array.isArray(questions)) return;
    const passLabel = (opts && opts.passLabel) || "اجتزت التحقق بنجاح! تم فتح المرحلة التالية.";
    const nextStageId = opts && opts.nextStageId;
    const nextLabel = (opts && opts.nextLabel) || "الانتقال للمرحلة التالية";
    const alreadyDone = Boolean(state.completedMicroChecks[stageId]);

    mountEl.innerHTML = `
      <div class="micro-check-list" style="display:grid;gap:14px;">
        ${questions.map((q) => `
          <div class="micro-q-card" data-q-id="${q.id}">
            <p class="micro-q-prompt" style="margin:0 0 10px;font-weight:700;">${q.prompt}</p>
            <div class="micro-q-options" style="display:grid;gap:8px;">
              ${q.options.map((o) => `
                <label class="micro-opt">
                  <input type="radio" name="${stageId}_${q.id}" value="${o.key}" />
                  <span>${o.text}</span>
                </label>
              `).join("")}
            </div>
            <div class="micro-q-feedback" data-fb-for="${q.id}" hidden></div>
          </div>
        `).join("")}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px;">
        <button type="button" class="btn btn-primary" data-mc-submit>تحقق من الإجابات</button>
        ${nextStageId ? `<button type="button" class="btn btn-secondary" data-mc-next ${alreadyDone ? "" : "hidden"}>${nextLabel}</button>` : ""}
        <span data-mc-result style="font-weight:700;font-size:0.9rem;">${alreadyDone ? "✓ تم اجتياز هذه البوابة مسبقاً" : ""}</span>
      </div>
    `;

    const submitBtn = mountEl.querySelector("[data-mc-submit]");
    const nextBtn = mountEl.querySelector("[data-mc-next]");
    const resultEl = mountEl.querySelector("[data-mc-result]");

    if (nextBtn && nextStageId) {
      nextBtn.addEventListener("click", () => navigateTo(nextStageId));
    }

    if (submitBtn) {
      submitBtn.addEventListener("click", () => {
        let correct = 0;
        let answered = 0;
        questions.forEach((q) => {
          const picked = mountEl.querySelector(`input[name="${stageId}_${q.id}"]:checked`);
          const fb = mountEl.querySelector(`[data-fb-for="${q.id}"]`);
          if (!picked) {
            if (fb) {
              fb.hidden = false;
              fb.className = "micro-q-feedback is-bad";
              fb.textContent = "اختر إجابة أولاً.";
            }
            return;
          }
          answered += 1;
          const ok = picked.value === q.answer;
          if (ok) correct += 1;
          if (fb) {
            fb.hidden = false;
            fb.className = `micro-q-feedback ${ok ? "is-ok" : "is-bad"}`;
            fb.textContent = ok ? q.explainOk : q.explainNo;
          }
        });
        const passed = answered === questions.length && correct === questions.length;
        const pct = Math.round((correct / questions.length) * 100);
        completeMicroCheck(stageId, pct, passed);
        if (resultEl) {
          resultEl.style.color = passed ? "var(--success)" : "var(--danger)";
          resultEl.textContent = passed ? `✓ ${correct}/${questions.length} — ${passLabel}` : `${correct}/${questions.length} — راجع الملاحظات وحاول مجدداً.`;
        }
        if (passed && nextBtn) nextBtn.hidden = false;
      });
    }
  }

  /* Public API Contract */
  window.LabApp = {
    STORAGE_KEY,
    STAGE_DEFS,
    SOURCE_PACK,
    registerStage,
    getState,
    updateState,
    completeMicroCheck,
    unlockStage,
    openSourceDrawer,
    navigateTo,
    copyText,
    showToast,
    renderFigure,
    renderWorkingVsFailing,
    bindWorkingVsFailing,
    renderMicroCheck
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initShell);
  } else {
    initShell();
  }
})();
