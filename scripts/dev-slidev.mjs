import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { join } from 'node:path';
import { bunCli, prepareDeck, root, selectSources, slidevCli, themeName } from './slidev-workspace.mjs';

const args = process.argv.slice(2);
const explicit = args.filter(arg => !arg.startsWith('-') && arg.endsWith('.md'));
if (explicit.length !== 1) throw new Error('Usage: bun run decks:dev -- wiki/decks/<deck>.md [slidev options]');
const [source] = selectSources(explicit);
const deck = prepareDeck(source);
const passthrough = args.filter(arg => arg !== explicit[0]);
const child = spawn(bunCli(), [slidevCli(), 'slides.md', '--theme', themeName, ...passthrough], { cwd: deck.work, stdio: 'inherit' });

let timer;
const refresh = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      prepareDeck(source);
      console.log(`Updated Slidev workspace: ${deck.work}`);
    } catch (error) {
      console.error(error.message);
    }
  }, 150);
};
const watchers = [watch(source, refresh), watch(join(root, 'deck-theme'), { recursive: true }, refresh)];
let stopped = false;
function stop() {
  if (stopped) return;
  stopped = true;
  clearTimeout(timer);
  watchers.forEach(watcher => watcher.close());
  child.kill();
}
child.on('error', error => {
  stop();
  console.error(`Cannot start Slidev: ${error.message}`);
  process.exitCode = 1;
});
child.on('exit', code => {
  stop();
  process.exitCode = code ?? 1;
});
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, stop);
console.log(`Editing ${source}; Slidev watches ${join(deck.work, 'slides.md')}`);
