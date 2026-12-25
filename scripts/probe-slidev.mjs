import { existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launchBrowser } from './browser.mjs';

// Runs under Bun 1.5+; the probe uses playwright-core and system Chrome/Edge
// (or DECK_BROWSER). Inputs resolve from cwd or, failing that, the project
// root, so `decks:check` works no matter where the command is launched.
const root = fileURLToPath(new URL('..', import.meta.url));
const inputs = process.argv.slice(2);
if (!inputs.length) throw new Error('Usage: bun run decks:check  (or: bun scripts/probe-slidev.mjs build/decks/<deck>.html [...])');
const decks = inputs.flatMap(input => {
  const fromCwd = resolve(input);
  const target = existsSync(fromCwd) ? fromCwd : resolve(root, input);
  const stat = statSync(target, { throwIfNoEntry: false });
  if (!stat) throw new Error(`Missing deck input: ${input} (run \`uv run mkdocs build --strict\` to populate site/decks/)`);
  return stat.isDirectory()
    ? readdirSync(target, { withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith('.html') && entry.name !== 'index.html')
      .map(entry => join(target, entry.name))
      .sort()
    : [target];
});
let failed = false;
const browser = await launchBrowser();
const siteRoot = join(root, 'site');

try {
  for (const deck of decks) {
    const slug = deck.replace(/\\/g, '/').split('/').pop().replace(/\.html$/, '');
    const deckUrl = pathToFileURL(deck).href;
    const tab = await browser.newPage({ viewport: { width: 1400, height: 820 } });
    const errors = [];
    const failedRequests = [];
    const linkProblems = [];
    tab.on('pageerror', error => errors.push(error.message));
    tab.on('requestfailed', request => failedRequests.push(request.url()));
    await tab.goto(`${deckUrl}#/1`);
    try {
      await tab.waitForSelector('.slidev-page-1 .wiki-slide', { timeout: 15000, state: 'attached' });
      const count = await tab.locator('.wiki-page-number').last().textContent();
      const max = Number(count?.split('/').pop()?.trim());
      if (!max) throw new Error(`${slug}: cannot determine slide count`);
      const problems = [];
      const broken = [];
      const wraps = [];
      for (let n = 1; n <= max; n++) {
        await tab.goto(`${deckUrl}#/${n}`);
        await tab.waitForSelector(`.slidev-page-${n} .wiki-slide`, { timeout: 15000, state: 'attached' });
        const result = await tab.evaluate(n => {
          const slide = document.querySelector(`.slidev-page-${n} .wiki-slide`);
          if (!slide) return { missing: true };
          const bounds = slide.getBoundingClientRect();
          const elements = [...slide.querySelectorAll('*')].filter(el => !el.closest('.slidev-nav-controls, .wiki-page-number'));
          const overflow = elements.filter(el => {
            const r = el.getBoundingClientRect();
            if (!(r.width > 0 && r.height > 0)) return false;
            if (!(r.bottom > bounds.bottom + 2 || r.right > bounds.right + 2 || r.left < bounds.left - 2)) return false;
            for (let parent = el.parentElement; parent && parent !== slide; parent = parent.parentElement) {
              const style = getComputedStyle(parent);
              if (!/(hidden|clip)/.test(`${style.overflow}${style.overflowX}${style.overflowY}`)) continue;
              const pr = parent.getBoundingClientRect();
              if (pr.left >= bounds.left - 2 && pr.right <= bounds.right + 2 && pr.top >= bounds.top - 2 && pr.bottom <= bounds.bottom + 2) return false;
            }
            return true;
          }).map(el => ({ tag: el.tagName, class: String(el.className).slice(0, 80) }));
          return {
            overflow,
            broken: [...slide.querySelectorAll('img')].filter(img => !img.src.startsWith('data:') || !img.complete || !img.naturalWidth).map(img => img.src.slice(0, 160)),
            wraps: [...slide.querySelectorAll('.wiki-ref')].filter(el => el.getClientRects().length > 1 || el.scrollWidth > el.clientWidth + 2).map(el => el.id),
            unrenderedMath: slide.textContent.includes('$'),
            heading: slide.querySelector('h1,h2')?.textContent || '',
          };
        }, n);
        if (result.missing || result.overflow?.length || result.unrenderedMath) problems.push({ n, heading: result.heading, overflow: result.overflow, unrenderedMath: result.unrenderedMath });
        if (result.broken?.length) broken.push({ n, images: result.broken });
        if (result.wraps?.length) wraps.push({ n, refs: result.wraps });
        if ([1, 9, 18, 22, 25].includes(n)) await tab.screenshot({ path: join(tmpdir(), `slidev-${slug}-${n}.png`) });
      }

      const citations = await tab.locator('.wiki-panel-ref, .wiki-figure-ref').evaluateAll(links => links.map(link => link.getAttribute('href')));
      if (!citations.length) linkProblems.push('No panel or figure citation links');
      for (const href of new Set(citations)) {
        const match = href?.match(/^#\/(\d+)\?ref=(\d+)$/);
        if (!match) {
          linkProblems.push(`Invalid citation href: ${href}`);
          continue;
        }
        const [, page, reference] = match;
        await tab.goto(`${deckUrl}${href}`);
        await tab.waitForSelector(`.slidev-page-${page} #ref-${reference}.wiki-ref-active`, { timeout: 5000, state: 'attached' }).catch(() => linkProblems.push(`No highlighted reference: ${href}`));
      }
      const sourceLinks = await tab.locator('.wiki-ref a').evaluateAll(links => links.map(link => link.href));
      const published = !relative(siteRoot, deck).startsWith('..');
      for (const href of new Set(sourceLinks)) {
        if (!href.startsWith('file:')) {
          linkProblems.push(`Expected local source URL: ${href}`);
          continue;
        }
        const target = fileURLToPath(href);
        if (!existsSync(target)) linkProblems.push(`Missing source target: ${target}`);
        if (published && target.endsWith('.md')) linkProblems.push(`Published source was not rewritten: ${target}`);
      }
      const issues = [problems, broken, wraps, linkProblems, errors, failedRequests];
      console.log(`${slug}: file://, ${max} slides, overflow: ${problems.length}, broken images: ${broken.length}, wrapped refs: ${wraps.length}, citation/source errors: ${linkProblems.length}, JS errors: ${errors.length}, failed requests: ${failedRequests.length}`);
      for (const issue of issues) if (issue.length) console.log(JSON.stringify(issue, null, 2));
      if (issues.some(issue => issue.length)) failed = true;
    } finally { await tab.close(); }
  }
} finally { await browser.close(); }
if (failed) process.exit(1);
