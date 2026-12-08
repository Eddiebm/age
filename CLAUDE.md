# age — AI Agent Platform

## What this is
Multi-tenant AI agent orchestration platform. Workspaces, agent runs, approval flows, rate limiting, metrics sync, and Stripe billing.

## Stack
- Next.js, TypeScript, Tailwind
- Prisma ORM + PostgreSQL
- Clerk (auth)
- Stripe (billing)
- Redis / queue system
- Docker (see `docker-compose.yml`)
- Vercel (deploy)

## Local path
`~/age`

## Key files
- `lib/orchestrator.ts` — agent orchestration logic
- `lib/agentBrain.ts` — core agent reasoning
- `lib/worker.ts` — background worker
- `lib/queue.ts` — job queue
- `lib/approveRun.ts` — human-in-the-loop approval
- `lib/auth.ts` — auth helpers
- `lib/db.ts` — database client
- `lib/stripe.ts` — Stripe integration
- `lib/ratelimit.ts` — rate limiting
- `lib/limits.ts` — usage limits
- `lib/metricsSync.ts` — metrics synchronization
- `lib/optimizer.ts` — optimization logic
- `lib/invites.ts` — workspace invitations
- `lib/slug.ts` — slug generation
- `lib/workspace.ts` — workspace management
- `lib/llm.ts` — LLM API wrapper
- `middleware.ts` — Next.js middleware
- `prisma/schema.prisma` — data model
- `docker-compose.yml` — local services (Redis, DB)
- `docs/HANDBOOK.md` — architecture docs

## Dev commands
```bash
docker-compose up -d   # start Redis + DB
npm run dev            # start Next.js
npx prisma migrate dev # run migrations
npx prisma studio      # view data
```

## Architecture notes
- Human approval gates are in `approveRun.ts` — do not bypass or remove
- Rate limiting is in `ratelimit.ts` — check before adding new API routes
- Worker runs separately from the Next.js app
- Read `docs/HANDBOOK.md` before making structural changes

## Do not
- Remove approval flows — they are a core product feature
- Change Prisma schema without migrating
- Skip rate limit checks on new routes

## Current gaps (fill in)
- [ ] What's currently broken or in progress
- [ ] Which LLM providers are active
- [ ] Deployment status
