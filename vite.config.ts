import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function resolveAgyExecutable(): string {
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const candidate = path.join(localAppData, 'agy', 'bin', 'agy.exe');
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return 'agy';
}

interface SpawnResult {
  code: number;
  stdout: string;
  stderr: string;
  notFound?: boolean;
}

function runAgyCommand(args: string[], timeoutMs = 15000): Promise<SpawnResult> {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let settled = false;

    const child = spawn(resolveAgyExecutable(), args, {
      shell: false,
      windowsHide: true,
    });

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        resolve({ code: 124, stdout, stderr: stderr || 'agy 실행 시간이 초과되었습니다.' });
      }
    }, timeoutMs);

    child.stdout?.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });

    child.on('error', (err: NodeJS.ErrnoException) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        resolve({
          code: 127,
          stdout,
          stderr: err.message,
          notFound: err.code === 'ENOENT',
        });
      }
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        resolve({ code: code ?? 1, stdout, stderr });
      }
    });
  });
}

function parseAgyModels(raw: string): Array<{ id: string; label: string }> {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const models: Array<{ id: string; label: string }> = [];

  for (const line of lines) {
    if (/^fetching\b/i.test(line)) continue;
    // Actual `agy models` format: "<model-id>\t<Display Name>"
    const tabParts = line.split(/\t+/);
    if (tabParts.length >= 2) {
      const id = tabParts[0].trim();
      const label = tabParts.slice(1).join(' ').trim();
      if (/^[a-zA-Z0-9._-]+$/.test(id) && !seen.has(id.toLowerCase())) {
        seen.add(id.toLowerCase());
        models.push({ id, label: label || id });
        continue;
      }
    }

    const matches = line.match(/\b(?:gemini-[a-z0-9._-]+|orchestrator[a-z0-9._-]*|claude-[a-z0-9._-]+|gpt-[a-z0-9._-]+)\b/gi);
    if (!matches) continue;
    for (const token of matches) {
      const key = token.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      models.push({ id: token, label: token });
    }
  }
  return models;
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
      if (raw.length > 200_000) {
        reject(new Error('요청 크기가 너무 큽니다.'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('잘못된 JSON 요청입니다.'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function localAgyBridgePlugin(): Plugin {
  return {
    name: 'soundcraft-local-agy-bridge',
    configureServer(server) {
      server.middlewares.use('/api/agy/status', async (req, res) => {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method Not Allowed' });
          return;
        }

        const versionRes = await runAgyCommand(['--version'], 5000);
        if (versionRes.notFound || versionRes.code !== 0) {
          sendJson(res, 200, {
            installed: false,
            loggedIn: false,
            version: null,
            models: [],
          });
          return;
        }

        const loginRes = await runAgyCommand(['login', '--status'], 5000);
        const loggedIn = loginRes.code === 0;
        let models: Array<{ id: string; label: string }> = [];

        if (loggedIn) {
          const modelsRes = await runAgyCommand(['models'], 8000);
          if (modelsRes.code === 0) {
            models = parseAgyModels(modelsRes.stdout);
          }
        }

        sendJson(res, 200, {
          installed: true,
          loggedIn,
          version: versionRes.stdout.trim() || 'installed',
          models,
        });
      });

      server.middlewares.use('/api/agy/generate', async (req, res) => {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method Not Allowed' });
          return;
        }

        try {
          const body = await readJsonBody(req);
          const model = typeof body.model === 'string' ? body.model.trim() : '';
          const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';

          if (!prompt) {
            sendJson(res, 400, { error: '프롬프트가 비어 있습니다.' });
            return;
          }
          if (model && !/^[a-zA-Z0-9._-]+$/.test(model)) {
            sendJson(res, 400, { error: '허용되지 않는 모델 이름 형식입니다.' });
            return;
          }

          const args = ['-p', prompt, '--output-format', 'text'];
          if (model) {
            args.push('--model', model);
          }

          const result = await runAgyCommand(args, 90_000);
          if (result.notFound) {
            sendJson(res, 503, {
              error: 'PC에 Antigravity CLI(agy)가 설치되어 있지 않습니다. 설치 후 agy login을 완료해 주세요.',
            });
            return;
          }
          if (result.code !== 0) {
            sendJson(res, 502, {
              error: result.stderr.trim() || result.stdout.trim() || 'agy CLI 실행에 실패했습니다.',
            });
            return;
          }

          sendJson(res, 200, { text: result.stdout.trim() });
        } catch (err) {
          sendJson(res, 500, {
            error: err instanceof Error ? err.message : '로컬 브릿지 처리 중 오류가 발생했습니다.',
          });
        }
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/soundcraft-studio/' : '/',
  plugins: [react(), localAgyBridgePlugin()],
  server: {
    port: 5173,
    open: false,
  },
}));
