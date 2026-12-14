/*
 * ModHubCN v0.30
 * 编辑 src/main.js 和 dict/*.json 后运行 pack.bat。游戏只加载打包后的 js/main.js。
 */

var CONFIG = {
  toggleKey: "I", // Mod Hub 可见时切换整页汉化与原文。留空 "" 关闭热键。
  toggleModifiers: { ctrl: false, shift: false, alt: false },
  translateModNames: true, // 汉化时是否也翻译模组名称。
  unknownLimit: 1000 // 每次启动记录的未译文本上限。0 关闭采词。
};

var translationEnabled = true; // 每次启动都开启汉化，总开关只在本次游戏内生效。

function hasOnlyFields(obj, allowed) {
  return obj !== null && typeof obj === "object" && !Array.isArray(obj) &&
    Object.keys(obj).every(function (key) { return allowed.indexOf(key) !== -1; });
}

function validToggleKey(key) {
  if (typeof key !== "string") return false;
  if (key === "" || /^([a-z0-9]|F[1-9]|F1[0-2]|NUM[0-9])$/i.test(key)) return true;
  var namedKeys = [
    "ESCAPE", "ESC", "SPACE", "ENTER", "RETURN", "TAB", "BACKSPACE", "DELETE", "DEL",
    "INSERT", "INS", "HOME", "END", "PAGEUP", "PAGEDOWN", "UP", "DOWN", "LEFT", "RIGHT",
    "NUMLOCK", "CAPSLOCK", "SCROLLLOCK", "PAUSE", "PRINTSCREEN"
  ];
  return /^[a-z]+$/i.test(key) && namedKeys.indexOf(key.toUpperCase()) !== -1;
}

// 启动时只读一次。整份配置通过校验后才覆盖对应的默认值，缺失或出错时静默忽略。
function loadConfig() {
  if (typeof getModsDirectory !== "function" || typeof readFile !== "function") return;
  try {
    var dir = getModsDirectory();
    if (typeof dir !== "string" || !dir.trim()) return;
    var raw = readFile(dir.replace(/[\\/]+$/, "") + "/ModHubCN.config.json");
    if (typeof raw !== "string") return;
    var options = JSON.parse(raw.replace(/^\uFEFF/, ""));
    if (!hasOnlyFields(options, ["toggleKey", "toggleModifiers", "translateModNames"])) return;
    if (options.toggleKey !== undefined && !validToggleKey(options.toggleKey)) return;
    if (options.translateModNames !== undefined && typeof options.translateModNames !== "boolean") return;
    var modifiers = options.toggleModifiers === undefined ? {} : options.toggleModifiers;
    if (!hasOnlyFields(modifiers, ["ctrl", "shift", "alt"])) return;
    var keys = Object.keys(modifiers);
    if (keys.some(function (key) { return typeof modifiers[key] !== "boolean"; })) return;

    if (options.toggleKey !== undefined) CONFIG.toggleKey = options.toggleKey.toUpperCase();
    if (options.translateModNames !== undefined) CONFIG.translateModNames = options.translateModNames;
    keys.forEach(function (key) { CONFIG.toggleModifiers[key] = modifiers[key]; });
  } catch (e) {}
}

var UI_DICT = /*@UI_DICT@*/ {};
var MOD_NAME_DICT = /*@MOD_NAME_DICT@*/ {};

function log(message) {
  try {
    print("[ModHubCN] " + message);
  } catch (e) {}
}

// 轮廓页的这些独立标签换字体后可能空白。即使手工改包绕过校验也要保护。
var KEEP_ORIGINAL = /^(scout|engineer|driller|gunner|bosco|molly|doretta|steeve|bet-c|rival tech drone)$/i;
var ARROW_RE = /^[\u2190-\u21ff\s]+|[\u2190-\u21ff\s]+$/g;
var ZERO_WIDTH_RE = /[\u200b\u200c\u200d\ufeff]/g;

function normalizeKey(text) {
  return text.replace(ZERO_WIDTH_RE, "").replace(/\u00a0/g, " ").trim();
}

var exact = Object.create(null);
var folded = Object.create(null);

function indexDictionary(dict, isModName) {
  Object.keys(dict).forEach(function (raw) {
    var key = normalizeKey(raw);
    var value = dict[raw];
    if (!key || typeof value !== "string" || !value.trim() || key === normalizeKey(value)) return;
    var entry = { value: value, isModName: isModName };
    var lower = key.toLowerCase();
    exact[key] = entry;
    // 先建 UI 索引。标题 MOD HUB 和列表项 Mod Hub 之外的大小写变体优先 UI。
    if (!folded[lower]) folded[lower] = entry;
  });
}

indexDictionary(UI_DICT, false);
indexDictionary(MOD_NAME_DICT, true);

