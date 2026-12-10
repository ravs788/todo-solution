// Preflight for Playwright API/UI runs: fail once with a clear cause instead of every spec
// failing its own login when the backend is down or was started without development data.
// Kept free of Playwright and JSON imports so `node --test` can exercise it directly.

export type Credentials = { username: string; password: string };

const seededStart = 'For the local backend, start it from the repository root with: ' +
  'bash sh-scripts/run_backend_seeded.sh (Windows: bat-scripts\\run_backend_seeded.bat). ' +
  'Otherwise check E2E_API_BASE_URL.';

export async function assertSeededBackend(apiBaseUrl: string, accounts: Credentials[], timeoutMs = 10_000): Promise<void> {
  const url = `${apiBaseUrl}/auth/login`;
  for (const { username, password } of accounts) {
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, password }),
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (error) {
      if ((error as Error).name === 'TimeoutError') {
        throw new Error(`E2E preflight: login as development account "${username}" at ${url} did not answer within ${timeoutMs} ms. Wait until the backend has finished starting, then rerun.`);
      }
      const cause = (error as { cause?: { code?: string; message?: string } }).cause;
      const reason = cause?.code ?? cause?.message ?? (error as Error).message;
      throw new Error(`E2E preflight: backend is not reachable at ${url} (${reason}). ${seededStart}`);
    }
    await response.body?.cancel();
    if (response.status === 401) {
      throw new Error(
        `E2E preflight: development account "${username}" cannot log in at ${url} (HTTP 401). ` +
        `Usually the backend was started without development data or before the account fixture changed; ` +
        `the account may also have been made inactive. Restarting discards in-memory data. ${seededStart}`
      );
    }
    if (!response.ok) {
      throw new Error(`E2E preflight: login as development account "${username}" at ${url} returned HTTP ${response.status}.`);
    }
  }
}
