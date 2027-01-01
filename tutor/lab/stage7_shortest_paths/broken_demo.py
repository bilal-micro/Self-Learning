"""Stage 7 Broken Demo — Single-Source Shortest Paths (Algo7.pdf).

Deterministically reproduces TWO real algorithmic failures:
  1. Standard Dijkstra (locking settled set S) on Algo7 Slide 12 negative-edge
     graph silently corrupts d[2] = 3 instead of true shortest path -3.
  2. Bellman-Ford omitting the |V|-th negative-cycle check pass on Algo7
     Slide 19 returns meaningless numbers that decay forever (-2, -4, -6, ...).

Expected exit code: 1 (non-zero, proving both failures occurred).
"""

import heapq
import json
import math
import sys
from pathlib import Path

SEED_PATH = Path(__file__).parent / "seed_graphs.json"


def load_graphs():
    with SEED_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)["graphs"]


def buggy_dijkstra_no_neg_guard(graph):
    """Standard textbook Dijkstra with NO negative-weight guard.

    Once a vertex is popped into finalized set S, it is never reconsidered.
    """
    nodes = [n["id"] for n in graph["nodes"]]
    adj = {u: [] for u in nodes}
    for e in graph["edges"]:
        adj[e["from"]].append((e["to"], e["weight"]))

    start = graph["start"]
    dist = {u: math.inf for u in nodes}
    dist[start] = 0
    settled = set()
    pq = [(0, start)]

    while pq:
        d_u, u = heapq.heappop(pq)
        if u in settled:
            continue
        settled.add(u)  # Permanently locked!
        for v, w in adj[u]:
            if v in settled:
                continue  # Never re-opens vertex 2 after 4->2 (-10) arrives!
            if d_u + w < dist[v]:
                dist[v] = d_u + w
                heapq.heappush(pq, (dist[v], v))

    return dist


def buggy_bellman_ford_no_cycle_check(graph, extra_cycles=0):
    """Bellman-Ford that omits the final |V|-th negative-cycle check."""
    nodes = [n["id"] for n in graph["nodes"]]
    edges = graph["edges"]
    start = graph["start"]

    dist = {u: math.inf for u in nodes}
    dist[start] = 0

    total_passes = (len(nodes) - 1) + extra_cycles
    for _ in range(total_passes):
        for e in edges:
            u, v, w = e["from"], e["to"], e["weight"]
            if dist[u] != math.inf and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist


def main():
    graphs = load_graphs()
    failures = 0

    print("=== [FAILURE 1] Unchecked Dijkstra on Algo7 Slide 12 ===")
    s12 = graphs["slide12_neg_edge"]
    got = buggy_dijkstra_no_neg_guard(s12)
    expected_d2 = s12["expected_distances"]["2"]
    print(f"Returned distances: {got}")
    try:
        assert got["2"] == expected_d2, (
            f"SILENT WRONG ANSWER: got d[2]={got['2']}, expected {expected_d2} "
            "(vertex 2 was permanently locked in S before 1->3->4->2 = -3!)"
        )
    except AssertionError as exc:
        print(f"FAIL: {exc}")
        failures += 1

    print("\n=== [FAILURE 2] Bellman-Ford Omitting Pass |V| on Algo7 Slide 19 ===")
    s19 = graphs["slide19_neg_cycle"]
    d_v_minus_1 = buggy_bellman_ford_no_cycle_check(s19, extra_cycles=0)
    print(f"After |V|-1 = 3 passes (blindly returned!): {d_v_minus_1}")

    print("Running extra passes to prove distances decay infinitely around 2->4->3->2 (-2):")
    for extra in (1, 2, 3, 4, 5):
        d_extra = buggy_bellman_ford_no_cycle_check(s19, extra_cycles=extra)
        print(f"  pass {3 + extra}: d[2]={d_extra['2']}, d[3]={d_extra['3']}, d[4]={d_extra['4']}")

    d_after_v = buggy_bellman_ford_no_cycle_check(s19, extra_cycles=1)
    try:
        assert d_after_v == d_v_minus_1, (
            "NEGATIVE CYCLE MISSED: pass |V| still relaxed edges! "
            f"d[2] dropped from {d_v_minus_1['2']} to {d_after_v['2']} (cycle weight = -2)."
        )
    except AssertionError as exc:
        print(f"FAIL: {exc}")
        failures += 1

    print(f"\nSummary: reproduced {failures} / 2 deterministic failures.")
    sys.exit(1 if failures > 0 else 0)


if __name__ == "__main__":
    main()
