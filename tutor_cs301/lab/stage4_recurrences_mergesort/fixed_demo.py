#!/usr/bin/env python3
"""Stage 4 verified implementations:
1. CLRS Merge Sort with infinity sentinels on all Lecture 2/3 datasets + empirical n log n scaling.
2. Stack-safe iterative solver for T(n) = T(n-1) + 1 (n = 100,000).
3. Memoized solver for T(n) = 2T(n-1) + 1 verifying exact 2^(n+1) - 1 calls on small n + instant n=29.
4. Verification of T(n-1)+n, T(n-1)+log n, and Slide 11 erratum T(n-2)+1 = Theta(n).
"""
from __future__ import annotations

import math
import time
from functools import lru_cache


def merge_with_sentinels(A: list[int], p: int, q: int, r: int) -> int:
    """CLRS 2.3 MERGE(A, p, q, r) using 0-based indices with math.inf sentinels.

    Returns exact comparison count performed during this merge.
    """
    n1 = q - p + 1  # Correct formula (NOT q - p - 1!)
    n2 = r - q
    L = A[p : q + 1] + [math.inf]
    R = A[q + 1 : r + 1] + [math.inf]
    assert len(L) == n1 + 1 and len(R) == n2 + 1

    i = 0
    j = 0
    comparisons = 0
    for k in range(p, r + 1):
        comparisons += 1
        if L[i] <= R[j]:
            A[k] = L[i]
            i += 1
        else:
            A[k] = R[j]
            j += 1
    return comparisons


def merge_sort(A: list[int], p: int = 0, r: int | None = None) -> int:
    """CLRS 2.3 MERGE-SORT returning total comparison count."""
    if r is None:
        r = len(A) - 1
    if p >= r:
        return 0
    q = (p + r) // 2
    comps = 0
    comps += merge_sort(A, p, q)
    comps += merge_sort(A, q + 1, r)
    comps += merge_with_sentinels(A, p, q, r)
    return comps


def test_linear_iterative(n: int) -> int:
    """Stack-safe iterative solution for T(n) = T(n-1) + 1, T(0) = 1."""
    acc = 1
    for _ in range(n):
        acc += 1
    return acc


def count_unmemoized_2t_calls(n: int) -> tuple[int, int]:
    """Counts exact recursive calls for small n to verify 2^(n+1) - 1."""
    calls = 0

    def rec(k: int) -> int:
        nonlocal calls
        calls += 1
        if k <= 0:
            return 1
        return rec(k - 1) + rec(k - 1) + 1

    val = rec(n)
    return val, calls


@lru_cache(maxsize=None)
def exp_recurrence_memo(n: int) -> int:
    """Memoized T(n) = 2T(n-1) + 1, T(0) = 1 -> O(n) time instead of O(2^n)."""
    if n <= 0:
        return 1
    return 2 * exp_recurrence_memo(n - 1) + 1


def solve_t_minus_2(n: int) -> int:
    """Iterative verification of Algo4.pdf Slide 11 erratum: T(n) = T(n-2) + 1, T(<=0) = 1."""
    steps = 0
    while n > 0:
        n -= 2
        steps += 1
    return 1 + steps


def verify_all() -> int:
    print("=== 1) Merge Sort with Infinity Sentinels (Lecture 2 & 3 Datasets) ===")
    datasets = {
        "Lec 3 (pp. 9-21)": [99, 6, 86, 15, 58, 35, 86, 4, 0],
        "Lec 2 (p. 36)": [38, 16, 27, 39, 12, 27],
        "Lec 2 (Assn 2.3-1)": [3, 41, 52, 26, 38, 57, 9, 49],
    }
    for name, raw in datasets.items():
        arr = list(raw)
        comps = merge_sort(arr)
        expected = sorted(raw)
        assert arr == expected, f"Mismatch on {name}: {arr} != {expected}"
        print(f"[PASS] {name:20s} -> {arr}  (comparisons={comps}, n={len(raw)})")

    print("\n=== 2) Empirical Merge Sort Scaling: comparisons / (n * log2(n)) ===")
    for n in (16, 64, 256, 1024, 4096):
        # Reverse-sorted input (still Theta(n log n))
        arr = list(range(n, 0, -1))
        comps = merge_sort(arr)
        assert arr == list(range(1, n + 1))
        ratio = comps / (n * math.log2(n))
        print(f"[PASS] n={n:4d} | comparisons={comps:6d} | comps/(n lg n) = {ratio:.4f} (expected = 1.0000 for n=2^k)")
        assert abs(ratio - 1.0) < 1e-9

    print("\n=== 3) Stack-Safe Iterative Solver for T(n) = T(n-1) + 1 ===")
    n_big = 100_000
    t0 = time.perf_counter()
    lin_val = test_linear_iterative(n_big)
    dt_ms = (time.perf_counter() - t0) * 1000
    assert lin_val == n_big + 1
    print(f"[PASS] iterative test_linear({n_big:,}) = {lin_val:,}  (O(1) stack, {dt_ms:.2f} ms)")

    print("\n=== 4) Unmemoized Exact Tree Size vs. Memoized 2T(n-1) + 1 ===")
    for k in range(0, 9):
        val, calls = count_unmemoized_2t_calls(k)
        formula = (1 << (k + 1)) - 1
        assert val == formula and calls == formula
        print(f"[PASS] n={k:2d} | value={val:4d} | exact unmemoized calls={calls:4d} | 2^(n+1)-1={formula:4d}")

    t0 = time.perf_counter()
    memo_29 = exp_recurrence_memo(29)
    dt_us = (time.perf_counter() - t0) * 1_000_000
    assert memo_29 == (1 << 30) - 1
    print(f"[PASS] memoized 2T(28)+1 = {memo_29:,} (computed in {dt_us:.1f} us vs SIGALRM timeout!)")

    print("\n=== 5) Remaining Decreasing Recurrences & Slide 11 Erratum ===")
    for n in (10, 50):
        quad = 1 + sum(range(1, n + 1))
        assert quad == 1 + n * (n + 1) // 2
        log_sum = 1 + sum(math.log2(i) for i in range(1, n + 1))
        assert log_sum <= 1 + n * math.log2(n) + 1e-9
        even_steps = solve_t_minus_2(n)
        assert even_steps == 1 + (n // 2)
        print(
            f"[PASS] n={n:2d} | T(n-1)+n={quad:4d} (Theta(n^2)) | "
            f"T(n-1)+lg n={log_sum:6.2f} <= {1 + n * math.log2(n):6.2f} | "
            f"T(n-2)+1={even_steps:2d} (Theta(n), NOT O(n^3)!)"
        )

    print("\nALL STAGE 4 VERIFICATIONS PASSED.")
    return 0


if __name__ == "__main__":
    raise SystemExit(verify_all())
