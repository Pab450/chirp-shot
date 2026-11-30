import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const docsDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const FENCED_CODE_BLOCK = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm;
const INLINE_CODE = /`[^`\n]*`/g;
// [text](target) or ![alt](target "optional title")
const MARKDOWN_LINK = /!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const EXTERNAL_TARGET = /^(https?:|mailto:)/i;

function removeCode(markdown) {
  return markdown.replace(FENCED_CODE_BLOCK, '').replace(INLINE_CODE, '');
}

function extractLinkTargets(markdown) {
  return [...removeCode(markdown).matchAll(MARKDOWN_LINK)].map((match) => match[1]);
}

function localPath(target) {
  if (EXTERNAL_TARGET.test(target)) return null;
  const pathWithoutAnchor = target.split('#')[0];
  return pathWithoutAnchor === '' ? null : decodeURIComponent(pathWithoutAnchor);
}

function countH1(markdown) {
  return removeCode(markdown).split('\n').filter((line) => /^# \S/.test(line)).length;
}

// Every Markdown file in docs/ and its subfolders (the user guide lives in guide/<language>/).
const markdownFiles = readdirSync(docsDir, { recursive: true })
  .filter((name) => name.endsWith('.md') && !name.startsWith('node_modules'));

test('docs folder contains Markdown files', () => {
  assert.ok(markdownFiles.length >= 5, `found only ${markdownFiles.join(', ')}`);
});

for (const fileName of markdownFiles) {
  const filePath = join(docsDir, fileName);
  const markdown = readFileSync(filePath, 'utf8');

  test(`${fileName}: every relative link points to an existing file`, () => {
    const missing = extractLinkTargets(markdown)
      .map(localPath)
      .filter((path) => path !== null)
      .filter((path) => !existsSync(resolve(dirname(filePath), path)));
    assert.deepEqual(missing, []);
  });

  test(`${fileName}: has exactly one H1`, () => {
    assert.equal(countH1(markdown), 1);
  });
}

test('extractor keeps the path and drops anchors and titles', () => {
  const markdown = [
    'See [wiring](wiring.md#warnings) and ![photo](img/bird.jpg "A blue tit").',
    'Also [top](#title), [site](https://example.com) and [mail](mailto:a@b.c).',
  ].join('\n');

  const targets = extractLinkTargets(markdown);

  assert.deepEqual(targets, [
    'wiring.md#warnings',
    'img/bird.jpg',
    '#title',
    'https://example.com',
    'mailto:a@b.c',
  ]);
  assert.deepEqual(targets.map(localPath), ['wiring.md', 'img/bird.jpg', null, null, null]);
});

test('extractor ignores links inside code blocks and inline code', () => {
  const markdown = [
    '```text',
    '[fenced](missing-fenced.md)',
    '```',
    '~~~',
    '[tilde](missing-tilde.md)',
    '~~~',
    'Inline `[code](missing-inline.md)` here, and a [real](real.md) link.',
  ].join('\n');

  assert.deepEqual(extractLinkTargets(markdown), ['real.md']);
});

test('extractor returns nothing for empty or link-free input', () => {
  assert.deepEqual(extractLinkTargets(''), []);
  assert.deepEqual(extractLinkTargets('No links. [not a link] (spaced.md)'), []);
});

test('extractor handles a huge document', () => {
  const markdown = '[a](a.md) '.repeat(50_000);
  assert.equal(extractLinkTargets(markdown).length, 50_000);
});

test('H1 counter ignores headings in code blocks and deeper headings', () => {
  const markdown = ['# Title', '## Section', '```', '# not a heading', '```', '#hashtag'].join('\n');
  assert.equal(countH1(markdown), 1);
});
