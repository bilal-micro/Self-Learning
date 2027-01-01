"""Stage 8 Fixed Demo — Production heapq Huffman Codec & Exact DP Coin Change.

Verifies:
  1. Exact Dynamic Programming coin change on {1, 3, 4}, target=6 -> [3, 3] (2 coins).
  2. Algo8 Running Example ('BCCABBDDAECCBBAEDDCC'):
       ASCII = 160 bits | Fixed 3-bit = 60+55 = 115 bits | Huffman = 45+52 = 97 bits.
  3. Section 8.pdf Full Sentence ('Eerie eyes seen near lake.'):
       26 chars -> ASCII = 208 bits | Huffman = 84 encoded bits (-59.6%), lossless decode.
  4. Algo8 Task 1 (CLRS 100k file):
       {a:45, b:13, c:12, d:16, e:9, f:5} -> 224,000 bits vs 300,000 fixed (76,000 saved).
  5. Algo8 Task 2 (provided prefix-free table):
       decode('011000001110') == 'SNOOP' | encode('ROOMS') == '1111000011001' (13 bits).
  6. Single-symbol guard ('AAAAA') -> lossless round-trip with 1-bit code {'A': '0'}.
  7. Real byte-level bit-packing compression benchmark on sample_text.txt + O(n lg n) ops count.

Expected exit code: 0.
"""

import heapq
import json
import math
from collections import Counter
from pathlib import Path

SAMPLE_PATH = Path(__file__).parent / "sample_text.txt"


class HuffmanNode:
    """Binary merge-tree node for Huffman coding."""

    __slots__ = ("freq", "char", "left", "right")

    def __init__(self, freq, char=None, left=None, right=None):
        self.freq = freq
        self.char = char
        self.left = left
        self.right = right


def dp_coin_change(coins, amount):
    """Exact minimum coin change via bottom-up Dynamic Programming."""
    inf = amount + 1
    dp = [inf] * (amount + 1)
    choice = [-1] * (amount + 1)
    dp[0] = 0

    for sub in range(1, amount + 1):
        for coin in coins:
            if coin <= sub and dp[sub - coin] + 1 < dp[sub]:
                dp[sub] = dp[sub - coin] + 1
                choice[sub] = coin

    if dp[amount] == inf:
        return None

    result = []
    cur = amount
    while cur > 0:
        c = choice[cur]
        result.append(c)
        cur -= c
    return result


def build_huffman_tree(freq_map, stats=None):
    """Build an optimal prefix-free Huffman tree in O(n log n) using heapq."""
    if not freq_map:
        return None

    heap = []
    seq = 0
    for ch, count in sorted(freq_map.items()):
        heapq.heappush(heap, (count, seq, HuffmanNode(count, ch)))
        seq += 1

    extract_ops = 0
    insert_ops = 0
    merges = 0
    while len(heap) > 1:
        f1, _, left = heapq.heappop(heap)
        f2, _, right = heapq.heappop(heap)
        extract_ops += 2
        parent = HuffmanNode(f1 + f2, None, left, right)
        heapq.heappush(heap, (parent.freq, seq, parent))
        insert_ops += 1
        merges += 1
        seq += 1

    if stats is not None:
        stats.update({
            "n": len(freq_map),
            "merges": merges,
            "extract_ops": extract_ops,
            "insert_ops": insert_ops,
            "heap_ops_total": extract_ops + insert_ops,
        })

    return heap[0][2]


def generate_codes(root):
    """Extract prefix-free binary codes with explicit single-symbol guard."""
    if root is None:
        return {}
    if root.char is not None:
        return {root.char: "0"}  # Single-symbol guard prevents empty 0-bit code!

    codes = {}

    def walk(node, prefix):
        if node.char is not None:
            codes[node.char] = prefix
            return
        walk(node.left, prefix + "0")
        walk(node.right, prefix + "1")

    walk(root, "")
    return codes


def is_prefix_free(codes):
    """Verify no codeword is a prefix of any other codeword."""
    ordered = sorted(codes.values())
    for i in range(len(ordered) - 1):
        if ordered[i + 1].startswith(ordered[i]):
            return False
    return True


def encode_bits(text, codes):
    return "".join(codes[ch] for ch in text)


