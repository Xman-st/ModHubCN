const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { boot, generated, ui, names } = require('./harness');

// 默认宿主只提供 FindFirstOf。多实例用例自行安排枚举顺序。
function bootWithMenus() {
  return boot(generated, ctx => {
    const { game } = ctx;
    game.menus = [];
    ctx.FindAllOf = name => {
      game.lookups++;
      game.ueCalls++;
      return name === 'ModHub_C' ? game.menus.slice() : [];
    };
  });
}

function addMenu(game, label) {
  game.open(label);
  game.menus.push(game.root);
  return game.root;
}

test('I 切换整个 Mod Hub，下一批按控件恢复标题和名称的真实原文', () => {
  const { game, CONFIG } = boot();
  assert.equal(CONFIG.translateModNames, true);
  assert.equal(game.timers.length, 1);
  assert.equal(game.bindings.length, 1);
  const { key, callback } = game.bindings[0];
  assert.equal(key, 'I');
  const raw = '  ← dAmAgE\u00a0MeTeR →\t';
  const title = game.text('MOD HUB');
  const list = game.text('Mod Hub');
  const name = game.text(raw);
  const existing = game.text(names['Damage Meter']);
  game.open(title, list, name, existing);
  game.tick();
  assert.equal(title.Text, ui['MOD HUB']);
  assert.equal(list.Text, names['Mod Hub']);
  assert.equal(name.Text, '  ← ' + names['Damage Meter'] + ' →\t');
  assert.equal(game.writes, 3);
  const lookups = game.lookups;
  callback();
  assert.equal(game.lookups, lookups);
  assert.equal(game.writes, 3);
  assert.equal(CONFIG.translateModNames, true);
  assert.equal(game.tick().writes, 3);
  assert.equal(title.Text, 'MOD HUB');
  assert.equal(list.Text, 'Mod Hub');
  assert.equal(name.Text, raw);
  assert.equal(existing.Text, names['Damage Meter']);
  callback();
  assert.equal(game.tick().writes, 3);
  assert.equal(title.Text, ui['MOD HUB']);
  assert.equal(list.Text, names['Mod Hub']);
  assert.equal(game.bindings.length, 1);
  assert.ok(!game.logs.some(line => line.includes('unknown:')));
});

test('没有菜单时按 I 不查根，打开菜单后也不会补执行', () => {
  const ctx = boot();
  const { game } = ctx;
  game.bindings[0].callback();
  assert.equal(game.lookups, 0);
  assert.equal(ctx.translationEnabled, true);
  const label = game.text('Mod Hub');
  game.open(label);
  game.tick();
  game.tick(1000);
  assert.equal(label.Text, names['Mod Hub']);
});

test('扫描后刚关闭、已失效或无法确认可见时，按键无效且不延后执行', () => {
  const cases = [
    ['折叠', w => { w.Visibility = 1; }],
    ['隐藏', w => { w.Visibility = 2; }],
    ['未知枚举', w => { w.Visibility = 99; }],
    ['无可见性', w => { w.Visibility = null; }],
    ['缺少 IsValid', w => { w.IsValid = undefined; }],
    ['IsValid 抛错', w => { w.IsValid = () => { throw new Error('expired'); }; }],
    ['可见性读取抛错', w => {
      Object.defineProperty(w, 'Visibility', { configurable: true, get() { throw new Error('expired'); } });
    }],
    ['已失效', w => { w.valid = false; }]
  ];
  for (const target of ['ModHub', 'RootWidget']) {
    for (const [reason, change] of cases) {
      const ctx = boot();
      const { game } = ctx;
      const label = game.text('HOME');
      const panel = game.open(label);
      game.tick();
      const widget = target === 'ModHub' ? game.root : panel;
      const isValid = widget.IsValid;
      const lookups = game.lookups;
      const message = target + ' ' + reason;
      // 在两次扫描之间关闭再打开，按键时不能只看上一轮缓存的可见性。
      change(widget);
      game.bindings[0].callback();
      assert.equal(ctx.translationEnabled, true, message);
      assert.equal(game.lookups, lookups, message);
      assert.equal(game.stale, 0, message);
      delete widget.Visibility;
      widget.Visibility = 0;
      widget.valid = true;
      widget.IsValid = isValid;
      game.tick(1000);
      assert.equal(label.Text, ui.HOME, message);
      assert.equal(game.writes, 1, message);
    }
  }
});

test('RootWidget 已移除则忽略按键，恢复为可见且不响应点击时可以切换', () => {
  const ctx = boot();
  const { game } = ctx;
  const label = game.text('Mod Hub');
  const panel = game.open(label);
  game.tick();
  const tree = game.root.WidgetTree;
  tree.RootWidget = null;
  game.bindings[0].callback();
  assert.equal(ctx.translationEnabled, true);
  tree.RootWidget = panel;
  game.root.Visibility = 3;
  panel.Visibility = 4;
  game.tick(1000);
  assert.equal(label.Text, names['Mod Hub']);
  game.bindings[0].callback();
  game.tick();
  assert.equal(ctx.translationEnabled, false);
  assert.equal(label.Text, 'Mod Hub');
  panel.Visibility = 2;
  game.bindings[0].callback();
  panel.Visibility = 0;
  game.tick(1000);
  assert.equal(ctx.translationEnabled, false);
  assert.equal(label.Text, 'Mod Hub');
});

