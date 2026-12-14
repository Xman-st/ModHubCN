const test = require('node:test');
const assert = require('node:assert/strict');
const { boot, generated, withDictionaries, ui, names } = require('./harness');

test('真实产物逐条命中两层词典，关闭名称汉化后仍可翻译界面', () => {
  const { translate, setTranslateModNames } = boot();
  assert.ok(ui['MOD HUB'] && names['Mod Hub']);
  for (const [key, value] of Object.entries(names)) assert.equal(translate(key), value, key);
  setTranslateModNames(false);
  for (const key of Object.keys(names)) assert.equal(translate(key), null, key);
  for (const [key, value] of Object.entries(ui)) assert.equal(translate(key), value, key);
  assert.equal(translate('mOd HuB'), ui['MOD HUB']);
  assert.equal(translate('← Mod Hub →'), null);
  assert.equal(translate('← MOD HUB →'), '← ' + ui['MOD HUB'] + ' →');
});

test('配置关闭名称汉化时 Mod Integration 保持原名，按 I 往返只改变界面文字', () => {
  const { game } = boot(generated, ctx => {
    ctx.game.configText = '{"translateModNames":false}';
  });
  const name = game.text('Mod Integration');
  const title = game.text('MOD HUB');
  game.open(name, title);
  function checkPage(expected) {
    game.tick();
    assert.equal(title.Text, expected);
    assert.equal(name.Text, 'Mod Integration');
  }
  checkPage(ui['MOD HUB']);
  game.bindings[0].callback();
  checkPage('MOD HUB');
  game.bindings[0].callback();
  checkPage(ui['MOD HUB']);
  assert.ok(!game.logs.some(line => line.includes('unknown:')));
});

test('大小写兜底、箭头、缩进和不间断空格', () => {
  const { translate } = boot();
  assert.equal(translate('Base'), ui.BASE);
  assert.equal(translate('  ←\tbAsE →  '), '  ←\t' + ui.BASE + ' →  ');
  assert.equal(translate('Working\u00a0mode'), ui['Working mode']);
  for (const key of [null, '', '  ', '← →', 'constructor', '__proto__', 'toString']) {
    assert.equal(translate(key), null);
  }
});

test('日志中的连续两个 U+200B 能命中干净键，普通空格不折叠', () => {
  const { game, indexDictionary, translate } = boot();
  const clean = 'Scales values based on enemy resistance specified by difficulty settings';
  const raw = clean.replace('based', '\u200b\u200bbased');
  // 仅在本次模拟环境注入测试译文，词典收录前后都能验证同一个样例。
  indexDictionary({ [clean]: '测试译文' }, false);
  const label = game.text(raw);
  game.open(label);
  game.tick();
  assert.equal(label.Text, '测试译文');
  assert.equal(game.writes, 1);
  assert.ok(!game.logs.some(line => line.includes('unknown:')));
  assert.equal(translate(raw.replace('values ', 'values  ')), null);
});

test('四种零宽字符不影响匹配及箭头、缩进、多行切片，未命中行保留原文', () => {
  const { translate } = boot();
  for (const mark of ['\u200b', '\u200c', '\u200d', '\ufeff']) {
    assert.equal(translate('Ba' + mark + 'se'), ui.BASE);
  }
  const missing = 'Unmapped\u200d probe';
  const raw = '\u200b  ←\t\u200cB\u200daSe\ufeff →  \r\n' + missing + '\n\tHO\u200bME\r\n';
  assert.equal(translate(raw), '  ←\t' + ui.BASE + ' →  \r\n' + missing + '\n\t' + ui.HOME + '\r\n');
});

test('unknown 去掉四种零宽字符后去重，保留普通空格，不回写未命中控件', () => {
  const { game } = boot();
  const raw = ['Un\u200bm\u200cap\u200dped\ufeff probe', 'Unmapped probe', 'Unmapped  probe'];
  const labels = raw.map(text => game.text(text));
  game.open(...labels);
  game.tick();
  game.tick(1000);
  assert.deepEqual(labels.map(label => label.Text), raw);
  assert.equal(game.writes, 0);
  assert.equal(game.fonts, 0);
  assert.deepEqual(Array.from(game.logs).filter(line => line.includes('unknown:')), [
    '[ModHubCN] unknown: Unmapped probe',
    '[ModHubCN] unknown: Unmapped  probe'
  ]);
});

