#!/usr/bin/env python3
"""
Stage 2 — Fixed Loop Bounds, Modulo Euclid GCD & Empirical Ratios for Tasks 1–6
(Algo2.pdf Slides 10, 11, 17, 18, 19)

1. Verifies fixed multiplicative loop (starts at i = 1 -> O(log n)).
2. Verifies fixed divisive loop (stops at i >= 1 -> O(log n)).
3. Implements Modulo Euclid GCD -> (1, 5_000_000) finishes in exactly 1 iteration!
4. Empirically measures step counts for ALL 6 Course Tasks across n in {16, 64, 256, 1024}
   and prints measured-to-theoretical ratios confirming each Big-O order.

Expected exit code: 0.
"""

import math
import sys

TEST_SIZES = [16, 64, 256, 1024]


def fixed_multiplicative(n: int) -> int:
    steps = 0
    i = 1
    while i < n:
        steps += 1
        i *= 2
    return steps


def fixed_divisive(n: int) -> int:
    steps = 0
    i = n
    while i >= 1:
        steps += 1
        i //= 2
    return steps


def euclid_modulo_gcd(a: int, b: int) -> tuple[int, int]:
    if a < b:
        a, b = b, a
    iters = 0
    while b != 0:
        a, b = b, a % b
        iters += 1
    return a, iters


# ---- All 6 Tasks from Algo2.pdf Slides 18–19 ----

def task1_seq_step_and_div(n: int) -> int:
    """Task 1 (Slide 18): O(n) + O(log n) = O(n)."""
    steps = 0
    i = 0
    while i < n:
        steps += 1
        i += 2
    j = n
    while j > 1:
        steps += 1
        j //= 2
    return steps


def task2_if_else_nested(n: int) -> int:
    """Task 2 (Slide 18): n/2 + (n/2)*n = O(n^2)."""
    steps = 0
    for i in range(n):
        if i < n // 2:
            steps += 1
        else:
            for _j in range(n):
                steps += 1
    return steps


def task3_mult_outer_div_inner(n: int) -> int:
    """Task 3 (Slide 18): outer i*=2, inner j=n while j>i j//=2 -> O(log^2 n)."""
    steps = 0
    i = 1
    while i < n:
        j = n
        while j > i:
            steps += 1
            j //= 2
        i *= 2
    return steps


def task4_sqrt_outer_log_inner(n: int) -> int:
    """Task 4 (Slide 19): outer i*i<n, inner j*=2 -> O(sqrt(n) log n)."""
    steps = 0
    i = 1
    while i * i < n:
        j = 1
        while j < n:
            steps += 1
            j *= 2
        i += 1
    return steps


def task5_linear_outer_log_i(n: int) -> int:
    """Task 5 (Slide 19): outer i<n, inner j=i while j>1 j//=2 -> O(n log n)."""
    steps = 0
    for i in range(1, n):
        j = i
        while j > 1:
            steps += 1
            j //= 2
    return steps


def task6_mod3_branch_log(n: int) -> int:
    """Task 6 (Slide 19): if i%3==0 run O(log n) else O(1) -> O(n log n)."""
    steps = 0
    for i in range(n):
        if i % 3 == 0:
            j = 1
            while j < n:
                steps += 1
                j *= 2
        else:
            steps += 1
    return steps


def main() -> int:
    print("=== Part 1: Fixed Loop Bounds & Modulo Euclid GCD ===")
    n_check = 1024
    mult_steps = fixed_multiplicative(n_check)
    div_steps = fixed_divisive(n_check)
    assert mult_steps == 10, f"Expected 10 multiplicative steps for n=1024, got {mult_steps}"
    assert div_steps == 11, f"Expected 11 divisive steps for n=1024, got {div_steps}"
    print(f"  fixed_multiplicative(n={n_check}) -> {mult_steps} steps (log2(1024) = 10) [PASS]")
    print(f"  fixed_divisive(n={n_check})       -> {div_steps} steps (floor(log2(1024))+1 = 11) [PASS]")

    g, gcd_iters = euclid_modulo_gcd(1, 5_000_000)
    assert g == 1 and gcd_iters == 1, f"Expected GCD=1 in 1 iter, got ({g}, {gcd_iters})"
    print(f"  euclid_modulo_gcd(1, 5_000_000)   -> GCD={g} in {gcd_iters} iter (vs 4,999,999!) [PASS]")

    # Also verify Algo2.pdf Slide 17 pair (2, 16)
    g17, it17 = euclid_modulo_gcd(2, 16)
    assert g17 == 2 and it17 == 1, f"Expected GCD=2 in 1 iter, got ({g17}, {it17})"
    print(f"  euclid_modulo_gcd(2, 16)          -> GCD={g17} in {it17} iter (vs 7 subtractions) [PASS]")

    print("\n=== Part 2: Empirical Step Counts & Ratio Tables for Algo2.pdf Tasks 1–6 ===")
    tasks = [
        ("Task 1", "O(n)",          task1_seq_step_and_div,     lambda n: n),
        ("Task 2", "O(n^2)",        task2_if_else_nested,       lambda n: n * n),
        ("Task 3", "O(log^2 n)",    task3_mult_outer_div_inner, lambda n: math.log2(n) ** 2),
        ("Task 4", "O(sqrt(n)logn)",task4_sqrt_outer_log_inner, lambda n: math.sqrt(n) * math.log2(n)),
        ("Task 5", "O(n log n)",    task5_linear_outer_log_i,   lambda n: n * math.log2(n)),
        ("Task 6", "O(n log n)",    task6_mod3_branch_log,      lambda n: n * math.log2(n)),
    ]

    for name, big_o, fn, theory in tasks:
        print(f"\n{name} — Theoretical: {big_o}")
        print(f"  {'n':>6} | {'Measured':>12} | {'f(n)':>12} | {'Measured / f(n)':>15}")
        print("  " + "-" * 54)
        ratios = []
        for n in TEST_SIZES:
            measured = fn(n)
            ref = theory(n)
            ratio = measured / ref
            ratios.append(ratio)
            print(f"  {n:>6} | {measured:>12,} | {ref:>12.2f} | {ratio:>15.4f}")
        # Sanity check: ratio converges to a bounded positive constant (tight order)
        assert all(r > 0 for r in ratios), f"{name} produced non-positive ratio"
        spread = ratios[-1] / ratios[0]
        assert 0.35 <= spread <= 2.5, f"{name} ratio drift too large: {ratios}"

    print("\nALL STAGE 2 ASSERTIONS & EMPIRICAL RATIO CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
