# Deployment to Vercel

This project is configured as a **Vite + React** single-page application (SPA). Vercel is an excellent host for this stack.

## Prerequisites

- [Vercel Account](https://vercel.com/signup)
- [Vercel CLI](https://vercel.com/docs/cli) (optional, but recommended) OR GitHub/GitLab/Bitbucket integration.

## Option 1: Deploy via Vercel CLI (Recommended for quick testing)

1.  **Install the Vercel CLI** (if you haven't already):
    ```bash
    npm i -g vercel
    ```

2.  **Login to Vercel**:
    ```bash
    vercel login
    ```

3.  **Run the deployment command** from the project root:
    ```bash
    vercel
    ```
    - Follow the prompts (Keep default settings mostly).
    - **Project Name**: `son-of-anton-autonomous-economy` (or your choice).
    - **Framework**: It should auto-detect `Vite`. If not, select `Vite`.
    - **Build Command**: `vite build` (default).
    - **Output Directory**: `dist` (default).

4.  **Production Deployment**:
    Once you are happy with the preview:
    ```bash
    vercel --prod
    ```

## Option 2: Deploy via Git (Continuous Deployment)

1.  Push this code to a Git repository (GitHub, GitLab, or Bitbucket).
2.  Go to your [Vercel Dashboard](https://vercel.com/dashboard) and click **"Add New..."** -> **"Project"**.
3.  Import your Git repository.
4.  Vercel will auto-detect `Vite`.
5.  Click **Deploy**.

## Environment Variables

This project uses `vite.config.ts` to expose environment variables like `GEMINI_API_KEY`.

**IMPORTANT**:
- Go to your Vercel Project Settings > **Environment Variables**.
- Add the following keys (from your `.env` or `.env.local`):
    - `GEMINI_API_KEY` (if used by the app)

**Security Note**:
Your `vite.config.ts` currently exposes `GEMINI_API_KEY` to the client-side bundle via `define`. This means the key will be visible to anyone inspecting the deployed website's code.
- **For a public app**: Do NOT expose private API keys this way. Use backend API routes (e.g., Vercel Functions) to proxy requests to Gemini.
- **For a demo/hackathon**: This is acceptable but risky. Restrict the API key usage in Google Cloud Console if possible.

## Configuration

A `vercel.json` file has been added to ensure proper routing (rewrites to `index.html`) for the SPA.
