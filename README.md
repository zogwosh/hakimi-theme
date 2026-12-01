# Hakimi Deuteranopia Safe

> 面向绿色盲（Deuteranopia）与高认知效率编码场景的统一语义化配色体系。支持 **VS Code**、**Zed**、**Obsidian** 以及标准 **JS / TS / JSON / CSS / SCSS / Less** 语义 Token 包。

📖 完整设计原理、色彩数学标准与各端映射细则请见 [docs/DESIGN_SPECIFICATION.md](docs/DESIGN_SPECIFICATION.md)。

---

## 核心架构

项目采用**单源语义 Token 驱动（Single Source of Truth）**架构，以 **VS Code** 为跨端视觉与语法基准：

```text
Token Design (src/tokens/primitives.mjs + derivation.mjs)
        │
        ▼
统一语义化 Token (src/tokens/semanticTokens.mjs + index.mjs)
        │
        ├──▶ VS Code    (vscode/themes/*.json)
        ├──▶ Zed        (zed/themes/hakimi-deuteranopia.json)
        ├──▶ Obsidian   (obsidian/theme.css)
        └──▶ npm / Web  (dist/index.js, palette.json, *.css / *.scss / *.less)
```

### 关键特性

- **GitHub Primer Primitives 风格语义 Token + 静态强校验**：按正交的功能语义（`bgColor.*`、`fgColor.*`、`borderColor.*`、`control.*`、`shadow.*`）与编辑器领域语义（`editor.*`、`scrollbar.*`、`diff.*`、`syntax.{fg,styles}`、`terminal.*`）组织，彻底消除重复别名与组件名泄漏；通过 **Biome 2.5**（`noRestrictedImports` + 自定义 GritQL 插件 `lint/enforce-semantic-tokens.grit`）静态禁止硬编码颜色、私自造色与旧调色板泄漏。
- **工作区四层空间流体明度模型**：基于编辑区锚点底色（Dark `#263238` / Light `#ffead8`）在 **OKLCH** 空间派生 4 个视觉层级：`bgColor.inset`（顶栏/底栏/标签栏）、`bgColor.muted`（主侧边栏）、`bgColor.elevated`（辅助栏与终端面板）、`bgColor.default`（编辑区与连通活动标签页）。
- **绿色盲（Deuteranopia）正交色轴**：彻底摒弃红-绿对立，采用 **蓝 / 琥珀金 / 紫红 / 青 / 鸭翅绿 / 暖橙** 鉴别通道，全量通过 **APCA** 对比度（正文 $L_c \ge 60$，语法 $L_c \ge 45$）与 **Brettel 绿色盲模拟色差**（$\Delta E_{\text{OK}}$）自动化验证。
- **色彩 × 字形双重编码（Dual-Coding）**：在 VS Code（LSP Semantic Tokens + TextMate）、Zed（Tree-sitter 43 项官方 Captures）与 Obsidian（CodeMirror 6 / Prism）间共享统一的 `syntax.styles` 规则表——粗体表骨架/声明/常量、斜体表抽象契约/形参/注释、粗斜体表标准库内置与文档注释、常规表运行时消费。
- **跨端一致性保证**：`scripts/verify-tokens.mjs` 自动断言 VS Code、Zed、Obsidian 与 `dist/*` 在四层背景、光标、选区、行号、搜索高亮、缩进线、滚动条、终端 ANSI 16 色与核心语法样式上完全一致。

---

## 安装与使用

### VS Code
1. 运行 `npm run package:vscode` 生成 `artifacts/hakimi-deutan-theme-<version>.vsix`；
2. 在 VS Code 扩展面板点击 `...` → **“从 VSIX 安装...”** 并选择该文件；
3. 打开命令面板运行 `Preferences: Color Theme`，选择 **Hakimi Deuteranopia Dark** 或 **Hakimi Deuteranopia Light**。

### Zed Editor
- 可通过 Zed 扩展仓库安装，或本地执行一键安装脚本：
  ```sh
  npm run build && npm run install:zed
  ```

### Obsidian
- 将 `obsidian/` 目录放入库内 `.obsidian/themes/Hakimi Deuteranopia Safe/`，或在 Windows 下执行：
  ```sh
  npm run build && npm run install:obsidian
  ```

