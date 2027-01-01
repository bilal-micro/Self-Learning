#!/usr/bin/env python3
"""Stage 5 fixed demo — validated Extended Master Theorem solver & numerical verifier.

Covers:
  - Algo5.pdf Slide 5 Decreasing Tasks (Q1-Q5)
  - Algo5.pdf Slides 13-15 Extended Master Theorem examples (Cases 1, 2a/2b/2c, 3a/3b)
  - Algo5.pdf Slide 16 Tasks (a-d)
  - Lecture 5 Slide 38* shifted recurrences: CLRS 4.3-6 & CLRS 4.4-3
    (empirical exponent log2(T(2n)/T(n)) + inductive bound verification)
"""
from __future__ import annotations

import math
import sys
from functools import lru_cache

EPS = 1e-9


def fmt_num(x: float) -> str:
    if abs(x - round(x)) < 1e-9:
        return str(int(round(x)))
    return f"{x:.3g}"


def fmt_n_pow(k: float) -> str:
    if abs(k) < EPS:
        return ""
    if abs(k - 1) < EPS:
        return "n"
    if abs(k - 0.5) < EPS:
        return "√n"
    return f"n^{fmt_num(k)}"


def solve_decreasing(a: float, b: float, k: float) -> dict[str, str]:
    """Algo5.pdf Slide 4: T(n) = a*T(n-b) + O(n^k), a>0, b>0, k>=0."""
    if a <= 0 or b <= 0 or k < 0:
        raise ValueError(f"Invalid decreasing parameters: a={a}, b={b}, k={k}")
    n_k = fmt_n_pow(k)
    if a < 1 - EPS:
        bound = f"O({n_k or '1'})"
        case = "Case 1 (a < 1)"
    elif abs(a - 1) < EPS:
        bound = f"O({fmt_n_pow(k + 1)})"
        case = "Case 2 (a = 1)"
    else:
        exp_part = f"{fmt_num(a)}^(n/{fmt_num(b)})" if b != 1 else f"{fmt_num(a)}^n"
        bound = f"O({n_k}·{exp_part})" if n_k else f"O({exp_part})"
        case = "Case 3 (a > 1)"
    return {"case": case, "bound": bound}


def solve_dividing(
    a: float, b: float, k: float, p: float = 0.0, f_kind: str = "poly"
) -> dict[str, str]:
    """Extended Master Theorem (Bentley-Haken-Saxe 1980 / Algo5.pdf Slide 12)."""
    if f_kind != "poly":
        return {"case": "N/A", "bound": "DOES NOT APPLY (non-polynomial f(n))"}
    if a < 1 - EPS or b <= 1 + EPS or k < -EPS:
        return {"case": "INVALID", "bound": "DOES NOT APPLY (requires a>=1, b>1, k>=0)"}

    log_ba = math.log(a, b)
    if log_ba > k + EPS:
        return {"case": "1", "bound": f"Θ({fmt_n_pow(log_ba)})", "log_ba": f"{log_ba:.3f}"}

    if abs(log_ba - k) <= EPS:
        base = fmt_n_pow(k)
        if p > -1 + EPS:
            lp = p + 1
            log_part = "log n" if abs(lp - 1) < EPS else f"log^{fmt_num(lp)} n"
            return {"case": "2a", "bound": f"Θ({base} {log_part})" if base else f"Θ({log_part})"}
        if abs(p + 1) <= EPS:
            return {"case": "2b", "bound": f"Θ({base} log log n)" if base else "Θ(log log n)"}
        return {"case": "2c", "bound": f"Θ({base or '1'})"}

    # Case 3: log_b(a) < k
    base = fmt_n_pow(k)
    if p >= -EPS:
        if abs(p) < EPS:
            return {"case": "3a", "bound": f"Θ({base or '1'})"}
        lp = "log n" if abs(p - 1) < EPS else f"log^{fmt_num(p)} n"
        return {"case": "3a", "bound": f"Θ({base} {lp})" if base else f"Θ({lp})"}
    # Note: Algo5.pdf p.12 simplifies Case 3b to Theta(n^k); exact CLRS/BHS retains log^p n.
    return {"case": "3b", "bound": f"Θ({base}/log^{fmt_num(-p)} n)" if abs(p + 1) > EPS else f"Θ({base}/log n)"}