def decode_bits(bitstream, codes):
    if not bitstream:
        return ""
    rev = {code: ch for ch, code in codes.items()}
    out = []
    buf = ""
    for bit in bitstream:
        buf += bit
        if buf in rev:
            out.append(rev[buf])
            buf = ""
    if buf:
        raise ValueError(f"Incomplete trailing bits left after decoding: {buf!r}")
    return "".join(out)


def pack_bits(bitstream):
    """Pack a '0'/'1' bitstring into real bytes with a 1-byte padding header."""
    pad_len = (8 - (len(bitstream) % 8)) % 8
    padded = bitstream + ("0" * pad_len)
    payload = bytearray([pad_len])
    for i in range(0, len(padded), 8):
        payload.append(int(padded[i : i + 8], 2))
    return bytes(payload)


def unpack_bits(packed):
    """Unpack bytes produced by pack_bits back to the exact original bitstring."""
    pad_len = packed[0]
    bits = "".join(f"{byte:08b}" for byte in packed[1:])
    return bits[:-pad_len] if pad_len else bits


def algo8_table_overhead_bits(codes):
    """Algo8 Slide 12/15 overhead model: k * 8 (ASCII chars) + sum(len(code))."""
    return len(codes) * 8 + sum(len(c) for c in codes.values())


