#!/usr/bin/env python3
"""
CS301 Stage 8 — Real Runtime Failure Lab: Linear-Time Sorting Pitfalls
Deterministically reproduces THREE real failures inside the 128MB Docker container:
  1) --mode sparse_oom     : Counting Sort on [0, 7, 50_000_000] -> OOMKill (137) / MemoryError
  2) --mode unstable_radix : LSD Radix Sort with unstable forward counting pass -> assertion FAIL
  3) --mode skewed_bucket  : Bucket Sort on 12,000 clustered floats [0.001, 0.009] -> O(n^2) slowdown
"""
import argparse
import random
import sys
import time


def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr


def bucket_sort(arr, num_buckets=10):
    buckets = [[] for _ in range(num_buckets)]
    for x in arr:
        idx = min(num_buckets - 1, int(x * num_buckets))
        buckets[idx].append(x)
    out = []
    for b in buckets:
        insertion_sort(b)
        out.extend(b)
    return out, [len(b) for b in buckets]


def run_sparse_oom(k_max=50_000_000):
    arr = [0, 7, k_max]
    est_mb = ((max(arr) + 1) * 8) / (1024 * 1024)
    print(f"[sparse_oom] Input A = {arr}")
    print(f"[sparse_oom] Allocating C[0..{k_max:,}] (~{est_mb:.1f} MiB of pointer slots alone)...")
    try:
        # In a 128MB container, this triggers real kernel OOMKill (exit 137) or MemoryError.
        C = [0] * (max(arr) + 1)
        for x in arr:
            C[x] += 1
        print(f"[sparse_oom] WARNING: Host RAM absorbed {est_mb:.1f} MiB; in 128MB Docker this OOM-kills (Exit 137)!")
        sys.exit(2)
    except MemoryError as exc:
        print(f"[sparse_oom] FAILED as expected with MemoryError: {exc}")
        sys.exit(1)


def run_unstable_radix():
    data = [326, 453, 608, 835, 751, 435, 704, 690]
    arr = list(data)
    print(f"[unstable_radix] Input: {arr}")
    for exp in (1, 10, 100):
        # BUG: forward loop (0 -> n-1) breaks stability of Counting Sort!
        C = [0] * 10
        for x in arr:
            C[(x // exp) % 10] += 1
        for i in range(1, 10):
            C[i] += C[i - 1]
        B = [0] * len(arr)
        for j in range(len(arr)):  # <-- FORWARD LOOP = UNSTABLE!
            d = (arr[j] // exp) % 10
            B[C[d] - 1] = arr[j]
            C[d] -= 1
        arr = B
        print(f"[unstable_radix] After pass exp={exp:3d}: {arr}")

    expected = sorted(data)
    print(f"[unstable_radix] Expected sorted: {expected}")
    assert arr == expected, (
        f"SILENT CORRUPTION DETECTED! Got {arr} != {expected}. "
        "Forward counting loop inverted tie order and broke LSD Radix Sort."
    )


def run_skewed_bucket(n=12_000):
    rng = random.Random(42)
    uniform_data = [rng.random() for _ in range(n)]
    skewed_data = [rng.uniform(0.001, 0.009) for _ in range(n)]

    t0 = time.perf_counter()
    u_sorted, u_sizes = bucket_sort(uniform_data, num_buckets=n)
    t_uniform = (time.perf_counter() - t0) * 1000
    assert u_sorted == sorted(uniform_data)

    # Lecture 6 B[0..9] buckets: all [0.001, 0.009] values collide into B[0]
    t1 = time.perf_counter()
    s_sorted, s_sizes = bucket_sort(skewed_data, num_buckets=10)
    t_skewed = (time.perf_counter() - t1) * 1000
    assert s_sorted == sorted(skewed_data)

    ratio = t_skewed / max(t_uniform, 0.001)
    print(f"[skewed_bucket] n = {n:,} elements")
    print(f"[skewed_bucket] Uniform  [0, 1)       : {t_uniform:8.2f} ms (max bucket size = {max(u_sizes)})")
    print(f"[skewed_bucket] Skewed [0.001, 0.009] : {t_skewed:8.2f} ms (max bucket size = {max(s_sizes)})")
    print(f"[skewed_bucket] Slowdown factor       : {ratio:8.1f}x worse due to O(n^2) Insertion Sort pile-up!")
    if max(s_sizes) > n * 0.5:
        print("[skewed_bucket] FAILED distribution check: >50% of elements collided into a single bucket!")
        sys.exit(2)


def main():
    parser = argparse.ArgumentParser(description="Stage 8 Broken Linear-Time Sorts Lab")
    parser.add_argument(
        "--mode",
        choices=["sparse_oom", "unstable_radix", "skewed_bucket"],
        required=True,
        help="Failure scenario to reproduce",
    )
    parser.add_argument("--n", type=int, default=12_000, help="Size for skewed_bucket mode")
    args = parser.parse_args()

    if args.mode == "sparse_oom":
        run_sparse_oom()
    elif args.mode == "unstable_radix":
        run_unstable_radix()
    elif args.mode == "skewed_bucket":
        run_skewed_bucket(args.n)


if __name__ == "__main__":
    main()
