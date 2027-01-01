"""Stage 13 Broken Demo — Single-Source Shortest Paths (Algo7.pdf & Section 6,7.pdf).

Deterministically reproduces THREE real algorithmic failures:
  1. (--mode weighted_bfs) Naive edge-subdivision BFS on a 3-vertex triangle
     with weights (10M, 5M, 20M) blows past a 2-second SIGALRM timeout / 128MB
     RAM budget trying to materialize ~35M dummy unit vertices — while Dijkstra
     solves the exact same 3 nodes in < 0.1 ms!
  2. (--mode neg_dijkstra) Standard Dijkstra (locking settled set S) on Algo7
     Slide 12 silently corrupts d[2] = 3 instead of true shortest path -3.
  3. (--mode unchecked_cycle) Bellman-Ford omitting pass |V| on Section 6,7
     {A..E} negative cycle (D->E:5, E->C:3, C->D:-10, sum = -2) logs endless
     decay (-2, -4, -6, ...) and misses the negative cycle!

Default --mode all runs all three and exits non-zero (compatible with verify_all.py).
"""

import argparse
from collections import deque
import heapq
import json
import math
import signal
import sys
import time
from pathlib import Path

SEED_PATH = Path(__file__).parent / "seed_graphs.json"


def load_graphs():
    with SEED_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)["graphs"]


class AlarmTimeout(TimeoutError):
    """Raised when SIGALRM fires on runaway pseudo-polynomial subdivision."""


def _alarm_handler(_signum, _frame):
    raise AlarmTimeout("SIGALRM (2s): Weighted-BFS subdivision timed out!")


def fast_dijkstra_reference(graph):
    """O((V+E) log V) reference Dijkstra proving weight independence."""
    nodes = [n["id"] for n in graph["nodes"]]
    adj = {u: [] for u in nodes}
    for e in graph["edges"]:
        adj[e["from"]].append((e["to"], e["weight"]))
    start = graph["start"]
    dist = {u: math.inf for u in nodes}
    dist[start] = 0
    pq = [(0, start)]
    pops = 0
    while pq:
        d_u, u = heapq.heappop(pq)
        if d_u > dist[u]:
            continue
        pops += 1
        for v, w in adj[u]:
            if d_u + w < dist[v]:
                dist[v] = d_u + w
                heapq.heappush(pq, (dist[v], v))
    return dist, pops


def demo_weighted_bfs(graphs):
    print("=== [FAILURE 1] Naive Edge-Subdivision BFS on 3-Node Triangle (W=10,000,000) ===")
    tri = graphs["large_weight_triangle"]

    # First prove Dijkstra solves it in microseconds independent of W!
    t0 = time.perf_counter()
    d_fast, pops = fast_dijkstra_reference(tri)
    dijk_ms = (time.perf_counter() - t0) * 1000.0
    print(f"Reference heapq Dijkstra: {d_fast} | pops={pops} | elapsed={dijk_ms:.4f} ms")

    # Now attempt naive edge-subdivision BFS (Section 6,7 Slides 24, 27–31)
    # Undirected triangle edges: A-B (10M), B-C (5M), A-C (20M) => 34,999,997 dummy nodes!
    undirected = [("A", "B", 10_000_000), ("B", "C", 5_000_000), ("A", "C", 20_000_000)]
    expected_dummies = sum(w - 1 for _, _, w in undirected)
    print(f"Subdivision requires {expected_dummies:,} dummy nodes on just 3 real vertices...")

    adj = {"A": [], "B": [], "C": []}
    next_id = 0
    failed = False
    old_handler = signal.signal(signal.SIGALRM, _alarm_handler)
    signal.alarm(2)
    t_bfs = time.perf_counter()
    try:
        for u, v, w in undirected:
            prev = u
            for _ in range(w - 1):
                dummy = f"d{next_id}"
                next_id += 1
                adj[dummy] = [prev]
                adj[prev].append(dummy)
                prev = dummy
            adj[prev].append(v)
            adj[v].append(prev)
        # If memory/time somehow survived, run BFS
        q = deque([("A", 0)])
        seen = {"A"}
        while q:
            u, d = q.popleft()
            if u == "C":
                break
            for nxt in adj[u]:
                if nxt not in seen:
                    seen.add(nxt)
                    q.append((nxt, d + 1))
    except (AlarmTimeout, MemoryError) as exc:
        elapsed_s = time.perf_counter() - t_bfs
        print(
            f"FAIL: {type(exc).__name__} after {elapsed_s:.2f}s while creating dummy node "
            f"#{next_id:,} / {expected_dummies:,} ({next_id / expected_dummies * 100:.2f}% done)!"
        )
        failed = True
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, old_handler)
    return failed


def buggy_dijkstra_no_neg_guard(graph):
    """Standard textbook Dijkstra with NO negative-weight guard."""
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


def demo_neg_dijkstra(graphs):
    print("\n=== [FAILURE 2] Unchecked Dijkstra on Algo7 Slide 12 ===")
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
        return True
    return False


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


def demo_unchecked_cycle(graphs):
    print("\n=== [FAILURE 3] Bellman-Ford Omitting Pass |V| on Section 6,7 {A..E} Negative Cycle ===")
    cyc = graphs["sec67_neg_cycle_abcde"]
    base_passes = len(cyc["nodes"]) - 1
    d_v_minus_1 = buggy_bellman_ford_no_cycle_check(cyc, extra_cycles=0)
    print(f"After |V|-1 = {base_passes} passes (blindly returned!): {d_v_minus_1}")

    print("Running extra passes to prove endless decay around D->E(5)->C(3)->D(-10) = -2:")
    for extra in (1, 2, 3, 4, 5):
        d_extra = buggy_bellman_ford_no_cycle_check(cyc, extra_cycles=extra)
        print(
            f"  pass {base_passes + extra}: d[D]={d_extra['D']}, d[E]={d_extra['E']}, d[C]={d_extra['C']}"
        )

    d_after_v = buggy_bellman_ford_no_cycle_check(cyc, extra_cycles=1)
    try:
        assert d_after_v == d_v_minus_1, (
            "NEGATIVE CYCLE MISSED: pass |V| still relaxed edges! "
            f"d[D] dropped from {d_v_minus_1['D']} to {d_after_v['D']} (cycle sum = -2)."
        )
    except AssertionError as exc:
        print(f"FAIL: {exc}")
        return True
    return False


def main():
    parser = argparse.ArgumentParser(description="Stage 13 Broken Demo (3 real failures)")
    parser.add_argument(
        "--mode",
        choices=["weighted_bfs", "neg_dijkstra", "unchecked_cycle", "all"],
        default="all",
        help="Select which deterministic failure to reproduce (default: all).",
    )
    args = parser.parse_args()
    graphs = load_graphs()

    failures = 0
    total = 0
    if args.mode in ("weighted_bfs", "all"):
        total += 1
        failures += int(demo_weighted_bfs(graphs))
    if args.mode in ("neg_dijkstra", "all"):
        total += 1
        failures += int(demo_neg_dijkstra(graphs))
    if args.mode in ("unchecked_cycle", "all"):
        total += 1
        failures += int(demo_unchecked_cycle(graphs))

    print(f"\nSummary: reproduced {failures} / {total} deterministic failures.")
    sys.exit(1 if failures > 0 else 0)


if __name__ == "__main__":
    main()
