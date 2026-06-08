import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { iniToJson, jsonToIni } from '../src/server.js';

test('parses sections', () => {
  const v = iniToJson('[server]\nport=8080\nhost=localhost\n');
  assert.deepEqual(v, { server: { port: '8080', host: 'localhost' } });
});

test('parses bare keys', () => {
  // ini.parse auto-converts true/false to booleans; other values stay strings.
  const v = iniToJson('debug=true\nlog=stderr\n');
  assert.deepEqual(v, { debug: true, log: 'stderr' });
});

test('serializes a flat object', () => {
  const t = jsonToIni({ name: 'x', age: '30' });
  assert.match(t, /name=x/);
});

test('serializes a section', () => {
  const t = jsonToIni({ server: { port: '8080' } });
  assert.match(t, /\[server\]/);
  assert.match(t, /port=8080/);
});

test('round-trip preserves data', () => {
  const orig = { name: 'x', server: { port: '8080', host: 'localhost' } };
  const back = iniToJson(jsonToIni(orig));
  assert.deepEqual(back, orig);
});

test('rejects non-object root', () => {
  assert.throws(() => jsonToIni([1, 2] as unknown as Record<string, unknown>));
});

test('rejects null root', () => {
  assert.throws(() => jsonToIni(null as unknown as Record<string, unknown>));
});

test('parses empty input as empty object', () => {
  assert.deepEqual(iniToJson(''), {});
});

test('ignores comment lines', () => {
  assert.deepEqual(iniToJson('; a comment\na=b\n'), { a: 'b' });
});

test('round-trips nested sections', () => {
  const orig = { a: { b: { c: 'd' } } };
  assert.deepEqual(iniToJson(jsonToIni(orig)), orig);
});
