#!/usr/bin/env python3
"""
CS301 Stage 8 — Verified Fixed Implementations: Counting, LSD Radix & Bucket Sort
Demonstrates:
  1) Stable backward COUNTING-SORT with key-range safety guard
  2) Stable LSD RADIX-SORT on Lecture 6 task [121, 432, 564, 23, 1, 45, 788]
     and a 16-row multi-field Date table (day -> month -> year)
  3) BUCKET-SORT on Lecture 6 uniform floats [.78, .17, .39, .26, .72, .94, .21, .12, .23, .68]
  4) Empirical benchmark vs Python's built-in sorted() on 100,000 bounded integers
"""
import random
import time


def counting_sort_stable(arr, key=lambda x: x, max_allowed_k=2_000_000):
    if not arr:
        return []
    keys = [key(x) for x in arr]
    min_k, max_k = min(keys), max(keys)
    if min_k < 0:
        raise ValueError(f"Negative key {min_k} not supported without offset shifting.")
    if max_k > max_allowed_k:
        raise ValueError(
            f"Key range k={max_k:,} exceeds safety guard {max_allowed_k:,}; "
            "fall back to Radix Sort or Timsort/Merge Sort to prevent OOM."
        )
    C = [0] * (max_k + 1)
    for k in keys:
        C[k] += 1
    for i in range(1, max_k + 1):
        C[i] += C[i - 1]
    B = [None] * len(arr)
    for j in range(len(arr) - 1, -1, -1):  # Backward loop preserves stability!
        k = keys[j]
        B[C[k] - 1] = arr[j]
        C[k] -= 1
    return B


def radix_sort_lsd(arr, base=10):
    if not arr:
        return []
    max_val = max(arr)
    out = list(arr)
    exp = 1
    while max_val // exp > 0:
        out = counting_sort_stable(out, key=lambda x, e=exp: (x // e) % base)
        exp *= base
    return out


def radix_sort_dates(dates):
    # Multi-field LSD order: least significant (day) -> month -> year
    out = counting_sort_stable(dates, key=lambda d: d[2])  # day
    out = counting_sort_stable(out, key=lambda d: d[1])    # month
    out = counting_sort_stable(out, key=lambda d: d[0])    # year
    return out


def bucket_sort(arr):
    n = len(arr)
    if n <= 1:
        return list(arr)
    buckets = [[] for _ in range(n)]
    for x in arr:
        idx = min(n - 1, int(n * x))
        buckets[idx].append(x)
    out = []
    for b in buckets:
        for i in range(1, len(b)):
            key = b[i]
            j = i - 1
            while j >= 0 and b[j] > key:
                b[j + 1] = b[j]
                j -= 1
            b[j + 1] = key
        out.extend(b)
    return out


def main():
    print("=== 1) Stable Counting Sort + Key-Range Guard ===")
    tagged = [(2, "2a"), (5, "5"), (3, "3a"), (0, "0a"), (2, "2b"), (3, "3b"), (0, "0b"), (3, "3c")]
    res_tagged = counting_sort_stable(tagged, key=lambda t: t[0])
    print("Tagged output:", [t[1] for t in res_tagged])
    assert [t[1] for t in res_tagged] == ["0a", "0b", "2a", "2b", "3a", "3b", "3c", "5"]

    try:
        counting_sort_stable([0, 7, 50_000_000])
        raise AssertionError("Safety guard should have raised ValueError")
    except ValueError as exc:
        print("Safety guard caught sparse key range ✓:", exc)

    print("\n=== 2) LSD Radix Sort (Lecture 6 Task + 16-Row Date Table) ===")
    task = [121, 432, 564, 23, 1, 45, 788]
    task_sorted = radix_sort_lsd(task)
    print("Task sorted  :", task_sorted)
    assert task_sorted == sorted(task)

    dates = [
        (2024, 5, 14), (2023, 12, 2), (2024, 5, 3), (2022, 1, 29),
        (2023, 5, 14), (2024, 1, 2), (2022, 12, 10), (2023, 5, 3),
        (2021, 7, 19), (2024, 12, 31), (2021, 7, 4), (2022, 5, 14),
        (2023, 1, 1), (2024, 1, 15), (2022, 1, 10), (2021, 12, 25),
    ]
    dates_sorted = radix_sort_dates(dates)
    assert dates_sorted == sorted(dates)
    print(f"16 dates sorted & verified ✓ (first={dates_sorted[0]}, last={dates_sorted[-1]})")

    print("\n=== 3) Bucket Sort (Lecture 6 Uniform Input) ===")
    u = [0.78, 0.17, 0.39, 0.26, 0.72, 0.94, 0.21, 0.12, 0.23, 0.68]
    u_sorted = bucket_sort(u)
    print("Bucket sorted:", u_sorted)
    assert u_sorted == sorted(u)

    print("\n=== 4) Empirical Benchmark (n = 100,000, keys in [0, 999]) ===")
    rng = random.Random(2026)
    big = [rng.randint(0, 999) for _ in range(100_000)]

    t0 = time.perf_counter()
    c_out = counting_sort_stable(big)
    t_count = (time.perf_counter() - t0) * 1000

    t1 = time.perf_counter()
    r_out = radix_sort_lsd(big)
    t_radix = (time.perf_counter() - t1) * 1000

    t2 = time.perf_counter()
    p_out = sorted(big)
    t_py = (time.perf_counter() - t2) * 1000

    assert c_out == r_out == p_out
    print(f"Counting Sort (Python) : {t_count:7.2f} ms")
    print(f"Radix Sort    (Python) : {t_radix:7.2f} ms")
    print(f"sorted()      (C Timsort): {t_py:5.2f} ms")
    print("All assertions passed ✓")


if __name__ == "__main__":
    main()
