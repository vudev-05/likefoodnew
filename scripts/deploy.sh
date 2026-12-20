#!/usr/bin/env bash
# LIKEFOOD - Vietnamese Specialty Marketplace
# Copyright (c) 2026 LIKEFOOD Team
# Licensed under the MIT License
# https://github.com/tranquocvu-3011/likefood
# ============================================================
# LIKEFOOD — VPS Deploy Script
# Usage:
#   ./scripts/deploy.sh           # full deploy
#   ./scripts/deploy.sh --no-build  # skip build (quick redeploy)
# ============================================================
set -euo pipefail

SKIP_BUILD=false
for arg in "$@"; do
  [[ "$arg" == "--no-build" ]] && SKIP_BUILD=true
done

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$APP_DIR/logs"
TIMESTAMP=$(date +"%Y-%m-%d %H:%M:%S")

echo "[$TIMESTAMP] 🚀 Starting deploy..."
cd "$APP_DIR"
# Private Node runtime + this app's own port/name (see deploy/setup-vps.sh)
[ -d "$APP_DIR/.runtime/node/bin" ] && export PATH="$APP_DIR/.runtime/node/bin:$PATH"
export LIKEFOOD_PORT="$(cat "$APP_DIR/.likefood-port" 2>/dev/null || echo 3100)"
export LIKEFOOD_APP_NAME="${LIKEFOOD_APP_NAME:-likefood}"
[ -f .env.production ] && cp .env.production .env

# ─── 1. Pull latest code ────────────────────────────────────
echo "📥 Pulling latest code..."
if [ -d .git ]; then git pull origin main; else echo "(no git checkout: using uploaded files)"; fi

# ─── 2. Install dependencies ────────────────────────────────
echo "📦 Installing dependencies..."
npm ci   # dev dependencies are needed for next build

# ─── 3. Generate Prisma client ──────────────────────────────
echo "⚙️  Generating Prisma client..."
npx prisma generate

# ─── 4. Run database migrations ─────────────────────────────
# Database changes ship as SQL files (prisma/sql/**); apply new ones by hand:
#   mysql -uroot likefood_db < prisma/sql/<file>.sql
echo "🗄️  Database: no automatic migrations (see prisma/sql)"

# ─── 5. Build Next.js ────────────────────────────────────────
if [[ "$SKIP_BUILD" == false ]]; then
  echo "🔨 Building Next.js..."
  npm run build
else
  echo "⏩ Skipping build (--no-build flag set)"
fi

# ─── 6. Create log directory ────────────────────────────────
mkdir -p "$LOG_DIR"

# ─── 7. Restart the app service ───────────────────────────
echo "♻️  Restarting service $LIKEFOOD_APP_NAME..."
systemctl restart "$LIKEFOOD_APP_NAME"

echo ""
echo "✅ Deploy complete at $(date +"%Y-%m-%d %H:%M:%S")"
echo "   App running on: http://127.0.0.1:$LIKEFOOD_PORT"
systemctl --no-pager status "$LIKEFOOD_APP_NAME" | head -5
