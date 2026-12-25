# Build Verification (MkDocs)

The wiki is published via MkDocs Material. The canonical correctness check is:

```powershell
uv run mkdocs build --strict
```

`--strict` causes the build to fail on **any** WARNING. This is intended as a *sanity check* — page-creation conventions in [AGENTS.md → Link Conventions](AGENTS.md) are designed so the build should always pass on the first try. If a WARNING is produced, the offending page violated a convention and should be fixed in place rather than worked around at build time.

## Build mechanics

- **`docs_dir: wiki`** — only the `wiki/` tree is treated as documentation source.
- **Vault root vs. docs root**: The Obsidian vault root is the **project root** (the directory containing `.obsidian/`), but MkDocs' `docs_dir` is the *child* `wiki/` directory. This asymmetry is the root cause of most link-resolution issues. The link conventions paper over the asymmetry by mandating vault-absolute paths everywhere.
- **`raw/` exposed virtually**: `raw/**/*.md` is excluded from the build (see `mkdocs.yml`). The non-markdown contents of `raw/` (figures, images, data) are exposed to MkDocs by [`hooks.py`](../hooks.py)'s `on_files` hook, which registers each file as a `File` whose served URL is `raw/<relative path>`. MkDocs copies those files straight into `site/raw/...` during the build. There is **no symlink, junction, or filesystem mutation** — interrupted builds never leave the working tree dirty.
- **Wikilink resolution**: The custom MkDocs plugin [`fix_obsidian_escapes`](../plugins/fix_obsidian_escapes.py) implements two `on_page_markdown` resolvers:
  - `RoamLinkReplacer` rewrites `[[entities/foo|Foo]]` into a page-relative markdown link `[Foo](../entities/foo.md)`.
  - `EmbedRoamLinkReplacer` rewrites `![[raw/papers/foo/figures/x.jpg|alt]]` into a page-relative markdown image `![alt](../raw/papers/foo/figures/x.jpg)`.
  - Both resolvers treat the wikilink target as **vault-absolute** (relative to project root), strip the `wiki/` prefix when present, and compute `../` segments to convert to a page-relative URL.

This double layer (virtual files + wikilink resolver) is what lets a single text form — `![[raw/.../x.jpg]]` or `[[concepts/foo]]` — render correctly in both Obsidian (which interprets it natively as vault-absolute) and the published MkDocs site.

## Publishing the decks

- **`wiki/decks/` holds sources, not build output**: Slidev Markdown files (`wiki/decks/<deck>.md`) and local source images (`wiki/decks/images/`). Deck Markdown files are excluded from MkDocs (`exclude_docs: decks/*.md`, except `decks/index.md`).
- **Compilation output lives in `build/decks/`**: `scripts/build-slidev.mjs` (run by `bun run decks:build` or by `hooks.py`'s `on_startup` for `mkdocs build`, `serve`, and `gh-deploy`) prepares an isolated Slidev workspace under `.slidev/<deck>/` and exports a standalone HTML file to `build/decks/<deck>.html`. Both `.slidev/` and `build/` are gitignored; no HTML is stored under `wiki/decks/`. Local `build/decks/<deck>.html` keeps the two-level depth its `../../raw/...` and `../../wiki/...` links expect.
- **One shared dependency tree**: Bun installs dependencies once at the repo root (`bun install --frozen-lockfile`); each `.slidev/<deck>/` workspace reuses the root `node_modules` by Node/Bun resolution, and the theme is copied once to `.slidev/node_modules/@llm-wiki/slidev-theme`. `prepareDeck()` bootstraps the root install if missing and deletes leftover per-deck install artifacts from older checkouts. `bun.lock` is the only JS lockfile.
- **Virtual site files**: `hooks.py`'s `on_files` registers every compiled `build/decks/<deck>.html` (whose source `.md` still exists) as a generated `File` at `decks/<deck>.html`, so MkDocs publishes it to `site/decks/<deck>.html`. The site file sits only one level below the site root, so the hook rewrites link attributes and compiled component prop strings in memory: the `(../)*` prefix becomes the site depth, and `wiki/<rel>.md` becomes `<rel>.html` (`docs_dir` is `wiki/` and `use_directory_urls: false` publishes pages as `site/<rel>.html`). Only `href=` / `src=` values and string-encoded wiki Markdown links are touched — fragments are preserved and `zotero://` links are left alone. Exported images are already data URIs.
- **Source files are never modified**: the rewrite is injected into the generated `File` content as bytes, not str — `copy_file()` writes str in text mode, which would turn `\n` into `\r\n` on Windows. Unresolved targets are logged at WARNING, so a dead deck link fails a `--strict` publish.
- **Chinese paths**: the generated `href` is percent-encoded, while the target file on disk keeps its original UTF-8 name.
- **Decks are not validated by MkDocs**: generated HTML files stay out of the nav, search index, and sitemap, though links from `wiki/decks/index.md` resolve against the virtual files.
- **`exclude_docs` does not hide generated decks**: exclude rules apply to `docs_dir`; the deck HTML comes from `build/decks/` through `on_files`.
- **Discovery**: `wiki/decks/index.md` (the `Decks` nav entry) is the only in-site entry point.
- **Previews**: `bun run decks:dev -- wiki/decks/<deck>.md` serves the deck through Slidev; after `bun run decks:build`, open `build/decks/<deck>.html` directly via `file://`.

## Why these conventions exist

Three failure modes the conventions defend against:

- **`../` in wikilinks**: Obsidian's wikilinks are *names*, not paths. `[[../concepts/foo]]` is interpreted as a literal note name "../concepts/foo" and fails to resolve. Vault-absolute (`[[concepts/foo]]`) is the only form that works in Obsidian.
- **Markdown images with relative paths to `raw/`**: From `wiki/sources/foo.md`, the path `../raw/x.jpg` resolves to `<vault>/wiki/raw/x.jpg` in Obsidian (because Obsidian uses vault-relative resolution for markdown images), which does not exist — `raw/` is at `<vault>/raw/`. Embed wikilinks bypass this because Obsidian treats `![[raw/x.jpg]]` as vault-absolute.
- **Nonexistent targets**: Both `[[concepts/missing]]` and `[Foo](../concepts/missing.md)` produce strict-mode WARNINGs. Always verify the target exists before linking.

## Quick commands

Install locked toolchains in a fresh checkout:

```powershell
uv sync --locked                    # Python 3.14 from .python-version
bun install --frozen-lockfile       # JS/deck deps at the repo root
```

Run a full strict build:

```powershell
uv run mkdocs build --strict
```

`uv run --locked mkdocs build --strict` is the stricter automated form (CI, pre-commit, `build_check.py`): it fails instead of silently refreshing `uv.lock`.

Filter to only failing-level output:

```powershell
uv run mkdocs build --strict 2>&1 | Select-String -Pattern "WARNING|ERROR|Aborted"
```

Migrate legacy `[[../...]]` and `![alt](../raw/...)` to the current conventions:

```powershell
uv run python scripts/migrate_to_vault_absolute.py
```

A clean run ends with `INFO - Documentation built in N seconds` and exit code 0.
