ROLE: You are a Senior Technical Examiner, Systems Benchmark Designer, and Academic Assessment Architect.
TASK: Generate a 2-prompt Assessment & Mastery Chain that plugs directly into the interactive web app and `lab/` built by Meta-Prompt #1, testing the learner through BOTH (A) a rigorous Final Exam Engine in the browser grounded heavily in **Sanfoundry** MCQ question banks for this topic, AND (B) a BRAND-NEW unseen broken-code challenge in the real runtime environment that the learner must fix and verify with an automated test suite.

=== USER_INPUT ===
TOPIC: [نفس اسم الموضوع]
STATE_CONTRACT_FROM_BUILD: [الصق هنا الـ STATE_CONTRACT وقائمة الـ conceptIds الناتجة من آخر برومبت في Meta-Prompt #1]
RUNTIME_STACK: [مثال: Docker + PostgreSQL 16 + Python 3]
SANFOUNDRY_URLS_OR_SEARCH_QUERIES: [الصق روابط صفحات Sanfoundry مباشرة، أو اكتب: "Search site:sanfoundry.com for TOPIC MCQs and fetch the top 2-3 matching pages"]
SOURCE_URLS_FOR_REMEDIATION: [الصق روابط المصادر الأساسية لربط خطة علاج نقاط الضعف بها]
==================

STRICT RULES:
1. SANFOUNDRY-FIRST MCQ SOURCING:
   - The generated Assessment Prompt 1 MUST explicitly instruct the executing agent to fetch the pages listed in `SANFOUNDRY_URLS_OR_SEARCH_QUERIES` (or search `site:sanfoundry.com` for the exact `TOPIC` and subtopics) BEFORE generating the exam.
   - Pull and adapt at least **10-12 rigorous MCQs directly sourced/modeled from Sanfoundry's topic question banks**, preserving their exact conceptual traps, edge cases, and technical rigor, and tagging each question with its `source: "Sanfoundry"` and the exact fetched Sanfoundry page URL.
   - If a specific Sanfoundry page is blocked or unavailable for a niche subtopic, fall back cleanly to university exam banks (e.g., CMU/MIT) and clearly tag the fallback source.
2. TWO COMPLEMENTARY ASSESSMENT PROMPTS:
   - **Assessment Prompt 1 (Final Exam Engine & Mastery Diagnostic Dashboard — `#stage-final`)**:
     * Build a 20-question Final Exam mixing:
       - 10-12 **Sanfoundry-sourced MCQs** covering definitions, edge cases, failure modes, and theoretical rules (with full explanations of why the right option is correct AND why each distractor fails).
       - 4-5 **Execution-Trace / Diagram Debugging Questions** (referencing source figures/timelines).
       - 4-5 **Production Architecture Scenarios** (Senior/Staff-level tradeoffs).
     * Include Timed Mode + Practice Mode, animated circular Mastery Gauge (0-100%), honest 4-tier badge (`Exposure <50%`, `Familiarity 50-69%`, `Understanding 70-84%`, `Mastery 85-100%`), per-concept bar chart, and an automated Weak-Point Remediation Plan linking directly back to the exact Stage Simulator + exact `remediationUrl` + the matching Sanfoundry review link.
   - **Assessment Prompt 2 (Unseen Real-World Broken-Code Challenge & Automated Grader — `lab/challenge/`)**:
     * Design a BRAND-NEW realistic scenario the learner has NOT seen in the teaching examples (a fresh twist/edge case on the same topic).
     * Generate:
       1. `lab/challenge/problem_statement.md` (clear requirements, constraints, and acceptance criteria — NO spoilers or solution hints).
       2. `lab/challenge/broken_service.*` (real runnable broken code exhibiting a subtle, deterministic failure under the real runtime stack).
       3. `lab/challenge/verify_fix.*` (an automated test/stress-test script that FAILS on the starter broken code, and PASSES 100% only when the learner genuinely fixes the root cause — outputting a JSON/Markdown score).
       4. Connect a "Practical Lab Verification" card inside `#stage-final` where the learner pastes/uploads the output of `verify_fix` so the **Final Mastery Score** combines **60% Exam Score + 40% Real Code Fix Verification** and exports one unified `mastery_report.md`.

OUTPUT FORMAT:
Output the 2 copy-ready chained assessment prompts in standalone fenced blocks starting with:
`USE SKILL: interactive-curriculum-builder`
`CURRICULUM CHAIN (ASSESSMENT): PROMPT 1 OF 2` and `PROMPT 2 OF 2`, with `SANFOUNDRY_URLS_TO_FETCH` embedded explicitly at the top of Assessment Prompt 1.