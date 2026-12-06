# 参与维护 / 新增词条

## 目录结构

```
mod/ModHubCN/js/main.js   # 汉化脚本本体，词典 DICT 在文件开头
ModHubCN.zip              # 给 Mintcat 导入的包（由 pack.ps1 生成）
pack.bat                  # 一键重新打包 zip
install_modhubcn.bat      # 手动安装到游戏（调试用）
```

## 新增/修改一条词条

打开 `mod/ModHubCN/js/main.js`，在 `var DICT = { ... };` 里按行加：

```js
"英文原文": "中文翻译",
```

注意：

- **必须精确匹配**：大小写、空格、标点都要和游戏里一致；
- 有些 UI 显示全大写，但 TextBlock 里的真实文本是 Title Case（例如 `Toggle Durations`、`Iron Will`），这样的词条要按 Title Case 写，必要时大小写两种都加一条；
- 不要出现重复键（后面的会覆盖前面的）；
- 不要翻译 mod 名以外的控件结构名（如 `PageContainer`、`StatText`）。

## 怎么找漏翻的文本

1. 在游戏里打开对应页面，截图；
2. 看 `ue4ss\UE4SS.log`，搜 `unknown:`，脚本会把没命中词典的英文文本逐条打出来：

```
[ModHubCN] unknown: Toggle Durations
```

3. 把 `unknown:` 后面那段原文加进 DICT 即可。

## 测试流程

1. 改完 `main.js`；
2. 双击 `pack.bat` 重新生成 `ModHubCN.zip`；
3. 在 Mintcat 里重新导入这个 zip（或运行 `install_modhubcn.bat`）；
4. 重启游戏，打开 Mod Hub 验证；
5. 确认没问题后把版本号加一（`log("v0.21 start ...")` 和文件头注释），更新 `CHANGELOG.md`。

## 哪些地方**不要**加翻译

以下控件换成中文字体后渲染不出字形，翻了会变成空白：

- 自定义队友轮廓页的职业/单位名：`SCOUT`、`ENGINEER`、`DRILLER`、`GUNNER`、`BOSCO`、`MOLLY`、`DORETTA`、`STEEVE`、`BET-C`、`RIVAL TECH DRONE`；
- 下拉框选项（如 `Neutral (Blue)`）：不是 TextBlock，替换不生效；
- DRGLib 的 `LOG` / `INPUTS` 页：独立窗口，不在遍历范围；
- 欢迎词 toast（`WELCOME TO MODHUB!`）：独立挂在屏幕上的控件。

## 提交 PR

1. Fork 本仓库；
2. 在 `main` 之外新建分支，例如 `dict/xx-page`；
3. 只改 `main.js` 的词典部分（以及必要时的 `CHANGELOG.md`）；
4. 提 PR，说明：改了哪些页面、截图、测试环境（游戏版本 / Mintcat 版本）。

## 版本约定

- `log("vX.Y start, dict=...")` 里的版本号必须和文件头注释一致；
- 纯词条补充升小版本（0.20 → 0.21）；
- 逻辑改动（遍历、字体、性能）升中版本并在 CHANGELOG 说明原因。
