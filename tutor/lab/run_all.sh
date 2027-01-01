#!/usr/bin/env bash
set -euo pipefail

# Unified 9-Stage Verification Runner for the DAA Runtime Lab.
# Runs all 9 broken & fixed demos inside a 128MB-capped Python 3.11 container
# (or falls back to local Python 3 when Docker is unavailable).

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
IMAGE_TAG="daa-lab:py311"

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  echo "[run_all.sh] Building container image ${IMAGE_TAG}..."
  docker build -q -t "${IMAGE_TAG}" "${SCRIPT_DIR}" >/dev/null

  echo "[run_all.sh] Running 9-stage verify_all.py inside 128MB memory-capped container..."
  docker run --rm --memory=128m --memory-swap=128m \
    -v "${SCRIPT_DIR}:/lab:ro" -w /lab "${IMAGE_TAG}" \
    python verify_all.py

  echo ""
  echo "[run_all.sh] Running Stage 6 dense-matrix OOMKill proof inside isolated 128MB container..."
  set +e
  docker run --rm --memory=128m --memory-swap=128m \
    -v "${SCRIPT_DIR}:/lab:ro" -w /lab "${IMAGE_TAG}" \
    python stage6_graphs/broken_demo.py --mode oom_matrix
  OOM_RC=$?
  set -e
  echo "[run_all.sh] Stage 6 oom_matrix exited with code ${OOM_RC} (expected 137 SIGKILL/OOM or 1 MemoryError)."
  if [[ "${OOM_RC}" -eq 0 ]]; then
    echo "[run_all.sh] ERROR: oom_matrix unexpectedly succeeded with exit 0!"
    exit 1
  fi
  echo "[run_all.sh] FULL 9-STAGE DOCKER VERIFICATION PASSED."
else
  echo "[run_all.sh] Docker daemon unavailable — falling back to local python3..."
  (cd "${SCRIPT_DIR}" && python3 verify_all.py)
fi
