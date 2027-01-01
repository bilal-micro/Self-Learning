# مختبر التصميم وتحليل الخوارزميات — DAA Runtime Lab (`tutor/lab/`)

بيئة تشغيل حقيقية مبنية بـ **Docker Compose** و**Python 3.11-slim** (مع حد ذاكرة `512m`) لإظهار الأعطال الخوارزمية الفعلية والتحقق من صحة معادلات `F(n)` و`S(n)` بدقة عددية تامة — بعيداً عن الاكتفاء بالمحاكاة داخل المتصفح.

A real **Docker Compose + Python 3.11** runtime lab (`mem_limit: 512m`) that deterministically reproduces algorithmic failures and verifies exact Frequency Count formulas on real hardware.

---

## التشغيل السريع باستخدام Docker Compose / Quick Start (Docker Compose)

من داخل مجلد `tutor/` (`cd /home/belal/Self-Learning/tutor`):

```bash
# بناء صورة المختبر (مرة واحدة) / Build lab image (once)
docker compose -f lab/docker-compose.yml build

# تشغيل أي مرحلة / Run any stage script
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage01_frequency/broken_demo.py
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage01_frequency/fixed_demo.py
```

## التشغيل المباشر باستخدام Python 3 (بديل بدون Docker) / Direct Python Fallback

```bash
python3 lab/stage01_frequency/broken_demo.py
python3 lab/stage01_frequency/fixed_demo.py

# Stage 2 — Loop Variations, While & Conditional Branching
python3 lab/stage02_loops/broken_demo.py
python3 lab/stage02_loops/fixed_demo.py

# Stage 3 — Time Functions & Asymptotic Notations
python3 lab/stage03_asymptotics/broken_demo.py
python3 lab/stage03_asymptotics/fixed_demo.py

# Stage 4 — Divide & Conquer & Decreasing Recurrences
python3 lab/stage4_recurrences/broken_demo.py --mode stack_overflow
python3 lab/stage4_recurrences/broken_demo.py --mode exp_explosion
python3 lab/stage4_recurrences/fixed_demo.py

# Stage 5 — Master Theorem (Decreasing & Dividing)
python3 lab/stage5_master_theorem/broken_demo.py
python3 lab/stage5_master_theorem/fixed_demo.py

# Stage 6 — Graphs, Representations & Traversals (BFS & DFS)
python3 lab/stage6_graphs/broken_demo.py --mode no_visited
python3 lab/stage6_graphs/broken_demo.py --mode push_dfs
python3 lab/stage6_graphs/fixed_demo.py

# Stage 7 — Single-Source Shortest Paths (Weighted BFS, Dijkstra & Bellman-Ford)
python3 lab/stage7_shortest_paths/broken_demo.py --mode weighted_bfs
python3 lab/stage7_shortest_paths/broken_demo.py --mode neg_dijkstra
python3 lab/stage7_shortest_paths/broken_demo.py --mode unchecked_cycle
python3 lab/stage7_shortest_paths/fixed_demo.py

# Stage 8 — Greedy Method & Huffman Coding
python3 lab/stage8_greedy_huffman/broken_demo.py
python3 lab/stage8_greedy_huffman/fixed_demo.py

# Stage 9 — Spanning Trees & MST (Prim & Kruskal + DSU)
python3 lab/stage9_mst/broken_demo.py
python3 lab/stage9_mst/fixed_demo.py

# Unified 9-Stage Verification Suite (local or 128MB Docker container)
python3 lab/verify_all.py
./lab/run_all.sh
```

---

