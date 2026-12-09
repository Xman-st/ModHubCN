/*
 * ModHubCN v0.24 - 修复失效控件崩溃
 * 在 v0.12 基础上补齐各 mod 设置页（Brighter Objects / Death Marker / Light Beam Beacon /
 * BFV Killstreak / Better Explosion Range Indicator / Damage Meter 等）的界面文本。
 * mod 名称、作者名、内部标识保持英文原样。
 */

var TAG = "[ModHubCN] ";
function log() {
  try {
    var a = [];
    for (var i = 0; i < arguments.length; i++) a.push(String(arguments[i]));
    print(TAG + a.join(" "));
  } catch (e) {}
}

var DICT = {
  /* ---- ModHub 本体 ---- */
  "HOME": "主页", "GAMEPLAY": "玩法", "PERFORMANCE": "性能", "KEYBINDINGS": "按键绑定", "LOGS": "日志",
  "Key Bindings": "按键绑定",
  "MOD HUB": "模组中心", "Mod Hub": "模组中心", "ModHub": "模组中心",
  "SETTINGS": "设置", "NOTIFICATIONS": "通知", "VISUALS": "视觉", "SUPPORT": "支持",
  "Open Key:": "打开按键:", "Hub Opacity:": "界面透明度:",
  "Show Welcome in Spacerig": "在太空站显示欢迎提示",
  "Show Welcome in Mission": "在任务中显示欢迎提示",
  "Show Mod Messages": "显示模组消息",
  "Get help, request features, and report issues.": "获取帮助、请求功能、报告问题。",
  "*Get help, request features, and report issues.": "*获取帮助、请求功能、报告问题。",
  "WELCOME TO MODHUB!": "欢迎使用模组中心！",
  "Welcome to ModHub!": "欢迎使用模组中心！",
  "Welcome, ModHub is ready!": "欢迎，模组中心已就绪！",
  "Gameplay features have been enabled.": "玩法功能已启用。",
  "Press H to open the menu.": "按 H 打开菜单。",
  "Press a key...": "请按键...",
  "NO PAGES": "无页面", "PAGE TAB": "页面标签",
  "This mod does not have any menu pages.": "该模组没有任何菜单页面。",
  "Notifications": "通知", "Visuals": "视觉", "Support": "支持", "Settings": "设置",
  "Performance": "性能", "Lobby": "大厅", "Mission": "任务", "Landscape": "地形",

  /* ---- PERFORMANCE / GAMEPLAY ---- */
  "LANDSCAPE": "地形", "LOBBY": "大厅", "MISSION": "任务",
  "Max Players:": "最大玩家数:", "Force Droppod to Leave": "强制空降舱离开",
  "Hide Decals on Terrain": "隐藏地形贴花", "Hide Junk Debris": "隐藏杂物碎片",
  "Hide Shadows on Debris": "隐藏碎片阴影", "Hide Shadows on Terrain": "隐藏地形阴影",
  "ModHub provides a series of performance enhancement options so you can get the most out of your modding experience. Thanks to [Banagement / Our Lord And Savior Gabe Newell] for developing these features for ModHub.":
    "模组中心提供了一系列性能优化选项，让你获得更好的模组体验。感谢 [Banagement / 我们的救世主 Gabe Newell] 为模组中心开发这些功能。",
  "*Anytime a droppod is present the max lobby size is capped to 7 players.":
    "*空降舱在场时，大厅人数上限为 7 人。",
  "*This feature can only be activated by specific approved mods.":
    "*该功能只能由特定的已批准模组启用。",
  "The max number of players allowed in the lobby. The spacerig lobby is hard capped at 7 players.":
    "大厅允许的最大玩家数。太空站大厅上限为 7 名玩家。",
  "Forces the droppod to depart after initially landing or at the end of a mission. Because no one likes people sitting in the pod.":
    "让空降舱在初次降落后或任务结束时离开。毕竟没人喜欢坐在舱里干等。",

  /* ---- 通用 UI 词 ---- */
  "Angle": "角度", "Clear": "清除", "Color": "颜色", "Colour": "颜色", "Extra": "额外",
  "False": "关", "True": "开", "Large": "大", "Small": "小", "Medium": "中",
  "Reset": "重置", "Right": "右", "Left": "左", "Center": "中", "Value": "值",
  "title": "标题", "Enable": "启用", "Default": "默认", "Opacity": "透明度",
  "Refresh": "刷新", "Vanilla": "原版", "version": "版本", "Download": "下载",
  "Enhanced": "增强", "Improved": "改良", "Position": "位置", "Appearance": "外观",
  "Visibility": "可见性", "Valid:": "有效:", "Visible:": "可见:", "Attached:": "附加:",
  "Clicked": "点击", "Hovered": "悬停", "Unhovered": "未悬停",
  "Top Left": "左上", "Top Right": "右上", "Top Center": "上中",
  "Bottom Left": "左下", "Bottom Right": "右下", "Bottom Center": "下中",
  "Center X": "中心 X", "Center Y": "中心 Y",
  "Position X": "X 位置", "Position Y": "Y 位置",
  "Icon size": "图标大小", "Icon Colour": "图标颜色", "Saturation": "饱和度",
  "Text Colour": "文字颜色", "Background Colour": "背景颜色",
  "Text Outline Size": "文字描边大小", "Text Outline Colour": "文字描边颜色",
  "Toast Title": "提示标题", "Anchor Point": "锚点", "Relative to the anchor": "相对于锚点",
  "Visibility Reason:": "可见性原因:", "Local Mods": "本地模组", "Remote Mods": "远程模组",
  "Mod Integration": "模组集成", "Base Settings": "基础设置", "Miscellaneous": "杂项",
  "Color Settings": "颜色设置", "Appearance Settings": "外观设置",
  "Kill Sound Settings": "击杀音效设置", "Crafting": "锻造", "Chunks": "碎块",
  "Bonus Resources": "额外资源", "Primary Objectives": "主要目标", "Secondary Objectives": "次要目标",
  "[Player] Mods": "[玩家] 模组", "Mod Hub界面": "Mod Hub 界面",

  /* ---- Brighter Objects ---- */
  "Brighter Objects [Add-on]": "Brighter Objects [附加组件]",
  "Resource Chunks": "资源碎块", "Sphere Settings": "球体设置",
  "Carve Sphere": "挖掘球体", "Carve Sphere Key": "挖掘球体按键",
  "Purple Mode": "紫色模式", "Nitra Purple": "硝石紫", "Dystrum": "戴斯特鲁姆",
  "Nitra": "硝石", "Resource is not modified.": "资源未修改。",
  "Resource is clearly visible without being too prominent.": "资源清晰可见但不会过于显眼。",
  "Resource is highly visible in all lighting conditions.": "资源在所有光照条件下都非常显眼。",
  "Select the resources that should glow in the dark.": "选择需要在黑暗中发光的资源。",
  "At least one resource must be enabled!": "至少需要启用一种资源！",
  "Changes made during a mission are not visible until a new mission is loaded.": "任务中做出的更改要等新任务加载后才会生效。",

  /* ---- Death Marker ---- */
  "Marker Size": "标记大小", "Marker Type": "标记类型",
  "Crit Color": "暴击颜色", "Normal Color": "普通颜色",
  "Display Own Marker": "显示自己的标记",
  "Display Iron Will Marker": "显示钢铁意志标记",
  "Class Specific Marker Colors": "职业专属标记颜色",
  "The death marker uses a specific color for each class.": "死亡标记为每个职业使用特定颜色。",
  "The death marker uses the color red for each class.": "死亡标记对所有职业使用红色。",
  "The death markers of your downed teammates will still be displayed.": "倒地队友的死亡标记仍会显示。",
  "When disabled, your own death marker will not be displayed when you are downed.": "禁用后，你倒地时不会显示自己的死亡标记。",
  "Enabled: Dwarves with active perk Iron Will are marked with an Iron Will marker.": "启用：带有钢铁意志技能的矮人会被标记。",
  "Disabled: Dwarves with active perk Iron Will are not marked with any marker.": "禁用：带有钢铁意志技能的矮人不会被标记。",

  /* ---- Better Explosion Range Indicator ---- */
  "Mark Damageable C4": "标记可破坏 C4",
  "Show C4 Zone Warning": "显示 C4 区域警告",
  "Dwarf Detection Active": "矮人探测已激活",
  "Dwarf Detection Inactive": "矮人探测未激活",
  "Grid Front Side": "网格正面", "Grid Back Side": "网格背面",
  "Layer Front Side": "图层正面", "Layer Back Side": "图层背面",
  "If the player is within the C4 explosion zone, an overlay will appear to warn the player.":
    "玩家处于 C4 爆炸范围内时，会出现覆盖层警告。",
  "C4 that can take damage (Upgrade: Volatile Compound) will be marked with a red outline and a health bar icon.":
    "可受到伤害的 C4（升级：挥发性化合物）会用红色轮廓和血条图标标记。",

  /* ---- Light Beam Beacon ---- */
  "Beacon type": "信标类型", "Supply Pod beacon": "补给舱信标",
  "Generic Pod beacon": "通用舱信标", "Downed Player beacon": "倒地玩家信标",
  "When to disappear": "消失时机", "Emissive intensity": "自发光强度",
  "Use mesh instead of particles": "使用网格代替粒子",
  "Use class-colored beacons for downed dwarves": "为倒地矮人使用职业颜色信标",
  "All options only affect subsequent beam beacons": "所有选项只影响之后的光束信标",
  "Applied to other pods, such as Hack-C, rock-cracker pod, etc.": "应用于其他舱体，例如 Hack-C、碎岩舱等。",
  "create preview": "创建预览", "destroy preview": "销毁预览",

  /* ---- BFV Killstreak ---- */
  "Crit Color": "暴击颜色", "Align direction": "对齐方向",
  "Icon life time": "图标持续时间", "Max icon num": "最大图标数",
  "Min interval time": "最小间隔时间", "Working mode": "工作模式",
  "This mod is for entertainment purposes": "本模组仅供娱乐",
  "- Experimental: Consider critical kills. There may be missing kills.":
    "- 实验性：计入暴击击杀。可能会有漏计。",
  "- Normal: Only monitor kill number, regardless of critical kills. No kills will be missed.":
    "- 普通：只统计击杀数，不区分暴击。不会漏计。",

  /* ---- Damage Meter / Stat Tracker / 其它 ---- */
  "Follow HUD Distortion": "跟随 HUD 扭曲",
  "Visibility Reason:": "可见性原因:",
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
  "[ template ] colour": "[模板] 颜色",
  "01. Open ModHub": "01. 打开模组中心",
  "Text Block": "文本块",
  "GLACIAL STRATA": "冰川地层",

  /* ---- Customizable Ally Outlines ---- */
  "IS CONSTANT": "恒定", "OUTLINE COLOR": "轮廓颜色",
  "DISABLE RESUPPLY POD OUTLINE ON EMPTY": "补给舱为空时关闭轮廓",
  "RESUPPLY POD": "补给舱", "SENTRY GUN": "哨戒炮",
  "Enemy (Red)": "敌人 (红)", "Friendly (White)": "友军 (白)", "Neutral (Blue)": "中立 (蓝)",
  "No Outline": "无轮廓",
  
  /* ---- DRGLib 日志页 ---- */
  "ENABLE VERBOSE LOGGING": "启用详细日志",
  "PRINT ERROR TO HUD": "在 HUD 显示错误",
  "PRINT WARNING TO HUD": "在 HUD 显示警告",
  "PRINT INFO TO HUD": "在 HUD 显示信息",
  "PRINT VERBOSE TO HUD": "在 HUD 显示详细日志",
  "SAVE OLD LOGS": "保存旧日志",
  "Log output": "日志输出",
  "LOG": "日志", "INPUTS": "输入", "OVERLAY": "覆盖层", "SPAWN FAILSAFE": "生成失败保护",

  /* ---- Downed Stat ---- */
  "!! Clear records !!": "!! 清除记录 !!", "! Clear Records !": "! 清除记录 !",
  "(broadcast mode) hide default downed message (for me only)": "(广播模式) 隐藏默认倒地消息 (仅自己)",
  ">> Running Mode": ">> 运行模式",
  "This button clears ALL statistics of this mod!": "此按钮会清除本模组的全部统计数据！",
  "Your exclusive downed statistics! ": "你的专属倒地统计！",
  "Broadcast Mode": "广播模式", "Broadcast Mode Without Logging": "广播模式 (不记录)",
  "Display downed message right-center, visible to me only (experimental)": "在屏幕中右侧显示倒地消息，仅自己可见 (实验性)",
  "Downed Stat": "倒地统计", "Environment or Unknown": "环境或未知",
  "Friendly Fire": "友军伤害", "IronWill Expired": "钢铁意志耗尽", "Local Mode": "本地模式",
  "No Oxygen": "缺氧", "No message will be sent, and no data logging": "不发送消息，也不记录数据",
  "No message will be sent, but still logging data": "不发送消息，但仍记录数据",
  "Out of Sugar": "糖分耗尽", "Quiet Mode": "安静模式",
  "Same as broadcast mode, but no data logging": "与广播模式相同，但不记录数据",
  "Send downed message to the chat box, visible to everyone": "发送倒地消息到聊天框，所有人可见",
  "{0} is down!": "{0} 倒下了！",
  "Custom Terms": "自定义术语", "Term customization": "术语自定义",
  "blood sugar": "糖分耗尽", "downed by friendlyfire": "被友军击倒",
  "downed by object": "被物体击倒", "fall to death": "摔死", "no oxygen": "缺氧",
  "unknown source": "未知来源",
  "Note: /m = murderer, /v = victim, /n = number, /p = percentage, /cv = victim class(Scout etc.), /cm = murderer class(only work with friendlyfire). They will be automatically replaced when announcing.":
    "说明：/m = 凶手，/v = 受害者，/n = 次数，/p = 百分比，/cv = 受害者职业（如侦察兵），/cm = 凶手职业（仅友军伤害时有效）。播报时会自动替换。",
  "1. Leave it blank to use default name.": "1. 留空则使用默认名称。",
  "2. If you want to rename an object, you or a member of your squad needs to be defeated by it at least once. ": "2. 想给某个物体改名，你或队友至少被它击倒过一次。",
  "3.This list is only refreshed once when the mod loads, so new objects will not be shown until the next load.": "3. 该列表只在模组加载时刷新一次，新物体要等下次加载才会出现。",
  ">> Use custom name": ">> 使用自定义名称",
  "Check it to use custom name for announcement, otherwise use default name": "勾选后播报时使用自定义名称，否则使用默认名称",
  "Clear All Customized Names": "清除所有自定义名称",
  "Custom Object Names": "自定义物体名称", "Customized name": "自定义名称",
  "Experimental: Customize Object Name": "实验性：自定义物体名称",
  "Object original name": "物体原名",
  "Reset all custom names to game defaults": "将所有自定义名称重置为游戏默认",
  "You can customize the name of any object (for broadcast)": "你可以自定义任意物体的名称（用于播报）",
  "Statistics display": "统计显示", "Stats Table": "统计表", "downed number": "倒地次数",
  "DOWN STAT": "倒地统计", "CUSTOM TERMS": "自定义术语", "CUSTOM OBJECT NAMES": "自定义物体名", "STATS TABLE": "统计表",

  /* ---- Damage Meter ---- */
  "Real-time damage statistics list": "实时伤害统计列表",
  "Works when hosting the game. If the host also has the mod installed, clients can also receive data.": "以主机身份游戏时生效。如果主机也装了该模组，客户端也能收到数据。",
  "Sort by": "排序方式",
  "damage": "伤害", "damage taken": "承受伤害", "friendlyfire": "友军伤害",
  "friendlyfire taken": "承受友军伤害", "killed": "击杀", "mining": "挖掘",
  "revived": "复活", "downed": "倒地",
  "If nothing is checked: show damage": "未勾选任何项时：显示伤害",
  "Show current working mode (host/client (local)/client (replicated))": "显示当前工作模式 (主机/客户端(本地)/客户端(同步))",
  "Hide player name": "隐藏玩家名", "Accumulate data during Deep Dive": "深潜期间累计数据",
  "See self-damage as friendlyfire": "把自身伤害算作友军伤害",
  "Only show the top": "仅显示前", "Hide players who have left": "隐藏已离开的玩家",
  "Show self only (and Bosco, if checked below)": "仅显示自己 (以及下方勾选时的 Bosco)",
  "Show Bosco's damage": "显示 Bosco 的伤害", "refresh data": "刷新数据",
  "> Show": "> 显示", "  *(killed/mining/revived/downed stats can always be obtained)": "  *(击杀/挖掘/复活/倒地统计始终可用)",
  "Client Settings": "客户端设置",
  "Client mode: Only the damage caused by you & friendly damage received by you is counted.": "客户端模式：只统计你造成的伤害和你受到的友军伤害。",
  "This option takes effect the next game load": "该选项在下次游戏加载后生效",
  "Unchecked: no content will be displayed when data cannot be obtained from the server.": "未勾选：无法从服务器获取数据时不显示任何内容。",
  "Use client mode if server data's not available": "服务器数据不可用时使用客户端模式",
  "Exclude left players": "排除已离开的玩家", "If unchecked, includes all": "未勾选时包含所有",
  "Mission end announcement": "任务结束播报", "Only up to top ": "仅显示前 ",
  "Remove from the above": "从以上移除", "Sender Type": "发送者类型",
  "The announcement function is only executed on the host": "播报功能只在主机上执行",
  "This button is not affected by checkbox and will always work": "该按钮不受勾选框影响，始终有效",
  "When to announce": "播报时机", "(Server) Announce Now": "(服务器) 立即播报",
  " player(s)": " 名玩家", "Horizontal size": "水平尺寸", "Name length max": "名称最大长度",
  "name box || stat box": "名称框 || 统计框", "Server Announce": "服务器播报",
  "When Escape Pod takes off": "撤离舱起飞时", "After next mission/Spacerig loads": "下次任务/太空站加载后",
  "BASE": "基础", "APPEARANCE": "外观", "ANNOUNCEMENT": "播报",

  /* ---- 左侧 Mod 名称 ---- */
  "Damage Meter": "伤害统计",
  "Equipment Presets": "装备预设",
  "Killstreak (BFV)": "连杀提示 (BFV)",
  "Live Mission Stat Tracker +": "实时任务统计 +",
  "Light Beam Beacon": "光束信标",
  "Player Nameplates": "玩家名牌",
  "Quick Reload": "快速换弹",
  "Refinery Pipe QoL": "精炼管道优化",
  "Status Effect Duration": "状态效果持续时间",
  "Weapon Heat Crosshair": "武器热量准心",
  "Aichi's Beer Selector": "Aichi 啤酒选择器",
  "Brighter Objects": "更亮的矿物",
  "Better Explosion Range Indicator": "更好的爆炸范围指示器",
  "Combined Resources": "综合资源显示",
  "Customizable Ally Outlines": "自定义队友轮廓",
  "Death Marker": "死亡标记",
  "Googly": "大眼虫子",
  "Build Inspector": "配装检查器",
  "Combined Presets": "组合预设",
  "Speedster": "疾速者",
  "Mod Hub 界面": "Mod Hub 界面",
  "ABOUT": "关于", "CREDITS": "制作人员",

  /* ---- Combined Resources（综合资源显示） ---- */
  "Visibility:": "可见性:", "Hold Hide Delay (sec):": "按住隐藏延迟 (秒):",
  "Keybind:": "按键:", "Position:": "位置:",
  "Icons/Resource Names:": "图标/资源名称:", "Use Abbreviations:": "使用缩写:",
  "Always Show Objectives:": "始终显示目标:", "Objectives Calculations:": "目标计算:",
  "Progress Bars:": "进度条:", "Show Other Resources:": "显示其他资源:",
  "Enable Notifications:": "启用通知:", "Save Settings": "保存设置",
  "Always Show": "始终显示", "Icons & Names": "图标和名称",
  "Icons Only": "仅图标", "Names Only": "仅名称", "Top Middle": "上中",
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
  "Apoca Bloom": "阿波卡花", "Barley Bulb": "大麦球茎", "Boolo Cap": "布洛菌盖",
  "Enor Pearl": "恩诺珍珠", "Malt Star": "麦芽星", "Morkite Seed": "莫凯特种子",
  "Starch Nut": "淀粉果", "Yeast Cone": "酵母锥",
  ") quota met!": ") 配额达成！", "-Bug fixes": "-修复", "-Manual save button": "-手动保存按钮",
  "-Settigns menu tooltips": "-设置菜单提示", "Combined Resources updated!": "综合资源显示已更新！",
  "See mod.io for full patch notes.": "完整更新日志见 mod.io。",
  "V3.1.0 Highlights:": "V3.1.0 更新要点：", "Thank you!": "感谢！",

  /* ---- Googly（大眼虫子） ---- */
  "Select which creatures to make goofy!": "选择要变成搞怪模样的生物！",
  "Googly Eyes": "动动眼", "Red Eyes": "红眼", "Glowing Eyes": "发光眼",
  "Angry Eyes": "愤怒眼", "Glyphid Glasses": "异形虫墨镜",
  "Additional configuration!": "附加配置！", "Delay for Removing Eyes": "移除眼睛的延迟",
  "Choose which model to use for the eyes": "选择眼睛使用的模型",
  "Changes the eyes to be colored red": "把眼睛改成红色",
  "Changes the eye color to one that glows in the dark": "把眼睛改成黑暗中发光的颜色",
  "Replaces the above chosen eyes with sunglasses just on Glyphids": "仅对异形虫把上述眼睛换成墨镜",
  "Replaces the above chosen eyes with eyelashes just on Mactera": "仅对 Mactera 把上述眼睛换成睫毛",
  "How long to wait once a creature dies before removing eyes on ragdolls (lower values help deal with random floating eyes)": "生物死亡后多久从尸体上移除眼睛（数值越小越能减少眼睛悬空）",
  "Seconds before eyes are deleted when a creature dies": "生物死亡后眼睛删除前的秒数",
  "Grunt": "异形虫", "Slasher": "撕裂者", "Guard": "守卫者", "Exploder": "爆炸虫",
  "Swarmer": "虫群", "Acid Spitter": "酸液喷吐者", "Web Spitter": "蛛网喷吐者",
  "Warden": "守望者", "Menace": "威胁者", "Praetorian": "禁卫军", "Oppressor": "压迫者",
  "Breather (Pog Plant)": "呼吸者（Pog 植物）", "Spitball Infector": "孢球感染体",
  "Bulk Detonator": "巨型爆破虫", "Crassus Detonator": "克拉苏斯爆破虫",
  "Ghost Detonator": "幽灵爆破虫", "OG Dreadnought": "原型无畏舰",
  "Dreadnought Hiveguard": "无畏巢卫", "Dreadnought Sentinel": "无畏哨卫",
  "Dreadnought Twins": "无畏双子", "Mactera Spawn": "玛克特拉幼体",
  "Mactera Tri-Jaw": "三颚玛克特拉", "Mactera Brundle": "玛克特拉布鲁德",
  "Mactera Grabber": "玛克特拉抓取者", "Mactera Goo Bomber": "玛克特拉黏液轰炸者",
  "Mactera Mascera": "玛克特拉马塞拉", "Naedocyte Breeder": "内多细胞繁殖者",
  "RockPox Grunt": "岩痘异形虫", "Rockpox Praetorian": "岩痘禁卫军",

  /* ---- Speedster（疾速者） ---- */
  "SPEED": "速度", "OPTIONS": "选项", "MARKERS": "标记",
  "Allow Bosco in Multiplayer (takes affect next mission)": "允许多人游戏中出现 Bosco (下个任务生效)",

  /* ---- Quick Reload（快速换弹） ---- */
  "Base settings.": "基础设置。", "More functions": "更多功能", "Quicker deploy": "更快部署",
  "Use weapon switching methods to increase the rate of fire or readiness": "利用武器切换来提高射速或就绪速度",
  "Affected weapons:": "受影响的武器：",
  "- Scout: Flare Gun": "- 侦察兵：照明枪",
  "- Engineer : Platform Gun, Shard diffractor": "- 工程师：平台枪、碎晶折射器",
  "Grenade settings": "手雷设置", "Apply to grenades": "应用于手雷",
  "Set which weapons you want to enable quick reload.": "设置要启用快速换弹的武器。",
  "Enabled": "已启用", "Disabled": "已禁用",
  "Click to move the object to the other list.": "点击把物品移到另一个列表。",
  "1. Item not shown here? Play a game with it equipped and it should appear.": "1. 列表里没有的物品？装备它玩一局后就会出现。",
  "2. List is refreshed on every load and every time the mod hub page is opened.": "2. 列表在每次加载以及每次打开模组中心页面时刷新。",
  "Server & Client": "服务器和客户端", "Server only": "仅服务器", "[empty name?]": "[空名称？]",

  /* ---- Player Nameplates（玩家名牌） ---- */
  "show health & shield numbers": "显示生命和护盾数值",
  "as percent": "以百分比显示", "show rank instead": "改为显示等级",
  "show health & shield bars": "显示生命和护盾条", "stack bars": "堆叠条",
  "above name": "在名字上方", "show values on bars": "在条上显示数值",
  "show when laser pointer  |  size:": "激光指示时显示 | 大小:",
  "player name": "玩家名字", "class colours": "职业颜色",
  "PLAYER NAME OPACITY %": "玩家名字透明度 %", "BARS OPACITY %": "条透明度 %",
  "NUMBERS OPACITY %": "数值透明度 %", "GLOBAL OPACITY %": "全局透明度 %",
  "EXAMPLE": "示例", "SHOW HEALTH & SHIELD NUMBERS": "显示生命和护盾数值",
  "AS PERCENT": "以百分比", "SHOW RANK INSTEAD": "改为显示等级",
  "SHOW HEALTH & SHIELD BARS": "显示生命和护盾条", "STACK BARS": "堆叠条",
  "ABOVE NAME": "在名字上方", "SHOW VALUES ON BARS": "在条上显示数值",
  "SHOW WHEN LASER POINTER | SIZE:": "激光指示时显示 | 大小:",

  /* ---- Build Inspector ---- */
  "Equipment terminal": "装备终端",

  /* ---- 精炼管道优化 / 热量准心 / Damage Meter 外观 ---- */
  "use color-coded pipes": "使用彩色管道",
  "color-coded pipes will glow": "彩色管道会发光",
  "pipe #1 hue": "1 号管道色相",
  "pipe #2 hue": "2 号管道色相",
  "pipe #3 hue": "3 号管道色相",
  "show repair icons over broken pipes": "在破损管道上显示维修图标",
  "advanced settings": "高级设置",
  "reset #1": "重置 #1", "reset #2": "重置 #2", "reset #3": "重置 #3",
  "X position": "X 位置", "Y position": "Y 位置", "Scale": "缩放", "Shear(Y)": "斜切(Y)",
  "WEAPON": "武器", "COPY SETTINGS FROM": "复制设置来自", "THICKNESS": "粗细",
  "RADIUS": "半径", "COMPLETE RANGE": "完成范围", "START ANGLE": "起始角度",
  "PREVIEW TEMP": "预览温度", "CLOCKWISE": "顺时针", "ALWAYS SHOW": "始终显示",
  "SCALE X": "缩放 X", "SCALE Y": "缩放 Y", "INFO": "信息",
  "SPAWNFAILSAFE": "生成失败保护",

  /* ---- Sandbox Utilities / Logger ---- */
  "Sandbox Utilities": "沙盒工具",
  "Sandbox": "沙盒", "Public": "公开", "Solo": "单人", "Select": "选择",
  "Change using Custom Difficulty": "使用自定义难度修改",
  "Space Rig": "太空站", "Mission": "任务", "Loadout": "配装",
  "Menus": "菜单", "Creative": "创造",
  "Call drop pod": "呼叫空降舱", "Create sandbox": "创建沙盒",
  "Enable drop pod button on mule": "在矿骡上启用空降舱按钮",
  "Full Bright": "全亮", "Invulnerability": "无敌",
  "Kill all enemies": "击杀所有敌人", "Resupply/Heal": "补给/治疗",
  "Revive self": "自我复活", "Spawn wave": "生成虫潮",
  "Open assignments": "打开任务板", "Open bar": "打开酒吧",
  "Open cheat terminal": "打开作弊终端", "Open deep dive terminal": "打开深潜终端",
  "Open equipment terminal": "打开装备终端", "Open forge": "打开锻造台",
  "Open mineral trade": "打开矿物交易", "Open promotion terminal": "打开晋升终端",
  "Open server list": "打开服务器列表", "Open shop": "打开商店",
  "Free Cam FOV": "自由视角 FOV",
  "Free Cam Mouse Sensitivity": "自由视角鼠标灵敏度",
  "Free Cam Pan Sensitivity": "自由视角平移灵敏度",
  "Placement offset": "放置偏移", "Placement scale": "放置缩放",
  "WORK IN PROGRESS -- USE AT OWN RISK": "施工中 -- 风险自负",
  "Logger": "日志", "Clear log": "清空日志", "Filter...": "筛选...",
  "Radar Enabled": "雷达已启用", "SPECTATE EXTRAS": "观战附加功能",

  /* ---- 沙盒工具 补充 ---- */
  "Enemy spawning:": "敌人生成：", "Enemy Descriptor": "敌人描述符",
  "Quantity": "数量", "Disable AI": "禁用 AI", "Elite": "精英",
  "Spawn on ping": "在标记点生成", "Spawn on waypoint": "在路径点生成",
  "Return to Space Rig": "返回太空站",
  "Selected Carver:": "已选挖掘体：", "Selected Material:": "已选材料：",
  "Carver": "挖掘体", "Spawner": "生成器", "Inspector": "检查器",
  "SplineCarver": "样条挖掘体", "Sphere": "球体", "Plane": "平面",

  /* ---- 状态效果持续时间 / DRGLib 覆盖层 ---- */
  "TOGGLE DURATIONS": "切换持续时间", "BAR STYLE": "条样式", "PRETTY": "漂亮",
  "BACKGROUND VALUE": "背景数值", "BACKGROUND OPACITY": "背景不透明度",
  "PRECISE BAR SIZE": "精确条大小", "PRECISE BAR POSITION": "精确条位置",
  "PRECISE BAR DIRECTION": "精确条方向", "BOTTOM": "底部", "LEFT TO RIGHT": "从左到右",
  "IRON WILL": "钢铁意志", "DASH": "冲刺", "SHIELD LINK": "护盾链接",
  "SEE YOU IN HELL": "地狱再见", "SLASHED": "撕裂", "WEBBED": "缠网", "ACID": "酸蚀",
  /* Title Case 版本（UI 显示时会转大写） */
  "Bar Style": "条样式", "Background Value": "背景数值", "Background Opacity": "背景不透明度",
  "Precise Bar Size": "精确条大小", "Precise Bar Position": "精确条位置",
  "Precise Bar Direction": "精确条方向", "Toggle Durations": "切换持续时间",
  "Toggle Icons": "切换图标", "Iron Will": "钢铁意志", "Dash": "冲刺",
  "Shield Link": "护盾链接", "See You in Hell": "地狱再见", "Slashed": "撕裂",
  "Webbed": "缠网", "Acid": "酸蚀", "ENABLE MOD SPAWNING FAILSAFE": "启用模组生成失败保护",
  "Debug Status |": "调试状态 |", "Found HUD:": "找到 HUD:",
  "Power Attack Boost": "强力攻击强化", "Electricity": "电击", "Pheromones": "信息素",
  "Scout Speed Bost": "侦察兵加速", "Sugar Rush": "糖分冲刺",
  "Stalker Shield Break": "潜伏者破盾", "Zipline Fall Damage Reduction": "滑索坠落伤害减免",
  "POWER ATTACK BOOST": "强力攻击强化", "ELECTRICITY": "电击", "PHEROMONES": "信息素",
  "SCOUT SPEED BOST": "侦察兵加速", "SUGAR RUSH": "糖分冲刺",
  "STALKER SHIELD BREAK": "潜伏者破盾", "ZIPLINE FALL DAMAGE REDUCTION": "滑索坠落伤害减免",

  "DEBUG OVERLAY BINDING": "调试覆盖层按键",
  "DUMP WATCHES TO LOG BINDING": "导出监视到日志按键",
  "Overlay profiles": "覆盖层配置", "Active watches": "活动监视",
  "Active profile: X": "活动配置: X", "Overlay": "覆盖层", "profile": "配置"
};

