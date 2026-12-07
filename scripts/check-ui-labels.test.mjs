import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkUiLabels, extractUiLabelBindings } from './check-ui-labels.mjs';
import { extractUiMarkerKeys, parseLocaleFile } from './sync-ui-labels.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('parseLocaleFile handles single quotes, double quotes, escaped quotes, and comments', () => {
  const sample = `
export default {
  // single-line comment with 'fake.key': 'nope'
  'pages.button.save': '保存',
  "pages.button.quote": "L'enregistrement \\"rapide\\"",
  'pages.button.apostrophe': 'Daten\\'prüfung', // trailing comment
  /* block comment
     'ignored.key': 'ignored',
  */
  'pages.button.url': 'https://docs.tiangong.earth',
  'pages.process.lca.analysis.action.run': 'Lancer l\\u2019analyse',
  'pages.process.lca.analysis.action.unicode': 'Test \\u{2019}ok',
};
`;
  const parsed = parseLocaleFile(sample);
  assert.equal(parsed['pages.button.save'], '保存');
  assert.equal(parsed['pages.button.quote'], 'L\'enregistrement "rapide"');
  assert.equal(parsed['pages.button.apostrophe'], "Daten'prüfung");
  assert.equal(parsed['pages.button.url'], 'https://docs.tiangong.earth');
  assert.equal(parsed['pages.process.lca.analysis.action.run'], 'Lancer l\u2019analyse');
  assert.equal(parsed['pages.process.lca.analysis.action.unicode'], 'Test \u2019ok');
  assert.equal(parsed['fake.key'], undefined);
  assert.equal(parsed['ignored.key'], undefined);
});

test('extractUiLabelBindings separates valid bold bindings from orphan markers and ignores code fences', () => {
  const mdx = [
    '---',
    'title: "Test"',
    '---',
    '',
    'Click **Save**{/*ui:pages.button.save*/} then **Select**{/* ui:pages.button.select */}.',
    'Orphan marker here {/*ui:pages.button.orphan*/} without bold text.',
    '```mdx',
    '**Fake**{/*ui:pages.fake*/}',
    '```',
  ].join('\n');

  const { bindings, orphans } = extractUiLabelBindings(mdx);
  assert.deepEqual(bindings, [
    { line: 5, label: 'Save', key: 'pages.button.save' },
    { line: 5, label: 'Select', key: 'pages.button.select' },
  ]);
  assert.equal(orphans.length, 1);
  assert.equal(orphans[0].key, 'pages.button.orphan');
  assert.equal(orphans[0].line, 6);
});

test('4-backtick fences with nested 3-backtick blocks do not blind trailing UI-label checks or key sync', () => {
  const mdx = [
    '---',
    'title: "Fence test"',
    '---',
    '',
    '````mdx',
    '```tsx',
    '**Ignored**{/*ui:pages.ignored*/}',
    '```',
    '````',
    '',
    'Click **Save**{/*ui:pages.button.save*/} or {/*ui:pages.button.orphan*/}.',
  ].join('\n');

  const { bindings, orphans } = extractUiLabelBindings(mdx);
  assert.deepEqual(bindings, [{ line: 11, label: 'Save', key: 'pages.button.save' }]);
  assert.equal(orphans.length, 1);
  assert.equal(orphans[0].key, 'pages.button.orphan');
  assert.equal(orphans[0].line, 11);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-labels-fence-test-'));
  try {
    fs.writeFileSync(path.join(dir, 'page.en.mdx'), mdx, 'utf8');
    const keys = extractUiMarkerKeys(dir);
    assert.deepEqual(keys, ['pages.button.orphan', 'pages.button.save']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('checkUiLabels validates all four locales and reports mismatches, missing keys, and orphans', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-labels-test-'));
  try {
    fs.writeFileSync(path.join(dir, 'page.mdx'), '点击 **保存**{/*ui:pages.button.save*/}。\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'page.en.mdx'), 'Click **Save**{/*ui:pages.button.save*/}.\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'page.de.mdx'), 'Klicken Sie auf **Falsch**{/*ui:pages.button.save*/}.\n', 'utf8');
    fs.writeFileSync(
      path.join(dir, 'page.fr.mdx'),
      'Cliquez sur **Enregistrer**{/*ui:pages.button.missing*/} puis {/*ui:pages.button.save*/}.\n',
      'utf8',
    );

    const manifest = {
      schemaVersion: 1,
      sourceRepo: 'tiangong-lca/platform',
      sourceRef: 'origin/main',
      sourceCommit: '0000000000000000000000000000000000000000',
      labels: {
        'pages.button.save': {
          zh: '保存',
          en: 'Save',
          de: 'Speichern',
          fr: 'Enregistrer',
        },
      },
    };

    const report = checkUiLabels({ contentRoot: dir, manifest });
    assert.equal(report.checkedBindings, 4);
    assert.equal(report.errors.length, 3);
    assert.ok(report.errors.some((e) => e.file === 'page.de.mdx' && e.detail.includes('expected "**Speichern**"')));
    assert.ok(report.errors.some((e) => e.file === 'page.fr.mdx' && e.detail.includes('missing from manifests')));
    assert.ok(report.errors.some((e) => e.file === 'page.fr.mdx' && e.detail.includes('Orphan UI marker')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('repository UI label bindings match manifests/ui-labels/platform-labels.json', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'manifests/ui-labels/platform-labels.json'), 'utf8'),
  );
  const report = checkUiLabels({
    contentRoot: path.join(REPO_ROOT, 'content/docs'),
    manifest,
  });
  assert.deepEqual(report.errors, []);
  assert.ok(report.checkedBindings >= 4, `expected >= 4 verified bindings, got ${report.checkedBindings}`);
});
