#!/usr/bin/env python3
"""Stage 10 (Dynamic Programming) — Deterministic Real Failure Demos.

Modes:
  --mode unmemoized_dag    Naive recursive shortest-path on a 26-stage 2-node-per-stage DAG
                           without memoization -> 2^26 redundant evaluations hitting 2s SIGALRM timeout.
  --mode myopic_inventory  Greedy period-by-period production (produce == demand) on Lecture 7's
                           Airplane Inventory problem -> outputs 47 and fails optimality assertion (47 != 33).
"""
from __future__ import annotations

import argparse
import signal
import sys
import time


class LabTimeoutError(RuntimeError):
    pass


def _handle_alarm(_signum: int, _frame) -> None:
    raise LabTimeoutError("SIGALRM: exceeded 2.0s execution budget")


def build_layered_dag(stages: int = 26) -> dict[tuple[int, int], list[tuple[tuple[int, int], int]]]:
    """Each stage s has 2 nodes (s, 0) and (s, 1); each node connects to both nodes in stage s+1."""
    adj: dict[tuple[int, int], list[tuple[tuple[int, int], int]]] = {}
    for s in range(stages):
        for i in (0, 1):
            w0 = 3 if (s + i) % 2 == 0 else 5
            w1 = 4 if (s + i) % 2 == 0 else 2
            adj[(s, i)] = [((s + 1, 0), w0), ((s + 1, 1), w1)]
    adj[(stages, 0)] = []
    adj[(stages, 1)] = []
    return adj


def run_unmemoized_dag(stages: int = 26) -> int:
    print(f"[FAIL #1] unmemoized_dag: naive recursion on {stages}-stage 2-node DAG (O(2^{stages}) calls)")
    adj = build_layered_dag(stages)
    target_stage = stages
    calls = 0

    def sp_naive(node: tuple[int, int]) -> int:
        nonlocal calls
        calls += 1
        if node[0] == target_stage:
            return 0
        return min(w + sp_naive(nxt) for nxt, w in adj[node])

    signal.signal(signal.SIGALRM, _handle_alarm)
    signal.alarm(2)
    t0 = time.perf_counter()
    try:
        ans = sp_naive((0, 0))
        signal.alarm(0)
        elapsed = (time.perf_counter() - t0) * 1000
        print(f"Finished unexpectedly: ans={ans}, calls={calls:,}, elapsed={elapsed:.1f}ms")
        return 0
    except LabTimeoutError as exc:
        signal.alarm(0)
        elapsed = time.perf_counter() - t0
        print(f"TIMEOUT TRIGGERED: {exc}")
        print(f"Redundant recursive evaluations before kill: {calls:,} in {elapsed:.2f}s")
        print("Root cause: overlapping subproblems recomputed exponentially without a DP table/memo.")
        return 124


def run_myopic_inventory() -> int:
    print("[FAIL #2] myopic_inventory: greedy produce == demand on Lecture 7 p.26 Airplane Inventory")
    demands = [1, 2, 1]
    unit_costs = [3, 5, 4]
    setup_cost = 10
    optimal_expected = 33

    schedule = list(demands)
    total_cost = sum(
        (setup_cost + unit_costs[t] * schedule[t]) if schedule[t] > 0 else 0
        for t in range(len(demands))
    )
    print(f"Greedy schedule: {schedule}")
    for t, q in enumerate(schedule, start=1):
        c = setup_cost + unit_costs[t - 1] * q if q > 0 else 0
        print(f"  Period {t}: produce {q} -> setup({setup_cost}) + {q}*{unit_costs[t - 1]} = {c}")
    print(f"Total greedy cost: {total_cost} (expected optimal DP cost: {optimal_expected})")
    if total_cost != optimal_expected:
        print(f"ASSERTION FAILED: {total_cost} != {optimal_expected} (overpaid by {total_cost - optimal_expected}!)")
        print("Root cause: myopic greedy paid 3 setup fees instead of batching Period 2 demand into Period 1.")
        return 1
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Stage 10 DP broken demos")
    parser.add_argument(
        "--mode",
        choices=["unmemoized_dag", "myopic_inventory", "all"],
        default="all",
        help="Which failure mode to run",
    )
    parser.add_argument("--stages", type=int, default=26, help="Number of stages for unmemoized_dag")
    args = parser.parse_args()

    rc = 0
    if args.mode in ("unmemoized_dag", "all"):
        rc = run_unmemoized_dag(args.stages) or rc
    if args.mode in ("myopic_inventory", "all"):
        rc = run_myopic_inventory() or rc
    return rc


if __name__ == "__main__":
    sys.exit(main())
