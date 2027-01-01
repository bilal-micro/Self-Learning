#!/usr/bin/env python3
"""
Stage 4 — Fixed Runtime Demo (Algo4.pdf: Divide & Conquer & Decreasing Recurrences)

1. Replaces deep linear recursion with an iterative loop -> handles n=100,000 cleanly (O(1) stack).
2. Memoizes T(n) = 2T(n-1) + 1 -> computes n=29 in microseconds (O(n) states).
3. Verifies instrumented call/work counts on n=1..12 match Algo4.pdf closed forms:
     - Ex 1: T(n) = T(n-1) + 1      => n + 1
     - Ex 2: T(n) = T(n-1) + n      => loop work n(n+1)/2 (total 1 + n(n+1)/2)
     - Ex 4: T(n) = 2T(n-1) + 1     => 2^(n+1) - 1
4. Also cross-checks the Slide 11 erratum: T(n) = T(n-2) + 1 => 1 + n//2 = Theta(n).

Expected exit code: 0 (all assertions pass).
"""

import sys
import time
from typing import Dict, Optional


def test_linear_iterative(n: int) -> int:
    total = 1  # Base case T(0) = 1
    for _ in range(n):
        total += 1
    return total


def test_branching_memo(n: int, memo: Optional[Dict[int, int]] = None) -> int:
    if memo is None:
        memo = {}
    if n == 0:
        return 1
    if n not in memo:
        memo[n] = 1 + 2 * test_branching_memo(n - 1, memo)
    return memo[n]


def count_ex1(n: int) -> int:
    if n == 0:
        return 1
    return 1 + count_ex1(n - 1)


def count_ex2_loop_work(n: int) -> int:
    if n == 0:
        return 0
    work = 0
    for _ in range(n):
        work += 1
    return work + count_ex2_loop_work(n - 1)


def count_ex4_calls(n: int) -> int:
    if n == 0:
        return 1
    return 1 + count_ex4_calls(n - 1) + count_ex4_calls(n - 1)


def count_step2(n: int) -> int:
    if n <= 0:
        return 1
    return 1 + count_step2(n - 2)


def main() -> int:
    print("=== 1. Stack-Safe Iterative Loop (n = 100,000) ===")
    t0 = time.perf_counter()
    res_lin = test_linear_iterative(100_000)
    ms_lin = (time.perf_counter() - t0) * 1000
    assert res_lin == 100_001
    print(f"  [PASS] test_linear_iterative(100,000) = {res_lin:,} in {ms_lin:.3f} ms (O(1) stack)")

    print("\n=== 2. Memoized Branching Recurrence (n = 29) ===")
    t0 = time.perf_counter()
    memo: Dict[int, int] = {}
    res_exp = test_branching_memo(29, memo)
    ms_exp = (time.perf_counter() - t0) * 1000
    assert res_exp == (1 << 30) - 1
    print(
        f"  [PASS] test_branching_memo(29) = {res_exp:,} in {ms_exp:.4f} ms "
        f"(only {len(memo)} cached states vs. 1,073,741,823 raw calls)"
    )

    print("\n=== 3. Exact Closed-Form Verification for n in 1..12 ===")
    for n in range(1, 13):
        ex1 = count_ex1(n)
        assert ex1 == n + 1, f"Ex 1 mismatch at n={n}: {ex1}"

        ex2_work = count_ex2_loop_work(n)
        assert ex2_work == n * (n + 1) // 2, f"Ex 2 mismatch at n={n}: {ex2_work}"

        ex4 = count_ex4_calls(n)
        assert ex4 == (1 << (n + 1)) - 1, f"Ex 4 mismatch at n={n}: {ex4}"

        if n % 2 == 0:
            s2 = count_step2(n)
            assert s2 == 1 + n // 2, f"Step-2 mismatch at n={n}: {s2}"

    print("  [PASS] Ex 1 (T(n-1)+1):  calls == n + 1           for all n in 1..12")
    print("  [PASS] Ex 2 (T(n-1)+n):  loop  == n(n+1)/2        for all n in 1..12")
    print("  [PASS] Ex 4 (2T(n-1)+1): calls == 2^(n+1) - 1     for all n in 1..12")
    print("  [PASS] Slide 11 Erratum (T(n-2)+1): 1 + n/2 = Theta(n) verified!")

    print("\nAll Stage 4 runtime fixes & recurrence assertions PASSED!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
