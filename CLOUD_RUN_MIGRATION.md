# Rhinover — Google Cloud Run Migration Runbook

This runbook moves **compute** from AWS EC2 (Nginx + PM2) to a single **Google Cloud Run** service (`rhinover`) that runs Nginx + `landing` (`:3000`) + `frontend` (`:4000`) + `backend` (`:3001`) inside one container, while keeping your existing PostgreSQL database, AWS S3, and AWS SES working as-is.

Your existing EC2 files (`nginx.conf`, `.github/workflows/deploy.yml`, `setup.sh`, `backend/ecosystem.config.js`) are untouched so production stays safe until cutover.

---

## 1. Commit & Push the Cloud Run Files

Push the new files to GitHub before deploying from the Cloud Run Console:

- `Dockerfile`
- `.dockerignore`
- `docker/entrypoint.sh`
- `docker/nginx.cloudrun.conf.template`
- Updated backend files (`main.ts`, `app.controller.ts`, `database.config.ts`, `sla-cron.service.ts`, `dashboard/cron.service.ts`, `modules/cron/*`, etc.)

---

## 2. Cloud Run Console Settings

On the **Connect repository** screen you already have open:

1. **Deployment source:** Keep **Developer Connect** (or Cloud Build) connected to your GitHub repo and branch (`main`).
   - Build Type: **Dockerfile**
   - Source location: `/Dockerfile`
2. **Service name:** `rhinover`
3. **Region:** `europe-west1 (Belgium)` *(Tier 1 region — qualifies for the always-free tier: 2M requests, 180,000 vCPU-seconds, 360,000 GiB-seconds per month)*
4. **Authentication:** Select **Allow public access** *(required for users, RhinoSDK, and webhooks)*
5. Click **Edit advanced configuration** and set:
   - **Container port:** `8080`
   - **Billing:** Request-based *(scales to zero when idle)*
   - **Startup CPU boost:** Enabled *(speeds up starting 3 Node processes)*
   - **Memory limit:** **2 GiB** *(512 MiB will OOM running 3 Node.js apps + Nginx)*
   - **CPU limit:** **1** (or **2** for faster cold starts)
   - **Request timeout:** `300` seconds
   - **Concurrency:** `80`
   - **Min instances:** `0` *(stay in free tier)*
   - **Max instances:** `5` *(cost guardrail)*

---

## 3. Environment Variables & Secrets

Copy your production environment variables from EC2 (`~/shared/.env`) into **Variables & Secrets** on Cloud Run (prefer **Secret Manager** for secrets if desired), then add these Cloud Run settings:

| Variable | Value | Purpose |
| :--- | :--- | :--- |
| `DISABLE_IN_PROCESS_CRONS` | `true` | Disables in-process `node-cron` so Cloud Scheduler owns scheduling |
| `CRON_SECRET` | `<long random hex>` | Shared secret for `/api/cron/*` endpoints (generate with `openssl rand -hex 32`) |
| `DB_POOL_MAX` | `5` | Caps Postgres connections per Cloud Run instance |
| `DB_POOL_MIN` | `0` | Lets idle instances release DB connections cleanly |
| `RUN_MIGRATIONS_ON_START` | `false` | Set to `false` for normal deploys; avoid racing migrations on scale-out |

> **Do NOT set `PORT` manually** — Cloud Run automatically injects `PORT=8080` for Nginx, and `docker/entrypoint.sh` isolates internal ports (`3000`, `3001`, `4000`).
>
> **Migrations:** Run `npm run migration:run:prod --workspace=backend` from a one-off job/machine whenever you add a new migration, rather than on every instance startup.

---

## 4. Database Network Connectivity Warning

Cloud Run uses **dynamic outbound IP addresses**. If your PostgreSQL database is on **AWS RDS**:

- Ensure RDS is reachable over SSL (`DB_SSL=true`).
- If RDS security groups currently whitelist only your EC2 Elastic IP, Cloud Run **will not be able to connect** unless you either:
  1. Allow TLS/SSL connections from `0.0.0.0/0` temporarily during migration *(with strong credentials / IAM auth — tighten later)*, **or**
  2. Route Cloud Run egress through a static IP using VPC Connector + Cloud NAT *(note: Cloud NAT has a monthly cost)*, **or**
  3. Move Postgres later to a serverless/free-tier Postgres host like Neon or Supabase.

