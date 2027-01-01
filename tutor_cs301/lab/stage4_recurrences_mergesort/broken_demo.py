#!/usr/bin/env python3
"""Stage 4 broken runtime demonstrations for CS301.

Deterministically reproduces THREE real failures:
  --mode missing_sentinel  CLRS MERGE loop `for k in range(p, r+1)` without infinity sentinels
                           -> genuine IndexError mid-merge.
  --mode stack_overflow    Recursive `test_linear(2500)` (T(n) = T(n-1) + 1)
                           -> genuine RecursionError (Python default limit ~1000).
  --mode exp_explosion     Unmemoized `exp_recurrence(29)` (T(n) = 2T(n-1) + 1)
                           -> >1 billion calls, caught by real 2s SIGALRM timeout.
"""
from __future__ import annotations

import argparse
import signal
import sys


def merge_without_sentinels(A: list[int], p: int, q: int, r: int) -> None:
    """Deliberately broken CLRS MERGE: omits infinity sentinels and omits bounds checks."""
    L = A[p : q + 1]      # BUG: missing float('inf') sentinel!
    R = A[q + 1 : r + 1]  # BUG: missing float('inf') sentinel!
    i = 0
    j = 0
    for k in range(p, r + 1):
        # Crashes with IndexError the moment either subarray is exhausted!
        if L[i] <= R[j]:
            A[k] = L[i]
            i += 1
        else:
            A[k] = R[j]
            j += 1


def demo_missing_sentinel() -> int:
    arr = [99, 6, 86, 15, 58, 35, 86, 4, 0]  # Lecture 3 dataset
    p, q, r = 0, 0, 1
    print(f"[missing_sentinel] Dataset (Lec 3): {arr}")
    print(f"[missing_sentinel] Merging A[{p}..{q}]={arr[p:q+1]} and A[{q+1}..{r}]={arr[q+1:r+1]} WITHOUT infinity sentinels...")
    try:
        merge_without_sentinels(arr, p, q, r)
    except IndexError as exc:
        print(f"[FAIL-REPRODUCED] IndexError: {exc}")
        print("[DIAGNOSTIC] Without sentinels (L[n1+1]=inf, R[n2+1]=inf) or explicit i<n1/j<n2 guards,")
        print("             the exhausted array pointer immediately overflows on the next comparison.")
        return 3
    return 0


def test_linear(n: int) -> int:
    """Algo4.pdf Slide 4-6: T(n) = T(n-1) + 1 (linear time, BUT O(n) call stack!)."""
    if n <= 0:
        return 1
    return 1 + test_linear(n - 1)


def demo_stack_overflow(n: int = 2500) -> int:
    limit = sys.getrecursionlimit()
    print(f"[stack_overflow] sys.getrecursionlimit() = {limit}")
    print(f"[stack_overflow] Calling recursive test_linear({n}) [time O(n), stack O(n)]...")
    try:
        res = test_linear(n)
        print(f"[UNEXPECTED] Finished with result={res}")
        return 0
    except RecursionError as exc:
        print(f"[FAIL-REPRODUCED] RecursionError: {exc}")
        print("[DIAGNOSTIC] Even O(n) algorithms crash when recursion depth exceeds Python's call stack limit.")
        print("[HINT] Convert tail/linear recursion to an iterative loop (see fixed_demo.py for n=100,000).")
        return 4


calls_made = 0


def exp_recurrence_unmemoized(n: int) -> int:
    """Algo4.pdf Slide 12: T(n) = 2T(n-1) + 1 -> exact calls = 2^(n+1) - 1."""
    global calls_made
    calls_made += 1
    if n <= 0:
        return 1
    return exp_recurrence_unmemoized(n - 1) + exp_recurrence_unmemoized(n - 1) + 1


def demo_exp_explosion(n: int = 29, timeout_sec: int = 2) -> int:
    global calls_made
    calls_made = 0
    expected_calls = (1 << (n + 1)) - 1
    print(f"[exp_explosion] Running unmemoized 2T(n-1)+1 at n={n} (requires {expected_calls:,} calls, SIGALRM={timeout_sec}s)...")

    def _on_alarm(signum, frame):  # noqa: ARG001
        raise TimeoutError(
            f"SIGALRM triggered after {timeout_sec}s: exponential branching explosion (Theta(2^n))!"
        )

    old_handler = signal.signal(signal.SIGALRM, _on_alarm)
    signal.alarm(timeout_sec)
    try:
        val = exp_recurrence_unmemoized(n)
        print(f"[DONE] Completed n={n} -> value={val:,}, calls={calls_made:,}")
        return 0
    except TimeoutError as exc:
        signal.alarm(0)
        print(f"[FAIL-REPRODUCED] {exc}")
        print(f"[DIAGNOSTIC] Aborted after {calls_made:,} calls out of {expected_calls:,} total ({calls_made / expected_calls * 100:.2f}%).")
        print("[HINT] Memoize or use closed form 2^(n+1) - 1 (see fixed_demo.py).")
        return 124
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, old_handler)


def main() -> int:
    parser = argparse.ArgumentParser(description="CS301 Stage 4 broken-algorithm demos.")
    parser.add_argument(
        "--mode",
        choices=("missing_sentinel", "stack_overflow", "exp_explosion"),
        required=True,
    )
    parser.add_argument("--n", type=int, default=None, help="Optional input size override.")
    parser.add_argument("--timeout", type=int, default=2, help="SIGALRM timeout in seconds for exp_explosion.")
    args = parser.parse_args()

    if args.mode == "missing_sentinel":
        return demo_missing_sentinel()
    if args.mode == "stack_overflow":
        return demo_stack_overflow(args.n if args.n is not None else 2500)
    return demo_exp_explosion(args.n if args.n is not None else 29, args.timeout)


if __name__ == "__main__":
    raise SystemExit(main())
