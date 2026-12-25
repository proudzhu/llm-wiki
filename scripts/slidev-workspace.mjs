import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { basename, dirname, extname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync } from '@slidev/parser';
import { transformMath } from './slidev-preparser.mjs';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const themeName = process.env.SLIDEV_THEME || '@llm-wiki/slidev-theme';
const sourceDir = join(root, 'wiki', 'decks');
const workspaceRoot = join(root, '.slidev');
// One dependency tree and one theme copy are shared by every deck workspace:
// Node/Bun resolution walks up from `.slidev/<deck>/`, so packages resolve
// from the repo root `node_modules` and the theme from `.slidev/node_modules`.
const workspaceModules = join(workspaceRoot, 'node_modules');
const themeDir = process.env.SLIDEV_THEME_DIR || join(root, 'deck-theme');

// Build-time figure compression: raw/ stays untouched; copied workspace assets
// are capped at IMAGE_MAX_EDGE and re-encoded as WebP to keep standalone HTML small.
const OPTIMIZE_IMAGES = process.env.DECK_IMAGE_OPTIMIZE !== '0';
const IMAGE_MAX_EDGE = Math.max(320, Number(process.env.DECK_IMAGE_MAX_EDGE) || 1600);
const WEBP_QUALITY = Math.min(100, Math.max(1, Number(process.env.DECK_IMAGE_WEBP_QUALITY) || 85));
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const IMAGE_CACHE_DIR = join(workspaceRoot, '.cache', 'images');
const FFMPEG = process.env.FFMPEG_BIN || 'ffmpeg';
let ffmpegStatus;

function ffmpegAvailable() {
  if (ffmpegStatus !== undefined) return ffmpegStatus;
  const probe = spawnSync(FFMPEG, ['-version'], { stdio: 'ignore' });
  ffmpegStatus = !probe.error && probe.status === 0;
  if (!ffmpegStatus) console.warn(`[deck] ${FFMPEG} not found; figures are copied at original resolution.`);
  return ffmpegStatus;
}

