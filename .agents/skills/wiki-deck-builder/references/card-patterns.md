# Slidev deck patterns

Markup patterns used by the decks under `wiki/decks/`. Sources are Slidev Markdown files; `scripts/build-slidev.mjs` exports them to standalone HTML using `@llm-wiki/slidev-theme` (`deck-theme/`).

## Headmatter and slide frontmatter

```md
---
theme: '@llm-wiki/slidev-theme'
title: 单通道语音增强模型演进
lang: zh-CN
colorSchema: light
routerMode: hash
aspectRatio: 16/9
canvasWidth: 1400
transition: none
drawings:
  enabled: false
layout: cover
---
```

Subsequent slides start after `---` with optional frontmatter:

```md
---
kicker: Architecture · Input / Output
class: dense
---

## Slide title
```

- `kicker` is the small uppercase monospace label above the title.
- `class: dense` reduces gaps, type sizes, and table padding; `class: compact` gives tighter spacing with body text at 18px; `class: chapter` centers a huge title; `class: theme-dark` switches to a dark background (the theme styles dark panels and text; prefer the default light canvas unless explicitly requested).
- The first slide uses `layout: cover`; content slides use the default layout.

## Cover with route board

```md
<div class="wiki-meta">SPEECH ENHANCEMENT · DIRECTION-FREE MULTICHANNEL · 2002—2025</div>

# 无方向性多麦克风语音增强

<div class="wiki-lead">8 条方法线，一条主线：不显式估计声源方向，而是从通道相关性与协方差中恢复空间信息。</div>

<div class="wiki-route-board">
<WikiPanel title="① 统计滤波 · 2">GSVD · PMWF</WikiPanel>
<WikiPanel title="② 在线噪声估计 · 3">MC-SPP · Coherence-NR · SPP-PMWF</WikiPanel>
<WikiPanel title="③ 神经混合 · 3">Mask + BF · LogMel Mask-BF · TinyGRU + MCWF</WikiPanel>
</div>
```

## Chapter divider

```md
---
kicker: 02 / 06 · ICASSP 2023
class: chapter
---

# 第二章标题

<div class="wiki-lead">本章范围与共同前提。</div>

<div class="wiki-grid">
<WikiPanel title="2020—2023">
- 输出形式：波形 / 复谱映射 / 掩码
- 骨干：UNet / CRN / DPRNN
</WikiPanel>
</div>
```

## Panel grids

```md
<div class="wiki-grid three">
<WikiPanel title="输入">
多个全向麦克风的波形或 STFT 复谱；通道间相位差、相干性与二阶统计。
</WikiPanel>
<WikiPanel title="估计与增强">
估计语音/噪声掩码、VAD/SPP、噪声功率或空间协方差。
</WikiPanel>
<WikiPanel title="硬约束">
噪声是否跨通道相关；在线跟踪速度、矩阵求逆稳定性与 RTF。
</WikiPanel>
</div>
```

- `wiki-grid` variants: `two`, `three`, `four`, `split` (`1fr 1.1fr`).
- Panel bodies accept Markdown paragraphs, lists, inline math, and bold/italic.
- A panel title ending in ` [N]` is auto-wired to the reference list: `title="主要权衡 [3]"` becomes a clickable citation link.

## Figures

Side media layout (tall or square figure):

```md
<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/<slug>/figures/<file>.jpg" alt="SEANet 生成器架构" ref="1" caption="Tagliasacchi et al., INTERSPEECH 2020 · Fig. 2" />
<div>
<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">SEANet</span>Title …

<div class="wiki-lead">Lead sentence.</div>
<WikiPanel title="输入输出">…</WikiPanel>
</div>
</div>
```

Wide figure above panels:

```md
## <span class="wiki-model">BCS-ASR</span>增强跑在手机上：BCS 压到 500 Hz 传输

<WikiFigure src="images/bcs-asr-arch.svg" alt="BCS 引导的语音增强系统框图" ref="10" caption="按论文 Fig. 1 / Fig. 2 重绘" wide />

<div class="wiki-grid three">
<WikiPanel title="骨干">…</WikiPanel>
<WikiPanel title="输入输出">…</WikiPanel>
<WikiPanel title="训练与推理">…</WikiPanel>
</div>
```

