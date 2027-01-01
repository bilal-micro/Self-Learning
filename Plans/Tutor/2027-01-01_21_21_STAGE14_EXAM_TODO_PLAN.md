# CS301 Tutor Plan — Prompt 14 of 14 (Stage 14 MST + Capstone Exam + Master Verifier)

## Initiating user prompt
> Build Stage 14 ("Trees, Spanning Trees, MST Cut/Safe-Edge Theory, Prim's Algorithm & Kruskal's Algorithm"), Capstone Comprehensive CS301 Final Exam & Mastery Diagnostic Engine (`#stage-exam`, 42 weighted questions across all 14 stages), and Unified Master Verification Suite (`lab/verify_all.py` & `lab/run_all.sh`).

## Context & Baseline
- Base path: `/home/belal/Self-Learning`
- Active curriculum directory: `tutor_cs301/`
- Existing CS301 stages discovered: `1, 3, 4, 5, 6, 7, 8, 9, 10` (stages `2, 11, 12, 13` are not present yet in `tutor_cs301/`).
- Reused grounded MST assets from `tutor/assets/stage9/` -> `tutor_cs301/assets/stage14/` and lab scripts from `tutor/lab/stage9_mst/` -> `tutor_cs301/lab/stage14_mst/`.
- Production app source code is untouched; all deliverables live under `tutor_cs301/` and `Plans/Tutor/`.

## Tasks
- [x] Copy and relabel 4 faithful SVG reproductions into `tutor_cs301/assets/stage14/`.
- [x] Provision `tutor_cs301/lab/stage14_mst/` (`seed_graphs.json`, `broken_demo.py`, `fixed_demo.py`) and master suite (`verify_all.py`, `run_all.sh`).
- [x] Create `tutor_cs301/stages/stage14.js` (Interactive Tree & Cut Inspector, Side-by-Side Prim vs. Kruskal Race & DSU Forest Visualizer, Cycle-Property `x, y` Lab, Slide Errata Inspector, Working vs. Failing, 3-Q Micro-Check Gate).
- [x] Create `tutor_cs301/stages/exam.js` (42 original weighted questions across all 14 stages, SVG 14-stage mastery bar breakdown, 4-tier badge, Weak-Point Remediation links, filter/retake/JSON export).
- [x] Update `tutor_cs301/index.html`, `tutor_cs301/app.js` (`STAGE_CATALOG` + Stage 14/Exam wiring), and `tutor_cs301/lab/README.md`.
- [x] Verify `tutor_cs301/lab/verify_all.py` and `stage14_mst` scripts in Docker (`128m`), run JS syntax & DOM/asset checks, and summarize honestly (marking missing stage `2` transparently).
