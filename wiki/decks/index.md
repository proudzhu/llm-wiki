# Decks

> 所有 deck 以 Slidev 源文件 `wiki/decks/<deck>.md` 维护。构建输出到 `build/decks/<deck>.html`（本地预览产物，不提交），并发布到 `site/decks/<deck>.html`；`wiki/decks/` 下只保留 Markdown 源文件和 `images/`。

| Deck | 内容 | 参考文献 |
|------|------|----------|
| [[decks/iccrn-architecture-evolution.html\|ICCRN 算法架构演进]] | IGCRN → ICCRN → ICSE → SICRN → ICCRN+ → 极端带宽扩展 → 回声消除，共 44 页 | 7 条，点击跳到对应 sources 页面 |
| [[decks/bone-conduction-speech-enhancement-evolution.html\|骨传导语音增强算法演进]] | 16 个骨导 / 气导融合模型的架构、损失与消融，共 48 页 | 16 条，点击跳到对应 sources 页面 |
| [[decks/monaural-speech-enhancement-evolution.html\|单通道语音增强模型演进]] | 17 个单通道语音增强模型的架构、输入输出、损失与消融，含 VBD / DNS 对比与选型指南，共 47 页 | 17 条，点击跳到对应 sources 页面 |
| [[decks/non-directional-multichannel-speech-enhancement.html\|无方向性多麦克风语音增强]] | 无 DOA / 目标方位先验的通用降噪：等权基线、GSVD、MWF/PMWF、在线噪声估计、神经掩码与 TinyGRU-MCWF；8 条方法线，共 26 页 | 8 条 + 1 篇综述，点击跳到对应 sources 页面 |
| [[decks/neural-network-active-noise-control.html\|神经网络主动降噪]] | 14 个 NN ANC 模型按 5 种网络落点展开（选择 / 生成 / 参考 / 端到端 / 回放），含 FRM-SFANC 基线与 2023—2026 时间线，共 40 页 | 17 条，点击跳到对应 sources 页面 |

## 放映方式

构建后直接双击 `build/decks/<deck>.html`（或已发布站点中的 `site/decks/<deck>.html`）即可放映，无需启动服务器。点击全屏按钮或按 `F`，`Space` / `→` 前进，`←` 后退，`Esc` 退出。

## 说明

- 配图来自 `raw/papers/<slug>/figures/` 或 `wiki/decks/images/`。Slidev deck 导出时图片、脚本、样式和字体均内嵌到单文件 HTML。
- Slidev 导出时 `../../raw/...` 与 `images/...` 图片内嵌为 data URI；参考文献链接指向本地 `wiki/sources/<slug>.md`，发布到站点时由 `hooks.py` 改写为 `../sources/<slug>.html`；`zotero://` 链接原样保留，由浏览器交给桌面端 Zotero。
- deck 是静态文件，不进入站内搜索索引与 sitemap，本页是唯一入口。
- 统一使用 Bun（`bun.lock` 是唯一 lockfile）。`bun run decks:build` 通过 `slidev export --format html` 把全部或指定 Markdown deck 编译到 `build/decks/<deck>.html`（已 gitignore）；`uv run mkdocs build --strict` 会经 `hooks.py` 自动编译，并把改写链接后的 HTML 注册为站点页面发布到 `site/decks/<deck>.html`。依赖只在仓库根目录安装一次（`bun install --frozen-lockfile`），各 `.slidev/<deck>/` 工作区共享根 `node_modules`，主题共享自 `.slidev/node_modules/@llm-wiki/slidev-theme`；根目录缺少依赖时构建会自动执行 `bun install --frozen-lockfile`。`hooks.py` 与 `decks:build` / `decks:dev` 均使用 Bun；`bun run decks:check` 的探针用 `playwright-core` 驱动本机 Chrome/Edge（`scripts/browser.mjs`），需要 Bun 1.5+。PDF/PPTX 导出同样走 Slidev 的 Playwright 流程，需要 `playwright-chromium`；Bun 1.5+ 下可直接用 `bun` 运行，若未安装 Playwright Chromium 浏览器则加 `--executable-path` 指向本机 Chrome/Edge。
- 编辑时运行 `bun run decks:dev -- wiki/decks/non-directional-multichannel-speech-enhancement.md --port 3030`，浏览器打开 `http://localhost:3030`。源 Markdown 与主题修改会热更新；转换器变更后重启命令。`uv run mkdocs serve` 也会在启动时编译 deck。
- 修改后运行 `bun run decks:check`，检查 `build/decks/` 与 `site/decks/`（先运行 `uv run mkdocs build --strict`）的溢出、图片、公式残留、编号高亮及 source 链接；`DECK_BROWSER` 可指定 Chromium 可执行文件。
- Markdown 以 `---` 分页，frontmatter 设置 `kicker` / `class`，`<!-- ... -->` 为演讲者备注。`WikiPanel`、`WikiFigure`、`WikiRef`、`WikiMath` 是共享卡片、图注、引用和公式组件。
- 新增 deck 可复制本页对应 `.md` 文件；`../../raw/...` 与 `images/...` 图片会作为 data URI 内嵌到单文件 HTML，`../../wiki/sources/<slug>.md` 引用在发布时转为 `../sources/<slug>.html`；离线打开 `build/decks/` 时参考文献跳转到本地 wiki Markdown。
