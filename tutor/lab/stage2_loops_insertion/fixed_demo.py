#!/usr/bin/env python3
"""
Stage 2 — Fixed Runtime Demo & Verification Suite
(Algo2.pdf Section 2 + CLRS Ch. 2.1–2.2 Insertion Sort & Loop Invariants)

Verifies:
  1. Safe geometric doubling loop (starts at i = 1 -> O(log n)).
  2. Modulo Euclid GCD on (1, 80_000_000) -> <= 2 steps, instant!
  3. Instrumented Insertion Sort with Loop Invariant assertions at every step:
     - CLRS Fig. 2.2 [5, 2, 4, 6, 1, 3] -> sum(tj) == 14, shifts == 9
     - Best Case (sorted) -> sum(tj) == n - 1, shifts == 0
     - Worst Case (reverse sorted) -> sum(tj) == n(n+1)/2 - 1, shifts == n(n-1)/2
     - Stability check: `>` preserves relative order of equal keys vs `>=`
  4. All 6 Algo2.pdf (pp. 18–19) practice tasks across n = 100, 1000, 10000.

Expected exit code: 0.
"""

from __future__ import annotations

import math
import sys
import time
from collections import Counter
from typing import Any


def safe_geometric_doubling(n: int) -> int:
    steps = 0
    i = 1
    while i < n:
        steps += 1
        i *= 2
    return steps


def modulo_euclid_gcd(a: int, b: int) -> tuple[int, int]:
    """O(log min(a, b)) Euclid algorithm without pre-swap (at most 2 steps on (1, N))."""
    steps = 0
    while b != 0:
        a, b = b, a % b
        steps += 1
    return a, steps


def insertion_sort_instrumented(arr: list[int], check_invariant: bool = True) -> dict[str, Any]:
    """1-based CLRS mental model implemented safely in 0-based Python."""
    a = list(arr)
    n = len(a)
    tj_list: list[int] = []
    shifts_list: list[int] = []

    for j in range(1, n):  # corresponds to CLRS j = 2..n
        if check_invariant:
            prefix = a[:j]
            assert prefix == sorted(prefix), f"Loop invariant violated before j={j+1}: {prefix}"
            assert Counter(a) == Counter(arr), "Permutation invariant violated!"

        key = a[j]
        i = j - 1
        tj = 1  # Final failed check always counts as 1
        shifts = 0
        while i >= 0 and a[i] > key:
            a[i + 1] = a[i]
            i -= 1
            tj += 1
            shifts += 1
        a[i + 1] = key
        tj_list.append(tj)
        shifts_list.append(shifts)

    if check_invariant:
        assert a == sorted(arr), f"Termination invariant failed: {a}"
        assert Counter(a) == Counter(arr), "Termination permutation failed!"

    return {
        "sorted": a,
        "tj": tj_list,
        "shifts": shifts_list,
        "sum_tj": sum(tj_list),
        "sum_shifts": sum(shifts_list),
    }


def insertion_sort_records(records: list[tuple[int, str]], strict_gt: bool = True) -> list[tuple[int, str]]:
    a = list(records)
    for j in range(1, len(a)):
        key = a[j]
        i = j - 1
        while i >= 0 and (a[i][0] > key[0] if strict_gt else a[i][0] >= key[0]):
            a[i + 1] = a[i]
            i -= 1
        a[i + 1] = key
    return a


# ---- All 6 Tasks from Algo2.pdf pp. 18–19 (verified against rendered PNGs) ----

def task1_count(n: int) -> int:
    c = 0
    i = 0
    while i < n:
        c += 1
        i += 2
    j = n
    while j > 1:
        c += 1
        j //= 2
    return c


def task2_count(n: int) -> int:
    c = 0
    half = n // 2
    for i in range(n):
        if i < half:
            c += 1
        else:
            # Exact count of inner `for j in range(n): c += 1` (verified below at n<=1000)
            c += n
    return c


def task2_explicit_verify(n: int) -> int:
    c = 0
    for i in range(n):
        if i < n // 2:
            c += 1
        else:
            for _j in range(n):
                c += 1
    return c


def task3_count(n: int) -> int:
    c = 0
    i = 1
    while i < n:
        j = n
        while j > i:
            c += 1
            j //= 2
        i *= 2
    return c


def task4_count(n: int) -> int:
    c = 0
    i = 1
    while i * i < n:
        j = 1
        while j < n:
            c += 1
            j *= 2
        i += 1
    return c


def task5_count(n: int) -> int:
    c = 0
    for i in range(1, n):
        j = i
        while j > 1:
            c += 1
            j //= 2
    return c


