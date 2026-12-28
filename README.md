# Harivansh — Portfolio + CMS

A production-ready personal portfolio website with a fully dynamic admin dashboard CMS built for a **Backend Developer**.

Zero code changes needed to update content — everything is managed through the admin panel.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Database | PostgreSQL (local via Docker or Neon; Render must use a hosted URL) |
| ORM | Prisma |
| Auth | NextAuth v4 (Credentials) |
| Images | Cloudinary |
| Forms | React Hook Form + Zod |
| AI Chat | Google Gemini (`@google/generative-ai`) |

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Start Postgres (`docker compose up -d`) then edit `.env.local`:

```env
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/portfolio"
DIRECT_URL="postgresql://postgres:postgres@127.0.0.1:5433/portfolio"
NEXTAUTH_URL="http://localhost:3024"
NEXTAUTH_SECRET="your-32-char-secret-key-here"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL="gemini-1.5-flash"
GEMINI_PERSONA_PROMPT="optional extra instructions to mimic your voice"
ADMIN_EMAIL="jazzz1815@gmail.com"
ADMIN_PASSWORD="your-secure-password"
```

### 3. Postgres + schema

```bash
docker compose up -d
npx prisma db push
npx tsx prisma/seed.ts
```

Or use the npm scripts:

```bash
npm run db:push
npm run db:seed
```

### 4. Run the development server

```bash
npm run dev
```

Visit [http://localhost:3024](http://localhost:3024)

---

## Admin Dashboard

Visit `/admin` and log in with the credentials from your `.env.local`.

**Default credentials (local dev):**
- Email: `jazzz1815@gmail.com`
- Password: `Admin@123456`

> **Change these before deploying to production.**

### Admin Features

| Feature | Route |
|---------|-------|
| Dashboard overview | `/admin` |
| Manage projects | `/admin/projects` |
| Add new project | `/admin/projects/new` |
| Edit project | `/admin/projects/[id]` |
| Manage experience | `/admin/experience` |
| Add experience | `/admin/experience/new` |
| Edit experience | `/admin/experience/[id]` |

---

## Public Pages

| Page | Route |
|------|-------|
| Home | `/` |
| Projects grid | `/projects` |
| Project detail | `/projects/[slug]` |
| Experience timeline | `/experience` |
| About | `/about` |
| Contact | `/contact` |
| AI Chat | Floating popup button (bottom-right) |

---

## API Routes

All routes support standard REST operations. Admin routes require authentication.

```
GET  /api/projects           → List all projects
POST /api/projects           → Create project (auth required)
GET  /api/projects/[id]      → Get single project
PUT  /api/projects/[id]      → Update project (auth required)
DELETE /api/projects/[id]    → Delete project (auth required)

GET  /api/experience         → List all experience
POST /api/experience         → Create entry (auth required)
GET  /api/experience/[id]    → Get single entry
PUT  /api/experience/[id]    → Update entry (auth required)
DELETE /api/experience/[id]  → Delete entry (auth required)

POST /api/upload             → Upload image to Cloudinary (auth required)
```

---

## Deployment (Vercel)

### 1. Push to GitHub

Ensure `.env.local` is **not** committed (it is gitignored).

### 2. Create a Neon Postgres database

1. Go to [neon.tech](https://neon.tech) and create a free project
2. Copy two connection strings:
   - **Pooled** → `DATABASE_URL` (serverless runtime)
   - **Direct** → `DIRECT_URL` (schema push during build)

Or use **Vercel → Storage → Neon** to attach a database automatically.

### 3. Import on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**
2. Import this GitHub repo (framework: **Next.js**, auto-detected)
3. `vercel.json` runs `npm run vercel-build` which: pushes schema → seeds admin/content → builds Next.js

### 4. Environment variables (Vercel → Settings → Environment Variables)

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | Yes | Neon **pooled** connection string |
| `DIRECT_URL` | Yes | Neon **direct** connection string |
| `NEXTAUTH_SECRET` | Recommended | `openssl rand -base64 32` (auto-derived if unset) |
| `NEXTAUTH_URL` | Custom domain | `https://yourdomain.com` — inferred from `VERCEL_URL` on `*.vercel.app` |
| `NEXT_PUBLIC_SITE_URL` | Custom domain | Same as production URL (Cashfree redirects, OG tags) |
| `ADMIN_EMAIL` | First deploy | Admin login email |
| `ADMIN_PASSWORD` | First deploy | Strong password (seeded on first build) |
| `CLOUDINARY_*` | Optional | Image / package uploads |
| `CASHFREE_*` | Optional | Store checkout on `/sales` |

### 5. Deploy

Click **Deploy**. First build creates tables and seeds the admin user + sample content.

**Admin:** `https://your-app.vercel.app/admin`

### 6. Custom domain

1. Vercel → **Settings → Domains** → add your domain
2. Set `NEXT_PUBLIC_SITE_URL` and `NEXTAUTH_URL` to `https://yourdomain.com`
3. Redeploy

---

## Deployment (Render)

See `render.yaml` for Blueprint deploy. Set `DATABASE_URL` + `DIRECT_URL` to hosted Postgres (Neon recommended). Build command: `npm run build` or `npm run vercel-build` for schema + seed.

---

## Project Structure

```
src/
├── app/
│   ├── (public)/           # Public portfolio pages
│   │   ├── page.tsx        # Home
│   │   ├── projects/       # Projects grid + detail
│   │   ├── experience/     # Experience timeline
│   │   ├── about/          # About page
│   │   └── contact/        # Contact form
│   ├── admin/              # Protected admin dashboard
│   │   ├── login/          # Login page
│   │   ├── projects/       # CRUD for projects
│   │   └── experience/     # CRUD for experience
│   └── api/                # REST API routes
├── components/
│   ├── ui/                 # Public-facing components
│   ├── admin/              # Admin table components
│   └── forms/              # Project & Experience forms
├── lib/
│   ├── prisma.ts           # DB client singleton
│   ├── auth.ts             # NextAuth config
│   ├── cloudinary.ts       # Cloudinary helpers
│   └── utils.ts            # Shared utilities
├── types/                  # TypeScript type definitions
prisma/
├── schema.prisma           # DB schema
└── seed.ts                 # Seed script
```