var ARROW_RE = /^[\u2190-\u21FF\s]+|[\u2190-\u21FF\s]+$/g;

function translate(text) {
  var key = String(text).replace(/\u00a0/g, " ").trim();
  if (!key) return null;
  if (Object.prototype.hasOwnProperty.call(DICT, key)) return DICT[key];
  var core = key.replace(ARROW_RE, "");
  if (core && core !== key && Object.prototype.hasOwnProperty.call(DICT, core)) {
    var pre = key.slice(0, key.indexOf(core));
    var post = key.slice(key.indexOf(core) + core.length);
    return pre + DICT[core] + post;
  }
  if (key.indexOf("Version: ") === 0) return "版本: " + key.slice(9);
  var m = key.match(/^\(Current: (\d+)\)$/);
  if (m) return "(当前: " + m[1] + ")";
  var rv = key.match(/^Room Viewer \((\d+)-(\d+)\)$/);
  if (rv) return "房间查看器 (" + rv[1] + "-" + rv[2] + ")";
  var sh = key.match(/^Showing (\d+) out of (\d+)$/);
  if (sh) return "显示 " + sh[1] + " / 共 " + sh[2];
  if (key.indexOf("Start selected mission") === 0) {
    return "开始所选任务" + key.slice("Start selected mission".length);
  }
  return null;
}

