diff --git a/A:\Rhinover\README.md b/A:\Rhinover\README.md
new file mode 100644
--- /dev/null
+++ b/A:\Rhinover\README.md
@@ -0,0 +1,139 @@
+<div align="center">
+
+# Rhinover
+
+### The AI lead CRM built around speed-to-lead.
+
+Capture inbound leads, keep every deal moving, and give sales teams one place to work with their data, conversations, and AI agents.
+
+[Website](https://rhinover.com) · [Get started](https://rhinover.com/register) · [Request a custom build](https://rhinover.com/onboarding)
+
+<br />
+
+![Rhinover sales CRM dashboard](frontend/public/Rhinover_Sales_Workspace_Dashboard-removebg-preview.png)
+
+<br />
+
+![TypeScript](https://img.shields.io/badge/TypeScript-first-3178C6?style=flat-square&logo=typescript&logoColor=white)
+![Next.js](https://img.shields.io/badge/Next.js-apps-111111?style=flat-square&logo=next.js&logoColor=white)
+![NestJS](https://img.shields.io/badge/NestJS-API-E0234E?style=flat-square&logo=nestjs&logoColor=white)
+![PostgreSQL](https://img.shields.io/badge/PostgreSQL-data-4169E1?style=flat-square&logo=postgresql&logoColor=white)
+
+</div>
+
+---
+
+## A sales workspace that responds while the lead is still warm
+
+Rhinover is an **AI lead CRM** and sales workspace for teams that need to capture inquiries, follow up quickly, and adapt their pipeline to the way they sell. It brings lead and contact management, deals, tasks, communication tools, and AI assistance together in one connected system.
+
+Instead of treating a new inquiry as another row in a spreadsheet, Rhinover can capture it through **RhinoSDK**, route it into your CRM, and start a first-response SLA. Reps can then work the lead from a shared timeline with calls, email, WhatsApp, meetings, and AI-assisted actions attached to the record.
+
+<p align="center">
+  <img src="frontend/public/CRM_Setup_Criteria_Dashboard-removebg-preview.png" alt="Rhinover customizable CRM setup dashboard" width="760" />
+</p>
+
+## What you can do with Rhinover
+
+| | Capability | How it helps |
+|---|---|---|
+| ⚡ | **Speed-to-lead SLAs** | Start response countdowns on inbound leads and alert managers when follow-up is late. |
+| 🧲 | **Website lead capture** | Use RhinoSDK to capture inquiries and route them into your sales workflow. |
+| 🧠 | **AI agents and copilot** | Build versioned agents with model selection and CRM tools; summarize records and propose next actions. |
+| ☎️ | **Built-in telephony** | Connect Exotel or Twilio calling and keep call activity with the CRM record. |
+| 💬 | **WhatsApp and email** | Use inbound WhatsApp responder templates and connect Gmail, Outlook, or SMTP accounts. |
+| 🔄 | **Calendar and Slack** | Sync Google and Microsoft calendars and send team alerts for important sales events. |
+| 🧭 | **Flexible sales pipelines** | Configure visual pipelines, stages, custom properties, saved views, and stage dwell alerts. |
+| 📊 | **Connected CRM records** | Work across leads, contacts, companies, deals, tasks, notes, and activity timelines. |
+
+## Why teams look for an AI lead CRM
+
+- **Respond sooner:** lead capture and response SLAs make the next action visible while interest is fresh.
+- **Work in one place:** connect people, companies, deals, calls, email, meetings, and follow-up tasks.
+- **Fit your process:** customize fields, views, pipeline stages, and stage-level alerts around your workflow.
+- **Automate useful work:** use AI agents and built-in integrations to reduce repetitive updates and missed handoffs.
+- **Keep control of your stack:** Rhinover is built with a TypeScript frontend and API, with PostgreSQL-backed data.
+
+## Product and architecture
+
+This repository contains the Rhinover web product, public website, and API:
+
+| Directory | Role | Main technologies |
+|---|---|---|
+| [`frontend/`](frontend/) | CRM web application | Next.js, React, TypeScript |
+| [`backend/`](backend/) | CRM API and integrations | NestJS, TypeORM, PostgreSQL |
+| [`landing/`](landing/) | Product website and documentation content | Next.js, React, TypeScript |
+
+The application includes authentication, organization workspaces, sales records, billing, email and calendar connections, telephony, WhatsApp workflows, and configurable AI agents. External integrations require credentials from their respective providers.
+
+## Run locally
+
+### Prerequisites
+
+- Node.js and npm
+- PostgreSQL
+- Provider credentials for any integrations you want to run locally
+
+### Install dependencies
+
+```bash
+npm install
+```
+
+Configure the API's database and authentication environment before starting the backend. The server reads its database configuration from `DB_HOST`, `DB_PORT`, `DB_USERNAME`, and `DB_PASSWORD`, and signs login tokens with `JWT_SECRET`. For integrations, provide the relevant provider credentials in the backend environment.
+
+Start the API, CRM frontend, and public website in separate terminals:
+
+```bash
+npm run start:dev --workspace=backend
+```
+
+```bash
+npm run dev --workspace=frontend
+```
+
+```bash
+npm run dev --workspace=landing
+```
+
+The API listens on port `3001` by default. The frontend uses `NEXT_PUBLIC_API_URL` when configured; otherwise it sends API requests to `/api/` on its current origin.
+
+## Integrations
+
+Rhinover includes integration points for:
+
+- **AI providers:** Gemini, Claude, and GPT model options in the agent builder.
+- **Calling:** Exotel for cellular bridging and Twilio for browser calling.
+- **Email and calendar:** Gmail, Microsoft/Outlook, SMTP, Google Calendar, and Microsoft Graph.
+- **Team workflows:** Slack alerts and WhatsApp templates.
+- **Lead capture and enrichment:** RhinoSDK and automated company/contact enrichment.
+
+Integration availability depends on provider credentials, configuration, and the connected account.
+
+## Frequently asked questions
+
+### What is Rhinover?
+
+Rhinover is a customizable sales CRM with lead capture, response SLAs, deal pipelines, connected customer records, AI agent tools, and sales communication integrations.
+
+### Is Rhinover an open-source CRM?
+
+The source code is available in this repository, but the repository currently does not include a `LICENSE` file. Without a license, others do not have explicit permission to use, modify, or redistribute the code. Add a license before describing Rhinover as open source.
+
+### What makes Rhinover an AI lead CRM?
+
+Rhinover combines lead capture and response workflows with a configurable AI Agent Studio and record-level copilot. Agents can use CRM tools, while reps can get summaries and proposed next steps alongside the underlying lead, contact, company, or deal.
+
+### Which technologies does Rhinover use?
+
+The product uses TypeScript across Next.js and React frontends, a NestJS API, and PostgreSQL through TypeORM.
+
+## Find Rhinover
+
+Explore the product at [rhinover.com](https://rhinover.com), or browse the [CRM frontend](frontend/), [API](backend/), and [landing site](landing/) in this repository.
+
+---
+
+<div align="center">
+  <sub>Built for teams that want fewer missed leads and clearer next steps.</sub>
+</div>
