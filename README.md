# Text to CAD — Zoo AI

A Next.js web app that generates 3D CAD models from natural-language text prompts using the [Zoo](https://zoo.dev) Text-to-CAD REST API.

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **three.js** with `@react-three/fiber` and `@react-three/drei`
- **Zoo Text-to-CAD API** for AI-powered CAD generation

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure your Zoo API token

1. Get a token from [zoo.dev/account/api-tokens](https://zoo.dev/account/api-tokens).
2. Open `.env.local` and paste your token:
   ```
   ZOO_API_TOKEN=your_token_here
   ```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure (Phase 1)

```
lib/
  zoo/
    types.ts          # TypeScript types for Zoo API and app responses
    client.ts         # Server-only Zoo API helpers (fetch, create, poll)
  generationLock.ts   # In-memory lock for one-at-a-time generation

app/
  api/
    generate/route.ts       # POST – start a new generation
    status/[id]/route.ts    # GET  – poll generation status
  page.tsx                  # Main UI (prompt, viewer, code)
  layout.tsx                # Root layout

components/
  ModelViewer.tsx     # 3D GLB viewer (three.js Canvas)
  KclCodeBlock.tsx    # Read-only KCL code display
  StatusLine.tsx      # Status indicator with elapsed time
  ErrorBox.tsx        # Error message display
```

## Environment Variables

| Variable        | Required | Description                    |
| --------------- | -------- | ------------------------------ |
| `ZOO_API_TOKEN` | Yes      | Zoo API token (server-side only) |

> **Security:** The token is only used in server-side route handlers. It is never exposed to the browser.