@lru_cache(maxsize=None)
def eval_clrs_4_3_6(n: int) -> float:
    """CLRS Ex 4.3-6: T(n) = 2T(floor(n/2) + 17) + n (base T(n<=35)=n)."""
    if n <= 35:
        return float(n)
    return 2.0 * eval_clrs_4_3_6((n // 2) + 17) + float(n)


@lru_cache(maxsize=None)
def eval_clrs_4_4_3(n: int) -> float:
    """CLRS Ex 4.4-3: T(n) = 4T(n/2 + 2) + n (using exact floor+2 -> base T(n<=5)=n)."""
    if n <= 5:
        return float(n)
    return 4.0 * eval_clrs_4_4_3((n // 2) + 2) + float(n)


def verify_decreasing() -> None:
    print("=== 1. Algo5.pdf Slide 5 — Decreasing Master Tasks (Q1–Q5) ===")
    cases = [
        ("Q1: T(n-50)+n²", 1, 50, 2, "O(n^3)"),
        ("Q2: 2T(n-1)+n", 2, 1, 1, "O(n·2^n)"),
        ("Q3: 2T(n-2)+1", 2, 2, 0, "O(2^(n/2))"),
        ("Q4: 4T(n-1)+n²", 4, 1, 2, "O(n^2·4^n)"),
        ("Q5: ½T(n-1)+n", 0.5, 1, 1, "O(n)"),
    ]
    for label, a, b, k, expected in cases:
        res = solve_decreasing(a, b, k)
        assert res["bound"] == expected, f"{label}: got {res['bound']}, expected {expected}"
        print(f"  [PASS] {label:<18} -> {res['case']:<14} -> {res['bound']}")


def verify_dividing() -> None:
    print("\n=== 2. Algo5.pdf Slides 13–16 — Extended Master Theorem ===")
    cases = [
        # Slide 13 — Case 1
        ("S13: 2T(n/2)+1", 2, 2, 0, 0, "1", "Θ(n)"),
        ("S13: 4T(n/2)+1", 4, 2, 0, 0, "1", "Θ(n^2)"),
        ("S13: 4T(n/2)+n", 4, 2, 1, 0, "1", "Θ(n^2)"),
        ("S13: 8T(n/2)+n²", 8, 2, 2, 0, "1", "Θ(n^3)"),
        ("S13: 16T(n/2)+n²", 16, 2, 2, 0, "1", "Θ(n^4)"),
        # Slide 14 — Case 2
        ("S14: T(n/2)+1", 1, 2, 0, 0, "2a", "Θ(log n)"),
        ("S14: 2T(n/2)+n", 2, 2, 1, 0, "2a", "Θ(n log n)"),
        ("S14: 2T(n/2)+n log n", 2, 2, 1, 1, "2a", "Θ(n log^2 n)"),
        ("S14: 4T(n/2)+n²", 4, 2, 2, 0, "2a", "Θ(n^2 log n)"),
        ("S14: 4T(n/2)+(n log n)²", 4, 2, 2, 2, "2a", "Θ(n^2 log^3 n)"),
        ("S14: 2T(n/2)+n/log n", 2, 2, 1, -1, "2b", "Θ(n log log n)"),
        ("S14: 2T(n/2)+n/log² n", 2, 2, 1, -2, "2c", "Θ(n)"),
        # Slide 15 — Case 3
        ("S15: T(n/2)+n", 1, 2, 1, 0, "3a", "Θ(n)"),
        ("S15: 2T(n/2)+n²", 2, 2, 2, 0, "3a", "Θ(n^2)"),
        ("S15: 2T(n/2)+n² log n", 2, 2, 2, 1, "3a", "Θ(n^2 log n)"),
        ("S15: 4T(n/2)+n³ log² n", 4, 2, 3, 2, "3a", "Θ(n^3 log^2 n)"),
        ("S15: 2T(n/2)+n²/log n", 2, 2, 2, -1, "3b", "Θ(n^2/log n)"),
        # Slide 16 — Tasks a–d
        ("Task a: 2T(n/4)+1", 2, 4, 0, 0, "1", "Θ(√n)"),
        ("Task b: 2T(n/4)+√n", 2, 4, 0.5, 0, "2a", "Θ(√n log n)"),
        ("Task c: 2T(n/4)+n", 2, 4, 1, 0, "3a", "Θ(n)"),
        ("Task d: 2T(n/4)+n²", 2, 4, 2, 0, "3a", "Θ(n^2)"),
    ]
    for label, a, b, k, p, exp_case, exp_bound in cases:
        res = solve_dividing(a, b, k, p)
        assert res["case"] == exp_case, f"{label}: case {res['case']} != {exp_case}"
        assert res["bound"] == exp_bound, f"{label}: bound {res['bound']} != {exp_bound}"
        print(f"  [PASS] {label:<24} -> Case {res['case']:<2} -> {res['bound']}")

    # Non-applicable guards
    assert solve_dividing(2, 2, 1, 0, f_kind="exp")["case"] == "N/A"
    assert solve_dividing(2, 1, 1, 0)["case"] == "INVALID"
    print("  [PASS] Non-poly f(n)=2^n and b=1 properly rejected by guards.")


def verify_shifted_clrs() -> None:
    print("\n=== 3. Lecture 5 Slide 38* — CLRS 4.3-6 & 4.4-3 Empirical Exponent Verification ===")

    # CLRS 4.3-6: T(n) = 2T(floor(n/2)+17) + n = O(n lg n)
    print("\n  [CLRS 4.3-6] T(n) = 2T(floor(n/2) + 17) + n")
    prev = None
    last_exp = 0.0
    for n in (256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536):
        val = eval_clrs_4_3_6(n)
        exp = math.log2(val / prev) if prev else float("nan")
        if prev:
            last_exp = exp
        print(f"    n={n:6d} | T(n)={val:14,.0f} | log2(T(2n)/T(n))={exp:6.3f} | T/(n lg n)={val/(n*math.log2(n)):.3f}")
        prev = val
    assert 0.95 < last_exp < 1.20, f"4.3-6 exponent expected near 1 (n log n), got {last_exp:.3f}"

    # Verify strengthened inductive bound T(n) <= c(n-34)lg(n-34)
    c_436 = max(2.0, max(eval_clrs_4_3_6(k) / ((k - 34) * math.log2(k - 34)) for k in range(36, 69)))
    for n in range(69, 4097):
        bound = c_436 * (n - 34) * math.log2(n - 34)
        assert eval_clrs_4_3_6(n) <= bound + 1e-6, f"4.3-6 IH failed at n={n}"
    print(f"  [PASS] 4.3-6 empirical exponent → {last_exp:.3f} (n lg n) & IH holds for n=69..4096 with c={c_436:.2f}")

    # CLRS 4.4-3: T(n) = 4T(n/2 + 2) + n = Theta(n^2)
    print("\n  [CLRS 4.4-3] T(n) = 4T(floor(n/2) + 2) + n")
    prev = None
    last_exp4 = 0.0
    for n in (64, 128, 256, 512, 1024, 2048, 4096, 8192):
        val = eval_clrs_4_4_3(n)
        exp = math.log2(val / prev) if prev else float("nan")
        if prev:
            last_exp4 = exp
        print(f"    n={n:6d} | T(n)={val:16,.0f} | log2(T(2n)/T(n))={exp:6.3f} | T/n²={val/(n*n):.4f}")
        prev = val
    assert 1.95 < last_exp4 < 2.10, f"4.4-3 exponent expected near 2 (n^2), got {last_exp4:.3f}"

    # Verify strengthened inductive bound T(n) <= c(n-4)^2 - b(n-4) (b=2)
    b_443 = 2.0
    c_443 = max(
        (eval_clrs_4_4_3(k) + b_443 * (k - 4)) / ((k - 4) ** 2)
        for k in range(6, 17)
    )
    for n in range(17, 4097):
        bound = c_443 * ((n - 4) ** 2) - b_443 * (n - 4)
        assert eval_clrs_4_4_3(n) <= bound + 1e-6, f"4.4-3 IH failed at n={n}"
    print(f"  [PASS] 4.4-3 empirical exponent → {last_exp4:.3f} (n²) & IH holds for n=17..4096 with c={c_443:.2f}, b=2")


def main() -> int:
    verify_decreasing()
    verify_dividing()
    verify_shifted_clrs()
    print("\nAll Stage 5 Extended Master Theorem & CLRS 4.3-6 / 4.4-3 checks passed!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
