import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { handleAnalyzeRequest } from './analyzeHandler.ts';
import { DEMO_SCENARIOS } from './fallbackScenarios.ts';

// Lightweight .env loader for local development
function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadLocalEnv();

const PORT = Number(process.env.PORT || 3001);

const server = http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'GET' && req.url === '/api/health') {
    const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
    res.writeHead(200);
    res.end(
      JSON.stringify({
        ok: true,
        geminiConfigured,
        activeEngine: geminiConfigured ? 'ai' : 'rules',
        model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
      })
    );
    return;
  }

  if (req.method === 'GET' && req.url === '/api/demos') {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        scenarios: DEMO_SCENARIOS.map(({ id, title, subtitle, badge, channel, sampleContent }) => ({
          id,
          title,
          subtitle,
          badge,
          channel,
          sampleContent,
        })),
      })
    );
    return;
  }

  if (req.method === 'POST' && req.url === '/api/analyze') {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const MAX_BODY_BYTES = 8 * 1024 * 1024;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= MAX_BODY_BYTES) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      if (totalBytes > MAX_BODY_BYTES) {
        res.writeHead(413);
        res.end(JSON.stringify({ error: 'Payload too large.' }));
        return;
      }

      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = raw ? (JSON.parse(raw) as unknown) : {};
        const result = await handleAnalyzeRequest(parsed);
        res.writeHead(result.status);
        res.end(JSON.stringify(result.body));
      } catch {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Malformed JSON request.' }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`[TrustBreak API] listening on http://localhost:${PORT}`);
});