function dynamicTranslation(key, original) {
  if (key.indexOf("Version: ") === 0) return "版本: " + key.slice(9);
  var overlay = "Active HUD overlay: ";
  if (key.indexOf(overlay) === 0) {
    var name = original.slice(overlay.length);
    return "当前 HUD 覆盖层: " + (name === "Default" ? "默认" : name);
  }
  var m = key.match(/^\(Current: (\d+)\)$/);
  if (m) return "(当前: " + m[1] + ")";
  m = key.match(/^Room Viewer \((\d+)-(\d+)\)$/);
  if (m) return "房间查看器 (" + m[1] + "-" + m[2] + ")";
  m = key.match(/^Showing (\d+) out of (\d+)$/);
  if (m) return "显示 " + m[1] + " / 共 " + m[2];
  var prefix = "Start selected mission";
  if (key.indexOf(prefix) === 0) return "开始所选任务" + key.slice(prefix.length);
  return null;
}

// 返回原文表示明确保留（包括英文模式下的名称），null 才是未收录的文本。
function translatePart(text) {
  var key = normalizeKey(text);
  if (!key) return text;
  var core = key.replace(ARROW_RE, "");
  if (!core || KEEP_ORIGINAL.test(core)) return text;

  var entry = exact[key] || folded[key.toLowerCase()];
  if (!entry && core !== key) {
    key = core;
    entry = exact[key] || folded[key.toLowerCase()];
  }
  if (entry && entry.isModName && !CONFIG.translateModNames) return text;
  // 多行整串只查词典，不能让 Version: 等前缀规则吞掉后面的行。
  if (!entry && text.indexOf("\n") !== -1) return null;
  // 定位和切片都用去掉零宽字符后的文本。NBSP 只在定位时等长替换，保留原缩进和箭头。
  var display = text.replace(ZERO_WIDTH_RE, "");
  var start = display.replace(/\u00a0/g, " ").indexOf(key);
  var replacement = entry ? entry.value : dynamicTranslation(key, display.slice(start, start + key.length));
  if (replacement === null) return null;
  return display.slice(0, start) + replacement + display.slice(start + key.length);
}

var unknown = Object.create(null);
var unknownCount = 0;

function collectUnknown(text) {
  if (unknownCount >= CONFIG.unknownLimit) return;
  var key = text.replace(ZERO_WIDTH_RE, "").trim();
  if (key.length < 2 || unknown[key] || !/[a-z]/i.test(key)) return;
  if (/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/.test(key)) return;
  unknown[key] = true;
  unknownCount++;
  log("unknown: " + JSON.stringify(key).slice(1, -1));
}

// 整串优先。部分命中时只采漏翻的行，整串未命中时保留可复制的 \r\n 或 \n。
function translate(text, collect) {
  if (!translationEnabled || text == null) return null;
  text = String(text);
  var result = translatePart(text);
  if (result !== null) return result === text ? null : result;
  if (text.indexOf("\n") === -1) {
    if (collect) collectUnknown(text);
    return null;
  }
  var parts = text.split(/(\r?\n)/);
  var missing = [];
  var matched = false;
  for (var i = 0; i < parts.length; i += 2) {
    if (!normalizeKey(parts[i])) continue;
    var line = translatePart(parts[i]);
    if (line === null) {
      if (collect) missing.push(parts[i]);
    } else {
      matched = true;
      parts[i] = line;
    }
  }
  if (collect) {
    if (matched) missing.forEach(collectUnknown);
    else collectUnknown(text);
  }
  result = parts.join("");
  return result === text ? null : result;
}

// UE4SSL 对象可能在两次定时回调之间销毁。读取状态只用属性，不调用控件方法取文本。
var ueError = false;

function isLive(obj) {
  if (traveling || !obj || typeof obj !== "object") return false;
  try {
    return typeof obj.IsValid !== "function" || !!obj.IsValid();
  } catch (e) {
    ueError = true;
    return false;
  }
}

function address(obj) {
  if (!isLive(obj) || traveling) return null;
  try {
    var id = obj.GetAddress();
    if (id == null || !id || /^(?:0x)?0+$/i.test(String(id))) return null;
    return String(id);
  } catch (e) {
    ueError = true;
    return null;
  }
}

function safeFullName(obj) {
  if (!isLive(obj) || traveling || typeof obj.GetFullName !== "function") return "";
  try {
    var name = obj.GetFullName();
    return name == null ? "" : String(name);
  } catch (e) {
    ueError = true;
    return "";
  }
}

function property(obj, name) {
  if (!isLive(obj) || traveling) return null;
  try {
    return GetProperty(obj, name);
  } catch (e) {
    ueError = true;
    return null;
  }
}

function isHidden(obj) {
  var v = property(obj, "Visibility");
  // ESlateVisibility 的 3、4 是不接收点击，仍然能显示。拿不到属性时照常扫描。
  return v === 1 || v === 2 || v === "Collapsed" || v === "Hidden";
}

function dispatch(widget, id, method, value) {
  if (!id || address(widget) !== id || traveling) return false;
  try {
    // 同步分发失败时留给后续扫描重试，同一次写入只走一条调用路径。
    if (typeof __umgDispatchSync === "function") {
      return __umgDispatchSync(widget, method, value) !== false;
    }
    return CallFunction(widget, method, value) !== false;
  } catch (e) {
    return false;
  }
}

