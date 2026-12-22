#!/bin/sh
set -eu

PUBLIC_PORT="${PORT:-8080}"

echo "[entrypoint] Starting Rhinover Cloud Run container (public port: ${PUBLIC_PORT})"

if [ "${RUN_MIGRATIONS_ON_START:-false}" = "true" ]; then
  echo "[entrypoint] Running database migrations..."
  npm run migration:run:prod --workspace=backend
fi

BACKEND_PID=""
FRONTEND_PID=""
LANDING_PID=""
NGINX_PID=""

cleanup() {
  echo "[entrypoint] Received shutdown signal; stopping child processes..."
  for pid in "$NGINX_PID" "$BACKEND_PID" "$FRONTEND_PID" "$LANDING_PID"; do
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      kill -TERM "$pid" 2>/dev/null || true
    fi
  done
  wait || true
}

trap cleanup TERM INT

echo "[entrypoint] Starting backend on 127.0.0.1:3001..."
(
  cd /app/backend
  PORT=3001 \
  NODE_ENV=production \
  NODE_OPTIONS="--max-old-space-size=${BACKEND_MAX_OLD_SPACE_MB:-512}" \
  exec node dist/main.js
) &
BACKEND_PID=$!

echo "[entrypoint] Starting frontend on 127.0.0.1:4000..."
FRONTEND_NEXT_BIN="/app/frontend/node_modules/.bin/next"
if [ ! -x "$FRONTEND_NEXT_BIN" ]; then
  FRONTEND_NEXT_BIN="/app/node_modules/.bin/next"
fi
(
  cd /app/frontend
  PORT=4000 \
  HOSTNAME="127.0.0.1" \
  NODE_ENV=production \
  NODE_OPTIONS="--max-old-space-size=${FRONTEND_MAX_OLD_SPACE_MB:-512}" \
  exec "$FRONTEND_NEXT_BIN" start -H 127.0.0.1 -p 4000
) &
FRONTEND_PID=$!

echo "[entrypoint] Starting landing on 127.0.0.1:3000..."
LANDING_NEXT_BIN="/app/landing/node_modules/.bin/next"
if [ ! -x "$LANDING_NEXT_BIN" ]; then
  LANDING_NEXT_BIN="/app/node_modules/.bin/next"
fi
(
  cd /app/landing
  PORT=3000 \
  HOSTNAME="127.0.0.1" \
  NODE_ENV=production \
  NODE_OPTIONS="--max-old-space-size=${LANDING_MAX_OLD_SPACE_MB:-384}" \
  exec "$LANDING_NEXT_BIN" start -H 127.0.0.1 -p 3000
) &
LANDING_PID=$!

echo "[entrypoint] PIDs: backend=${BACKEND_PID} frontend=${FRONTEND_PID} landing=${LANDING_PID}"

check_alive() {
  if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo "[entrypoint] ERROR: backend process (PID ${BACKEND_PID}) exited unexpectedly" >&2
    return 1
  fi
  if ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
    echo "[entrypoint] ERROR: frontend process (PID ${FRONTEND_PID}) exited unexpectedly" >&2
    return 1
  fi
  if ! kill -0 "$LANDING_PID" 2>/dev/null; then
    echo "[entrypoint] ERROR: landing process (PID ${LANDING_PID}) exited unexpectedly" >&2
    return 1
  fi
  return 0
}

echo "[entrypoint] Waiting for internal services to become ready (up to 90s)..."
i=0
while [ "$i" -lt 90 ]; do
  if ! check_alive; then
    cleanup
    exit 1
  fi

  if curl -fsS http://127.0.0.1:3001/api/health >/dev/null 2>&1 \
    && curl -sS -o /dev/null http://127.0.0.1:4000/login 2>/dev/null \
    && curl -sS -o /dev/null http://127.0.0.1:3000/ 2>/dev/null; then
    echo "[entrypoint] All internal services are ready!"
    break
  fi

  i=$((i + 1))
  sleep 1
done

if [ "$i" -ge 90 ]; then
  echo "[entrypoint] ERROR: Timed out waiting for internal services to start" >&2
  echo "[entrypoint] backend(:3001/api/health)=$(curl -fsS -o /dev/null -w '%{http_code}' http://127.0.0.1:3001/api/health 2>&1 || true)" >&2
  echo "[entrypoint] frontend(:4000/login)=$(curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:4000/login 2>&1 || true)" >&2
  echo "[entrypoint] landing(:3000/)=$(curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/ 2>&1 || true)" >&2
  cleanup
  exit 1
fi

PORT="$PUBLIC_PORT" envsubst '${PORT}' \
  < /app/docker/nginx.cloudrun.conf.template \
  > /etc/nginx/conf.d/default.conf

nginx -t

echo "[entrypoint] Starting Nginx on port ${PUBLIC_PORT}..."
nginx -g 'daemon off;' &
NGINX_PID=$!

while true; do
  if ! check_alive; then
    cleanup
    exit 1
  fi
  if ! kill -0 "$NGINX_PID" 2>/dev/null; then
    echo "[entrypoint] ERROR: nginx process (PID ${NGINX_PID}) exited unexpectedly" >&2
    cleanup
    exit 1
  fi
  sleep 2
done
