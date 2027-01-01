#!/usr/bin/env python3
"""
Stage 3 — Failing Runtime Demo (Algo3.pdf: Time Functions & Asymptotic Notations)

Demo A — Real Exponential Wall (1.0s Budget per Algorithm):
  Executes actual O(n), O(n^2), O(2^n) (naive recursive Fibonacci), and O(n!)
  (exact permutation enumeration) on real hardware under a strict 1.0s budget.
  Deterministically hits TimeoutError on O(2^n) around n=32..36 and O(n!)
  around n=10..11, physically reproducing CLRS Problem 1-1!

Demo B — Broken Witness Proof:
  Automated verifier testing invalid witness (c=2, n0=1) for 2n+3 <= c*n.
  Fails with AssertionError showing exact violations at n=1 and n=1000.

Expected exit code: 1 (demonstrates both deterministic failures).
"""

import sys
import time
from typing import List

BUDGET_SECONDS = 1.0


def run_linear(n: int) -> int:
    total = 0
    for i in range(n):
        total += i
    return total


def run_quadratic(n: int) -> int:
    total = 0
    for i in range(n):
        for j in range(n):
            total += i ^ j
    return total


def fib_exponential(n: int, deadline: float, state: List[int]) -> int:
    state[0] += 1
    if (state[0] & 0x3FFF) == 0 and time.perf_counter() > deadline:
        raise TimeoutError(
            f"O(2^n) Fibonacci hit {BUDGET_SECONDS:.1f}s wall after {state[0]:,} recursive calls"
        )
    if n <= 1:
        return n
    return fib_exponential(n - 1, deadline, state) + fib_exponential(n - 2, deadline, state)


def permute_factorial(items: List[int], k: int, deadline: float, state: List[int]) -> None:
    if k == len(items):
        state[0] += 1
        if (state[0] & 0x3FFF) == 0 and time.perf_counter() > deadline:
            raise TimeoutError(
                f"O(n!) permutations hit {BUDGET_SECONDS:.1f}s wall after {state[0]:,} leaves"
            )
        return
    for i in range(k, len(items)):
        items[k], items[i] = items[i], items[k]
        permute_factorial(items, k + 1, deadline, state)
        items[k], items[i] = items[i], items[k]


def demo_a_exponential_wall() -> bool:
    print(f"=== Demo A: Real Exponential Wall (budget = {BUDGET_SECONDS:.1f}s per class) ===")

    t0 = time.perf_counter()
    run_linear(100_000)
    print(f"  [OK]  O(n)   n=100,000 finished in {(time.perf_counter() - t0)*1000:.2f} ms")

    t0 = time.perf_counter()
    run_quadratic(1_000)
    print(f"  [OK]  O(n^2) n=1,000   finished in {(time.perf_counter() - t0)*1000:.2f} ms")

    exp_timeout = False
    for n in (28, 32, 35, 38):
        t0 = time.perf_counter()
        state = [0]
        try:
            fib_exponential(n, t0 + BUDGET_SECONDS, state)
            print(f"  [OK]  O(2^n) n={n}      finished in {(time.perf_counter() - t0)*1000:.1f} ms ({state[0]:,} calls)")
        except TimeoutError as exc:
            print(f"  [FAIL AS EXPECTED] O(2^n) n={n}: {exc}")
            exp_timeout = True
            break

    fact_timeout = False
    for n in (9, 10, 11, 12):
        t0 = time.perf_counter()
        state = [0]
        try:
            permute_factorial(list(range(n)), 0, t0 + BUDGET_SECONDS, state)
            print(f"  [OK]  O(n!)  n={n}       finished in {(time.perf_counter() - t0)*1000:.1f} ms ({state[0]:,} perms)")
        except TimeoutError as exc:
            print(f"  [FAIL AS EXPECTED] O(n!) n={n}: {exc}")
            fact_timeout = True
            break

    return exp_timeout and fact_timeout


def demo_b_broken_witness() -> bool:
    print("\n=== Demo B: Broken Witness Proof — f(n)=2n+3 <= c*n with (c=2, n0=1) ===")
    c, n0 = 2, 1
    failures = []
    for n in (1, 10, 100, 1000):
        lhs = 2 * n + 3
        rhs = c * n
        if lhs > rhs:
            failures.append((n, lhs, rhs))

    try:
        assert not failures, (
            "Invalid witness (c=2, n0=1) for 2n+3 = O(n): "
            + "; ".join(f"at n={n}: {lhs} > {rhs}" for n, lhs, rhs in failures)
        )
    except AssertionError as exc:
        print(f"  [FAIL AS EXPECTED] {exc}")
        return True
    print("  [UNEXPECTED] Invalid witness passed!")
    return False


def main() -> int:
    wall_hit = demo_a_exponential_wall()
    witness_failed = demo_b_broken_witness()

    print("\nSummary:")
    print(f"  Demo A exponential/factorial wall reproduced: {'YES' if wall_hit else 'NO'}")
    print(f"  Demo B invalid witness (c=2, n0=1) caught:    {'YES' if witness_failed else 'NO'}")
    return 1 if (wall_hit and witness_failed) else 0


if __name__ == "__main__":
    sys.exit(main())