## ما الذي ستلاحظه في المرحلة 1 (`stage01_frequency/`)؟

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage01_frequency/broken_demo.py` | **Demo A:** خرق `Finiteness` داخل حارس `signal.alarm(2)`<br>**Demo B:** مقارنة `O(n²)` مقابل `O(n³)` عند `n=180` مع سقف SLA = `0.5s` باستخدام `time.perf_counter()` | خروج غير صفري (`exit 1`) مع `TimeoutError: Finiteness violated` وتجاوز SLA |
| `stage01_frequency/fixed_demo.py` | عدّادات عمليات دقيقة (Exact Assertions) لـ `Swap` و`Sum` و`Add_matrix` و`Multiply_matrix` عند `n ∈ {2, 5, 10}` | نجاح جميع الاختبارات (`exit 0`) ومطابقة دقيقة لـ `Algo1.pdf` الشرائح 5–8 |

---

## ما الذي ستلاحظه في المرحلة 2 (`stage02_loops/`)؟

```bash
# Docker Compose
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage02_loops/broken_demo.py
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage02_loops/fixed_demo.py
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage02_loops/broken_demo.py` | **Bug (a):** `i=0; while i < n: i *= 2` (`RuntimeError: Infinite multiplicative stall`)<br>**Bug (b):** `i=n; while i >= 0: i //= 2` (تعلّق لا نهائي عند `i==0`)<br>**Bug (c):** `GCD(1, 5_000_000)` بالطرح (`4,999,999` خطوة وفشل `< 100 SLA`) | خروج غير صفري (`exit 1`) مع التقاط الأعطال الـ3 بدقة |
| `stage02_loops/fixed_demo.py` | حدود آمنة (`i=1`, `i>=1`)، `Modulo Euclid GCD` (**خطوة واحدة** على `(1, 5_000_000)`)، وجداول نسب تجريبية للمهام الـ6 من `Algo2.pdf` الشرائح 18–19 عند `n ∈ {16, 64, 256, 1024}` | نجاح جميع الاختبارات (`exit 0`) وثبات النسبة `Measured / f(n)` |

### المرحلة 2 (الإصدار الموحّد مع Insertion Sort وLoop Invariant): `stage2_loops_insertion/`

```bash
# Docker Compose
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage2_loops_insertion/broken_demo.py
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage2_loops_insertion/fixed_demo.py

# Direct Python 3
python3 lab/stage2_loops_insertion/broken_demo.py
python3 lab/stage2_loops_insertion/fixed_demo.py
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage2_loops_insertion/broken_demo.py` | **Failure 1:** الحلقة الهندسية `i=0; i*=2` ← مهلة نظام حقيقية `SIGALRM` (2s)<br>**Failure 2:** `GCD(1, 80_000_000)` بالطرح ← مهلة نظام حقيقية `SIGALRM` (2s)<br>**Failure 3:** `Insertion Sort` في Python بدون الحارس `i >= 0` ← التفاف `A[-1]` وفساد صامت للمصفوفة | خروج غير صفري (`exit 1`) مع التقاط الأعطال الـ3 بدقة |
| `stage2_loops_insertion/fixed_demo.py` | `i=1` doubling + `Modulo Euclid GCD` (`<= 2` خطوات على `(1, 80_000_000)`) + `Insertion Sort` يتحقق من `Loop Invariant` ومن `sum(t_j) == n-1` (Best) و`sum(t_j) == n(n+1)//2 - 1` (Worst) واختبار الاستقرار `>` مقابل `>=` + تحقق مهام `Algo2.pdf` الـ6 عند `n ∈ {100, 1000, 10000}` | نجاح جميع الاختبارات (`exit 0`) |

---

## ما الذي ستلاحظه في المرحلة 3 (`stage03_asymptotics/`)؟

```bash
# Docker Compose
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage03_asymptotics/broken_demo.py
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage03_asymptotics/fixed_demo.py
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage03_asymptotics/broken_demo.py` | **Demo A:** جدار النمو الأسي الحقيقي (`O(n)`, `O(n²)`, `O(2ⁿ)`, `O(n!)`) تحت ميزانية `1.0s` — يصطدم بـ `TimeoutError` عند `n=32..38` و`n=10..12`<br>**Demo B:** فشل الشاهد `(c=2, n₀=1)` لـ `2n+3 ≤ c·n` مع `AssertionError` يوضح الخرق عند `n=1` و`n=1000` | خروج غير صفري (`exit 1`) مع التقاط الفشلَين بدقة |
| `stage03_asymptotics/fixed_demo.py` | `fib_iterative(1000)` بزمن `O(n)` (`< 1ms`) + التحقق الآلي من صحة ثوابت جميع أمثلة `Algo3.pdf` الستة (الشرائح 6 و7 و9 و11 و13–16) عبر `n ∈ [n₀, 10000]` | نجاح جميع الاختبارات (`exit 0`) |