- Default `WikiFigure` height is 360px; `wide` reduces it to 300px for wide horizontal diagrams; `class="wiki-split-figure"` makes it 500px for tall side-by-side figures.
- `ref="N"` on `WikiFigure` adds `[N]` to the caption and links to the reference entry on the References slide.
- `src` is either `../../raw/papers/<slug>/figures/<file>` or `images/<file>` for redrawn local assets.

## Formula, table, and note slides

```md
## <span class="wiki-model">uNet</span>Loss headline

$$\mathrm{L}_{\mathrm{MT}} = \mathrm{L}_{\mathrm{spec}} + \sum_i \| |S_i|^{\alpha} e^{j\varphi_S} - |\hat{S}_i|^{\alpha} e^{j\varphi_{\hat{S}}} \|_F^2$$

<div class="wiki-note">Weights, training setup, and the one caveat that matters.</div>

<div class="wiki-grid two">
<WikiPanel title="消融（DNS 非混响测试集）">

| 配置 | PESQ | SI-SDR |
|---|---|---|
| Shared sub-band | 1.90 | 13.24 |
| + NAL −30 dB | 2.27 | 13.53 |

</WikiPanel>
<WikiPanel title="关键指标">

| 指标 | 数值 |
|---|---|
| 参数 / 算力 / 内存 | 46 K · 28 MMACs · 90 KB |

</WikiPanel>
</div>
```

- `$...$` and `$$...$$` are converted to `<WikiMath>` automatically (including inside `WikiPanel` bodies). Don't hand-write `<WikiMath>` unless you need custom props.
- A standalone `$$...$$` block gets the theme's formula card styling automatically.
- Markdown tables render with the theme's compact table style. Inline HTML works inside cells (`<b>`, `<sub>`, `<br>`).

## References slide

The last slide must have a `kicker` starting with `References`. Wrap entries in `wiki-refs` and use `WikiRef` components so `prepareDeck` can validate citations and highlight them on jump:

```md
---
kicker: References
class: dense
---

## 参考文献 · 17 篇

<div class="wiki-refs">
<WikiRef n="1" href="../../wiki/sources/tan-2018-convolutional-recurrent-network-speech-enhancement.md" text="Tan &amp; Wang. A Convolutional Recurrent Neural Network for Real-Time Speech Enhancement. INTERSPEECH 2018." />
<WikiRef n="2" href="../../wiki/sources/choi-2021-trunet-real-time-speech-enhancement.md" text="Choi, Park, Lee, Heo, Jeon &amp; Lee. Real-Time Denoising and Dereverberation with Tiny Recurrent U-Net. ICASSP 2021." />
</div>
```

- Escape `&` as `&amp;` inside `text="..."` and other attributes.
- Link to `../../wiki/sources/<slug>.md`; the source page carries the Zotero link.
- The theme keeps each reference on one line (`white-space: nowrap`) and the overflow probe reports any wrapped entry.
- `n="0"` is valid for survey or framework citations.

## Presenter notes

```md
<!--
范围说明、跨论文比较注意事项、以及不适合放在卡片上的口径差异。
-->
```

HTML comments after slide content become Slidev presenter notes.

## Component quick reference

| Component | Props | Notes |
|---|---|---|
| `WikiPanel` | `title`, optional `[N]` suffix | `ref`/`href` are injected by `prepareDeck` when the title ends with ` [N]` |
| `WikiFigure` | `src`, `alt`, `caption`, optional `ref`, optional `wide`, `class` | `src` is automatically copied into the workspace and inlined on export |
| `WikiRef` | `n`, `href`, `text` | Renders `id="ref-N"` and a source link |
| `WikiMath` | `tex`, `display` | Generated from Markdown math; can be used directly if needed |

Theme classes: `wiki-lead`, `wiki-meta`, `wiki-note`, `wiki-model`, `wiki-grid` (`two`, `three`, `four`, `split`), `wiki-refs`, `wiki-route-board`, `wiki-split-figure`, `wiki-figure-wide`, `theme-dark`. Deck-local CSS, if truly necessary, belongs in a `<style>` block in the Markdown (scoped/global per Slidev) or, if shared, in `deck-theme/styles/index.css`.
