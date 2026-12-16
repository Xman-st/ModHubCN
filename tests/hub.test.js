const test = require('node:test');
const assert = require('node:assert/strict');
const { boot, ui, names } = require('./harness');

test('I 往返切换动态文本、多行说明和名称，精确保留原控件的格式', () => {
  const { game } = boot();
  const raw = [
    'Active HUD overlay: Default',
    'Showing 007 out of 12',
    '  ← bA\u200bSe →\t\r\n\tHome\n???\r\n',
    'Damage Meter'
  ];
  const translated = [
    '当前 HUD 覆盖层: 默认',
    '显示 007 / 共 12',
    '  ← ' + ui.BASE + ' →\t\r\n\t' + ui.HOME + '\n???\r\n',
    names['Damage Meter']
  ];
  const blocks = raw.map(text => game.text(text));
  const contents = () => blocks.map(block => block.Text);
  game.open(...blocks);
  game.tick();
  assert.deepEqual(contents(), translated);
  const toggle = game.bindings[0].callback;
  toggle();
  assert.deepEqual(contents(), translated);
  game.tick();
  assert.deepEqual(contents(), raw);
  toggle();
  game.tick();
  assert.deepEqual(contents(), translated);
  assert.equal(game.tick(1000).writes, 0);
});

test('原文模式下新页不翻译也不采词，切回汉化立即处理新控件', () => {
  const { game } = boot();
  const old = game.text('HOME');
  const panel = game.open(old);
  game.tick();
  const toggle = game.bindings[0].callback;
  toggle();
  game.tick();
  assert.equal(old.Text, 'HOME');

  old.valid = false;
  const raw = ['Base', 'Mod Hub', 'Active HUD overlay: Foo', 'New page test label'];
  const page = raw.map(text => game.text(text));
  panel.Slots = page.map(Content => ({ Content, slot: true }));
  const batch = game.tick(1000);
  assert.equal(batch.writes, 0);
  assert.equal(batch.fonts, 0);
  assert.deepEqual(page.map(block => block.Text), raw);
  assert.ok(!game.logs.some(line => line.includes('unknown:')));
  toggle();
  game.tick();
  assert.deepEqual(page.map(block => block.Text),
    [ui.BASE, names['Mod Hub'], '当前 HUD 覆盖层: Foo', raw[3]]);
  assert.equal(game.logs.filter(line => line.includes('unknown: ' + raw[3])).length, 1);
  assert.equal(game.stale, 0);
});

for (const field of ['WidgetTree', 'RootWidget']) {
  test(`同一根控件的 ${field} 暂时读空一轮，恢复后按 I 仍可还原`, () => {
    const ctx = boot();
    const { game } = ctx;
    const raw = '  ← hOmE →';
    const label = game.text(raw);
    game.open(label);
    game.tick();
    assert.equal(label.Text, '  ← ' + ui.HOME + ' →');
    const owner = field === 'WidgetTree' ? game.root : game.root.WidgetTree;
    const original = owner[field];
    owner[field] = null;
    game.tick(1000);
    game.bindings[0].callback();
    assert.equal(ctx.translationEnabled, true);
    assert.equal(game.reads, 1);
    owner[field] = original;
    game.tick(1000);
    assert.equal(game.reads, 2);
    game.bindings[0].callback();
    game.tick();
    assert.equal(label.Text, raw);
  });
}

test('可见根保持有效时跨过多个 5 秒也不重新查根，仍能扫描并还原', () => {
  const { game } = boot();
  const label = game.text('Home');
  game.open(label);
  game.tick();
  assert.equal(label.Text, ui.HOME);
  const lookups = game.lookups;
  const extra = game.text('Base');
  game.root.WidgetTree.RootWidget.Slots.push({ Content: extra });
  for (const delay of [5000, 6000, 30000]) game.tick(delay);
  assert.equal(extra.Text, ui.BASE);
  game.bindings[0].callback();
  game.tick();
  assert.equal(game.lookups, lookups);
  assert.equal(label.Text, 'Home');
  assert.equal(extra.Text, 'Base');
});

function travelPause(ctx, duration) {
  const { game, translationEnabled } = ctx;
  const before = game.ueCalls;
  const end = game.now + duration;
  while (game.now < end) {
    game.tick(Math.min(20, end - game.now));
    game.bindings[0].callback();
  }
  assert.equal(game.ueCalls, before, '暂停期间不能查询对象、读取属性或分发写入');
  assert.equal(ctx.translationEnabled, translationEnabled);
}