test('热键不可用或注册失败时仍可翻译，手动配置可关闭热键和名称汉化', () => {
  for (const bind of [undefined, () => { throw new Error('unavailable'); }, () => false]) {
    const { game } = boot(generated, ctx => { ctx.RegisterKeyBind = bind; });
    game.open(game.text('HOME'), game.text('Mod Hub'));
    game.tick();
    assert.equal(game.writes, 2);
    assert.ok(game.logs.some(line => line.includes('key unavailable')));
  }
  const script = generated
    .replace('toggleKey: "I"', 'toggleKey: ""')
    .replace('translateModNames: true', 'translateModNames: false');
  const { game } = boot(script);
  assert.equal(game.bindings.length, 0);
  const original = game.text('Mod Hub');
  const title = game.text('MOD HUB');
  game.open(title, original);
  game.tick();
  assert.equal(original.Text, 'Mod Hub');
  assert.equal(title.Text, ui['MOD HUB']);
  assert.ok(!game.logs.some(line => line.includes('unknown:')));
});

test('同一控件有一轮读不到 Text，恢复后仍能还原原文', () => {
  const { game } = boot();
  const raw = '  dAMAge METER\t';
  const label = game.text(raw);
  game.open(label);
  game.tick();
  assert.notEqual(label.Text, raw);
  label.unreadable = true;
  game.tick(1000);
  assert.equal(game.reads, 2);
  label.unreadable = false;
  game.tick(1000);
  game.bindings[0].callback();
  game.tick();
  assert.equal(label.Text, raw);
  assert.equal(game.writes, 2);
});

test('控件被复用时以新内容为准，手动写入的中文不被错误还原', () => {
  const { game } = boot();
  const label = game.text('Mod Hub');
  game.open(label);
  game.tick();
  label.Text = 'Damage Meter';
  game.tick(1000);
  assert.equal(label.Text, names['Damage Meter']);
  game.bindings[0].callback();
  game.tick();
  assert.equal(label.Text, 'Damage Meter');
  game.bindings[0].callback();
  game.tick();
  label.Text = '自定义中文';
  game.bindings[0].callback();
  game.tick();
  assert.equal(label.Text, '自定义中文');
});

test('无根和明确隐藏时退避，重新可见后扫描，枚举 0、3、4 和未知值不跳过', () => {
  const { game } = boot();
  for (let i = 0; i < 20; i++) game.tick();
  assert.equal(game.lookups, 1);
  const label = game.text('HOME');
  const panel = game.open(label);
  game.root.Visibility = 2;
  game.tick(500);
  game.tick(500);
  assert.equal(game.reads, 0);
  game.root.Visibility = 3;
  panel.Visibility = 1;
  game.tick(500);
  assert.equal(game.reads, 0);
  panel.Visibility = 4;
  game.tick(500);
  assert.equal(label.Text, ui.HOME);
  game.root.Visibility = 0;
  panel.Visibility = null;
  label.Text = 'BASE';
  game.tick(1000);
  assert.equal(label.Text, ui.BASE);
});

test('多实例先选可见菜单，同等可见时选较新的，跳过 Default__、无树和失效候选', () => {
  const { game } = bootWithMenus();
  const old = game.text('HOME');
  const fresh = game.text('Base');
  addMenu(game, old);
  addMenu(game, fresh);
  addMenu(game, game.text('HOME')).Visibility = 2;
  addMenu(game, game.text('HOME')).WidgetTree.RootWidget.Visibility = 1;
  addMenu(game, game.text('HOME')).Visibility = null;
  const cdo = addMenu(game, game.text('HOME'));
  cdo.GetFullName = () => 'ModHub_C /Game/UI/ModHub.Default__ModHub_C';
  addMenu(game, game.text('HOME')).WidgetTree = null;
  addMenu(game, game.text('HOME')).WidgetTree.RootWidget = null;
  addMenu(game, game.text('HOME')).WidgetTree.RootWidget.valid = false;
  addMenu(game, game.text('HOME')).valid = false;
  game.tick();
  assert.equal(game.lookups, 1);
  assert.equal(game.reads, 1);
  assert.equal(old.Text, 'HOME');
  assert.equal(fresh.Text, ui.BASE);
  assert.equal(game.stale, 0);
  game.bindings[0].callback();
  game.tick();
  assert.equal(fresh.Text, 'Base');
});

