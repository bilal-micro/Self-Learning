#!/usr/bin/env python3
"""
Stage 5 — Fixed Runtime Demo (Algo5.pdf: Extended Master Theorem)

1. Validated solver for BOTH Decreasing T(n) = aT(n-b) + O(n^k) and
   Extended Dividing T(n) = aT(n/b) + Theta(n^k log^p n) recurrences.
2. Explicitly rejects invalid parameters (b <= 1, a < 1 dividing, a <= 0 decreasing, k < 0).
3. Verifies ALL Algo5.pdf Slide 5 (Q1–Q5), Slides 13–15 examples, and Slide 16 Tasks (a–d).
4. Numerically computes empirical scaling exponent log2(T(2n)/T(n)) to prove
   log_b(a) (Case 1) and k (Cases 2 & 3) from real bottom-up recurrence execution.

Expected exit code: 0 (all assertions pass).
"""

import math
import sys
from typing import Tuple


def fmt(v: float) -> str:
    return str(int(round(v))) if abs(v - round(v)) < 1e-9 else f"{v:g}"


def fmt_pow(base: str, exp: float) -> str:
    if abs(exp) < 1e-9:
        return ""
    if abs(exp - 1.0) < 1e-9:
        return base
    if abs(exp - 0.5) < 1e-9:
        return f"sqrt({base})"
    return f"{base}^{fmt(exp)}"


def fmt_nk_logp(k: float, p: float) -> str:
    n_part = fmt_pow("n", k)
    if abs(p) < 1e-9:
        return n_part or "1"
    if abs(p - 1.0) < 1e-9:
        log_part = "log n"
    elif p > 0:
        log_part = f"log^{fmt(p)} n"
    elif abs(p + 1.0) < 1e-9:
        log_part = "/ log n"
    else:
        log_part = f"/ log^{fmt(abs(p))} n"

    if not n_part:
        return f"1 {log_part}" if p < 0 else log_part
    return f"{n_part} {log_part}"


def solve_decreasing(a: float, b: float, k: float) -> Tuple[str, str]:
    if a <= 0 or b <= 0 or k < 0:
        raise ValueError(f"Invalid decreasing params (require a>0, b>0, k>=0): a={a}, b={b}, k={k}")
    f_str = fmt_pow("n", k) or "1"
    if a < 1:
        return "Case a<1", f"O({f_str})"
    if math.isclose(a, 1.0):
        return "Case a=1", f"O({fmt_pow('n', k + 1)})"
    exp_part = f"{fmt(a)}^n" if math.isclose(b, 1.0) else f"{fmt(a)}^(n/{fmt(b)})"
    return "Case a>1", f"O({exp_part})" if abs(k) < 1e-9 else f"O({f_str} * {exp_part})"


def solve_dividing_extended(a: float, b: float, k: float, p: float = 0.0) -> Tuple[str, str]:
    if a < 1 or b <= 1 or k < 0:
        raise ValueError(f"Invalid dividing params (require a>=1, b>1, k>=0): a={a}, b={b}, k={k}")
    log_ba = math.log(a) / math.log(b)
    eps = 1e-9
    if log_ba > k + eps:
        return "Case 1", f"Theta({fmt_pow('n', log_ba)})"
    if math.isclose(log_ba, k, abs_tol=eps):
        if p > -1 + eps:
            return "Case 2a", f"Theta({fmt_nk_logp(k, p + 1)})"
        if math.isclose(p, -1.0, abs_tol=eps):
            n_part = fmt_pow("n", k)
            return "Case 2b", f"Theta({n_part} log log n)" if n_part else "Theta(log log n)"
        return "Case 2c", f"Theta({fmt_pow('n', k) or '1'})"
    if p >= -eps:
        return "Case 3a", f"Theta({fmt_nk_logp(k, p)})"
    # Algo5.pdf Slide 12/15 writes Theta(n^k); note CLRS 4th Ed. exact is Theta(n^k log^p n)
    return "Case 3b", f"Theta({fmt_pow('n', k) or '1'})"


def empirical_exponent(a: int, b: int, k: float, p: float, power_steps: int = 12) -> float:
    """Computes log_b(T(b*n) / T(n)) from exact DP values at large n = b^power_steps."""
    prev = 1.0
    curr = 1.0
    for step in range(1, power_steps + 1):
        n = b ** step
        lg = max(1.0, math.log2(n))
        f_val = (n ** k) * (lg ** p)
        prev = curr
        curr = a * prev + f_val
    return math.log(curr / prev) / math.log(b)


