import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { assertSeededBackend } from './seeded-backend-check.ts';

const owner = { username: 'owner', password: 'owner-secret' };
const admin = { username: 'admin', password: 'admin-secret' };
const requests: { url?: string; method?: string; body: unknown }[] = [];
let statusFor: (username: string) => number = () => 200;
let delayMs = 0;
let server: Server;
let apiBaseUrl: string;

async function readJson(request: IncomingMessage) {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
}

before(async () => {
  server = createServer(async (request, response) => {
    let body;
    try {
      body = await readJson(request);
    } catch {
      response.writeHead(400).end('stub expected a JSON body');
      return;
    }
    requests.push({ url: request.url, method: request.method, body });
    if (delayMs) await new Promise(resolve => setTimeout(resolve, delayMs));
    response.writeHead(statusFor(body.username)).end('token-or-error');
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  apiBaseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});
after(() => new Promise<void>(resolve => server.close(() => resolve())));

function reset(status: (username: string) => number, delay = 0) {
  requests.length = 0;
  statusFor = status;
  delayMs = delay;
}

test('passes when every development account logs in, posting each credential to the login endpoint', async () => {
  reset(() => 200);
  await assertSeededBackend(apiBaseUrl, [owner, admin]);
  assert.deepEqual(requests, [
    { url: '/api/auth/login', method: 'POST', body: owner },
    { url: '/api/auth/login', method: 'POST', body: admin }
  ]);
});

test('reports an unseeded backend with the account and the seeded start command on HTTP 401', async () => {
  reset(username => (username === admin.username ? 401 : 200));
  await assert.rejects(assertSeededBackend(apiBaseUrl, [owner, admin]), error => {
    assert.match((error as Error).message, /development account "admin" cannot log in .* \(HTTP 401\)/);
    assert.match((error as Error).message, /may also have been made inactive/);
    assert.match((error as Error).message, /bash sh-scripts\/run_backend_seeded\.sh/);
    assert.doesNotMatch((error as Error).message, /admin-secret/);
    return true;
  });
});

test('stops at the first failing account', async () => {
  reset(() => 401);
  await assert.rejects(assertSeededBackend(apiBaseUrl, [owner, admin]), /"owner"/);
  assert.equal(requests.length, 1);
});

test('reports other login failures with their HTTP status', async () => {
  reset(() => 500);
  await assert.rejects(assertSeededBackend(apiBaseUrl, [owner]), /"owner" .* returned HTTP 500\.$/);
});

test('reports a slow backend as a timeout rather than as unreachable', async () => {
  reset(() => 200, 500);
  await assert.rejects(assertSeededBackend(apiBaseUrl, [owner], 50), error => {
    assert.match((error as Error).message, /"owner" at .* did not answer within 50 ms/);
    assert.doesNotMatch((error as Error).message, /not reachable/);
    return true;
  });
});

test('reports an unreachable backend with the connection error and start command', async () => {
  // A listener that drops every connection fails deterministically, unlike reusing a freed port another process may take.
  const dropping = createServer();
  dropping.on('connection', socket => socket.destroy());
  await new Promise<void>(resolve => dropping.listen(0, '127.0.0.1', resolve));
  const { port } = dropping.address() as AddressInfo;
  try {
    await assert.rejects(
      assertSeededBackend(`http://127.0.0.1:${port}/api`, [owner]),
      /backend is not reachable at http:\/\/127\.0\.0\.1:\d+\/api\/auth\/login \([A-Z][A-Z_]+\)\. .*run_backend_seeded\.sh.*E2E_API_BASE_URL/
    );
  } finally {
    await new Promise<void>(resolve => dropping.close(() => resolve()));
  }
});