test('FindFirstOf 只返回 Default__ 或无树对象时不翻译、不响应 I，合法实例出现后恢复', () => {
  const ctx = boot();
  const { game } = ctx;
  const template = game.text('Home');
  game.open(template);
  game.root.GetFullName = () => 'ModHub_C /Game/UI/ModHub.Default__ModHub_C';
  game.tick();
  game.bindings[0].callback();
  game.open();
  game.root.WidgetTree = null;
  game.tick(1000);
  game.bindings[0].callback();
  assert.equal(ctx.translationEnabled, true);
  assert.equal(game.reads, 0);
  const label = game.text('Base');
  game.open(label);
  for (let i = 0; i < 8 && !game.writes; i++) game.tick(500);
  assert.equal(template.Text, 'Home');
  assert.equal(label.Text, ui.BASE);
});

test('缓存菜单或其根面板隐藏后，新可见实例能接管扫描和按键', () => {
  for (const hidePanel of [false, true]) {
    const ctx = bootWithMenus();
    const { game } = ctx;
    const old = game.text('Home');
    const cached = addMenu(game, old);
    game.tick();
    assert.equal(old.Text, ui.HOME);
    const lookups = game.lookups;
    const target = hidePanel ? cached.WidgetTree.RootWidget : cached;
    target.Visibility = 2;
    const current = game.text('Base');
    addMenu(game, current);
    game.bindings[0].callback();
    assert.equal(ctx.translationEnabled, true);
    assert.equal(game.lookups, lookups);
    for (let i = 0; i < 8 && current.Text === 'Base'; i++) game.tick(500);
    assert.equal(current.Text, ui.BASE);
    game.bindings[0].callback();
    game.tick();
    assert.equal(current.Text, 'Base');
    assert.equal(old.Text, ui.HOME);
  }
});

function advanceTimers(game, ms) {
  const until = game.now + ms;
  while (game.now < until) game.tick(Math.min(20, until - game.now));
}

for (const original of [false, true]) {
  for (const delayed of [false, true]) {
    const mode = original ? '原文模式' : '汉化模式';
    const arrival = delayed ? '新菜单在 post 后 2.5 秒才出现' : '首次枚举即返回 [新, 旧]';
    test(`切图前${mode}，旧菜单一直可见，${arrival}，切到新菜单并停止复查`, () => {
      const ctx = bootWithMenus();
      const { game } = ctx;
      const toggle = game.bindings[0].callback;
      // 预留较小的模拟地址，直到指定时刻才让新菜单出现在枚举中。
      const current = game.text('MOD HUB');
      game.open(current);
      const fresh = game.root;
      const previous = game.text('Home');
      const old = addMenu(game, previous);
      game.tick();
      assert.equal(previous.Text, ui.HOME);
      if (original) {
        toggle();
        game.tick();
        assert.equal(previous.Text, 'Home');
      }
      const oldText = previous.Text;
      const before = game.lookups;
      game.preMap({});
      game.postMap({});
      if (!delayed) game.menus = [fresh, old];
      advanceTimers(game, 1800);
      assert.equal(game.lookups, before + 1);
      if (delayed) {
        advanceTimers(game, 700);
        game.menus = [fresh, old];
      }
      const first = game.lookups;
      advanceTimers(game, 5000);
      if (delayed) assert.ok(game.lookups > first, '恢复窗口内须重新枚举迟到的菜单');
      assert.equal(game.lookups - before, delayed ? 2 : 1, '新根接管后不再复查');
      assert.equal(ctx.translationEnabled, !original);
      assert.equal(current.Text, original ? 'MOD HUB' : ui['MOD HUB']);
      const stable = game.lookups;
      toggle();
      game.tick();
      assert.equal(current.Text, original ? ui['MOD HUB'] : 'MOD HUB');
      assert.equal(previous.Text, oldText, 'I 只能修改新菜单');
      toggle();
      game.tick();
      assert.equal(current.Text, original ? 'MOD HUB' : ui['MOD HUB']);
      advanceTimers(game, 60000);
      assert.equal(game.lookups, stable, '新根稳定后不再进行全局查找');
      assert.equal(previous.Text, oldText);
    });
  }
}

test('切图后始终只有可见旧菜单，跨批复查时 I 仍有效，四次复查后停止枚举', () => {
  const ctx = bootWithMenus();
  const { game, FindAllOf } = ctx;
  const label = game.text('Home');
  addMenu(game, label);
  game.tick();
  const toggle = game.bindings[0].callback;
  game.preMap({});
  game.postMap({});
  advanceTimers(game, 1800);
  const first = game.lookups;
  // 第一次复查查找过慢，枚举已返回、尚未检查候选时按 I。
  ctx.FindAllOf = name => {
    game.now += 70;
    return FindAllOf(name);
  };
  for (let i = 0; i < 150 && game.lookups === first; i++) game.tick();
  assert.equal(game.lookups, first + 1);
  ctx.FindAllOf = FindAllOf;
  toggle();
  assert.equal(ctx.translationEnabled, false);
  game.tick();
  assert.equal(label.Text, 'Home');
  advanceTimers(game, 60000);
  const stable = game.lookups;
  assert.equal(stable - first, 4, '冷却后第 2、6、14、26 秒各复查一次');
  advanceTimers(game, 60000);
  assert.equal(game.lookups, stable);
  toggle();
  game.tick();
  assert.equal(label.Text, ui.HOME);
});

