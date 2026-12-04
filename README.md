# SAMJHO — Everyday Clarity Assistant

SAMJHO is a responsive, installable web app prototype for understanding study topics, documents, messages and everyday questions. The active development work is on `rebuild/samjho-v1`; the existing `main` branch and live site are intentionally kept separate.

## Implemented in this branch

- Dark, futuristic Liquid Glass interface and installable PWA shell.
- Overview, AI Assistant, Document Desk, Deep Research workspace and Claim Audit.
- Browser speech recognition and speech synthesis for turn-taking voice chat where supported.
- Node.js backend with `GET /api/health` and `POST /api/chat`.
- Server-side OpenAI-compatible chat proxy; provider key stays in hosting environment settings, not browser code.
- Request size/shape validation, basic per-client rate limiting, upstream timeout and safe provider error messages.
- Local Trust & Safety checks and narrow arithmetic, chemistry, physics, biology, calendar and simple-interest checkers.
- Claim Audit styles: Forensic, Easy, Debate and Brief; local archive and TXT export.
- Automated Node.js tests and GitHub Actions workflow.

## Important feature boundaries

- Live AI answers work only after a compatible provider is configured on the deployed backend with private `AI_API_KEY` and `AI_MODEL` environment variables.
- The voice feature is browser-based, turn-taking speech recognition/synthesis. It is not continuous full-duplex real-time voice.
- Document Desk currently previews selected file metadata locally. OCR, document extraction and AI document analysis are not connected.
- Deep Research does not yet fetch live web sources.
- Claim Audit checkers cover only narrow, explicitly supported formats. A passing arithmetic/formula check is not proof that a wider claim is true. Unsupported claims must remain “not checked.”
- The Neural Prism is a visual placeholder, not a working 3D proof engine.
- The archive is browser-local storage, not a secure cloud vault.
- No dual-AI cross-examination or email-linked recovery vault is implemented.

## Run locally

Requires Node.js 20 or newer.

```bash
npm start
```

Open `http://localhost:3000`. Without provider credentials, `/api/health` reports `aiConfigured: false` and chat returns a clear setup-required response.

## Deploy a separate Render service

The `render.yaml` file defines a separate service named `samjho`. It does not update the existing TFVE service.

1. Open the Render Dashboard and choose **New → Blueprint**.
2. Connect the GitHub repository `krishna211518/SHMJHO`.
3. Select branch `rebuild/samjho-v1` and apply the `render.yaml` blueprint.
4. In the new `samjho` service, open **Environment** and add `AI_API_KEY` and `AI_MODEL` as private environment variables. Optionally set `AI_BASE_URL` for an OpenAI-compatible provider.
5. Save and redeploy. Check `/api/health`; it should report `aiConfigured: true` once both required variables exist.
6. Test typed chat and browser voice on HTTPS in a supported browser.

Never paste a real API key into ChatGPT, browser JavaScript, a GitHub file, or a screenshot. Provider account creation and any billing/age requirements should be handled by a parent or guardian where required. Do not use an API key unless the account holder has permission to use it.

## QA

Run:

```bash
npm run check
```

GitHub Actions runs syntax checks and the automated test suite on pushes to `rebuild/samjho-v1`.

## Publish only after review

Do not merge this branch into `main` or replace the existing live site until the separate Render deployment, browser QA, accessibility checks and feature limitations have been reviewed.
