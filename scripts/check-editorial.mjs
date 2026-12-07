#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

export const EDITORIAL_RULES = Object.freeze([
  'banned-phrases',
  'internal-identifiers',
  'forbidden-terminology',
  'empty-image-alt',
  'manual-heading-numbering',
]);

export function detectLocale(relativePath) {
  const normalized = relativePath.split(path.sep).join('/');
  if (normalized.endsWith('.en.mdx')) return 'en';
  if (normalized.endsWith('.de.mdx')) return 'de';
  if (normalized.endsWith('.fr.mdx')) return 'fr';
  return 'zh';
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}

function buildPhraseRegex(phrase, locale) {
  const escaped = escapeRegExp(phrase);
  if (locale === 'zh') {
    return new RegExp(escaped, 'gu');
  }
  const startBoundary = /^[A-Za-z0-9]/u.test(phrase) ? '\\b' : '';
  const endBoundary = /[A-Za-z0-9]$/u.test(phrase) ? '\\b' : '';
  return new RegExp(`${startBoundary}${escaped}${endBoundary}`, 'giu');
}

/**
 * Strip YAML frontmatter and fenced code blocks while preserving line count
 * so every diagnostic points to the exact 1-based source line.
 */
export function maskFrontmatterAndFences(rawContent) {
  const lines = rawContent.split(/\r?\n/u);
  const masked = new Array(lines.length);
  let i = 0;

  if (lines[0]?.trim() === '---') {
    masked[0] = '';
    i = 1;
    while (i < lines.length) {
      masked[i] = '';
      if (lines[i].trim() === '---') {
        i += 1;
        break;
      }
      i += 1;
    }
  }

  let activeFence = null;
  for (; i < lines.length; i += 1) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/u);
    if (!activeFence && fenceMatch) {
      const fenceChar = fenceMatch[1][0];
      const infoString = line.slice(fenceMatch[0].length);
      if (fenceChar === '`' && infoString.includes('`')) {
        masked[i] = line;
        continue;
      }
      activeFence = { char: fenceChar, length: fenceMatch[1].length };
      masked[i] = '';
      continue;
    }
    if (activeFence) {
      masked[i] = '';
      const closeMatch = line.match(
        activeFence.char === '`' ? /^\s*(`{3,})\s*$/u : /^\s*(~{3,})\s*$/u,
      );
      if (closeMatch && closeMatch[1].length >= activeFence.length) {
        activeFence = null;
      }
      continue;
    }
    masked[i] = line;
  }

  return masked;
}

function stripInlineCode(line) {
  return line.replace(/`[^`]*`/gu, (match) => ' '.repeat(match.length));
}

function stripMdxComments(line) {
  return line.replace(/\{\/\*[\s\S]*?\*\/\}/gu, (match) => ' '.repeat(match.length));
}

export function findAppendixStartLine(maskedLines, appendixHeadingText) {
  const target = appendixHeadingText.trim().toLowerCase();
  for (let idx = 0; idx < maskedLines.length; idx += 1) {
    const match = maskedLines[idx].match(/^\s*##\s+(.+?)\s*$/u);
    if (match && match[1].trim().toLowerCase() === target) {
      return idx;
    }
  }
  return maskedLines.length;
}

export function checkEditorialFile({ relativePath, content, termsConfig, terminology }) {
  const locale = detectLocale(relativePath);
  const maskedLines = maskFrontmatterAndFences(content);
  const appendixHeading = termsConfig.appendixHeadings?.[locale] ?? 'Technical reference';
  const appendixStart = findAppendixStartLine(maskedLines, appendixHeading);

  const bannedMatchers = (termsConfig.bannedPhrases?.[locale] ?? []).map((phrase) => ({
    phrase,
    regex: buildPhraseRegex(phrase, locale),
  }));

  const internalMatchers = (termsConfig.internalIdentifiers ?? []).map((pattern) => ({
    pattern,
    regex: new RegExp(pattern, 'gu'),
  }));

  const forbiddenMatchers = [];
  for (const term of terminology?.terms ?? []) {
    const preferred = term[locale];
    const forbiddenList = term.forbidden?.[locale] ?? [];
    for (const variant of forbiddenList) {
      forbiddenMatchers.push({
        termId: term.id,
        preferred,
        variant,
        regex: buildPhraseRegex(variant, locale),
      });
    }
  }

  const manualHeadingRegex = /^\s*#{2,6}\s+(?:[一二三四五六七八九十]+[、.．]\s*|\d+[、.．]\s+)/u;
  const emptyAltRegex = /!\[\s*\]\(/gu;

  const violations = [];

  for (let idx = 0; idx < maskedLines.length; idx += 1) {
    const rawLine = maskedLines[idx];
    if (!rawLine) continue;
    const lineNo = idx + 1;
    const proseLine = stripInlineCode(stripMdxComments(rawLine));

    for (const { phrase, regex } of bannedMatchers) {
      regex.lastIndex = 0;
      const match = regex.exec(proseLine);
      if (match) {
        violations.push({
          rule: 'banned-phrases',
          file: relativePath,
          line: lineNo,
          locale,
          match: match[0],
          detail: `Banned phrase "${phrase}" in ${locale} prose`,
        });
      }
    }

    for (const { termId, preferred, variant, regex } of forbiddenMatchers) {
      regex.lastIndex = 0;
      const match = regex.exec(proseLine);
      if (match) {
        violations.push({
          rule: 'forbidden-terminology',
          file: relativePath,
          line: lineNo,
          locale,
          match: match[0],
          detail: `Forbidden variant "${variant}" for term "${termId}" (use "${preferred}")`,
        });
      }
    }

    if (idx < appendixStart) {
      const bodyLineWithoutComments = stripMdxComments(rawLine);
      for (const { regex } of internalMatchers) {
        regex.lastIndex = 0;
        const match = regex.exec(bodyLineWithoutComments);
        if (match) {
          violations.push({
            rule: 'internal-identifiers',
            file: relativePath,
            line: lineNo,
            locale,
            match: match[0],
            detail: `Internal identifier "${match[0]}" outside final "## ${appendixHeading}" appendix`,
          });
        }
      }
    }

    emptyAltRegex.lastIndex = 0;
    if (emptyAltRegex.test(rawLine)) {
      violations.push({
        rule: 'empty-image-alt',
        file: relativePath,
        line: lineNo,
        locale,
        match: '![](',
        detail: 'Empty Markdown image alt text',
      });
    }

    if (manualHeadingRegex.test(rawLine)) {
      violations.push({
        rule: 'manual-heading-numbering',
        file: relativePath,
        line: lineNo,
        locale,
        match: rawLine.trim(),
        detail: 'Manual numbering in heading',
      });
    }
  }

  return violations;
}

export function listMdxFiles(contentRoot) {
  const results = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.mdx')) {
        results.push(path.relative(contentRoot, fullPath).split(path.sep).join('/'));
      }
    }
  }
  walk(contentRoot);
  return results.sort((a, b) => a.localeCompare(b, 'en'));
}

export function buildBaselineFromViolations(violations) {
  const byRule = {};
  for (const rule of EDITORIAL_RULES) {
    const files = [...new Set(violations.filter((v) => v.rule === rule).map((v) => v.file))].sort((a, b) =>
      a.localeCompare(b, 'en'),
    );
    if (files.length > 0) {
      byRule[rule] = files;
    }
  }
  return byRule;
}

export function evaluateBaseline(violations, baseline = {}) {
  const actualByRule = new Map();
  for (const v of violations) {
    if (!actualByRule.has(v.rule)) actualByRule.set(v.rule, new Set());
    actualByRule.get(v.rule).add(v.file);
  }

  const baselineByRule = new Map();
  for (const [rule, files] of Object.entries(baseline)) {
    baselineByRule.set(rule, new Set(Array.isArray(files) ? files : []));
  }

  const unbaselinedViolations = [];
  const baselinedViolations = [];
  for (const v of violations) {
    if (baselineByRule.get(v.rule)?.has(v.file)) {
      baselinedViolations.push(v);
    } else {
      unbaselinedViolations.push(v);
    }
  }

  const staleBaselineEntries = [];
  for (const [rule, files] of baselineByRule.entries()) {
    const actualFiles = actualByRule.get(rule) ?? new Set();
    for (const file of [...files].sort((a, b) => a.localeCompare(b, 'en'))) {
      if (!actualFiles.has(file)) {
        staleBaselineEntries.push({ rule, file });
      }
    }
  }

  return {
    unbaselinedViolations,
    baselinedViolations,
    staleBaselineEntries,
  };
}

export function checkEditorialCorpus({ contentRoot, termsConfig, terminology, baseline = {} }) {
  const files = listMdxFiles(contentRoot);
  const violations = [];
  for (const relativePath of files) {
    const content = fs.readFileSync(path.join(contentRoot, relativePath), 'utf8');
    violations.push(...checkEditorialFile({ relativePath, content, termsConfig, terminology }));
  }
  const evaluation = evaluateBaseline(violations, baseline);
  return {
    scannedFiles: files.length,
    totalViolations: violations.length,
    violations,
    ...evaluation,
  };
}

function parseCliArgs(argv) {
  const args = {
    updateBaseline: false,
    json: false,
    contentRoot: path.join(REPO_ROOT, 'content/docs'),
    termsPath: path.join(REPO_ROOT, 'scripts/editorial-terms.json'),
    terminologyPath: path.join(REPO_ROOT, 'docs/agents/terminology.json'),
    baselinePath: path.join(REPO_ROOT, 'scripts/editorial-baseline.json'),
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--update-baseline') args.updateBaseline = true;
    else if (arg === '--json') args.json = true;
    else if (arg === '--content' && argv[i + 1]) args.contentRoot = path.resolve(argv[++i]);
    else if (arg === '--baseline' && argv[i + 1]) args.baselinePath = path.resolve(argv[++i]);
  }
  return args;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = parseCliArgs(process.argv.slice(2));
  const termsConfig = JSON.parse(fs.readFileSync(args.termsPath, 'utf8'));
  const terminology = JSON.parse(fs.readFileSync(args.terminologyPath, 'utf8'));

  if (args.updateBaseline) {
    const report = checkEditorialCorpus({
      contentRoot: args.contentRoot,
      termsConfig,
      terminology,
      baseline: {},
    });
    const nextBaseline = buildBaselineFromViolations(report.violations);
    fs.writeFileSync(args.baselinePath, `${JSON.stringify(nextBaseline, null, 2)}\n`, 'utf8');
    const summary = Object.fromEntries(Object.entries(nextBaseline).map(([k, v]) => [k, v.length]));
    console.log(
      `[check-editorial] wrote baseline ${path.relative(REPO_ROOT, args.baselinePath)} (${report.scannedFiles} files scanned): ${JSON.stringify(summary)}`,
    );
    process.exit(0);
  }

  const baseline = fs.existsSync(args.baselinePath)
    ? JSON.parse(fs.readFileSync(args.baselinePath, 'utf8'))
    : {};
  const report = checkEditorialCorpus({
    contentRoot: args.contentRoot,
    termsConfig,
    terminology,
    baseline,
  });

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  }

  const failed = report.unbaselinedViolations.length > 0 || report.staleBaselineEntries.length > 0;
  if (failed) {
    if (!args.json) {
      if (report.unbaselinedViolations.length > 0) {
        console.error(`[check-editorial] ${report.unbaselinedViolations.length} unbaselined editorial violation(s):`);
        for (const v of report.unbaselinedViolations) {
          console.error(`  - ${v.file}:${v.line} [${v.rule}] ${v.detail}`);
        }
      }
      if (report.staleBaselineEntries.length > 0) {
        console.error(
          `[check-editorial] ${report.staleBaselineEntries.length} stale baseline entry(ies) — remove cleaned files from scripts/editorial-baseline.json:`,
        );
        for (const entry of report.staleBaselineEntries) {
          console.error(`  - [${entry.rule}] ${entry.file}`);
        }
      }
    }
    process.exit(1);
  }

  if (!args.json) {
    console.log(
      `[check-editorial] ALL GREEN (${report.scannedFiles} MDX files scanned, ${report.baselinedViolations.length} baselined violation(s), 0 new, 0 stale)`,
    );
  }
}
