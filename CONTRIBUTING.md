# 参与维护 ModHubCN

补界面文字请改 [dict/ui.json](dict/ui.json)，补左侧模组名请改 [dict/mod_names.json](dict/mod_names.json)。保存后在仓库根目录运行 `pack.bat`，看到 `Built ModHubCN.zip` 再把新包导入 MintCat，重启游戏检查相应页面。打包需要 **Python 3.8+**，直接安装成品的玩家无需安装 Python。

## 自定义设置

每次启动都开启汉化。按 I 切换整个 Mod Hub 的汉化与原文，状态只在本次游戏中有效。总开关不新增配置字段。

**给自己的游戏改键。** 应用 MintCat 更改后，把仓库根目录的 [ModHubCN.config.json](ModHubCN.config.json) 复制到 `<游戏目录>\FSD\Binaries\Win64\ue4ss\mods\ModHubCN.config.json`。样例与内置默认值相同，不放入 ZIP。把其中的 `"ctrl": false` 改成 `"ctrl": true`，保存并重启游戏，就可以在 Mod Hub 中试用 **Ctrl+I**。重装或重新部署 UE4SS 可能清空 `mods`，请在游戏目录外备份配置，部署后按需复制回来。

**给自用包改默认值。** 编辑 [src/main.js](src/main.js) 开头的 `CONFIG`，例如保留 `toggleKey: "I"`，把 `toggleModifiers` 中的 `ctrl` 改为 `true`。运行 `pack.bat`，重新导入 ZIP 并重启游戏。测试包内默认值时，请先把外部配置移到游戏目录外。

脚本在启动时只读一次 `getModsDirectory() + "/ModHubCN.config.json"`，不写入文件。有效的外部配置覆盖 `CONFIG` 中的同名项，省略的选项和修饰键分别继承包内值。文件缺失、不可读、JSON 格式错误、包含未知字段或任何值不合法时，整份静默退回 `CONFIG`。外部文件只接受以下三项。

| 选项 | 默认值 | 用法 |
| --- | --- | --- |
| `translateModNames` | `true` | 只控制汉化模式下是否翻译模组名称。`false` 保留原名，界面照常汉化。 |
| `toggleKey` | `"I"` | 单个英文字母、数字字符、F1 至 F12 或支持的常用键（如 `"END"`）。键名不区分大小写。`""` 禁用热键。 |
| `toggleModifiers` | `{ "ctrl": false, "shift": false, "alt": false }` | 只允许这三个小写字段。用布尔值 `true` 或 `false`，不要写数字或带引号的字符串。 |

例如使用原版默认值时，外部配置只写 `{"toggleModifiers":{"ctrl":true}}` 就能指定 Ctrl+I。不要把组合键写成 `"Ctrl+I"`。`unknownLimit` 只能在脚本的 `CONFIG` 中修改，默认每次启动采集 1000 条不同的未译文本，改成 `0` 可关闭采词。把它放进外部配置会导致整份配置失效。

v0.30 已实测整页切换、无缝切图与长时静置恢复。脚本调用 `RegisterKeyBind(key, callback, modifiers)`，注册失败时仍按启动配置翻译。回调只检查已有的 Mod Hub 根对象及其 `RootWidget`，不主动查找新根。两者都提供 `IsValid()` 且能确认有效、可见时才切换本次游戏的模式，下一轮扫描时更新文字。缺失、失效、隐藏或无法确认时直接忽略，不延后执行。可见性检查不能判断聊天框是否正在接收输入。

切到原文模式时，对照控件缓存，仅恢复仍由本脚本写入的文字，包括多行说明和动态文本。保留游戏或其他模组已经改写的内容。不要用中文反查英文。原文模式下不翻译新控件、不采词。切回汉化时立即安排分批重扫。日志分别为 `[ModHubCN] translation: original` 和 `[ModHubCN] translation: Chinese`。

## 找到漏翻的原文