for (const fallback of [true, false]) {
  test(`FindAllOf 临时抛错后能重新枚举新根（${fallback ? '有' : '无'} FindFirstOf 兜底）`, () => {
    const ctx = bootWithMenus();
    const { game, FindAllOf } = ctx;
    const old = addMenu(game, game.text('Home'));
    game.tick();
    old.valid = false;
    const fresh = game.text('Base');
    addMenu(game, fresh);
    // 单例查找仍然只返回已失效的旧菜单。
    game.root = old;
    if (!fallback) ctx.FindFirstOf = undefined;
    let attempts = 0;
    ctx.FindAllOf = name => {
      attempts++;
      if (attempts === 1) {
        game.lookups++;
        throw new Error('temporarily unavailable');
      }
      return FindAllOf(name);
    };
    for (let i = 0; i < 20 && fresh.Text === 'Base'; i++) {
      assert.ok(game.tick(500).lookups <= 1);
    }
    assert.ok(attempts >= 2, '不能永久停用 FindAllOf');
    assert.equal(fresh.Text, ui.BASE);
    assert.equal(game.stale, 0);
    game.bindings[0].callback();
    game.tick();
    assert.equal(fresh.Text, 'Base');
  });
}

test('跨批失效、异常控件、重复引用和有环控件树不阻断其他分支', () => {
  const { game } = boot();
  const expired = game.text('HOME');
  const broken = game.text('HOME');
  broken.GetFullName = () => { throw new Error('destroyed'); };
  const good = game.text('BASE');
  const nested = game.widget('Panel', { WidgetTree: { RootWidget: good } });
  const panel = game.open(...Array.from({ length: 4 }, () => game.text('HOME')),
    expired, broken, nested);
  nested.Content = panel;
  nested.Slots = [{ Content: good }];
  assert.equal(game.tick().writes, 4);
  expired.valid = false;
  game.tick();
  assert.equal(game.stale, 0);
  assert.equal(expired.Text, 'HOME');
  assert.equal(good.Text, ui.BASE);
  assert.equal(game.reads, 5);
  assert.equal(game.tick().steps, 0);
});

test('根失效或内部控件树换代后丢弃上一批未完成的工作', () => {
  for (const replaceHub of [true, false]) {
    const { game } = boot();
    const retired = game.text('HOME');
    game.open(...Array.from({ length: 4 }, () => game.text('HOME')), retired);
    assert.equal(game.tick().writes, 4);
    const current = game.text('BASE');
    if (replaceHub) {
      game.root.valid = false;
      game.open(current);
    } else {
      game.root.WidgetTree.RootWidget = current;
    }
    game.tick();
    assert.equal(current.Text, ui.BASE);
    assert.equal(retired.Text, 'HOME');
    assert.equal(game.stale, 0);
  }
});

test('连续失效的控件与槽位不拖住可用分支，也不访问已销毁的对象', () => {
  const { game } = boot();
  const bad = Array.from({ length: 160 }, () => game.text('HOME'));
  const good = game.text('BASE');
  const panel = game.open(...bad, good);
  for (let i = 0; i < bad.length; i++) {
    if (i % 2) panel.Slots[i] = game.widget('PanelSlot', { valid: false, slot: true, Content: bad[i] });
    else bad[i].valid = false;
  }
  for (let i = 0; i < 16 && !game.writes; i++) game.tick();
  assert.equal(good.Text, ui.BASE);
  assert.equal(game.stale, 0);
  assert.equal(game.reads, 1);
});

// 阻塞只在有 timeout 的 VM 内执行。由 V8 终止整次回调，JS 的 catch 无法吞掉中断。
function timedTick(ctx, elapsed = 20) {
  try {
    vm.runInContext(`game.tick(${elapsed})`, ctx, { timeout: 40 });
    return false;
  } catch (error) {
    assert.equal(error.code, 'ERR_SCRIPT_EXECUTION_TIMEOUT');
    return true;
  }
}

test('查根时硬中断不会每 20 ms 重试，退避结束后仍能找到菜单', () => {
  const ctx = bootWithMenus();
  const { game, FindAllOf } = ctx;
  const label = game.text('Home');
  addMenu(game, label);
  vm.runInContext(`
    FindAllOf = () => {
      game.lookups++;
      while (game.lookups > 0) {}
    };
  `, ctx);
  assert.ok(timedTick(ctx));
  ctx.FindAllOf = FindAllOf;
  assert.equal(game.lookups, 1);
  game.tick(499);
  assert.equal(game.lookups, 1);
  assert.equal(game.reads, 0);
  game.tick(1);
  assert.equal(game.lookups, 2);
  assert.equal(label.Text, ui.HOME);
});

