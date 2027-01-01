#!/usr/bin/env python3
"""
CS301 Stage 9 Real Runtime Lab — Production CLRS Binary Search Tree (Ch. 12)
Includes:
  - Iterative TREE-SEARCH and trailing-pointer TREE-INSERT (no stack overflow!)
  - TRANSPLANT-based 3-case TREE-DELETE
  - Range-bounded (lo, hi) BST validator
  - Complete verification of all Lecture 9 Task steps (Delete 13, 16, 5; Insert 8, 11)
  - Height benchmark: random insertion order vs. sorted insertion order (n = 2000)
"""
from __future__ import annotations

import math
import random
from dataclasses import dataclass
from typing import List, Optional, Tuple


@dataclass
class Node:
    key: int
    left: Optional["Node"] = None
    right: Optional["Node"] = None
    parent: Optional["Node"] = None


class BinarySearchTree:
    def __init__(self) -> None:
        self.root: Optional[Node] = None

    def insert(self, key: int) -> Tuple[Node, Optional[Node]]:
        """CLRS TREE-INSERT (iterative, trailing pointer y). Returns (new_node, parent)."""
        z = Node(key)
        y: Optional[Node] = None
        x = self.root
        while x is not None:
            y = x
            if z.key < x.key:
                x = x.left
            else:
                x = x.right
        z.parent = y
        if y is None:
            self.root = z
        elif z.key < y.key:
            y.left = z
        else:
            y.right = z
        return z, y

    def search(self, key: int) -> Optional[Node]:
        """CLRS ITERATIVE-TREE-SEARCH — O(h) time, O(1) stack space."""
        x = self.root
        while x is not None and key != x.key:
            x = x.left if key < x.key else x.right
        return x

    def minimum(self, x: Optional[Node] = None) -> Optional[Node]:
        curr = self.root if x is None else x
        if curr is None:
            return None
        while curr.left is not None:
            curr = curr.left
        return curr

    def maximum(self, x: Optional[Node] = None) -> Optional[Node]:
        curr = self.root if x is None else x
        if curr is None:
            return None
        while curr.right is not None:
            curr = curr.right
        return curr

    def successor(self, x: Node) -> Optional[Node]:
        if x.right is not None:
            return self.minimum(x.right)
        y = x.parent
        while y is not None and x is y.right:
            x = y
            y = y.parent
        return y

    def predecessor(self, x: Node) -> Optional[Node]:
        if x.left is not None:
            return self.maximum(x.left)
        y = x.parent
        while y is not None and x is y.left:
            x = y
            y = y.parent
        return y

    def transplant(self, u: Node, v: Optional[Node]) -> None:
        """CLRS TRANSPLANT(T, u, v): replaces subtree rooted at u with subtree rooted at v."""
        if u.parent is None:
            self.root = v
        elif u is u.parent.left:
            u.parent.left = v
        else:
            u.parent.right = v
        if v is not None:
            v.parent = u.parent

    def delete(self, key: int) -> str:
        """CLRS 3-case TREE-DELETE using TRANSPLANT. Returns description of case executed."""
        z = self.search(key)
        if z is None:
            return "not_found"
        if z.left is None and z.right is None:
            self.transplant(z, None)
            return "case1_leaf"
        if z.left is None:
            self.transplant(z, z.right)
            return "case2_right_child"
        if z.right is None:
            self.transplant(z, z.left)
            return "case2_left_child"
        # Case 3: two children -> splice in-order successor y
        y = self.minimum(z.right)
        assert y is not None
        if y.parent is not z:
            self.transplant(y, y.right)
            y.right = z.right
            y.right.parent = y
        self.transplant(z, y)
        y.left = z.left
        y.left.parent = y
        return f"case3_successor_{y.key}"

    def inorder_iterative(self) -> List[int]:
        out: List[int] = []
        stack: List[Node] = []
        curr = self.root
        while curr is not None or stack:
            while curr is not None:
                stack.append(curr)
                curr = curr.left
            curr = stack.pop()
            out.append(curr.key)
            curr = curr.right
        return out

    def edge_height(self) -> int:
        """Iterative edge-height (empty = -1, single node = 0)."""
        if self.root is None:
            return -1
        max_h = 0
        stack: List[Tuple[Node, int]] = [(self.root, 0)]
        while stack:
            node, depth = stack.pop()
            if depth > max_h:
                max_h = depth
            if node.left is not None:
                stack.append((node.left, depth + 1))
            if node.right is not None:
                stack.append((node.right, depth + 1))
        return max_h

    def validate(self) -> bool:
        """Iterative range-bounded (lo, hi) BST validator."""
        if self.root is None:
            return True
        stack: List[Tuple[Node, float, float]] = [(self.root, -math.inf, math.inf)]
        while stack:
            node, lo, hi = stack.pop()
            if not (lo <= node.key <= hi):
                return False
            if node.left is not None:
                if node.left.parent is not node:
                    return False
                stack.append((node.left, lo, node.key))
            if node.right is not None:
                if node.right.parent is not node:
                    return False
                stack.append((node.right, node.key, hi))
        return True


