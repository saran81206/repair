# Production Deployment Guide

## 1. Frontend Deployment (Vercel)
1. Push `frontend/` directory to GitHub repository.
2. Import project in Vercel.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Configure environment variable: `VITE_API_URL=https://your-backend-domain.com`

## 2. Backend Deployment (Render / Cloud Run / VPS)
1. Deploy `backend/` as a Python 3.10+ service.
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Configure production environment variables in `.env`:
   - `DATABASE_URL` (PostgreSQL Supabase URL)
   - `SECRET_KEY` (Strong JWT secret key)
   - `AI_PROVIDER` (`OPENAI` or `MOCK`)
   - `AI_API_KEY`
   - `GOOGLE_MAPS_API_KEY`

## 3. Database Setup (Supabase PostgreSQL)
1. Create new PostgreSQL database on Supabase.
2. Execute `database/schema.sql` to initialize tables.
3. Run `python -m app.utils.seed` to seed initial demo accounts.
