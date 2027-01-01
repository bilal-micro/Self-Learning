#!/usr/bin/env python3
"""Stage 1 fixed instrumented implementations matching Algo1.pdf pp. 5-8 exact counts."""
from __future__ import annotations

import sys


def swap_instrumented(a: int, b: int) -> tuple[tuple[int, int], int, int]:
    """Algo1.pdf p. 5: F(n) = 3, S(n) = 3."""
    f = 0
    temp = a; f += 1
    a = b; f += 1
    b = temp; f += 1
    s = 3  # a, b, temp
    return (a, b), f, s


def sum_instrumented(arr: list[int]) -> tuple[int, int, int]:
    """Algo1.pdf p. 6: F(n) = 2n + 3, S(n) = n + 3."""
    n = len(arr)
    f = 0
    total = 0; f += 1  # s = 0
    i = 0
    while True:
        f += 1  # loop header check (executes n + 1 times)
        if not (i < n):
            break
        total = total + arr[i]; f += 1  # loop body (executes n times)
        i += 1
    f += 1  # return s
    s = n + 3  # arr (n), n (1), s (1), i (1)
    return total, f, s


def add_matrix_instrumented(
    A: list[list[int]], B: list[list[int]]
) -> tuple[list[list[int]], int, int]:
    """Algo1.pdf p. 7: F(n) = 2n^2 + 2n + 1, S(n) = 3n^2 + 3."""
    n = len(A)
    Res = [[0] * n for _ in range(n)]
    f = 0
    r = 0
    while True:
        f += 1  # outer header: n + 1
        if not (r < n):
            break
        c = 0
        while True:
            f += 1  # inner header: n(n + 1) = n^2 + n
            if not (c < n):
                break
            Res[r][c] = A[r][c] + B[r][c]; f += 1  # body: n^2
            c += 1
        r += 1
    s = 3 * n * n + 3  # A, B, Res (3n^2) + n, r, c (3)
    return Res, f, s


def multiply_matrix_instrumented(
    A: list[list[int]], B: list[list[int]]
) -> tuple[list[list[int]], int, int]:
    """Algo1.pdf p. 8: F(n) = 2n^3 + 3n^2 + 2n + 1, S(n) = 3n^2 + 4."""
    n = len(A)
    Res = [[0] * n for _ in range(n)]
    f = 0
    i = 0
    while True:
        f += 1  # i-loop header: n + 1
        if not (i < n):
            break
        j = 0
        while True:
            f += 1  # j-loop header: n(n + 1) = n^2 + n
            if not (j < n):
                break
            Res[i][j] = 0; f += 1  # reset cell: n^2
            k = 0
            while True:
                f += 1  # k-loop header: n^2(n + 1) = n^3 + n^2
                if not (k < n):
                    break
                Res[i][j] = Res[i][j] + A[i][k] * B[k][j]; f += 1  # body: n^3
                k += 1
            j += 1
        i += 1
    s = 3 * n * n + 4  # A, B, Res (3n^2) + n, i, j, k (4)
    return Res, f, s


def verify_all() -> int:
    # 1. Swap (p. 5)
    (na, nb), f_swap, s_swap = swap_instrumented(10, 25)
    assert (na, nb) == (25, 10)
    assert f_swap == 3, f"Swap F expected 3, got {f_swap}"
    assert s_swap == 3, f"Swap S expected 3, got {s_swap}"
    print(f"[PASS] Swap(10, 25)        -> F={f_swap} (expected 3), S={s_swap} (expected 3)")

    # 2. Sum, Add_matrix, Multiply_matrix across multiple n values
    for n in (0, 1, 2, 5, 10, 15):
        arr = list(range(1, n + 1))
        total, f_sum, s_sum = sum_instrumented(arr)
        exp_f_sum = 2 * n + 3
        exp_s_sum = n + 3
        assert total == n * (n + 1) // 2
        assert f_sum == exp_f_sum, f"Sum F(n={n}) expected {exp_f_sum}, got {f_sum}"
        assert s_sum == exp_s_sum, f"Sum S(n={n}) expected {exp_s_sum}, got {s_sum}"

        A = [[r + c for c in range(n)] for r in range(n)]
        B = [[(r * 2) - c for c in range(n)] for r in range(n)]

        Res_add, f_add, s_add = add_matrix_instrumented(A, B)
        exp_f_add = 2 * n * n + 2 * n + 1
        exp_s_add = 3 * n * n + 3
        assert f_add == exp_f_add, f"Add_matrix F(n={n}) expected {exp_f_add}, got {f_add}"
        assert s_add == exp_s_add, f"Add_matrix S(n={n}) expected {exp_s_add}, got {s_add}"
        if n > 0:
            assert Res_add[0][0] == A[0][0] + B[0][0]

        Res_mul, f_mul, s_mul = multiply_matrix_instrumented(A, B)
        exp_f_mul = 2 * n**3 + 3 * n**2 + 2 * n + 1
        exp_s_mul = 3 * n**2 + 4
        assert f_mul == exp_f_mul, f"Multiply_matrix F(n={n}) expected {exp_f_mul}, got {f_mul}"
        assert s_mul == exp_s_mul, f"Multiply_matrix S(n={n}) expected {exp_s_mul}, got {s_mul}"
        if n > 0:
            expected_00 = sum(A[0][k] * B[k][0] for k in range(n))
            assert Res_mul[0][0] == expected_00

        print(
            f"[PASS] n={n:2d} | Sum F={f_sum:3d} S={s_sum:2d} "
            f"| Add F={f_add:4d} S={s_add:3d} "
            f"| Mul F={f_mul:5d} S={s_mul:3d}"
        )

    print("\nAll Algo1.pdf (pp. 5-8) Frequency Count & Space assertions passed!")
    return 0


if __name__ == "__main__":
    sys.exit(verify_all())