var carbon = null;
var retryFontAt = 0;
var CARBON_PATH = "/Game/Art/Fonts/Carbon.Carbon";

function applyFont(widget, id) {
  if (traveling) return false;
  try {
    if (!isLive(carbon)) {
      if (traveling || Date.now() < retryFontAt) return false;
      retryFontAt = Date.now() + 5000;
      var found = null;
      if (typeof StaticFindObject === "function") {
        try { found = StaticFindObject(CARBON_PATH); } catch (e) {}
      }
      if (!isLive(found) && !traveling) found = LoadObject(CARBON_PATH);
      if (!isLive(found) || traveling) return false;
      carbon = found;
    }
    var font = property(widget, "Font");
    if (traveling || !font || typeof font !== "object") return false;
    font.FontObject = carbon;
    font.TypefaceFontName = "Regular";
    return dispatch(widget, id, "SetFont", font);
  } catch (e) {
    return false;
  }
}

// labels 只缓存上轮结果。已改写的控件单独保存原文，切页卸载多轮后也能还原。
// 两者都不保存控件或字体对象。
var labels = Object.create(null);
var originals = new Map();
var ORIGINAL_LIMIT = 4096;
var ABSENT_ROUNDS = 12;
var completedRounds = 0;
var originalEntries = null;

function resetLabelCache() {
  labels = Object.create(null);
  originals = new Map();
  completedRounds = 0;
  originalEntries = null;
}

// 接近上限才清理。跨批沿用迭代器，每批最多检查 32 条，只按完整扫描轮次计龄。
function pruneOriginals(now) {
  if (originals.size < ORIGINAL_LIMIT * 0.75 || completedRounds < ABSENT_ROUNDS) return;
  if (!originalEntries) originalEntries = originals.entries();
  for (var i = 0; i < 32 && Date.now() - now < SLICE_MS; i++) {
    var entry = originalEntries.next();
    if (entry.done) {
      originalEntries = null;
      break;
    }
    var label = entry.value[1];
    if (completedRounds - label.lastSeen >= ABSENT_ROUNDS) originals.delete(entry.value[0]);
  }
}

function forgetLabel(id) {
  delete labels[id];
  originals.delete(id);
}

function processLabel(state, widget, id, fullName) {
  var label = originals.get(id) || labels[id];
  if (!translationEnabled && !label) return;
  var raw = property(widget, "Text");
  if (traveling || raw == null) return;
  var text = String(raw);
  if (text === "null" || text === "undefined") return;
  if (!text) {
    forgetLabel(id);
    return;
  }

  if (!label || (text !== label.current && text !== label.pending)) {
    // 控件被复用或游戏刷新了文本。只从本次观测的内容开始处理。
    if (label) forgetLabel(id);
    if (!translationEnabled) return;
    label = { name: fullName, source: text, current: text, hasFont: false };
  }
  state.labels[id] = label;
  if (label.pending === text) {
    // 上一次在 SetText 之后被宿主中断。原文仍在，无需重复写入。
    label.current = text;
    label.mode = null;
  }
  label.pending = null;
  var mode = translationEnabled ? (CONFIG.translateModNames ? "all" : "ui") : "original";
  var wroteText = false;
  if (label.mode !== mode) {
    var target = translate(label.source, true) || label.source;
    if (target !== text) {
      // 先留存原文再写。达到上限时不再改新控件，不能淘汰仍待还原的原文。
      if (!originals.has(id) && originals.size >= ORIGINAL_LIMIT) return;
      label.lastSeen = completedRounds + 1;
      originals.set(id, label);
      state.writes++;
      label.pending = target;
      // 抛错前也可能已写入，保留 pending，下一轮读回确认或重试。
      if (!dispatch(widget, id, "SetText", target)) return;
      wroteText = true;
      label.current = target;
      label.pending = null;
    }
    label.mode = mode;
  }
  if (label.current === label.source) {
    originals.delete(id);
  } else if (translationEnabled && !label.hasFont) {
    if (!wroteText) state.writes++;
    label.hasFont = applyFont(widget, id);
  }
}

// 广度优先。一个槽位或一条活动列表项也算一步，避免单个大面板在一次回调内遍历全部子项。
var ACTIVE_LIMIT = 512;
var SLOT_LIMIT = 4096;
var STEP_ATTEMPTS = 2;

function classNameOf(fullName) {
  var space = fullName.indexOf(" ");
  return space === -1 ? fullName : fullName.slice(0, space);
}

function probeActiveWidgets(widget, fullName) {
  var className = classNameOf(fullName);
  var list = null;
  if (className === "LIB_WT_DynamicSettingsPage_C") {
    list = property(widget, "ActiveWidgets");
  } else if (className === "ListView" || className === "TileView" || className === "TreeView") {
    var pool = property(widget, "EntryWidgetPool");
    if (!pool || typeof pool !== "object") return null;
    list = property(pool, "ActiveWidgets");
    if (!traveling && list == null && typeof pool.GetAddress !== "function") {
      try { list = pool.ActiveWidgets; } catch (e) { list = null; }
    }
  } else {
    return null;
  }
  if (!Array.isArray(list) || !list.length || list.length > ACTIVE_LIMIT) return null;
  return list;
}

