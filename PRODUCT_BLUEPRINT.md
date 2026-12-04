# SAMJHO — Product Blueprint

**Product:** SAMJHO  
**Tagline:** Understand clearly. Decide confidently.  
**Platforms:** Responsive Web, installable PWA for Android, and Windows desktop-ready web experience  
**Design direction:** Futuristic Liquid Glass, dark-first, accessible, lightweight

## 1. Product purpose

SAMJHO helps people understand everyday information and complete common knowledge tasks in one calm workspace. It should explain, translate, summarize, help with study, organize documents, support research, and help users assess suspicious messages without pretending that automated checks prove whether something is true.

## 2. Product principles

- Clarity before complexity: simple language, clear next steps, no clutter.
- Honest AI: label demo, unavailable, and AI-generated results clearly.
- Privacy by default: do not upload files or message text unless the user knowingly chooses a connected feature.
- Evidence over confidence theatre: show sources and uncertainty for research and verification.
- Student-friendly: readable explanations, learning support, and accessible controls.
- Fast on ordinary phones: responsive layout, small assets, graceful offline shell.

## 3. Core navigation

1. **Home** — quick actions, recent activity, and a central SAMJHO assistant entry point.
2. **AI Assistant** — ask questions, explain concepts, brainstorm, and summarize.
3. **Study Helper** — topic explanations, revision notes, practice questions, and step-by-step learning.
4. **Document Desk** — select documents, preview supported formats, and summarize/extract content when a secure processing service is connected.
5. **Research** — gather web sources, compare claims, and produce a cited summary when live search is connected.
6. **Trust & Safety** — inspect message wording for warning signs, record evidence notes, and provide safe verification steps. It must never label a message definitively genuine/fraudulent from text patterns alone.
7. **Settings** — privacy controls, appearance/accessibility, data clearing, and connection status.

## 4. Design system

- Dark Liquid Glass surfaces with restrained cyan/blue/violet accents.
- One central assistant focus on Home; supporting cards stay compact.
- Consistent spacing, readable type, clear focus states, and reduced-motion support.
- Mobile-first navigation with a compact bottom bar or drawer; desktop sidebar.
- No fake premium locks, dead buttons, decorative clutter, or misleading live-status indicators.

## 5. Technical architecture

### Front end
- Semantic HTML, CSS, and modular JavaScript for the first stable release.
- PWA manifest and service worker for installability and offline app shell.
- Feature modules separated from navigation and presentation.
- All user-generated content escaped before rendering.

### Backend (required before live AI)
- A server-side API proxy for model calls; secrets must never be stored in browser code.
- Authentication is not required for the first local prototype. If accounts are added later, they must be optional and privacy-conscious.
- Rate limits, request validation, safe error messages, and minimal logging.
- Document processing must use explicit user consent and clear retention rules.

### Integrations
- AI model API for assistant and study tasks.
- Search provider for live research and citations.
- Document text extraction service for supported formats.
- No integration should be represented as working until it is configured and tested.

## 6. Release plan

### Release 0 — Foundation
- Preserve the current working project in a backup branch.
- Create a clean implementation branch.
- Define navigation, design tokens, accessibility, and feature contracts.
- Confirm every visible control has a real action or is clearly marked unavailable.

### Release 1 — Front-end MVP
- Rebuild the responsive shell and navigation.
- Implement Home, Assistant demo state, Study Helper demo state, Document Desk local preview, and Trust & Safety local checks.
- Add loading, empty, error, and offline states.
- Test on mobile and desktop sizes.

### Release 2 — Real AI
- Deploy a secure backend.
- Connect assistant and study features through server-side API calls.
- Add clear AI disclosure, request limits, and safe failure handling.

### Release 3 — Research and documents
- Connect web search and show citations for sourced claims.
- Add supported document extraction with file-size/type limits and consent.
- Clearly separate extracted text, AI summaries, and external sources.

### Release 4 — Quality and launch
- Test installability, offline behavior, keyboard access, performance, and mobile layouts.
- Verify deployment and update the service worker cache.
- Publish release notes and a truthful feature-status page.

## 7. Definition of done

A feature is complete only when:
- its control works on supported devices;
- loading, success, empty, and error states are handled;
- privacy and limitations are explained;
- no secrets are exposed in the client;
- the feature has been manually tested in a browser.

## 8. Current status

