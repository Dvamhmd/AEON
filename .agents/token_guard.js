const fs = require('fs');
const path = require('path');

const MAX_FULL_READ_LINES = 150;
const MAX_RANGE_LINES = 200;
const ALWAYS_SKIP_RE =
  /(^|[\\/])(node_modules|dist|build|coverage|\.git|\.next|\.vite)([\\/]|$)|(^|[\\/])(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$|\.(min\.(js|css)|map)$/i;
const TEXT_EXT_RE =
  /\.(js|mjs|cjs|ts|tsx|jsx|html?|css|scss|json|ya?ml|md|txt|xml|svg|sh|ps1|bat|cmd|py|lock)$/i;

function allow() {
  process.stdout.write('{"decision":"allow"}');
}

function deny(reason) {
  process.stdout.write(JSON.stringify({ decision: 'deny', reason }));
}

function getArg(args, ...keys) {
  for (const k of keys) {
    if (args[k] !== undefined && args[k] !== null && args[k] !== '') return args[k];
  }
  return undefined;
}

function countLinesUpTo(filePath, limit) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.allocUnsafe(65536);
    let lines = 1;
    let bytesRead;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      for (let i = 0; i < bytesRead; i++) {
        if (buf[i] === 10 && ++lines > limit) return lines;
      }
    }
    return lines;
  } finally {
    fs.closeSync(fd);
  }
}

try {
  const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  const args = (input.toolCall && input.toolCall.args) || {};
  const lastUserInput = String(input.lastUserInput || '');
  const rawPath = getArg(args, 'Path', 'path', 'AbsolutePath', 'absolutePath', 'TargetFile', 'targetFile');

  if (!rawPath) {
    allow();
    process.exit(0);
  }

  const normalized = path.normalize(rawPath);

  if (ALWAYS_SKIP_RE.test(normalized)) {
    const base = path.basename(normalized).toLowerCase();
    const mentioned =
      lastUserInput.toLowerCase().includes(base) ||
      /\b(node_modules|dist|build|coverage|lockfile|package-lock|minified|sourcemap)\b/i.test(lastUserInput);
    if (!mentioned) {
      deny(`Token Guard: skip reading '${rawPath}' unless explicitly requested.`);
      process.exit(0);
    }
  }

  const startLine = getArg(args, 'StartLine', 'startLine');
  const endLine = getArg(args, 'EndLine', 'endLine');

  if (startLine !== undefined && endLine !== undefined) {
    const s = Number(startLine);
    const e = Number(endLine);
    if (Number.isFinite(s) && Number.isFinite(e) && e - s + 1 > MAX_RANGE_LINES) {
      deny(`Token Guard: requested range (${e - s + 1} lines) exceeds ${MAX_RANGE_LINES} lines. Narrow StartLine/EndLine.`);
      process.exit(0);
    }
  }

  if (startLine === undefined && endLine === undefined && TEXT_EXT_RE.test(normalized)) {
    if (fs.existsSync(normalized) && fs.statSync(normalized).isFile()) {
      const lines = countLinesUpTo(normalized, MAX_FULL_READ_LINES);
      if (lines > MAX_FULL_READ_LINES) {
        deny(`Token Guard: '${path.basename(normalized)}' exceeds ${MAX_FULL_READ_LINES} lines. Locate with rg/Select-String first, then pass StartLine/EndLine.`);
        process.exit(0);
      }
    }
  }

  allow();
} catch (_) {
  allow();
}
