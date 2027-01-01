#!/usr/bin/env python3
"""
Unified 9-Stage Runtime Verification Runner for the DAA Interactive Lab.

Runs every stage's broken_demo.py (verifying deterministic non-zero failure)
and fixed_demo.py (verifying clean exit 0), then prints a compact summary table.
"""

from __future__ import annotations

import subprocess
import sys
import time
from dataclasses import dataclass
from pathlib import Path

LAB_ROOT = Path(__file__).resolve().parent


@dataclass(frozen=True)
class StageSpec:
    num: int
    title: str
    broken_cmd: list[str]
    fixed_cmd: list[str]
    broken_label: str
    fixed_label: str


STAGES: list[StageSpec] = [
    StageSpec(
        1,
        "Frequency Count",
        ["stage01_frequency/broken_demo.py"],
        ["stage01_frequency/fixed_demo.py"],
        "SIGALRM + SLA breach",
        "Exact F(n)/S(n)",
    ),
    StageSpec(
        2,
        "Loop Variations",
        ["stage02_loops/broken_demo.py"],
        ["stage02_loops/fixed_demo.py"],
        "3 loop/GCD traps",
        "Safe bounds + Euclid",
    ),
    StageSpec(
        3,
        "Asymptotic Bounds",
        ["stage03_asymptotics/broken_demo.py"],
        ["stage03_asymptotics/fixed_demo.py"],
        "2^n wall + bad (c,n0)",
        "O(n) fib + 6 proofs",
    ),
    StageSpec(
        4,
        "Divide & Conquer",
        ["stage4_recurrences/broken_demo.py", "--mode", "both"],
        ["stage4_recurrences/fixed_demo.py"],
        "RecursionError + SIGALRM",
        "Iterative + Memo",
    ),
    StageSpec(
        5,
        "Master Theorem",
        ["stage5_master_theorem/broken_demo.py"],
        ["stage5_master_theorem/fixed_demo.py"],
        "Naive clf + b=1 crash",
        "Extended MT + guards",
    ),
    StageSpec(
        6,
        "Graphs & BFS/DFS",
        ["stage6_graphs/broken_demo.py", "--mode", "all"],
        ["stage6_graphs/fixed_demo.py"],
        "no_visited + push_dfs",
        "Sparse list + pop-DFS",
    ),
    StageSpec(
        7,
        "Shortest Paths",
        ["stage7_shortest_paths/broken_demo.py"],
        ["stage7_shortest_paths/fixed_demo.py"],
        "Neg-edge + neg-cycle",
        "Checked Dijk + BF",
    ),
    StageSpec(
        8,
        "Greedy & Huffman",
        ["stage8_greedy_huffman/broken_demo.py"],
        ["stage8_greedy_huffman/fixed_demo.py"],
        "Coin/prefix/1-sym bugs",
        "heapq Huffman codec",
    ),
    StageSpec(
        9,
        "MST: Prim & Kruskal",
        ["stage9_mst/broken_demo.py"],
        ["stage9_mst/fixed_demo.py"],
        "visited-set/disconn/DSU",
        "Heap Prim + Rank DSU",
    ),
]


def run_script(args: list[str], timeout_s: int = 25) -> tuple[int, float, str]:
    cmd = [sys.executable, *args]
    t0 = time.perf_counter()
    try:
        proc = subprocess.run(
            cmd,
            cwd=LAB_ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            timeout=timeout_s,
            check=False,
        )
        elapsed = (time.perf_counter() - t0) * 1000.0
        return proc.returncode, elapsed, proc.stdout
    except subprocess.TimeoutExpired:
        elapsed = (time.perf_counter() - t0) * 1000.0
        return 124, elapsed, f"Subprocess timed out after {timeout_s}s"


def main() -> int:
    print("=" * 92)
    print("DAA RUNTIME LAB — 9-STAGE REALITY VERIFICATION TABLE")
    print(f"Python: {sys.version.split()[0]} | Lab Root: {LAB_ROOT}")
    print("=" * 92)
    print(
        f"{'Stage':<7} {'Topic':<20} {'Broken (expect !=0)':<24} {'Fixed (expect 0)':<22} {'Status'}"
    )
    print("-" * 92)

    all_ok = True
    for spec in STAGES:
        b_rc, b_ms, b_out = run_script(spec.broken_cmd)
        f_rc, f_ms, f_out = run_script(spec.fixed_cmd)

        b_ok = b_rc != 0
        f_ok = f_rc == 0
        stage_ok = b_ok and f_ok
        if not stage_ok:
            all_ok = False

        b_cell = f"rc={b_rc:<3} ({b_ms:6.0f}ms)"
        f_cell = f"rc={f_rc:<3} ({f_ms:6.0f}ms)"
        status = "PASS ✓" if stage_ok else "FAIL ✗"
        print(f"S{spec.num:<6} {spec.title:<20} {b_cell:<24} {f_cell:<22} {status}")

        if not b_ok:
            print(f"  [UNEXPECTED] S{spec.num} broken_demo returned 0! Tail:\n    " + "\n    ".join(b_out.splitlines()[-4:]))
        if not f_ok:
            print(f"  [UNEXPECTED] S{spec.num} fixed_demo returned {f_rc}! Tail:\n    " + "\n    ".join(f_out.splitlines()[-6:]))

    print("=" * 92)
    if all_ok:
        print("RESULT: 9/9 STAGES VERIFIED (all broken demos failed deterministically; all fixed demos passed).")
        print("NOTE: Stage 6 OOMKill (exit 137) is executed separately by lab/run_all.sh in a 128MB container.")
        return 0

    print("RESULT: VERIFICATION FAILED — inspect unexpected stage outputs above.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
