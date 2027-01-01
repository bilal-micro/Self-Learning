# CS301 Real Runtime Lab (`tutor_cs301/lab/`)

مختبر تشغيل حقيقي بلغة Python 3.12 داخل حاوية Docker مقيّدة بـ `128m` ذاكرة ونواة معالج واحدة (`1.0 CPU`) لمحاكاة الأعطال الفعلية بدلاً من الاكتفاء بالمحاكاة داخل المتصفح.

## التشغيل عبر Docker (موصى به)

```bash
cd tutor_cs301/lab

# 1) بناء الصورة والتحقق من معادلات Algo1.pdf الدقيقة
docker compose build
docker compose run --rm algo-lab python3 stage1_freq_count/fixed_demo.py

# 2) إعادة إنتاج خطأ المحدودية (يُلتقط بإشارة SIGALRM بعد ثانيتين)
docker compose run --rm algo-lab python3 stage1_freq_count/broken_demo.py --mode finiteness

# 3) إعادة إنتاج تضخّم المساحة الخفي O(n^3) داخل حاوية 128MB
docker compose run --rm algo-lab python3 stage1_freq_count/broken_demo.py --mode cubic_blowup
```

## التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab

# 1) التحقق من العدادات الدقيقة
python3 stage1_freq_count/fixed_demo.py

# 2) خطأ المحدودية (SIGALRM — يعمل على Linux/macOS)
python3 stage1_freq_count/broken_demo.py --mode finiteness

# 3) خطأ المساحة الخفية (يتوقف تلقائياً عند حد الضغط لتجنب تجميد جهازك)
python3 stage1_freq_count/broken_demo.py --mode cubic_blowup --n 120
```

> **Note:** Inside Docker (`mem_limit: 128m`, `memswap_limit: 128m`), passing `--no-soft-cap` with a larger `--n` (e.g., `--n 180`) triggers a real kernel OOM kill (`exit code 137`). By default, `broken_demo.py` exits cleanly with code `2` after crossing the `100 MiB` pressure threshold so both Docker and local environments stay responsive.

---

## Stage 3 — Growth of Functions, Asymptotics & Stirling (`stage3_asymptotics/`)

### عبر Docker

```bash
cd tutor_cs301/lab

# 1) التحقق التجريبي من نسب النمو وتقريب Stirling وجدول CLRS Problem 1-1
docker compose run --rm algo-lab python3 stage3_asymptotics/fixed_demo.py

# 2) إعادة إنتاج سراب اختبارات الوحدة / جرف التعقيد الأسّي وكسر 2^(2n) <= c * 2^n عند n=20
docker compose run --rm algo-lab python3 stage3_asymptotics/broken_demo.py --mode all

# تشغيل كل فشل منفرداً:
docker compose run --rm algo-lab python3 stage3_asymptotics/broken_demo.py --mode exp_trap
docker compose run --rm algo-lab python3 stage3_asymptotics/broken_demo.py --mode cliff
```

### التشغيل المحلي البديل

```bash
cd tutor_cs301/lab
python3 stage3_asymptotics/fixed_demo.py
python3 stage3_asymptotics/broken_demo.py --mode all
```

---

## Stage 5 — Master Theorem & Shifted Recurrences (`stage5_master_theorem/`)

### التشغيل عبر Docker

```bash
cd tutor_cs301/lab

# 1) المحلل المحقّق + جميع مهام Algo5 (Q1–Q5, S13–S16) + إثبات CLRS 4.3-6 و4.4-3
docker compose run --rm algo-lab python3 stage5_master_theorem/fixed_demo.py

# 2) إعادة إنتاج الأخطاء الثلاثة (المصنّف الساذج، RecursionError عند b=1، وتباعد 4T vs 2T)
docker compose run --rm algo-lab python3 stage5_master_theorem/broken_demo.py

# أو تشغيل كل عطل على حدة:
docker compose run --rm algo-lab python3 stage5_master_theorem/broken_demo.py --mode naive
docker compose run --rm algo-lab python3 stage5_master_theorem/broken_demo.py --mode invalid_b
docker compose run --rm algo-lab python3 stage5_master_theorem/broken_demo.py --mode divergence
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab
python3 stage5_master_theorem/fixed_demo.py
python3 stage5_master_theorem/broken_demo.py
```

---

## Stage 4: Divide & Conquer, Merge Sort & Decreasing Recurrences (`stage4_recurrences_mergesort/`)

### التشغيل عبر Docker (موصى به)

```bash
cd tutor_cs301/lab

