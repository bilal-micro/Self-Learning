#!/usr/bin/env python3
"""Stage 5 broken demo — deterministically reproduces 3 real Master Theorem failures.

Usage:
  python3 stage5_master_theorem/broken_demo.py                 # runs all 3 failures (exit 1)
  python3 stage5_master_theorem/broken_demo.py --mode naive
  python3 stage5_master_theorem/broken_demo.py --mode invalid_b
  python3 stage5_master_theorem/broken_demo.py --mode divergence
"""
from __future__ import annotations

import argparse
import math
import sys
from functools import lru_cache


def naive_master_classifier(a: float, b: float, k: float, p: float = 0.0, f_kind: str = "poly") -> str:
    """BUGGY 3-case classifier: ignores negative p and non-polynomial f(n)."""
    log_ba = math.log(a, b)
    if math.isclose(log_ba, k, rel_tol=1e-9, abs_tol=1e-9):
        # BUG: assumes p >= 0 and always adds a single log factor!
        return f"Theta(n^{k:g} * log n)"
    if log_ba > k:
        return f"Theta(n^{log_ba:g})"
    # BUG: never checks whether f(n) is polynomial * polylog!
    return f"Theta(n^{k:g})"


def eval_exact_2T_n2_plus_n_over_logn(n: int) -> float:
    """Exact memoized evaluation of T(n) = 2T(n//2) + n/log2(n), T(<=2)=1."""
    @lru_cache(maxsize=None)
    def t(x: int) -> float:
        if x <= 2:
            return 1.0
        return 2.0 * t(x // 2) + (x / math.log2(x))
    return t(n)


def eval_exact_aT_n2_plus_n(a: int, n: int) -> float:
    """Exact memoized evaluation of T(n) = a*T(n//2) + n, T(<=1)=1."""
    @lru_cache(maxsize=None)
    def t(x: int) -> float:
        if x <= 1:
            return 1.0
        return a * t(x // 2) + x
    return t(n)


def demo_naive_failure() -> bool:
    print("=== FAILURE 1: Naive 3-Case Master Classifier (Ignores p=-1 & f(n)=2^n) ===")
    pred_p_neg1 = naive_master_classifier(2, 2, 1, p=-1)
    print(f"  T(n) = 2T(n/2) + n/log n -> naive predicted: {pred_p_neg1}")

    # Measure empirical ratio T(n) / (n log n) vs T(n) / (n log log n)
    ns = [2**10, 2**14, 2**18]
    ratios_log = [eval_exact_2T_n2_plus_n_over_logn(n) / (n * math.log2(n)) for n in ns]
    ratios_ll = [eval_exact_2T_n2_plus_n_over_logn(n) / (n * math.log2(math.log2(n))) for n in ns]
    print("  Empirical check across n = 2^10, 2^14, 2^18:")
    for n, rl, rll in zip(ns, ratios_log, ratios_ll):
        print(f"    n=2^{int(math.log2(n)):2d}: T/(n log n) = {rl:.4f} (SHRINKS!),  T/(n log log n) = {rll:.4f} (STABLE!)")

    failed = False
    try:
        assert ratios_log[-1] > 0.8 * ratios_log[0], (
            f"Naive Theta(n log n) violated! Ratio collapsed from {ratios_log[0]:.4f} to {ratios_log[-1]:.4f}."
        )
    except AssertionError as exc:
        print(f"  [ASSERTION FAILED AS EXPECTED] {exc}")
        failed = True

    pred_exp = naive_master_classifier(2, 2, 1, p=0, f_kind="exp")
    print(f"  T(n) = 2T(n/2) + 2^n -> naive blindly predicted: {pred_exp}")
    t16 = 2.0 * 1.0 + 2**16
    ratio_exp = t16 / (16 * math.log2(16))
    print(f"  Actual T(16) already >= {t16:,.0f} (ratio to n*log n = {ratio_exp:,.1f}x — NOT Theta(n log n)!)")
    return failed


def broken_divide(n: int, b: int = 1) -> int:
    """BUGGY divide-and-conquer with b=1: subproblem size never shrinks."""
    if n <= 1:
        return 1
    return 1 + broken_divide(n // b, b)


def demo_invalid_b() -> bool:
    print("\n=== FAILURE 2: Invalid Dividing Parameter b = 1 (Real RecursionError) ===")
    try:
        _ = math.log(2, 1)
    except ZeroDivisionError as exc:
        print(f"  [ZeroDivisionError] math.log(2, 1) -> {exc}")

    try:
        old_limit = sys.getrecursionlimit()
        sys.setrecursionlimit(150)
        try:
            broken_divide(16, b=1)
        finally:
            sys.setrecursionlimit(old_limit)
    except RecursionError as exc:
        print(f"  [RecursionError REPRODUCED] broken_divide(16, b=1) -> {exc}")
        return True
    return False


def demo_divergence() -> bool:
    print("\n=== FAILURE 3: Branching Factor Divergence (4T(n/2)+n vs 2T(n/2)+n) ===")
    print(f"  {'n':>8} | {'2T(n/2)+n':>14} | {'exp2':>6} | {'4T(n/2)+n':>14} | {'exp4':>6} | {'4/2 gap':>8}")
    print("  " + "-" * 72)
    prev2 = prev4 = None
    last_exp2 = last_exp4 = 0.0
    for k in range(6, 15):
        n = 2**k
        v2 = eval_exact_aT_n2_plus_n(2, n)
        v4 = eval_exact_aT_n2_plus_n(4, n)
        exp2 = math.log2(v2 / prev2) if prev2 else float("nan")
        exp4 = math.log2(v4 / prev4) if prev4 else float("nan")
        if prev2:
            last_exp2, last_exp4 = exp2, exp4
        print(f"  {n:8d} | {v2:14,.0f} | {exp2:6.3f} | {v4:14,.0f} | {exp4:6.3f} | {v4/v2:7.1f}x")
        prev2, prev4 = v2, v4

    print(
        f"  At n=16384: exp(2T)≈{last_exp2:.3f} (Θ(n log n)), exp(4T)≈{last_exp4:.3f} (Θ(n²))."
    )
    # Deliberately assert they share the same growth class to highlight the misprediction
    try:
        assert abs(last_exp4 - last_exp2) < 0.2, (
            f"Wrong class assumption! Empirical exponents diverge: {last_exp4:.3f} vs {last_exp2:.3f}."
        )
    except AssertionError as exc:
        print(f"  [ASSERTION FAILED AS EXPECTED] {exc}")
        return True
    return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Stage 5 broken Master Theorem demos")
    parser.add_argument("--mode", choices=["all", "naive", "invalid_b", "divergence"], default="all")
    args = parser.parse_args()

    triggered = []
    if args.mode in ("all", "naive"):
        triggered.append(("naive", demo_naive_failure()))
    if args.mode in ("all", "invalid_b"):
        triggered.append(("invalid_b", demo_invalid_b()))
    if args.mode in ("all", "divergence"):
        triggered.append(("divergence", demo_divergence()))

    ok = all(flag for _, flag in triggered)
    print("\nSummary:", ", ".join(f"{name}={'REPRODUCED' if flag else 'MISS'}" for name, flag in triggered))
    return 1 if ok else 0


if __name__ == "__main__":
    sys.exit(main())
