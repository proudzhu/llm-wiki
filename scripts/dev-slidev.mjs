import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { join } from 'node:path';
import { prepareDeck, root, selectSources } from './slidev-workspace.mjs';

const args = process.argv.slice(2);
const [source] = selectSources(args.filter(arg => !arg.startsWith('-') && arg.endsWith('.md')));
const deck = prepareDeck(source);
const passthrough = args.filter(arg => !arg.endsWith('.md'));
const child = spawn(process.execPath, [join(deck.work, 'node_modules', '@slidev', 'cli', 'bin', 'slidev.mjs'), join(deck.work, 'slides.md'), '--theme', process.env.SLIDEV_THEME || '@llm-wiki/slidev-theme', ...passthrough], { cwd: deck.work, stdio: 'inherit' });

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
child.on('exit', code => {
  stop();
  process.exitCode = code ?? 1;
});
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, stop);
console.log(`Editing ${source}; Slidev watches ${join(deck.work, 'slides.md')}`);
