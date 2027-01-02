# CS301 Tutor Plan — Lecture 6 (Sorting in Linear Time) Standalone Study File

## Initiating user prompt
> إنشاء ملف Markdown متكامل ومستقل بذاته للمحاضرة 6 (Chapter 8: Sorting in Linear Time) يغطي كل موضوع وتعريف وخوارزمية وPseudocode ومعادلة وإثبات ومثال وTask، بنظام الحل الرباعي (How / Why This Approach / Why This Exact Step / Why This Exact Phrasing)، مع قاموس مصطلحات، أفخاخ امتحان وتصحيح أخطاء السلايدات، Cheat Sheet، و10 أسئلة محلولة.

## Context & Baseline
- Base path: `/home/belal/Self-Learning`
- Active repo: `Self-Learning`
- Source: `Algo/SRC-CS-ALGO/Algorithms Lecture 6.pdf` (44 slides, CS301, Assoc. Prof. Mohammed Abdel Hamid)
- Topic on slides: **Chapter 8 — Sorting in Linear Time** (Comparison-sort lower bound, Counting Sort, Radix Sort, Bucket Sort, Task 20 Min)
- Deliverable folder: `Algo/Lectures/`
- Source inspection: all 44 slides rendered with `pdftoppm` and visually inspected; text extracted with `pdftotext -layout`; all traces verified with a local Python simulation.

## Deliverable Map
- `Algo/Lectures/Lecture_06_SortingInLinearTime.md`

## Tasks
- [x] Inspect all 44 slides (decision tree model + lemma proof, counting sort pseudocode/example/analysis, radix sort pseudocode/examples/analysis, bucket sort pseudocode/example/correctness/analysis, applications, all-algorithms table, Task 20 Min + answers).
- [x] Verify counting-sort trace, radix-sort traces, bucket-sort trace, and date example via Python.
- [x] Write `Algo/Lectures/Lecture_06_SortingInLinearTime.md` with all 7 required sections and the 4-question solution framework.
- [x] Solve Task 20 Min (Radix on [121,432,564,23,1,45,788] and Bucket on (0.78,...,0.68)) with complete pass-by-pass traces and analysis.
- [x] Log slide errata explicitly (metadata title mismatch, counting sort k vs r, example 0-based vs pseudocode 1-based, bucket loop 1..n−1 missing B[0], insertion vs quicksort discrepancy on slides 35/38, radix O(n) vs O(nk) parametrization, ⌈32/20⌉ typo, table space/time caveats, Answer Radix Sort first column already units-sorted).
- [x] Verify file structure covers every lecture topic; no production application source modified.
