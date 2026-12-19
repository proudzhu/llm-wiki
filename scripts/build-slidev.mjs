import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { prepareDeck, root, selectSources } from './slidev-workspace.mjs';

const outputDir = join(root, 'build', 'decks');
mkdirSync(outputDir, { recursive: true });

const args = process.argv.slice(2);
const explicit = args.filter(arg => !arg.startsWith('-'));
for (const source of selectSources(explicit)) {
  const deck = prepareDeck(source);
  const output = join(outputDir, `${deck.slug}.html`);
  const buildArgs = ['export', join(deck.work, 'slides.md'), '--format', 'html', '--output', output,
    '--theme', process.env.SLIDEV_THEME || '@llm-wiki/slidev-theme'];
  const workspaceCli = join(deck.work, 'node_modules', '@slidev', 'cli', 'bin', 'slidev.mjs');
  const result = spawnSync(process.execPath, [workspaceCli, ...buildArgs], { cwd: deck.work, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Slidev HTML export failed: ${source}`);
  if (!existsSync(output)) throw new Error(`Slidev produced no standalone HTML: ${output}`);
  console.log(`${relative(root, source)} → ${relative(root, output)} (single file)`);
}
