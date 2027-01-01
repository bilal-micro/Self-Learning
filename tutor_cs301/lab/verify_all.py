#!/usr/bin/env python3
"""
Unified 14-Stage CS301 Runtime Verification Runner (`tutor_cs301/lab/verify_all.py`).

Executes every present stage's broken_demo.py (expecting deterministic non-zero
failure) and fixed_demo.py (expecting clean exit code 0), then prints a compact
14-Stage CS301 Reality Verification Table. Missing stage directories are marked
honestly as MISSING rather than fabricated as passed.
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
    folder: str
    broken_args: tuple[str, ...] = ()
    fixed_args: tuple[str, ...] = ()
    broken_label: str = "deterministic fail"
    fixed_label: str = "assertions pass"


STAGES: list[StageSpec] = [
    StageSpec(1, "Intro & Frequency Count", "stage1_freq_count", ("--mode", "finiteness"), (), "SIGALRM finiteness", "Exact F(n)/S(n)"),
    StageSpec(2, "Loops & Insertion Sort", "stage2_loops_insertion", (), (), "Loop/invariant bugs", "Safe loops + sort"),
    StageSpec(3, "Growth & Asymptotics", "stage3_asymptotics", ("--mode", "all"), (), "Exp trap & cliff", "Stirling & CLRS 1-1"),
    StageSpec(4, "D&C & Merge Sort", "stage4_recurrences_mergesort", ("--mode", "missing_sentinel"), (), "IndexError sentinel", "Sentinel + memo"),
    StageSpec(5, "Master Theorem", "stage5_master_theorem", (), (), "Naive clf / b=1", "Extended MT + guards"),
    StageSpec(6, "Heaps & Priority Queue", "stage6_heaps", (), (), "Heap violations", "Build/Sort/PQ"),
    StageSpec(7, "Quicksort & Partition", "stage7_quicksort", (), (), "Sorted/equal O(n²)", "3-way + random"),
    StageSpec(8, "Linear-Time Sorts", "stage8_linear_sorts", (), (), "Stability/range bug", "Count/Radix/Bucket"),
    StageSpec(9, "Binary Search Trees", "stage9_bst", (), (), "Skew/delete bugs", "BST invariants"),
    StageSpec(10, "Dynamic Programming", "stage10_dp", (), (), "Greedy/exp trap", "Bottom-up DP"),
    StageSpec(11, "Greedy & Huffman", "stage11_greedy_huffman", (), (), "Non-prefix/coin bug", "heapq Huffman"),
    StageSpec(12, "Graphs & BFS/DFS", "stage12_graphs", (), (), "no_visited/push-DFS", "Sparse list + pop"),
    StageSpec(13, "Shortest Paths", "stage13_shortest_paths", (), (), "Neg-edge/cycle bug", "Dijk + Bellman-Ford"),
    StageSpec(14, "MST: Prim & Kruskal", "stage14_mst", (), (), "visited-set/disconn", "Heap Prim + Rank DSU"),
]


def run_script(rel_path: Path, args: tuple[str, ...], timeout_s: int = 25) -> tuple[str, int, float, str]:
    cmd = [sys.executable, str(rel_path), *args]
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
        return "DONE", proc.returncode, elapsed, proc.stdout
    except subprocess.TimeoutExpired:
        elapsed = (time.perf_counter() - t0) * 1000.0
        return "TIMEOUT", 124, elapsed, ""


def main() -> int:
    print("=" * 98)
    print("CS301 14-Stage Reality Verification Table  (Python", sys.version.split()[0], ")")
    print("=" * 98)
    header = f"{'Stg':>3} | {'Topic':<23} | {'Broken Demo':<21} | {'Fixed Demo':<20} | {'Status':<10}"
    print(header)
    print("-" * 98)

    present = 0
    ok_count = 0
    missing: list[int] = []
    failed: list[int] = []

    for spec in STAGES:
        broken_path = LAB_ROOT / spec.folder / "broken_demo.py"
        fixed_path = LAB_ROOT / spec.folder / "fixed_demo.py"

        if not broken_path.exists() or not fixed_path.exists():
            missing.append(spec.num)
            print(f"{spec.num:>3} | {spec.title:<23} | {'MISSING':<21} | {'MISSING':<20} | {'MISSING':<10}")
            continue

        present += 1
        b_state, b_rc, b_ms, _ = run_script(broken_path, spec.broken_args)
        f_state, f_rc, f_ms, f_out = run_script(fixed_path, spec.fixed_args)

        b_ok = b_rc != 0
        f_ok = f_state == "DONE" and f_rc == 0
        status = "PASS" if (b_ok and f_ok) else "FAIL"
        if status == "PASS":
            ok_count += 1
        else:
            failed.append(spec.num)

        b_col = f"rc={b_rc} ({b_ms:.0f}ms)"
        f_col = f"rc={f_rc} ({f_ms:.0f}ms)"
        print(f"{spec.num:>3} | {spec.title:<23} | {b_col:<21} | {f_col:<20} | {status:<10}")
        if not f_ok and f_out:
            tail = "\n    ".join(f_out.strip().splitlines()[-4:])
            print(f"    [fixed_demo tail] {tail}")

    print("-" * 98)
    print(f"Summary: {ok_count}/{present} present stages PASSED | Missing stages: {missing or 'None'} | Failed stages: {failed or 'None'}")
    print("=" * 98)
    return 0 if not failed else 1


if __name__ == "__main__":
    raise SystemExit(main())
