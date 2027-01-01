#!/usr/bin/env python3
"""
Stage 5 — Failing Runtime Demo (Algo5.pdf: Master Theorem)

Deterministically reproduces THREE real failures:
  Failure 1: Naive Master Theorem classifier ignoring p = -1 (n / log n) and
             non-polynomial f(n) = 2^n -> FAILS assertions against exact
             dynamically simulated recurrence values T(n).
  Failure 2: Real divide-and-conquer function with b = 1 (solve(n // 1))
             crashing with a genuine RecursionError.
  Failure 3: Live runtime comparison proving why a=4, b=2 (Theta(n^2)) blows
             past a=2, b=2 (Theta(n log n)) at n = 1024.

Expected exit code: 1 (all three failures deterministically reproduced).
"""

import math
import sys
import time
from typing import Callable, Dict


def naive_master_classifier(a: float, b: float, k: float, non_poly: bool = False) -> str:
    """Deliberately flawed 3-case classifier that ignores p and non-polynomial f(n)."""
    log_ba = math.log(a) / math.log(b)
    if math.isclose(log_ba, k):
        return f"Theta(n^{k:g} log n)"  # BUG: wrong for p != 0 (e.g. p = -1 -> n log log n)
    if log_ba > k:
        return f"Theta(n^{log_ba:g})"
    return "Theta(n^k)" if not non_poly else "Theta(n^k)"  # BUG: ignores non-polynomial 2^n!


def simulate_recurrence(a: int, b: int, n_max: int, f: Callable[[int], float]) -> Dict[int, float]:
    """Bottom-up exact DP simulation of T(n) = a*T(n//b) + f(n) with T(1) = 1."""
    table: Dict[int, float] = {1: 1.0}
    n = 1
    while n < n_max:
        n *= b
        table[n] = a * table[n // b] + f(n)
    return table


def run_failure_1_naive_classifier() -> bool:
    print("=== Failure 1: Naive Master Theorem Classifier vs. Exact DP Simulation ===")
    failed_count = 0

    # Case A: T(n) = 2T(n/2) + n / log2(n)  (log2(2)=1=k, p=-1 -> TRUE: Theta(n log log n))
    pred_a = naive_master_classifier(a=2, b=2, k=1)
    n_test = 1 << 20  # 1,048,576
    t_vals = simulate_recurrence(2, 2, n_test, lambda n: n / math.log2(n))
    ratio_true = t_vals[n_test] / (n_test * math.log2(math.log2(n_test)))
    ratio_naive = t_vals[n_test] / (n_test * math.log2(n_test))
    print(f"  [Case A] 2T(n/2) + n/log n @ n={n_test:,}")
    print(f"           Naive claimed: {pred_a} -> T(n)/(n log n)      = {ratio_naive:.4f} (drifts to 0!)")
    print(f"           True (2b):     Theta(n log log n) -> T(n)/(n log log n) = {ratio_true:.4f} (constant!)")
    try:
        assert pred_a == "Theta(n log log n)", f"Classifier returned '{pred_a}' instead of 'Theta(n log log n)'"
    except AssertionError as exc:
        print(f"  [FAIL AS EXPECTED] AssertionError: {exc}")
        failed_count += 1

    # Case B: T(n) = 2T(n/2) + 2^n (non-polynomial f(n) -> Master Theorem DOES NOT APPLY)
    pred_b = naive_master_classifier(a=2, b=2, k=1, non_poly=True)
    t_exp = simulate_recurrence(2, 2, 32, lambda n: float(2 ** n))
    print(f"  [Case B] 2T(n/2) + 2^n @ n=32 -> exact T(32) = {t_exp[32]:.3e} (exponential, NOT polynomial!)")
    try:
        assert "NOT APPLICABLE" in pred_b, f"Classifier misapplied Master Theorem and returned '{pred_b}'"
    except AssertionError as exc:
        print(f"  [FAIL AS EXPECTED] AssertionError: {exc}")
        failed_count += 1

    return failed_count == 2


def broken_divide_b1(n: int, b: int = 1) -> int:
    if n <= 1:
        return 1
    return 1 + broken_divide_b1(n // b, b)


def run_failure_2_invalid_b1() -> bool:
    print(f"\n=== Failure 2: Invalid Parameter b = 1 (recursion limit={sys.getrecursionlimit()}) ===")
    try:
        _ = math.log(2) / math.log(1)
    except ZeroDivisionError as exc:
        print(f"  [FAIL AS EXPECTED] log_1(2) raised ZeroDivisionError: {exc}")

    try:
        broken_divide_b1(16, b=1)
        print("  [UNEXPECTED] broken_divide_b1(16, b=1) terminated!")
        return False
    except RecursionError as exc:
        print(f"  [FAIL AS EXPECTED] RecursionError: {exc}")
        return True


def timed_dac(a: int, b: int, n: int) -> int:
    """Real recursive divide-and-conquer executing O(n) work per call with a branches."""
    if n <= 1:
        return 1
    work = 0
    for i in range(n):
        work += i & 1
    for _ in range(a):
        work += timed_dac(a, b, n // b)
    return work


def run_failure_3_a4_vs_a2() -> bool:
    n = 1024
    print(f"\n=== Failure 3: Runtime Blowup — a=4, b=2 Theta(n^2) vs a=2, b=2 Theta(n log n) @ n={n} ===")

    t0 = time.perf_counter()
    c2 = timed_dac(a=2, b=2, n=n)
    ms_a2 = (time.perf_counter() - t0) * 1000.0

    t0 = time.perf_counter()
    c4 = timed_dac(a=4, b=2, n=n)
    ms_a4 = (time.perf_counter() - t0) * 1000.0

    ratio_ms = ms_a4 / max(ms_a2, 1e-6)
    ratio_work = c4 / max(c2, 1)
    print(f"  a=2, b=2 (Theta(n log n)): {ms_a2:8.2f} ms | op-sum = {c2:,}")
    print(f"  a=4, b=2 (Theta(n^2)):     {ms_a4:8.2f} ms | op-sum = {c4:,}")
    print(f"  Slowdown factor:           {ratio_ms:8.1f}x time | {ratio_work:.1f}x work")

    sla_ms = 20.0
    if ms_a4 > sla_ms and ms_a4 > ms_a2 * 5:
        print(f"  [FAIL AS EXPECTED] a=4 exceeded {sla_ms:.0f} ms SLA ({ms_a4:.2f} ms) while a=2 stayed fast!")
        return True
    print("  [NOTE] Runtime gap smaller than threshold on this host, check op-sum ratio.")
    return ratio_work > 50


def main() -> int:
    f1 = run_failure_1_naive_classifier()
    f2 = run_failure_2_invalid_b1()
    f3 = run_failure_3_a4_vs_a2()

    print("\nSummary:")
    print(f"  Failure 1 (Naive p=-1 & 2^n):  {'REPRODUCED' if f1 else 'MISSED'}")
    print(f"  Failure 2 (b=1 RecursionErr):  {'REPRODUCED' if f2 else 'MISSED'}")
    print(f"  Failure 3 (a=4 vs a=2 n=1024): {'REPRODUCED' if f3 else 'MISSED'}")
    return 1 if (f1 and f2 and f3) else 0


if __name__ == "__main__":
    sys.exit(main())