test('同一控件反复硬中断时可跳过坏节点，后续分支仍能翻译和还原', () => {
  const ctx = boot();
  const { game } = ctx;
  const bad = game.text('Home');
  const good = game.text('Base');
  game.open(bad, good);
  game.blocked = bad;
  vm.runInContext(`
    game.interruptions = 0;
    game.blocked.GetFullName = function () {
      game.interruptions++;
      while (game.blocked) {}
    };
  `, ctx);
  assert.ok(timedTick(ctx));
  assert.equal(timedTick(ctx, 499), false);
  assert.equal(game.interruptions, 1);
  assert.ok(timedTick(ctx, 1));
  assert.equal(timedTick(ctx, 499), false);
  assert.equal(good.Text, 'Base');
  assert.equal(timedTick(ctx, 1), false);
  game.blocked = null;
  assert.equal(game.interruptions, 2);
  assert.equal(good.Text, ui.BASE);
  bad.valid = false;
  game.bindings[0].callback();
  game.tick();
  assert.equal(good.Text, 'Base');
  assert.equal(game.stale, 0);
});

test('SetText 已生效但回调被硬中断，下批不重复写入且 I 能还原实际原文', () => {
  const ctx = boot();
  const { game, __umgDispatchSync: sync } = ctx;
  const label = game.text('  Home');
  game.open(label);
  vm.runInContext(`
    __umgDispatchSync = (widget, method, value) => {
      CallFunction(widget, method, value);
      if (method === "SetText") while (game.writes === 1) {}
    };
  `, ctx);
  assert.ok(timedTick(ctx));
  ctx.__umgDispatchSync = sync;
  assert.equal(label.Text, '  ' + ui.HOME);
  assert.equal(game.fonts, 0);
  for (let i = 0; i < 3 && !game.fonts; i++) game.tick(1000);
  assert.equal(game.writes, 1);
  assert.equal(game.fonts, 1);
  game.bindings[0].callback();
  game.tick();
  assert.equal(label.Text, '  Home');
});

test('同步分发返回 false 或抛错均不改走 CallFunction，后续扫描可重试', () => {
  for (const method of ['SetText', 'SetFont']) {
    for (const throws of [false, true]) {
      const ctx = boot();
      const { game, __umgDispatchSync: sync } = ctx;
      const calls = [];
      let fallback = 0;
      ctx.CallFunction = () => { fallback++; };
      ctx.__umgDispatchSync = (widget, action, value) => {
        calls.push(action);
        if (action !== method) return sync(widget, action, value);
        if (throws) throw new Error('dispatch failed');
        return false;
      };
      const label = game.text('Home');
      game.open(label);
      game.tick();
      assert.deepEqual(calls, method === 'SetText' ? ['SetText'] : ['SetText', 'SetFont']);
      assert.equal(fallback, 0);
      assert.equal(label.Text, method === 'SetText' ? 'Home' : ui.HOME);
      assert.equal(game.fonts, 0);
      ctx.__umgDispatchSync = sync;
      game.tick(1000);
      assert.equal(label.Text, ui.HOME);
      assert.equal(game.writes, 1);
      assert.equal(game.fonts, 1);
      game.bindings[0].callback();
      game.tick();
      assert.equal(label.Text, 'Home');
      assert.equal(fallback, 0);
    }
  }
});

test('同步分发接口缺失时用 CallFunction，字体加载失败后单独重试并保留字号', () => {
  const ctx = boot();
  const { game, LoadObject } = ctx;
  ctx.__umgDispatchSync = undefined;
  ctx.LoadObject = () => null;
  const label = game.text('HOME');
  game.open(label);
  game.tick();
  assert.equal(label.Text, ui.HOME);
  assert.equal(game.fonts, 0);
  ctx.LoadObject = LoadObject;
  game.tick(6000);
  assert.equal(game.writes, 1);
  assert.equal(game.fonts, 1);
  assert.equal(label.Font.TypefaceFontName, 'Regular');
  assert.equal(label.Font.Size, 19);
});

test('优先用 StaticFindObject 找 Carbon，未命中才加载并复用字体', () => {
  for (const hit of [true, false]) {
    const ctx = boot();
    const { game, LoadObject } = ctx;
    const font = game.widget('Font');
    const calls = [];
    const path = '/Game/Art/Fonts/Carbon.Carbon';
    ctx.StaticFindObject = name => {
      calls.push(['find', name]);
      return hit ? font : null;
    };
    ctx.LoadObject = name => {
      calls.push(['load', name]);
      return LoadObject(name);
    };
    const first = game.text('HOME');
    const second = game.text('BASE');
    game.open(first, second);
    game.tick();
    assert.deepEqual(calls, hit ? [['find', path]] : [['find', path], ['load', path]]);
    assert.equal(game.fonts, 2);
    assert.equal(first.Font.FontObject, second.Font.FontObject);
    if (hit) assert.equal(first.Font.FontObject, font);
    else assert.equal(first.Font.FontObject.path, path);
  }
});

