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
