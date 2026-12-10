// Count-only local run journal. CI and mutation sandboxes do not publish here.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
function begin() {
  const git = args => { try { return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
  return { id: crypto.randomUUID(), startedAt: new Date().toISOString(), commit: git(['rev-parse', 'HEAD']) || '0'.repeat(40), branch: git(['symbolic-ref', '--short', 'HEAD']) || 'detached', dirty: Boolean(git(['status', '--porcelain'])) };
}
function publish(run, results) {
  if (process.env.CI) return;
  try {
    const dir = path.join(root, 'artifacts/quality-dashboard/local/events');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${run.id}.json`);
    fs.writeFileSync(`${file}.tmp`, JSON.stringify({ schemaVersion: 1, run, results }));
    fs.renameSync(`${file}.tmp`, file);
  } catch (error) { process.stderr.write(`Local quality reporting failed: ${error.message}\n`); }
}
module.exports = { begin, publish, hash };