1. 确认已切到汉化模式，在游戏中打开对应页面，等文字刷新后截图。记录模组名称、所在页签和栏目。
2. 在 `<游戏目录>\FSD\Binaries\Win64\ue4ss\UE4SS.log` 搜索 `[ModHubCN] v0.30 start`，再看这次启动以后的 `[ModHubCN] unknown:` 行。
3. 对照截图确认它确实是需要翻译的标签。不要收录玩家昵称、作者名、内部标识或控件结构名（如 `PageContainer`、`StatText`）。反馈时只贴相关行，隐去私人信息。

采词会过滤零宽字符、去重，跳过含汉字、没有英文字母或过短的内容。某段说明只有部分行漏翻时，优先补缺失的行。整段都没命中时，日志用 `\r\n` 或 `\n` 表示换行，便于在一行里复制原文。双引号和反斜杠也按 JSON 规则转义。

## 写词条

当前 v0.30 共 809 条，含 770 条界面词条和 39 条模组名称。`Mod Integration`（模组集成）已从界面表移入名称表，译文不变。两份词典都用 **UTF-8 无 BOM** 保存。每个文件只有一个 JSON 对象，每个键是原文，每个值是译文，都用双引号。不要加注释、尾逗号或嵌套对象。下例仅展示格式，现有键请在原处修改。

```json
{
  "Settings": "设置",
  "Working mode": "工作模式"
}
```

- 按控件实际原文写键，保留标点、内部空格、变量和占位符（如 `{0}`）。省略首尾空白和装饰箭头。键内的不间断空格换成普通空格。查表和采词会忽略 `U+200B`、`U+200C`、`U+200D`、`U+FEFF`。不要把这些零宽字符写进词典。脚本会保留原来的缩进和箭头。
- 优先匹配整串。多行未命中时再逐行查表，保留原换行和未译行。例如 BFV Killstreak 的两行工作模式说明可以各写一条。若上下文要求整段翻译，按日志保留 `\r\n` 或 `\n`，不要再加一层反斜杠。
- 两张表都先按原大小写查找，未命中才忽略大小写。有 `BASE` 即可匹配 `Base`，无需重复录入。动态数字、版本号等沿用 `src/main.js` 的规则，例如 `Showing 3 out of 12`。
- DRGLib 的 `Active HUD overlay: Default` 按动态规则译为 `当前 HUD 覆盖层: 默认`。其他名字只翻译前缀，例如 `Active HUD overlay: Night` 译为 `当前 HUD 覆盖层: Night`。无需逐个收录配置名。
- **唯一允许跨表保留的大小写差异** 是界面表里的 `MOD HUB`（标题）和名称表里的 `Mod Hub`（列表项）。汉化模式下，若 `translateModNames` 为 `false`，精确命中 `Mod Hub` 就保留原名。其他拼法如 `mOd HuB` 按界面文字处理。切换到原文模式后，标题与名称都应恢复各自的原文。不要把这两个键合并。
- 原文和译文都不能为空或带首尾空白。不要重复写键，或把原文翻成自己。旧版中的 `"Mod Hub 界面": "Mod Hub 界面"` 会引起重复写入，这种条目应直接删除。
- 构建脚本会检查整段译文和其中的每一行。只要它还能命中任一表的键或动态规则（如 `Version: 1`），就会报错，避免下一轮扫描再次替换。如果扩展动态规则，请同步更新 `tools/build.py` 中的 `DYNAMIC` 和对应的回归测试。

### 哪些文字应保留原样

自定义队友轮廓页的职业与单位名换字体后可能变成空白。两张表都禁止添加以下独立标签，大小写变体也一样。

```text
SCOUT  ENGINEER  DRILLER  GUNNER  BOSCO
MOLLY  DORETTA   STEEVE   BET-C   RIVAL TECH DRONE
```

