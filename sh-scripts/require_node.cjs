const { readFileSync } = require('node:fs');
const path = require('node:path');
const required = readFileSync(path.join(__dirname, '../.nvmrc'), 'utf8').trim();
if (process.versions.node.split('.')[0] !== required) {
  throw new Error(`Node ${required} is required; running ${process.version} (${process.execPath}). Run npm ci at the repository root. For Test Explorer, fully quit VS Code and reopen with bash sh-scripts/open_vscode.sh.`);
}
