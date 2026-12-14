// 本脚本由独立 qjs 最后加载。前两份脚本分别提供模拟宿主与完整发布产物。
function check(condition, message) {
  if (!condition) throw new Error(message);
}

check(game.logs.some(line => line.startsWith("[ModHubCN] v0.30 start")), "startup log");
check(game.timers.length === 1 && game.timers[0].ms > 0, "scan timer");
check(game.fileReads.length === 1 && game.fileReads[0] === game.modsDir + "/ModHubCN.config.json", "config path");
check(game.bindings.length === 1 && game.bindings[0].key === "I", "key binding");
const binding = game.bindings[0];
check(binding.modifiers.ctrl === false && binding.modifiers.shift === false &&
  binding.modifiers.alt === false, "default modifiers");
check(UI_DICT["MOD HUB"] && MOD_NAME_DICT["Mod Hub"], "embedded dictionaries");

check(translationEnabled && CONFIG.translateModNames, "start translated");
binding.callback();
check(game.lookups === 0 && translationEnabled, "ignore key before opening");
const titleBlock = game.text("MOD HUB");
const nameBlock = game.text("Mod Hub");
const linesBlock = game.text("Base\r\nHOME");
const overlayBlock = game.text("Active HUD overlay: Default");
const menuPanel = game.open(titleBlock, nameBlock, linesBlock, overlayBlock);
game.tick();
check(game.writes === 4 && game.fonts === 4, "first scan");
check(titleBlock.Text === UI_DICT["MOD HUB"], "title");
check(nameBlock.Text === MOD_NAME_DICT["Mod Hub"], "translated name");
check(linesBlock.Text === UI_DICT.BASE + "\r\n" + UI_DICT.HOME, "multiline lookup");
check(overlayBlock.Text === "当前 HUD 覆盖层: 默认", "default overlay");
check(translate("Active HUD overlay: My  HUD") === "当前 HUD 覆盖层: My  HUD", "custom overlay");
menuPanel.Visibility = 2;
binding.callback();
check(translationEnabled, "ignore key while hidden");
menuPanel.Visibility = 0;
game.tick(1000);
check(nameBlock.Text === MOD_NAME_DICT["Mod Hub"] && game.writes === 4, "no deferred key");
const beforeKey = game.lookups;
binding.callback();
check(!translationEnabled && CONFIG.translateModNames, "independent mode");
check(game.lookups === beforeKey && game.writes === 4, "no key-time lookup or write");
game.tick();
check(titleBlock.Text === "MOD HUB" && nameBlock.Text === "Mod Hub", "restore title and name");
check(linesBlock.Text === "Base\r\nHOME" && overlayBlock.Text === "Active HUD overlay: Default",
  "restore multiline and dynamic text");
const missingText = "Un\u200bm\u200cap\u200dped\ufeff probe";
const missingBlock = game.text(missingText);
const extraBlock = game.text("HOME");
menuPanel.Slots.push({ Content: missingBlock }, { Content: game.text("Unmapped probe") }, { Content: extraBlock });
game.tick(1000);
check(game.writes === 8 && extraBlock.Text === "HOME", "leave new widgets alone");
check(!game.logs.some(line => line.includes("unknown:")), "no sampling in original mode");
binding.callback();
check(game.tick().writes === 4 && extraBlock.Text === "HOME", "resume in batches");
game.tick();
check(translationEnabled && extraBlock.Text === UI_DICT.HOME, "finish translation");
check(titleBlock.Text === UI_DICT["MOD HUB"] && nameBlock.Text === MOD_NAME_DICT["Mod Hub"], "translate again");