像 `Scout Speed Bost` 这样的完整说明仍可翻译。下拉选项和独立欢迎提示不在当前扫描范围。遇到 DRGLib 日志页漏翻时，先确认脚本能读到对应的行，再检查词典。

### DRGLib 日志设置页

五行设置由 `LIB_WT_DynamicSettingsPage` 的 `ListView_54` 动态生成。普通控件仍沿 `WidgetTree`、`Content` 和 `Slots` 扫描。对动态列表只额外读取两处属性。

- 页面类名精确等于 `LIB_WT_DynamicSettingsPage_C` 时，读取页面自身的 `ActiveWidgets`。
- 仅当对象全名中的**类名**是 `ListView`、`TileView` 或 `TreeView` 时，读取 `EntryWidgetPool` 结构里的 `ActiveWidgets`。子控件路径中出现 `ListView_54` 不算命中。

读取失败或数组长度异常时跳过。逐行检查对象是否有效、身份是否一致，按地址去重以避免循环，每行计入单批步数。不要遍历 `InactiveWidgets` 或 `ListItems`，不要全局查找行控件，也不要反复调用 `ProcessEvent` 获取列表。此前候选包实测日志页五行均能翻译。改动遍历逻辑后仍需对照界面核验。

## 切图与扫描

- 分别用 `RegisterLoadMapPreHook` 和 `RegisterLoadMapPostHook` 注册回调。收到 pre 立即停扫，若一直收不到 post，30 秒后恢复尝试。收到 post 后冷却约 1800 毫秒再查根，单独收到 post 或两条通知在同一轮到达也一样。回调不读取事件参数。切图时忽略按键，保留当前语言模式。清掉旧根、队列和字体引用前，记下菜单和 `RootWidget` 的地址。即使没有原文缓存，也要记下这两个地址。
- 针对游戏内不触发 `LoadMap` 的无缝切换（Seamless Travel，如太空站 ↔ 任务），在菜单隐藏且已绑定根后，懒惰获取一次 `GameInstance` 并监听 `LocalPlayers[0] -> ViewportClient.World / GameState / PlayerController` 签名变化（`world watch: active` / `world changed`）。世界签名连续空置 5 秒降级为回退探测，连续读取异常达 6 次自动停用并降级，确保不影响主扫描逻辑。
- 优先用 `FindAllOf("ModHub_C")` 查找菜单，排除类默认对象（`Default__`）、失效对象和没有有效 `RootWidget` 的实例，将所有有效实例收入 `trackedMenus` 并优先选择可见菜单。`FindAllOf` 抛错时会延长间隔再试，只有缺少该接口才用 `FindFirstOf`。
- 隐藏态每 250 毫秒轻量巡检 `trackedMenus` 的身份与可见性，刚打开即在当轮提升为当前 `root` 并翻译；同世界隐藏稳态下且不在复核窗口时不再周期性调用 `FindAllOf`（避免无谓耗时日志）。隐藏态也允许直接收编新场景的新菜单并驱逐已消失或失活的旧根；无 `GameInstance` 时的空列表及回退探测退避上限均为 4000 毫秒。
- 用 `safeFullName()` 钉死已绑定的根身份，发现同一内存地址被游戏复用到非 `ModHub_C` 或 `Default__` 控件时立即驱逐重绑（稳态可见且身份未变时不重复调用，避免多余步数开销）。`visibleStart()` 与 `trackedMenus` 校验前预递增失败计数，若同一控件连续 2 次触发硬中断或 `E_JS_CALL_SEH` 则直接丢弃坏根并重新查找。
- 切图后先比较可见性。同等可见时，优先选菜单或 `RootWidget` 地址与切图前不同的实例。若只找到原来的可见菜单和控件树，先恢复原文缓存和 I 键。换树后不沿用旧原文。
- 仍使用旧树时，可见态从恢复扫描起按 `[2000, 6000, 14000, 26000]` 毫秒复查（最多 4 次，最迟 30 秒结束）；隐藏态按 `[2000, 6000, 14000, 24000, 36000]` 毫秒复查（最迟 40 秒结束），覆盖任务加载后较晚构造 `ModHub_C` 的场景。选中非旧树新菜单后立即停止复查。
- 每批以 3 毫秒为让出目标，最多 24 步、修改 4 个控件。菜单候选、控件、槽位和活动列表项各算一步。超过 4096 项的 `Slots` 或超过 512 项的 `ActiveWidgets` 整组跳过。遍历控件树时，每一步前都预设 500 毫秒退避，正常完成就取消。同一步连续两次被宿主强制中断，本轮跳过该任务，继续处理其他控件。
- `__umgDispatchSync` 返回 `false` 或抛错时，后续扫描再核对结果。只有缺少同步接口才用 `CallFunction`。设置字体前先用 `StaticFindObject` 查找 Carbon，找不到可用字体再用 `LoadObject` 加载。
- 原文缓存上限 4096 条。达到 75% 后每批最多检查 32 条，只回收至少 12 个完整扫描轮次未见的记录。满额时暂停改写没有原文记录的新控件。

