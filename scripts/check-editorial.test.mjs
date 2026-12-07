import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  checkEditorialCorpus,
  checkEditorialFile,
  detectLocale,
  evaluateBaseline,
} from './check-editorial.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const termsConfig = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'scripts/editorial-terms.json'), 'utf8'));
const terminology = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/agents/terminology.json'), 'utf8'));
const repoBaseline = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'scripts/editorial-baseline.json'), 'utf8'));

test('terminology catalog defines at least 60 complete four-locale concepts', () => {
  assert.ok(Array.isArray(terminology.terms));
  assert.ok(terminology.terms.length >= 60, `expected >= 60 terms, got ${terminology.terms.length}`);
  const seen = new Set();
  for (const term of terminology.terms) {
    assert.ok(term.id && !seen.has(term.id), `duplicate or empty term id: ${term.id}`);
    seen.add(term.id);
    for (const loc of ['zh', 'en', 'de', 'fr']) {
      assert.equal(typeof term[loc], 'string', `missing ${loc} for ${term.id}`);
      assert.ok(term[loc].length > 0, `empty ${loc} for ${term.id}`);
      assert.ok(Array.isArray(term.forbidden?.[loc]), `missing forbidden.${loc} array for ${term.id}`);
    }
    assert.equal(typeof term.definition, 'string');
    assert.ok(term.definition.length > 0);
  }
});

test('detectLocale maps dot-locale MDX filenames accurately', () => {
  assert.equal(detectLocale('database/overview.mdx'), 'zh');
  assert.equal(detectLocale('database/overview.en.mdx'), 'en');
  assert.equal(detectLocale('database/overview.de.mdx'), 'de');
  assert.equal(detectLocale('database/overview.fr.mdx'), 'fr');
});

test('flags banned phrases across zh, en, de, and fr while ignoring code and frontmatter', () => {
  const fixtures = [
    { file: 'sample.mdx', content: '---\ntitle: "请牢记"\n---\n\n本节请牢记建模规则。\n\n```text\n请牢记\n```\n`请牢记`\n', expectedLine: 5 },
    { file: 'sample.en.mdx', content: '---\ntitle: "Guide"\n---\n\nThis seamless workflow works.\n`seamless`\n', expectedLine: 5 },
    { file: 'sample.de.mdx', content: '---\ntitle: "Leitfaden"\n---\n\nDiese Lösung ist glasklar.\n', expectedLine: 5 },
    { file: 'sample.fr.mdx', content: '---\ntitle: "Guide"\n---\n\nCette règle est limpide.\n', expectedLine: 5 },
  ];

  for (const { file, content, expectedLine } of fixtures) {
    const violations = checkEditorialFile({ relativePath: file, content, termsConfig, terminology });
    const banned = violations.filter((v) => v.rule === 'banned-phrases');
    assert.equal(banned.length, 1, `expected 1 banned-phrases violation for ${file}`);
    assert.equal(banned[0].line, expectedLine);
  }
});

test('tracks 4-backtick and 4-tilde fence lengths so nested 3-char fences do not blind trailing prose', () => {
  const backtickDoc = [
    '---',
    'title: "Nested fence"',
    '---',
    '',
    '````mdx',
    '```bash',
    'echo "seamless"',
    '```',
    '````',
    '',
    'This trailing seamless sentence must still be checked.',
  ].join('\n');

  const backtickViolations = checkEditorialFile({
    relativePath: 'sample.en.mdx',
    content: backtickDoc,
    termsConfig,
    terminology,
  }).filter((v) => v.rule === 'banned-phrases');
  assert.equal(backtickViolations.length, 1);
  assert.equal(backtickViolations[0].line, 11);

  const tildeDoc = [
    '---',
    'title: "Nested tilde"',
    '---',
    '',
    '~~~~md',
    '~~~',
    'seamless inside fence',
    '~~~',
    '~~~~',
    '',
    'Trailing seamless text after tilde fence.',
  ].join('\n');

  const tildeViolations = checkEditorialFile({
    relativePath: 'sample.en.mdx',
    content: tildeDoc,
    termsConfig,
    terminology,
  }).filter((v) => v.rule === 'banned-phrases');
  assert.equal(tildeViolations.length, 1);
  assert.equal(tildeViolations[0].line, 11);
});

