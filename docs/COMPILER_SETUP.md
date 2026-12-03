# Compiler Setup Guide

## Prerequisites
- **Node.js:** `v22.13.0` (or Node 20+)
- **npm:** `v11.0.0` (workspaces enabled)
- **No Docker, WSL, or Ubuntu required.**

## Installation & Running Locally
```powershell
# 1. Install dependencies from repository root
npm install

# 2. Optional: configure environment variables
copy apps\web\.env.example apps\web\.env.local

# 3. Start development server
npm run dev
```
Open `http://localhost:3000` (automatically redirects to `/compiler/python`).

## Environment Variables (`apps/web/.env.example`)
- `NEXT_PUBLIC_APP_NAME` — Brand name (default: `CodeOrbit`)
- `JUDGE0_API_URL` — Judge0 endpoint (default: `https://ce.judge0.com`)
- `JUDGE0_AUTH_TOKEN` — Optional token for private Judge0 instances
- `JUDGE0_RAPIDAPI_KEY` / `JUDGE0_RAPIDAPI_HOST` — Optional RapidAPI credentials