---

## ما الذي ستلاحظه في المرحلة 4 (`stage4_recurrences/`)؟

```bash
# Docker Compose
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage4_recurrences/broken_demo.py --mode stack_overflow
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage4_recurrences/broken_demo.py --mode exp_explosion
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage4_recurrences/fixed_demo.py
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage4_recurrences/broken_demo.py` | **`--mode stack_overflow`:** تشغيل `test_linear(2500)` ← انهيار حقيقي بـ `RecursionError` مع طباعة عمق المكدس<br>**`--mode exp_explosion`:** تشغيل `test_branching(29)` (`2T(n-1)+1`) ← مهلة نظام حقيقية `signal.SIGALRM` (2 ثوانٍ) | خروج غير صفري (`exit 1`) في جميع الأوضاع |
| `stage4_recurrences/fixed_demo.py` | حلقة تكرارية تعالج `n=100,000` بذاكرة مكدس `O(1)` + `Memoization` لـ `2T(n-1)+1` + تحقق دقيق من معادلات Ex 1 (`n+1`) وEx 2 (`n(n+1)/2`) وEx 4 (`2^(n+1)-1`) وخطأ الشريحة 11 (`1 + n/2`) عند `n ∈ [1, 12]` | نجاح جميع الاختبارات (`exit 0`) |

---

## ما الذي ستلاحظه في المرحلة 5 (`stage5_master_theorem/`)؟

```bash
# Docker Compose
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage5_master_theorem/broken_demo.py
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage5_master_theorem/fixed_demo.py
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage5_master_theorem/broken_demo.py` | **Failure 1:** المصنّف الساذج يتجاهل `p = -1` (`n/log n`) و`f(n) = 2ⁿ` ويفشل مقابل محاكاة DP الدقيقة<br>**Failure 2:** `b = 1` يسبب `ZeroDivisionError` وانهيار `RecursionError`<br>**Failure 3:** مقارنة زمن التشغيل الحقيقية بين `a=4, b=2` (`Θ(n²)`) و`a=2, b=2` (`Θ(n log n)`) عند `n=1024` | خروج غير صفري (`exit 1`) مع إعادة إنتاج الأعطال الثلاثة |
| `stage5_master_theorem/fixed_demo.py` | محلّل **Extended Master Theorem** (المتناقصة + المقسمة) مع حراس رفض المعاملات غير الصالحة (`b ≤ 1`, `a < 1`, `k < 0`)، والتحقق من كل أمثلة ومهام `Algo5.pdf` (الشرائح 5 و13–16)، وحساب الأس التجريبي `log_b(T(b·n)/T(n))` | نجاح جميع الاختبارات (`exit 0`) |

---

## ما الذي ستلاحظه في المرحلة 6 (`stage6_graphs/`)؟

