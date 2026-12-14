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

var UI_DICT = {
  "HOME": "主页",
  "GAMEPLAY": "玩法",
  "KEYBINDINGS": "按键绑定",
  "LOGS": "日志",
  "Key Bindings": "按键绑定",
  "MOD HUB": "模组中心",
  "ModHub": "模组中心",
  "Open Key:": "打开按键:",
  "Hub Opacity:": "界面透明度:",
  "Show Welcome in Spacerig": "在太空钻台显示欢迎提示",
  "Show Welcome in Mission": "在任务中显示欢迎提示",
  "Show Mod Messages": "显示模组消息",
  "Get help, request features, and report issues.": "获取帮助、请求功能、报告问题。",
  "*Get help, request features, and report issues.": "*获取帮助、请求功能、报告问题。",
  "Welcome to ModHub!": "欢迎使用模组中心！",
  "Welcome, ModHub is ready!": "欢迎，模组中心已就绪！",
  "Gameplay features have been enabled.": "玩法功能已启用。",
  "Press H to open the menu.": "按 H 打开菜单。",
  "Press a key...": "请按键...",
  "NO PAGES": "无页面",
  "PAGE TAB": "页面标签",
  "This mod does not have any menu pages.": "该模组没有任何菜单页面。",
  "Notifications": "通知",
  "Visuals": "视觉",
  "Support": "支持",
  "Settings": "设置",
  "Performance": "性能",
  "Lobby": "大厅",
  "Mission": "任务",
  "Landscape": "地形",
  "Max Players:": "最大玩家数:",
  "Force Droppod to Leave": "强制空降舱离开",
  "Hide Decals on Terrain": "隐藏地形贴花",
  "Hide Junk Debris": "隐藏杂物碎片",
  "Hide Shadows on Debris": "隐藏碎片阴影",
  "Hide Shadows on Terrain": "隐藏地形阴影",
  "ModHub provides a series of performance enhancement options so you can get the most out of your modding experience. Thanks to [Banagement / Our Lord And Savior Gabe Newell] for developing these features for ModHub.": "模组中心提供了一系列性能优化选项，让你获得更好的模组体验。感谢 [Banagement / 我们的救世主 Gabe Newell] 为模组中心开发这些功能。",
  "*Anytime a droppod is present the max lobby size is capped to 7 players.": "*空降舱在场时，大厅人数上限为 7 人。",
  "*This feature can only be activated by specific approved mods.": "*该功能只能由特定的已批准模组启用。",
  "The max number of players allowed in the lobby. The spacerig lobby is hard capped at 7 players.": "大厅允许的最大玩家数。太空钻台大厅上限为 7 名玩家。",
  "Forces the droppod to depart after initially landing or at the end of a mission. Because no one likes people sitting in the pod.": "让空降舱在初次降落后或任务结束时离开。毕竟没人喜欢坐在舱里干等。",
  "Angle": "角度",
  "Clear": "清除",
  "Color": "颜色",
  "Colour": "颜色",
  "Extra": "额外",
  "False": "关",
  "True": "开",
  "Large": "大",
  "Small": "小",
  "Medium": "中",
  "Reset": "重置",
  "Right": "右",
  "Left": "左",
  "Center": "中",
  "Value": "值",
  "title": "标题",
  "Enable": "启用",
  "Default": "默认",
  "Opacity": "透明度",
  "Refresh": "刷新",
  "Vanilla": "原版",
  "version": "版本",
  "Download": "下载",
  "Enhanced": "增强",
  "Improved": "改良",
  "Position": "位置",
  "Appearance": "外观",
  "Visibility": "可见性",
  "Valid:": "有效:",
  "Visible:": "可见:",
  "Attached:": "附加:",
  "Clicked": "点击",
  "Hovered": "悬停",
  "Unhovered": "未悬停",
  "Top Left": "左上",
  "Top Right": "右上",
  "Top Center": "上中",
  "Bottom Left": "左下",
  "Bottom Right": "右下",
  "Bottom Center": "下中",
  "Center X": "中心 X",
  "Center Y": "中心 Y",
  "Position X": "X 位置",
  "Position Y": "Y 位置",
  "Icon size": "图标大小",
  "Icon Colour": "图标颜色",
  "Saturation": "饱和度",
  "Text Colour": "文字颜色",
  "Background Colour": "背景颜色",
  "Text Outline Size": "文字描边大小",
  "Text Outline Colour": "文字描边颜色",
  "Toast Title": "提示标题",
  "Anchor Point": "锚点",
  "Relative to the anchor": "相对于锚点",
  "Visibility Reason:": "可见性原因:",
  "Local Mods": "本地模组",
  "Remote Mods": "远程模组",
  "Base Settings": "基础设置",
  "Miscellaneous": "杂项",
  "Color Settings": "颜色设置",
  "Appearance Settings": "外观设置",
  "Kill Sound Settings": "击杀音效设置",
  "Crafting": "锻造",
  "Chunks": "碎块",
  "Bonus Resources": "额外资源",
  "Primary Objectives": "主要目标",
  "Secondary Objectives": "次要目标",
  "[Player] Mods": "[玩家] 模组",
  "Resource Chunks": "资源碎块",
  "Sphere Settings": "球体设置",
  "Carve Sphere": "挖掘球体",
  "Carve Sphere Key": "挖掘球体按键",
  "Purple Mode": "紫色模式",
  "Nitra Purple": "硝石紫",
  "Dystrum": "异镝",
  "Nitra": "硝石",
  "Resource is not modified.": "不对资源外观进行修改。",
  "Resource is clearly visible without being too prominent.": "资源清晰可见，但不会过于突兀。",
  "Resource is highly visible in all lighting conditions.": "资源在所有光照条件下都非常显眼。",
  "Select the resources that should glow in the dark.": "选择需要在黑暗中发光的资源。",
  "At least one resource must be enabled!": "至少需要启用一种资源！",
  "Changes made during a mission are not visible until a new mission is loaded.": "任务中做出的更改要等新任务加载后才会生效。",
  "Marker Size": "标记大小",
  "Marker Type": "标记类型",
  "Crit Color": "暴击颜色",
  "Normal Color": "普通颜色",
  "Display Own Marker": "显示自己的标记",
  "Display Iron Will Marker": "显示钢铁意志标记",
  "Class Specific Marker Colors": "职业专属标记颜色",
  "The death marker uses a specific color for each class.": "死亡标记为每个职业使用特定颜色。",
  "The death marker uses the color red for each class.": "死亡标记对所有职业使用红色。",
  "The death markers of your downed teammates will still be displayed.": "倒地队友的死亡标记仍会显示。",
  "When disabled, your own death marker will not be displayed when you are downed.": "禁用后，你倒地时不会显示自己的死亡标记。",
  "Enabled: Dwarves with active perk Iron Will are marked with an Iron Will marker.": "启用：带有钢铁意志技能的矮人会被标记。",
  "Disabled: Dwarves with active perk Iron Will are not marked with any marker.": "禁用：带有钢铁意志技能的矮人不会被标记。",
  "Mark Damageable C4": "标记可破坏 C4",
  "Show C4 Zone Warning": "显示 C4 区域警告",
  "Dwarf Detection Active": "矮人探测已激活",
  "Dwarf Detection Inactive": "矮人探测未激活",
  "Grid Front Side": "网格正面",
  "Grid Back Side": "网格背面",
  "Layer Front Side": "图层正面",
  "Layer Back Side": "图层背面",
  "If the player is within the C4 explosion zone, an overlay will appear to warn the player.": "玩家处于 C4 爆炸范围内时，会出现覆盖层警告。",
  "C4 that can take damage (Upgrade: Volatile Compound) will be marked with a red outline and a health bar icon.": "可受到伤害的 C4（升级：易爆混合物）会用红色轮廓和血条图标标记。",
  "Beacon type": "信标类型",
  "Supply Pod beacon": "补给舱信标",
  "Generic Pod beacon": "通用舱信标",
  "Downed Player beacon": "倒地玩家信标",
  "When to disappear": "消失时机",
  "Emissive intensity": "自发光强度",
  "Use mesh instead of particles": "使用网格代替粒子",
  "Use class-colored beacons for downed dwarves": "为倒地矮人使用职业颜色信标",
  "All options only affect subsequent beam beacons": "所有选项只影响之后的光束信标",
  "Applied to other pods, such as Hack-C, rock-cracker pod, etc.": "应用于其他舱体，例如骇客机器人（Hack-C）、碎石机动力舱等。",
  "create preview": "创建预览",
  "destroy preview": "销毁预览",
  "Align direction": "对齐方向",
  "Icon life time": "图标持续时间",
  "Max icon num": "最大图标数",
  "Min interval time": "最小间隔时间",
  "Working mode": "工作模式",
  "This mod is for entertainment purposes": "本模组仅供娱乐",
  "- Experimental: Consider critical kills. There may be missing kills.": "- Experimental（实验性）：计入暴击击杀。可能会有漏计。",
  "- Normal: Only monitor kill number, regardless of critical kills. No kills will be missed.": "- Normal（普通）：只统计击杀数，不区分暴击击杀。不会漏计。",
  "Follow HUD Distortion": "跟随 HUD 扭曲",
  "Where on The screen is the tracker anchored": "追踪器在屏幕上的锚定位置",
  "Might be useful if you have the background completely transparent": "如果你把背景设为完全透明，这个选项会很有用",
  "Applied Settings (Visible)": "已应用设置 (可见)",
  "Laser Pointer Only": "仅激光指示器",
  "LaserP Only (Hidden)": "仅激光指示器 (隐藏)",
  "LaserP Held (Visible)": "激光指示器按住 (可见)",
  "LaserP Not Held (Hidden)": "激光指示器未按住 (隐藏)",
  "Found HUD:": "找到 HUD:",
  "(No installed mods)": "(未安装模组)",
  "found server config": "已找到服务器配置",
  "The following mods are installed:": "已安装以下模组：",
  "An informative message for the user.": "给用户的提示信息。",
  "[ Template ] Colour": "[模板] 颜色",
  "01. Open ModHub": "01. 打开模组中心",
  "Text Block": "文本块",
  "GLACIAL STRATA": "冰封岩层",
  "IS CONSTANT": "恒定",
  "DISABLE RESUPPLY POD OUTLINE ON EMPTY": "补给舱为空时关闭轮廓",
  "RESUPPLY POD": "补给舱",
  "SENTRY GUN": "哨戒炮",
  "Enemy (Red)": "敌人 (红)",
  "Friendly (White)": "友军 (白)",
  "Neutral (Blue)": "中立 (蓝)",
  "No Outline": "无轮廓",
  "ENABLE VERBOSE LOGGING": "启用详细日志",
  "PRINT ERROR TO HUD": "在 HUD 显示错误",
  "PRINT WARNING TO HUD": "在 HUD 显示警告",
  "PRINT INFO TO HUD": "在 HUD 显示信息",
  "PRINT VERBOSE TO HUD": "在 HUD 显示详细日志",
  "SAVE OLD LOGS": "保存旧日志",
  "Log output": "日志输出",
  "LOG": "日志",
  "INPUTS": "输入",
  "SPAWN FAILSAFE": "生成失败保护",
  "!! Clear records !!": "!! 清除记录 !!",
  "! Clear Records !": "! 清除记录 !",
  "(broadcast mode) hide default downed message (for me only)": "(广播模式) 隐藏默认倒地消息 (仅自己)",
  ">> Running Mode": ">> 运行模式",
  "This button clears ALL statistics of this mod!": "此按钮会清除本模组的全部统计数据！",
  "Your exclusive downed statistics!": "你的专属倒地统计！",
  "Broadcast Mode": "广播模式",
  "Broadcast Mode Without Logging": "广播模式 (不记录)",
  "Display downed message right-center, visible to me only (experimental)": "在屏幕中右侧显示倒地消息，仅自己可见 (实验性)",
  "Environment or Unknown": "环境或未知",
  "Friendly Fire": "友军伤害",
  "IronWill Expired": "钢铁意志耗尽",
  "Local Mode": "本地模式",
  "No Oxygen": "缺氧",
  "No message will be sent, and no data logging": "不发送消息，也不记录数据",
  "No message will be sent, but still logging data": "不发送消息，但仍记录数据",
  "Out of Sugar": "糖分耗尽",
  "Quiet Mode": "安静模式",
  "Same as broadcast mode, but no data logging": "与广播模式相同，但不记录数据",
  "Send downed message to the chat box, visible to everyone": "发送倒地消息到聊天框，所有人可见",
  "{0} is down!": "{0} 倒下了！",
  "Custom Terms": "自定义术语",
  "Term customization": "术语自定义",
  "blood sugar": "凝血化糖",
  "downed by friendlyfire": "被友军击倒",
  "downed by object": "被物体击倒",
  "fall to death": "摔死",
  "unknown source": "未知来源",
  "Note: /m = murderer, /v = victim, /n = number, /p = percentage, /cv = victim class(Scout etc.), /cm = murderer class(only work with friendlyfire). They will be automatically replaced when announcing.": "说明：/m = 凶手，/v = 受害者，/n = 次数，/p = 百分比，/cv = 受害者职业（如侦察兵），/cm = 凶手职业（仅友军伤害时有效）。播报时会自动替换。",
  "1. Leave it blank to use default name.": "1. 留空则使用默认名称。",
  "2. If you want to rename an object, you or a member of your squad needs to be defeated by it at least once.": "2. 想给某个物体改名，你或队友至少被它击倒过一次。",
  "3.This list is only refreshed once when the mod loads, so new objects will not be shown until the next load.": "3. 该列表只在模组加载时刷新一次，新物体要等下次加载才会出现。",
  ">> Use custom name": ">> 使用自定义名称",
  "Check it to use custom name for announcement, otherwise use default name": "勾选后播报时使用自定义名称，否则使用默认名称",
  "Clear All Customized Names": "清除所有自定义名称",
  "Custom Object Names": "自定义物体名称",
  "Customized name": "自定义名称",
  "Experimental: Customize Object Name": "实验性：自定义物体名称",
  "Object original name": "物体原名",
  "Reset all custom names to game defaults": "将所有自定义名称重置为游戏默认",
  "You can customize the name of any object (for broadcast)": "你可以自定义任意物体的名称（用于播报）",
  "Statistics display": "统计显示",
  "Stats Table": "统计表",
  "downed number": "倒地次数",
  "DOWN STAT": "倒地统计",
  "Real-time damage statistics list": "实时伤害统计列表",
  "Works when hosting the game. If the host also has the mod installed, clients can also receive data.": "以主机身份游戏时生效。如果主机也装了该模组，客户端也能收到数据。",
  "Sort by": "排序方式",
  "damage": "伤害",
  "damage taken": "承受伤害",
  "friendlyfire": "友军伤害",
  "friendlyfire taken": "承受友军伤害",
  "killed": "击杀",
  "mining": "采矿",
  "revived": "复活",
  "downed": "倒地",
  "If nothing is checked: show damage": "未勾选任何项时：显示伤害",
  "Show current working mode (host/client (local)/client (replicated))": "显示当前工作模式 (主机/客户端(本地)/客户端(同步))",
  "Hide player name": "隐藏玩家名",
  "Accumulate data during Deep Dive": "深潜期间累计数据",
  "See self-damage as friendlyfire": "把自身伤害算作友军伤害",
  "Only show the top": "仅显示前",
  "Hide players who have left": "隐藏已离开的玩家",
  "Show self only (and Bosco, if checked below)": "仅显示自己 (以及下方勾选时的博斯科)",
  "Show Bosco's damage": "显示博斯科的伤害",
  "refresh data": "刷新数据",
  "> Show": "> 显示",
  "*(killed/mining/revived/downed stats can always be obtained)": "*(击杀/采矿/复活/倒地统计始终可用)",
  "Client Settings": "客户端设置",
  "Client mode: Only the damage caused by you & friendly damage received by you is counted.": "客户端模式：只统计你造成的伤害和你受到的友军伤害。",
  "This option takes effect the next game load": "该选项在下次游戏加载后生效",
  "Unchecked: no content will be displayed when data cannot be obtained from the server.": "未勾选：无法从服务器获取数据时不显示任何内容。",
  "Use client mode if server data's not available": "服务器数据不可用时使用客户端模式",
  "Exclude left players": "排除已离开的玩家",
  "If unchecked, includes all": "未勾选时包含所有",
  "Mission end announcement": "任务结束播报",
  "Only up to top": "仅显示前",
  "Remove from the above": "从以上移除",
  "Sender Type": "发送者类型",
  "The announcement function is only executed on the host": "播报功能只在主机上执行",
  "This button is not affected by checkbox and will always work": "该按钮不受勾选框影响，始终有效",
  "When to announce": "播报时机",
  "(Server) Announce Now": "(服务器) 立即播报",
  "player(s)": "名玩家",
  "Horizontal size": "水平尺寸",
  "Name length max": "名称最大长度",
  "name box || stat box": "名称框 || 统计框",
  "Server Announce": "服务器播报",
  "When Escape Pod takes off": "空降舱起飞时",
  "After next mission/Spacerig loads": "下次任务/太空钻台加载后",
  "BASE": "基础",
  "ANNOUNCEMENT": "播报",
  "ABOUT": "关于",
  "CREDITS": "制作人员",
  "Visibility:": "可见性:",
  "Hold Hide Delay (sec):": "按住隐藏延迟 (秒):",
  "Keybind:": "按键:",
  "Position:": "位置:",
  "Icons/Resource Names:": "图标/资源名称:",
  "Use Abbreviations:": "使用缩写:",
  "Always Show Objectives:": "始终显示目标:",
  "Objectives Calculations:": "目标计算:",
  "Progress Bars:": "进度条:",
  "Show Other Resources:": "显示其他资源:",
  "Enable Notifications:": "启用通知:",
  "Save Settings": "保存设置",
  "Always Show": "始终显示",
  "Icons & Names": "图标和名称",
  "Icons Only": "仅图标",
  "Names Only": "仅名称",
  "Top Middle": "上中",
  "Replace full resource names with 3 letter abbreviations.": "用三个字母的缩写替换完整资源名。",
  "Show objectives and Nitra even if no player is carrying any.": "即使没人携带，也显示目标和硝石。",
  "Show progress bars towards the next resupply and towards completing each objective.": "显示距下次补给和完成各目标的进度条。",
  "Show resources other than Nitra and the objectives.": "显示除硝石和目标之外的资源。",
  "Show the calculations for Nitra needed for the next resupply and the amount of each objective remaining to be collected.": "显示下次补给所需硝石的计算，以及各目标剩余需采集数量。",
  "Show a Mod Hub notification when collectable primary and secondary objectives are met. Show Mod Messages must be enabled in Mod Hub.": "可采集的主/次要目标达成时，在模组中心弹出通知。需在模组中心开启“显示模组消息”。",
  "Used for toggling or holding to show the HUD when Visiblility is set to Toggle or Hold.": "当可见性设为“切换”或“按住”时，用于切换或按住显示 HUD。",
  "When Visibility is set to Hold, delays hiding the UI for x seconds after releasing.": "可见性设为“按住”时，松开后延迟 x 秒隐藏 UI。",
  "Backup, settings should save automatically when Mod Hub is closed.": "备份。设置应在关闭模组中心时自动保存。",
  "Check that DRGLib is enabled and restart your game.": "请确认 DRGLib 已启用，然后重启游戏。",
  "Unable to load settings page.": "无法加载设置页。",
  "Apoca Bloom": "彼岸花",
  "Barley Bulb": "大麦球果",
  "Boolo Cap": "布洛蘑菇",
  "Enor Pearl": "妙绝珠",
  "Malt Star": "麦芽星果",
  "Morkite Seed": "墨菱种子",
  "Starch Nut": "淀粉坚果",
  "Yeast Cone": "酵母松果",
  ") quota met!": ") 配额达成！",
  "-Bug fixes": "-修复",
  "-Manual save button": "-手动保存按钮",
  "-Settigns menu tooltips": "-设置菜单提示",
  "Combined Resources updated!": "综合资源显示已更新！",
  "See mod.io for full patch notes.": "完整更新日志见 mod.io。",
  "V3.1.0 Highlights:": "V3.1.0 更新要点：",
  "Thank you!": "感谢！",
  "Select which creatures to make goofy!": "选择要变成搞怪模样的生物！",
  "Googly Eyes": "动动眼",
  "Red Eyes": "红眼",
  "Glowing Eyes": "发光眼",
  "Angry Eyes": "愤怒眼",
  "Glyphid Glasses": "异虫墨镜",
  "Additional configuration!": "附加配置！",
  "Delay for Removing Eyes": "移除眼睛的延迟",
  "Choose which model to use for the eyes": "选择眼睛使用的模型",
  "Changes the eyes to be colored red": "把眼睛改成红色",
  "Changes the eye color to one that glows in the dark": "把眼睛改成黑暗中发光的颜色",
  "Replaces the above chosen eyes with sunglasses just on Glyphids": "仅对异虫科把上述眼睛换成墨镜",
  "Replaces the above chosen eyes with eyelashes just on Mactera": "仅对异虫蝇把上述眼睛换成睫毛",
  "How long to wait once a creature dies before removing eyes on ragdolls (lower values help deal with random floating eyes)": "生物死亡后多久从尸体上移除眼睛（数值越小越能减少眼睛悬空）",
  "Seconds before eyes are deleted when a creature dies": "生物死亡后眼睛删除前的秒数",
  "Grunt": "战士异虫",
  "Slasher": "刀锋异虫",
  "Guard": "护卫异虫",
  "Exploder": "自爆异虫",
  "Swarmer": "蜂拥异虫",
  "Acid Spitter": "吐酸异虫",
  "Web Spitter": "吐丝异虫",
  "Warden": "典狱长",
  "Menace": "速射酸虫",
  "Praetorian": "禁卫异虫",
  "Oppressor": "暴君异虫",
  "Breather (Pog Plant)": "气息蕨（Pog 植物）",
  "Spitball Infector": "瘟疫吐珠",
  "Bulk Detonator": "大自爆虫",
  "Crassus Detonator": "自爆王虫",
  "Ghost Detonator": "幽灵自爆虫",
  "OG Dreadnought": "原型无畏异虫",
  "Dreadnought Hiveguard": "巢主无畏异虫",
  "Dreadnought Sentinel": "无畏哨卫异虫",
  "Dreadnought Twins": "双生无畏异虫",
  "Mactera Spawn": "吐刺异虫蝇",
  "Mactera Tri-Jaw": "三颚异虫蝇",
  "Mactera Brundle": "坚甲异虫蝇",
  "Mactera Grabber": "捕手异虫蝇",
  "Mactera Goo Bomber": "黏液轰炸蝇",
  "Mactera Mascera": "马塞拉异虫蝇",
  "Naedocyte Breeder": "纳多赛特饲育水母",
  "RockPox Grunt": "岩痘战士异虫",
  "Rockpox Praetorian": "岩痘禁卫异虫",
  "SPEED": "速度",
  "OPTIONS": "选项",
  "MARKERS": "标记",
  "Allow Bosco in Multiplayer (takes affect next mission)": "允许多人游戏中出现博斯科 (下个任务生效)",
  "Base settings.": "基础设置。",
  "More functions": "更多功能",
  "Quicker deploy": "更快部署",
  "Use weapon switching methods to increase the rate of fire or readiness": "利用武器切换来提高射速或就绪速度",
  "Affected weapons:": "受影响的武器：",
  "- Scout: Flare Gun": "- 侦察兵：照明枪",
  "- Engineer : Platform Gun, Shard diffractor": "- 工程师：平台枪、心石聚能炮",
  "Grenade settings": "手雷设置",
  "Apply to grenades": "应用于手雷",
  "Set which weapons you want to enable quick reload.": "设置要启用快速换弹的武器。",
  "Enabled": "已启用",
  "Disabled": "已禁用",
  "Click to move the object to the other list.": "点击把物品移到另一个列表。",
  "1. Item not shown here? Play a game with it equipped and it should appear.": "1. 列表里没有的物品？装备它玩一局后就会出现。",
  "2. List is refreshed on every load and every time the mod hub page is opened.": "2. 列表在每次加载以及每次打开模组中心页面时刷新。",
  "Server & Client": "服务器和客户端",
  "Server only": "仅服务器",
  "[empty name?]": "[空名称？]",
  "show health & shield numbers": "显示生命和护盾数值",
  "as percent": "以百分比显示",
  "show rank instead": "改为显示等级",
  "show health & shield bars": "显示生命和护盾条",
  "stack bars": "堆叠条",
  "above name": "在名字上方",
  "show values on bars": "在条上显示数值",
  "show when laser pointer  |  size:": "激光指示时显示 | 大小:",
  "player name": "玩家名字",
  "class colours": "职业颜色",
  "PLAYER NAME OPACITY %": "玩家名字透明度 %",
  "BARS OPACITY %": "条透明度 %",
  "NUMBERS OPACITY %": "数值透明度 %",
  "GLOBAL OPACITY %": "全局透明度 %",
  "EXAMPLE": "示例",
  "SHOW WHEN LASER POINTER | SIZE:": "激光指示时显示 | 大小:",
  "Equipment terminal": "装备终端",
  "use color-coded pipes": "使用彩色管道",
  "color-coded pipes will glow": "彩色管道会发光",
  "pipe #1 hue": "1 号管道色相",
  "pipe #2 hue": "2 号管道色相",
  "pipe #3 hue": "3 号管道色相",
  "show repair icons over broken pipes": "在破损管道上显示维修图标",
  "advanced settings": "高级设置",
  "reset #1": "重置 #1",
  "reset #2": "重置 #2",
  "reset #3": "重置 #3",
  "X position": "X 位置",
  "Y position": "Y 位置",
  "Scale": "缩放",
  "Shear(Y)": "斜切(Y)",
  "WEAPON": "武器",
  "COPY SETTINGS FROM": "复制设置来自",
  "THICKNESS": "粗细",
  "RADIUS": "半径",
  "COMPLETE RANGE": "完成范围",
  "START ANGLE": "起始角度",
  "PREVIEW TEMP": "预览温度",
  "CLOCKWISE": "顺时针",
  "SCALE X": "缩放 X",
  "SCALE Y": "缩放 Y",
  "INFO": "信息",
  "SPAWNFAILSAFE": "生成失败保护",
  "Sandbox": "沙盒",
  "Public": "公开",
  "Solo": "单人",
  "Select": "选择",
  "Change using Custom Difficulty": "使用自定义难度修改",
  "Space Rig": "太空钻台",
  "Loadout": "装备组合",
  "Menus": "菜单",
  "Creative": "创造",
  "Call drop pod": "呼叫空降舱",
  "Create sandbox": "创建沙盒",
  "Enable drop pod button on mule": "在矿骡上启用空降舱按钮",
  "Full Bright": "全亮",
  "Invulnerability": "无敌",
  "Kill all enemies": "击杀所有敌人",
  "Resupply/Heal": "补给/治疗",
  "Revive self": "自我复活",
  "Spawn wave": "生成虫潮",
  "Open assignments": "打开战役任务",
  "Open bar": "打开酒吧",
  "Open cheat terminal": "打开作弊终端",
  "Open deep dive terminal": "打开深潜终端",
  "Open equipment terminal": "打开装备终端",
  "Open forge": "打开锻造台",
  "Open mineral trade": "打开矿物交易",
  "Open promotion terminal": "打开晋升终端",
  "Open server list": "打开服务器列表",
  "Open shop": "打开商店",
  "Free Cam FOV": "自由视角 FOV",
  "Free Cam Mouse Sensitivity": "自由视角鼠标灵敏度",
  "Free Cam Pan Sensitivity": "自由视角平移灵敏度",
  "Placement offset": "放置偏移",
  "Placement scale": "放置缩放",
  "WORK IN PROGRESS -- USE AT OWN RISK": "施工中 -- 风险自负",
  "Logger": "日志",
  "Clear log": "清空日志",
  "Filter...": "筛选...",
  "Radar Enabled": "雷达已启用",
  "SPECTATE EXTRAS": "观战附加功能",
  "Enemy spawning:": "敌人生成：",
  "Enemy Descriptor": "敌人描述符",
  "Quantity": "数量",
  "Disable AI": "禁用 AI",
  "Elite": "精英",
  "Spawn on ping": "在标记点生成",
  "Spawn on waypoint": "在路径点生成",
  "Return to Space Rig": "返回太空钻台",
  "Selected Carver:": "已选挖掘体：",
  "Selected Material:": "已选材料：",
  "Carver": "挖掘体",
  "Spawner": "生成器",
  "Inspector": "检查器",
  "SplineCarver": "样条挖掘体",
  "Sphere": "球体",
  "Plane": "平面",
  "PRETTY": "漂亮",
  "BOTTOM": "底部",
  "LEFT TO RIGHT": "从左到右",
  "Bar Style": "条样式",
  "Background Value": "背景数值",
  "Background Opacity": "背景不透明度",
  "Precise Bar Size": "精确条大小",
  "Precise Bar Position": "精确条位置",
  "Precise Bar Direction": "精确条方向",
  "Toggle Durations": "切换持续时间",
  "Toggle Icons": "切换图标",
  "Iron Will": "钢铁意志",
  "Dash": "冲刺",
  "Shield Link": "护盾链接",
  "See You in Hell": "壮烈成仁",
  "Slashed": "撕裂",
  "Webbed": "缠网",
  "Acid": "酸蚀",
  "ENABLE MOD SPAWNING FAILSAFE": "启用模组生成失败保护",
  "Debug Status |": "调试状态 |",
  "Power Attack Boost": "重击强化",
  "Electricity": "电击",
  "Pheromones": "信息素",
  "Scout Speed Bost": "侦察兵加速",
  "Sugar Rush": "糖分冲刺",
  "Stalker Shield Break": "潜影异虫破盾",
  "Zipline Fall Damage Reduction": "滑索坠落伤害减免",
  "DEBUG OVERLAY BINDING": "调试覆盖层按键",
  "DUMP WATCHES TO LOG BINDING": "导出监视到日志按键",
  "Overlay profiles": "覆盖层配置",
  "Active watches": "活动监视",
  "Active profile: X": "活动配置: X",
  "Overlay": "覆盖层",
  "profile": "配置",
  "Discord:": "Discord 社区:",
  "Sound volume (0~200%)": "音效音量 (0~200%)",
  "Horizontal": "横向",
  "Vertical": "纵向",
  "Normal": "普通",
  "Experimental": "实验性",
  "Gold": "黄金",
  "Morkite": "墨菱石",
  "Hollomite": "容和石",
  "Croppa": "铜矿",
  "Bismor": "蜂母石",
  "Magnite": "吸铁石",
  "Umanite": "乌玛石",
  "Enor": "妙绝珠",
  "Oil Shale": "油页岩",
  "Core Stone": "核心岩",
  "Fossil": "化石",
  "Ebonut": "硬胶果实",
  "Gunk Seed": "黏液种子",
  "Gunk Seed Hanger": "黏液种子悬茎",
  "Alien Egg": "外星虫蛋",
  "Glyphid Egg": "蜂拥异虫蛋",
  "Bha Barnacle": "巴氏藤壶",
  "Mini M.U.L.E.": "迷你矿骡",
  "Resource Bag": "资源袋",
  "Resources": "资源",
  "Category": "分类",
  "Related Mods": "相关模组",
  "Open Mod Page": "打开模组页面",
  "Original": "原版",
  "Maximal": "最大",
  "Can't set all resources to 'Vanilla'!": "不能将所有资源都设为“原版（Vanilla）”！",
  "Change take effect on the next mission.": "更改将在下次任务生效。",
  "Use in combination with <Purple>Purple Nitra</> or <Purple>Purple Nitra and Sugar</> mod.": "需配合 <Purple>Purple Nitra</> 或 <Purple>Purple Nitra and Sugar</> 模组使用。",
  "Cumulative (tick)": "按帧累计 (tick)",
  "Damage display mode": "伤害显示模式",
  "Damage display multiplier": "伤害显示倍率",
  "Normal: Displays each damage individually": "Normal（普通）：逐条单独显示每次伤害",
  "Cumulative (tick): Display the damage data in each tick cumulatively.": "Cumulative (tick)（按帧累计）：将每个判定帧内的伤害合并累计显示。",
  "Use difficulty scaling": "启用难度缩放",
  "Use distance scaling": "启用距离缩放",
  "Damage Text - style of": "伤害飘字 - 风格",
  "While this doesn't affect actual damage, but what if I like REALLY BIG numbers?": "这不会影响实际伤害，但万一我就喜欢超夸张的大数字呢？",
  "Render scale": "渲染缩放",
  "[Gunner] Shield generator life-time (default)": "[枪手] 护盾发生器持续时间（默认）",
  "Displays the remaining life of the shield generator": "显示护盾发生器的剩余持续时间",
  "Position offset X Y": "位置偏移 X Y",
  "Bottom Temperature Move Y": "底部温度 Y 偏移",
  "Current Temperature Move Y": "当前温度 Y 偏移",
  "Top Temperature Move Y": "顶部温度 Y 偏移",
  "Font Size current": "当前字体大小",
  "Font Size edges": "边缘字体大小",
  "Icon Move X": "图标 X 偏移",
  "Icon Move Y": "图标 Y 偏移",
  "Icon Scale": "图标缩放",
  "Outline Color": "轮廓颜色",
  "Outline Size": "描边大小",
  "Decimal Places": "小数位数",
  "Speed base": "基础速度倍率",
  "Delay (Mining)": "延迟（采矿）",
  "Delay (Attack)": "延迟（攻击）",
  "Automatically skip pickaxe animation.": "自动跳过十字镐挥动动画。",
  "- Can't hit: Increase delay": "- 挥空打不到：增大延迟",
  "- Only one hit in two swings: reduce delay": "- 挥两下只中一次：减小延迟",
  "01. Toggle Prediction Lines": "01. 切换弹道预测线",
  "01. Server Announce": "01. 服务器播报",
  "Bottom Middle": "下中",
  "Save": "保存",
  "OLD LOGS": "旧日志",
  "Enabled:": "已启用:",
  "Disabled:": "已禁用:",
  "▽ Show": "▽ 显示",
  "Mods": "模组",
  "Size": "大小",
  "x:": "X 坐标:",
  "y:": "Y 坐标:",
  "Hue": "色相",
  "Scales values based on enemy resistance specified by difficulty settings": "根据难度设置中的敌人抗性缩放数值",
  "Max ammo multiplier for every weapon and tool that carries reserve ammo, plus drill fuel. Weapons with no reserve (battery and tank weapons such as the DRAK-25, Plasma Charger, Lead Storm, Cryo Cannon and Wave Cooker) get their battery or tank capacity scaled instead. 0.5 = half, 1.0 = vanilla, 1.5 = default, 2.0 = double, 5.0 = five times (always rounded up). The Scout's crossbow special arrows are scaled too. Magazines of weapons that reload are never changed. Applies immediately, even mid-mission, and is saved.": "所有携带备弹的武器、工具及钻机燃料的最大备弹倍率。无备弹槽的武器（电池/燃料罐类武器，如 DRAK-25 电浆卡宾枪、等离子蓄能手枪、“铅暴”转管机枪、急冻喷射炮与微波烹调者）则改为缩放电池或燃料罐容量。0.5 = 一半，1.0 = 原版，1.5 = 默认，2.0 = 两倍，5.0 = 五倍（始终向上取整）。侦察兵十字弩的特殊弩箭也会同步缩放。需换弹武器的弹匣容量不变。修改后立即生效（任务中途亦然），并自动保存。",
  "Engineer turret ammo": "工程师哨戒炮弹药",
  "Max ammo multiplier for the Engineer's turret ammo pool, set separately from weapon ammo. The magazine of a deployed turret is not changed. In multiplayer the host's setting applies to every Engineer on the team.": "工程师哨戒炮弹药池的最大备弹倍率，独立于武器备弹设置。已部署哨戒炮的当前弹匣容量不会改变。多人联机时，主机的设置将对全队所有工程师生效。",
  "Reset to 1.5x": "重置为 1.5 倍",
  "Edge": "边缘",
  "ROTATION SENSITIVITY": "视角旋转灵敏度",
  "ZOOM SPEED": "缩放速度",
  "cm/s": "厘米/秒",
  "ZOOM AMOUNT": "单次缩放距离",
  "(How far a single mouse wheel notch zooms in/out by.)": "（鼠标滚轮每滚动一格拉近/拉远的距离。）",
  "cm": "厘米",
  "CYCLE PAN TIME": "切换镜头平移时间",
  "secs": "秒",
  "(How fast the camera pans from player to player.)": "（镜头在玩家之间切换平移的速度。）",
  "DEATH PAN TIME": "阵亡镜头平移时间",
  "(How fast the camera pans to spectator mode after dying.)": "（阵亡后镜头平移至旁观视角的速度。）",
  "REVIVED PAN TIME": "复活镜头平移时间",
  "(How fast the camera pans to FPV after being revived.)": "（被救起后镜头平移动回第一人称视角的速度。）",
  "ALLOW CLIPPING": "允许镜头穿模",
  "(Allows the camera to clip through terrain.)": "（允许镜头穿透地形。）",
  "REMEMBER ZOOM": "记住缩放距离",
  "(Keeps the camera at the same zoom distance between deaths.)": "（在多次阵亡之间保持相同的镜头缩放距离。）",
  "CONTROLS": "操作控制",
  "NEXT PLAYER": "下一位玩家",
  "Left Click": "鼠标左键",
  "PREVIOUS PLAYER": "上一位玩家",
  "Right Click": "鼠标右键",
  "ROTATION": "视角旋转",
  "Mouse": "鼠标",
  "ZOOM IN": "拉近镜头",
  "Mouse Wheel Up": "鼠标滚轮上滑",
  "Up Arrow": "方向上键",
  "ZOOM OUT": "拉远镜头",
  "Mouse Wheel Down": "鼠标滚轮下滑",
  "Down Arrow": "方向下键",
  "PERSONAL MINI MOLLYS": "个人迷你莫莉",
  "HOST ONLY SETTINGS": "仅主机设置",
  "*(Rank B is for Kofi Backers)*": "*(B 级仅限 Ko-Fi 赞助者)*",
  "Allow Mini Mules on Every Mission": "允许在所有任务中启用迷你矿骡",
  "Turn on Compatibility mode for Mission Content Randomizer? (BETA)": "开启任务内容随机模组兼容模式？(测试版)",
  "Try to Always Force Host MULE Escape Button? (May Result in 2 Buttons)": "尝试强制启用主机矿骡撤离按钮？(可能会出现 2 个按钮)",
  "Turn off Collision for Mini Mules?": "关闭迷你矿骡的碰撞体积？",
  "Add Drop Pod Door Button?": "在空降舱添加舱门按钮？",
  "Turn On Debug Mode?": "开启调试模式？",
  "Set Follow Distance (def. 18m) [Beta]:": "设置跟随距离 (默认 18 米) [测试]:",
  "Set Mule Base Speed (def. 5m/s) [Beta]:": "设置矿骡基础速度 (默认 5 米/秒) [测试]:",
  "SPEED BOOST [1]:": "速度强化 [1]:",
  "Molly Moves 2x Base Movespeed (Regular Mule = 3m/s, MM = 5m/s).": "莫莉移动速度提升至 2 倍基础移速（普通矿骡 = 3 米/秒，迷你矿骡 = 5 米/秒）。",
  "FLOODLIGHT BOOST [1]:": "探照灯强化 [1]:",
  "Molly starts equipped with a Floodlight.": "莫莉开局即装备探照灯。",
  "EXPANDED CHUTES BOOST [1]:": "扩容矿槽强化 [1]:",
  "Molly has bigger deposit chutes allowing depositing at double speed.": "莫莉拥有更大的存矿槽，存矿速度翻倍。",
  "ROCKTOBERFEST BOOST [1]:": "深岩啤酒节强化 [1]:",
  "Drops 1-2 Sausages that heal 20 HP when eaten, every 30-60 seconds.": "每 30~60 秒掉落 1~2 根香肠，食用可恢复 20 点生命值。",
  "TURRET BOOST [2]:": "炮台强化 [2]:",
  "Molly starts equipped with a Battle Turret with 250 Ammo. It reloads when it hits 0 ammo.": "莫莉开局自带一座备弹 250 发的战斗炮台，弹药耗尽后会自动装填。",
  "BERSERKER JUICE [2]:": "狂战士药剂 [2]:",
  "Molly triggers the berzerker boost on all dwarves within 5m.": "莫莉会为 5 米范围内的所有矮人触发狂战士强化效果。",
  "Neurotoxin [2]:": "神经毒素 [2]:",
  "Molly Sprays out a Toxic Gas when saluted in range. Recharges in 30 seconds. (This gas does not combust).": "在范围内向莫莉致敬时，她会喷出毒气。冷却时间 30 秒（该毒气不可燃）。",
  "IFG PULSE BOOST [3]:": "IFG 力场脉冲强化 [3]:",
  "Molly fires an IFG Pulse when you salute in range. Recharge 20 seconds.": "在范围内向莫莉致敬时，她会释放 IFG 力场脉冲。冷却时间 20 秒。",
  "SHIELD GENERATOR BOOST [3]:": "护盾发生器强化 [3]:",
  "Molly drops a defensive shield when saluted within range. Recharges after 30 seconds.": "在范围内向莫莉致敬时，她会放下防御护盾。冷却时间 30 秒。",
  "MEDIC MULE BOOST [3]:": "医疗矿骡强化 [3]:",
  "Molly creates a 5 second healing field. Recharges in 45 seconds. (5m Range)": "莫莉生成一个持续 5 秒的治疗力场。冷却时间 45 秒（5 米范围）。",
  "CRYO BOOST [3]:": "急冻强化 [3]:",
  "Molly Sprays out a cool explosion freezing everything around it when saluted within range. Recharges after 30 seconds. (5m Range, 10m salute trigger)": "在范围内向莫莉致敬时，她会释放急冻冲击冻结周围一切。冷却时间 30 秒（5 米范围，10 米致敬触发）。",
  "SHREDDER BOOST [3]:": "粉碎者强化 [3]:",
  "Molly has a group of 4 shredders that defend her throughout the mission.": "莫莉拥有 4 台粉碎者无人机，全程负责护卫她。",
  "HOVER BOOST [B]:": "悬浮强化 [B]:",
  "Molly Moves at 3x Base Movespeed and flys through the air! (Flying Movespeed is closer to 2x due to angling)": "莫莉以 3 倍基础移速在空中飞行！（因倾斜角影响，实际飞行速度接近 2 倍）",
  "ROOMBA BOOST [B]:": "自动吸矿强化 [B]:",
  "Molly Roomba's Up the Resources around her automagically!": "莫莉会自动像扫地机器人一样吸走周围的资源！",
  "(Requires 1 mineral to be deposited in Team Depository before it can add them automagically)": "（需要先向小队库存存入 1 份矿物，才能自动吸收并入库）",
  "TELEPORTER BOOST [B]:": "传送强化 [B]:",
  "Molly will teleport to the called location instead of walking. (Teleportation is a bit wonky and Molly may move after teleportation. Teleportation does not work on Point Extraction or Refinery Missions).": "莫莉被呼叫时会直接传送到指定位置而非步行前往。（传送可能略显飘忽，传送后莫莉仍可能微调移动；在“定点提取”和“就地精炼”任务中无效）。",
  "Pick a Molly Reskin:": "选择莫莉外观皮肤:",
  "Pick Your Personal Molly Body Color:": "选择个人莫莉机身颜色:",
  "Pick Your Personal Molly Top Color:": "选择个人莫莉顶盖颜色:",
  "Pick Your Personal Molly Buff [Rank]:": "选择个人莫莉强化 [等级]:",
  "Mini Mules Mode?": "迷你矿骡模式？",
  "Boost Options Allowed?": "允许启用强化选项？",
  "Vanilla Client Boost?": "允许原版客户端触发强化？",
  "Custom Options On/Off": "自定义选项 开关",
  "RANK 1": "1 级",
  "RANK 2": "2 级",
  "RANK 3": "3 级",
  "KoFi Backers": "Ko-Fi 赞助者",
  "Floodlight": "探照灯",
  "Expanded Chutes": "扩容矿槽",
  "Rocktoberfest": "深岩啤酒节",
  "Turret": "战斗炮台",
  "Berserker Juice": "狂战士药剂",
  "Neurotoxin": "神经毒素",
  "IFG Pulse": "IFG 力场脉冲",
  "Shield Generator": "护盾发生器",
  "Medic": "医疗力场",
  "Cryo": "急冻冲击",
  "Shredder": "粉碎者无人机",
  "Hover Mode": "悬浮模式",
  "Roomba": "自动吸矿",
  "Teleporter": "传送模式",
  "Show projectile trajectory.": "显示投射物弹道。",
  "line thickness": "线条粗细",
  "hit indicator size": "命中指示器大小",
  "disable by default": "默认禁用",
  "if trajectory is wrong, try clicking this (it's safe)": "若弹道显示异常，可点击此项重置（安全无副作用）",
  "line color": "线条颜色",
  "Brightness": "亮度",
  "indicator": "指示器",
  "clear cache": "清除缓存",
  "Individual": "单武器设置",
  "• More functions": "• 更多功能",
  "• Grenade settings": "• 手雷设置",
  "Default 0.112": "默认 0.112",
  "Default 0.15": "默认 0.15",
  "Notice: Effective latency value settings are relative to your FPS. Basically just adjust it on the order of milliseconds.": "注意：有效延迟数值与你的帧率（FPS）相关，通常只需在毫秒级范围内微调。",
  "Press 6 to temporarily turn this mod off or on (Enable must be checked)": "按数字键 6 可临时开关此模组（需先勾选启用）",
  "If you are using a mod that changes animation speed, please change the speed base multiplier. Example: 2x animation speed, please change it to 2.0. This option is only set for compatibility with other mods, adjusting it alone will not modify the animation speed.": "如果你同时使用了修改动画速度的模组，请调整基础速度倍率。例如动画速度为 2 倍时请设为 2.0。此选项仅用于兼容其他模组，单独调整不会改变挥镐动画速度。",
  "Optimal Pipe Length:": "最佳管道长度:",
  "(pipe hologram will turn green at this length)": "（达到此长度时管道全息投影将变为绿色）",
  "I want to be able to hold \"fire button\" to auto place pipes only within optimal pipe ranges. (If unchecked, will work anywhere <9m)": "按住“开火键”时仅在最佳管道长度范围内自动铺设管道（取消勾选则在 <9 米内任意距离生效）",
  "pipe #1 hue:": "1 号管道色相:",
  "pipe #2 hue:": "2 号管道色相:",
  "pipe #3 hue:": "3 号管道色相:",
  "sat:": "饱和度:",
  "vib:": "明度:",
  ", Found HUD:": ", 找到 HUD:",
  ", Valid:": ", 有效:",
  ", Attached:": ", 附加:",
  "FSD HUD Cast:": "FSD HUD 转换:",
  ", HUD Main Cast:": ", HUD 主体转换:",
  "· Lifetime without any upgrades": "· 无任何升级时的基础持续时间",
  "Main": "主配置",
  "Copy": "复制",
  "Minigun": "转管机枪",
  "Add empty profile": "添加空白配置",
  "Profile \"Default\" is a default profile, and cannot be edited": "配置 \"Default\" 为默认配置，无法编辑",
  "ToggleMouseCursor": "切换鼠标光标",
  "ToggleDebugOverlay": "切换调试覆盖层",
  "DumpWatchesToLog": "导出监视到日志",
  "HoldToShow": "按住显示",
  "ClockLocalTime": "本地时间",
  "PlayerPosition": "玩家坐标",
  "AmIHost": "是否为主机",
  "PlayerCount": "玩家人数",
  "DRGLibVersion": "DRGLib 版本",
  "GameVersion": "游戏版本",
  "Game": "游戏",
  "AUTO ACCEPT MOD SPAWN FAILSAFE": "自动接受模组生成失败保护",
  "Dump FULL UGC package info": "导出完整 UGC 包信息",
  "Dump light UGC package info": "导出精简 UGC 包信息",
  "Check initialized BP mods": "检查已初始化的蓝图模组",
  "Reinit failed BP mods": "重新初始化失败的蓝图模组"
};
var MOD_NAME_DICT = {
  "Mod Hub": "模组中心",
  "Mod Integration": "模组集成",
  "Damage Meter": "伤害统计",
  "Equipment Presets": "装备预设",
  "Killstreak (BFV)": "战地五连杀提示",
  "Live Mission Stat Tracker +": "实时任务统计 +",
  "Light Beam Beacon": "光束信标",
  "Player Nameplates": "玩家名牌",
  "Quick Reload": "快速换弹",
  "Refinery Pipe QoL": "精炼管道优化",
  "Status Effect Duration": "状态效果持续时间",
  "Weapon Heat Crosshair": "武器热量准心",
  "Aichi's Beer Selector": "Aichi 啤酒选择器",
  "Brighter Objects": "更亮的矿物",
  "Brighter Objects [Add-on]": "更亮的矿物 [附加组件]",
  "Better Explosion Range Indicator": "C4 爆炸范围指示器",
  "Combined Resources": "综合资源显示",
  "Customizable Ally Outlines": "自定义队友轮廓",
  "Death Marker": "死亡标记",
  "Googly": "大眼虫子",
  "Build Inspector": "配装检查器",
  "Combined Presets": "组合预设",
  "Speedster": "疾速者",
  "Downed Stat": "倒地统计",
  "Sandbox Utilities": "沙盒工具",
  "DRGLib": "深岩模组基础库",
  "pijiu": "谁请客的啤酒",
  "Personal Mini Mules": "个人迷你矿骡",
  "Adjustable Ammo": "可调弹药量",
  "han hua": "ModHub 名称汉化",
  "Better Spectator": "更好的旁观视角",
  "Quick Pickaxe": "快速挥镐",
  "Temperature Number": "温度数值显示",
  "Shield Life Display": "护盾持续时间显示",
  "Damage Text (GGZ)": "崩坏学园2 伤害飘字",
  "Player List UI": "收获日2 玩家列表界面",
  "Projectile Prediction Line": "弹道预测线",
  "Priority Target": "优先目标追踪",
  "One-click Promotion": "一键晋升"
};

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
