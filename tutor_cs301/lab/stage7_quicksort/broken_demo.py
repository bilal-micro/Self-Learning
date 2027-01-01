#!/usr/bin/env python3
"""
CS301 Stage 7 Real Runtime Lab — Broken Quicksort Demonstrations
Reproduces TWO deterministic real-world failures inside the 128MB Docker container:
  1) --mode sorted_overflow : Deterministic Lomuto Quicksort on list(range(2500))
                              -> Triggers real RecursionError (refutes Lec 5 Slide 9!).
  2) --mode all_equal_trap  : RANDOMIZED-QUICKSORT using standard Lomuto PARTITION
                              on [42] * 2500 -> STILL triggers RecursionError / Theta(n^2)!
"""
from __future__ import annotations

import argparse
import random
import sys
import time


# Keep explicit Python recursion limit at default (1000) so depth >= 1000 reliably crashes
DEFAULT_LIMIT = 1000


def lomuto_partition(arr: list[int], p: int, r: int, stats: dict[str, int]) -> int:
    """Standard CLRS Ch. 7 Lomuto PARTITION (uses <= which breaks on all-equal arrays)."""
    pivot = arr[r]
    i = p - 1
    for j in range(p, r):
        stats["comparisons"] += 1
        if arr[j] <= pivot:  # TRAP: all elements == pivot go to the LEFT side!
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i + 1], arr[r] = arr[r], arr[i + 1]
    return i + 1


def quicksort_lomuto(arr: list[int], p: int, r: int, depth: int, stats: dict[str, int]) -> None:
    if depth > stats["max_depth"]:
        stats["max_depth"] = depth
    if p < r:
        q = lomuto_partition(arr, p, r, stats)
        quicksort_lomuto(arr, p, q - 1, depth + 1, stats)
        quicksort_lomuto(arr, q + 1, r, depth + 1, stats)


def randomized_quicksort_lomuto(
    arr: list[int], p: int, r: int, depth: int, stats: dict[str, int]
) -> None:
    if depth > stats["max_depth"]:
        stats["max_depth"] = depth
    if p < r:
        k = random.randint(p, r)
        arr[k], arr[r] = arr[r], arr[k]
        q = lomuto_partition(arr, p, r, stats)
        randomized_quicksort_lomuto(arr, p, q - 1, depth + 1, stats)
        randomized_quicksort_lomuto(arr, q + 1, r, depth + 1, stats)


def run_sorted_overflow(n: int = 2500) -> int:
    print("=" * 72)
    print(f"[FAIL #1] Deterministic Lomuto Quicksort on sorted range({n})")
    print("Refutes Lecture 5 Slide 9 claim that 'decreasing by 1 prevents stack overflow'.")
    print("=" * 72)
    sys.setrecursionlimit(DEFAULT_LIMIT)
    arr = list(range(n))
    stats = {"comparisons": 0, "max_depth": 0}
    t0 = time.perf_counter()
    try:
        quicksort_lomuto(arr, 0, len(arr) - 1, 1, stats)
        print(f"Unexpectedly finished: max_depth={stats['max_depth']}, comps={stats['comparisons']:,}")
        return 0
    except RecursionError as exc:
        dt_ms = (time.perf_counter() - t0) * 1000
        expected_worst_comps = n * (n - 1) // 2
        print(f"CRASHED with real RecursionError: {exc}")
        print(f"  Array size n             : {n}")
        print(f"  Python recursion limit   : {sys.getrecursionlimit()}")
        print(f"  Reached call-stack depth : {stats['max_depth']} (would need {n} frames!)")
        print(f"  Comparisons before crash : {stats['comparisons']:,} (full Theta(n^2) = {expected_worst_comps:,})")
        print(f"  Elapsed before crash     : {dt_ms:.2f} ms")
        return 1


def run_all_equal_trap(n: int = 2500) -> int:
    print("=" * 72)
    print(f"[FAIL #2] RANDOMIZED-QUICKSORT (standard Lomuto <=) on [42] * {n}")
    print("Even random pivot selection CANNOT save Lomuto from all-equal duplicates (Lec 5 Task Q2)!")
    print("=" * 72)
    random.seed(42)
    sys.setrecursionlimit(DEFAULT_LIMIT)
    arr = [42] * n
    stats = {"comparisons": 0, "max_depth": 0}
    t0 = time.perf_counter()
    try:
        randomized_quicksort_lomuto(arr, 0, len(arr) - 1, 1, stats)
        print(f"Unexpectedly finished: max_depth={stats['max_depth']}, comps={stats['comparisons']:,}")
        return 0
    except RecursionError as exc:
        dt_ms = (time.perf_counter() - t0) * 1000
        expected_worst_comps = n * (n - 1) // 2
        print(f"CRASHED with real RecursionError: {exc}")
        print(f"  Array size n             : {n} (all elements equal to 42)")
        print(f"  Why randomization failed : every pivot swap still gives A[j] <= x -> q = r!")
        print(f"  Reached call-stack depth : {stats['max_depth']} (would need {n} frames!)")
        print(f"  Comparisons before crash : {stats['comparisons']:,} (full Theta(n^2) = {expected_worst_comps:,})")
        print(f"  Elapsed before crash     : {dt_ms:.2f} ms")
        return 1


def main() -> int:
    parser = argparse.ArgumentParser(description="CS301 Stage 7 Broken Quicksort Lab")
    parser.add_argument(
        "--mode",
        choices=["sorted_overflow", "all_equal_trap", "all"],
        default="all",
        help="Failure mode to reproduce",
    )
    parser.add_argument("--n", type=int, default=2500, help="Input array size (default: 2500)")
    args = parser.parse_args()

    rc = 0
    if args.mode in ("sorted_overflow", "all"):
        rc = run_sorted_overflow(args.n) or rc
    if args.mode in ("all_equal_trap", "all"):
        rc = run_all_equal_trap(args.n) or rc
    return rc


if __name__ == "__main__":
    raise SystemExit(main())
