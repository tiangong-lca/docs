#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

export const LOCALE_MAP = Object.freeze({
  zh: 'zh-CN',
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
});

const UI_MARKER_REGEX = /\{\/\*\s*ui:([A-Za-z0-9_.-]+)\s*\*\/\}/gu;

function decodeQuotedString(raw, quote) {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '\\' && i + 1 < raw.length) {
      const next = raw[i + 1];
      if (next === quote || next === '\\' || next === "'" || next === '"') {
        out += next;
      } else if (next === 'n') {
        out += '\n';
      } else if (next === 'r') {
        out += '\r';
      } else if (next === 't') {
        out += '\t';
      } else if (next === 'u' && /^[0-9a-fA-F]{4}$/u.test(raw.slice(i + 2, i + 6))) {
        out += String.fromCharCode(Number.parseInt(raw.slice(i + 2, i + 6), 16));
        i += 5;
        continue;
      } else if (next === 'u' && raw[i + 2] === '{') {
        const closeBrace = raw.indexOf('}', i + 3);
        const hex = closeBrace > i + 3 ? raw.slice(i + 3, closeBrace) : '';
        if (/^[0-9a-fA-F]{1,6}$/u.test(hex)) {
          out += String.fromCodePoint(Number.parseInt(hex, 16));
          i = closeBrace;
          continue;
        }
        out += next;
      } else {
        out += next;
      }
      i += 1;
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Parse flat `'key': 'value'` / `"key": "value"` TypeScript locale dictionaries
 * from platform/src/locales/<locale>/*.ts.
 */
export function parseLocaleFile(sourceText) {
  const entries = {};
  // Strip single-line // comments outside quoted strings and /* */ block comments
  const lines = sourceText.split(/\r?\n/u);
  const cleanedLines = lines.map((line) => {
    let inQuote = null;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (inQuote) {
        if (ch === '\\') {
          i += 1;
        } else if (ch === inQuote) {
          inQuote = null;
        }
      } else if (ch === "'" || ch === '"') {
        inQuote = ch;
      } else if (ch === '/' && line[i + 1] === '/') {
        return line.slice(0, i);
      }
    }
    return line;
  });
  const cleaned = cleanedLines.join('\n').replace(/\/\*[\s\S]*?\*\//gu, '');

  const pairRegex = /(['"])((?:\\.|(?!\1)[^\\\r\n])+)\1\s*:\s*(['"])((?:\\.|(?!\3)[^\\\r\n])*)\3/gu;
  let match;
  while ((match = pairRegex.exec(cleaned)) !== null) {
    const key = decodeQuotedString(match[2], match[1]);
    const value = decodeQuotedString(match[4], match[3]);
    entries[key] = value;
  }
  return entries;
}

function stripFencedCodeAndFrontmatter(raw) {
  const lines = raw.split(/\r?\n/u);
  let i = 0;
  if (lines[0]?.trim() === '---') {
    i = 1;
    while (i < lines.length && lines[i].trim() !== '---') i += 1;
    i += 1;
  }
  let fence = null;
  const kept = [];
  for (; i < lines.length; i += 1) {
    const line = lines[i];
    const m = line.match(/^\s*(`{3,}|~{3,})/u);
    if (!fence && m) {
      fence = m[1][0];
      continue;
    }
    if (fence) {
      const close = fence === '`' ? /^\s*`{3,}\s*$/u : /^\s*~{3,}\s*$/u;
      if (close.test(line)) fence = null;
      continue;
    }
    kept.push(line);
  }
  return kept.join('\n');
}

export function extractUiMarkerKeys(contentRoot) {
  const keys = new Set();
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && entry.name.endsWith('.mdx')) {
        const text = stripFencedCodeAndFrontmatter(fs.readFileSync(full, 'utf8'));
        UI_MARKER_REGEX.lastIndex = 0;
        let match;
        while ((match = UI_MARKER_REGEX.exec(text)) !== null) {
          keys.add(match[1]);
        }
      }
    }
  }
  walk(contentRoot);
  return [...keys].sort((a, b) => a.localeCompare(b, 'en'));
}

function gitRun(repoDir, args) {
  return execFileSync('git', ['-C', repoDir, ...args], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

export function loadPlatformLocales(platformDir, ref = 'origin/main') {
  const sourceCommit = gitRun(platformDir, ['rev-parse', ref]).trim();
  const dictionaries = {};

  for (const [docLocale, platformLocale] of Object.entries(LOCALE_MAP)) {
    const treePath = `src/locales/${platformLocale}/`;
    const fileList = gitRun(platformDir, ['ls-tree', '--name-only', ref, treePath])
      .split(/\r?\n/u)
      .map((line) => line.trim())
      .filter((line) => line.endsWith('.ts'));

    const merged = {};
    for (const filePath of fileList) {
      const content = gitRun(platformDir, ['show', `${ref}:${filePath}`]);
      Object.assign(merged, parseLocaleFile(content));
    }
    dictionaries[docLocale] = merged;
  }

  return { sourceCommit, dictionaries };
}

export function syncUiLabels({
  platformDir = path.resolve(REPO_ROOT, '../platform'),
  ref = 'origin/main',
  contentRoot = path.join(REPO_ROOT, 'content/docs'),
  outputPath = path.join(REPO_ROOT, 'manifests/ui-labels/platform-labels.json'),
} = {}) {
  const referencedKeys = extractUiMarkerKeys(contentRoot);
  const { sourceCommit, dictionaries } = loadPlatformLocales(platformDir, ref);

  const missing = [];
  const labels = {};
  for (const key of referencedKeys) {
    const entry = {};
    for (const docLocale of Object.keys(LOCALE_MAP)) {
      const val = dictionaries[docLocale]?.[key];
      if (typeof val !== 'string' || val.length === 0) {
        missing.push(`${key} (${docLocale} / ${LOCALE_MAP[docLocale]})`);
      } else {
        entry[docLocale] = val;
      }
    }
    labels[key] = entry;
  }

  if (missing.length > 0) {
    throw new Error(`Missing platform UI label(s) for referenced key(s) at ${ref} (${sourceCommit}): ${missing.join(', ')}`);
  }

  const manifest = {
    schemaVersion: 1,
    sourceRepo: 'tiangong-lca/platform',
    sourceRef: ref,
    sourceCommit,
    labels,
  };

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  return manifest;
}

function parseCliArgs(argv) {
  const args = {
    platformDir: path.resolve(REPO_ROOT, '../platform'),
    ref: 'origin/main',
    contentRoot: path.join(REPO_ROOT, 'content/docs'),
    outputPath: path.join(REPO_ROOT, 'manifests/ui-labels/platform-labels.json'),
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--platform' && argv[i + 1]) args.platformDir = path.resolve(argv[++i]);
    else if (arg === '--ref' && argv[i + 1]) args.ref = argv[++i];
    else if (arg === '--content' && argv[i + 1]) args.contentRoot = path.resolve(argv[++i]);
    else if (arg === '--output' && argv[i + 1]) args.outputPath = path.resolve(argv[++i]);
  }
  return args;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = parseCliArgs(process.argv.slice(2));
  const manifest = syncUiLabels(args);
  const count = Object.keys(manifest.labels).length;
  console.log(
    `[sync-ui-labels] synced ${count} key(s) from ${manifest.sourceRepo}@${manifest.sourceCommit.slice(0, 8)} into ${path.relative(REPO_ROOT, args.outputPath)}`,
  );
}