# 1) التحقق من Merge Sort مع حراس ∞، والمقياس n log n، والحلول التكرارية/المحفوظة (Memoized)
docker compose run --rm algo-lab python3 stage4_recurrences_mergesort/fixed_demo.py

# 2) الفشل #1: حذف حراس ∞ من MERGE بدون فحص الحدود -> IndexError حقيقي
docker compose run --rm algo-lab python3 stage4_recurrences_mergesort/broken_demo.py --mode missing_sentinel

# 3) الفشل #2: استدعاء عودي خطي test_linear(2500) -> RecursionError حقيقي
docker compose run --rm algo-lab python3 stage4_recurrences_mergesort/broken_demo.py --mode stack_overflow

# 4) الفشل #3: تفرّع أسي 2T(n-1)+1 عند n=29 (> مليار استدعاء) -> مهلة SIGALRM (ثانيتين)
docker compose run --rm algo-lab python3 stage4_recurrences_mergesort/broken_demo.py --mode exp_explosion
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab

python3 stage4_recurrences_mergesort/fixed_demo.py
python3 stage4_recurrences_mergesort/broken_demo.py --mode missing_sentinel
python3 stage4_recurrences_mergesort/broken_demo.py --mode stack_overflow
python3 stage4_recurrences_mergesort/broken_demo.py --mode exp_explosion
```

---

## Stage 7 — Quicksort, Lomuto & 3-Way PARTITION (`stage7_quicksort/`)

### التشغيل عبر Docker (موصى به)

```bash
cd tutor_cs301/lab

# 1) الفشل #1: Deterministic Lomuto Quicksort على مصفوفة مرتبة range(2500) -> RecursionError حقيقي (يدحض ادعاء Lec 5 Slide 9)
docker compose run --rm algo-lab python3 stage7_quicksort/broken_demo.py --mode sorted_overflow

# 2) الفشل #2: RANDOMIZED-QUICKSORT مع Lomuto القياسي (<=) على [42] * 2500 -> يظل ينهار بـ RecursionError! (Lec 5 Task Q2)
docker compose run --rm algo-lab python3 stage7_quicksort/broken_demo.py --mode all_equal_trap

# 3) الحل الإنتاجي: Randomized 3-Way Quicksort + Insertion Sort cutoff (N <= 10) + Tail-Call O(lg n) stack
docker compose run --rm algo-lab python3 stage7_quicksort/fixed_demo.py
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab

python3 stage7_quicksort/broken_demo.py --mode sorted_overflow
python3 stage7_quicksort/broken_demo.py --mode all_equal_trap
python3 stage7_quicksort/fixed_demo.py
```

---

## Stage 6 — Heaps, MAX-HEAPIFY, BUILD-MAX-HEAP, HEAPSORT & Priority Queues (`stage6_heaps/`)

### التشغيل عبر Docker (موصى به)

```bash
cd tutor_cs301/lab

# 1) التحقق الكامل: مهام المحاضرة 4، HEAPSORT، MaxPriorityQueue، دمج k قوائم، ومقياس BUILD-MAX-HEAP (<= 2n)
docker compose run --rm algo-lab python3 stage6_heaps/fixed_demo.py

# 2) إعادة إنتاج الأعطال الثلاثة دفعة واحدة أو كل عطل منفرداً:
docker compose run --rm algo-lab python3 stage6_heaps/broken_demo.py --mode all
docker compose run --rm algo-lab python3 stage6_heaps/broken_demo.py --mode forgot_heapsize
docker compose run --rm algo-lab python3 stage6_heaps/broken_demo.py --mode index_off_by_one
docker compose run --rm algo-lab python3 stage6_heaps/broken_demo.py --mode bad_increase_key
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab
python3 stage6_heaps/fixed_demo.py
python3 stage6_heaps/broken_demo.py --mode all
```


---

## Stage 8 — Linear-Time Sorting: Counting, Radix & Bucket Sort (`stage8_linear_sorts/`)

### التشغيل عبر Docker (موصى به — حاوية 128MB)

```bash
cd tutor_cs301/lab

