#!/usr/bin/env python3
"""
CS301 Stage 6 — Verified 0-Based Heaps, HEAPSORT, MaxPriorityQueue & k-Way Merge.

Checks:
  1. Lecture 4 Task 1: MAX-HEAPIFY(A, 3) (0-based index 2)
  2. Lecture 4 Task 2: Validates [23, 17, 14, 6, 13, 10, 1, 5, 7, 12] -> violation A[4]=6 < A[9]=7
  3. Full HEAPSORT correctness (O(n lg n), O(1) extra space)
  4. MaxPriorityQueue operations + guarded increase_key
  5. Lecture 5 Ex 6.5-9: k-way sorted list merge via Min-Heap in O(n lg k)
  6. Empirical BUILD-MAX-HEAP sift counts (<= 2n) across n = 1000, 10000, 100000
"""
from __future__ import annotations

import heapq
import math
import random
from typing import Iterable


def left(i: int) -> int:
    return 2 * i + 1


def right(i: int) -> int:
    return 2 * i + 2


def parent(i: int) -> int:
    return (i - 1) // 2


def is_max_heap(a: list[int]) -> tuple[bool, tuple[int, int] | None]:
    n = len(a)
    for i in range(n):
        for c in (left(i), right(i)):
            if c < n and a[c] > a[i]:
                return False, (i, c)
    return True, None


def max_heapify(a: list[int], i: int, heap_size: int) -> int:
    """Iterative 0-based MAX-HEAPIFY. Returns number of swaps performed."""
    swaps = 0
    while True:
        l, r = left(i), right(i)
        largest = i
        if l < heap_size and a[l] > a[largest]:
            largest = l
        if r < heap_size and a[r] > a[largest]:
            largest = r
        if largest == i:
            return swaps
        a[i], a[largest] = a[largest], a[i]
        swaps += 1
        i = largest


def build_max_heap(a: list[int]) -> int:
    """O(n) bottom-up BUILD-MAX-HEAP. Returns total sift swaps."""
    total_swaps = 0
    for i in range(len(a) // 2 - 1, -1, -1):
        total_swaps += max_heapify(a, i, len(a))
    return total_swaps


def heapsort(a: list[int]) -> list[int]:
    """In-place ascending HEAPSORT in O(n lg n) time and O(1) extra space."""
    data = list(a)
    build_max_heap(data)
    for end in range(len(data) - 1, 0, -1):
        data[0], data[end] = data[end], data[0]
        max_heapify(data, 0, end)
    return data


class MaxPriorityQueue:
    def __init__(self, items: Iterable[int] = ()) -> None:
        self.a: list[int] = list(items)
        build_max_heap(self.a)

    def maximum(self) -> int:
        if not self.a:
            raise IndexError("heap underflow")
        return self.a[0]

    def extract_max(self) -> int:
        if not self.a:
            raise IndexError("heap underflow")
        mx = self.a[0]
        last = self.a.pop()
        if self.a:
            self.a[0] = last
            max_heapify(self.a, 0, len(self.a))
        return mx

    def increase_key(self, i: int, key: int) -> None:
        if i < 0 or i >= len(self.a):
            raise IndexError("index out of range")
        if key < self.a[i]:
            raise ValueError(f"new key {key} is smaller than current key {self.a[i]}")
        self.a[i] = key
        while i > 0 and self.a[parent(i)] < self.a[i]:
            p = parent(i)
            self.a[i], self.a[p] = self.a[p], self.a[i]
            i = p

    def insert(self, key: int) -> None:
        self.a.append(key)
        self.increase_key(len(self.a) - 1, key)


def merge_k_sorted_lists(lists: list[list[int]]) -> list[int]:
    """Merge k sorted lists in O(n lg k) time using a size-k Min-Heap."""
    heap: list[tuple[int, int, int]] = []
    for li, lst in enumerate(lists):
        if lst:
            heapq.heappush(heap, (lst[0], li, 0))
    out: list[int] = []
    while heap:
        val, li, idx = heapq.heappop(heap)
        out.append(val)
        nxt = idx + 1
        if nxt < len(lists[li]):
            heapq.heappush(heap, (lists[li][nxt], li, nxt))
    return out


def main() -> None:
    print("=== CS301 Stage 6: Fixed Heap & Priority Queue Verification ===")

    # 1. Lecture 4 Task 1: MAX-HEAPIFY(A, 3) -> 0-based index 2
    t1 = [27, 17, 3, 16, 13, 10, 1, 5, 7, 12, 4, 8, 9, 0]
    sw = max_heapify(t1, 2, len(t1))
    assert t1 == [27, 17, 10, 16, 13, 9, 1, 5, 7, 12, 4, 8, 3, 0], t1
    print(f"[PASS] Lec 4 Task 1 MAX-HEAPIFY(A, 3): swaps={sw}, result={t1}")

    # 2. Lecture 4 Task 2: Max-Heap validator
    t2 = [23, 17, 14, 6, 13, 10, 1, 5, 7, 12]
    ok, viol = is_max_heap(t2)
    assert not ok and viol == (3, 8), (ok, viol)
    print(f"[PASS] Lec 4 Task 2 Validator: valid={ok}, violation (1-based) A[{viol[0]+1}]={t2[viol[0]]} < A[{viol[1]+1}]={t2[viol[1]]}")

    # 3. HEAPSORT on Lecture 4 p.74
    hs_in = [16, 14, 10, 8, 7, 9, 3, 2, 4, 1]
    hs_out = heapsort(hs_in)
    assert hs_out == [1, 2, 3, 4, 7, 8, 9, 10, 14, 16]
    print(f"[PASS] HEAPSORT: {hs_out}")

    # 4. MaxPriorityQueue + guarded increase_key
    pq = MaxPriorityQueue([16, 14, 10, 8, 7, 9, 3, 2, 4, 1])
    pq.increase_key(8, 15)  # 1-based index 9 (value 4 -> 15)
    assert is_max_heap(pq.a)[0] and pq.a[1] == 15
    try:
        pq.increase_key(1, 0)
        raise AssertionError("expected ValueError")
    except ValueError:
        pass
    assert pq.extract_max() == 16 and pq.maximum() == 15
    print("[PASS] MaxPriorityQueue: increase_key, guard ValueError, extract_max verified")

    # 5. k-Way Sorted List Merge (Lecture 5 Ex 6.5-9)
    streams = [[2, 9, 14, 23], [1, 7, 15, 20], [4, 8, 12, 25], [3, 6, 18, 22]]
    merged = merge_k_sorted_lists(streams)
    assert merged == sorted(x for s in streams for x in s)
    print(f"[PASS] k-Way Merge (k=4, n={len(merged)}): {merged}")

    # 6. Empirical O(n) BUILD-MAX-HEAP swap count
    rng = random.Random(301)
    print("\nEmpirical BUILD-MAX-HEAP Sift Swaps (confirming <= 2n linear bound):")
    for n in (1000, 10000, 100000):
        sample = [rng.randint(0, 1_000_000) for _ in range(n)]
        swaps = build_max_heap(sample)
        assert is_max_heap(sample)[0]
        assert swaps <= 2 * n, f"swaps={swaps} exceeded 2n={2*n}"
        print(f"  n={n:<7} | swaps={swaps:<7} | swaps/n={swaps/n:.3f} | naive n*lg(n)={int(n*math.log2(n)):<8}")

    print("\nALL STAGE 6 VERIFICATIONS PASSED ✓")


if __name__ == "__main__":
    main()
