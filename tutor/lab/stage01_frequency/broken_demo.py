#!/usr/bin/env python3
"""
Stage 1 — Failing Runtime Demo (Algo1.pdf: Characteristics & Complexity)

Demo A (Finiteness Violation):
  Runs a loop whose step (i += 2) skips the exact equality bound (i != n)
  for odd n = 5, guarded by a real signal.alarm(2) OS watchdog.
  Deterministically fails with TimeoutError: Finiteness violated.

Demo B (Effectiveness / Time-Budget Explosion):
  Runs naive O(n^2) add_matrix vs naive O(n^3) multiply_matrix at n = 180
  using time.perf_counter(), demonstrating real wall-clock divergence
  exceeding a strict 0.500s SLA budget.

Expected exit code: 1 (demonstrates real deterministic failures).
"""

import signal
import sys
import time

SLA_BUDGET_SECONDS = 0.500
MATRIX_N = 180
WATCHDOG_SECONDS = 2


def _alarm_handler(_signum, _frame):
    raise TimeoutError("Finiteness violated: loop did not terminate within 2 seconds")


def demo_a_finiteness_violation() -> bool:
    """Returns True if the expected Finiteness TimeoutError occurred."""
    print("=== Demo A: Finiteness Violation (Algo1.pdf Slide 4) ===")
    arr = [10, 20, 30, 40, 50]
    n = len(arr)  # odd n = 5 -> i = 0, 2, 4, 6, ... never equals 5
    i = 0
    total = 0
    iterations = 0

    use_sigalrm = hasattr(signal, "SIGALRM") and hasattr(signal, "alarm")
    if use_sigalrm:
        prev_handler = signal.signal(signal.SIGALRM, _alarm_handler)
        signal.alarm(WATCHDOG_SECONDS)

    start = time.perf_counter()
    try:
        while i != n:
            total += arr[i % n]
            i += 2  # BUG: skips n when n is odd; violates Finiteness
            iterations += 1
            if not use_sigalrm and (time.perf_counter() - start) >= WATCHDOG_SECONDS:
                raise TimeoutError("Finiteness violated: loop did not terminate within 2 seconds")
    except TimeoutError as exc:
        elapsed = time.perf_counter() - start
        print(f"[FAIL AS EXPECTED] {exc}")
        print(f"  Iterations burned before watchdog kill: {iterations:,}")
        print(f"  Last index value i={i} (missed target n={n}) | Elapsed: {elapsed:.3f}s")
        return True
    finally:
        if use_sigalrm:
            signal.alarm(0)
            signal.signal(signal.SIGALRM, prev_handler)

    print("[UNEXPECTED] Loop terminated!")
    return False


def add_matrix(a, b, n):
    res = [[0] * n for _ in range(n)]
    for r in range(n):
        for c in range(n):
            res[r][c] = a[r][c] + b[r][c]
    return res


def multiply_matrix(a, b, n):
    res = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            res[i][j] = 0
            for k in range(n):
                res[i][j] = res[i][j] + a[i][k] * b[k][j]
    return res


def demo_b_effectiveness_explosion() -> bool:
    """Returns True if O(n^3) violates the strict 0.500s SLA budget."""
    print("\n=== Demo B: Effectiveness Explosion O(n^2) vs O(n^3) (n=180, SLA=0.500s) ===")
    n = MATRIX_N
    a = [[(r + c) % 7 + 1 for c in range(n)] for r in range(n)]
    b = [[(r * 3 + c) % 5 + 1 for c in range(n)] for r in range(n)]

    t0 = time.perf_counter()
    add_matrix(a, b, n)
    add_elapsed = time.perf_counter() - t0

    t1 = time.perf_counter()
    multiply_matrix(a, b, n)
    mul_elapsed = time.perf_counter() - t1

    add_ops = 2 * n * n + 2 * n + 1
    mul_ops = 2 * (n ** 3) + 3 * n * n + 2 * n + 1
    ratio = mul_elapsed / add_elapsed if add_elapsed > 0 else float("inf")

    print(f"  Add_matrix      F({n}) = {add_ops:>12,} steps | Wall time: {add_elapsed:.4f}s")
    print(f"  Multiply_matrix F({n}) = {mul_ops:>12,} steps | Wall time: {mul_elapsed:.4f}s")
    print(f"  Slowdown ratio (O(n^3) / O(n^2)): {ratio:.1f}x")

    if mul_elapsed > SLA_BUDGET_SECONDS:
        print(
            f"[FAIL AS EXPECTED] SLA BREACHED: Multiply_matrix took {mul_elapsed:.4f}s "
            f"(exceeds {SLA_BUDGET_SECONDS:.3f}s budget)."
        )
        return True

    print(
        f"[NOTE] Machine completed n={n} in {mul_elapsed:.4f}s "
        f"(below {SLA_BUDGET_SECONDS:.3f}s SLA on this CPU)."
    )
    return False


def main() -> int:
    failed_a = demo_a_finiteness_violation()
    failed_b = demo_b_effectiveness_explosion()
    print("\nSummary:")
    print(f"  Demo A (Finiteness violation reproduced): {'YES' if failed_a else 'NO'}")
    print(f"  Demo B (O(n^3) SLA breach reproduced):    {'YES' if failed_b else 'NO'}")
    # Return non-zero intentionally because this script demonstrates real failing behavior.
    return 1 if (failed_a or failed_b) else 0


if __name__ == "__main__":
    sys.exit(main())
