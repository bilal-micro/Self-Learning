"""Stage 13 Fixed Demo — Production Dijkstra & Full Bellman-Ford (Algo7.pdf & Section 6,7.pdf).

Demonstrates:
  - Production min-heap Dijkstra (heapq, O((V+E) log V)) with strict w >= 0
    guard: verifies CLRS {s:0, y:5, z:7, t:8, x:9} AND solves W = 10^9 triangle
    in microseconds (completely independent of edge weight magnitude!).
  - Full Bellman-Ford (O(|V||E|)) with mandatory |V|-th pass negative-cycle
    detection:
      * Verifies CLRS {s:0, t:2, x:4, y:7, z:-2}
      * Verifies Section 6,7 8-vertex {S:0, A:5, B:5, C:6, D:9, E:7, F:9, G:8}
        pass-by-pass matching Slides 51–58 (simultaneous relaxation snapshot)
      * Verifies Algo7 Slide 12 and Slide 18 7-vertex graph
      * Raises NegativeCycleError on BOTH Section 6,7 {A..E} and Algo7 Slide 19.

Expected exit code: 0.
"""

import heapq
import json
import math
import time
from pathlib import Path

SEED_PATH = Path(__file__).parent / "seed_graphs.json"


class NegativeCycleError(RuntimeError):
    """Raised when Bellman-Ford detects a reachable negative-weight cycle."""


def load_graphs():
    with SEED_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)["graphs"]


def dijkstra_safe(graph):
    """O((V + E) log V) binary-heap Dijkstra with strict non-negative guard."""
    for e in graph["edges"]:
        if e["weight"] < 0:
            raise ValueError(
                f"Dijkstra requires non-negative weights; found edge "
                f"({e['from']} -> {e['to']}) with weight {e['weight']}."
            )

    nodes = [n["id"] for n in graph["nodes"]]
    adj = {u: [] for u in nodes}
    for e in graph["edges"]:
        adj[e["from"]].append((e["to"], e["weight"]))

    start = graph["start"]
    dist = {u: math.inf for u in nodes}
    parent = {u: None for u in nodes}
    dist[start] = 0
    pq = [(0, start)]
    extractions = 0

    while pq:
        d_u, u = heapq.heappop(pq)
        if d_u > dist[u]:
            continue  # Lazy deletion of stale heap entries
        extractions += 1
        for v, w in adj[u]:
            cand = d_u + w
            if cand < dist[v]:
                dist[v] = cand
                parent[v] = u
                heapq.heappush(pq, (cand, v))

    return dist, parent, extractions


def bellman_ford_full(graph, synchronous_trace=False):
    """O(|V||E|) Bellman-Ford with mandatory |V|-th negative-cycle check.

    When synchronous_trace=True, relaxes from the previous iteration's snapshot
    so every pass i matches the textbook Loop Invariant trace (Section 6,7
    Slides 51–58).
    """
    nodes = [n["id"] for n in graph["nodes"]]
    edges = graph["edges"]
    start = graph["start"]

    dist = {u: math.inf for u in nodes}
    parent = {u: None for u in nodes}
    dist[start] = 0
    history = [dict(dist)]

    for _ in range(len(nodes) - 1):
        base = dict(dist) if synchronous_trace else dist
        changed = False
        for e in edges:
            u, v, w = e["from"], e["to"], e["weight"]
            if base[u] != math.inf and base[u] + w < dist[v]:
                dist[v] = base[u] + w
                parent[v] = u
                changed = True
        history.append(dict(dist))
        if not changed and not synchronous_trace:
            break

    # Pass |V|: verify no reachable edge can still relax
    for e in edges:
        u, v, w = e["from"], e["to"], e["weight"]
        if dist[u] != math.inf and dist[u] + w < dist[v]:
            raise NegativeCycleError(
                f"Reachable negative-weight cycle detected via edge ({u} -> {v}, w={w})."
            )

    return dist, parent, history


