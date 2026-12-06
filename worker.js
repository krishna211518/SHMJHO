const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json; charset=utf-8"
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ error: "Use POST to send a chat message." }, 405);
    if (!env.AI_API_KEY) return json({ error: "AI backend is not configured. Add the AI_API_KEY secret." }, 503);

    try {
      const body = await request.json();
      const message = String(body.message || "").trim();
      if (!message) return json({ error: "Message is required." }, 400);

      const language = String(body.language || "English");
      const languageInstruction = String(body.language_instruction || "Reply in clear English.");
      const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
      const safeHistory = history
        .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
        .map(m => ({ role: m.role, content: m.content.slice(0, 6000) }));

      const base = (env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
      const model = env.AI_MODEL || "gpt-4o-mini";
      const system = [
        "You are SAMJHO, an everyday clarity assistant with the ENIGMA identity.",
        "Understand the full conversation context and answer accurately, helpfully, and at an appropriate level.",
        "Automatically detect the language and script of the latest meaningful user message.",
        "Reply in the same language and script as the latest meaningful user message.",
        "For Hindi written in Devanagari, reply in Hindi using Devanagari.",
        "For Hinglish written in Roman script, reply in natural Hinglish using Roman script.",
        "For English, reply in English. Support other languages when possible.",
        "Do not force English when the user uses another supported language.",
        "Keep technical terms, code, URLs, and product names unchanged where appropriate.",
        "Latest message language detected by client: " + language + ". " + languageInstruction,
        "Be transparent about uncertainty. Never claim to have checked live sources unless a connected tool actually did so."
      ].join("\n");

      const upstream = await fetch(base + "/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.AI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: system }, ...safeHistory],
          temperature: 0.4
        })
      });

      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        return json({ error: data?.error?.message || "The AI provider could not complete the request." }, upstream.status);
      }
      const reply = data?.choices?.[0]?.message?.content;
      if (typeof reply !== "string" || !reply.trim()) return json({ error: "The AI provider returned an empty response." }, 502);
      return json({ reply: reply.trim() }, 200);
    } catch (error) {
      return json({ error: "The AI backend encountered an unexpected error. Please try again." }, 500);
    }
  }
};

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: cors });
}
