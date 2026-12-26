'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const load = require('./load.js');

const SHELL = Array.from(load(['sw.js'], 'SHELL', { self: { addEventListener() {} } }));

test('sin internet están todos los archivos que carga index.html', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const used = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => `./${m[1]}`);
  assert.ok(used.includes('./app.js'));
  assert.deepEqual(used.filter(f => !SHELL.includes(f)), []);
});

test('todo lo que se guarda existe', () => {
  assert.deepEqual(SHELL.filter(f => !fs.existsSync(path.join(__dirname, '..', f))), []);
});
