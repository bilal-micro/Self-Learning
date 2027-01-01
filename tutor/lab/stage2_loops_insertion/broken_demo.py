#!/usr/bin/env python3
"""
Stage 2 — Failing Runtime Demo
(Algo2.pdf Section 2 + CLRS Ch. 2.1–2.2 Insertion Sort & Loop Invariants)

Deterministically reproduces 3 real runtime/correctness failures:
  Failure 1: Geometric loop starting at i = 0 (0 * 2 == 0 forever)
             -> hits real 2s signal.SIGALRM timeout.
  Failure 2: Subtraction GCD on (1, 80_000_000)
             -> hits real 2s signal.SIGALRM timeout (O(n) worst case).
  Failure 3: Python 0-based Insertion Sort missing `i >= 0` guard
             -> negative index wrap-around A[-1] silently corrupts output!
             -> fails sortedness assertion.

Expected exit code: 1 (all 3 failures deterministically reproduced).
"""

from __future__ import annotations

import signal
import sys
import time
from typing import Any


class LabTimeout(TimeoutError):
    """Raised by SIGALRM handler when a loop fails to terminate within budget."""


def _alarm_handler(_signum: int, _frame: Any) -> None:
    raise LabTimeout("SIGALRM timeout reached (2s budget exhausted)")


def run_with_alarm(seconds: int, fn) -> tuple[bool, float, str]:
    old_handler = signal.signal(signal.SIGALRM, _alarm_handler)
    signal.alarm(seconds)
    t0 = time.perf_counter()
    try:
        fn()
        elapsed = time.perf_counter() - t0
        return False, elapsed, "Terminated unexpectedly"
    except LabTimeout as exc:
        elapsed = time.perf_counter() - t0
        return True, elapsed, str(exc)
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, old_handler)


def failure_1_geometric_zero(n: int = 1024) -> bool:
    print("=== Failure 1: Geometric Loop Starting at i = 0 (2s SIGALRM) ===")

    def _stall() -> None:
        i = 0
        while i < n:
            i *= 2  # BUG: 0 * 2 remains 0 forever

    timed_out, elapsed, msg = run_with_alarm(2, _stall)
    if timed_out:
        print(f"[FAIL AS EXPECTED] {msg} after {elapsed:.2f}s (i stuck at 0)")
        return True
    print(f"[UNEXPECTED] Loop finished in {elapsed:.3f}s")
    return False


def failure_2_subtraction_gcd(m: int = 1, n: int = 80_000_000) -> bool:
    print(f"\n=== Failure 2: Subtraction GCD on ({m}, {n:,}) (2s SIGALRM) ===")

    def _slow_gcd() -> int:
        a, b = m, n
        while a != b:
            if a > b:
                a -= b
            else:
                b -= a
        return a

    timed_out, elapsed, msg = run_with_alarm(2, _slow_gcd)
    if timed_out:
        print(f"[FAIL AS EXPECTED] {msg} after {elapsed:.2f}s (O(n) subtraction hang)")
        return True
    print(f"[UNEXPECTED] Subtraction GCD finished in {elapsed:.3f}s")
    return False


def buggy_insertion_sort_no_guard(arr: list[int]) -> list[int]:
    """BUG: Missing `i >= 0` allows Python negative indexing A[-1] wrap-around."""
    a = list(arr)
    for j in range(1, len(a)):
        key = a[j]
        i = j - 1
        # BUG: should be `while i >= 0 and a[i] > key:`
        while a[i] > key:
            a[i + 1] = a[i]
            i -= 1
        a[i + 1] = key
    return a


def failure_3_missing_lower_bound() -> bool:
    print("\n=== Failure 3: Insertion Sort Missing `i >= 0` Guard (Python A[-1] Wrap) ===")
    # Part A: Pure silent corruption (NO exception raised!)
    silent_sample = [2, 1, 1, 1, 3]
    silent_expected = sorted(silent_sample)
    silent_result = buggy_insertion_sort_no_guard(silent_sample)
    print(f"  [Part A — Silent Wrap] Input:    {silent_sample}")
    print(f"  [Part A — Silent Wrap] Got:      {silent_result}")
    print(f"  [Part A — Silent Wrap] Expected: {silent_expected}")

    caught_silent = False
    try:
        assert silent_result == silent_expected, (
            f"Silent corruption! No exception raised, yet A[-1] wrap returned {silent_result} != {silent_expected}"
        )
    except AssertionError as exc:
        print(f"[FAIL AS EXPECTED] {exc}")
        caught_silent = True

    # Part B: CLRS Fig. 2.2 sample wraps A[-1] at j=1 then crashes with IndexError on key=1
    clrs_sample = [5, 2, 4, 6, 1, 3]
    caught_crash = False
    try:
        buggy_insertion_sort_no_guard(clrs_sample)
    except IndexError as exc:
        print(f"[FAIL AS EXPECTED] [Part B — CLRS {clrs_sample}] Crashed after A[-1] wrap: {type(exc).__name__}: {exc}")
        caught_crash = True

    return caught_silent and caught_crash


def main() -> int:
    ok1 = failure_1_geometric_zero()
    ok2 = failure_2_subtraction_gcd()
    ok3 = failure_3_missing_lower_bound()

    print("\nSummary:")
    print(f"  Failure 1 (i=0 geometric SIGALRM):     {'CAUGHT' if ok1 else 'MISSED'}")
    print(f"  Failure 2 (GCD 1..80M SIGALRM):        {'CAUGHT' if ok2 else 'MISSED'}")
    print(f"  Failure 3 (missing i>=0 corruption):   {'CAUGHT' if ok3 else 'MISSED'}")
    return 1 if (ok1 and ok2 and ok3) else 0


if __name__ == "__main__":
    sys.exit(main())
