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


## Claim Audit workspace (rebuild branch)
- Claim Audit view with Forensic, Easy, Debate and Brief review styles.
- Auto-detect plus manual Math, Physics, Chemistry, Biology, Finance and Calendar labels.
- Paragraph splitting (up to 20 text segments) and a structured six-part local review.
- Quick sample prompts, 3,000-character input limit, local saved-review search and TXT dossier export.
- Safe arithmetic equality check for simple numeric expressions using +, −, ×, ÷ and parentheses; detects mismatched sides without using eval. It does not validate units or the wider real-world claim.
- Explicit status: local text inspection only. It does not run scientific proof engines, fetch live sources, verify quotations, call two AI models, or produce a reliable truth score.
- Audit archive is stored in browser localStorage on the current device; it is not a secure cloud vault.

## TFVE parity status
The screen recording confirms a wider target feature set, including live-source verification, dual-AI deep review, a 3D concept prism, a six-section dossier, a personal archive, and an email-linked security vault. These are recorded in `PRODUCT_BLUEPRINT.md`. Features that need backend services or stronger verification remain planned, not implemented. The recording does not expose the full site, so it cannot establish exhaustive feature parity.


### Chemistry checker (local prototype)
- Parses simple neutral chemical formulas with element symbols, integer subscripts and parenthesized groups.
- Compares atom counts on both sides of a reaction equation and reports balanced, unbalanced, or not checked.
- Does not support ionic charges, hydrates, complex notation, or validate whether a reaction is chemically feasible.


## Voice conversation preview
- Assistant includes a browser-based, turn-taking voice mode using SpeechRecognition and SpeechSynthesis where supported.
- It listens for one utterance, displays the transcript, speaks the current assistant response, then listens again. Stop control cancels listening and speech.
- Current responses still come from the local demo reply function. This is not a live AI voice model or low-latency full-duplex conversation. A secure backend/realtime voice service is still required for that release.
- Browser support and microphone permission vary; test on supported Chrome versions over HTTPS.


## QA plan
- Added `QA_TEST_PLAN.md` with manual regression cases for arithmetic, chemistry, manual domain overrides, archive/export, and browser voice preview.
- Fixed a manual-domain selection issue so selecting Chemistry explicitly invokes the chemistry checker even when the claim text does not contain chemistry keywords. This change is committed but still requires browser QA.


### Limited Physics formula checker
- Added a narrow symbolic identity check for speed = distance / time, velocity = displacement / time, distance = speed × time, displacement = velocity × time, and the corresponding time rearrangements (including v=d/t notation).
- Unsupported formula shapes are marked NOT CHECKED. This does not substitute values, validate units, solve general Physics problems, or verify the wider claim.
- Added Node.js unit tests and wired them into the GitHub Actions syntax-check workflow. CI must pass before calling the tests successful.

 
### Limited Biology and Calendar checkers
- Biology: checks the standard DNA A–T / C–G pairing statement and a clearly labelled `DNA complement: SEQUENCE = COMPLEMENT` format. Other biology claims remain unchecked.
- Calendar: checks ISO Gregorian dates written as `YYYY-MM-DD is Weekday` (or `falls on Weekday`), including invalid dates and weekday mismatches. Other date formats remain unchecked.
- Automated unit tests cover supported, mismatched, invalid and unsupported cases. CI must pass before these are considered fully tested.


### Limited Finance checker
- Checks only an explicit simple-interest format: `SI: P=1000, R=5%, T=2 years, SI=100`.
- Assumes annual percentage rate and time in years; verifies arithmetic only, not fees, compounding, product terms, risk, returns or whether a financial choice is suitable.
- Unsupported finance claims remain unchecked. This is not financial advice.


## Secure AI backend (rebuild branch)
- Added a Node.js server with a server-side, OpenAI-compatible chat proxy at `/api/chat` and a health endpoint at `/api/health`.
- Browser chat and the existing turn-taking speech interface now request answers from the backend; browser speech recognition and speech synthesis remain device/browser features, not full-duplex streaming.
- Configure `AI_API_KEY` and `AI_MODEL` as private hosting environment variables. Optional `AI_BASE_URL` supports an OpenAI-compatible provider. Never commit a real key.
- Includes input size/shape checks, a basic per-client request limit, request timeout, no chat-body logging, and safe provider error messages.
- Added a Render Blueprint. The backend is not live until the branch is deployed and provider environment variables are configured. No AI provider credentials have been supplied or tested.
