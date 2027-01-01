/* CS301 Capstone Comprehensive Final Exam & Mastery Diagnostic Engine (42 Questions • 14 Stages) */
(function () {
  "use strict";

  const STAGE_META = {
    1: { title: "Intro & Frequency Count", lab: "lab/stage1_freq_count/broken_demo.py" },
    2: { title: "Loops & Insertion Sort", lab: "lab/stage2_loops_insertion/broken_demo.py" },
    3: { title: "Asymptotics & Growth", lab: "lab/stage3_asymptotics/broken_demo.py" },
    4: { title: "D&C & Merge Sort", lab: "lab/stage4_recurrences_mergesort/broken_demo.py" },
    5: { title: "Master Theorem", lab: "lab/stage5_master_theorem/broken_demo.py" },
    6: { title: "Heaps & Priority Queues", lab: "lab/stage6_heaps/broken_demo.py" },
    7: { title: "Quicksort & Partition", lab: "lab/stage7_quicksort/broken_demo.py" },
    8: { title: "Linear-Time Sorts", lab: "lab/stage8_linear_sorts/broken_demo.py" },
    9: { title: "Binary Search Trees", lab: "lab/stage9_bst/broken_demo.py" },
    10: { title: "Dynamic Programming", lab: "lab/stage10_dp/broken_demo.py" },
    11: { title: "Greedy & Huffman", lab: "lab/stage11_greedy_huffman/broken_demo.py" },
    12: { title: "Graphs & BFS/DFS", lab: "lab/stage12_graphs/broken_demo.py" },
    13: { title: "Shortest Paths", lab: "lab/stage13_shortest_paths/broken_demo.py" },
    14: { title: "MST: Prim & Kruskal", lab: "lab/stage14_mst/broken_demo.py" }
  };

  const QUESTIONS = [
    // Stage 1
    { id: "q01", stage: 1, conceptId: "pipeline_feedback", type: "conceptual", weight: 2, promptAr: "في خط أنابيب تطوير الخوارزميات، أي حلقة تغذية راجعة تُستخدم عندما يفشل التحليل الرياضي في تحقيق قيود الأداء؟", options: ["العودة من التحليل إلى التصميم/الاستراتيجية (6 → 2)", "الانتقال مباشرة إلى الترجمة البرمجية", "حذف قيود الذاكرة"], correctIndex: 0, explanationAr: "إذا أثبت التحليل أن التعقيد غير كافٍ نعود لاختيار استراتيجية أو تصميم أفضل قبل كتابة الكود." },
    { id: "q02", stage: 1, conceptId: "freq_count", type: "trace_debug", weight: 2, promptAr: "كم عدد مرّات تنفيذ شرط الحلقة الخارجية في حلقة for (i = 0; i < n; i++)؟", codeLtr: "for i in range(n): body()", options: ["n", "n + 1", "n - 1"], correctIndex: 1, explanationAr: "يُفحص الشرط n مرّات للنجاح ومرة إضافية أخيرة للخروج عند i = n." },
    { id: "q03", stage: 1, conceptId: "apriori_vs_posteriori", type: "tradeoff", weight: 1, promptAr: "ما الميزة الأساسية للتحليل القبلي (A priori) مقارنة بالقياس البعدي (A posteriori)؟", options: ["يعتمد على سرعة المعالج ونظام التشغيل", "مستقل عن العتاد واللغة ويعطي حداً عاماً بدلالة n", "لا يحتاج إلى قراءة الخوارزمية"], correctIndex: 1, explanationAr: "التحليل القبلي يقيس دالة النمو بدلالة n بعيداً عن فروقات الأجهزة." },

    // Stage 2
    { id: "q04", stage: 2, conceptId: "sqrt_loop", type: "trace_debug", weight: 2, promptAr: "ما التعقيد الزمني للحلقة التالية؟", codeLtr: "s = 0; i = 1\nwhile s < n: s += i; i += 1", options: ["O(log n)", "O(sqrt(n))", "O(n)"], correctIndex: 1, explanationAr: "المجموع k(k+1)/2 ≈ n ومنه k = Θ(sqrt(n))." },
    { id: "q05", stage: 2, conceptId: "insertion_invariant", type: "conceptual", weight: 2, promptAr: "في Insertion Sort، ماذا يضمن Loop Invariant في بداية التكرار j؟", options: ["المصفوفة الفرعية A[1..j-1] مرتبة من عناصرها الأصلية", "المصفوفة كاملة مرتبة", "أكبر عنصر موجود عند A[1]"], correctIndex: 0, explanationAr: "الحفاظ على ترتيب البادئة A[1..j-1] في التهيئة والصيانة والإنهاء يثبت الصحة." },
    { id: "q06", stage: 2, conceptId: "insertion_best_worst", type: "tradeoff", weight: 1, promptAr: "متى يصل Insertion Sort إلى أفضل حالة O(n)؟", options: ["عندما تكون البيانات معكوسة الترتيب", "عندما تكون البيانات مرتبة مسبقاً أو شبه مرتبة", "عندما تكون جميع العناصر عشوائية"], correctIndex: 1, explanationAr: "الشرط الداخلي يفشل فوراً لكل عنصر فيبقى المجموع خطياً." },

    // Stage 3
    { id: "q07", stage: 3, conceptId: "no_trichotomy", type: "conceptual", weight: 2, promptAr: "لماذا لا ينطبق قانون التثليث (Trichotomy) على الرموز التقاربية بين أي دالتين f(n) و g(n)؟", options: ["لوجود دوال متذبذبة غير قابلة للمقارنة مثل n و n^(1+sin n)", "لأن O تساوي Ω دائماً", "لأن اللوغاريتم غير معرّف"], correctIndex: 0, explanationAr: "بعض الدوال لا تحقق أياً من f=O(g) أو f=Ω(g) معاً بسبب التذبذب." },
    { id: "q08", stage: 3, conceptId: "exp_separation", type: "trace_debug", weight: 2, promptAr: "أي العبارتين صحيحتان رياضياً؟", codeLtr: "Compare 2^(n+1) vs 2^(2n) against O(2^n)", options: ["كلاهما O(2^n)", "2^(n+1) = O(2^n) بينما 2^(2n) ≠ O(2^n)", "كلاهما Θ(2^n)"], correctIndex: 1, explanationAr: "2^(n+1) = 2·2^n، أما 2^(2n) = (2^n)² فتفوق أي ثابت مضروب في 2^n." },
    { id: "q09", stage: 3, conceptId: "stirling", type: "tradeoff", weight: 1, promptAr: "ما الحد التقاربي لـ log(n!) حسب تقريب Stirling؟", options: ["Θ(n)", "Θ(n log n)", "Θ(n²)"], correctIndex: 1, explanationAr: "نحتاج على الأقل log(n!) = Θ(n log n) مقارنة لفرز المقارنات." },

    // Stage 4
    { id: "q10", stage: 4, conceptId: "merge_sentinels", type: "trace_debug", weight: 2, promptAr: "ماذا يحدث إذا حُذِفت حراس اللانهاية ∞ من إجراء MERGE دون إضافة فحص حدود المصفوفة؟", codeLtr: "if L[i] <= R[j]: A[k] = L[i]; i += 1", options: ["تتحسن السرعة", "يحدث IndexError / تجاوز حدود المصفوفة عند نفاد أحد النصفين", "تبقى النتيجة صحيحة"], correctIndex: 1, explanationAr: "إما استخدام sentinels أو فحص صريح i < len(L) و j < len(R)." },
    { id: "q11", stage: 4, conceptId: "dec_rec", type: "trace_debug", weight: 2, promptAr: "ما حل العلاقة T(n) = 2T(n−1) + 1؟", options: ["Θ(n)", "Θ(n log n)", "Θ(2^n)"], correctIndex: 2, explanationAr: "كل خطوة تضاعف عدد الاستدعاءات فينتج 2^n − 1." },
    { id: "q12", stage: 4, conceptId: "mergesort_space", type: "tradeoff", weight: 1, promptAr: "ما المقايضة الأساسية لخوارزمية Merge Sort؟", options: ["O(n log n) أسوأ حالة مقابل O(n) ذاكرة إضافية", "O(1) ذاكرة مقابل O(n²) أسوأ حالة", "غير مستقرة (Unstable)"], correctIndex: 0, explanationAr: "تضمن الاستقرار و O(n log n) لكنها تحتاج مساحة مساعدة خطية." },

    // Stage 5
    { id: "q13", stage: 5, conceptId: "extended_master", type: "trace_debug", weight: 2, promptAr: "ما حل T(n) = 2T(n/2) + n log n؟", options: ["Θ(n log n)", "Θ(n log² n)", "Θ(n²)"], correctIndex: 1, explanationAr: "حالة Extended Master Case 2 عند p = 1 تعطي Θ(n^(log_b a) log^(p+1) n)." },
    { id: "q14", stage: 5, conceptId: "invalid_b", type: "conceptual", weight: 2, promptAr: "لماذا تفشل نظرية ماستر على T(n) = 2T(n/1) + n؟", options: ["لأن الشرط b > 1 مُنتهك (المسألة لا تصغر)", "لأن a يجب أن يكون 1", "لأن f(n) خطية"], correctIndex: 0, explanationAr: "عند b = 1 لا تتقلص المسألة فيؤدي ذلك إلى عودة لا نهائية." },
    { id: "q15", stage: 5, conceptId: "shifted_rec", type: "tradeoff", weight: 1, promptAr: "لحل علاقة مزاحة مثل T(n) = 2T(n/2 + 17) + n (CLRS 4.3-6) بأمان، نستخدم:", options: ["تطبيق ماستر مباشرة دون تحقق", "طريقة التعويض (Substitution) مع فرض حد مناسب مثل c(n − d) log(n − d)", "إهمال الثابت 17 نهائياً بلا إثبات"], correctIndex: 1, explanationAr: "الثابت +17 يزاح بحركة جبرية في التعويض لضمان استقرار الإثبات الاستقرائي." },

    // Stage 6
    { id: "q16", stage: 6, conceptId: "build_max_heap", type: "conceptual", weight: 2, promptAr: "ما التعقيد الزمني الدقيق لبناء كومة BUILD-MAX-HEAP(A)؟", options: ["O(n log n)", "O(n)", "O(log n)"], correctIndex: 1, explanationAr: "أغلب العقد قريبة من الأوراق فارتفاعها صغير، ومجموع Σ(n/2^(h+1))·O(h) خطي." },
    { id: "q17", stage: 6, conceptId: "max_heapify", type: "trace_debug", weight: 2, promptAr: "ما الشرط المسبق اللازم لصحة MAX-HEAPIFY(A, i)؟", options: ["الشجرتان الفرعيتان LEFT(i) و RIGHT(i) هما Max-Heaps بالفعل", "المصفوفة مرتبة تصاعدياً", "i ورقة دائماً"], correctIndex: 0, explanationAr: "تصحح انتهاكاً وحيداً عند الجذر i فقط بافتراض صحة أبنائه." },
    { id: "q18", stage: 6, conceptId: "pq_increase_key", type: "tradeoff", weight: 1, promptAr: "في طابور الأولوية المبني على Max-Heap، ما تعقيد HEAP-INCREASE-KEY؟", options: ["O(1)", "O(log n)", "O(n)"], correctIndex: 1, explanationAr: "قد يصعد العنصر المحدّث على طول مسار حتى الجذر بطول O(log n)." },

    // Stage 7
    { id: "q19", stage: 7, conceptId: "qs_9to1", type: "conceptual", weight: 2, promptAr: "إذا قسّم Quicksort المصفوفة بنسبة ثابتة 9:1 في كل مستوى، فما التعقيد الزمني؟", options: ["O(n²)", "O(n log n)", "O(n)"], correctIndex: 1, explanationAr: "أطول فرع log_(10/9)(n) وأقصر فرع log_10(n)، والعمل في كل مستوى O(n)." },
    { id: "q20", stage: 7, conceptId: "all_equal_trap", type: "trace_debug", weight: 2, promptAr: "ماذا يحدث لـ Lomuto Quicksort القياسي عند تمرير مصفوفة جميع عناصرها متساوية [7,7,...,7]؟", codeLtr: "if A[j] <= pivot: i += 1; swap(A[i], A[j])", options: ["O(n)", "O(n log n)", "يتدهور إلى O(n²) بسبب تقسيم (n−1):0"], correctIndex: 2, explanationAr: "استخدام 3-Way Dutch Flag Partition يعالج التكرارات في O(n)." },
    { id: "q21", stage: 7, conceptId: "randomized_qs", type: "tradeoff", weight: 1, promptAr: "ما فائدة اختيار المحور عشوائياً في Randomized Quicksort؟", options: ["يضمن O(n log n) في أسوأ حالة حتمياً", "يمنع المهاجم من هندسة مدخل أسوأ حالة ويعطي توقع O(n log n)", "يجعل الخوارزمية مستقرة"], correctIndex: 1, explanationAr: "لا يلغي أسوأ حالة نظرياً لكنه يجعل احتمالها متناهياً في الصغر." },

    // Stage 8
    { id: "q22", stage: 8, conceptId: "decision_tree", type: "conceptual", weight: 2, promptAr: "لماذا الحد الأدنى لفرز المقارنات هو Ω(n log n)؟", options: ["لأن شجرة القرار تحتاج على الأقل n! ورقة وارتفاع ≥ log₂(n!)", "بسبب حدود ذاكرة المعالج", "لأن Python بطيئة"], correctIndex: 0, explanationAr: "كل تبديلة ممكنة للمدخل يجب أن تظهر كورقة مستقلة في شجرة القرار الثنائية." },
    { id: "q23", stage: 8, conceptId: "counting_stability", type: "trace_debug", weight: 2, promptAr: "لماذا نمر على مصفوفة الإدخال A من اليمين إلى اليسار (n-1 down to 0) عند بناء المخرج في Counting Sort؟", codeLtr: "for j in range(len(A) - 1, -1, -1): B[C[A[j]] - 1] = A[j]", options: ["لتوفير الذاكرة", "للحفاظ على الاستقرار (Stability) الضروري لـ Radix Sort", "لأن الترتيب العكسي أسرع دائماً"], correctIndex: 1, explanationAr: "بدون الاستقرار في Counting Sort تفشل خطوات Radix Sort متعددة الخانات." },
    { id: "q24", stage: 8, conceptId: "bucket_tradeoff", type: "tradeoff", weight: 1, promptAr: "متى يفقد Bucket Sort تعقيده المتوقع O(n)؟", options: ["عندما تتجمع معظم العناصر داخل سلة واحدة", "عندما تكون البيانات منتظمة التوزيع في [0, 1)", "عندما نستخدم Insertion Sort داخل السلال"], correctIndex: 0, explanationAr: "التكتل الشديد في سلة واحدة يحول الكلفة إلى أسوأ حالة لخوارزمية فرز السلة." },

    // Stage 9
    { id: "q25", stage: 9, conceptId: "bst_reconstruct", type: "conceptual", weight: 2, promptAr: "أي زوج من المسارات يعيد بناء شجرة BST أو شجرة ثنائية بشكل فريد؟", options: ["Preorder + Postorder دائماً", "Inorder مع Preorder (أو Postorder)", "Level-order فقط"], correctIndex: 1, explanationAr: "يميز Inorder الشجرتين اليسرى واليمنى حول الجذر المستخرج من Pre/Post." },
    { id: "q26", stage: 9, conceptId: "bst_delete_case3", type: "trace_debug", weight: 2, promptAr: "في Case 3 لحذف عقدة z من BST تمتلك طفلين، بمَ تُستبدل؟", options: ["بأصغر عقدة في الشجرة اليسرى", "باللاحق (Successor) أو السابق (Predecessor) لـ z", "بحذف الشجرة الفرعية اليمنى"], correctIndex: 1, explanationAr: "اللاحق هو أصغر مفتاح في الشجرة اليمنى، ما يحافظ على خاصية الترتيب المتناظر." },
    { id: "q27", stage: 9, conceptId: "bst_skew", type: "tradeoff", weight: 1, promptAr: "ما ارتفاع شجرة BST غير متوازنة إذا أُدرجت مفاتيح مرتبة تصاعدياً؟", options: ["O(log n)", "O(n)", "O(1)"], correctIndex: 1, explanationAr: "تتحول إلى قائمة مترابطة خطية فيتدهور البحث والإدراج إلى O(n)." },

    // Stage 10
    { id: "q28", stage: 10, conceptId: "dp_conditions", type: "conceptual", weight: 2, promptAr: "ما الخاصيتان الأساسيتان لتطبيق البرمجة الديناميكية (DP)؟", options: ["المسائل الفرعية المتداخلة والبنية الفرعية المثلى", "الاختيار الجشع والدورات السالبة", "توزيع منتظم وذاكرة ثابتة"], correctIndex: 0, explanationAr: "تداخل المسائل يبرر الحفظ (Memoization/Table)، والبنية المثلى تضمن الصحة." },
    { id: "q29", stage: 10, conceptId: "dp_vs_greedy_nyla", type: "trace_debug", weight: 2, promptAr: "في مسألة أقصر مسار NY → LA متعددة المراحل، لماذا قد يفشل الاختيار الجشع المحلي في المرحلة 2؟", options: ["لأن أرخص خطوة محلية قد تقود لاحقاً إلى حواف باهظة جداً", "لأن الرسم يحتوي على دورات", "لأن DP لا يجمع الأوزان"], correctIndex: 0, explanationAr: "DP يقيم التكلفة التراكمية من النهاية للبداية لضمان المثالية العالمية." },
    { id: "q30", stage: 10, conceptId: "dp_mem_tradeoff", type: "tradeoff", weight: 1, promptAr: "ما الفرق العملي بين Top-Down Memoization و Bottom-Up Tabulation؟", options: ["Top-Down يحل ما يلزم فقط لكنه قد يصطدم بحد عمق المكدس RecursionError", "Bottom-Up أبطأ دائماً", "لا يمكن حساب نفس الحل بهما"], correctIndex: 0, explanationAr: "Tabulation يتجنب عبء الاستدعاء العودي ويسهّل ضغط الذاكرة." },

    // Stage 11
    { id: "q31", stage: 11, conceptId: "activity_exchange", type: "conceptual", weight: 2, promptAr: "في مسألة اختيار الأنشطة (Activity Selection)، ما معيار الاختيار الجشع الصحيح؟", options: ["أقصر مدة نشاط", "أبكر وقت انتهاء (Earliest Finish Time)", "أبكر وقت بدء"], correctIndex: 1, explanationAr: "البدء بالنشاط الذي ينتهي أولاً يترك أكبر مساحة زمنية متبقية للأنشطة التالية." },
    { id: "q32", stage: 11, conceptId: "huffman_prefix", type: "trace_debug", weight: 2, promptAr: "لماذا تكون شفرات Huffman قابلة للفك بدون فاصل (Prefix-Free)؟", codeLtr: "Sample: 'Eerie eyes'", options: ["لأن الرموز تمثّل أوراق الشجرة فقط ولا يوجد رمز بادئة لآخر", "لأن جميع الشفرات بنفس الطول", "لأنها لا تستخدم الصفر"], correctIndex: 0, explanationAr: "وضع الرموز في الأوراق فقط يمنع تداخل بادئات الشفرات." },
    { id: "q33", stage: 11, conceptId: "greedy_failure", type: "tradeoff", weight: 1, promptAr: "متى يفشل النهج الجشع في مسألة Coin Change؟", options: ["في الأنظمة غير القانونية مثل {1, 3, 4} للمبلغ 6", "في جميع العملات الحقيقية دائماً", "عندما يكون المبلغ 1"], correctIndex: 0, explanationAr: "الجشع يعطي 4+1+1 (3 عملات) بينما الأمثل هو 3+3 (عملتان)." },

    // Stage 12
    { id: "q34", stage: 12, conceptId: "graph_rep", type: "tradeoff", weight: 2, promptAr: "متى يُفضّل Adjacency List على Adjacency Matrix؟", options: ["في الرسوم المتفرقة (Sparse) حيث |E| ≪ |V|² لتوفير الذاكرة", "عندما نحتاج فحص وجود حافة O(1) على رسم كثيف", "في الأشجار فقط"], correctIndex: 0, explanationAr: "تستهلك القائمة O(V+E) بدلاً من O(V²)." },
    { id: "q35", stage: 12, conceptId: "push_dfs_bug", type: "trace_debug", weight: 2, promptAr: "ما الخطأ في وسم العقدة visited عند الدفع إلى المكدس (push-DFS) بدلاً من السحب (pop-DFS)؟", options: ["يغيّر ترتيب الاستكشاف وقد يفسد بنية العمق الحقيقي لبعض المهام", "يحوّل DFS إلى Bellman-Ford", "يسبب قسمة على صفر"], correctIndex: 0, explanationAr: "يجب احترام دلالات المكدس وآخر عقدة دُفعت عند محاكاة DFS التكراري." },
    { id: "q36", stage: 12, conceptId: "bfs_visited", type: "conceptual", weight: 1, promptAr: "ماذا يحدث في BFS/DFS إذا نُسيت مجموعة visited على رسم به دورة؟", options: ["حلقة لا نهائية أو استنفاد الذاكرة", "يكتشف MST تلقائياً", "يتوقف بعد خطوتين"], correctIndex: 0, explanationAr: "تمنع visited إعادة زيارة نفس العقدة عبر الدورات." },

    // Stage 13
    { id: "q37", stage: 13, conceptId: "weighted_bfs_trap", type: "conceptual", weight: 2, promptAr: "لماذا يفشل BFS المباشر في إيجاد أقصر مسار على رسم موزون بأوزان موجبة مختلفة؟", options: ["لأنه يحسب أقل عدد حواف (hops) لا أقل مجموع أوزان", "لأنه لا يدعم الرسوم الموجّهة", "لأنه يتطلب أوزاناً سالبة"], correctIndex: 0, explanationAr: "قد يملك مسار ذو حافتين وزناً أكبر من مسار ذي ثلاث حواف خفيفة." },
    { id: "q38", stage: 13, conceptId: "dijkstra_neg_edge", type: "trace_debug", weight: 2, promptAr: "لماذا تفشل خوارزمية Dijkstra عند وجود حواف سالبة؟", options: ["لأنها تثبّت المسافة d[u] فور سحب u من الهيب مفترضةً عدم وجود طريق أقصر لاحقاً", "لأن الهيب لا يخزن أرقاماً سالبة", "لأن تعقيدها يصبح O(1)"], correctIndex: 0, explanationAr: "الحافة السالبة قد تخفّض مسافة عقدة سبق تثبيتها نهائياً." },
    { id: "q39", stage: 13, conceptId: "bellman_ford_inv", type: "tradeoff", weight: 1, promptAr: "ماذا يعني نجاح استرخاء إضافي لحافة في الدورة |V| من خوارزمية Bellman-Ford؟", options: ["وجود دورة سالبة الوزن قابلة للوصول من المصدر", "أن الرسم شجرة", "أن Dijkstra أسرع هنا"], correctIndex: 0, explanationAr: "أقصر مسار بسيط يحتوي على |V|−1 حافة على الأكثر." },

    // Stage 14
    { id: "q40", stage: 14, conceptId: "prim_erratum", type: "conceptual", weight: 2, promptAr: "ما التعقيد الزمني الصحيح لـ MST-PRIM باستخدام Binary Min-Heap (تصحيحاً لـ Section 9 Slides 28–29)؟", options: ["O(V lg V)", "O((V + E) lg V) = O(E lg V)", "O(V³)"], correctIndex: 1, explanationAr: "تُفحص 2|E| حافة مع احتمال |E| عملية DECREASE-KEY بتكلفة O(lg V)." },
    { id: "q41", stage: 14, conceptId: "kruskal_visited_bug", type: "trace_debug", weight: 2, promptAr: "ماذا يفعل استبدال DSU بمجموعة visited في Kruskal؟", codeLtr: "if u not in visited or v not in visited: ...", options: ["يحافظ على الصحة ويسرّع التنفيذ", "يسقط حواف الجسر بين مكوّنين تمّت زيارة طرفيهما فينتج رسماً غير متصل", "يكتشف الدورات السالبة"], correctIndex: 1, explanationAr: "يجب استخدام FIND-SET و UNION لمعرفة إن كان الطرفان في نفس المكوّن." },
    { id: "q42", stage: 14, conceptId: "cut_safe_edge", type: "tradeoff", weight: 1, promptAr: "متى تكون الحافة الخفيفة العابرة لقطع (S, V−S) آمنة للإضافة إلى مجموعة A من MST؟", options: ["عندما يحترم القطع A (لا توجد حافة في A تعبر القطع)", "فقط إذا كان وزنها 1", "فقط في الرسوم غير المتصلة"], correctIndex: 0, explanationAr: "هذه هي مبرهنة Cut Property التي تستند إليها خوارزميتا Prim و Kruskal." }
  ];

  function classifyTier(score) {
    if (score >= 85) return { key: "mastery", ar: "إتقان متقدم", en: "Mastery", color: "#059669" };
    if (score >= 70) return { key: "understanding", ar: "فهم راسخ", en: "Understanding", color: "#0284c7" };
    if (score >= 50) return { key: "familiarity", ar: "إلمام أولي", en: "Familiarity", color: "#d97706" };
    return { key: "exposure", ar: "تعرّف مبدئي", en: "Exposure", color: "#dc2626" };
  }

  function injectStyles() {
    if (document.getElementById("exam-styles")) return;
    const style = document.createElement("style");
    style.id = "exam-styles";
    style.textContent = `
      .ex-toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 12px 0; }
      .ex-q-card { border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; margin-bottom: 12px; background: var(--bg-card); }
      .ex-q-card.is-missed { border-color: #fca5a5; background: var(--danger-soft); }
      .ex-q-card.is-ok { border-color: #6ee7b7; background: var(--accent-emerald-soft); }
      .ex-q-head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; font-size: 0.84rem; }
      .ex-opt { display: flex; gap: 8px; align-items: flex-start; padding: 7px 10px; border-radius: 8px; border: 1px solid var(--border-subtle); margin-top: 6px; background: var(--bg-page); cursor: pointer; }
      .ex-summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 14px; }
      .ex-kpi { padding: 14px; border-radius: 10px; border: 1px solid var(--border-subtle); background: var(--bg-card); text-align: center; }
      .ex-kpi strong { display: block; font-size: 1.5rem; }
      .ex-chart { background: #0f172a; border-radius: 10px; padding: 12px; overflow-x: auto; }
      .ex-chart svg { width: 100%; min-width: 640px; height: auto; display: block; }
      .ex-rem-item { border: 1px solid var(--border-subtle); border-inline-start: 4px solid var(--danger-red); border-radius: 8px; padding: 10px 12px; margin-top: 8px; background: var(--bg-card); }
    `;
    document.head.appendChild(style);
  }

  function renderSvgBarChart(perStage) {
    const W = 760, H = 220, padL = 36, padB = 38, padT = 20, bw = 38, gap = 12;
    const bars = [];
    for (let s = 1; s <= 14; s += 1) {
      const pct = perStage[String(s)] ? perStage[String(s)].pct : 0;
      const barH = Math.round((pct / 100) * (H - padB - padT));
      const x = padL + (s - 1) * (bw + gap);
      const y = H - padB - barH;
      const fill = pct >= 85 ? "#10b981" : pct >= 70 ? "#38bdf8" : pct >= 50 ? "#f59e0b" : "#ef4444";
      bars.push(`
        <rect x="${x}" y="${y}" width="${bw}" height="${Math.max(2, barH)}" rx="4" fill="${fill}" />
        <text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" fill="#e2e8f0" font-size="9" font-family="ui-monospace, monospace">${pct}%</text>
        <text x="${x + bw / 2}" y="${H - 18}" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">S${s}</text>
      `);
    }
    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="14-Stage Mastery Diagnostic Bar Chart">
        <line x1="${padL - 4}" y1="${H - padB}" x2="${W - 10}" y2="${H - padB}" stroke="#475569" stroke-width="1" />
        <line x1="${padL - 4}" y1="${padT + Math.round((1 - 0.85) * (H - padB - padT))}" x2="${W - 10}" y2="${padT + Math.round((1 - 0.85) * (H - padB - padT))}" stroke="#10b981" stroke-dasharray="4 4" stroke-opacity="0.5" />
        <text x="6" y="${padT + 26}" fill="#10b981" font-size="9" font-family="ui-monospace, monospace">85%</text>
        ${bars.join("")}
      </svg>
    `;
  }

  function mount(container) {
    injectStyles();
    let answers = {};
    let submitted = false;
    let stageFilter = "all";
    let missedOnly = false;

    container.innerHTML = `
      <div class="stage-hero card">
        <span class="eyebrow" dir="ltr">CAPSTONE FINAL EXAM • ALL 14 STAGES • 42 WEIGHTED QUESTIONS</span>
        <h2 class="stage-title">الاختبار النهائي الشامل وتشخيص الإتقان (<span dir="ltr" class="inline-ltr">CS301</span>)</h2>
        <p class="section-sub">42 سؤالاً أصلياً موزوناً (3 أسئلة لكل مرحلة من المراحل 1 إلى 14) مع مخطط تشخيصي SVG وتصنيف صريح من 4 مستويات وخطة معالجة تلقائية لنقاط الضعف.</p>
      </div>

      <section id="ex-results" class="card" hidden></section>

      <section class="card">
        <div class="ex-toolbar">
          <label for="ex-stage-filter"><strong>تصفية المرحلة:</strong></label>
          <select id="ex-stage-filter" class="s14-select" style="padding:7px 10px;border:1px solid var(--border-subtle);border-radius:8px;">
            <option value="all">جميع المراحل (42)</option>
            ${Array.from({ length: 14 }, (_, i) => `<option value="${i + 1}">Stage ${i + 1}: ${STAGE_META[i + 1].title}</option>`).join("")}
          </select>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input type="checkbox" id="ex-missed-only" /> الأخطاء فقط
          </label>
          <button type="button" class="btn btn-primary" id="ex-submit">تسليم الاختبار وحساب الإتقان</button>
          <button type="button" class="btn btn-secondary" id="ex-retake">إعادة الاختبار</button>
          <button type="button" class="btn btn-secondary" id="ex-export">Export Mastery Report (JSON)</button>
        </div>
        <div id="ex-list"></div>
      </section>
    `;

    const listEl = container.querySelector("#ex-list");
    const resultsEl = container.querySelector("#ex-results");

    function renderQuestions() {
      const visible = QUESTIONS.filter((q) => {
        if (stageFilter !== "all" && q.stage !== Number(stageFilter)) return false;
        if (submitted && missedOnly && answers[q.id] === q.correctIndex) return false;
        return true;
      });
      if (!visible.length) {
        listEl.innerHTML = `<p class="section-sub">لا توجد أسئلة مطابقة للتصفية الحالية.</p>`;
        return;
      }
      listEl.innerHTML = visible.map((q) => {
        const picked = answers[q.id];
        const ok = submitted && picked === q.correctIndex;
        const missed = submitted && picked !== q.correctIndex;
        const cls = ok ? "is-ok" : missed ? "is-missed" : "";
        return `
          <article class="ex-q-card ${cls}" data-qid="${q.id}">
            <div class="ex-q-head">
              <span class="chip chip-emerald inline-ltr" dir="ltr">${q.id.toUpperCase()} • S${q.stage} • ${q.type} • w=${q.weight}</span>
              <span dir="ltr" class="inline-ltr" style="color:var(--text-muted);">${q.conceptId}</span>
            </div>
            <p style="margin:6px 0;font-weight:700;">${q.promptAr}</p>
            ${q.codeLtr ? `<pre class="code-block" dir="ltr">${q.codeLtr}</pre>` : ""}
            <div>
              ${q.options.map((opt, idx) => `
                <label class="ex-opt">
                  <input type="radio" name="ex_${q.id}" value="${idx}" ${picked === idx ? "checked" : ""} ${submitted ? "disabled" : ""} />
                  <span>${opt}</span>
                </label>
              `).join("")}
            </div>
            ${submitted ? `<p style="margin:8px 0 0;font-size:0.9rem;"><strong>${ok ? "✓ صحيح:" : "✕ مراجعة:"}</strong> ${q.explanationAr}</p>` : ""}
          </article>
        `;
      }).join("");

      listEl.querySelectorAll('input[type="radio"]').forEach((inp) => {
        inp.addEventListener("change", () => {
          const qid = inp.name.replace("ex_", "");
          answers[qid] = Number(inp.value);
        });
      });
    }

    function computeReport() {
      let totalW = 0;
      let earnedW = 0;
      const perStage = {};
      const missed = [];
      for (let s = 1; s <= 14; s += 1) perStage[String(s)] = { earned: 0, total: 0, pct: 0, missedCount: 0 };

      QUESTIONS.forEach((q) => {
        totalW += q.weight;
        perStage[String(q.stage)].total += q.weight;
        if (answers[q.id] === q.correctIndex) {
          earnedW += q.weight;
          perStage[String(q.stage)].earned += q.weight;
        } else {
          perStage[String(q.stage)].missedCount += 1;
          missed.push(q);
        }
      });
      Object.values(perStage).forEach((st) => {
        st.pct = st.total ? Math.round((st.earned / st.total) * 100) : 0;
      });
      const score = totalW ? Math.round((earnedW / totalW) * 100) : 0;
      return { score, tier: classifyTier(score), perStage, missed, generatedAt: new Date().toISOString() };
    }

    function renderResults(report) {
      resultsEl.hidden = false;
      const remHtml = report.missed.length
        ? report.missed.map((q) => `
            <div class="ex-rem-item">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
                <strong>${q.id.toUpperCase()} • Stage ${q.stage} (${STAGE_META[q.stage].title})</strong>
                <button type="button" class="btn btn-secondary" data-jump="${q.stage}" style="padding:4px 10px;">انتقل إلى Stage ${q.stage}</button>
              </div>
              <div style="font-size:0.88rem;margin-top:4px;">${q.explanationAr}</div>
              <code dir="ltr" class="inline-ltr" style="font-size:0.8rem;color:var(--text-muted);display:block;margin-top:4px;">python3 ${STAGE_META[q.stage].lab}</code>
            </div>
          `).join("")
        : `<p class="section-sub">ممتاز! لم تفوّت أي سؤال عبر المراحل الأربع عشرة.</p>`;

      resultsEl.innerHTML = `
        <h3 class="section-title">نتيجة التشخيص الشامل (Weighted Mastery Diagnostic)</h3>
        <div class="ex-summary">
          <div class="ex-kpi"><span>Weighted Score</span><strong class="tabular-nums" dir="ltr">${report.score}%</strong></div>
          <div class="ex-kpi"><span>Mastery Tier</span><strong style="color:${report.tier.color};">${report.tier.ar}</strong><span dir="ltr">${report.tier.en}</span></div>
          <div class="ex-kpi"><span>Answered Correctly</span><strong class="tabular-nums" dir="ltr">${QUESTIONS.length - report.missed.length} / ${QUESTIONS.length}</strong></div>
        </div>
        <div class="ex-chart">${renderSvgBarChart(report.perStage)}</div>
        <h4 style="margin:16px 0 6px;">خطة معالجة نقاط الضعف التلقائية (${report.missed.length})</h4>
        <div>${remHtml}</div>
      `;

      resultsEl.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.LabApp.navigateTo(Number(btn.getAttribute("data-jump")));
        });
      });
    }

    container.querySelector("#ex-stage-filter").addEventListener("change", (e) => {
      stageFilter = e.target.value;
      renderQuestions();
    });
    container.querySelector("#ex-missed-only").addEventListener("change", (e) => {
      missedOnly = e.target.checked;
      renderQuestions();
    });
    container.querySelector("#ex-submit").addEventListener("click", () => {
      submitted = true;
      const report = computeReport();
      const state = window.LabApp.getState();
      state.exam = {
        completed: true,
        score: report.score,
        tier: report.tier.en,
        perStage: report.perStage,
        missedIds: report.missed.map((q) => q.id),
        completedAt: report.generatedAt
      };
      window.LabApp.saveState(state);
      renderResults(report);
      renderQuestions();
    });
    container.querySelector("#ex-retake").addEventListener("click", () => {
      answers = {};
      submitted = false;
      missedOnly = false;
      container.querySelector("#ex-missed-only").checked = false;
      resultsEl.hidden = true;
      renderQuestions();
    });
    container.querySelector("#ex-export").addEventListener("click", () => {
      const report = submitted ? computeReport() : { note: "Unsubmitted draft", answers, generatedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cs301_mastery_report.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    // Hydrate saved exam state if previously completed
    const saved = window.LabApp.getState().exam;
    if (saved && saved.completed && saved.perStage && Object.keys(saved.perStage).length) {
      renderResults({
        score: saved.score,
        tier: classifyTier(saved.score),
        perStage: saved.perStage,
        missed: QUESTIONS.filter((q) => (saved.missedIds || []).includes(q.id))
      });
    }

    renderQuestions();
  }

  window.LabApp.registerStage("exam", { mount });
})();