def main() -> int:
    print("=== 1. Parameter Validation Guards ===")
    for bad in [(0, 2, 1), (2, 1, 1), (0.5, 2, 1), (2, 2, -1)]:
        try:
            solve_dividing_extended(*bad)
            raise AssertionError(f"Expected ValueError for {bad}")
        except ValueError as exc:
            print(f"  [PASS] Rejected {bad}: {exc}")

    print("\n=== 2. Algo5.pdf Slide 5 — Decreasing Master Theorem (Q1–Q5) ===")
    dec_cases = [
        ("Q1 T(n-50)+n^2", (1, 50, 2), "O(n^3)"),
        ("Q2 2T(n-1)+n", (2, 1, 1), "O(n * 2^n)"),
        ("Q3 2T(n-2)+1", (2, 2, 0), "O(2^(n/2))"),
        ("Q4 4T(n-1)+n^2", (4, 1, 2), "O(n^2 * 4^n)"),
        ("Q5 0.5T(n-1)+n", (0.5, 1, 1), "O(n)"),
    ]
    for label, params, expected in dec_cases:
        case, got = solve_decreasing(*params)
        assert got == expected, f"{label}: got {got}, expected {expected}"
        print(f"  [PASS] {label:16s} -> {case:8s} -> {got}")

    print("\n=== 3. Algo5.pdf Slides 13–16 — Extended Dividing Master Theorem ===")
    div_cases = [
        ("S13 2T(n/2)+1", (2, 2, 0, 0), "Case 1", "Theta(n)"),
        ("S13 4T(n/2)+1", (4, 2, 0, 0), "Case 1", "Theta(n^2)"),
        ("S13 4T(n/2)+n", (4, 2, 1, 0), "Case 1", "Theta(n^2)"),
        ("S13 8T(n/2)+n^2", (8, 2, 2, 0), "Case 1", "Theta(n^3)"),
        ("S13 16T(n/2)+n^2", (16, 2, 2, 0), "Case 1", "Theta(n^4)"),
        ("S14 T(n/2)+1", (1, 2, 0, 0), "Case 2a", "Theta(log n)"),
        ("S14 2T(n/2)+n", (2, 2, 1, 0), "Case 2a", "Theta(n log n)"),
        ("S14 2T(n/2)+n log n", (2, 2, 1, 1), "Case 2a", "Theta(n log^2 n)"),
        ("S14 4T(n/2)+n^2", (4, 2, 2, 0), "Case 2a", "Theta(n^2 log n)"),
        ("S14 4T(n/2)+(n log n)^2", (4, 2, 2, 2), "Case 2a", "Theta(n^2 log^3 n)"),
        ("S14 2T(n/2)+n/log n", (2, 2, 1, -1), "Case 2b", "Theta(n log log n)"),
        ("S14 2T(n/2)+n/log^2 n", (2, 2, 1, -2), "Case 2c", "Theta(n)"),
        ("S15 T(n/2)+n", (1, 2, 1, 0), "Case 3a", "Theta(n)"),
        ("S15 2T(n/2)+n^2", (2, 2, 2, 0), "Case 3a", "Theta(n^2)"),
        ("S15 2T(n/2)+n^2 log n", (2, 2, 2, 1), "Case 3a", "Theta(n^2 log n)"),
        ("S15 4T(n/2)+n^3 log^2 n", (4, 2, 3, 2), "Case 3a", "Theta(n^3 log^2 n)"),
        ("S15 2T(n/2)+n^2/log n", (2, 2, 2, -1), "Case 3b", "Theta(n^2)"),
        ("S16a 2T(n/4)+1", (2, 4, 0, 0), "Case 1", "Theta(sqrt(n))"),
        ("S16b 2T(n/4)+sqrt(n)", (2, 4, 0.5, 0), "Case 2a", "Theta(sqrt(n) log n)"),
        ("S16c 2T(n/4)+n", (2, 4, 1, 0), "Case 3a", "Theta(n)"),
        ("S16d 2T(n/4)+n^2", (2, 4, 2, 0), "Case 3a", "Theta(n^2)"),
    ]
    for label, params, exp_case, exp_bound in div_cases:
        case, got = solve_dividing_extended(*params)
        assert (case, got) == (exp_case, exp_bound), f"{label}: got ({case}, {got}), expected ({exp_case}, {exp_bound})"
        print(f"  [PASS] {label:24s} -> {case:7s} -> {got}")

    print("\n=== 4. Empirical Scaling Exponent Verification: log_b(T(b*n) / T(n)) ===")
    exp_checks = [
        ("16T(n/2)+n^2 (Case 1)", 16, 2, 2, 0, 4.0, 14),
        ("4T(n/2)+n (Case 1)", 4, 2, 1, 0, 2.0, 14),
        ("2T(n/4)+1 (Case 1)", 2, 4, 0, 0, 0.5, 10),
        ("2T(n/2)+n (Case 2a)", 2, 2, 1, 0, 1.0, 18),
        ("2T(n/2)+n/log n (Case 2b)", 2, 2, 1, -1, 1.0, 18),
        ("2T(n/2)+n^2 (Case 3a)", 2, 2, 2, 0, 2.0, 14),
    ]
    for label, a, b, k, p, theory, steps in exp_checks:
        measured = empirical_exponent(a, b, k, p, power_steps=steps)
        assert abs(measured - theory) < 0.08, f"{label}: measured={measured:.4f} vs theory={theory}"
        print(f"  [PASS] {label:26s} | theory = {theory:.3f} | empirical = {measured:.4f}")

    print("\nAll Stage 5 Extended Master Theorem validations PASSED!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