// 实机样例只在当前解释器注入干净键，独立于发布词典的收录进度。
const cleanKey = "Scales values based on enemy resistance specified by difficulty settings";
indexDictionary({ [cleanKey]: "测试译文" }, false);
const rawKey = cleanKey.replace("based", "\u200b\u200bbased");
check(translate(rawKey) === "测试译文", "double U+200B");
check(translate(rawKey.replace("values ", "values  ")) === null, "preserve ordinary spaces");
const decorated = "\u200b  ←\tB\u200ca\u200dse\ufeff →  \r\nHO\u200bME";
check(translate(decorated) === "  ←\t" + UI_DICT.BASE + " →  \r\n" + UI_DICT.HOME, "zero-width slicing");

const secondScan = game.tick(1000);
check(missingBlock.Text === missingText && !secondScan.writes && !secondScan.fonts, "unchanged miss");
const misses = game.logs.filter(line => line.includes("unknown:"));
check(misses.length === 1 && misses[0] === "[ModHubCN] unknown: Unmapped probe", "clean unknown once");

binding.callback();
check(game.tick().writes === 4, "partial restore");
extraBlock.valid = false;
binding.callback();
game.tick();
game.tick();
check(game.stale === 0 && titleBlock.Text === UI_DICT["MOD HUB"], "cancel restore, skip stale widget");
setTranslateModNames(false);
game.tick();
check(nameBlock.Text === "Mod Hub" && titleBlock.Text === UI_DICT["MOD HUB"], "name preference");
binding.callback();
game.tick();
check(titleBlock.Text === "MOD HUB" && nameBlock.Text === "Mod Hub", "original mode with original names");
binding.callback();
game.tick();
check(titleBlock.Text === UI_DICT["MOD HUB"] && nameBlock.Text === "Mod Hub", "preserve name preference");

// 根暂时读空，随后旧页面又在其他页显示期间离开多轮。
const activeTree = game.root.WidgetTree;
game.root.WidgetTree = null;
game.tick(1000);
binding.callback();
check(translationEnabled, "ignore key during unavailable tree");
game.root.WidgetTree = activeTree;
game.tick(1000);
const priorPage = menuPanel.Slots;
const newPageLabel = game.text("Home");
menuPanel.Slots = [{ Content: newPageLabel }];
for (let i = 0; i < 4; i++) game.tick(1000);
binding.callback();
game.tick();
check(newPageLabel.Text === "Home", "restore current page");
menuPanel.Slots = priorPage;
game.tick(1000);
check(titleBlock.Text === "MOD HUB" && linesBlock.Text === "Base\r\nHOME", "restore returning page");

// 验证 DRGLib 动态页、ListView ActiveWidgets 与非列表路径隔离，以及新增两条静态词条。
const profileMissing = game.text("Add empty profile");
const profileDefault = game.text("Profile \"Default\" is a default profile, and cannot be edited");
const nonListTarget = game.text("HOME");
const nonList = game.widget("Panel", { EntryWidgetPool: { ActiveWidgets: [nonListTarget] } });
nonList.GetFullName = function () {
  game.check(this);
  game.step();
  return "Panel ModHub.ListView_54.Child_" + this.id;
};
const dynList = game.widget("ListView", { EntryWidgetPool: { ActiveWidgets: [profileDefault] } });
const dynPage = game.widget("LIB_WT_DynamicSettingsPage_C", {
  ActiveWidgets: [profileMissing],
  WidgetTree: { RootWidget: dynList }
});
binding.callback();
menuPanel.Slots = [{ Content: dynPage }, { Content: nonList }];
game.tick(1000);
game.tick();
check(profileMissing.Text === UI_DICT["Add empty profile"], "dynamic page ActiveWidgets");
check(profileDefault.Text === UI_DICT["Profile \"Default\" is a default profile, and cannot be edited"], "list ActiveWidgets");
check(nonListTarget.Text === "HOME", "ignore non-list with ListView_54 in path");
check(game.stale === 0, "no stale widget access");

