# Deployment Guide for CipherPool

This guide outlines the steps to deploy the CipherPool application (Frontend + Backend) to a public environment.

## 1. Prerequisites

*   A **GitHub** account (to host the code).
*   A **Vercel** account (recommended for Frontend).
*   A **Render**, **Railway**, or **Heroku** account (recommended for Backend).

## 2. Backend Deployment (Node.js Orchestrator)

We will deploy the backend first because the frontend needs the backend's URL.

### Option A: Deploy to Render / Railway (Easiest)
1.  Push your code to a GitHub repository.
2.  Connect your repository to Render/Railway.
3.  Point the service to the `backend/` directory.
4.  **Note**: Ensure the `Dockerfile` in `backend/` is detected, or use the "Node" environment default.
5.  Set the start command to `node server.js`.
6.  **IMPORTANT**: Once deployed, copy the **Public URL** (e.g., `https://cipher-pool-backend.onrender.com`).

### Option B: Docker Container
You can build and run the backend anywhere Docker is supported (AWS, DigitalOcean, etc.).
```bash
cd backend
docker build -t cipher-pool-backend .
docker run -p 3001:3001 cipher-pool-backend
```

## 3. Frontend Deployment (React + Vite)

### Deploy to Vercel
1.  Go to the Vercel dashboard and "Add New Project".
2.  Import your GitHub repository.
3.  **Root Directory**: Click "Edit" and select `frontend`.
4.  **Framework Preset**: It should auto-detect "Vite".
5.  **Environment Variables**:
    *   Add a new variable named `VITE_API_URL`.
    *   Value: The **Backend URL** you got in Step 2 (e.g., `https://cipher-pool-backend.onrender.com/api`).
    *   *Note: Do NOT include trailing slash if your code appends it, but standard practice is usually no trailing slash. Our code appends `/stats` etc, so just the base.*
6.  Click **Deploy**.

## 4. Post-Deployment Verification

1.  Open your Vercel URL (e.g., `https://cipher-pool.vercel.app`).
2.  Watch the "Total Liquidity" and stats.
    *   If they are **0**, the frontend cannot reach the backend. Check the Console (F12) for CORS errors or 404s.
    *   If they load numbers (e.g., 15,402 OCTRA), the connection is successful.
3.  Click "Documentation" to verify routing works on production (ensure `_redirects` or Vercel configuration handles SPA routing if needed, though Vercel usually handles Vite SPAs automatically).

## 5. Production Considerations

*   **Database**: The current backend uses in-memory storage (`server.js`). Data resets on redeploy. For true production, integrate a Redis or Postgres database.
*   **Smart Contracts**: Currently simulated (`octra.ts`). Replace the mock calls with real `ethers.js` or `wagmi` calls to the Octra Testnet once live.
*   **Security**: Enable HTTPS (automatic on Vercel/Render). Add Rate Limiting to the backend.