var cnFont = null;
var fontTried = false;
function getFont() {
  if (fontTried) return cnFont;
  fontTried = true;
  try {
    cnFont = LoadObject("/Game/Art/Fonts/Carbon.Carbon");
  } catch (e) {
    cnFont = null;
  }
  log("font: " + (cnFont ? "ok" : "none"));
  return cnFont;
}

function setText(w, zh) {
  try {
    __umgDispatchSync(w, "SetText", zh);
    return true;
  } catch (e) {}
  try {
    CallFunction(w, "SetText", zh);
    return true;
  } catch (e2) {
    return false;
  }
}

function applyFont(w) {
  var f = getFont();
  if (!f) return;
  try {
    var cur = GetProperty(w, "Font");
    if (cur && typeof cur === "object") {
      cur.FontObject = f;
      try {
        cur.TypefaceFontName = "Regular";
      } catch (e0) {}
      try {
        __umgDispatchSync(w, "SetFont", cur);
      } catch (e) {
        CallFunction(w, "SetFont", cur);
      }
    }
  } catch (e2) {}
}

function addr(w) {
  try {
    return String(w.GetAddress());
  } catch (e) {
    return null;
  }
}

var queue = [];
var seen = {};
var count = 0;
var round = 0;
var translatedTotal = 0;
var lastRoundDone = 0;
var unknown = {};
var unknownCount = 0;

