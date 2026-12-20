#!/usr/bin/env bash
# =====================================================================
# LIKEFOOD - isolated VPS setup (Ubuntu/Debian, run as root)
#
#   DOMAIN=likefood.example.com DB_PASS='strong-password' bash deploy/setup-vps.sh
#
# Designed to live NEXT TO other projects on the same server without touching them:
#   - own folder ($APP_DIR, default /opt/likefood)
#   - own Node.js 20 runtime inside $APP_DIR/.runtime (system Node is never replaced)
#   - own systemd service "likefood" on its own port ($PORT, default: first free from 3100)
#     (no PM2: other projects' PM2 daemons are not touched)
#   - own database + database user (an existing MySQL/MariaDB server is reused, never reinstalled)
#   - own Nginx site file for $DOMAIN only (default site and other sites are left alone)
#   - firewall is NOT enabled or changed (only HTTP/HTTPS allowed if ufw is already active)
#   - HTTPS certificate only for $DOMAIN (certbot --nginx edits only this site)
# Safe to re-run.
# =====================================================================
set -euo pipefail

DOMAIN="${DOMAIN:?Set DOMAIN=your-domain.com}"
DB_PASS="${DB_PASS:?Set DB_PASS=a-strong-database-password}"
APP_DIR="${APP_DIR:-/opt/likefood}"
DB_NAME="${DB_NAME:-likefood_db}"
DB_USER="${DB_USER:-likefood_user}"
APP_NAME="${APP_NAME:-likefood}"
EMAIL="${EMAIL:-admin@${DOMAIN}}"
NODE_VERSION="${NODE_VERSION:-20.18.1}"

log() { echo -e "\n\033[0;36m==> $1\033[0m"; }
ok()  { echo -e "\033[0;32m  ✓ $1\033[0m"; }
warn(){ echo -e "\033[1;33m  ! $1\033[0m"; }
die() { echo -e "\033[0;31m  ✗ $1\033[0m"; exit 1; }

cd "$APP_DIR"
[ -f .env.production ] || die ".env.production is missing in $APP_DIR"

# ---------- port ----------
port_used() { ss -ltn "( sport = :$1 )" 2>/dev/null | grep -q LISTEN; }
if [ -z "${PORT:-}" ]; then
  if [ -f .likefood-port ]; then PORT=$(cat .likefood-port); else
    PORT=3100; while port_used "$PORT"; do PORT=$((PORT+1)); done
  fi
fi
echo "$PORT" > .likefood-port
ok "App port: $PORT"

# ---------- packages (install only what is missing) ----------
log "Packages"
need=()
command -v curl >/dev/null || need+=(curl)
command -v dig  >/dev/null || need+=(dnsutils)
command -v ss   >/dev/null || need+=(iproute2)
command -v xz   >/dev/null || need+=(xz-utils)
if ! command -v nginx >/dev/null; then
  if port_used 80; then die "Port 80 is used by another web server (not Nginx). Stopping here so nothing else is touched."; fi
  need+=(nginx)
fi
command -v certbot >/dev/null || need+=(certbot python3-certbot-nginx)
HAS_DB_SERVER=0
if command -v mysql >/dev/null && (systemctl is-active --quiet mariadb || systemctl is-active --quiet mysql || systemctl is-active --quiet mysqld); then HAS_DB_SERVER=1; else need+=(mariadb-server); fi
if [ ${#need[@]} -gt 0 ]; then apt-get update -qq && apt-get install -y -qq "${need[@]}"; fi
[ "$HAS_DB_SERVER" = 1 ] || systemctl enable --now mariadb
ok "nginx, certbot, database server ready (existing ones reused)"

# ---------- private Node.js runtime ----------
log "Node.js $NODE_VERSION (private to $APP_DIR, system Node untouched)"
RUNTIME="$APP_DIR/.runtime/node"
if [ ! -x "$RUNTIME/bin/node" ] || [ "$("$RUNTIME/bin/node" -v)" != "v$NODE_VERSION" ]; then
  ARCH=$(uname -m); case "$ARCH" in x86_64) NA=x64;; aarch64) NA=arm64;; *) die "Unsupported CPU $ARCH";; esac
  mkdir -p "$APP_DIR/.runtime"
  curl -fsSL "https://nodejs.org/dist/v$NODE_VERSION/node-v$NODE_VERSION-linux-$NA.tar.xz" -o /tmp/likefood-node.tar.xz
  rm -rf "$RUNTIME" && mkdir -p "$RUNTIME"
  tar -xJf /tmp/likefood-node.tar.xz -C "$RUNTIME" --strip-components=1
  rm -f /tmp/likefood-node.tar.xz