This document is the approved project direction. Existing prototype code remains preserved on the main branch and in the backup branch. New implementation work happens on `rebuild/samjho-v1` until it has been tested; the live/default branch is not replaced prematurely.


## 9. TFVE feature-parity inventory (from the 47-second screen recording)

The recording shows the TFVE v6.5.0 mobile web interface. This inventory records only visible or explicitly described features; it is not proof that the underlying services work correctly.

### Confirmed in the recording

| TFVE feature | What the recording shows/describes | SAMJHO implementation requirement |
|---|---|---|
| Instant Enemy Audit (V1) | Deterministic checks for Math, Physics, Chemistry, Biology, Calendar and Logic, plus live-source adversarial checking | Build a claim-review workflow with domain-specific checks where technically supported; show method, evidence, uncertainty and unsupported cases. |
| Deep-Proof Mode (V2) | Described as blind Dual-AI consensus, 2-pass appellate cross-examination, deeper live web and academic grounding; marked PRO/locked in the UI | Optional advanced review pipeline only after two independent model calls and source retrieval are genuinely configured. Never imply consensus guarantees truth. |
| Batch Document Scan | Paste a full AI response/paragraph, split it into claims and return a Truth Score (%) | Add multi-claim paste/import workflow. Scores must be explained, evidence-based and never presented as an objective probability of truth. |
| 3D Neural Prism | Interactive-looking 3D logic/neural visual with selectable topic icons; drag instruction is visible | Add an optional lightweight interactive concept visualizer; retain a static fallback for low-powered devices and accessibility. |
| Input and stress-test | Large text input; example text; accepts math, finance, chemistry, biology, citation or AI answer; 0/3000 counter | Add clear input limits, examples, validation and accessible character counter. |
| Output style selector | Forensic, Easy, Debate and Brief styles are visible | Support four explanation formats: detailed forensic, simple, debate/counterargument, and concise brief. |
| Quick audit prompts | Physics Trap, Margin Trap, Chem Balance, Date Trap and Bio Myth chips | Add safe sample test prompts for physics, finance arithmetic, chemical balancing, date/calendar and biology misconceptions. |
| Active Audit Thread | Visible sections include “Hard Proof First (Tier 1)”, “Verbatim & Dual-AI Guard”, and “Full 6-Section Solution” | Show a structured audit report with method, checks, source/quote verification, counterarguments, limitations and conclusion. Exact remaining section names were not legible in this recording and must not be invented. |
| New Chat | Header control | Start a fresh audit session and clearly handle unsaved work. |
| Personal Vault Archive | Search saved claims/topics/verdicts; reopen saved audit threads; re-download full 6-section dossiers | Add searchable saved sessions and exportable reports, with clear local/cloud storage disclosure. |
| Security Vault | Email-linked vault; PBKDF2 password security is claimed in the UI | Account and vault security must be implemented server-side with modern password hashing, secure recovery, rate limits and tested session handling. Do not claim PBKDF2 or any security property until verified in code and deployment. |
| Vault account actions | Login, Create and Recover flows; recovery-key and new-password fields are visible | Implement account creation/login and one-time recovery-key reset only with secure backend support. Do not store passwords or recovery secrets in localStorage. |
| PRO indicator | PRO/lock control is visible; V2 is marked locked | Show feature availability transparently. No fake paywall or inactive purchase control. |

### Header and interaction elements visible

- Version label (TFVE v6.5 / v6.5.0).
- New Chat and Archive controls.
- Email-linked vault/account control.
- PRO/locked indicator.
- A sound/speaker-style toggle (its exact behavior was not demonstrated).

### Not verified by this recording

- Whether V1 audit actually executes every listed deterministic check correctly.
- Whether live web, DOI, arXiv or academic source retrieval succeeds.
- Whether quoted-source verification is accurate and resistant to misleading matches.
- Whether the Dual-AI workflow uses independent models or truly performs two review passes.
- The complete six-section report structure beyond the visible headings.
- Whether archive search, dossier downloads, vault login, account creation, password recovery, and PRO access work end-to-end.
- The speaker toggle's behavior.
- Any additional screens or features not visited during this short recording.

### Implementation and safety rules