def main():
    graphs = load_graphs()

    print("=== [1] Safe Dijkstra on CLRS Graph {s,t,x,y,z} ===")
    g_dijk = graphs["clrs_dijkstra"]
    dist, parent, pops = dijkstra_safe(g_dijk)
    assert dist == g_dijk["expected_distances"], f"Mismatch: {dist}"
    assert parent == g_dijk["expected_parents"], f"Parent mismatch: {parent}"
    print(f"PASS: dist={dist} | parent={parent} | pops={pops}")

    print("\n=== [2] Weight-Independent Dijkstra on W = 10^9 Triangle ===")
    W = 1_000_000_000
    g_huge = {
        "start": "A",
        "nodes": [{"id": "A"}, {"id": "B"}, {"id": "C"}],
        "edges": [
            {"from": "A", "to": "B", "weight": W},
            {"from": "B", "to": "C", "weight": W // 2},
            {"from": "A", "to": "C", "weight": 2 * W},
        ],
    }
    t0 = time.perf_counter()
    dist_h, _, pops_h = dijkstra_safe(g_huge)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    assert dist_h == {"A": 0, "B": W, "C": W + W // 2}
    assert pops_h == 3
    print(f"PASS: W={W:,} solved in {elapsed_ms:.4f} ms with only {pops_h} heap pops -> {dist_h}")

    print("\n=== [3] Safe Dijkstra Rejects Slide 12 Negative Edge ===")
    g_s12 = graphs["slide12_neg_edge"]
    try:
        dijkstra_safe(g_s12)
        raise AssertionError("Expected ValueError on negative edge!")
    except ValueError as exc:
        print(f"PASS (rejected early): {exc}")

    print("\n=== [4] Full Bellman-Ford on Slide 12 (No Negative Cycle) ===")
    dist, parent, _ = bellman_ford_full(g_s12)
    assert dist == g_s12["expected_distances"], f"Mismatch: {dist}"
    print(f"PASS: dist={dist} | true delta(1,2) = {dist['2']}")

    print("\n=== [5] Full Bellman-Ford on CLRS Fig. 24.4 {s,t,x,y,z} ===")
    g_bf = graphs["clrs_bellman_ford"]
    dist, parent, _ = bellman_ford_full(g_bf)
    assert dist == g_bf["expected_distances"], f"Mismatch: {dist}"
    assert parent == g_bf["expected_parents"], f"Parent mismatch: {parent}"
    print(f"PASS: dist={dist} | parent={parent}")

    print("\n=== [6] Section 6,7 8-Vertex {S, A..G} Pass-by-Pass Loop Invariant ===")
    g_8v = graphs["sec67_8vertex_invariant"]
    dist, parent, hist = bellman_ford_full(g_8v, synchronous_trace=True)
    assert dist == g_8v["expected_distances"], f"Mismatch: {dist}"
    assert hist[3]["A"] == 5 and hist[5]["B"] == 5 and hist[7]["D"] == 9
    for idx, snap in enumerate(hist):
        locked = g_8v["locked_by_iteration"][str(idx)]
        row = " ".join(f"{k}={'∞' if snap[k] == math.inf else snap[k]}" for k in ("S", "G", "F", "A", "E", "B", "C", "D"))
        print(f"  Iter {idx}: {row}  | guaranteed={locked}")
    print(f"PASS: 8-vertex exact match -> {dist}")

    print("\n=== [7] Full Bellman-Ford on Slide 18 (7-Vertex Graph) ===")
    g_s18 = graphs["slide18_7vertex"]
    dist, parent, _ = bellman_ford_full(g_s18)
    assert dist == g_s18["expected_distances"], f"Mismatch: {dist}"
    print(f"PASS: dist={dist}")

    print("\n=== [8] Negative-Cycle Detection on Section 6,7 {A..E} & Algo7 Slide 19 ===")
    for key in ("sec67_neg_cycle_abcde", "slide19_neg_cycle"):
        g_cyc = graphs[key]
        try:
            bellman_ford_full(g_cyc)
            raise AssertionError(f"Expected NegativeCycleError on {key}!")
        except NegativeCycleError as exc:
            print(f"PASS ({key}): {exc}")

    print("\nALL 8 STAGE 13 ASSERTIONS PASSED (exit 0).")


if __name__ == "__main__":
    main()