test('打开菜单切图再回钻台，加载期间和结束后 1800 ms 内不碰 UE，随后 I 恢复整页切换', () => {
  const ctx = boot();
  const { game } = ctx;
  assert.equal(typeof game.preMap, 'function');
  assert.equal(typeof game.postMap, 'function');
  const toggle = game.bindings[0].callback;
  const pending = game.text('HOME');
  game.open(...Array.from({ length: 4 }, () => game.text('BASE')), pending);
  assert.equal(game.tick().writes, 4);
  for (const title of ['  Home', '← BASE →']) {
    const old = game.root;
    const before = game.ueCalls;
    game.preMap({});
    travelPause(ctx, 4000);
    // 旧对象即使仍然有效也不能继续用，新地图须重新识别菜单。
    const label = game.text(title);
    const name = game.text('Damage Meter');
    game.open(label, name);
    game.postMap({});
    travelPause(ctx, 1799);
    assert.equal(game.ueCalls, before);
    assert.equal(label.Text, title);
    assert.equal(name.Text, 'Damage Meter');
    const translated = title.replace('Home', ui.HOME).replace('BASE', ui.BASE);
    for (let i = 0; i < 30 && label.Text === title; i++) game.tick();
    assert.equal(label.Text, translated);
    assert.equal(name.Text, names['Damage Meter']);
    assert.equal(pending.Text, 'HOME');
    old.valid = false;
    toggle();
    game.tick();
    assert.equal(label.Text, title);
    assert.equal(name.Text, 'Damage Meter');
    toggle();
    game.tick();
    assert.equal(label.Text, translated);
    assert.equal(name.Text, names['Damage Meter']);
    assert.equal(game.stale, 0);
  }
});

test('只收到切图前通知也会在 30 秒后自行恢复，保留原文模式和 I 键', () => {
  const ctx = boot();
  const { game } = ctx;
  game.open(game.text('HOME'));
  game.tick();
  const toggle = game.bindings[0].callback;
  toggle();
  game.tick();
  assert.equal(ctx.translationEnabled, false);
  game.preMap({});
  game.root.valid = false;
  const label = game.text('Mod Hub');
  game.open(label);
  travelPause(ctx, 29999);
  for (let i = 0; i < 30; i++) game.tick();
  assert.equal(label.Text, 'Mod Hub');
  toggle();
  game.tick();
  assert.equal(label.Text, names['Mod Hub']);
  assert.equal(game.stale, 0);
});

test('前后通知同轮送达或只有结束通知时，均从结束通知起冷却并重新查根', () => {
  for (const paired of [true, false]) {
    const ctx = boot(undefined, host => {
      if (!paired) host.RegisterLoadMapPreHook = () => { throw new Error('unavailable'); };
    });
    const { game } = ctx;
    game.open(game.text('BASE'));
    game.tick();
    const lookups = game.lookups;
    const before = game.ueCalls;
    if (paired) game.preMap({});
    game.postMap({});
    const current = game.text('Home');
    game.open(current);
    travelPause(ctx, 1799);
    assert.equal(game.ueCalls, before);
    for (let i = 0; i < 30 && current.Text === 'Home'; i++) game.tick();
    assert.ok(game.lookups > lookups);
    assert.equal(current.Text, ui.HOME);
    assert.equal(game.timers.length, 1);
    assert.equal(game.bindings.length, 1);
  }
});

for (const paired of [true, false]) {
  test(`${paired ? '同轮前后通知' : '单独结束通知'}后重获原菜单原树，I 仍能精确还原并重新翻译`, () => {
    const ctx = boot();
    const { game } = ctx;
    const raw = '  ← hOmE →\t';
    const title = game.text(raw);
    const name = game.text('Mod Hub');
    game.open(title, name);
    game.tick();
    const translated = '  ← ' + ui.HOME + ' →\t';
    assert.equal(title.Text, translated);
    assert.equal(name.Text, names['Mod Hub']);
    const lookups = game.lookups;
    if (paired) game.preMap({});
    game.postMap({});
    travelPause(ctx, 1799);
    game.tick(1);
    assert.ok(game.lookups > lookups);
    game.bindings[0].callback();
    game.tick();
    assert.equal(title.Text, raw);
    assert.equal(name.Text, 'Mod Hub');
    game.bindings[0].callback();
    game.tick();
    assert.equal(title.Text, translated);
    assert.equal(name.Text, names['Mod Hub']);
  });
}

