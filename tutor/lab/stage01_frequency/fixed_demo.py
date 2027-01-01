#!/usr/bin/env python3
"""
Stage 1 — Fixed & Instrumented Frequency Count Verification (Algo1.pdf Slides 5–8)

Runs instrumented primitive-step counters for:
  1. Swap(a, b)               -> F(n) = 3,                 S(n) = 3
  2. Sum(arr, n)              -> F(n) = 2n + 3,            S(n) = n + 3
  3. Add_matrix(A, B, n)      -> F(n) = 2n^2 + 2n + 1,     S(n) = 3n^2 + 3
  4. Multiply_matrix(A, B, n) -> F(n) = 2n^3 + 3n^2 + 2n + 1, S(n) = 3n^2 + 4

Asserts exact integer equality for n in {2, 5, 10}.
Expected exit code: 0.
"""

import sys


def instrumented_swap(a: int, b: int):
    steps = 0
    temp = a
    steps += 1
    a = b
    steps += 1
    b = temp
    steps += 1
    # Space words: a, b, temp
    space_words = 3
    return (a, b), steps, space_words


def instrumented_sum(arr: list[int], n: int):
    steps = 0
    s = 0
    steps += 1  # s = 0

    i = 0
    while True:
        steps += 1  # for-header check (TRUE n times + FALSE 1 time = n + 1)
        if not (i < n):
            break
        s = s + arr[i]
        steps += 1  # loop body
        i += 1

    steps += 1  # return s
    # Space words: arr (n) + n (1) + s (1) + i (1)
    space_words = len(arr) + 3
    return s, steps, space_words


def instrumented_add_matrix(a: list[list[int]], b: list[list[int]], n: int):
    steps = 0
    res = [[0] * n for _ in range(n)]

    r = 0
    while True:
        steps += 1  # outer for-header (n + 1)
        if not (r < n):
            break
        c = 0
        while True:
            steps += 1  # inner for-header (n * (n + 1))
            if not (c < n):
                break
            res[r][c] = a[r][c] + b[r][c]
            steps += 1  # body (n^2)
            c += 1
        r += 1

    # Space words: A (n^2) + B (n^2) + Res (n^2) + n (1) + r (1) + c (1)
    space_words = 3 * n * n + 3
    return res, steps, space_words


def instrumented_multiply_matrix(a: list[list[int]], b: list[list[int]], n: int):
    steps = 0
    res = [[0] * n for _ in range(n)]

    i = 0
    while True:
        steps += 1  # outer i loop header (n + 1)
        if not (i < n):
            break
        j = 0
        while True:
            steps += 1  # middle j loop header (n * (n + 1))
            if not (j < n):
                break
            res[i][j] = 0
            steps += 1  # initialization (n^2)
            k = 0
            while True:
                steps += 1  # inner k loop header (n^2 * (n + 1))
                if not (k < n):
                    break
                res[i][j] = res[i][j] + a[i][k] * b[k][j]
                steps += 1  # multiply-accumulate body (n^3)
                k += 1
            j += 1
        i += 1

    # Space words: A (n^2) + B (n^2) + Res (n^2) + n (1) + i (1) + j (1) + k (1)
    space_words = 3 * n * n + 4
    return res, steps, space_words


def main() -> int:
    test_sizes = [2, 5, 10]
    print("=== Stage 1 Fixed Demo: Exact Frequency Count Assertions (Algo1.pdf Slides 5–8) ===")
    print(f"{'Algorithm':<18} {'n':>3} | {'Measured F(n)':>13} {'Formula F(n)':>12} | {'Measured S(n)':>13} {'Formula S(n)':>12} | Status")
    print("-" * 88)

    for n in test_sizes:
        # 1. Swap
        swapped, f_swap, s_swap = instrumented_swap(10, 20)
        exp_f_swap, exp_s_swap = 3, 3
        assert swapped == (20, 10), "Swap result mismatch"
        assert f_swap == exp_f_swap and s_swap == exp_s_swap
        print(f"{'Swap':<18} {n:>3} | {f_swap:>13} {exp_f_swap:>12} | {s_swap:>13} {exp_s_swap:>12} | PASS")

        # 2. Sum
        arr = list(range(1, n + 1))
        total, f_sum, s_sum = instrumented_sum(arr, n)
        exp_f_sum, exp_s_sum = 2 * n + 3, n + 3
        assert total == n * (n + 1) // 2, "Sum result mismatch"
        assert f_sum == exp_f_sum and s_sum == exp_s_sum
        print(f"{'Sum':<18} {n:>3} | {f_sum:>13} {exp_f_sum:>12} | {s_sum:>13} {exp_s_sum:>12} | PASS")

        # 3. Add_matrix
        mat_a = [[r + c for c in range(n)] for r in range(n)]
        mat_b = [[(r + 1) * (c + 1) for c in range(n)] for r in range(n)]
        added, f_add, s_add = instrumented_add_matrix(mat_a, mat_b, n)
        exp_f_add, exp_s_add = 2 * n * n + 2 * n + 1, 3 * n * n + 3
        assert added[0][0] == mat_a[0][0] + mat_b[0][0]
        assert f_add == exp_f_add and s_add == exp_s_add
        print(f"{'Add_matrix':<18} {n:>3} | {f_add:>13} {exp_f_add:>12} | {s_add:>13} {exp_s_add:>12} | PASS")

        # 4. Multiply_matrix
        _prod, f_mul, s_mul = instrumented_multiply_matrix(mat_a, mat_b, n)
        exp_f_mul = 2 * (n ** 3) + 3 * n * n + 2 * n + 1
        exp_s_mul = 3 * n * n + 4
        assert f_mul == exp_f_mul and s_mul == exp_s_mul
        print(f"{'Multiply_matrix':<18} {n:>3} | {f_mul:>13} {exp_f_mul:>12} | {s_mul:>13} {exp_s_mul:>12} | PASS")

    print("-" * 88)
    print("ALL 12 EXACT FREQUENCY COUNT ASSERTIONS PASSED (n in {2, 5, 10}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