test('flags internal identifiers in body prose but permits them in the locale appendix', () => {
  const cases = [
    { file: 'p.mdx', heading: '## 技术参考' },
    { file: 'p.en.mdx', heading: '## Technical reference' },
    { file: 'p.de.mdx', heading: '## Technische Referenz' },
    { file: 'p.fr.mdx', heading: '## Référence technique' },
  ];

  for (const { file, heading } of cases) {
    const cleanWithAppendix = [
      '---',
      'title: "Test"',
      '---',
      '',
      'Open Data datasets enter the shared supplier pool.',
      '',
      heading,
      '',
      '| Identifier | Meaning | Where seen |',
      '| --- | --- | --- |',
      '| `state_code` | Runtime access state | Exports and CLI diagnostics |',
      '| `split_by_process_volume` | Default weighting policy | Worker logs |',
    ].join('\n');

    const cleanViolations = checkEditorialFile({
      relativePath: file,
      content: cleanWithAppendix,
      termsConfig,
      terminology,
    });
    assert.equal(cleanViolations.length, 0, `expected 0 violations for ${file} with appendix`);

    const leakingBody = [
      '---',
      'title: "Test"',
      '---',
      '',
      'Open data uses `state_code` = 100 in prose.',
      '',
      heading,
      '',
      '| `split_by_process_volume` | Weighting rule | Worker logs |',
    ].join('\n');

    const bodyViolations = checkEditorialFile({
      relativePath: file,
      content: leakingBody,
      termsConfig,
      terminology,
    });
    const idViolations = bodyViolations.filter((v) => v.rule === 'internal-identifiers');
    assert.equal(idViolations.length, 1, `expected 1 internal-identifiers violation in body of ${file}`);
    assert.equal(idViolations[0].match, 'state_code');
    assert.equal(idViolations[0].line, 5);
  }
});

test('flags forbidden terminology variants, empty image alt text, and manual heading numbering', () => {
  const content = [
    '---',
    'title: "测试"',
    '---',
    '',
    '## 一、数据说明',
    '',
    '这里使用年供应量与基础流。',
    '',
    '![](/assets/docs/deadbeef/sample.png)',
    '',
    '![有效的图片说明](/assets/docs/deadbeef/good.png)',
  ].join('\n');

  const violations = checkEditorialFile({
    relativePath: 'database/test.mdx',
    content,
    termsConfig,
    terminology,
  });

  const byRule = new Map();
  for (const v of violations) {
    byRule.set(v.rule, (byRule.get(v.rule) ?? 0) + 1);
  }
  assert.equal(byRule.get('manual-heading-numbering'), 1);
  assert.equal(byRule.get('forbidden-terminology'), 2);
  assert.equal(byRule.get('empty-image-alt'), 1);
});

test('evaluateBaseline allows baselined files, blocks new ones, and fails stale baseline entries', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'editorial-test-'));
  try {
    fs.writeFileSync(path.join(dir, 'legacy.mdx'), '## 1. Legacy\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'clean.mdx'), '## Clean heading\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'new-bad.mdx'), '## 2. New Bad\n', 'utf8');

    const report = checkEditorialCorpus({
      contentRoot: dir,
      termsConfig,
      terminology,
      baseline: {
        'manual-heading-numbering': ['legacy.mdx', 'clean.mdx'],
      },
    });

    assert.equal(report.baselinedViolations.length, 1);
    assert.equal(report.baselinedViolations[0].file, 'legacy.mdx');
    assert.equal(report.unbaselinedViolations.length, 1);
    assert.equal(report.unbaselinedViolations[0].file, 'new-bad.mdx');
    assert.deepEqual(report.staleBaselineEntries, [
      { rule: 'manual-heading-numbering', file: 'clean.mdx' },
    ]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('repository content passes editorial check with zero unbaselined violations and zero stale baseline entries', () => {
  const report = checkEditorialCorpus({
    contentRoot: path.join(REPO_ROOT, 'content/docs'),
    termsConfig,
    terminology,
    baseline: repoBaseline,
  });
  assert.deepEqual(report.unbaselinedViolations, []);
  assert.deepEqual(report.staleBaselineEntries, []);

  // Sanity-check evaluateBaseline directly on empty baseline
  const emptyEval = evaluateBaseline([], {});
  assert.equal(emptyEval.staleBaselineEntries.length, 0);
});
