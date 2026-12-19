"""MkDocs build hooks.

Exposes the sibling `raw/` tree (figures, images, data files) inside the MkDocs
virtual file system, and publishes the compiled Slidev decks from
`build/decks/` under `site/decks/`.

`raw/` files are registered as-is, so wiki pages can reference them with a
single `../raw/...` relative path under `--strict`.

`wiki/decks/` holds only Slidev Markdown sources and local source images.
`scripts/build-slidev.mjs` exports standalone HTML into `build/decks/` (a
gitignored build directory), two levels below the project root — the depth
their `../../raw/...` and `../../wiki/...` links assume when opened locally.
The hook registers each compiled deck as a virtual file at `decks/<deck>.html`
and rewrites link attributes in memory (never on disk) for the published site
layout, where the same file is only one level below the site root: the
`(../)*` prefix is replaced by the site depth, and `wiki/<rel>.md` becomes
`<rel>.html` because `docs_dir` is `wiki/`.

Implementation: no filesystem mutation occurs — there is no symlink or
junction, and no cleanup is required, so interrupted builds never leave the
repository in a dirty state.
"""

import logging
import os
import re
import shutil
import subprocess
from pathlib import Path, PurePosixPath

from mkdocs.structure.files import File


# Lives under the `mkdocs` logger tree. Missing source targets fail a
# `--strict` production build.
log = logging.getLogger("mkdocs.hooks")


def on_startup(*, command, dirty, **kwargs):
    """Export standalone Slidev HTML into build/decks/ for builds and previews."""
    if command not in {"build", "serve", "gh-deploy"}:
        return
    project_root = Path(__file__).resolve().parent
    if not list((project_root / "wiki" / "decks").glob("*.md")):
        return
    node = shutil.which("node")
    if not node:
        raise RuntimeError("Slidev decks require Node.js >= 22.22.")
    if not any(shutil.which(command) for command in ("bun", "pnpm", "npm")):
        raise RuntimeError("Slidev decks require Bun, pnpm or npm to install workspace dependencies.")
    result = subprocess.run(
        [node, str(project_root / "scripts" / "build-slidev.mjs")],
        cwd=project_root,
        env=os.environ.copy(),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if result.returncode:
        output = (result.stdout or "").strip()
        if output:
            log.error("Slidev deck compilation output:\n%s", output)
        raise RuntimeError("Slidev deck compilation failed; see the build output above.")

SKIP_SUFFIXES = {".md", ".markdown", ".txt"}

_DECK_LINK_RE = re.compile(
    r'(?P<head>\b(?:href|src)\s*=\s*(?P<q>["\']))'
    r'(?:\.\./)*'
    r'(?:raw/(?P<raw>[^"\'#?]+)|wiki/(?P<rel>[^"\'#?]+)\.md)'
    r'(?P<frag>#[^"\']*)?'
    r'(?P=q)'
)
# Standalone Slidev exports compile component props into JavaScript strings.
_DECK_SCRIPT_LINK_RE = re.compile(
    r'(?P<q>["\'`])(?:\.\./)*wiki/(?P<rel>[^"\'`#?]+)\.md(?P<frag>#[^"\'`]*)?(?P=q)'
)


def _rewrite_deck_links(html, prefix, docs_dir, project_root):
    """Point a deck's `raw/` and `wiki/` links at the published site layout.

    Returns the rewritten HTML and the targets that do not exist.
    """

    missing = []

    def _sub(match):
        frag = match.group("frag") or ""
        quote = match.group("q")
        head = match.group("head")

        if match.group("raw") is not None:
            rest = match.group("raw")
            if not (project_root / "raw" / rest).is_file():
                missing.append(f"raw/{rest}")
            return f"{head}{prefix}raw/{rest}{frag}{quote}"

        rel = match.group("rel")
        if not (docs_dir / f"{rel}.md").is_file():
            missing.append(f"wiki/{rel}.md")
        return f"{head}{prefix}{rel}.html{frag}{quote}"

    rewritten = _DECK_LINK_RE.sub(_sub, html)

    def _sub_script(match):
        rel = match.group("rel")
        if not (docs_dir / f"{rel}.md").is_file():
            missing.append(f"wiki/{rel}.md")
        return f'{match.group("q")}{prefix}{rel}.html{match.group("frag") or ""}{match.group("q")}'

    return _DECK_SCRIPT_LINK_RE.sub(_sub_script, rewritten), missing


def on_files(files, config, **kwargs):
    docs_dir = Path(config["docs_dir"]).resolve()
    project_root = docs_dir.parent

    raw_root = (project_root / "raw").resolve()
    if raw_root.is_dir():
        for path in raw_root.rglob("*"):
            if not path.is_file() or path.suffix.lower() in SKIP_SUFFIXES:
                continue

            files.append(
                File(
                    path=path.relative_to(project_root).as_posix(),
                    src_dir=str(project_root),
                    dest_dir=config["site_dir"],
                    use_directory_urls=config["use_directory_urls"],
                )
            )

    decks_root = (project_root / "build" / "decks").resolve()
    if decks_root.is_dir():
        for path in sorted(decks_root.glob("*.html")):
            source = docs_dir / "decks" / f"{path.stem}.md"
            if not source.is_file():
                continue

            src_uri = f"decks/{path.name}"
            depth = len(PurePosixPath(src_uri).parent.parts)
            prefix = "../" * depth
            html = path.read_text(encoding="utf-8")
            rewritten, missing = _rewrite_deck_links(html, prefix, docs_dir, project_root)
            if missing:
                log.warning(
                    "deck: %s references missing targets: %s",
                    src_uri,
                    ", ".join(sorted(set(missing))),
                )
            # bytes, not str: File.copy_file() writes str in text mode, which
            # would turn \n into \r\n on Windows.
            files.append(File.generated(config, src_uri, content=rewritten.encode("utf-8")))

    return files
