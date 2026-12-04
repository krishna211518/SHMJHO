'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const MAX_BODY = 12 * 1024;
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const requests = new Map();
const MIME = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.webp':'image/webp', '.ico':'image/x-icon'
};

function send(res, status, data) {
  res.writeHead(status, {
    'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'same-origin'
  });
  res.end(JSON.stringify(data));
}
function clientKey(req) {
  // Avoid trusting arbitrary forwarded headers unless supplied by the hosting proxy.
  return req.socket.remoteAddress || 'unknown';
}
function rateAllowed(req) {
  const key = clientKey(req), now = Date.now();
  const entry = requests.get(key) || { start: now, count: 0 };
  if (now - entry.start >= WINDOW_MS) { entry.start = now; entry.count = 0; }
  entry.count++;
  requests.set(key, entry);
  if (requests.size > 2000) {
    for (const [k,v] of requests) if (now - v.start > WINDOW_MS) requests.delete(k);
  }
  return entry.count <= MAX_REQUESTS;
}
async function readJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > MAX_BODY) throw Object.assign(new Error('Request too large.'), { status: 413 });
  }
  try { return JSON.parse(body || '{}'); }
  catch { throw Object.assign(new Error('Invalid JSON.'), { status: 400 }); }
}
function cleanMessages(input) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 12) {
    throw Object.assign(new Error('Send between 1 and 12 recent messages.'), { status: 400 });
  }
  return input.map(item => {
    if (!item || !['user','assistant'].includes(item.role) || typeof item.content !== 'string') {
      throw Object.assign(new Error('Invalid message format.'), { status: 400 });
    }
    const content = item.content.trim();
    if (!content || content.length > 4000) throw Object.assign(new Error('Each message must be 1–4000 characters.'), { status: 400 });
    return { role: item.role, content };
  });
}
async function handleChat(req, res) {
  if (!rateAllowed(req)) return send(res, 429, { error: 'Too many requests. Please wait a minute and try again.' });
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  const base = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  if (!apiKey || !model) return send(res, 503, { error: 'AI service is not configured yet. Add AI_API_KEY and AI_MODEL in the hosting environment settings.' });
  let body;
  try { body = await readJson(req); }
  catch (err) { return send(res, err.status || 400, { error: err.message }); }
  let messages;
  try { messages = cleanMessages(body.messages); }
  catch (err) { return send(res, err.status || 400, { error: err.message }); }

  const payload = {
    model,
    temperature: 0.4,
    max_tokens: 900,
    messages: [
      { role: 'system', content: 'You are SAMJHO, a clear, patient, student-friendly assistant. Explain in the language the user uses, with simple steps when useful. Be accurate, distinguish facts from uncertainty, never invent sources, and say when you do not know. For schoolwork, teach rather than merely give unexplained answers. Do not request passwords, OTPs, banking PINs, addresses, or other sensitive personal data. Do not provide dangerous instructions. You are not a substitute for qualified professional advice.' },
      ...messages
    ]
  };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const upstream = await fetch(base + '/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : 502;
      return send(res, status, { error: upstream.status === 429 ? 'AI provider is busy. Try again shortly.' : 'AI provider could not complete the request. Check server configuration and try again.' });
    }
    const answer = result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
    if (typeof answer !== 'string' || !answer.trim()) return send(res, 502, { error: 'AI provider returned an empty response.' });
    return send(res, 200, { reply: answer.trim(), mode: 'live-ai' });
  } catch (err) {
    return send(res, 504, { error: err.name === 'AbortError' ? 'AI request timed out. Please try again.' : 'Could not reach the AI provider.' });
  } finally {
    clearTimeout(timeout);
  }
}
function createServer() {
  return http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok: true, aiConfigured: Boolean(process.env.AI_API_KEY && process.env.AI_MODEL) });
  if (req.method === 'POST' && url.pathname === '/api/chat') return handleChat(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed.' });

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { return send(res, 400, { error: 'Invalid path.' }); }
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + path.sep)) return send(res, 403, { error: 'Forbidden.' });
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'same-origin'
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
});
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, '0.0.0.0', () => {
    const address = server.address();
    process.stdout.write('SAMJHO server listening on ' + (address && address.port || PORT) + '\n');
  });
}

module.exports = { createServer };
