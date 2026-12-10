#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Created .env from .env.example – при необходимости заполните TELEGRAM_* и PAYLOAD_SECRET"
fi

echo "Starting husband (db → seed → app)…"
docker compose up --build "$@"