---

## 5. Google Cloud Scheduler Setup (Free Tier: up to 3 Jobs/Month)

These 2 jobs replace the in-process `node-cron` timers so SLA breach detection and stale deal checks run even when Cloud Run scales to zero.

> **Free-tier tip:** `*/2 * * * *` (or `*/5 * * * *`) uses less Cloud Run vCPU/GiB-seconds than `* * * * *` while still keeping SLA alerts responsive.

### Option A — Via `gcloud` CLI

Replace `<SERVICE_URL>` with your Cloud Run URL (or `https://rhinover.com` after DNS cutover) and `<CRON_SECRET>` with the exact value configured in Cloud Run:

```bash
# Job 1: SLA & stage dwell breach checks (every 2 minutes)
gcloud scheduler jobs create http rhinover-sla-check \
  --location=europe-west1 \
  --schedule="*/2 * * * *" \
  --time-zone="UTC" \
  --uri="https://rhinover.com/api/cron/sla-check" \
  --http-method=POST \
  --headers="x-cron-secret=<CRON_SECRET>"

# Job 2: Daily stale deals count (02:00 UTC)
gcloud scheduler jobs create http rhinover-stale-deals \
  --location=europe-west1 \
  --schedule="0 2 * * *" \
  --time-zone="UTC" \
  --uri="https://rhinover.com/api/cron/stale-deals" \
  --http-method=POST \
  --headers="x-cron-secret=<CRON_SECRET>"
```

### Option B — Via Google Cloud Console

1. Open **Cloud Scheduler** → **Create job**.
2. Set Region to `europe-west1`.
3. Create **rhinover-sla-check**:
   - Frequency: `*/2 * * * *` (UTC)
   - Target type: `HTTP`
   - URL: `https://rhinover.com/api/cron/sla-check`
   - HTTP method: `POST`
   - HTTP header: `x-cron-secret` = `<CRON_SECRET>`
4. Create **rhinover-stale-deals**:
   - Frequency: `0 2 * * *` (UTC)
   - Target type: `HTTP`
   - URL: `https://rhinover.com/api/cron/stale-deals`
   - HTTP method: `POST`
   - HTTP header: `x-cron-secret` = `<CRON_SECRET>`

---

## 6. Verification & Custom Domain Cutover

### Step 1 — Test the `*.run.app` URL before changing DNS

```bash
SERVICE_URL="https://<your-service>.run.app"

# Container & backend health
curl -i "$SERVICE_URL/healthz"
curl -i "$SERVICE_URL/api/health"

# Landing & CRM frontend
curl -I "$SERVICE_URL/"
curl -I "$SERVICE_URL/login"

# Verify cron endpoints reject missing secret (expect 401)
curl -i -X POST "$SERVICE_URL/api/cron/sla-check"

# Verify cron endpoints succeed with secret (expect 200/201)
curl -i -X POST -H "x-cron-secret: <CRON_SECRET>" "$SERVICE_URL/api/cron/sla-check"
curl -i -X POST -H "x-cron-secret: <CRON_SECRET>" "$SERVICE_URL/api/cron/stale-deals"
```

### Step 2 — Map `rhinover.com` & `www.rhinover.com`

1. In Cloud Run, open **Domain mappings** (visible in the left sidebar of your screenshot).
2. Click **Add mapping**, select service `rhinover`, and add `rhinover.com` and `www.rhinover.com`.
3. Update your DNS records with the exact `A` / `AAAA` / `CNAME` records shown by Cloud Run. Google automatically provisions free managed SSL/TLS certificates.
4. Confirm OAuth callbacks (Google, Microsoft, Slack) and Lead Sync webhooks still work on `https://rhinover.com`.

### Step 3 — Decommission EC2

Once traffic and Cloud Scheduler jobs are verified healthy for 24–48 hours:

1. Disable or remove `.github/workflows/deploy.yml` (so pushes to `main` only deploy to Cloud Run).
2. Stop the AWS EC2 instance (and release its Elastic IP after you're confident you won't roll back).
