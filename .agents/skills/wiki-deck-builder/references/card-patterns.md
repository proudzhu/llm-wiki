# Card patterns and deck-local CSS

Patterns that survived a full 44-card build. Card markup uses the PPT Page template primitives (`article.deck-card` → `section.slide-frame` → `div.slide-stage` → `div.slide-content`).

## Deck-local CSS

Inject before `</style>`. Density blocks keep dense cards inside the canvas.

```css
.slide-content[data-density="dense"] .flow-panel h3 { font-size: 24px; margin-bottom: 8px; }
.slide-content[data-density="dense"] .flow-panel p { font-size: 20px; line-height: 1.26; }
.slide-content[data-density="dense"] .content-list.tight { font-size: 20px; gap: 9px; }
.slide-content[data-density="dense"] .io-list { font-size: 21px; gap: 12px; }
.slide-content[data-density="dense"] .slide-title.title-sm { --title-size: 42px; }
.slide-content[data-density="dense"] .formula .eq.sm { font-size: 22px; line-height: 1.5; }
.slide-content[data-density="dense"] .data-table.tight { font-size: 18px; }
.slide-content[data-density="dense"] .data-table.tight th,
.slide-content[data-density="dense"] .data-table.tight td { padding: 7px 9px; }

.slide-content[data-density="compact"] .flow-panel p { font-size: 21px; line-height: 1.26; }
.slide-content[data-density="compact"] .content-list.tight { font-size: 21px; gap: 10px; }
.slide-content[data-density="compact"] .io-list { font-size: 22px; gap: 13px; }
```

Model tag in the title, so every page says which model it covers:

```css
.slide-title .model-tag {
  display: inline-block;
  margin-right: 0.42em;
  padding: 0.1em 0.44em 0.16em;
  font-family: var(--font-mono);
  font-size: 0.44em;
  font-weight: 700;
  line-height: 1.1;
  vertical-align: 0.34em;
  white-space: nowrap;
  background: var(--accent);
  color: #fff;
}
```

Figure caption that carries the citation without costing page height:

```css
.media-frame figcaption {
  margin: 0;
  padding: 0 16px 12px;
  font-family: var(--font-mono);
  font-size: 15px;
  line-height: 1.3;
  color: var(--muted);
  text-align: center;
}
```

Reference list — one line per entry, clickable to Zotero, highlighted when jumped to:

```css
.flow-panel .ref {
  margin: 0 0 12px;
  font-size: 16px !important;      /* !important: beats the dense .flow-panel p rule */
  line-height: 1.34 !important;
  color: var(--ink);
}
.flow-panel .ref a.source-link { color: inherit; text-decoration: none; border-bottom: 1px dotted rgba(16, 19, 25, 0.32); }
.flow-panel .ref a.source-link:hover { color: var(--accent); border-bottom-color: var(--accent); }
.flow-panel .ref .ref-num { color: var(--accent); font-weight: 700; }
.flow-panel .ref:target { background: rgba(0, 47, 167, 0.10); outline: 1px solid rgba(0, 47, 167, 0.28); }
```

## Cover with routes

```html
<div class="slide-content layout-centered-cover" data-density="airy">
  <p class="content-meta">Domain · Topic · 2020 — 2026</p>
  <h2 class="slide-title title-xl" style="--title-width: 18ch;">Deck title</h2>
  <p class="slide-lead">One sentence on scope and the per-model dimensions.</p>
  <div class="route-board">
    <div class="route-col">
      <p class="route-label">① Route name · 10 个系统</p>
      <div class="chip-row"><span class="chip">Model A</span><span class="chip">Model B</span></div>
    </div>
  </div>
</div>
```

```css
.route-board { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 0.7fr) minmax(0, 0.7fr); gap: 30px; width: 100%; max-width: 1340px; margin-inline: auto; padding-top: 26px; border-top: 1px solid rgba(16, 19, 25, 0.16); text-align: left; }
.route-col { display: grid; gap: 14px; align-content: start; min-width: 0; }
.route-label { margin: 0; font-family: var(--font-mono); font-size: 17px; font-weight: 700; color: var(--accent); }
.route-col .chip-row { justify-content: flex-start; gap: 10px; }
```

