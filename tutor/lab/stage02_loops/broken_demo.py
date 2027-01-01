#!/usr/bin/env python3
"""
Stage 2 — Failing Runtime Demo (Algo2.pdf: Loop Variations & Conditional Loops)

Deterministically reproduces 3 real algorithmic bugs:
  Bug (a): Multiplicative loop starting at i = 0 (0 * 2 == 0 forever)
           caught by hard iteration watchdog -> RuntimeError: Infinite multiplicative stall
  Bug (b): Divisive loop with bound i >= 0 (0 // 2 == 0 satisfies >= 0 forever)
           caught at i == 0 by hard iteration watchdog
  Bug (c): Subtraction-based GCD on (1, 5_000_000) executes 4,999,999 iterations
           and fails a strict < 100 iterations performance assertion.

Expected exit code: 1 (demonstrates all 3 deterministic failures).
"""

import sys
import time

WATCHDOG_LIMIT = 10_000
GCD_SLA_MAX_ITERS = 100


def bug_a_multiplicative_zero(n: int = 1024) -> bool:
    """Returns True when RuntimeError: Infinite multiplicative stall is caught."""
    print("=== Bug (a): Multiplicative Loop Starting at i = 0 ===")
    i = 0
    iters = 0
    try:
        while i < n:
            i *= 2  # BUG: 0 * 2 stays 0 forever
            iters += 1
            if iters >= WATCHDOG_LIMIT:
                raise RuntimeError(
                    f"Infinite multiplicative stall: i stuck at {i} after {iters:,} iterations"
                )
    except RuntimeError as exc:
        print(f"[FAIL AS EXPECTED] {exc}")
        return True
    print("[UNEXPECTED] Loop terminated!")
    return False


def bug_b_divisive_zero(n: int = 1024) -> bool:
    """Returns True when the loop hangs at i == 0 and is caught by watchdog."""
    print("\n=== Bug (b): Divisive Loop with Bound i >= 0 (Integer Division) ===")
    i = n
    iters = 0
    zero_hits = 0
    try:
        while i >= 0:  # BUG: should be i >= 1
            if i == 0:
                zero_hits += 1
            i //= 2
            iters += 1
            if iters >= WATCHDOG_LIMIT:
                raise RuntimeError(
                    f"Infinite divisive hang: caught at i == {i} ({zero_hits:,} stalled hits in {iters:,} iters)"
                )
    except RuntimeError as exc:
        print(f"[FAIL AS EXPECTED] {exc}")
        return True
    print("[UNEXPECTED] Loop terminated!")
    return False


def bug_c_subtraction_gcd(m: int = 1, n: int = 5_000_000) -> bool:
    """Returns True when subtraction GCD breaches the < 100 iterations SLA."""
    print(f"\n=== Bug (c): Subtraction GCD on (m={m:,}, n={n:,}) [SLA < {GCD_SLA_MAX_ITERS} iters] ===")
    a, b = m, n
    iters = 0
    t0 = time.perf_counter()
    while a != b:
        if a > b:
            a -= b
        else:
            b -= a
        iters += 1
    elapsed = time.perf_counter() - t0
    print(f"  Computed GCD({m:,}, {n:,}) = {a} in {iters:,} iterations ({elapsed:.3f}s)")
    try:
        assert iters < GCD_SLA_MAX_ITERS, (
            f"GCD performance assertion failed: {iters:,} >= {GCD_SLA_MAX_ITERS} (O(n) worst case)"
        )
    except AssertionError as exc:
        print(f"[FAIL AS EXPECTED] {exc}")
        return True
    print("[UNEXPECTED] Subtraction GCD stayed under SLA!")
    return False


def main() -> int:
    caught_a = bug_a_multiplicative_zero()
    caught_b = bug_b_divisive_zero()
    caught_c = bug_c_subtraction_gcd()

    print("\nSummary:")
    print(f"  Bug (a) i=0 multiplicative stall caught: {'YES' if caught_a else 'NO'}")
    print(f"  Bug (b) i>=0 divisive hang caught:       {'YES' if caught_b else 'NO'}")
    print(f"  Bug (c) Subtraction GCD SLA breached:    {'YES' if caught_c else 'NO'}")
    return 1 if (caught_a and caught_b and caught_c) else 0


if __name__ == "__main__":
    sys.exit(main())