```bash
# Docker Compose (آمن — يشغّل no_visited + push_dfs + fixed)
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage6_graphs/broken_demo.py --mode no_visited
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage6_graphs/broken_demo.py --mode push_dfs
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage6_graphs/fixed_demo.py

# إعادة إنتاج OOMKill حقيقي لمصفوفة 15,000 × 15,000 داخل حاوية محدودة بـ 128 MB
docker run --rm --memory=128m --memory-swap=128m -v "$PWD/lab:/lab" -w /lab python:3.11-slim python stage6_graphs/broken_demo.py --mode oom_matrix
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage6_graphs/seed_graphs.json` | تعريفات JSON الدقيقة للرسوم الـ8: `directed_weighted_4`، و`clrs_directed_selfloop_6` (حلقة ذاتية `6→6`)، و`weighted_5node_s17` (مصفوفة `∞`)، و`algo6_10node`، و`algo6_9node`، و`chord_4node`، و`bipartite_s10`، و`non_bipartite_odd_cycle` | مصدر بيانات موحّد |
| `stage6_graphs/broken_demo.py` | **`--mode oom_matrix`:** مصفوفة `15,000×15,000` داخل `128m` ← `OOMKill` (`137`)<br>**`--mode no_visited`:** `BFS` على الرسم الموجّه ذي الحلقة الذاتية (`6→6`) بدون `visited` ← مهلة `SIGALRM` (2s)<br>**`--mode push_dfs`:** انحراف `push-marked DFS` (الشريحة 21) + مقارنة `list.pop(0)` مقابل `deque.popleft()` عند `V=40,000` | خروج غير صفري (`exit 1` أو `137`) |
| `stage6_graphs/fixed_demo.py` | `Sparse Adjacency List` يعالج `V=50,000` بذاكرة `< 30 MiB` (`tracemalloc`) + `deque` BFS + `Pop-checked Iterative DFS` مطابق لـ `Recursive DFS` (آمن مع الحلقة الذاتية `6→6`) + فاحص `Bipartite 2-Coloring` | نجاح جميع الاختبارات (`exit 0`) |

---

## ما الذي ستلاحظه في المرحلة 7 (`stage7_shortest_paths/`)؟

```bash
# Docker Compose (128 MB) — إعادة إنتاج الأعطال الثلاثة الفعلية
docker run --rm --memory=128m --memory-swap=128m -v "$PWD/lab:/lab" -w /lab python:3.11-slim python stage7_shortest_paths/broken_demo.py --mode weighted_bfs
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage7_shortest_paths/broken_demo.py --mode neg_dijkstra
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage7_shortest_paths/broken_demo.py --mode unchecked_cycle
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage7_shortest_paths/fixed_demo.py
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage7_shortest_paths/seed_graphs.json` | تعريفات JSON الدقيقة لجميع الرسوم: `clrs_dijkstra`، `slide12_neg_edge`، `clrs_bellman_ford`، `sec67_8vertex_invariant` (`{S,A..G}`)، `sec67_neg_cycle_abcde` (`D→E:5, E→C:3, C→D:-10`)، `slide18_7vertex`، `slide19_neg_cycle`، و`large_weight_triangle` (`W=10,000,000`) | مصدر بيانات موحّد |
| `stage7_shortest_paths/broken_demo.py` | **`--mode weighted_bfs`:** تقسيم مثلث بأوزان `10M/5M/20M` ← مهلة `SIGALRM` (2s) / استنزاف ذاكرة (35M عقدة وهمية) بينما Dijkstra يحلّه في `< 0.1 ms`<br>**`--mode neg_dijkstra`:** ديكسترا بدون حارس سالب يُقفل `2` مبكراً ويعيد `d[2]=3` بدل `-3` (خطأ صامت!)<br>**`--mode unchecked_cycle`:** بيلمان-فورد بدون التمرير `|V|` على `{A..E}` يطبع تناقصاً لا نهائياً (`-2, -4, -6...`) | خروج غير صفري (`exit 1`) مع إعادة إنتاج الأعطال الثلاثة |
| `stage7_shortest_paths/fixed_demo.py` | ديكسترا بـ `heapq` (يحل `W=10^9` فورياً ويرفض `w < 0` بـ `ValueError`) + بيلمان-فورد كامل يتحقق من `{S,A..G}` تمريرياً ويكشف الدورات السالبة على `{A..E}` والشريحة 19 | نجاح جميع الاختبارات الـ8 (`exit 0`) |

---

## ما الذي ستلاحظه في المرحلة 8 (`stage8_greedy_huffman/`)؟