// 旧菜单仍有效且正好剩下一项未扫描。跨图后不能再沿用旧队列。
check(typeof game.preMap === "function" && typeof game.postMap === "function", "map hooks");
const pending = Array.from({ length: 5 }, () => game.text("HOME"));
menuPanel.Slots = pending.map(Content => ({ Content, slot: true }));
check(game.tick(1000).writes === 4 && pending[4].Text === "HOME", "unfinished old page");
const beforeTravel = game.ueCalls;
game.preMap({});
binding.callback();
game.tick();
game.tick(10000);
check(game.ueCalls === beforeTravel && translationEnabled, "no UE calls or toggle during travel");

// 类默认对象也有可见的树，不能靠 Visibility 或数组顺序把它当成菜单。
const templateLabel = game.text("BASE");
game.open(templateLabel);
const defaultHub = game.root;
defaultHub.GetFullName = () => "ModHub_C /Game/UI/ModHub.Default__ModHub_C";
const hiddenLabel = game.text("HOME");
game.open(hiddenLabel);
const hiddenHub = game.root;
hiddenHub.Visibility = 2;
const arrivedTitle = game.text("MOD HUB");
const arrivedName = game.text("Mod Integration");
const arrivedPanel = game.open(arrivedTitle, arrivedName);
const searchClasses = [];
const firstLookup = FindFirstOf;
const allLookup = globalThis.FindAllOf;
globalThis.FindAllOf = name => {
  game.ueCalls++;
  game.lookups++;
  searchClasses.push(name);
  // 最后一个同样可见，漏掉 Default__ 过滤就会选错。
  return [hiddenHub, game.root, defaultHub];
};
globalThis.FindFirstOf = name => {
  game.ueCalls++;
  game.lookups++;
  searchClasses.push(name);
  return defaultHub;
};
game.postMap({});
game.tick(1799);
binding.callback();
check(game.ueCalls === beforeTravel && translationEnabled, "post-map cooldown");
game.tick(1);
check(searchClasses.length > 0 && searchClasses.every(name => name === "ModHub_C"), "only ModHub_C");
check(arrivedTitle.Text === UI_DICT["MOD HUB"] && arrivedName.Text === "Mod Integration",
  "resume on visible instance with original names");
check(arrivedTitle.Font.FontObject && arrivedTitle.Font.FontObject !== pending[0].Font.FontObject,
  "refresh font after travel");
check(templateLabel.Text === "BASE" && hiddenLabel.Text === "HOME" && pending[4].Text === "HOME",
  "skip CDO, hidden menu and old queue");
const stableLookups = game.lookups;
arrivedTitle.Text = "Home";
game.tick(6000);
check(game.lookups === stableLookups && arrivedTitle.Text === UI_DICT.HOME, "reuse stable root past 5 s");
binding.callback();
game.tick();
check(arrivedTitle.Text === "Home", "restore new page after travel");
binding.callback();
game.tick();

// 同步接口抛错后，不能再用 CallFunction 补写一次。恢复后由下一轮重试。
const syncDispatch = __umgDispatchSync;
const callFunction = CallFunction;
const retryLabel = game.text("BASE");
arrivedPanel.Slots.push({ Content: retryLabel, slot: true });
let failedWrites = 0;
let fallbackCalls = 0;
globalThis.__umgDispatchSync = () => {
  failedWrites++;
  throw new Error("mock dispatch failure");
};
globalThis.CallFunction = () => { fallbackCalls++; };
game.tick(1000);
check(failedWrites === 1 && fallbackCalls === 0 && retryLabel.Text === "BASE", "no dispatch fallback");
globalThis.__umgDispatchSync = syncDispatch;
globalThis.CallFunction = callFunction;
game.tick(1000);
check(retryLabel.Text === UI_DICT.BASE, "retry on next round");
globalThis.FindFirstOf = firstLookup;
globalThis.FindAllOf = allLookup;

