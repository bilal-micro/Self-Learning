#!/usr/bin/env python3
"""
CS301 Stage 6 — Real Failing Runtime Lab: Heaps, HEAPSORT & Priority Queues.

Deterministically reproduces THREE classic heap implementation bugs:
  1. --mode forgot_heapsize   : HEAPSORT calls max_heapify(a, 0, len(a)) instead
                                of shrinking heap_size=end -> unsorted output.
  2. --mode index_off_by_one  : Pasting CLRS 1-based left=2*i, right=2*i+1 onto
                                a 0-based Python list -> RecursionError or bad links.
  3. --mode bad_increase_key  : Unguarded increase_key allows key < A[i] ->
                                silently corrupts the Max-Heap invariant.
"""
from __future__ import annotations

import argparse
import sys


def is_max_heap(a: list[int]) -> tuple[bool, tuple[int, int] | None]:
    n = len(a)
    for i in range(n):
        for c in (2 * i + 1, 2 * i + 2):
            if c < n and a[c] > a[i]:
                return False, (i, c)
    return True, None


def max_heapify_correct(a: list[int], i: int, heap_size: int) -> None:
    while True:
        l, r = 2 * i + 1, 2 * i + 2
        largest = i
        if l < heap_size and a[l] > a[largest]:
            largest = l
        if r < heap_size and a[r] > a[largest]:
            largest = r
        if largest == i:
            return
        a[i], a[largest] = a[largest], a[i]
        i = largest


def build_max_heap_correct(a: list[int]) -> None:
    for i in range(len(a) // 2 - 1, -1, -1):
        max_heapify_correct(a, i, len(a))


def fail_forgot_heapsize() -> int:
    print("=== FAILURE 1: Forgotten heap_size Decrement in HEAPSORT ===")
    a = [16, 14, 10, 8, 7, 9, 3, 2, 4, 1]
    n = len(a)
    build_max_heap_correct(a)
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        # BUG: passing n instead of end pulls sorted maxima back up!
        max_heapify_correct(a, 0, n)
    print(f"Result:   {a}")
    print(f"Expected: {sorted(a)}")
    if a != sorted(a):
        print("FAIL [AssertionError]: output is NOT sorted because heap_size never shrank!")
        return 1
    return 0


def fail_index_off_by_one() -> int:
    print("=== FAILURE 2: CLRS 1-Based Formulas on 0-Based Python List ===")
    sys.setrecursionlimit(200)

    def broken_max_heapify(a: list[int], i: int, heap_size: int) -> None:
        # BUG: 1-based formulas on 0-based list -> left(0) == 0!
        l = 2 * i
        r = 2 * i + 1
        largest = i
        if l < heap_size and a[l] >= a[largest]:  # self-comparison when i=0!
            largest = l
        if r < heap_size and a[r] > a[largest]:
            largest = r
        if largest != i or (i == 0 and l == 0):
            a[i], a[largest] = a[largest], a[i]
            broken_max_heapify(a, largest, heap_size)

    a = [2, 5, 7, 3, 1, 4, 6]
    try:
        broken_max_heapify(a, 0, len(a))
    except RecursionError as exc:
        print(f"FAIL [RecursionError]: {exc} — left(0) = 2*0 = 0 causes infinite self-recursion!")
        return 1
    ok, viol = is_max_heap(a)
    if not ok:
        print(f"FAIL [MaxHeapError]: corrupted heap {a} at pair {viol}")
        return 1
    return 0


def fail_bad_increase_key() -> int:
    print("=== FAILURE 3: Unguarded HEAP-INCREASE-KEY (key < A[i]) ===")
    a = [16, 14, 10, 8, 7, 9, 3, 2, 4, 1]
    idx, new_key = 1, 0  # A[1] is 14 -> decreasing to 0 silently!
    print(f"Before: A[{idx}] = {a[idx]}, setting unguarded key = {new_key}")
    # BUG: missing `if key < a[i]: raise ValueError(...)`
    a[idx] = new_key
    i = idx
    while i > 0 and a[(i - 1) // 2] < a[i]:
        p = (i - 1) // 2
        a[i], a[p] = a[p], a[i]
        i = p
    ok, viol = is_max_heap(a)
    print(f"After:  {a}")
    if not ok:
        p, c = viol
        print(
            f"FAIL [InvariantCorrupted]: Max-Heap broken silently! "
            f"Parent A[{p}]={a[p]} < Child A[{c}]={a[c]}"
        )
        return 1
    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description="CS301 Stage 6 failing heap demos")
    parser.add_argument(
        "--mode",
        choices=("forgot_heapsize", "index_off_by_one", "bad_increase_key", "all"),
        default="all",
    )
    args = parser.parse_args()

    rc = 0
    if args.mode in ("forgot_heapsize", "all"):
        rc |= fail_forgot_heapsize()
    if args.mode in ("index_off_by_one", "all"):
        rc |= fail_index_off_by_one()
    if args.mode in ("bad_increase_key", "all"):
        rc |= fail_bad_increase_key()
    sys.exit(rc)


if __name__ == "__main__":
    main()