## 构建与离线检查

Windows 的 `pack.bat` 调用 `pack.ps1`，等同于 `python -B tools/build.py --zip`。失败时请先修复报错，别把之前留下的 ZIP 误当新包。

| 命令 | 结果 |
| --- | --- |
| `python -B tools/build.py --lint` | 只检查两份词典。 |
| `python -B tools/build.py` | 校验并生成 `mod/ModHubCN/js/main.js`，不更新 ZIP。 |
| `python -B tools/build.py --zip` | 生成脚本并更新 `ModHubCN.zip`。压缩包只有 `js/main.js`。 |
| `python -B tools/build.py --check` | 只读检查词典和已生成的脚本。 |
| `python -B tools/build.py --check --zip` | 同时检查 ZIP 是否与构建结果一致。 |

脚本模板是普通 JavaScript。打包会把两份词典分别写入 `UI_DICT` 和 `MOD_NAME_DICT`，请保留模板中两行带标记的变量声明。游戏只加载合并后的脚本，直接编辑生成文件会在下次构建时丢失改动。

构建后，在仓库根目录用 PowerShell 运行以下命令。测试可使用 Node.js 24，无需安装 npm 依赖。最后一行需要独立的 [QuickJS 命令行解释器](https://bellard.org/quickjs/quickjs.html)。如果 `qjs` 不在搜索路径里，可换成程序的实际路径，详见[离线验收说明](tests/README.md)。

```powershell
python -B tools/build.py --check --zip
python -B -m unittest discover -s tests
node --test tests/*.test.js
qjs --script -I tests/mock-host.js -I mod/ModHubCN/js/main.js tests/quickjs.js
```

若 Node.js 找不到 `*.test.js`，在 PowerShell 里可改用 `node --test (Get-ChildItem -Path .\tests\*.test.js).FullName`。

Python 测试覆盖词典校验和打包。Node.js 用模拟控件检查生成脚本的行为。独立 `qjs` 先加载模拟游戏接口，再加载成品脚本，输出 `QuickJS OK` 表示脚本在该解释器下能够解析、启动、扫描、翻译多行文字、响应模拟的 I 键回调并跳过重复写入。它不加载游戏 DLL，实际按键响应、字体和运行开销仍须到游戏里确认。

## 游戏内验收

**优先复测跨图。** 用默认配置在太空钻台打开 Mod Hub，按 I 往返一次，确认回到中文。保持菜单打开进洞，加载结束后等几秒，必要时重新打开菜单。检查标题、设置和 DRGLib 日志列表，按 I 确认能恢复原文并切回中文。保持菜单打开返回钻台，重复检查。全程用同一次游戏会话，另走一遍关窗切图作对照。

| 操作 | 预期结果 |
| --- | --- |
| 只保留本次打包的汉化版本，重启并打开 Mod Hub | 日志中有对应版本的启动行，主界面出现中文。 |
| 使用默认配置，打开 Mod Hub，按 I 后等刷新，再按一次 | 标题、设置、名称、动态文本和多行说明一起恢复原文，再切回中文。 |
| 在原文模式下打开新页面，随后切回汉化 | 不翻译新控件，不新增 `unknown:`。切回后立即分批翻译，其他脚本改写的文本不应被旧缓存覆盖。 |
| 设 `translateModNames` 为 `false`，在原文模式退出并重启 | 启动后主标题和设置项为中文，`Mod Hub`、`Mod Integration` 和 `Damage Meter` 保留原名。 |
| 查看 DRGLib 覆盖层，分别选择 Default 和自定义名称 | 汉化时只有 Default 译为“默认”，自定义名称不变。切回原文后整行恢复。 |
| 关闭菜单后按 I，再打开菜单 | 没有补切。若误触，请记录当时的页面状态和相关日志。 |
| 配置 Ctrl+I 后重启，再用含未知字段的配置重启 | 有效配置使用 Ctrl+I，错误配置整份回退到包内默认键。 |
| 查看 BFV Killstreak、伤害统计和沙盒工具 | 工作模式两行都翻译，`Base` 命中，按钮箭头、动态数字和缩进仍在。 |
| 查看 DRGLib 日志设置页，滚动列表、切页再返回，按 I 往返切换 | 逐行核对五行的翻译与原文。记录仍显示英文或复用后文字错位的行，不能只看 `unknown:` 数量。 |
| 查看自定义队友轮廓页 | 职业和单位标签保留英文，无空白。 |
| 连续切页、关闭、重开及通过“解散队伍”重载钻台 | 新页面继续翻译，检查日志中有无脚本异常、`SAFE MODE` 或密集的 `Budget interrupt`。 |

对照进洞、回钻台和按键时间查看同一次启动的 `UE4SS.log`。先看 `[ModHubCN] world watch: active`、`[ModHubCN] world changed`、`[ModHubCN] LoadMap pre` 和 `LoadMap post`，再看 `root bound`、`root changed` 或 `root widget changed`。按 I 后既要看 `translation:`，也要核对屏幕上的文字是否真的切换。`world watch: fallback` 或 `world watch: disabled` 表示无缝切图监视已降级为回退探测；`root dropped after failures` 表示坏根连续失败后已被主动清理重绑；`LoadMap post timeout` 表示等待超时后恢复尝试，`LoadMap pre unavailable` 或 `LoadMap post unavailable` 表示相应通知注册失败或接口缺失。`ModHub_C lookup unavailable, retrying` 表示查找暂时不可用，脚本会重试。若失效，保留附近的 `E_JS_CALL_SEH`、`SEH exception in FindFirstOf`、`Budget interrupt` 及调用栈，检查有无 `SAFE MODE` 或 `Timer subsystem disabled`。单条异常无法确定根因。比较性能时固定模组组合和操作时长，分开记录关窗、开窗、切页和切图。

## 提交 PR

1. Fork 后从主分支新建分支，例如 `dict/xx-page`。纯词条修改集中在对应的 JSON。改匹配、扫描或字体时，请说明原因并覆盖相关回归用例。
2. 提交前重新打包，检查源文件、生成的脚本和 ZIP 对应同一版。不要提交个人按键偏好、游戏日志或运行环境文件。
3. 说明受影响的页面、修改前后表现、测试命令和环境（游戏、MintCat、模组版本）。有截图请附上，没进游戏验证的项目请明确注明。
4. 发布时沿用原有版本约定。纯词条更新升小版本，遍历、字体或性能调整升中版本。同步更新 `src/main.js` 文件头与 `vX.Y start` 日志、[README](README.md) 和 [CHANGELOG](CHANGELOG.md)，再打包核对。