function enqueue(state, widget) {
  if (!widget || typeof widget !== "object") return;
  var id = address(widget);
  if (!id || state.seen[id]) return;
  // 即使 Text 暂时读不到，已挂在树上的控件也应保留原文。
  var label = originals.get(id);
  if (label) label.lastSeen = completedRounds + 1;
  state.queue.push({ widget: widget, id: id, attempts: 0 });
  state.seen[id] = true;
}

function beginRound(start) {
  var state = {
    queue: [], cursor: 0,
    seen: Object.create(null),
    labels: Object.create(null),
    writes: 0
  };
  enqueue(state, start);
  return state;
}

// 推进游标放在工作完成之后。若被 QuickJS 硬中断，下次从该控件或槽位继续。
function step(state, job) {
  var widget = job.widget;
  if (traveling) return true;
  if (address(widget) !== job.id) {
    forgetLabel(job.id);
    return true;
  }
  if (traveling) return true;
  if (job.expanded) {
    if (job.index < job.slotCount) {
      var slot = null;
      try { slot = job.slots[job.index]; } catch (e) {}
      enqueue(state, property(slot, "Content"));
      job.index++;
      return job.index >= job.slotCount && job.activeIndex >= job.activeCount;
    }
    if (job.activeIndex < job.activeCount) {
      var row = null;
      try { row = job.active[job.activeIndex]; } catch (e) {}
      enqueue(state, row);
      job.activeIndex++;
      return job.activeIndex >= job.activeCount;
    }
    return true;
  }

  var fullName = String(widget.GetFullName());
  var previous = originals.get(job.id) || labels[job.id];
  if (previous && previous.name !== fullName) forgetLabel(job.id);
  if (fullName.indexOf("TextBlock") !== -1) {
    processLabel(state, widget, job.id, fullName);
    return true;
  }

  var tree = property(widget, "WidgetTree");
  if (tree) enqueue(state, property(tree, "RootWidget"));
  enqueue(state, property(widget, "Content"));
  var slots = property(widget, "Slots");
  var active = probeActiveWidgets(widget, fullName);
  var count = Array.isArray(slots) ? slots.length : 0;
  job.slots = count > 0 && count <= SLOT_LIMIT ? slots : null;
  job.slotCount = job.slots ? count : 0;
  job.index = 0;
  job.active = active;
  job.activeCount = active ? active.length : 0;
  job.activeIndex = 0;
  if (!job.slots && !job.active) return true;
  // 最后才标记完成，途中中断时重新准备两组子项。
  job.expanded = true;
  return false;
}

// 本机约 6 ms 的 Tick 预算由脚本共享。步骤间主动让出，单次原生调用仍可能超时。
var SLICE_MS = 3;
var MAX_STEPS = 24;
var WRITE_LIMIT = 4; // 每批最多修改 4 个控件。文本和字体成对处理，单独重试字体也占一份。
var IDLE_MS = 500;
var HIDDEN_WATCH_MS = 250;
var ROUND_GAP_MS = 800;
var EMPTY_PROBE_MAX_MS = 4000;
var MAX_PROBE_MS = 4000;
var MAP_TIMEOUT_MS = 30000;
var HIDDEN_MAP_TIMEOUT_MS = 40000;
var MAP_SETTLE_MS = 1800;
var MAP_CHECKS = [2000, 6000, 14000, 26000]; // 从冷却结束起算，只复核跨图前的旧树。
var HIDDEN_MAP_CHECKS = [2000, 6000, 14000, 24000, 36000];

var traveling = false;
var waitingPost = false;
var resumeAt = 0;
var savedTree = null;
var mapReview = null;
var probe = null;
var probeDelay = IDLE_MS;
var root = null;
var rootId = null;
var rootFullName = null;
var rootFailures = 0;
var justBound = false;
var trackedMenus = [];
var startId = null;
var treeReady = false;
var nextProbeAt = 0;
var nextScanAt = 0;
var round = null;

var gameInstance = null;
var nextGameInstanceAt = 0;
var worldFailures = 0;
var worldTotalFailures = 0;
var worldDisabled = false;
var worldTrackingActive = false;
var lastWorldSig = null;
var worldNullSince = 0;

function resetTree() {
  treeReady = false;
  round = null;
  startId = null;
  resetLabelCache();
}

function resetRoot() {
  root = null;
  rootId = null;
  rootFullName = null;
  rootFailures = 0;
  justBound = false;
  probe = null;
  probeDelay = IDLE_MS;
  nextProbeAt = 0;
  resetTree();
}