test('切图换树后即使文本控件地址和全名复用，也不能把已有中文还原成旧树原文', () => {
  const { game } = boot();
  const old = game.text('hOmE');
  game.open(old);
  game.tick();
  assert.equal(old.Text, ui.HOME);
  game.preMap({});
  const reused = game.text(ui.HOME);
  reused.id = old.id;
  const current = game.text('Base');
  game.open(reused, current);
  game.postMap({});
  game.tick(1800);
  assert.equal(current.Text, ui.BASE);
  game.bindings[0].callback();
  game.tick();
  assert.equal(current.Text, 'Base');
  assert.equal(reused.Text, ui.HOME);
});

test('宿主缺少切图和 FindAllOf 接口时，旧根失效后仍可用 FindFirstOf 恢复', () => {
  const { game } = boot(undefined, host => {
    host.RegisterLoadMapPreHook = undefined;
    host.RegisterLoadMapPostHook = undefined;
    host.FindAllOf = undefined;
  });
  game.open(game.text('BASE'));
  game.tick();
  game.root.valid = false;
  const current = game.text('Home');
  game.open(current);
  for (let i = 0; i < 8 && current.Text === 'Home'; i++) game.tick(500);
  assert.equal(current.Text, ui.HOME);
  game.bindings[0].callback();
  game.tick();
  assert.equal(current.Text, 'Home');
  assert.equal(game.stale, 0);
});

test('页面离开多轮后在原文模式重新挂入，还原原控件但保留外部修改', () => {
  const { game } = boot();
  const raw = '\tBaSe\r\nHome';
  const old = game.text(raw);
  const edited = game.text('Mod Hub');
  const page = game.widget('Page', { Slots: [{ Content: old }, { Content: edited }] });
  const panel = game.open(page);
  game.tick();
  assert.equal(old.Text, '\t' + ui.BASE + '\r\n' + ui.HOME);
  assert.equal(edited.Text, names['Mod Hub']);
  const other = game.text('HOME');
  panel.Slots[0].Content = other;
  for (let i = 0; i < 4; i++) game.tick(1000);
  assert.equal(other.Text, ui.HOME);
  game.bindings[0].callback();
  game.tick();
  assert.equal(other.Text, 'HOME');
  for (let i = 0; i < 3; i++) game.tick(1000);
  assert.notEqual(old.Text, raw);
  edited.Text = '外部更新';
  panel.Slots[0].Content = page;
  assert.equal(game.tick(1000).writes, 1);
  assert.equal(old.Text, raw);
  assert.equal(edited.Text, '外部更新');
});

test('原文缓存满 4096 条，离开 12 个完整轮次后可回收，仍挂在树上的控件保留原文', () => {
  const { game } = boot();
  const live = game.text('  HoMe');
  const other = Array.from({ length: 4095 }, () => game.text('BASE'));
  const panel = game.open(live, ...other);
  for (let i = 0; i < 1300 && game.writes < 4096; i++) {
    const batch = game.tick();
    assert.ok(batch.steps <= 24 && batch.writes <= 4 && batch.fonts <= 4);
  }
  assert.equal(game.writes, 4096);
  assert.equal(live.Text, '  ' + ui.HOME);
  const fresh = game.text('Settings');
  live.unreadable = true;
  panel.Slots = [{ Content: live }, { Content: fresh }];
  for (let i = 0; i < 12; i++) {
    game.tick(1000);
    assert.equal(fresh.Text, 'Settings', '尚未离开 12 轮，不能挤掉原文');
  }
  game.tick(1000);
  assert.equal(fresh.Text, ui.Settings);
  live.unreadable = false;
  game.bindings[0].callback();
  game.tick();
  assert.equal(live.Text, '  HoMe');
  assert.equal(fresh.Text, 'Settings');
});

test('正在分批恢复时再次按 I，下一批按最新模式重扫，不继续旧队列', () => {
  const { game } = boot();
  const labels = Array.from({ length: 9 }, () => game.text('HOME'));
  game.open(...labels);
  const toggle = game.bindings[0].callback;
  for (let i = 0; i < 3; i++) game.tick();
  assert.ok(labels.every(label => label.Text === ui.HOME));
  toggle();
  assert.equal(game.tick().writes, 4);
  assert.equal(labels.filter(label => label.Text === 'HOME').length, 4);
  toggle();
  assert.equal(game.tick().writes, 4);
  assert.ok(labels.every(label => label.Text === ui.HOME));
  assert.equal(game.tick().writes, 0);
  toggle();
  for (let i = 0; i < 3; i++) assert.ok(game.tick().writes <= 4);
  assert.ok(labels.every(label => label.Text === 'HOME'));
});

