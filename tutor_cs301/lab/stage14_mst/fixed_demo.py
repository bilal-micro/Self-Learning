#!/usr/bin/env python3
"""
Stage 14 — Verified Runtime Demo (Algo9_MST_Prim_Kruskal.pdf)

Production-safe implementations:
  - DisjointSetUnion (Path Compression + Union by Rank)
  - kruskal_mst(vertices, edges, allow_forest=False)
  - prim_mst(vertices, edges, start) with explicit DisconnectedGraphError

Asserts exact results across all Algo9 graphs:
  1. 7-Vertex Benchmark Graph -> cost 99 (Prim == Kruskal)
  2. CLRS 9-Vertex Graph {a..i} -> cost 37 (Prim == Kruskal)
  3. Disconnected 7-Vertex Graph -> Prim raises DisconnectedGraphError; Kruskal builds MSF (5 edges, cost 15)
  4. Tie-Weight 5-Vertex Graph -> cost 12 (Prim == Kruskal)
  5. Task 3 6-Vertex Graph {A..F} -> cost 10 (Prim == Kruskal)
  6. Task 2 Unknown Weights x, y -> verifies minimum integers x=3, y=4 preserve orange MST {2,3,4}

Expected exit code: 0 (all assertions pass).
"""

from __future__ import annotations

import heapq
import json
import sys
from pathlib import Path

SEEDS_PATH = Path(__file__).with_name("seed_graphs.json")


class DisconnectedGraphError(ValueError):
    """Raised when a spanning tree is requested on a disconnected graph."""


class DisjointSetUnion:
    """Disjoint-Set Union (Union-Find) with Path Compression + Union by Rank."""

    def __init__(self, items: list[str]) -> None:
        self.parent = {x: x for x in items}
        self.rank = {x: 0 for x in items}
        self.components = len(items)

    def find(self, x: str) -> str:
        root = x
        while self.parent[root] != root:
            root = self.parent[root]
        while self.parent[x] != root:
            nxt = self.parent[x]
            self.parent[x] = root
            x = nxt
        return root

    def union(self, a: str, b: str) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            self.parent[ra] = rb
        elif self.rank[ra] > self.rank[rb]:
            self.parent[rb] = ra
        else:
            self.parent[rb] = ra
            self.rank[ra] += 1
        self.components -= 1
        return True


def kruskal_mst(
    vertices: list[str], edges: list[list], *, allow_forest: bool = False
) -> tuple[list[tuple[str, str, int]], int, int]:
    """Returns (chosen_edges, total_cost, component_count)."""
    dsu = DisjointSetUnion(vertices)
    chosen: list[tuple[str, str, int]] = []
    for u, v, w in sorted(edges, key=lambda e: (e[2], e[0], e[1])):
        if dsu.union(u, v):
            chosen.append((u, v, w))
            if len(chosen) == len(vertices) - 1:
                break

    if not allow_forest and dsu.components != 1:
        raise DisconnectedGraphError(
            f"Graph has {dsu.components} components; no single spanning tree exists."
        )
    return chosen, sum(w for _, _, w in chosen), dsu.components


def prim_mst(
    vertices: list[str], edges: list[list], start: str
) -> tuple[list[tuple[str, str, int]], int]:
    """Binary Min-Heap Prim's algorithm with strict connectivity assertion."""
    adj: dict[str, list[tuple[int, str, str]]] = {v: [] for v in vertices}
    for u, v, w in edges:
        adj[u].append((w, u, v))
        adj[v].append((w, v, u))

    visited = {start}
    pq: list[tuple[int, str, str]] = list(adj[start])
    heapq.heapify(pq)
    chosen: list[tuple[str, str, int]] = []

    while pq and len(visited) < len(vertices):
        w, u, v = heapq.heappop(pq)
        if v in visited:
            continue
        visited.add(v)
        chosen.append((u, v, w))
        for nw, nu, nv in adj[v]:
            if nv not in visited:
                heapq.heappush(pq, (nw, nu, nv))

    if len(chosen) != len(vertices) - 1:
        raise DisconnectedGraphError(
            f"Prim reached {len(visited)}/{len(vertices)} vertices from '{start}'; graph is disconnected."
        )
    return chosen, sum(w for _, _, w in chosen)


def edge_set(edges: list[tuple[str, str, int]] | list[list[str]]) -> set[frozenset[str]]:
    return {frozenset((e[0], e[1])) for e in edges}


