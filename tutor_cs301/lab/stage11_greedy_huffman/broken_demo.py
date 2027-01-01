#!/usr/bin/env python3
"""Stage 11 Broken Demo — Deterministically reproduces 4 real Greedy & Huffman failures."""

import argparse
import math
import sys


def activity_select(activities, key_fn):
    picked = []
    last_end = -math.inf
    for name, s, e in sorted(activities, key=key_fn):
        if s >= last_end:
            picked.append((name, s, e))
            last_end = e
    return picked


def mode_wrong_activity():
    print("=== FAILURE 1: Wrong Greedy Heuristic in Activity Selection ===")
    # Earliest-start counterexample
    start_trap = [("X1", 0, 10), ("X2", 1, 3), ("X3", 4, 6), ("X4", 7, 9)]
    opt_start = activity_select(start_trap, key_fn=lambda a: (a[2], a[1]))
    bad_start = activity_select(start_trap, key_fn=lambda a: (a[1], a[2]))
    print(f"Earliest-Start trap: optimal={len(opt_start)} {[x[0] for x in opt_start]} "
          f"vs earliest_start={len(bad_start)} {[x[0] for x in bad_start]}")

    # Shortest-duration counterexample
    dur_trap = [("Y1", 0, 5), ("Y2", 4, 7), ("Y3", 6, 11)]
    opt_dur = activity_select(dur_trap, key_fn=lambda a: (a[2], a[1]))
    bad_dur = activity_select(dur_trap, key_fn=lambda a: (a[2] - a[1], a[2]))
    print(f"Shortest-Duration trap: optimal={len(opt_dur)} {[x[0] for x in opt_dur]} "
          f"vs shortest_dur={len(bad_dur)} {[x[0] for x in bad_dur]}")

    # Lecture 8 A1..A8 shortest-duration failure
    lec8 = [("A1", 1, 4), ("A2", 2, 9), ("A3", 7, 15), ("A4", 5, 8),
            ("A5", 10, 18), ("A6", 16, 17), ("A7", 21, 27), ("A8", 23, 30)]
    opt_l8 = activity_select(lec8, key_fn=lambda a: (a[2], a[1]))
    bad_l8 = activity_select(lec8, key_fn=lambda a: (a[2] - a[1], a[2]))
    print(f"Lecture 8 (A1..A8): optimal={len(opt_l8)} {[x[0] for x in opt_l8]} "
          f"vs shortest_dur={len(bad_l8)} {[x[0] for x in bad_l8]}")

    assert len(bad_start) == len(opt_start), (
        f"Earliest-Start failed optimality: {len(bad_start)} != {len(opt_start)}"
    )


def mode_coin_change():
    print("=== FAILURE 2: Greedy Coin-Change Suboptimality ===")
    denoms = [1, 3, 4]
    target = 6
    rem = target
    greedy = []
    for c in sorted(denoms, reverse=True):
        while rem >= c:
            greedy.append(c)
            rem -= c
    optimal = [3, 3]
    print(f"Denoms={denoms}, Target={target}")
    print(f"Greedy returned:  {greedy} ({len(greedy)} coins)")
    print(f"Optimal DP is:    {optimal} ({len(optimal)} coins)")
    assert len(greedy) == len(optimal), (
        f"Greedy coin change failed optimality: {len(greedy)} coins != {len(optimal)} coins"
    )


def mode_non_prefix():
    print("=== FAILURE 3: Non-Prefix Code Silent Corruption ===")
    codes = {"A": "0", "B": "1", "C": "01"}
    rev = {v: k for k, v in codes.items()}
    original = "CAB"
    encoded = "".join(codes[ch] for ch in original)
    buf, out = "", []
    for bit in encoded:
        buf += bit
        if buf in rev:
            out.append(rev[buf])
            buf = ""
    decoded = "".join(out)
    print(f"Non-prefix codes: {codes}")
    print(f"Original: {original!r} -> Encoded: {encoded!r} -> Decoded: {decoded!r}")
    assert decoded == original, (
        f"Silent data corruption! Decoded {decoded!r} != original {original!r}"
    )


def mode_single_char():
    print("=== FAILURE 4: Single-Character Naive Huffman Crash ===")
    text = "AAAAA"
    # Naive DFS assigns "" to the lone root leaf
    naive_codes = {"A": ""}
    encoded = "".join(naive_codes[ch] for ch in text)
    print(f"Input: {text!r} -> naive_codes={naive_codes} -> encoded={encoded!r} (0 bits)")
    assert len(encoded) > 0, (
        "Naive Huffman produced an empty 0-bit stream for single-character input 'AAAAA'!"
    )


def main():
    parser = argparse.ArgumentParser(description="Stage 11 broken demos")
    parser.add_argument(
        "--mode",
        choices=["wrong_activity", "coin_change", "non_prefix", "single_char", "all"],
        default="all",
    )
    args = parser.parse_args()
    modes = {
        "wrong_activity": mode_wrong_activity,
        "coin_change": mode_coin_change,
        "non_prefix": mode_non_prefix,
        "single_char": mode_single_char,
    }
    targets = list(modes.keys()) if args.mode == "all" else [args.mode]
    failed = 0
    for name in targets:
        try:
            modes[name]()
        except AssertionError as exc:
            print(f"[REPRODUCED FAILURE] {name}: {exc}\n")
            failed += 1
    if failed > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