test('BFV 工作模式逐行命中，保留空行、未知行、原行尾和末尾换行', () => {
  const { translate } = boot();
  const first = '- Experimental: Consider critical kills. There may be missing kills.';
  const second = '- Normal: Only monitor kill number, regardless of critical kills. No kills will be missed.';
  assert.ok(ui[first] && ui[second]);
  assert.equal(translate(first + '\r\n' + second), ui[first] + '\r\n' + ui[second]);
  assert.equal(translate(first + '\n\r\n  ???\t\n' + second + '\r\n'),
    ui[first] + '\n\r\n  ???\t\n' + ui[second] + '\r\n');
  assert.equal(translate('???\r\n???'), null);
  assert.equal(translate('Version: 42\nHOME'), '版本: 42\n' + ui.HOME);
});

test('多行原文整串命中时优先，手改词典的自覆盖和缺字标签仍被拦截', () => {
  const protectedKeys = ['SCOUT', 'ENGINEER', 'DRILLER', 'GUNNER', 'BOSCO',
    'MOLLY', 'DORETTA', 'STEEVE', 'BET-C', 'RIVAL TECH DRONE'];
  const invalid = { 'Mod Hub 界面': 'Mod Hub 界面', A: '甲', B: '乙', 'A\nB': '整串' };
  for (const key of protectedKeys) invalid[key] = '不能出现';
  const { translate } = boot(withDictionaries(invalid));
  assert.equal(translate('A\nB'), '整串');
  assert.equal(translate('Mod Hub 界面'), null);
  for (const key of protectedKeys) {
    assert.equal(translate(key), null);
    assert.equal(translate('← ' + key.toLowerCase() + ' →'), null);
  }
});

test('动态规则保留数字、版本后缀和任务名称，非目标格式不命中', () => {
  const { translate } = boot();
  assert.equal(translate('Version: 1.2.3-beta'), '版本: 1.2.3-beta');
  assert.equal(translate('(Current: 007)'), '(当前: 007)');
  assert.equal(translate('Room Viewer (2-12)'), '房间查看器 (2-12)');
  assert.equal(translate('Showing 9 out of 57'), '显示 9 / 共 57');
  assert.equal(translate('Start selected mission (A)'), '开始所选任务 (A)');
  assert.equal(translate('Showing 9 out of 57 extra'), null);
});

test('Active HUD overlay 只翻译 Default，其余配置名保留原样', () => {
  const { translate } = boot();
  assert.equal(translate('Active HUD overlay: Default'), '当前 HUD 覆盖层: 默认');
  for (const profile of ['HOME', 'Default 2', 'My  HUD: v2', '用户 A']) {
    assert.equal(translate('Active HUD overlay: ' + profile), '当前 HUD 覆盖层: ' + profile);
  }
  assert.equal(translate('Active HUD overlay: Test\r\nHOME'), '当前 HUD 覆盖层: Test\r\n' + ui.HOME);
});

test('unknown 按原文去重和转义，部分命中只采漏译行，跳过混合中文和保护词', () => {
  const { game } = boot();
  const multiline = 'Missing "A"\\B\r\nMissing part two\nThird';
  const samples = [multiline, multiline, 'HOME\nOnly the missing line',
    '连杀提示 (BFV)', 'X 位置', 'Mod Hub 界面', 'SCOUT', '12345'];
  game.open(...samples.map(text => game.text(text)));
  game.tick();
  game.tick(1000);
  assert.equal(game.reads, samples.length * 2);
  assert.equal(game.writes, 1);
  assert.equal(game.fonts, 1);
  const messages = Array.from(game.logs).filter(line => line.includes('unknown:'));
  assert.deepEqual(messages, [
    '[ModHubCN] unknown: ' + JSON.stringify(multiline).slice(1, -1),
    '[ModHubCN] unknown: Only the missing line'
  ]);
});

test('只有零宽字符的空行不算命中，完整未译段落按原换行采集一次', () => {
  const { game } = boot();
  const raw = 'Unmapped first\r\n\u200b\u200c\u200d\ufeff\nUnmapped last';
  const clean = 'Unmapped first\r\n\nUnmapped last';
  const block = game.text(raw);
  game.open(block, game.text(clean));
  game.tick();
  assert.equal(block.Text, raw);
  assert.equal(game.writes, 0);
  assert.deepEqual(Array.from(game.logs).filter(line => line.includes('unknown:')), [
    '[ModHubCN] unknown: Unmapped first\\r\\n\\nUnmapped last'
  ]);
});

test('unknown 默认上限 1000，可限制或关闭', () => {
  assert.equal(boot().CONFIG.unknownLimit, 1000);
  for (const limit of [0, 2]) {
    const { game } = boot(generated.replace('unknownLimit: 1000', 'unknownLimit: ' + limit));
    game.open(...['Missing one', 'Missing one', 'Missing two', 'Missing three'].map(s => game.text(s)));
    game.tick();
    assert.equal(game.logs.filter(line => line.includes('unknown:')).length, limit);
  }
});