test('265 节点宽面板分批处理，复扫整棵树时不再写文本或字体', t => {
  const { game } = boot();
  const leaves = Array.from({ length: 264 }, () => game.text('HOME'));
  game.open(...leaves);
  let maxSteps = 0;
  let maxWrites = 0;
  let callbacks = 0;
  while (game.reads < leaves.length * 2 && callbacks < 300) {
    const batch = game.tick();
    callbacks++;
    maxSteps = Math.max(maxSteps, batch.steps);
    maxWrites = Math.max(maxWrites, batch.writes);
    assert.ok(batch.steps <= 24, '每个槽位或节点都要计入单批上限');
    assert.ok(batch.writes <= 4 && batch.fonts <= 4);
    assert.ok(batch.lookups <= 1);
  }
  assert.equal(game.reads, 528);
  assert.ok(leaves.every(label => label.Text === ui.HOME));
  assert.equal(game.writes, 264);
  assert.equal(game.fonts, 264);
  assert.ok(game.lookups < 5, '复用有效根对象');
  t.diagnostic(`两轮 ${callbacks} 次回调，每批最多 ${maxSteps} 步、${maxWrites} 次 SetText，复扫写入 0`);
});

test('模拟每步耗时 1 ms，到 3 ms 时让出并在下次回调继续', t => {
  const { game } = boot();
  game.stepCost = 1;
  game.open(...Array.from({ length: 30 }, () => game.text('HOME')));
  let maxMs = 0;
  for (let i = 0; i < 50 && game.writes < 30; i++) {
    const batch = game.tick();
    maxMs = Math.max(maxMs, batch.ms);
    assert.ok(batch.ms <= 3, `单批模拟耗时 ${batch.ms} ms，超出 3 ms`);
  }
  assert.equal(game.writes, 30);
  assert.equal(maxMs, 3);
  t.diagnostic(`每步 1 ms，单批模拟耗时峰值 ${maxMs} ms`);
});

test('缓存菜单慢读 WidgetTree 超过 3 ms 但树仍有效，暂停扫描期间 I 仍能切换', () => {
  const ctx = boot();
  const { game, GetProperty } = ctx;
  const label = game.text('Home');
  game.open(label);
  game.tick();
  assert.equal(label.Text, ui.HOME);
  const lookups = game.lookups;
  ctx.GetProperty = (widget, name) => {
    if (widget === game.root && name === 'WidgetTree') game.now += 5;
    return GetProperty(widget, name);
  };
  const slow = game.tick(1000);
  assert.equal(slow.ms, 5);
  assert.equal(slow.steps, 0);
  assert.equal(game.reads, 1);
  game.bindings[0].callback();
  assert.equal(ctx.translationEnabled, false);
  assert.equal(game.lookups, lookups);
  assert.equal(game.writes, 1);
  ctx.GetProperty = GetProperty;
  game.tick();
  assert.equal(label.Text, 'Home');
  game.bindings[0].callback();
  game.tick();
  assert.equal(label.Text, ui.HOME);
});

test('FindAllOf 耗时 70 ms 后保留整批候选，下一批起按 24 步上限选出较新实例', () => {
  const ctx = bootWithMenus();
  const { game, FindAllOf } = ctx;
  for (let i = 0; i < 50; i++) addMenu(game, game.text('Home'));
  const current = game.text('Base');
  addMenu(game, current);
  ctx.FindAllOf = name => {
    game.now += 70;
    return FindAllOf(name);
  };
  const slow = game.tick();
  assert.equal(slow.ms, 70);
  assert.equal(slow.steps, 0);
  assert.equal(game.ueCalls, 1, '查找结束后本批不能再访问任何候选对象');
  for (let i = 0; i < 4 && !game.writes; i++) {
    const batch = game.tick();
    assert.ok(batch.steps <= 24);
    assert.equal(batch.lookups, 0);
  }
  assert.equal(game.reads, 1);
  assert.equal(current.Text, ui.BASE);
});

test('FindFirstOf 耗时 70 ms 时本批不访问控件树，下一批复用根继续翻译', () => {
  const ctx = boot();
  const { game, FindFirstOf, GetProperty } = ctx;
  const label = game.text('HOME');
  game.open(label);
  let treeReads = 0;
  ctx.FindFirstOf = name => {
    game.now += 70;
    return FindFirstOf(name);
  };
  ctx.GetProperty = (widget, name) => {
    if (name === 'WidgetTree') treeReads++;
    return GetProperty(widget, name);
  };

  assert.equal(game.timers[0].ms, 20);
  const slow = game.tick();
  assert.equal(slow.ms, 70);
  assert.equal(slow.lookups, 1);
  assert.equal(treeReads, 0, '慢查找返回后应立即让出');
  assert.equal(game.reads, 0);
  assert.equal(slow.writes, 0);
  assert.equal(slow.fonts, 0);

  const resumed = game.tick();
  assert.equal(resumed.lookups, 0);
  assert.ok(treeReads > 0);
  assert.equal(game.reads, 1);
  assert.equal(resumed.writes, 1);
  assert.equal(label.Text, ui.HOME);
});

