'use strict';
// Ejecuta los scripts de la app en un mismo contexto, igual que el navegador,
// y devuelve el valor de `expr` evaluado ahí.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

module.exports = function load(files, expr, globals = {}) {
  const ctx = vm.createContext(globals);
  for (const f of files) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  }
  return vm.runInContext(expr, ctx);
};