def task6_count(n: int) -> int:
    c = 0
    for i in range(n):
        if i % 3 == 0:
            j = 1
            while j < n:
                c += 1
                j *= 2
        else:
            c += 1
    return c


def main() -> int:
    print("=== 1. Safe Geometric Doubling (i = 1) ===")
    steps_1024 = safe_geometric_doubling(1024)
    assert steps_1024 == 10, f"Expected 10 doublings, got {steps_1024}"
    print(f"  n = 1024 -> {steps_1024} iterations == log2(1024)  [OK]")

    print("\n=== 2. Modulo Euclid GCD on (1, 80,000,000) ===")
    t0 = time.perf_counter()
    g, g_steps = modulo_euclid_gcd(1, 80_000_000)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    assert g == 1 and g_steps <= 2
    print(f"  GCD(1, 80,000,000) = {g} in {g_steps} steps ({elapsed_ms:.4f} ms)  [OK]")

    print("\n=== 3. Instrumented Insertion Sort & Loop Invariant Checks ===")
    fig22 = insertion_sort_instrumented([5, 2, 4, 6, 1, 3])
    assert fig22["sorted"] == [1, 2, 3, 4, 5, 6]
    assert fig22["tj"] == [2, 2, 1, 5, 4]
    assert fig22["sum_tj"] == 14 and fig22["sum_shifts"] == 9
    print(f"  CLRS Fig. 2.2 [5,2,4,6,1,3]: tj={fig22['tj']}, sum(tj)=14, shifts=9  [OK]")

    for n in (6, 25, 100):
        best = insertion_sort_instrumented(list(range(1, n + 1)))
        assert best["sum_tj"] == n - 1 and best["sum_shifts"] == 0

        worst = insertion_sort_instrumented(list(range(n, 0, -1)))
        expected_sum_tj = n * (n + 1) // 2 - 1
        expected_shifts = n * (n - 1) // 2
        assert worst["sum_tj"] == expected_sum_tj
        assert worst["sum_shifts"] == expected_shifts
        print(
            f"  n={n:>3}: Best sum(tj)={best['sum_tj']} (==n-1), "
            f"Worst sum(tj)={worst['sum_tj']} (==n(n+1)/2-1), "
            f"shifts={worst['sum_shifts']} (==n(n-1)/2)  [OK]"
        )

    print("\n=== 4. Stability Check: A[i] > key vs A[i] >= key ===")
    dups = [(31, "31a"), (41, "41a"), (59, "59"), (26, "26"), (41, "41b"), (58, "58")]
    stable = insertion_sort_records(dups, strict_gt=True)
    unstable = insertion_sort_records(dups, strict_gt=False)
    stable_41 = [tag for val, tag in stable if val == 41]
    unstable_41 = [tag for val, tag in unstable if val == 41]
    assert stable_41 == ["41a", "41b"]
    assert unstable_41 == ["41b", "41a"]
    print(f"  `>`  (stable):   41 order = {stable_41}  [OK]")
    print(f"  `>=` (unstable): 41 order = {unstable_41}  [CONFIRMED BUG]")

    print("\n=== 5. Algo2.pdf pp. 18–19 — All 6 Tasks Verified (n = 100, 1000, 10000) ===")
    assert task2_count(100) == task2_explicit_verify(100)
    assert task2_count(1000) == task2_explicit_verify(1000)

    tasks = [
        ("Task 1: O(n) + O(log n) = O(n)", task1_count, lambda x: x),
        ("Task 2: if/else nested = O(n^2)", task2_count, lambda x: x * x),
        ("Task 3: i*=2, j/=2 = O(log^2 n)", task3_count, lambda x: math.log2(x) ** 2),
        ("Task 4: i*i<n, j*=2 = O(sqrt(n) log n)", task4_count, lambda x: math.sqrt(x) * math.log2(x)),
        ("Task 5: i<n, j=i j/=2 = O(n log n)", task5_count, lambda x: x * math.log2(x)),
        ("Task 6: i%3==0 -> log n = O(n log n)", task6_count, lambda x: x * math.log2(x)),
    ]

    print(f"  {'Task':<42} {'n=100':>10} {'n=1000':>10} {'n=10000':>12}  {'Ratio(10k)':>10}")
    print("  " + "-" * 90)
    for label, fn, theory in tasks:
        c100, c1k, c10k = fn(100), fn(1000), fn(10000)
        ratio = c10k / theory(10000)
        assert 0.1 < ratio < 5.0, f"Unexpected ratio for {label}: {ratio}"
        print(f"  {label:<42} {c100:>10,} {c1k:>10,} {c10k:>12,}  {ratio:>10.3f}")

    print("\nALL STAGE 2 ASSERTIONS PASSED (exit 0).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
