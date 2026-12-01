// Written by Kone Tshivhinda & Claude
// Checks src/config.ts: every URL in links uses https:// and site.description, site.name, and site.founder are present.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONFIG = join(ROOT, 'src', 'config.ts');

const parseConfigLinks = () => {
  const source = readFileSync(CONFIG, 'utf8');
  const start = source.indexOf('export const links = {');
  assert.ok(start !== -1, 'src/config.ts must export links');
  const end = source.indexOf('};', start);
  assert.ok(end !== -1, 'src/config.ts links object must be closed');
  const body = source.slice(start, end);
  const entries = [...body.matchAll(/^ {2}(\w+): '([^']+)',$/gm)].map((m) => [m[1], m[2]]);
  assert.ok(entries.length > 0, 'src/config.ts links must contain at least one URL');
  return entries;
};

const parseSiteBlock = () => {
  const source = readFileSync(CONFIG, 'utf8');
  const start = source.indexOf('export const site = {');
  assert.ok(start !== -1, 'src/config.ts must export site');
  const end = source.indexOf('};', start);
  assert.ok(end !== -1, 'src/config.ts site object must be closed');
  return source.slice(start, end);
};

test('every value in links in src/config.ts is an https:// URL', () => {
  const entries = parseConfigLinks();
  for (const [key, value] of entries) {
    assert.ok(value.startsWith('https://'), `links.${key} must start with https:// (got ${value})`);
    const parsed = new URL(value);
    assert.equal(parsed.protocol, 'https:', `links.${key} must use https: protocol`);
    assert.ok(parsed.hostname.length > 0, `links.${key} must have a valid hostname`);
  }
});

test('site in src/config.ts has a non-empty description, name, and founder', () => {
  const body = parseSiteBlock();

  const descMatch = body.match(/\bdescription:\s*(['"])((?:(?!\1)[^\\]|\\.)*)\1/);
  assert.ok(descMatch, 'site.description must be defined as a string literal');
  assert.ok(descMatch[2].trim().length > 0, 'site.description must be a non-empty string');

  const nameMatch = body.match(/\bname:\s*(['"])((?:(?!\1)[^\\]|\\.)*)\1/);
  assert.ok(nameMatch, 'site.name must be defined as a string literal');
  assert.equal(nameMatch[2], 'K-ONE IT SOLUTIONS');

  const founderMatch = body.match(/\bfounder:\s*(['"])((?:(?!\1)[^\\]|\\.)*)\1/);
  assert.ok(founderMatch, 'site.founder must be defined as a string literal');
  assert.equal(founderMatch[2], 'Kone Tshivhinda');
});