## Model architecture card (side media, portrait or square figure)

```html
<div class="slide-stage edge-media">
  <div class="slide-content layout-side-media" data-density="compact" style="--side-media: 0.86fr; --side-copy: 1fr;">
    <figure class="media-frame paper fit-contain tight">
      <img src="../../raw/papers/<slug>/figures/<file>.jpg" alt="Model architecture (Fig. 2)">
      <figcaption class="source-line"><a class="ref-link" href="#ref-1"><span class="ref-num">[1]</span> Authors, Venue Year · Fig. 2</a></figcaption>
    </figure>
    <div class="flow-stack">
      <p class="content-meta">模型架构 · 输入输出</p>
      <h2 class="slide-title title-sm"><span class="model-tag">Model</span>What the architecture does</h2>
      <ul class="content-list tight"><li>Backbone and key modules with real numbers</li></ul>
      <ul class="io-list">
        <li><span class="k">输入</span><span>Modalities, feature domain, dimensions.</span></li>
        <li><span class="k">输出</span><span>Mask / complex spectrum / waveform.</span></li>
      </ul>
    </div>
  </div>
</div>
```

## Model architecture card (wide figure)

Keep the figure at a width whose aspect-ratio height stays under ~330px, and put the detail in two panels below:

```html
<div class="slide-content layout-argument-grid" data-density="dense">
  <h2 class="slide-title title-sm"><span class="model-tag">Model</span>Title</h2>
  <figure class="media-frame paper fit-contain tight" style="aspect-ratio: 1257 / 521; width: min(100%, 780px); justify-self: center;">
    <img src="../../raw/papers/<slug>/figures/<file>.jpg" alt="...">
    <figcaption class="source-line"><a class="ref-link" href="#ref-6"><span class="ref-num">[6]</span> Authors, Venue 2025 · Fig. 4</a></figcaption>
  </figure>
  <div class="flow-grid two" style="--flow-cell-min: 620px;">
    <div class="flow-panel"><h3>模型架构</h3><p>…</p></div>
    <div class="flow-panel"><h3>输入输出与复杂度</h3><p>…</p></div>
  </div>
</div>
```

## Loss / ablation card

Formula block, then two tables side by side. Long takeaways go to the caption, not to a third panel.

```html
<div class="slide-content layout-table-first" data-density="dense">
  <div class="flow-stack" style="--section-gap: 14px;">
    <h2 class="slide-title title-sm"><span class="model-tag">Model</span>Loss headline</h2>
    <div class="formula">
      <p class="eq sm"><span class="math">…</span></p>
      <p class="legend">Weights and training setup.</p>
    </div>
  </div>
  <div class="flow-grid two" style="--flow-cell-min: 560px;">
    <div class="table-panel"><h3 class="chart-title">消融</h3><table class="data-table tight num">…</table></div>
    <div class="table-panel"><h3 class="chart-title">关键指标</h3><table class="data-table tight num">…</table></div>
  </div>
  <p class="flow-note">Dataset, SNR range, and the one number that matters.</p>
</div>
```

## Summary table card

Fourteen rows only fit with a 16px inline font and one-line cells. Give the table `class="data-table tight txt"` and `style="font-size: 16px;"`, drop the lead paragraph, and move the caveats to the caption.

## References card

One entry per line, no category headers, each entry a Zotero link with an anchor id:

```html
<p class="ref" id="ref-1"><a class="source-link" href="../../wiki/sources/<slug>.md"><span class="ref-num">[1]</span> Authors. Title. Venue, year.</a></p>
```

Fullscreen-safe jump for the in-page citation links:

```html
<script>
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a.ref-link');
    if (!link) return;
    const deck = document.querySelector('#deck');
    if (document.fullscreenElement !== deck) return;
    event.preventDefault();
    const href = link.getAttribute('href');
    document.exitFullscreen?.().then(() => { setTimeout(() => { window.location.hash = href; }, 80); });
  });
</script>
```

## Vector figure when the paper has no image

Draw an SVG into `wiki/decks/images/` — the only case that justifies a local asset — keep the paper's own block-type colors, and label it as redrawn from the paper's figures. Check text width against every box at the final display size.
