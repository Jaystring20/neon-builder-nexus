# Digital Creatives Hub

Website and internal dashboard for **Digital Creatives Hub Ltd**, a business development creative agency in Lagos. We build the brand, platforms and people behind a business's growth.

**Live site:** [digitalcreativeshubltd.com](https://www.digitalcreativeshubltd.com)

## What it does

**Public site**
- Services, portfolio, events and company pages
- Free Growth Diagnostic
- Call booking that collects the problem, budget and timing before the call

**Team dashboard**
- Leads, diagnostic results, call dates and notes
- Portfolio, events, programmes and leadership content
- Four roles (Owner, Manager, Editor, Viewer), checked on the server for every request

**Behind the scenes**
- New enquiries are saved, prioritised and emailed to the team
- Scheduled follow-up emails

## Tech stack

| Area | Tools |
|---|---|
| Front end | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion |
| Server | Vercel serverless functions and scheduled jobs |
| Data | Supabase (PostgreSQL) |
| Email | Resend |
| Booking | Calendly |

## How it is organised

```
src/pages/            Public pages
src/pages/admin/      Team dashboard
api/                  Server functions for leads, diagnostics, events and admin
supabase/migrations/  Database schema
docs/                 Guides for the dashboard and lead flow
```

More detail: [how leads come in](docs/lead-flow.md) and [the team dashboard](docs/admin-dashboard.md).

## Run it locally

```bash
npm install
npm run dev
```

The settings you need are listed in `.env.example`. In development, `/api` requests go to the **live site**, so treat any form you submit as real.

## Credits

Designed and built by [Digital Creatives Hub Ltd](https://www.digitalcreativeshubltd.com/our-work).