# 1) التحقق من Counting/Radix/Bucket الصحيحة + جدول 16 تاريخ + مقارنة الأداء على 100,000 عنصر
docker compose run --rm algo-lab python3 stage8_linear_sorts/fixed_demo.py

# 2) الفشل #1: نطاق مفاتيح ضخم [0, 7, 50_000_000] -> OOMKill (137) أو MemoryError
docker compose run --rm algo-lab python3 stage8_linear_sorts/broken_demo.py --mode sparse_oom

# 3) الفشل #2: روتين فرعي غير مستقر في Radix Sort -> فشل Assertion بمخرج غير مرتّب
docker compose run --rm algo-lab python3 stage8_linear_sorts/broken_demo.py --mode unstable_radix

# 4) الفشل #3: قيم مكدّسة [0.001..0.009] في Bucket Sort -> تدهور O(n^2) شديد
docker compose run --rm algo-lab python3 stage8_linear_sorts/broken_demo.py --mode skewed_bucket
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab
python3 stage8_linear_sorts/fixed_demo.py
python3 stage8_linear_sorts/broken_demo.py --mode unstable_radix
python3 stage8_linear_sorts/broken_demo.py --mode skewed_bucket --n 4000
```

---

## Stage 10 — Dynamic Programming: NY→LA, Airplane Inventory & Resource Allocation (`stage10_dp/`)

### التشغيل عبر Docker (موصى به — حاوية 128MB)

```bash
cd tutor_cs301/lab

# 1) التحقق الدقيق من مسائل المحاضرة السابعة الثلاث + شبكة 26 و 10,000 مرحلة بزمن خطي (< 5 ms)
docker compose run --rm algo-lab python3 stage10_dp/fixed_demo.py

# 2) الفشل #1: استدعاء عودي بدون Memoization على DAG من 26 مرحلة -> مهلة SIGALRM (ثانيتان)
docker compose run --rm algo-lab python3 stage10_dp/broken_demo.py --mode unmemoized_dag

# 3) الفشل #2: جدولة جشعة لمخزون الطائرات -> 47 != 33 (دفع 3 رسوم تجهيز)
docker compose run --rm algo-lab python3 stage10_dp/broken_demo.py --mode myopic_inventory
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab
python3 stage10_dp/fixed_demo.py
python3 stage10_dp/broken_demo.py --mode unmemoized_dag
python3 stage10_dp/broken_demo.py --mode myopic_inventory
```

---

## Stage 9 — Binary Search Trees: Traversals, 3-Case Delete & Skew (`stage9_bst/`)

### التشغيل عبر Docker (موصى به — حاوية 128MB)

```bash
cd tutor_cs301/lab

# 1) التحقق الكامل من CLRS BST (TRANSPLANT، مهام المحاضرة 9، المحقّق، ومقارنة h على n=2000)
docker compose run --rm algo-lab python3 stage9_bst/fixed_demo.py

# 2) إعادة إنتاج الأعطال الثلاثة دفعة واحدة أو كل عطل منفرداً:
docker compose run --rm algo-lab python3 stage9_bst/broken_demo.py --mode all
docker compose run --rm algo-lab python3 stage9_bst/broken_demo.py --mode skewed_overflow
docker compose run --rm algo-lab python3 stage9_bst/broken_demo.py --mode orphan_delete
docker compose run --rm algo-lab python3 stage9_bst/broken_demo.py --mode naive_validate
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab
python3 stage9_bst/fixed_demo.py
python3 stage9_bst/broken_demo.py --mode all
```

---

## Stage 13 — Single-Source Shortest Paths: Weighted-BFS, Dijkstra & Bellman-Ford (`stage13_shortest_paths/`)

### التشغيل عبر Docker (موصى به — حاوية 128MB)

```bash
cd tutor_cs301/lab

# 1) الفشل #1: Weighted-BFS على مثلث بأوزان 10M (34,999,997 عقدة وهمية) -> مهلة SIGALRM (ثانيتان)
docker compose run --rm algo-lab python3 stage13_shortest_paths/broken_demo.py --mode weighted_bfs

# 2) الفشل #2: Dijkstra بدون فحص الأوزان السالبة على Algo7 Slide 12 -> d[2]=3 != -3
docker compose run --rm algo-lab python3 stage13_shortest_paths/broken_demo.py --mode neg_dijkstra

