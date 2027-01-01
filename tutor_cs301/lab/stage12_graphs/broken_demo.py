#!/usr/bin/env python3
"""
Stage 12 — Failing Runtime Demo (Algo6.pdf + Section 6,7.pdf: Graphs & Traversals)

Deterministically reproduces THREE real failures inside Docker (especially under 128 MB cap):
  --mode oom_matrix : Allocates a 15,000 x 15,000 Python Adjacency Matrix (~1.8 GiB pointers)
                      -> triggers real OS OOMKill (exit 137) inside 128m container or MemoryError.
  --mode no_visited : Runs BFS on the Section 6,7 Slide 16 6-node directed self-loop graph
                      starting at vertex 6 WITHOUT a visited set -> bounces 6 -> 6 -> 6...
                      until hitting a real 2-second SIGALRM timeout.
  --mode push_dfs   : (a) Runs Algo6 Slide 21 push-marked iterative DFS vs Recursive DFS on the
                          chord graph AND Algo6 9-node graph -> FAILS assertions proving divergence
                          and an impossible DFS order.
                      (b) Benchmarks list.pop(0) vs collections.deque.popleft() on V = 40,000
                          proving quadratic O(V^2) slowdown.

Usage:
  python broken_demo.py --mode oom_matrix
  python broken_demo.py --mode no_visited
  python broken_demo.py --mode push_dfs
  python broken_demo.py --mode all   # runs safe modes (no_visited + push_dfs)
"""

import argparse
import collections
import json
import os
import signal
import sys
import time
from typing import Dict, List


SEED_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seed_graphs.json")


def load_adj(graph_key: str) -> Dict[str, List[str]]:
    with open(SEED_PATH, "r", encoding="utf-8") as fh:
        spec = json.load(fh)["graphs"][graph_key]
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


def recursive_dfs(adj: Dict[str, List[str]], start: str) -> List[str]:
    visited = set()
    order: List[str] = []

    def dfs(u: str) -> None:
        visited.add(u)
        order.append(u)
        for v in adj[u]:
            if v not in visited:
                dfs(v)

    dfs(start)
    return order


def push_marked_dfs(adj: Dict[str, List[str]], start: str, reverse_push: bool = False) -> List[str]:
    """Algo6.pdf Slide 21 quirk: marks neighbor visited UPON PUSHING."""
    visited = {start}
    stack = [start]
    order: List[str] = []
    while stack:
        u = stack.pop()
        order.append(u)
        neighbors = list(reversed(adj[u])) if reverse_push else adj[u]
        for v in neighbors:
            if v not in visited:
                visited.add(v)  # BUG: marks before visiting/popping!
                stack.append(v)
    return order


def is_valid_dfs_order(adj: Dict[str, List[str]], order: List[str]) -> tuple:
    """Exact validator: checks whether `order` can be produced by ANY neighbor ordering of true DFS."""
    if not order or order[0] not in adj:
        return False, "Missing or unknown start vertex"
    visited = {order[0]}
    stack = [order[0]]
    for idx in range(1, len(order)):
        nxt = order[idx]
        while stack:
            top = stack[-1]
            unvisited_neighbors = [v for v in adj[top] if v not in visited]
            if nxt in unvisited_neighbors:
                visited.add(nxt)
                stack.append(nxt)
                break
            if unvisited_neighbors:
                return (
                    False,
                    f"At step {idx + 1} ('{nxt}'): cannot backtrack past '{top}' because unvisited "
                    f"adjacent vertex(es) {unvisited_neighbors} still remain and '{nxt}' is not adjacent to '{top}'.",
                )
            stack.pop()
        else:
            return False, f"At step {idx + 1} ('{nxt}'): unreachable from current DFS stack."
    return True, "Valid DFS order"


def mode_oom_matrix() -> int:
    v = 15_000
    est_bytes = v * v * 8  # 8 bytes per Python pointer in list-of-lists
    print(f"=== Failure 1: Dense Adjacency Matrix OOM (V = {v:,}) ===")
    print(f"  Cells required: {v * v:,}  (~{est_bytes / (1024 ** 3):.2f} GiB just for 64-bit pointers!)")
    print("  Inside a 128 MB Docker container, the Linux OOM killer terminates this with exit 137.")
    sys.stdout.flush()
    try:
        matrix = [[0] * v for _ in range(v)]
        print(f"  [NOTE] Host had enough RAM to allocate {len(matrix)} rows ({len(matrix)*len(matrix[0]):,} cells).")
        print("  Run inside Docker with `--memory=128m` to trigger real OS OOMKill (exit 137).")
        del matrix
        return 1
    except MemoryError as exc:
        print(f"  [FAIL AS EXPECTED] MemoryError: {exc}")
        return 1