1. Treat the recording as a feature reference, not a technical specification or proof of correctness.
2. Build a feature-parity checklist and mark each item as **planned**, **implemented**, **tested**, or **not available**.
3. Never label content “VERIFIED” solely because an AI model agrees. Distinguish deterministic validation, source corroboration, expert consensus, and unresolved claims.
4. Every score must include its calculation/meaning and limitations; avoid false precision.
5. Do not copy TFVE branding, proprietary text, or visual assets. Recreate the useful workflows in SAMJHO's own Liquid Glass design.
6. The video does not show enough of the full site to claim that every TFVE feature has been captured. Additional screens or source code are needed for exhaustive parity.


## 10. First implementation status after the recording

| Feature | Status on `rebuild/samjho-v1` |
|---|---|
| Claim Audit navigation and responsive workspace | Implemented in prototype; browser/device QA still required |
| Forensic / Easy / Debate / Brief styles | Implemented as local report framing |
| Domain selector and sample prompts | Implemented as local labels and examples; not domain-specific proof engines |\n| Simple arithmetic equality checker | Implemented for numeric expressions using +, −, ×, ÷ and parentheses; checks only arithmetic equality, not units or wider claims |
| Paragraph-to-claim splitting | Implemented, capped at 20 segments |
| Six-part structured review | Implemented as a transparent local review template |
| Saved audit archive | Implemented with device-local browser storage |
| TXT dossier export | Implemented |
| Live source / DOI / arXiv verification | Not implemented; backend/search integration required |
| Deterministic STEM proof engines | Not implemented; must be built and tested per domain |
| Independent dual-AI review / V2 | Not implemented |
| Interactive 3D Neural Prism | Decorative visual placeholder only; real interaction is pending |
| Secure email-linked Vault and recovery | Not implemented; requires secure backend and security review |
| PRO subscriptions / entitlement | Not implemented |

The current Claim Audit must be described as a **local review prototype**, not an equivalent of TFVE's claimed live audit engine. The next engineering phase should add real, testable domain-specific checks and a secure source-retrieval backend before enabling any “verified” verdict.


## 8. Local chemistry checker scope

The Claim Audit prototype includes a conservative chemical-equation atom counter. It supports simple neutral formulas with element symbols, integer subscripts, and parenthesized groups, then compares total atom counts on the left and right sides. It reports balanced, unbalanced, or not checked. It does not support ionic charges, hydrates, complex notation, or reaction feasibility. A matching atom count is not proof that a reaction is chemically valid. This remains a local deterministic check, not live research or expert review.


## 9. Voice conversation

The assistant UI includes a browser voice-conversation preview. Where supported, browser SpeechRecognition captures one utterance, the local assistant demo generates a response, SpeechSynthesis speaks it, and recognition resumes after speech ends to avoid listening to its own voice. A stop control cancels both. This is turn-taking browser speech, not a connected live AI voice model or full-duplex realtime conversation. A secure backend and realtime voice service are required before claiming live AI voice capability. Browser support and microphone permissions vary; validate on HTTPS across target devices.


## 11. Limited Physics checker status

The Claim Audit now includes a deliberately narrow symbolic identity checker for speed/velocity, distance/displacement, and time relationships. It recognises a small set of standard formula arrangements and returns NOT CHECKED for unsupported forms. It does not substitute numerical values, validate units, solve arbitrary Physics questions, or verify a complete claim. Unit tests are included under `tests/` and run in the GitHub Actions workflow; implementation status remains **implemented, CI pending** until a successful run is observed.


## Limited Finance checker update
- A narrow simple-interest arithmetic checker is integrated into Claim Audit.
- It accepts only the explicit `SI: P=..., R=...%, T=... years, SI=...` structure; assumes annual rate and years.
- It does not evaluate investment products, returns, risk, fees, taxes, compounding or suitability. Unsupported statements remain unverified.
- Five Node unit tests cover match, mismatch, decimal inputs, unsupported claims and negative-value rejection.


## Release 2 — Secure AI backend foundation (implemented on rebuild branch)
- Added a Node.js server-side proxy for an OpenAI-compatible chat-completions API.
- Added request validation, bounded payloads, timeout handling, basic rate limiting, no request-body logging, and a health endpoint.
- Browser text chat and turn-taking voice now use the server endpoint. Speech input/output still depends on browser speech APIs; this is not realtime full-duplex voice.
- Deployment requires a hosting environment with private `AI_API_KEY` and `AI_MODEL` values, and optionally `AI_BASE_URL`. No provider key is stored in the repository.
- Deployment and real-provider verification remain pending; do not show AI as live until configured and tested.
