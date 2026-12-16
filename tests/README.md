# 离线验收

从仓库根目录运行。改过词典、设置或引擎时，先用 `pack.bat` 重新打包。下面的检查会直接读取生成的 [main.js](../mod/ModHubCN/js/main.js)，不会启动游戏。

## 检查构建与脚本行为

```powershell
python -B tools/build.py --check --zip
python -B -m unittest discover -s tests
node --test tests/*.test.js
```

Node 测试只用内置模块，已在 Node.js 24 下运行。若命令行不展开通配符，最后一行可写成 `node --test (Get-ChildItem -Path .\tests\*.test.js).FullName`。确认没有失败或跳过的用例。

[配置测试](config.test.js) 直接读取仓库里的 [ModHubCN.config.json](../ModHubCN.config.json)，核对默认按键 I、三个修饰键均关闭、名称默认中文。测试还在内存中改用一组不同的默认值，确认真实样例能覆盖全部选项。模拟宿主在缺少文件时返回 `null`，另测读取抛错、非法选项整份回退、部分选项继承和热键注册参数。启动只读取一次配置，反复扫描和按键都不写文件。

Node 和 QuickJS 测试均在内存中加入一条不含零宽字符的测试词条，复现原文中连续出现两个 `U+200B` 的情况。测试不改动发布词典，也不要求它已经收录这句话。匹配和采词时忽略 `U+200B`、`U+200C`、`U+200D` 和 `U+FEFF`，保留普通空格的数量。未命中时只清理日志里的采词样本，控件原文保持不变。

[整页切换测试](hub.test.js) 检查每次启动时开启汉化。按 I 后，标题、设置、名称、动态文本和多行说明分批恢复各控件的真实原文。原文模式下打开新页面不翻译也不采词。再次按 I 立即开始分批汉化。`translateModNames` 只决定汉化模式下是否翻译模组名称，按键不会改变它。[词条测试](translation.test.js) 另查 `Mod Integration` 在关闭名称翻译时始终保留英文。

测试会在两次扫描之间关闭菜单并按 I。只有 Mod Hub 和根控件 `RootWidget` 都能确认有效、可见时，按键才生效。其他情况应忽略这次按键，不查找新根，也不在随后打开菜单时补执行。另有用例检查分批处理中再次切换、控件树暂时读空、离开多轮的页面重新出现，以及其他模组更新文字后不被错误还原。

## 跨图与扫描回归

[模拟宿主](mock-host.js) 用回调模拟开着 Mod Hub 进洞、回钻台。检查 pre 后停扫，post 后约 1800 毫秒内不访问游戏对象，随后能翻译新菜单并按 I 切回原文。另测同轮收到两条通知、只有 post、只有 pre（30 秒超时）及接口缺失。

[跨图选菜单的用例](scan.test.js) 分别从汉化和原文模式进入新地图，重点检查以下场景。

- 新旧菜单同样可见，首次枚举返回 `[新菜单, 旧菜单]`。即使切图前没有原文缓存，也应根据菜单和 `RootWidget` 的地址选中新菜单。
- 先只返回旧菜单，直到 post 后 2.5 秒才出现新菜单。确认复查能找到新菜单，保留当前语言模式，按 I 只切换新菜单的文字。
- 始终复用旧树时，复查期间和结束后按 I 都能精确还原原文并重新翻译。复查次数有限，选中新菜单后应提前停止。正常显示且未切图时不应每 5 秒全局查根。
- 无 `LoadMap` 的无缝切图（Seamless Travel）回归：模拟关闭菜单在太空站挂机 20 分钟及切图收编后挂机 10 分钟均保持 0 次 `FindAllOf` 枚举，打开新菜单后在 300 毫秒内翻译；另测太空站 → 过渡图 → 任务图的连续双跳过渡、内存地址复用到 `WBP_OptionRow_C`（`OPTIONNAME`）时立即驱逐、无 `GameInstance` 回退态下的隐藏新菜单收编，以及 `visibleStart()` 连续 2 次硬中断和世界读取连错 6 次后的熔断与优雅降级。

[扫描测试](scan.test.js) 检查 `FindAllOf` 抛错后能延迟重试。只有该接口缺失时才用 `FindFirstOf`。模拟强制中断后，检查能否继续处理其他分支，以及写入已生效时能否恢复原文。同步写入返回 `false` 或抛错时不能再调用 `CallFunction`。另测 Carbon 字体的查找、加载和重试。

宽面板用例统计每次回调的读写次数。菜单候选、节点、槽位或活动列表项各算一步。定时器间隔为 20 毫秒，默认每批最多 24 步、修改 4 个控件。第二轮应读完全部文本且不再写入文本或字体。

本次核查的 UE4SSL 版本中，所有脚本共享每次更新约 6 毫秒的执行预算。ModHubCN 以 **3 毫秒** 为主动让出目标，给其他脚本和宿主留出余量。测试用模拟时钟检查两种情况。

- 每步耗时 1 毫秒时，扫描到 3 毫秒就暂停，下一批继续，直至所有文本翻译完毕。
- 模拟查根耗时超过预算时，本批不再读取 `WidgetTree` 或处理文字及字体，下批复用候选继续扫描。

[菜单测试](hub.test.js) 还检查 `Slots` 的 4096 项边界和 DRGLib 的 `ActiveWidgets`。原文缓存满时，检查离开 12 个完整轮次的记录能否回收，以及仍在树上的控件能否按 I 还原。

## 用独立 QuickJS 检查完整发布脚本

这一步单独执行。使用 [QuickJS 官方发布页](https://bellard.org/quickjs/binary_releases/) 的命令行程序即可。Windows x64 可下载 [QuickJS 2026-06-04](https://bellard.org/quickjs/binary_releases/quickjs-win-x86_64-2026-06-04.zip)，将 `qjs.exe` 和同包的 `libwinpthread-1.dll` 放在仓库外的同一目录。

本次验收下载的 ZIP 的 SHA-256 为 `8D10E75796656F49A3797E2C14465BD67C1F085DBA505CF0C8D8A14BF5B19CB4`，由本地计算，供核对相同版本。可用 `Get-FileHash -Algorithm SHA256` 检查下载文件。

将命令里的 `qjs` 换成解压得到的程序路径，或直接使用已有的 `qjs` 命令。

```powershell
qjs --script -I tests/mock-host.js -I mod/ModHubCN/js/main.js tests/quickjs.js
```

[命令行参数](https://bellard.org/quickjs/quickjs.html#Command-line-options) 让 QuickJS 依次加载模拟宿主、完整脚本和断言。成功时退出码为 0，输出以 `QuickJS OK` 开头。检查覆盖语法、启动日志、配置读取、整页切换、菜单隐藏时忽略按键、再次扫描、零宽字符处理、DRGLib 活动列表、跨图、默认对象过滤及同步写入。`Active HUD overlay: Default` 应显示为“当前 HUD 覆盖层: 默认”，自定义配置名保留原样。

脚本只能在步骤之间检查耗时，无法中途打断单次原生调用，因此一次回调仍可能超过 3 毫秒。两组 JavaScript 检查都使用模拟宿主。实际按键冲突、字体渲染、原生接口耗时和 UE4SSL 的预算中断仍需按[游戏内验收](../CONTRIBUTING.md#游戏内验收)复核。