def mode_no_visited() -> int:
    print("=== Failure 2: BFS on CLRS 6-Node Self-Loop Graph WITHOUT visited Set ===")
    adj = load_adj("clrs_directed_selfloop_6")
    queue = collections.deque(["6"])  # Self-loop 6 -> 6 (Section 6,7.pdf Slide 16)
    steps = 0
    sample: List[str] = []

    def handle_timeout(_signum, _frame):
        raise TimeoutError("SIGALRM: BFS entered infinite self-loop (6 -> 6 -> 6...) without visited set!")

    signal.signal(signal.SIGALRM, handle_timeout)
    signal.alarm(2)
    try:
        while queue:
            u = queue.popleft()
            steps += 1
            if len(sample) < 12:
                sample.append(u)
            for v in adj[u]:
                queue.append(v)  # BUG: no visited check!
    except TimeoutError as exc:
        signal.alarm(0)
        print(f"  First 12 popped nodes: {' -> '.join(sample)} ...")
        print(f"  Total self-loop pops before 2s kill: {steps:,} (queue len = {len(queue)})")
        print(f"  [FAIL AS EXPECTED] {exc}")
        return 1
    finally:
        signal.alarm(0)
    return 0


def mode_push_dfs() -> int:
    print("=== Failure 3a: Push-Time visited in Iterative DFS (Algo6 Slide 21) ===")
    failed = 0

    chord = load_adj("chord_4node")
    rec_chord = recursive_dfs(chord, "A")
    push_chord = push_marked_dfs(chord, "A", reverse_push=False)
    print("  Chord Graph (A-B, A-C, B-C, C-D) — literal Slide 21 loop:")
    print(f"    Recursive DFS       : {rec_chord}")
    print(f"    Push-marked DFS     : {push_chord}")
    try:
        assert push_chord == rec_chord, f"Traversal diverged: {push_chord} != {rec_chord}"
    except AssertionError as exc:
        print(f"  [FAIL AS EXPECTED] AssertionError: {exc}")
        failed += 1

    g9 = load_adj("algo6_9node")
    rec_g9 = recursive_dfs(g9, "A")
    push_g9_rev = push_marked_dfs(g9, "A", reverse_push=True)
    ok_dfs, reason = is_valid_dfs_order(g9, push_g9_rev)
    print("\n  Algo6 9-Node Graph {A..I} — even WITH reversed push order:")
    print(f"    Recursive DFS       : {rec_g9}")
    print(f"    Push-marked (rev)   : {push_g9_rev}")
    print(f"    Valid DFS for ANY neighbor ordering? {ok_dfs}")
    try:
        assert ok_dfs, reason
    except AssertionError as exc:
        print(f"  [FAIL AS EXPECTED] AssertionError: {exc}")
        failed += 1

    print("\n=== Failure 3b: Queue via list.pop(0) O(V^2) vs deque.popleft() O(V) ===")
    n = 40_000
    t0 = time.perf_counter()
    dq = collections.deque(range(n))
    while dq:
        dq.popleft()
    ms_deque = (time.perf_counter() - t0) * 1000.0

    t0 = time.perf_counter()
    lst = list(range(n))
    while lst:
        lst.pop(0)  # O(n) shift on every single dequeue -> O(n^2) total!
    ms_list = (time.perf_counter() - t0) * 1000.0

    ratio = ms_list / max(ms_deque, 1e-6)
    print(f"  V = {n:,} dequeues:")
    print(f"    collections.deque.popleft() : {ms_deque:8.2f} ms  (O(1) each -> O(V))")
    print(f"    list.pop(0)                 : {ms_list:8.2f} ms  (O(V) shift each -> O(V^2))")
    print(f"    Slowdown factor             : {ratio:8.1f}x slower!")
    if ratio > 10:
        print("  [FAIL AS EXPECTED] list.pop(0) silently degraded linear BFS into quadratic runtime!")
        failed += 1

    return 1 if failed >= 2 else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Stage 12 Broken Graph Runtime Demos")
    parser.add_argument(
        "--mode",
        choices=["oom_matrix", "no_visited", "push_dfs", "all"],
        default="push_dfs",
        help="Failure mode to reproduce ('all' runs no_visited + push_dfs safely; run oom_matrix explicitly inside 128m container).",
    )
    args = parser.parse_args()

    if args.mode == "oom_matrix":
        return mode_oom_matrix()
    if args.mode == "no_visited":
        return mode_no_visited()
    if args.mode == "push_dfs":
        return mode_push_dfs()

    rc1 = mode_no_visited()
    print()
    rc2 = mode_push_dfs()
    return 1 if (rc1 or rc2) else 0


if __name__ == "__main__":
    sys.exit(main())
