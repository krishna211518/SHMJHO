# SAMJHO — Everyday Clarity Assistant

A responsive, installable PWA prototype with an ENIGMA-inspired secret identity.

## Added capabilities
- Language detection for Devanagari Hindi, Roman Hinglish and English (client-side heuristic).
- Same-language response instructions for Hindi, Hinglish, English and other supported languages in the AI backend prompt.
- Conversation context passed to the AI service (recent messages).
- Hindi/English browser speech input where supported. Hinglish recognition depends on the browser's speech engine.
- ENIGMA identity mark using the ⋈ symbol.
- Clear AI connection and provider error messages; no silent demo fallback.
- Cloudflare Worker backend scaffold using an OpenAI-compatible chat completions API.
- Secure API key handling through Cloudflare Worker secrets (never in frontend files).

## Current frontend features
- Futuristic dark Liquid Glass interface with animated AI orb
- Overview, assistant, document desk, research and trust/safety views
- Quick tools: study helper, translation workflow and message safety checklist
- Local file selection preview (no file upload to a server)
- PWA manifest and service worker for install/offline shell

## Enable the live AI backend

The GitHub Pages frontend is static. It cannot securely store an AI API key or run the backend itself. The Worker scaffold is included, but **live AI will not work until the Worker is deployed and configured**.

1. Create a Cloudflare Worker using the files `worker.js` and `wrangler.toml` (or deploy from this repository with Wrangler).
2. Add the secret `AI_API_KEY` in Cloudflare Worker Settings → Variables and Secrets. Mark it as a Secret. Never put this key in `app.js`, `config.js`, or GitHub.
3. Add Worker environment variables:
   - `AI_BASE_URL` = `https://api.openai.com/v1` (or your provider's OpenAI-compatible base URL)
   - `AI_MODEL` = a model supported by your provider, e.g. `gpt-4o-mini`
4. Set `AI_ENDPOINT` in `config.js` to the deployed Worker URL plus `/chat`, for example `https://samjho-ai.YOUR-SUBDOMAIN.workers.dev/chat`.
5. Redeploy/refresh the GitHub Pages site and test with English, Hindi and Hinglish messages.

With Wrangler, you can deploy from the project folder using `npx wrangler deploy`, then set the key with `npx wrangler secret put AI_API_KEY`. Configure the non-secret variables in the Cloudflare dashboard or Wrangler configuration.

## Voice support notes
Browser speech recognition availability and language quality vary by browser/device. The app requests `hi-IN` when the browser language is Hindi, otherwise `en-IN`. Hinglish is not a separate standard speech-recognition locale and may be transcribed variably.

## Run locally
Open `index.html` in a browser or serve this folder with a local static server. A deployed Worker is required for live AI responses.

## Safety and privacy
- Do not commit API keys or secrets.
- The Worker forwards chat text and recent conversation context to the configured AI provider.
- Avoid sending passwords, OTPs, banking details, or other sensitive information.
- The local message checker is a pattern-based aid, not a definitive fact-checker.
- Live web research, OCR and document parsing are not implemented by this update.

## Related files
- `LANGUAGE_POLICY.md` — complete language behavior specification
- `worker.js` — secure AI proxy backend
- `config.js` — public backend endpoint setting (not a secret)
- `wrangler.toml` — Cloudflare Worker deployment configuration