function push(w) {
  if (!w) return;
  var a = addr(w);
  if (a && seen[a]) return;
  if (a) seen[a] = 1;
  queue.push(w);
}

function findRoot() {
  var names = ["ModHub_C", "ModHub"];
  for (var i = 0; i < names.length; i++) {
    try {
      var r = FindFirstOf(names[i]);
      if (r) return r;
    } catch (e) {}
  }
  return null;
}

function beginRound() {
  var root = findRoot();
  if (!root) return false;
  var tree = null;
  try {
    tree = GetProperty(root, "WidgetTree");
  } catch (e) {}
  var start = null;
  try {
    if (tree) start = GetProperty(tree, "RootWidget");
  } catch (e2) {}
  if (!start) return false;
  queue = [];
  seen = {};
  round++;
  count = 0;
  push(start);
  log("round#" + round + " begin");
  return true;
}

function enqueueChildren(w) {
  var slots = null;
  try {
    slots = GetProperty(w, "Slots");
  } catch (e) {}
  if (slots && slots.length) {
    for (var i = 0; i < slots.length; i++) {
      try {
        push(GetProperty(slots[i], "Content"));
      } catch (e2) {}
    }
  }
  var tree = null;
  try {
    tree = GetProperty(w, "WidgetTree");
  } catch (e3) {}
  if (tree) {
    try {
      push(GetProperty(tree, "RootWidget"));
    } catch (e4) {}
  }
  try {
    push(GetProperty(w, "Content"));
  } catch (e5) {}
}

