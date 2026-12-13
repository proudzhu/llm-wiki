"""MkDocs build hooks.

Exposes the sibling `raw/` tree (figures, images, data files) inside the MkDocs
virtual file system, and rewrites the links of the HTML decks under
`wiki/decks/` so that they resolve in the published site.

`raw/` files are registered as-is, so wiki pages can reference them with a
single `../raw/...` relative path under `--strict`.

Decks live at `wiki/decks/<deck>.html`, two levels below the project root — the
depth their `../../raw/...` and `../../wiki/...` links assume when the file is
opened locally. The same file is published at `site/decks/<deck>.html`, only one
level below the site root, so the hook rewrites those attribute values in
memory (never on disk): the `(../)*` prefix is replaced by the depth the deck
actually has in the site, and `wiki/<rel>.md` becomes `<rel>.html` because
`docs_dir` is `wiki/`.

Implementation: no filesystem mutation occurs — there is no symlink or
junction, and no cleanup is required, so interrupted builds never leave the
repository in a dirty state.
"""

import logging
import re
from pathlib import Path, PurePosixPath

from mkdocs.structure.files import File


# Lives under the `mkdocs` logger tree, but only INFO is emitted: a stale deck
# reference must never block a `--strict` publish of the whole site.
log = logging.getLogger("mkdocs.hooks")

SKIP_SUFFIXES = {".md", ".markdown", ".txt"}
DECK_SUFFIXES = (".html", ".htm")

_DECK_LINK_RE = re.compile(
    r'(?P<head>\b(?:href|src)\s*=\s*(?P<q>["\']))'
    r'(?:\.\./)*'
    r'(?:raw/(?P<raw>[^"\'#?]+)|wiki/(?P<rel>[^"\'#?]+)\.md)'
    r'(?P<frag>#[^"\']*)?'
    r'(?P=q)'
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

    return _DECK_LINK_RE.sub(_sub, html), missing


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

    for file in files:
        src_uri = file.src_uri
        if not src_uri.startswith("decks/") or not src_uri.lower().endswith(DECK_SUFFIXES):
            continue

        depth = len(PurePosixPath(src_uri).parent.parts)
        prefix = "../" * depth

        try:
            html = file.content_bytes.decode("utf-8")
        except UnicodeDecodeError:
            log.info("ppt: %s is not UTF-8, copied verbatim", src_uri)
            continue

        rewritten, missing = _rewrite_deck_links(html, prefix, docs_dir, project_root)
        if missing:
            log.info(
                "ppt: %s references missing targets: %s",
                src_uri,
                ", ".join(sorted(set(missing))),
            )
        if rewritten != html:
            # bytes, not str: File.copy_file() writes str in text mode, which
            # would turn \n into \r\n on Windows.
            file.content_bytes = rewritten.encode("utf-8")

    return files