function optimizeFigure(input, relativePath) {
  if (!OPTIMIZE_IMAGES) return null;
  const ext = extname(relativePath).toLowerCase();
  if (!IMAGE_EXTENSIONS.has(ext) || !ffmpegAvailable()) return null;
  const stat = statSync(input);
  const key = createHash('sha256')
    .update([input, stat.size, stat.mtimeMs, IMAGE_MAX_EDGE, WEBP_QUALITY, 'webp-v1'].join('|'))
    .digest('hex')
    .slice(0, 24);
  const cached = join(IMAGE_CACHE_DIR, `${key}.webp`);
  if (!existsSync(cached)) {
    mkdirSync(IMAGE_CACHE_DIR, { recursive: true });
    const temp = `${cached}.${process.pid}.tmp`;
    const scale = `scale='min(${IMAGE_MAX_EDGE},iw)':'min(${IMAGE_MAX_EDGE},ih)':force_original_aspect_ratio=decrease`;
    const result = spawnSync(FFMPEG, [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-i', input,
      '-vf', scale,
      '-frames:v', '1',
      '-c:v', 'libwebp',
      '-quality', String(WEBP_QUALITY),
      '-compression_level', '6',
      '-f', 'webp', temp,
    ], { encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'] });
    if (result.error || result.status !== 0 || !existsSync(temp)) {
      rmSync(temp, { force: true });
      const detail = (result.error?.message || result.stderr || '').trim().split('\n')[0];
      console.warn(`[deck] cannot optimize ${input}; using original (${detail})`);
      return null;
    }
    renameSync(temp, cached);
  }
  const dir = posix.dirname(relativePath);
  const stem = basename(relativePath, extname(relativePath));
  const outputRelative = dir === '.' ? `${stem}.webp` : `${dir}/${stem}.webp`;
  return { cached, relativePath: outputRelative };
}

export function bunCli() {
  if (!process.versions.bun) {
    throw new Error('Deck tooling runs under Bun >= 1.5.0 (use `bun run decks:build` or `bun run decks:dev`).');
  }
  return process.execPath;
}

let rootDependenciesReady;
function ensureRootDependencies() {
  if (rootDependenciesReady) return;
  if (!existsSync(join(root, 'node_modules', '@slidev', 'cli'))) {
    console.log('[deck] installing root dependencies (bun install --frozen-lockfile)');
    const result = spawnSync(bunCli(), ['install', '--frozen-lockfile'], { cwd: root, stdio: 'inherit' });
    if (result.error) throw new Error(`Cannot run Bun: ${result.error.message}`, { cause: result.error });
    if (result.status !== 0) throw new Error(`bun install --frozen-lockfile failed: ${root}`);
  }
  rootDependenciesReady = true;
}

function installTheme() {
  const parts = themeName.split('/');
  if (parts.length > 2 || !parts.every(part => /^@?[a-z0-9][a-z0-9._-]*$/i.test(part))) {
    throw new Error(`Invalid SLIDEV_THEME package name: ${themeName}`);
  }
  const target = join(workspaceModules, ...parts);
  rmSync(target, { recursive: true, force: true });
  mkdirSync(dirname(target), { recursive: true });
  cpSync(themeDir, target, { recursive: true });
}

export function slidevCli() {
  return join(root, 'node_modules', '@slidev', 'cli', 'bin', 'slidev.mjs');
}

export function selectSources(explicit = []) {
  const sources = (explicit.length ? explicit : readdirSync(sourceDir).filter(name => name.endsWith('.md') && name !== 'index.md'))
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
  ensureRootDependencies();
  installTheme();
  // One-time cleanup of the old per-deck install layout (each deck used to
  // carry its own ~480 MB node_modules, package.json, and bun.lock copy).
  if (existsSync(join(work, 'node_modules', '@slidev'))) {
    rmSync(join(work, 'node_modules'), { recursive: true, force: true });
    rmSync(join(work, 'package.json'), { force: true });
    rmSync(join(work, 'bun.lock'), { force: true });
  }
  mkdirSync(work, { recursive: true });
  const markdown = readFileSync(source, 'utf8');
  const parsed = parseSync(markdown, source);
  const referencePage = parsed.slides.findIndex(slide => slide.frontmatter.kicker?.startsWith('References')) + 1;
  if (!referencePage) throw new Error(`${source}: missing References slide`);
  const references = new Set([...markdown.matchAll(/<WikiRef\s+n="(\d+)"/g)].map(match => match[1]));
  let content = parsed.slides.map((slide, index) => {
    const frontmatter = slide.frontmatterRaw ? `---\n${slide.frontmatterRaw}\n---\n` : '';
    const body = slide.content ? `\n${transformMath(slide.content.trim())}\n` : '\n';
    const text = `${frontmatter}${body}${slide.note ? `\n<!--\n${slide.note}\n-->\n` : ''}`;
    return index === 0 || frontmatter ? text : `---\n${text}`;
  }).join('\n');
  const assetRoots = {
    '../../raw/': { inputDir: join(root, 'raw'), publicDir: 'raw' },
    'images/': { inputDir: join(sourceDir, 'images'), publicDir: 'images' },
  };
  content = content.replace(/<WikiFigure\b[^>]*\ssrc="((?:\.\.\/\.\.\/raw\/|images\/)[^"]+)"/g, (tag, url) => {
    const [prefix, asset] = Object.entries(assetRoots).find(([candidate]) => url.startsWith(candidate));
    const relativePath = url.slice(prefix.length);
    const input = join(asset.inputDir, relativePath);
    if (!existsSync(input)) throw new Error(`${source}: missing asset: ${url}`);
    const optimized = optimizeFigure(input, relativePath);
    const publicRelative = optimized ? optimized.relativePath : relativePath;
    const assetPath = join(work, 'public', asset.publicDir, publicRelative);
    mkdirSync(dirname(assetPath), { recursive: true });
    if (optimized) copyFileSync(optimized.cached, assetPath);
    else cpSync(input, assetPath);
    return tag.replace(`src="${url}"`, `src="/${asset.publicDir}/${publicRelative}"`);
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
  writeFileSync(join(work, 'slides.md'), content);
  return { work, slug };
}
