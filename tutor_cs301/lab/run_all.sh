#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "[CS301 Lab] Building 128MB Python 3.12 Docker image..."
docker compose build --quiet

echo "[CS301 Lab] Running unified 14-stage verification inside 128MB container..."
docker compose run --rm algo-lab python3 verify_all.py
