# Hakimi Deuteranopia 主题设计哲学与工程规范

> **定位**：面向绿色盲（Deuteranopia）与高认知效率编码场景的跨平台语义化主题体系（覆盖 **VS Code**、**Zed**、**Obsidian** 与 **npm 语义 Token 包**）。  
> **核心原则**：单源纯语义 Token 驱动、以 VS Code 为跨端映射基准、OKLCH 空间明度分层、色彩 × 字形双重编码（Dual-Coding）、静态 Lint + 自动化数学校验闭环。

---

## 目录

1. [单源语义 Token 架构](#一单源语义-token-架构)
2. [工作区四层空间流体明度模型](#二工作区四层空间流体明度模型)
3. [VS Code Modern UI 连通标签页机制](#三vs-code-modern-ui-连通标签页机制)
4. [认知双重编码矩阵：色彩 × 字形](#四认知双重编码矩阵色彩--字形)
5. [绿色盲可访问性工程与量化标准](#五绿色盲可访问性工程与量化标准)
6. [跨端映射规范（VS Code / Zed / Obsidian）](#六跨端映射规范vs-code--zed--obsidian)
7. [终端 ANSI 16 色无障碍规范](#七终端-ansi-16-色无障碍规范)
8. [静态 Lint 强校验与自动化验证体系](#八静态-lint-强校验与自动化验证体系)

---

## 一、单源语义 Token 架构（GitHub Primer Primitives 规范）

项目采用 **GitHub Primer Primitives** 的正交语义命名范式（`Role × Property × Muted/Default/Emphasis`），彻底隔离“色彩原语定义”与“平台主题适配”。全部产物只允许从 [`src/tokens/index.mjs`](../src/tokens/index.mjs) 的 `getThemeTokens(mode)` 消费统一语义 Token：

```text
1. 原语与派生层 (src/tokens/primitives.mjs + derivation.mjs)
   └─ 编辑区锚点底色、绿色盲安全色板、中性灰阶、ANSI 16 色、OKLCH 派生算法
        │
        ▼
2. 语义 Token 层 (src/tokens/semanticTokens.mjs)
   ├─ 功能语义（Primer Functional Tokens，零重复别名）
   │   ├─ bgColor.*     4 层空间底色（inset / muted / default / elevated）+ 语义底色（*Muted / *Emphasis）
   │   ├─ fgColor.*     排版层级（default / emphasis / muted / subtle / onEmphasis）+ 语义角色前景（accent / info / success / attention / danger / severe）
   │   ├─ borderColor.* 边框层级（default / muted / emphasis / accentEmphasis / accentMuted / transparent）
   │   ├─ control.*     交互态与控件表面（bgHover / bgActive / bgSelected / bgDisabled / inputBg / focusBorder / accentBgHover / accentFgHover / infoFgHover / dropTargetBg）
   │   └─ shadow.*      浮层阴影（default）
   ├─ 领域语义（Editor & Code Domain Tokens）
   │   ├─ editor.*      光标、选区、行高亮、行号、缩进线、括号/读写/搜索高亮
   │   ├─ scrollbar.*   滑块三态（thumbBg / thumbHoverBg / thumbActiveBg）
   │   ├─ diff.*        增删文本/行高亮与冲突标记底色
   │   ├─ syntax.*      { fg, styles } 统一语法前景色与双重编码规则表
   │   └─ terminal.*    终端底色、前景色、非活动选区与 ANSI 16 色
   └─ 平台扩展元数据（不污染公开语义色板）
       └─ meta.*        { neutralScale (12 阶 OKLCH), collaboration (players/accents), formats (rgb/hsl) }
        │
        ▼
3. 薄适配器层 (src/vscode/, src/zed/, src/obsidian/, scripts/build.mjs → dist/*)
   └─ 仅负责将语义 Token 映射到各平台字段名，禁止硬编码颜色或私自造色
```

---

## 二、工作区四层空间流体明度模型

所有工作区背景均以主编辑区底色 `bgColor.default`（Dark `#263238` / Light `#ffead8`）为锚点，在 **OKLCH** 感知色彩空间内做平滑明度偏移，构建清晰的空间层级：

```text
+--------------------------------------------------------------+
|                  TitleBar (bgColor.inset)                    |
+--------------+-------------------------------+---------------+
|              |     Tab Bar (bgColor.inset)   |               |
|              +-------------------------------+               |
|   SideBar    |                               | AuxiliaryBar  |
|(bgColor.muted)|    Editor (bgColor.default)  |(bgColor.elevated)|
|              |                               |               |
|              +-------------------------------+               |
|              |  Bottom Panel (bgColor.elevated) |            |
+--------------+-------------------------------+---------------+
|                 StatusBar (bgColor.inset)                    |
+--------------------------------------------------------------+
```

| 空间层级 | Primer Token | Dark 偏移 / 色值 | Light 偏移 / 色值 | 承担角色 |
| :--- | :--- | :--- | :--- | :--- |
| **Zone 1: Chrome** | `bgColor.inset` | $\Delta L = -0.030$ (`#1f2a30`) | $\Delta L = -0.035$ (`#f3decd`) | 顶栏（TitleBar）、底栏（StatusBar）、标签栏底槽（严格同色） |
| **Zone 2: SideBar** | `bgColor.muted` | $\Delta L = -0.015$ (`#222e34`) | $\Delta L = -0.018$ (`#f9e4d2`) | 主侧边栏 / 文件树 / 大纲导航 |
| **Zone 3: Panel** | `bgColor.elevated` | $\Delta L = +0.015$ (`#2a363c`) | $\Delta L = +0.018$ (`#fff0de`) | 底部终端/输出面板、右侧辅助栏、浮层与代码块底色 |
| **Zone 4: Editor** | `bgColor.default` | 锚点 (`#263238`) | 锚点 (`#ffead8`) | 主编辑画布与活动连通标签页 |

---

## 三、VS Code Modern UI 连通标签页机制

VS Code Modern UI 的连通标签页通过活动标签与标签栏底槽之间的明度差渲染内凹肩部曲线（`.tab-connected-edge`）。为避免视觉断层，主题强制遵循以下四条约束（并同步落实到 Zed 与 Obsidian）：

| 视觉陷阱 | 错误做法 | 规范解法（对齐官方 2026-light / 2026-dark） |
| :--- | :--- | :--- |
| **泥浆带陷阱** | `connectedTabsBackground` 误用边框色 | 与 `tabsBackground` 统一使用 `bgColor.inset` |
| **零对比融化** | 标签栏底槽与编辑器同为 `bgColor.default` | 标签栏使用 `bgColor.inset`，仅活动标签使用 `bgColor.default` |
| **横向刀割线** | 活动标签底边框使用分界线颜色 | `tab.activeBorder` 与 `tab.unfocusedActiveBorder` 显式对齐 `bgColor.default`，精准盖住活动标签下方的 `editorGroupHeader.tabsBorder` 实现无缝连通 |
| **肩部与分割线协调** | 边框过强形成双重包围盒或完全失去边界 | `tab.border` 与 `editorGroupHeader.tabsBorder` 使用柔和分界线 `borderColor.default`（承接 Modern UI 连通标签细肩部描边）；Obsidian 仍保持 `--tab-outline-color: transparent` |

---

## 四、认知双重编码矩阵：色彩 × 字形

单一色相通道在色觉障碍或强环境光下容易失效。Hakimi 在 `tokens.syntax.styles` 中统一定义四级 **色彩 × 字形双重编码（Color × Font Style Dual-Coding）**，三端共享同一规则：

| 字形层级 | 认知职责 | 覆盖要素 |
| :--- | :--- | :--- |
| **粗斜体 (Bold Italic)** | 核心权威与规范文档 | 语言标准库内置（`*.defaultLibrary` / `*.builtin`）、继承基类、正式文档注释（`comment.documentation` / `comment.doc`）、异步控制关键字（`keyword.coroutine`） |
| **粗体 (Bold)** | 骨架、声明与不可变性 | 流程关键字与修饰符（`keyword` / `storage`）、实体类型（`class` / `struct` / `enum` / `constructor`）、声明站点（`*.declaration` / `*.definition`）、宏（`macro`）、常量与只读成员（`constant` / `boolean` / `*.readonly`）、HTML/JSX 标签（`tag`）、Markdown 标题与加粗、语法错误 |
| **斜体 (Italic)** | 抽象契约与元信息 | 抽象接口（`interface`）、泛型形参（`typeParameter`）、命名空间/模块/生命周期、函数形参（`parameter`）、上下文关键字（`this` / `self` / `super`）、装饰器与属性注解（`decorator` / `attribute`）、普通注释（`comment`）、Markdown 斜体 |
| **常规 (Regular)** | 运行时消费与基础数据 | 普通函数/方法调用、局部变量、对象/结构体字段（`property`）、基础字面量（`string` / `number` / `regex`）、运算操作符（`operator`）、标点符号（`punctuation`） |

---

## 五、绿色盲可访问性工程与量化标准

绿色盲（Deuteranopia）缺失 M 视锥细胞导致红-绿通道坍缩。Hakimi 构建正交的 **蓝 - 琥珀金 - 紫红 - 青 - 鸭翅绿 - 暖橙** 鉴别轴，并在键/值上严格分流：

| 语法 / 语义角色 | Token | Dark | Light | 视觉职责 |
| :--- | :--- | :--- | :--- | :--- |
| 关键字 / 标签 | `syntax.fg.keyword` / `syntax.fg.tag` | `#e878cf` | `#6f1f65` | 紫红，流程骨架 |
| 函数 / 强调 | `syntax.fg.function` / `fgColor.accent` | `#7ab2ff` | `#336fd6` | 纯蓝，高敏感动作与交互锚点 |
| 类型 / 警示 | `syntax.fg.type` / `fgColor.attention` | `#e1be6a` | `#684100` | 琥珀金，冷暖互补 |
| 对象属性 / 成功 | `syntax.fg.property` / `fgColor.success` | `#50c0b6` | `#00747a` | 鸭翅绿/深青，与变量及字面量彻底解耦 |
| 字符串 / 信息 | `syntax.fg.string` / `fgColor.info` | `#80dcff` | `#005b9f` | 亮青 / 深湖蓝 |
| 数值 / 严重冲突 | `syntax.fg.number` / `fgColor.severe` | `#ff9536` | `#7a3f00` | 暖橙（Git 冲突独立归属 `fgColor.severe`） |
| 变量 / 操作符 | `syntax.fg.variable` / `syntax.fg.operator` | `#e0e0e0` | `#45494c` | 高对比中性正文，与静默标点动静分流 |
| 注释 / 标点 | `syntax.fg.comment` / `syntax.fg.punctuation` | `#99a0a8` | `#6f706f` | 静默灰阶 |
| 错误 / 危险 | `syntax.fg.error` / `fgColor.danger` | `#ff8585` | `#8a1f1f` | 警示红（配合粗体与波浪线双重编码） |

### 自动化数学验收红线（[`scripts/verify-tokens.mjs`](../scripts/verify-tokens.mjs)）

1. **APCA 感知对比度**（相对 `bgColor.default`）：
   - 正文前景色 `fgColor.default`：$|L_c| \ge 60$（当前实测 Dark `82.7` / Light `80.5`）。
   - 所有非注释语法色：$|L_c| \ge 45$。
2. **Brettel 绿色盲模拟色差**：
   - 8 组关键相邻语法色对经绿色盲模拟后，均须满足 $\Delta E_{\text{OK}} \ge 0.04$（当前实测 `0.081 ~ 0.299`）。

---

## 六、跨端映射规范（VS Code / Zed / Obsidian）

以 **VS Code** 为跨端基准，确保用户在三端切换时获得一致的视觉心智：

### 6.1 VS Code（基准端）
- **源码级 Root-Only 回退树 Schema 与上游契约锁文件**：[`src/vscode/workbenchSchema.mjs`](../src/vscode/workbenchSchema.mjs) 直接基于 `microsoft/vscode` 源码中 `registerColor(...)` 的真实回退 DAG（锁定在 [`src/vscode/vscode-registry.lock.json`](../src/vscode/vscode-registry.lock.json)，覆盖 780 条官方注册色）精简为 **213 个槽位**（**182 个硬编码根节点 `root`** + **31 个最小显式断链覆盖 `override`**，包含源码红绿扫描补齐的 `gitDecoration.renamedResourceForeground`、`chat.linesAdded/RemovedForeground`、`debugIcon.*`、`debugTokenExpression.*`、`editorBracketHighlight.foreground1..3`、`terminalCommandDecoration.*`，并彻底清除旧版遗留的 7 个不存在的 `auxiliaryBar.*` 幽灵键）。所有纯派生子键刻意留空并受 `VSCODE_OMITTED_DERIVED_KEYS` 反向守护，完全交由 VS Code 原生回退链自动级联。架构严格遵循三项 Hakimi 低疲劳映射红线：
  1. **强调色稀缺原则**：`bgColor.accentEmphasis` 仅用于主按钮与徽章根节点；`list.activeSelectionBackground` 采用柔和 `control.bgActive`、`list.highlightForeground` 采用 `fgColor.accent`，并沿回退链自动统一驱动文件树、命令面板、菜单与补全弹窗；
  2. **无蓝框噪声原则**：仅在根节点显式断开 `list.focusOutline → focusBorder`（设为 `borderColor.transparent`），文本输入框焦点根 `focusBorder` 采用温润 `control.focusBorder`，单边细指示线保留 `borderColor.accentEmphasis`；
  3. **明暗不对称控件表面**：`input.background` / `commandCenter.activeBackground` 绑定至 `control.inputBg`（暗色略凹于浮层，浅色净亮于浮层），消除浅色输入框发暗凹陷。
  [`src/vscode/workbenchColors.mjs`](../src/vscode/workbenchColors.mjs) 直接编译该 Schema，并输出 `"$schema": "vscode://schemas/color-theme"`。
- **双层语法高亮**：[`src/vscode/syntaxHighlighting.mjs`](../src/vscode/syntaxHighlighting.mjs) 消费 `tokens.syntax.styles`，覆盖全部 **23 种 LSP 官方标准 Token Types**、**官方 Token Modifiers**（`declaration`, `definition`, `readonly`, `abstract`, `async`, `documentation`, `defaultLibrary`, `deprecated`）以及 **10 大 TextMate 根作用域**。

### 6.2 Zed Editor
- **源码级 Root-Only 回退树 Schema 与上游契约锁文件**：[`src/zed/workbenchSchema.mjs`](../src/zed/workbenchSchema.mjs) 直接基于 `zed-industries/zed` Rust 源码中 `ThemeColors` / `StatusColors` 的真实默认值与回退链（锁定在 [`src/zed/zed-registry.lock.json`](../src/zed/zed-registry.lock.json)，通过 `npm run sync:zed-registry` 同步，覆盖全部 189 条官方字段：154 `root` + 32 `derived` + 3 `deprecated`）构建为 **165 个槽位**（**154 个硬编码根节点 `root`** + **11 个最小显式断链覆盖 `override`**）：
  - **零默认红/绿泄漏与幽灵键清零**：补齐无回退链的 `version_control.word_added` / `version_control.word_deleted`、`drop_target.border`、`editor.hover_line_number` 与 `editor.highlighted_line.background`，彻底移除不存在的幽灵键 `vim.mode.text`；
  - **纯派生子键反向守护**：`minimap.thumb.*`、`pane_group.border`、`panel.overlay_*`、`element.selection_background`、`editor.code_lens.foreground`、`editor.diff_hunk.*`、`version_control.{added,deleted,modified,ignored}`、`vim.yank.background`、`vim.helix_jump_label.foreground` 等 21 项派生子键刻意留空并受 `ZED_OMITTED_DERIVED_KEYS` 守护，交由 Zed 原生级联；
  - **跨端一致性与无蓝框对齐**：`players[0]` 严格绑定 `tokens.editor.cursor` / `selectionBg`；`border.focused` / `border.selected` 使用温润 `control.focusBorder`；`version_control.conflict` / `renamed` 显式断链对齐 VS Code；Vim/Helix Visual 徽章改用纯 UI 语义 Token `bgColor.severeEmphasis`（暗色 APCA $\text{Lc} \ge 59$）。
  [`src/zed/workbenchColors.mjs`](../src/zed/workbenchColors.mjs) 直接编译该 Schema。
- **Tree-sitter 语法**：[`src/zed/syntax.mjs`](../src/zed/syntax.mjs) 100% 覆盖 Zed 官方规范全部 **43 项标准 Captures** 及常用子捕获回退项，并消费同一套 `tokens.syntax.styles`（含 `keyword.operator` 常规、`tag` 粗体、`emphasis` / `emphasis.strong` 与 VS Code Markdown 同步）。
- **扩展发布产物**：[`zed/extension.toml`](../zed/extension.toml) 与 [`zed/themes/hakimi-deuteranopia.json`](../zed/themes/hakimi-deuteranopia.json)（Schema `v0.2.0.json`）保持标准 Zed 扩展目录结构。

### 6.3 Obsidian
- **官方 CSS Variables 架构**：[`src/obsidian/foundations.mjs`](../src/obsidian/foundations.mjs)、[`chrome.mjs`](../src/obsidian/chrome.mjs)、[`components.mjs`](../src/obsidian/components.mjs)、[`syntax.mjs`](../src/obsidian/syntax.mjs) 全部基于官方语义变量与低特异性规则，不使用 `!important`。
- **关键对齐点**：
  - 12 阶 `--color-base-00` ~ `--color-base-100` 由 `tokens.meta.neutralScale` 在 OKLCH 空间单调派生；
  - `--caret-color`、`--text-selection`、`--scrollbar-thumb-bg`、`--scrollbar-active-thumb-bg`、`--code-*` 全部与 VS Code 语义 Token 对齐；
  - Callout 全系列变量输出 RGB 通道引用（`var(--color-*-rgb)`）以原生适配 `rgba(var(--callout-color), ...)`；
  - CodeMirror 6（`.cm-s-obsidian`）与 Prism（`.token.*`）同步实现双重编码（关键字/标签/错误粗体、注释斜体、属性鸭翅绿）。

---

## 七、终端 ANSI 16 色无障碍规范

ANSI 16 色定义于 [`src/tokens/primitives.mjs`](../src/tokens/primitives.mjs) 的 `TERMINAL_ANSI_PALETTES`（共享槽位直接引用 `CHROMATIC_PALETTES` / `NEUTRAL_PALETTES`，杜绝双份维护），并通过 `tokens.terminal` 统一输出至 VS Code 与 Zed：

1. **浅色模式语义反转**：`white`（7）与 `brightWhite`（15）映射为高对比深色文字（`textDefault` / `textHighContrast`），`black`（0）映射为深黑，`brightBlack`（8）映射为 `textMuted`，避免浅底隐形。
2. **绿色盲安全 Green / Red 分离**：Green 槽位使用高蓝分量的 Teal（Dark `#50c0b6` / Light `#00747a`），与 Red 在绿色盲视野下清晰可辨。
3. **浅色 Yellow 专项区分**：Normal Yellow `#8f6300` 与 Bright Yellow `#4a2800` 在绿色盲模拟下保持 $\Delta E_{\text{OK}} = 0.224$；暗色 Bright Yellow 归位为 Hakimi 招牌暖橙 `#ff9536`。
4. **Normal / Bright 梯度保证**：全部 8 组常规色与高亮色均强制满足 $\Delta E_{\text{OK}} \ge 0.04$，且 Yellow 对在绿色盲模拟下满足 $\Delta E_{\text{OK}} \ge 0.05$。

---

## 八、静态 Lint 强校验与自动化验证体系

通过 **开发期静态 Lint + 构建后契约测试** 两道防线确保语义 Token 架构不会退化：

```bash
npm run check
```

### 1. Biome 2.5 静态强校验（[`biome.json`](../biome.json) + [`lint/enforce-semantic-tokens.grit`](../lint/enforce-semantic-tokens.grit)）
针对 `src/vscode/**/*.mjs`、`src/zed/**/*.mjs`、`src/obsidian/**/*.mjs` 强制执行：
- **`style/noRestrictedImports`**：禁止适配器直接导入 `../colors.mjs`、`../tokens/primitives.mjs`、`../tokens/derivation.mjs`、`../palette.json`、`../syntaxPalette.mjs`。
- **GritQL 插件规则**：禁止字符串与模板字符串中出现硬编码十六进制色值（`#...`）、硬编码 `rgb/rgba/hsl/oklch(...)` 数值颜色（允许 `rgba(var(--color-*-rgb), ...)`）及任何遗留 Catppuccin 词根。

### 2. 自动化构建与跨端契约验证（[`scripts/test.mjs`](../scripts/test.mjs) + [`scripts/verify-tokens.mjs`](../scripts/verify-tokens.mjs)）
1. **产物完整性与 `dist/*` 校验**：验证 `dist/index.js`、`dist/palette.json`、CSS/SCSS/Less（`--hakimi-*`）与 `src/tokens/` 完全一致。
2. **三端 4-Zone 空间与连通标签断言**：校验 VS Code、Zed、Obsidian 的顶底同色、侧边栏/面板分离及活动标签连通。
3. **跨端一致性断言（Cross-Platform Parity）**：以 VS Code 为基准，逐项断言 Zed、Obsidian 与 `dist/palette.json` 的背景、光标、选区、行号、搜索高亮、缩进线、滚动条、ANSI 16 色与核心语法色/字形完全一致。
4. **全量零 Catppuccin 泄漏扫描**：覆盖 VS Code、Zed、Obsidian 及全部 `dist/*` 产物。
5. **Zed 43 项官方 Captures 覆盖断言**。
6. **VS Code Root-Only Schema 完整性、回退反向守护、APCA 与低疲劳红线审计**：校验 213 个槽位（182 根 + 31 覆盖）零漂移、30 项派生/幽灵键保持缺席、63 组根节点 APCA 对比度、交互态透明度单调性及 `control.inputBg` 明暗 OKLCH 亮度约束。
7. **上游 VS Code 注册表锁文件 4 重离线契约与回退图仿真**：基于 [`src/vscode/vscode-registry.lock.json`](../src/vscode/vscode-registry.lock.json)（通过 `npm run sync:vscode-registry` 按需同步上游 `microsoft/vscode`）离线断言：零幽灵/废弃键、根节点纯度、全量 780 条注册色零绿色盲红/绿盲区、27 项省略派生子键 DAG 级联解析与 10 组派生 `(fg, bg)` APCA 达标。
8. **上游 Zed 注册表锁文件与 Root-Only Schema 离线契约审计**：基于 [`src/zed/zed-registry.lock.json`](../src/zed/zed-registry.lock.json)（通过 `npm run sync:zed-registry` 按需同步上游 `zed-industries/zed`）离线断言：165 个槽位（154 `root` + 11 `override`）与产物 1:1 一致、零幽灵/废弃键（守住 `vim.mode.text` 不回流）、全量 189 项官方字段零绿色盲红/绿盲区、21 项省略派生子键回退级联解析与 13 组 Zed UI / Vim / CodeLens APCA 对比度达标。
9. **语法 APCA、绿色盲 $\Delta E_{\text{OK}}$ 与终端 ANSI 16 色差数学验算**。
