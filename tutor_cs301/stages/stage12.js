/* CS301 Stage 12 — Graphs: Complete Taxonomy, Representations (Adjacency List vs. Matrix)
 * & Traversals (BFS & DFS). Grounded in Algo6.pdf, Section 6,7.pdf (Slides 1-18),
 * Tarjan (1972), and CLRS Ch. 20/22.
 */
(function () {
  "use strict";

  const STAGE_ID = 12;

  const CLASSIFIER_PRESETS = {
    null_g: {
      id: "null_g",
      label: "Null Graph (E = ∅)",
      directed: false,
      weighted: false,
      nodes: [
        { id: "A", x: 140, y: 80 },
        { id: "B", x: 260, y: 170 },
        { id: "C", x: 380, y: 80 }
      ],
      edges: []
    },
    trivial_g: {
      id: "trivial_g",
      label: "Trivial Graph (|V| = 1)",
      directed: false,
      weighted: false,
      nodes: [{ id: "v1", x: 260, y: 125 }],
      edges: []
    },
    k4_complete: {
      id: "k4_complete",
      label: "Complete K4 (3-Regular)",
      directed: false,
      weighted: false,
      nodes: [
        { id: "1", x: 185, y: 60 },
        { id: "2", x: 335, y: 60 },
        { id: "3", x: 335, y: 195 },
        { id: "4", x: 185, y: 195 }
      ],
      edges: [
        { from: "1", to: "2" }, { from: "1", to: "3" }, { from: "1", to: "4" },
        { from: "2", to: "3" }, { from: "2", to: "4" }, { from: "3", to: "4" }
      ]
    },
    cycle_2reg: {
      id: "cycle_2reg",
      label: "2-Regular Cycle (C5)",
      directed: false,
      weighted: false,
      nodes: [
        { id: "1", x: 260, y: 40 },
        { id: "2", x: 365, y: 108 },
        { id: "3", x: 325, y: 212 },
        { id: "4", x: 195, y: 212 },
        { id: "5", x: 155, y: 108 }
      ],
      edges: [
        { from: "1", to: "2" }, { from: "2", to: "3" }, { from: "3", to: "4" },
        { from: "4", to: "5" }, { from: "5", to: "1" }
      ]
    },
    dag_g: {
      id: "dag_g",
      label: "DAG (Directed Acyclic)",
      directed: true,
      weighted: false,
      nodes: [
        { id: "A", x: 105, y: 125 },
        { id: "B", x: 225, y: 60 },
        { id: "C", x: 225, y: 190 },
        { id: "D", x: 345, y: 125 },
        { id: "E", x: 445, y: 125 }
      ],
      edges: [
        { from: "A", to: "B" }, { from: "A", to: "C" },
        { from: "B", to: "D" }, { from: "C", to: "D" },
        { from: "D", to: "E" }
      ]
    },
    bipartite_g: {
      id: "bipartite_g",
      label: "Bipartite (U / V Sets)",
      directed: false,
      weighted: false,
      nodes: [
        { id: "U1", x: 165, y: 55 },
        { id: "U2", x: 165, y: 125 },
        { id: "U3", x: 165, y: 195 },
        { id: "V1", x: 355, y: 55 },
        { id: "V2", x: 355, y: 125 },
        { id: "V3", x: 355, y: 195 }
      ],
      edges: [
        { from: "U1", to: "V1" }, { from: "U1", to: "V2" },
        { from: "U2", to: "V2" }, { from: "U2", to: "V3" },
        { from: "U3", to: "V1" }, { from: "U3", to: "V3" }
      ]
    },
    clrs_selfloop_6: {
      id: "clrs_selfloop_6",
      label: "6-Node Self-Loop Directed",
      directed: true,
      weighted: false,
      nodes: [
        { id: "1", x: 115, y: 70 },
        { id: "2", x: 260, y: 70 },
        { id: "3", x: 405, y: 70 },
        { id: "4", x: 115, y: 190 },
        { id: "5", x: 260, y: 190 },
        { id: "6", x: 405, y: 190 }
      ],
      edges: [
        { from: "1", to: "2" }, { from: "1", to: "4" },
        { from: "2", to: "5" }, { from: "3", to: "5" },
        { from: "3", to: "6" }, { from: "4", to: "2" },
        { from: "5", to: "4" }, { from: "6", to: "6" }
      ]
    }
  };

  const STUDIO_PRESETS = {
    directed_weighted_4: {
      id: "directed_weighted_4",
      label: "Algo6 4-Node Weighted {A..D}",
      source: "Algo6.pdf Slides 12 & 14",
      directed: true,
      weighted: true,
      defaultStart: "D",
      nodes: [
        { id: "A", x: 95, y: 120 },
        { id: "B", x: 355, y: 55 },
        { id: "C", x: 260, y: 165 },
        { id: "D", x: 300, y: 248 }
      ],
      edges: [
        { from: "A", to: "B", weight: 3 },
        { from: "A", to: "C", weight: 2 },
        { from: "C", to: "B", weight: 1 },
        { from: "D", to: "A", weight: 4 }
      ]
    },
    clrs_directed_selfloop_6: {
      id: "clrs_directed_selfloop_6",
      label: "CLRS 6-Node Self-Loop (6→6)",
      source: "Section 6,7.pdf Slide 16",
      directed: true,
      weighted: false,
      defaultStart: "1",
      nodes: [
        { id: "1", x: 105, y: 80 },
        { id: "2", x: 255, y: 80 },
        { id: "3", x: 405, y: 80 },
        { id: "4", x: 105, y: 205 },
        { id: "5", x: 255, y: 205 },
        { id: "6", x: 405, y: 205 }
      ],
      edges: [
        { from: "1", to: "2" }, { from: "1", to: "4" },
        { from: "2", to: "5" }, { from: "3", to: "5" },
        { from: "3", to: "6" }, { from: "4", to: "2" },
        { from: "5", to: "4" }, { from: "6", to: "6" }
      ]
    },
    algo6_10node: {
      id: "algo6_10node",
      label: "Algo6 10-Node {1..10}",
      source: "Algo6.pdf Slides 17 & 20",
      directed: false,
      weighted: false,
      defaultStart: "1",
      nodes: [
        { id: "1", x: 155, y: 78 },
        { id: "2", x: 260, y: 118 },
        { id: "3", x: 140, y: 195 },
        { id: "4", x: 75, y: 135 },
        { id: "5", x: 350, y: 65 },
        { id: "6", x: 440, y: 38 },
        { id: "7", x: 425, y: 128 },
        { id: "8", x: 350, y: 185 },
        { id: "9", x: 215, y: 255 },
        { id: "10", x: 75, y: 255 }
      ],
      edges: [
        { from: "1", to: "2" }, { from: "1", to: "4" },
        { from: "2", to: "3" }, { from: "2", to: "5" },
        { from: "2", to: "7" }, { from: "2", to: "8" },
        { from: "3", to: "4" }, { from: "3", to: "9" },
        { from: "3", to: "10" }, { from: "5", to: "6" },
        { from: "5", to: "7" }, { from: "5", to: "8" },
        { from: "7", to: "8" }
      ]
    },
    algo6_9node: {
      id: "algo6_9node",
      label: "Algo6 9-Node Task Graph {A..I}",
      source: "Algo6.pdf Slides 22 & 23",
      directed: false,
      weighted: false,
      defaultStart: "A",
      nodes: [
        { id: "A", x: 105, y: 55 },
        { id: "B", x: 255, y: 55 },
        { id: "C", x: 405, y: 55 },
        { id: "D", x: 105, y: 145 },
        { id: "E", x: 255, y: 145 },
        { id: "F", x: 405, y: 145 },
        { id: "G", x: 105, y: 235 },
        { id: "H", x: 255, y: 235 },
        { id: "I", x: 405, y: 235 }
      ],
      edges: [
        { from: "A", to: "B" }, { from: "B", to: "C" },
        { from: "A", to: "D" }, { from: "A", to: "E" },
        { from: "B", to: "E" }, { from: "C", to: "E" },
        { from: "D", to: "E" }, { from: "E", to: "F" },
        { from: "D", to: "H" }, { from: "E", to: "H" },
        { from: "F", to: "I" }, { from: "G", to: "H" },
        { from: "H", to: "I" }
      ]
    },
    chord_4node: {
      id: "chord_4node",
      label: "Chord Graph (A-B, A-C, B-C, C-D)",
      source: "Push vs. Pop DFS Divergence",
      directed: false,
      weighted: false,
      defaultStart: "A",
      nodes: [
        { id: "A", x: 100, y: 145 },
        { id: "B", x: 225, y: 60 },
        { id: "C", x: 260, y: 220 },
        { id: "D", x: 410, y: 220 }
      ],
      edges: [
        { from: "A", to: "B" }, { from: "A", to: "C" },
        { from: "B", to: "C" }, { from: "C", to: "D" }
      ]
    }
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sortKey(val) {
    return /^\d+$/.test(val) ? Number(val) : val;
  }

  function buildAdj(spec) {
    const adj = {};
    spec.nodes.forEach((n) => { adj[n.id] = []; });
    spec.edges.forEach((e) => {
      adj[e.from].push({ to: e.to, weight: e.weight ?? 1 });
      if (!spec.directed && e.from !== e.to) {
        adj[e.to].push({ to: e.from, weight: e.weight ?? 1 });
      }
    });
    Object.keys(adj).forEach((k) => {
      adj[k].sort((a, b) => {
        const ka = sortKey(a.to), kb = sortKey(b.to);
        if (typeof ka === "number" && typeof kb === "number") return ka - kb;
        return String(ka).localeCompare(String(kb));
      });
    });
    return adj;
  }

  function analyzeProperties(spec) {
    const V = spec.nodes.length;
    const E = spec.edges.length;
    const adj = buildAdj(spec);
    const ids = spec.nodes.map((n) => n.id);
    const isNull = E === 0;
    const isTrivial = V === 1 && E === 0;
    const hasSelfLoop = spec.edges.some((e) => e.from === e.to);

    // Degrees
    const deg = {};
    ids.forEach((id) => { deg[id] = 0; });
    spec.edges.forEach((e) => {
      deg[e.from] += 1;
      if (!spec.directed) deg[e.to] += 1;
      else deg[e.to] += 0; // out-degree for directed regularity check
    });
    const outDegVals = ids.map((id) => deg[id]);
    const isRegular = V > 0 && outDegVals.every((d) => d === outDegVals[0]);
    const kVal = isRegular ? outDegVals[0] : null;

    // Completeness (simple undirected: E === V*(V-1)/2; simple directed: E === V*(V-1))
    const maxEdges = spec.directed ? V * (V - 1) : (V * (V - 1)) / 2;
    const isComplete = V > 0 && !hasSelfLoop && E === maxEdges;

    // Connectivity (undirected / weakly connected for directed)
    const undirAdj = {};
    ids.forEach((id) => { undirAdj[id] = []; });
    spec.edges.forEach((e) => {
      undirAdj[e.from].push(e.to);
      undirAdj[e.to].push(e.from);
    });
    const seen = new Set();
    let components = 0;
    ids.forEach((id) => {
      if (seen.has(id)) return;
      components += 1;
      const q = [id];
      seen.add(id);
      while (q.length) {
        const u = q.shift();
        undirAdj[u].forEach((v) => {
          if (!seen.has(v)) { seen.add(v); q.push(v); }
        });
      }
    });
    const isConnected = components <= 1;

    // Cycle detection
    let hasCycle = false;
    if (spec.directed) {
      const state = {}; // 0 unvisited, 1 visiting, 2 done
      const dfsDir = (u) => {
        state[u] = 1;
        for (const edge of adj[u]) {
          const v = edge.to;
          if (state[v] === 1) return true;
          if (!state[v] && dfsDir(v)) return true;
        }
        state[u] = 2;
        return false;
      };
      for (const id of ids) {
        if (!state[id] && dfsDir(id)) { hasCycle = true; break; }
      }
    } else {
      const vis = new Set();
      const dfsUndir = (u, parent) => {
        vis.add(u);
        for (const edge of adj[u]) {
          const v = edge.to;
          if (v === u) return true;
          if (!vis.has(v)) {
            if (dfsUndir(v, u)) return true;
          } else if (v !== parent) {
            return true;
          }
        }
        return false;
      };
      for (const id of ids) {
        if (!vis.has(id) && dfsUndir(id, null)) { hasCycle = true; break; }
      }
    }
    const isDAG = spec.directed && !hasCycle;
    const isCycleGraph = !spec.directed && isConnected && V >= 3 && !hasSelfLoop && isRegular && kVal === 2;

    // Bipartite 2-coloring (using undirected view)
    const color = {};
    let isBipartite = true;
    let conflict = null;
    for (const start of ids) {
      if (color[start] !== undefined) continue;
      color[start] = 0;
      const q = [start];
      while (q.length && isBipartite) {
        const u = q.shift();
        for (const v of undirAdj[u]) {
          if (v === u) { isBipartite = false; conflict = `${u} → ${v}`; break; }
          if (color[v] === undefined) {
            color[v] = 1 - color[u];
            q.push(v);
          } else if (color[v] === color[u]) {
            isBipartite = false;
            conflict = `${u} – ${v}`;
            break;
          }
        }
      }
    }

    return {
      V, E, isNull, isTrivial, hasSelfLoop, isRegular, kVal,
      isComplete, isConnected, components, hasCycle, isDAG,
      isCycleGraph, isBipartite, color, conflict
    };
  }

  function runTraversal(spec, start, mode) {
    const adj = buildAdj(spec);
    const steps = [];
    const order = [];

    if (mode === "bfs") {
      const visited = new Set([start]);
      const q = [start];
      const dist = { [start]: 0 };
      while (q.length) {
        const u = q.shift();
        order.push(u);
        for (const e of adj[u]) {
          if (!visited.has(e.to)) {
            visited.add(e.to);
            dist[e.to] = dist[u] + 1;
            q.push(e.to);
          }
        }
        steps.push({ current: u, order: order.slice(), frontierLabel: "Queue", frontier: q.slice(), visited: Array.from(visited), dist: Object.assign({}, dist) });
      }
    } else if (mode === "dfs_rec") {
      const visited = new Set();
      const callStack = [];
      const dfs = (u) => {
        visited.add(u);
        order.push(u);
        callStack.push(u);
        steps.push({ current: u, order: order.slice(), frontierLabel: "Call Stack", frontier: callStack.slice(), visited: Array.from(visited) });
        for (const e of adj[u]) {
          if (!visited.has(e.to)) dfs(e.to);
        }
        callStack.pop();
      };
      dfs(start);
    } else if (mode === "dfs_iter_pop") {
      const visited = new Set();
      const stack = [start];
      while (stack.length) {
        const u = stack.pop();
        if (visited.has(u)) continue;
        visited.add(u);
        order.push(u);
        const nbrs = adj[u].slice().reverse();
        for (const e of nbrs) {
          if (!visited.has(e.to)) stack.push(e.to);
        }
        steps.push({ current: u, order: order.slice(), frontierLabel: "Stack (Pop-Checked)", frontier: stack.slice(), visited: Array.from(visited) });
      }
    } else {
      // Push-visited DFS quirk (Algo6.pdf Slide 21)
      const visited = new Set([start]);
      const stack = [start];
      while (stack.length) {
        const u = stack.pop();
        order.push(u);
        for (const e of adj[u]) {
          if (!visited.has(e.to)) {
            visited.add(e.to);
            stack.push(e.to);
          }
        }
        steps.push({ current: u, order: order.slice(), frontierLabel: "Stack (Push-Marked)", frontier: stack.slice(), visited: Array.from(visited) });
      }
    }
    return { order, steps };
  }

  function validateOrderOnG9(rawInput) {
    const spec = STUDIO_PRESETS.algo6_9node;
    const adjRaw = buildAdj(spec);
    const adj = {};
    Object.keys(adjRaw).forEach((k) => { adj[k] = adjRaw[k].map((e) => e.to); });
    const allIds = spec.nodes.map((n) => n.id);

    const tokens = String(rawInput || "")
      .toUpperCase()
      .split(/[\s,\-→>]+/)
      .filter(Boolean);

    if (tokens.length === 0) return { valid: false, kind: "Empty", message: "أدخل تسلسلاً يبدأ بـ A مثل A-B-D-E-C-H-F-G-I." };
    if (tokens[0] !== "A") return { valid: false, kind: "Invalid", message: `يجب أن يبدأ الاجتياز بالعقدة A (بدأت بـ ${tokens[0]}).` };
    if (tokens.length !== allIds.length) {
      return { valid: false, kind: "Invalid", message: `طول التسلسل ${tokens.length} بدلاً من ${allIds.length} عقدة فريدة.` };
    }
    const seenSet = new Set();
    for (const t of tokens) {
      if (!adj[t]) return { valid: false, kind: "Invalid", message: `العقدة غير المعروفة '${t}' غير موجودة في {A..I}.` };
      if (seenSet.has(t)) return { valid: false, kind: "Invalid", message: `العقدة '${t}' مكرّرة في التسلسل.` };
      seenSet.add(t);
    }

    // BFS check: exact shortest-hop level from A + queue FIFO parent order
    const dist = { A: 0 };
    const q = ["A"];
    while (q.length) {
      const u = q.shift();
      for (const v of adj[u]) {
        if (dist[v] === undefined) { dist[v] = dist[u] + 1; q.push(v); }
      }
    }
    let bfsOk = true;
    let bfsReason = "";
    const pos = {};
    tokens.forEach((t, i) => { pos[t] = i; });
    for (let i = 1; i < tokens.length; i += 1) {
      if (dist[tokens[i]] < dist[tokens[i - 1]]) {
        bfsOk = false;
        bfsReason = `العقدة '${tokens[i]}' (المستوى ${dist[tokens[i]]}) ظهرت بعد '${tokens[i - 1]}' (المستوى ${dist[tokens[i - 1]]}).`;
        break;
      }
    }
    if (bfsOk) {
      // Check FIFO discovery feasibility: each node must have a neighbor in previous level whose earliest position is non-decreasing across nodes of the same level
      let prevMinParent = -1;
      for (let i = 1; i < tokens.length; i += 1) {
        const node = tokens[i];
        const parents = adj[node].filter((p) => dist[p] === dist[node] - 1).map((p) => pos[p]);
        const minParentPos = Math.min(...parents);
        if (minParentPos < prevMinParent) {
          bfsOk = false;
          bfsReason = `كسر ترتيب FIFO في الطابور عند العقدة '${node}': أقرب أب لها في الموضع ${minParentPos + 1} لكن العقدة السابقة اكتُشفت من أب متأخر في الموضع ${prevMinParent + 1}.`;
          break;
        }
        prevMinParent = minParentPos;
      }
    }

    // DFS check: exact backtracking stack validator for ANY neighbor ordering
    let dfsOk = true;
    let dfsReason = "";
    const visited = new Set(["A"]);
    const stack = ["A"];
    for (let i = 1; i < tokens.length; i += 1) {
      const nxt = tokens[i];
      let placed = false;
      while (stack.length) {
        const top = stack[stack.length - 1];
        const unvis = adj[top].filter((v) => !visited.has(v));
        if (unvis.includes(nxt)) {
          visited.add(nxt);
          stack.push(nxt);
          placed = true;
          break;
        }
        if (unvis.length > 0) {
          dfsOk = false;
          dfsReason = `عند الخطوة ${i + 1} ('${nxt}'): لا يمكن التراجع عن '${top}' لأن لها جيراناً غير مزارين [${unvis.join(", ")}] و'${nxt}' ليست مجاورة لها.`;
          break;
        }
        stack.pop();
      }
      if (!dfsOk) break;
      if (!placed) {
        dfsOk = false;
        dfsReason = `عند الخطوة ${i + 1} ('${nxt}'): غير قابلة للوصول من المكدس الحالي.`;
        break;
      }
    }

    if (bfsOk && dfsOk) return { valid: true, kind: "Both", message: "التسلسل صالح كـ BFS وكـ DFS معاً!" };
    if (bfsOk) return { valid: true, kind: "Valid BFS", message: `صالح كـ BFS صحيح! (ليس DFS لأن: ${dfsReason})` };
    if (dfsOk) return { valid: true, kind: "Valid DFS", message: `صالح كـ DFS صحيح! (ليس BFS لأن: ${bfsReason})` };
    return { valid: false, kind: "Invalid", message: `غير صالح لا كـ BFS ولا كـ DFS.\n• سبب فشل BFS: ${bfsReason}\n• سبب فشل DFS: ${dfsReason}` };
  }

  function renderGraphSvg(spec, opts) {
    const o = opts || {};
    const nodeRadius = o.radius || 18;
    const width = o.width || 520;
    const height = o.height || 265;
    const map = {};
    spec.nodes.forEach((n) => { map[n.id] = n; });
    const markerId = `s12-arr-${o.uid || "g"}`;

    let defs = "";
    if (spec.directed) {
      defs = `<defs><marker id="${markerId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/></marker></defs>`;
    }

    const edgesHtml = spec.edges.map((e) => {
      const a = map[e.from], b = map[e.to];
      if (!a || !b) return "";
      if (e.from === e.to) {
        return `<g>
          <path d="M ${a.x + nodeRadius - 2} ${a.y - 6} C ${a.x + 48} ${a.y - 44}, ${a.x + 56} ${a.y + 34}, ${a.x + nodeRadius} ${a.y + 6}" fill="none" stroke="#dc2626" stroke-width="2.4" ${spec.directed ? `marker-end="url(#${markerId})"` : ""}/>
          <text x="${a.x + 46}" y="${a.y - 26}" fill="#dc2626" font-size="10" font-weight="700" font-family="var(--font-mono)">self</text>
        </g>`;
      }
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const sx = a.x + (dx / len) * nodeRadius;
      const sy = a.y + (dy / len) * nodeRadius;
      const ex = b.x - (dx / len) * (spec.directed ? nodeRadius + 4 : nodeRadius);
      const ey = b.y - (dy / len) * (spec.directed ? nodeRadius + 4 : nodeRadius);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const wLabel = spec.weighted && e.weight !== undefined
        ? `<rect x="${mx - 9}" y="${my - 9}" width="18" height="16" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a" font-family="var(--font-mono)">${esc(e.weight)}</text>`
        : "";
      return `<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#64748b" stroke-width="2" ${spec.directed ? `marker-end="url(#${markerId})"` : ""}/>${wLabel}`;
    }).join("");

    const nodesHtml = spec.nodes.map((n) => {
      let fill = "#ffffff";
      let stroke = "#0f172a";
      let textFill = "#0f172a";
      if (o.colors && o.colors[n.id] !== undefined) {
        fill = o.colors[n.id] === 0 ? "#dbeafe" : "#fef3c7";
        stroke = o.colors[n.id] === 0 ? "#2563eb" : "#d97706";
      }
      if (o.visitedSet && o.visitedSet.has(n.id)) {
        fill = "#d1fae5"; stroke = "#059669"; textFill = "#065f46";
      }
      if (o.current === n.id) {
        fill = "#059669"; stroke = "#047857"; textFill = "#ffffff";
      }
      return `<g>
        <circle cx="${n.x}" cy="${n.y}" r="${nodeRadius}" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <text x="${n.x}" y="${n.y + 4.5}" text-anchor="middle" fill="${textFill}" font-size="12" font-weight="800" font-family="var(--font-mono)">${esc(n.id)}</text>
      </g>`;
    }).join("");

    return `<svg viewBox="0 0 ${width} ${height}" width="100%" style="max-width:${width}px;height:auto;display:block;margin:0 auto;" role="img" aria-label="${esc(spec.label || "Graph")}">${defs}${edgesHtml}${nodesHtml}</svg>`;
  }

  function injectStage12Styles() {
    if (document.getElementById("stage12-styles")) return;
    const style = document.createElement("style");
    style.id = "stage12-styles";
    style.textContent = `
      .s12-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      .s12-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 12px; }
      .s12-svg-box { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 12px; background: #f8fafc; padding: 10px; overflow-x: auto; }
      .s12-props-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
      .s12-prop { border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; padding: 8px 10px; background: #fff; font-size: 0.85rem; }
      .s12-prop strong { display: block; font-size: 0.78rem; color: var(--text-muted, #475569); }
      .s12-prop.is-yes { border-color: #a7f3d0; background: #ecfdf5; color: #065f46; }
      .s12-prop.is-no { border-color: #fecaca; background: #fef2f2; color: #991b1b; }
      .s12-select, .s12-input { padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; color: #0f172a; font-family: var(--font-mono); font-size: 0.85rem; }
      .s12-input { width: 100%; max-width: 360px; direction: ltr; }
      .s12-matrix { width: 100%; border-collapse: collapse; font-family: var(--font-mono); font-size: 0.78rem; }
      .s12-matrix th, .s12-matrix td { border: 1px solid var(--border-subtle, #e2e8f0); padding: 4px 6px; text-align: center; font-variant-numeric: tabular-nums; }
      .s12-matrix th { background: #0f172a; color: #fff; }
      .s12-matrix td.is-nz { background: #d1fae5; color: #065f46; font-weight: 700; }
      .s12-adj-list { font-family: var(--font-mono); font-size: 0.8rem; line-height: 1.7; background: #0f172a; color: #e2e8f0; border-radius: 10px; padding: 10px 12px; direction: ltr; overflow-x: auto; }
      .s12-errata { border: 1px solid #f59e0b; background: #fffbeb; color: #78350f; border-radius: 12px; padding: 14px 16px; }
      .s12-errata h3 { margin: 0 0 6px; font-size: 1rem; color: #92400e; }
      .s12-mem-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px; border: 1px solid var(--border-subtle, #e2e8f0); border-radius: 10px; background: #f8fafc; margin-top: 12px; }
      .s12-order-pill { display: inline-block; padding: 4px 9px; margin: 2px; border-radius: 999px; background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; font-family: var(--font-mono); font-size: 0.82rem; font-weight: 700; }
      .s12-order-pill.is-cur { background: #059669; color: #fff; border-color: #047857; }
      .s12-verdict { padding: 12px 14px; border-radius: 10px; margin-top: 10px; white-space: pre-line; font-size: 0.9rem; }
      .s12-verdict.ok { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
      .s12-verdict.bad { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
      @media (max-width: 900px) { .s12-grid-2 { grid-template-columns: 1fr; } }
    `;
    document.head.appendChild(style);
  }

  function registerSources() {
    if (!window.LabApp || typeof window.LabApp.addSources !== "function") return;
    window.LabApp.addSources("layer1", [
      {
        title: "Algo6.pdf (Section 6 — Graphs, Representations & BFS/DFS)",
        status: "verified",
        badge: "موثّق محلياً",
        summary: "التصنيف الكامل للرسوم (ص 6–9)، تمثيل القائمة والمصفوفة لـ {A,B,C,D} (ص 12، 14)، خوارزمية DFS التكرارية بوسم visited عند الدفع (ص 21)، والرسم القياسي A..I ونتائج التحقق (ص 22–23)."
      },
      {
        title: "Section 6,7.pdf (Slides 1–18 — Graphs & Cost Matrix)",
        status: "verified",
        badge: "موثّق محلياً",
        summary: "أنواع الرسوم (ص 5–11)، رسم CLRS المكوّن من 6 عقد مع حلقة ذاتية عند 6 (ص 16)، مصفوفة الأوزان باستخدام ∞ و0 على القطر (ص 17)، وجدول مقارنة التعقيد (ص 18)."
      }
    ]);
    window.LabApp.addSources("layer2", [
      {
        title: "Tarjan (1972) — Depth-First Search and Linear Graph Algorithms",
        status: "verified",
        badge: "Classic Paper",
        url: "https://doi.org/10.1137/0201010",
        summary: "الورقة التأسيسية لخوارزمية البحث بالعمق أولاً DFS في زمن خطي O(V+E)."
      },
      {
        title: "CLRS 4th Ed. — Ch. 20/22: Elementary Graph Algorithms",
        status: "verified",
        badge: "مرجع دولي",
        url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        summary: "تمثيل القوائم والمصفوفات، إثبات أقصر مسار غير موزون عبر BFS، وخصائص DFS."
      }
    ]);
    window.LabApp.addSources("layer4", [
      {
        title: "W3Schools — DSA Graphs Theory (Cited in Algo6.pdf p. 5)",
        status: "verified",
        badge: "Reference",
        url: "https://www.w3schools.com/dsa/dsa_theory_graphs.php",
        summary: "مدخل مصوّر لتصنيف الرسوم البيانية وتمثيلها."
      },
      {
        title: "VisuAlgo — Graph Traversal (BFS / DFS)",
        status: "verified",
        badge: "Interactive",
        url: "https://visualgo.net/en/dfsbfs",
        summary: "تصور حي للبحث بالعرض أولاً والبحث بالعمق أولاً من NUS."
      },
      {
        title: "Python Docs — collections.deque",
        status: "verified",
        badge: "Python Docs",
        url: "https://docs.python.org/3/library/collections.html",
        summary: "يضمن popleft() بزمن O(1) مقارنةً بـ list.pop(0) الذي يكلّف O(n)."
      },
      {
        title: "CP-Algorithms — Graph Representations & Traversals",
        status: "verified",
        badge: "Guide",
        url: "https://cp-algorithms.com/",
        summary: "مرجع هندسي عملي لبناء القوائم المتجاورة وBFS/DFS."
      }
    ]);
  }

  function mount(container) {
    injectStage12Styles();
    registerSources();
    container.innerHTML = "";

    // Hero
    const hero = document.createElement("header");
    hero.className = "card";
    hero.innerHTML = `
      <span class="eyebrow" dir="ltr">STAGE 12 OF 14 • GRAPHS, REPRESENTATIONS &amp; TRAVERSALS</span>
      <h2 class="stage-title">الرسوم البيانية: التصنيف الكامل، التمثيل (<span dir="ltr" class="inline-ltr">List vs. Matrix</span>) والاجتياز (<span dir="ltr" class="inline-ltr">BFS &amp; DFS</span>)</h2>
      <p class="section-sub">
        بعد هذه المرحلة ستتمكن من تصنيف جميع أنواع الرسوم البيانية، مقارنة تكلفة العمليات والذاكرة بين
        <span dir="ltr" class="inline-ltr">Adjacency Matrix</span> و<span dir="ltr" class="inline-ltr">Adjacency List</span>،
        تتبّع <span dir="ltr" class="inline-ltr">BFS</span> و<span dir="ltr" class="inline-ltr">DFS</span>، واكتشاف 4 أخطاء إنتاجية قاتلة.
      </p>
      <div class="meta-chips">
        <span class="chip chip-emerald inline-ltr" dir="ltr">Algo6.pdf (Section 6)</span>
        <span class="chip chip-emerald inline-ltr" dir="ltr">Section 6,7.pdf (Slides 1–18)</span>
        <span class="chip chip-amber inline-ltr" dir="ltr">Tarjan (1972) • CLRS Ch. 20/22</span>
      </div>
    `;
    container.appendChild(hero);

    // Embedded Source Figures
    window.LabApp.renderFigure(container, {
      title: "Figure 12.1 — Complete Graph Taxonomy",
      src: "assets/stage12/fig12_1_full_graph_taxonomy.svg",
      badge: "Algo6 + Sec 6,7",
      caption: "Figure 12.1 — Complete Graph Taxonomy (Sources: Algo6.pdf, pp. 6–9; Section 6,7.pdf, pp. 5–11)."
    });
    window.LabApp.renderFigure(container, {
      title: "Figure 12.2 — Representations & Operation Costs",
      src: "assets/stage12/fig12_2_representations_and_costs.svg",
      badge: "CLRS + Sec 6,7",
      caption: "Figure 12.2 — Adjacency List vs. Matrix Representations & Operation Costs (Sources: Algo6.pdf, pp. 12, 14; Section 6,7.pdf, pp. 15–18)."
    });
    window.LabApp.renderFigure(container, {
      title: "Figure 12.3 — 9-Vertex Benchmark Graph",
      src: "assets/stage12/fig12_3_traversal_task_graph.svg",
      badge: "Algo6 p. 22",
      caption: "Figure 12.3 — 9-Vertex Benchmark Graph for Valid BFS & DFS Orderings (Source: Algo6.pdf, Section 6, p. 22)."
    });

    // Amber Slide Precision Note
    const errata = document.createElement("aside");
    errata.className = "s12-errata";
    errata.innerHTML = `
      <h3>ملاحظة دقة الشرائح (<span dir="ltr" class="inline-ltr">Section 6,7.pdf — Slide 18</span>)</h3>
      <p style="margin:0;font-size:0.9rem;line-height:1.65;">
        تذكر الشريحة 18 أن استخدام <span dir="ltr" class="inline-ltr">Adjacency Matrix</span> يقلّل تعقيد خوارزميتي
        <span dir="ltr" class="inline-ltr">Prim</span> و<span dir="ltr" class="inline-ltr">Dijkstra</span>.
        <strong>هذا صحيح فقط في الرسوم الكثيفة (<span dir="ltr" class="inline-ltr">E ≈ V²</span>)</strong> حيث ينخفض التعقيد إلى
        <span dir="ltr" class="inline-ltr">O(V²)</span> بدلاً من <span dir="ltr" class="inline-ltr">O(V² lg V)</span>.
        أما في الرسوم المتناثرة (<span dir="ltr" class="inline-ltr">E = O(V)</span>) فالقائمة المتجاورة مع كومة ثنائية تتفوق بكثير:
        <span dir="ltr" class="inline-ltr">O((V+E) lg V)</span> مقابل <span dir="ltr" class="inline-ltr">O(V²)</span>!
      </p>
    `;
    container.appendChild(errata);

    // MODULE A: Graph Property Classifier
    const modA = document.createElement("section");
    modA.className = "card";
    modA.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE A • INTERACTIVE GRAPH PROPERTY CLASSIFIER</span>
      <h3 class="section-title">المصنّف التفاعلي لخصائص الرسوم البيانية</h3>
      <p class="section-sub">اختر رسماً بيانياً جاهزاً وشاهد الفحوصات الحية: 2-Coloring Bipartite، اكتشاف الدورات (DAG)، الانتظام (<span dir="ltr" class="inline-ltr">K-Regular</span>)، الاكتمال، والاتصال.</p>
      <div class="s12-toolbar" data-a-btns></div>
      <div class="s12-grid-2">
        <div class="s12-svg-box" data-a-svg></div>
        <div>
          <div class="s12-props-grid" data-a-props></div>
          <p class="section-sub" data-a-note style="margin-top:10px;font-size:0.86rem;"></p>
        </div>
      </div>
    `;
    container.appendChild(modA);

    const aBtns = modA.querySelector("[data-a-btns]");
    const aSvg = modA.querySelector("[data-a-svg]");
    const aProps = modA.querySelector("[data-a-props]");
    const aNote = modA.querySelector("[data-a-note]");

    function renderModA(key) {
      const spec = CLASSIFIER_PRESETS[key];
      aBtns.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("btn-primary", b.dataset.key === key);
      });
      const p = analyzeProperties(spec);
      aSvg.innerHTML = renderGraphSvg(spec, { uid: "modA", height: 245, colors: p.isBipartite ? p.color : null });
      const cards = [
        ["النوع الاتجاهي", spec.directed ? "Directed" : "Undirected", null],
        ["Null Graph (E=∅)", p.isNull ? "نعم" : "لا", p.isNull],
        ["Trivial (|V|=1)", p.isTrivial ? "نعم" : "لا", p.isTrivial],
        ["Connected", p.isConnected ? "متصل (1)" : `غير متصل (${p.components})`, p.isConnected],
        ["K-Regular", p.isRegular ? `نعم (${p.kVal}-Regular)` : "لا", p.isRegular],
        ["Complete (Kn)", p.isComplete ? `نعم (K${p.V})` : "لا", p.isComplete],
        ["Cycle / Cyclic", p.isCycleGraph ? "Cycle Graph" : (p.hasCycle ? "Cyclic (يحوي دورة)" : "Acyclic (خالي من الدورات)"), !p.hasCycle],
        ["DAG", p.isDAG ? "نعم (DAG)" : "لا", p.isDAG],
        ["Bipartite (2-Color)", p.isBipartite ? "نعم (U/V)" : `لا (تعارض ${p.conflict})`, p.isBipartite]
      ];
      aProps.innerHTML = cards.map(([label, val, bool]) => {
        const cls = bool === true ? "is-yes" : bool === false ? "is-no" : "";
        return `<div class="s12-prop ${cls}"><strong>${esc(label)}</strong><span>${esc(val)}</span></div>`;
      }).join("");
      aNote.innerHTML = p.isBipartite
        ? `✓ تم التلوين الثنائي بنجاح (الأزرق = <span dir="ltr" class="inline-ltr">U</span>، الكهرماني = <span dir="ltr" class="inline-ltr">V</span>) — لا توجد دورة فردية الطول.`
        : `✕ فشل التلوين الثنائي بسبب الحافة المتعارضة <span dir="ltr" class="inline-ltr">${esc(p.conflict)}</span> — ما يثبت وجود دورة فردية الطول.`;
    }

    Object.values(CLASSIFIER_PRESETS).forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn";
      btn.dataset.key = preset.id;
      btn.textContent = preset.label;
      btn.addEventListener("click", () => renderModA(preset.id));
      aBtns.appendChild(btn);
    });
    renderModA("bipartite_g");

    // MODULE B: Dual-Representation & Live BFS/DFS Studio
    const modB = document.createElement("section");
    modB.className = "card";
    modB.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE B • DUAL REPRESENTATION &amp; BFS/DFS TRAVERSAL STUDIO</span>
      <h3 class="section-title">استوديو التمثيل المزدوج وتتبع الاجتياز الحي</h3>
      <div class="s12-toolbar">
        <label>الرسم: <select class="s12-select" data-b-preset></select></label>
        <label>الخوارزمية:
          <select class="s12-select" data-b-algo>
            <option value="bfs">BFS (Queue)</option>
            <option value="dfs_rec">DFS Recursive</option>
            <option value="dfs_iter_pop">DFS Iterative (Pop-Visited — True DFS)</option>
            <option value="dfs_iter_push">DFS Iterative (Push-Visited — Algo6 Slide 21 quirk)</option>
          </select>
        </label>
        <label>البداية: <select class="s12-select" data-b-start></select></label>
        <button type="button" class="btn btn-primary" data-b-step>خطوة التالية</button>
        <button type="button" class="btn" data-b-all>عرض الكل</button>
        <button type="button" class="btn" data-b-reset>إعادة</button>
      </div>
      <div class="s12-grid-2">
        <div>
          <div class="s12-svg-box" data-b-svg></div>
          <div style="margin-top:10px;font-size:0.88rem;" data-b-status></div>
        </div>
        <div>
          <div style="font-weight:700;font-size:0.85rem;margin-bottom:4px;">Adjacency List — <span dir="ltr" class="inline-ltr">O(V + E)</span></div>
          <div class="s12-adj-list" data-b-list></div>
          <div style="font-weight:700;font-size:0.85rem;margin:10px 0 4px;">Adjacency Matrix — <span dir="ltr" class="inline-ltr">O(V²)</span></div>
          <div style="overflow-x:auto;" data-b-matrix></div>
        </div>
      </div>
      <div class="s12-mem-bar">
        <strong>حاسبة الذاكرة:</strong>
        <label>عدد العقد <span dir="ltr" class="inline-ltr">V = <span data-b-vval>1000</span></span>:
          <input type="range" min="10" max="50000" step="10" value="1000" data-b-vslider />
        </label>
        <label><input type="radio" name="s12-density" value="sparse" checked /> Sparse (E ≈ 2V)</label>
        <label><input type="radio" name="s12-density" value="dense" /> Dense (E ≈ V²/4)</label>
        <span data-b-mem-out style="font-family:var(--font-mono);font-size:0.82rem;"></span>
      </div>
    `;
    container.appendChild(modB);

    const bPreset = modB.querySelector("[data-b-preset]");
    const bAlgo = modB.querySelector("[data-b-algo]");
    const bStart = modB.querySelector("[data-b-start]");
    const bSvg = modB.querySelector("[data-b-svg]");
    const bStatus = modB.querySelector("[data-b-status]");
    const bList = modB.querySelector("[data-b-list]");
    const bMatrix = modB.querySelector("[data-b-matrix]");
    const bVSlider = modB.querySelector("[data-b-vslider]");
    const bVVal = modB.querySelector("[data-b-vval]");
    const bMemOut = modB.querySelector("[data-b-mem-out]");

    Object.values(STUDIO_PRESETS).forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.label;
      bPreset.appendChild(opt);
    });

    let bRun = null;
    let bStepIdx = -1;

    function updateMemoryCalc() {
      const V = Number(bVSlider.value);
      bVVal.textContent = V.toLocaleString();
      const dense = modB.querySelector('input[name="s12-density"]:checked').value === "dense";
      const E = dense ? Math.floor((V * V) / 4) : 2 * V;
      const matMB = (V * V * 8) / (1024 * 1024);
      const listMB = ((V * 8) + (E * 16)) / (1024 * 1024);
      const oom = matMB > 128;
      bMemOut.innerHTML = `Matrix: <strong style="color:${oom ? "#dc2626" : "#0f172a"}">${matMB >= 1024 ? (matMB / 1024).toFixed(2) + " GiB" : matMB.toFixed(2) + " MiB"}</strong>${oom ? " (OOM > 128 MiB!)" : ""} | List: <strong>${listMB.toFixed(2)} MiB</strong>`;
    }

    function renderRepresentations(spec) {
      const adj = buildAdj(spec);
      bList.innerHTML = spec.nodes.map((n) => {
        const nbrs = adj[n.id].map((e) => (spec.weighted ? `(${e.to}, ${e.weight})` : e.to)).join(" → ");
        return `<div><strong>${esc(n.id)}</strong>: ${nbrs || "∅"}</div>`;
      }).join("");

      const ids = spec.nodes.map((n) => n.id);
      const lookup = {};
      spec.edges.forEach((e) => {
        lookup[`${e.from}|${e.to}`] = spec.weighted ? e.weight : 1;
        if (!spec.directed) lookup[`${e.to}|${e.from}`] = spec.weighted ? e.weight : 1;
      });
      const head = `<tr><th></th>${ids.map((id) => `<th>${esc(id)}</th>`).join("")}</tr>`;
      const rows = ids.map((r) => `<tr><th>${esc(r)}</th>${ids.map((c) => {
        const v = lookup[`${r}|${c}`];
        if (v !== undefined) return `<td class="is-nz">${esc(v)}</td>`;
        return `<td>${spec.weighted ? (r === c ? "0" : "∞") : "0"}</td>`;
      }).join("")}</tr>`).join("");
      bMatrix.innerHTML = `<table class="s12-matrix">${head}${rows}</table>`;
    }

    function renderTraversalFrame() {
      const spec = STUDIO_PRESETS[bPreset.value];
      const recRef = runTraversal(spec, bStart.value, "dfs_rec").order.join("-");
      const step = bStepIdx >= 0 ? bRun.steps[Math.min(bStepIdx, bRun.steps.length - 1)] : null;
      const visitedSet = step ? new Set(step.order) : new Set();
      bSvg.innerHTML = renderGraphSvg(spec, { uid: "modB", height: 280, visitedSet, current: step ? step.current : null });

      if (!step) {
        bStatus.innerHTML = `جاهز لتشغيل <span dir="ltr" class="inline-ltr">${esc(bAlgo.value)}</span> بدءاً من <span dir="ltr" class="inline-ltr">${esc(bStart.value)}</span> (${bRun.steps.length} خطوة).`;
        return;
      }
      const orderHtml = step.order.map((x) => `<span class="s12-order-pill${x === step.current ? " is-cur" : ""}">${esc(x)}</span>`).join("");
      const divNote = (bAlgo.value === "dfs_iter_push" && bRun.order.join("-") !== recRef)
        ? `<div class="chip chip-danger" style="margin-top:6px;">⚠ تباعد عن DFS العودي الحقيقي (<span dir="ltr" class="inline-ltr">${esc(recRef)}</span>)</div>`
        : "";
      bStatus.innerHTML = `
        <div><strong>الترتيب (${bStepIdx + 1}/${bRun.steps.length}):</strong> ${orderHtml}</div>
        <div style="margin-top:4px;"><span dir="ltr" class="inline-ltr"><strong>${esc(step.frontierLabel)}:</strong> [${esc(step.frontier.join(", "))}]</span></div>
        ${divNote}
      `;
    }

    function resetStudio(keepPreset) {
      const spec = STUDIO_PRESETS[bPreset.value];
      if (!keepPreset) {
        bStart.innerHTML = spec.nodes.map((n) => `<option value="${esc(n.id)}">${esc(n.id)}</option>`).join("");
        bStart.value = spec.defaultStart;
      }
      bRun = runTraversal(spec, bStart.value, bAlgo.value);
      bStepIdx = -1;
      renderRepresentations(spec);
      renderTraversalFrame();
    }

    bPreset.addEventListener("change", () => resetStudio(false));
    bAlgo.addEventListener("change", () => resetStudio(true));
    bStart.addEventListener("change", () => resetStudio(true));
    modB.querySelector("[data-b-step]").addEventListener("click", () => {
      if (bStepIdx < bRun.steps.length - 1) { bStepIdx += 1; renderTraversalFrame(); }
    });
    modB.querySelector("[data-b-all]").addEventListener("click", () => {
      bStepIdx = bRun.steps.length - 1; renderTraversalFrame();
    });
    modB.querySelector("[data-b-reset]").addEventListener("click", () => {
      bStepIdx = -1; renderTraversalFrame();
    });
    bVSlider.addEventListener("input", updateMemoryCalc);
    modB.querySelectorAll('input[name="s12-density"]').forEach((r) => r.addEventListener("change", updateMemoryCalc));

    bPreset.value = "chord_4node";
    resetStudio(false);
    updateMemoryCalc();

    // MODULE C: Algo6 Slide 23 Traversal Order Validator
    const modC = document.createElement("section");
    modC.className = "card";
    modC.innerHTML = `
      <span class="eyebrow" dir="ltr">MODULE C • ALGO6 SLIDE 23 TRAVERSAL ORDER VALIDATOR</span>
      <h3 class="section-title">مدقّق ترتيب الاجتياز على الرسم <span dir="ltr" class="inline-ltr">{A..I}</span></h3>
      <p class="section-sub">اختبر أي تسلسل يبدأ بـ <span dir="ltr" class="inline-ltr">A</span> لمعرفة إن كان صالحاً كـ <span dir="ltr" class="inline-ltr">BFS</span> أو <span dir="ltr" class="inline-ltr">DFS</span> أو غير صالح مع تحديد العقدة الكاسرة.</p>
      <div class="s12-toolbar">
        <input type="text" class="s12-input" data-c-input value="A-B-D-E-C-H-F-G-I" aria-label="تسلسل الاجتياز" />
        <button type="button" class="btn btn-primary" data-c-check>تحقق الآن</button>
        <button type="button" class="btn" data-c-ex="A-B-D-E-C-H-F-G-I">مثال BFS</button>
        <button type="button" class="btn" data-c-ex="A-B-C-E-D-H-G-I-F">مثال DFS</button>
        <button type="button" class="btn" data-c-ex="A-B-G-D-E-C-F-H-I">مثال خاطئ</button>
      </div>
      <div data-c-out></div>
    `;
    container.appendChild(modC);

    const cInput = modC.querySelector("[data-c-input]");
    const cOut = modC.querySelector("[data-c-out]");
    function checkC() {
      const res = validateOrderOnG9(cInput.value);
      cOut.innerHTML = `<div class="s12-verdict ${res.valid ? "ok" : "bad"}"><strong>${esc(res.kind)}:</strong> ${esc(res.message)}</div>`;
    }
    modC.querySelector("[data-c-check]").addEventListener("click", checkC);
    modC.querySelectorAll("[data-c-ex]").forEach((btn) => {
      btn.addEventListener("click", () => { cInput.value = btn.dataset.cEx; checkC(); });
    });
    checkC();

    // Working vs. Failing Panel
    window.LabApp.renderWorkingVsFailing(container, {
      title: "مقارنة هندسية: النمط الإنتاجي الصحيح مقابل 4 أعطال حقيقية",
      subtitle: "جميع الأعطال التالية مُعاد إنتاجها فعلياً داخل tutor_cs301/lab/stage12_graphs/broken_demo.py.",
      working: {
        title: "Sparse Adjacency List + collections.deque BFS + Pop-Marked DFS",
        summary: "ذاكرة خطية O(V+E)، إخراج من الطابور بزمن O(1)، وتطابق تام بين DFS التكراري والعودي مع أمان كامل أمام الحلقات الذاتية.",
        code: "from collections import deque\ndef bfs(adj, start):\n    visited, q, order = {start}, deque([start]), []\n    while q:\n        u = q.popleft()  # O(1)\n        order.append(u)\n        for v in adj[u]:\n            if v not in visited:\n                visited.add(v); q.append(v)\n    return order",
        metrics: "V = 50,000 in < 30 MiB • O(|V| + |E|)"
      },
      failingList: [
        {
          title: "Missing visited Set on Self-Loop / Cyclic Graph",
          summary: "بدون مجموعة visited على عقدة 6→6 (CLRS Slide 16) يدخل BFS حلقة لانهائية.",
          code: "while q:\n    u = q.popleft()\n    for v in adj[u]:\n        q.append(v)  # 6 -> 6 -> 6...",
          impact: "SIGALRM Timeout (2s)"
        },
        {
          title: "Adjacency Matrix on Sparse V = 15,000 Graph",
          summary: "تخصيص 225 مليون خلية لمؤشرات Python يستهلك ~1.8 GiB في حاوية 128 MB.",
          code: "matrix = [[0] * 15000 for _ in range(15000)]",
          impact: "OS OOMKill (Exit 137) / MemoryError"
        },
        {
          title: "Push-Time visited in Iterative DFS (Algo6 Slide 21)",
          summary: "وسم الجار عند الدفع يختلف عن DFS العودي الحقيقي على رسم الوتر A-B, A-C, B-C, C-D.",
          code: "for v in adj[u]:\n    if v not in visited:\n        visited.add(v)  # BUG: premature mark\n        stack.append(v)",
          impact: "Invalid / Divergent DFS Order"
        },
        {
          title: "Queue via Python list.pop(0)",
          summary: "إزالة العنصر الأول من قائمة ديناميكية يزيح جميع العناصر O(V) في كل خطوة.",
          code: "while lst:\n    u = lst.pop(0)  # O(V^2) total!",
          impact: "Silent O(V^2) Slowdown"
        }
      ]
    });

    // 3-Question Micro-Check Gate
    window.LabApp.renderMicroCheck(container, {
      stageId: STAGE_ID,
      title: "بوابة التحقق السريع — فتح المرحلة 13",
      description: "أجب عن الأسئلة الثلاثة التالية بشكل صحيح لفتح المرحلة التالية وحفظ تقدمك في daa_cs301_v1.",
      questions: [
        {
          id: "q1",
          prompt: "ما الفرق بين Cycle Graph وCyclic Graph، ولماذا لا يمكن أن يحوي Bipartite Graph دورة فردية الطول؟",
          options: [
            "Cycle Graph هو دورة بسيطة متصلة منتظمة من الدرجة 2 (C_n)، بينما Cyclic Graph يحوي أي دورة؛ ولا يمكن تلوين دورة فردية بلونين دون تجاور عقدتين بنفس اللون.",
            "كلاهما يعني الرسم الكامل K_n، والدورة الفردية مسموحة دائماً في Bipartite Graph.",
            "Cycle Graph خاص بالرسوم الموجهة فقط، بينما Bipartite Graph يُلوَّن بثلاثة ألوان."
          ],
          answerIndex: 0,
          explanation: "في C_n كل عقدة لها درجة 2 تماماً؛ أما في دورة فردية الطول (مثل C_3 أو C_5) يتعذر التناوب الثنائي 0-1-0-... لأن آخر عقدة ستجاور الأولى بنفس اللون."
        },
        {
          id: "q2",
          prompt: "قارن بين Adjacency Matrix وAdjacency List في حذف حافة وفي استهلاك الذاكرة لرسم متناثر (Sparse Graph).",
          options: [
            "حذف حافة: Matrix O(N) وList O(1)؛ الذاكرة: Matrix O(V+E) وList O(V^2).",
            "حذف حافة: Matrix O(1) وList O(N)؛ الذاكرة: Matrix O(V^2) وList O(V+E).",
            "كلاهما O(1) للحذف وO(V+E) للذاكرة."
          ],
          answerIndex: 1,
          explanation: "في المصفوفة نُصفّر الخلية adj[u][v] بزمن O(1) لكننا ندفع O(V^2) ذاكرة؛ وفي القائمة نبحث خطياً O(deg(u))≤O(N) لكننا نوفر الذاكرة إلى O(V+E)."
        },
        {
          id: "q3",
          prompt: "لماذا يؤدي وسم visited لحظة الدفع (push) في DFS التكراري إلى ترتيب مختلف عن DFS العودي في الرسوم ذات حواف الوتر؟",
          options: [
            "لأن المكدس يعمل بمبدأ FIFO بدلاً من LIFO.",
            "لأنه يحجز الجار مبكراً ويمنع زيارته عبر فرع أعمق يكتشفه لاحقاً كما يفعل الاستدعاء العودي.",
            "لأن DFS التكراري لا يدعم الرسوم غير الموجهة."
          ],
          answerIndex: 1,
          explanation: "عندما يظهر الجار المشترك C كجار لكل من A وB، فإن وسم C مبكراً عند دفع جيران A يغيّر ترتيب المعالجة عن المسار العودي الذي ينزل في B ثم يصل إلى C."
        }
      ]
    });
  }

  window.LabApp.registerStage(STAGE_ID, { mount });
})();
