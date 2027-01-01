/* CS301 Interactive Curriculum — Core State Manager, Source Drawer & window.LabApp API */
(function () {
  "use strict";

  const STORAGE_KEY = "daa_cs301_v1";

  const DEFAULT_STATE = Object.freeze({
    currentStage: 1,
    unlockedStages: [1],
    completedStages: [],
    microChecks: {},
    labVerified: {},
    exam: {
      completed: false,
      score: 0,
      tier: null,
      perStage: {},
      missedIds: []
    }
  });

  const STAGE_CATALOG = [
    { id: 1, title: "مقدمة وعدّ التكرار", en: "Intro & Frequency Count" },
    { id: 2, title: "الحلقات والفرز بالإدراج", en: "Loops & Insertion Sort" },
    { id: 3, title: "الرموز التقاربية والنمو", en: "Asymptotic Notations" },
    { id: 4, title: "فرّق تسُد وMerge Sort", en: "Divide & Conquer" },
    { id: 5, title: "نظرية ماستر", en: "Master Theorem" },
    { id: 6, title: "الأكوام وطوابير الأولوية", en: "Heaps & Priority Queues" },
    { id: 7, title: "Quicksort والتقسيم", en: "Quicksort & Partition" },
    { id: 8, title: "الفرز في زمن خطي", en: "Linear-Time Sorts" },
    { id: 9, title: "أشجار البحث الثنائية", en: "Binary Search Trees" },
    { id: 10, title: "البرمجة الديناميكية", en: "Dynamic Programming" },
    { id: 11, title: "الخوارزميات الجشعة وهوفمان", en: "Greedy & Huffman" },
    { id: 12, title: "الرسوم البيانية وBFS/DFS", en: "Graphs & BFS/DFS" },
    { id: 13, title: "أقصر مسار (ديكسترا/بيلمان)", en: "Shortest Paths" },
    { id: 14, title: "شجرة الامتداد الصغرى (MST)", en: "MST: Prim & Kruskal" },
    { id: "exam", title: "الاختبار النهائي (42 سؤال)", en: "Capstone Exam" }
  ];

  const SOURCE_LAYERS = [
    {
      id: "layer1",
      label: "1. الملفات المحلية",
      items: [
        {
          title: "Algo1.pdf (Section 1 — pp. 1–8)",
          status: "verified",
          badge: "موثّق محلياً",
          summary: "إعداد: Mohamed Fathy. يغطي جدول Algorithm vs. Program (ص 3)، الخصائص الخمس (ص 4)، قاعدة التعبير المركب x = 2*3 - (y+2) = 1 (ص 5)، واشتقاقات Swap وSum وAdd_matrix وMultiply_matrix (ص 5–8)."
        },
        {
          title: "Algorithms Lecture 1.pdf (CS301 Lecture 1 — pp. 1–38)",
          status: "missing",
          badge: "مفقود محلياً",
          summary: "غير موجود داخل المجلد Algo/SRC/ حالياً. نحتاج إلى إرفاقه للتحقق المباشر من الشرائح 22–27. العناصر المعروضة منه في المرحلة 1 (خط الأنابيب 7 مراحل وحلقة التغذية الراجعة 6→2، ملاحظة الشريحة 22، وتصنيف الفرز الداخلي/الخارجي) مبنية على مواصفة المستخدم وموسومة صراحةً بـ (*)."
        }
      ]
    },
    {
      id: "layer2",
      label: "2. الكتب المرجعية",
      items: [
        {
          title: "CLRS 4th Ed. — Chapter 1: The Role of Algorithms in Computing",
          status: "verified",
          badge: "مرجع دولي",
          url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
          summary: "تعريف الخوارزمية وصحتها (Halting with correct output)، ومقارنة الخوارزميات كـ«تقنية أساسية» مثل Insertion Sort مقابل Merge Sort."
        }
      ]
    },
    {
      id: "layer3",
      label: "3. محاضرات جامعية",
      items: [
        {
          title: "MIT OCW 6.006 (Spring 2020) — Lecture 1: Algorithms and Computation",
          status: "verified",
          badge: "OCW",
          url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
          summary: "تقديم المسائل الحسابية (Computational Problems)، إثبات الصحة والكفاءة، ونموذج الحوسبة (RAM Model) لتحليل التكلفة باستقلالية عن العتاد."
        }
      ]
    },
    {
      id: "layer4",
      label: "4. توثيق تقني رسمي",
      items: [
        {
          title: "Python Wiki — TimeComplexity",
          status: "verified",
          badge: "Python Docs",
          url: "https://wiki.python.org/moin/TimeComplexity",
          summary: "مرجع تعقيد عمليات list وdict في CPython (مثل O(1) للفهرسة، وO(1) مُطفّأة للإضافة في النهاية، وO(n) للبحث الخطي)."
        },
        {
          title: "Docker Compose — Resource Constraints",
          status: "verified",
          badge: "Docker Docs",
          url: "https://docs.docker.com/compose/",
          summary: "تقييد الذاكرة والمعالج لحاوية المختبر lab/ (128MB RAM، 1.0 CPU) لمحاكاة ضغط الذاكرة الحقيقي في broken_demo.py."
        }
      ]
    },
    {
      id: "layer5",
      label: "5. معيار الاختبارات",
      items: [
        {
          title: "Sanfoundry 1000+ DSA MCQs (إلهام الصرامة فقط)",
          status: "verified",
          badge: "Original Qs",
          url: "https://www.sanfoundry.com/1000-data-structures-algorithms-questions-answers/",
          summary: "مرجع لمستوى الصرامة في أسئلة التحليل القبلي والبعدي (A priori vs. A posteriori) والحلقات؛ جميع أسئلة هذا المنهج مكتوبة بشكل أصلي 100%."
        }
      ]
    }
  ];

  const registeredStages = new Map();
  let activeSourceLayer = SOURCE_LAYERS[0].id;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeStageId(id) {
    if (id === "exam" || id === "stage-exam") return "exam";
    if (typeof id === "string" && id.startsWith("stage-")) {
      const n = Number(id.replace("stage-", ""));
      return Number.isFinite(n) ? n : 1;
    }
    const n = Number(id);
    return Number.isFinite(n) && n >= 1 && n <= 14 ? n : 1;
  }

  function getState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        currentStage: parsed.currentStage ?? 1,
        unlockedStages: Array.isArray(parsed.unlockedStages) && parsed.unlockedStages.length ? parsed.unlockedStages : [1],
        completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
        microChecks: parsed.microChecks && typeof parsed.microChecks === "object" ? parsed.microChecks : {},
        labVerified: parsed.labVerified && typeof parsed.labVerified === "object" ? parsed.labVerified : {},
        exam: Object.assign(clone(DEFAULT_STATE.exam), parsed.exam || {})
      };
    } catch {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(nextState) {
    const safe = {
      currentStage: nextState.currentStage ?? 1,
      unlockedStages: Array.from(new Set(nextState.unlockedStages || [1])),
      completedStages: Array.from(new Set(nextState.completedStages || [])),
      microChecks: nextState.microChecks || {},
      labVerified: nextState.labVerified || {},
      exam: Object.assign(clone(DEFAULT_STATE.exam), nextState.exam || {})
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    } catch {
      // Ignore storage quota errors in restricted offline modes
    }
    updateProgressUI(safe);
    renderNavRail(safe);
    return safe;
  }

  function showToast(msg) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    region.appendChild(el);
    window.setTimeout(() => el.remove(), 3200);
  }

  function isUnlocked(stageId, state) {
    if (stageId === "exam") return state.completedStages.length >= 14 || state.unlockedStages.includes("exam");
    return state.unlockedStages.includes(stageId);
  }

  function updateProgressUI(state) {
    const count = state.completedStages.filter((s) => typeof s === "number" && s >= 1 && s <= 14).length;
    const pct = Math.round((count / 14) * 100);
    const label = document.getElementById("mastery-progress-text");
    const fill = document.getElementById("mastery-progress-fill");
    const bar = document.getElementById("mastery-progress-bar");
    if (label) label.textContent = `${count} / 14 (${pct}%)`;
    if (fill) fill.style.width = `${pct}%`;
    if (bar) bar.setAttribute("aria-valuenow", String(count));
  }

  function renderNavRail(state) {
    const list = document.getElementById("stage-nav-list");
    if (!list) return;
    list.innerHTML = "";
    STAGE_CATALOG.forEach((item) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      const unlocked = isUnlocked(item.id, state);
      const done = state.completedStages.includes(item.id);
      const active = state.currentStage === item.id;
      btn.type = "button";
      btn.className = `stage-nav-btn${active ? " is-active" : ""}${done ? " is-done" : ""}`;
      btn.disabled = !unlocked;
      btn.setAttribute("aria-current", active ? "step" : "false");
      if (!unlocked) btn.title = "أكمل اختبار المرحلة السابقة لفتح هذه المرحلة";

      const num = document.createElement("span");
      num.className = "stage-num";
      num.textContent = item.id === "exam" ? "★" : String(item.id);

      const label = document.createElement("span");
      label.className = "stage-nav-label";
      label.textContent = item.title;

      const status = document.createElement("span");
      status.className = "stage-status";
      status.textContent = done ? "مكتمل" : unlocked ? "متاح" : "مغلق";

      btn.append(num, label, status);
      btn.addEventListener("click", () => {
        if (unlocked) navigateTo(item.id);
        closeMobileRail();
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function renderPlaceholder(section, stageId) {
    if (section.dataset.mounted === "true" || registeredStages.has(stageId)) return;
    const meta = STAGE_CATALOG.find((s) => s.id === stageId);
    const title = meta ? meta.title : `المرحلة ${stageId}`;
    section.innerHTML = `
      <div class="placeholder-box">
        <span class="eyebrow" dir="ltr">STAGE ${String(stageId).toUpperCase()}</span>
        <h2 class="stage-title">${title}</h2>
        <p class="section-sub">هذه الوحدة جاهزة للتركيب في البرومبت التالي من سلسلة الـ 14 مرحلة.</p>
      </div>
    `;
  }

  function navigateTo(stageId) {
    const target = normalizeStageId(stageId);
    const state = getState();
    if (!isUnlocked(target, state)) {
      showToast("أكمل بوابة الفهم في المرحلة السابقة أولاً لفتح هذه المرحلة.");
      return false;
    }

    document.querySelectorAll(".stage-section").forEach((sec) => {
      const match = sec.id === (target === "exam" ? "stage-exam" : `stage-${target}`);
      sec.hidden = !match;
      sec.classList.toggle("is-active", match);
      if (match) {
        const reg = registeredStages.get(target);
        if (reg && sec.dataset.mounted !== "true") {
          reg.mount(sec);
          sec.dataset.mounted = "true";
        } else if (!reg) {
          renderPlaceholder(sec, target);
        }
      }
    });

    state.currentStage = target;
    saveState(state);
    const viewport = document.getElementById("stage-viewport");
    if (viewport) viewport.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }

  function registerStage(stageId, config) {
    const id = normalizeStageId(stageId);
    if (!config || typeof config.mount !== "function") {
      throw new Error(`registerStage(${stageId}) requires a mount(container) function.`);
    }
    registeredStages.set(id, config);
    const sec = document.getElementById(id === "exam" ? "stage-exam" : `stage-${id}`);
    const state = getState();
    if (sec && state.currentStage === id && sec.dataset.mounted !== "true") {
      config.mount(sec);
      sec.dataset.mounted = "true";
    }
  }

  function completeMicroCheck(stageId, passed, score, details) {
    const id = normalizeStageId(stageId);
    const state = getState();
    state.microChecks[String(id)] = {
      passed: Boolean(passed),
      score: Number(score) || 0,
      details: details || null,
      updatedAt: new Date().toISOString()
    };

    if (passed) {
      if (!state.completedStages.includes(id)) state.completedStages.push(id);
      if (typeof id === "number" && id < 14 && !state.unlockedStages.includes(id + 1)) {
        state.unlockedStages.push(id + 1);
      }
      if (id === 14 && !state.unlockedStages.includes("exam")) {
        state.unlockedStages.push("exam");
      }
      showToast(`ممتاز! اجتزت بوابة الفهم للمرحلة ${id} وتم فتح المرحلة التالية.`);
    }
    return saveState(state);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderFigure(container, opts) {
    if (!container || !opts) return;
    const figure = document.createElement("figure");
    figure.className = "card figure-card";
    const badgeHtml = opts.badge
      ? `<span class="chip ${opts.badgeTone === "amber" ? "chip-amber" : "chip-emerald"}">${escapeHtml(opts.badge)}</span>`
      : "";
    figure.innerHTML = `
      <div class="figure-head">
        <strong class="inline-ltr" dir="ltr">${escapeHtml(opts.title || "Source Figure")}</strong>
        ${badgeHtml}
      </div>
      <div class="figure-frame">
        <img src="${escapeHtml(opts.src)}" alt="${escapeHtml(opts.alt || opts.caption || "")}" loading="lazy" decoding="async" />
      </div>
      <figcaption class="figure-caption">${escapeHtml(opts.caption || "")}${opts.sourceNote ? ` <span class="chip chip-amber">${escapeHtml(opts.sourceNote)}</span>` : ""}</figcaption>
    `;
    const img = figure.querySelector("img");
    img.addEventListener("error", () => {
      img.replaceWith(Object.assign(document.createElement("div"), {
        className: "callout-info",
        textContent: `تعذّر تحميل الشكل المحلي: ${opts.src}`
      }));
    });
    container.appendChild(figure);
  }

  function renderWorkingVsFailing(container, opts) {
    if (!container || !opts) return;
    const wrap = document.createElement("section");
    wrap.className = "card";
    wrap.innerHTML = `
      <h3 class="section-title">${escapeHtml(opts.title || "مقارنة: النمط الصحيح مقابل الأنماط الفاشلة")}</h3>
      ${opts.subtitle ? `<p class="section-sub">${escapeHtml(opts.subtitle)}</p>` : ""}
      <div class="wf-grid"></div>
    `;
    const grid = wrap.querySelector(".wf-grid");

    if (opts.working) {
      const w = opts.working;
      const card = document.createElement("article");
      card.className = "wf-card is-working is-full";
      card.innerHTML = `
        <span class="wf-badge">✓ WORKING • النمط الصحيح</span>
        <h4>${escapeHtml(w.title)}</h4>
        <p>${escapeHtml(w.summary)}</p>
        <pre class="code-block" dir="ltr">${escapeHtml(w.code)}</pre>
        ${w.metrics ? `<div class="meta-chips"><span class="chip chip-emerald inline-ltr" dir="ltr">${escapeHtml(w.metrics)}</span></div>` : ""}
      `;
      grid.appendChild(card);
    }

    (opts.failingList || []).forEach((f, idx) => {
      const card = document.createElement("article");
      card.className = "wf-card is-failing";
      card.innerHTML = `
        <span class="wf-badge">✕ FAILING #${idx + 1} • خطأ شائع</span>
        <h4>${escapeHtml(f.title)}</h4>
        <p>${escapeHtml(f.summary)}</p>
        <pre class="code-block" dir="ltr">${escapeHtml(f.code)}</pre>
        ${f.impact ? `<div class="meta-chips"><span class="chip chip-danger">${escapeHtml(f.impact)}</span></div>` : ""}
      `;
      grid.appendChild(card);
    });

    container.appendChild(wrap);
  }

  function renderMicroCheck(container, config) {
    if (!container || !config || !Array.isArray(config.questions)) return;
    const stageId = normalizeStageId(config.stageId);
    const saved = getState().microChecks[String(stageId)];

    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `
      <div class="figure-head">
        <div>
          <span class="eyebrow" dir="ltr">MICRO-CHECK GATE • STAGE ${stageId}</span>
          <h3 class="section-title">${escapeHtml(config.title || "بوابة التحقق السريع")}</h3>
        </div>
        <span class="chip ${saved && saved.passed ? "chip-emerald" : "chip-amber"}" data-gate-badge>
          ${saved && saved.passed ? "تم الاجتياز ✓" : "مطلوب لفتح المرحلة التالية"}
        </span>
      </div>
      <p class="section-sub">${escapeHtml(config.description || "أجب عن جميع الأسئلة بشكل صحيح لفتح المرحلة التالية.")}</p>
      <form class="micro-form" novalidate></form>
    `;

    const form = card.querySelector(".micro-form");
    config.questions.forEach((q, qi) => {
      const box = document.createElement("fieldset");
      box.className = "micro-q";
      box.innerHTML = `<legend class="micro-q-title">س${qi + 1}: ${escapeHtml(q.prompt)}</legend><div class="micro-opts"></div><div class="micro-feedback" hidden></div>`;
      const optsWrap = box.querySelector(".micro-opts");
      q.options.forEach((opt, oi) => {
        const label = document.createElement("label");
        label.className = "micro-opt";
        label.innerHTML = `<input type="radio" name="s${stageId}_q${qi}" value="${oi}" /><span>${escapeHtml(opt)}</span>`;
        optsWrap.appendChild(label);
      });
      form.appendChild(box);
    });

    const actions = document.createElement("div");
    actions.className = "micro-actions";
    actions.innerHTML = `
      <button type="submit" class="btn btn-primary">تحقق من الإجابات</button>
      <span class="section-sub" data-summary-msg style="margin:0;"></span>
    `;
    form.appendChild(actions);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let correct = 0;
      const details = [];
      config.questions.forEach((q, qi) => {
        const field = form.querySelectorAll(".micro-q")[qi];
        const fb = field.querySelector(".micro-feedback");
        const checked = form.querySelector(`input[name="s${stageId}_q${qi}"]:checked`);
        const picked = checked ? Number(checked.value) : -1;
        const ok = picked === q.answerIndex;
        if (ok) correct += 1;
        details.push({ id: q.id || `q${qi + 1}`, ok, picked });
        fb.hidden = false;
        fb.className = `micro-feedback ${ok ? "ok" : "bad"}`;
        fb.textContent = ok ? `✓ إجابة صحيحة: ${q.explanation}` : `✕ ${picked === -1 ? "اختر إجابة أولاً." : "إجابة غير دقيقة."} ${q.explanation}`;
      });

      const passed = correct === config.questions.length;
      const summary = form.querySelector("[data-summary-msg]");
      const badge = card.querySelector("[data-gate-badge]");
      summary.textContent = `النتيجة: ${correct} / ${config.questions.length}`;
      if (passed) {
        badge.className = "chip chip-emerald";
        badge.textContent = "تم الاجتياز ✓";
      }
      completeMicroCheck(stageId, passed, correct, details);
      if (typeof config.onResult === "function") config.onResult({ passed, correct, total: config.questions.length });
    });

    container.appendChild(card);
  }

  function addSources(layerId, newItems) {
    if (!Array.isArray(newItems) || !newItems.length) return;
    let layer = SOURCE_LAYERS.find((l) => l.id === layerId);
    if (!layer) {
      layer = { id: layerId, label: layerId, items: [] };
      SOURCE_LAYERS.push(layer);
    }
    layer.items.push(...newItems);
    renderSourceDrawer();
  }

  function renderSourceDrawer() {
    const tabs = document.getElementById("source-layer-tabs");
    const body = document.getElementById("source-drawer-body");
    const alertBadge = document.getElementById("source-alert-count");
    if (!tabs || !body) return;

    const missingCount = SOURCE_LAYERS.reduce(
      (acc, l) => acc + l.items.filter((i) => i.status === "missing").length, 0
    );
    if (alertBadge) {
      alertBadge.textContent = missingCount > 0 ? `${missingCount} تنبيه` : "مكتمل";
    }

    tabs.innerHTML = "";
    SOURCE_LAYERS.forEach((layer) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = `drawer-tab${layer.id === activeSourceLayer ? " is-active" : ""}`;
      btn.setAttribute("aria-selected", String(layer.id === activeSourceLayer));
      btn.textContent = layer.label;
      btn.addEventListener("click", () => {
        activeSourceLayer = layer.id;
        renderSourceDrawer();
      });
      tabs.appendChild(btn);
    });

    const current = SOURCE_LAYERS.find((l) => l.id === activeSourceLayer) || SOURCE_LAYERS[0];
    body.innerHTML = "";
    current.items.forEach((item) => {
      const card = document.createElement("article");
      card.className = `source-item${item.status === "missing" ? " is-missing" : ""}`;
      card.innerHTML = `
        <div class="figure-head" style="margin-bottom:4px;">
          <h4 dir="ltr" class="inline-ltr">${escapeHtml(item.title)}</h4>
          <span class="chip ${item.status === "missing" ? "chip-amber" : "chip-emerald"}">${escapeHtml(item.badge || "")}</span>
        </div>
        <p>${escapeHtml(item.summary || "")}</p>
        ${item.url ? `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${escapeHtml(item.url)}</a>` : ""}
      `;
      body.appendChild(card);
    });
  }

  function closeMobileRail() {
    const shell = document.getElementById("app-shell");
    const backdrop = document.getElementById("rail-backdrop");
    if (shell) shell.classList.remove("mobile-rail-open");
    if (backdrop) backdrop.hidden = true;
  }

  function bindShellEvents() {
    const shell = document.getElementById("app-shell");
    const railToggle = document.getElementById("rail-toggle-btn");
    const railBackdrop = document.getElementById("rail-backdrop");
    const drawer = document.getElementById("source-drawer");
    const drawerBackdrop = document.getElementById("drawer-backdrop");
    const openSources = document.getElementById("open-sources-btn");
    const closeSources = document.getElementById("close-sources-btn");

    if (railToggle && shell) {
      railToggle.addEventListener("click", () => {
        if (window.matchMedia("(max-width: 1024px)").matches) {
          const open = shell.classList.toggle("mobile-rail-open");
          railBackdrop.hidden = !open;
          railToggle.setAttribute("aria-expanded", String(open));
        } else {
          const collapsed = shell.classList.toggle("rail-collapsed");
          railToggle.setAttribute("aria-expanded", String(!collapsed));
        }
      });
    }
    if (railBackdrop) railBackdrop.addEventListener("click", closeMobileRail);

    function toggleDrawer(open) {
      if (!drawer || !drawerBackdrop) return;
      drawer.hidden = !open;
      drawerBackdrop.hidden = !open;
      if (open) renderSourceDrawer();
    }
    if (openSources) openSources.addEventListener("click", () => toggleDrawer(true));
    if (closeSources) closeSources.addEventListener("click", () => toggleDrawer(false));
    if (drawerBackdrop) drawerBackdrop.addEventListener("click", () => toggleDrawer(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        toggleDrawer(false);
        closeMobileRail();
      }
    });
  }

  window.LabApp = {
    STORAGE_KEY,
    registerStage,
    getState,
    saveState,
    navigateTo,
    completeMicroCheck,
    renderMicroCheck,
    renderFigure,
    renderWorkingVsFailing,
    addSources
  };

  document.addEventListener("DOMContentLoaded", () => {
    bindShellEvents();
    const state = saveState(getState());
    renderSourceDrawer();
    navigateTo(state.currentStage || 1);
  });
})();
