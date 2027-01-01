#!/usr/bin/env python3
"""Stage 1 broken runtime demonstrations for CS301.

Modes:
  --mode finiteness    Reproduces a real missing-progress infinite loop, caught by a 2s SIGALRM.
  --mode cubic_blowup  Reproduces hidden O(n^3) space bloat inside the inner k-loop, hitting
                       real memory pressure inside the 128MB Docker container.
"""
from __future__ import annotations

import argparse
import signal
import sys
import tracemalloc
from pathlib import Path


def read_cgroup_memory_limit_mb() -> float | None:
    """Return container memory limit in MiB if running under cgroup v1/v2."""
    for path in (
        Path("/sys/fs/cgroup/memory.max"),
        Path("/sys/fs/cgroup/memory/memory.limit_in_bytes"),
    ):
        if path.exists():
            raw = path.read_text(encoding="utf-8").strip()
            if raw.isdigit():
                val = int(raw)
                # Ignore host "unlimited" sentinel values (> 1 TiB)
                if val < (1 << 40):
                    return val / (1024 * 1024)
    return None


def demo_finiteness(timeout_sec: int = 2) -> int:
    print(f"[finiteness] Starting loop with missing termination progress (SIGALRM={timeout_sec}s)...")

    def _on_alarm(signum, frame):  # noqa: ARG001
        raise TimeoutError(
            f"SIGALRM triggered after {timeout_sec}s: Finiteness characteristic violated!"
        )

    old_handler = signal.signal(signal.SIGALRM, _on_alarm)
    signal.alarm(timeout_sec)

    arr = [10, 20, 30, 40, 50]
    n = len(arr)
    i = 0
    total = 0
    iterations = 0
    try:
        while i < n:
            total += arr[i]
            iterations += 1
            # BUG: Missing `i += 1` — algorithm never progresses toward halting.
    except TimeoutError as exc:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, old_handler)
        print(f"[FAIL-REPRODUCED] {exc}")
        print(f"[DIAGNOSTIC] Stuck at i={i} (n={n}) after {iterations:,} iterations (total={total:,}).")
        return 124  # Standard timeout exit code
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, old_handler)
    return 0


def demo_cubic_blowup(n: int = 120, soft_cap_mb: float = 100.0, no_soft_cap: bool = False) -> int:
    limit_mb = read_cgroup_memory_limit_mb()
    print(
        f"[cubic_blowup] n={n} | cgroup_limit="
        f"{f'{limit_mb:.1f} MiB' if limit_mb else 'none (host Python)'} | "
        f"soft_cap={'disabled (real OOM mode)' if no_soft_cap else f'{soft_cap_mb:.1f} MiB'}"
    )
    print("[cubic_blowup] Bug: allocating intermediate buffer inside the inner k-loop -> O(n^3) RAM!")

    A = [[(i + k) % 7 + 1 for k in range(n)] for i in range(n)]
    B = [[(k + j) % 5 + 1 for j in range(n)] for k in range(n)]
    Res = [[0] * n for _ in range(n)]
    leaked_buffers: list[list[int]] = []

    tracemalloc.start()
    try:
        for i in range(n):
            for j in range(n):
                acc = 0
                for k in range(n):
                    prod = A[i][k] * B[k][j]
                    acc += prod
                    # BUG: Hidden O(n^3) allocation inside inner loop (never released!)
                    leaked_buffers.append([prod] * 16)
                Res[i][j] = acc

            current_b, peak_b = tracemalloc.get_traced_memory()
            peak_mb = peak_b / (1024 * 1024)
            if not no_soft_cap and peak_mb >= soft_cap_mb:
                print(
                    f"[FAIL-REPRODUCED] Memory pressure hit at row i={i}/{n}: "
                    f"current={current_b / (1024 * 1024):.1f} MiB, peak={peak_mb:.1f} MiB, "
                    f"leaked_buffers={len(leaked_buffers):,}"
                )
                print("[HINT] Compare with fixed_demo.py where Multiply_matrix uses O(n^2) space: S(n) = 3n^2 + 4.")
                return 2

        current_b, peak_b = tracemalloc.get_traced_memory()
        print(
            f"[DONE] Completed n={n} without hitting soft cap: "
            f"peak={peak_b / (1024 * 1024):.1f} MiB, leaked_buffers={len(leaked_buffers):,} "
            f"(checksum Res[0][0]={Res[0][0]})"
        )
        return 0
    except MemoryError:
        print(f"[FAIL-REPRODUCED] MemoryError raised after {len(leaked_buffers):,} inner-loop allocations!")
        return 137
    finally:
        tracemalloc.stop()


def main() -> int:
    parser = argparse.ArgumentParser(description="CS301 Stage 1 broken-algorithm demos.")
    parser.add_argument(
        "--mode",
        choices=("finiteness", "cubic_blowup"),
        required=True,
        help="Failure mode to reproduce.",
    )
    parser.add_argument("--n", type=int, default=120, help="Matrix dimension for cubic_blowup (default: 120).")
    parser.add_argument("--soft-cap-mb", type=float, default=100.0, help="Soft memory pressure threshold in MiB.")
    parser.add_argument(
        "--no-soft-cap",
        action="store_true",
        help="Disable soft cap (use inside 128MB Docker container to observe real OOM kill).",
    )
    args = parser.parse_args()

    if args.mode == "finiteness":
        return demo_finiteness()
    return demo_cubic_blowup(n=args.n, soft_cap_mb=args.soft_cap_mb, no_soft_cap=args.no_soft_cap)


if __name__ == "__main__":
    sys.exit(main())
