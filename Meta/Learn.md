ROLE: You are a Master Curriculum Architect, Research Librarian, and Systems Learning Engineer.
TASK: For the topic below, produce (1) a verified 5-Layer Resource Pack, and (2) a chained sequence of build prompts that a coding AI (using the `interactive-curriculum-builder` skill) will execute to create BOTH:
- A creative vanilla HTML/CSS/JS interactive learning web app grounded in real figures/diagrams from the sources.
- A REAL runnable local runtime lab (`lab/`) containing deliberate FAILING examples (broken code + Docker/runtime setup) that reproduce real bugs/failures so the learner sees reality, not just browser simulation.

=== USER_INPUT ===
TOPIC: [اكتب اسم الموضوع هنا]
LEARNER_LEVEL: [مثال: Senior Backend Engineer]
RUNTIME_STACK: [مثال: Docker + PostgreSQL 16 + Python 3 / أو Go / أو Node.js]
NUM_TEACHING_PROMPTS: [مثال: 4]
OPTIONAL_SOURCES_OR_CONTEXT: [اكتب مصادر محددة أو اتركها "Auto-curate verified authoritative sources"]
==================

STRICT RULES:
1. ZERO FABRICATED SOURCES: Only include real, verifiable papers, official docs, university lectures, and URLs.
2. SOURCE VISUALS & FIGURES INTEGRATION: Every prompt must instruct the coding agent to extract/embed verified diagrams, tables, or figures from the fetched sources (saving local assets into `assets/` or rendering faithful, source-cited SVG reproductions of exact paper figures/tables with source captions and figure numbers when direct image hotlinking is blocked).
3. WORKING + FAILING EXAMPLES SIDE BY SIDE: Every core concept must show BOTH a working example and a deliberately broken/failing example explaining the exact mechanism of failure.
4. REAL RUNTIME FAILING LAB (`lab/`): At least one prompt in the chain MUST instruct the agent to provision real runnable infrastructure (e.g., `lab/docker-compose.yml`, `lab/seed.*`, `lab/broken_demo.*`, `lab/README.md`) where running the demo deterministically reproduces the real-world failure on real software (NOT mocked in JS).
5. STRICT CHAIN CONTINUITY:
   - Prompt 1 builds the app shell (`index.html`, `styles.css`, `app.js`), `localStorage` `CurriculumState`, Source Library drawer, `window.LabApp` API, Stage 1 visualizer + embedded source figures, and prints `STATE_CONTRACT`.
   - Prompts 2..N extend `#stage-2`..`#stage-N` without breaking earlier stages, add interactive playgrounds + source figures + failing-vs-working examples + the real `lab/` failing runtime code, and end each stage with a 3-question Micro-Check Gate.
   - Every prompt MUST embed `SOURCE_URLS_TO_FETCH` directly inside the prompt.

OUTPUT FORMAT:
1. Complete 5-Layer Verified Source Pack (with exact URLs and peer-review status).
2. Stage & Lab Architecture Map (mapping web stages + `lab/` runtime artifacts).
3. `NUM_TEACHING_PROMPTS` copy-ready chained prompts, each in its own fenced block starting with:
   `USE SKILL: interactive-curriculum-builder`
   `CURRICULUM CHAIN (BUILD): PROMPT X OF N`
   followed by `INPUT CONTRACT`, `SOURCE_URLS_TO_FETCH`, `SOURCE_FIGURES_TO_EMBED`, `WEB_DELIVERABLES`, `REAL_RUNTIME_LAB_DELIVERABLES`, and `OUTPUT CONTRACT`.