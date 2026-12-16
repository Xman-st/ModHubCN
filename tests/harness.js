const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const ui = require('../dict/ui.json');
const names = require('../dict/mod_names.json');
const read = path => readFileSync(join(__dirname, path), 'utf8');
const host = new vm.Script(read('mock-host.js'), { filename: 'mock-host.js' });
const generated = read('../mod/ModHubCN/js/main.js');

function boot(script = generated, prepare = () => {}) {
  const context = vm.createContext({});
  host.runInContext(context);
  prepare(context);
  vm.runInContext(script, context, { filename: 'main.js' });
  return context;
}

// 仅用于测试整串优先级和模拟绕过构建校验的手改包。正常测试均读真实产物。
function withDictionaries(labels, modNames = {}) {
  return read('../src/main.js')
    .replace('/*@UI_DICT@*/ {}', () => JSON.stringify(labels))
    .replace('/*@MOD_NAME_DICT@*/ {}', () => JSON.stringify(modNames));
}

module.exports = { boot, generated, withDictionaries, ui, names };