// 两个通知可能在同一轮到达，也可能只收到其中一个。回调不触碰 UE 对象。
function pauseForMap(pre, seamless) {
  var changed = !traveling || waitingPost !== pre;
  traveling = true;
  waitingPost = pre;
  resumeAt = Date.now() + (pre ? MAP_TIMEOUT_MS : MAP_SETTLE_MS);
  nextScanAt = 0;
  // 只留下字符串身份和原文数据。重复通知时没有新树，不能覆盖上次备份。
  if (rootId && startId) {
    savedTree = { rootId: rootId, startId: startId, originals: originals, rounds: completedRounds };
  }
  // 同树恢复后仍要识别晚到的新菜单，复核只保留两个字符串身份和进度。
  mapReview = savedTree && { rootId: savedTree.rootId, startId: savedTree.startId, index: 0 };
  resetRoot();
  trackedMenus = [];
  carbon = null;
  retryFontAt = 0;
  if (changed) log(seamless ? "world changed" : (pre ? "LoadMap pre" : "LoadMap post"));
}

var lookupWarned = false;

function findMenus() {
  try {
    if (typeof FindAllOf === "function") {
      var all = FindAllOf("ModHub_C");
      return Array.isArray(all) ? all : [];
    }
    if (typeof FindFirstOf === "function") return [FindFirstOf("ModHub_C")];
  } catch (e) {}
  if (!lookupWarned) {
    lookupWarned = true;
    log("ModHub_C lookup unavailable, retrying");
  }
  return [];
}

function checkMenu(search, hub) {
  var id = address(hub);
  if (!id || traveling) return;
  var name = safeFullName(hub);
  if (traveling || !name || name.indexOf("Default__") !== -1) return;
  // GetFullName 通常是“类名 路径”。格式不同时用类对象的短名核对。
  if (classNameOf(name) !== "ModHub_C") {
    if (typeof hub.GetClass !== "function") return;
    var cls = hub.GetClass();
    if (!isLive(cls) || traveling || cls.GetName() !== "ModHub_C") return;
  }
  var start = property(property(hub, "WidgetTree"), "RootWidget");
  var sid = address(start);
  if (!sid || typeof start.GetFullName !== "function") return;
  var score = 0;
  if (!isHidden(hub) && !isHidden(start)) {
    score = confirmedVisible(hub, id) && confirmedVisible(start, sid) ? 2 : 1;
  }
  // 可见性优先。同分时跨图前的旧树或当前隐藏旧根排在新实例之后，与枚举顺序无关。
  var old = !!(mapReview && mapReview.rootId === id && mapReview.startId === sid) ||
    (!search.reviewing && !!rootId && id === rootId && name === rootFullName);
  var candidate = { hub: hub, id: id, name: name, sid: sid, score: score, old: old, failures: 0 };
  search.menus.push(candidate);
  var best = search.best;
  if (!best || score > best.score || (score === best.score && (!old || best.old))) {
    search.best = candidate;
  }
}

function mapChecksFor(reviewing) {
  return reviewing ? MAP_CHECKS : HIDDEN_MAP_CHECKS;
}

function reviewDue(now, reviewing) {
  var checks = mapChecksFor(reviewing);
  return mapReview && mapReview.index < checks.length &&
    now >= resumeAt + checks[mapReview.index];
}

function probeMenus(now, reviewing) {
  if (!probe) {
    // 查找前先退避。跳过已错过的复核时点，避免卡顿后连续补查。
    while (reviewDue(now, reviewing)) mapReview.index++;
    if (!reviewing) {
      var cap = trackedMenus.length === 0 ? EMPTY_PROBE_MAX_MS : MAX_PROBE_MS;
      nextProbeAt = now + probeDelay;
      probeDelay = Math.min(cap, probeDelay * 2);
    }
    var list = findMenus();
    if (traveling) return 0;
    probe = { list: list, index: 0, best: null, menus: [], reviewing: reviewing };
  }
  // 慢查找返回后直接保留候选，下批才读树。先移动游标，避免坏实例反复卡住整批。
  var steps = 0;
  while (probe.index < probe.list.length && steps < MAX_STEPS && Date.now() - now < SLICE_MS) {
    steps++;
    try {
      checkMenu(probe, probe.list[probe.index++]);
    } catch (e) {}
    if (traveling) return steps;
  }
  if (probe.index < probe.list.length) return steps;
  var best = probe.best;
  var menus = probe.menus;
  // 复核期间旧菜单仍能使用。跨批候选在接管前必须再次确认身份和双可见。
  if (reviewing && best && !best.old && best.score === 2) {
    if (Date.now() - now >= SLICE_MS) return steps;
    if (safeFullName(best.hub) !== best.name ||
        !confirmedVisible(best.hub, best.id) ||
        !confirmedVisible(property(property(best.hub, "WidgetTree"), "RootWidget"), best.sid)) best = null;
  }
  probe = null;
  if (traveling) return steps;
  if (reviewing) {
    trackedMenus = menus;
    if (!best || best.old || best.score !== 2) return steps;
  } else {
    trackedMenus = menus;
    var rootPresent = false;
    for (var i = 0; i < menus.length; i++) {
      if (menus[i].id === rootId && menus[i].name === rootFullName) {
        rootPresent = true;
        break;
      }
    }
    if (menus.length === 0 && root && !rootPresent) {
      resetRoot();
      return steps;
    }
    if (!best) return steps;
    var adopt = !root || !rootPresent || best.score > 0 || (!best.old && best.id !== rootId);
    if (!adopt) return steps;
  }
  if (best) {
    if (!best.old) mapReview = null;
    if (best.id !== rootId || best.name !== rootFullName) {
      if (savedTree && savedTree.rootId !== best.id) savedTree = null;
      resetTree();
      log("root " + (rootId ? "changed" : "bound") + ": " + best.id);
    }
    root = best.hub;
    rootId = best.id;
    rootFullName = best.name;
    rootFailures = 0;
    justBound = true;
  }
  return steps;
}

