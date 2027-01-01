#!/usr/bin/env python3
"""
Stage 14 — Failing Runtime Demo (Algo9_MST_Prim_Kruskal.pdf)

Deterministically reproduces THREE real MST implementation failures:
  Failure 1: Broken Kruskal using a `visited` set instead of Union-Find (DSU)
             -> silently drops valid bridge edges between already-visited
                components, returning a disconnected forest (4 edges != 6).
  Failure 2: Naive Prim on disconnected 7-vertex graph (Slide 17)
             -> silently returns 3 edges instead of raising DisconnectedGraphError
                (fails spanning-tree edge-count assertion len(mst) == V - 1).
  Failure 3: Uncompressed Union-Find chain vs Path Compression + Union by Rank
             -> shows real linear degeneration O(N) per find vs near-constant O(a(N)).

Expected exit code: 1 (all 3 failures deterministically reproduced).
"""

from __future__ import annotations

import heapq
import json
import sys
import time
from pathlib import Path

SEEDS_PATH = Path(__file__).with_name("seed_graphs.json")


def load_seeds() -> dict:
    with SEEDS_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def broken_kruskal_visited_set(vertices: list[str], edges: list[list]) -> list[tuple[str, str, int]]:
    """BUG: replaces Disjoint-Set Union with a simple `visited` set."""
    visited: set[str] = set()
    chosen: list[tuple[str, str, int]] = []
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        if u not in visited or v not in visited:
            chosen.append((u, v, w))
            visited.add(u)
            visited.add(v)
    return chosen


def naive_prim_no_connectivity_check(
    vertices: list[str], edges: list[list], start: str
) -> list[tuple[str, str, int]]:
    """BUG: never verifies len(chosen) == len(vertices) - 1 on disconnected graphs."""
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
    return chosen


class NaiveDSU:
    """BUG: no path compression and no union by rank -> O(n) chain height."""

    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.hops = 0

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            x = self.parent[x]
            self.hops += 1
        return x

    def union(self, a: int, b: int) -> None:
        ra, rb = self.find(a), self.find(b)
        if ra != rb:
            # Always attach root ra under rb -> guaranteed skewed chain
            self.parent[ra] = rb


class FastDSU:
    """FIX: Path Compression + Union by Rank -> amortized O(alpha(n))."""

    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.hops = 0

    def find(self, x: int) -> int:
        root = x
        while self.parent[root] != root:
            root = self.parent[root]
            self.hops += 1
        while self.parent[x] != root:
            nxt = self.parent[x]
            self.parent[x] = root
            x = nxt
        return root

    def union(self, a: int, b: int) -> None:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return
        if self.rank[ra] < self.rank[rb]:
            self.parent[ra] = rb
        elif self.rank[ra] > self.rank[rb]:
            self.parent[rb] = ra
        else:
            self.parent[rb] = ra
            self.rank[ra] += 1


def main() -> int:
    seeds = load_seeds()
    reproduced = 0

    print("=== Failure 1: Broken Kruskal using `visited` set instead of Union-Find ===")
    g7 = seeds["algo9_7node"]
    bad_mst = broken_kruskal_visited_set(g7["vertices"], g7["edges"])
    bad_cost = sum(w for _, _, w in bad_mst)
    expected_edges = len(g7["vertices"]) - 1
    print(f"  Graph: {g7['name']}")
    print(f"  Picked edges ({len(bad_mst)}/{expected_edges}): {bad_mst}")
    print(f"  Total weight: {bad_cost} (expected optimal MST = {g7['expected_mst_cost']})")
    try:
        assert len(bad_mst) == expected_edges, (
            f"Broken Kruskal dropped bridge edges! Got {len(bad_mst)} edges, expected {expected_edges}."
        )
    except AssertionError as exc:
        print(f"  [FAIL AS EXPECTED] AssertionError: {exc}")
        reproduced += 1

    print("\n=== Failure 2: Naive Prim silent partial tree on Disconnected Graph ===")
    gd = seeds["disconnected_7node"]
    partial = naive_prim_no_connectivity_check(gd["vertices"], gd["edges"], gd["start"])
    print(f"  Graph: {gd['name']}")
    print(f"  Naive Prim returned {len(partial)} edges (cost={sum(w for _, _, w in partial)}): {partial}")
    try:
        assert len(partial) == len(gd["vertices"]) - 1, (
            f"Silent partial tree! Returned {len(partial)} edges for |V|={len(gd['vertices'])} (need {len(gd['vertices']) - 1})."
        )
    except AssertionError as exc:
        print(f"  [FAIL AS EXPECTED] AssertionError: {exc}")
        reproduced += 1

    print("\n=== Failure 3: Uncompressed Union-Find chain degeneration ===")
    n = 3000
    t0 = time.perf_counter()
    naive = NaiveDSU(n)
    for i in range(n - 1):
        naive.union(i, i + 1)
    naive_find_hops_before = naive.hops
    for _ in range(500):
        naive.find(0)
    ms_naive = (time.perf_counter() - t0) * 1000.0

    t0 = time.perf_counter()
    fast = FastDSU(n)
    for i in range(n - 1):
        fast.union(i, i + 1)
    for _ in range(500):
        fast.find(0)
    ms_fast = (time.perf_counter() - t0) * 1000.0

    hop_ratio = naive.hops / max(fast.hops, 1)
    print(f"  N = {n:,} union chain + 500 finds(0):")
    print(f"    Naive DSU (no compression/rank) : {naive.hops:,} hops  | {ms_naive:.2f} ms (build hops: {naive_find_hops_before:,})")
    print(f"    Fast  DSU (compression + rank)  : {fast.hops:,} hops  | {ms_fast:.2f} ms")
    print(f"    Pointer-hop blowup ratio        : {hop_ratio:,.1f}x worse!")
    if hop_ratio > 50:
        print("  [FAIL AS EXPECTED] Naive DSU degenerated into an O(N) linked-list chain!")
        reproduced += 1

    print(f"\nSummary: {reproduced}/3 deterministic Stage 14 failures reproduced.")
    return 1 if reproduced == 3 else 0


if __name__ == "__main__":
    sys.exit(main())