function setupWorld(ctx) {
  const { game, FindFirstOf } = ctx;
  const makeWorld = tag => {
    const world = game.widget('World_' + tag, {
      GameState: game.widget('GameState_' + tag, {})
    });
    const lp = game.widget('LocalPlayer', {
      ViewportClient: game.widget('ViewportClient', { World: world }),
      PlayerController: game.widget('PlayerController_' + tag, {})
    });
    return { world, lp };
  };
  let current = makeWorld('SpaceRig');
  const gi = game.widget('GameInstance', { LocalPlayers: [current.lp] });
  ctx.FindFirstOf = name => {
    game.lookups++;
    game.ueCalls++;
    if (name === 'GameInstance') return gi;
    return FindFirstOf(name);
  };
  return {
    gi,
    switchTo(tag) {
      current = makeWorld(tag);
      gi.LocalPlayers = [current.lp];
    },
    setNull() {
      gi.LocalPlayers = [];
    }
  };
}

test('无 LoadMap 的 Seamless Travel：长挂机 0 次 FindAllOf，世界切换后收编新隐藏菜单且 300ms 内翻译', () => {
  const ctx = bootWithMenus();
  const { game } = ctx;
  const worldCtrl = setupWorld(ctx);
  const oldLabel = game.text('Home');
  const oldHub = addMenu(game, oldLabel);
  game.tick();
  assert.equal(oldLabel.Text, ui.HOME);

  // 关闭菜单并在太空站挂机 20 分钟：首次拿完 GameInstance 后全程 0 次 FindAllOf。
  oldHub.Visibility = 2;
  advanceTimers(game, 1000);
  assert.ok(game.logs.includes('[ModHubCN] world watch: active'));
  const idleLookups = game.lookups;
  advanceTimers(game, 20 * 60 * 1000);
  assert.equal(game.lookups, idleLookups, '太空站挂机 20 分钟不应调用 FindAllOf 或 FindFirstOf');

  // 不触发 LoadMap，直接 Seamless Travel 切到任务世界；22 秒后新隐藏 ModHub_C 生成。
  worldCtrl.switchTo('Mission');
  advanceTimers(game, 2000);
  assert.ok(game.logs.includes('[ModHubCN] world changed'));
  advanceTimers(game, 20000);
  const newLabel = game.text('Base');
  const newHub = addMenu(game, newLabel);
  newHub.Visibility = 2;
  game.menus = [oldHub, newHub];
  // 留够窗口收编并清除 mapReview，再挂机 10 分钟确认稳态 0 次 FindAllOf。
  advanceTimers(game, 10000);
  const steadyLookups = game.lookups;
  advanceTimers(game, 10 * 60 * 1000);
  assert.equal(game.lookups, steadyLookups, '收编新隐藏菜单后挂机 10 分钟应 0 次 FindAllOf');

  // 玩家打开新菜单，<= 300ms 内完成翻译且 I 正常往返。
  newHub.Visibility = 0;
  advanceTimers(game, 300);
  assert.equal(newLabel.Text, ui.BASE);
  game.bindings[0].callback();
  game.tick();
  assert.equal(newLabel.Text, 'Base');
  game.bindings[0].callback();
  game.tick();
  assert.equal(newLabel.Text, ui.BASE);
});

test('连续双跳 Seamless Travel（SpaceRig -> TransitionMap -> MissionMap）不丢失 savedTree 且过渡态不碰旧控件', () => {
  const ctx = bootWithMenus();
  const { game } = ctx;
  const worldCtrl = setupWorld(ctx);
  const oldLabel = game.text('  Home');
  const oldHub = addMenu(game, oldLabel);
  game.tick();
  assert.equal(oldLabel.Text, '  ' + ui.HOME);

  // 先隐藏一次激活 world watch，再重新打开菜单保持开启状态切入 TransitionMap。
  oldHub.Visibility = 2;
  advanceTimers(game, 1000);
  oldHub.Visibility = 0;
  advanceTimers(game, 300);
  assert.ok(game.logs.includes('[ModHubCN] world watch: active'));

  // 菜单一直开着时触发第一跳到 TransitionMap（下轮开始时捕获）。
  worldCtrl.switchTo('Transition');
  for (let i = 0; i < 60 && !game.logs.includes('[ModHubCN] world changed'); i++) game.tick(20);
  assert.ok(game.logs.includes('[ModHubCN] world changed'));

  // 1800ms 冷却期内不碰旧控件；TransitionMap 期间无 ModHub_C 且再短暂置空后跳到 MissionMap。
  const beforePause = game.ueCalls;
  advanceTimers(game, 1799);
  assert.equal(game.ueCalls, beforePause);
  game.menus = [];
  advanceTimers(game, 200);
  worldCtrl.setNull();
  advanceTimers(game, 1000);
  // 过渡置空期间不能触碰旧控件或清空 savedTree；切入 MissionMap 后恢复同树并支持 I 还原。
  worldCtrl.switchTo('Mission');
  game.menus = [oldHub];
  advanceTimers(game, 2200);
  assert.equal(oldLabel.Text, '  ' + ui.HOME);
  game.bindings[0].callback();
  game.tick();
  assert.equal(oldLabel.Text, '  Home');
});

