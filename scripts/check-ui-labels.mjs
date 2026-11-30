#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectLocale, listMdxFiles, maskFrontmatterAndFences } from './check-editorial.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const ANY_UI_MARKER_REGEX = /\{\/\*\s*ui:([A-Za-z0-9_.-]+)\s*\*\/\}/gu;
const BOUND_UI_MARKER_REGEX = /\*\*([^*\r\n]+?)\*\*\{\/\*\s*ui:([A-Za-z0-9_.-]+)\s*\*\/\}/gu;

export function extractUiLabelBindings(content) {
  const maskedLines = maskFrontmatterAndFences(content);
  const bindings = [];
  const orphans = [];

  for (let idx = 0; idx < maskedLines.length; idx += 1) {
    const line = maskedLines[idx];
    if (!line || !line.includes('ui:')) continue;
    const lineNo = idx + 1;

    const boundEndPositions = new Set();
    BOUND_UI_MARKER_REGEX.lastIndex = 0;
    let match;
    while ((match = BOUND_UI_MARKER_REGEX.exec(line)) !== null) {
      boundEndPositions.add(match.index + match[0].length);
      bindings.push({
        line: lineNo,
        label: match[1],
        key: match[2],
      });
    }

    ANY_UI_MARKER_REGEX.lastIndex = 0;
    while ((match = ANY_UI_MARKER_REGEX.exec(line)) !== null) {
      const endPos = match.index + match[0].length;
      if (!boundEndPositions.has(endPos)) {
        orphans.push({
          line: lineNo,
          key: match[1],
          raw: match[0],
        });
      }
    }
  }

  return { bindings, orphans };
}

export function checkUiLabels({ contentRoot, manifest }) {
  if (!manifest || typeof manifest !== 'object' || typeof manifest.labels !== 'object' || Array.isArray(manifest.labels)) {
    throw new Error('Invalid UI labels manifest: expected an object with a labels map');
  }

  const files = listMdxFiles(contentRoot);
  const errors = [];
  let checkedBindings = 0;

  for (const relativePath of files) {
    const locale = detectLocale(relativePath);
    const content = fs.readFileSync(path.join(contentRoot, relativePath), 'utf8');
    const { bindings, orphans } = extractUiLabelBindings(content);

    for (const orphan of orphans) {
      errors.push({
        file: relativePath,
        line: orphan.line,
        locale,
        key: orphan.key,
        detail: `Orphan UI marker ${orphan.raw} must immediately follow a bold label (**Label**{/*ui:${orphan.key}*/})`,
      });
    }

    for (const binding of bindings) {
      checkedBindings += 1;
      const entry = manifest.labels[binding.key];
      if (!entry || typeof entry !== 'object') {
        errors.push({
          file: relativePath,
          line: binding.line,
          locale,
          key: binding.key,
          detail: `UI label key "${binding.key}" is missing from manifests/ui-labels/platform-labels.json (run node scripts/sync-ui-labels.mjs --platform ../platform)`,
        });
        continue;
      }
      const expected = entry[locale];
      if (typeof expected !== 'string' || expected.length === 0) {
        errors.push({
          file: relativePath,
          line: binding.line,
          locale,
          key: binding.key,
          detail: `UI label key "${binding.key}" has no "${locale}" value in manifest`,
        });
        continue;
      }
      if (binding.label !== expected) {
        errors.push({
          file: relativePath,
          line: binding.line,
          locale,
          key: binding.key,
          detail: `UI label mismatch for "${binding.key}" (${locale}): got "**${binding.label}**", expected "**${expected}**"`,
        });
      }
    }
  }

  return {
    scannedFiles: files.length,
    checkedBindings,
    errors,
  };
}

function parseCliArgs(argv) {
  const args = {
    contentRoot: path.join(REPO_ROOT, 'content/docs'),
    manifestPath: path.join(REPO_ROOT, 'manifests/ui-labels/platform-labels.json'),
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') args.json = true;
    else if (arg === '--content' && argv[i + 1]) args.contentRoot = path.resolve(argv[++i]);
    else if (arg === '--manifest' && argv[i + 1]) args.manifestPath = path.resolve(argv[++i]);
  }
  return args;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = parseCliArgs(process.argv.slice(2));
  const manifest = JSON.parse(fs.readFileSync(args.manifestPath, 'utf8'));
  const report = checkUiLabels({ contentRoot: args.contentRoot, manifest });

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  }

  if (report.errors.length > 0) {
    if (!args.json) {
      console.error(`[check-ui-labels] ${report.errors.length} UI label error(s):`);
      for (const err of report.errors) {
        console.error(`  - ${err.file}:${err.line} [${err.locale}] ${err.detail}`);
      }
    }
    process.exit(1);
  }

  if (!args.json) {
    console.log(
      `[check-ui-labels] ALL GREEN (${report.scannedFiles} MDX files scanned, ${report.checkedBindings} bound UI label(s) verified)`,
    );
  }
}
