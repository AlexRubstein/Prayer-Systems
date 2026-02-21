# Missionary Prayer Management System (MPMS)

A full-stack web application for collecting, organizing, and sharing prayer requests across a missionary and prayer partner network. Built with Next.js 14, Prisma, and SQLite.

## Features

- **Prayer requests** — Feed-style posts with title, content, missionary, region, category, urgency, status, and confidentiality
- **Prayer updates** — Chronological history of updates and answered prayers per request
- **Three roles** — Prayer Partner, Missionary, Staff — with role-specific UIs and permissions
- **Validation & security** — Zod validation, bcrypt password hashing, JWT sessions, edit restrictions (e.g. missionaries cannot edit after approval)
- **Excel export** — Staff can download filtered prayer requests as `.xlsx`

## Roles

| Role            | Capabilities |
|-----------------|--------------|
| **Prayer Partner** | View filterable feed of approved, published requests; sort by missionary, region, urgency, category, date; see update history |
| **Missionary**  | Create and manage own requests; add updates; track approval status; edit only while status is SUBMITTED |
| **Staff**       | Review submissions; approve/reject; publish/unpublish; archive; export to Excel with filters (status, missionary, region, category, urgency) |

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set:

   - `DATABASE_URL` — e.g. `file:./dev.db` for SQLite
   - `JWT_SECRET` — long random string (min 32 chars recommended)

3. **Database**

   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Seed accounts

After `npm run db:seed`, you can sign in as:

- **Prayer Partner** — `partner@example.com` / `password123`
- **Missionary** — `missionary@example.com` / `password123`
- **Staff** — `staff@example.com` / `password123`

## Scripts

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run db:generate` — Generate Prisma client
- `npm run db:push` — Push schema to DB (no migrations)
- `npm run db:seed` — Seed database

## Tech stack

- **Next.js 14** (App Router), **React 18**, **TypeScript**
- **Prisma** + **SQLite**
- **Tailwind CSS**
- **Zod** (validation), **bcryptjs** (passwords), **jose** (JWT), **xlsx** (Excel export)
