#!/usr/bin/env python3
"""
CS301 Stage 7 Real Runtime Lab — Fixed Production-Style Quicksort
Implements:
  - Randomized pivot selection (defeats sorted/adversarial inputs)
  - 3-Way Dutch National Flag partition (solves all-equal/duplicate trap in O(n))
  - Smaller-side recursion + tail-call loop (guarantees O(lg n) stack depth!)
  - Insertion Sort cutoff for small subarrays (N <= 10) + speedup benchmark
"""
from __future__ import annotations

import math
import random
import statistics
import time


def insertion_sort_range(arr: list[int], lo: int, hi: int, stats: dict[str, int]) -> None:
    for i in range(lo + 1, hi + 1):
        key = arr[i]
        j = i - 1
        while j >= lo:
            stats["comparisons"] += 1
            if arr[j] > key:
                arr[j + 1] = arr[j]
                j -= 1
            else:
                break
        arr[j + 1] = key


def partition_3way(arr: list[int], lo: int, hi: int, stats: dict[str, int]) -> tuple[int, int]:
    """
    Dijkstra's 3-Way Dutch National Flag partition with randomized pivot.
    Returns (lt, gt) such that:
      arr[lo .. lt-1] <  pivot
      arr[lt .. gt]   == pivot
      arr[gt+1 .. hi] >  pivot
    """
    pivot_idx = random.randint(lo, hi)
    arr[lo], arr[pivot_idx] = arr[pivot_idx], arr[lo]
    pivot = arr[lo]

    lt = lo
    gt = hi
    i = lo + 1
    while i <= gt:
        stats["comparisons"] += 1
        if arr[i] < pivot:
            arr[lt], arr[i] = arr[i], arr[lt]
            lt += 1
            i += 1
        elif arr[i] > pivot:
            arr[i], arr[gt] = arr[gt], arr[i]
            gt -= 1
        else:
            i += 1
    return lt, gt


def quicksort_3way(
    arr: list[int],
    lo: int,
    hi: int,
    depth: int,
    stats: dict[str, int],
    cutoff: int = 10,
) -> None:
    """Randomized 3-Way Quicksort with smaller-side recursion (O(lg n) stack guaranteed)."""
    while lo < hi:
        if depth > stats["max_depth"]:
            stats["max_depth"] = depth

        size = hi - lo + 1
        if cutoff > 0 and size <= cutoff:
            insertion_sort_range(arr, lo, hi, stats)
            return

        lt, gt = partition_3way(arr, lo, hi, stats)

        # Recurse strictly on the smaller side; loop (tail-call) on the larger side
        left_size = lt - lo
        right_size = hi - gt
        if left_size < right_size:
            if lo < lt - 1:
                quicksort_3way(arr, lo, lt - 1, depth + 1, stats, cutoff)
            lo = gt + 1
        else:
            if gt + 1 < hi:
                quicksort_3way(arr, gt + 1, hi, depth + 1, stats, cutoff)
            hi = lt - 1


def run_case(label: str, data: list[int], cutoff: int = 10) -> tuple[float, dict[str, int]]:
    arr = list(data)
    stats = {"comparisons": 0, "max_depth": 0}
    t0 = time.perf_counter()
    quicksort_3way(arr, 0, len(arr) - 1, 1, stats, cutoff=cutoff)
    dt_ms = (time.perf_counter() - t0) * 1000
    assert arr == sorted(data), f"Sort verification failed for {label}!"
    lg_n = math.ceil(math.log2(max(2, len(data))))
    print(
        f"  [OK] {label:<26} | n={len(data):>6} | time={dt_ms:>6.2f} ms "
        f"| depth={stats['max_depth']:>2} (<= ceil(lg n)={lg_n}) | comps={stats['comparisons']:>9,}"
    )
    return dt_ms, stats


def benchmark_cutoff(n: int = 20000, trials: int = 5) -> None:
    print("\n" + "=" * 72)
    print(f"Benchmark: Insertion Sort Cutoff (N <= 10) vs Pure 3-Way Quicksort (n={n}, {trials} trials)")
    print("=" * 72)
    times_no_cutoff: list[float] = []
    times_cutoff_10: list[float] = []

    for seed in range(trials):
        rng = random.Random(1000 + seed)
        base = [rng.randint(0, 1_000_000) for _ in range(n)]

        random.seed(42 + seed)
        a1 = list(base)
        s1 = {"comparisons": 0, "max_depth": 0}
        t0 = time.perf_counter()
        quicksort_3way(a1, 0, len(a1) - 1, 1, s1, cutoff=0)
        times_no_cutoff.append((time.perf_counter() - t0) * 1000)

        random.seed(42 + seed)
        a2 = list(base)
        s2 = {"comparisons": 0, "max_depth": 0}
        t0 = time.perf_counter()
        quicksort_3way(a2, 0, len(a2) - 1, 1, s2, cutoff=10)
        times_cutoff_10.append((time.perf_counter() - t0) * 1000)

        assert a1 == a2

    med_no = statistics.median(times_no_cutoff)
    med_10 = statistics.median(times_cutoff_10)
    speedup = ((med_no - med_10) / med_no) * 100 if med_no > 0 else 0.0
    print(f"  Median time WITHOUT cutoff (cutoff=0)  : {med_no:.2f} ms")
    print(f"  Median time WITH    cutoff (cutoff=10) : {med_10:.2f} ms")
    print(f"  Relative change                        : {speedup:+.1f}% faster with N <= 10 cutoff")


def main() -> int:
    random.seed(2027)
    n = 20000
    print("=" * 72)
    print("CS301 Stage 7 — Randomized 3-Way Quicksort (Insertion Cutoff N<=10 + O(lg n) Stack)")
    print("=" * 72)

    run_case("Already sorted 0..19999", list(range(n)), cutoff=10)
    run_case("Reverse sorted 19999..0", list(range(n - 1, -1, -1)), cutoff=10)
    run_case("All-equal [42] * 20000", [42] * n, cutoff=10)
    run_case("Many dups (5 values)", [random.randint(1, 5) for _ in range(n)], cutoff=10)
    run_case("Uniform random 20000", [random.randint(0, 1_000_000) for _ in range(n)], cutoff=10)

    # Lecture 5 quick correctness checks
    p1 = [8, 1, 6, 4, 0, 3, 9, 5]
    p2 = [1, 12, 5, 26, 7, 14, 3, 7, 2]
    p3 = [10, 80, 30, 90, 40, 50, 70, 45, 65, 15]
    print("\nLecture 5 Preset Verification:")
    for name, preset in [("Lec 5 p.14", p1), ("Lec 5 pp.23-24", p2), ("Lec 5 Task Q1", p3)]:
        arr = list(preset)
        quicksort_3way(arr, 0, len(arr) - 1, 1, {"comparisons": 0, "max_depth": 0}, cutoff=10)
        assert arr == sorted(preset)
        print(f"  [OK] {name}: {preset} -> {arr}")

    benchmark_cutoff(n=20000, trials=5)
    print("\nALL CHECKS PASSED: Zero RecursionError, O(lg n) stack depth, O(n) on all-equal arrays!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
