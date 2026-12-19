import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync } from '@slidev/parser';
import { transformMath } from './slidev-preparser.mjs';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const sourceDir = join(root, 'wiki', 'decks');
export const workspaceRoot = join(root, '.slidev');
const themeDir = process.env.SLIDEV_THEME_DIR || join(root, 'deck-theme');
export function selectSources(explicit = []) {
  const sources = (explicit.length ? explicit : readdirSync(sourceDir).filter(name => name.endsWith('.md') && name !== 'index.md' && name !== '_template.md' && !name.startsWith('probe')))
    .map(name => name.includes('/') || name.includes('\\') ? resolve(root, name) : join(sourceDir, name));
  if (!sources.length) throw new Error('No Slidev sources found in wiki/decks/*.md');
  for (const source of sources) {
    if (!existsSync(source)) throw new Error(`Missing source: ${source}`);
    if (dirname(source) !== sourceDir || !source.endsWith('.md')) throw new Error(`Source must be directly under wiki/decks/: ${source}`);
    const slug = source.slice(sourceDir.length + 1, -3);
    if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Deck filename must be lowercase hyphenated: ${slug}`);
  }
  return sources;
}

export function prepareDeck(source) {
  const slug = source.slice(sourceDir.length + 1, -3);
  const work = join(workspaceRoot, slug);
  const markdown = readFileSync(source, 'utf8');
  const parsed = parseSync(markdown, source);
  const referencePage = parsed.slides.findIndex(slide => slide.frontmatter.kicker?.startsWith('References')) + 1;
  if (!referencePage) throw new Error(`${source}: missing References slide`);
  const references = new Map([...markdown.matchAll(/<WikiRef\s+n="(\d+)"\s+href="([^"]+)"/g)].map(match => [match[1], match[2]]));
  let content = parsed.slides.map((slide, index) => {
    const frontmatter = slide.frontmatterRaw ? `---\n${slide.frontmatterRaw}\n---\n` : '';
    const body = slide.content ? `\n${transformMath(slide.content.trim())}\n` : '\n';
    const text = `${frontmatter}${body}${slide.note ? `\n<!--\n${slide.note}\n-->\n` : ''}`;
    return index === 0 || frontmatter ? text : `---\n${text}`;
  }).join('\n');
  content = content.replace(/<WikiFigure\b[^>]*\ssrc="(\.\.\/\.\.\/raw\/[^"]+)"/g, (tag, url) => {
    const relativePath = url.slice('../../raw/'.length);
    const input = join(root, url.slice(6));
    if (!existsSync(input)) throw new Error(`${source}: missing asset: ${url}`);
    const assetPath = join(work, 'public', 'raw', relativePath);
    mkdirSync(dirname(assetPath), { recursive: true });
    cpSync(input, assetPath);
    return tag.replace(`src="${url}"`, `src="/raw/${relativePath}"`);
  });
  content = content.replace(/<WikiFigure\b[^>]*\ssrc="(images\/[^"]+)"/g, (tag, url) => {
    const relativePath = url.slice('images/'.length);
    const input = join(sourceDir, 'images', relativePath);
    if (!existsSync(input)) throw new Error(`${source}: missing asset: ${url}`);
    const assetPath = join(work, 'public', 'images', relativePath);
    mkdirSync(dirname(assetPath), { recursive: true });
    cpSync(input, assetPath);
    return tag.replace(`src="${url}"`, `src="/images/${relativePath}"`);
  });
  content = content
    .replace(/(<WikiFigure\b[^>]*?)\sref="(\d+)"/g, (_, tag, n) => {
      if (!references.has(n)) throw new Error(`${source}: figure citation ${n} has no WikiRef entry`);
      return `${tag} cite="${n}" href="#/${referencePage}?ref=${n}"`;
    })
    .replace(/(<WikiPanel\b[^>]*?)\stitle="([^"]*?)\s\[(\d+)\]"/g, (_, tag, title, n) => {
      if (!references.has(n)) throw new Error(`${source}: panel citation ${n} has no WikiRef entry`);
      return `${tag} title="${title}" cite="${n}" href="#/${referencePage}?ref=${n}"`;
    });
  const dependencies = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  writeFileSync(join(work, 'package.json'), JSON.stringify({ private: true, type: 'module', dependencies: dependencies.dependencies, devDependencies: dependencies.devDependencies }, null, 2));
  cpSync(join(root, 'bun.lock'), join(work, 'bun.lock'));
  writeFileSync(join(work, 'slides.md'), content);
  if (!existsSync(join(work, 'node_modules', '@slidev', 'cli'))) {
    // On Windows, package managers ship as .cmd shims (sometimes uppercase);
    // spawnSync without shell won't resolve them reliably. Use a shell there.
    const shellOpts = process.platform === 'win32' ? { shell: true } : {};
    const managers = [
      ['bun', ['install', '--frozen-lockfile']],
      ['pnpm', ['install', '--frozen-lockfile']],
      ['npm', ['install']],
    ];
    const manager = managers.find(([command]) => spawnSync(command, ['--version'], { stdio: 'ignore', ...shellOpts }).status === 0);
    if (!manager) throw new Error('Slidev requires Bun, pnpm or npm to install the isolated workspace dependencies.');
    const install = spawnSync(manager[0], manager[1], { cwd: work, stdio: 'inherit', ...shellOpts });
    if (install.status !== 0) throw new Error(`Cannot install Slidev workspace dependencies: ${work}`);
  }
  // Copy the theme AFTER install: package managers wipe node_modules.
  mkdirSync(join(work, 'node_modules', '@llm-wiki'), { recursive: true });
  cpSync(themeDir, join(work, 'node_modules', '@llm-wiki', 'slidev-theme'), { recursive: true });
  return { work, slug };
}

