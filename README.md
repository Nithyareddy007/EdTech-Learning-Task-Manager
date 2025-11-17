# EdTech Learning Task Manager (Vercel KV)

## Overview
Next.js App Router app that implements the take-home assignment using **Vercel KV** (free). API routes provide auth (signup/login) and tasks CRUD with role-based access rules (student / teacher).

## Env
- `JWT_SECRET` — required (example: `my_super_secret_928374928374928374!!@@##!!`)

## Run locally
1. `npm install`
2. Create `.env.local` with `JWT_SECRET=...`
3. `npm run dev`

(You can also deploy directly to Vercel: Vercel will install deps and provide KV.)

## Features
- Signup/login with bcrypt password hashing and JWT.
- Students must provide `teacherId` at signup.
- Tasks: create, list, update, delete.
- Authorization: only owners can update/delete; teachers can view students assigned to them + their own tasks.

## Notes
- Local development uses an in-memory KV fallback if `@vercel/kv` isn't available. Deploy to Vercel to get persistent KV storage.
- The UI is minimal but functional — good for demonstration and grading.