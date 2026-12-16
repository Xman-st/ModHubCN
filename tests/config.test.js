const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { boot, generated, ui } = require('./harness');

const defaults = {
  toggleKey: 'I',
  toggleModifiers: { ctrl: false, shift: false, alt: false },
  translateModNames: true
};

function start(text, script = generated) {
  return boot(script, ctx => { ctx.game.configText = text; });
}

function checkOptions({ game, CONFIG, translationEnabled }, expected, message) {
  assert.equal(translationEnabled, true, message);
  assert.equal(CONFIG.toggleKey, expected.toggleKey, message);
  assert.equal(CONFIG.translateModNames, expected.translateModNames, message);
  assert.deepEqual({ ...CONFIG.toggleModifiers }, expected.toggleModifiers, message);
  assert.equal(CONFIG.unknownLimit, 1000, message);
  assert.equal(game.fileWrites.length, 0, message);
  assert.equal(game.bindings.length, expected.toggleKey ? 1 : 0, message);
  if (!expected.toggleKey) return;
  const { key, callback, modifiers } = game.bindings[0];
  assert.equal(key, expected.toggleKey, message);
  assert.equal(typeof callback, 'function', message);
  assert.deepEqual({ ...modifiers }, expected.toggleModifiers, message);
}

// 用不同的脚本默认值排除“样例没生效，但静默回退后恰好相同”的情况。
const custom = generated
  .replace('toggleKey: "I"', 'toggleKey: "END"')
  .replace('translateModNames: true', 'translateModNames: false')
  .replace('ctrl: false, shift: false, alt: false', 'ctrl: true, shift: true, alt: true');

test('根目录真实配置样例与默认设置一致，且每个字段都被引擎接受', () => {
  const sample = readFileSync(join(__dirname, '../ModHubCN.config.json'), 'utf8');
  assert.deepEqual(JSON.parse(sample), defaults);
  checkOptions(boot(), defaults);
  checkOptions(start(null, custom), {
    toggleKey: 'END', translateModNames: false,
    toggleModifiers: { ctrl: true, shift: true, alt: true }
  });
  checkOptions(start(sample, custom), defaults);
});

test('关闭名称翻译后界面仍默认汉化，组合键只切换整页，不重读或写入配置', () => {
  const ctx = start('{"toggleKey":"f6","toggleModifiers":{"ctrl":true,"alt":true},"translateModNames":false}');
  const { game } = ctx;
  checkOptions(ctx, {
    toggleKey: 'F6', translateModNames: false,
    toggleModifiers: { ctrl: true, shift: false, alt: true }
  });
  const path = game.modsDir + '/ModHubCN.config.json';
  assert.deepEqual(Array.from(game.fileReads), [path]);
  game.configText = '{"toggleKey":""}';
  const label = game.text('Mod Hub');
  const title = game.text('MOD HUB');
  game.open(label, title);
  game.tick();
  assert.equal(label.Text, 'Mod Hub');
  assert.equal(title.Text, ui['MOD HUB']);
  game.bindings[0].callback();
  game.tick();
  assert.equal(title.Text, 'MOD HUB');
  assert.equal(label.Text, 'Mod Hub');
  assert.equal(ctx.CONFIG.translateModNames, false);
  game.bindings[0].callback();
  game.tick();
  assert.equal(title.Text, ui['MOD HUB']);
  assert.equal(label.Text, 'Mod Hub');
  game.tick(6000);
  assert.equal(ctx.CONFIG.translateModNames, false);
  assert.equal(game.dirCalls, 1);
  assert.deepEqual(Array.from(game.fileReads), [path]);
  assert.equal(game.fileWrites.length, 0);
  assert.equal(game.bindings.length, 1);
});

test('部分配置继承未填的脚本设置，空键禁用，允许小写、数字和宿主键名', () => {
  checkOptions(start('{"toggleModifiers":{"shift":false}}', custom), {
    toggleKey: 'END', translateModNames: false,
    toggleModifiers: { ctrl: true, shift: false, alt: true }
  });
  checkOptions(start('{"toggleModifiers":{"shift":true}}'), {
    ...defaults, toggleModifiers: { ctrl: false, shift: true, alt: false }
  });
  for (const key of ['', 'a', 'Z', '0', '9', 'f1', 'F10', 'f12', 'end', 'Home', 'INSERT', 'num3']) {
    checkOptions(start(JSON.stringify({ toggleKey: key })), { ...defaults, toggleKey: key.toUpperCase() }, key);
  }
});

test('非法字段或类型使整份配置静默失效，不能部分覆盖或修改 unknownLimit', () => {
  const invalid = [
    '', '{', 'null', '[]', 'true', '42', '"I"', '{"toggleKey":"END",}',
    '{"toggleKey":"F2","__proto__":{}}', '{"toggleKey":"F2","constructor":false}',
    '{"toggleKey":"F2","translateModNames":1}', '{"toggleKey":"F2","translateModNames":"false"}',
    '{"toggleKey":"F2","translationEnabled":false}',
    '{"toggleKey":"F2","unknownLimit":0}', '{"toggleKey":"F2","other":true}'
  ];
  for (const toggleKey of [null, 7, true, {}, [], ' ', 'AA', 'Ctrl+I', 'F0', 'F13', 'NUM10', 'UNKNOWN']) {
    invalid.push(JSON.stringify({ translateModNames: false, toggleKey }));
  }
  for (const toggleModifiers of [null, [], 'ctrl', false, { ctrl: 1 }, { shift: 'false' },
    { alt: null }, { ctrl: true, win: false }, { Ctrl: true }]) {
    invalid.push(JSON.stringify({ toggleKey: 'END', translateModNames: false, toggleModifiers }));
  }
  const normal = Array.from(boot().game.logs);
  assert.equal(normal.length, 1);
  assert.match(normal[0], /v0\.30 start/);
  for (const text of invalid) {
    const ctx = start(text);
    checkOptions(ctx, defaults, text);
    assert.deepEqual(Array.from(ctx.game.logs), normal, text);
  }
});

test('文件不存在、接口缺失或读取失败均静默保留默认值，不尝试写文件', () => {
  const cases = [
    ctx => { ctx.getModsDirectory = undefined; },
    ctx => { ctx.getModsDirectory = () => { throw new Error('unavailable'); }; },
    ctx => { ctx.readFile = undefined; },
    ctx => { ctx.readFile = () => { throw new Error('permission denied'); }; },
    ctx => { ctx.readFile = () => undefined; }
  ];
  const missing = boot();
  checkOptions(missing, defaults);
  assert.equal(missing.game.fileReads.length, 1);
  for (const prepare of cases) {
    const ctx = boot(generated, prepare);
    checkOptions(ctx, defaults);
    assert.deepEqual(Array.from(ctx.game.logs), Array.from(missing.game.logs));
  }
});