### npm / CSS / SCSS / Less
构建后可通过 `dist/` 引入 Primer 风格纯语义 Token（`--hakimi-*` / `$hakimi-*` / `@hakimi-*`）：
```css
@import "hakimi-deutan-theme/css";
/* 提供 --hakimi-bg-color-default, --hakimi-fg-color-default, --hakimi-fg-color-on-emphasis, --hakimi-syntax-keyword 等语义变量 */
```

---

## 项目结构

```text
src/
  tokens/                   唯一权威语义 Token 源（GitHub Primer Primitives 规范）
    primitives.mjs          编辑器锚点底色、中性灰阶、绿色盲安全色板与 ANSI 16 色
    derivation.mjs          OKLCH 四层工作区背景与 12 阶中性色梯派生
    semanticTokens.mjs      功能语义（bgColor/fgColor/borderColor/control/shadow）+ 领域语义（editor/scrollbar/diff/syntax/terminal）
    index.mjs               Token 入口、公开 Token 树与扁平化导出工具
  vscode/                   VS Code 主题适配器（跨端基准；源码级 Root-Only 回退树 213 槽位 Schema）
    workbenchSchema.mjs     基于 microsoft/vscode registerColor DAG 精简的 182 根节点 + 31 显式断链覆盖
    vscode-registry.lock.json  上游 microsoft/vscode 780 条注册色离线契约快照锁文件
    workbenchColors.mjs     Schema 驱动的纯声明式 Workbench 编译器
    syntaxHighlighting.mjs  LSP Semantic Tokens + TextMate 双重编码规则
  zed/                      Zed Editor 主题适配器（Tree-sitter Captures）
  obsidian/                 Obsidian 主题适配器（官方 CSS Variables）
  colors.mjs                色彩空间转换、APCA 对比度与 Brettel 绿色盲模拟
lint/
  enforce-semantic-tokens.grit  Biome 2.5 GritQL 插件（禁止硬编码颜色与遗留词根）
scripts/
  build.mjs                 统一构建器（dist/*, VS Code, Zed, Obsidian）
  test.mjs                  构建产物结构与元数据校验
  verify-tokens.mjs         跨端一致性、零泄漏、VS Code 锁文件 4 重契约与回退图仿真、APCA 与 ΔE_OK 断言
  sync-vscode-registry.mjs  从 microsoft/vscode 源码刷新 vscode-registry.lock.json 上游快照
  package-vscode.mjs        VSIX 打包脚本
  release-vscode.mjs        自动升版本、全量校验、构建 VSIX、提交并打 tag
  install-zed.mjs           Zed 本地安装脚本
  install-obsidian.mjs      Obsidian 本地安装脚本
docs/
  DESIGN_SPECIFICATION.md   设计规范与工程架构文档
```

---

## 开发指令

```sh
npm run build                 # 编译 dist/*、VS Code、Zed 与 Obsidian 全部产物
npm test                      # 执行构建 + 产物校验 + 跨端一致性、无障碍与锁文件契约断言
npm run lint                  # 运行 Biome 静态检查（含语义 Token 强校验规则）
npm run check                 # 完整质量流水线（build + verify + lint）
npm run fmt                   # Biome 代码格式化
npm run sync:vscode-registry  # 从 microsoft/vscode 刷新上游 registerColor 锁文件
npm run package:vscode        # 打包 VS Code VSIX 扩展至 artifacts/
npm run release:vscode:patch  # 自动升 patch 版本、校验打包 VSIX、提交并打 vX.Y.Z tag（支持 minor/major/X.Y.Z）
npm run package:npm           # 打包 npm 发布归档至 artifacts/
```

> **VS Code 自动发布（Trusted Publishing / OIDC）**：推送 `v*.*.*` tag 或在 GitHub Actions 运行 **Release VS Code Extension** 工作流，将自动创建 GitHub Release 并附带 `.vsix`，并通过 OIDC 免密钥（Trusted Publishing）直接发布至 VS Code Marketplace。

---

## License

[MIT](LICENSE)
