#!/usr/bin/env python3
"""
Stage 6 — Fixed Runtime Demo (Algo6.pdf: Graphs & Traversals)

1. Sparse Adjacency List handling V = 50,000 vertices (E = 100,000 directed / ring+chord edges)
   in strictly < 30 MB peak Python heap memory (measured via tracemalloc).
2. O(|V| + |E|) BFS using collections.deque.popleft() with shortest-hop distance tracking.
3. Exact Pop-Checked Iterative DFS (reversed neighbor push) proven identical to Recursive DFS
   across ALL four seed graphs in seed_graphs.json.

Expected exit code: 0 (all assertions pass).
"""

import collections
import json
import os
import sys
import time
import tracemalloc
from array import array
from typing import Dict, List, Tuple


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


def verify_seed_graphs() -> None:
    print("=== 1. Exact BFS & Pop-Checked Iterative DFS vs. Recursive DFS (All 4 Seed Graphs) ===")
    graphs = load_all_graphs()
    for key, spec in graphs.items():
        adj = build_adj(spec)
        start = spec["default_start"]
        bfs_order, dist = bfs_shortest_hops(adj, start)
        rec_order = dfs_recursive(adj, start)
        iter_order = dfs_iterative_exact(adj, start)

        assert iter_order == rec_order, f"{key}: iter {iter_order} != rec {rec_order}"
        # Verify BFS distances are monotonically non-decreasing
        hops = [dist[u] for u in bfs_order]
        assert hops == sorted(hops), f"{key}: BFS level order broken: {hops}"

        print(f"  [PASS] {key} (start={start}):")
        print(f"         BFS        : {bfs_order} | hops={dist}")
        print(f"         Rec == Iter: {iter_order}")


def verify_sparse_memory_and_speed() -> None:
    v = 50_000
    print(f"\n=== 2. Sparse Adjacency List Memory & Speed Proof (V = {v:,}, E = {2 * v:,}) ===")
    tracemalloc.start()
    t0 = time.perf_counter()

    # Compact CSR-style / array('I') adjacency list: ~4 bytes per edge target
    adj: List[array] = [array("I", [((i + 1) % v), ((i + 7) % v)]) for i in range(v)]
    build_ms = (time.perf_counter() - t0) * 1000.0

    # BFS over all 50,000 vertices using collections.deque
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

    current_bytes, peak_bytes = tracemalloc.get_traced_memory()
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
    verify_sparse_memory_and_speed()
    print("\nAll Stage 6 Graph Representation & Traversal validations PASSED!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