test('首次汉化中途切换，跳过已失效控件，不撤销其他模组写入的文本', () => {
  const { game } = boot();
  const labels = Array.from({ length: 7 }, () => game.text('HOME'));
  game.open(...labels);
  assert.equal(game.tick().writes, 4);
  labels[0].valid = false;
  labels[1].Text = 'Other mod text';
  labels[2].Text = '其他模组写入的中文';
  game.bindings[0].callback();
  assert.equal(game.tick().writes, 1);
  assert.equal(game.stale, 0);
  assert.equal(labels[1].Text, 'Other mod text');
  assert.equal(labels[2].Text, '其他模组写入的中文');
  assert.ok(labels.slice(3).every(label => label.Text === 'HOME'));
  assert.ok(!game.logs.some(line => line.includes('unknown:')));
});

test('DRGLib 动态设置页与 ListView/TileView/TreeView 只读探测 ActiveWidgets，支持五行、复用和 I 键还原', () => {
  const { game } = boot();
  const rowTexts = [
    'Add empty profile',
    'Profile "Default" is a default profile, and cannot be edited',
    'Active HUD overlay: Default',
    'HOME',
    'BASE'
  ];
  const expected = [
    ui['Add empty profile'],
    ui['Profile "Default" is a default profile, and cannot be edited'],
    '当前 HUD 覆盖层: 默认',
    ui.HOME,
    ui.BASE
  ];
  const pageRows = rowTexts.slice(0, 2).map(s => {
    const tb = game.text(s);
    return { row: game.widget('Row', { WidgetTree: { RootWidget: tb } }), tb };
  });
  const listRow = game.text(rowTexts[2]);
  const tileRow = game.text(rowTexts[3]);
  const treeRow = game.text(rowTexts[4]);

  const list = game.widget('ListView', {
    EntryWidgetPool: { ActiveWidgets: [game.widget('Row', { Content: listRow })] }
  });
  Object.defineProperty(list.EntryWidgetPool, 'InactiveWidgets', {
    get() { throw new Error('must not touch InactiveWidgets'); }
  });
  Object.defineProperty(list, 'ListItems', {
    get() { throw new Error('must not touch ListItems'); }
  });

  const tile = game.widget('TileView', {
    EntryWidgetPool: { ActiveWidgets: [tileRow] }
  });
  const tree = game.widget('TreeView', {
    EntryWidgetPool: { ActiveWidgets: [treeRow] }
  });
  const page = game.widget('LIB_WT_DynamicSettingsPage_C', {
    ActiveWidgets: pageRows.map(item => item.row),
    WidgetTree: { RootWidget: game.widget('Panel', { Slots: [{ Content: list }, { Content: tile }, { Content: tree }] }) }
  });

  game.open(page);
  for (let i = 0; i < 4; i++) game.tick();
  assert.deepEqual(
    [pageRows[0].tb.Text, pageRows[1].tb.Text, listRow.Text, tileRow.Text, treeRow.Text],
    expected
  );

  // 模拟行复用：ListView 复用同一控件写入新英文，随后按 I 应恢复新原文。
  listRow.Text = 'Settings';
  game.tick(1000);
  assert.equal(listRow.Text, ui.Settings);

  const toggle = game.bindings[0].callback;
  toggle();
  for (let i = 0; i < 3; i++) game.tick();
  assert.deepEqual(
    [pageRows[0].tb.Text, pageRows[1].tb.Text, listRow.Text, tileRow.Text, treeRow.Text],
    [rowTexts[0], rowTexts[1], 'Settings', rowTexts[3], rowTexts[4]]
  );

  toggle();
  for (let i = 0; i < 3; i++) game.tick();
  assert.deepEqual(
    [pageRows[0].tb.Text, pageRows[1].tb.Text, listRow.Text, tileRow.Text, treeRow.Text],
    [expected[0], expected[1], ui.Settings, expected[3], expected[4]]
  );
  assert.equal(game.stale, 0);
});