def main() -> int:
    with SEEDS_PATH.open("r", encoding="utf-8") as fh:
        seeds = json.load(fh)

    print("=== Stage 14 Fixed MST Verification Suite ===")

    # 1. Algo9 7-vertex benchmark
    g7 = seeds["algo9_7node"]
    k7_edges, k7_cost, k7_comp = kruskal_mst(g7["vertices"], g7["edges"])
    p7_edges, p7_cost = prim_mst(g7["vertices"], g7["edges"], g7["start"])
    assert k7_comp == 1 and len(k7_edges) == 6 and k7_cost == 99
    assert len(p7_edges) == 6 and p7_cost == 99
    print(f"  [PASS] 1. Algo9 7-Node: Prim={p7_cost}, Kruskal={k7_cost} (6 edges)")

    # 2. CLRS 9-vertex graph
    g9 = seeds["clrs_9node"]
    k9_edges, k9_cost, k9_comp = kruskal_mst(g9["vertices"], g9["edges"])
    p9_edges, p9_cost = prim_mst(g9["vertices"], g9["edges"], g9["start"])
    assert k9_comp == 1 and len(k9_edges) == 8 and k9_cost == 37
    assert len(p9_edges) == 8 and p9_cost == 37
    print(f"  [PASS] 2. CLRS 9-Node:  Prim={p9_cost}, Kruskal={k9_cost} (8 edges)")

    # 3. Disconnected 7-vertex graph
    gd = seeds["disconnected_7node"]
    try:
        prim_mst(gd["vertices"], gd["edges"], gd["start"])
        raise AssertionError("Prim should have raised DisconnectedGraphError!")
    except DisconnectedGraphError as exc:
        print(f"  [PASS] 3a. Disconnected Prim raised DisconnectedGraphError: {exc}")

    kd_edges, kd_cost, kd_comp = kruskal_mst(gd["vertices"], gd["edges"], allow_forest=True)
    assert kd_comp == gd["expected_components"]
    assert len(kd_edges) == gd["expected_msf_edges"]
    assert kd_cost == gd["expected_msf_cost"]
    print(f"  [PASS] 3b. Disconnected Kruskal MSF: {kd_comp} components, {len(kd_edges)} edges, cost={kd_cost}")

    # 4. Tie-weight 5-vertex graph
    gt = seeds["tie_5node"]
    kt_edges, kt_cost, _ = kruskal_mst(gt["vertices"], gt["edges"])
    pt_edges, pt_cost = prim_mst(gt["vertices"], gt["edges"], gt["start"])
    assert kt_cost == 12 and pt_cost == 12 and len(kt_edges) == 4
    print(f"  [PASS] 4. Tie-Weight 5-Node: Prim={pt_cost}, Kruskal={kt_cost} (4 edges)")

    # 5. Task 3 / Section 9.pdf 6-vertex graph {A..F}
    g6 = seeds["task3_6node"]
    k6_edges, k6_cost, _ = kruskal_mst(g6["vertices"], g6["edges"])
    p6_edges, p6_cost = prim_mst(g6["vertices"], g6["edges"], g6["start"])
    assert k6_cost == 10 and p6_cost == 10 and len(k6_edges) == 5
    print(f"  [PASS] 5. Task 3 / Sec 9 6-Node {{A..F}}: Prim={p6_cost}, Kruskal={k6_cost} (5 edges)")

    # 6. Section 9.pdf 8-vertex graph {A..H}
    g8 = seeds["sec9_8node_AH"]
    k8_edges, k8_cost, _ = kruskal_mst(g8["vertices"], g8["edges"])
    p8_edges, p8_cost = prim_mst(g8["vertices"], g8["edges"], g8["start"])
    assert k8_cost == 46 and p8_cost == 46 and len(k8_edges) == 7
    print(f"  [PASS] 6. Sec 9 8-Node {{A..H}}: Prim={p8_cost}, Kruskal={k8_cost} (7 edges)")

    # 7. Section 9.pdf 5-vertex graph {a..e} (start e)
    g5 = seeds["sec9_5node_ae"]
    k5_edges, k5_cost, _ = kruskal_mst(g5["vertices"], g5["edges"])
    p5_edges, p5_cost = prim_mst(g5["vertices"], g5["edges"], g5["start"])
    assert k5_cost == 15 and p5_cost == 15 and len(k5_edges) == 4
    print(f"  [PASS] 7. Sec 9 5-Node {{a..e}}: Prim={p5_cost}, Kruskal={k5_cost} (4 edges)")

    # 8. Task 2 cycle-property proof: min integers x=3, y=4
    t2 = seeds["task2_xy_4node"]
    orange = edge_set(t2["orange_mst_edges"])

    def is_orange_optimal(x: int, y: int) -> bool:
        edges = list(t2["fixed_edges"]) + [["1", "3", x], ["2", "4", y]]
        # Check cost == 9 (minimum cost of orange MST)
        _, cost, _ = kruskal_mst(t2["vertices"], edges)
        return cost == 9

    assert is_orange_optimal(3, 4), "x=3, y=4 must allow orange MST cost 9"
    assert not is_orange_optimal(2, 4), "x=2 must break orange MST (cost becomes 8)"
    assert not is_orange_optimal(3, 3), "y=3 must break orange MST (cost becomes 8)"
    assert len(orange) == 3
    print("  [PASS] 8. Task 2 Cycle Property: x=3, y=4 preserves MST cost=9; x=2 or y=3 breaks it!")

    print("\nALL 8 STAGE 9 VERIFICATION ASSERTIONS PASSED (exit 0).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
