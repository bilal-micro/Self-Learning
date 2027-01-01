#!/usr/bin/env python3
"""
CS301 Stage 9 Real Runtime Lab — Broken BST Demonstrations
Deterministically reproduces THREE real failures inside the 128MB Docker container:
  1. --mode skewed_overflow : Sorted insert 1..2500 -> h=2500 -> genuine RecursionError
  2. --mode orphan_delete   : Broken Case-3 delete(5) drops node 7 -> AssertionError
  3. --mode naive_validate  : Local-only validator accepts (10, L=5, L.R=12) -> AssertionError
"""
from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from typing import List, Optional


@dataclass
class Node:
    key: int
    left: Optional["Node"] = None
    right: Optional["Node"] = None
    parent: Optional["Node"] = None


class BrokenBST:
    def __init__(self) -> None:
        self.root: Optional[Node] = None

    def insert_iterative(self, key: int) -> None:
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

    def search_recursive(self, node: Optional[Node], key: int) -> Optional[Node]:
        if node is None or key == node.key:
            return node
        if key < node.key:
            return self.search_recursive(node.left, key)
        return self.search_recursive(node.right, key)

    def inorder_recursive(self, node: Optional[Node], out: List[int]) -> None:
        if node is None:
            return
        self.inorder_recursive(node.left, out)
        out.append(node.key)
        self.inorder_recursive(node.right, out)

    def tree_min(self, x: Node) -> Node:
        while x.left is not None:
            x = x.left
        return x

    def broken_delete_case3(self, key: int) -> None:
        """
        BUGGY Case-3 deletion:
        Replaces z with successor y = min(z.right) and unlinks y from y.parent,
        but FORGETS to re-attach y.right! That silently orphans node 7.
        """
        z = self.search_recursive(self.root, key)
        if z is None:
            return
        if z.left is not None and z.right is not None:
            y = self.tree_min(z.right)
            if y.parent is not z and y.parent is not None:
                # BUG: assigns None instead of y.right!
                if y.parent.left is y:
                    y.parent.left = None
                else:
                    y.parent.right = None
            z.key = y.key  # overwrite key without splicing y.right
        else:
            child = z.left if z.left is not None else z.right
            if z.parent is None:
                self.root = child
            elif z.parent.left is z:
                z.parent.left = child
            else:
                z.parent.right = child
            if child is not None:
                child.parent = z.parent


def naive_validate_local_only(node: Optional[Node]) -> bool:
    """
    BUGGY BST validator: checks ONLY immediate children instead of (lo, hi) bounds.
    Falsely returns True when a deep descendant in left subtree exceeds the root!
    """
    if node is None:
        return True
    if node.left is not None and node.left.key > node.key:
        return False
    if node.right is not None and node.right.key < node.key:
        return False
    return naive_validate_local_only(node.left) and naive_validate_local_only(node.right)


def run_skewed_overflow() -> int:
    print("\n=== [FAILURE 1] skewed_overflow: Sorted Insert 1..2500 ===")
    tree = BrokenBST()
    n = 2500
    for k in range(1, n + 1):
        tree.insert_iterative(k)
    print(f"Inserted keys 1..{n} in sorted order -> degenerate linked list of height ~{n - 1}")
    print(f"Current Python recursion limit: {sys.getrecursionlimit()}")
    try:
        tree.search_recursive(tree.root, n)
        print("UNEXPECTED: search_recursive did not raise RecursionError")
        return 0
    except RecursionError as exc:
        print(f"REPRODUCED REAL FAILURE: RecursionError in tree_search(1..{n}): {exc}")
        return 1


def run_orphan_delete() -> int:
    print("\n=== [FAILURE 2] orphan_delete: Broken Case-3 TREE-DELETE(5) ===")
    keys = [15, 5, 16, 3, 12, 20, 10, 13, 18, 23, 6, 7]
    tree = BrokenBST()
    for k in keys:
        tree.insert_iterative(k)
    before: List[int] = []
    tree.inorder_recursive(tree.root, before)
    print(f"Before delete(5): {before}")

    tree.broken_delete_case3(5)
    after: List[int] = []
    tree.inorder_recursive(tree.root, after)
    print(f"After  delete(5): {after}")

    expected = sorted(k for k in keys if k != 5)
    missing = sorted(set(expected) - set(after))
    try:
        assert after == expected, f"Node-preservation FAILED! Missing keys: {missing}"
        print("UNEXPECTED: assertion passed")
        return 0
    except AssertionError as exc:
        print(f"REPRODUCED REAL FAILURE: AssertionError -> {exc}")
        return 1


def run_naive_validate() -> int:
    print("\n=== [FAILURE 3] naive_validate: Local-Only BST Validator ===")
    # Construct invalid tree: root=10, left=5, left.right=12 (12 > 10 violates global BST rule!)
    root = Node(10)
    left = Node(5, parent=root)
    bad = Node(12, parent=left)
    root.left = left
    left.right = bad

    verdict = naive_validate_local_only(root)
    print(f"Tree: root=10, left=5, left.right=12 (invalid because 12 > 10)")
    print(f"naive_validate_local_only(root) returned: {verdict}")
    try:
        assert verdict is False, "Validator falsely returned True on invalid BST (10, L=5, L.R=12)!"
        print("UNEXPECTED: validator caught the bug")
        return 0
    except AssertionError as exc:
        print(f"REPRODUCED REAL FAILURE: AssertionError -> {exc}")
        return 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Stage 9 BST Broken Demonstrations")
    parser.add_argument(
        "--mode",
        choices=["skewed_overflow", "orphan_delete", "naive_validate", "all"],
        default="all",
        help="Which failure mode to reproduce",
    )
    args = parser.parse_args()

    runners = {
        "skewed_overflow": run_skewed_overflow,
        "orphan_delete": run_orphan_delete,
        "naive_validate": run_naive_validate,
    }
    if args.mode == "all":
        rc = 0
        for name, fn in runners.items():
            rc = max(rc, fn())
        return rc
    return runners[args.mode]()


if __name__ == "__main__":
    sys.exit(main())
