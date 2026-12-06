# SAMJHO — Language Policy

## Purpose
SAMJHO should communicate in the language the user is currently using, so users can understand responses naturally.

## Rules
1. English is the fallback language only when no clear language preference or language signal is available.
2. Detect the language and script of every latest meaningful user message.
3. Reply in the same language as that message.
4. Support English, Hindi (Devanagari), Hinglish (Roman Hindi), and other languages the model can reliably understand.
5. If the user writes Hinglish in Roman script, reply in natural Hinglish using Roman script.
6. If the user writes Hindi in Devanagari, reply in Hindi using Devanagari script.
7. If the user writes English, reply in English.
8. If the user switches language, switch immediately with them.
9. For short or unclear messages, continue in the established conversation language unless the message clearly signals a change.
10. Keep technical terms, code, URLs, and product names unchanged where appropriate.
11. Apply this behavior to typed chat, voice chat, greetings, explanations, and all other response types.
12. Do not force English when the user is communicating in another supported language.

## Runtime instruction
At the beginning of every response, determine the language and script of the user's latest meaningful message. Write the entire user-facing response in that language and script. Do not use a fixed account-wide language when the current message clearly indicates another language.

## Important implementation note
This policy is the product specification for the AI layer. The current SAMJHO repository is a front-end demo and does not yet connect to a live AI model. The policy must also be included in the secure backend's system/developer instructions when the AI service is connected. Do not expose API keys in browser code.

## Runtime integration requirements
- The browser detects Devanagari Hindi, common Roman-Hindi/Hinglish signals, and English as a lightweight hint; the backend must independently follow the latest meaningful message.
- The backend receives recent conversation turns so replies can use relevant context.
- Voice input uses browser speech recognition with Hindi or English locale hints. Hinglish is not a universally supported speech locale; recognition depends on the browser/device.
- If the AI endpoint or provider fails, show a clear error. Never silently substitute a demo answer.
- API credentials must remain in backend secrets and must never be placed in frontend JavaScript.
