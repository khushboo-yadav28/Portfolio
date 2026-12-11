import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POST as handleContact } from './app/api/contact/route.js';

const root = fileURLToPath(new URL('.', import.meta.url));
loadEnvFile(join(root, '.env.local'));
const port = Number(process.env.PORT || 3000);
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.xml': 'application/xml; charset=utf-8' };
const hits = new Map();

function loadEnvFile(filePath) {
  let content;
  try { content = readFileSync(filePath, 'utf8'); } catch { return; }
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

function reply(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'POST' && url.pathname === '/api/contact') {
    const ip = req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter(time => now - time < 60_000);
    if (recent.length >= 5) return reply(res, 429, { error: 'Please wait a minute before sending another message.' });
    hits.set(ip, [...recent, now]);
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 12_000) return reply(res, 413, { error: 'Your message is too long.' });
    }
    const routeRes = await handleContact(new Request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: raw
    }));
    let data;
    try { data = await routeRes.json(); } catch { data = { error: 'Unexpected response.' }; }
    return reply(res, routeRes.status, data);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return reply(res, 405, { error: 'Method not allowed.' });
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return reply(res, 400, { error: 'Invalid path.' }); }
  const publicFiles = new Set(['index.html', 'styles.css', 'script.js', 'favicon.svg', 'og-image.svg', 'robots.txt', 'Yadav_Khushboo_Resume.pdf']);
  const publicPath = pathname === '/' ? 'index.html' : pathname === '/resume.pdf' ? 'Yadav_Khushboo_Resume.pdf' : pathname.replace(/^\/+/, '');
  if (!publicFiles.has(publicPath)) return reply(res, 404, { error: 'Not found.' });
  const candidate = normalize(join(root, publicPath));
  if (!candidate.startsWith(root)) return reply(res, 403, { error: 'Forbidden.' });
  try {
    const info = await stat(candidate);
    if (!info.isFile()) return reply(res, 404, { error: 'Not found.' });
    const content = await readFile(candidate);
    const ext = extname(candidate);
    const headers = { 'Content-Type': mime[ext] || 'application/octet-stream', 'Content-Length': String(content.length), 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
    if (ext === '.pdf') headers['Content-Disposition'] = 'attachment; filename="Khushboo_Yadav_Resume.pdf"';
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch { reply(res, 404, { error: 'Not found.' }); }
}).listen(port, () => console.log(`Khushboo's portfolio is running at http://localhost:${port}`));
