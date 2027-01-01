#!/usr/bin/env python3
"""Stage 3 fixed runtime verifier: empirical ratios, Stirling lg(n!), 2^(n+1), and CLRS 1-1."""
from __future__ import annotations

import math
import sys


def verify_exponential_witness() -> None:
    print("=== 1) Exponential Witness Check: 2^(n+1) = O(2^n) ===")
    c = 2
    for n in (0, 1, 5, 20, 50):
        lhs = 1 << (n + 1)
        rhs = c * (1 << n)
        assert lhs <= rhs
        print(f"  n={n:2d}: 2^(n+1) / 2^n = {lhs / (1 << n):.1f} <= c={c}  [OK]")


def verify_empirical_ratios() -> None:
    print("\n=== 2) Empirical Ratio Verifier: f(n) / g(n) as n grows ===")
    ns = [10, 50, 200, 1_000, 10_000]

    print("  [Theta] f(n)=2n+3, g(n)=n  (Algo3 pp. 6, 9, 11 -> limit = 2)")
    for n in ns:
        r = (2 * n + 3) / n
        assert 1.0 <= r <= 5.0
        print(f"    n={n:6d}: ratio = {r:.6f}")

    print("  [little-o] f(n)=lg(n), g(n)=sqrt(n)  (c=1, n0=16 -> limit = 0)")
    for n in [16, 64, 256, 4096, 1_000_000]:
        r = math.log2(n) / math.sqrt(n)
        assert r <= 1.0
        print(f"    n={n:7d}: ratio = {r:.6f}")

    print("  [little-omega] f(n)=n^2, g(n)=n*lg(n)  (limit = infinity)")
    for n in [16, 64, 1_000, 100_000]:
        r = (n * n) / (n * math.log2(n))
        print(f"    n={n:7d}: ratio = {r:.2f}")

    print("  [NO Trichotomy] f(n)=n^(1+sin n), g(n)=n  (log2(f/g) = sin(n)*lg(n) oscillates!)")
    for n in [2, 5, 8, 11, 14, 17, 20, 24]:
        log_ratio = math.sin(n) * math.log2(n)
        side = "ABOVE (>n)" if log_ratio > 0 else "BELOW (<n)"
        print(f"    n={n:2d}: sin(n)={math.sin(n):+.3f} | log2(f/g)={log_ratio:+.3f} -> {side}")


def verify_stirling_log_factorial() -> None:
    print("\n=== 3) Stirling & Tight Bound Check: lg(n!) = Theta(n lg n) ===")
    for n in [4, 10, 50, 200, 1_000]:
        exact_lg = math.lgamma(n + 1) / math.log(2)
        n_lg_n = n * math.log2(n)
        lower_half = (n / 2.0) * math.log2(n / 2.0)
        stirling_lg = n_lg_n - n * math.log2(math.e) + 0.5 * math.log2(2 * math.pi * n)
        err_pct = abs(exact_lg - stirling_lg) / exact_lg * 100.0
        ratio = exact_lg / n_lg_n
        assert lower_half <= exact_lg <= n_lg_n
        print(
            f"  n={n:4d}: lg(n!)={exact_lg:9.2f} | Stirling={stirling_lg:9.2f} "
            f"(err={err_pct:.4f}%) | lg(n!)/(n lg n)={ratio:.5f}"
        )


def verify_clrs_1_1() -> None:
    print("\n=== 4) CLRS Problem 1-1 Exact Check (1s to 1 century in us) ===")
    expected = [
        ("1s", 10**6, 62_746, 1_000, 100, 19, 9),
        ("1m", 60 * 10**6, 2_801_417, 7_745, 391, 25, 11),
        ("1h", 3_600 * 10**6, 133_378_058, 60_000, 1_532, 31, 12),
        ("1d", 86_400 * 10**6, 2_755_147_513, 293_938, 4_420, 36, 13),
        ("1mo", 30 * 86_400 * 10**6, 71_870_856_404, 1_609_968, 13_736, 41, 15),
        ("1y", 365 * 86_400 * 10**6, 797_633_893_349, 5_615_692, 31_593, 44, 16),
        ("1c", 100 * 365 * 86_400 * 10**6, 68_610_956_750_570, 56_156_922, 146_645, 51, 17),
    ]
    for label, t, e_nlgn, e_n2, e_n3, e_2n, e_fact in expected:
        # Binary search max n with n lg n <= t
        lo, hi = 2, t
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if mid * math.log2(mid) <= t:
                lo = mid
            else:
                hi = mid - 1
        assert lo == e_nlgn, f"{label} n lg n mismatch: {lo} != {e_nlgn}"
        assert math.isqrt(t) == e_n2
        n3 = int(t ** (1.0 / 3.0))
        while (n3 + 1) ** 3 <= t:
            n3 += 1
        while n3 ** 3 > t:
            n3 -= 1
        assert n3 == e_n3
        assert int(math.log2(t)) == e_2n
        k = 1
        while math.factorial(k + 1) <= t:
            k += 1
        assert k == e_fact
        print(f"  {label:3s}: n lg n={lo:>18,} | n^2={e_n2:>10,} | n^3={e_n3:>7,} | 2^n={e_2n:2d} | n!={e_fact:2d}  [OK]")


def main() -> int:
    verify_exponential_witness()
    verify_empirical_ratios()
    verify_stirling_log_factorial()
    verify_clrs_1_1()
    print("\n[ALL STAGE 3 VERIFICATIONS PASSED]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