function verifyRootIdentity() {
  if (!root || !rootFullName) return false;
  var name = safeFullName(root);
  return !!name && name === rootFullName && name.indexOf("Default__") === -1;
}

function visibleStart(budget) {
  var verifiedThisTick = justBound;
  justBound = false;
  var cachedId = address(root);
  if (cachedId !== rootId) {
    if (cachedId || !isLive(root)) resetRoot();
    return null;
  }
  if ((!treeReady && !verifiedThisTick) || rootFailures > 1) {
    if (budget) budget.used++;
    if (!verifyRootIdentity()) {
      resetRoot();
      return null;
    }
  }
  if (isHidden(root)) return null;
  var start = property(property(root, "WidgetTree"), "RootWidget");
  var id = address(start);
  if (!id) {
    if (start && !isLive(start)) resetRoot();
    return null;
  }
  if (id !== startId) {
    if (!verifiedThisTick) {
      if (budget) budget.used++;
      if (!verifyRootIdentity()) {
        resetRoot();
        return null;
      }
    }
    if (budget) budget.used++;
    var startName = safeFullName(start);
    if (!startName || startName.indexOf("Default__") !== -1) {
      if (!isLive(start)) resetRoot();
      return null;
    }
    if (mapReview && (rootId !== mapReview.rootId || id !== mapReview.startId)) {
      mapReview = null;
      probe = null;
    }
    if (startId) {
      resetTree();
      log("root widget changed: " + id);
    }
    startId = id;
    if (savedTree) {
      if (savedTree.rootId === rootId && savedTree.startId === startId) {
        originals = savedTree.originals;
        completedRounds = savedTree.rounds;
      }
      savedTree = null;
    }
  }
  return isHidden(start) ? null : start;
}

function safeVisibleStart(now, budget) {
  if (!root) return null;
  if (rootFailures >= 2) {
    var badId = rootId;
    log("root dropped after failures");
    trackedMenus = trackedMenus.filter(function (m) { return m.id !== badId; });
    resetRoot();
    return null;
  }
  nextScanAt = now + IDLE_MS;
  rootFailures++;
  ueError = false;
  var start = visibleStart(budget);
  if (traveling) return null;
  if (!ueError) rootFailures = 0;
  return start;
}

function checkTrackedMenus(now, budget) {
  if (!trackedMenus.length) return null;
  var kept = [];
  var promoted = null;
  for (var i = 0; i < trackedMenus.length; i++) {
    var m = trackedMenus[i];
    if (m.failures >= 2) {
      if (m.id === rootId) resetRoot();
      continue;
    }
    nextScanAt = now + IDLE_MS;
    m.failures++;
    ueError = false;
    var id = address(m.hub);
    if (id && budget) budget.used++;
    var name = id ? safeFullName(m.hub) : "";
    if (id !== m.id || !name || name !== m.name || name.indexOf("Default__") !== -1) {
      if (m.id === rootId) resetRoot();
      continue;
    }
    var hiddenHub = isHidden(m.hub);
    var widget = !hiddenHub ? property(property(m.hub, "WidgetTree"), "RootWidget") : null;
    var wid = widget ? address(widget) : null;
    var hiddenWidget = wid ? isHidden(widget) : true;
    if (ueError) {
      kept.push(m);
      continue;
    }
    m.failures = 0;
    kept.push(m);
    if (!promoted && !hiddenHub && wid && !hiddenWidget) {
      promoted = { m: m, start: widget };
    }
  }
  trackedMenus = kept;
  if (!promoted) return null;
  var target = promoted.m;
  if (target.id !== rootId || target.name !== rootFullName) {
    if (savedTree && savedTree.rootId !== target.id) savedTree = null;
    resetTree();
    log("root " + (rootId ? "changed" : "bound") + ": " + target.id);
    root = target.hub;
    rootId = target.id;
    rootFullName = target.name;
    rootFailures = 0;
  }
  justBound = true;
  return promoted.start;
}

function disableWorldWatch() {
  worldDisabled = true;
  worldTrackingActive = false;
  worldNullSince = 0;
  lastWorldSig = null;
  gameInstance = null;
  worldFailures = 0;
  log("world watch: disabled");
}

