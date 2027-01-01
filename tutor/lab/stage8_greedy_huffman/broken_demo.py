"""Stage 8 Broken Demo — Greedy Method & Huffman Coding (Algo8_Greedy_Huffman.pdf).

Deterministically reproduces THREE real failures:
  1. Greedy coin change on {1, 3, 4} for target 6 returns [4, 1, 1] (3 coins)
     instead of the true global optimum [3, 3] (2 coins).
  2. Non-prefix-free code table {A: "0", B: "1", C: "01"} encodes "CAB" to
     "0101", which a greedy left-to-right decoder silently corrupts to "ABAB".
  3. Naive Huffman coding on single-symbol input "AAAAA" assigns empty code ""
     to 'A', producing a 0-bit stream that breaks lossless round-trip decoding.

Expected exit code: 1 (non-zero, proving all three failures occurred).
"""

import heapq
import sys
from collections import Counter


def greedy_coin_change(coins, amount):
    """Always take the largest coin that fits (never backtracks)."""
    chosen = []
    remaining = amount
    for coin in sorted(coins, reverse=True):
        while remaining >= coin:
            chosen.append(coin)
            remaining -= coin
    return chosen if remaining == 0 else None


def non_prefix_encode_decode(text):
    """Corrupts data because '0' (A) is a prefix of '01' (C)."""
    code_table = {"A": "0", "B": "1", "C": "01"}
    reverse_table = {code: sym for sym, code in code_table.items()}
    encoded = "".join(code_table[ch] for ch in text)

    # Naive greedy prefix-matching decoder stops as soon as buf matches a code
    decoded = []
    buf = ""
    for bit in encoded:
        buf += bit
        if buf in reverse_table:
            decoded.append(reverse_table[buf])
            buf = ""
    return encoded, "".join(decoded)


class _Node:
    def __init__(self, freq, char=None, left=None, right=None):
        self.freq = freq
        self.char = char
        self.left = left
        self.right = right


def naive_huffman_no_single_guard(text):
    """Naive CLRS HUFFMAN(C) without the |C| == 1 edge-case guard."""
    freq = Counter(text)
    heap = []
    seq = 0
    for ch, count in freq.items():
        heapq.heappush(heap, (count, seq, _Node(count, ch)))
        seq += 1

    while len(heap) > 1:
        f1, _, n1 = heapq.heappop(heap)
        f2, _, n2 = heapq.heappop(heap)
        heapq.heappush(heap, (f1 + f2, seq, _Node(f1 + f2, None, n1, n2)))
        seq += 1

    root = heap[0][2]
    codes = {}

    def walk(node, prefix):
        if node.char is not None:
            codes[node.char] = prefix  # BUG: when root is a leaf, prefix == ""!
            return
        walk(node.left, prefix + "0")
        walk(node.right, prefix + "1")

    walk(root, "")
    bitstream = "".join(codes[ch] for ch in text)
    return codes, bitstream


def main():
    failures = 0

    print("=== [FAILURE 1] Greedy Coin Change Suboptimality ({1, 3, 4}, target=6) ===")
    coins, target = [1, 3, 4], 6
    greedy_sol = greedy_coin_change(coins, target)
    optimal_count = 2  # [3, 3]
    print(f"Greedy choice: {greedy_sol} ({len(greedy_sol)} coins) | Optimal: [3, 3] ({optimal_count} coins)")
    try:
        assert len(greedy_sol) == optimal_count, (
            f"SUBOPTIMAL GREEDY: got {len(greedy_sol)} coins {greedy_sol}, "
            f"expected optimal {optimal_count} coins [3, 3]."
        )
    except AssertionError as exc:
        print(f"FAIL: {exc}")
        failures += 1

    print("\n=== [FAILURE 2] Non-Prefix-Free Code Silent Data Corruption ===")
    original = "CAB"
    encoded, decoded = non_prefix_encode_decode(original)
    print(f"Code table: {{'A': '0', 'B': '1', 'C': '01'}} | Input: {original!r}")
    print(f"Encoded bits: {encoded!r} -> Greedy decode: {decoded!r}")
    try:
        assert decoded == original, (
            f"SILENT CORRUPTION: decoded {decoded!r} != original {original!r} "
            "because '0' (A) is a prefix of '01' (C)!"
        )
    except AssertionError as exc:
        print(f"FAIL: {exc}")
        failures += 1

    print("\n=== [FAILURE 3] Naive Huffman Single-Character Edge-Case Crash ===")
    single_text = "AAAAA"
    codes, bitstream = naive_huffman_no_single_guard(single_text)
    print(f"Input: {single_text!r} -> Generated codes: {codes} | Bitstream: {bitstream!r} ({len(bitstream)} bits)")
    try:
        assert len(bitstream) > 0 and all(len(c) > 0 for c in codes.values()), (
            f"BROKEN SINGLE-SYMBOL CODEC: code for 'A' is {codes['A']!r} (0 bits); "
            "decoder cannot tell if input had 0, 1, or 5000 copies of 'A'!"
        )
    except AssertionError as exc:
        print(f"FAIL: {exc}")
        failures += 1

    print(f"\nSummary: reproduced {failures} / 3 deterministic Stage 8 failures.")
    sys.exit(1 if failures > 0 else 0)


if __name__ == "__main__":
    main()
