import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { bunCli, prepareDeck, root, selectSources, slidevCli, themeName } from './slidev-workspace.mjs';

const outputDir = join(root, 'build', 'decks');
mkdirSync(outputDir, { recursive: true });

const args = process.argv.slice(2);
const unknownFlags = args.filter(arg => arg.startsWith('-'));
if (unknownFlags.length) {
  throw new Error(`Unknown option(s): ${unknownFlags.join(', ')}\nUsage: bun run decks:build [wiki/decks/<deck>.md ...]`);
}

const bun = bunCli();
for (const source of selectSources(args)) {
  const deck = prepareDeck(source);
  const output = join(outputDir, `${deck.slug}.html`);
  const result = spawnSync(bun, [slidevCli(), 'export', 'slides.md', '--format', 'html', '--output', output, '--theme', themeName], {
    cwd: deck.work,
    stdio: 'inherit',
  });
  if (result.error) throw new Error(`Cannot run Slidev for ${source}: ${result.error.message}`, { cause: result.error });
  if (result.status !== 0) throw new Error(`Slidev HTML export failed (exit ${result.status}): ${source}`);
  if (!existsSync(output)) throw new Error(`Slidev produced no standalone HTML: ${output}`);
  console.log(`${relative(root, source)} → ${relative(root, output)} (single file)`);
}
