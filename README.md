# PostPilot

PostPilot turns franchise territory knowledge into locally relevant Google Business Profile content. One click creates a month of copy and original imagery, then uses vision QA to check that every scene is accurate, humane, and ready for the brand team.

Built for OpenAI Build Week 2026 in the **Work & Productivity** category.

## Why this exists

A 20-location franchise needs local content, not 20 copies of the same generic post. Producing that content manually means researching local services, suburbs, species, and seasonality for every market, sourcing an image, reviewing it, and repeating the process every week.

PostPilot converts each territory's structured context into a complete approval-ready post. The product is designed around a real franchise SEO workflow for humane wildlife-control networks.

## The OpenAI pipeline

```mermaid
flowchart LR
  A[Territory context] --> B[GPT-5.6 local copy]
  B --> C[GPT-5.6 visual brief]
  C --> D[GPT Image 2 scene]
  D --> E[Brand overlay]
  E --> F[GPT-5.6 Vision QA]
  F -->|pass| G[Approval queue]
  F -->|fail, max 2| D
```

1. **GPT-5.6 writes local copy.** Structured Outputs enforce a dependable post schema while the prompt controls tone, length, locality, and humane language.
2. **GPT-5.6 creates the visual brief.** A second structured call extracts the species, action, property location, entry point, season, time, and safe distance.
3. **GPT Image 2 generates the scene.** The Image API produces original, photorealistic job-site imagery.
4. **GPT-5.6 Vision performs QA.** The final multimodal check verifies the expected species, technician presence, realistic scene, humane handling, and brand suitability. Failed images are regenerated up to twice.

The implementation follows the current official guidance for [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [GPT Image](https://developers.openai.com/api/docs/guides/image-generation), and [image input with vision](https://developers.openai.com/api/docs/guides/images-vision).

## Competition demo mode

The project boots in demo mode when no API key is present. It uses pre-generated content and imagery so judges can experience the entire product immediately, including the animated generation pipeline, content review, visual QA trace, approval action, territory context, library filters, and brand settings.

Live mode uses the same UI and server flow with real API calls.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

For live generation:

```bash
cp .env.example .env
```

Add `OPENAI_API_KEY`, set `DEMO_MODE=false`, then restart. GPT Image access may require [API organization verification](https://developers.openai.com/api/docs/guides/image-generation#overview).

## Production

```bash
npm run build
npm start
```

The Express server serves the built React application and API from one process. Set `OPENAI_API_KEY`, `DEMO_MODE=false`, and `PORT` in the host environment. The project is ready for Railway, Render, Fly.io, or another Node host with persistent storage.

## What is included

- Responsive franchise content dashboard
- Territory context for Milwaukee, Hamilton, and Atlanta North
- Content library with search and approval filters
- Animated one-click monthly generation flow
- Post preview with branded image overlay and AI trace
- Visual QA evidence panel
- Approve and regenerate controls
- Brand and model settings
- Demo assets generated specifically for this project
- Live GPT-5.6, GPT Image 2, and GPT-5.6 Vision implementation
- Retry-on-QA-failure logic
- Sharp-based output resizing and brand compositing
- Production build and seed-data tests

## Project structure

```text
src/                 React product interface
server/index.ts      Express API and demo/live routing
server/openai.ts     GPT-5.6, GPT Image 2, vision QA, image processing
server/seed.ts       Competition-safe demo data
public/demo/         Project-specific generated demo imagery
SUBMISSION.md        Devpost description, demo script, and checklist
```

## Privacy and production notes

The API key is server-only. A production rollout should replace the in-memory demo store with Postgres and object storage, add authentication and organization roles, persist generation jobs, and connect approved posts to a GBP publishing integration. Those operational layers are deliberately outside the Build Week demo scope.

## Codex

The product architecture, full-stack implementation, demo imagery, tests, and submission materials were created with Codex. Add the official Codex session ID to the Devpost submission field before final submission.
