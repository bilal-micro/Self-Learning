#!/usr/bin/env python3
"""
Stage 12 — Fixed Runtime Demo (Algo6.pdf + Section 6,7.pdf: Graphs & Traversals)

1. Sparse Adjacency List handling V = 50,000 vertices (E = 100,000 edges)
   in strictly < 30 MiB peak Python heap memory (measured via tracemalloc).
2. O(|V| + |E|) BFS using collections.deque.popleft() with shortest-hop distance tracking.
3. Exact Pop-Checked Iterative DFS (reversed neighbor push) proven identical to Recursive DFS
   across ALL seed graphs (including the CLRS 6-node directed self-loop graph at vertex 6).
4. Working 2-Coloring Bipartite Checker verified against Bipartite (U/V) and odd-cycle C5 graphs.

Expected exit code: 0 (all assertions pass).
"""

import collections
import json
import os
import sys
import time
import tracemalloc
from array import array
from typing import Dict, List, Optional, Tuple


SEED_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seed_graphs.json")


def load_all_graphs() -> Dict[str, dict]:
    with open(SEED_PATH, "r", encoding="utf-8") as fh:
        return json.load(fh)["graphs"]


def build_adj(spec: dict) -> Dict[str, List[str]]:
    adj: Dict[str, List[str]] = {n["id"]: [] for n in spec["nodes"]}
    for e in spec["edges"]:
        adj[e["from"]].append(e["to"])
        if not spec["directed"]:
            adj[e["to"]].append(e["from"])

    def sort_key(val: str):
        return (0, int(val)) if val.isdigit() else (1, val)

    for k in adj:
        adj[k].sort(key=sort_key)
    return adj


def bfs_shortest_hops(adj: Dict[str, List[str]], start: str) -> Tuple[List[str], Dict[str, int]]:
    visited = {start}
    dist: Dict[str, int] = {start: 0}
    queue = collections.deque([start])
    order: List[str] = []

    while queue:
        u = queue.popleft()  # O(1) true FIFO dequeue
        order.append(u)
        for v in adj[u]:
            if v not in visited:
                visited.add(v)
                dist[v] = dist[u] + 1
                queue.append(v)
    return order, dist


def dfs_recursive(adj: Dict[str, List[str]], start: str) -> List[str]:
    visited = set()
    order: List[str] = []

    def visit(u: str) -> None:
        visited.add(u)
        order.append(u)
        for v in adj[u]:
            if v not in visited:
                visit(v)

    visit(start)
    return order


def dfs_iterative_exact(adj: Dict[str, List[str]], start: str) -> List[str]:
    """Pop-checked iterative DFS pushing neighbors in reverse order -> EXACT match to recursive DFS."""
    visited = set()
    stack = [start]
    order: List[str] = []

    while stack:
        u = stack.pop()
        if u in visited:
            continue
        visited.add(u)
        order.append(u)
        for v in reversed(adj[u]):
            if v not in visited:
                stack.append(v)
    return order


def check_bipartite_2color(adj: Dict[str, List[str]]) -> Tuple[bool, Dict[str, int], Optional[Tuple[str, str]]]:
    """BFS 2-coloring across all components. Returns (is_bipartite, colors, conflict_edge)."""
    color: Dict[str, int] = {}
    for start in adj:
        if start in color:
            continue
        color[start] = 0
        q = collections.deque([start])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v == u:  # self-loop is an odd cycle of length 1
                    return False, color, (u, v)
                if v not in color:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False, color, (u, v)
    return True, color, None


def verify_seed_graphs() -> None:
    print("=== 1. Exact BFS & Pop-Checked Iterative DFS vs. Recursive DFS (All Seed Graphs) ===")
    graphs = load_all_graphs()
    for key, spec in graphs.items():
        adj = build_adj(spec)
        start = spec["default_start"]
        bfs_order, dist = bfs_shortest_hops(adj, start)
        rec_order = dfs_recursive(adj, start)
        iter_order = dfs_iterative_exact(adj, start)

        assert iter_order == rec_order, f"{key}: iter {iter_order} != rec {rec_order}"
        hops = [dist[u] for u in bfs_order]
        assert hops == sorted(hops), f"{key}: BFS level order broken: {hops}"

        print(f"  [PASS] {key} (start={start}): BFS={bfs_order} | Rec==Iter={iter_order}")

    # Explicit self-loop safety test on vertex 6 of CLRS 6-node graph
    sl_adj = build_adj(graphs["clrs_directed_selfloop_6"])
    sl_bfs, sl_dist = bfs_shortest_hops(sl_adj, "6")
    assert sl_bfs == ["6"] and sl_dist == {"6": 0}, f"Self-loop BFS failed: {sl_bfs}"
    print("  [PASS] clrs_directed_selfloop_6 (start=6): self-loop 6->6 safely terminated with ['6']!")


def verify_bipartite_checks() -> None:
    print("\n=== 2. 2-Coloring Bipartite Checker (U/V vs. Odd Cycle C5 & Chord) ===")
    graphs = load_all_graphs()
    cases = [
        ("bipartite_s10", True),
        ("non_bipartite_odd_cycle", False),
        ("chord_4node", False),
    ]
    for key, expected in cases:
        adj = build_adj(graphs[key])
        ok, color, conflict = check_bipartite_2color(adj)
        assert ok == expected, f"{key}: expected bipartite={expected}, got {ok}"
        if ok:
            set_u = [n for n, c in color.items() if c == 0]
            set_v = [n for n, c in color.items() if c == 1]
            print(f"  [PASS] {key}: Bipartite=True | U={set_u}, V={set_v}")
        else:
            print(f"  [PASS] {key}: Bipartite=False | conflict edge={conflict} (odd cycle detected)")


def verify_sparse_memory_and_speed() -> None:
    v = 50_000
    print(f"\n=== 3. Sparse Adjacency List Memory & Speed Proof (V = {v:,}, E = {2 * v:,}) ===")
    tracemalloc.start()
    t0 = time.perf_counter()

    adj: List[array] = [array("I", [((i + 1) % v), ((i + 7) % v)]) for i in range(v)]
    build_ms = (time.perf_counter() - t0) * 1000.0

    t1 = time.perf_counter()
    visited = bytearray(v)
    visited[0] = 1
    q = collections.deque([0])
    seen = 0
    while q:
        u = q.popleft()
        seen += 1
        for nxt in adj[u]:
            if not visited[nxt]:
                visited[nxt] = 1
                q.append(nxt)
    bfs_ms = (time.perf_counter() - t1) * 1000.0

    _current_bytes, peak_bytes = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    peak_mb = peak_bytes / (1024 ** 2)
    matrix_gb = (v * v * 8) / (1024 ** 3)
    print(f"  Vertices visited : {seen:,} / {v:,}")
    print(f"  Build time       : {build_ms:.2f} ms")
    print(f"  O(V+E) BFS time  : {bfs_ms:.2f} ms (using collections.deque.popleft())")
    print(f"  Peak heap memory : {peak_mb:.2f} MiB  (vs. {matrix_gb:.2f} GiB for a Python V x V matrix!)")

    assert seen == v, f"Expected to visit all {v} vertices, visited {seen}"
    assert peak_mb < 30.0, f"Peak memory {peak_mb:.2f} MiB exceeded 30 MiB budget!"
    print("  [PASS] Sparse Adjacency List stayed far under 30 MiB!")


def main() -> int:
    verify_seed_graphs()
    verify_bipartite_checks()
    verify_sparse_memory_and_speed()
    print("\nAll Stage 12 Graph Representation, Bipartite & Traversal validations PASSED!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