# 3) الفشل #3: Bellman-Ford بدون الدورة |V| على {A..E} -> انهيار متواصل (-2, -4, -6...)
docker compose run --rm algo-lab python3 stage13_shortest_paths/broken_demo.py --mode unchecked_cycle

# 4) تشغيل جميع الإخفاقات الثلاثة دفعة واحدة
docker compose run --rm algo-lab python3 stage13_shortest_paths/broken_demo.py --mode all

# 5) الحل الإنتاجي والتحقق الكامل من 8 اختبارات (CLRS + W=10^9 + 8-Vertex Loop Invariant + NegativeCycleError)
docker compose run --rm algo-lab python3 stage13_shortest_paths/fixed_demo.py
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab
python3 stage13_shortest_paths/fixed_demo.py
python3 stage13_shortest_paths/broken_demo.py --mode neg_dijkstra
python3 stage13_shortest_paths/broken_demo.py --mode unchecked_cycle
python3 stage13_shortest_paths/broken_demo.py --mode weighted_bfs
```

---

## Stage 12 — Graphs: Complete Taxonomy, Representations & Traversals (`stage12_graphs/`)

### التشغيل عبر Docker (موصى به — حاوية 128MB)

```bash
cd tutor_cs301/lab

# 1) التحقق الكامل: Sparse Adjacency List (V=50,000 في < 30 MiB) + deque BFS + Pop-Checked DFS == Recursive + 2-Color Bipartite
docker compose run --rm algo-lab python3 stage12_graphs/fixed_demo.py

# 2) الفشل #1: مصفوفة مجاورة 15,000 × 15,000 -> OOMKill حقيقي (exit 137) أو MemoryError
docker compose run --rm algo-lab python3 stage12_graphs/broken_demo.py --mode oom_matrix

# 3) الفشل #2: BFS بدون visited على رسم CLRS ذي الحلقة الذاتية 6→6 -> مهلة SIGALRM (ثانيتين)
docker compose run --rm algo-lab python3 stage12_graphs/broken_demo.py --mode no_visited

# 4) الفشل #3: DFS التكراري بوسم الدفع (Algo6 Slide 21) + مقارنة list.pop(0) مقابل deque.popleft()
docker compose run --rm algo-lab python3 stage12_graphs/broken_demo.py --mode push_dfs
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab
python3 stage12_graphs/fixed_demo.py
python3 stage12_graphs/broken_demo.py --mode all
```

---

## Stage 11 — Optimization Problems, Greedy Algorithms, Activity Selection & Huffman Coding (`stage11_greedy_huffman/`)

### التشغيل عبر Docker (موصى به — حاوية 128MB)

```bash
cd tutor_cs301/lab

# 1) التحقق الكامل: Lecture 8 (A1,A4,A6,A7)، Algo8 (97 بت مقابل 160)، Section 8 (84 بت مقابل 208)، CLRS 100k (224k)، ROOMS، وضغط sample_text.txt
docker compose run --rm algo-lab python3 stage11_greedy_huffman/fixed_demo.py

# 2) إعادة إنتاج الأعطال الأربعة الحقيقية:
docker compose run --rm algo-lab python3 stage11_greedy_huffman/broken_demo.py --mode wrong_activity
docker compose run --rm algo-lab python3 stage11_greedy_huffman/broken_demo.py --mode coin_change
docker compose run --rm algo-lab python3 stage11_greedy_huffman/broken_demo.py --mode non_prefix
docker compose run --rm algo-lab python3 stage11_greedy_huffman/broken_demo.py --mode single_char
```

### التشغيل المحلي البديل (بدون Docker)

```bash
cd tutor_cs301/lab
python3 stage11_greedy_huffman/fixed_demo.py
python3 stage11_greedy_huffman/broken_demo.py --mode all
```


---

## Stage 14 — Minimum Spanning Trees: Prim & Kruskal (`stage14_mst/`)

### التشغيل عبر Docker (`128MB`)

```bash
cd tutor_cs301/lab
docker compose run --rm algo-lab python3 stage14_mst/broken_demo.py
docker compose run --rm algo-lab python3 stage14_mst/fixed_demo.py
```

### تشغيل حزمة التحقق الموحدة لجميع المراحل (`verify_all.py` / `run_all.sh`)

```bash
cd tutor_cs301/lab
chmod +x run_all.sh
./run_all.sh
# أو محلياً:
python3 verify_all.py
```
