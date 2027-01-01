#!/usr/bin/env python3
"""Stage 3 broken runtime demonstrations for CS301 (Asymptotics & Growth).

Modes:
  --mode cliff     Reproduces the "Unit-Test Mirage / Asymptotic Cliff":
                   O(2^n) naive Fibonacci passes at n=8 in <1 ms, then freezes at n=34 (SIGALRM);
                   O(n!) permutation enumeration passes at n=8, then freezes at n=12 (SIGALRM).
  --mode exp_trap  Tests 2^(2n) <= c * 2^n for c = 1_000_000 -> deterministically fails at n=20.
  --mode all       Runs both demonstrations and exits non-zero if any failure is reproduced.
"""
from __future__ import annotations

import argparse
import itertools
import signal
import sys
import time


def _run_with_alarm(timeout_sec: int, label: str, fn):
    def _on_alarm(signum, frame):  # noqa: ARG001
        raise TimeoutError(f"SIGALRM after {timeout_sec}s: {label} hit asymptotic cliff!")

    old = signal.signal(signal.SIGALRM, _on_alarm)
    signal.alarm(timeout_sec)
    t0 = time.perf_counter()
    try:
        res = fn()
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        return True, res, elapsed_ms
    except TimeoutError as exc:
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        return False, str(exc), elapsed_ms
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, old)


def fib_naive(n: int) -> int:
    if n <= 1:
        return n
    return fib_naive(n - 1) + fib_naive(n - 2)


def count_permutations_naive(n: int) -> int:
    total = 0
    for _ in itertools.permutations(range(n)):
        total += 1
    return total


def demo_cliff(timeout_sec: int = 2) -> int:
    print(f"[cliff] Demonstrating Unit-Test Mirage vs. Production Asymptotic Cliff (SIGALRM={timeout_sec}s)")
    reproduced = 0

    # Unit test scale (n=8)
    ok_f8, res_f8, ms_f8 = _run_with_alarm(timeout_sec, "fib_naive(8)", lambda: fib_naive(8))
    print(f"  [UNIT PASS] fib_naive(8)   = {res_f8} in {ms_f8:.3f} ms (ok={ok_f8})")

    ok_p8, res_p8, ms_p8 = _run_with_alarm(timeout_sec, "perms(8)", lambda: count_permutations_naive(8))
    print(f"  [UNIT PASS] perms(8)       = {res_p8:,} in {ms_p8:.3f} ms (ok={ok_p8})")

    # Production scale (n=34 for O(2^n) / golden ratio phi^n, n=12 for O(n!))
    ok_f34, res_f34, ms_f34 = _run_with_alarm(timeout_sec, "fib_naive(34)", lambda: fib_naive(34))
    if not ok_f34:
        reproduced += 1
        print(f"  [FAIL-REPRODUCED] fib_naive(34): {res_f34} ({ms_f34:.1f} ms)")
    else:
        print(
            f"  [SLOW-CLIFF] fib_naive(34) = {res_f34:,} finished in {ms_f34:.1f} ms "
            f"(~{ms_f34 / max(ms_f8, 1e-6):,.0f}x slower than n=8!)"
        )
        # On very fast CPUs, demonstrate the exact same O(phi^n) cliff at n=38 if n=34 beat 2s.
        ok_f38, res_f38, ms_f38 = _run_with_alarm(timeout_sec, "fib_naive(38)", lambda: fib_naive(38))
        if not ok_f38:
            reproduced += 1
            print(f"  [FAIL-REPRODUCED] fib_naive(38): {res_f38} ({ms_f38:.1f} ms)")

    ok_p12, res_p12, ms_p12 = _run_with_alarm(timeout_sec, "perms(12)", lambda: count_permutations_naive(12))
    if not ok_p12:
        reproduced += 1
        print(f"  [FAIL-REPRODUCED] perms(12): {res_p12} ({ms_p12:.1f} ms)")
    else:
        print(f"  [SLOW-CLIFF] perms(12) = {res_p12:,} finished in {ms_p12:.1f} ms")

    print(f"[cliff] Summary: {reproduced} real SIGALRM timeout(s) reproduced.")
    return 124 if reproduced > 0 else 0


def demo_exp_trap(c: int = 1_000_000, max_n: int = 30) -> int:
    print(f"[exp_trap] Testing false claim: 2^(2n) <= c * 2^n for c = {c:,}")
    try:
        for n in range(1, max_n + 1):
            lhs = 1 << (2 * n)
            rhs = c * (1 << n)
            ratio = 1 << n
            assert lhs <= rhs, (
                f"Assertion failed at n={n}: 2^(2n)={lhs:,} > c*2^n={rhs:,} "
                f"(ratio 2^n = {ratio:,} > c = {c:,})"
            )
            if n in (1, 10, 18, 19):
                print(f"  n={n:2d}: 2^(2n) <= c*2^n holds (ratio 2^n = {ratio:,} <= {c:,})")
    except AssertionError as exc:
        print(f"  [FAIL-REPRODUCED] {exc}")
        print("  [PROOF] Dividing by 2^n requires 2^n <= c, impossible for any constant c.")
        return 2
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Stage 3 broken asymptotics lab demos.")
    parser.add_argument("--mode", choices=("all", "cliff", "exp_trap"), default="all")
    parser.add_argument("--timeout", type=int, default=2, help="SIGALRM timeout in seconds")
    parser.add_argument("--c", type=int, default=1_000_000, help="Constant c for 2^(2n) test")
    args = parser.parse_args()

    rc = 0
    if args.mode in ("all", "exp_trap"):
        rc_exp = demo_exp_trap(c=args.c)
        rc = rc or rc_exp
    if args.mode in ("all", "cliff"):
        rc_cliff = demo_cliff(timeout_sec=args.timeout)
        rc = rc or rc_cliff
    return rc


if __name__ == "__main__":
    sys.exit(main())
