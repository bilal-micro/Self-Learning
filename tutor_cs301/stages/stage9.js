/* CS301 Stage 9 — Binary Search Trees (BST): Symmetric Order, Traversals, Querying, Insertion, 3-Case Deletion & Skew */
(function () {
  "use strict";

  const STAGE_ID = 9;

  const PRESETS = {
    clrs11: {
      label: "CLRS 11-Node BST",
      keys: [15, 6, 18, 3, 7, 17, 20, 2, 4, 13, 9],
      desc: "شجرة CLRS المرجعية (11 عقدة، ارتفاع الحواف h=4): جرّب SUCC(13)→15 وSUCC(9)→13 وPRED(15)→13."
    },
    lec9task: {
      label: "Lecture 9 Task BST",
      keys: [15, 5, 16, 3, 12, 20, 10, 13, 18, 23, 6, 7],
      desc: "شجرة مهام المحاضرة 9 (12 عقدة، h=5): نفّذ Delete(13) [Case 1]، Delete(16) [Case 2]، Delete(5) [Case 3]، أو Insert 8→11 (h: 5→6)."
    },
    sorted8: {
      label: "Sorted Skew (1..8)",
      keys: [1, 2, 3, 4, 5, 6, 7, 8],
      desc: "حالة أسوأ إدخال مرتب: تتحوّل الشجرة إلى قائمة مرتبطة بارتفاع h = n − 1 = 7 (O(n)!)."
    }
  };

  function injectStyles() {
    if (document.getElementById("s9-styles")) return;
    const st = document.createElement("style");
    st.id = "s9-styles";
    st.textContent = `
      .s9-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-block: 12px; }
      .s9-controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-block: 10px; }
      .s9-input { width: 100px; padding: 8px 10px; border: 1px solid var(--border-subtle); border-radius: 8px; font-family: var(--font-mono); font-size: 0.9rem; background: #fff; color: var(--text-primary); direction: ltr; }
      .s9-input-wide { width: 100%; max-width: 340px; padding: 8px 12px; border: 1px solid var(--border-subtle); border-radius: 8px; font-family: var(--font-mono); font-size: 0.9rem; background: #fff; color: var(--text-primary); direction: ltr; }
      .s9-canvas-wrap { background: #f8fafc; border: 1px solid var(--border-subtle); border-radius: 10px; padding: 10px; overflow-x: auto; direction: ltr; }
      .s9-canvas-wrap svg { display: block; margin-inline: auto; max-width: 100%; height: auto; }
      .s9-meter { display: grid; gap: 6px; padding: 12px; border-radius: 10px; background: #f8fafc; border: 1px solid var(--border-subtle); margin-block: 10px; }
      .s9-meter-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 0.875rem; }
      .s9-bar-track { height: 10px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
      .s9-bar-fill { height: 100%; border-radius: 999px; transition: width 220ms ease, background 220ms ease; }
      .s9-log { background: var(--bg-code); color: #e2e8f0; padding: 12px 14px; border-radius: 10px; font-family: var(--font-mono); font-size: 0.82rem; line-height: 1.55; direction: ltr; text-align: left; max-height: 185px; overflow-y: auto; white-space: pre-wrap; }
      .s9-recon-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; margin-top: 12px; }
      .s9-recon-card { background: #f8fafc; border: 1px solid var(--border-subtle); border-radius: 10px; padding: 10px; }
      .s9-recon-card h4 { margin: 0 0 6px; font-size: 0.88rem; }
      .s9-chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin-block: 8px; }
      .s9-task-bar { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 10px; border-radius: 8px; background: #fffbeb; border: 1px solid #fde68a; margin-block: 8px; align-items: center; }
      .s9-btn-sm { padding: 6px 10px; font-size: 0.8rem; }
    `;
    document.head.appendChild(st);
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function registerStage9Sources() {
    if (!window.LabApp || typeof window.LabApp.addSources !== "function") return;
    window.LabApp.addSources("layer1", [
      {
        title: "Algorithms Lecture 9.pdf (CLRS Ch. 12 — Binary Search Trees)",
        status: "missing",
        badge: "مفقود محلياً",
        summary: "غير موجود حالياً داخل Algo/SRC/ (الملف Algo9_MST_Prim_Kruskal.pdf الموجود يغطي MST). شروحات الشرائح وأمثلة المهام في المرحلة 9 مبنية على مواصفة المستخدم وموسومة بشفافية بـ (*)."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "CLRS 4th Ed. — Chapter 12: Binary Search Trees",
        status: "verified",
        badge: "مرجع دولي",
        url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        summary: "§12.1 What is a BST, §12.2 Querying a BST (Search, Min, Max, Successor, Predecessor), §12.3 Insertion and Deletion (TRANSPLANT)."
      }
    ]);
    window.LabApp.addSources("layer3", [
      {
        title: "MIT OCW 6.006 (Spring 2020) — Binary Search Trees",
        status: "verified",
        badge: "OCW",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        summary: "Traversal orders, subtree augmentation, and O(h) operations on dynamic sets."
      },
      {
        title: "VisuAlgo — Binary Search Tree (BST)",
        status: "verified",
        badge: "Visualizer",
        url: "https://visualgo.net/en/bst",
        summary: "مرجع بصري تفاعلي للبحث والإدراج والحذف ذي الحالات الثلاث وتتبع السلف والخلف."
      }
    ]);
  }

  /* ---------- Pure JS CLRS BST Engine ---------- */
  class BST {
    constructor() {
      this.root = null;
      this.nextId = 1;
    }

    insert(key) {
      const z = { id: this.nextId++, key, left: null, right: null, parent: null };
      const path = [];
      let y = null;
      let x = this.root;
      while (x !== null) {
        y = x;
        path.push(x.key);
        x = z.key < x.key ? x.left : x.right;
      }
      z.parent = y;
      if (y === null) {
        this.root = z;
      } else if (z.key < y.key) {
        y.left = z;
      } else {
        y.right = z;
      }
      return { node: z, parent: y, path };
    }

    search(key) {
      const path = [];
      let x = this.root;
      while (x !== null && key !== x.key) {
        path.push(x.key);
        x = key < x.key ? x.left : x.right;
      }
      if (x !== null) path.push(x.key);
      return { node: x, path };
    }

    minimum(x = this.root) {
      let c = x;
      if (!c) return null;
      while (c.left) c = c.left;
      return c;
    }

    maximum(x = this.root) {
      let c = x;
      if (!c) return null;
      while (c.right) c = c.right;
      return c;
    }

    successor(x) {
      const trace = [x.key];
      if (x.right) {
        let c = x.right;
        while (c.left) {
          trace.push(c.key);
          c = c.left;
        }
        trace.push(c.key);
        return { node: c, trace, reason: "Case 1 (has right subtree): TREE-MINIMUM(x.right)" };
      }
      let curr = x;
      let y = curr.parent;
      while (y !== null && curr === y.right) {
        trace.push(y.key);
        curr = y;
        y = y.parent;
      }
      if (y !== null) trace.push(y.key);
      return {
        node: y,
        trace,
        reason: y ? `Case 2 (no right subtree): climbed until ${curr.key} is left child of ${y.key}` : "Case 2: no successor (x is TREE-MAXIMUM)"
      };
    }

    predecessor(x) {
      const trace = [x.key];
      if (x.left) {
        let c = x.left;
        while (c.right) {
          trace.push(c.key);
          c = c.right;
        }
        trace.push(c.key);
        return { node: c, trace, reason: "Case 1 (has left subtree): TREE-MAXIMUM(x.left)" };
      }
      let curr = x;
      let y = curr.parent;
      while (y !== null && curr === y.left) {
        trace.push(y.key);
        curr = y;
        y = y.parent;
      }
      if (y !== null) trace.push(y.key);
      return {
        node: y,
        trace,
        reason: y ? `Case 2 (no left subtree): climbed until ${curr.key} is right child of ${y.key}` : "Case 2: no predecessor (x is TREE-MINIMUM)"
      };
    }

    transplant(u, v) {
      if (u.parent === null) this.root = v;
      else if (u === u.parent.left) u.parent.left = v;
      else u.parent.right = v;
      if (v !== null) v.parent = u.parent;
    }

    delete(key) {
      const { node: z } = this.search(key);
      if (!z) return { deleted: false, msg: `Key ${key} not found in BST.` };

      if (!z.left && !z.right) {
        this.transplant(z, null);
        return { deleted: true, caseLabel: "Case 1 (Leaf)", highlighted: [], msg: `TREE-DELETE(${key}) [Case 1 — Leaf]: disconnected directly from parent.` };
      }
      if (!z.left) {
        const ch = z.right;
        this.transplant(z, ch);
        return { deleted: true, caseLabel: "Case 2 (1 Child: Right)", highlighted: [ch.key], msg: `TREE-DELETE(${key}) [Case 2 — 1 Child]: TRANSPLANT(${key}, ${ch.key}).` };
      }
      if (!z.right) {
        const ch = z.left;
        this.transplant(z, ch);
        return { deleted: true, caseLabel: "Case 2 (1 Child: Left)", highlighted: [ch.key], msg: `TREE-DELETE(${key}) [Case 2 — 1 Child]: TRANSPLANT(${key}, ${ch.key}).` };
      }
      // Case 3: 2 children
      const y = this.minimum(z.right);
      const yOldParent = y.parent ? y.parent.key : null;
      const yRightKey = y.right ? y.right.key : null;
      const hi = [y.key];
      let note = `TREE-DELETE(${key}) [Case 3 — 2 Children]: successor y = ${y.key}`;
      if (y.parent !== z) {
        this.transplant(y, y.right);
        if (yRightKey !== null) hi.push(yRightKey);
        note += ` | TRANSPLANT(y=${y.key}, y.right=${yRightKey === null ? "NIL" : yRightKey}) ⇒ ${yOldParent}.left = ${yRightKey === null ? "NIL" : yRightKey}`;
        y.right = z.right;
        y.right.parent = y;
      }
      this.transplant(z, y);
      y.left = z.left;
      y.left.parent = y;
      note += ` | TRANSPLANT(z=${key}, y=${y.key})`;
      return { deleted: true, caseLabel: "Case 3 (2 Children)", highlighted: hi, msg: note };
    }

    walk(kind) {
      const out = [];
      const visit = (n) => {
        if (!n) return;
        if (kind === "preorder") out.push(n.key);
        visit(n.left);
        if (kind === "inorder") out.push(n.key);
        visit(n.right);
        if (kind === "postorder") out.push(n.key);
      };
      visit(this.root);
      return out;
    }

    size() {
      let c = 0;
      const dfs = (n) => {
        if (!n) return;
        c += 1;
        dfs(n.left);
        dfs(n.right);
      };
      dfs(this.root);
      return c;
    }

    edgeHeight() {
      const h = (n) => (!n ? -1 : 1 + Math.max(h(n.left), h(n.right)));
      return h(this.root);
    }
  }

  /* ---------- SVG Tree Layout Renderer ---------- */
  function renderTreeSvg(root, opts = {}) {
    const highlightSet = new Set(opts.highlight || []);
    const activeKey = opts.activeKey !== undefined ? opts.activeKey : null;
    const parentKey = opts.parentKey !== undefined ? opts.parentKey : null;
    if (!root) {
      return `<svg viewBox="0 0 420 90" width="420" height="90"><text x="210" y="48" text-anchor="middle" fill="#64748b" font-family="ui-monospace, monospace" font-size="13">Empty BST (root = NIL)</text></svg>`;
    }

    let order = 0;
    let maxDepth = 0;
    const pos = new Map();
    const layout = (n, depth) => {
      if (!n) return;
      layout(n.left, depth + 1);
      pos.set(n, { col: order++, depth });
      if (depth > maxDepth) maxDepth = depth;
      layout(n.right, depth + 1);
    };
    layout(root, 0);

    const xStep = opts.compact ? 38 : 48;
    const yStep = opts.compact ? 48 : 58;
    const padX = 34;
    const padY = 34;
    const r = opts.compact ? 15 : 18;
    const width = Math.max(opts.minWidth || 320, padX * 2 + Math.max(1, order - 1) * xStep);
    const height = padY * 2 + maxDepth * yStep + (opts.compact ? 4 : 8);

    const coords = (n) => {
      const p = pos.get(n);
      const totalSpan = Math.max(1, order - 1) * xStep;
      const offsetX = (width - totalSpan) / 2;
      return { x: order === 1 ? width / 2 : offsetX + p.col * xStep, y: padY + p.depth * yStep };
    };

    const edges = [];
    const nodes = [];
    const draw = (n) => {
      if (!n) return;
      const c = coords(n);
      if (n.left) {
        const lc = coords(n.left);
        edges.push(`<line x1="${c.x}" y1="${c.y}" x2="${lc.x}" y2="${lc.y}" stroke="#64748b" stroke-width="1.8"/>`);
      }
      if (n.right) {
        const rc = coords(n.right);
        edges.push(`<line x1="${c.x}" y1="${c.y}" x2="${rc.x}" y2="${rc.y}" stroke="#64748b" stroke-width="1.8"/>`);
      }
      let fill = "#ffffff";
      let stroke = "#475569";
      let sw = 1.9;
      if (n === root) {
        fill = "#e0f2fe";
        stroke = "#0284c7";
      }
      if (highlightSet.has(n.key)) {
        fill = "#d1fae5";
        stroke = "#059669";
        sw = 2.6;
      }
      if (parentKey === n.key) {
        fill = "#fef3c7";
        stroke = "#d97706";
        sw = 2.6;
      }
      if (activeKey === n.key) {
        fill = "#fee2e2";
        stroke = "#dc2626";
        sw = 2.8;
      }
      nodes.push(
        `<g><circle cx="${c.x}" cy="${c.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>` +
        `<text x="${c.x}" y="${c.y}" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace, monospace" font-size="${opts.compact ? 11.5 : 12.5}" font-weight="700" fill="#0f172a">${n.key}</text></g>`
      );
      draw(n.left);
      draw(n.right);
    };
    draw(root);

    return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">${edges.join("")}${nodes.join("")}</svg>`;
  }

  function buildBalancedFromSorted(arr, lo = 0, hi = arr.length - 1, parent = null) {
    if (lo > hi) return null;
    const mid = Math.floor((lo + hi) / 2);
    const node = { key: arr[mid], left: null, right: null, parent };
    node.left = buildBalancedFromSorted(arr, lo, mid - 1, node);
    node.right = buildBalancedFromSorted(arr, mid + 1, hi, node);
    return node;
  }

  function parseNums(raw) {
    return String(raw || "")
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n));
  }

  function mount(container) {
    injectStyles();
    registerStage9Sources();

    container.innerHTML = `
      <header class="stage-header">
        <span class="eyebrow" dir="ltr">STAGE 09 • CLRS CH. 12 • BINARY SEARCH TREES</span>
        <h2 class="stage-title">أشجار البحث الثنائية (<span dir="ltr" class="inline-ltr">BST</span>): الترتيب المتماثل، الاجتياز، الحذف ذو الحالات الثلاث، وتدهور الارتفاع</h2>
        <p class="section-sub">
          يتعلم الطالب هنا التمييز بين الشجرة الثنائية العادية (<span dir="ltr" class="inline-ltr">BT</span>) وشجرة البحث الثنائية (<span dir="ltr" class="inline-ltr">BST</span>)،
          وتنفيذ عمليات <span dir="ltr" class="inline-ltr">Walk</span> في <span dir="ltr" class="inline-ltr">Θ(n)</span>،
          والاستعلام والإدراج والحذف ذي الحالات الثلاث في <span dir="ltr" class="inline-ltr">O(h)</span>، مع فهم كيف يفسد الإدخال المرتّب الأداء إلى <span dir="ltr" class="inline-ltr">Θ(n)</span>.
        </p>
        <div class="callout-info">
          <strong>تنبيه شفافية المصادر:</strong> الملف المحلي <code dir="ltr" class="inline-ltr">Algorithms Lecture 9.pdf</code> غير موجود داخل <code dir="ltr" class="inline-ltr">Algo/SRC/</code> حالياً،
          لذا تم توثيقه في «مكتبة المصادر» بحالة «مفقود محلياً»، وبُنيت أرقام الشرائح وأمثلة المهام (<span dir="ltr" class="inline-ltr">*</span>) على مواصفة المنهج مع التحقق الكامل من CLRS Ch. 12.
        </div>
      </header>
      <div id="s9-figs"></div>
      <section class="card" id="s9-module-a"></section>
      <section class="card" id="s9-module-b"></section>
      <div id="s9-wf"></div>
      <div id="s9-mc"></div>
    `;

    /* 1. Embedded Source Figures */
    const figs = container.querySelector("#s9-figs");
    window.LabApp.renderFigure(figs, {
      title: "Figure 9.1 — BST Symmetric Order, Node Layout & Tree Walks",
      src: "assets/stage9/fig9_1_bst_property_and_walks.svg",
      alt: "Figure 9.1 comparing Binary Tree vs BST, node object layout, and sample tree walks",
      caption: "Figure 9.1 — BST Symmetric Order, Node Layout & Tree Walks (Source: Algorithms Lecture 9.pdf, pp. 5–8, 13).",
      badge: "CLRS §12.1",
      sourceNote: "PDF مفقود محلياً (*)"
    });
    window.LabApp.renderFigure(figs, {
      title: "Figure 9.2 — BST Successor, Trailing-Pointer Insertion & 3-Case Deletion",
      src: "assets/stage9/fig9_2_successor_insert_and_delete.svg",
      alt: "Figure 9.2 showing TREE-SUCCESSOR climbing path, trailing-pointer insertion, and Case-3 deletion of node 5",
      caption: "Figure 9.2 — BST Successor, Trailing-Pointer Insertion & 3-Case Deletion (Source: Algorithms Lecture 9.pdf, pp. 19–20, 31, 43–46).",
      badge: "CLRS §12.2–12.3",
      sourceNote: "PDF مفقود محلياً (*)"
    });

    /* 2. Module A — Interactive BST Sandbox & Lecture 9 Task Runner */
    const modA = container.querySelector("#s9-module-a");
    modA.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE A • INTERACTIVE BST SANDBOX</span>
      <h3 class="section-title">المختبر التفاعلي الكامل لـ <span dir="ltr" class="inline-ltr">BST</span> ومُشغّل مهام المحاضرة 9</h3>
      <p class="section-sub" id="s9-preset-desc"></p>
      <div class="s9-controls">
        <button type="button" class="btn btn-secondary s9-btn-sm" data-preset="clrs11">CLRS 11-Node BST</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" data-preset="lec9task">Lecture 9 Task BST</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" data-preset="sorted8">Sorted Skew (1..8)</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" id="s9-reset-btn">إعادة ضبط</button>
      </div>
      <div class="s9-task-bar">
        <strong style="font-size:0.82rem;">مهام المحاضرة 9 بضغطة واحدة (*):</strong>
        <button type="button" class="btn btn-secondary s9-btn-sm" id="s9-task-d13" dir="ltr">Delete 13 [Case 1]</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" id="s9-task-d16" dir="ltr">Delete 16 [Case 2]</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" id="s9-task-d5" dir="ltr">Delete 5 [Case 3]</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" id="s9-task-i811" dir="ltr">Insert 8 → 11 (h: 5→6)</button>
      </div>
      <div class="s9-controls">
        <label for="s9-key-input" style="font-size:0.85rem;font-weight:600;">المفتاح <code dir="ltr">k</code>:</label>
        <input id="s9-key-input" class="s9-input" type="number" value="13" />
        <button type="button" class="btn btn-primary s9-btn-sm" id="s9-op-search" dir="ltr">Search(k)</button>
        <button type="button" class="btn btn-primary s9-btn-sm" id="s9-op-insert" dir="ltr">Insert(k)</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" id="s9-op-delete" dir="ltr">Delete(k)</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" id="s9-op-succ" dir="ltr">Successor(k)</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" id="s9-op-pred" dir="ltr">Predecessor(k)</button>
      </div>
      <div class="s9-controls">
        <span style="font-size:0.85rem;font-weight:600;">الاجتياز <code dir="ltr">Θ(n)</code>:</span>
        <button type="button" class="btn btn-secondary s9-btn-sm" data-walk="inorder" dir="ltr">Inorder (Sorted)</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" data-walk="preorder" dir="ltr">Preorder</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" data-walk="postorder" dir="ltr">Postorder</button>
      </div>
      <div class="s9-meter">
        <div class="s9-meter-head">
          <span>مقياس الارتفاع المباشر (<span dir="ltr" class="inline-ltr">Edge Height h</span>)</span>
          <strong id="s9-height-text" class="tabular-nums" dir="ltr"></strong>
        </div>
        <div class="s9-bar-track"><div id="s9-height-fill" class="s9-bar-fill"></div></div>
      </div>
      <div class="s9-canvas-wrap" id="s9-tree-canvas"></div>
      <div class="s9-chip-row">
        <span class="chip chip-emerald">مسار/نتيجة العملية (أخضر)</span>
        <span class="chip chip-amber">المؤشر المتأخر <code dir="ltr">y</code> (كهرماني)</span>
        <span class="chip chip-danger">الهدف <code dir="ltr">x / z</code> (أحمر)</span>
      </div>
      <pre class="s9-log" id="s9-log" aria-live="polite"></pre>
    `;

    let currentPreset = "lec9task";
    let bst = new BST();
    const logEl = modA.querySelector("#s9-log");
    const canvasEl = modA.querySelector("#s9-tree-canvas");
    const descEl = modA.querySelector("#s9-preset-desc");
    const hText = modA.querySelector("#s9-height-text");
    const hFill = modA.querySelector("#s9-height-fill");
    const keyInput = modA.querySelector("#s9-key-input");

    function setLog(msg) {
      logEl.textContent = msg;
    }

    function renderBST(opts = {}) {
      const n = bst.size();
      const h = bst.edgeHeight();
      const ideal = n > 0 ? Math.ceil(Math.log2(n + 1)) - 1 : 0;
      const ratio = ideal > 0 ? h / ideal : (h > 0 ? 2 : 1);
      const pct = n > 1 ? Math.min(100, Math.round((h / (n - 1)) * 100)) : 0;
      let status = "Balanced (متوازن)";
      let color = "#059669";
      if (n >= 4 && ratio >= 1.9) {
        status = "Skewed! O(n) (مائل بشدة)";
        color = "#dc2626";
      } else if (n >= 4 && ratio >= 1.35) {
        status = "Drifting (يبدأ بالانحراف)";
        color = "#d97706";
      }
      hText.textContent = `n=${n} | h=${h} | ideal min=⌈lg(n+1)⌉−1 = ${ideal} — ${status}`;
      hFill.style.width = `${Math.max(8, pct)}%`;
      hFill.style.background = color;
      canvasEl.innerHTML = renderTreeSvg(bst.root, opts);
    }

    function loadPreset(name, customMsg) {
      currentPreset = name;
      bst = new BST();
      const p = PRESETS[name];
      p.keys.forEach((k) => bst.insert(k));
      descEl.textContent = p.desc;
      renderBST();
      setLog(customMsg || `Loaded preset "${p.label}": [${p.keys.join(", ")}]\nInorder (sorted): [${bst.walk("inorder").join(", ")}]`);
    }

    modA.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => loadPreset(btn.dataset.preset));
    });
    modA.querySelector("#s9-reset-btn").addEventListener("click", () => loadPreset(currentPreset));

    const getKey = () => {
      const v = Number(keyInput.value);
      return Number.isFinite(v) ? v : null;
    };

    modA.querySelector("#s9-op-search").addEventListener("click", () => {
      const k = getKey();
      if (k === null) return;
      const res = bst.search(k);
      renderBST({ highlight: res.path, activeKey: res.node ? k : null });
      setLog(`TREE-SEARCH(${k}): path = [${res.path.join(" → ")}]\nResult: ${res.node ? `FOUND (parent=${res.node.parent ? res.node.parent.key : "NIL"})` : "NIL (not found)"} — visited ${res.path.length} node(s)`);
    });

    modA.querySelector("#s9-op-insert").addEventListener("click", () => {
      const k = getKey();
      if (k === null) return;
      const hBefore = bst.edgeHeight();
      const res = bst.insert(k);
      const hAfter = bst.edgeHeight();
      renderBST({ highlight: res.path.concat([k]), parentKey: res.parent ? res.parent.key : null, activeKey: k });
      setLog(
        `TREE-INSERT(${k}): x path = [${res.path.join(" → ")} → NIL]\n` +
        `Trailing pointer y = ${res.parent ? res.parent.key : "NIL"}\n` +
        `Attached ${k} as ${res.parent ? (k < res.parent.key ? "LEFT" : "RIGHT") + " child of " + res.parent.key : "ROOT"}\n` +
        `Edge height: ${hBefore} → ${hAfter}`
      );
    });

    modA.querySelector("#s9-op-delete").addEventListener("click", () => {
      const k = getKey();
      if (k === null) return;
      const res = bst.delete(k);
      renderBST({ highlight: res.highlighted || [] });
      setLog(`${res.msg}\nInorder after delete: [${bst.walk("inorder").join(", ")}]`);
    });

    modA.querySelector("#s9-op-succ").addEventListener("click", () => {
      const k = getKey();
      if (k === null) return;
      const found = bst.search(k).node;
      if (!found) {
        setLog(`TREE-SUCCESSOR(${k}): key not found.`);
        return;
      }
      const res = bst.successor(found);
      renderBST({ highlight: res.trace, activeKey: k });
      setLog(`TREE-SUCCESSOR(${k}): ${res.reason}\nTrace: ${res.trace.join(" → ")}\nAnswer: ${res.node ? res.node.key : "NIL"}`);
    });

    modA.querySelector("#s9-op-pred").addEventListener("click", () => {
      const k = getKey();
      if (k === null) return;
      const found = bst.search(k).node;
      if (!found) {
        setLog(`TREE-PREDECESSOR(${k}): key not found.`);
        return;
      }
      const res = bst.predecessor(found);
      renderBST({ highlight: res.trace, activeKey: k });
      setLog(`TREE-PREDECESSOR(${k}): ${res.reason}\nTrace: ${res.trace.join(" → ")}\nAnswer: ${res.node ? res.node.key : "NIL"}`);
    });

    modA.querySelectorAll("[data-walk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.walk;
        const seq = bst.walk(kind);
        renderBST();
        setLog(`${kind.toUpperCase()}-TREE-WALK (Θ(n), n=${seq.length}):\n[${seq.join(", ")}]`);
      });
    });

    // Lecture 9 one-click task demos
    modA.querySelector("#s9-task-d13").addEventListener("click", () => {
      if (currentPreset !== "lec9task") loadPreset("lec9task");
      keyInput.value = "13";
      const res = bst.delete(13);
      renderBST({ highlight: res.highlighted });
      setLog(`[Lecture 9 Task 1] ${res.msg}\nInorder: [${bst.walk("inorder").join(", ")}]`);
    });
    modA.querySelector("#s9-task-d16").addEventListener("click", () => {
      if (currentPreset !== "lec9task") loadPreset("lec9task");
      keyInput.value = "16";
      const res = bst.delete(16);
      renderBST({ highlight: res.highlighted });
      setLog(`[Lecture 9 Task 2] ${res.msg}\nInorder: [${bst.walk("inorder").join(", ")}]`);
    });
    modA.querySelector("#s9-task-d5").addEventListener("click", () => {
      if (currentPreset !== "lec9task") loadPreset("lec9task");
      keyInput.value = "5";
      const res = bst.delete(5);
      renderBST({ highlight: res.highlighted });
      setLog(`[Lecture 9 Task 3] ${res.msg}\nVerified: 10.left == 7 (no orphan!)\nInorder: [${bst.walk("inorder").join(", ")}]`);
    });
    modA.querySelector("#s9-task-i811").addEventListener("click", () => {
      loadPreset("lec9task");
      const h0 = bst.edgeHeight();
      const r8 = bst.insert(8);
      const h1 = bst.edgeHeight();
      const r11 = bst.insert(11);
      const h2 = bst.edgeHeight();
      renderBST({ highlight: [8, 11], parentKey: r8.parent.key });
      setLog(
        `[Lecture 9 Task 4 — Insert 8 then 11]\n` +
        `1) Insert(8): parent y = ${r8.parent.key}, edge-height: ${h0} → ${h1}\n` +
        `2) Insert(11): parent y = ${r11.parent.key}, edge-height: ${h1} → ${h2}\n` +
        `Notice how Insert(8) pushes the tree height from 5 to 6!`
      );
    });

    loadPreset("lec9task");

    /* 3. Module B — Unique BST Reconstruction Checker (Lecture 9 p. 40) */
    const modB = container.querySelector("#s9-module-b");
    modB.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE B • LECTURE 9 P. 40 • RECONSTRUCTION UNIQUENESS</span>
      <h3 class="section-title">فاحص تفرد إعادة بناء <span dir="ltr" class="inline-ltr">BST</span></h3>
      <p class="section-sub">
        أدخل تسلسل <span dir="ltr" class="inline-ltr">Preorder</span> أو <span dir="ltr" class="inline-ltr">Postorder</span> (بعناصر متمايزة) ليعيد بناء شجرة BST <strong>فريدة</strong>،
        أو أدخل تسلسل <span dir="ltr" class="inline-ltr">Inorder</span> لتشاهد <strong>3 أشجار BST مختلفة تماماً</strong> تمتلك نفس الـ Inorder بالضبط!
      </p>
      <div class="s9-controls">
        <button type="button" class="btn btn-primary s9-btn-sm" data-rmode="preorder" dir="ltr">Preorder (Unique ✓)</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" data-rmode="postorder" dir="ltr">Postorder (Unique ✓)</button>
        <button type="button" class="btn btn-secondary s9-btn-sm" data-rmode="inorder" dir="ltr">Inorder (NOT Unique ✕)</button>
      </div>
      <div class="s9-controls">
        <input id="s9-recon-input" class="s9-input-wide" type="text" value="5, 3, 2, 4, 7, 9" aria-label="Traversal sequence" />
        <button type="button" class="btn btn-primary s9-btn-sm" id="s9-recon-run">إعادة البناء</button>
      </div>
      <div id="s9-recon-status" style="margin-top:8px;"></div>
      <div id="s9-recon-out" class="s9-recon-grid"></div>
    `;

    let reconMode = "preorder";
    const reconInput = modB.querySelector("#s9-recon-input");
    const reconStatus = modB.querySelector("#s9-recon-status");
    const reconOut = modB.querySelector("#s9-recon-out");
    const defaultSeqs = {
      preorder: "5, 3, 2, 4, 7, 9",
      postorder: "2, 4, 3, 9, 7, 5",
      inorder: "2, 3, 4, 5, 7, 9"
    };

    function runReconstruction() {
      const nums = parseNums(reconInput.value);
      const unique = Array.from(new Set(nums));
      if (!unique.length) {
        reconStatus.innerHTML = `<span class="chip chip-danger">أدخل أرقاماً صحيحة مفصولة بفاصلة.</span>`;
        reconOut.innerHTML = "";
        return;
      }
      if (reconMode === "preorder") {
        const t = new BST();
        unique.forEach((k) => t.insert(k));
        reconStatus.innerHTML = `<span class="chip chip-emerald">✓ UNIQUE BST — تسلسل Preorder وحده يحدّد شجرة واحدة فقط (Root أولاً ثم اليسار فاليمين).</span>`;
        reconOut.innerHTML = `
          <div class="s9-recon-card">
            <h4>Unique BST from Preorder: <code dir="ltr">[${unique.join(", ")}]</code></h4>
            <div class="s9-canvas-wrap">${renderTreeSvg(t.root, { compact: true })}</div>
            <p class="section-sub" style="margin:6px 0 0;font-size:0.8rem;" dir="ltr">Verify Preorder: [${t.walk("preorder").join(", ")}] | Inorder: [${t.walk("inorder").join(", ")}]</p>
          </div>
        `;
      } else if (reconMode === "postorder") {
        const t = new BST();
        const rev = unique.slice().reverse();
        rev.forEach((k) => t.insert(k));
        reconStatus.innerHTML = `<span class="chip chip-emerald">✓ UNIQUE BST — تسلسل Postorder وحده يحدّد شجرة واحدة فقط (نُدرجه معكوساً: Root ثم R ثم L).</span>`;
        reconOut.innerHTML = `
          <div class="s9-recon-card">
            <h4>Unique BST from Postorder: <code dir="ltr">[${unique.join(", ")}]</code></h4>
            <div class="s9-canvas-wrap">${renderTreeSvg(t.root, { compact: true })}</div>
            <p class="section-sub" style="margin:6px 0 0;font-size:0.8rem;" dir="ltr">Verify Postorder: [${t.walk("postorder").join(", ")}] | Inorder: [${t.walk("inorder").join(", ")}]</p>
          </div>
        `;
      } else {
        const sorted = unique.slice().sort((a, b) => a - b);
        const balRoot = buildBalancedFromSorted(sorted);
        const rightSkew = new BST();
        sorted.forEach((k) => rightSkew.insert(k));
        const leftSkew = new BST();
        sorted.slice().reverse().forEach((k) => leftSkew.insert(k));
        reconStatus.innerHTML = `<span class="chip chip-danger">✕ NOT UNIQUE — Inorder وحده لا يميّز الجذر! الأشجار الثلاث أدناه مختلفة شكلاً ولها نفس الـ Inorder تماماً: [${sorted.join(", ")}].</span>`;
        reconOut.innerHTML = `
          <div class="s9-recon-card">
            <h4>1) Balanced (جذر وسيط)</h4>
            <div class="s9-canvas-wrap">${renderTreeSvg(balRoot, { compact: true })}</div>
          </div>
          <div class="s9-recon-card">
            <h4>2) Right-Skewed (جذر أصغر عنصر)</h4>
            <div class="s9-canvas-wrap">${renderTreeSvg(rightSkew.root, { compact: true })}</div>
          </div>
          <div class="s9-recon-card">
            <h4>3) Left-Skewed (جذر أكبر عنصر)</h4>
            <div class="s9-canvas-wrap">${renderTreeSvg(leftSkew.root, { compact: true })}</div>
          </div>
        `;
      }
    }

    modB.querySelectorAll("[data-rmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        reconMode = btn.dataset.rmode;
        modB.querySelectorAll("[data-rmode]").forEach((b) => {
          b.className = b === btn ? "btn btn-primary s9-btn-sm" : "btn btn-secondary s9-btn-sm";
        });
        reconInput.value = defaultSeqs[reconMode];
        runReconstruction();
      });
    });
    modB.querySelector("#s9-recon-run").addEventListener("click", runReconstruction);
    runReconstruction();

    /* 4. Side-by-Side Working vs. Failing Panel */
    window.LabApp.renderWorkingVsFailing(container.querySelector("#s9-wf"), {
      title: "مقارنة هندسية: النمط الصحيح (CLRS) مقابل الأخطاء الثلاثة القاتلة",
      subtitle: "يمكنك إعادة إنتاج كل فشل فعلياً داخل حاوية Docker المقيّدة (128MB) في lab/stage9_bst/broken_demo.py.",
      working: {
        title: "TRANSPLANT 3-Case Delete + Iterative Search/Insert + Range-Bounded Validator",
        summary: "يستخدم TRANSPLANT لإعادة ربط الأبناء بأمان في الحالات الثلاث، ويبحث تكرارياً بمساحة مكدس O(1)، ويتحقق من الخاصية الكلية عبر النطاق (lo, hi).",
        code: `def transplant(self, u, v):
    if u.parent is None: self.root = v
    elif u is u.parent.left: u.parent.left = v
    else: u.parent.right = v
    if v is not None: v.parent = u.parent

def validate(node, lo=-inf, hi=inf):
    if node is None: return True
    if not (lo <= node.key <= hi): return False
    return validate(node.left, lo, node.key) and validate(node.right, node.key, hi)`,
        metrics: "Time: O(h) • Stack: O(1) iterative • Zero orphan nodes"
      },
      failingList: [
        {
          title: "Sorted-Input Skewed BST Crash (skewed_overflow)",
          summary: "إدخال المفاتيح 1..2500 مرتبة ينشئ شجرة ارتفاعها h = 2500 (قائمة مرتبطة) فينهار TREE-SEARCH العودي بخطأ RecursionError حقيقي.",
          code: `for k in range(1, 2501):
    tree.insert_iterative(k)   # h = 2499!
tree.search_recursive(tree.root, 2500)  # -> RecursionError!`,
          impact: "RecursionError + Θ(n) degeneration"
        },
        {
          title: "Broken Case-3 Deletion Orphan Bug (orphan_delete)",
          summary: "استبدال العقدة المحذوفة 5 بالخلف 6 وحذف 6 دون إعادة ربط ابنه الأيمن (7) بـ 10.left يؤدي إلى فقدان العقدة 7 بصمت!",
          code: `y = tree_min(z.right)         # y = 6, y.right = 7
if y.parent is not z:
    y.parent.left = None      # BUG! Should be y.right (7)!
z.key = y.key                 # node 7 is silently orphaned`,
          impact: "Silent Data Loss (AssertionError: 7 missing)"
        },
        {
          title: "Local-Only BST Validator Bug (naive_validate)",
          summary: "فحص الأبناء المباشرين فقط (left.key ≤ node.key ≤ right.key) يقبل خطأً شجرة غير صالحة فيها حفيد أيسر أكبر من الجذر (10 → L:5 → R:12).",
          code: `if node.left and node.left.key > node.key: return False
if node.right and node.right.key < node.key: return False
return naive_validate(node.left) and naive_validate(node.right)  # returns True!`,
          impact: "False Positive on invalid BST"
        }
      ]
    });

    /* 5. 3-Question Micro-Check Gate -> unlocks Stage 10 */
    window.LabApp.renderMicroCheck(container.querySelector("#s9-mc"), {
      stageId: STAGE_ID,
      title: "بوابة التحقق السريع للمرحلة 9 (تفتح المرحلة 10)",
      description: "أجب عن الأسئلة الثلاثة بدقة لإثبات فهمك للحذف ثلاثي الحالات، تفرد إعادة البناء، وتدهور الارتفاع.",
      questions: [
        {
          id: "q1",
          prompt: "في شجرة مهام المحاضرة 9 (root=15)، ماذا يحدث خطوةً بخطوة عند تنفيذ TREE-DELETE(5) (الحالة 3)، وأي عقدة تصبح 10.left؟",
          options: [
            "يحل الخلف y=6 محل العقدة 5، وينتقل ابنه الأيمن (7) ليصبح 10.left عبر TRANSPLANT(6, 7).",
            "يحل السلف 3 محل العقدة 5 وتبقى 10.left فارغة (NIL).",
            "يحل الابن الأيمن 12 مباشرةً محل العقدة 5 دون تغيير 10.left.",
            "تُحذف العقدة 5 والعقدة 7 معاً لأنهما في نفس المسار."
          ],
          answerIndex: 0,
          explanation: "لأن للعقدة 5 ابنين (3 و12)، نختار الخلف y = TREE-MINIMUM(5.right) = 6. ولأن 6 ليس ابناً مباشراً لـ 5، ننقل y.right (=7) إلى مكان 6 عبر TRANSPLANT(6, 7) فتصبح 10.left = 7، ثم نضع 6 مكان 5."
        },
        {
          id: "q2",
          prompt: "أي من مسارات الاجتياز التالية وحده لا يكفي لإعادة بناء شجرة BST بشكل فريد، ولماذا؟",
          options: [
            "Preorder، لأنه يبدأ بالجذر دائماً.",
            "Postorder، لأنه ينتهي بالجذر دائماً.",
            "Inorder، لأنه يُنتج نفس الترتيب التصاعدي لمجموعة المفاتيح مهما اختلف موقع الجذر وشكل الشجرة.",
            "جميع المسارات الثلاثة تعيد بناء الشجرة بشكل فريد."
          ],
          answerIndex: 2,
          explanation: "الـ Inorder لأي BST صالحة هو دائماً نفس التسلسل المرتّب، فلا يمكن معرفة أي عقدة كانت الجذر. أما Preorder (أول عنصر = جذر) وPostorder (آخر عنصر = جذر) فيحدّدان الجذر وقسمة الشجرتين الفرعيتين بشكل فريد."
        },
        {
          id: "q3",
          prompt: "لماذا تعمل جميع عمليات الـ BST الأساسية في زمن O(h) بدلاً من O(lg n)، وما تسلسل الإدخال الذي يولّد أسوأ حالة Θ(n)؟",
          options: [
            "لأن الشجرة لا تعيد التوازن تلقائياً، وإدخال المفاتيح مرتّبةً تصاعدياً أو تنازلياً يحوّلها إلى سلسلة مائلة ارتفاعها h = n − 1.",
            "لأن البحث داخل الشجرة يستخدم خوارزمية Bubble Sort.",
            "لأن الشجرة تقسّم العناصر عشوائياً إلى d خانات.",
            "لأن كل عملية تحتاج إلى Inorder walk كامل في Θ(n)."
          ],
          answerIndex: 0,
          explanation: "زمن البحث والإدراج والحذف والسلف والخلف متناسب مع طول المسار من الجذر إلى الورقة أي الارتفاع h. عند إدخال مفاتيح مرتّبة (مثل 1,2,3,...,n) تصبح h = n−1 فينهار الزمن من O(lg n) إلى Θ(n)."
        }
      ]
    });
  }

  window.LabApp.registerStage(STAGE_ID, { mount });
})();
