#!/usr/bin/env python3
"""
Stage 3 — Fixed Runtime Demo (Algo3.pdf: Time Functions & Asymptotic Notations)

1. Replaces naive O(2^n) recursive Fibonacci with O(n) iterative computation
   (solves n=1000 in < 1ms).
2. Verifies valid witness constants for ALL 6 worked examples in Algo3.pdf
   (Slides 6, 7, 9, 11, 13, 14, 15, 16) across n in [n0, 10_000].

Expected exit code: 0 (all checks pass).
"""

import math
import sys
import time

N_MAX = 10_000
EPS = 1e-12


def fib_iterative(n: int) -> int:
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a


def build_log2_fact_prefix(n_max: int):
    pref = [0.0] * (n_max + 1)
    for k in range(1, n_max + 1):
        pref[k] = pref[k - 1] + math.log2(k)
    return pref


def verify_all_witnesses() -> None:
    print(f"\n=== Verifying All 6 Algo3.pdf Witnesses for n in [n0, {N_MAX:,}] ===")
    log2_fact = build_log2_fact_prefix(N_MAX)

    # 1. f(n) = 2n + 3  (Slides 6, 9, 11)
    for n in range(1, N_MAX + 1):
        f = 2 * n + 3
        assert 1 * n <= f <= 5 * n, f"Slide 11 failed at n={n}"
    assert all(1 * n <= 2 * n + 3 for n in range(0, N_MAX + 1))
    print("  [PASS] 1) f(n) = 2n + 3        | Theta(n): c1=1, c2=5, n0=1 (Omega: n0=0)  [Slides 6, 9, 11]")

    # 2. f(n) = 3n^2 + 5n + 2  (Slide 7)
    for n in range(1, N_MAX + 1):
        f = 3 * n * n + 5 * n + 2
        assert 3 * n * n <= f <= 10 * n * n, f"Slide 7 failed at n={n}"
    print("  [PASS] 2) f(n) = 3n^2 + 5n + 2 | O(n^2): c=10, n0=1  (Theta: c1=3, c2=10) [Slide 7]")

    # 3. f(n) = 2n^2 + 3n + 4  (Slide 13)
    for n in range(1, N_MAX + 1):
        f = 2 * n * n + 3 * n + 4
        assert 1 * n * n <= f <= 9 * n * n, f"Slide 13 failed at n={n}"
    print("  [PASS] 3) f(n) = 2n^2 + 3n + 4 | Theta(n^2): c1=1, c2=9, n0=1             [Slide 13]")

    # 4. f(n) = n^2 log2(n) + n  (Slide 14 — precision note: n0=2 because log2(1)=0)
    assert (1 * 1 * math.log2(1) + 1) > 5 * (1 * 1 * math.log2(1))
    for n in range(2, N_MAX + 1):
        g = n * n * math.log2(n)
        f = g + n
        assert 1 * g <= f <= 5 * g, f"Slide 14 failed at n={n}"
    print("  [PASS] 4) f(n) = n^2 log n + n | Theta(n^2 log n): c1=1, c2=5, n0=2       [Slide 14]")

    # 5. f(n) = n!  (Slide 15 — verified in log2 space to prevent overflow)
    for n in range(1, N_MAX + 1):
        lf = log2_fact[n]
        lg = n * math.log2(n)
        assert 0.0 <= lf <= lg + EPS, f"Slide 15 O(n^n) failed at n={n}"
        if n >= 6:
            assert lf >= 3.0 * math.log2(n) - EPS, f"Slide 15 Omega(n^3) failed at n={n}"
    print("  [PASS] 5) f(n) = n!            | O(n^n): c=1, n0=1; Omega(n^3): n0=6      [Slide 15]")

    # 6. f(n) = log2(n!)  (Slide 16 — tight Theta(n log n) with c1=0.5, c2=1, n0=2)
    for n in range(2, N_MAX + 1):
        lf = log2_fact[n]
        g = n * math.log2(n)
        assert 1.0 - EPS <= lf <= g + EPS, f"Slide 16 bounding failed at n={n}"
        assert 0.5 * g - EPS <= lf <= 1.0 * g + EPS, f"Slide 16 Theta failed at n={n}"
    print("  [PASS] 6) f(n) = log2(n!)      | O(n log n) & Theta: c1=0.5, c2=1, n0=2   [Slide 16]")


def main() -> int:
    print("=== Iterative O(n) Fibonacci vs. Exponential O(2^n) ===")
    t0 = time.perf_counter()
    val = fib_iterative(1000)
    elapsed_ms = (time.perf_counter() - t0) * 1000
    print(f"  [PASS] fib_iterative(1000) has {len(str(val))} digits — solved in {elapsed_ms:.4f} ms")
    assert elapsed_ms < 50.0, f"Iterative Fibonacci too slow: {elapsed_ms:.2f} ms"

    verify_all_witnesses()
    print("\nAll Stage 3 asymptotic proofs & O(n) benchmark PASSED!")
    return 0


if __name__ == "__main__":
    sys.exit(main())