def main():
    print("=== [1] Exact DP Coin Change on {1, 3, 4}, target=6 ===")
    coins_sol = dp_coin_change([1, 3, 4], 6)
    assert coins_sol == [3, 3], f"Expected [3, 3], got {coins_sol}"
    print(f"PASS: optimal coins = {coins_sol} ({len(coins_sol)} coins)")

    print("\n=== [2] Algo8 Running Example: BCCABBDDAECCBBAEDDCC ===")
    msg = "BCCABBDDAECCBBAEDDCC"
    freq = Counter(msg)
    root = build_huffman_tree(freq)
    codes = generate_codes(root)
    assert is_prefix_free(codes)
    bits = encode_bits(msg, codes)
    assert decode_bits(bits, codes) == msg

    ascii_bits = len(msg) * 8
    fixed_width = math.ceil(math.log2(len(freq)))
    fixed_total = len(msg) * fixed_width + len(freq) * (8 + fixed_width)
    huffman_msg_bits = len(bits)
    huffman_tbl_bits = algo8_table_overhead_bits(codes)
    huffman_total = huffman_msg_bits + huffman_tbl_bits

    assert ascii_bits == 160
    assert fixed_total == 115
    assert huffman_msg_bits == 45
    assert huffman_tbl_bits == 52
    assert huffman_total == 97
    print(f"Codes: {dict(sorted(codes.items()))}")
    print(f"PASS: ASCII={ascii_bits}b | Fixed={fixed_total}b (60+55) | Huffman={huffman_total}b ({huffman_msg_bits}+{huffman_tbl_bits})")

    print("\n=== [3] Section 8.pdf Full Sentence: 'Eerie eyes seen near lake.' ===")
    eerie = "Eerie eyes seen near lake."
    eerie_freq = Counter(eerie)
    eerie_stats = {}
    eerie_codes = generate_codes(build_huffman_tree(eerie_freq, stats=eerie_stats))
    assert is_prefix_free(eerie_codes)
    eerie_bits = encode_bits(eerie, eerie_codes)
    assert decode_bits(eerie_bits, eerie_codes) == eerie
    eerie_ascii = len(eerie) * 8
    assert len(eerie) == 26 and eerie_ascii == 208
    assert len(eerie_bits) == 84, f"Expected 84 encoded bits, got {len(eerie_bits)}"
    assert len(eerie_codes["e"]) == 2
    assert len(eerie_codes[" "]) == 3
    assert eerie_stats["merges"] == len(eerie_freq) - 1 == 11
    print(f"Freqs: {dict(sorted(eerie_freq.items(), key=lambda kv: (-kv[1], kv[0])))}")
    print(f"Codes: {dict(sorted(eerie_codes.items(), key=lambda kv: (len(kv[1]), kv[1])))}")
    print(
        f"PASS: {len(eerie)} chars | ASCII={eerie_ascii}b | Huffman={len(eerie_bits)}b "
        f"(saves {(1 - len(eerie_bits) / eerie_ascii) * 100:.1f}%) | "
        f"Heap ops={eerie_stats['heap_ops_total']} (2*(n-1) extract + (n-1) insert)"
    )

    print("\n=== [4] Algo8 Task 1 (CLRS 100,000-character file) ===")
    clrs_freq = {"a": 45000, "b": 13000, "c": 12000, "d": 16000, "e": 9000, "f": 5000}
    clrs_codes = generate_codes(build_huffman_tree(clrs_freq))
    assert is_prefix_free(clrs_codes)
    clrs_bits = sum(clrs_freq[ch] * len(clrs_codes[ch]) for ch in clrs_freq)
    clrs_fixed = sum(clrs_freq.values()) * 3
    clrs_saved = clrs_fixed - clrs_bits
    assert clrs_bits == 224000
    assert clrs_saved == 76000
    print(f"Codes: {dict(sorted(clrs_codes.items()))}")
    print(f"PASS: Huffman={clrs_bits:,}b vs Fixed 3-bit={clrs_fixed:,}b -> saved {clrs_saved:,}b ({clrs_saved / clrs_fixed * 100:.1f}%)")

    print("\n=== [5] Algo8 Task 2 (Provided Table: O/S/N/M/P/R) ===")
    t2_table = {"O": "00", "S": "01", "N": "10", "M": "110", "P": "1110", "R": "1111"}
    assert is_prefix_free(t2_table)
    decoded_snoop = decode_bits("011000001110", t2_table)
    encoded_rooms = encode_bits("ROOMS", t2_table)
    assert decoded_snoop == "SNOOP"
    assert encoded_rooms == "1111000011001" and len(encoded_rooms) == 13
    print(f"PASS: 011000001110 -> {decoded_snoop} | ROOMS -> {encoded_rooms} ({len(encoded_rooms)} bits)")

    print("\n=== [6] Single-Symbol Edge-Case Guard ('AAAAA') ===")
    single = "AAAAA"
    s_codes = generate_codes(build_huffman_tree(Counter(single)))
    s_bits = encode_bits(single, s_codes)
    assert s_codes == {"A": "0"}
    assert decode_bits(s_bits, s_codes) == single
    print(f"PASS: codes={s_codes} | bits={s_bits!r} -> round-trip OK")

    print("\n=== [7] Real Byte-Level Compression Benchmark (sample_text.txt) ===")
    corpus = SAMPLE_PATH.read_text(encoding="utf-8")
    raw_bytes = corpus.encode("utf-8")
    c_freq = Counter(corpus)
    c_stats = {}
    c_codes = generate_codes(build_huffman_tree(c_freq, stats=c_stats))
    assert is_prefix_free(c_codes)

    packed_payload = pack_bits(encode_bits(corpus, c_codes))
    serialized_header = json.dumps(c_freq, separators=(",", ":")).encode("utf-8")
    total_with_header = len(packed_payload) + len(serialized_header)

    restored = decode_bits(unpack_bits(packed_payload), c_codes)
    assert restored == corpus, "Round-trip decompression mismatch!"

    n_sym = c_stats["n"]
    heap_work = round(n_sym * math.log2(max(2, n_sym)))
    resort_work = round((n_sym ** 2) * math.log2(max(2, n_sym)))
    payload_ratio = (1.0 - len(packed_payload) / len(raw_bytes)) * 100
    total_ratio = (1.0 - total_with_header / len(raw_bytes)) * 100
    print(f"Original UTF-8 size : {len(raw_bytes):,} bytes ({len(raw_bytes) * 8:,} bits)")
    print(f"Unique symbols (n)  : {n_sym} chars | merges={c_stats['merges']} | heap ops={c_stats['heap_ops_total']}")
    print(f"Asymptotic scale    : Min-Heap n*log2(n)={heap_work:,} vs Naive re-sort n^2*log2(n)={resort_work:,}")
    print(f"Packed payload only : {len(packed_payload):,} bytes (saves {payload_ratio:.1f}%)")
    print(f"JSON freq header    : {len(serialized_header):,} bytes")
    print(f"Total (payload+hdr) : {total_with_header:,} bytes (net saving {total_ratio:.1f}%)")
    print("PASS: lossless byte-packed round-trip verified on sample_text.txt")

    print("\nALL 7 STAGE 8 ASSERTIONS PASSED (exit 0).")


if __name__ == "__main__":
    main()
