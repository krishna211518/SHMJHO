# SHMJHO — Everyday Clarity Assistant

A responsive, installable PWA prototype focused on making everyday information easier to understand.

## Current features
- Futuristic dark Liquid Glass interface with animated AI orb
- Overview, assistant, document desk and research views
- Local demo chat responses with clear demo-mode disclosure
- Quick tools: study helper, translation workflow and message safety checklist
- Local file selection preview (no file upload to a server)
- Browser speech-to-text where supported
- PWA manifest and service worker for install/offline shell

## Run locally
Open `index.html` in a browser, or serve this folder with a local static server.

## Publish with GitHub Pages
In repository Settings → Pages, select **Deploy from a branch**, choose **main** and **/(root)**, then Save.

## Important
This is a front-end prototype. It does not yet connect to a live AI model, live web research, OCR or document parsing. Never put a private API key in browser JavaScript or commit one to this repository. A secure backend/API proxy is required before enabling real AI features.


## SAMJHO Trust & Safety update
- Trust & Safety Center with local message-pattern review.
- Warning indicators for urgency, credential/payment requests, impersonation language, prizes and links.
- Evidence notes stored locally in the browser, with delete controls.
- Batch message review for manual triage.
- Limitations: no live fact-checking, link inspection, sender verification, OCR or AI backend is connected.


## Language behavior
- Product language rules are documented in `LANGUAGE_POLICY.md`.
- The policy is ready to be added to the secure AI backend prompt when live AI is connected.
- The current frontend remains a demo and cannot enforce model-level language switching until that backend is connected.
