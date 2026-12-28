# DESIGNING AI

A separate creative studio module prepared to be added to Play and Learn after its standalone build is validated.

## Included now

- Bilingual conversational design assistant using the OpenAI Responses API.
- Real image generation using the OpenAI Images API.
- Real image editing using the OpenAI Images API.
- Project list and saved gallery in browser storage.
- Three.js 3D scene editor with orbit/zoom, primitive creation, material/transform editing, and GLB/OBJ export.
- Optional Meshy text-to-3D task integration.
- Animation motion preview.
- Ten creative modes with mode-specific prompt framing.

## Important deployment architecture

The Play and Learn GitHub Pages site is static. It cannot safely store API keys or run private server code. This app therefore calls a separate Cloudflare Worker backend. API credentials are server-side Worker secrets only; they are never put in frontend JavaScript.

### 1. Deploy the backend

Install Wrangler and log in to Cloudflare from a computer:

```bash
cd backend/designing-ai-worker
npm install -g wrangler
wrangler login
wrangler secret put OPENAI_API_KEY
# Optional, for text-to-3D:
wrangler secret put MESHY_API_KEY
wrangler deploy
```

Copy the deployed Worker URL. Set `ALLOWED_ORIGIN` in Worker variables to the exact GitHub Pages origin before production. Add an appropriate Cloudflare rate-limit rule to protect public endpoints and monitor provider spend.

### 2. Connect the frontend

Before deployment, edit the top of `apps/designing-ai/app.js` and set:

```js
const API_BASE = 'https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev';
```

Do not put provider keys in this file. Only the public Worker URL belongs here.

### 3. Provider requirements

- OpenAI API account and billing for chat, image generation and image editing. The default image model is `gpt-image-1`; default chat model is `gpt-4.1-mini`.
- Optional Meshy API account/key for text-to-3D generation.
- The 3D editor and GLB/OBJ exports work locally in the browser without a provider key.
- Animation Studio currently provides a working local motion preview. AI video generation and rigged character animation are not connected in this first implementation and are not represented as completed features.

## Run locally

Serve the repository root with any static server and open:

`/apps/designing-ai/`

The frontend uses Three.js modules from jsDelivr and Google Fonts. An internet connection is needed for those assets and for the AI backend.

## Current limitations

- Browser localStorage stores saved image data and is subject to browser quota; download important creations.
- Meshy API availability, account entitlement and current task response schema should be verified with a real key before enabling production 3D generation.
- Generated models are loaded from the provider's returned URL; provider CORS and URL lifetime may affect loading.
- This directory is not yet listed in `games.json`. It is intentionally kept separate until standalone validation is complete.