test('隐藏期间根地址被复用到 WBP_OptionRow_C 时立即驱逐，绝不记录 unknown: OPTIONNAME', () => {
  const ctx = bootWithMenus();
  const { game } = ctx;
  const oldLabel = game.text('Home');
  const hijacked = addMenu(game, oldLabel);
  game.tick();
  assert.equal(oldLabel.Text, ui.HOME);

  // 隐藏期间模拟内存地址复用：同地址对象变为 WBP_OptionRow_C，内含 OPTIONNAME。
  hijacked.Visibility = 2;
  advanceTimers(game, 500);
  const optionText = game.text('OPTIONNAME');
  const rowRoot = game.widget('CanvasPanel', { Slots: [{ Content: optionText, slot: true }] });
  hijacked.GetFullName = function () {
    game.check(this);
    game.step();
    return 'WBP_OptionRow_C /Engine/Transient.WBP_OptionRow_' + this.id;
  };
  hijacked.WidgetTree = { RootWidget: rowRoot };
  hijacked.Visibility = 0;

  const realLabel = game.text('Base');
  const realHub = addMenu(game, realLabel);
  game.menus = [realHub];
  advanceTimers(game, 1000);

  assert.equal(optionText.Text, 'OPTIONNAME');
  assert.ok(!game.logs.some(line => line.includes('unknown: OPTIONNAME')));
  assert.equal(realLabel.Text, ui.BASE);
});

test('无 GameInstance 回退模式下，隐藏态也能收编新菜单并驱逐失活旧根，打开后 300ms 内翻译', () => {
  for (const order of ['old-first', 'new-first', 'new-only']) {
    const ctx = bootWithMenus();
    const { game } = ctx;
    const oldLabel = game.text('Home');
    const oldHub = addMenu(game, oldLabel);
    game.tick();
    oldHub.Visibility = 2;
    advanceTimers(game, 500);

    const newLabel = game.text('Settings');
    const newHub = addMenu(game, newLabel);
    newHub.Visibility = 2;
    if (order === 'old-first') game.menus = [oldHub, newHub];
    else if (order === 'new-first') game.menus = [newHub, oldHub];
    else game.menus = [newHub];

    // 回退上限 4000ms 内在隐藏态完成收编；随后打开菜单 300ms 内翻译完成。
    advanceTimers(game, 4500);
    newHub.Visibility = 0;
    advanceTimers(game, 300);
    assert.equal(newLabel.Text, ui.Settings, order);
  }
});

test('visibleStart 连续 2 次硬中断后自动 resetRoot 并切到新健康 ModHub_C，世界读取连错 6 次后优雅降级', () => {
  const ctx = bootWithMenus();
  const { game } = ctx;
  const badLabel = game.text('Home');
  const badHub = addMenu(game, badLabel);
  game.tick();
  assert.equal(badLabel.Text, ui.HOME);

  const healthyLabel = game.text('Base');
  const healthyHub = addMenu(game, healthyLabel);
  game.menus = [healthyHub];
  game.blockedHub = badHub;
  vm.runInContext(`
    game.visInterrupts = 0;
    Object.defineProperty(game.blockedHub, 'Visibility', {
      configurable: true,
      get() {
        game.visInterrupts++;
        while (game.blockedHub) {}
        return 0;
      }
    });
  `, ctx);

  assert.ok(timedTick(ctx, 1000));
  assert.equal(timedTick(ctx, 499), false);
  assert.equal(game.visInterrupts, 1);
  assert.ok(timedTick(ctx, 1));
  assert.equal(game.visInterrupts, 2);

  // 第 2 次失败后，下一次到期不触碰 badHub，直接 resetRoot 并绑定 healthyHub。
  assert.equal(timedTick(ctx, 500), false);
  assert.equal(game.visInterrupts, 2);
  assert.equal(healthyLabel.Text, ui.BASE);

  // 验证 worldTotalFailures >= 6 自动禁用 world watch 并降级，不陷入 SEH 死循环。
  healthyHub.Visibility = 2;
  ctx.FindFirstOf = name => {
    if (name === 'GameInstance') throw new Error('SEH in FindFirstOf');
    return null;
  };
  advanceTimers(game, 5000);
  assert.ok(game.logs.includes('[ModHubCN] world watch: disabled'));
  healthyHub.Visibility = 0;
  healthyLabel.Text = 'Settings';
  advanceTimers(game, 300);
  assert.equal(healthyLabel.Text, ui.Settings);
});