// 同轮交付、单收 post、丢失 post 均须能在本次会话内重新找到菜单。
for (const phase of ["both", "post", "pre"]) {
  const calls = game.ueCalls;
  if (phase !== "post") game.preMap({});
  if (phase !== "pre") game.postMap({});
  const fresh = game.text("BASE");
  game.open(fresh);
  game.tick(phase === "pre" ? 29999 : 1799);
  check(game.ueCalls === calls, phase + " waits before scanning");
  game.tick(1);
  check(fresh.Text === UI_DICT.BASE && game.stale === 0, phase + " resumes");
}
check(game.timers.length === 1 && game.bindings.length === 1, "no duplicate timer or binding");

// Seamless Travel + 长时间隐藏挂机 0 FindAllOf + 地址复用防御。
function advanceQuick(ms) {
  const until = game.now + ms;
  while (game.now < until) game.tick(Math.min(20, until - game.now));
}
let worldIdx = 1;
const makeState = () => {
  const tag = worldIdx++;
  return [game.widget("LocalPlayer", {
    ViewportClient: game.widget("ViewportClient", {
      World: game.widget("World_" + tag, { GameState: game.widget("GS_" + tag, {}) })
    }),
    PlayerController: game.widget("PC_" + tag, {})
  })];
};
const gi = game.widget("GameInstance", { LocalPlayers: makeState() });
const seamlessOldLabel = game.text("HOME");
const seamlessOldHub = game.widget("ModHub_C", { WidgetTree: { RootWidget: game.widget("Panel", { Slots: [{ Content: seamlessOldLabel, slot: true }] }) } });
let activeMenus = [seamlessOldHub];
globalThis.FindAllOf = name => {
  game.ueCalls++;
  game.lookups++;
  return name === "ModHub_C" ? activeMenus.slice() : [];
};
globalThis.FindFirstOf = name => {
  game.ueCalls++;
  game.lookups++;
  return name === "GameInstance" ? gi : null;
};
game.postMap({});
advanceQuick(1800);
check(seamlessOldLabel.Text === UI_DICT.HOME, "bind seamless old hub");
seamlessOldHub.Visibility = 2;
advanceQuick(1000);
check(game.logs.includes("[ModHubCN] world watch: active"), "world watch active");
const idleLookups = game.lookups;
advanceQuick(600000);
check(game.lookups === idleLookups, "0 FindAllOf while hidden in same world");

// 模拟地址复用劫持：同地址变为 WBP_OptionRow_C 后立即驱逐。
const optText = game.text("OPTIONNAME");
seamlessOldHub.GetFullName = function () {
  game.check(this);
  game.step();
  return "WBP_OptionRow_C /Engine/Transient.WBP_OptionRow_" + this.id;
};
seamlessOldHub.WidgetTree = { RootWidget: game.widget("Panel", { Slots: [{ Content: optText, slot: true }] }) };
seamlessOldHub.Visibility = 0;

// Seamless Travel 到新世界，22 秒后生成新隐藏菜单，再打开并在 <= 300ms 内完成翻译。
gi.LocalPlayers = makeState();
const seamlessNewLabel = game.text("BASE");
const seamlessNewHub = game.widget("ModHub_C", { Visibility: 2, WidgetTree: { RootWidget: game.widget("Panel", { Slots: [{ Content: seamlessNewLabel, slot: true }] }) } });
activeMenus = [];
advanceQuick(22000);
check(optText.Text === "OPTIONNAME" && !game.logs.some(line => line.includes("unknown: OPTIONNAME")), "reject address reuse");
activeMenus = [seamlessNewHub];
advanceQuick(10000);
const postTravelLookups = game.lookups;
advanceQuick(120000);
check(game.lookups === postTravelLookups, "0 FindAllOf after new hidden menu adopted");
seamlessNewHub.Visibility = 0;
advanceQuick(300);
check(seamlessNewLabel.Text === UI_DICT.BASE, "fast translate after long hidden wait");

check(game.dirCalls === 1 && game.fileReads.length === 1 && game.fileWrites.length === 0, "read-only config");
console.log("QuickJS OK: startup, config, full hub, overlay, multiline, I, visibility, cache, zero-width, list-active, travel, CDO, dispatch, seamless");
