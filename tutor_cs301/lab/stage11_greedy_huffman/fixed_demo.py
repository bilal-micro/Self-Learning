#!/usr/bin/env python3
"""Stage 11 Fixed Demo — Verified Activity Selection, heapq Huffman Codec & Benchmarks."""

from collections import Counter
import heapq
import math
from pathlib import Path


def activity_selection_earliest_finish(activities):
    picked = []
    last_end = -math.inf
    for name, s, e in sorted(activities, key=lambda a: (a[2], a[1])):
        if s >= last_end:
            picked.append((name, s, e))
            last_end = e
    return picked


class _Node:
    __slots__ = ("freq", "order", "ch", "left", "right")

    def __init__(self, freq, order, ch=None, left=None, right=None):
        self.freq = freq
        self.order = order
        self.ch = ch
        self.left = left
        self.right = right

    def __lt__(self, other):
        return (self.freq, self.order) < (other.freq, other.order)


def build_huffman_codes_from_freqs(freqs):
    if not freqs:
        return {}, 0
    seq = 0
    heap = []
    for ch, f in freqs.items():
        if f > 0:
            heap.append(_Node(f, seq, ch=ch))
            seq += 1
    heapq.heapify(heap)
    if len(heap) == 1:
        return {heap[0].ch: "0"}, 0
    heap_ops = 0
    while len(heap) > 1:
        x = heapq.heappop(heap)
        y = heapq.heappop(heap)
        z = _Node(x.freq + y.freq, seq, ch=None, left=x, right=y)
        seq += 1
        heapq.heappush(heap, z)
        heap_ops += 3  # 2x EXTRACT-MIN + 1x INSERT
    codes = {}

    def dfs(node, path):
        if node.ch is not None:
            codes[node.ch] = path
            return
        dfs(node.left, path + "0")
        dfs(node.right, path + "1")

    dfs(heap[0], "")
    return codes, heap_ops


def pack_bits(bitstring):
    pad = (8 - (len(bitstring) % 8)) % 8
    padded = bitstring + ("0" * pad)
    data = bytes(int(padded[i:i + 8], 2) for i in range(0, len(padded), 8))
    return data, pad


def unpack_bits(data, pad):
    bits = "".join(f"{b:08b}" for b in data)
    return bits[:-pad] if pad else bits


def encode_text(text, codes):
    return "".join(codes[ch] for ch in text)


def decode_bits(bitstring, codes):
    rev = {code: ch for ch, code in codes.items()}
    buf, out = "", []
    for bit in bitstring:
        buf += bit
        if buf in rev:
            out.append(rev[buf])
            buf = ""
    if buf:
        raise ValueError(f"Truncated bitstream; leftover={buf!r}")
    return "".join(out)


def verify_all():
    print("=== 1) Lecture 8 Activity Selection (Earliest Finish Time) ===")
    lec8 = [("A1", 1, 4), ("A2", 2, 9), ("A3", 7, 15), ("A4", 5, 8),
            ("A5", 10, 18), ("A6", 16, 17), ("A7", 21, 27), ("A8", 23, 30)]
    picked = activity_selection_earliest_finish(lec8)
    names = [x[0] for x in picked]
    print(f"Selected: {names} (count={len(names)})")
    assert names == ["A1", "A4", "A6", "A7"]

    print("\n=== 2) Algo8 Running Example: BCCABBDDAECCBBAEDDCC ===")
    msg_a8 = "BCCABBDDAECCBBAEDDCC"
    c_a8, ops_a8 = build_huffman_codes_from_freqs(Counter(msg_a8))
    bits_a8 = encode_text(msg_a8, c_a8)
    table_bits_a8 = len(c_a8) * 8 + sum(len(v) for v in c_a8.values())
    total_a8 = len(bits_a8) + table_bits_a8
    print(f"msg_bits={len(bits_a8)}, table_bits={table_bits_a8}, total={total_a8} vs ASCII={len(msg_a8)*8}")
    assert len(bits_a8) == 45 and table_bits_a8 == 52 and total_a8 == 97
    assert decode_bits(bits_a8, c_a8) == msg_a8
    print(f"heap_ops={ops_a8} (3*(n-1) = {3*(len(c_a8)-1)}) ✓")

    print("\n=== 3) Section 8 Sentence: 'Eerie eyes seen near lake.' ===")
    msg_ee = "Eerie eyes seen near lake."
    c_ee, ops_ee = build_huffman_codes_from_freqs(Counter(msg_ee))
    bits_ee = encode_text(msg_ee, c_ee)
    print(f"chars={len(msg_ee)}, huffman_bits={len(bits_ee)} vs ASCII={len(msg_ee)*8}")
    assert len(bits_ee) == 84 and len(msg_ee) * 8 == 208
    assert decode_bits(bits_ee, c_ee) == msg_ee

    print("\n=== 4) Algo8 Task 1: CLRS 100k File ===")
    clrs = {"a": 45, "b": 13, "c": 12, "d": 16, "e": 9, "f": 5}
    c_clrs, _ = build_huffman_codes_from_freqs(clrs)
    huff_clrs = sum(clrs[k] * len(c_clrs[k]) for k in clrs) * 1000
    fixed_clrs = sum(clrs.values()) * 3 * 1000
    print(f"Huffman={huff_clrs:,} bits vs Fixed-3bit={fixed_clrs:,} bits (saved={fixed_clrs-huff_clrs:,})")
    assert huff_clrs == 224_000 and fixed_clrs == 300_000

    print("\n=== 5) Algo8 Task 2: ROOMS / SNOOP ===")
    rooms_codes = {"O": "00", "S": "01", "N": "10", "M": "110", "P": "1110", "R": "1111"}
    assert decode_bits("011000001110", rooms_codes) == "SNOOP"
    enc_rooms = encode_text("ROOMS", rooms_codes)
    print(f"011000001110 -> SNOOP | ROOMS -> {enc_rooms} ({len(enc_rooms)} bits)")
    assert enc_rooms == "1111000011001" and len(enc_rooms) == 13

    print("\n=== 6) Single-Character Safety Guard ===")
    c_single, _ = build_huffman_codes_from_freqs(Counter("AAAAA"))
    enc_single = encode_text("AAAAA", c_single)
    assert c_single == {"A": "0"} and decode_bits(enc_single, c_single) == "AAAAA"
    print(f"single-char codes={c_single}, round-trip='AAAAA' ✓")

    print("\n=== 7) Byte-Level Bit Packing on sample_text.txt ===")
    corpus = (Path(__file__).parent / "sample_text.txt").read_text(encoding="utf-8")
    c_corp, ops_corp = build_huffman_codes_from_freqs(Counter(corpus))
    bits_corp = encode_text(corpus, c_corp)
    packed, pad = pack_bits(bits_corp)
    unpacked = unpack_bits(packed, pad)
    assert decode_bits(unpacked, c_corp) == corpus
    orig_bytes = len(corpus.encode("utf-8"))
    ratio = (1 - (len(packed) / orig_bytes)) * 100
    print(f"Corpus: {orig_bytes} bytes -> {len(packed)} packed bytes ({ratio:.1f}% saved, pad={pad}, heap_ops={ops_corp})")
    print("\nALL STAGE 11 ASSERTIONS PASSED ✓")


if __name__ == "__main__":
    verify_all()