fi
export PATH="$RUNTIME/bin:$PATH"
ok "node $(node -v), npm $(npm -v) (in $RUNTIME)"

# ---------- database (new DB + user only) ----------
log "Database $DB_NAME"
mysql -uroot <<SQL
CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
ALTER USER '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'localhost';
FLUSH PRIVILEGES;
SQL
TABLES=$(mysql -uroot -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}'")
DUMP=$(ls -1t deploy/db/*.sql 2>/dev/null | head -1 || true)
if [ "$TABLES" -eq 0 ] && [ -n "$DUMP" ]; then
  mysql -uroot --default-character-set=utf8mb4 "$DB_NAME" < "$DUMP"
  ok "Imported $DUMP"
else
  ok "Database has $TABLES tables (import skipped)"
fi
DB_URL="mysql://${DB_USER}:${DB_PASS}@127.0.0.1:3306/${DB_NAME}"
if grep -q '^DATABASE_URL=' .env.production; then sed -i "s#^DATABASE_URL=.*#DATABASE_URL=\"${DB_URL}\"#" .env.production; else echo "DATABASE_URL=\"${DB_URL}\"" >> .env.production; fi

# ---------- build ----------
log "Install & build"
cp .env.production .env
npm ci --no-audit --no-fund
npx prisma generate
NEXT_TELEMETRY_DISABLED=1 npm run build
mkdir -p logs
ok "Build done"

# ---------- run as its own systemd service ----------
log "systemd service '$APP_NAME'"
cat > /etc/systemd/system/${APP_NAME}.service <<UNIT
[Unit]
Description=LIKEFOOD Next.js app (${DOMAIN})
After=network.target mariadb.service mysql.service

[Service]
Type=simple
WorkingDirectory=${APP_DIR}
Environment=NODE_ENV=production
Environment=NEXT_TELEMETRY_DISABLED=1
Environment=PATH=${RUNTIME}/bin:/usr/local/bin:/usr/bin:/bin
ExecStart=${RUNTIME}/bin/node ${APP_DIR}/node_modules/next/dist/bin/next start -p ${PORT} -H 127.0.0.1
Restart=always
RestartSec=5
StandardOutput=append:${APP_DIR}/logs/out.log
StandardError=append:${APP_DIR}/logs/error.log

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable "${APP_NAME}" >/dev/null 2>&1
systemctl restart "${APP_NAME}"
sleep 5
systemctl is-active --quiet "${APP_NAME}" || die "Service failed: journalctl -u ${APP_NAME} -n 50"
ok "Running on 127.0.0.1:$PORT"

# ---------- nginx site for this domain only ----------
log "Nginx site for $DOMAIN"
SITE=/etc/nginx/sites-available/likefood-${DOMAIN}
if [ ! -d /etc/nginx/sites-available ]; then SITE=/etc/nginx/conf.d/likefood-${DOMAIN}.conf; fi
sed -e "s/__DOMAIN__/${DOMAIN}/g" -e "s/__PORT__/${PORT}/g" -e "s/__UPSTREAM__/likefood_${PORT}/g" deploy/nginx-likefood.conf > "$SITE"
[ -d /etc/nginx/sites-enabled ] && ln -sf "$SITE" "/etc/nginx/sites-enabled/$(basename "$SITE")"
nginx -t || die "nginx config test failed; nothing reloaded"
systemctl reload nginx
ok "http://${DOMAIN} -> 127.0.0.1:${PORT}"

# ---------- firewall: only if already active ----------
if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; ok "ufw: 80/443 allowed"; fi

# ---------- HTTPS ----------
log "HTTPS (Let's Encrypt) for $DOMAIN"
VPS_IP=$(curl -s https://api.ipify.org || true)
DNS_IP=$(dig +short "$DOMAIN" A | tail -1)
if [ -n "$VPS_IP" ] && [ "$VPS_IP" = "$DNS_IP" ]; then
  WWW_IP=$(dig +short "www.$DOMAIN" A | tail -1)
  if [ "$WWW_IP" = "$VPS_IP" ]; then certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect
  else certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect; fi
  ok "https://${DOMAIN} is live"
else
  warn "DNS for $DOMAIN -> '${DNS_IP:-nothing}', this server -> '${VPS_IP}'. Point an A record to ${VPS_IP}, then re-run this script."
fi
echo -e "\n\033[0;32mDone. Logs: tail -f $APP_DIR/logs/*.log  |  Restart: systemctl restart $APP_NAME\033[0m"
