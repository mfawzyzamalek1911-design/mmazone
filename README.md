# MMA Zone — Technology & Business Solutions

Full-stack, bilingual (**Arabic RTL / English LTR**) corporate website, portfolio, service request system, and protected Admin CMS built for **MMA Zone**.

## Architecture

- **Frontend (`client/`)**: React 18, Vite, Tailwind CSS, Framer Motion, React Router v7, Lucide icons.
- **Backend (`server/`)**: Node.js, Express.js, Prisma ORM, PostgreSQL, JWT + HttpOnly cookie auth, bcryptjs password hashing, Zod validation, Multer image uploads, Helmet & rate limiting.
- **Brand Palette**: Primary background `#080F1F`, secondary surface `#101B30`, primary accent `#2563EB`, secondary accent `#06B6D4`.
- **Content Integrity**: Zero fabricated completed projects, fake client testimonials, or invented team members. Only the 13 core services (7 Software + 6 Accounting) and editable company content blocks are seeded; verified projects, testimonials, team profiles, and custom statistics are added through the Admin Dashboard.

## Pages Included

### Public Website
1. `/` — Home (Hero, Pillar Cards, Services Overview, Live Statistics, Featured Projects, Why Choose MMA Zone, How We Work, Verified Testimonials, Contact CTA, Footer)
2. `/software-solutions` — Software Solutions (7 services)
3. `/accounting-services` — Accounting Services (6 services)
4. `/services/:slug` — Service Details (with direct pre-filled request CTA)
5. `/projects` — Filterable & Searchable Projects Portfolio
6. `/projects/:slug` — Project Details (with optional external demo URL)
7. `/about` — About Us (Mission, Vision, Principles, Integrated Model)
8. `/team` — Our Team
9. `/contact` — Service Request System & General Contact Form

### Protected Admin Dashboard (`/admin`)
- Overview & real-time database statistics
- Manage Services (EN/AR CRUD, features, deliverables, icons, ordering)
- Manage Projects (EN/AR CRUD, image upload/URL, technologies, demo URL)
- Manage Service Requests (status workflow + internal notes)
- Manage Contact Messages (read/reply/archive)
- Manage Team Members (EN/AR CRUD + photo upload)
- Manage Testimonials (EN/AR CRUD, publish toggle for verified quotes only)
- Bilingual Content Management (`EN` / `AR` editable blocks)
- Website Settings (brand, contact info, SEO defaults, verified stats, password change)

## Quick Start

### 1. Start PostgreSQL
If you have Docker installed:
```bash
docker compose up -d
```
Or point `DATABASE_URL` in `server/.env` to any running PostgreSQL 14+ instance.

### 2. Configure Environment
Copy `server/.env.example` to `server/.env` and update:
- `DATABASE_URL`
- `JWT_SECRET` (use a strong random string)
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (change password immediately after first login)

### 3. Install Dependencies
```bash
npm run install:all
```

### 4. Push Schema & Seed Database
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Run Development Servers
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- API Server: `http://localhost:5000`
- Admin Dashboard: `http://localhost:5173/admin`

### 6. Production Build (Frontend)
```bash
npm run build
```

## Notes
- On Windows PowerShell with restricted script execution, use `npm.cmd` and `npx.cmd` instead of `npm` / `npx`.
- Default Vite dev server proxies `/api` and `/uploads` requests to `http://localhost:5000`.
