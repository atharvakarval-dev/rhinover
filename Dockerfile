# syntax=docker/dockerfile:1

FROM node:20-bookworm-slim AS builder

WORKDIR /app

# Copy workspace manifests first for better layer caching
COPY package.json turbo.json .npmrc ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
COPY landing/package.json ./landing/

# Install Linux native dependencies (Windows package-lock.json excluded via .dockerignore)
RUN npm install --no-audit --no-fund \
  && mkdir -p /app/backend/node_modules /app/frontend/node_modules /app/landing/node_modules

# Copy source code for all three workspaces
COPY backend ./backend
COPY frontend ./frontend
COPY landing ./landing

# Empty default makes frontend & landing call same-origin /api/
ARG NEXT_PUBLIC_API_URL=""
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NODE_OPTIONS="--max-old-space-size=4096" \
    NEXT_TELEMETRY_DISABLED=1

RUN npx turbo run build --concurrency=2

FROM node:20-bookworm-slim AS runner

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends nginx gettext-base ca-certificates curl \
  && rm -rf /var/lib/apt/lists/* \
  && rm -f /etc/nginx/sites-enabled/default

# Root workspace manifest and hoisted dependencies
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

# Backend (NestJS API + compiled migrations)
COPY --from=builder /app/backend/package.json ./backend/package.json
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/node_modules ./backend/node_modules

# Frontend (Next.js 15 CRM workspace)
COPY --from=builder /app/frontend/package.json ./frontend/package.json
COPY --from=builder /app/frontend/.next ./frontend/.next
COPY --from=builder /app/frontend/public ./frontend/public
COPY --from=builder /app/frontend/next.config.ts ./frontend/next.config.ts
COPY --from=builder /app/frontend/node_modules ./frontend/node_modules

# Landing (Next.js 16 marketing & docs site)
COPY --from=builder /app/landing/package.json ./landing/package.json
COPY --from=builder /app/landing/.next ./landing/.next
COPY --from=builder /app/landing/public ./landing/public
COPY --from=builder /app/landing/next.config.ts ./landing/next.config.ts
COPY --from=builder /app/landing/node_modules ./landing/node_modules

# Nginx reverse proxy template and entrypoint supervisor
COPY docker/nginx.cloudrun.conf.template /app/docker/nginx.cloudrun.conf.template
COPY docker/entrypoint.sh /app/docker/entrypoint.sh

RUN sed -i 's/\r$//' /app/docker/entrypoint.sh /app/docker/nginx.cloudrun.conf.template \
  && chmod +x /app/docker/entrypoint.sh

ENV PORT=8080 \
    NODE_ENV=production \
    DISABLE_IN_PROCESS_CRONS=true \
    NEXT_TELEMETRY_DISABLED=1

EXPOSE 8080

ENTRYPOINT ["/app/docker/entrypoint.sh"]