test('非列表控件（含路径带 ListView_54）、异常 ActiveWidgets 与循环引用均安全跳过', () => {
  const { game } = boot();
  const hiddenByNonList = game.text('HOME');
  const childInPath = game.widget('Panel', {
    ActiveWidgets: [hiddenByNonList],
    EntryWidgetPool: { ActiveWidgets: [hiddenByNonList] }
  });
  childInPath.GetFullName = function () {
    game.check(this);
    game.step();
    return 'Panel ModHub.ListView_54.Item_' + this.id;
  };
  const customList = game.widget('ListViewBase', {
    EntryWidgetPool: { ActiveWidgets: [hiddenByNonList] }
  });

  const goodFromCycle = game.text('BASE');
  const cyclicList = game.widget('ListView', {});
  const expiredRow = game.text('HOME');
  expiredRow.valid = false;
  const sparse = new Array(3);
  sparse[1] = goodFromCycle;
  cyclicList.EntryWidgetPool = {
    ActiveWidgets: [cyclicList, null, 42, { notWidget: true }, expiredRow, goodFromCycle, goodFromCycle]
  };

  const badInputs = [
    null,
    42,
    'bad',
    { length: 5 },
    [],
    new Array(513).fill(goodFromCycle)
  ];
  const badLists = badInputs.map(val => game.widget('ListView', { EntryWidgetPool: { ActiveWidgets: val } }));
  const throwingList = game.widget('ListView', {});
  Object.defineProperty(throwingList, 'EntryWidgetPool', {
    get() { throw new Error('pool unavailable'); }
  });
  const sparseList = game.widget('TreeView', { EntryWidgetPool: { ActiveWidgets: sparse } });

  const sibling = game.text('Settings');
  game.open(childInPath, customList, cyclicList, ...badLists, throwingList, sparseList, sibling);
  for (let i = 0; i < 6; i++) game.tick();

  assert.equal(hiddenByNonList.Text, 'HOME');
  assert.equal(goodFromCycle.Text, ui.BASE);
  assert.equal(sibling.Text, ui.Settings);
  assert.equal(game.stale, 0);
});

test('Slots 接受 4096 项，拒绝超长和伪数组，仍可展开同一页的 ActiveWidgets', () => {
  const { game } = boot();
  const last = game.text('Home');
  const skipped = game.text('BASE');
  const active = game.text('Settings');
  const slots = new Array(4096);
  slots[4095] = { Content: last, slot: true };
  const oversized = new Array(4097);
  oversized[0] = { Content: skipped, slot: true };
  const page = game.widget('LIB_WT_DynamicSettingsPage_C', {
    Slots: oversized, ActiveWidgets: [active]
  });
  const fake = game.widget('Panel', { Slots: { 0: { Content: skipped }, length: 1 } });
  game.open(game.widget('Panel', { Slots: slots }), page, fake);
  for (let i = 0; i < 180 && game.writes < 2; i++) game.tick();
  assert.equal(skipped.Text, 'BASE');
  assert.equal(last.Text, ui.HOME);
  assert.equal(active.Text, ui.Settings);
});

test('同一列表的 Slots 和 ActiveWidgets 跨批接续，重复行只处理一次，每项都计步', () => {
  const { game } = boot();
  const shared = game.text('Home');
  const slotOnly = game.text('Base');
  const activeOnly = game.text('Settings');
  const slots = Array.from({ length: 30 }, () => ({ Content: shared, slot: true }));
  slots[29].Content = slotOnly;
  const rows = new Array(30).fill(shared);
  rows[29] = activeOnly;
  const active = new Proxy(rows, {
    get(target, key) {
      if (/^\d+$/.test(String(key))) game.step();
      return target[key];
    }
  });
  game.open(game.widget('ListView', { Slots: slots, EntryWidgetPool: { ActiveWidgets: active } }));
  for (let i = 0; i < 5 && game.writes < 3; i++) assert.ok(game.tick().steps <= 24);
  assert.equal(game.reads, 3);
  assert.equal(shared.Text, ui.HOME);
  assert.equal(slotOnly.Text, ui.BASE);
  assert.equal(activeOnly.Text, ui.Settings);
});

test('ActiveWidgets 分批受 24 步上限约束，跨批列表失效不触发 stale 访问', () => {
  const { game } = boot();
  const rows = Array.from({ length: 30 }, () => game.text('HOME'));
  const list = game.widget('ListView', { EntryWidgetPool: { ActiveWidgets: rows } });
  const fallback = game.text('BASE');
  game.open(list, fallback);

  const first = game.tick();
  assert.ok(first.steps <= 24);
  assert.equal(rows.filter(r => r.Text === ui.HOME).length, 0);

  // 列表在跨批期间失效时停止继续枚举剩余 ActiveWidgets，不访问失效对象。
  list.valid = false;
  for (let i = 0; i < 4; i++) game.tick();
  assert.equal(fallback.Text, ui.BASE);
  assert.equal(game.stale, 0);
});