function readWorldSig(now, allowLookup) {
  if (traveling || worldDisabled) return null;
  if (worldTotalFailures >= 6) {
    disableWorldWatch();
    return null;
  }
  if (worldFailures >= 2) {
    gameInstance = null;
    worldFailures = 0;
  }
  if (!isLive(gameInstance)) {
    gameInstance = null;
    if (!allowLookup || now < nextGameInstanceAt || typeof FindFirstOf !== "function") return null;
    nextScanAt = now + IDLE_MS;
    worldFailures++;
    worldTotalFailures++;
    ueError = false;
    try {
      gameInstance = FindFirstOf("GameInstance");
    } catch (e) {
      ueError = true;
      gameInstance = null;
    }
    if (traveling) return null;
    if (ueError) {
      if (worldFailures >= 2) { gameInstance = null; worldFailures = 0; }
      if (worldTotalFailures >= 6) disableWorldWatch();
      return null;
    }
    if (!isLive(gameInstance)) {
      gameInstance = null;
      worldFailures = 0;
      worldTotalFailures = 0;
      nextGameInstanceAt = now + 10000;
      return null;
    }
    worldFailures = 0;
    worldTotalFailures = 0;
  }

  nextScanAt = now + IDLE_MS;
  worldFailures++;
  worldTotalFailures++;
  ueError = false;
  var players = property(gameInstance, "LocalPlayers");
  var lp = Array.isArray(players) && players.length > 0 ? players[0] : null;
  var wid = null;
  var gsid = null;
  var pcid = null;
  if (lp) {
    var vp = property(lp, "ViewportClient");
    var world = vp ? property(vp, "World") : null;
    var gs = world ? property(world, "GameState") : null;
    var pc = property(lp, "PlayerController");
    wid = address(world);
    gsid = address(gs);
    pcid = address(pc);
  }
  if (traveling) return null;
  if (ueError) {
    if (worldFailures >= 2) { gameInstance = null; worldFailures = 0; }
    if (worldTotalFailures >= 6) disableWorldWatch();
    return null;
  }
  worldFailures = 0;
  worldTotalFailures = 0;
  if (wid || gsid || pcid) return (wid || "") + "|" + (gsid || "") + "|" + (pcid || "");
  return null;
}

function checkWorldWatch(now, allowLookup) {
  if (traveling || worldDisabled) return false;
  var sig = readWorldSig(now, allowLookup);
  if (traveling) return true;
  if (sig !== null) {
    worldNullSince = 0;
    if (!worldTrackingActive) {
      worldTrackingActive = true;
      lastWorldSig = sig;
      log("world watch: active");
    } else if (sig !== lastWorldSig) {
      lastWorldSig = sig;
      pauseForMap(false, true);
      return true;
    }
    return false;
  }
  if (worldTrackingActive) {
    if (!worldNullSince) worldNullSince = now;
    if (now - worldNullSince < 5000) {
      treeReady = false;
      round = null;
      nextScanAt = now + HIDDEN_WATCH_MS;
      return true;
    }
    worldTrackingActive = false;
    worldNullSince = 0;
    lastWorldSig = null;
    log("world watch: fallback");
  }
  return false;
}

