# 把 ppt/ 下的 HTML 演示文稿接入 MkDocs 发布流程

## Context

- 站点由 `mkdocs.yml` 构建（`docs_dir: wiki`、`site_dir: site`、`use_directory_urls: false`），`hooks.py` 的 `on_files` 只把 `raw/` 下非 markdown 文件注册为 `File`（复制到 `site/raw/...`）；`.github/workflows/deploy.yml` 在 push 到 master 时执行 `mkdocs build --strict` 并部署 `site/` 到 GitHub Pages。
- `ppt/` 下的两个 deck 不在 `docs_dir` 内，既不会被构建，也没有页面链接它们。
- 目标：两个 deck 发布到 `site/ppt/<deck>/<deck>.html`，站内可从导航进入，deck 内的图片与文献链接在站点里可用；**源文件保持不变**，本地 file:// 打开仍然正确。

## 已核实的关键约束

- deck 内部链接按「自身在项目根下两层」编写：`ppt/ICCRN算法架构演进/ICCRN算法架构演进.html` 有 14 条 `../../raw/papers/...`（图片）与 7 条 `../../wiki/sources/<slug>.md`（参考文献）；`ppt/骨传导语音增强/骨传导语音增强.html` 没有任何 `../` 引用（图片在同目录 `images/`，文献是 `zotero://`）。
- 因此发布路径必须是 `site/ppt/<deck>/<deck>.html`（保持两层深度）：`../../raw/...` 自然落到 `site/raw/...`，**图片零改写**；只有 `../../wiki/<rel>.md` 需要改写成 `../../<rel>.html`（`docs_dir=wiki` + `use_directory_urls: false` ⇒ 页面发布在 `site/<rel>.html`）。
- `File.content_bytes` setter（MkDocs 1.6+）可把改写后的内容放进内存，`copy_file()` 对 bytes 走 `'wb'` 原样写出；用 str 会触发 Windows 文本模式换行转换。
- `fix_obsidian_escapes` 的 `RoamLinkReplacer` 对 `[[ppt/<deck>/<deck>.html|文本]]`：目标含 `/` 且 basename 带 `.` ⇒ 不追加 `.md`；`wiki/ppt/...` 不存在时回退为 `ppt/...`（非空，不打 warning）；根级页 `_to_page_relative` 直接返回 `ppt/...`，随后 MkDocs 在 `files` 中找到 hook 注册的 File 并产出百分号编码 href。

## 实施步骤

### 1. `hooks.py` — 注册 `ppt/` 并改写 deck 内的 wiki 链接
- `on_files` 改为遍历 `("raw", "ppt")` 两棵树，逻辑与现有 raw 分支同构（`SKIP_SUFFIXES`、`.resolve()`、`relative_to(project_root).as_posix()`、`File(path=..., src_dir=str(project_root), dest_dir=config["site_dir"], use_directory_urls=...)`），保证 `site/raw/...` 行为不变。
- 对 `ppt/` 下的 `.html`：读入 UTF-8，用正则只改属性值 `(href|src)="((../)+)wiki/<rel>.md"` → `((../)+)<rel>.html`（保留 `#fragment`、兼容单双引号、不动 `raw/` 与 `zotero://`），再用 `file.content_bytes = rewritten.encode("utf-8")` 注入内存；**源文件不落盘修改**。
- 目标页不存在时用 `logging.getLogger("mkdocs.hooks").info(...)` 记录，不用 warning（避免一个过期引用挡住整站 `--strict` 发布）。

### 2. `wiki/decks.md`（新建）— 站内入口页
- 表格列出两个 deck，链接写成 vault-absolute wikilink：`[[ppt/ICCRN算法架构演进/ICCRN算法架构演进.html|ICCRN 算法架构演进]]`、`[[ppt/骨传导语音增强/骨传导语音增强.html|骨传导语音增强算法演进]]`（表格内 `|` 写 `\|`）。
- 页面内说明放映方式（`F` 全屏、`Space`/`→` 前进、`←` 后退、`Esc` 退出）与配图来源。

### 3. `mkdocs.yml` — 导航
- nav 在 `Synthesis` 之后、`Log` 之前加 `- Decks: decks.md`；不改 `not_in_nav` / `exclude_docs`（根级 `decks.md` 不被现有通配命中）。

### 4. `wiki/index.md` — 新增 Decks 分类
- 在 `## Queries` 之后、`## Statistics` 之前插入 `## Decks` 段（列头 `| Page | Summary | Created |`，一行 `[[decks|Decks]]`）。
- **不改 Statistics 数字**：`check_statistics.py` 只统计 entities/concepts/sources/synthesis/queries 五个目录且排除 index.md，根级 `decks.md` 不计入，改数字反而会 MISMATCH。

### 5. `.agents/skills/wiki-lint/scripts/check_broken_links.py` — 识别 `ppt/` 前缀
- 在 `raw/` 分支之后加 `ppt/` 分支（按项目根实际文件存在性判断），否则 `[[ppt/...]]` 会落到 `wiki/ppt/....md` 判断并被报成 truly broken。

### 6. `schema/BUILD.md` — 记录新机制
- 补充：`ppt/` 与 `raw/` 同构暴露、为什么必须是两层深度、deck 内 wiki 链接的改写规则（只改属性值 / 用 bytes / 源文件不变）、中文路径的百分号编码、deck 不进 nav 与搜索索引、`exclude_docs` 对 `ppt/**` 无效。

### 7. `wiki/log.md` — 追加一条 infra 记录
- `## [2026-12-13] infra | Publish ppt/ HTML decks through MkDocs`，列出变更与新增/更新页面。

## 验证

1. `uv run mkdocs build --strict` 退出 0、无 WARNING（`... 2>&1 | Select-String "WARNING|ERROR|Aborted"` 无输出）。
2. 产物：`site/ppt/ICCRN算法架构演进/ICCRN算法架构演进.html`、`site/ppt/骨传导语音增强/骨传导语音增强.html` 存在；`site/ppt/骨传导语音增强/images/` 15 个文件；`site/raw/papers/liu-2023-iccrn/figures/d3f5dc25….jpg` 仍在（raw 回归防线）。
3. 链接改写：产物 ICCRN deck 中 `../../wiki/` 出现 0 次、`../../sources/*.html` 7 次、`../../raw/papers/` 仍 14 次；骨传导 deck 的 14 条 `zotero://` 原样保留。
4. `uv run python -m http.server 8000 --directory site` 后从 `/decks.html` 点进 deck，点图注编号与文献链接，确认跳到 `/sources/<slug>.html` 且返回 200；14+15 张图全部加载（同时验证中文路径百分号编码可用）。
5. 源文件未改动：`git status --porcelain ppt/` 为空。
6. lint 回归：`check_statistics.py`、`check_index_drift.py`、`check_broken_links.py`（无新增 truly broken）、`check_orphans.py`。

## 不做的事

- 不执行 git commit / push；`deploy.yml` 在 push 到 master 后自动构建并部署到 GitHub Pages，需要真正发布时再单独确认。

## 风险

- hook 与 `wiki/decks.md` 必须同时落地：只加页面不加 hook 时，`decks.md` 里指向 `ppt/...` 的链接会触发 `validation.links.not_found`（默认 warn）⇒ `--strict` 直接失败。
- deck 是静态文件，不进 nav 之外的搜索索引与 sitemap，可发现性完全依赖 `wiki/decks.md`。
- 将来若在 `mkdocs.yml` 加 `exclude_docs: ppt/**` 会静默不发布 deck（`set_exclusions` 在 `on_files` 之后重算 inclusion），已写入 BUILD.md 提醒。
