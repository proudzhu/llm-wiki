# Decks

> 所有 deck 以 Slidev 源文件 `wiki/decks/<deck>.md` 维护，编译为可双击放映的单文件 HTML `wiki/decks/<deck>.html`，并发布到 `site/decks/<deck>.html`。

| Deck | 内容 | 参考文献 |
|------|------|----------|
| [[decks/iccrn-architecture-evolution.html\|ICCRN 算法架构演进]] | IGCRN → ICCRN → ICSE → SICRN → ICCRN+ → 极端带宽扩展 → 回声消除，共 44 页 | 7 条，点击跳到对应 sources 页面 |
| [[decks/bone-conduction-speech-enhancement-evolution.html\|骨传导语音增强算法演进]] | 15 个骨导 / 气导融合模型的架构、损失与消融，共 46 页 | 15 条，点击跳到对应 sources 页面 |
| [[decks/monaural-speech-enhancement-evolution.html\|单通道语音增强模型演进]] | 17 个单通道语音增强模型的架构、输入输出、损失与消融，含 VBD / DNS 对比与选型指南，共 47 页 | 17 条，点击跳到对应 sources 页面 |
| [[decks/non-directional-multichannel-speech-enhancement.html\|无方向性多麦克风语音增强]] | 无 DOA / 目标方位先验的通用降噪：等权基线、GSVD、MWF/PMWF、在线噪声估计、神经掩码与 TinyGRU-MCWF；8 条方法线，共 26 页 | 8 条 + 1 篇综述，点击跳到对应 sources 页面 |

## 放映方式

直接双击 `wiki/decks/<deck>.html` 即可放映，无需启动服务器。点击全屏按钮或按 `F`，`Space` / `→` 前进，`←` 后退，`Esc` 退出。

## 说明

- 配图来自 `raw/papers/<slug>/figures/` 或 `wiki/decks/images/`。Slidev deck 导出时图片、脚本、样式和字体均内嵌到单文件 HTML。
- Slidev 导出时 `raw/` 与 `images/` 图片内嵌为 data URI；参考文献链接指向本地 `wiki/sources/<slug>.md`，发布到站点时改写为 `../sources/<slug>.html`；`zotero://` 链接原样保留，由浏览器交给桌面端 Zotero。
- deck 是静态文件，不进入站内搜索索引与 sitemap，本页是唯一入口。
- 先运行 `bun install --frozen-lockfile`（也可用 pnpm/npm）。`npm run decks:build` 通过 `slidev export --format html` 编译所有 Markdown deck，也可追加指定 `wiki/decks/<deck>.md`；`mkdocs build` 会经 `hooks.py` 自动编译。首次生成隔离工作区时自动安装依赖，后续复用。
- 编辑时运行 `npm run decks:dev -- wiki/decks/non-directional-multichannel-speech-enhancement.md --port 3030`，浏览器打开 `http://localhost:3030`。源 Markdown 与主题修改会热更新；转换器变更后重启命令。`mkdocs serve` 不再要求 Node/Bun，仅发布已提交的 deck HTML。
- 修改后运行 `npm run decks:check`，检查 `wiki/decks/` 与 `site/decks/`（先运行 `uv run mkdocs build --strict`）的溢出、图片、公式残留、编号高亮及 source 链接；`DECK_BROWSER` 可指定 Chromium 可执行文件。
- Markdown 以 `---` 分页，frontmatter 设置 `kicker` / `class`，`<!-- ... -->` 为演讲者备注。`WikiPanel`、`WikiFigure`、`WikiRef`、`WikiMath` 是共享卡片、图注、引用和公式组件。
- 新增 deck 可复制本页对应 `.md` 文件；`../../raw/...` 与 `images/...` 图片会作为 data URI 内嵌到单文件 HTML，`../../wiki/sources/<slug>.md` 引用在发布时转为 `../sources/<slug>.html`；离线打开时参考文献跳转到本地 wiki Markdown。
