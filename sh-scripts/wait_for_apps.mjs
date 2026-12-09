// Bounded HTTP readiness; no extra npm dependency or global installation.
const urls = process.argv.slice(2);
if (!urls.length) throw new Error('Supply at least one HTTP readiness URL');
const deadline = Date.now() + 180_000;
for (const url of urls) {
  let ready = false;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
      await response.body?.cancel();
      if (response.ok) { ready = true; break; }
    } catch { /* Retry until the shared startup deadline. */ }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  if (!ready) throw new Error(`Readiness deadline exceeded: ${url}`);
}
