#!/usr/bin/env python3
"""
Stage 4 — Failing Runtime Demo (Algo4.pdf: Divide & Conquer & Decreasing Recurrences)

Modes:
  --mode stack_overflow : Linear recursion test_linear(2500) hits Python's real
                          ~1000-frame call-stack limit and raises RecursionError.
  --mode exp_explosion  : Unmemoized branching test_branching(29) (2T(n-1)+1)
                          triggers a real 2-second OS signal.SIGALRM timeout.
  --mode both           : Runs both deterministic failures (default).

Expected exit code: 1 (demonstrates deterministic real-world crashes).
"""

import argparse
import signal
import sys
import time

TIMEOUT_SECONDS = 2
CALL_COUNTER = 0
MAX_DEPTH = 0


def test_linear(n: int, depth: int = 1) -> int:
    global MAX_DEPTH
    if depth > MAX_DEPTH:
        MAX_DEPTH = depth
    if n > 0:
        return 1 + test_linear(n - 1, depth + 1)
    return 1


def test_branching(n: int) -> int:
    global CALL_COUNTER
    CALL_COUNTER += 1
    if n > 0:
        return 1 + test_branching(n - 1) + test_branching(n - 1)
    return 1


def _handle_alarm(_signum: int, _frame: object) -> None:
    raise TimeoutError(
        f"SIGALRM fired after {TIMEOUT_SECONDS}s (2T(n-1)+1 spawned {CALL_COUNTER:,} calls so far)"
    )


def run_stack_overflow() -> bool:
    global MAX_DEPTH
    MAX_DEPTH = 0
    limit = sys.getrecursionlimit()
    print(f"=== Failure 1: Linear Stack Overflow — test_linear(2500) (limit={limit}) ===")
    try:
        test_linear(2500)
        print("  [UNEXPECTED] test_linear(2500) succeeded without RecursionError!")
        return False
    except RecursionError as exc:
        print(f"  [FAIL AS EXPECTED] RecursionError: {exc}")
        print(f"  Exact call-stack depth reached before crash: {MAX_DEPTH} frames")
        return True


def run_exp_explosion() -> bool:
    global CALL_COUNTER
    CALL_COUNTER = 0
    n = 29
    expected_calls = (1 << (n + 1)) - 1
    print(
        f"\n=== Failure 2: Exponential Branching — test_branching({n}) "
        f"(exact total={expected_calls:,} calls, SIGALRM={TIMEOUT_SECONDS}s) ==="
    )
    prev_handler = signal.signal(signal.SIGALRM, _handle_alarm)
    t0 = time.perf_counter()
    signal.alarm(TIMEOUT_SECONDS)
    try:
        test_branching(n)
        signal.alarm(0)
        print(f"  [UNEXPECTED] Completed in {(time.perf_counter() - t0):.2f}s ({CALL_COUNTER:,} calls)")
        return False
    except TimeoutError as exc:
        signal.alarm(0)
        elapsed = time.perf_counter() - t0
        pct = (CALL_COUNTER / expected_calls) * 100.0
        print(f"  [FAIL AS EXPECTED] {exc}")
        print(f"  Elapsed: {elapsed:.2f}s | Progress: {CALL_COUNTER:,} / {expected_calls:,} ({pct:.2f}%)")
        return True
    finally:
        signal.signal(signal.SIGALRM, prev_handler)


def main() -> int:
    parser = argparse.ArgumentParser(description="Stage 4 failing runtime demo")
    parser.add_argument(
        "--mode",
        choices=("stack_overflow", "exp_explosion", "both"),
        default="both",
        help="Which deterministic crash to reproduce.",
    )
    args = parser.parse_args()

    ok_stack = True
    ok_exp = True
    if args.mode in ("stack_overflow", "both"):
        ok_stack = run_stack_overflow()
    if args.mode in ("exp_explosion", "both"):
        ok_exp = run_exp_explosion()

    print("\nSummary:")
    if args.mode in ("stack_overflow", "both"):
        print(f"  Failure 1 (RecursionError @ n=2500): {'REPRODUCED' if ok_stack else 'MISSED'}")
    if args.mode in ("exp_explosion", "both"):
        print(f"  Failure 2 (SIGALRM 2s @ n=29):       {'REPRODUCED' if ok_exp else 'MISSED'}")

    return 1 if (ok_stack and ok_exp) else 0


if __name__ == "__main__":
    sys.exit(main())
