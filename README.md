# ModHubCN — 深岩银河 Mod Hub 汉化（运行时版）

> 项目地址：https://github.com/Xman-st/ModHubCN
> 下载：https://github.com/Xman-st/ModHubCN/releases/latest
> 当前版本：v0.23


基于 Mintcat 内置的 UE4SSL（UE4SS-Lite + QuickJS）运行，不修改游戏 pak、不改 `_Mods.pak`。
通过定时扫描 Mod Hub 的控件树，把英文界面文本替换成中文，并把字体换成游戏自带含中文字形的 `Carbon`。

## 文件

| 文件 | 用途 |
| --- | --- |
| `mod/ModHubCN/js/main.js` | 汉化脚本本体（v0.19） |
| `ModHubCN.zip` | 给 Mintcat “导入本地 mod” 用的压缩包（内含 `js/main.js`） |
| `install_modhubcn.bat` | 手动安装/恢复脚本，复制到游戏的 `ue4ss/mods/ModHubCN` |

## 安装

### 方式一：Mintcat 导入（推荐，重装 UE4SS 后仍保留）

1. 打开 Mintcat → 添加/导入本地 mod；
2. 选择 `ModHubCN.zip`；
3. 重启游戏。

### 方式二：手动复制

```bat
install_modhubcn.bat
```

或者直接把 `mod/ModHubCN` 整个目录复制到：

```
<游戏目录>\FSD\Binaries\Win64\ue4ss\mods\ModHubCN
```

> 注意：Mintcat 点“保留更改 / 应用更改”时会重装 UE4SS，把 `ue4ss\mods` 下手工放入的目录清掉。
> 每次在 Mintcat 里应用更改后，需要重新导入 zip 或运行 `install_modhubcn.bat`。

## 已覆盖范围

- Mod Hub 本体：页签（主页/玩法/性能/按键绑定/日志）、设置、通知、视觉、支持、按钮、说明文字；
- 各 mod 设置页：伤害统计、倒地统计、装备预设、连杀提示、实时任务统计、光束信标、玩家名牌、快速换弹、
  精炼管道优化、状态效果持续时间、武器热量准心、综合资源显示、大眼虫子、疾速者、配装检查器、
  更好的爆炸范围指示器、死亡标记、自定义队友轮廓（表头）等；
- 左侧 mod 名称列表（由 UI 层替换，不依赖“名称汉化”mod）；
- 字体自动换成游戏自带 `Carbon`（含 NotoSansSC 等中文字形）。

## 已知限制

- **自定义队友轮廓页的职业/单位名**（SCOUT/ENGINEER/BOSCO…）保留英文：该控件换了中文字体后渲染不出字形；
- 下拉框选项（如 `Neutral (Blue)`）不是 TextBlock，不在替换范围内；
- DRGLib 的 LOG / INPUTS 页（ENABLE VERBOSE LOGGING 等）暂未汉化，该页是 DRGLib 自己的独立窗口；
- 欢迎词 toast（WELCOME TO MODHUB!）是独立挂在屏幕上的控件，未处理；
- 游戏或 Mod Hub 更新后，新增文本需要补词典。

## 版本记录

- v0.9–v0.12：打通运行时替换链路（Construct hook 崩溃 → 定时扫描 + 队列分批）；
- v0.13：全量词典（各 mod 设置页）；
- v0.14–v0.15：全量词典 + 名称 + 更多设置页；
- v0.16–v0.17：字体字重修复、Title Case 词条、未命中文本采样；
- v0.18–v0.19：撤掉会缺字的职业名翻译、补 SEDI 剩余行名、加 GetText 回退。

## 参与维护

新增词条、找漏翻文本、测试与提 PR 的流程见 [CONTRIBUTING.md](CONTRIBUTING.md)。

改完 `mod/ModHubCN/js/main.js` 后双击 `pack.bat` 重新生成 `ModHubCN.zip` 即可。

## AI 声明

本项目的 JS 脚本与中文词条在 AI 辅助下完成：脚本逻辑由 AI 编写并在真实游戏中反复测试，翻译由 AI 生成初稿后人工校对。仍可能存在错译、漏译，欢迎通过 Issue / PR 指出。