function scan() {
  var now = Date.now();
  justBound = false;
  if (traveling) {
    if (now < resumeAt) return;
    traveling = false;
    if (waitingPost) log("LoadMap post timeout");
    waitingPost = false;
  }
  if (mapReview) {
    var reviewTimeout = treeReady ? MAP_TIMEOUT_MS : HIDDEN_MAP_TIMEOUT_MS;
    if (now >= resumeAt + reviewTimeout) {
      mapReview = null;
      if (probe && probe.reviewing) probe = null;
    }
  }
  if (now < nextScanAt) return;
  // 原生调用可能硬中断，提前安排退避。有效且可见的根不做周期性全局查找。
  nextScanAt = now + IDLE_MS;
  var STEP_LIMIT = MAX_STEPS;
  var budget = { used: 0 };
  var start = safeVisibleStart(now, budget);
  if (!start) {
    // 隐藏或暂时读空时只丢队列，原文留到确认换根、换树或失效再清。
    treeReady = false;
    round = null;
    if (traveling) return;
    if (worldTrackingActive || (root && !probe)) {
      if (checkWorldWatch(now, !!root && !probe)) return;
    }
    if (!probe && trackedMenus.length > 0) {
      if (checkTrackedMenus(now, budget)) {
        start = safeVisibleStart(now, budget);
      }
      if (traveling) return;
    }
  }
  if (!start) {
    var watchOnly = !probe && trackedMenus.length > 0 && worldTrackingActive && !mapReview;
    var waitProbe = !probe && (watchOnly || (!reviewDue(now, false) && now < nextProbeAt));
    if (waitProbe) {
      if (trackedMenus.length > 0) nextScanAt = now + HIDDEN_WATCH_MS;
      return;
    }
  }
  if (!start || probe || reviewDue(now, true)) {
    if (Date.now() - now >= SLICE_MS) {
      if (!start && trackedMenus.length > 0) nextScanAt = now + HIDDEN_WATCH_MS;
      return;
    }
    STEP_LIMIT -= probeMenus(now, !!start);
    if (traveling) return;
    if (probe || (root && Date.now() - now >= SLICE_MS)) {
      nextScanAt = 0;
      return;
    }
    if (!root) return;
    if (!start || !startId) {
      start = safeVisibleStart(now, budget);
      if (traveling) return;
    }
    if (!start) {
      if (trackedMenus.length > 0) nextScanAt = now + HIDDEN_WATCH_MS;
      return;
    }
  }
  STEP_LIMIT -= budget.used;
  if (traveling) return;
  if (!round && worldTrackingActive && !worldDisabled) {
    if (checkWorldWatch(now, false)) return;
  }
  treeReady = true;
  probeDelay = 2000;
  nextProbeAt = now + probeDelay;
  nextScanAt = 0;

  if (Date.now() - now >= SLICE_MS) return;
  if (!round) {
    nextScanAt = Date.now() + IDLE_MS;
    var fresh = beginRound(start);
    if (traveling) return;
    round = fresh;
    nextScanAt = 0;
  }
  pruneOriginals(now);
  round.writes = 0;
  for (var n = 0; n < STEP_LIMIT && round.cursor < round.queue.length; n++) {
    if (Date.now() - now >= SLICE_MS || round.writes >= WRITE_LIMIT) return;
    var job = round.queue[round.cursor];
    if (job.attempts >= STEP_ATTEMPTS) {
      // 同一步连续硬中断，只在本轮跳过该任务，继续处理队列里的其他控件。
      round.cursor++;
      continue;
    }
    // 硬中断不会执行 catch 或 finally。正常返回后才解除退避并清零本步计数。
    nextScanAt = Date.now() + IDLE_MS;
    job.attempts++;
    var done = true;
    try {
      done = step(round, job);
    } catch (e) {
      // 某个控件已失效或无法读取，其他分支仍需翻译。
    }
    if (traveling || !round) return;
    job.attempts = 0;
    nextScanAt = 0;
    if (done) round.cursor++;
  }
  if (round.cursor === round.queue.length) {
    labels = round.labels;
    completedRounds++;
    round = null;
    nextScanAt = Date.now() + ROUND_GAP_MS;
  }
}

function setTranslationEnabled(enabled) {
  if (translationEnabled === enabled) return;
  translationEnabled = !!enabled;
  round = null;
  nextScanAt = 0;
  log("translation: " + (translationEnabled ? "Chinese" : "original"));
}

function setTranslateModNames(enabled) {
  if (CONFIG.translateModNames === enabled) return;
  CONFIG.translateModNames = !!enabled;
  round = null;
  nextScanAt = 0;
  log("mod names: " + (CONFIG.translateModNames ? "Chinese" : "original"));
}

// 扫描在可见性未知时仍可继续，按键则要求两个控件都能确认有效且当前可见。
function confirmedVisible(widget, expectedId) {
  if (!widget || !expectedId || typeof widget.IsValid !== "function" || address(widget) !== expectedId) {
    return false;
  }
  var v = property(widget, "Visibility");
  return v === 0 || v === 3 || v === 4 ||
    v === "Visible" || v === "HitTestInvisible" || v === "SelfHitTestInvisible";
}

function toggleIfVisible() {
  // 只复核已扫描的菜单。游戏或聊天中的按键不触发查根，也不留到下次打开时执行。
  try {
    if (traveling || !treeReady || !confirmedVisible(root, rootId)) return;
    var start = property(property(root, "WidgetTree"), "RootWidget");
    if (!confirmedVisible(start, startId) || traveling) return;
    setTranslationEnabled(!translationEnabled);
  } catch (e) {}
}

function registerToggleKey() {
  if (!CONFIG.toggleKey) return;
  if (typeof RegisterKeyBind === "function") {
    try {
      var ok = RegisterKeyBind(CONFIG.toggleKey.toUpperCase(), toggleIfVisible, CONFIG.toggleModifiers);
      if (ok !== false) return;
    } catch (e) {}
  }
  log("key unavailable: " + CONFIG.toggleKey + ", translation remains enabled");
}

function registerMapHook(register, pre) {
  if (typeof register === "function") {
    try {
      var id = register(function () { pauseForMap(pre); });
      if (Number.isInteger(id) && id > 0) return;
    } catch (e) {}
  }
  log("LoadMap " + (pre ? "pre" : "post") + " unavailable");
}

log("v0.30 start, dict=" + Object.keys(exact).length);
loadConfig();
registerMapHook(typeof RegisterLoadMapPreHook === "function" && RegisterLoadMapPreHook, true);
registerMapHook(typeof RegisterLoadMapPostHook === "function" && RegisterLoadMapPostHook, false);
registerToggleKey();
// 持续定时器在单次回调被中断后仍能唤醒扫描。冷却期间只检查时钟。
setInterval(scan, 20);
