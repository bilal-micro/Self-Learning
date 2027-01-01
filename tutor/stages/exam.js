/* ============================================================================
   Capstone Comprehensive Final Exam & Mastery Diagnostic Engine (#stage-exam)
   27 Original Weighted Questions (3 per Stage × 9 Stages)
   Benchmarks: CLRS 4th Ed. • MIT 6.006 • Sanfoundry-level rigor (100% original)
   ============================================================================ */
(function () {
  "use strict";

  const STAGE_META = {
    1: { id: "stage-1", nameAr: "1. مقدمة وعدّ التكرار", fig: "assets/fig1_3_frequency_tables.svg", lab: "python3 lab/stage01_frequency/broken_demo.py" },
    2: { id: "stage-2", nameAr: "2. تنوعات الحلقات", fig: "assets/fig2_4_gcd_worstcase.svg", lab: "python3 lab/stage02_loops/broken_demo.py" },
    3: { id: "stage-3", nameAr: "3. الرموز التقاربية", fig: "assets/fig3_4_five_notations_table.svg", lab: "python3 lab/stage03_asymptotics/broken_demo.py" },
    4: { id: "stage-4", nameAr: "4. فرّق تسُد والتكرار", fig: "assets/stage4/fig4_2_decreasing_trees.svg", lab: "python3 lab/stage4_recurrences/broken_demo.py --mode both" },
    5: { id: "stage-5", nameAr: "5. نظرية ماستر", fig: "assets/stage5/fig5_3_extended_master_table.svg", lab: "python3 lab/stage5_master_theorem/broken_demo.py" },
    6: { id: "stage-6", nameAr: "6. الرسوم وBFS/DFS", fig: "assets/stage6/fig6_3_traversal_task_graph.svg", lab: "python3 lab/stage6_graphs/broken_demo.py --mode push_dfs" },
    7: { id: "stage-7", nameAr: "7. أقصر مسار", fig: "assets/stage7/fig7_3_negative_edge_and_cycle.svg", lab: "python3 lab/stage7_shortest_paths/broken_demo.py" },
    8: { id: "stage-8", nameAr: "8. الجشع وهوفمان", fig: "assets/stage8/fig8_2_huffman_comparison_and_analysis.svg", lab: "python3 lab/stage8_greedy_huffman/broken_demo.py" },
    9: { id: "stage-9", nameAr: "9. شجرة الامتداد (MST)", fig: "assets/stage9/fig9_3_prim_vs_kruskal_benchmarks.svg", lab: "python3 lab/stage9_mst/broken_demo.py" }
  };

  /* 27 Original Weighted Questions — 3 per Stage (conceptual / trace_debug / tradeoff) */
  const QUESTIONS = [
    /* ── Stage 1: Intro & Frequency Count ── */
    {
      id: "s1_q1", stage: 1, conceptId: "s1_finiteness_priori", type: "conceptual", weight: 3,
      promptAr: "أيّ خاصية من خصائص الخوارزمية الخمس تُنتهك عندما يظل البرنامج يدور داخل حلقة لا تتوقف أبداً رغم أن كل تعليمة محددة وغير غامضة؟",
      options: ["Definiteness (الوضوح)", "Finiteness (الانتهاء)", "Effectiveness (الفاعلية)", "Input (المدخلات)"],
      correctIndex: 1,
      explanationAr: "خاصية Finiteness تشترط أن تنتهي الخوارزمية بعد عدد محدود من الخطوات لجميع المدخلات الصالحة؛ الحلقة اللانهائية تنتهكها مباشرةً."
    },
    {
      id: "s1_q2", stage: 1, conceptId: "s1_freq_count_rule", type: "trace_debug", weight: 4,
      promptAr: "في طريقة Frequency Count (Algo1 الشريحة 5 و8)، ما تكلفة السطر الواحد أدناه وما التعقيد الدقيق لدالة Multiply_matrix(n×n)؟",
      codeLtr: "x = 2 * 3 - (y + 2);   // counts as how many steps?\n// Multiply_matrix: 3 nested loops 0..n-1",
      options: [
        "4 خطوات؛ F(n) = n³ + 2n² + 1",
        "خطوة واحدة (1)؛ F(n) = 2n³ + 3n² + 2n + 1",
        "خطوتان (2)؛ F(n) = 3n³ + n² + 1",
        "خطوة واحدة (1)؛ F(n) = n³ + 3n + 1"
      ],
      correctIndex: 1,
      explanationAr: "في Frequency Count Method تُعدّ جملة الإسناد الحسابية الواحدة خطوة واحدة (= 1)، ومجموع أسطر Multiply_matrix هو (n+1)+n(n+1)+n²+n²(n+1)+n³ = 2n³+3n²+2n+1."
    },
    {
      id: "s1_q3", stage: 1, conceptId: "s1_priori_vs_posteriori", type: "tradeoff", weight: 3,
      promptAr: "لماذا يفضّل مهندسو الخوارزميات التحليل النظري (A Priori) على قياس الزمن الفعلي فقط (A Posteriori) عند مقارنة خوارزميتَين؟",
      options: [
        "لأن التحليل النظري مستقل عن سرعة المعالج ونظام التشغيل واللغة وحمل الجهاز اللحظي.",
        "لأن التحليل النظري لا يحتاج إلى معرفة بنية الحلقات أبداً.",
        "لأن A Posteriori يعطي دائماً زمناً أصغر من الواقع.",
        "لأن Python لا توفر أي دالة لقياس الزمن."
      ],
      correctIndex: 0,
      explanationAr: "القياس الفعلي (time.perf_counter) يتأثر بالعتاد والذاكرة المخبئية واللغة، بينما A Priori يصف نمو العمليات مع n بشكل قابل للتعميم."
    },

    /* ── Stage 2: Loop Variations & While ── */
    {
      id: "s2_q1", stage: 2, conceptId: "s2_sqrt_accumulator", type: "conceptual", weight: 3,
      promptAr: "ما الزمن التقاربي للحلقة التالية التي تزيد المتراكم s بقيمة i في كل دورة؟",
      codeLtr: "i = 1; s = 1\nwhile s <= n:\n    i += 1\n    s = s + i",
      options: ["O(log n)", "O(√n)", "O(n)", "O(n log n)"],
      correctIndex: 1,
      explanationAr: "بعد k دورات يكون s ≈ k(k+1)/2؛ تتوقف الحلقة عند k² ≈ 2n أي k = Θ(√n)."
    },
    {
      id: "s2_q2", stage: 2, conceptId: "s2_infinite_mult_bug", type: "trace_debug", weight: 4,
      promptAr: "ما السبب الدقيق لانهيار/تعلّق الشيفرتَين التاليتَين في مختبر stage02_loops/broken_demo.py؟",
      codeLtr: "// Bug (a):  i = 0; while i < n: i *= 2\n// Bug (b):  i = n; while i >= 0: i //= 2",
      options: [
        "كلاهما يسببان Overflow فقط عند n > 10⁹.",
        "في (a) يبقى i = 0 للأبد لأن 0×2=0، وفي (b) يصل i إلى 0 ويبقى 0//2=0 مع استمرار شرط i >= 0.",
        "في (a) يتضاعف i أُسياً بسرعة، وفي (b) ينقص i إلى أعداد سالبة.",
        "الشيفرتان صحيحتان وتعملان بوقت O(log n)."
      ],
      correctIndex: 1,
      explanationAr: "0 عنصر ثابت تحت الضرب والقسمة الصحيحة؛ لذا يجب البدء من i = 1 في الضرب واستخدام الشرط i >= 1 في القسمة."
    },
    {
      id: "s2_q3", stage: 2, conceptId: "s2_gcd_euclid_tradeoff", type: "tradeoff", weight: 3,
      promptAr: "عند حساب GCD(1, 5,000,000) في بيئة ذات SLA صارمة، لماذا يتفوق Modulo Euclid جذرياً على الطرح المتكرر؟",
      options: [
        "لأن الطرح يستغرق 4,999,999 خطوة O(max(a,b)) بينما Modulo ينتهي في خطوة واحدة بحد أسوأ O(log min(a,b)).",
        "لأن الطرح يعيد إجابة خاطئة عندما يكون أحد العددين 1.",
        "لأن Modulo لا يستخدم أي عمليات حسابية.",
        "كلاهما لهما نفس الزمن O(n) لكن Modulo يستخدم ذاكرة أقل."
      ],
      correctIndex: 0,
      explanationAr: "الطرح المتكرر ينقص بمقدار 1 فقط في أسوأ حالة، أما باقي القسمة فيقلّص الأعداد أُسّياً كل دورتين على الأكثر."
    },

    /* ── Stage 3: Asymptotic Notations ── */
    {
      id: "s3_q1", stage: 3, conceptId: "s3_five_notations", type: "conceptual", weight: 3,
      promptAr: "أيّ من العبارات التالية صحيحة رياضياً حول العلاقة بين O وΩ وΘ وo؟",
      options: [
        "f(n) = Θ(g(n)) إذا وفقط إذا كان f(n) = O(g(n)) و f(n) = Ω(g(n)) معاً.",
        "f(n) = O(g(n)) تعني أن f(n) يجب أن تكون أكبر من g(n) دائماً.",
        "o(g(n)) (little-o) تطابق تماماً O(g(n)) (Big-O).",
        "Θ(g(n)) تصف الحد الأسوأ فقط ولا تنطبق على أي خوارزمية أخرى."
      ],
      correctIndex: 0,
      explanationAr: "Θ تمثّل الحصر المحكم من الأعلى (O) ومن الأسفل (Ω) بثوابت موجبة c₁, c₂ بدءاً من n₀."
    },
    {
      id: "s3_q2", stage: 3, conceptId: "s3_bad_witness", type: "trace_debug", weight: 4,
      promptAr: "حاول طالب إثبات أن 2n + 3 = O(n) باختيار الشاهد (c = 2, n₀ = 1). ماذا يحدث؟",
      codeLtr: "assert 2*n + 3 <= 2*n  # for all n >= 1",
      options: [
        "ينجح الإثبات لأن 3 ثابت يمكن إهماله عند c = 2.",
        "يفشل الإثبات لكل n ≥ 1 لأن 2n + 3 > 2n دائماً؛ نحتاج c > 2 مثل (c = 5, n₀ = 1) أو (c = 3, n₀ = 3).",
        "يفشل فقط عند n = 1 وينجح عند n = 1000.",
        "يثبت ذلك أن 2n + 3 ليس O(n)."
      ],
      correctIndex: 1,
      explanationAr: "يجب اختيار c أكبر من معامل الحد المسيطر أو زيادة n₀: مثلاً 2n + 3 ≤ 5n لكل n ≥ 1."
    },
    {
      id: "s3_q3", stage: 3, conceptId: "s3_exp_wall", type: "tradeoff", weight: 3,
      promptAr: "أمام ميزانية زمنية مقدارها ثانية واحدة لمدخل n = 45، لماذا يُعدّ استبدال خوارزمية O(2ⁿ) بأخرى O(n²) أهم بملايين المرات من شراء معالج أسرع 10 مرات؟",
      options: [
        "لأن تسريع المعالج 10× يضيف فقط +3.3 لقيمة n القابلة للحل في O(2ⁿ)، بينما O(n²) تنفذ 2025 عملية فقط.",
        "لأن المعالجات الحديثة لا تدعم تنفيذ خوارزميات أسّية.",
        "لأن O(n²) أبطأ من O(2ⁿ) عند n = 45.",
        "لأن تحسين العتاد يغيّر فئة التعقيد التقاربي من 2ⁿ إلى n."
      ],
      correctIndex: 0,
      explanationAr: "كل مضاعفة لسرعة المعالج تزيد الحد الأقصى لـ n في O(2ⁿ) بمقدار 1 فقط (log₂ 10 ≈ 3.32) — كما رأينا في CLRS Problem 1-1."
    },

    /* ── Stage 4: Divide & Conquer & Recurrences ── */
    {
      id: "s4_q1", stage: 4, conceptId: "s4_erratum_slide11", type: "conceptual", weight: 3,
      promptAr: "ما الحل الرياضي الصحيح للعلاقة T(n) = T(n − 2) + 1 (Algo4.pdf الشريحة 11) مقارنةً بالخطأ المطبعي المكتوب فيها؟",
      options: [
        "Θ(n³) لأن n تنقص بمقدار 2 في كل خطوة.",
        "1 + n/2 = Θ(n)، وليس n³ كما ورد خطأً في الشريحة 11 (فارق ~19,608× عند n=100).",
        "Θ(2^(n/2)) لأنها علاقة متناقصة.",
        "Θ(log n) لأن القسمة على 2 تحدث في كل مرة."
      ],
      correctIndex: 1,
      explanationAr: "يتكرر الاستدعاء n/2 مرة بعمل ثابت 1 في كل خطوة؛ لذا T(n) = 1 + n/2 = Θ(n). الخطأ المطبعي في Algo4 الشريحة 11 كتبها n³!"
    },
    {
      id: "s4_q2", stage: 4, conceptId: "s4_stack_and_exp_bug", type: "trace_debug", weight: 4,
      promptAr: "في stage4_recurrences/broken_demo.py، ما الفرق بين انهيار test_linear(2500) وتعلّق test_branching(29)؟",
      codeLtr: "test_linear(n):    T(n) = T(n-1) + 1   # n = 2500\ntest_branching(n): T(n) = 2T(n-1) + 1  # n = 29",
      options: [
        "test_linear تتجاوز حد عمق المكدس (~1000 إطار) فترمي RecursionError، بينما test_branching عمقها 29 فقط لكنها تولّد ~2³⁰−1 استدعاءً فتصطدم بـ SIGALRM.",
        "كلاهما تسببان RecursionError عند n = 29.",
        "test_branching أسرع لأن n = 29 أصغر بكثير من 2500.",
        "test_linear تستخدم ذاكرة O(1) على المكدس."
      ],
      correctIndex: 0,
      explanationAr: "العمق (Stack Depth) يختلف عن إجمالي عدد الاستدعاءات (Work): الأولى تنفد ذاكرة المكدس والثانية ينفد وقت المعالج."
    },
    {
      id: "s4_q3", stage: 4, conceptId: "s4_iterative_vs_memo", type: "tradeoff", weight: 3,
      promptAr: "عندما يمكن كتابة T(n) = T(n−1) + 1 تكرارياً أو بالعودية في Python لمسألة إنتاجية تقبل n = 100,000، أي تصميم تختار؟",
      options: [
        "الحل التكراري (Iterative) بذاكرة مكدس O(1) وتجنّب RecursionError.",
        "العودية البسيطة مع رفع sys.setrecursionlimit إلى مليار.",
        "تحويلها إلى 2T(n−1) لضمان التوازي.",
        "العودية غير المحفوظة (unmemoized) لأنها أوضح."
      ],
      correctIndex: 0,
      explanationAr: "رفع recursionlimit قد يسبّب Segmentation Fault حقيقي في مكدس C؛ الحل التكراري يعالج n = 100,000 بأمان وبذاكرة O(1)."
    },

    /* ── Stage 5: Master Theorem ── */
    {
      id: "s5_q1", stage: 5, conceptId: "s5_extended_master", type: "conceptual", weight: 3,
      promptAr: "ما الحل الصحيح للعلاقة T(n) = 2T(n/2) + n / log n باستخدام نظرية ماستر الموسّعة (Extended Master Theorem)؟",
      options: ["Θ(n)", "Θ(n log n)", "Θ(n log log n)", "Θ(n²)"],
      correctIndex: 2,
      explanationAr: "هنا a = 2, b = 2, k = log_b(a) = 1, و p = −1؛ وفق الحالة 2 من الصيغة الموسّعة (p = −1) يكون الناتج Θ(nᵏ log log n) = Θ(n log log n)."
    },
    {
      id: "s5_q2", stage: 5, conceptId: "s5_invalid_b_and_p", type: "trace_debug", weight: 4,
      promptAr: "أي خللَي تطبيق لنظرية ماستر التقطهما stage5_master_theorem/broken_demo.py؟",
      codeLtr: "T(n) = 2T(n/1) + n       # b = 1\nT(n) = 2T(n/2) + 2**n    # f(n) not polynomial-bounded in case",
      options: [
        "القيمة b = 1 تسبّب قسمة على صفر في log_b(a) (ZeroDivisionError) ولانهائية بالاستدعاء، وتجاهل p = −1 يُنتج تصنيفاً خاطئاً.",
        "يجب أن تكون a < 1 دائماً حتى تنجح النظرية.",
        "b = 1 تعني Θ(log n) مباشرةً.",
        "f(n) = 2ⁿ دائماً حالة 1 من نظرية ماستر."
      ],
      correctIndex: 0,
      explanationAr: "شروط نظرية ماستر تتطلب بصرامة b > 1 و a ≥ 1 (و k ≥ 0 للصيغة القياسية)، وإلا تفقد المعادلة معناها الرياضي."
    },
    {
      id: "s5_q3", stage: 5, conceptId: "s5_branching_tradeoff", type: "tradeoff", weight: 3,
      promptAr: "قارن بين خوارزميتَي فرّق تسُد: الأولى T₁(n) = 4T(n/2) + n والثانية T₂(n) = 2T(n/2) + n. أيّهما أسرع تقاربياً ولماذا؟",
      options: [
        "T₂ = Θ(n log n) أسرع جذرياً من T₁ = Θ(n²) لأن مضاعفة عدد الفروع a رفعت n^(log₂ a) من n¹ إلى n².",
        "T₁ أسرع لأن عدد الحالات الأساسية فيها أكبر.",
        "كلاهما Θ(n log n) لأن عمل الدمج f(n) = n متماثل.",
        "T₂ = Θ(n²) و T₁ = Θ(n log n)."
      ],
      correctIndex: 0,
      explanationAr: "في الحالة 1 يهيمن عمل الأوراق n^(log_b a)؛ خفض الفروع a من 4 إلى 2 يحوّل الأداء من تربيعي إلى خطي-لوغاريتمي."
    },

    /* ── Stage 6: Graphs & Traversal ── */
    {
      id: "s6_q1", stage: 6, conceptId: "s6_bipartite_dag_and_sparse", type: "conceptual", weight: 3,
      promptAr: "أيّ من العبارات التالية صحيحة حول الرسوم البيانية المتعددة (Bipartite وDAG) وتكلفة التمثيل في رسم متناثر (V=15,000, E=40,000)؟",
      options: [
        "الرسم Bipartite لا يحتوي أي دورة فردية الطول (Odd Cycle)، وDAG موجّه بلا دورات؛ ومصفوفة التجاور تحتاج ~225 MB فتُقتل بـ OOM في حاوية 128 MB.",
        "أي رسم يحتوي دورة بطول 3 هو Bipartite، ومصفوفة التجاور تحتاج ~40 KB فقط.",
        "DAG تعني دائماً رسماً غير موجّه ومتصلاً بالكامل.",
        "قائمة التجاور تستهلك دائماً ذاكرة O(V²)."
      ],
      correctIndex: 0,
      explanationAr: "الـ Bipartite يقبل التلوين بلونَين (بلا دورات فردية)، والـ DAG رسم موجّه بلا دورات. وفي الرسم المتناثر 15,000² = 225M خلية تُسبب OOMKill بينما قائمة التجاور O(V+E)."
    },
    {
      id: "s6_q2", stage: 6, conceptId: "s6_push_dfs_bug", type: "trace_debug", weight: 4,
      promptAr: "في stage6_graphs/broken_demo.py، ما المشكلة في DFS التكراري الذي يعلّم العقدة كـ visited لحظة الدفع (push-marked) بدل لحظة السحب (pop-marked)؟",
      codeLtr: "stack.append(start); visited.add(start)\nwhile stack:\n    u = stack.pop()\n    for v in adj[u]:\n        if v not in visited:\n            visited.add(v)   # BUG: push-marked!\n            stack.append(v)",
      options: [
        "يسبّب حلقة لا نهائية على أي رسم غير موجّه.",
        "يُفسد ترتيب التعمّق (DFS discovery order) فلا يعود يطابق Recursive DFS حتى لو عكسنا ترتيب الجيران.",
        "لا يزور جميع الرؤوس في الرسم المتصل.",
        "يحوّل الذاكرة من O(V) إلى O(V²)."
      ],
      correctIndex: 1,
      explanationAr: "التعليم عند الدفع يحجز الجيران مبكراً ويمنع التعمق الحقيقي عبر أول جار؛ الصحيح هو الفحص والتعليم عند السحب (pop) مع دفع الجيران معكوساً."
    },
    {
      id: "s6_q3", stage: 6, conceptId: "s6_deque_vs_list", type: "tradeoff", weight: 3,
      promptAr: "لماذا يؤدي استخدام list.pop(0) داخل BFS في Python إلى تدمير التعقيد الزمني من O(V + E) إلى O(V² + E)؟",
      options: [
        "لأن list.pop(0) يزيح جميع العناصر المتبقية في المصفوفة بوقت O(V) لكل سحب، بينما collections.deque.popleft() يعمل بوقت O(1).",
        "لأن list لا تحافظ على ترتيب الإدخال FIFO.",
        "لأن deque يرتّب العقد أبجدياً تلقائياً.",
        "لأن list.pop(0) يستهلك ذاكرة O(V²)."
      ],
      correctIndex: 0,
      explanationAr: "إزالة العنصر الأول من مصفوفة متجاورة في الذاكرة تنسخ n−1 مؤشراً في كل مرة؛ deque مبني بقائمة كتل مزدوجة تضمن O(1) في الطرفين."
    },

    /* ── Stage 7: Shortest Paths (Dijkstra & Bellman-Ford) ── */
    {
      id: "s7_q1", stage: 7, conceptId: "s7_bf_invariant_and_errata", type: "conceptual", weight: 3,
      promptAr: "ما الثابت الحلقي (Loop Invariant) في Bellman-Ford بعد k تمريرات، وما الملاحظة التدقيقية على Algo7.pdf الشريحة 17 مقابل 19؟",
      options: [
        "بعد k تمريرات تكون d[v] ≤ وزن أقصر مسار يحوي على الأكثر k حواف؛ والشريحة 17 تنقصها الحافة (2→4) التي تُظهر الدورة السالبة الموجودة في الشريحة 19.",
        "بعد تمريرة واحدة فقط تنتهي الخوارزمية دائماً حتى لو وُجدت أوزان سالبة.",
        "Bellman-Ford يستخدم نفس القفل الجشع لـ Dijkstra.",
        "الشريحة 17 تحتوي دورة سالبة أكبر من الشريحة 19."
      ],
      correctIndex: 0,
      explanationAr: "يضمن الاسترخاء على كل الحواف k مرات إيجاد أقصر مسارات ذات ≤ k حواف (ومع |V|−1 تمريرة يكتمل الحل). لاحظ أيضاً خطأ/نقص الحافة (2→4) في Algo7 ص 17."
    },
    {
      id: "s7_q2", stage: 7, conceptId: "s7_weighted_bfs_and_dijkstra_trap", type: "trace_debug", weight: 4,
      promptAr: "لماذا يفشل فخ تحويل رسم موزون إلى غير موزون لتشغيل BFS (Weight-Subdivision)، وكيف يفشل Dijkstra الساذج في Algo7 الشريحة 12 (3→2 بوزن −7)؟",
      options: [
        "تقسيم حافة وزنها W إلى W حافة يولّد انفجاراً O(V + ΣW) في الذاكرة والزمن ويفشل مع الأوزان السالبة، بينما Dijkstra الساذج يُقفل العقدة 2 عند d[2]=3 بدل −3.",
        "BFS يعطي دائماً نفس نتيجة Bellman-Ford حتى مع أوزان 10⁹ وسالبة.",
        "Dijkstra الساذج يدخل حلقة لا نهائية ويرمي TimeoutError فوراً.",
        "التقسيم يعمل بوقت O(V + E) بغض النظر عن قيمة W."
      ],
      correctIndex: 0,
      explanationAr: "فخ Weighted-BFS يتضخم مع ضخامة الأوزان W ولا يقبل أوزاناً سالبة، والافتراض الجشع لديكسترا ينهار أمام أي حافة سالبة."
    },
    {
      id: "s7_q3", stage: 7, conceptId: "s7_bf_cycle_tradeoff", type: "tradeoff", weight: 3,
      promptAr: "متى تضطر لدفع تكلفة Bellman-Ford O(V·E) بدلاً من Dijkstra O((V+E) log V)؟",
      options: [
        "عندما توجد أوزان سالبة أو عندما تحتاج لاكتشاف وجود دورات سالبة (Negative-Weight Cycles) عبر التمرير |V|.",
        "عندما تكون جميع الأوزان موجبة والرسم كثيفاً جداً فقط.",
        "عندما تكون جميع الأوزان متساوية وتساوي 1.",
        "عندما لا تحتاج معرفة المسافات الفعلية."
      ],
      correctIndex: 0,
      explanationAr: "Bellman-Ford يرخّي كل الحواف |V|−1 مرة ويتفوق فقط بقدرته على التعامل مع الأوزان السالبة وكشف الدورات السالبة في التمرير |V|."
    },

    /* ── Stage 8: Greedy & Huffman Coding ── */
    {
      id: "s8_q1", stage: 8, conceptId: "s8_prefix_free", type: "conceptual", weight: 3,
      promptAr: "في ترميز هوفمان، لماذا لا يوجد أي رمز يشكّل بادئة (Prefix) لرمز آخر؟",
      options: [
        "لأن جميع الرموز توضع حصرياً في الأوراق (Leaves) ولا يُوضع أي رمز في عقدة داخلية.",
        "لأن جميع الأكواد تُكتب بنفس الطول الثابت.",
        "لأن الرموز تُشفّر بترتيب أبجدي عكسي.",
        "لأن الأكواد تُفصل دائماً ببت فاصل ثابت '111'."
      ],
      correctIndex: 0,
      explanationAr: "وضع الرموز في الأوراق فقط يضمن أن أي مسار من الجذر إلى ورقة لا يكون جزءاً من مسار ورقة أخرى (فك فوري فريد بلا غموض)."
    },
    {
      id: "s8_q2", stage: 8, conceptId: "s8_single_sym_and_coin", type: "trace_debug", weight: 4,
      promptAr: "ما النتيجة المتوقعة عند تشغيل جشع الفكة على {1,3,4} للمبلغ 6، وعند بناء هوفمان ساذج على النص 'AAAAA'؟",
      codeLtr: "greedy_coin([1, 3, 4], 6)  # vs Optimal DP\nnaive_huffman(\"AAAAA\")     # while len(heap) > 1: ...",
      options: [
        "الفكة تعيد 3 عملات [4,1,1] بدل 2 [3,3]، وهوفمان الساذج يولّد كوداً فارغاً '' (0 بت) ويفشل فك الضغط.",
        "كلاهما يعطي الحل الأمثل تلقائياً.",
        "الفكة تعيد [3,3]، وهوفمان يعيد '10' للحرف A.",
        "الفكة ترمي ValueError وهوفمان يضغط النص إلى 40 بت."
      ],
      correctIndex: 0,
      explanationAr: "نقص Greedy-Choice Property يكسر أمثلية الفكة، ونقص حارس الرمز الوحيد (codes[ch] = '0') يولّد تياراً فارغاً 0-بت."
    },
    {
      id: "s8_q3", stage: 8, conceptId: "s8_eerie_eyes_huffman_heap", type: "tradeoff", weight: 3,
      promptAr: "في مثال Section 8.pdf (\"Eerie eyes seen near lake.\": 84 بت مقابل 208 بت ASCII)، ماذا يحدث لزمن بناء HUFFMAN(C) إذا أعدت فرز القائمة في كل دورة بدل Binary Min-Heap؟",
      options: [
        "يتدهور من O(n lg n) إلى O(n² lg n) بلا أي ميزة في نسبة الضغط (تبقى 84 بت فقط).",
        "يتحسن إلى O(n) خطياً.",
        "يبقى O(n lg n) لكنه يوفر ذاكرة.",
        "ينقص حجم الملف من 84 بت إلى 42 بت."
      ],
      correctIndex: 0,
      explanationAr: "بنية Binary Min-Heap (heapq) تضمن استخراج الأدنى وإدراج المدموج بوقت O(lg n) بمجموع O(n lg n) (Section 8.pdf p. 69)."
    },

    /* ── Stage 9: MST (Prim & Kruskal + DSU) ── */
    {
      id: "s9_q1", stage: 9, conceptId: "s9_cut_light_safe_and_xy", type: "conceptual", weight: 3,
      promptAr: "ما العلاقة الصحيحة بين Cut Edge وLight Edge وSafe Edge، وفي Algo9 Task 2 (حواف MST البرتقالية 2, 3, 4) ما أقل قيمتين صحيحتين لـ x=w(1,3) وy=w(2,4)؟",
      options: [
        "Cut Edge يفصل حذفها الرسم، Light Edge أرخص حافة تعبر قطعاً (S,V−S) وهي Safe Edge مضمونة في MST؛ وأقل قيمتين هما x = 3 و y = 4.",
        "الثلاثة متطابقة، وأقل قيمتين هما x = 2 و y = 2.",
        "Light Edge أثقل حافة في الدورة، وأقل قيمتين هما x = 7 و y = 7.",
        "Safe Edge هي أي حافة تُغلق دورة، وأقل قيمتين هما x = 4 و y = 3."
      ],
      correctIndex: 0,
      explanationAr: "بموجب نظرية القطع، الحافة الأخف (Light Edge) عبر أي قطع يحترم A هي حافة آمنة (Safe Edge). وفي Task 2 تشترط خاصية الدورة x ≥ 3 وy ≥ 4."
    },
    {
      id: "s9_q2", stage: 9, conceptId: "s9_sec9_erratum_and_visited_bug", type: "trace_debug", weight: 4,
      promptAr: "ما الخطأ في تحليل MST-PRIM في Section 9.pdf الشريحتَين 28–29، وماذا يفعل خطأ مجموعة visited في Kruskal؟",
      codeLtr: "// Sec 9 pp. 28–29 claim: T(n) = V lg V   (ERRATUM!)\n// Kruskal bug: if u not in visited or v not in visited:",
      options: [
        "التحليل الصحيح لـ Binary Min-Heap هو O(E lg V) لأن الحلقة الداخلية تفحص 2|E| حافة مع DECREASE-KEY؛ وخطأ visited يُسقط الجسور (4 حواف بدل 6).",
        "تحليل V lg V صحيح، وخطأ visited يُسرّع Kruskal إلى O(E).",
        "التحليل الصحيح هو O(V³)، وخطأ visited يضيف دورات فقط.",
        "لا يوجد خطأ في الشريحتَين 28–29 أو في استخدام visited."
      ],
      correctIndex: 0,
      explanationAr: "الحلقة الداخلية تمرّ على Σdeg(u)=2|E| مع O(lg V) لكل DECREASE-KEY فتعطي O((V+E) lg V)=O(E lg V). أما visited فترفض جسور دمج المكوّنَين."
    },
    {
      id: "s9_q3", stage: 9, conceptId: "s9_prim_vs_kruskal_tradeoff", type: "tradeoff", weight: 3,
      promptAr: "أي خيار هندسي أنسب عند حساب MST على شبكة ضخمة متناثرة (Sparse) قد تكون منقطعة (Disconnected)؟",
      options: [
        "Kruskal مع DSU (Path Compression + Union by Rank) لإخراج Minimum Spanning Forest بوقت O(E log E)، أو Prim مع فحص صارم للاتصال.",
        "Prim بدون أي فحص لعدد الحواف لتغطية كل المكوّنات تلقائياً.",
        "DSU بدون ضغط مسار أو Rank لتفادي تكلفة إضافية.",
        "توليد كل الأشجار الممكنة C(|E|, |V|−1) واختيار الأرخص."
      ],
      correctIndex: 0,
      explanationAr: "Kruskal + DSU تعالج الرسوم المنقطعة طبيعياً كغابة امتداد صغرى (MSF) وتعمل بفعالية عالية على الشبكات المتناثرة."
    }
  ];

  const TOTAL_WEIGHT = QUESTIONS.reduce((s, q) => s + q.weight, 0);

  function classifyTier(pct) {
    if (pct >= 85) return { key: "mastery", en: "Mastery", ar: "إتقان", desc: "أداء استثنائي! تمكّن راسخ من التحليل النظري وتصحيح الأعطال الواقعية والمفاضلات الهندسية." };
    if (pct >= 70) return { key: "understanding", en: "Understanding", ar: "فهم متين", desc: "فهم جيد جداً لمعظم المراحل؛ راجع المراحل دون 85% في خطة المعالجة أدناه للوصول للإتقان الكامل." };
    if (pct >= 50) return { key: "familiarity", en: "Familiarity", ar: "ألفة", desc: "بداية جيدة، لكن لا تزال هناك فجوات في تتبّع الأعطال أو إثبات التعقيد. استخدم المختبر العملي للمراجعة." };
    return { key: "exposure", en: "Exposure", ar: "تعرّف مبدئي", desc: "تحتاج إلى إعادة بناء الأسس في المراحل ذات النسب المنخفضة مع تشغيل ملفات broken_demo.py يدوياً." };
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderMasteryBarSvg(stageStats) {
    const W = 560;
    const rowH = 29;
    const padTop = 34;
    const H = padTop + 9 * rowH + 18;
    const barX = 148;
    const barMaxW = 335;

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" direction="ltr" role="img" aria-label="9-Stage Mastery Breakdown">`;
    svg += `<text x="16" y="21" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="13" font-weight="800">9-Stage Weighted Mastery Breakdown (%)</text>`;
    svg += `<line x1="${barX + barMaxW * 0.85}" y1="${padTop - 4}" x2="${barX + barMaxW * 0.85}" y2="${H - 12}" stroke="#22c55e" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>`;
    svg += `<text x="${barX + barMaxW * 0.85}" y="${padTop - 8}" text-anchor="middle" fill="#86efac" font-family="ui-monospace,monospace" font-size="8.5">85%</text>`;

    for (let st = 1; st <= 9; st += 1) {
      const info = stageStats[st] || { pct: 0, earned: 0, total: 10 };
      const y = padTop + (st - 1) * rowH;
      const fillW = Math.max(2, Math.round((info.pct / 100) * barMaxW));
      const color = info.pct >= 85 ? "#22c55e" : info.pct >= 70 ? "#2dd4bf" : info.pct >= 50 ? "#f59e0b" : "#f43f5e";

      svg += `<text x="16" y="${y + 15}" fill="#cbd5e1" font-family="ui-monospace,monospace" font-size="10.8" font-weight="700">Stage ${st}: ${STAGE_SHORT_EN[st]}</text>`;
      svg += `<rect x="${barX}" y="${y + 4}" width="${barMaxW}" height="15" rx="4" fill="#17233b"/>`;
      svg += `<rect x="${barX}" y="${y + 4}" width="${fillW}" height="15" rx="4" fill="${color}"/>`;
      svg += `<text x="${barX + barMaxW + 10}" y="${y + 15}" fill="${color}" font-family="ui-monospace,monospace" font-size="11" font-weight="800">${info.pct}%</text>`;
    }
    svg += `</svg>`;
    return svg;
  }

  const STAGE_SHORT_EN = {
    1: "Frequency",
    2: "Loops",
    3: "Asymptotic",
    4: "D&C",
    5: "Master Thm",
    6: "Graphs",
    7: "Shortest P.",
    8: "Greedy/Huf",
    9: "MST"
  };

  function computeGrade(answers) {
    let earnedWeight = 0;
    const stageStats = {};
    const missed = [];

    for (let s = 1; s <= 9; s += 1) {
      stageStats[s] = { earned: 0, total: 0, pct: 0, missedCount: 0 };
    }

    QUESTIONS.forEach((q) => {
      stageStats[q.stage].total += q.weight;
      const picked = answers[q.id];
      const ok = picked === q.correctIndex;
      if (ok) {
        earnedWeight += q.weight;
        stageStats[q.stage].earned += q.weight;
      } else {
        stageStats[q.stage].missedCount += 1;
        missed.push({ ...q, picked: typeof picked === "number" ? picked : null });
      }
    });

    for (let s = 1; s <= 9; s += 1) {
      const st = stageStats[s];
      st.pct = st.total > 0 ? Math.round((st.earned / st.total) * 100) : 0;
    }

    const scorePct = Math.round((earnedWeight / TOTAL_WEIGHT) * 100);
    const tier = classifyTier(scorePct);
    return {
      scorePct,
      earnedWeight,
      totalWeight: TOTAL_WEIGHT,
      correctCount: QUESTIONS.length - missed.length,
      totalCount: QUESTIONS.length,
      tier,
      stageStats,
      missed,
      timestamp: new Date().toISOString()
    };
  }

  function downloadJsonReport(grade, answers) {
    const payload = {
      curriculum: "Design & Analysis of Algorithms (Algo1–Algo9)",
      storageKey: window.LabApp ? window.LabApp.STORAGE_KEY : "daa_curriculum_state_v1",
      generatedAt: new Date().toISOString(),
      weightedScorePct: grade.scorePct,
      tier: `${grade.tier.en} (${grade.tier.ar})`,
      earnedWeight: grade.earnedWeight,
      totalWeight: grade.totalWeight,
      correctQuestions: `${grade.correctCount}/${grade.totalCount}`,
      perStageBreakdown: grade.stageStats,
      weakPointRemediation: grade.missed.map((m) => ({
        questionId: m.id,
        stage: m.stage,
        conceptId: m.conceptId,
        type: m.type,
        targetStageId: STAGE_META[m.stage].id,
        sourceFigure: STAGE_META[m.stage].fig,
        labCommand: STAGE_META[m.stage].lab
      })),
      answers
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "daa_mastery_report.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderExam(container, app) {
    const initState = app.getState();
    let answers = (initState.examAttempt && initState.examAttempt.answers) ? { ...initState.examAttempt.answers } : {};
    let submittedGrade = (initState.examAttempt && initState.examAttempt.grade) ? initState.examAttempt.grade : null;
    let activeFilter = "all";

    container.innerHTML = `
      <div class="ex-root">
        <header class="card hero-card">
          <div class="eyebrow-row">
            <span class="eyebrow-tag" dir="ltr">CAPSTONE FINAL EXAM • ALL 9 STAGES • 27 QUESTIONS</span>
            <span class="eyebrow-tag" dir="ltr" style="color:var(--accent-secondary)">TOTAL WEIGHT: ${TOTAL_WEIGHT} PTS • 4-TIER DIAGNOSTIC</span>
          </div>
          <h1 class="stage-title">الاختبار النهائي الشامل ومقياس الإتقان التشخيصي</h1>
          <p class="stage-lead">
            <strong>27 سؤالاً أصلياً مرجّحاً</strong> (3 أسئلة لكل مرحلة من 1 إلى 9):
            مفاهيمي (<span class="ltr-inline">conceptual • 3pt</span>)، تتبّع وتصحيح أعطال (<span class="ltr-inline">trace_debug • 4pt</span>)، ومفاضلات هندسية (<span class="ltr-inline">tradeoff • 3pt</span>).
            عند التسليم ستحصل على رسم بياني لتوزيع الإتقان عبر المراحل الـ9، وتصنيف أمين ضمن 4 مستويات، وخطة معالجة تلقائية تربطك مباشرةً بكل مرحلة وملف <span class="ltr-inline">broken_demo.py</span>.
          </p>
        </header>

        <!-- Results Dashboard (shown after submit) -->
        <section class="card" id="ex-results-card" hidden></section>

        <!-- Exam Controls & Questions -->
        <section class="card">
          <div class="ex-meta-bar">
            <div class="ex-filter-row" id="ex-filters">
              <button type="button" class="ex-filter-btn is-active" data-ex-filter="all">الكل (27)</button>
              <button type="button" class="ex-filter-btn" data-ex-filter="conceptual">مفاهيمي (9)</button>
              <button type="button" class="ex-filter-btn" data-ex-filter="trace_debug">تتبع وتصحيح (9)</button>
              <button type="button" class="ex-filter-btn" data-ex-filter="tradeoff">مفاضلات (9)</button>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span id="ex-answered-count" class="ltr-inline" style="font-family:var(--font-mono);font-size:0.85rem;font-weight:800;color:var(--accent-primary);">0 / 27</span>
              <button type="button" id="ex-submit-btn" class="btn btn-primary">تصحيح وحساب الإتقان</button>
              <button type="button" id="ex-reset-btn" class="btn btn-secondary btn-compact">إعادة الاختبار</button>
            </div>
          </div>

          <div class="ex-q-list" id="ex-q-list" style="margin-top:16px;"></div>
        </section>
      </div>
    `;

    const resultsCard = container.querySelector("#ex-results-card");
    const qList = container.querySelector("#ex-q-list");
    const answeredEl = container.querySelector("#ex-answered-count");
    const submitBtn = container.querySelector("#ex-submit-btn");
    const resetBtn = container.querySelector("#ex-reset-btn");

    function updateAnsweredCount() {
      const n = QUESTIONS.filter((q) => typeof answers[q.id] === "number").length;
      answeredEl.textContent = `${n} / ${QUESTIONS.length}`;
    }

    function renderResults() {
      if (!submittedGrade) {
        resultsCard.hidden = true;
        return;
      }
      const g = submittedGrade;
      const tier = g.tier;
      resultsCard.hidden = false;

      const remediationHtml = g.missed.length === 0
        ? `<div class="s9-verdict is-ok">✓ إتقان كامل 100%! أجبت عن جميع الأسئلة الـ27 بشكل صحيح.</div>`
        : `<div class="ex-rem-list">
            ${g.missed.map((m) => {
              const sm = STAGE_META[m.stage];
              return `
                <article class="ex-rem-card">
                  <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
                    <strong>${sm.nameAr} — <span class="ltr-inline" style="color:var(--text-muted);font-size:0.8rem;">${m.conceptId}</span></strong>
                    <span class="ex-tag">${m.type} • ${m.weight}pt</span>
                  </div>
                  <p style="margin:0;font-size:0.86rem;">${escapeHtml(m.promptAr)}</p>
                  <p style="margin:0;font-size:0.82rem;color:var(--text-muted);"><strong>الخلاصة:</strong> ${escapeHtml(m.explanationAr)}</p>
                  <div class="ex-rem-actions">
                    <button type="button" class="btn btn-secondary btn-compact" data-jump-stage="${sm.id}">الذهاب إلى ${sm.nameAr}</button>
                    <button type="button" class="btn btn-secondary btn-compact" data-copy-rem="${sm.lab}">نسخ أمر المختبر</button>
                    <span class="ltr-inline" style="font-family:var(--font-mono);font-size:0.74rem;color:var(--accent-secondary);">${sm.fig}</span>
                  </div>
                </article>
              `;
            }).join("")}
          </div>`;

      resultsCard.innerHTML = `
        <span class="eyebrow-tag" dir="ltr">WEIGHTED MASTERY DIAGNOSTIC REPORT</span>
        <h2 class="section-title">نتيجة الاختبار النهائي وخطة المعالجة الذكية</h2>
        <div class="ex-summary-grid">
          <div class="ex-score-box">
            <div class="ex-score-big" style="color:${g.scorePct >= 85 ? "var(--success)" : g.scorePct >= 70 ? "var(--accent-secondary)" : g.scorePct >= 50 ? "var(--warning)" : "var(--danger)"};">${g.scorePct}%</div>
            <span class="ex-tier-badge tier-${tier.key}">${tier.ar} • <span dir="ltr">${tier.en}</span></span>
            <div class="ltr-inline" style="font-family:var(--font-mono);font-size:0.84rem;color:var(--text-muted);">
              ${g.earnedWeight} / ${g.totalWeight} pts • ${g.correctCount} / ${g.totalCount} questions
            </div>
            <p style="margin:4px 0 0;font-size:0.86rem;line-height:1.55;">${tier.desc}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
              <button type="button" id="ex-export-btn" class="btn btn-primary btn-compact">تصدير تقرير الإتقان (JSON)</button>
              <button type="button" id="ex-retake-btn" class="btn btn-secondary btn-compact">إعادة الاختبار</button>
            </div>
          </div>
          <div class="ex-chart-box">
            ${renderMasteryBarSvg(g.stageStats)}
          </div>
        </div>
        <h3 style="margin:18px 0 10px;font-size:1.05rem;">خطة المعالجة التلقائية للثغرات (${g.missed.length} سؤال بحاجة لمراجعة)</h3>
        ${remediationHtml}
      `;

      resultsCard.querySelectorAll("[data-jump-stage]").forEach((btn) => {
        btn.addEventListener("click", () => {
          app.unlockStage(btn.dataset.jumpStage);
          app.navigateTo(btn.dataset.jumpStage);
        });
      });
      resultsCard.querySelectorAll("[data-copy-rem]").forEach((btn) => {
        btn.addEventListener("click", () => app.copyText(btn.dataset.copyRem));
      });
      const expBtn = resultsCard.querySelector("#ex-export-btn");
      if (expBtn) expBtn.addEventListener("click", () => downloadJsonReport(g, answers));
      const retBtn = resultsCard.querySelector("#ex-retake-btn");
      if (retBtn) retBtn.addEventListener("click", resetExam);
    }

    function renderQuestions() {
      const filtered = activeFilter === "all"
        ? QUESTIONS
        : QUESTIONS.filter((q) => q.type === activeFilter);

      qList.innerHTML = filtered.map((q) => {
        const picked = answers[q.id];
        const isGraded = Boolean(submittedGrade);
        const isCorrect = isGraded && picked === q.correctIndex;
        const cardCls = isGraded ? (isCorrect ? " is-correct" : " is-wrong") : "";

        return `
          <article class="ex-q-card${cardCls}" data-ex-qid="${q.id}">
            <div class="ex-q-head">
              <span class="ex-tag">Stage ${q.stage}</span>
              <span class="ex-tag type-${q.type}">${q.type}</span>
              <span class="ex-tag">${q.conceptId}</span>
              <span class="ex-tag weight">${q.weight} pts</span>
            </div>
            <p class="ex-q-prompt">${escapeHtml(q.promptAr)}</p>
            ${q.codeLtr ? `<pre class="code-block"><code>${escapeHtml(q.codeLtr)}</code></pre>` : ""}
            <div style="display:grid;gap:7px;">
              ${q.options.map((opt, idx) => {
                let optCls = "";
                if (isGraded) {
                  if (idx === q.correctIndex) optCls = " is-right-answer";
                  else if (idx === picked && idx !== q.correctIndex) optCls = " is-wrong-choice";
                }
                return `
                  <label class="ex-opt${optCls}">
                    <input type="radio" name="ex_${q.id}" value="${idx}" ${picked === idx ? "checked" : ""} ${isGraded ? "disabled" : ""} />
                    <span>${escapeHtml(opt)}</span>
                  </label>
                `;
              }).join("")}
            </div>
            ${isGraded ? `
              <div class="ex-explain">
                <strong style="color:${isCorrect ? "var(--success)" : "var(--danger)"};">${isCorrect ? "✓ إجابة صحيحة" : "✗ إجابة غير صحيحة"}:</strong>
                ${escapeHtml(q.explanationAr)}
              </div>
            ` : ""}
          </article>
        `;
      }).join("");

      qList.querySelectorAll('input[type="radio"]').forEach((inp) => {
        inp.addEventListener("change", () => {
          const qid = inp.name.replace(/^ex_/, "");
          answers[qid] = Number(inp.value);
          updateAnsweredCount();
          app.updateState({ examAttempt: { answers, grade: null } });
        });
      });
    }

    function submitExam() {
      const answeredCount = QUESTIONS.filter((q) => typeof answers[q.id] === "number").length;
      if (answeredCount < QUESTIONS.length) {
        const proceed = window.confirm(`لقد أجبت عن ${answeredCount} من أصل ${QUESTIONS.length} سؤالاً. هل تريد التسليم الآن (تُحسب الأسئلة الفارغة كخطأ)؟`);
        if (!proceed) return;
      }
      submittedGrade = computeGrade(answers);
      app.updateState({
        examAttempt: { answers, grade: submittedGrade },
        exam: submittedGrade
      });
      app.completeMicroCheck("stage-exam", submittedGrade.scorePct, submittedGrade.scorePct >= 70);
      renderResults();
      renderQuestions();
      resultsCard.scrollIntoView({ behavior: "smooth", block: "start" });
      app.showToast(`تم التصحيح: ${submittedGrade.scorePct}% — ${submittedGrade.tier.ar} (${submittedGrade.tier.en})`);
    }

    function resetExam() {
      answers = {};
      submittedGrade = null;
      app.updateState({ examAttempt: null, exam: null });
      updateAnsweredCount();
      renderResults();
      renderQuestions();
      app.showToast("تمت إعادة تعيين الاختبار النهائي.");
    }

    container.querySelectorAll("[data-ex-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.exFilter;
        container.querySelectorAll("[data-ex-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderQuestions();
      });
    });

    submitBtn.addEventListener("click", submitExam);
    resetBtn.addEventListener("click", resetExam);

    updateAnsweredCount();
    renderResults();
    renderQuestions();
  }

  if (window.LabApp) {
    window.LabApp.registerStage("stage-exam", {
      render: renderExam
    });
  }
})();
