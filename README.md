# Orqa
Orqa is a modern personal finance web app built with Next.js, designed to help users take control of their money with clarity and ease. It allows you to track income and expenses, categorize transactions, set budgets, and visualize your financial habits through intuitive dashboards.

## Stack

- Next.js App Router
- Next.js API routes
- PostgreSQL
- Prisma ORM

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Run `npx prisma generate`.
4. Run `npx prisma migrate dev`.
5. Start the app with `npm run dev`.

## Production

Run these commands in order:

1. `npm install`
2. `npx prisma generate`
3. `npx prisma migrate deploy`
4. `npm run build`
5. `npm run start`

Optional verification before starting production:

1. `npx tsc --noEmit`
2. `npm run build`

Use [`.env.production.example`](/var/www/project/orqa/.env.production.example) as the starting point for your production environment file.

## Deployment Checklist

1. Provision PostgreSQL and create a dedicated production database and user.
2. Copy [`.env.production.example`](/var/www/project/orqa/.env.production.example) to your production environment and set a real `DATABASE_URL`.
3. Install dependencies with `npm install`.
4. Generate the Prisma client with `npx prisma generate`.
5. Apply committed migrations with `npx prisma migrate deploy`.
6. Verify types with `npx tsc --noEmit`.
7. Build the app with `npm run build`.
8. Start the app with `npm run start` or run it under a process manager.
9. Put Nginx or another reverse proxy in front of the app and forward traffic to `127.0.0.1:3000`.
10. Enable restart-on-failure with `systemd`, `pm2`, or another supervisor.

## Process Manager Options

### PM2

1. `npm install`
2. `npx prisma generate`
3. `npx prisma migrate deploy`
4. `npm run build`
5. `npx pm2 start npm --name orqa -- start`
6. `npx pm2 save`

### systemd

1. `npm install`
2. `npx prisma generate`
3. `npx prisma migrate deploy`
4. `npm run build`
5. Create a service that runs `npm run start` in `/var/www/project/orqa`
6. `sudo systemctl daemon-reload`
7. `sudo systemctl enable --now orqa`

## Features

- Multi-page app structure with focused routes for overview, workspaces, budgets, accounts, and expenses
- Create isolated user workspaces
- Set a preferred currency per workspace
- Create monthly budget buckets
- Keep track of checking, savings, cash, and card accounts
- Log expenses against each budget
- Assign expenses to the account they were paid from
- View total budgeted, spent, remaining, and tracked balance amounts
- Access JSON APIs at `/api/budgets`, `/api/accounts`, and `/api/expenses`

## Routes

- `/`: Overview page
- `/workspaces`: Workspace and currency management
- `/budgets`: Budget planning and budget ledger
- `/accounts`: Account tracking
- `/expenses`: Expense entry and expense ledger