```bash
# Docker Compose
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage8_greedy_huffman/broken_demo.py
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage8_greedy_huffman/fixed_demo.py
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage8_greedy_huffman/sample_text.txt` | ملف نصوص وسجلات متعدد الفقرات يتضمّن `"Eerie eyes seen near lake."` لقياس نسبة الضغط الفعلية بالبايت | مصدر بيانات للاختبار |
| `stage8_greedy_huffman/broken_demo.py` | **Failure 1:** جشع الفكة `{1,3,4}` لـ `6` يعيد `3` عملات بدل `2`<br>**Failure 2:** جدول غير خالٍ من البادئات (`A=0, B=1, C=01`) يفسد `"CAB"` ← `"0101"` ← `"ABAB"`<br>**Failure 3:** هوفمان ساذج على `"AAAAA"` يولّد كوداً فارغاً `""` (0 بت) | خروج غير صفري (`exit 1`) مع إعادة إنتاج الأعطال الثلاثة |
| `stage8_greedy_huffman/fixed_demo.py` | ترميز هوفمان إنتاجي بـ `heapq` + حارس الرمز الوحيد + تجميع بتات حقيقي بالبايت + تحقق من `160/115/97` وSection 8 `"Eerie eyes seen near lake."` (`84` مقابل `208` بت) وCLRS `224,000` و`SNOOP`/`ROOMS` (13 بت) + ضغط `sample_text.txt` | نجاح جميع الاختبارات الـ7 (`exit 0`) |

---

## ما الذي ستلاحظه في المرحلة 9 (`stage9_mst/`)؟

```bash
# Docker Compose
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage9_mst/broken_demo.py
docker compose -f lab/docker-compose.yml run --rm daa-lab python stage9_mst/fixed_demo.py

# Unified 9-Stage Verification Suite (128 MB Docker container + Stage 6 OOMKill proof)
./lab/run_all.sh
```

| الملف / File | الغرض / Purpose | النتيجة المتوقعة / Expected Exit |
| --- | --- | --- |
| `stage9_mst/seed_graphs.json` | تعريفات JSON الدقيقة لجميع رسوم `Algo9_MST_Prim_Kruskal.pdf` و`Section 9.pdf`: `algo9_7node` (`99`)، `clrs_9node` (`37`)، `sec9_8node_AH` (`46`)، `sec9_5node_ae` (`15`)، `task3_6node` (`10`)، `disconnected_7node` (`MSF=15`)، `tie_5node` (`12`)، `task2_xy_4node` (`x=3, y=4`) | مصدر بيانات موحّد |
| `stage9_mst/broken_demo.py` | **Failure 1:** كروسكال باستخدام مجموعة `visited` بدلاً من `DSU` يسقط جسور التوصيل (4 حواف بدل 6)<br>**Failure 2:** بريم الساذج على الرسم المنقطع يعيد 3 حواف بصمت بدل رفع `DisconnectedGraphError`<br>**Failure 3:** سلسلة `DSU` بدون ضغط مسار أو `Union by Rank` تنهار إلى `O(N)` مقابل `O(α(N))` | خروج غير صفري (`exit 1`) مع إعادة إنتاج الأعطال الثلاثة |
| `stage9_mst/fixed_demo.py` | بريم بـ `heapq` مع فحص الاتصال + كروسكال بـ `DSU` (`Path Compression + Union by Rank`) + التحقق من `99` و`37` و`46` و`15` و`10` و`MSF=15` و`12` وTask 2 (`x=3, y=4`) | نجاح جميع الاختبارات الـ8 (`exit 0`) |
| `verify_all.py` & `run_all.sh` | مشغّل التحقق الشامل لجميع المراحل 1–9 داخل حاوية `128m` (مع تشغيل `oom_matrix` للمرحلة 6 في حاوية `128m` معزولة لإثبات `exit 137`) | جدول تحقق 9/9 (`exit 0`) |

> **Compose Specification Note:** `docker-compose.yml` uses `mem_limit: 512m` for immediate compatibility with `docker compose run`. The modern Docker Compose specification also documents `deploy.resources.limits.memory` (`https://docs.docker.com/compose/`).