def main() -> None:
    print("=== CS301 Stage 9 — Fixed CLRS BST Verification ===\n")

    # 1. Range-bounded validator catches the invalid tree (10, L=5, L.R=12)
    bad = BinarySearchTree()
    r = Node(10)
    l = Node(5, parent=r)
    lr = Node(12, parent=l)
    r.left, l.right = l, lr
    bad.root = r
    assert bad.validate() is False
    print("[PASS] Range-bounded validator rejected invalid tree (10, L=5, L.R=12)")

    # 2. CLRS 11-node BST Successor/Predecessor checks
    clrs_keys = [15, 6, 18, 3, 7, 17, 20, 2, 4, 13, 9]
    clrs = BinarySearchTree()
    for k in clrs_keys:
        clrs.insert(k)
    assert clrs.validate()
    assert clrs.inorder_iterative() == sorted(clrs_keys)
    assert clrs.successor(clrs.search(13)).key == 15  # type: ignore[union-attr]
    assert clrs.successor(clrs.search(9)).key == 13   # type: ignore[union-attr]
    assert clrs.predecessor(clrs.search(15)).key == 13  # type: ignore[union-attr]
    print(f"[PASS] CLRS 11-node BST: h={clrs.edge_height()}, SUCC(13)=15, SUCC(9)=13, PRED(15)=13")

    # 3. Lecture 9 Task BST — Original tree Insert(8) then Insert(11) -> height 5 -> 6
    task_keys = [15, 5, 16, 3, 12, 20, 10, 13, 18, 23, 6, 7]
    ins_tree = BinarySearchTree()
    for k in task_keys:
        ins_tree.insert(k)
    h_before = ins_tree.edge_height()
    _, p8 = ins_tree.insert(8)
    h_after_8 = ins_tree.edge_height()
    _, p11 = ins_tree.insert(11)
    assert h_before == 5 and h_after_8 == 6
    assert p8 is not None and p8.key == 7
    assert p11 is not None and p11.key == 10
    assert ins_tree.validate()
    print(f"[PASS] Lecture 9 Task Insert: Insert(8) under {p8.key} (h: {h_before} -> {h_after_8}), Insert(11) under {p11.key}")

    # 4. Lecture 9 Task BST — Delete 13 (Case 1), Delete 16 (Case 2), Delete 5 (Case 3)
    del_tree = BinarySearchTree()
    for k in task_keys:
        del_tree.insert(k)
    c1 = del_tree.delete(13)
    c2 = del_tree.delete(16)
    c3 = del_tree.delete(5)
    n10 = del_tree.search(10)
    assert c1 == "case1_leaf"
    assert c2 == "case2_right_child"
    assert c3 == "case3_successor_6"
    assert n10 is not None and n10.left is not None and n10.left.key == 7
    assert del_tree.validate()
    assert del_tree.inorder_iterative() == sorted(k for k in task_keys if k not in {13, 16, 5})
    print(f"[PASS] Lecture 9 Task Delete: 13 ({c1}), 16 ({c2}), 5 ({c3}); verified 10.left == 7 (no orphan!)")

    # 5. Benchmark: Sorted vs. Random insertion order on n = 2000
    n = 2000
    sorted_bst = BinarySearchTree()
    for k in range(1, n + 1):
        sorted_bst.insert(k)
    assert sorted_bst.search(n) is not None  # iterative search handles h=1999 safely!

    rng = random.Random(301)
    rand_keys = list(range(1, n + 1))
    rng.shuffle(rand_keys)
    rand_bst = BinarySearchTree()
    for k in rand_keys:
        rand_bst.insert(k)
    assert rand_bst.validate()
    ideal_h = math.ceil(math.log2(n + 1)) - 1
    print(
        f"[BENCH] n={n}: ideal_min_h={ideal_h} | "
        f"random_order_h={rand_bst.edge_height()} (~2.1 * lg n) | "
        f"sorted_order_h={sorted_bst.edge_height()} (O(n) skewed!)"
    )
    print("\nALL STAGE 9 CHECKS PASSED ✓")


if __name__ == "__main__":
    main()
