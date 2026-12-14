// Node 的每个 vm 和 QuickJS 都在独立的全局环境加载这份模拟宿主。
// 计数只观察宿主边界，不读取扫描器的队列、游标或缓存。
var game = {
  now: 10000, nextId: 1, root: null,
  timers: [], bindings: [], logs: [], preMap: null, postMap: null,
  ueCalls: 0,
  modsDir: "/mock/mods", configText: null, dirCalls: 0, fileReads: [], fileWrites: [],
  steps: 0, stepCost: 0, lookups: 0, reads: 0, writes: 0, fonts: 0, stale: 0,

  step() {
    this.steps++;
    this.now += this.stepCost;
  },

  tick(elapsed) {
    const timer = this.timers[0];
    this.now += elapsed === undefined ? timer.ms : elapsed;
    const { now, steps, writes, fonts, lookups } = this;
    timer.callback();
    return {
      ms: this.now - now,
      steps: this.steps - steps,
      writes: this.writes - writes,
      fonts: this.fonts - fonts,
      lookups: this.lookups - lookups
    };
  },

  check(widget) {
    this.ueCalls++;
    if (widget.valid === false) {
      this.stale++;
      throw new Error("access to expired widget");
    }
  },

  widget(type, fields) {
    return Object.assign({
      id: this.nextId++, valid: true, Visibility: 0,
      IsValid() { game.ueCalls++; return this.valid; },
      GetAddress() { game.check(this); return this.id; },
      GetFullName() {
        game.check(this);
        game.step();
        return type + " ModHub." + this.id;
      }
    }, fields);
  },

  text(Text) {
    return this.widget("TextBlock", { Text, Font: { Size: 19 } });
  },

  open(...widgets) {
    const panel = this.widget("Panel", {
      Slots: widgets.map(Content => ({ Content, slot: true }))
    });
    this.root = this.widget("ModHub_C", { WidgetTree: { RootWidget: panel } });
    return panel;
  }
};

Date.now = () => game.now;
globalThis.print = line => game.logs.push(line);
globalThis.setInterval = (callback, ms) => game.timers.push({ callback, ms });
globalThis.RegisterLoadMapPreHook = callback => {
  game.preMap = callback;
  return 1;
};
globalThis.RegisterLoadMapPostHook = callback => {
  game.postMap = callback;
  return 2;
};
globalThis.RegisterKeyBind = (key, callback, modifiers) => {
  game.bindings.push({ key, callback, modifiers });
  return true;
};
globalThis.getModsDirectory = () => {
  game.dirCalls++;
  return game.modsDir;
};
globalThis.readFile = path => {
  game.fileReads.push(path);
  return game.configText;
};
globalThis.writeFile = path => game.fileWrites.push(path);
globalThis.FindFirstOf = name => {
  game.ueCalls++;
  game.lookups++;
  return name === "ModHub_C" ? game.root : null;
};
globalThis.LoadObject = path => {
  game.ueCalls++;
  if (path !== "/Game/Art/Fonts/Carbon.Carbon") throw new Error("unexpected font");
  return { path };
};
globalThis.GetProperty = (widget, name) => {
  game.check(widget);
  if (widget.slot && name === "Content") game.step();
  if (name === "Text") {
    game.reads++;
    if (widget.unreadable) throw new Error("Text unavailable");
  }
  if (name === "Font") return Object.assign({}, widget.Font);
  return widget[name];
};
globalThis.__umgDispatchSync = globalThis.CallFunction = (widget, method, value) => {
  game.check(widget);
  if (method === "SetText") {
    game.writes++;
    widget.Text = value;
  } else if (method === "SetFont") {
    game.fonts++;
    widget.Font = value;
  } else {
    throw new Error("unexpected call: " + method);
  }
  return true;
};
