---
name: vercel
description: Comprehensive workflow guide and best practices for managing Vercel deployments, environment variables, Vercel Postgres/Neon databases, and project settings for 7sisterslab.
---

# Vercel Operations Skill

This skill provides step-by-step workflows, command references, and troubleshooting practices for operating the 7SistersLabs application deployed on Vercel.

---

## 1. Project Context & Vercel Configuration

- **Project Name**: `7sisterslab`
- **Project ID**: `prj_UwLu0bziVn6WoExAUSExctnly1Ot` (found in `.vercel/project.json`)
- **Vercel Framework**: Vite + React SPA (`dist` output directory)
- **Configuration File**: `vercel.json`
- **Database**: Vercel Postgres / Neon Serverless Postgres (`POSTGRES_URL` / `VITE_NEON_DATABASE_URL`)

---

## 2. CLI Execution on Windows (Important Rule)

On Windows PowerShell, executing `vercel` directly may fail due to script execution policies (`.ps1` restrictions). 
**Always use `npx.cmd vercel`** instead:

```powershell
# Check CLI version
npx.cmd vercel --version

# View current authenticated user
npx.cmd vercel whoami

# Check deployment status
npx.cmd vercel ls
```

---

## 3. Environment Variables Workflow

Environment variables for the React frontend must be prefixed with `VITE_` to be exposed in Vite client code. Backend or database secrets (like `POSTGRES_URL`) should not be exposed to the client bundle unless necessary.

### Listing Environment Variables
```powershell
npx.cmd vercel env ls
```

### Pulling Production / Preview Env to Local
```powershell
# Pull development env into .env.local
npx.cmd vercel env pull .env.local

# Pull production env
npx.cmd vercel env pull .env.production.local --environment=production
```

### Adding a New Environment Variable
```powershell
# Example: Adding a database connection string
npx.cmd vercel env add POSTGRES_URL production
```

---

## 4. Vercel Postgres / Neon Database Operations

The project uses Vercel Postgres (powered by Neon serverless PostgreSQL).

### Schema Architecture
The database schema consists of:
1. `users`: Stores user profile data (Google/Social OAuth ID, email, full name, avatar URL, plan, preferred language, timestamps).
2. `chat_sessions`: Tracks active or archived AI Studio sessions.
3. `chat_messages`: Stores messages associated with sessions. For "last chat history only" policy, older messages are pruned so only the latest interaction turn is retained.
4. `saved_creations`: Stores generated slides, resumes, carousels, and media outputs.

### Schema Migration
To apply or verify tables in the database:
```powershell
# Using the project's migration script
node scripts/migrate-neon.mjs "postgres://default:<password>@ep-sample-pooler.us-east-1.postgres.vercel-storage.com:5432/verceldb"
```
Or execute `backend/app/services/vercel_db_schema.sql` directly using any PostgreSQL client.

### Connection Parameters
- **Pooler URL**: For serverless and FastAPI backend, always use the pooled connection string (usually port `5432` with `-pooler` in host).
- **SSL**: Neon requires SSL. In Python `asyncpg`, ensure connection uses `ssl="require"` or ssl context.

---

## 5. Deployment Procedures

### Preview Deployment
To create a preview deployment for testing changes:
```powershell
npx.cmd vercel
```

### Production Deployment
To build and deploy directly to the live production domain:
```powershell
npx.cmd vercel --prod
```

### Build Verification Locally
Before deploying, always test that Vite compiles cleanly without TypeScript or bundling errors:
```powershell
npm run build
```

---

## 6. Common Issues & Troubleshooting

1. **404 on Client-Side Routes in Production**:
   - Ensure `vercel.json` includes SPA rewrites:
     ```json
     {
       "rewrites": [
         { "source": "/(.*)", "destination": "/index.html" }
       ]
     }
     ```
2. **Database Connection Timeouts**:
   - Vercel Postgres serverless compute scales to zero when idle. Neon connection wake-up takes ~500ms on cold starts.
   - Use pooled connection strings to handle rapid burst requests.
   - In Python backend, configure connection retry with exponential backoff.
