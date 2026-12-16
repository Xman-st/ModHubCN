# ModHubCN — 《深岩银河》Mod Hub 运行时汉化

在 MintCat 里导入 **`ModHubCN.zip`**，启用后应用更改并重启游戏。打开 Mod Hub，能看到“主页”“设置”等中文标签就说明汉化生效了。想对照原文，可[按 I 切换整个界面](#按-i-切换整个界面)。

[项目主页](https://github.com/Xman-st/ModHubCN) · [下载已发布版本](https://github.com/Xman-st/ModHubCN/releases/latest) · [更新日志](CHANGELOG.md)

本文对应 **v0.30**，已完成离线回归与本机多场景实机验证（含无缝切图与长时静置测试）。使用前请导入本次构建的 [ModHubCN.zip](ModHubCN.zip)。

## 安装前先检查

- 请先确认游戏里能正常打开 Mod Hub。本包只翻译现有界面。
- **MintCat >= v0.5.0（推荐 v0.5.5+），且必须开启 UE4SS 框架**。可从 [MintCat v0.5.5 发布页](https://github.com/iris-cat-dev/mintcat/releases/tag/v0.5.5) 下载。
- 请使用带有 JavaScript 运行环境的 UE4SS。MintCat 从 [v0.5.4](https://github.com/iris-cat-dev/mintcat/releases/tag/v0.5.4) 起提供“框架 / Framework”设置，有这个选项时请确认 UE4SS 未被禁用。

**为什么 v0.4.x 可能安装失败？** 包内只有一份 `js/main.js`，没有 `.pak`。以 [v0.4.6 安装器](https://github.com/iris-cat-dev/mintcat/blob/v0.4.6/src-tauri/src/integrator/pak_integrator.rs#L200-L245) 为例，找不到 `.pak` 时，它仍会把整个 ZIP 当作 PAK 文件读取。MintCat 在 [v0.5.0 发布说明](https://github.com/iris-cat-dev/mintcat/releases/tag/v0.5.0) 中新增了 JS 模组支持，[安装器](https://github.com/iris-cat-dev/mintcat/blob/v0.5.0/src-tauri/src/integrator/drg/pak_integrator.rs#L243-L259) 也有了识别这类包的专门流程。因此本项目从 v0.5.0 起提供支持，建议先升级再导入。

## 安装与更新

1. 退出游戏，下载 `ModHubCN.zip`。保留压缩包原样，别选 GitHub 自动生成的 `Source code (zip)`。
2. 在 MintCat 中添加本地模组，选择该 ZIP，启用并应用更改。升级时只保留一个启用的 ModHubCN，避免和旧版或手动安装的副本同时运行。
3. 重启游戏，打开 Mod Hub。脚本分批翻译界面，刚打开时可能先看到英文。
4. 如果界面一直是英文，在 `<游戏目录>\FSD\Binaries\Win64\ue4ss\UE4SS.log` 搜索 `[ModHubCN] v0.30 start`。找不到时先检查包的版本、UE4SS 开关和模组启用状态。找到这行说明脚本已启动，个别页面仍是英文时请看下方的覆盖范围。

<details>
<summary>手动安装（调试用）</summary>

从仓库复制整个 `mod/ModHubCN` 文件夹到实际游戏目录下的 `FSD\Binaries\Win64\ue4ss\mods`。最终应能找到 `ue4ss\mods\ModHubCN\js\main.js`。直接复制 `src/main.js` 会缺少词典。

仓库的 `install_modhubcn.bat` 使用固定安装路径，请勿直接双击。MintCat 重新部署 UE4SS 时可能清掉手动复制的目录。应用更改后若汉化消失，请检查该目录或改用 ZIP 导入。

</details>

## 按 I 切换整个界面

每次启动游戏都会开启汉化。打开 Mod Hub，等页面显示后按一次 **I**（字母 i），脚本会分批恢复它翻译过的标题、设置项、模组名、动态文字和多行说明。再按一次 **I**，脚本立即开始分批重新汉化。

- 原文模式下，新打开的页面也保留原文，脚本暂停记录漏翻文本。恢复时使用各控件翻译前的实际文字，其他模组后来改写的内容会保留。如果原文已经含中文，切换后也会保留。
- 只有脚本能确认 Mod Hub 和根控件都有效、可见时才响应。其余时候的按键会被忽略，重新打开菜单也不会补切。脚本无法判断你是否正在聊天，担心打字误触时可改用 **Ctrl+I**。
- 按键生效时，日志会出现 `[ModHubCN] translation: original` 或 `[ModHubCN] translation: Chinese`。若按 I 后记录的是 `mod names:`，请检查是否还在使用旧测试包。若启动时出现 `key unavailable`，汉化仍会开启，但快捷键不可用。

**只想让模组名保留原文？** 按下方方法一复制配置文件，只把 `translateModNames` 改成 `false`，重启游戏。汉化模式下，左栏会显示 `Mod Integration`、`Damage Meter` 等原名，主标题和设置项仍显示中文。按 I 依然切换整个界面。

### 更改快捷键

**方法一，复制配置文件，无需重新打包。** 退出游戏，在 MintCat 中应用更改后，把仓库根目录的 [ModHubCN.config.json](ModHubCN.config.json) 复制到下面的位置。它与模组文件夹同级，ZIP 内不含此文件。

```text
<游戏目录>\FSD\Binaries\Win64\ue4ss\mods\ModHubCN.config.json
```

示例文件与内置默认值相同。要改成 **Ctrl+I**，在复制出的文件里把 `"ctrl": false` 改成 `"ctrl": true`，保存为 UTF-8 并重启游戏。打开 Mod Hub 后用 Ctrl+I 切换整个界面。也可以直接用以下内容替换整份文件。

```json
{
  "toggleKey": "I",
  "toggleModifiers": { "ctrl": true, "shift": false, "alt": false },
  "translateModNames": true
}
```

**方法二，修改包内默认值。** 在 [src/main.js](src/main.js) 开头的 `CONFIG` 里修改 `toggleKey` 和 `toggleModifiers`，运行 `pack.bat`，重新导入生成的 ZIP 并重启。具体步骤见[自定义设置](CONTRIBUTING.md#自定义设置)。

脚本只在启动时读取一次配置，不会创建或改写文件。**有效的外部配置优先**，未填项沿用包内默认值。文件缺失、不可读、格式或任一字段有误时，整份配置会被静默忽略。只允许上例三项。`toggleKey` 设为 `""` 可禁用快捷键，汉化仍会在每次启动时开启。

MintCat 重装或重新部署 UE4SS 时可能清空 `mods` 目录。请把自定义配置备份到游戏目录之外，重新部署后若文件消失，复制回来再启动游戏。

## 覆盖范围与限制

ModHubCN 通过 MintCat 的 UE4SSL（UE4SS-Lite + QuickJS）定期查找 Mod Hub 里的文本控件，并为译文设置游戏自带的 `Carbon` 字体。脚本不修改游戏 PAK 或 `_Mods.pak`，也不需要另装名称汉化模组。

- 本版共收录 809 条，包含 770 条界面词条和 39 条模组名称。覆盖 Mod Hub 的主页、玩法、性能、按键绑定、日志、通知、视觉、支持等界面文字。查表和采词会忽略四种肉眼看不见的零宽字符，减少看起来相同却匹配不到的情况。
- 已收录多个模组的名称和部分设置项，包括伤害统计、倒地统计、装备预设、战地五连杀提示、实时任务统计、光束信标、玩家名牌、快速换弹、精炼管道优化、状态效果持续时间、武器热量准心、综合资源显示、大眼虫子、疾速者、配装检查器、C4 爆炸范围指示器、死亡标记、自定义队友轮廓、沙盒工具等。
- 自定义队友轮廓页的 `SCOUT`、`BOSCO` 等职业和单位名保留英文，避免换字体后文字变空白。
- DRGLib 的 `Active HUD overlay: Default` 显示为“当前 HUD 覆盖层: 默认”。其他配置名保留原样。日志设置页的五行由动态列表生成。脚本只读取页面和列表提供的活动控件。此前候选包实测五行都能翻译，遇到无法读取的行仍会跳过。
- 脚本处理 Mod Hub 中能找到的 `TextBlock` 文本控件。下拉选项（如 `Neutral (Blue)`）、独立欢迎提示等可能仍显示英文。

## 切换地图后检查汉化

在太空钻台打开 Mod Hub，确认显示中文，进洞或返回钻台后（无论菜单是保持打开还是关闭重开），两处都应能正常汉化，并按 **I** 恢复原文或切回中文，全程无需重启游戏。

v0.30 同时支持 `LoadMap` 前后钩子与《深岩银河》太空站 ↔ 任务的无缝切换（Seamless Travel，游戏不会触发 `LoadMap`）：在隐藏稳态下通过轻量读取 `GameInstance` 监测世界变化（`world watch: active` / `world changed`），切图后暂停扫描并冷却约 1.8 秒（只收到 `LoadMap` 开始通知时最多等 30 秒），随后重新定位或收编新菜单。平时已知的 `ModHub_C` 菜单实例会每 250 毫秒轻量观察打开动作（打开即翻译），不再在同世界隐藏期间定期跑耗时的全局枚举。

如果切图后一直是英文或按键失效，请记下进洞、回钻台和按键的时间。在同一次启动的 `UE4SS.log` 里搜索 `[ModHubCN] world watch: active`、`[ModHubCN] world changed`、`[ModHubCN] LoadMap`、`root bound` 和 `translation:`。反馈时附上对应时段的日志和异常行，隐去个人及连接信息。详见[游戏内验收](CONTRIBUTING.md#游戏内验收)。

## 反馈与维护

游戏或模组更新后可能新增未收录的文本。欢迎提交 [Issue](https://github.com/Xman-st/ModHubCN/issues)，附页面截图、游戏与 MintCat 版本、相关的 `unknown:` 日志片段。脚本和译文有 AI 辅助，欢迎纠错。新增词条、打包、测试和提交 PR 的步骤见 [贡献指南](CONTRIBUTING.md)。

## 致谢

- 感谢 [@luguo-lg](https://github.com/luguo-lg) 提交的 PR #1：v0.30 的运行时引擎重构、官方简中词典校对、离线测试与构建脚本。
