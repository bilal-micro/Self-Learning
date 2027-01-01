"""Stage 7 Fixed Demo — Production Dijkstra & Full Bellman-Ford (Algo7.pdf).

Demonstrates:
  - Production min-heap Dijkstra (heapq, O((V+E) log V)) with explicit negative-
    weight guard raising ValueError immediately on any w < 0.
  - Full Bellman-Ford (O(|V||E|)) with mandatory |V|-th pass negative-cycle
    detection raising NegativeCycleError.
  - Exact verification against all 5 Algo7.pdf graphs in seed_graphs.json.

Expected exit code: 0.
"""

import heapq
import json
import math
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

    while pq:
        d_u, u = heapq.heappop(pq)
        if d_u > dist[u]:
            continue  # Lazy deletion of stale heap entries
        for v, w in adj[u]:
            cand = d_u + w
            if cand < dist[v]:
                dist[v] = cand
                parent[v] = u
                heapq.heappush(pq, (cand, v))

    return dist, parent


def bellman_ford_full(graph):
    """O(|V||E|) Bellman-Ford with mandatory |V|-th negative-cycle check."""
    nodes = [n["id"] for n in graph["nodes"]]
    edges = graph["edges"]
    start = graph["start"]

    dist = {u: math.inf for u in nodes}
    parent = {u: None for u in nodes}
    dist[start] = 0

    for _ in range(len(nodes) - 1):
        changed = False
        for e in edges:
            u, v, w = e["from"], e["to"], e["weight"]
            if dist[u] != math.inf and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u
                changed = True
        if not changed:
            break  # Early exit optimization when already converged

    # Pass |V|: verify no reachable edge can still relax
    for e in edges:
        u, v, w = e["from"], e["to"], e["weight"]
        if dist[u] != math.inf and dist[u] + w < dist[v]:
            raise NegativeCycleError(
                f"Reachable negative-weight cycle detected via edge ({u} -> {v}, w={w})."
            )

    return dist, parent


def main():
    graphs = load_graphs()

    print("=== [1] Safe Dijkstra on CLRS Graph {s,t,x,y,z} ===")
    g_dijk = graphs["clrs_dijkstra"]
    dist, parent = dijkstra_safe(g_dijk)
    assert dist == g_dijk["expected_distances"], f"Mismatch: {dist}"
    assert parent == g_dijk["expected_parents"], f"Parent mismatch: {parent}"
    print(f"PASS: dist={dist} | parent={parent}")

    print("\n=== [2] Safe Dijkstra Rejects Slide 12 Negative Edge ===")
    g_s12 = graphs["slide12_neg_edge"]
    try:
        dijkstra_safe(g_s12)
        raise AssertionError("Expected ValueError on negative edge!")
    except ValueError as exc:
        print(f"PASS (rejected early): {exc}")

    print("\n=== [3] Full Bellman-Ford on Slide 12 (No Negative Cycle) ===")
    dist, parent = bellman_ford_full(g_s12)
    assert dist == g_s12["expected_distances"], f"Mismatch: {dist}"
    print(f"PASS: dist={dist} | true delta(1,2) = {dist['2']}")

    print("\n=== [4] Full Bellman-Ford on CLRS Fig. 24.4 {s,t,x,y,z} ===")
    g_bf = graphs["clrs_bellman_ford"]
    dist, parent = bellman_ford_full(g_bf)
    assert dist == g_bf["expected_distances"], f"Mismatch: {dist}"
    assert parent == g_bf["expected_parents"], f"Parent mismatch: {parent}"
    print(f"PASS: dist={dist} | parent={parent}")

    print("\n=== [5] Full Bellman-Ford on Slide 18 (7-Vertex Graph) ===")
    g_s18 = graphs["slide18_7vertex"]
    dist, parent = bellman_ford_full(g_s18)
    assert dist == g_s18["expected_distances"], f"Mismatch: {dist}"
    print(f"PASS: dist={dist}")

    print("\n=== [6] Full Bellman-Ford Detects Slide 19 Negative Cycle ===")
    g_s19 = graphs["slide19_neg_cycle"]
    try:
        bellman_ford_full(g_s19)
        raise AssertionError("Expected NegativeCycleError on Slide 19!")
    except NegativeCycleError as exc:
        print(f"PASS (caught cycle in pass |V|): {exc}")

    print("\nALL 6 STAGE 7 ASSERTIONS PASSED (exit 0).")


if __name__ == "__main__":
    main()