function processOne(w) {
  count++;
  var fullName = "";
  try {
    fullName = String(w.GetFullName());
  } catch (e0) {
    fullName = "";
  }
  if (fullName && fullName.indexOf("TextBlock") === -1) {
    enqueueChildren(w);
    return;
  }
  var raw = null;
  try {
    raw = GetProperty(w, "Text");
  } catch (e) {
    raw = null;
  }
  var text = "";
  if (raw != null) {
    try {
      text = String(raw);
    } catch (e2) {
      text = "";
    }
  }
  if (text === "null" || text === "undefined") text = "";
  if (text) {
    var zh = translate(text);
    if (zh != null) {
      if (setText(w, zh)) {
        applyFont(w);
        translatedTotal++;
        log("translated: " + text.trim() + " => " + zh);
      }
    } else if (unknownCount < 300 && /[A-Za-z]/.test(text)) {
      var u = text.trim();
      if (u.length > 1 && !unknown[u]) {
        unknown[u] = 1;
        unknownCount++;
        log("unknown: " + u);
      }
    }
  }
  enqueueChildren(w);
}

var lastRootAddr = null;
var roundRootAddr = null;

function scan() {
  var root = findRoot();
  var ra = root ? addr(root) : null;
  var fresh = root && ra !== lastRootAddr;
  if (ra !== roundRootAddr && queue.length) {
    // 控件树被销毁/重建：丢弃旧队列，避免访问失效的 TextBlock
    queue = [];
    seen = {};
    lastRoundDone = 0;
  }
  if (!queue.length) {
    if (fresh) {
      lastRootAddr = ra;
      lastRoundDone = 0;
    } else if (Date.now() - lastRoundDone < 800) {
      return;
    }
    if (!beginRound()) return;
    roundRootAddr = ra;
  }
  var n = 0;
  while (queue.length && n < 60) {
    var w = queue.shift();
    n++;
    processOne(w);
  }
  if (!queue.length) {
    lastRoundDone = Date.now();
    log("round#" + round + " done, nodes=" + count + " total=" + translatedTotal);
  }
}

log("v0.24 start, dict=" + Object.keys(DICT).length);
setTimeout(scan, 2000);
setInterval(scan, 200);
