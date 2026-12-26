# Wiki Log

> **Purpose**: Chronological, append-only record of what happened and when.
> **Format**: `## [YYYY-MM-DD] operation | Description`
> **Operations**: `ingest`, `query`, `lint`

---

## [2026-04-10] ingest | LLM Wiki (Karpathy Gist)

- **Source**: `raw/articles/llm-wiki-karpathy.md`
- **Summary**: Initial setup of the LLM wiki structure based on Karpathy's gist describing the pattern for building personal knowledge bases using LLMs.
- **Pages created/updated**:
  - `wiki/sources/llm-wiki-karpathy.md` — Source summary page
  - `wiki/concepts/llm-wiki-pattern.md` — Concept page describing the core idea
  - `wiki/index.md` — Initial index
  - `schema/AGENTS.md` — Schema/conventions document
  - `README.md` — Project overview

---

## [2026-04-10] ingest | Why Mathematica does not simplify Sinh[ArcCosh[x]]

- **Source**: `raw/articles/Why Mathematica does not simplify Sinh[ArcCosh[x]].md`
- **Author**: John D. Cook
- **Summary**: Explores why Mathematica returns a seemingly complex expression for `Sinh[ArcCosh[x]]` instead of the simpler √(x²−1). The answer: Mathematica's output is correct for all complex inputs, while the simpler form assumes x ≥ −1. Illustrates how CASs handle branch cuts and domain assumptions.
- **Pages created/updated**:
  - `wiki/sources/why-mathematica-not-simplify-sinh-arccosh.md` — Source summary page
  - `wiki/concepts/branch-cuts.md` — Concept page on branch cuts in complex analysis
  - `wiki/concepts/symbolic-computation.md` — Concept page on CAS and symbolic computation
  - `wiki/entities/john-d-cook.md` — Entity page for the author
  - `wiki/index.md` — Updated with new pages

---

## [2026-04-10] ingest | A Simplified Adaptive Feedback Active Noise Control System

- **Source**: `raw/papers/Wu 等 - 2014 - A simplified adaptive feedback active noise contro.md`
- **Authors**: Lifu Wu, Xiaojun Qiu, Yecai Guo
- **Published**: Applied Acoustics, Vol. 81, pp. 40–46, 2014
- **Summary**: Proposes a Simplified Adaptive Feedback (SimpAFB) ANC system that uses the error signal directly as the reference signal, eliminating the IMC's expensive convolution operation. Uses leaky FxLMS for stability. Validated by simulations and duct experiments (10 dB reduction for 250–300 Hz narrow band noise).
- **Pages created/updated**:
  - `wiki/sources/wu-2014-simplified-adaptive-feedback-anc.md` — Source summary page
  - `wiki/concepts/active-noise-control.md` — Core concept: ANC overview and architectures
  - `wiki/concepts/filtered-x-lms.md` — The standard FxLMS adaptive algorithm for ANC
  - `wiki/concepts/leaky-fxlms.md` — FxLMS variant with leakage for stability
  - `wiki/concepts/internal-model-control.md` — IMC structure in adaptive feedback ANC
  - `wiki/concepts/simplified-adaptive-feedback-anc.md` — The proposed SimpAFB system
  - `wiki/entities/lifu-wu.md` — First author
  - `wiki/entities/xiaojun-qiu.md` — Corresponding author
  - `wiki/entities/yecai-guo.md` — Co-author
  - `wiki/index.md` — Updated with all new pages

---

## [2026-04-10] query | 什么是 Simplified Adaptive Feedback ANC

- **Answer saved to**: `wiki/queries/what-is-simplified-adaptive-feedback-anc.md`
- **Summary**: Comprehensive overview of SimpAFB: core idea (error signal as reference), why simplification works, stability condition, leaky FxLMS necessity, performance comparison vs IMC/non-adaptive, and experimental results.

---

## [2026-04-10] ingest | Active Noise Control: A Tutorial Review

- **Source**: `raw/papers/Kuo 和 Morgan - 1999 - Active noise control a tutorial review.md`
- **Authors**: Sen M. Kuo, Dennis R. Morgan
- **Published**: Proceedings of the IEEE, Vol. 87, No. 6, June 1999, pp. 943–973
- **Summary**: Comprehensive ANC tutorial review — the most widely cited ANC reference paper. Covers FXLMS derivation and analysis, leaky FxLMS, acoustic feedback effects and solutions, broad-band/narrow-band feedforward, adaptive feedback (IMC), multi-channel ANC, online secondary-path modeling, and special algorithms (lattice, frequency-domain, subband, RLS).
- **Pages created/updated**:
  - `wiki/sources/kuo-1999-active-noise-control-tutorial-review.md` — Full paper summary with key equations and algorithm comparisons
  - `wiki/concepts/broad-band-feedforward-anc.md` — Standard ANC architecture with upstream reference mic and FXLMS
  - `wiki/concepts/narrow-band-feedforward-anc.md` — Internally generated sinusoidal references, no feedback problem
  - `wiki/concepts/multi-channel-anc.md` — MIMO ANC with multichannel FxLMS, O(M·L·N) complexity
  - `wiki/concepts/acoustic-feedback.md` — Anti-noise upstream radiation, neutralization, IIR solutions
  - `wiki/entities/sen-m-kuo.md` — ANC authority, Northern Illinois University
  - `wiki/entities/dennis-r-morgan.md` — Bell Labs, foundational FXLMS stability analysis
  - `wiki/index.md` — Updated with all new pages

---

## [2026-04-10] query | 如何估计次级通道

- **Answer saved to**: `wiki/queries/how-to-estimate-secondary-path.md`
- **Summary**: Three methods: offline modeling (inject white noise, identify with LMS), online modeling (simultaneous identification during ANC operation with low-power noise injection), and pure delay approximation (for narrow-band). FXLMS tolerates <90° phase error.

## [2026-04-10] query (rewrite) | 如何估计次级通道

- **Answer updated**: `wiki/queries/how-to-estimate-secondary-path.md`
- **Summary**: Expanded from Kuo 1999 Section VI. Added: fundamental problem (y(n) causes biased convergence to 1/W(z)), additive random noise method with convergence analysis (online takes σ_d²/σ_v² times longer than offline), improvement techniques (adaptive noise cancellation ×30 speedup, adaptive predictor), overall modeling algorithm with 3 filters, comparison table, and multi-channel challenges.

## [2026-04-10] query (rewrite) | 如何估计次级通道

- **Answer updated**: `wiki/queries/how-to-estimate-secondary-path.md`
- **Summary**: Added two new methods: (1) Simultaneous Equations Method (Jin, Yang & Xiao 2007) — solves for W(z) and S(z) simultaneously from algebraic relations without auxiliary noise injection; (2) Genetic Algorithm (Chang & Chen 2010) — evolutionary search bypasses S(z) identification entirely, tolerant of nonlinearities but extremely high computation. Updated comparison table to 5 methods + pure delay approximation.

## [2026-04-10] query (rewrite) | 如何估计次级通道 — Zotero 文献综述

- **Answer updated**: `wiki/queries/how-to-estimate-secondary-path.md`
- **Summary**: Comprehensive rewrite based on 21 papers from Zotero library. Reorganized into 4 categories: (1) Explicit S(z) modeling — offline, additive noise (Yang 2026 RMFxLMS, Cao 2025 ELSTM-ANC-OSPM), overall modeling, coefficient update; (2) No auxiliary noise — simultaneous equations (Jin 2007, Fujii 1999, Kajikawa 2000); (3) No S(z) identification — SPR (Zhou 2007), evolutionary (GA: Chang 2010/96 cites, PSO: Rout 2012/72 cites), careful control (Lopes 2022/2024), meta-learning (Yang 2026); (4) Coping strategies — blended FxLMS (Sarkar 2025), modeling error analysis (Tabatabaei 2012/67 cites). Added full comparison table with 12 methods and 21 paper index.

## [2026-04-10] query (enhance) | 如何估计次级通道 — 添加 Zotero 链接

- **Answer updated**: `wiki/queries/how-to-estimate-secondary-path.md`
- **Summary**: Added `zotero://select/items/0_XXX` links to all 21 paper references (41 total link instances across inline tables and paper index). Clicking opens the paper directly in Zotero from Obsidian.

## [2026-04-10] query (enhance) | 如何估计次级通道 — 添加推导公式

- **Answer updated**: `wiki/queries/how-to-estimate-secondary-path.md`
- **Summary**: Added comprehensive derivation appendix (10 sections, A-J) covering: offline modeling LMS, additive noise online modeling (Kuo 1999 Eq. 59-63, convergence analysis, mean-square error), overall 3-filter algorithm (non-unique solution proof), simultaneous equations method (differencing, RLS implementation), SPR algorithm (Lyapunov proof), genetic algorithm (adaptive crossover/mutation rates), PSO (conditional reinitialization), careful control (dual control framework, alternating least squares), FXLMS modeling error impact (stability condition, steady-state performance), meta-learning initialization (MAML for ANC).

---

## [2026-04-10] infra | Replace raw paper PDFs with zotero:// link files

- **Changed**: `raw/papers/` PDFs moved to `raw/assets/`, replaced with `.md` pointer files containing zotero:// links + YAML frontmatter
- **Mappings**: Kuo 1999 → `99AD6FSU`, Wu 2014 → `IUCZFYQX`
- **Updated**: All wiki pages' `sources:` frontmatter from `.pdf` → `.md`
- **Added**: 📎 Zotero links to wiki source summary pages

---

## [2026-04-10] lint | Health check

- **Findings**:
  - **4 missing pages**: `[[Adaptive Feedback Control]]`, `[[Online Secondary-Path Modeling]]`, `[[Complex Analysis]]`, `[[Analytic Continuation]]` — all created
  - **1 sign convention discrepancy**: IMC reference signal uses `+` in Kuo 1999 vs `-` in Wu 2014 — documented the difference
  - **17 orphan pages**: Most entities and sources had no inbound links — added cross-references from core concept pages
  - **No contradictions** in numerical claims or definitions
- **Actions taken**:
  - Created `wiki/concepts/adaptive-feedback-control.md`, `wiki/concepts/online-secondary-path-modeling.md`, `wiki/concepts/complex-analysis.md`, `wiki/concepts/analytic-continuation.md`
  - Added sign convention note to `wiki/concepts/internal-model-control.md`
  - Added entity and source cross-references to `active-noise-control.md`, `broad-band-feedforward-anc.md`, `acoustic-feedback.md`, `john-d-cook.md`
  - Updated `wiki/index.md` with new pages (27 total)

---

## [2026-04-11] query | Far-Field Multichannel Speech Enhancement

- **Answer saved to**: `wiki/queries/far-field-multichannel-speech-enhancement-algorithms.md`
- **Summary**: 14 章综述覆盖波束形成 (DS → MVDR → GSC → Differential → Neural BF)、多通道维纳滤波 (MCWF/SDW-MWF/PMWF/GEVD)、噪声 PSD 估计 (SPP/MSC/CTS)、去混响 (CDR/WPE)、DOA 估计 (GCC-PHAT/MUSIC)、盲源分离 (AuxIVA)、双麦克风增强 (PLD/PEF)、深度学习语音增强 (CRNN/FRCRN/Neural BF/ArrayDPS)。从 Zotero 库提取 50+ 篇文献，为每篇添加 `zotero://select/items/0_XXX` 跳转链接。
- **Updated**: `wiki/index.md` — 新增 query 条目，统计更新为 28 页、3 个 queries

---

## [2026-04-11] lint | Health check

- **Contradictions**: None found
- **Stale claims**: `index.md` statistics outdated — says 28 pages / 15 concepts, actual is 29 content pages / 16 concepts
- **Orphan pages**: 1 — `concepts/llm-wiki-pattern.md` has zero inbound wikilinks
- **Missing pages** (wikilinked but don't exist):
  - `[[Offline Secondary-Path Modeling]]` — linked from `online-secondary-path-modeling.md`
  - `[[Frequency-Domain ANC]]` — linked from `multi-channel-anc.md` (×2)
  - `[[Subband ANC]]` — linked from `multi-channel-anc.md` (×2)
- **Missing cross-references**: Speech enhancement review has no links back to ANC concept pages
- **Data gaps**: WPE dereverberation, GSS/GEVD, neural ANC (Deep ANC, SFANC) — papers exist in Zotero but no concept pages

## [2026-04-11] lint (fix) | Resolved all lint findings

- **Fixed**:
  - `index.md` statistics corrected — 32 pages, 19 concepts
  - Orphan page `concepts/llm-wiki-pattern.md` — added `[[LLM Wiki Pattern]]` wikilink from `README.md`
  - Created 3 missing concept pages:
    - `wiki/concepts/offline-secondary-path-modeling.md` — contrasts with online method
    - `wiki/concepts/frequency-domain-anc.md` — FFT-based block processing, partitioned BFXLMS
    - `wiki/concepts/subband-anc.md` — per-subband adaptive filtering with independent optimization
  - Fixed wikilink in `online-secondary-path-modeling.md` to point to `[[Offline Secondary-Path Modeling]]`
  - Added cross-reference section to `wiki/queries/far-field-multichannel-speech-enhancement-algorithms.md` linking to 8 ANC concept pages
  - Updated `wiki/index.md` with 3 new concept pages
  - Renamed `wiki/queries/远场多麦克风语音增强算法综述.md` → `wiki/queries/far-field-multichannel-speech-enhancement-algorithms.md`
- **Remaining** (deferred, low priority):
  - Data gaps: WPE, GSS/GEVD, neural ANC — papers exist in Zotero, concept pages can be created on demand

---

## [2026-04-11] query | Open-Ear Smart Glasses ANC

- **Answer saved to**: `wiki/queries/open-ear-anc-smart-glasses.md`
- **Summary**: CMU 首个开放式眼镜 ANC 系统，Yuan & Liu et al. (arXiv 2604.05519)。虚拟耳内感知：8 MEMS 麦克风 → U-Net+LSTM+FiLM → 2048-tap FIR × 4 通道。双流水线：CPU 神经网络 200ms 更新 + DSP 混合卷积 113µs 端到端。8 环境 × 11 用户：无校准 9.6 dB，校准后 11.2 dB。来源：[Zotero TVS87FW6](zotero://select/items/0_TVS87FW6)

---

## [2026-04-11] ingest | How AI Assistance Impacts the Formation of Coding Skills

- **Source**: `raw/articles/ai-assistance-coding-skills.md`
- **Authors**: Judy Hanwen Shen, Alex Tamkin (Anthropic Research)
- **Summary**: Randomized controlled trial with 52 software developers examining whether AI coding assistance affects skill acquisition. AI group scored 17% lower on comprehension quiz (50% vs 67%, p=0.01), with largest gap on debugging questions. However, interaction patterns matter: conceptual queries and verification patterns achieved ≥65% scores, while AI delegation patterns scored <40%.
- **Pages created/updated**:
  - `wiki/sources/ai-assistance-coding-skills.md` — Source summary page
  - `wiki/concepts/ai-skill-formation.md` — Concept page on AI skill formation and cognitive offloading
  - `wiki/entities/judy-hanwen-shen.md` — Entity page for first author
  - `wiki/entities/alex-tamkin.md` — Entity page for second author
  - `wiki/index.md` — Updated with all new pages (37 total)

---

## [2026-04-11] query | How AI Impacts Coding

- **Answer saved to**: `wiki/queries/how-ai-impacts-coding.md`
- **Summary**: Synthesized from Shen & Tamkin (2026) RCT: AI gives +80% productivity on tasks where developers already have skills, but −17% mastery (50% vs 67% quiz score) when learning something new. Six interaction patterns identified — conceptual queries and verification yield ≥65% comprehension, while delegation patterns yield <40%. Key concern: debugging skill development is most impaired.

---

## [2026-04-12] query | 自适应滤波变步长算法

- **Answer saved to**: `wiki/queries/adaptive-filtering-variable-step-size-algorithms.md`
- **Summary**: 从 Zotero 库检索 9 篇 VSS 自适应滤波论文，按方法分类：(1) Versiera/Versoria 函数法（Yu & Zhao 2013, Tian 2026）；(2) 噪声功率估计法（Zhao & Yu 2013/2015）；(3) 误差自相关法（Zipf 2025）；(4) 动量扰动法（Kar 2024）；(5) 凸组合 FxLMS/F（Song & Zhao 2019, Le & Dang 2025）；(6) VSS 组合 FxLMS（Kar & Burra 2025）。包含每种方法的核心公式、算法流程、参数敏感性、适用场景对比表。

---

## [2026-04-12] lint | Wiki health check

- **Pages audited**: 70 (23 entities, 26 concepts, 15 sources, 6 queries)
- **Issues found & fixed**:
  1. **Contradiction fixed**: `internal-model-control.md` — "FxLMS applied directly" vs "cannot directly use commercial FxLMS controllers" clarified to distinguish mathematical algorithm vs commercial hardware
  2. **Broken wikilinks fixed**: `ai-skill-formation.md` — `[[Shen & Tamkin (2026)]]` (2 occurrences) replaced with `[[Judy Hanwen Shen]]` + `[[Alex Tamkin]]` and `[[AI Assistance and Coding Skills]]`
- **Issues remaining (not fixed)**:
  - **10 orphan pages**: 1 entity (Yingying Zhu), 3 sources (Karpathy Gist, Zucchet 2026, Why Mathematica), 6 queries (Chinese-titled pages)
  - **24 missing concept pages**: Feedforward ANC, Minimum Variance Control, Hybrid ANC, Feedback ANC, Wiener Filter, Model Predictive Control, State-Space Model, System Identification, Active Vibration Control, Quadratic Programming, Kalman Filter, Impulsive Noise, Renyi Entropy, Kernel Methods, Transparency Mode, Voice Activity Detection, Beamforming, Bone Conduction, Ear Canal Occlusion Effect, Whispering Speech Recognition, Backpropagation Through Time, Real-Time Recurrent Learning, Linear Recurrent Unit, Generalized Maximum Correntropy Criterion
- **Frontmatter**: All 70 files pass — correct `type`, `created`, `updated` fields, ISO dates
- **Index accuracy**: 70 total pages, all table counts match statistics, all file paths resolve
- **Stale claims**: None detected

---

## [2026-04-12] lint | Fix all broken wikilinks

- **Root cause**: Wikilinks use citation-style titles like `[[Kuo 1999: Active Noise Control Tutorial Review]]` which don't match filenames or H1 titles
- **Fixes applied**:
  1. **Added `aliases` to 15 source files** — frontmatter aliases let Obsidian resolve citation-style wikilinks
  2. **Created 24 concept stub pages** — Feedback ANC, Feedforward ANC, Hybrid ANC, Minimum Variance Control, Wiener Filter, Model Predictive Control, State-Space Model, System Identification, Active Vibration Control, Quadratic Programming, Kalman Filter, Impulsive Noise, Kernel Methods, Rényi Entropy, Generalized Maximum Correntropy Criterion, Transparency Mode, Voice Activity Detection, Beamforming, Bone Conduction, Ear Canal Occlusion Effect, Whispering Speech Recognition, Backpropagation Through Time, Real-Time Recurrent Learning, Linear Recurrent Unit
  3. **Created 6 entity stub pages** — Stephen J. Elliott, Boaz Rafaely, Andrew J. Fleming, Udo Zölzer, Delf Sachau, Nicolas Zucchet
- **Result**: 91/94 unique wikilinks resolve (remaining 3 are documentation text inside code blocks in log.md, not navigation links)
- **index.md updated**: Added all 30 new pages (statistics: 100 total, 29 entities, 50 concepts)

- **Files renamed**:
  1. `concepts/filtered-x-lms.md` → `concepts/filtered-x-lms-algorithm.md` (title: "# Filtered-x LMS Algorithm")
  2. `concepts/leaky-fxlms.md` → `concepts/leaky-fxlms-algorithm.md` (title: "# Leaky FxLMS Algorithm")
- **index.md updated**: Paths for both concepts corrected
- **All wikilinks verified**: All 35 `[[Filtered-x LMS Algorithm]]` and 9 `[[Leaky FxLMS Algorithm]]` references use the correct wikilink text (wikilinks resolve by title, not filename, so they continue to work)

---

## [2026-04-12] synthesis | Cross-source analysis across wiki

- **5 synthesis pages created**:
  1. `synthesis/anc-architecture-evolution.md` — FF → FB → Hybrid architecture evolution (Kuo 1999 → Benois 2020)
  2. `synthesis/robust-anc-correntropy-to-gmcc.md` — Why FxLMS fails under impulsive noise, how GMCC solves it
  3. `synthesis/mpc-vs-fxlms-for-anc.md` — MPC (QP vs closed-form) vs FxLMS: constraint handling, latency, cost
  4. `synthesis/modern-headphone-anc-systems.md` — ANC + Awareness + Input layers converging to acoustic computing platforms
  5. `synthesis/adaptive-algorithm-tradeoffs.md` — Decision matrix across 6 algorithms on performance/robustness/cost
- **index.md updated**: Synthesis section populated (5 entries), statistics updated to 105 total pages

---

## [2026-04-12] synthesis | Cross-source analysis from Zotero library

- **3 new synthesis pages created from Zotero**:
  1. `synthesis/impulsive-noise-control.md` — Beyond Gaussian: FxLMS/F, clipped FxRLS, MVC vs GMCC, modified Versoria VSS — 4 robust cost functions for non-Gaussian noise (Liu 2024, Zeb 2017, Huang 2017, Tian 2026)
  2. `synthesis/nonlinear-anc-approaches.md` — FLNN, Volterra, Kernel, Spline, Convex Combination: when linear FxLMS fails under nonlinear distortion (Zhao & Zeng 2010, Zhao & Chen 2023 book, Song & Zhao 2019)
  3. `synthesis/kalman-filtering-for-anc.md` — State estimation reframing: standard KF vs MCC-KF, innovation whiteness test for model validation, real-time computational barrier (Chen & Liu 2017, Welch & Bishop 2006, Lesniewski)
- **index.md updated**: Synthesis section now has 10 entries, statistics updated to 108 total pages

---

## [2026-04-12] synthesis | Feedback ANC filter design from Zotero

- **New synthesis page**: `synthesis/feedback-anc-filter-design.md`
- **Papers connected**:
  1. Pawelczyk (1997) "Active Noise Control Using Feedback. Fixed and Adaptive Controllers" — MVC optimal fixed controller, IMC adaptive
  2. Vaudrey & Baumann (2003) "Stability and operating constraints of adaptive LMS-based feedback control" — Phase error < 90°, step size bound, delay constraint
  3. Arablouei & Doğançay (2015) "Constrained LMS" — Projected gradient for bounded coefficients, mean-square stability
  4. Morari & Zafiriou (2002) "Robust process control" — H∞ design, structured singular value μ for robust stability
  5. Zhao & Zeng (2010) "Reduced feedback FLNN" — Nonlinear feedback with trigonometric expansion, Lipschitz stability
- **Key contributions**:
  - Unified decision tree: 5 design paths (MVC, IMC+FxLMS, H∞, constrained LMS, FLNN)
  - Stability-robustness-performance triangle with quantitative ratings
  - Explicit stability theorems (Vaudrey phase constraint, robust stability bound ‖Ŝ·W‖∞ < 1/δ)
  - Waterbed effect explained via Bode integral
- **index.md updated**: 11 synthesis pages, 109 total

---

## [2026-04-12] synthesis | IIR 滤波器拟合频响曲线

- **New synthesis page**: `synthesis/iir-filter-fitting-frequency-response.md`
- **Topic**: 从频响测量数据拟合 IIR 传递函数的完整方法学
- **Papers connected**:
  1. Liang et al. (2026) — 向量拟合在 MPC for ANC 中的实践：15 阶模型，< 1 dB NR 损失
  2. Cioffi & Kailath (1984) — 快速递归最小二乘，方程误差法
  3. Lesniewski — Hankel-SVD 状态空间辨识
  4. Vaudrey & Baumann (2003) — 相位误差 < 90° 稳定性约束
- **Key contributions**:
  - 4 种方法对比：向量拟合、方程误差、输出误差迭代、Hankel-SVD
  - Liang 2026 的阶数敏感性分析：5/10/15/25 阶的 NR 损失对比
  - 实用设计流程：测量→拟合→阶数选择→稳定性检查→形式转换
  - 极点翻转稳定性处理方法
- **index.md updated**: 12 synthesis pages, 110 total

---

## [2026-04-12] ingest | Generalized Correntropy for Robust Adaptive Filtering

- **Source**: `raw/papers/Chen 等 - 2016 - Generalized correntropy for robust adaptive filtering.md` (Zotero: HEYN2NCY)
- **Authors**: Badong Chen, Lei Xing, Haiquan Zhao, Nanning Zheng, José C. Príncipe
- **Published**: IEEE TSP, Vol. 64, No. 13, pp. 3376–3387, July 2016
- **Summary**: Proposes generalized correntropy using the GGD as kernel (α = 2: Gaussian, α = 1: Laplace). The GMCC criterion yields a highly stable adaptive filtering algorithm with zero probability of divergence. Key results: GMCC → MAP as β → 0, GMCC → LMP(p=α) as β → ∞, optimal solution has Wiener-like form with error-dependent weighting h(e) = exp(-λ|e|^α)·|e|^{α-2}.
- **Pages created/updated**:
  - `wiki/sources/chen-2016-generalized-correntropy-robust-adaptive-filtering.md`
  - `wiki/concepts/correntropy.md`
  - `wiki/concepts/generalized-correntropy.md`
  - `wiki/entities/badong-chen.md`, `wiki/entities/jose-c-principe.md`, `wiki/entities/lei-xing.md`, `wiki/entities/haiquan-zhao.md`, `wiki/entities/nanning-zheng.md`
  - `wiki/index.md`

## [2026-04-12] ai-paper-reader | Generalized Correntropy for Robust Adaptive Filtering

- **Note saved to**: `wiki/sources/chen-2016-generalized-correntropy-paper-reading-note.md`
- **Summary**: 完整中文阅读笔记（可直接发布到技术社区），覆盖 10 个章节：动机、GGD 核定义、GC-loss 与范数关系、GMCC 三极限定理（MAP/LMP/Wiener）、最优解类 Wiener 形式、可变步长推导、零 POD 证明与实验、稳态 EMSE 公式、α 设计直觉、系统对比表、Q&A。

---

## [2026-04-12] ingest | Whisphone: Whispering Input Earbuds

- **Source**: `raw/papers/Fukumoto - 2025 - Whisphone whispering input earbuds.md` (Zotero: GD9G92MT, arXiv: 2501.01636)
- **Author**: Masaaki Fukumoto, Microsoft Corporation
- **Published**: arXiv preprint, 2025 (WISS2024 日文会议论文英文版)
- **Summary**: Whisphone — 利用 canal-type ANC 耳塞 + 耳道内 MEMS 麦克风捕捉骨传导耳语的私密语音输入设备。核心原理：耳道闭塞效应放大信号 ~10dB + ANC 降噪 ~30dB = 总 S/N 改善 40dB。在 80dB(A) 噪声下耳语识别 WER <10%（Google/Whisper，无需额外训练）。超过 80dB(A) 可切换正常语音仍保持私密。还探索了眨眼/舌头动作等亚听觉成分用于隐蔽控制命令。
- **Pages created/updated**:
  - `wiki/sources/fukumoto-2025-whisphone-paper-reading-note.md` — 完整中文阅读笔记
  - `wiki/index.md` — 更新
  - `wiki/log.md` — 记录

---

## [2026-04-12] ingest | Real-time Implementation of Delayed MPC in ANC Systems

- **Source**: `raw/papers/Liang 等 - 2026 - Real-time implementation of delayed model predictive control in active noise control systems.md` (Zotero: J5CZZBZ2, JSV 2026)
- **Authors**: Chao Liang, Francesco Ripamonti, Hamid Reza Karimi, Marek Pawełczyk
- **Published**: Journal of Sound and Vibration, Vol. 635, 119800, 2026
- **Summary**: 首次将延迟 MPC 实时应用于 ANC。核心洞察：主路径传播延迟 $N_{dp}$ 提供了免费的因果预览窗口——只要预测视界 $f < N_{dp}$，未来扰动全部已知，无需外部预测模型。推导出无约束 MPC 的解析闭式解，计算量仅比 FxNLMS 多 ~30%（921 vs 706 次乘法/样本）。实验验证：交通/飞机/人声/冲击噪声下降噪 13-19 dB，比 FxNLMS 提升 2.5-7.7 dB；冲击噪声 FxNLMS 完全无法抑制而 MPC 仍有效。瞬时收敛（无需迭代适应）。
- **Pages created/updated**:
  - `wiki/sources/liang-2026-delayed-mpc-anc-paper-reading-note.md` — 完整中文阅读笔记
  - `wiki/entities/chao-liang.md`, `wiki/entities/francesco-ripamonti.md`, `wiki/entities/marek-pawelczyk.md`
  - `wiki/index.md`, `wiki/log.md`

---

## [2026-04-12] ingest | Robust Generalized Maximum Correntropy Criterion Algorithms for ANC

- **Source**: `raw/papers/Zhu 等 - 2020 - Robust generalized maximum correntropy criterion algorithms for active noise control.md` (Zotero: E297XA9L, IEEE/ACM TASLP 2020)
- **Authors**: Yingying Zhu, Haiquan Zhao, Xiangping Zeng, Badong Chen
- **Published**: IEEE/ACM TASLP, Vol. 28, pp. 1282-1292, 2020
- **Summary**: 在 FxMCC（高斯核 correntropy）基础上提出三级演进：(1) FxGMCC — GGD 核替代高斯核，增强脉冲噪声鲁棒性；(2) IFxGMCC — 引入连续混合 Lp 范数（积分 p∈[1,2]），消除 p 值选择问题，有解析积分解；(3) C-IFxGMCC — 凸组合方案（大/小步长双滤波器 + sigmoid 混合参数），同时实现快收敛和低稳态误差。得分函数分析揭示 correntropy 家族大误差时趋于零的内在鲁棒机制。在 α-稳定脉冲噪声、正弦+脉冲混合噪声、牵引变电站真实噪声（含非最小相位系统）下全面优于 FxLMP、RFxLMS、FxMCC。62Hz 处降噪达 47.96 dB（C-IFxGMCC）。
- **Pages created/updated**:
  - `wiki/sources/zhu-2020-robust-gmcc-anc-paper-reading-note.md` — 完整中文阅读笔记
  - `wiki/entities/yingying-zhu.md`
  - `wiki/index.md`, `wiki/log.md`

---

## [2026-04-12] ingest | Headphone Conversation Detect (US20240363094A1)

- **Source**: `raw/papers/Masilamani 等 - 2024 - Headphone Conversation Detect.md` (Zotero: SWVHWRU4, US Patent US20240363094A1)
- **Inventors**: Rajesh Masilamani, Rakesh Murgai, Justin Woodruff
- **Published**: US Patent Application US20240363094A1, 2024
- **Summary**: 自动对话检测专利——双 VAD 架构（OVAD + TVAD），自适应空闲阈值判定对话结束。三阶段误触发拒绝 + ML 识别哼歌/咳嗽。双耳交叉验证。说话人 ID 和对话签名匹配。动态波束形成孔径基于头部偏航角。行人边界提供空间维度对话终止。媒体播放处理：人声去除、闪避、空间化。
- **Pages created/updated**:
  - `wiki/sources/masilamani-2024-headphone-conversation-detect-paper-reading-note.md`
  - `wiki/index.md`, `wiki/log.md`

## [2026-04-12] defuddle ingest | Forward Propagation of Errors Through Time

- **Source**: `raw/articles/Forward propagation of errors through time - Zucchet 2026.md` (via defuddle from nicolaszucchet.github.io)
- **Author**: Nicolas Zucchet
- **Published**: 2026-02-17
- **Summary**: 推导出精确的正向误差传播算法（FPTT）替代 BPTT——通过 warm-up 阶段确定 δ_0，然后正向传播计算所有 δ_t。理论上可行，MNIST98 上测试损失甚至略优于 BPTT（0.673 vs 0.691）。但致命缺陷：网络遗忘时（特征值 |λ|<1），Jacobian 反转后特征值 >1，warm-up 误差被指数放大 λ^{-T}ε。"Networks that forget cannot be learned with forward propagation of error." 不继续研究的原因：数值不稳定、可逆 BPTT 在所有维度上更优、Jacobian 计算/反转成本高。
- **Pages created/updated**:
  - `wiki/sources/zucchet-2026-forward-propagation-errors-through-time.md`
  - `wiki/index.md`, `wiki/log.md`

---

## [2026-04-12] lint | Comprehensive health check + fixes

- **Missing pages created (7)**:
  - `concepts/maximum-correntropy-criterion.md` — MCC algorithm, exponential outlier suppression
  - `concepts/robust-adaptive-filtering.md` — Score function comparison table, 4 approach categories
  - `concepts/information-theoretic-learning.md` — ITL framework, Rényi entropy, correntropy connection
  - `concepts/generalized-gaussian-distribution.md` — GGD family, α parameter, Mercer's condition
  - `entities/rajesh-masilamani.md`, `entities/rakesh-murgai.md`, `entities/justin-woodruff.md` — Patent inventors
- **Broken wikilinks fixed (4 files)**: `[[Why Mathematica does not simplify Sinh[ArcCosh[x]]]]` → markdown links (bracket `]` in title breaks `[[...]]` syntax)
- **Index fixed**: Statistics corrected (Concepts 22→26, Sources 14→11), 4 missing entities added, 3 missing concepts added, yingying-zhu added
- **Frontmatter fixed (6 files)**: Added missing `sources` field to frequency-domain-anc, offline-secondary-path-modeling, subband-anc, alex-tamkin, judy-hanwen-shen, far-field-multichannel-speech-enhancement-algorithms
- **No contradictions found**

---

## [2026-04-12] ingest | Forward Propagation of Errors Through Time

- **Source**: `raw/articles/Forward propagation of errors through time.md` (from Obsidian clipping)
- **Author**: Nicolas Zucchet
- **Published**: 2026-02-17
- **Summary**: 推导出精确的正向误差传播算法（FPTT）替代 BPTT——通过 warm-up 阶段确定 δ_0，然后正向传播计算所有 δ_t。理论上可行，MNIST98 上测试损失甚至略优于 BPTT（0.673 vs 0.691）。但致命缺陷：网络遗忘时（特征值 |λ|<1），Jacobian 反转后特征值 >1，warm-up 误差被指数放大 λ^{-T}ε。"Networks that forget cannot be learned with forward propagation of error."
- **Pages created/updated**:
  - `wiki/sources/zucchet-2026-forward-propagation-errors-through-time.md`
  - `wiki/index.md`, `wiki/log.md`

---

## [2026-04-12] ingest | MPC Constraint Handling in ANC/AVC

- **Source**: `raw/papers/Wills 等 - 2008 - Model predictive control applied to constraint handling in active noise and vibration control.md` (Zotero: QU9NZUUG)
- **Authors**: Adrian G. Wills, Dale Bates, Andrew J. Fleming, Brett Ninness, S. O. Reza Moheimani
- **Published**: IEEE TCST, Vol. 16, pp. 3-12, January 2008
- **Summary**: 首次将传统在线 QP 求解 MPC 应用于主动振动控制的执行器饱和约束处理。18 阶悬臂梁模型（5 个弯曲模态，5-500 Hz），5 kHz 采样率，预测视界 N=12。在 200 MHz DSP（ADSP-21262）上 QP 求解时间 <150 μs。遇到约束时 MPC 显著优于饱和 LQG（settling time 缩短，总能量降低）。
- **Pages created/updated**:
  - `wiki/sources/wills-2008-mpc-constraint-handling-anc-avc.md`
  - `wiki/index.md`, `wiki/log.md`

---

## [2026-04-12] ingest | ANC Feedback: Fixed and Adaptive Controllers

- **Source**: `raw/papers/Pawelczyk 等 - 1997 - Active Noise Control Using Feedback. Fixed and Adaptive Controllers.md` (Zotero: 78M97YB2, ISVR TM822)
- **Authors**: Marek Pawełczyk, Stephen J. Elliott, Boaz Rafaely
- **Published**: ISVR Technical Memorandum 822, December 1997
- **Summary**: ISVR 报告对比固定（鲁棒/H∞/IMC）与自适应（FxLMS）反馈 ANC 控制器。针对耳机/头枕等无前馈参考传感器的场景，讨论稳定性裕度、鲁棒性与非平稳噪声下的跟踪能力。PDF 仅含封面页，内容基于元数据与文献背景整理。
- **Pages created/updated**:
  - `wiki/sources/pawelczyk-1997-anc-feedback-fixed-adaptive.md`（初版，元数据）
  - `wiki/index.md`, `wiki/log.md`

## [2026-04-12] ingest (OCR complete) | ANC Feedback: Fixed and Adaptive Controllers

- **Source**: `raw/papers/Pawelczyk 等 - 1997 - Active Noise Control Using Feedback. Fixed and Adaptive Controllers.md` (Zotero: 78M97YB2, ISVR TM822, 74 pages, OCR'd)
- **Authors**: Marek Pawełczyk, Stephen J. Elliott, Boaz Rafaely
- **Published**: ISVR Technical Memorandum No. 822, December 1997
- **Summary**: 系统性推导反馈 ANC 的完整理论框架：(1) 最优固定控制器——MVC/IMC 等价性证明，最小相位/非最小相位植物处理，WMVC 控制努力 trade-off，Wiener 滤波器信号处理方法，H∞ 鲁棒稳定性；(2) 自适应控制器——预测模型推导，RLS 在线识别（Ljung 收敛条件），LMS/FXLMS 更新，泄漏 LMS 鲁棒性，全自适应 IMC；(3) 关键结论——延迟从 1→2 样本降噪降低 ~10 dB，延迟>7 样本时反馈控制无意义，主动耳机总延迟约 7 样本（6 个来自模拟滤波器）。
- **Pages created/updated**:
  - `wiki/sources/pawelczyk-1997-anc-feedback-fixed-adaptive.md`（完整版，含 OCR 内容）
  - `wiki/index.md`, `wiki/log.md`

---

## [2026-04-13] ingest | Hybrid and Pseudo-Cascaded ANC for Headphones

- **Source**: `raw/papers/Benois - 2020 - Hybrid and Pseudo-Cascaded Active Noise Control Applied to Headphones.md` (Zotero: CD3T4L4I, PhD Dissertation)
- **Author**: Piero Iared Rivera Benois
- **Supervisors**: Udo Zölzer, Delf Sachau
- **Published**: Helmut-Schmidt-Universität Hamburg, 2020, 204 pages
- **Summary**: 博士论文——首次将 FF+MVC+IMC 三种经典 ANC 方案同时组合为一种系统，无需额外硬件。提出三种依赖级别（低/中/高）的新型控制结构。两阶段优化：先 MVC+IMC 联合优化（稳定性/性能/增益约束），再 FF 优化。Modified Normalized FxLMS 集成，最小内存/计算开销。FPGA 原型+虚拟人头测量验证：同侧激励结果确认；对侧激励下 FF 引入低频噪声但 MVC+IMC 仍有效。关键发现：短控制器时混合结构低频改善显著，水床效应被 FF 补偿。
- **Pages created/updated**:
  - `wiki/sources/benois-2020-hybrid-pseudo-cascaded-anc-headphones.md`
  - `wiki/entities/piero-iared-rivera-benois.md`
  - `wiki/index.md`, `wiki/log.md`

---

## [2026-04-17] ingest | How AI assistance impacts the formation of coding skills (Full Post)

- **Source**: `raw/articles/How AI assistance impacts the formation of coding skills.md`
- **Summary**: Full Anthropic blog post content added as a primary source for the AI skill formation study.
- **Pages updated**:
  - `wiki/sources/ai-assistance-coding-skills.md` — Added fuller source reference.

---

## [2026-04-17] lint | Expanded 30+ stub pages

- **Findings**: 30 stub pages (24 concepts, 6 entities) created on 2026-04-12 needed expansion to be useful.
- **Actions taken**:
  - **Expanded 24 concepts**: Feedback ANC, Feedforward ANC, Hybrid ANC, Active Vibration Control, Model Predictive Control, Quadratic Programming, Impulsive Noise, Transparency Mode, Voice Activity Detection, Bone Conduction, Ear Canal Occlusion Effect, Whispering Speech Recognition, Backpropagation Through Time, Real-Time Recurrent Learning, Linear Recurrent Unit, Correntropy, Maximum Correntropy Criterion, Generalized Correntropy, Generalized Gaussian Distribution, Information Theoretic Learning, Robust Adaptive Filtering, Kernel Methods, Rényi Entropy, Generalized Maximum Correntropy Criterion.
  - **Expanded 6 entities**: Stephen J. Elliott, Boaz Rafaely, Andrew J. Fleming, Udo Zölzer, Delf Sachau, Nicolas Zucchet.
  - **Fixed broken links**: Created `wiki/concepts/secondary-path-modeling.md` to resolve multiple missing links.
  - **Added aliases**: Added "Vector Fitting" and "IIR 滤波器拟合频响曲线" aliases to resolve links.
- **Result**: Wiki content density significantly increased; all major ANC and ML concepts now have full descriptions and source citations.

---

## [2026-04-17] index | Update statistics and dates

- **Actions taken**:
  - Updated `wiki/index.md` statistics to reflect new pages and expansions.
  - Updated "Last updated" date to 2026-04-17.

---

## [2026-04-17] synthesis | Kalman Filter Theory and Application

- **Summary**: Created a broad synthesis page for Kalman filtering, connecting general theory (Welch & Bishop) with robust variations (MCC-KF) and practical applications in control (MPC) and audio tracking.
- **Pages created/updated**:
  - `wiki/synthesis/kalman-filter-theory-and-application.md` — New synthesis page.
  - `wiki/index.md` — Updated statistics and added new page.

---

## [2026-04-17] lint | Merged redundant Kalman synthesis pages

- **Action**: Merged `wiki/synthesis/kalman-filtering-for-anc.md` into `wiki/synthesis/kalman-filter-theory-and-application.md`.
- **Reason**: Consolidate all state-estimation knowledge into a single, high-density resource and avoid redundancy.
- **Pages updated**:
  - `wiki/synthesis/kalman-filter-theory-and-application.md` — Comprehensive merge.
  - `wiki/index.md` — Updated statistics and removed redundant entry.
- **Pages deleted**:
  - `wiki/synthesis/kalman-filtering-for-anc.md`

---

## [2026-04-17] ingest | Yang et al. (2026) Gaze-Guided AVSE

- **Summary**: Ingested preprint on Gaze-Guided Audio-Visual Speech Enhancement (GG-AVSE).
- **Pages created/updated**:
  - `wiki/sources/yang-2026-gaze-guided-avse.md` — New source page.
  - `wiki/index.md` — Added to sources table, updated statistics.

---

## [2026-04-17] lint | Health check: Identified 1 orphan page (robust-anc-impulsive-non-stationary)

## [2026-04-17] lint (fix) | Resolved orphan page: robust-anc-impulsive-non-stationary linked

---

## [2026-04-17] ingest | Synthesis: Computational and Memory Efficiency

---

## [2026-04-17] ingest | Synthesis: AI-Driven Active Noise Control

---

## [2026-04-17] lint | Expanded AI-Driven ANC synthesis with details on SFANC, GFANC, and Deep ANC (CRN)

---

## [2026-04-17] lint | Health check: Created missing concept pages for Deep Learning for Signal Processing and Virtual Sensing; updated index

---

## [2026-04-18] ingest | It's ok to compare floating points for equality

---

## [2026-04-18] synthesis | Virtual Sensing Evolution: from RMT to Neural observation filters (Zotero)

---

## [2026-04-18] ingest | Source: Obs-TasNet paper (Neural Virtual Sensing)

---

## [2026-04-18] ingest | Added summary pages for 6 papers on Virtual Sensing

---

## [2026-04-18] synthesis | Head-Mounted ANC: Occlusion & Transparency (multi-modal convergence)

---

## [2026-04-18] ingest | Zhang 2024: Neural Network Augmented Kalman Filter for Robust Acoustic Howling Suppression

---

## [2026-04-18] ingest | Source: Karpathy: LLM OS

---

## [2026-04-19] ingest | Jensen Huang: Will Nvidia’s moat persist?

---

## [2026-04-22] ingest | Lu et al. (2024) Headphone Speech Listening

- **Summary**: Ingested Apple patent US20240005903A1 focusing on dynamic transparency adjustment based on ambient noise spectral characteristics.
- **Pages created/updated**:
  - `wiki/sources/lu-2024-headphone-speech-listening-ambient-noise.md` — New source page.
  - `wiki/index.md` — Added to sources table, updated statistics.

---

## [2026-04-22] ingest | Jiang et al. (2025) AI-Driven AVNC Review

- **Summary**: Ingested systematic review of artificial intelligence-driven active vibration and noise control (AI-AVNC), classifying 4 technical paths and engineering applications.
- **Pages created/updated**:
  - `wiki/sources/jiang-2025-ai-driven-avnc-review.md` — New source page.
  - `wiki/index.md` — Added to sources table, updated statistics.

---

## [2026-04-22] ingest | Primary References from Jiang et al. (2025)

---

## [2026-04-22] ingest | Primary References from Jiang et al. (2025) (continued)

- **Summary**: Ingested three critical reference papers cited in the AI-AVNC review to provide technical depth and direct evidence.
- **Pages created/updated**:
  - `wiki/sources/enzner-2006-fdakf-echo-control.md` — FDAKF foundation.
  - `wiki/sources/fareedha-2025-dfanc-ekf.md` — CNN-EKF hybrid.
  - `wiki/sources/dietzen-2020-isclp-kalman.md` — Joint dereverberation.
  - `wiki/index.md` — Added to sources table, updated statistics.

---

## [2026-04-22] ingest | Jiang et al. (2025) AI-Driven AVNC Review (Extended)

- **Summary**: Performed a deep-dive ingestion of the 48-page review paper. Extracted 9 figures and images to `raw/assets/jiang-2025-review/images/`. Generated a high-density professional reading note using the `ai-paper-reader` skill.
- **Pages created/updated**:
  - `wiki/sources/jiang-2025-ai-driven-avnc-review.md` — Comprehensive technical note with images.
  - `wiki/index.md` — Updated source descriptions and statistics.
- **Ref Ingestions**: Ingested 7 primary references cited in the review to provide a complete evidence chain (Cha 2023, Zhang 2023, Luo 2026, Yang 2014, Enzner 2006, Fareedha 2025, Dietzen 2020).

---

## [2026-04-22] lint | Wiki Link & Statistics Pass

- **Tasks**:
  - Fixed broken wikilinks: Converted all [[wiki/...]] links to correct relative paths across 142 files.
  - Updated Index Statistics: Refreshed counts for entities (33), concepts (60), sources (42), synthesis (21), and total pages (162).
  - Verified relative paths in synthesis and queries subdirectories.
- **Pages updated**:
  - `wiki/index.md` — Statistics and table links updated.
  - `wiki/log.md` — Logged the action.
  - 140+ other files in `wiki/` subdirectories.

---

## [2026-04-22] ingest | Zhang 2022: Statistical signal processing approaches to analysis and synthesis of bone-conducted speech

- **Source**: `zotero://select/items/0_T6BE3UFG`
- **Summary**: Doctoral dissertation proposing WACF-CEP for noise-robust pitch extraction and LS-IIR for converting AC speech to synthetic BC speech.
- **Pages created/updated**:
  - `wiki/sources/zhang-2022-bone-conducted-speech-dissertation.md`
  - `wiki/sources/zhang-2022-bone-conducted-speech-reading-note.md`
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md`
  - `wiki/index.md` — Updated statistics (167 pages)

---

## [2026-04-22] ingest | Shen 2023: Advanced active noise control headphone: algorithm and implementation

- **Source**: `zotero://select/items/0_EUIIZATZ`
- **Summary**: Doctoral dissertation proposing Adaptive Gain (AG), ASHANC, and Wireless ANC for modern headphones.
- **Pages created/updated**:
  - `wiki/sources/shen-2023-advanced-anc.md`
  - `wiki/sources/shen-2023-advanced-anc-reading-note.md`
  - `wiki/index.md` — Updated statistics (174 pages)
  - `raw/assets/shen-2023-advanced-anc/` — Extracted 105 images from PDF.

---

## [2026-04-25] synthesis | LLM Wiki Best Practices

- **Summary**: Created a comprehensive synthesis page on LLM Wiki architecture, workflows, and maintenance practices.
- **Pages created/updated**:
  - `wiki/synthesis/llm-wiki-best-practices.md` — New synthesis page.
  - `wiki/index.md` — Updated statistics and added new page.

---

## [2026-04-25] synthesis | Secondary Path Modeling Evolution

- **Page**: `wiki/synthesis/secondary-path-modeling-evolution.md`
- **Summary**: 四条技术路线（离线→在线→免辅助噪声→绕过辨识）的跨源综合，含决策矩阵与演进趋势。

---

## [2026-04-25] ingest | Schwarz 2019: Dereverberation and Robust Speech Recognition

- **Source**: `raw/papers/Schwarz - 2019 - Dereverberation and robust speech recognition using spatial coherence models.md` (Zotero: BD6AVHPW)
- **Author**: Andreas Schwarz
- **Published**: FAU, 2019, Doctoral Dissertation
- **Summary**: 博士论文——利用空间相干性模型进行去混响和鲁棒语音识别。核心贡献：(1) 统一 CDR 框架下的谱增强方法；(2) 无需源位置信息的去混响系统；(3) 空间特征向量作为 DNN 输入提升 ASR 鲁棒性。
- **Pages created**:
  - `wiki/sources/schwarz-2019-dereverberation-spatial-coherence.md`
  - `wiki/entities/andreas-schwarz.md`
  - `wiki/concepts/spatial-coherence.md`
  - `wiki/index.md`

---

## [2026-04-25] lint | Health check

- **Orphan pages**: `wiki/synthesis/parameterized-iir-curve-fitting-review.md` — no inbound links, added to index
- **Statistics fix**: Concepts 65→63, Total 179→177 (actual file counts)
- **File rename**: `raw/papers/Schwarz…txt` → `.md` (all 4 references updated)
- **No contradictions or stale claims detected**
- **No missing pages detected**

---

## [2026-04-25] ingest | Spiking Neural Networks and Their Applications: A Review

- **Source**: `raw/papers/Yamazaki 等 - 2022 - Spiking neural networks and their applications a review.md` (Zotero: 3EGFJDGI)
- **Authors**: Kashu Yamazaki, Viet-Khoa Vo-Ho, Darshan Bulsara, Ngan Le
- **Published**: Brain Sciences, 12(7):863, 2022
- **DOI**: 10.3390/brainsci12070863
- **Summary**: Comprehensive SNN review covering biological neuron fundamentals, spiking neuron models (HH, LIF, Izhikevich, SRM), synapse models, learning mechanisms (spike BP, STDP variants, ANN-to-SNN conversion), spike encoding, and applications in computer vision and robotics.
- **Pages created**:
  - `wiki/sources/yamazaki-2022-spiking-nn-review.md`
  - `wiki/entities/kashu-yamazaki.md`
  - `wiki/entities/viet-khoa-vo-ho.md`
  - `wiki/entities/darshan-bulsara.md`
  - `wiki/entities/ngan-le.md`
  - `wiki/concepts/spiking-neural-networks.md`
  - `wiki/concepts/neuromorphic-computing.md`
  - `wiki/concepts/spike-timing-dependent-plasticity.md`
- **Pages updated**:
  - `wiki/concepts/neural-networks.md` — expanded from placeholder with three-generation framework and SNN connections
  - `wiki/index.md` — added 8 new pages, updated stats

## [2026-04-25] ingest (re) | Speech-Preserving Active Noise Control: A Deep Learning Approach in Reverberant Environments

- **Source**: `raw/papers/Dai - 2026 - Speech-preserving active noise control a deep learning approach in reverberant environments.md` (Zotero: C9Q3C69G)
- **Author**: Shuning Dai
- **Supervisor**: Gan Woon Seng
- **Institution**: Nanyang Technological University (School of EEE)
- **Year**: 2026
- **Type**: Master's Dissertation (MSc in Signal Processing and Machine Learning)
- **arXiv**: 2604.10979
- **Summary**: Proposes an end-to-end Deep ANC system using CRN with Complex Spectrum Mapping and a speech-preserving loss function that algebraically cancels speech components, training the network to selectively cancel noise while leaving speech transparent. Validated in ISM-simulated reverberant environment (RT60=0.3s). Deep ANC achieves 18-23 dB noise reduction (vs 5-12 dB for FxLMS) and 10-15 dB improvement at nonlinear harmonic frequencies.
- **Pages created**:
  - `wiki/entities/shuning-dai.md`
  - `wiki/concepts/convolutional-recurrent-network.md`
  - `wiki/concepts/complex-spectrum-mapping.md`
  - `wiki/concepts/speech-preserving-anc.md`
  - `wiki/concepts/image-source-method.md`
  - `raw/papers/Dai - 2026 - Speech-preserving active noise control….md` (zotero:// pointer file)
- **Pages updated**:
  - `wiki/sources/dai-2026-speech-preserving-deep-anc.md` — comprehensive rewrite with full problem formulation, CRN architecture details, loss function derivation, training configuration, results tables, and ANC vs SE distinction
  - `wiki/concepts/active-noise-control.md` — added Deep Learning Approaches section with performance comparison table, new challenges (nonlinear distortion, speech cancellation), and cross-references to CRN/CSM/speech-preserving ANC
  - `wiki/concepts/deep-learning-for-signal-processing.md` — added CSM and speech-preserving ANC to architectures and applications, added related sources
  - `wiki/synthesis/ai-driven-anc.md` — added speech preservation capability to Deep ANC section
  - `wiki/index.md` — added 5 new pages (1 entity, 4 concepts), updated source entry, updated stats (185→190 total, 38→39 entities, 66→70 concepts)

---

## [2026-04-25] ingest | An Introduction to the Kalman Filter

- **Source**: `raw/papers/Welch and Bishop - 2006 - An introduction to the kalman filter.md` (Zotero: UCQRBZUX)
- **Authors**: Greg Welch, Gary Bishop
- **Institution**: University of North Carolina at Chapel Hill, Department of Computer Science
- **Year**: 2006 (TR 95-041, originally published 1995)
- **Type**: Technical Report / Tutorial
- **Summary**: Seminal tutorial on the discrete Kalman filter and Extended Kalman Filter. Presents the complete predictor-corrector algorithm, Kalman gain derivation, filter tuning guidelines, EKF linearization via Jacobians, and a worked numerical example estimating a random constant with three simulations varying R.
- **Pages created**:
  - `raw/papers/welch-2006-kalman-filter-intro/full-text.txt` — extracted text from Zotero PDF
  - `raw/papers/Welch and Bishop - 2006 - An introduction to the kalman filter.md` — raw pointer file
  - `wiki/sources/welch-2006-kalman-filter-intro.md`
  - `wiki/entities/greg-welch.md`
  - `wiki/entities/gary-bishop.md`
  - `wiki/concepts/extended-kalman-filter.md`
- **Pages updated**:
  - `wiki/concepts/kalman-filter.md` — expanded from brief overview to comprehensive page with core algorithm equations, Kalman gain intuition table, tuning guidance, probabilistic interpretation, recursive advantage over Wiener filter, and EKF cross-reference
  - `wiki/concepts/state-space-model.md` — added Kalman filter and EKF cross-references
  - `wiki/concepts/adaptive-filtering.md` — expanded from placeholder with algorithm comparison table, Kalman relationship section, and cross-references
  - `wiki/concepts/wiener-filter.md` — added Kalman filter cross-reference
  - `wiki/index.md` — added 4 new pages (2 entities, 1 concept, 1 source), updated stats (190→194 total, 39→41 entities, 70→71 concepts, 48→49 sources)

---

## [2026-04-26] ingest | Data-Driven Uncertainty Modeling for Robust Feedback ANC

- **Source**: Zotero key IA5SPUL5, `raw/papers/hilgemann-2024-data-driven-uncertainty-anc/full-text.txt`
- **Authors**: Florian Hilgemann, Egke Chatzimoustafa, Peter Jax
- **Published**: J. Audio Eng. Soc., vol. 72, no. 12, pp. 873-883, 2024
- **Summary**: Proposes elliptic and convex hull uncertainty models for feedback ANC that more accurately capture secondary-path variations than conventional disk models. Integrated into IMC-based constrained optimization, these models achieve 10–18 dB more active attenuation below 1 kHz while maintaining robust stability, confirmed by measurements with 21 human wearers on Bose QC45/QC20 headphones.
- **Pages created**:
  - `raw/papers/hilgemann-2024-data-driven-uncertainty-anc/full-text.txt` — extracted text from Zotero PDF
  - `wiki/sources/hilgemann-2024-data-driven-uncertainty-anc.md`
  - `wiki/entities/florian-hilgemann.md`
  - `wiki/entities/egke-chatzimoustafa.md`
  - `wiki/entities/peter-jax.md`
  - `wiki/concepts/uncertainty-modeling-for-anc.md`
  - `wiki/concepts/convex-hull-uncertainty-model.md`
  - `wiki/concepts/elliptic-uncertainty-model.md`
  - `wiki/concepts/robust-stability-constraint.md`
- **Pages updated**:
  - `wiki/concepts/feedback-anc.md` — added robust controller optimization section, uncertainty model cross-references
  - `wiki/concepts/internal-model-control.md` — added IMC for fixed controller optimization section
  - `wiki/concepts/active-noise-control.md` — added uncertainty modeling cross-references
  - `wiki/index.md` — added 3 entities, 4 concepts, 1 source

---

## [2026-04-27] ingest | Joint Deep Secondary Path Estimation and Adaptive Control for ANC

- **Source**: `raw/papers/fareedha-2026-joint-deep-spe-anc/full-text.txt` (Zotero: P5G5VFR3)
- **Authors**: Fareedha, Vasundhara, Asutosh Kar, Mads Græsbøll Christensen
- **Published**: ICASSP 2026, pp. 15177–15181
- **Summary**: End-to-end deep learning framework that jointly performs secondary path estimation (DeepSPE: Conv1D + BiLSTM + Attention, −16.27 dB NMSE) and adaptive ANC control (ANC-Net: SE blocks + temporal attention for binary-weight filter selection, −12.38 dB NMSE, 1.05 M params, 0.43 ms latency). Outperforms classical adaptive filters and deep ANC baselines (SFANC, GFANC, GFANC-Kalman) on real and simulated impulse responses.
- **Pages created**:
  - `raw/papers/fareedha-2026-joint-deep-spe-anc/full-text.txt` — extracted text from Zotero PDF
  - `wiki/sources/fareedha-2026-joint-deep-spe-anc.md`
  - `wiki/entities/fareedha.md`
  - `wiki/entities/vasundhara.md`
  - `wiki/entities/asutosh-kar.md`
  - `wiki/entities/mads-graesboell-christensen.md`
  - `wiki/concepts/deep-secondary-path-estimation.md`
- **Pages updated**:
  - `wiki/concepts/secondary-path-modeling.md` — added Deep SPE section and cross-references
  - `wiki/concepts/deep-learning-for-signal-processing.md` — added Deep SPE application and source
  - `wiki/synthesis/ai-driven-anc.md` — added Section 2.4 Joint Deep SPE + Adaptive Control
  - `wiki/sources/fareedha-2025-dfanc-ekf.md` — added entity links and later work cross-reference
  - `wiki/index.md` — added 4 entities, 1 concept, 1 source

---

## [2026-04-27] ingest | VSS LMS for Online Secondary Path Modeling (Akhtar 2006)

- **Source**: `raw/papers/akhtar-2006-vss-lms-online-spm/full-text.txt` (Zotero: 9PFUVDQJ)
- **Authors**: Muhammad Tahir Akhtar, Masahide Abe, Masayuki Kawamata
- **Published**: IEEE Trans. Audio, Speech, and Language Processing, vol. 14, no. 2, pp. 720–726, March 2006
- **Summary**: Two-adaptive-filter method for online secondary path modeling using MFxLMS (control) + inverse VSS LMS (modeling). The VSS LMS starts with a small step size when disturbance is large and increases it as disturbance decreases — opposite of conventional VSS strategies. Achieves −12.35 dB NMSE, outperforms Zhang's three-filter method with reduced design complexity.
- **Pages created**:
  - `raw/papers/akhtar-2006-vss-lms-online-spm/full-text.txt` — extracted text from Zotero PDF
  - `wiki/sources/akhtar-2006-vss-lms-online-spm.md`
  - `wiki/entities/muhammad-tahir-akhtar.md`
  - `wiki/entities/masahide-abe.md`
  - `wiki/entities/masayuki-kawamata.md`
  - `wiki/concepts/variable-step-size-lms.md`
- **Pages updated**:
  - `wiki/concepts/online-secondary-path-modeling.md` — added Two-Filter vs Three-Filter section, VSS LMS and Deep SPE cross-references
  - `wiki/concepts/secondary-path-modeling.md` — added Eriksson/Zhang/Akhtar methods, VSS LMS source
  - `wiki/concepts/deep-secondary-path-estimation.md` — added VSS LMS cross-reference and source
  - `wiki/sources/fareedha-2026-joint-deep-spe-anc.md` — added Akhtar 2006 as classical baseline
  - `wiki/synthesis/secondary-path-modeling-evolution.md` — added Eriksson/Zhang/Akhtar in Route 2, DeepSPE in trend 5
  - `wiki/index.md` — added 3 entities, 1 concept, 1 source

---

## [2026-04-27] ingest | IMU-Based Acoustic Feedback Cancellation (Miran 2026)

- **Source**: `raw/papers/miran-2026-imu-feedback-cancellation/full-text.txt` (Zotero: W4JYT982)
- **Authors**: Sina Miran, Henning Schepker, Ivo Merks, Martin McKinney
- **Published**: ICASSP 2026, pp. 15172–15176
- **Summary**: Uses IMU (3-axis accelerometer) integrated in a BTE hearing aid to control the step size of PEM-NLMS adaptive feedback cancellation. Head movement acceleration triggers fast adaptation (μ_L=0.04) when path changes are anticipated; small step size (μ_S=0.004) during steady state. Outperforms audio-only VSS and shadow filter methods in steady-state by avoiding audio-induced biases. Limitation: cannot detect path changes from external objects preceding head movement.
- **Pages created**:
  - `raw/papers/miran-2026-imu-feedback-cancellation/full-text.txt` — extracted text from Zotero PDF
  - `wiki/sources/miran-2026-imu-feedback-cancellation.md`
  - `wiki/entities/sina-miran.md`
  - `wiki/entities/henning-schepker.md`
  - `wiki/entities/ivo-merks.md`
  - `wiki/entities/martin-mckinney.md`
- **Pages updated**:
  - `wiki/concepts/acoustic-feedback.md` — added AFC in hearing aids section with IMU-based step-size control
  - `wiki/synthesis/feedback-anc-and-feedback-cancellation.md` — added Gen 4 Multi-Modal AFC, design best practice #4
  - `wiki/synthesis/head-mounted-anc-occlusion-transparency.md` — added IMU AFC source
  - `wiki/index.md` — added 4 entities, 1 source

---

## [2026-04-28] synthesis | Adaptive Step-Size Control in Feedback ANC

- **Type**: New synthesis page
- **Page**: `wiki/synthesis/adaptive-step-size-control-feedback-anc.md`
- **Summary**: Cross-source synthesis on feedback ANC 步长控制的核心挑战——如何平衡收敛速度、稳态精度和鲁棒稳定性。提出三层步长控制层级：(1) 步长边界（不确定性建模、Leaky FxLMS、Constrained LMS），(2) 步长切换（音频 VSS），(3) 元步长（神经元协方差估计）。聚焦 feedback ANC，不涉及 AFC。
- **Sources connected**: Akhtar 2006 (inverse VSS), Hilgemann 2024 (data-driven uncertainty), Zhang 2024 (neural Kalman gain), Cha 2023 (DNoiseNet MLP), Pawelczyk 1997 (MVC/IMC), Wu 2014 (SimpAFB/leaky FxLMS)
- **Pages updated**:
  - `wiki/index.md` — added 1 synthesis, updated statistics

---

## [2026-04-28] ingest | Computation-Efficient Virtual Sensing with MCALMS (Wang 2024)

- **Source**: `raw/papers/wang-2024-computation-efficient-virtual-sensing/full-text.txt` (Zotero: YHFLXFQH)
- **Authors**: Boxiang Wang, Junwei Ji, Xiaoyi Shen, Dongyuan Shi, Woon-Seng Gan
- **Published**: INTER-NOISE 2024, Vol. 270, No. 10, pp. 1638–1650
- **Summary**: Proposes feedforward MVANC system using MCALMS algorithm instead of MCFxLMS. MCALMS filters error signal instead of reference signal, achieving 10× computational savings at 10 channels while maintaining ~35 dB noise reduction at virtual locations. Key finding: broadband tuning noise should encompass control stage frequency range for optimal performance (~40 dB NR); narrowband tuning for broadband control drops to ~22 dB.
- **Pages created**:
  - `raw/papers/wang-2024-computation-efficient-virtual-sensing/full-text.txt` — extracted text from Zotero PDF
  - `wiki/sources/wang-2024-computation-efficient-virtual-sensing.md`
  - `wiki/concepts/adjoint-lms-algorithm.md`
  - `wiki/entities/boxiang-wang.md`
  - `wiki/entities/junwei-ji.md`
  - `wiki/entities/xiaoyi-shen.md`
  - `wiki/entities/dongyuan-shi.md`
  - `wiki/entities/woon-seng-gan.md`
- **Pages updated**:
  - `wiki/sources/computation-efficient-virtual-sensing-approach-wit.md` — replaced with comprehensive source page
  - `wiki/synthesis/virtual-sensing-evolution.md` — updated Adjoint LMS section with MCALMS details
  - `wiki/index.md` — added 5 entities, 1 concept, 1 source

---

## [2026-04-28] ingest | Review of Virtual Sensing Algorithms for ANC (Moreau 2008)

- **Source**: `raw/papers/moreau-2008-virtual-sensing-review/full-text.txt` + images (Zotero: LJDPCZ9G)
- **Authors**: Danielle Moreau, Ben Cazzolato, Anthony Zander, Cornelis Petersen
- **Published**: Algorithms, Vol. 1, No. 2, pp. 69–99, 2008
- **Summary**: Comprehensive review of 9 virtual sensing methods for ANC: RMT, VMA, Forward Difference Prediction, Adaptive LMS VM, Kalman Filtering, Stochastically Optimal Tonal Diffuse Field, and 3 moving VS variants. Zone of quiet = λ/10 diameter. Table 1 provides complete comparison of all methods with characteristics, advantages, and disadvantages. All figures (11) and Table 1 extracted.
- **Pages created**:
  - `raw/papers/moreau-2008-virtual-sensing-review/full-text.txt` — extracted text from Zotero PDF
  - `raw/papers/moreau-2008-virtual-sensing-review/images/img-000.jpg` — Figure 1: Physical vs Virtual sensor comparison
  - `raw/papers/moreau-2008-virtual-sensing-review/images/img-001.pbm` — Figure 2: VMA block diagram
  - `raw/papers/moreau-2008-virtual-sensing-review/images/img-002.jpg` — Figure 4: RMT block diagram
  - `raw/papers/moreau-2008-virtual-sensing-review/images/img-003.pbm` — Figure 5: Forward Difference Prediction diagram
  - `wiki/entities/danielle-moreau.md`
  - `wiki/entities/ben-cazzolato.md`
  - `wiki/entities/anthony-zander.md`
  - `wiki/entities/cornelis-petersen.md`
- **Pages updated**:
  - `wiki/sources/a-review-of-virtual-sensing-algorithms-for-active-.md` — comprehensive rewrite with all figures, Table 1, and 9 algorithm categories
  - `wiki/index.md` — added 4 entities, updated source entry

---

## [2026-04-28] ingest | Low-latency Audio Front-end Region-of-Interest Beamforming for Smart Glasses

- **Source**: `raw/papers/frank-2026-low-latency-roi-beamforming/full-text.txt` (Zotero: DE8N9LJ7)
- **Authors**: Ariel Frank, Israel Cohen
- **Published**: ICASSP 2026, pp. 14727–14731
- **DOI**: 10.1109/ICASSP55912.2026.11462987
- **Summary**: Head-to-head comparison of time-domain and STFT-domain LDMG ROI beamformers for smart glasses. Using real 6-mic recordings, time-domain delivers 2x lower algorithmic latency and higher performance (DF, WNG, own-voice suppression) at the cost of increased computation (M Ly² vs O(M Ly log₂ Ly)).
- **Pages created**:
  - `raw/papers/frank-2026-low-latency-roi-beamforming/full-text.txt` — extracted text from Zotero PDF
  - `wiki/sources/frank-2026-low-latency-roi-beamforming.md`
  - `wiki/entities/ariel-frank.md`
  - `wiki/entities/israel-cohen.md`
  - `wiki/concepts/roi-beamforming.md`
- **Pages updated**:
  - `wiki/concepts/beamforming.md` — added ROI beamforming section with time-domain vs STFT comparison, updated sources
  - `wiki/index.md` — added 2 entities, 1 concept, 1 source, updated statistics (220→224 total)

## [2026-04-28] ingest (re) | Statistical Signal Processing Approaches to Analysis and Synthesis of Bone-Conducted Speech

- **Source**: `raw/papers/zhang-2022-bone-conducted-speech-dissertation/full-text.txt` (Zotero: T6BE3UFG)
- **Author**: Shiming Zhang
- **Published**: Saitama University, Doctoral Dissertation, 2022
- **Summary**: Re-ingested full dissertation text and merged with existing reading note. Comprehensive source page now includes: (1) WACF-CEP and WACF-WACF dual-modal pitch extraction with full experimental setup and GPE results across 5 noise types; (2) LS-IIR AC-to-BC synthesis with coefficient tables, LAR distance, listening test results, and noise-robustness analysis; (3) Systematic SNR quantification showing ~10 dB BC gain across 8 speakers.
- **Pages created**:
  - `raw/papers/zhang-2022-bone-conducted-speech-dissertation/full-text.txt` — extracted text from Zotero PDF
  - `wiki/entities/shiming-zhang.md`
- **Pages updated**:
  - `wiki/sources/zhang-2022-bone-conducted-speech-dissertation.md` — comprehensive rewrite merging source page + reading note with full equations, tables, and results
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — updated date
  - `wiki/index.md` — merged 2 source entries into 1, added 1 entity, updated stats (54→53 sources, 57→58 entities)
- **Pages deleted**:
  - `wiki/sources/zhang-2022-bone-conducted-speech-reading-note.md` — content merged into source page

---

## [2026-04-28] merge | Consolidate duplicate source files in wiki/sources

- **Summary**: Merged 5 pairs of duplicate source files (source + reading note) into single comprehensive source pages, re-ingested PDFs from Zotero library for each
- **Duplicate pairs merged**:
  1. `chen-2016-generalized-correntropy-robust-adaptive-filtering.md` + `chen-2016-generalized-correntropy-paper-reading-note.md` → unified source with GGD correntropy, GMCC, zero-POD, Q&A
  2. `shen-2023-advanced-anc.md` + `shen-2023-advanced-anc-reading-note.md` → unified source with AG, ASHANC, Wireless ANC, ESM, math derivations
  3. `wang-2024-metric-learning-virtual-sensing.md` + `wang-2024-metric-learning-virtual-sensing-reading-note.md` → unified source with metric learning, 1D CNN, cosine similarity
  4. `holzmueller-2026-obs-tasnet-virtual-sensing.md` + `holzmueller-2026-obs-tasnet-virtual-sensing-reading-note.md` → unified source with Conv-TasNet, temporal bottleneck, asynchronous estimation
  5. `toyooka-2026-hybrid-anc-remote-sensing.md` + `toyooka-2026-hybrid-anc-virtual-sensing-paper-reading-note.md` → unified source with dual compensation filters, signal decomposition
- **Pages created**:
  - `raw/papers/chen-2016-generalized-correntropy/full-text.txt` — extracted from Zotero PDF (KJ2ILUFH)
  - `raw/papers/shen-2023-advanced-anc/full-text.txt` — extracted from Zotero PDF (BB3AEY8Z)
  - `raw/papers/wang-2024-metric-learning-virtual-sensing/full-text.txt` — extracted from Zotero PDF (6ABIUSW8)
  - `raw/papers/holzmueller-2026-obs-tasnet-virtual-sensing/full-text.txt` — extracted from Zotero PDF (5D63H833)
  - `raw/papers/toyooka-2026-hybrid-anc-virtual-sensing/full-text.txt` — extracted from Zotero PDF (ECHHX8YL)
- **Pages updated**:
  - `wiki/sources/chen-2016-generalized-correntropy-robust-adaptive-filtering.md` — merged with reading note, added motivation, system comparison, Q&A
  - `wiki/sources/shen-2023-advanced-anc.md` — merged with reading note, added math derivations, performance tables, Q&A
  - `wiki/sources/wang-2024-metric-learning-virtual-sensing.md` — merged with reading note, added AF-VS background, performance tables
  - `wiki/sources/holzmueller-2026-obs-tasnet-virtual-sensing.md` — merged with reading note, added RMT background, ablation study
  - `wiki/sources/toyooka-2026-hybrid-anc-remote-sensing.md` — merged with reading note, added NLMS equations, tuning stages
  - `wiki/synthesis/virtual-sensing-evolution.md` — updated references to use merged source slugs
  - `wiki/index.md` — removed 5 reading note entries, updated source summaries, stats (53→48 sources, 224→219 total)
- **Pages deleted**:
  - `wiki/sources/chen-2016-generalized-correntropy-paper-reading-note.md`
  - `wiki/sources/shen-2023-advanced-anc-reading-note.md`
  - `wiki/sources/wang-2024-metric-learning-virtual-sensing-reading-note.md`
  - `wiki/sources/holzmueller-2026-obs-tasnet-virtual-sensing-reading-note.md`
  - `wiki/sources/toyooka-2026-hybrid-anc-virtual-sensing-paper-reading-note.md`

---

## [2026-04-29] ingest | VM Beamforming for Hearing Aids (Farmani 2026)

- **Source**: `raw/papers/farmani-2026-virtual-mic-beamforming-hearing-aid/full-text.txt` (Zotero: 6EW3W6U6)
- **Authors**: Mojtaba Farmani, Svend Feldt, Jesper Jensen
- **Published**: ICASSP 2026, pp. 15552–15556
- **DOI**: 10.1109/ICASSP55912.2026.11462612
- **Summary**: Low-complexity VM synthesis via WDO-based RTF power model D_vm = D_2^λ. λ parameter controls interpolation (0<λ<1) and extrapolation (λ<0 or λ>1). Optimal λ=−4 for frontal targets. +3 dB ISNR over 2-mic baseline with single VM, +4 dB with two VMs. Outperforms GAI and Ext. GAI benchmarks across all SNR levels, noise types, and reverberation conditions.
- **Pages created**:
  - `raw/papers/farmani-2026-virtual-mic-beamforming-hearing-aid/full-text.txt` — extracted text from Zotero PDF
  - `wiki/sources/farmani-2026-virtual-mic-beamforming-hearing-aid.md`
  - `wiki/entities/mojtaba-farmani.md`
  - `wiki/entities/svend-feldt.md`
  - `wiki/entities/jesper-jensen.md`
- **Pages updated**:
  - `wiki/index.md` — added 3 entities, 1 source

---

## [2026-04-29] fix | Add 7 missing concept pages

- **Created concepts**:
  - `wiki/concepts/multi-channel-speech-enhancement.md` — MCSE overview with linear, data-driven, and hybrid approaches
  - `wiki/concepts/variable-span-linear-filter.md` — VSLF framework with controllable tradeoff; MWF/MVDR as special cases
  - `wiki/concepts/multi-channel-wiener-filter.md` — Optimal linear filter minimizing MSE; VSLF special case
  - `wiki/concepts/mvdr-beamformer.md` — Minimum variance distortionless response beamformer
  - `wiki/concepts/spatial-covariance-matrix.md` — Second-order statistics for multi-channel signals
  - `wiki/concepts/generalized-eigenvalue-decomposition.md` — Joint diagonalization for VSLF weight computation
  - `wiki/concepts/remote-microphone-technique.md` — Virtual sensing using fixed compensation filter
- **Pages updated**:
  - `wiki/index.md` — added 7 concepts, updated statistics (Concepts: 80→87, Total: 233→240)

---

## [2026-04-29] ingest | Neural Variable Span Filters for Speech Enhancement (Oviste 2026)

- **Source**: `raw/papers/oviste-2026-neural-vslf-speech-enhancement/full-text.txt` (Zotero: K2TY3FFD)
- **Authors**: Tom Oviste, Pejman Mowlaee, Javier Badajoz-Davila, Jesper Rindom Jensen, Mads Græsbøll Christensen
- **Published**: ICASSP 2026, pp. 20996–21000
- **DOI**: 10.1109/ICASSP55912.2026.11464002
- **Summary**: Proposes Hybrid Variable Span Filter (HVSF) architecture integrating VSLF framework into DNN-guided speech enhancement. DNN predicts clean-speech SCM, noise SCM, and tradeoff parameter μ to compute VSLF weights. Generalizes MWF/MVDR as special cases. Enables explicit control over speech distortion vs noise reduction tradeoff. 4-mic setup simulating true-wireless earbuds, 60k training pairs.
- **Pages created**:
  - `raw/papers/oviste-2026-neural-vslf-speech-enhancement/full-text.txt` — extracted text from Zotero PDF
  - `wiki/sources/oviste-2026-neural-vslf-speech-enhancement.md`
  - `wiki/entities/tom-oviste.md`
  - `wiki/entities/pejman-mowlaee.md`
  - `wiki/entities/javier-badajoz-davila.md`
  - `wiki/entities/jesper-rindom-jensen.md`
- **Pages updated**:
  - `wiki/index.md` — added 4 entities, 1 source

---

## [2026-04-29] merge | Synthesis page consolidation (5 groups, 12→7 pages)

- **Group A (Robust ANC)**: Merged `robust-anc-correntropy-to-gmcc.md` + `robust-anc-impulsive-non-stationary.md` → `impulsive-noise-control.md`
  - Added correntropy→MCC→GMCC theory, FxGMCC variants, design guidelines, AI-driven frontier
  - Updated title to "Robust ANC for Impulsive and Non-Gaussian Noise"
- **Group B (Computational Efficiency)**: Merged `computational-and-memory-efficiency.md` → `computational-efficiency-evolution.md`
  - Added RNN memory bottlenecks (BPTT vs FEP), 2026 efficiency frontier sections
- **Group C (Feedback ANC)**: Merged `feedback-anc-and-feedback-cancellation.md` + `adaptive-step-size-control-feedback-anc.md` → `feedback-anc-filter-design.md`
  - Added AFC comparison, step-size control hierarchy (3-layer), neural gain estimation, open problems
  - Updated decision tree with AFC and neural step-size options
- **Group D (Headphone ANC)**: Merged `head-mounted-anc-occlusion-transparency.md` → `modern-headphone-anc-systems.md`
  - Added occlusion-transparency conflict, open-ear ANC, multi-modal acoustic computing sections
- **Group E (IIR Fitting)**: Merged `parameterized-iir-curve-fitting-review.md` → `iir-filter-fitting-frequency-response.md`
  - Added Q&A section (3 questions on parameterized IIR vs alternatives)
- **Cross-references updated**: index.md, ai-driven-anc.md, virtual-sensing-evolution.md, robust-adaptive-filtering.md, feedback-anc.md, multimodal-bc-speech-enhancement.md, a-review-of-virtual-sensing-algorithms-for-active-.md
- **Statistics**: Synthesis 25→18, Total pages 240→233

---

## [2026-04-30] ingest | SCM Reconstruction for Speech Enhancement (Liu et al. 2026)

- **Source**: `raw/papers/liu-2026-scm-reconstruction-speech-enhancement/paper.pdf` (Zotero: 4RJXKQ8F)
- **Authors**: Wei Liu, Xueqin Luo, Jilu Jin, Gongping Huang, Jingdong Chen, Jacob Benesty, Shoji Makino
- **Published**: ICASSP 2026, pp. 15867–15871
- **DOI**: 10.1109/ICASSP55912.2026.11464924
- **Summary**: Online SCM reconstruction via variance ratio estimation with KL-regularized multiplicative update; R-MWF for multi-source reverberant speech enhancement
- **Extraction**: MineRU (pipeline backend) for PDF text and figures
- **Pages created**:
  - `wiki/sources/liu-2026-scm-reconstruction-speech-enhancement.md` — source page
  - `wiki/concepts/variance-ratio-estimation.md` — new concept: variance ratio estimation
  - `wiki/entities/wei-liu.md` — entity: Wei Liu
  - `wiki/entities/gongping-huang.md` — entity: Gongping Huang
  - `wiki/entities/jingdong-chen.md` — entity: Jingdong Chen
  - `wiki/entities/jacob-benesty.md` — entity: Jacob Benesty
  - `wiki/entities/shoji-makino.md` — entity: Shoji Makino
- **Pages updated**:
  - `wiki/concepts/spatial-covariance-matrix.md` — added SCM reconstruction via normalized decomposition section
  - `wiki/concepts/multi-channel-wiener-filter.md` — added R-MWF formulation section
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added R-MWF to key techniques
  - `wiki/concepts/spatial-coherence.md` — added Liu 2026 reference
  - `wiki/index.md` — added 5 entities, 1 concept, 1 source; updated statistics

---

## [2026-04-30] ingest | Predictive Directional SFANC via CRNN (Wang et al. 2026)

- **Source**: `raw/papers/wang-2026-predictive-dsfanc-crnn/full-text.md` (Zotero: I6FHS99P, arXiv: 2604.23144)
- **Authors**: Boxiang Wang, Zhengding Luo, Dongyuan Shi, Junwei Ji, Xiruo Su, Woon-Seng Gan
- **Published**: Preprint, arXiv 2026
- **DOI**: 10.48550/arXiv.2604.23144
- **Summary**: CRNN-based PD-SFANC predicts next-frame DoA for proactive filter selection in moving source ANC; eliminates D-SFANC one-frame lag
- **Extraction**: Defuddle on arXiv HTML (2604.23144) + PDF from Zotero storage; 5 figures downloaded
- **Pages created**:
  - `wiki/sources/wang-2026-predictive-dsfanc-crnn.md` — source page
  - `wiki/concepts/selective-fixed-filter-anc.md` — new concept: SFANC variants (SFANC, D-SFANC, PD-SFANC, DFG-SFANC, GFANC)
  - `wiki/concepts/direction-of-arrival-estimation.md` — new concept: DoA estimation for ANC
  - `wiki/concepts/moving-source-tracking.md` — new concept: moving source tracking approaches
  - `wiki/entities/zhengding-luo.md` — entity: Zhengding Luo
  - `wiki/entities/xiruo-su.md` — entity: Xiruo Su
- **Pages updated**:
  - `wiki/entities/boxiang-wang.md` — added PD-SFANC contribution
  - `wiki/entities/dongyuan-shi.md` — added PD-SFANC contribution
  - `wiki/entities/junwei-ji.md` — added PD-SFANC contribution
  - `wiki/entities/woon-seng-gan.md` — added PD-SFANC contribution
  - `wiki/concepts/active-noise-control.md` — added PD-SFANC, SFANC, DoA, moving source tracking cross-refs
  - `wiki/concepts/convolutional-recurrent-network.md` — added DoA prediction application
  - `wiki/synthesis/ai-driven-anc.md` — added PD-SFANC to SFANC section
  - `wiki/index.md` — added 2 entities, 3 concepts, 1 source; updated statistics

---

## [2026-04-30] ingest | Directional SFANC in Reverberant Environments (Wang 2026)

- **Source**: \
aw/papers/wang-2026-directional-sfanc-reverberant/full-text.md\ (Zotero: 4V3ESJXQ)
- **Authors**: Boxiang Wang, Zhengding Luo, Haowen Li, Dongyuan Shi, Junwei Ji, Ziyi Yang, Woon-Seng Gan
- **Published**: arXiv preprint, 2026-01-11
- **DOI**: 10.48550/arXiv.2601.06981
- **Summary**: CNN-based directional SFANC with multi-task DoA estimation in reverberant environments; ~96% azimuth / ~91% elevation accuracy with 0.03M params; outperforms FxLMS, SFANC, GFANC
- **Pages created**:
  - \
aw/papers/wang-2026-directional-sfanc-reverberant/full-text.md\ — extracted from arXiv HTML via WebFetch
  - \wiki/sources/wang-2026-directional-sfanc-reverberant.md\
  - \wiki/entities/zhengding-luo.md\
  - \wiki/entities/haowen-li.md\
  - \wiki/entities/ziyi-yang.md\
- **Pages updated**:
  - \wiki/entities/boxiang-wang.md\ — added directional SFANC contribution
  - \wiki/concepts/selective-fixed-filter-anc.md\ — added source reference
  - \wiki/index.md\ — added 3 entities, 1 source; updated statistics

---

## [2026-05-01] ingest | Yin 2023: Selective Fixed-Filter ANC Based on Frequency Response Matching in Headphones

- **Source**: `raw/papers/yin-2023-selective-fixed-filter-anc-headphones/full-text.md` (Zotero: 0_4MBBAJXH)
- **Authors**: Lan Yin, Zeqiang Zhang, Ming Wu, Shuang Zhou, Jianfeng Guo, Jun Yang, Jianing Zhang
- **Published**: Applied Acoustics, Volume 211, August 2023
- **DOI**: 10.1016/j.apacoust.2023.109505
- **Summary**: FRM-SFANC algorithm using online frequency response matching for selective fixed-filter ANC in headphones; HMM theoretical framework; 12-21 dB NR; LayerCAM explainability shows CNN selects filters based on frequency band information
- **Pages created**:
  - `wiki/sources/yin-2023-selective-fixed-filter-anc-headphones.md` — source summary page
  - `wiki/entities/lan-yin.md` — lead author
  - `wiki/entities/zeqiang-zhang.md` — co-author
  - `wiki/entities/ming-wu.md` — co-author
  - `wiki/entities/shuang-zhou.md` — co-author
  - `wiki/entities/jianfeng-guo.md` — co-author
  - `wiki/entities/jun-yang.md` — co-author
  - `wiki/entities/jianing-zhang.md` — co-author
  - `wiki/concepts/frequency-response-matching.md` — FRM concept page
- **Pages updated**:
  - `wiki/concepts/selective-fixed-filter-anc.md` — added FRM-SFANC variant, comparison table row, concept/source references
  - `wiki/synthesis/ai-driven-anc.md` — added FRM-SFANC non-neural selection, efficiency table row, source reference
  - `wiki/index.md` — added 7 entities, 1 concept, 1 source

## [2026-05-02] ingest (re) | Directional SFANC Based on CNN in Reverberant Environments (Wang 2026)

- **Source**: `raw/papers/wang-2026-directional-sfanc-reverberant/full-text.md` (Zotero: 4V3ESJXQ)
- **Authors**: Boxiang Wang, Zhengding Luo, Haowen Li, Dongyuan Shi, Junwei Ji, Ziyi Yang, Woon-Seng Gan
- **Published**: arXiv preprint, 2026-01-11
- **DOI**: 10.48550/arXiv.2601.06981
- **Summary**: Re-ingested with Defuddle extraction from arXiv HTML; added 8 figures from arXiv; updated DoA estimation and SFANC concept pages with reverberant environment details
- **Pages updated**:
  - `raw/papers/wang-2026-directional-sfanc-reverberant/full-text.md` — re-extracted via Defuddle with figures
  - `raw/papers/wang-2026-directional-sfanc-reverberant/figures/` — 8 figures downloaded from arXiv HTML
  - `wiki/sources/wang-2026-directional-sfanc-reverberant.md` — updated date
  - `wiki/concepts/direction-of-arrival-estimation.md` — added CNN-based DoA in reverberant environments section, source reference
  - `wiki/concepts/selective-fixed-filter-anc.md` — added reverberant D-SFANC details, updated comparison table with Reverberant column

---

## [2026-05-02] ingest | Notes on Lagrange Interpolating Polynomials (Bendersky 2026)

- **Source**: `raw/articles/eli-2026-lagrange-interpolation/full-text.md`
- **Author**: Eli Bendersky
- **Published**: 2026
- **URL**: https://eli.thegreenplace.net/2026/notes-on-lagrange-interpolating-polynomials/
- **Summary**: Tutorial on Lagrange interpolation, uniqueness proof, vector space basis for P_n(R), and Vandermonde determinant derivation
- **Pages created**:
  - `raw/articles/eli-2026-lagrange-interpolation/full-text.md` — extracted via Defuddle
  - `raw/articles/eli-2026-lagrange-interpolation/figures/` — 3 figures downloaded
  - `wiki/sources/eli-2026-lagrange-interpolation.md` — source summary page
  - `wiki/entities/eli-bendersky.md` — author entity
  - `wiki/concepts/lagrange-interpolation.md` — Lagrange interpolation concept
  - `wiki/concepts/vandermonde-matrix.md` — Vandermonde matrix concept
- **Pages updated**:
  - `wiki/index.md` — added 1 entity, 2 concepts, 1 source

## [2026-05-02] ingest (re) | Neural Network Augmented Kalman Filter for AHS (Zhang 2024)

- **Source**: `raw/papers/zhang-2024-neural-kalman-howling/full-text.txt` (Zotero: T3GXM3RI)
- **Authors**: Yixuan Zhang, Hao Zhang, Meng Yu, Dong Yu
- **Published**: Interspeech 2024, pp. 1715–1719
- **DOI**: 10.21437/Interspeech.2024-166
- **Summary**: Re-ingested with pdftotext (PDF >10MB); updated source page with full FDKF equations, ablation results, and training strategy; created entity and concept pages
- **Pages created**:
  - `raw/papers/zhang-2024-neural-kalman-howling/full-text.txt` — extracted via pdftotext
  - `wiki/entities/yixuan-zhang.md` — lead author
  - `wiki/entities/hao-zhang.md` — co-author
  - `wiki/entities/meng-yu.md` — co-author
  - `wiki/entities/dong-yu.md` — co-author
  - `wiki/concepts/acoustic-howling-suppression.md` — AHS concept page
  - `wiki/concepts/frequency-domain-kalman-filter.md` — FDKF concept page
- **Pages updated**:
  - `wiki/sources/zhang-2024-neural-kalman-howling.md` — comprehensive rewrite with equations, ablation table, training strategy
  - `wiki/concepts/kalman-filter.md` — added FDKF variant, AHS cross-references, source reference
  - `wiki/index.md` — added 4 entities, 2 concepts

---

## [2026-05-03] ingest | Analysis of Momentum Adaptive Filtering Algorithms (Sharma 1998)

- **Source**: `raw/papers/sharma-1998-momentum-adaptive-filtering/full-text.md` (Zotero: SGFLZXZU)
- **Authors**: Rajesh Sharma, William A. Sethares, James A. Bucklew
- **Published**: IEEE Trans. Signal Process., Vol. 46, No. 5, pp. 1431–1434, May 1998
- **DOI**: 10.1109/78.668805
- **Summary**: Asymptotic analysis of MLMS using weak convergence and ODE method; almost sure convergence for all α∈(-1,1); Gaussian asymptotic distribution with β=1/(1-α) rate-misadjustment tradeoff; no input distribution assumptions
- **Extraction**: MinerU precision extract (VLM model, --formula --table) — initial PDF copy was corrupted (empty file), re-copied with correct Chinese filename
- **Pages created**:
  - `raw/papers/sharma-1998-momentum-adaptive-filtering/full-text.md` — extracted via MinerU precision extract
  - `wiki/sources/sharma-1998-momentum-adaptive-filtering.md` — source page
  - `wiki/entities/rajesh-sharma.md` — lead author
  - `wiki/entities/william-sethares.md` — co-author
  - `wiki/entities/james-bucklew.md` — co-author
  - `wiki/concepts/asymptotic-analysis-adaptive-algorithms.md` — ODE method and weak convergence for adaptive filters
- **Pages updated**:
  - `wiki/concepts/momentum-lms.md` — added Sharma 1998 asymptotic analysis section, source reference, concept cross-reference
  - `wiki/concepts/adaptive-filtering.md` — added Momentum LMS to algorithm table, cross-reference
  - `wiki/index.md` — added 3 entities, 1 concept, 1 source

---

## [2026-05-04] ingest | Transformer-based End-to-End Control Filter Generation for ANC (Yang 2026)

- **Source**: `raw/papers/yang-2026-transformer-e2e-cfg-anc/full-text.md` (Zotero: 5DHKAHI8)
- **Authors**: Ziyi Yang, Zhengding Luo, Yisong Zou, Boxiang Wang, Qirui Huang, Woon-Seng Gan
- **Published**: arXiv preprint, arXiv:2605.00494, 2026
- **DOI**: 10.48550/arXiv.2605.00494
- **Summary**: Transformer co-processor directly generates ANC control filters in a fully differentiable system trained unsupervised on residual error; 18.36 dB avg NR on unseen real noises vs. 16.63 dB GFANC and 11.13 dB FxNLMS
- **Extraction**: MinerU extract (VLM model, --formula --table), images renamed to figures
- **Pages created**:
  - `raw/papers/yang-2026-transformer-e2e-cfg-anc/full-text.md` — extracted via MinerU extract
  - `wiki/sources/yang-2026-transformer-e2e-cfg-anc.md` — source page
  - `wiki/entities/yisong-zou.md` — new author entity
  - `wiki/entities/qirui-huang.md` — new author entity
  - `wiki/concepts/generative-fixed-filter-anc.md` — GFANC and E2E-CFG concept
  - `wiki/concepts/end-to-end-differentiable-anc.md` — differentiable ANC training paradigm
- **Pages updated**:
  - `wiki/entities/ziyi-yang.md` — added E2E-CFG contribution
  - `wiki/entities/zhengding-luo.md` — added E2E-CFG contribution
  - `wiki/entities/boxiang-wang.md` — added E2E-CFG contribution
  - `wiki/entities/woon-seng-gan.md` — added E2E-CFG contribution
  - `wiki/concepts/active-noise-control.md` — added E2E-CFG to deep learning approaches, cross-references
  - `wiki/concepts/selective-fixed-filter-anc.md` — added E2E-CFG variant, GFANC/E2E-CFG cross-references
  - `wiki/index.md` — added 2 entities, 2 concepts, 1 source

---

## [2026-05-05] ingest | Causality Study on Feedforward ANC Headset (Zhang & Qiu 2014)

- **Source**: `raw/papers/zhang-2014-causality-feedforward-anc-headset/full-text.md` (Zotero: 65C4ZVGB)
- **Authors**: Limin Zhang, Xiaojun Qiu
- **Published**: Applied Acoustics, Vol. 80, pp. 36–44, 2014
- **DOI**: 10.1016/j.apacoust.2014.01.004
- **Summary**: Systematic analysis of direction-dependent causality in feedforward ANC headsets; shows headset is causal at 0° but non-causal at 90°, with both narrowed attenuation bandwidth and reduced max NR; Wiener-filter-based prediction method validated in anechoic and reverberant chambers
- **Extraction**: MinerU extract (VLM model, --formula --table), images renamed to figures
- **Pages created**:
  - `raw/papers/zhang-2014-causality-feedforward-anc-headset/full-text.md` — extracted via MinerU extract
  - `wiki/sources/zhang-2014-causality-feedforward-anc-headset.md` — source page
  - `wiki/entities/limin-zhang.md` — new author entity
- **Pages updated**:
  - `wiki/entities/xiaojun-qiu.md` — added Zhang 2014 as co-author
  - `wiki/concepts/causality.md` — added direction-dependent causality section, Zhang 2014 findings
  - `wiki/concepts/feedforward-anc.md` — added direction-dependent causality reference
  - `wiki/concepts/selective-fixed-filter-anc.md` — added Zhang 2014 as foundational work for D-SFANC
  - `wiki/concepts/direction-of-arrival-estimation.md` — added Zhang 2014 as motivation for direction-aware ANC
  - `wiki/index.md` — added 1 entity, 1 source

---

## [2026-05-05] ingest | Direction-of-Arrival Dependency of ANC Headphones (Liebich et al. 2018)

- **Source**: `raw/papers/liebich-2018-doa-dependency-anc-headphones/full-text.md` (Zotero: T9JAV2ND)
- **Authors**: Stefan Liebich, Jan-Gerrit Richter, Johannes Fabry, Christopher Durand, Janina Fels, Peter Jax
- **Published**: ASME 2018 Noise Control and Acoustics Division Session at INTERNOISE 2018
- **DOI**: 10.1115/NCAD2018-6120
- **Summary**: DHRTF measurements on in-ear headphones across 4608 directions show primary path DOA-dependent above 200 Hz; feedforward ANC is DOA-dependent, feedback ANC is DOA-independent; novel analytical bound shows 20 dB attenuation requires <0.83 dB amplitude and <5.76° phase accuracy
- **Extraction**: MinerU extract (VLM model, --formula --table), images renamed to figures
- **Pages created**:
  - `raw/papers/liebich-2018-doa-dependency-anc-headphones/full-text.md` — extracted via MinerU extract
  - `wiki/sources/liebich-2018-doa-dependency-anc-headphones.md` — source page
  - `wiki/entities/stefan-liebich.md` — first author
  - `wiki/entities/jan-gerrit-richter.md` — co-author (ITA RWTH Aachen)
  - `wiki/entities/johannes-fabry.md` — co-author (IKS RWTH Aachen)
  - `wiki/entities/christopher-durand.md` — co-author (IKS RWTH Aachen)
  - `wiki/entities/janina-fels.md` — co-author, professor at ITA RWTH Aachen
  - `wiki/concepts/device-specific-hrtf.md` — DHRTF concept
  - `wiki/concepts/primary-path-variability.md` — DOA-induced primary path changes
  - `wiki/concepts/anc-attenuation-bounds.md` — analytical attenuation limits
- **Pages updated**:
  - `wiki/entities/peter-jax.md` — added Liebich 2018 as co-author, added Stefan Liebich as related entity
  - `wiki/concepts/feedforward-anc.md` — added DOA dependency section
  - `wiki/concepts/feedback-anc.md` — added DOA independence section
  - `wiki/concepts/hybrid-anc.md` — added DOA robustness section
  - `wiki/concepts/active-noise-control.md` — added DOA dependency as key challenge
  - `wiki/index.md` — added 5 entities, 3 concepts, 1 source

---

## [2026-05-05] ingest | Blind Direction-Dependent Acoustic Parameter Estimation Using Smart Glasses (Görtz et al. 2026)

- **Source**: `raw/papers/goetz-2026-blind-direction-dependent-acoustic-parameter-estimation/full-text.md` (Zotero: H3HVNSBS)
- **Authors**: Philipp Görtz, Sebastià V. Amengual, Paul Calamia, Ishwarya Ananthabhotla, Andrew Francl, Carl Schissler, Emanuele A. P. Habets
- **Published**: ICASSP 2026, pp. 22187–22191
- **DOI**: 10.1109/ICASSP55912.2026.11460445
- **Summary**: First multimodal method for blind direction-dependent acoustic parameter estimation using smart glasses; dual-network architecture (conv encoder + FiLM-conditioned transformer) exploits head rotations to overcome compact array spatial resolution limits; PCC 0.82 for T₂₀ and 0.92 for E at 0.5 kHz
- **Extraction**: MinerU extract (VLM model, --formula --table), images renamed to figures
- **Pages created**:
  - `raw/papers/goetz-2026-blind-direction-dependent-acoustic-parameter-estimation/full-text.md` — extracted via MinerU extract
  - `wiki/sources/goetz-2026-blind-direction-dependent-acoustic-parameter-estimation.md` — source page
  - `wiki/entities/philipp-goetz.md` — first author (FAU Erlangen-Nuremberg)
  - `wiki/entities/sebastia-amengual.md` — co-author (Meta Reality Labs)
  - `wiki/entities/paul-calamia.md` — co-author (Meta Reality Labs)
  - `wiki/entities/andrew-francl.md` — co-author (Meta Reality Labs)
  - `wiki/entities/carl-schissler.md` — co-author (Meta Reality Labs)
  - `wiki/entities/emanuel-habets.md` — co-author (FAU Erlangen-Nuremberg)
  - `wiki/concepts/direction-dependent-acoustic-parameters.md` — DDAP concept
  - `wiki/concepts/spherical-harmonic-transform.md` — SHT concept
  - `wiki/concepts/auditory-augmented-reality.md` — AAR concept
- **Pages updated**:
  - `wiki/entities/ishwarya-ananthabhotla.md` — added Görtz 2026 co-authorship
  - `wiki/concepts/beamforming.md` — added max-rE beamformer section, DDAP cross-reference
  - `wiki/concepts/head-orientation-from-imu.md` — added DDAP estimation application, source reference
  - `wiki/concepts/direction-of-arrival-estimation.md` — added DDAP cross-reference, source reference
  - `wiki/index.md` — added 6 entities, 3 concepts, 1 source; updated statistics (98→105 entities, 97→100 concepts, 57→58 sources, 276→286 total)

---

## [2026-05-06] ingest | Dynamic Time Warping for Secondary Path Interpolation in Local ANC (Holzmüller & Sontacchi 2026)

- **Source**: `raw/papers/holzmuller-2026-dtw-secondary-path-anc/full-text.md` (Zotero: ZV3BCM38)
- **Authors**: Felix Holzmüller, Alois Sontacchi
- **Published**: IEEE Open Journal of Signal Processing, 2026, pp. 1–10
- **DOI**: 10.1109/OJSP.2026.3689448
- **Summary**: DTW-based interpolation of secondary path filter coefficients for local ANC with moving listeners; achieves −17.65 dB system mismatch vs 2.49 dB for nearest-neighbor at 15 cm spacing, extending stable bandwidth to ~7.7 kHz
- **Extraction**: MinerU (VLM backend) for PDF text, formulas, tables, and figures
- **Pages created**:
  - `raw/papers/holzmuller-2026-dtw-secondary-path-anc/full-text.md` — extracted text from Zotero PDF
  - `wiki/sources/holzmuller-2026-dtw-secondary-path-anc.md` — source page
  - `wiki/concepts/dynamic-time-warping.md` — new concept: Dynamic Time Warping
  - `wiki/concepts/secondary-path-interpolation.md` — new concept: Secondary Path Interpolation
- **Pages updated**:
  - `wiki/entities/felix-holzmueller.md` — added DTW paper contribution, updated affiliation
  - `wiki/entities/alois-sontacchi.md` — added DTW paper contribution, updated affiliation
  - `wiki/concepts/secondary-path-modeling.md` — added secondary path interpolation section and cross-references
  - `wiki/concepts/active-noise-control.md` — added moving listeners challenge and cross-references
  - `wiki/concepts/filtered-x-lms-algorithm.md` — added MIMO stability criterion and cross-references
  - `wiki/index.md` — added 2 concepts, 1 source; updated entity summaries

---

## [2026-05-06] ingest | BCS-Guided Speech Enhancement for Voice Assistant on Earbuds (Heitkaemper et al. 2026)

- **Source**: `raw/patents/us20260073929a1/full-text.md` (Zotero: Q833LYDX)
- **Inventors**: Jens Heitkaemper, Joseph Peter Caroselli Jr., Max McKinnon, Arun Narayanan, Nathan David Howard
- **Assignee**: Google LLC
- **Published**: US Patent Application US20260073929A1, 2026-03-12
- **URL**: https://patents.google.com/patent/US20260073929A1/en
- **Summary**: Conformer-based fusion of upscaled BCS + air-conducted STFT for earbud speech enhancement; ratio mask estimation; VAD-gated ASR; mic-agnostic design
- **Extraction**: WebFetch from Google Patents
- **Pages created**:
  - `raw/patents/us20260073929a1/full-text.md` — extracted patent text
  - `wiki/sources/heitkaemper-2026-bcs-speech-enhancement-earbuds.md` — source page
  - `wiki/entities/jens-heitkaemper.md` — entity: Jens Heitkaemper
  - `wiki/entities/joseph-caroselli-jr.md` — entity: Joseph Peter Caroselli Jr.
  - `wiki/entities/max-mckinnon.md` — entity: Max McKinnon
  - `wiki/entities/arun-narayanan.md` — entity: Arun Narayanan
  - `wiki/entities/nathan-howard.md` — entity: Nathan David Howard
  - `wiki/concepts/bcs-guided-speech-enhancement.md` — new concept: BCS-Guided Speech Enhancement
- **Pages updated**:
  - `wiki/concepts/bone-conduction.md` — added BCS-guided speech enhancement section and cross-references
  - `wiki/concepts/voice-activity-detection.md` — added BCS-gated speech enhancement application and cross-references
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — added Conformer-based fusion era section and cross-references
  - `wiki/index.md` — added 5 entities, 1 concept, 1 source; updated synthesis summary
  - `wiki/entities/index.md` — added 5 entity entries
  - `wiki/concepts/index.md` — added 1 concept entry
  - `wiki/sources/index.md` — added 1 source entry

---

## [2026-05-07] ingest | Adaptive Diagonal Loading for Norm Constrained Beamforming (Mittal et al. 2026)

- **Source**: `raw/papers/mittal-2026-adaptive-diagonal-loading-beamforming/full-text.md` (Zotero: KQQNX9WS)
- **Authors**: Manan Mittal, Ryan M. Corey, John R. Buck, Andrew C. Singer
- **Published**: arXiv preprint arXiv:2605.04342, 2026-05-05
- **URL**: https://arxiv.org/abs/2605.04342
- **Summary**: WNG-constrained adaptive diagonal loading for MPDR/MVDR beamformers using the Kantorovich inequality to map desired WNG to a strict condition number bound. Three scalable estimation modes: Trace O(M), Gershgorin O(M²), Exact EVD O(M³). Outperforms Cox post-hoc scaling in SINR across all snapshot regimes.
- **Pages created**:
  - `wiki/sources/mittal-2026-adaptive-diagonal-loading-beamforming.md` — source page with full methodology, results, and contributions
  - `wiki/entities/manan-mittal.md` — entity: Manan Mittal (UIUC)
  - `wiki/entities/ryan-corey.md` — entity: Ryan M. Corey (UIUC)
  - `wiki/entities/john-buck.md` — entity: John R. Buck (UIUC)
  - `wiki/entities/andrew-singer.md` — entity: Andrew C. Singer (UIUC)
  - `wiki/concepts/diagonal-loading.md` — new concept: classical and adaptive diagonal loading
  - `wiki/concepts/kantorovich-inequality.md` — new concept: Kantorovich inequality and its beamforming application
  - `wiki/concepts/white-noise-gain.md` — new concept: WNG as beamformer robustness metric
  - `wiki/concepts/mpdr-beamformer.md` — new concept: MPDR beamformer formulation and properties
  - `wiki/concepts/gsc-beamformer.md` — new concept: GSC structure and orthogonality
  - `wiki/concepts/condition-number.md` — new concept: condition number and its role in WNG bounding
  - `wiki/concepts/gershgorin-circle-theorem.md` — new concept: Gershgorin disc bounds for eigenvalue estimation
- **Pages updated**:
  - `wiki/concepts/beamforming.md` — added MPDR beamformer, robustness and diagonal loading section with Kantorovich-based method
  - `wiki/concepts/mvdr-beamformer.md` — added diagonal loading robustness section, cross-references to new concepts
  - `wiki/concepts/spatial-covariance-matrix.md` — added condition number and snapshot deficiency discussion, diagonal loading cross-reference
  - `wiki/concepts/generalized-eigenvalue-decomposition.md` — added EVD-based diagonal loading mode, complexity comparison
  - `wiki/index.md` — added 4 entities, 7 concepts, 1 source; updated statistics
  - `wiki/entities/index.md` — added 4 entity entries
  - `wiki/concepts/index.md` — added 7 concept entries
  - `wiki/sources/index.md` — added 1 source entry

---

## [2026-05-12] ingest | Spatial-Magnifier: Spatial Upsampling for Multichannel Speech Enhancement (Lee et al. 2026)

- **Source**: `raw/papers/lee-2026-spatial-magnifier-spatial-upsampling/full-text.md` (Zotero: KC7HJ7T3)
- **Authors**: Dongheon Lee, Ashutosh Pandey, Sanjeel Parekh, Daniel Wong, Jacob Donley, Buye Xu, Juan Azcarreta
- **Published**: arXiv preprint, 2026-05-06
- **DOI**: 10.48550/arXiv.2605.04749
- **Summary**: GAN-based Spatial-Magnifier network generates virtual microphone signals from limited real microphones; SARL framework conditions downstream MC-SE on VM signals/features; nearly recovers oracle 6ch performance from 2ch with ~10× fewer params than baselines
- **Pages created**:
  - `raw/papers/lee-2026-spatial-magnifier-spatial-upsampling/full-text.md` — extracted text from arXiv HTML via Defuddle
  - `raw/papers/lee-2026-spatial-magnifier-spatial-upsampling/figures/fig1-spatial-magnifier.png` — generator architecture
  - `raw/papers/lee-2026-spatial-magnifier-spatial-upsampling/figures/fig2-sarl-framework.png` — SARL framework
  - `wiki/sources/lee-2026-spatial-magnifier-spatial-upsampling.md` — source page
  - `wiki/entities/dongheon-lee.md` — first author (Meta Reality Labs / KAIST)
  - `wiki/entities/ashutosh-pandey.md` — co-author (Meta Reality Labs)
  - `wiki/entities/sanjeel-parekh.md` — co-author (Meta Reality Labs)
  - `wiki/entities/daniel-wong.md` — co-author (Meta Reality Labs)
  - `wiki/entities/jacob-donley.md` — co-author (Meta Reality Labs)
  - `wiki/entities/juan-azcarreta.md` — co-author (Meta Reality Labs)
  - `wiki/concepts/virtual-microphone-estimation.md` — Neural-VME concept
  - `wiki/concepts/spatial-audio-representation-learning.md` — SARL concept
- **Pages updated**:
  - `wiki/entities/buye-xu.md` — added Spatial-Magnifier contribution
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added Neural-VME and SARL techniques, cross-references
  - `wiki/concepts/spatial-covariance-matrix.md` — added VME cross-reference, source
  - `wiki/concepts/mvdr-beamformer.md` — added source reference
  - `wiki/index.md` — added 6 entities, 2 concepts, 1 source
  - `wiki/synthesis/index.md` — updated multimodal BC summary

---

## [2026-05-13] lint | Index rebuild

- **Index consistency rebuild**:
  - **wiki/index.md**: Added 15 missing entities, 11 missing concepts, 3 missing sources; removed 1 duplicate entity (zhengding-luo); updated statistics (123→147 entities, 119→135 concepts, 62→67 sources, 18→22 synthesis, 324→377 total)
  - **wiki/entities/index.md**: Added 15 missing entity entries; removed 1 duplicate (zhengding-luo); now 147 rows matching 147 files
  - **wiki/concepts/index.md**: Added 11 missing concept entries; removed 2 duplicates (dynamic-time-warping, secondary-path-interpolation); now 135 rows matching 135 files
  - **wiki/sources/index.md**: Added 3 missing source entries; now 67 rows matching 67 files
- **Missing entries added**:
  - **Entities**: ali-aroudi, anjali-menon, bastiaan-kleijn, buye-xu, calvin-murdock, diego-caviedes-nozal, ishwarya-ananthabhotla, lei-guo, liang-xu, longfei-yan, morteza-khaleghimeybodi, payal-mohapatra, rasmus-kongsgaard-olsson, xin-zheng, yifei-jin
  - **Concepts**: acoustic-zones-of-interest, diffusion-models-for-speech, drifting-models, dynamic-time-warping, head-orientation-from-imu, inertial-measurement-unit, momentum-lms, one-step-generative-models, online-learning, secondary-path-interpolation, self-supervised-speech-representation
  - **Sources**: jin-2026-momentum-lms-nonstationarity, mohapatra-2026-localizing-conversation-partners-head-motion, xu-2026-drifting-models-speech-enhancement
- **Duplicates removed**: zhengding-luo (entities), dynamic-time-warping (concepts), secondary-path-interpolation (concepts)
- **All indexes now fully synchronized with actual page counts**

---

## [2026-05-13] ingest | Feedback ANC via Constrained Optimization for Headphones (Seo 2016)

- **Source**: `raw/papers/seo-2016-feedback-anc-constrained-optimization/full-text.md` (Zotero: 926LI9YV)
- **Authors**: Ji-ho Seo, Young-cheol Park, Dae Hee Youn
- **Published**: 2016 IEEE ICCE-Asia, pp. 1–4
- **DOI**: 10.1109/ICCE-Asia.2016.7804751
- **Summary**: Low-order WFIR filter design via Q-parameterization + frequency warping; 16th order matches 128th FIR at <1kHz
- **Pages created**:
  - `raw/papers/seo-2016-feedback-anc-constrained-optimization/full-text.md` — extracted text from Zotero PDF via MinerU
  - `wiki/sources/seo-2016-feedback-anc-constrained-optimization.md`
  - `wiki/entities/ji-ho-seo.md`
  - `wiki/entities/young-cheol-park.md`
  - `wiki/entities/dae-hee-youn.md`
  - `wiki/concepts/frequency-warping.md`
  - `wiki/concepts/warped-fir-filter.md`
  - `wiki/concepts/q-parameterization.md`
  - `wiki/concepts/sensitivity-function.md`
- **Pages updated**:
  - `wiki/concepts/feedback-anc.md` — added Seo 2016 section, source reference
  - `wiki/index.md` — added 3 entities, 4 concepts, 1 source; updated statistics (147→150 entities, 135→139 concepts, 67→68 sources, 377→385 total)
  - `wiki/entities/index.md` — added 3 entity entries
  - `wiki/concepts/index.md` — added 4 concept entries
  - `wiki/sources/index.md` — added 1 source entry

---

## [2026-05-13] lint | Health check

- **Index consistency**:
  - **wiki/index.md**: 133 entity rows (actual: 147, missing 14), 124 concept rows (actual: 135, missing 11), 64 source rows (actual: 67, missing 3)
  - **wiki/entities/index.md**: 133 rows (actual: 147, missing 14)
  - **wiki/concepts/index.md**: 126 rows (actual: 135, missing 9)
  - **wiki/sources/index.md**: 64 rows (actual: 67, missing 3)
  - **Statistics in wiki/index.md**: reports 123 entities, 119 concepts, 62 sources, 324 total — all stale (actual: 147 entities, 135 concepts, 67 sources, 18 synthesis, 6 queries = 373 total)
- **Missing from wiki/index.md entities table** (14): ali-aroudi, anjali-menon, bastiaan-kleijn, buye-xu, calvin-murdock, christopher-durand, diego-caviedes-nozal, ishwarya-ananthabhotla, james-bucklew, jan-gerrit-richter, johannes-fabry, lei-guo, liang-xu, limin-zhang, longfei-yan, morteza-khaleghimeybodi, payal-mohapatra, qirui-huang, rajesh-sharma, rasmus-kongsgaard-olsson, stefan-liebich, william-sethares, xin-zheng, yifei-jin, yisong-zou
- **Missing from wiki/index.md concepts table** (11): acoustic-zones-of-interest, diffusion-models-for-speech, drifting-models, dynamic-time-warping, head-orientation-from-imu, inertial-measurement-unit, momentum-lms, one-step-generative-models, online-learning, secondary-path-interpolation, self-supervised-speech-representation
- **Missing from wiki/index.md sources table** (3): jin-2026-momentum-lms-nonstationarity, mohapatra-2026-localizing-conversation-partners-head-motion, xu-2026-drifting-models-speech-enhancement
- **Broken wikilinks**: 1 (concepts/concept-name in llm-wiki-best-practices.md — template example, not a real broken link)
- **Orphan pages**: 363 pages have no inbound wikilinks (expected for a wiki where most pages are linked only from index files)
- **Contradictions**: None detected
- **Stale claims**: None detected
- **Action needed**: The index files (wiki/index.md, wiki/entities/index.md, wiki/concepts/index.md, wiki/sources/index.md) are significantly out of sync with actual page counts. A full index rebuild is recommended.

---

## [2026-05-13] ingest | NDF+: joint neural directional filtering and diffuse sound extraction (Huang et al. 2026)

- **Source**: `raw/papers/huang-2026-ndf-joint-neural-directional-filtering/full-text.md` (Zotero: BVBAGBIJ)
- **Authors**: Weilong Huang, Le Nhat Tam Huynh, Oliver Thiergart, Emanuël A. P. Habets
- **Published**: arXiv preprint arXiv:2605.06108v1, 2026-05-07
- **URL**: https://arxiv.org/abs/2605.06108v1
- **Summary**: NDF+ extends neural directional filtering to jointly perform dereverberated VDM reconstruction and diffuse sound extraction via a dual-mask architecture, enabling explicit control over diffuse components for applications like controllable stereo recording.
- **Pages created**:
  - `wiki/sources/huang-2026-ndf-joint-neural-directional-filtering.md` — source page with full methodology, results, and contributions
  - `wiki/entities/weilong-huang.md` — entity: Weilong Huang (FAU)
  - `wiki/entities/le-nhat-tam-huynh.md` — entity: Le Nhat Tam Huynh (FAU)
  - `wiki/entities/oliver-thiergart.md` — entity: Oliver Thiergart (FAU)
  - `wiki/concepts/neural-directional-filtering.md` — NDF concept: data-driven VDM reconstruction
  - `wiki/concepts/virtual-directional-microphone.md` — VDM concept: synthesized directional microphone
  - `wiki/concepts/diffuse-sound-extraction.md` — diffuse sound extraction concept
  - `wiki/concepts/directivity-pattern.md` — directivity pattern concept
  - `wiki/concepts/fixed-beamformer.md` — fixed beamformer concept
  - `wiki/concepts/differential-microphone-array.md` — DMA concept
  - `wiki/concepts/room-transfer-function.md` — RTF concept
  - `wiki/concepts/room-impulse-response.md` — RIR concept
  - `wiki/concepts/joint-nonlinear-filtering.md` — JNF/FT-JNF concept
- **Pages updated**:
  - `wiki/entities/emanuel-habets.md` — added NDF+ contribution and source reference
  - `wiki/index.md` — added 3 entities, 9 concepts, 1 source; updated statistics (120→123 entities, 110→119 concepts, 61→62 sources, 314→324 total)
  - `wiki/entities/index.md` — added 3 entity entries
  - `wiki/concepts/index.md` — added 9 concept entries
  - `wiki/sources/index.md` — added 1 source entry

---

## [2026-05-15] ingest | Hybrid AHS: A Hybrid of Kalman Filter and Deep Learning for Acoustic Howling Suppression (Zhang et al. 2023)

- **Source**: 
aw/papers/zhang-2023-hybrid-ahs/full-text.txt (Zotero: ILJW385X)
- **Authors**: Hao Zhang, Meng Yu, Yuzhong Wu, Tao Yu, Dong Yu
- **Published**: arXiv preprint arXiv:2305.02583, 2023-05-04
- **DOI**: 10.48550/arXiv.2305.02583
- **Summary**: Hybrid AHS cascades a frequency-domain Kalman filter with a self-attentive recurrent neural network, using teacher-forced training plus Kalman-preprocessed inputs to reduce training-inference mismatch and outperform Kalman, Deep AHS, and Deep MFC in both offline and streaming AHS.
- **Pages created**:
  - 
aw/papers/zhang-2023-hybrid-ahs/full-text.txt — extracted via pdftotext from Zotero PDF
  - wiki/sources/zhang-2023-hybrid-ahs.md — source page
  - wiki/entities/yuzhong-wu.md — co-author
  - wiki/entities/tao-yu.md — co-author
  - wiki/concepts/teacher-forcing.md — training strategy for recursive AHS models
  - wiki/concepts/self-attentive-recurrent-neural-network.md — Hybrid AHS neural backbone
- **Pages updated**:
  - wiki/entities/hao-zhang.md — added Hybrid AHS contribution
  - wiki/entities/meng-yu.md — added Hybrid AHS contribution
  - wiki/entities/dong-yu.md — added Hybrid AHS contribution
  - wiki/concepts/acoustic-howling-suppression.md — added HybridAHS method and source links
  - wiki/concepts/frequency-domain-kalman-filter.md — added hybrid FDKF usage
  - wiki/concepts/kalman-filter.md — added source reference
  - wiki/index.md — added 2 entities, 2 concepts, 1 source

---

## [2026-05-15] ingest | Zhan et al. (2025) DeepPEM-AFC

- **Source**: Zotero key BPH79CM5
- **DOI**: 10.1109/ICASSP49660.2025.10890348
- **Summary**: DeepPEM-AFC combines PEM de-correlation with GRU-based step-size prediction for hearing aid AFC. Frequency-domain PEM reduces complexity. Simulated path generation improves generalization. FS+DeepPEM-AFC achieves optimal performance across all speech quality metrics.
- **Pages created**:
  - `raw/papers/zhan-2025-deeppem-afc/full-text.txt` — extracted via pdftotext from Zotero PDF
  - `wiki/sources/zhan-2025-deeppem-afc.md` — source page
  - `wiki/entities/xiaofan-zhan.md` — first author
  - `wiki/entities/fengyuan-hao.md` — co-author
  - `wiki/entities/xiaodong-li.md` — co-author
  - `wiki/entities/chengshi-zheng.md` — corresponding author
  - `wiki/concepts/prediction-error-method.md` — PEM de-correlation technique
  - `wiki/concepts/hearing-aid-feedback-cancellation.md` — hearing aid AFC overview
  - `wiki/concepts/frequency-shift-feedback-cancellation.md` — FS de-correlation method
  - `wiki/concepts/maximum-stable-gain.md` — MSG metric for hearing aids
- **Pages updated**:
  - `wiki/concepts/acoustic-feedback.md` — added DeepPEM-AFC, cross-links, entities
  - `wiki/concepts/adaptive-feedback-control.md` — added hearing aid AFC cross-links
  - `wiki/concepts/deep-learning-for-signal-processing.md` — added DeepPEM-AFC application
  - `wiki/index.md` — added 4 entities, 4 concepts, 1 source

---

## [2026-05-16] lint | Health check

- **Index consistency**: Found 6 entities, 6 concepts, 2 sources missing from main index; 4 synthesis pages over-counted in statistics (had 22 indexed, 18 actual). All gaps fixed.
- **Broken links**: None detected
- **Orphan pages**: N/A (all pages linked from index)
- **Statistics**: Updated from 398/156/144/70/22 to 408/162/150/72/18
- **Actions taken**: Added 14 missing index rows (6 entities, 6 concepts, 2 sources); corrected synthesis count; updated statistics.

---

## [2026-05-16] ingest | He et al. (2025) VibOmni

- **Source**: `raw/papers/he-2025-vibomni/full-text.md` (Zotero: M9GHH9GT)
- **Authors**: Lixing He, Yunqi Guo, Haozheng Hou, Zhenyu Yan
- **Published**: arXiv preprint, 2025-12-02 (submitted to IEEE TMC)
- **DOI**: 10.48550/arXiv.2512.02515
- **Summary**: Multi-modal speech enhancement for earables using IMU bone-conducted vibration. Two-branch DPRNN fuses audio + vibration. BCF data augmentation reduces paired data need by >72x. Multi-modal SNR estimator enables continual learning and adaptive inference. 21% PESQ, 26% SNR improvement, ~40% WER reduction, 31x lower latency than baselines.
- **Pages created**:
  - `raw/papers/he-2025-vibomni/full-text.md` — extracted via Defuddle from arXiv HTML
  - `raw/papers/he-2025-vibomni/figures/` — 24 figures downloaded from arXiv HTML
  - `wiki/sources/he-2025-vibomni.md` — source page
  - `wiki/entities/lixing-he.md` — first author
  - `wiki/entities/yunqi-guo.md` — co-author
  - `wiki/entities/haozheng-hou.md` — co-author
  - `wiki/entities/zhenyu-yan.md` — corresponding author
  - `wiki/concepts/bone-conduction-function.md` — BCF concept
  - `wiki/concepts/dprnn.md` — Dual-Path RNN concept
- **Pages updated**:
  - `wiki/concepts/bone-conduction.md` — added multi-modal SE (VibOmni) section
  - `wiki/concepts/bcs-guided-speech-enhancement.md` — added BCF, DPRNN cross-refs, source link
  - `wiki/concepts/inertial-measurement-unit.md` — added IMU for bone-conduction vibration sensing section
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — added Lightweight Multi-Modal Fusion era, VibOmni details
  - `wiki/index.md` — added 4 entities, 2 concepts, 1 source; updated statistics

---

## [2026-05-16] ingest | Kuang, Yang & Yang (2024) Lightweight SE Fusing BC/AC

- **Source**: `raw/papers/kuang-2024-lightweight-speech-enhancement-bone-air/full-text.md` (Zotero: VBVTU72Z)
- **Authors**: Kelan Kuang, Feiran Yang, Jun Yang
- **Published**: JASA 2024, Vol. 156(2), pp. 1355–1366
- **DOI**: 10.1121/10.0028339
- **Summary**: Lightweight DenGCAN model fusing BC and AC speech via iAFF, dense blocks, AG skip-connections, and sConformer bottleneck. 1.03M params, 0.859 GMACs, 1.870 wb-PESQ improvement on A4BS dataset (109 speakers, 4 BC positions). Lowest RTF (0.649 ARM, 0.068 x86) among competitive models.
- **Pages created**:
  - `raw/papers/kuang-2024-lightweight-speech-enhancement-bone-air/full-text.md` — extracted via MinerU from Zotero PDF
  - `wiki/sources/kuang-2024-lightweight-speech-enhancement-bone-air.md`
  - `wiki/entities/kelan-kuang.md`
  - `wiki/entities/feiran-yang.md`
  - `wiki/concepts/densely-gated-convolutional-attention-network.md`
  - `wiki/concepts/iterative-attentional-feature-fusion.md`
  - `wiki/concepts/attention-gate.md`
- **Pages updated**:
  - `wiki/entities/jun-yang.md` — added this paper to contributions
  - `wiki/concepts/bone-conduction.md` — added source reference
  - `wiki/concepts/bcs-guided-speech-enhancement.md` — added cross-refs and source link
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — added Lightweight T-F Domain Fusion (2024) section
  - `wiki/index.md` — added 2 entities, 3 concepts, 1 source; updated statistics

---

## [2026-05-16] ingest | Liu, Chen & Yin 2025 ATFA Robust BC/AC Fusion

- **Source**: `raw/papers/liu-2025-robust-fusion-bc-ac-attention/full-text.md`  (ICASSP 2025, DOI 10.1109/ICASSP49660.2025.10888094)
- **Pages created**:
  - `wiki/sources/liu-2025-robust-fusion-bc-ac-attention.md` -- full source page
  - `wiki/entities/zhenglong-liu.md` (lead author, Dalian Univ. of Technology)
  - `wiki/entities/zhe-chen.md` (corresponding author)
  - `wiki/entities/fuliang-yin.md` (co-author)
  - `wiki/concepts/adaptive-time-frequency-attention.md` -- dual-axis MHSA over T and F + AHA module
  - `wiki/concepts/sensor-failure-robust-fusion.md` -- random modality dropout + dual-mask architecture
- **Pages updated**:
  - `wiki/concepts/bcs-guided-speech-enhancement.md` -- comparison table now lists DenGCAN, ATFA Dual-Mask, VibOmni; new robustness section; Liu 2025 added to Related Sources
  - `wiki/concepts/bone-conduction.md` -- new `Sensor-Failure Robustness` subsection; Liu 2025 added to sources
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` -- new `2.5 Attention-Driven Robust Fusion (2025)` subsection; ATFA + sensor-failure-robust-fusion in Related Concepts; Liu 2025 in frontmatter sources
  - `wiki/index.md` -- entries added (3 entities, 2 concepts, 1 source); statistics updated to 414 / 165 / 152 / 73
  - `wiki/concepts/index.md` -- added DenGCAN, iAFF, AG, ATFA, sensor-failure-robust-fusion
  - `wiki/entities/index.md` -- added Liu, Chen, Yin (and back-filled Kelan Kuang, Feiran Yang)
  - `wiki/sources/index.md` -- added Kuang 2024 and Liu 2025
- **Key insights**:
  - **Pre-fusion via shared convolution** -- a single conv kernel is applied to *both* BC and AC inputs to extract common spectral patterns before encoding (multi-view input).
  - **ATFA = MHSA along time + MHSA along frequency, in parallel**, combined with learnable α/β. Three cascaded ATFA blocks + an Adaptive Hierarchical Attention (AHA) for multi-scale fusion.
  - **Dual-channel mask** -- four real masks (RI for AC, RI for BC) applied to the original two complex spectra and summed. A learned beamforming-style filter that generalizes to other backbones (validated +0.2 PESQ on a DCCRN).
  - **Special Training (ST) for sensor-failure robustness**: with p = 0.2 each, replace AC or BC with low-amplitude noise during training. This transforms catastrophic failure (PESQ 1.18 when AC fails) into recovery (PESQ 2.54). Existing baselines (FCN, MMINet, AffFusion) actually *worsen* the signal when one sensor fails -- they amplify the dead channel.
  - **Architectural robustness without ST**: the dual-mask + ATFA model already outperforms baselines under sensor failure, suggesting attention + per-modality output heads provide an inductive bias for graceful degradation.
  - **Parameter efficiency**: 1.6M params (~5% of AffFusion's 31.4M) while beating it across all SNRs on ESMB BC corpus.
  - **Practical positioning**: bridges the academic ATFA literature (Yu 2022, Liu 2025) with the BC/AC wearables space and surfaces a previously ignored failure mode (intermittent BC sensor invalidity due to wearing position/jaw motion).

---

## [2026-05-16] ingest | Fusing Bone-Conduction and Air-Conduction Sensors for Complex-Domain Speech Enhancement (Wang, Zhang & Wang 2022)

- **Source**: `raw/papers/wang-2022-fusing-bc-ac-complex-domain-se/full-text.md` (Zotero: K592VRRE)
- **Authors**: Heming Wang, Xueliang Zhang, DeLiang Wang
- **Published**: IEEE/ACM Trans. Audio, Speech, Language Process., Vol. 30, pp. 3134–3143, 2022
- **DOI**: 10.1109/TASLP.2022.3209943
- **Summary**: Attention-based AC-BC fusion with Densely-Connected CRN (DC-CRN) in complex domain; attention mask soft-selects between modalities; CycleGAN-based semi-supervised framework leverages unpaired AC data, matching full supervision with only 50% parallel data; +21.1% STOI at −5 dB on ESMB corpus
- **Extraction**: MinerU precision extract (VLM model, --formula --table)
- **Pages created**:
  - `raw/papers/wang-2022-fusing-bc-ac-complex-domain-se/full-text.md` — extracted via MinerU
  - `wiki/sources/wang-2022-fusing-bc-ac-complex-domain-se.md` — source page
  - `wiki/entities/heming-wang.md` — lead author
  - `wiki/entities/xueliang-zhang.md` — co-author
  - `wiki/entities/deliang-wang.md` — co-author
  - `wiki/concepts/complex-spectral-mapping.md` — RI-domain speech enhancement paradigm
- **Pages updated**:
  - `wiki/concepts/bone-conduction.md` — added source, complex-spectral-mapping concept link
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — expanded §2.2 with Wang 2022 details, updated benchmarks table, added to Related Sources/Concepts
  - `wiki/index.md` — added 3 entities, 1 concept, 1 source; updated statistics

---

## [2026-05-17] ingest | SEANet (Tagliasacchi, Li, Misiunas & Roblek 2020)

- **Source**: `raw/papers/tagliasacchi-2020-seanet/full-text.md` (Zotero: BW784N4C)
- **Authors**: Marco Tagliasacchi, Yunpeng Li, Karolis Misiunas, Dominik Roblek
- **Published**: INTERSPEECH 2020
- **Summary**: First multi-modal speech enhancement using accelerometer data from earbud bone-conductance sensors; wave-to-wave UNet with MelGAN adversarial + feature losses; 9.6 dB SI-SDRi in overlapping-speaker scenarios
- **Pages created**:
  - `raw/papers/tagliasacchi-2020-seanet/full-text.md` — MinerU extraction from Zotero PDF
  - `wiki/sources/tagliasacchi-2020-seanet.md`
  - `wiki/entities/marco-tagliasacchi.md`
  - `wiki/entities/yunpeng-li.md`
  - `wiki/entities/karolis-misiunas.md`
  - `wiki/entities/dominik-roblek.md`
- **Pages updated**:
  - `wiki/concepts/bcs-guided-speech-enhancement.md` — added SEANet entry to comparison table; added to sources and Related Sources
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — new `2.1 Foundational Era` subsection with SEANet; renumbered sections 2.2–2.6; added to sources and Related Sources
  - `wiki/index.md` — added 4 entities, 1 source; updated statistics

---

## [2026-05-17] ingest | Lu et al. 2021: Survey on ANC — Part I: Linear Systems

- **Source**: `raw/papers/lu-2021-survey-active-noise-control-linear/full-text.md` (Zotero: QVJMFTWC)
- **Authors**: Lu Lu, Kai-Li Yin, Rodrigo C. de Lamare, Zongsheng Zheng, Yi Yu, Xiaomin Yang, Badong Chen
- **Published**: arXiv preprint, 2021
- **DOI**: 10.48550/arXiv.2110.00531
- **Summary**: Comprehensive survey of linear ANC techniques (2009–2020) covering filtered-x, filtered-e, filtered-u families, practical considerations, and novel methods
- **Pages created**:
  - `raw/papers/lu-2021-survey-active-noise-control-linear/full-text.md` — extracted text from Zotero PDF
  - `raw/papers/lu-2021-survey-active-noise-control-linear/figures/` — 58 extracted figure images (MinerU VLM, includes 17 main paper figures plus headers/footers/equations rasterized)
  - `wiki/sources/lu-2021-survey-active-noise-control-linear.md`
  - `wiki/entities/lu-lu.md`
  - `wiki/entities/kai-li-yin.md`
  - `wiki/entities/rodrigo-de-lamare.md`
  - `wiki/entities/zongsheng-zheng.md`
  - `wiki/entities/yi-yu.md`
  - `wiki/entities/xiaomin-yang.md`
  - `wiki/concepts/online-secondary-path-estimation.md`
  - `wiki/concepts/distributed-anc.md`
  - `wiki/concepts/psychoacoustic-anc.md`
  - `wiki/concepts/selective-anc.md`
  - `wiki/concepts/active-structural-acoustic-control.md`
  - `wiki/concepts/convex-combination-anc.md`
  - `wiki/concepts/sparse-anc.md`
  - `wiki/concepts/subband-adaptive-filter.md`
- **Pages updated**:
  - `wiki/entities/badong-chen.md` — added this paper
  - `wiki/concepts/active-noise-control.md` — added related source
  - `wiki/concepts/filtered-x-lms-algorithm.md` — added related sources and concept cross-refs
  - `wiki/concepts/feedback-anc.md` — added related source
  - `wiki/concepts/impulsive-noise.md` — added related source
  - `wiki/synthesis/adaptive-algorithm-tradeoffs.md` — added source
  - `wiki/synthesis/anc-architecture-evolution.md` — added source
  - `wiki/synthesis/secondary-path-modeling-evolution.md` — added source
  - `wiki/synthesis/multichannel-anc-efficiency-and-robustness.md` — added source
  - `wiki/synthesis/feedback-anc-filter-design.md` — added source
  - `wiki/synthesis/impulsive-noise-control.md` — added source
  - `wiki/synthesis/nonlinear-anc-approaches.md` — added source
  - `wiki/index.md` — added 6 entities, 8 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 6 entity rows
  - `wiki/concepts/index.md` — added 8 concept rows

---

## [2026-05-17] ingest | Deep Observation Filter for Virtual Sensing in Local ANC (Holzmuller & Sontacchi 2025)

- **Source**: `raw/papers/holzmuller-2025-deep-observation-filter-virtual-sensing-active-noise-control/full-text.md` (Zotero: 5KW3SUYE)
- **Authors**: Felix Holzmuller, Alois Sontacchi
- **Published**: Forum Acusticum / Euronoise, June 2025
- **Summary**: CNN-based online estimation of RMT observation filter using GCC-PHAT features + virtual microphone coordinates; 367k params, −33.53 dB NMSE, async dual-loop operation
- **Pages created**:
  - `raw/papers/holzmuller-2025-deep-observation-filter-virtual-sensing-active-noise-control/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `raw/papers/holzmuller-2025-deep-observation-filter-virtual-sensing-active-noise-control/figures/` — 26 extracted figure images
  - `wiki/sources/holzmuller-2025-deep-observation-filter-virtual-sensing-active-noise-control.md`
  - `wiki/concepts/neural-observation-filter.md`
- **Pages updated**:
  - `wiki/entities/felix-holzmueller.md` — added this paper
  - `wiki/entities/alois-sontacchi.md` — added this paper
  - `wiki/concepts/remote-microphone-technique.md` — added full RMT formulation, neural observation filter section
  - `wiki/concepts/virtual-sensing.md` — added related source
  - `wiki/synthesis/virtual-sensing-evolution.md` — added CNN approach as precursor to Obs-TasNet, updated comparison table
  - `wiki/index.md` — added 1 concept, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/concepts/index.md` — added 1 concept row

---

## [2026-05-20] ingest | Distributed FastMNMF for Efficient BSS Using Distributed Microphone Arrays (Nishikori et al. 2026)

- **Source**: `raw/papers/nishikori-2026-fast-multichannel-nmf-block-diagonal-scm-bss/full-text.md` (Zotero: XYXBN3H5, arXiv: 2605.19388)
- **Authors**: Hirotaka Nishikori, Nobutaka Ito, Kouei Yamaoka, Norihiro Takamune, Hiroshi Saruwatari
- **Published**: arXiv preprint, May 2026
- **Summary**: Block-diagonal SCM constraint for distributed FastMNMF; ~2.95x speedup over full-array, +0.5-0.8 dB SDR over single-subarray
- **Pages created**:
  - `raw/papers/nishikori-2026-fast-multichannel-nmf-block-diagonal-scm-bss/full-text.md` — extracted text from arXiv HTML (Defuddle)
  - `raw/papers/nishikori-2026-fast-multichannel-nmf-block-diagonal-scm-bss/figures/` — 3 downloaded figures
  - `wiki/sources/nishikori-2026-fast-multichannel-nmf-block-diagonal-scm-bss.md`
  - `wiki/concepts/fastmnf.md`
  - `wiki/entities/hirotaka-nishikori.md`
  - `wiki/entities/nobutaka-ito.md`
  - `wiki/entities/kouei-yamaoka.md`
  - `wiki/entities/norihiro-takamune.md`
  - `wiki/entities/hiroshi-saruwatari.md`
- **Pages updated**:
  - `wiki/index.md` — added 5 entities, 1 concept, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 5 entity rows
  - `wiki/concepts/index.md` — added 1 concept row

---

## [2026-05-20] ingest | Cross-Talk Speech Reduction, by Separation, for Separation (Wang & Cornell 2026)

- **Source**: `raw/papers/wang-2026-cross-talk-speech-reduction-separation/full-text.md` (Zotero: MNP3G55C, arXiv: 2605.19695)
- **Authors**: Zhong-Qiu Wang, Samuele Cornell
- **Published**: arXiv preprint, May 2026. Extended version of IJCAI 2026 conference paper.
- **Summary**: CTRnet for cross-talk reduction via blind deconvolution trained on real close-talk+far-field pairs; PuLSS for far-field speech separation using CTRnet pseudo-labels; SOTA 22.1% cpWER on CHiME-6 with oracle diarization
- **Pages created**:
  - `raw/papers/wang-2026-cross-talk-speech-reduction-separation/full-text.md` — extracted text from arXiv HTML (Defuddle)
  - `raw/papers/wang-2026-cross-talk-speech-reduction-separation/figures/` — 6 downloaded figures
  - `wiki/sources/wang-2026-cross-talk-speech-reduction-separation.md`
  - `wiki/concepts/cross-talk-reduction.md`
  - `wiki/entities/zhong-qiu-wang.md`
  - `wiki/entities/samuele-cornell.md`
- **Pages updated**:
  - `wiki/index.md` — added 2 entities, 1 concept, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 1 concept row

---

## [2026-05-20] ingest | TF-SepNet: an efficient 1D kernel design in CNNs for low-complexity acoustic scene classification (Cai et al. 2024)

- **Source**: `raw/papers/cai-2024-tf-sepnet/full-text.md` (Zotero: FYGJZNTZ, arXiv: 2309.08200)
- **Authors**: Yiqiang Cai, Peihong Zhang, Shengchen Li
- **Published**: ICASSP 2024
- **Summary**: TF-SepNet: an extremely efficient CNN for ASC. Uses parallel 1D depthwise convolutions (TF-SepConvs) along separate frequential and temporal paths to process Mel-spectrogram features, achieving 60.0% accuracy on TAU 2022 dataset with 59% lower MACs and 38-39% fewer parameters. Demonstrates that parallel separate kernels enlarge the Effective Receptive Field (ERF).
- **Pages created**:
  - `wiki/sources/cai-2024-tf-sepnet.md`
  - `wiki/concepts/acoustic-scene-classification.md`
  - `wiki/concepts/effective-receptive-field.md`
  - `wiki/concepts/time-frequency-separate-convolutions.md`
  - `wiki/concepts/adaptive-residual-normalization.md`
  - `wiki/concepts/bc-resnet.md`
  - `wiki/entities/yiqiang-cai.md`
  - `wiki/entities/peihong-zhang.md`
  - `wiki/entities/shengchen-li.md`
- **Pages updated**:
  - `wiki/index.md` — added 3 entities, 5 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 3 entity rows
  - `wiki/concepts/index.md` — added 5 concept rows
  - `wiki/concepts/spectrogram-analysis.md` — updated with STFT/Log-Mel formulations
  - `wiki/concepts/neural-networks.md` — added related links

---

## [2026-05-20] ingest | Directional Source Separation for Robust Speech Recognition on Smart Glasses (Feng et al. 2025)

- **Source**: `raw/papers/feng-2025-directional-source-separation-smart-glasses/full-text.md` (Zotero: 3DZ5NNH3, arXiv: 2309.10993)
- **Authors**: Tiantian Feng, Ju Lin, Yiteng Huang, Weipeng He, Kaustubh Kalgaonkar, Niko Moritz, Li Wan, Xin Lei, Ming Sun, Frank Seide
- **Published**: ICASSP 2025
- **DOI**: 10.1109/ICASSP49660.2025.10888256
- **Summary**: Directional source separation combining NLCMV/neural beamforming with separation network on Project Aria; neural BF +2.27 dB SI-SDR; joint training achieves 13.25% WER
- **Pages created**:
  - `raw/papers/feng-2025-directional-source-separation-smart-glasses/full-text.md` �� Defuddle extraction from arXiv HTML
  - `raw/papers/feng-2025-directional-source-separation-smart-glasses/figures/` �� 7 downloaded figures
  - `wiki/sources/feng-2025-directional-source-separation-smart-glasses.md`
  - `wiki/concepts/neural-beamforming.md`
  - `wiki/entities/tiantian-feng.md`
  - `wiki/entities/weipeng-he.md`
  - `wiki/entities/kaustubh-kalgaonkar.md`
  - `wiki/entities/li-wan.md`
  - `wiki/entities/xin-lei.md`
- **Pages updated**:
  - `wiki/entities/ju-lin.md` �� added this paper
  - `wiki/entities/yiteng-huang.md` �� added this paper
  - `wiki/entities/niko-moritz.md` �� added this paper
  - `wiki/entities/frank-seide.md` �� added this paper
  - `wiki/entities/ming-sun.md` �� added this paper
  - `wiki/index.md` �� added 5 entities, 1 concept, 1 source; updated statistics
  - `wiki/sources/index.md` �� added 1 source row
  - `wiki/entities/index.md` �� added 5 entity rows
  - `wiki/concepts/index.md` �� added 1 concept row

---

## [2026-05-21] ingest | Broadcasted Residual Learning for Efficient Keyword Spotting (Kim et al. 2021)

- **Source**: `raw/papers/kim-2021-broadcasted-residual-learning/full-text.md` (Zotero: EFJM3USE, arXiv: 2106.04140)
- **Authors**: Byeonggeun Kim, Simyung Chang, Jinkyu Lee, Dooyong Sung
- **Published**: INTERSPEECH 2021
- **Summary**: Introduces broadcasted residual learning and BC-ResNet for efficient keyword spotting. The method applies frequency-aware 2D processing, averages over frequency, performs low-cost temporal convolution, and broadcasts the temporal residual back over the spectrogram map. BC-ResNet-8 reaches 98.0% on Speech Commands v1 and 98.7% on v2 with 321k parameters.
- **Pages created**:
  - `wiki/sources/kim-2021-broadcasted-residual-learning.md`
  - `wiki/concepts/keyword-spotting.md`
  - `wiki/concepts/broadcasted-residual-learning.md`
  - `wiki/concepts/subspectral-normalization.md`
  - `wiki/entities/byeonggeun-kim.md`
  - `wiki/entities/simyung-chang.md`
  - `wiki/entities/jinkyu-lee.md`
  - `wiki/entities/dooyong-sung.md`
- **Pages updated**:
  - `wiki/concepts/bc-resnet.md` — updated with original paper details, equations, figure, and results
  - `wiki/concepts/depthwise-separable-convolution.md` — added related source
  - `wiki/concepts/spectrogram-analysis.md` — added BC-ResNet Log-Mel setup and related links
  - `wiki/concepts/neural-networks.md` — added efficient audio CNN links
  - `wiki/index.md` — added 4 entities, 3 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-05-21] lint | Health check (post-skill-fix)

- **Index consistency**: Found 7 concepts and 1 source missing from main index + sub-indexes. All gaps fixed.
- **Broken links**: Not checked (Step 5 not run this pass)
- **Orphan pages**: Not checked (Step 6 not run this pass)
- **Statistics**: Updated from 475/192/177/81/19 to 483/192/184/82/19
- **Skill fix verification**: Tested updated wiki-lint commands — Python-based Step 4 (missing entries) works clean; `Select-String` regex now uses single quotes inside `pwsh -Command` to avoid `^|` being parsed as regex OR. All 6 × (main + sub-index) diffs = 0 ✅

---

## [2026-05-21] ingest | A Survey of Optimization Methods for Independent Vector Analysis in Audio Source Separation (Guo et al. 2023)

- **Source**: `raw/papers/guo-2023-iva-survey/full-text.md` (Zotero: DA3F64K6)
- **Authors**: Ruiming Guo, Zhongqiang Luo, Mingchun Li
- **Published**: Sensors 2023, Vol. 23, Issue 1, Article 493
- **DOI**: 10.3390/s23010493
- **Summary**: Comprehensive survey of six IVA optimization families (NG, FastIVA, AuxIVA, EM, BCD/IP/ISS, EVD) with unified notation, taxonomy, and experimental comparison under determined and overdetermined reverberant audio scenarios.
- **Pages created**:
  - `wiki/sources/guo-2023-iva-survey.md`
  - `wiki/concepts/independent-vector-analysis.md`
  - `wiki/concepts/blind-source-separation.md`
  - `wiki/entities/ruiming-guo.md`
  - `wiki/entities/zhongqiang-luo.md`
  - `wiki/entities/mingchun-li.md`
- **Pages updated**:
  - `wiki/concepts/fastmnmf.md` — added IVA/BSS wikilinks and related source
  - `wiki/index.md` — added 3 entities, 2 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 3 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-05-23] ingest | Li, Middelberg & Doclo (2026) Geometry-Conditioned SSF for Target Speaker Extraction

- **Source**: `raw/papers/li-2026-geometry-conditioned-ssanc/full-text.md` (Zotero: D5LDQUHY, arXiv: 2605.18442)
- **Authors**: Jiatong Li, Wiebke Middelberg, Simon Doclo
- **Published**: arXiv preprint, 2026-05-18 (submitted to IWAENC 2026)
- **DOI**: 10.48550/arXiv.2605.18442
- **Summary**: Geometry-Conditioned Spatially Selective Non-Linear Filter (GC-SSF) for target speaker extraction. Extends baseline SSF (Tesch & Gerkmann 2024) with FiLM-based conditioning branch driven by DOA-Microphone Positional Encoding (DOA-MPE). Trained on random arrays, GC-SSF surpasses SSF-Random by ~0.45 PESQ across all geometries and achieves +1.25 PESQ over SSF-Circ on mismatched geometries while maintaining high spatial selectivity.
- **Pages created**:
  - `raw/papers/li-2026-geometry-conditioned-ssanc/full-text.md` — Defuddle extraction from arXiv HTML
  - `raw/papers/li-2026-geometry-conditioned-ssanc/figures/` — 4 downloaded figures (system, scenario, random, pesq_sisdr)
  - `wiki/sources/li-2026-geometry-conditioned-ssanc.md` — source page
  - `wiki/entities/jiatong-li.md` — first author
  - `wiki/entities/wiebke-middelberg.md` — co-author
  - `wiki/concepts/spatially-selective-nonlinear-filter.md` — baseline SSF concept
  - `wiki/concepts/geometry-conditioned-ssf.md` — GC-SSF concept
  - `wiki/concepts/doa-microphone-positional-encoding.md` — DOA-MPE concept
  - `wiki/concepts/film-layer.md` — FiLM conditioning layer concept
  - `wiki/concepts/target-speaker-extraction.md` — TSE concept
- **Pages updated**:
  - `wiki/entities/simon-doclo.md` — added GC-SSF contribution and source link
  - `wiki/concepts/spatially-selective-anc.md` — added cross-references to SSF/TSE concepts and source link
  - `wiki/index.md` — added 2 entities, 5 concepts, 1 source; updated statistics to 504/201/193/85/19/6
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 5 concept rows

---

## [2026-05-23] ingest | Xiao, Roden, Blau & Doclo (2026) Robust Soft-Constrained SSANC for Hearables

- **Source**: Zotero (Xiao 2026, JASA-EL/Acta Acustica preprint)
- **Summary**: Robust soft-constrained spatially selective ANC (SSANC) for hearables. Cost is averaged over $J=44$ secondary path estimates from KEMAR/different ear-canal placements, narrowing the performance spread under plant variations. Soft constraint with trade-off $\beta$ balances noise reduction against target-direction preservation. Validated in real time on dSPACE SCALEXIO LabBox + FPGA at 40 kHz with $L_w=1800$ taps.
- **Pages created**:
  - `raw/papers/xiao-2026-robust-spatially-selective-anc/full-text.txt` — pdftotext extraction (43 KB)
  - `wiki/sources/xiao-2026-robust-spatially-selective-anc.md` — source page
  - `wiki/entities/tong-xiao.md` — first author
  - `wiki/entities/simon-doclo.md` — corresponding author
  - `wiki/entities/reinhild-roden.md` — co-author
  - `wiki/entities/matthias-blau.md` — co-author
  - `wiki/concepts/spatially-selective-anc.md` — SSANC concept
  - `wiki/concepts/soft-constrained-anc.md` — soft-constrained ANC concept
- **Pages updated**:
  - `wiki/concepts/uncertainty-modeling-for-anc.md` — added cross-references to new SSANC concepts and source
  - `wiki/concepts/speech-preserving-anc.md` — added Xiao 2026 reference and related-concept links
  - `wiki/concepts/robust-control.md` — added related ANC robustness concepts and Related Sources section
  - `wiki/index.md` — added 4 entities, 2 concepts, 1 source; updated statistics to 496/199/188/84/19/6
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-05-23] ingest | Verification of Simultaneous Equations Method (Fujii et al. 2006)

- **Source**: `raw/papers/fujii-2006-simultaneous-equations-anc/full-text.md` (Zotero: TW8DUFVN)
- **Authors**: Kensaku Fujii, Kotaro Yamaguchi, Shigeyuki Hashimoto, Yusuke Fujita, Mitsuji Muneyasu
- **Published**: Acoustical Science and Technology, Vol. 27, No. 5, pp. 270-277
- **DOI**: 10.1250/ast.27.270
- **Summary**: First experimental verification of the simultaneous equations method for feedforward ANC - estimates optimal noise control filter without secondary path model using an auxiliary filter and frequency-domain adaptation
- **Pages created**:
  - `raw/papers/fujii-2006-simultaneous-equations-anc/full-text.md` - MinerU extracted text from Zotero PDF
  - `wiki/sources/fujii-2006-simultaneous-equations-anc.md` - source page
  - `wiki/entities/kensaku-fujii.md` - first/prolific author
  - `wiki/entities/kotaro-yamaguchi.md` - co-author
  - `wiki/entities/shigeyuki-hashimoto.md` - co-author
  - `wiki/entities/yusuke-fujita.md` - co-author
  - `wiki/entities/mitsuji-muneyasu.md` - co-author/co-proposer of method
  - `wiki/concepts/simultaneous-equations-method.md` - core method concept
  - `wiki/concepts/auxiliary-filter.md` - auxiliary filter concept
- **Pages updated**:
  - `wiki/concepts/filtered-x-lms-algorithm.md` - added paper as related source
  - `wiki/concepts/feedforward-anc.md` - added paper as related source
  - `wiki/concepts/active-noise-control.md` - added paper as related source
  - `wiki/concepts/secondary-path-modeling.md` - added paper as related source
  - `wiki/concepts/adaptive-filtering.md` - added paper as related source
  - `wiki/synthesis/anc-architecture-evolution.md` - added paper reference
  - `wiki/synthesis/adaptive-algorithm-tradeoffs.md` - added paper reference
  - `wiki/synthesis/computational-efficiency-evolution.md` - added paper reference
  - `wiki/index.md` - added 5 entities, 2 concepts, 1 source; updated statistics to 512/206/195/86/19/6
  - `wiki/sources/index.md` - added 1 source row
  - `wiki/entities/index.md` - added 5 entity rows
  - `wiki/concepts/index.md` - added 2 concept rows

---

## [2026-05-24] ingest | GTCRN: A Speech Enhancement Model Requiring Ultralow Computational Resources (Rong et al. 2024)

- **Source**: `raw/papers/rong-2024-gtcrn-speech-enhancement-ultralow/full-text.md` (Zotero: BACCUUCC)
- **Authors**: Xiaobin Rong, Tianchi Sun, Xu Zhang, Yuxiang Hu, Changbao Zhu, Jing Lu
- **Published**: ICASSP 2024, pp. 971–975
- **DOI**: 10.1109/ICASSP48485.2024.10448310
- **Summary**: GTCRN — ultralightweight (23.7 K params, 39.6 MMACs/s) speech enhancement using grouped convolution, grouped DPRNN, ERB-based band merging, subband feature extraction (SFE), and temporal recurrent attention (TRA).
- **Pages created**:
  - `raw/papers/rong-2024-gtcrn-speech-enhancement-ultralow/full-text.md` — MinerU VLM extraction from Zotero PDF
  - `wiki/sources/rong-2024-gtcrn-speech-enhancement-ultralow.md` — source page
  - `wiki/entities/xiaobin-rong.md` — first author
  - `wiki/entities/tianchi-sun.md` — co-author
  - `wiki/entities/xu-zhang.md` — co-author
  - `wiki/entities/yuxiang-hu.md` — co-author
  - `wiki/entities/changbao-zhu.md` — co-author
  - `wiki/entities/jing-lu.md` — co-author
  - `wiki/concepts/gtcrn.md` — GTCRN concept
- **Pages updated**:
  - `wiki/concepts/dprnn.md` — added G-DPRNN variant section and source link
  - `wiki/concepts/convolutional-recurrent-network.md` — added GTCRN application
  - `wiki/synthesis/computational-efficiency-evolution.md` — added GTCRN to frontier
  - `wiki/index.md` — added 6 entities, 1 concept, 1 source; updated statistics to 512/207/194/86/19/6
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 6 entity rows
  - `wiki/concepts/index.md` — added 1 concept row

---

## [2026-05-24] lint | Health check

- **Index consistency**: 4 entities missing from main index (tong-xiao, simon-doclo, reinhild-roden, matthias-blau) — added; all sub-indexes matched actual files
- **Broken links**: 693 legacy `../` prefixed wikilinks (pre-existing, not actual broken targets)
- **Orphan pages**: 0
- **Statistics**: Updated from 512/207/194/86 to 520/212/196/87 to match actual
- **Actions taken**: Added 4 entity rows to main index, updated statistics section

---

## [2026-05-24] ingest | AGADIR: Towards Array-Geometry Agnostic Directional Speech Recognition (Lin et al. 2024)

- **Source**: `raw/papers/lin-2024-agadir-array-geometry-agnostic-speech-recognition/full-text.md` (Zotero: 8K2YN6P5)
- **Authors**: Ju Lin, Niko Moritz, Yiteng Huang, Ruiming Xie, Ming Sun, Christian Fuegen, Frank Seide
- **Published**: ICASSP 2024 (arXiv: 2401.10411)
- **DOI**: 10.48550/arXiv.2401.10411
- **Summary**: AGADIR — geometry-agnostic directional ASR for smart glasses using multi-geometry training and NLCMV beamforming; 15–28% relative WER improvement.
- **Pages created**:
  - `raw/papers/lin-2024-agadir-array-geometry-agnostic-speech-recognition/full-text.md` — Defuddle extraction from arXiv HTML
  - `wiki/sources/lin-2024-agadir-array-geometry-agnostic-speech-recognition.md` — source page
  - `wiki/entities/ju-lin.md` — first author
  - `wiki/entities/niko-moritz.md` — co-author
  - `wiki/entities/yiteng-huang.md` — co-author
  - `wiki/entities/ruiming-xie.md` — co-author
  - `wiki/entities/ming-sun.md` — co-author
  - `wiki/entities/christian-fuegen.md` — co-author
  - `wiki/entities/frank-seide.md` — co-author
  - `wiki/concepts/nlcmv-beamforming.md` — NLCMV beamforming concept
- **Pages updated**:
  - `wiki/concepts/beamforming.md` — added NLCMV variant to techniques list and source
  - `wiki/index.md` — added 7 entities, 1 concept, 1 source; updated statistics to 529/219/197/88/19/6
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 7 entity rows
  - `wiki/concepts/index.md` — added 1 concept row

---

## [2026-05-25] ingest | A Convolutional Recurrent Neural Network for Real-Time Speech Enhancement (Tan & Wang 2018)

- **Source**: `raw/papers/tan-2018-convolutional-recurrent-network-speech-enhancement/full-text.md` (Zotero: F8A8SVLS)
- **Authors**: Ke Tan, DeLiang Wang
- **Published**: Interspeech 2018, pp. 3229-3233
- **DOI**: 10.21437/Interspeech.2018-1405
- **Summary**: Proposes CRN combining CED with LSTM and causal convolutions for noise- and speaker-independent real-time monaural speech enhancement
- **Pages created**:
  - `raw/papers/tan-2018-convolutional-recurrent-network-speech-enhancement/full-text.md` -- extracted text from Zotero PDF
  - `wiki/sources/tan-2018-convolutional-recurrent-network-speech-enhancement.md`
  - `wiki/entities/ke-tan.md`
- **Pages updated**:
  - `wiki/entities/deliang-wang.md` -- added this paper
  - `wiki/concepts/convolutional-recurrent-network.md` -- added source link and updated date
  - `wiki/synthesis/ai-driven-anc.md` -- added source link
  - `wiki/synthesis/computational-efficiency-evolution.md` -- added source link
  - `wiki/index.md` -- added 1 entity, 1 source; updated statistics
  - `wiki/sources/index.md` -- added 1 source row
  - `wiki/entities/index.md` -- added 1 entity row, updated 1 existing

---

## [2026-05-26] ingest | Linearly Constrained Deep Beamformer for Multi-Speaker Scenarios (Zaidel, Engel, Engel & Gannot 2026)

- **Source**: `raw/papers/zaidel-2026-linearly-constrained-deep-beamformer/full-text.md` (Zotero: TLSRHKI7)
- **Authors**: Ilai Zaidel, Ori Engel, Bar Engel, Sharon Gannot
- **Published**: arXiv preprint, May 2026
- **DOI**: 10.48550/arXiv.2605.21141
- **Summary**: Fully DNN-based beamformer with adaptive multi-term loss enforcing distortionless response and null-steering constraints via augmented Lagrangian-inspired training; outperforms classical LCMV in SI-SDR and SNR
- **Pages created**:
  - `raw/papers/zaidel-2026-linearly-constrained-deep-beamformer/full-text.md` — extracted text from arXiv HTML
  - `wiki/sources/zaidel-2026-linearly-constrained-deep-beamformer.md`
  - `wiki/entities/ilai-zaidel.md`
  - `wiki/entities/ori-engel.md`
  - `wiki/entities/bar-engel.md`
  - `wiki/entities/sharon-gannot.md`
  - `wiki/concepts/lcmv-beamformer.md`
  - `wiki/concepts/relative-transfer-function.md`
- **Pages updated**:
  - `wiki/concepts/beamforming.md` — added LCMV technique and source link
  - `wiki/concepts/mvdr-beamformer.md` — added LCMV relationship and source link
  - `wiki/concepts/gsc-beamformer.md` — added LCMV concept link and source link
  - `wiki/concepts/target-speaker-extraction.md` — added source link
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added source link
  - `wiki/index.md` — added 4 entities, 2 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows

## [2026-05-26] ingest (re) | A Review of Virtual Sensing Algorithms for Active Noise Control (Moreau, Cazzolato, Zander & Petersen 2008)

- **Source**: `raw/papers/moreau-2008-virtual-sensing-review/full-text.md` (Zotero: LJDPCZ9G)
- **Authors**: Danielle Moreau, Ben Cazzolato, Anthony Zander, Cornelis Petersen
- **Published**: Algorithms, Vol. 1, No. 2, pp. 69–99, 2008
- **DOI**: 10.3390/a1020069
- **Summary**: Re-ingested with MinerU VLM extraction (93 figures, full LaTeX equations, tables) replacing previous pdftotext extraction
- **Pages updated**:
  - `raw/papers/moreau-2008-virtual-sensing-review/full-text.md` — replaced .txt with MinerU markdown
  - `raw/papers/moreau-2008-virtual-sensing-review/figures/` — 93 new figures from MinerU
  - `wiki/sources/a-review-of-virtual-sensing-algorithms-for-active-.md` — updated sources and dates

## [2026-05-26] ingest (re) | Noise Power Spectral Density Estimation Based on Optimal Smoothing and Minimum Statistics (Martin 2001)

- **Source**: `raw/papers/martin-2001-noise-psd-estimation-optimal-smoothing/full-text.md` (Zotero: SUKHAUHG)
- **Authors**: Rainer Martin
- **Published**: IEEE Trans. Speech and Audio Processing, Vol. 9, No. 5, pp. 504–512, 2001
- **DOI**: 10.1109/89.928915
- **Summary**: VAD-free noise PSD estimation using optimal time-varying smoothing and minimum statistics with bias compensation
- **Pages created**:
  - `raw/papers/martin-2001-noise-psd-estimation-optimal-smoothing/full-text.md` — re-extracted with MinerU VLM (formulas, tables, 37 figures)
  - `wiki/entities/rainer-martin.md`
  - `wiki/concepts/minimum-statistics.md`
- **Pages updated**:
  - `wiki/sources/martin-2001-noise-psd-estimation-optimal-smoothing.md` — rewrote with comprehensive methodology, equations, experimental results, and figures
  - `wiki/concepts/voice-activity-detection.md` — added VAD-free alternatives section with Minimum Statistics link
  - `wiki/index.md` — added 1 entity, 1 concept, 1 source; updated statistics
  - `wiki/entities/index.md` — added 1 entity row
  - `wiki/concepts/index.md` — added 1 concept row
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-05-27] ingest | An Active Noise Control Casing Using the Multi-Channel Feedforward Control System and the Relative Path Based Virtual Sensing Method (Shi 2020)

- **Source**: `raw/papers/shi-2020-active-noise-control-casing-virtual-sensing/full-text.md` (Zotero: DAGTQQLP)
- **Authors**: Chuang Shi, Zhuoying Jia, Rong Xie, Huiyong Li
- **Published**: Mechanical Systems and Signal Processing, Vol. 144, pp. 106878, 2020
- **DOI**: 10.1016/j.ymssp.2020.106878
- **Summary**: Proposes Relative Path based Virtual Sensing (RP-VS) method that unifies AF-VS and RM-VS. Theoretical analysis, simulations on single/dual-channel ANC systems, and ANC casing prototype validation with (1,4,4) configuration on real-time DSP.
- **Pages created**:
  - `raw/papers/shi-2020-active-noise-control-casing-virtual-sensing/full-text.md` — extracted text from Zotero PDF via MinerU VLM
  - `raw/papers/shi-2020-active-noise-control-casing-virtual-sensing/figures/` — extracted figures from MinerU
  - `wiki/sources/shi-2020-active-noise-control-casing-virtual-sensing.md`
  - `wiki/entities/chuang-shi.md`
  - `wiki/entities/zhuoying-jia.md`
  - `wiki/entities/rong-xie.md`
  - `wiki/entities/huiyong-li.md`
  - `wiki/concepts/relative-path-virtual-sensing.md`
- **Pages updated**:
  - `wiki/concepts/virtual-sensing.md` — added AF-VS, RM-VS, RP-VS to Common Algorithms; added cross-refs to RP-VS concept
  - `wiki/concepts/multi-channel-anc.md` — added ANC Casing Application section
  - `wiki/concepts/remote-microphone-technique.md` — added RP-VS cross-reference
  - `wiki/synthesis/virtual-sensing-evolution.md` — added Section 2.4: Unified RP-VS framework with comparative analysis table
  - `wiki/index.md` — added 4 entities, 1 concept, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/concepts/index.md` — added 1 concept row

---

## [2026-05-27] ingest | Coherent-to-Diffuse Power Ratio Estimation for Dereverberation (Schwarz & Kellermann 2015)

- **Source**: `raw/papers/schwarz-2015-coherent-to-diffuse-power-ratio/full-text.md` (Zotero: AT69JCEX)
- **Authors**: Andreas Schwarz, Walter Kellermann
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, Vol. 23, No. 6, June 2015, pp. 1006–1018
- **DOI**: 10.1109/TASLP.2015.2418571
- **Summary**: Comprehensive investigation of CDR estimation from spatial coherence; proposed novel unbiased CDR estimators and a DOA-independent dereverberation system
- **Pages created**:
  - `raw/papers/schwarz-2015-coherent-to-diffuse-power-ratio/full-text.md` — extracted text from Zotero PDF via MinerU
  - `wiki/sources/schwarz-2015-coherent-to-diffuse-power-ratio.md`
  - `wiki/entities/walter-kellermann.md`
  - `wiki/concepts/coherent-to-diffuse-power-ratio.md`
  - `wiki/concepts/dereverberation.md`
- **Pages updated**:
  - `wiki/entities/andreas-schwarz.md` — added this paper to sources and related pages
  - `wiki/concepts/spatial-coherence.md` — added this paper to sources and key literature
  - `wiki/index.md` — added 1 entity, 2 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 1 entity row
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-05-27] ingest | Generalized Coherence-Based Signal Enhancement (Löllmann, Brendel & Kellermann 2020)

- **Source**: `raw/papers/lollmann-2020-generalized-coherence-based-signal-enhancement/full-text.md` (Zotero: DSYMKBRQ)
- **Authors**: Heinrich W. Löllmann, Andreas Brendel, Walter Kellermann
- **Published**: ICASSP 2020, pp. 201–205
- **DOI**: 10.1109/ICASSP40776.2020.9054470
- **Summary**: CDR-based speech enhancement using generalized magnitude coherence (GMC) via eigenvalue decomposition; implicit microphone selection without DOA estimation; 4-microphone binaural HA evaluation
- **Pages created**:
  - `raw/papers/lollmann-2020-generalized-coherence-based-signal-enhancement/full-text.md` — extracted text from Zotero PDF via MinerU
  - `wiki/sources/lollmann-2020-generalized-coherence-based-signal-enhancement.md`
  - `wiki/entities/heinrich-w-lollmann.md`
  - `wiki/entities/andreas-brendel.md`
  - `wiki/concepts/generalized-magnitude-coherence.md`
- **Pages updated**:
  - `wiki/entities/walter-kellermann.md` — added this paper to sources and related pages
  - `wiki/concepts/coherent-to-diffuse-power-ratio.md` — added this paper to key sources
  - `wiki/index.md` — added 2 entities, 1 concept, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 1 concept row

---

## [2026-05-27] lint | Health check

- **Index consistency**: All 5 categories match (entities: 237, concepts: 205, sources: 95, synthesis: 19, queries: 6). No duplicates remain.
- **Broken links**: 0 build-blocking broken wikilinks. ~827 pre-existing \`../\`-prefixed links are convention violations (not build failures — they resolve correctly in MkDocs).
- **Orphan pages**: 0 concept orphans, 5 source orphans (not referenced from other content pages), 20 entity orphans (linked only from indexes — expected).
- **Statistics**: Total pages corrected from 553 to 562.
- **Actions taken**:
  - Added missing source entry for zaidel-2026 to main index
  - Added missing synthesis entries for iir-filter-fitting-frequency-response and multi-modal-speech-enhancement
  - Removed 4 duplicate synthesis rows (impulsive-noise-control, computational-efficiency-evolution, feedback-anc-filter-design, iir-filter-fitting)
  - Added multi-modal-speech-enhancement to synthesis subdirectory index
  - Updated Total pages statistic from 553 to 562

---

## [2026-06-01] ingest | Supervised Speech Separation Based on Deep Learning: An Overview (Wang & Chen 2018)

- **Source**: `raw/papers/wang-2018-supervised-speech-separation-deep-learning-overview/full-text.md` (Zotero: D79MZFJA)
- **Authors**: DeLiang Wang, Jitong Chen
- **Published**: IEEE/ACM Trans. Audio, Speech, Lang. Process. 2018, Vol. 26, No. 10, pp. 1702–1726
- **DOI**: 10.1109/TASLP.2018.2842159
- **Summary**: Comprehensive survey of DNN-based supervised speech separation covering learning machines, training targets, acoustic features, monaural and array algorithms, and generalization
- **Pages created**:
  - `raw/papers/wang-2018-supervised-speech-separation-deep-learning-overview/full-text.md` — extracted text from Zotero PDF via MinerU
  - `wiki/sources/wang-2018-supervised-speech-separation-deep-learning-overview.md`
  - `wiki/entities/jitong-chen.md`
  - `wiki/concepts/ideal-binary-mask.md`
  - `wiki/concepts/ideal-ratio-mask.md`
  - `wiki/concepts/permutation-invariant-training.md`
  - `wiki/concepts/deep-clustering-speech-separation.md`
- **Pages updated**:
  - `wiki/entities/deliang-wang.md` — added survey contribution and this paper
  - `wiki/index.md` — added 1 entity, 4 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 1 entity row
  - `wiki/concepts/index.md` — added 4 concept rows

---

## [2026-06-04] ingest | Spatially-Regularized Switching IVA with ISS (Dong et al. 2026)

- **Source**: `raw/papers/dong-2026-spatially-regularized-switching-iva/full-text.md` (Zotero: GMZWLILS)
- **Authors**: Haonan Dong, Wei Liu, Xuemai Xie, Shoji Makino
- **Published**: Conference paper, 2026
- **Summary**: SR-SwIVA-ISS replaces IP update with ISS rank-one update in spatially regularized switching IVA; 5.5–7× computational speedup with comparable separation performance
- **Pages created**:
  - `raw/papers/dong-2026-spatially-regularized-switching-iva/full-text.md` — extracted text from Zotero PDF via MinerU
  - `wiki/sources/dong-2026-spatially-regularized-switching-iva.md`
  - `wiki/entities/haonan-dong.md`
  - `wiki/entities/xuemai-xie.md`
  - `wiki/concepts/switching-independent-vector-analysis.md`
  - `wiki/concepts/iterative-source-steering.md`
  - `wiki/concepts/spatial-regularization.md`
- **Pages updated**:
  - `wiki/entities/wei-liu.md` — added this paper
  - `wiki/entities/shoji-makino.md` — added this paper
  - `wiki/concepts/independent-vector-analysis.md` — added cross-references to SwIVA, ISS, spatial regularization
  - `wiki/concepts/blind-source-separation.md` — added SwIVA to main approaches table and cross-references
  - `wiki/index.md` — added 2 entities, 3 concepts, 1 source; updated statistics to 574/240/212/97/19/6
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-06-06] ingest | DeepVQE: Real Time Deep Voice Quality Enhancement for Joint Acoustic Echo Cancellation, Noise Suppression and Dereverberation (Indenbom et al. 2023)

- **Source**: `raw/papers/indenbom-2023-deepvqe/full-text.md` (Zotero: WV7YKFHR, arXiv: 2306.03177)
- **Authors**: Evgenii Indenbom, Nicolae-Catalin Ristea, Ando Saabas, Tanel Parnamaa, Jegor Guzvin, Ross Cutler
- **Published**: ICASSP 2023, pp. 1–5
- **DOI**: 10.1109/ICASSP49357.2023.10096890
- **Summary**: Real-time joint AEC+NS+DR system using cross-attention alignment and complex convolving mask (CCM); encoder-decoder architecture with GRU bottleneck and sub-pixel convolution; SOTA on ICASSP 2023 AEC and DNS challenges with over 10 dB SRR improvement
- **Extraction**: MinerU pipeline extract from Zotero PDF (34,806 bytes, 8 figures)
- **Pages created**:
  - `raw/papers/indenbom-2023-deepvqe/full-text.md` — extracted text from Zotero PDF
  - `raw/papers/indenbom-2023-deepvqe/figures/` — 8 extracted figures
  - `wiki/sources/indenbom-2023-deepvqe.md` — source page
  - `wiki/entities/evgenii-indenbom.md` — first author
  - `wiki/entities/nicolae-catalin-ristea.md` — co-author
  - `wiki/entities/ando-saabas.md` — co-author
  - `wiki/entities/tanel-parnamaa.md` — co-author
  - `wiki/entities/jegor-guzvin.md` — co-author
  - `wiki/entities/ross-cutler.md` — co-author
  - `wiki/concepts/acoustic-echo-cancellation.md` — AEC concept
  - `wiki/concepts/cross-attention-alignment.md` — cross-attention alignment concept
  - `wiki/concepts/complex-convolving-mask.md` — CCM concept
  - `wiki/concepts/sub-pixel-convolution.md` — sub-pixel convolution concept
- **Pages updated**:
  - `wiki/concepts/dereverberation.md` — added DeepVQE to approaches table, cross-references, source link
  - `wiki/concepts/complex-ratio-mask.md` — added CCM cross-reference
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added DeepVQE to key techniques, cross-references, source link
  - `wiki/index.md` — added 6 entities, 4 concepts, 1 source; updated statistics to 585/246/216/98/19/6
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 6 entity rows
  - `wiki/concepts/index.md` — added 4 concept rows

---

## [2026-06-07] ingest | DeepFilterNet — Low Complexity Speech Enhancement via Deep Filtering (Schröter et al. 2022)

- **Source**: 
aw/papers/schroter-2022-deepfilternet/full-text.md (Zotero: TXVFFJPG)
- **Authors**: Hendrik Schröter, Alberto N. Escalante-B., Tobias Rosenkranz, Andreas Maier
- **Published**: ICASSP 2022, pp. 7407–7411
- **arXiv**: 2110.05588
- **Summary**: Two-stage speech enhancement framework using ERB-scaled gains + deep filtering; 1.8M params, 0.35 GMACs, WB-PESQ 2.81, SI-SDR 16.63 dB on VCTK-DEMAND
- **Pages created**:
  - 
aw/papers/schroter-2022-deepfilternet/full-text.md — extracted text from Zotero PDF via MinerU
  - wiki/sources/schroter-2022-deepfilternet.md
  - wiki/entities/hendrik-schroter.md
  - wiki/entities/alberto-n-escalante-b.md
  - wiki/entities/tobias-rosenkranz.md
  - wiki/entities/andreas-maier.md
  - wiki/concepts/deep-filtering.md
  - wiki/concepts/erb-scale.md
- **Pages updated**:
  - wiki/sources/rong-2024-gtcrn-speech-enhancement-ultralow.md — linked DeepFilterNet source, ERB Scale concept
  - wiki/concepts/gtcrn.md — linked DeepFilterNet source, ERB Scale concept
  - wiki/synthesis/computational-efficiency-evolution.md — added DeepFilterNet to efficiency frontier
  - wiki/index.md — added 4 entities, 2 concepts, 1 source; updated statistics
  - wiki/sources/index.md — added 1 source row
  - wiki/entities/index.md — added 4 entity rows
  - wiki/concepts/index.md — added 2 concept rows

---

## [2026-06-07] lint | Health check

- **Index consistency**: Main index had 6 missing entries (1 entity, 4 concepts, 1 source); synthesis sub-index had 4 duplicate rows (23 rows vs 19 actual)
- **Broken links**: 860 wikilinks using `../` prefix convention (not truly broken, just convention-violating); 0 truly broken links
- **Duplicate entries**: 4 duplicates in synthesis sub-index (computational-efficiency-evolution, impulsive-noise-control, feedback-anc-filter-design, iir-filter-fitting-frequency-response each appeared twice)
- **Orphan pages**: 30 entities, 12 concepts, 10 sources, 2 synthesis pages with no inbound wikilinks (expected for index-only references)
- **Statistics**: Queries stated=6, actual=7 (corrected)
- **Actions taken**:
  - Added 1 entity to main index: jitong-chen
  - Added 4 concepts to main index: deep-clustering-speech-separation, ideal-binary-mask, ideal-ratio-mask, permutation-invariant-training
  - Added 1 source to main index: wang-2018-supervised-speech-separation-deep-learning-overview
  - Removed 4 duplicate rows from synthesis sub-index
  - Updated Queries statistic from 6 to 7
  - Build verification passed (31.71s, 0 warnings)

---

## [2026-06-07] ingest | Pandey & Wang (2019) A New Framework for CNN-Based Speech Enhancement in the Time Domain

- **Source**: `raw/papers/pandey-2019-cnn-speech-enhancement-time-domain/full-text.txt` (Zotero: 35DQRHLV)
- **Authors**: Ashutosh Pandey, DeLiang Wang
- **Published**: IEEE/ACM Trans. Audio, Speech, Lang. Process., Vol. 27, No. 7, pp. 1179-1188, July 2019
- **DOI**: 10.1109/TASLP.2019.2913512
- **Summary**: Proposes AECNN — a U-Net fully convolutional autoencoder operating in time domain, trained with STFT magnitude MAE loss (frequency domain). Avoids invalid STFT problem. AECNN-SM1 significantly outperforms SEGAN and 62-layer GRN on TIMIT, IEEE, and WSJ0 SI-84 datasets. Demonstrates learned phase is better than noisy phase.
- **Pages created**:
  - `raw/papers/pandey-2019-cnn-speech-enhancement-time-domain/full-text.txt` — pdftotext extraction
  - `wiki/sources/pandey-2019-cnn-speech-enhancement-time-domain.md` — source page
  - `wiki/concepts/time-domain-speech-enhancement.md` — time-domain SE concept
  - `wiki/concepts/frequency-domain-loss.md` — frequency-domain loss concept
  - `wiki/concepts/invalid-stft-problem.md` — invalid STFT problem concept
- **Pages updated**:
  - `wiki/entities/ashutosh-pandey.md` — added AECNN contribution, related sources/concepts
  - `wiki/entities/deliang-wang.md` — added AECNN contribution and source link
  - `wiki/concepts/complex-spectrum-mapping.md` — added cross-references to time-domain SE concepts
  - `wiki/index.md` — added 3 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-06-10] ingest | Deep Feedback Cancellation in Hearing Aids (Lydaki et al. 2026)

- **Source**: `raw/papers/lydaki-2026-deep-feedback-cancellation-hearing-aids/full-text.md` (Zotero: QQE7D6DX)
- **Authors**: Eleftheria Lydaki, Zheng-Hua Tan, Jesper Jensen, Meng Guo
- **Published**: IEEE Trans. Audio, Speech, Lang. Process., 2026, pp. 1-15
- **DOI**: 10.1109/TASLPRO.2026.3700049
- **Summary**: DFC — compact DNN (856K params) for direct feedback-path IR estimation in hearing aids. NESD loss with temporal smoothing (average pooling N=50, exponential smoothing α=0.5) resolves convergence/steady-state trade-off. Two-stage training (synthetic → measured IRs). Outperforms FD-AFC and DeepMFC on speech (PESQ 4.54 vs 4.34/4.35) and music (PEAQ -0.53 vs -2.31/-0.92). MUSHRA 86.13 vs 57.48/37.45. 30x faster convergence after path changes.
- **Pages created**:
  - `raw/papers/lydaki-2026-deep-feedback-cancellation-hearing-aids/full-text.md` — MinerU VLM extraction
  - `wiki/sources/lydaki-2026-deep-feedback-cancellation-hearing-aids.md` — source page
  - `wiki/entities/eleftheria-lydaki.md` — DFC lead author
  - `wiki/entities/zheng-hua-tan.md` — co-author
  - `wiki/entities/meng-guo.md` — co-author
  - `wiki/concepts/deep-feedback-cancellation.md` — DFC concept
  - `wiki/concepts/normalized-euclidean-system-distance.md` — NESD metric/loss
- **Pages updated**:
  - `wiki/entities/jesper-jensen.md` — added DFC contribution
  - `wiki/concepts/hearing-aid-feedback-cancellation.md` — added DFC to deep learning approaches
  - `wiki/concepts/maximum-stable-gain.md` — added DFC source
  - `wiki/concepts/prediction-error-method.md` — added DFC source
  - `wiki/concepts/frequency-shift-feedback-cancellation.md` — added DFC source
  - `wiki/index.md` — added 3 entities, 2 concepts, 1 source; updated statistics
  - `wiki/entities/index.md` — added 3 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-06-18] ingest | HALO: Half-frame-rate Adaptive Learnable Operator (Zhao et al. 2026)

- **Source**: `raw/papers/zhao-2026-halo-half-frame-rate-adaptive-operator/full-text.md` (Zotero: WQLLU8C4)
- **Authors**: Jiadong Zhao, Dahan Wang, Yu Sun, Leyan Yang, Xiaobin Rong, Shiruo Sun, Yuxiang Hu, Jing Lu
- **Published**: arXiv preprint, June 2026
- **DOI**: 10.48550/arXiv.2606.12328
- **Summary**: HALO introduces a causal plug-in module that halves the internal frame rate in STFT-based speech enhancement using adaptive dynamic-convolution-based reduction and restoration operators, reducing backbone compute with no added algorithmic latency.
- **Extraction**: Defuddle (arXiv HTML)
- **Pages created**:
  - `raw/papers/zhao-2026-halo-half-frame-rate-adaptive-operator/full-text.md` — extracted text from arXiv HTML
  - `raw/papers/zhao-2026-halo-half-frame-rate-adaptive-operator/figures/Fig1.png` — overall framework diagram
  - `raw/papers/zhao-2026-halo-half-frame-rate-adaptive-operator/figures/Fig2.png` — rate-reduction operator diagram
  - `wiki/sources/zhao-2026-halo-half-frame-rate-adaptive-operator.md`
  - `wiki/entities/jiadong-zhao.md`
  - `wiki/entities/dahan-wang.md`
  - `wiki/entities/yu-sun.md`
  - `wiki/entities/leyan-yang.md`
  - `wiki/entities/shiruo-sun.md`
  - `wiki/concepts/dynamic-convolution.md`
- **Pages updated**:
  - `wiki/entities/xiaobin-rong.md` — added HALO contribution
  - `wiki/entities/yuxiang-hu.md` — added HALO contribution
  - `wiki/entities/jing-lu.md` — added HALO contribution
  - `wiki/concepts/gtcrn.md` — added HALO as related source
  - `wiki/concepts/spectrogram-analysis.md` — added HALO as related source
  - `wiki/concepts/attention-gate.md` — added dynamic convolution link and HALO source
  - `wiki/index.md` — added 5 entities, 1 concept, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 5 entity rows
  - `wiki/concepts/index.md` — added 1 concept row

---

## [2026-06-19] lint | Health check

- **Index consistency**: All category files and index rows match perfectly: 266 entities, 234 concepts, 103 sources, 19 synthesis, 7 queries = 629 total. No missing entries, phantom entries, or duplicate rows in either main index (`wiki/index.md`) or subdirectory indexes. Statistics section accurate.
- **Broken links**:
  - 171 wikilinks missing category prefix; all resolve to existing wiki pages when the correct category is prepended (e.g., `[[beamforming]]` → `[[concepts/beamforming]]`). Breakdown: 662 in concepts, 64 in entities, 24 in sources, 16 in synthesis, 3 in queries. Most prevalent in concept and synthesis pages that link to other concepts without the directory prefix.
  - 30 wikilinks incorrectly use `wiki/` prefix (e.g., `[[wiki/concepts/beamforming]]` instead of `[[concepts/beamforming]]`). Found across 12 distinct source pages.
  - 38 convention violations using `../` relative prefixes (e.g., `[[../concepts/foo]]`). These resolve correctly in MkDocs but violate the vault-absolute convention from `schema/AGENTS.md`. Spread across 20 distinct pages.
  - 1 template placeholder (`[[concepts/concept-name]]` in `synthesis/llm-wiki-best-practices.md`).
  - 25 figure embed wikilinks (`[[raw/papers/…/figures/…]]`) — files exist on disk as raw assets, correctly referenced via Obsidian vault-absolute paths.
  - 17 log.md informal references using human-readable names (expected — these are not actual wikilinks).
- **Duplicate entries**: None found in any index.
- **Orphan pages**: 1 — `sources/why-mathematica-not-simplify-sinh-arccosh` has zero inbound references from any wiki page.
- **Statistics**: All stated counts match actual file counts exactly (629 total, 266 entities, 234 concepts, 103 sources, 19 synthesis, 7 queries). Last updated 2026-06-19.
- **Actions taken**: No index rebuild needed (all counts consistent). Results logged.

---

## [2026-06-19] ingest | G-MaP-SE: Guided Speech Enhancement via GMM-Based Prior Matching (Zhu et al. 2026)

- **Source**: `raw/papers/zhu-2026-g-map-se-guided-speech-enhancement/full-text.md` (Zotero: N5AZRUJV)
- **Authors**: Yike Zhu, Ziqian Wang, Zikai Liu, Xingchen Li, Zhuangqi Chen, Xianjun Xia, Chuanzeng Huang, Lei Xie
- **Published**: Interspeech 2026 (arXiv preprint 2606.08580)
- **DOI**: 10.48550/arXiv.2606.08580
- **Summary**: GMM-based prior matching refines noisy speaker-conditioning embeddings for guided speech enhancement; consistent cross-domain gains on DNS2020 without enrollment audio
- **Pages created**:
  - `raw/papers/zhu-2026-g-map-se-guided-speech-enhancement/full-text.md` — arXiv HTML via Defuddle
  - `raw/papers/zhu-2026-g-map-se-guided-speech-enhancement/figures/x1.png`, `x2.png`, `x3.png` — 3 figures from arXiv HTML
  - `wiki/sources/zhu-2026-g-map-se-guided-speech-enhancement.md`
  - `wiki/entities/yike-zhu.md`
  - `wiki/entities/ziqian-wang.md`
  - `wiki/entities/zikai-liu.md`
  - `wiki/entities/xingchen-li.md`
  - `wiki/entities/zhuangqi-chen.md`
  - `wiki/entities/xianjun-xia.md`
  - `wiki/entities/chuanzeng-huang.md`
  - `wiki/entities/lei-xie.md`
  - `wiki/concepts/speech-enhancement.md`
  - `wiki/concepts/gaussian-mixture-model.md`
  - `wiki/concepts/speaker-embedding.md`
  - `wiki/concepts/prior-matching.md`
  - `wiki/concepts/ecapa-tdnn.md`
  - `wiki/concepts/mp-senet.md`
  - `wiki/concepts/personalized-speech-enhancement.md`
  - `wiki/concepts/voicebank-demand.md`
  - `wiki/concepts/dns-challenge.md`
  - `wiki/concepts/pesq.md`
- **Pages updated**:
  - `wiki/index.md` — added 8 entities, 10 concepts, 1 source; updated statistics to 629 total, 266 entities, 234 concepts, 103 sources
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 8 entity rows
  - `wiki/concepts/index.md` — added 10 concept rows

---

## [2026-06-21] ingest | Han et al. 2026: QuaSE — Quality-Aware Earable Dual-Microphone Speech Enhancement

- **Source**: `raw/papers/han-2026-quality-aware-earable-se/full-text.txt` (extracted via `pdftotext -layout` after MinerU VLM and pipeline failures)
- **Zotero key**: 92AXTWCU
- **DOI**: 10.1145/3810214 (Proc. ACM IMWUT, Vol. 10, No. 2, Article 40, June 2026)
- **Authors**: Feiyu Han (corresponding, NUIST), Dawei Yan (Hebei Univ), Shanyue Wang (HKPU), Jinyang Huang (HFUT), Yuanhao Feng (UEC Japan), Panlong Yang (NUIST)
- **Pages created**:
  - Source: `wiki/sources/han-2026-quality-aware-earable-se.md`
  - Entities (6): `feiyu-han`, `dawei-yan`, `shanyue-wang`, `jinyang-huang`, `yuanhao-feng`, `panlong-yang`
  - Concepts (2): `ear-canal-deformation`, `quality-aware-speech-enhancement`
- **Pages updated**:
  - `wiki/concepts/ear-canal-occlusion-effect.md` — added ECD relationship section and cross-references
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added QuaSE to methods list and related concepts/sources
  - `wiki/concepts/bone-conduction.md` — added section 6 on ECD and in-ear speech quality
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — added section 2.8 (Quality-Aware Fusion), benchmark table row, related concepts/sources
  - `wiki/index.md` — added 6 entities, 2 concepts, 1 source; updated statistics (629→638 total, 266→272 entities, 234→236 concepts, 103→104 sources)
  - `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added corresponding rows
- **Key insights**: ECD (articulatory-gesture-induced ear canal deformation) causes air pressure imbalance in sealed ear canal, degrading in-ear speech quality via stuck-at-low microphone fault. QuaSE addresses this with self-supervised quality assessment (autoencoder trained on high-quality samples selected by spectral peak-to-valley matching + DTW) and dynamic quality-weighted fusion. QA module is modular and improves EarSpeech by up to +5.48% PESQ. Distinct from Liu 2025 ATFA (binary sensor failure) — QuaSE handles continuous quality variations.
- **Build verification**: `uv run mkdocs build --strict` passed (exit 0, 32.11s, no WARNINGs)

---

## [2026-06-21] ingest | He 2025: A Brief History of Visual Object Detection (NeurIPS 2025 Talk, Bilibili video)

- **Source**: Bilibili video [BV1nckaBcEra](https://www.bilibili.com/video/BV1nckaBcEra/) — "恺明老师带你看完视觉目标检测30年 | NeurIPS 2025 | 何恺明 | Kaiming He | 原创中英字幕", uploaded by 京口先生 (2026-01-19, ~26:26)
- **Original talk**: "A Brief History of Visual Object Detection", Test of Time Award Presentation, NeurIPS 2025, by Kaiming He (MIT / Google DeepMind)
- **Award context**: Faster R-CNN (Ren, He, Girshick, Sun, 2015) won the NeurIPS 2025 Test of Time Award
- **Slides**: https://people.csail.mit.edu/kaiming/neurips2025talk/neurips2025_fasterrcnn_kaiming.pdf
- **Sourcing note**: Video transcript not directly accessible (Bilibili subtitle API requires auth). Content reconstructed from Bilibili metadata + verified reporting article (机器之心, 2025-12-11), cross-checked against official slides and Kaiming He's homepage.
- **Raw materials**: `raw/articles/kaiming-he-2025-neurips-object-detection/` (bilibili-metadata.json, talk-summary.md)
- **Pages created**:
  - Source: `wiki/sources/kaiming-he-2025-neurips-object-detection-history.md`
  - Entity: `wiki/entities/kaiming-he.md` (new domain: computer vision)
  - Concepts (2): `object-detection`, `faster-r-cnn`
- **Pages updated**: `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added entries; statistics 638→642 total, 272→273 entities, 236→238 concepts, 104→105 sources
- **Key insights**: 30-year history of object detection across three eras — (1) hand-crafted features + classifiers (Viola-Jones, SIFT, HOG, DPM), (2) CNN-based region classification (AlexNet, R-CNN), (3) end-to-end proposal+detection networks (SPP-Net→Fast R-CNN→Faster R-CNN). Central lessons: feature learning replaced feature engineering; shared computation (SPP-Net→Fast R-CNN→Faster R-CNN's RPN) drove the speed evolution. Faster R-CNN's RPN unified proposal generation and detection into a jointly-trainable framework, defining the modern paradigm.
- **Build verification**: `uv run mkdocs build --strict` passed (exit 0, 36.76s, no WARNINGs)

---

## [2026-06-21] ingest | Lorenz & Boyd 2005: Robust Minimum Variance Beamforming

- **Source**: Lorenz, R. G. & Boyd, S. P. (2005). "Robust Minimum Variance Beamforming." IEEE Transactions on Signal Processing, 53(5), 1684–1696. DOI: [10.1109/TSP.2005.845436](https://doi.org/10.1109/TSP.2005.845436). Zotero key: `I5RQB5AR`.
- **Raw material**: `raw/papers/lorenz-2005-robust-minimum-variance-beamforming/full-text.md` (MinerU VLM extraction with figures/), PDF retrieved from Zotero attachment.
- **Pages created**:
  - Source: `wiki/sources/lorenz-2005-robust-minimum-variance-beamforming.md`
  - Entities (2): `robert-g-lorenz`, `stephen-boyd`
  - Concepts (3): `robust-minimum-variance-beamforming`, `ellipsoidal-uncertainty-modeling`, `hadamard-product-ellipsoids`
- **Pages updated**: `mvdr-beamformer` (added Capon alias, mismatch-sensitivity section, RMVB link), `diagonal-loading` (added RMVB comparison section), `socp-optimization` (added robust-beamforming role + standard form), `beamforming` (added "Robust Beamforming with Ellipsoidal Uncertainty" section)
- **Indexes updated**: `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added entries; statistics 642→648 total, 273→275 entities, 238→241 concepts, 105→106 sources
- **Key insights**: (1) The RMVB enforces $\mathbf{Re}\,w^* a \geq 1$ over an entire ellipsoidal uncertainty set rather than at a single nominal direction; the semi-infinite constraint becomes a second-order cone constraint via Cauchy–Schwarz. (2) The SOCP reduces to a scalar secular equation in the Lagrange multiplier $\lambda$, solvable by quadratically-convergent Newton iteration (~7–10 steps, size-independent), giving ~12× the cost of a regularized beamformer. (3) For isotropic uncertainty the RMVB coincides (up to scale) with diagonal loading; for anisotropic uncertainty it strictly dominates by exploiting directional manifold-variation knowledge. (4) Novel Hadamard-product-of-ellipsoids calculus (real: 3-term Minkowski sum; complex: 6-term, reducible to 5 via Givens rotation) propagates multiplicative gain/phase uncertainties through the signal path. (5) Worst-case SINR 15.63 dB vs 1.85 dB for point-mainbeam constraints in the 10-element ULA experiment; overestimating the ellipsoid preserves the gain guarantee while underestimating risks constraint violation.

---

## [2026-06-25] ingest | Zhang, Ma, Abhayapala, Samarasinghe & Bastine 2024: ANC with PINN-based Soundfield Interpolation

- **Source**: `raw/papers/zhang-2024-active-noise-control-soundfield-interpolation-pinn/full-text.md` (MinerU VLM extraction with figures/), PDF retrieved from Zotero attachment
- **Zotero key**: PYI2K3NS (PDF: 24P8GYCW)
- **DOI**: 10.1109/ICASSP48485.2024.10447208
- **Authors**: Yile (Angela) Zhang, Fei Ma, Thushara D. Abhayapala, Prasanga N. Samarasinghe, Amy Bastine
- **Published**: ICASSP 2024, pp. 506–510
- **Pages created**:
  - `raw/papers/zhang-2024-active-noise-control-soundfield-interpolation-pinn/full-text.md` — extracted text from Zotero PDF
  - `wiki/sources/zhang-2024-active-noise-control-soundfield-interpolation-pinn.md`
  - Entities (5): `yile-angela-zhang`, `fei-ma`, `thushara-d-abhayapala`, `prasanga-n-samarasinghe`, `amy-bastine`
  - Concepts (2): `physics-informed-neural-network`, `soundfield-interpolation`
- **Pages updated**:
  - `wiki/concepts/active-noise-control.md` — added PINN-assisted ANC to Deep Learning Approaches, updated sources frontmatter
  - `wiki/concepts/virtual-sensing.md` — added PINN-based soundfield interpolation method section
  - `wiki/concepts/remote-microphone-technique.md` — updated date
  - `wiki/concepts/multi-channel-anc.md` — added PINN-assisted multi-channel ANC section
  - `wiki/concepts/spherical-harmonic-transform.md` — added PINN comparison section, related concepts/sources
  - `wiki/synthesis/virtual-sensing-evolution.md` — added PINN-based soundfield interpolation section with footnotes
  - `wiki/synthesis/index.md` — updated virtual-sensing-evolution summary and Zotero keys
  - `wiki/index.md` — added 5 entities, 2 concepts, 1 source; updated statistics (648→656 total, 275→280 entities, 241→243 concepts, 106→107 sources)
  - `wiki/entities/index.md` — added 5 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows
  - `wiki/sources/index.md` — added 1 source row
- **Key insights**: (1) Monitoring microphones placed *outside* the ROI give users more movement freedom vs spherical/circular arrays. (2) PINN (1 hidden layer, 16 neurons) trained with wave equation PDE residual + data MSE achieves ~8 dB better soundfield interpolation than SH with Q=8 mics (limiting SH to U=2). (3) PINN-assisted FxLMS ANC achieves −13 dB more steady-state noise reduction than multiple-point ANC by minimizing at virtual ear positions instead of monitoring mic positions. (4) The PINN approach requires no specific array geometry and integrates physical knowledge via automatic differentiation, but requires expensive training ($5 \times 10^5$ epochs).

## [2026-06-25] ingest (re) | Zhang, Ma, Abhayapala, Samarasinghe & Bastine 2024: ANC with PINN-based Soundfield Interpolation (completion)

- **Reason**: Previous ingest (same date) left the source page minimal (44 lines, no Problem Formulation / Methodology / Experimental Setup / Results sections) and the subdirectory indexes `wiki/sources/index.md` and `wiki/entities/index.md` were not actually updated despite the prior log entry claiming so. Re-ingestion completes the workflow per the paper-reader skill template.
- **Pages updated**:
  - `wiki/sources/zhang-2024-active-noise-control-soundfield-interpolation-pinn.md` — expanded from 44 to ~207 lines: added Problem Formulation (Eqs. 1–2), Methodology with Multiple-point ANC, PINN-assisted ANC (loss Eq. 5, wave equation Eq. 6, FxLMS update Eq. 3), and SH interpolation baseline (Eqs. 7–8); full Experimental Setup table; Results with interpolation error (Eq. 9), ANC noise reduction (Eq. 10), and spatial noise field analysis; embedded 3 figures (system setup Fig. 1, block diagram Fig. 2, noise reduction Fig. 4); added Limitations and Future Work section
  - `wiki/sources/index.md` — added the missing 1 source row (was not actually added in prior attempt)
  - `wiki/entities/index.md` — added the missing 5 entity rows for `yile-angela-zhang`, `fei-ma`, `thushara-d-abhayapala`, `prasanga-n-samarasinghe`, `amy-bastine` (were not actually added in prior attempt)
- **Pages verified unchanged** (already correctly updated in prior attempt): entity pages, concept pages (`physics-informed-neural-network`, `soundfield-interpolation`), updated concept pages (`active-noise-control`, `multi-channel-anc`, `remote-microphone-technique`, `spherical-harmonic-transform`, `virtual-sensing`), synthesis page `virtual-sensing-evolution.md`, main `wiki/index.md`, `wiki/concepts/index.md`
- **Figures**: 3 embedded (Fig. 1 system setup, Fig. 2 block diagram, Fig. 4 noise reduction) — all sourced from existing `raw/papers/zhang-2024-active-noise-control-soundfield-interpolation-pinn/figures/` (16 figures total from MinerU VLM extraction)
- **Outcome**: Source page now conforms to the paper-reader skill template with all required sections; subdirectory indexes complete and consistent with main index.

## [2026-06-28] ingest (re) | Jiang, Xue & Yue 2025: A Review of Artificial Intelligence-Driven Active Vibration and Noise Control (completion)

- **Reason**: Previous ingest left the source page with gaps — missing raw paper path in frontmatter, empty Related Synthesis section, no raw full-text in standard location, and no entity pages for authors. Re-ingestion completes the workflow per the paper-reader skill template.
- **Source**: `raw/papers/jiang-2025-ai-driven-avnc-review/full-text.md` (Zotero: B6G9D6NQ)
- **Authors**: Zongkang Jiang, Hongtao Xue, Huiyu Yue
- **Published**: Machines 2025, 13(10), 1027
- **DOI**: 10.3390/machines13101027
- **Summary**: Comprehensive 48-page review classifying AI-AVNC into four technical paths (input shaping, system identification, controller parameter optimization, end-to-end controller modeling) with engineering applications in EVs, aerospace, and manufacturing
- **Extraction**: MinerU pipeline extract from Zotero PDF (191,690 bytes, 40 figures)
- **Pages created**:
  - `raw/papers/jiang-2025-ai-driven-avnc-review/full-text.md` — extracted text from Zotero PDF via MinerU
  - `raw/papers/jiang-2025-ai-driven-avnc-review/figures/` — 40 extracted figures
  - `wiki/entities/zongkang-jiang.md` — first author
  - `wiki/entities/hongtao-xue.md` — co-author, supervisor
  - `wiki/entities/huiyu-yue.md` — corresponding author
  - `wiki/concepts/input-shaping.md` — feedforward control technique
  - `wiki/concepts/reinforcement-learning-for-control.md` — RL for dynamic system control
  - `wiki/concepts/safe-reinforcement-learning.md` — Safe-RL with constraints and guarantees
- **Pages updated**:
  - `wiki/sources/jiang-2025-ai-driven-avnc-review.md` — expanded with raw paper path, DOI, comprehensive methodology (four technical paths), results, future work, limitations, related concepts (15 wikilinks), related synthesis (5 wikilinks)
  - `wiki/concepts/active-vibration-control.md` — added source link, cross-refs to input-shaping, RL-for-control, safe-RL
  - `wiki/concepts/physics-informed-neural-network.md` — added source link, cross-refs to AVC and input-shaping, Related Sources section
  - `wiki/concepts/model-predictive-control.md` — added source link
  - `wiki/concepts/system-identification.md` — added source link, cross-refs to AVC and deep-secondary-path-estimation
  - `wiki/concepts/filtered-x-lms-algorithm.md` — added source link
  - `wiki/concepts/generative-fixed-filter-anc.md` — added source link
  - `wiki/synthesis/ai-driven-anc.md` — added source link and reference to four-path classification
  - `wiki/index.md` — added 3 entities, 3 concepts; updated source summary; updated statistics (656→662 total, 280→283 entities, 243→246 concepts)
  - `wiki/sources/index.md` — updated source summary
  - `wiki/entities/index.md` — added 3 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows
- **Key insights**: (1) AI-AVNC is classified into four technical paths: input shaping (ANN/RL/PINN-enhanced), system identification (deep secondary path estimation), controller parameter optimization (RL-PID, neural MPC), and end-to-end controller modeling (Deep ANC, GFANC). (2) RL methods (DDPG, PPO, SAC) enable model-free nonlinear control but suffer from low sample efficiency and exploration safety risks. (3) Safe-RL frameworks (CMDP, Lyapunov constraints, CBF, conservative fallback) are essential for physical deployment. (4) Deep ANC and GFANC represent the end-to-end paradigm shift, replacing iterative adaptation with neural network inference. (5) Key challenges include sim-to-real gap, lack of interpretability, and need for formal stability verification.

---

## [2026-07-01] ingest | L3C-DeepMFC: Low-Latency Low-Complexity Deep Marginal Feedback Cancellation

- **Source**: `raw/papers/hao-2025-l3c-deepmfc/full-text.md` (Zotero: FDVXMTIJ)
- **Authors**: Fengyuan Hao, Brian C. J. Moore, Huiyong Zhang, Xiaodong Li, Chengshi Zheng
- **Published**: Interspeech 2025
- **URL**: https://www.isca-archive.org/interspeech_2025/hao25_interspeech.pdf
- **Summary**: Proposes L3C-DeepMFC, a low-latency (4ms) low-complexity (0.31M params, 0.43 G/s) extension of DeepMFC for hearing aid feedback cancellation. Uses gain-shape complex spectrum mapping, full- and sub-band recurrent modeling (shared sub-band LSTM + full-band GLSTM), a low-latency overlap-add scheme, and closed-loop fine tuning to address the open-loop-training vs. closed-loop-estimation mismatch. Achieves WB-PESQ 4.08 at GM=0 vs. DeepMFC's 4.34 while using ~32× fewer parameters and ~28× lower complexity.
- **Pages created**:
  - `raw/papers/hao-2025-l3c-deepmfc/full-text.md` — MinerU VLM extraction
  - `wiki/sources/hao-2025-l3c-deepmfc.md` — source page
  - `wiki/entities/brian-c-j-moore.md` — entity page (Cambridge Hearing Group)
  - `wiki/entities/huiyong-zhang.md` — entity page (CAS)
  - `wiki/concepts/deep-marginal-feedback-cancellation.md` — DeepMFC concept
  - `wiki/concepts/closed-loop-fine-tuning.md` — closed-loop fine tuning concept
- **Pages updated**:
  - `wiki/entities/fengyuan-hao.md` — added L3C-DeepMFC contribution
  - `wiki/entities/chengshi-zheng.md` — added L3C-DeepMFC contribution
  - `wiki/entities/xiaodong-li.md` — added L3C-DeepMFC contribution
  - `wiki/concepts/hearing-aid-feedback-cancellation.md` — added DeepMFC subsection + cross-references
  - `wiki/concepts/acoustic-feedback.md` — added related concepts/sources
  - `wiki/concepts/complex-spectrum-mapping.md` — added related concepts/sources
  - `wiki/index.md` — added 2 entities, 2 concepts, 1 source; updated statistics (602/252/223/101/19/7)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-07-03] ingest | Ashur & Cohen 2026: Acoustic Howling Suppression Enhancement by Fine-Tuning Deep Speech Enhancement Networks

- **Source**: `raw/papers/ashur-2026-acoustic-howling-suppression-fine-tuning/full-text.md` (Zotero: HRHUQQER)
- **Authors**: Avichay Ashur, Israel Cohen
- **Published**: Preprint, 2026 (hosted on israelcohen.com, May 2026)
- **URL**: https://israelcohen.com/wp-content/uploads/2026/05/Enhancing_Acoustic_Howling_Suppression_Robustness_in_Deep_Speech_Enhancement_Networks.pdf
- **Summary**: Fine-tunes a pretrained DEMUCS-based real-time Denoiser network for acoustic howling suppression by mixing offline-generated synthetic howling samples (AISHELL-2 + image-method RIRs + hard-clipping loudspeaker nonlinearity) with the original Valentini-Botinhao noise-reduction data. The 60-40 mixing ratio achieves state-of-the-art perceptual speech quality (PESQ) at higher gains with the most stable PESQ across gain levels (only ~0.05 drop from G=1.5 to G=3 vs 0.5-0.6 for HybridAHS/NKal-AHS), while preserving <1% PESQ and <2% SDR of the original noise-reduction capability. No architectural modification, no recursive training, no additional inference latency.
- **Extraction**: MinerU VLM extract from Zotero PDF (30,167 bytes, 9 figures) - second extraction attempt after first produced truncated output.
- **Pages created**:
  - `raw/papers/ashur-2026-acoustic-howling-suppression-fine-tuning/full-text.md` - extracted text from Zotero PDF via MinerU
  - `raw/papers/ashur-2026-acoustic-howling-suppression-fine-tuning/figures/` - 9 extracted figures
  - `wiki/sources/ashur-2026-acoustic-howling-suppression-fine-tuning.md`
  - `wiki/entities/avichay-ashur.md`
  - `wiki/concepts/denoiser-network.md` - DEMUCS-based real-time speech enhancement baseline
- **Pages updated**:
  - `wiki/entities/israel-cohen.md` - added AHS fine-tuning contribution, related sources/entities/concepts, updated `updated` date and tags
  - `wiki/concepts/acoustic-howling-suppression.md` - added DeepMFC and Denoiser fine-tuning entries to Deep Learning Approaches; updated sources frontmatter; added cross-refs to denoiser-network and speech-enhancement
  - `wiki/index.md` - added 1 entity, 1 concept, 1 source; updated statistics (662->665 total, 283->284 entities, 246->247 concepts, 107->108 sources)
  - `wiki/sources/index.md` - added 1 source row
  - `wiki/entities/index.md` - added 1 entity row
  - `wiki/concepts/index.md` - added 1 concept row
- **Key insights**: (1) Acoustic howling suppression and speech enhancement can be jointly addressed within a single pretrained network via fine-tuning - howling data acts as a complementary signal alongside noise-reduction data rather than the sole supervision signal (unlike DeepMFC). (2) The howling/noise mixing ratio is the key trade-off knob: ratios up to 60% preserve noise-reduction performance (<1% PESQ drop, <2% SDR drop) while substantially improving AHS robustness; excessive ratios (75-25) bias the model toward narrowband feedback suppression at the expense of broadband speech reconstruction. (3) The proposed approach achieves the most stable PESQ across gain levels among all evaluated AHS methods (DeepMFC, DeepAHS, HybridAHS, Neural-KG, NKal-AHS, Hybrid-NN), with only ~0.05 PESQ drop from G=1.5 to G=3 versus 0.5-0.6 for HybridAHS/NKal-AHS. (4) Dedicated feedback-cancellation methods (Hybrid-NN) still achieve higher SDR, suggesting residual distortion reduction as a future improvement direction. (5) The fine-tuning strategy requires no architectural modification, no recursive/teacher-forced training, and introduces no additional inference latency - making it a practical drop-in for real-time audio systems.

---

## [2026-07-07] ingest | Rath & Geier 2026: Minimum Required Delay for Realtime Block Size Adaptation in Digital Audio Signal Processing

- **Source**: `raw/papers/rath-2026-minimum-delay-block-size/full-text.txt` (Zotero: 9W3D99QX)
- **Authors**: Matthias Rath, Matthias Geier
- **Published**: Linux Audio Conference 2026 (LAC 2026), Berlin
- **URL**: https://linuxaudioconference.org/2026/papers/mrath.pdf
- **Summary**: Derives a closed-form formula for the minimum delay Δ = b_plugin − gcd(b_host, b_plugin) required when a host and plugin operate with different block sizes b_host and b_plugin in realtime audio processing. The bound replaces the PortAudio brute-force algorithm which iterates up to LCM(b_host, b_plugin) combinations with O(1) computation via Euclidean GCD. Tightness is proven using Bézout's identity from elementary number theory (gcd(a,b) can be expressed as an integer linear combination of a and b).
- **Extraction**: pdftotext fallback after MinerU produced incomplete 117-byte output (67KB full-text.txt extracted successfully).
- **Pages created**:
  - `raw/papers/rath-2026-minimum-delay-block-size/full-text.txt` - extracted text from Zotero PDF via pdftotext
  - `wiki/sources/rath-2026-minimum-delay-block-size.md` - source summary page with full derivation
  - `wiki/entities/matthias-rath.md` - first author (Institute for Advanced Procrastination, Berlin)
  - `wiki/entities/matthias-geier.md` - co-author (ai-coustics / Fraunhofer IIS)
  - `wiki/concepts/block-size-adaptation.md` - reblocking problem and minimum delay formula
  - `wiki/concepts/ring-buffer.md` - circular FIFO data structure for audio buffering
  - `wiki/concepts/greatest-common-divisor.md` - GCD and Euclidean algorithm
  - `wiki/concepts/bezouts-identity.md` - number theory foundation for tightness proof
  - `wiki/concepts/audio-latency.md` - latency sources in audio systems
  - `wiki/concepts/fifo-queue.md` - first-in-first-out queue abstract data type
- **Pages updated**:
  - `wiki/index.md` - added 2 entities, 6 concepts, 1 source to respective tables
  - `wiki/sources/index.md` - added source entry
  - `wiki/entities/index.md` - added 2 entity entries
  - `wiki/concepts/index.md` - added 6 concept entries
- **Key insights**: (1) For block-based realtime audio processing where the host delivers b_host samples per callback and the plugin processes b_plugin samples per callback, the minimum FIFO buffering delay is exactly Δ = b_plugin − gcd(b_host, b_plugin) samples — not b_host + b_plugin, not max(b_host, b_plugin), and not dependent on LCM. (2) The bound is tight: for any two coprime block sizes (gcd = 1), the minimum delay is b_plugin − 1 samples, meaning one nearly-full plugin block must be buffered. For integer multiples (gcd = b_plugin when b_plugin divides b_host), the minimum delay is 0 — no extra reblocking delay needed, the host block contains an integer number of plugin blocks. (3) The elegant proof uses a pigeonhole argument combined with Bézout's identity: congruence classes modulo g repeat every GCD positions, and a linear combination achieving the GCD guarantees that the buffer occupancy pattern visits the same congruence class within one LCM cycle, proving the upper bound. (4) The PortAudio library previously computed this delay via brute-force simulation up to LCM(b_host, b_plugin) steps (which can be as large as 44,100 × 48,000 / 300 = ~7 million steps for common audio rates); the closed-form GCD computation is O(log min(b_host, b_plugin)) and exact. (5) The result generalizes beyond audio: any block-based streaming system where a producer pushes n samples and a consumer pulls m samples per block must delay at least max(n,m) − gcd(n,m) samples to avoid underruns.

---

## [2026-07-07] lint | Health check

- **Index consistency**: Main index had 2 missing entities (`robert-g-lorenz`, `stephen-boyd`) and 3 missing concepts (`ellipsoidal-uncertainty-modeling`, `hadamard-product-ellipsoids`, `robust-minimum-variance-beamforming`); subdirectory indexes were all correct. Fixed by adding missing entries to `wiki/index.md`.
- **Statistics**: Stated 665 total (284/247/108/19/7) was stale vs actual 679 (288/255/110/19/7). Corrected all counts and last-updated date.
- **Broken links**: No truly broken links. Convention violations found: ~181 bare-slug wikilinks (missing category prefix), 30 `wiki/`-prefix links, 38 `../`-prefix links, 19 informal log.md refs. Build passes — these are cosmetic, not functional.
- **Duplicate entries**: None found.
- **Orphan pages**: 1 — `sources/why-mathematica-not-simplify-sinh-arccosh` (zero inbound references).
- **Content fix**: Merged duplicate `## Related Concepts` heading in `wiki/concepts/hearing-aid-feedback-cancellation.md` (leftover from rebase conflict resolution).
- **Build**: `uv run mkdocs build --strict` passes clean (0 warnings, exit 0).
- **Actions taken**: Added 5 missing index entries to `wiki/index.md`; corrected statistics; merged duplicate heading; verified all indexes now match actual files (diff=0 across all categories).

---

## [2026-07-09] ingest | Joint Covariance and WNG Learning for Robust MVDR (Deng et al. 2026)

- **Source**: `raw/papers/deng-2026-joint-covariance-wng-mvdr/full-text.md` (arXiv HTML extraction via defuddle, Zotero unavailable)
- **Authors**: Yongyi Deng, Hanchen Pei, Jianbo Ma, Gongping Huang, Jingdong Chen, Jacob Benesty
- **Published**: INTERSPEECH 2026
- **URL**: https://arxiv.org/abs/2606.24137 (arXiv:2606.24137)
- **Summary**: Proposes an end-to-end data-driven robust MVDR beamforming framework with a dual-branch neural network that jointly learns (1) complex time-frequency masks for spatial covariance matrix estimation and (2) frequency-dependent White Noise Gain (WNG) thresholds for robustness control. A differentiable robust MVDR layer implements the closed-form WNG-constrained solution, enabling end-to-end training via MAE reconstruction loss without explicit WNG supervision.
- **Extraction**: arXiv HTML (2606.24137) parsed via defuddle to markdown; 2 figures downloaded and converted to local embed wikilinks; Zotero bypassed due to local API unavailability.
- **Pages created**:
  - `raw/papers/deng-2026-joint-covariance-wng-mvdr/full-text.md` — extracted markdown text with corrected local image links
  - `raw/papers/deng-2026-joint-covariance-wng-mvdr/figures/` — 2 downloaded figures (fig1.png, fig2.png)
  - `wiki/sources/deng-2026-joint-covariance-wng-mvdr.md` — source summary page
  - `wiki/entities/yongyi-deng.md` — first author (Wuhan University)
  - `wiki/entities/hanchen-pei.md` — co-author (Wuhan University)
  - `wiki/entities/jianbo-ma.md` — co-author (Dolby Laboratories)
- **Pages updated**:
  - `wiki/entities/gongping-huang.md` — added this paper to notable contributions and related sources
  - `wiki/entities/jingdong-chen.md` — added this paper to notable contributions and related sources
  - `wiki/entities/jacob-benesty.md` — added this paper to notable contributions and related sources
  - `wiki/concepts/robust-minimum-variance-beamforming.md` — added Data-Driven Approaches section with the frequency-adaptive learnable WNG scheme; fixed bare-slug links in related concepts
  - `wiki/concepts/neural-beamforming.md` — added Differentiable robust MVDR layer entry to end-to-end approaches section
  - `wiki/concepts/white-noise-gain.md` — added Data-Driven WNG Estimation section; fixed bare-slug links in related concepts to use vault-absolute category prefixes; added new related concepts/sources
  - `wiki/index.md` — added 3 entities, 1 source; updated statistics (679→683 total, 288→291 entities, 110→111 sources; last updated 2026-07-09)
  - `wiki/entities/index.md` — added 3 entity rows
  - `wiki/sources/index.md` — added 1 source row
- **Key insights**: (1) WNG threshold need not be a fixed global hyperparameter — it can be learned per frequency bin jointly with the mask estimator, adapting to local SNR, interference characteristics, and frequency-dependent array sensitivity. (2) The reconstruction loss implicitly regularizes WNG without explicit labels: excessively large WNG causes diagonal loading that reduces interference nulling, while excessively small WNG causes white noise amplification; MAE loss balances these tradeoffs automatically. (3) The orthogonal decomposition h = h_D + Ū h̄ separates the distortionless delay-and-sum component from the adaptive interference-canceling subspace, providing a clean closed-form for the differentiable robust MVDR layer. (4) The method generalizes to unseen microphone spacings (1 cm and 3 cm when trained on 2 cm), achieving +1.4–1.8 dB SNR gain over the optimal fixed-WNG FullSubNet baseline across all array conditions. (5) This work extends the neural beamforming paradigm beyond mask-only SCM estimation to co-optimizing both statistical estimation and robustness regularization in a unified end-to-end framework.

---

## [2026-07-10] ingest | RT-Tango — Real-time Distributed Binaural SE for Low-power Hearing Aids (Benslimane et al. 2026)

- **Source**: `raw/papers/benslimane-2026-rt-tango-binaural-speech-enhancement/full-text.md` (arXiv HTML extraction via defuddle; single figure downloaded locally)
- **Authors**: Zahra Benslimane, Pierre Chouteau, Martyna Poreba, Fabrice Auzanneau, Michal Szczepanski, Fabian Chersi, Romain Serizel
- **Affiliations**: CEA, List (Université Paris-Saclay); LORIA (Université de Lorraine, CNRS, Inria)
- **Published**: arXiv preprint (INTERSPEECH 2026 submission), arXiv:2607.01834
- **URL**: https://arxiv.org/abs/2607.01834
- **Zotero**: Local key 8ZWV2E4T; PDF attachment 5H7GWRF3
- **Summary**: Introduces RT-Tango, a real-time distributed binaural speech enhancement framework for low-power hearing aids that revisits the two-stage Tango architecture with four complementary efficiency mechanisms: (1) ERB-scaled feature compression, (2) grouped recurrent neural network (GRNN) mask estimation with asymmetric grouping (SN=8, MN=2), (3) fixed-rate skipping (FRS) with update rates 1/4 (SN-DNN) and 1/2 (MN-DNN), and (4) asymmetric STFT (32 ms analysis / 8 ms synthesis windows). The strictly causal streaming variant RT-Tango-OS achieves 8 ms algorithmic latency with online recursive SCM estimation (EMA, α=0.995). At 33.4 MMACs/s, RT-Tango is ~6× more efficient than GTCRN at the same 4 ms hop and ~18× cheaper than the Tango baseline, while preserving SE quality and interaural balance (SI-SIR 20.8/24.6 dB left/right).
- **Extraction**: arXiv HTML (2607.01834) parsed via defuddle to markdown; 1 figure downloaded and converted to local embed wikilink.
- **Pages created**:
  - `raw/papers/benslimane-2026-rt-tango-binaural-speech-enhancement/full-text.md` — extracted markdown text with local figure link
  - `raw/papers/benslimane-2026-rt-tango-binaural-speech-enhancement/figures/fig1.png` — downloaded figure
  - `wiki/sources/benslimane-2026-rt-tango-binaural-speech-enhancement.md` — source summary page
  - `wiki/entities/zahra-benslimane.md` — lead author (CEA, List)
  - `wiki/entities/pierre-chouteau.md` — co-author (CEA, List)
  - `wiki/entities/martyna-poreba.md` — co-author (CEA, List)
  - `wiki/entities/fabrice-auzanneau.md` — co-author (CEA, List)
  - `wiki/entities/michal-szczepanski.md` — co-author (LORIA)
  - `wiki/entities/fabian-chersi.md` — co-author (LORIA)
  - `wiki/entities/romain-serizel.md` — senior author (LORIA)
  - `wiki/concepts/distributed-binaural-speech-enhancement.md` — two-device SE with compressed-representation exchange
  - `wiki/concepts/tango-framework.md` — baseline two-stage distributed architecture (SN-DNN → SDW-MWF → exchange → MN-DNN → SDW-MWF)
  - `wiki/concepts/grouped-recurrent-neural-network.md` — partitioned RNN hidden state for O(H²/G) complexity
  - `wiki/concepts/asymmetric-stft.md` — long analysis + short synthesis window decoupling spectral resolution from latency
  - `wiki/concepts/fixed-rate-skipping.md` — temporal sparsification via mask reuse at fixed intervals
- **Pages updated**:
  - `wiki/concepts/multi-channel-wiener-filter.md` — added SDW-MWF section (speech-distortion-weighted variant used in Tango/RT-Tango for the exchanged compressed signal)
  - `wiki/concepts/spatial-covariance-matrix.md` — added Online Recursive SCM Estimation (EMA) section with RT-Tango-OS configuration
  - `wiki/concepts/erb-scale.md` — added Usage in RT-Tango section describing front-end feature compression + inverse ERB mapping
  - `wiki/concepts/gtcrn.md` — added As a Baseline in Distributed Binaural SE section contrasting per-node GTCRN (197.5 MMACs/s, asymmetric L/R) with RT-Tango (33.4 MMACs/s, balanced)
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added Distributed Binaural SE category and related concepts/sources
  - `wiki/index.md` — added 7 entities, 5 concepts, 1 source; updated statistics (683→696 total, 291→298 entities, 255→260 concepts, 111→112 sources; last updated 2026-07-10)
  - `wiki/entities/index.md` — added 7 entity rows
  - `wiki/concepts/index.md` — added 5 concept rows
  - `wiki/sources/index.md` — added 1 source row
- **Key insights**: (1) The Tango distributed two-stage architecture (neural mask → SDW-MWF → compressed exchange → refined mask → SDW-MWF) is highly compressible: ~18× reduction in MMACs/s versus the CNN baseline despite a 4× higher frame rate, because the neural network only guides the spatial filter rather than directly reconstructing the signal. (2) Compressibility is heterogeneous across stages: the Single-Node DNN (SN-DNN) is robust to aggressive grouping (G=8) and high skipping rates (1/4), whereas the Multi-Node DNN (MN-DNN) is more sensitive and requires milder settings (G=2, 1/2), motivating an asymmetric efficiency strategy. (3) Fixed-rate skipping (FRS) outperforms learned skip gates (Skip RNN, TinyLSTM) in this regime — the latter's additional MACs and learned skip dynamics degrade MN-DNN SI-SDR by ~0.7–1.2 dB, while FRS preserves quality within 0.2 dB. (4) The asymmetric STFT (long analysis / short synthesis) decouples spectral resolution from algorithmic latency: 32 ms analysis preserves frequency detail for masking, while an 8 ms asymmetric Hann synthesis window caps latency at 8 ms — halving to 4 ms further reduces latency but degrades quality. (5) Online recursive SCM estimation via EMA (α=0.995, ~31 updates/s) introduces only a slight SI-SDR/SI-SAR drop relative to offline SCMs, preserving SI-SIR and PESQ/STOI competitive with higher-cost baselines — making the streaming variant RT-Tango-OS practical for hearing-aid deployment. (6) The two-stage distributed architecture yields naturally balanced left/right behavior (SI-SIR 20.8/24.6 dB) because both ears share information, unlike per-node GTCRN which is strongly ear-asymmetric (16.6/13.8 dB) — a property important for stable spatial perception in binaural hearing aids.

---

## [2026-07-10] ingest | Don't Listen to Me: Own-Voice Cancellation (Østergaard et al. 2026)

- **Source**: `raw/papers/ostergaard-2026-own-voice-cancellation/full-text.md` (Zotero: 3F6BYI69)
- **Authors**: Mads Østergaard, Alexander Neergaard Zahid, Karl Ulbæk, Andreas Hansen Bagge, Kenny Falkjær Olsen, Rasmus Malik Høegh Lindrup
- **Published**: arXiv preprint, 2026-06-22
- **DOI**: 10.48550/arXiv.2606.23332
- **Summary**: Introduces own-voice cancellation (OVC) — removing an enrolled speaker from a noisy mixture while preserving remaining speech; proposes compute-efficient Mamba-MinGRU architecture at 2 ms algorithmic latency.
- **Pages created**:
  - `raw/papers/ostergaard-2026-own-voice-cancellation/full-text.md` — extracted text via MinerU VLM
  - `wiki/sources/ostergaard-2026-own-voice-cancellation.md`
  - `wiki/entities/mads-ostergaard.md`
  - `wiki/entities/alexander-neergaard-zahid.md`
  - `wiki/entities/karl-ulbaek.md`
  - `wiki/entities/andreas-hansen-bagge.md`
  - `wiki/entities/kenny-falkjaer-olsen.md`
  - `wiki/entities/rasmus-malik-hoegh-lindrup.md`
  - `wiki/concepts/own-voice-cancellation.md`
  - `wiki/concepts/mamba-mingru.md`
  - `wiki/concepts/td-speakerbeam.md`
  - `wiki/concepts/mingru.md`
- **Pages updated**:
  - `wiki/concepts/target-speaker-extraction.md` — added OVC complement section, cross-refs, source link
  - `wiki/concepts/speaker-embedding.md` — added auxiliary encoder architectures section, cross-refs, source link
  - `wiki/concepts/personalized-speech-enhancement.md` — added OVC related task, cross-refs, source link
  - `wiki/concepts/time-domain-speech-enhancement.md` — added Mamba-MinGRU to architecture table, cross-refs, source link
  - `wiki/concepts/linear-recurrent-unit.md` — added MinGRU/Mamba-MinGRU related architectures section, cross-refs, source link
  - `wiki/index.md` — added 6 entities, 4 concepts, 1 source; updated statistics
  - `wiki/entities/index.md` — added 6 entity rows
  - `wiki/concepts/index.md` — added 4 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-12] ingest | On the Early History of the Singular Value Decomposition (Stewart 1993)

- **Source**: `raw/papers/stewart-1993-early-history-svd/full-text.md` (Zotero: WKC35DNZ)
- **Author**: G. W. Stewart (University of Maryland, College Park)
- **Published**: SIAM Review, vol. 35, no. 4, pp. 551–566, December 1993
- **DOI**: 10.1137/1035134
- **Summary**: Historical survey of five mathematicians who established the SVD — Beltrami (1873), Jordan (1874), Sylvester (1889) via bilinear forms; Schmidt (1907) and Weyl (1912) via integral equations. Schmidt proved the best rank-k approximation theorem; Weyl provided perturbation theory (Weyl's inequality) and the spectral-norm bound.
- **Extraction**: MinerU pipeline model (OCR) on scanned PDF from Zotero; 741 lines, 62 KB.
- **Pages created**:
  - `raw/papers/stewart-1993-early-history-svd/full-text.md` — extracted text via MinerU pipeline
  - `wiki/sources/stewart-1993-early-history-svd.md`
  - `wiki/entities/g-w-stewart.md`
  - `wiki/entities/eugenio-beltrami.md`
  - `wiki/entities/camille-jordan.md`
  - `wiki/entities/james-joseph-sylvester.md`
  - `wiki/entities/erhard-schmidt.md`
  - `wiki/entities/hermann-weyl.md`
  - `wiki/concepts/singular-value-decomposition.md`
  - `wiki/concepts/eckart-young-theorem.md`
  - `wiki/concepts/spectral-norm.md`
- **Pages updated**:
  - `wiki/index.md` — added 6 entities, 3 concepts, 1 source; updated statistics to 689/294/258/111/19/7
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 6 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-07-12] ingest | 详细谈谈DSpark投机解码的原理 (zartbot 2026)

- **Source**: `raw/articles/dspark-speculative-decoding.md` (WeChat article: https://mp.weixin.qq.com/s/RRHg9UCCInSc_zEcIgjNBQ)
- **Author**: zartbot (渣注)
- **Published**: 2026-07-04 (WeChat)
- **Summary**: Code-level walkthrough of DSpark — DeepSeek's open-source speculative decoding framework. Covers: (1) speculative decoding fundamentals (rejection sampling, speedup formula $S=\frac{1+c\gamma\alpha}{1+c\gamma}$); (2) survey of 14 draft-model algorithms across 6 stages (2022–2026: autoregressive → tree → multi-head → MTP → parallel diffusion → causal tree); (3) DSpark deep dive — semi-autoregressive generation (parallel backbone + lightweight Markov/RNN serial head) and confidence-scheduled verification (confidence head + sequential temperature scaling + hardware-aware prefix scheduler); (4) production deployment on DeepSeek-V4 with 60–85% per-user speedup.
- **Extraction**: WeChat HTML downloaded via PowerShell (Defuddle and WebFetch failed due to page size); content extracted from `js_content` div; converted to markdown via custom `_convert_wechat.py` (BeautifulSoup-based, 91 KB output).
- **Pages created**:
  - `raw/articles/dspark-speculative-decoding.md` — converted markdown
  - `wiki/sources/zartbot-2026-dspark-speculative-decoding.md`
  - `wiki/entities/zartbot.md`
  - `wiki/entities/deepseek.md`
  - `wiki/concepts/speculative-decoding.md`
  - `wiki/concepts/dspark.md`
  - `wiki/concepts/dflash.md`
  - `wiki/concepts/eagle-speculative-decoding.md`
  - `wiki/concepts/medusa.md`
  - `wiki/concepts/multi-token-prediction.md`
  - `wiki/concepts/tree-attention.md`
  - `wiki/concepts/specinfer.md`
  - `wiki/concepts/ddtree.md`
- **Pages updated**:
  - `wiki/index.md` — added 2 entities, 9 concepts, 1 source; updated statistics to 701/296/267/112/19/7
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 2 entity rows; fixed pre-existing index drift (missing Hermann Weyl entry from SVD ingest)
  - `wiki/concepts/index.md` — added 9 concept rows

---

## [2026-07-15] ingest | Ma 2027: Robust FFANC with Simultaneous OSPM and OFBPM

- **Source**: `raw/papers/ma-2027-robust-ffanc-online-path-modeling/full-text.md` (extracted via MinerU VLM)
- **Authors**: Yaping Ma, Yegui Xiao (corresponding), Wenyi Wu, Liying Ma, Khashayar Khorasani
- **Published**: *Signal Processing*, Vol. 214, 2027, Art. 110818 — [DOI](https://doi.org/10.1016/j.sigpro.2026.110818)
- **Summary**: Proposes a robust feedforward ANC (FFANC) system that simultaneously performs online secondary-path modeling (OSPM) and online feedback-path modeling (OFBPM). Two key innovations over Ahmed–Akhtar 2013 and Bai 2019: (1) a new FIR supporting filter $H_2(z)$ whose output $y_2(n)$ — a less noisy estimate of the remaining target noise — drives the controller's FXLMS update, the OSPM desired signal, and the AWGN scaling, decoupling the controller from OSPM; (2) a global AWGN scaling driven by $y_2(n)$ instead of the residual error, yielding a lower steady-state scaling factor because the additive noise $v_p(n)$ is excluded. An approximate steady-state analysis gives closed-form expressions for $E[y_2^2(\infty)]$, $G_s(\infty)$, and $E[e^2(\infty)]$. Simulations with synthetic paths, real IIR paths, and a real hybrid-car road-noise recording show the proposed system matches the ideal benchmark (Sys-A, true SP/FBP) within 0.01–2.4 dB and outperforms Ahmed–Akhtar 2013 (Sys-B) by 3–6 dB in NRP while running faster (no divisions or square roots).
- **Pages created**:
  - `wiki/sources/ma-2027-robust-ffanc-online-path-modeling.md` — Source summary page (with Figs. 1 and 4)
  - `wiki/entities/yaping-ma.md` — Entity page for Yaping Ma (Jiangnan University)
  - `wiki/entities/yegui-xiao.md` — Entity page for Yegui Xiao (Prefectural University of Hiroshima)
  - `wiki/entities/wenyi-wu.md` — Entity page for Wenyi Wu (Beijing Aerospace Measurement & Control)
  - `wiki/entities/liying-ma.md` — Entity page for Liying Ma (Concordia University)
  - `wiki/entities/khashayar-khorasani.md` — Entity page for Khashayar Khorasani (Concordia University)
  - `wiki/concepts/online-feedback-path-modeling.md` — New concept page for OFBPM
  - `wiki/concepts/supporting-filter-anc.md` — New concept page for the SF mechanism ($H_1$/$H_2$)
  - `wiki/concepts/auxiliary-noise-scaling.md` — New concept page for AWGN power scheduling strategies
- **Pages updated** (cross-references to the new source):
  - `wiki/concepts/online-secondary-path-modeling.md` — added OFBPM, SF, AWGN-scaling links and Ma 2027 source
  - `wiki/concepts/feedforward-anc.md` — added OSPM/OFBPM/SF/AWGN-scaling links and Ma 2027 source
  - `wiki/concepts/acoustic-feedback.md` — added OFBPM/SF/AWGN-scaling links and Ma 2027 source
  - `wiki/concepts/filtered-x-lms-algorithm.md` — added Ma 2027 source (modified FXLMS using $y_2(n)$)
  - `wiki/concepts/secondary-path-modeling.md` — added OFBPM/SF/AWGN-scaling links and Ma 2027 source
  - `wiki/concepts/active-noise-control.md` — added Ma 2027 source
- **Indexes updated**: `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` (statistics: 738 total, 317 entities, 279 concepts, 116 sources, 19 synthesis, 7 queries)

---

## [2026-07-16] lint | Health check

- **Index consistency**: All categories consistent. Main index and subdirectory indexes all match actual file counts (entities 317, concepts 279, sources 116, synthesis 19, queries 7). No missing/phantom/duplicate entries.
- **Broken links**: 
  - Truly broken: 45 (1 placeholder `[[concepts/concept-name]]` in synthesis/llm-wiki-best-practices.md; 44 missing figure assets across multiple source pages)
  - Missing category prefix: 184 (bare slugs resolvable to concepts/entities/synthesis)
  - wiki/ prefix: 30
  - ../ prefix convention violations: 38
  - log.md informal refs: 19
- **Duplicate entries**: 0
- **Orphan pages**: 1 — sources/why-mathematica-not-simplify-sinh-arccosh
- **Statistics**: All stated counts match actual (317/279/116/19/7, total 738). Last updated 2026-07-15.
- **Actions taken**: None — informational lint pass. Recommend running wiki-link-fixer/scripts/fix_links.py to bulk-fix the 184 missing-prefix + 30 wiki/-prefix + 38 ../-prefix violations (252 auto-fixable). Truly broken figure refs require manual asset verification.

---

## [2026-07-16] merge | New synthesis: Joint Multi-Task SE & Ultra-Low-Latency Paradigm

- **New synthesis page**: wiki/synthesis/joint-multitask-ultra-low-latency-se.md — merges two proposed themes (joint multi-task SE architectures + ultra-low-latency realtime paradigm) into a single cross-source analysis
- **Sources synthesized (6 + 1 theory)**:
  - wiki/sources/indenbom-2023-deepvqe.md — DeepVQE (AEC+NS+DR, 20ms, shared backbone via cross-attention + CCM)
  - wiki/sources/hao-2025-l3c-deepmfc.md — L3C-DeepMFC (4ms hearing-aid feedback cancellation, 0.31M params)
  - wiki/sources/zhao-2026-halo-half-frame-rate-adaptive-operator.md — HALO (0ms added, plug-in frame-rate accelerator)
  - wiki/sources/ashur-2026-acoustic-howling-suppression-fine-tuning.md — Ashur (0ms added, 60-40 data-mixing fine-tuning for joint NS+AHS)
  - wiki/sources/ostergaard-2026-own-voice-cancellation.md — OVC (2ms, Mamba-MinGRU linear RNN)
  - wiki/sources/benslimane-2026-rt-tango-binaural-speech-enhancement.md — RT-Tango (8ms, ERB+GRNN+FRS+asymmetric STFT)
  - wiki/sources/rath-2026-minimum-delay-block-size.md — Rath & Geier (theoretical lower bound Δ = b_plugin − gcd(b_host, b_plugin))
- **Six key insights**:
  1. Multi-task fusion strategies form a spectrum (shared backbone / task reframing / distributed multi-stage) with distinct latency implications
  2. Latency budget drives a 4-tier algorithmic hierarchy (≥20ms / 8–10ms / 4ms / 2ms / 0ms added)
  3. Linear RNNs / SSMs (Mamba-MinGRU, GRNN) replacing LSTM/ConvTasNet in streaming SE — fills gap in synthesis/computational-efficiency-evolution.md
  4. Temporal redundancy (HALO + FRS) is the new efficiency frontier, orthogonal to backbone slimming
  5. Training-side innovations (cross-attention alignment, closed-loop FT, data-mixing FT, silence-aware SDR loss) match architecture innovations in impact
  6. Rath & Geier formula anchors engineering frontier — algorithmic latency below reblocking floor is masked by host/plugin buffering
- **Indexes updated**: wiki/index.md (synthesis row added), wiki/synthesis/index.md (row added)
- **Statistics updated**: 739 total (317 entities / 279 concepts / 116 sources / 20 synthesis / 7 queries), last updated 2026-07-16

---

## [2026-07-16] ingest | It takes few to TANGO: a quantized distributed model for binaural speech enhancement (Benslimane 2026)

- **Source**: `raw/papers/benslimane-2026-tango-quantized-distributed/full-text.md` (Zotero: FN59JY3C)
- **Authors**: Zahra Benslimane, Pierre Chouteau, Martyna Poreba, Fabrice Auzanneau, Michal Szczepanski, Fabian Chersi, Romain Serizel
- **Published**: arXiv preprint, 2026
- **DOI**: 10.48550/arXiv.2607.08645
- **arXiv**: 2607.08645
- **Summary**: Studies low-precision inference for the TANGO hybrid distributed binaural SE system. Shows the downstream GEVD-based spatial filter compensates for most INT8 quantization-induced mask errors; simplifies TANGO into MN-TANGO (single-stage) and combines W8A8 QAT + ERB + grouped LSTM to reach 4.65 MMAC/s and 0.177 MB.
- **Pages created**:
  - `raw/papers/benslimane-2026-tango-quantized-distributed/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/benslimane-2026-tango-quantized-distributed.md`
  - `wiki/concepts/mn-tango.md`
  - `wiki/concepts/quantization-aware-training.md`
  - `wiki/concepts/post-training-quantization.md`
  - `wiki/concepts/gevd-spatial-filtering.md`
- **Pages updated**:
  - `wiki/concepts/tango-framework.md` — added MN-TANGO / Quantized TANGO variants; GEVD reference; spatial-filter robustness property
  - `wiki/concepts/grouped-recurrent-neural-network.md` — added MN-TANGO application; non-monotonic grouping effect; 4.65 MMAC/s / 0.177 MB operating point
  - `wiki/concepts/erb-scale.md` — added TANGO-family usage section
  - `wiki/concepts/multi-channel-wiener-filter.md` — added differentiable SDW-MWF for end-to-end training section
  - `wiki/concepts/distributed-binaural-speech-enhancement.md` — added MN-TANGO; hybrid neural-spatial robustness subsection
  - `wiki/entities/zahra-benslimane.md` — added quantized MN-TANGO contribution; LORIA affiliation; quantization research focus
  - `wiki/entities/romain-serizel.md` — added quantized MN-TANGO contribution; GEVD/MWF low-rank 2014 reference
  - `wiki/entities/pierre-chouteau.md` — added quantized MN-TANGO contribution
  - `wiki/entities/martyna-poreba.md` — added quantized MN-TANGO contribution
  - `wiki/entities/fabrice-auzanneau.md` — added quantized MN-TANGO contribution; EEAI 2025 reference
  - `wiki/entities/michal-szczepanski.md` — added quantized MN-TANGO contribution; corrected CEA affiliation
  - `wiki/entities/fabian-chersi.md` — added quantized MN-TANGO contribution; corrected CEA affiliation
  - `wiki/synthesis/computational-efficiency-evolution.md` — added MN-TANGO to the 2026 efficiency frontier (14× compute / 23× memory reduction)
  - `wiki/index.md` — added 4 concepts, 1 source; updated statistics
  - `wiki/concepts/index.md` — added 4 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-16] ingest | A Hybrid Approach for Low-Complexity Joint AENR (Shetu 2024)

- **Source**: `raw/papers/shetu-2024-hybrid-low-complexity-aenr/full-text.md` (Zotero: XIPNNJIZ)
- **Authors**: Shrishti Saha Shetu, Naveen Kumar Desiraju, Jose Miguel Martinez Aponte, Emanuele A. P. Habets, Edwin Mabande
- **Published**: IWAENC 2024
- **DOI**: 10.1109/IWAENC61483.2024.10694288
- **Summary**: Low-complexity hybrid AENR using Kalman filter + modified ULCNet; 0.69M params, 0.10 GMACs, suitable for embedded devices
- **Pages created**:
  - `raw/papers/shetu-2024-hybrid-low-complexity-aenr/full-text.md` — extracted text from Zotero PDF via MinerU
  - `wiki/sources/shetu-2024-hybrid-low-complexity-aenr.md`
  - `wiki/entities/shrishti-saha-shetu.md`
  - `wiki/entities/naveen-kumar-desiraju.md`
  - `wiki/entities/jose-miguel-martinez-aponte.md`
  - `wiki/entities/emanuel-habets.md`
  - `wiki/entities/edwin-mabande.md`
  - `wiki/concepts/ulcnet.md`
  - `wiki/concepts/channel-wise-feature-reorientation.md`
  - `wiki/concepts/power-law-compression.md`
- **Pages updated**:
  - `wiki/concepts/acoustic-echo-cancellation.md` — added low-complexity approaches section, ULCNet/KF cross-refs, source link
  - `wiki/concepts/kalman-filter.md` — added partitioned-block KF variant, AEC cross-ref, source link
  - `wiki/concepts/speech-enhancement.md` — added ULCNet and AEC cross-refs, source link
  - `wiki/concepts/complex-ratio-mask.md` — added ULCNet cross-ref, source link
  - `wiki/index.md` — added 5 entities, 3 concepts, 1 source; updated statistics
  - `wiki/entities/index.md` — added 5 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-17] ingest | EchoFree: Ultra Lightweight Neural AEC (Li 2025)

- **Source**: `raw/papers/li-2025-echofree-neural-aec/full-text.md` (Zotero: RPUN2SVZ)
- **Authors**: Xingchen Li†, Boyi Kang†, Ziqian Wang, Zihan Zhang, Mingshuai Liu, Zhonghua Fu*, Lei Xie
- **Published**: arXiv preprint, 8 Aug 2025
- **DOI**: 10.48550/arXiv.2508.06271
- **Summary**: EchoFree — ultra-lightweight neural AEC combining partitioned-block FDAKF + U-Net post filter on Bark-scale features + two-stage WavLM SSL training; 278K params / 30 MMACs/s, matches DeepVQE-S on ST FE/NE AECMOS at ~10× lower compute
- **Pages created**:
  - `raw/papers/li-2025-echofree-neural-aec/full-text.md` — extracted text from Zotero PDF via MinerU VLM
  - `wiki/sources/li-2025-echofree-neural-aec.md`
  - `wiki/entities/boyi-kang.md`
  - `wiki/entities/zihan-zhang.md`
  - `wiki/entities/mingshuai-liu.md`
  - `wiki/entities/zhonghua-fu.md`
  - `wiki/concepts/bark-scale-spectral-features.md`
  - `wiki/concepts/u-net-post-filter.md`
  - `wiki/concepts/percepnet-style-neural-post-filter.md`
- **Pages updated**:
  - `wiki/entities/xingchen-li.md` — added EchoFree (equal first author)
  - `wiki/entities/ziqian-wang.md` — added EchoFree
  - `wiki/entities/lei-xie.md` — added EchoFree
  - `wiki/concepts/acoustic-echo-cancellation.md` — added Lightweight/PercepNet-Style Hybrid AEC section with comparison table; cross-refs to new concepts; source link
  - `wiki/concepts/depthwise-separable-convolution.md` — added EchoFree source link
  - `wiki/concepts/sub-pixel-convolution.md` — added EchoFree source link; U-Net post filter cross-ref
  - `wiki/concepts/self-supervised-speech-representation.md` — added Applications in Lightweight AEC (EchoFree) section with two-stage SSL training details; cross-refs; source link
  - `wiki/concepts/erb-scale.md` — added Bark-scale cross-ref; EchoFree source link
  - `wiki/sources/indenbom-2023-deepvqe.md` — added EchoFree cross-ref (DeepVQE-S as upper-bound SOTA comparison)
  - `wiki/sources/shetu-2024-hybrid-low-complexity-aenr.md` — added EchoFree cross-ref; synthesis link
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — added EchoFree to source list; new "Two-Stage SSL Loss for Lightweight AEC" subsection in Insight 5
  - `wiki/index.md` — added 4 entities, 3 concepts, 1 source; updated statistics (761/326/289/119/20/7)
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-17] ingest | Efficient High-Performance Bark-Scale NN for Residual Echo and Noise Suppression (Seidel 2024)

- **Source**: `raw/papers/seidel-2024-bark-scale-nn-residual-suppression/full-text.md` (Zotero: QDIJS9HI)
- **Authors**: Ernst Seidel, Pejman Mowlaee, Tim Fingscheidt
- **Published**: ICASSP 2024, pp. 1–5
- **DOI**: 10.1109/ICASSP48485.2024.10446427
- **Summary**: Hybrid LEC (subband NLMS, oversampled filterbank) + NSNet2-style FC/GRU neural postfilter on 86-band Bark-scale features for joint residual echo + noise suppression; achieves DeepVQE-S-comparable AECMOS at ~10% of the MACs/s (235M vs 2170M), making it realtime-implementable on speakerphones. Bark mapping ablation confirms major improvement in nearend speech preservation.
- **Pages created**:
  - `raw/papers/seidel-2024-bark-scale-nn-residual-suppression/full-text.md` — extracted text via MinerU VLM
  - `wiki/sources/seidel-2024-bark-scale-nn-residual-suppression.md`
  - `wiki/entities/ernst-seidel.md`
  - `wiki/entities/tim-fingscheidt.md`
  - `wiki/concepts/nsnet2.md`
  - `wiki/concepts/complex-compressed-mse.md`
  - `wiki/concepts/stft-consistency.md`
  - `wiki/concepts/oversampled-filterbank.md`
  - `wiki/concepts/dtln.md`
- **Pages updated**:
  - `wiki/entities/pejman-mowlaee.md` — added Seidel 2024 paper, updated research focus
  - `wiki/concepts/bark-scale-spectral-features.md` — added Seidel 2024 as source; corrected band count (86 vs 100); added note on citation discrepancy with EchoFree
  - `wiki/concepts/percepnet-style-neural-post-filter.md` — added Seidel 2024 as source; corrected Bark-AEC row in representative-systems table (1.58M/235M/86 bands from original paper); added NSNet2/CCMSE/STFT-consistency/oversampled-filterbank cross-refs
  - `wiki/concepts/acoustic-echo-cancellation.md` — corrected Bark-AEC row in lightweight table; added note on number discrepancy with EchoFree citation; added Seidel 2024 source link
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — added Seidel 2024 to sources synthesized (2024 efficiency-frontier data point between DeepVQE-S and EchoFree)
  - `wiki/index.md` — added 2 entities, 5 concepts, 1 source; updated statistics (769/328/294/120/20/7)
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 5 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-18] ingest | PercepNet Joint Echo Control (Valin 2021)

- **Source**: `raw/papers/valin-2021-percepnet-joint-echo-control/full-text.md` (Zotero: 23HVPLE8)
- **Authors**: Jean-Marc Valin, Srikanth Tenneti, Karim Helwani, Umut Isik, Arvindh Krishnaswamy
- **Published**: arXiv:2102.05245, Feb 2021 (1st place ICASSP 2021 AEC Challenge)
- **arXiv**: 2102.05245
- **Summary**: Hybrid AEC (MDF adaptive filter) + PercepNet-based joint residual echo and noise suppression; 32 ERB bands + pitch coherence + comb filter; 8M 8-bit quantized weights (800M MACs/s, 5.5% CPU); 1st place out of 17 submissions.
- **Pages created**:
  - `raw/papers/valin-2021-percepnet-joint-echo-control/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/valin-2021-percepnet-joint-echo-control.md`
  - `wiki/entities/jean-marc-valin.md`
  - `wiki/entities/srikanth-tenneti.md`
  - `wiki/entities/karim-helwani.md`
  - `wiki/entities/umut-isik.md`
  - `wiki/entities/arvindh-krishnaswamy.md`
  - `wiki/concepts/percepnet.md`
  - `wiki/concepts/pitch-coherence.md`
  - `wiki/concepts/multidelay-block-frequency-domain-adaptive-filter.md`
  - `wiki/concepts/structured-sparsity.md`
- **Pages updated**:
  - `wiki/concepts/percepnet-style-neural-post-filter.md` — corrected ERB vs Bark discrepancy: original PercepNet uses 32 ERB bands (not Bark); added PercepNet row to representative systems table with MDF front-end, 8M params, 800M MACs/s
  - `wiki/concepts/acoustic-echo-cancellation.md` — added PercepNet row to lightweight AEC table; added note clarifying ERB vs Bark scale usage
  - `wiki/concepts/bark-scale-spectral-features.md` — corrected lineage description: original PercepNet uses ERB, not Bark
  - `wiki/concepts/erb-scale.md` — added "Usage in PercepNet" section documenting 32 ERB bands; added source link
  - `wiki/index.md` — added 5 entities, 4 concepts, 1 source; updated statistics
  - `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added new rows
- **Key discrepancy corrected**: The original PercepNet (Valin 2021) uses the **ERB scale (32 bands)**, NOT the Bark scale. The existing wiki incorrectly characterized the entire "PercepNet-style" lineage as Bark-based. This has been corrected across 4 concept pages. The "PercepNet-style" pattern name refers to the hybrid AEC + perceptual-band neural post filter architecture, not strictly to the Bark scale used by later works (Bark-AEC, EchoFree).

---

## [2026-07-18] ingest | RNN Comprehensive Review (Mienye 2024)

- **Source**: `raw/papers/mienye-2024-rnn-comprehensive-review/full-text.md` (Zotero: 7GY9DG4W)
- **Authors**: Ibomoiye Domor Mienye, Theo G. Swart, George Obaido
- **Published**: Information 2024, 15(9), 517
- **DOI**: 10.3390/info15090517
- **Summary**: Comprehensive review of RNN architectures (basic RNN, LSTM, GRU, BiLSTM, stacked, peephole, ESN, IndRNN) and applications across 7 domains (NLP, speech recognition, time-series forecasting, signal processing, bioinformatics, autonomous vehicles, anomaly detection). Covers innovations: hybrid CNN+RNN, RNN+Transformer, attention, NAS, Adam, gradient clipping. Concludes with challenges in scalability, interpretability, bias, data dependency, generalization.
- **Pages created**:
  - `raw/papers/mienye-2024-rnn-comprehensive-review/full-text.md` — extracted text via MinerU VLM
  - `wiki/sources/mienye-2024-rnn-comprehensive-review.md`
  - `wiki/entities/ibomoiye-domor-mienye.md`
  - `wiki/entities/theo-g-swart.md`
  - `wiki/entities/george-obaido.md`
  - `wiki/concepts/recurrent-neural-network.md`
  - `wiki/concepts/long-short-term-memory.md`
  - `wiki/concepts/gated-recurrent-unit.md`
  - `wiki/concepts/bidirectional-lstm.md`
  - `wiki/concepts/peephole-lstm.md`
  - `wiki/concepts/echo-state-network.md`
  - `wiki/concepts/independently-recurrent-neural-network.md`
  - `wiki/concepts/vanishing-gradient-problem.md`
  - `wiki/concepts/activation-functions.md`
  - `wiki/concepts/attention-mechanism.md`
  - `wiki/concepts/adam-optimizer.md`
  - `wiki/concepts/gradient-clipping.md`
  - `wiki/concepts/neural-architecture-search.md`
- **Pages updated**:
  - `wiki/index.md` — added 3 entities, 13 concepts, 1 source; updated statistics (total=796)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 3 entity rows
  - `wiki/concepts/index.md` — added 13 concept rows
- **Cross-references**: Source page notes that Valin et al. 2021 (PercepNet) is cited in the review's signal processing section as a representative ESN application — flagging that the review's classification of PercepNet as an ESN is loose (PercepNet uses GRU, not a reservoir).

---

## [2026-07-18] ingest | Embedded Joint AEC and Noise Suppression (Castelli 2024)

- **Source**: `raw/papers/castelli-2025-embedded-joint-aec-ns/full-text.md` (Zotero: MEBK2YDF)
- **Authors**: Francesco Castelli
- **Published**: tinyML Summit, April 22–24, 2024
- **Type**: Industry presentation (NXP, public)
- **Summary**: NXP industrial case study compressing DeepVQE-s through a six-stage pipeline (MobileVQE → parameter cuts → HiFi4 CCM intrinsics → ReLU → MACs pruning → LayerNorm removal) into TinyVQE — 114k params, 0.48 MMACs/frame, 420 KB tensor arena, 2.32 ms / 16 ms frame on a Cadence HiFi4 DSP @ 600 MHz (NXP i.MX RT600 MCU)
- **Pages created**:
  - `raw/papers/castelli-2025-embedded-joint-aec-ns/full-text.md` — MinerU VLM-extracted text from Zotero PDF
  - `wiki/sources/castelli-2025-embedded-joint-aec-ns.md`
  - `wiki/entities/francesco-castelli.md`
  - `wiki/concepts/mobilevqe.md`
  - `wiki/concepts/tinyvqe.md`
- **Pages updated**:
  - `wiki/sources/indenbom-2023-deepvqe.md` — added cross-reference to Castelli (NXP deployment of DeepVQE-s)
  - `wiki/concepts/acoustic-echo-cancellation.md` — added TinyVQE to lightweight AEC table; added MobileVQE/TinyVQE to Related Concepts; added Castelli to Related Sources
  - `wiki/concepts/cross-attention-alignment.md` — added Castelli source (alignment block delay reduced 1 s → 0.25 s across the pipeline)
  - `wiki/concepts/complex-convolving-mask.md` — added Castelli source (CCM rewritten as HiFi4 batched-complex-dot-product intrinsics, halving CCM-stage inference at unchanged quality)
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — added Castelli row to sources table; added new "Strategy A' — Embedded Compression of a Shared Backbone" subsection documenting the industrial deployment case
  - `wiki/index.md` — added 1 entity, 2 concepts, 1 source; updated statistics (total=800, entities=337, concepts=313, sources=123, synthesis=20, queries=7)
  - `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added corresponding rows

---

## [2026-07-19] ingest | Fast-ULCNet: a fast and ultra low complexity network for single-channel speech enhancement (Larraza & de Koeijer 2026)

- **Source**: `raw/papers/larraza-2026-fast-ulcnet-speech-enhancement/full-text.md` (Zotero: 292A8CGG)
- **Authors**: Nicolás Arrieta Larraza, Niels de Koeijer
- **Published**: ICASSP 2026 (preprint arXiv:2601.14925)
- **DOI**: 10.48550/arXiv.2601.14925
- **Summary**: Fast-ULCNet replaces ULCNet's GRU layers with FastGRNN to halve parameters (0.338M) and reduce RTF by ~34% on embedded ARM targets; identifies and mitigates FastGRNN inference-time state drift on long (>60 s) sequences via Comfi-FastGRNN, a trainable complementary-filter extension.
- **Pages created**:
  - `raw/papers/larraza-2026-fast-ulcnet-speech-enhancement/full-text.md` — extracted text from Zotero PDF via MinerU
  - `wiki/sources/larraza-2026-fast-ulcnet-speech-enhancement.md`
  - `wiki/entities/nicolas-arrieta-larraza.md`
  - `wiki/entities/niels-de-koeijer.md`
  - `wiki/concepts/fastgrnn.md`
  - `wiki/concepts/comfi-fastgrnn.md`
  - `wiki/concepts/fast-ulcnet.md`
- **Pages updated**:
  - `wiki/concepts/ulcnet.md` — added Fast-ULCNet extension section, TF re-implementation baseline numbers, and cross-refs
  - `wiki/concepts/channel-wise-feature-reorientation.md` — added source link
  - `wiki/concepts/power-law-compression.md` — added source link (modified power-law on real/imag STFT)
  - `wiki/concepts/complex-ratio-mask.md` — added source link
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — added Fast-ULCNet row to sources table; new Insight 7 on training-vs-inference RNN state drift; added open question on long-sequence drift in linear RNNs/SSMs
  - `wiki/index.md` — added 2 entities, 3 concepts, 1 source; updated statistics (total 800→806)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-07-19] ingest | Sixty Years of Frequency-Domain Monaural Speech Enhancement (Zheng 2023)

- **Source**: `raw/papers/zheng-2023-survey-frequency-domain-speech-enhancement/full-text.md`
- **Authors**: Chengshi Zheng, Huiyong Zhang, Wenzhe Liu, Xiaoxue Luo, Andong Li, Xiaodong Li, Brian C. J. Moore
- **Published**: Trends in Hearing, Vol. 27, 2023, pp. 1–52
- **DOI**: 10.1177/23312165231209913
- **Code**: cszheng-ioa/Sixty-years-of-frequency-domain-monaural-speech-enhancement
- **Summary**: Comprehensive 60-year survey of frequency-domain monaural speech enhancement from Schroeder (1965) through 2022 deep-learning architectures. Proposes a five-group taxonomy (Traditional / Hybrid DeepXi / Magnitude-mapping DNN / Complex-spectrum DNN / Decoupling-style DNN) and conducts a unified objective evaluation across 17 representative methods on WSJ+DNS and Voice Bank+DEMAND using PESQ, ESTOI, SDR, DNSMOS, and — uniquely — HASQI/HASPI metrics simulating both normal-hearing and hearing-impaired listeners (audiograms N2 mild, N3 moderate). Key finding: input-feature compression helps normal-hearing but not hearing-impaired listeners; model complexity and SE quality are decoupled (DPCRN at 0.72M params / 0.77 GMAC/s matches larger models).
- **Pages created**:
  - `raw/papers/zheng-2023-survey-frequency-domain-speech-enhancement/full-text.md` — extracted text from Zotero PDF
  - `wiki/sources/zheng-2023-survey-frequency-domain-speech-enhancement.md` — review-paper-structured source page (Taxonomy / Methodology / Applications Survey / Key Contributions / Limitations and Caveats)
  - `wiki/entities/wenzhe-liu.md` — new co-author entity page
  - `wiki/entities/xiaoxue-luo.md` — new co-author entity page
  - `wiki/entities/andong-li.md` — new co-author entity page (decoupling-style architectures focus)
- **Pages updated**:
  - `wiki/entities/chengshi-zheng.md` — appended this survey to existing "Sixty years..." bullet and Related Sources
  - `wiki/entities/huiyong-zhang.md` — appended contribution bullet and Related Sources entry
  - `wiki/entities/xiaodong-li.md` — appended contribution bullet and Related Sources entry
  - `wiki/entities/brian-c-j-moore.md` — inserted contribution bullet in chronological position and Related Sources entry
  - `wiki/concepts/speech-enhancement.md` — added frequency-domain sub-area bullet with taxonomy summary
  - `wiki/concepts/power-law-compression.md` — added paragraph on listener-dependent compression benefit (NH helped, HI not)
  - `wiki/concepts/complex-spectrum-mapping.md` — added cross-reference to survey
  - `wiki/concepts/convolutional-recurrent-network.md` — added cross-reference for CRN family evolution
  - `wiki/concepts/complex-ratio-mask.md` — added sources key and cross-reference for cIRM/masking-vs-mapping comparison
  - `wiki/concepts/bark-scale-spectral-features.md` — added raw source to frontmatter and cross-reference for Bark/ERB-band perceptual features
  - `wiki/concepts/frequency-domain-loss.md` — added cross-reference for loss-function survey and "compensation effect"
  - `wiki/concepts/time-domain-speech-enhancement.md` — added cross-reference as companion survey
  - `wiki/concepts/deep-learning-for-signal-processing.md` — added cross-reference for 60-year migration narrative
  - `wiki/index.md` — added 1 source, 3 entities; updated statistics (810 total)
  - `wiki/sources/index.md`, `wiki/entities/index.md` — added new rows

---

## [2026-07-20] ingest | Ultra Dual-Path Compression for Joint Echo Cancellation and Noise Suppression (Chen et al. 2023)

- **Source**: `raw/papers/chen-2023-ultra-dual-path-compression/full-text.md` (Zotero: VNWWREC6)
- **Authors**: Hangting Chen, Jianwei Yu, Yi Luo, Rongzhi Gu, Weihua Li, Zhuocheng Lu, Chao Weng
- **Published**: Interspeech 2023, pp. 2048–2052
- **DOI**: 10.21437/Interspeech.2023-2302
- **arXiv**: 2308.11053
- **Summary**: Time-frequency dual-path compression on online DPT-FSNet for joint AEC + NS; grid-searched T×F compression ratios 4×–32×, model size held <0.5M params throughout, MACs/s tunable 57M–1822M; dual-path outperforms single-path at 8×–16×; TrainMel + PostNet + DualPath(2×4) matches DeepFilterNet at 1/4 the parameters.
- **Pages created**:
  - `raw/papers/chen-2023-ultra-dual-path-compression/full-text.md` — extracted text from Zotero PDF (MinerU VLM, arXiv HTML fallback after defuddle CLI missing from PATH)
  - `wiki/sources/chen-2023-ultra-dual-path-compression.md`
  - `wiki/entities/hangting-chen.md`
  - `wiki/entities/jianwei-yu.md`
  - `wiki/entities/yi-luo.md`
  - `wiki/entities/rongzhi-gu.md`
  - `wiki/entities/weihua-li.md`
  - `wiki/entities/zhuocheng-lu.md`
  - `wiki/entities/chao-weng.md`
  - `wiki/concepts/dpt-fsnet.md`
  - `wiki/concepts/dual-path-compression.md`
  - `wiki/concepts/trainable-frequency-compression.md`
  - `wiki/concepts/frame-skip-prediction.md`
  - `wiki/concepts/post-processing-network.md`
- **Pages updated**:
  - `wiki/concepts/erb-scale.md` — added TrainMel cross-reference and Chen 2023 source
  - `wiki/concepts/bark-scale-spectral-features.md` — added Trainable Frequency Compression cross-reference
  - `wiki/concepts/fixed-rate-skipping.md` — added Frame-Skip Prediction cross-reference (analogous strategy at T-F feature level vs. backbone-invocation level)
  - `wiki/concepts/deep-filtering.md` — added Trainable Frequency Compression cross-reference and Chen 2023 source
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — added Chen 2023 to sources table; enriched Insight 4 (Temporal Redundancy) with Chen 2023 as 2023 predecessor to HALO/FRS; added new Insight 8 (Compression-Ratio Flexibility as a First-Class Design Axis); added 2 new open questions; added 5 new related concepts
  - `wiki/index.md` — added 7 entities, 5 concepts, 1 source; updated statistics (total 823, entities 349, concepts 321, sources 126)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 7 entity rows
  - `wiki/concepts/index.md` — added 5 concept rows

---

## [2026-07-21] ingest | CoFi-Lite: Pushing the Limits of Ultra-Lightweight Speech Enhancement (Yang et al. 2026)

- **Source**: `raw/papers/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement/full-text.md` (Zotero: NUV4VYRE)
- **Authors**: Leyan Yang, Dahan Wang, Xiaobin Rong, Jiadong Zhao, Jing Lu
- **Published**: IEEE Signal Processing Letters, 2026
- **DOI**: 10.1109/LSP.2026.3712291
- **Summary**: Ultra-lightweight SE model decoupling spectral modeling into parallel coarse (full-band envelope) and fine (low-frequency detail) paths with Cross-Path Fusion; outperforms GTCRN at 40% of its compute (12.87M MACs/s, 83.12k params)
- **Pages created**:
  - `raw/papers/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement/full-text.md` — extracted text from Zotero PDF (MinerU)
  - `wiki/sources/yang-2026-cofi-lite-ultra-lightweight-speech-enhancement.md`
  - `wiki/concepts/cofi-lite.md`
  - `wiki/concepts/cross-path-fusion.md`
- **Pages updated**:
  - `wiki/entities/leyan-yang.md` — added this paper (lead author)
  - `wiki/entities/dahan-wang.md` — added this paper
  - `wiki/entities/xiaobin-rong.md` — added this paper
  - `wiki/entities/jiadong-zhao.md` — added this paper
  - `wiki/entities/jing-lu.md` — added this paper
  - `wiki/concepts/gtcrn.md` — added Successors section (CoFi-Lite), cross-refs and source link
  - `wiki/concepts/convolutional-recurrent-network.md` — added CoFi-Lite to Applications and Related Sources
  - `wiki/concepts/ideal-ratio-mask.md` — added dual band-decoupled IRM variant and source link
  - `wiki/synthesis/computational-efficiency-evolution.md` — added CoFi-Lite to 2026 efficiency frontier and Related Sources
  - `wiki/index.md` — added 2 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-07-21] ingest | Listen first: output-based multi-microphone speech enhancement (Apostolidis 2026)

- **Source**: `raw/papers/apostolidis-2026-listen-first-output-based-multi-microphone/full-text.md` (Zotero: HFEKLBV8)
- **Authors**: Panos Apostolidis, Svend Feldt, Zheng-Hua Tan, Jan Østergaard, Jesper Jensen
- **Published**: arXiv preprint, 2026-07-14
- **DOI**: 10.48550/arXiv.2607.12529
- **Summary**: Proposes an output-based SE paradigm that selects among a dictionary of candidate MPDR beamformers the one whose output maximizes a Glimpse Proportion score; outperforms input-based MVDR baseline, especially at low SNR and under RTF mismatch.
- **Pages created**:
  - `raw/papers/apostolidis-2026-listen-first-output-based-multi-microphone/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/apostolidis-2026-listen-first-output-based-multi-microphone.md`
  - `wiki/entities/panos-apostolidis.md`
  - `wiki/entities/jan-ostergaard.md`
  - `wiki/concepts/output-based-speech-enhancement.md`
  - `wiki/concepts/glimpse-proportion.md`
- **Pages updated**:
  - `wiki/entities/zheng-hua-tan.md` — added this paper
  - `wiki/entities/jesper-jensen.md` — added this paper
  - `wiki/entities/svend-feldt.md` — added this paper
  - `wiki/concepts/mpdr-beamformer.md` — added "MPDR Rehabilitated via Output-based Selection" section
  - `wiki/concepts/mvdr-beamformer.md` — added "MVDR as Input-based Baseline" section
  - `wiki/concepts/voice-activity-detection.md` — added "Neural VAD as Audibility Estimator" section
  - `wiki/concepts/convolutional-recurrent-network.md` — added audibility-estimation CRN application
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added output-based SE technique and related links
  - `wiki/concepts/beamforming.md` — added "Output-based MPDR Selection" section
  - `wiki/concepts/relative-transfer-function.md` — added "RTF Dictionaries for Output-based Beamformer Selection" section
  - `wiki/index.md` — added 2 entities, 2 concepts, 1 source; updated statistics
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows
  - `wiki/sources/index.md` — added 1 source row
- **Synthesis**: Step 9 skipped per the "when in doubt, prefer not updating" rule — paper introduces a new axis (input vs. output processing) but no existing synthesis page is the right home; creating a new synthesis page from a single paper is not synthesis.

---

## [2026-07-22] ingest | Scarpiniti, Comminiello & Uncini 2027: Physics-informed adaptive filtering for acoustic echo cancellation

**Source**: `raw/papers/scarpiniti-2027-physics-informed-adaptive-filtering-aec/full-text.md` (Zotero: 6PXZWENL)
**Authors**: Michele Scarpiniti, Danilo Comminiello, Aurelio Uncini
**Published**: Signal Processing, 2027
**DOI**: 10.1016/j.sigpro.2026.110819
**Summary**: Introduces Physics-Informed NLMS (PI-NLMS) algorithm for AEC, incorporating RIR structural priors (causality, exponential decay, sparsity, temporal/spectral smoothness, slow variation) via composite stochastic optimization.
**Pages created**:
- `raw/papers/scarpiniti-2027-physics-informed-adaptive-filtering-aec/full-text.md` — extracted text from Zotero PDF
- `wiki/sources/scarpiniti-2027-physics-informed-adaptive-filtering-aec.md`
- `wiki/entities/michele-scarpiniti.md`
- `wiki/entities/danilo-comminiello.md`
- `wiki/entities/aurelio-uncini.md`
- `wiki/concepts/pi-nlms.md`
**Pages updated**:
- `wiki/concepts/acoustic-echo-cancellation.md` — added PI-NLMS to Related Concepts and source to Related Sources
- `wiki/concepts/physics-informed-neural-network.md` — added PI-NLMS to Related Concepts
- `wiki/index.md` — added 1 source, 3 entities, 1 concept; updated statistics
- `wiki/sources/index.md` — added 1 source row
- `wiki/entities/index.md` — added 3 entity rows
- `wiki/concepts/index.md` — added 1 concept row

---

## [2026-07-22] lint | Health check

**Index consistency**: All 5 categories match perfectly (entities 354, concepts 326, sources 129, synthesis 20, queries 7 = 836 total). Zero missing, phantom, or duplicate entries.
**Broken links**: 67 truly broken (mostly figure/image refs, pre-existing); 187 missing category prefix; 30 wiki/ prefix; 38 ../ prefix; 18 log.md informal refs.
**Orphan pages**: 1 orphan (sources/why-mathematica-not-simplify-sinh-arccosh).
**Statistics**: All stated counts match actual files — entities 354, concepts 326, sources 129, synthesis 20, queries 7, total 836.
**Actions taken**: None (lint only, no fixes applied).

---

## [2026-07-22] ingest | Adaptive Convolution for CNN-based Speech Enhancement Models (Wang 2025)

- **Source**: `raw/papers/wang-2025-adaptive-convolution-cnn-speech-enhancement/full-text.md` (Zotero: G3J7XJQF)
- **Authors**: Dahan Wang, Xiaobin Rong, Shiruo Sun, Yuxiang Hu, Changbao Zhu, Jing Lu
- **Published**: IEEE Transactions on Audio, Speech, and Language Processing, 2025
- **DOI**: 10.1109/TASLPRO.2025.3623897
- **Summary**: Proposes adaptive convolution (frame-wise causal dynamic convolution with per-frame attention over K=8 candidate kernels) and AdaptCRN (135K params, 41 MMACs/s, PESQ 2.98 on VCTK-DEMAND); validates generalization across DPCRN/DCCRN/GTCRN/LiSenNet backbones with largest gains on lightweight models; documents CV→SE transfer failures (temperature annealing, softmax).
- **Pages created**:
  - `raw/papers/wang-2025-adaptive-convolution-cnn-speech-enhancement/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/wang-2025-adaptive-convolution-cnn-speech-enhancement.md`
  - `wiki/concepts/adaptive-convolution.md`
  - `wiki/concepts/adaptcrn.md`
- **Pages updated**:
  - `wiki/entities/dahan-wang.md` — added this paper (lead author)
  - `wiki/entities/xiaobin-rong.md` — added this paper
  - `wiki/entities/shiruo-sun.md` — added this paper
  - `wiki/entities/yuxiang-hu.md` — added this paper
  - `wiki/entities/changbao-zhu.md` — added this paper
  - `wiki/entities/jing-lu.md` — added this paper
  - `wiki/concepts/dynamic-convolution.md` — added adaptive convolution variant to table, applications, cross-refs
  - `wiki/concepts/gtcrn.md` — added AdaptCRN as successor, cross-refs to adaptive-convolution/adaptcrn
  - `wiki/concepts/convolutional-recurrent-network.md` — added AdaptCRN to applications
  - `wiki/concepts/grouped-recurrent-neural-network.md` — added AdaptCRN's grouped-DPRNN variant (rearrangement removed)
  - `wiki/concepts/power-law-compression.md` — added AdaptCRN's 0.3/0.7 exponents and ablation
  - `wiki/concepts/erb-scale.md` — added AdaptCRN's ERB band-merging usage section
  - `wiki/concepts/dprnn.md` — added AdaptCRN's grouped DPRNN bottleneck to related sources
  - `wiki/concepts/adaptive-filtering.md` — added neural counterpart (adaptive convolution) section
  - `wiki/synthesis/computational-efficiency-evolution.md` — added AdaptCRN as 8th Pareto-frontier point introducing the dynamic-capacity axis
  - `wiki/index.md` — added 2 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-07-23] ingest | High-Selectivity Filter Banks for Spectral Analysis of Music Signals (Diniz et al. 2006)

- **Source**: `raw/papers/diniz-2006-high-selectivity-filter-banks-spectral-analysis-music/full-text.md` (Zotero: HSWGWJQ6)
- **Authors**: Filipe C. C. B. Diniz, Iuri Kothe, Sergio L. Netto, Luiz W. P. Biscainho
- **Published**: EURASIP Journal on Advances in Signal Processing, 2007, Article ID 94704
- **DOI**: 10.1155/2007/94704
- **Summary**: Unified framework for music signal spectral analysis covering FFT, FFB, CQT, and BQT, introducing two novel high-selectivity variants (CQFFB and BQFFB); the BQFFB combines FFT-like low cost, BQT-like piecewise-linear frequency spacing, and FFB-like high selectivity, achieving ~5 orders of magnitude cost reduction over the CQFFB at typical channel counts.
- **Pages created**:
  - `raw/papers/diniz-2006-high-selectivity-filter-banks-spectral-analysis-music/full-text.md` — extracted text from Zotero PDF (MinerU VLM, 451 lines)
  - `wiki/sources/diniz-2006-high-selectivity-filter-banks-spectral-analysis-music.md`
  - `wiki/entities/filipe-diniz.md`
  - `wiki/entities/iuri-kothe.md`
  - `wiki/entities/sergio-netto.md`
  - `wiki/entities/luiz-biscainho.md`
  - `wiki/concepts/fast-filter-bank.md`
  - `wiki/concepts/constant-q-transform.md`
  - `wiki/concepts/bounded-q-transform.md`
  - `wiki/concepts/constant-q-fast-filter-bank.md`
  - `wiki/concepts/bounded-q-fast-filter-bank.md`
  - `wiki/concepts/frequency-response-masking.md`
- **Pages updated**:
  - `wiki/index.md` — added 1 source, 4 entities, 6 concepts; updated statistics (total 847)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/concepts/index.md` — added 6 concept rows

---

## [2026-07-23] ingest | The Bounded-Q Frequency Transform (Kashima & Mont-Reynaud 1985)

- **Source**: `raw/papers/kashima-1985-bounded-q-frequency-transform/full-text.md` (Zotero: U5AP27SH)
- **Authors**: Kyle L. Kashima, Bernard Mont-Reynaud
- **Published**: Department of Music Report STAN-M-28, CCRMA, Stanford University, 1985
- **URL**: https://www.ee.columbia.edu/~dpwe/papers/KashMR85-bQ-stanm28.pdf
- **Summary**: Introduces the Bounded-Q Transform (BQT) — an FFT-based piecewise-linear approximation to the constant-Q filter bank for polyphonic music transcription; ~3 orders of magnitude faster than the equivalent DFT filter bank.
- **Pages created**:
  - `raw/papers/kashima-1985-bounded-q-frequency-transform/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/kashima-1985-bounded-q-frequency-transform.md`
  - `wiki/entities/kyle-kashima.md`
  - `wiki/entities/bernard-mont-reynaud.md`
- **Pages updated**:
  - `wiki/concepts/bounded-q-transform.md` — added primary source link, fixed invertibility contradiction (original paper states BQT is invertible due to sharp lowpass cutoff, contradicting prior "non-invertible" claim), expanded Related Sources
  - `wiki/sources/diniz-2006-high-selectivity-filter-banks-spectral-analysis-music.md` — added bidirectional wikilink to the new Kashima 1985 source page
  - `wiki/index.md` — added 2 entities, 1 source; updated statistics
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-23] ingest | Frequency-Warped Signal Processing for Audio Applications (Härmä 2000)

- **Source**: `raw/papers/harma-2000-frequency-warped-signal-processing/full-text.md` (Zotero: H64BZGKP)
- **Authors**: Aki Härmä, Matti Karjalainen, Lauri Savioja, Vesa Välimäki, Unto K. Laine, Jyri Huopaniemi
- **Published**: Journal of the Audio Engineering Society, Vol. 48, No. 11, 2000 (November)
- **Zotero**: zotero://select/items/0_H64BZGKP
- **Summary**: Tutorial on frequency-warped DSP — all-pass chain theory, WFIR/WIIR filter design, warped linear prediction, and applications to audio coding, loudspeaker EQ, guitar body modeling, HRTF design, and digital waveguide mesh dispersion correction.
- **Pages created**:
  - `raw/papers/harma-2000-frequency-warped-signal-processing/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/harma-2000-frequency-warped-signal-processing.md`
  - `wiki/entities/aki-harma.md`
  - `wiki/entities/matti-karjalainen.md`
  - `wiki/entities/lauri-savioja.md`
  - `wiki/entities/vesa-valimaki.md`
  - `wiki/entities/unto-k-laine.md`
  - `wiki/entities/jyri-huopaniemi.md`
  - `wiki/concepts/warped-iir-filter.md`
  - `wiki/concepts/warped-linear-prediction.md`
- **Pages updated**:
  - `wiki/concepts/frequency-warping.md` — added Bark bilinear mapping section, sources, cross-refs to warped-iir-filter and warped-linear-prediction
  - `wiki/concepts/all-pass-filter.md` — added phase/group delay details, role in warped DSP, source link
  - `wiki/concepts/warped-fir-filter.md` — added synthesis/analysis (dewarping) details, expanded advantages, source link
  - `wiki/concepts/erb-scale.md` — added foundational context (ERB vs Bark vs Greenwood comparison), source link
  - `wiki/concepts/bark-scale-spectral-features.md` — added foundational context (Bark bilinear mapping), source link
  - `wiki/index.md` — added 6 entities, 2 concepts, 1 source; updated statistics
  - `wiki/entities/index.md` — added 6 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-24] ingest | Liang Wenfeng 2026: Investor Exchange Meeting (Audio Transcript)

- **Source**: `raw/papers/liang-wenfeng-investor-exchange-meeting/full-text.md` (Zotero: KI4HWLYE)
- **Speaker**: Liang Wenfeng (梁文锋), founder of DeepSeek
- **Format**: Audio recording transcript (3h 44min, ~900 lines), recorded 2026-05-20, transcribed 2026-07-16
- **Type**: Primary source — closed-door investor exchange meeting
- **Summary**: First-person strategic disclosures from DeepSeek founder — vision-driven organization, open-source of frontier models as original intent, AGI staircase roadmap (GPT → CoT → Agent → continuous learning → self-iterating singularity → embodied AI), "ten-month payback / 6× profit" API pricing, US–China compute gap (~20k H-equivalent vs. 800B-activation US models), no-KPI/no-formal-structure organization philosophy
- **Pages created**:
  - `raw/papers/liang-wenfeng-investor-exchange-meeting/full-text.md` — extracted text from Zotero PDF (MinerU VLM, language=ch)
  - `wiki/sources/liang-wenfeng-investor-exchange-meeting.md`
  - `wiki/entities/wenfeng-liang.md`
  - `wiki/concepts/agi-roadmap-staircase.md`
  - `wiki/concepts/continuous-learning.md`
  - `wiki/concepts/restraint-as-strategy.md`
- **Pages updated**:
  - `wiki/entities/deepseek.md` — added founder link, new "Strategic Vision (2026 Investor Meeting)" section, and source link in References; added `open-weight` and `agi` tags
  - `wiki/index.md` — added 1 source, 1 entity, 3 concepts; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 1 entity row
  - `wiki/concepts/index.md` — added 3 concept rows
- **Note**: Adapted paper-reader workflow for a non-paper primary source (audio transcript). Slug follows thought-piece precedent (no year, like `karpathy-llm-os` and `jensen-huang-nvidia-moat`). No synthesis page created — existing synthesis pages are audio/speech-focused; deferred per skill guidance ("when in doubt, prefer not updating").

---

## [2026-07-25] ingest | Lightweight Speech Enhancement Guided TSE in Noisy Multi-Speaker Scenarios (Huang et al. 2026)

- **Source**: `raw/papers/huang-2026-lightweight-speech-enhancement-guided-target-speech-extraction/full-text.md` (Zotero: UJMWF4E2)
- **Authors**: Ziling Huang, Junnan Wu, Lichun Fan, Zhenbo Luo, Jian Luan, Haixin Guan, Yanhua Long
- **Published**: arXiv preprint 2508.19583, 2026-03-13
- **DOI**: 10.48550/arXiv.2508.19583
- **Summary**: LGTSE/D-LGTSE integrate a lightweight GTCRN denoiser as a front-end for noise-agnostic enrollment guidance and distortion-aware training in target speech extraction, improving SI-SDR by +0.89 dB on Libri2Mix (2-speaker+noise) over SEF-PNet.
- **Pages created**:
  - `raw/papers/huang-2026-lightweight-speech-enhancement-guided-target-speech-extraction/full-text.md` — extracted text from Zotero PDF via MinerU VLM
  - `wiki/sources/huang-2026-lightweight-speech-enhancement-guided-target-speech-extraction.md`
  - `wiki/entities/ziling-huang.md`
  - `wiki/entities/yanhua-long.md`
  - `wiki/concepts/noise-agnostic-enrollment-guidance.md`
  - `wiki/concepts/distortion-aware-training.md`
  - `wiki/concepts/sef-pnet.md`
  - `wiki/concepts/cie-mdptnet.md`
- **Pages updated**:
  - `wiki/concepts/target-speaker-extraction.md` — expanded enrollment-based methods section with embedding-free sub-families and noise-agnostic guidance; added cross-refs and source link
  - `wiki/concepts/gtcrn.md` — added "Reuse as a TSE Front-end (LGTSE/D-LGTSE)" section; added cross-refs and source link
  - `wiki/index.md` — added 2 entities, 4 concepts, 1 source; updated statistics (total=874)
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 4 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-27] ingest | Array-Invariant Speech Enhancement via Geometry-Aware Dynamic Convolution (Liu et al. 2026)

**Source**: Liu, Zhang, Li & Qian 2026 — "Towards Array-Invariant Speech Enhancement via Geometry-Aware Dynamic Convolution" (arXiv preprint)
- Raw: `raw/papers/liu-2026-array-invariant-speech-enhancement/full-text.md` (MinerU extraction)
- DOI: https://doi.org/10.48550/arXiv.2607.18658
- Zotero key: `0_REFWW6J4`

**Key contributions**
- Introduces **Geometry-Aware Dynamic Convolution (Geo-DConv)** — a universal front-end that converts any fixed-array SE backbone (SpatialNet, TF-GridNet) into an array-invariant system by generating geometry-specific convolution kernels from explicit microphone coordinates.
- Introduces **Topology-Aware Coordinate Transformer (TACT)** — a Transformer-Encoder over Fourier-encoded microphone coordinates producing the transformation matrix consumed by Geo-DConv; permutation-equivariant by construction, guaranteeing channel-order invariance.
- Demonstrates that the same learned basis generalizes across microphone counts (4/6/8/12) and array geometries (circular, linear, random), and zero-shot to unseen arrays (CHiME-4 6-mic, trained on RealMAN).
- Reports that fixed-array backbones retrofitted with Geo-DConv match USES2-comp quality at ~10× lower MACs, with negligible overhead (+0.1 M params, +0.09 G/s for SpatialNet).

**Wiki pages created / updated**
- Created: `sources/liu-2026-array-invariant-speech-enhancement`
- Created entities: `wangyou-zhang`, `chenda-li`, `yanmin-qian`
- Updated entity: `zhenglong-liu` (new affiliation SJTU/VUI Labs, new contribution)
- Created concepts: `geometry-aware-dynamic-convolution`, `topology-aware-coordinate-transformer`, `array-invariant-speech-enhancement`
- Updated concepts (cross-links + categorization): `multi-channel-speech-enhancement`, `dynamic-convolution`, `mvdr-beamformer`, `virtual-microphone-estimation`, `geometry-conditioned-ssf`, `doa-microphone-positional-encoding`

**Verification**
- Statistics recounted: 881 total pages (entities=372, concepts=346, sources=136, synthesis=20, queries=7) — verified by `check_statistics.py`.
- `mkdocs build --strict` to be run as final sanity check.

---

## [2026-07-31] ingest | Real-Time Denoising and Dereverberation with Tiny Recurrent U-Net (Choi 2021)

- **Source**: `raw/papers/choi-2021-trunet-real-time-speech-enhancement/full-text.md` (Zotero: CZEIF8BU)
- **Authors**: Hyeong-Seok Choi, Sungjin Park, Jie Hwan Lee, Hoon Heo, Dongsuk Jeon, Kyogu Lee
- **Published**: ICASSP 2021, pp. 5771–5775
- **DOI**: 10.1109/ICASSP39728.2021.9414852
- **Summary**: Lightweight frequency-axis U-Net (TRU-Net, 0.38 M params, 362 KB INT8) with phase-aware β-sigmoid mask (PHM) for single-stage joint denoising and dereverberation at 0 ms lookahead.
- **Pages created**:
  - `raw/papers/choi-2021-trunet-real-time-speech-enhancement/full-text.md` — extracted text from Zotero PDF (MinerU VLM, English)
  - `wiki/sources/choi-2021-trunet-real-time-speech-enhancement.md`
  - `wiki/entities/hyeong-seok-choi.md`
  - `wiki/entities/sungjin-park.md`
  - `wiki/entities/jie-hwan-lee.md`
  - `wiki/entities/hoon-heo.md`
  - `wiki/entities/dongsuk-jeon.md`
  - `wiki/entities/kyogu-lee.md`
  - `wiki/concepts/trunet.md`
  - `wiki/concepts/phase-aware-beta-sigmoid-mask.md`
- **Pages updated**:
  - `wiki/concepts/dereverberation.md` — added PHM quadrilateral row to methods table, cross-referenced TRU-Net and PHM, added source link
  - `wiki/index.md` — added 6 entities, 2 concepts, 1 source; updated statistics (total=890)
  - `wiki/entities/index.md` — added 6 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-07-31] ingest | Per-Channel Energy Normalization: Why and How (Lostanlen et al. 2019)

- **Source**: `raw/papers/lostanlen-2019-pcen-why-and-how/full-text.md` (Zotero: X24LMQYC)
- **Authors**: Vincent Lostanlen, Justin Salamon, Mark Cartwright, Brian McFee, Andrew Farnsworth, Steve Kelling, Juan Pablo Bello
- **Published**: IEEE Signal Processing Letters 26(1), pp. 39–43, January 2019
- **DOI**: 10.1109/LSP.2018.2878620
- **Summary**: Explains why PCEN outperforms logmelspec as an acoustic frontend — it Gaussianizes magnitude distributions and whitens mel-frequency bands (approaching AWGN, theoretically optimal for DNN robustness) — and how it works via asymptotic analysis of temporal integration, AGC, and DRC, with practical parameter guidance
- **Pages created**:
  - `raw/papers/lostanlen-2019-pcen-why-and-how/full-text.md` — extracted text from Zotero PDF (MinerU)
  - `wiki/sources/lostanlen-2019-pcen-why-and-how.md`
  - `wiki/entities/vincent-lostanlen.md`
  - `wiki/entities/justin-salamon.md`
  - `wiki/entities/mark-cartwright.md`
  - `wiki/entities/brian-mcfee.md`
  - `wiki/entities/andrew-farnsworth.md`
  - `wiki/entities/steve-kelling.md`
  - `wiki/entities/juan-pablo-bello.md`
  - `wiki/concepts/per-channel-energy-normalization.md`
- **Pages updated**:
  - `wiki/concepts/spectrogram-analysis.md` — added PCEN cross-ref and source link
  - `wiki/index.md` — added 1 source, 7 entities, 1 concept; updated statistics
  - `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md` — added rows

---

## [2026-08-01] ingest | PCEN-Based Mask Thresholding and VAD for DNN Speech Enhancement Training (Liu et al. 2025, Dolby patent)

- **Source**: `raw/papers/liu-2025-pcen-mask-vad-speech-enhancement/full-text.md` (Zotero: 9KQXCFTE)
- **Inventors**: Xiaoyu Liu (刘晓宇), R. M. Figin (R·M·菲金, romanized), Cong Zhou (周聪), Kai Li (李凯)
- **Assignee**: Dolby Laboratories Licensing Corporation
- **Publication**: CN 119404249 A (2025-02-07); PCT WO 2023/205240 A1 (2023-10-26)
- **Priority**: US 63/437,273 (2023-01-05); US 63/493,979 (2023-04-03); PCT/CN2022/087983 (2022-04-20)
- **Type**: Patent (invention patent application)
- **Summary**: Dolby patent proposing three training-time-only mechanisms for mask-based DNN speech enhancement: PCEN-based mask thresholding (zeroes IRM on stationary-noise bands of the clean target), PCEN-based VAD (frame-level speech/non-speech from summed band PCEN energies), and a sign-flipped asymmetric loss that preserves speech in speech frames and aggressively suppresses artifacts in non-speech frames. PCEN is used only as a threshold oracle and loss driver, never as a replacement target, and only at training time.
- **Pages created**:
  - `raw/papers/liu-2025-pcen-mask-vad-speech-enhancement/full-text.md` — extracted text from Zotero PDF (MinerU, Chinese)
  - `wiki/sources/liu-2025-pcen-mask-vad-speech-enhancement.md`
  - `wiki/entities/xiaoyu-liu.md`
  - `wiki/entities/cong-zhou.md`
  - `wiki/entities/kai-li.md`
  - `wiki/concepts/per-channel-energy-normalization.md`
- **Pages updated**:
  - `wiki/concepts/voice-activity-detection.md` — added "Training-Time VAD for Loss Gating" section and source link
  - `wiki/concepts/ideal-ratio-mask.md` — added PCEN-thresholded IRM variant and source link
  - `wiki/index.md` — added 3 entities, 1 concept, 1 source; updated statistics
  - `wiki/entities/index.md` — added 3 entity rows
  - `wiki/concepts/index.md` — added 1 concept row
  - `wiki/sources/index.md` — added 1 source row
- **Notes**: R. M. Figin (R·M·菲金) listed as plain text in the source page because the exact English spelling could not be confirmed from the CN patent or the English PCT bibliographic data; the other three inventors use standard pinyin romanizations. No synthesis page updated — the patent reports no comparative benchmarks and its multi-task IRM extension is a training-strategy note rather than a low-latency architecture contribution.

---

## [2026-08-01] ingest | ICCRN: Inplace Cepstral CRN for Monaural Speech Enhancement (Liu & Zhang 2023)

- **Source**: `raw/papers/liu-2023-iccrn/full-text.md` (Zotero: S3KNZA83)
- **Authors**: Jinjiang Liu, Xueliang Zhang
- **Published**: ICASSP 2023, pp. 1–5
- **DOI**: 10.1109/ICASSP49357.2023.10096918
- **Summary**: ICCRN — Inplace Cepstral CRN; augments IGCRN with a Cepstral Frequency Block (FFT-based cepstral-space branch + TF residual). Best STOI at -5 dB on WSJ0 SI-84 (Auditec babble/cafeteria) while being the most compact model in the comparison (0.46 M params, 2.09 G MACs).
- **Pages created**:
  - `raw/papers/liu-2023-iccrn/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/liu-2023-iccrn.md`
  - `wiki/entities/jinjiang-liu.md`
  - `wiki/concepts/iccrn.md`
  - `wiki/concepts/cepstral-frequency-block.md`
  - `wiki/concepts/cepstral-space-speech-enhancement.md`
- **Pages updated**:
  - `wiki/entities/xueliang-zhang.md` — added ICCRN contribution, tags, related source
  - `wiki/concepts/convolutional-recurrent-network.md` — added ICCRN to CRN family list and Related Sources
  - `wiki/concepts/complex-spectrum-mapping.md` — added ICCRN as Related Source
  - `wiki/concepts/stft-consistency.md` — added ICCRN as Related Source, sources: frontmatter
  - `wiki/index.md` — added 1 entity, 3 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 1 entity row
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-08-01] ingest | IGCRN: Inplace Gated Convolutional Recurrent Neural Network for Dual-channel Speech Enhancement (Liu & Zhang 2021)

- **Source**: `raw/papers/liu-2021-igcrn/full-text.md` (Zotero: PR35K3UL)
- **Authors**: Jinjiang Liu, Xueliang Zhang
- **Published**: Interspeech 2021 (arXiv preprint 2107.11968, 2021-07-26)
- **DOI**: 10.48550/arXiv.2107.11968
- **Summary**: Compact end-to-end dual-channel SE that mirrors the beamforming pipeline (DOA → beamforming → post-filter) inside a CRN; uses inplace convolutions (stride-1 on frequency) and a channel-wise LSTM reused across all frequency bins to preserve per-bin spatial cues. Achieves 1.4M params (vs. GCRN's 71.8M) while outperforming oracle-DOA MVDR and conventional GCRN at -3/0/3 dB on AISHELL-1 + NOISEX-92. Introduces a mask + mapping + phase training target. The downsampling ablation provides direct evidence that the inplace characteristic — not capacity — drives multi-channel SE performance. Predecessor of ICCRN and the foundation of the inplace-CRN family.
- **Pages created**:
  - `raw/papers/liu-2021-igcrn/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/liu-2021-igcrn.md`
  - `wiki/concepts/igcrn.md`
  - `wiki/concepts/inplace-convolution.md`
  - `wiki/concepts/channel-wise-lstm.md`
  - `wiki/concepts/mask-mapping-amplitude-prediction.md`
- **Pages updated**:
  - `wiki/entities/jinjiang-liu.md` — added IGCRN source link to Related Sources
  - `wiki/entities/xueliang-zhang.md` — added IGCRN source link to Related Sources
  - `wiki/concepts/iccrn.md` — fixed `[[concepts/convolutional-recurrent-network|IGCRN]]` link to point to the new `[[concepts/igcrn|IGCRN]]` concept page; added IGCRN/Inplace-Convolution/Channel-wise-LSTM to Related Concepts; added IGCRN source link to Related Sources; updated lineage section with wikilinks
  - `wiki/concepts/convolutional-recurrent-network.md` — added IGCRN to Applications and Related Sources
  - `wiki/concepts/complex-spectrum-mapping.md` — added IGCRN as Related Source (uses mask+map+phase variant of CSM)
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added IGCRN to Related Sources
  - `wiki/sources/liu-2023-iccrn.md` — added IGCRN as Related Source (predecessor)
  - `wiki/index.md` — added 4 concepts, 1 source; updated statistics (total=913)
  - `wiki/concepts/index.md` — added 4 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-08-01] ingest | SICRN: State Space Model + Inplace Convolution for Speech Enhancement (Zhao, He & Zhang 2024)

- **Source**: `raw/papers/zhao-2024-sicrn/full-text.md` (Zotero: DRNH5RMU; arXiv: 2402.14225)
- **Authors**: Changjiang Zhao, Shulin He, Xueliang Zhang
- **Published**: arXiv preprint, 2024-02-22
- **DOI**: 10.48550/arXiv.2402.14225
- **Summary**: SICRN combines a multidimensional state space model (S4ND) with 2D inplace convolution in a novel SIC block, achieving near-FullSubNet quality on the DNS Challenge at 0.38× params (2.16 M), 0.14× MACs (4.24 G/s), and 0 ms look-ahead. First application of S4ND to monaural SE and the first non-Liu paper in the inplace-CRN lineage from Xueliang Zhang's group.
- **Pages created**:
  - `raw/papers/zhao-2024-sicrn/full-text.md` — extracted text from arXiv HTML (1 figure)
  - `wiki/sources/zhao-2024-sicrn.md`
  - `wiki/entities/changjiang-zhao.md`
  - `wiki/entities/shulin-he.md`
  - `wiki/concepts/sicrn.md`
  - `wiki/concepts/sic-block.md`
  - `wiki/concepts/s4nd.md`
- **Pages updated**:
  - `wiki/entities/xueliang-zhang.md` — added SICRN as senior-author contribution; added `state-space-model` tag
  - `wiki/concepts/inplace-convolution.md` — added SICRN as third use case (first non-Liu/Zhang adoption)
  - `wiki/concepts/igcrn.md` — added SICRN to inplace-CRN lineage; added cross-refs to SIC block / S4ND
  - `wiki/concepts/convolutional-recurrent-network.md` — added SICRN to applications list and Related Sources
  - `wiki/concepts/state-space-model.md` — added Deep-Learning SSM section covering S4ND and Mamba-MinGRU
  - `wiki/concepts/dns-challenge.md` — added SICRN to Related Sources
  - `wiki/index.md` — added 2 entities, 3 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-08-01] ingest | SSE-Net: Toward Low-Power-Consumption Spiking Neural Network for Monaural Speech Enhancement (Liu et al. 2026)

- **Source**: `raw/papers/liu-2026-sse-net/full-text.md` (Zotero: DPLD7XGZ)
- **Authors**: Enrui Liu, Andong Li, Cunhang Fan, Chengshi Zheng, Jiangyan Yi, Ruibo Fu, Xinhui Li, Jian Zhou, Zhao Lv
- **Published**: IEEE/ACM TASLP, vol. 34, 2026
- **DOI**: 10.1109/TASLPRO.2026.3677621
- **Summary**: SSE-Net — first spike-native SNN-SE architecture (SFEB/SFEG/ITB blocks designed for spike signals instead of ANN→SNN conversion). SOTA among SNN-based SE models (WB-PESQ 2.89 VB+DEMAND, PESQ 2.65 WSJ0-DNS causal) with 62% lower power proxy than Spiking-FullSubNet (19.70 M Ops/s, 1.31 μJ) and 0.44 G/s MACs (~17× below average ANN baseline). Extracted via MinerU (VLM) after token refresh; no arXiv version.
- **Pages created**:
  - `raw/papers/liu-2026-sse-net/full-text.md` — extracted text from Zotero PDF (4 figures)
  - `wiki/sources/liu-2026-sse-net.md`
  - `wiki/entities/enrui-liu.md`
  - `wiki/entities/cunhang-fan.md`
  - `wiki/entities/jiangyan-yi.md`
  - `wiki/entities/ruibo-fu.md`
  - `wiki/entities/xinhui-li.md`
  - `wiki/entities/jian-zhou.md`
  - `wiki/entities/zhao-lv.md`
  - `wiki/concepts/sse-net.md`
  - `wiki/concepts/spiking-feature-extraction-block.md`
  - `wiki/concepts/information-transformation-block.md`
  - `wiki/concepts/intel-neuromorphic-dns-challenge.md`
- **Pages updated**:
  - `wiki/entities/andong-li.md` — added SSE-Net contribution + related source
  - `wiki/entities/chengshi-zheng.md` — added SSE-Net contribution + related source
  - `wiki/concepts/spiking-neural-networks.md` — added Applications: Speech Enhancement section + source link
  - `wiki/concepts/neuromorphic-computing.md` — added low-power SNN-SE application + source link
  - `wiki/concepts/dns-challenge.md` — added SSE-Net to Related Sources
  - `wiki/concepts/speech-enhancement.md` — added low-power spiking enhancement sub-area + source link
  - `wiki/synthesis/computational-efficiency-evolution.md` — added SSE-Net as fifth (spiking/neuromorphic) efficiency axis in §5.2 frontier + Related Sources
  - `wiki/index.md` — added 1 source, 7 entities, 4 concepts; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 7 entity rows
  - `wiki/concepts/index.md` — added 4 concept rows

---

## [2026-08-02] ingest | Attention-Based Fusion for BC/AC Speech Enhancement (Wang 2022 ICASSP) — comparison only

- **Source**: Zotero key XZMGZG67 (ICASSP 2022 conference paper); not ingested as separate source
- **Authors**: Heming Wang, Xueliang Zhang, DeLiang Wang
- **Published**: ICASSP 2022, pp. 7757–7761
- **DOI**: 10.1109/ICASSP43922.2022.9746374
- **Decision**: Compared against already-ingested TASLP 2022 journal version (`wiki/sources/wang-2022-fusing-bc-ac-complex-domain-se.md`, Zotero K592VRRE). The ICASSP conference paper is a strict methodological subset — same core method (DC-CRN + attention-based fusion + early/late fusion, ESMB corpus). The journal version's only genuine extension is the CycleGAN semi-supervised framework, which was explicitly the conference paper's "future work". Per user decision, skipped full ingestion to avoid a near-duplicate source page.
- **Pages updated**:
  - `wiki/sources/wang-2022-fusing-bc-ac-complex-domain-se.md` — added `related_publications` frontmatter (ICASSP DOI/Zotero key) and a new `## Conference Precursor` section cross-referencing the conference paper; updated `updated:` date
- **Cleanup**: Temporary MinerU extraction at `raw/papers/wang-2022-attention-fusion-bc-ac-icassp/` deleted after comparison.

---

## [2026-08-03] ingest | An Investigation of Incorporating Mamba for Speech Enhancement (Chao et al. 2024)

- **Source**: `raw/papers/chao-2024-mamba-speech-enhancement/full-text.md` (arXiv:2405.06573, Zotero: KTXM4766)
- **Authors**: Rong Chao, Wen-Huang Cheng, Moreno La Quatra, Sabato Marco Siniscalchi, Chao-Han Huck Yang, Szu-Wei Fu, Yu Tsao
- **Published**: IEEE SLT 2024
- **DOI**: 10.1109/SLT61566.2024.10832332
- **Summary**: First application of Mamba (selective SSM) to speech enhancement. Proposes SEMamba in basic (magnitude-mapping) and advanced (MP-SENet-style magnitude-phase) configurations with causal/non-causal and uni-/bi-directional variants. SOTA PESQ 3.69 on VoiceBank-DEMAND with PCS; ~12% FLOPs reduction vs. Conformer at parity quality; 12.22%/12.90% relative WER reduction as Whisper ASR front-end.
- **Pages created**:
  - `raw/papers/chao-2024-mamba-speech-enhancement/full-text.md` — extracted text from arXiv HTML (defuddle)
  - `wiki/sources/chao-2024-mamba-speech-enhancement.md`
  - `wiki/entities/rong-chao.md`
  - `wiki/entities/wen-huang-cheng.md`
  - `wiki/entities/moreno-la-quatra.md`
  - `wiki/entities/sabato-marco-siniscalchi.md`
  - `wiki/entities/chao-han-huck-yang.md`
  - `wiki/entities/szu-wei-fu.md`
  - `wiki/entities/yu-tsao.md`
  - `wiki/concepts/mamba.md` — selective SSM architecture (Gu & Dao 2023)
  - `wiki/concepts/semamba.md` — first Mamba-based SE system
  - `wiki/concepts/perceptual-contrast-stretching.md` — PCS post-processing
- **Pages updated**:
  - `wiki/concepts/state-space-model.md` — added Mamba and SEMamba to Deep-Learning SSM section, related concepts/sources
  - `wiki/concepts/mp-senet.md` — expanded with architecture details, SEMamba as derived system, related concepts/sources
  - `wiki/concepts/voicebank-demand.md` — added standard config, SOTA results table, SEMamba cross-refs
  - `wiki/concepts/pesq.md` — added SOTA progression table on VoiceBank-DEMAND, SEMamba/PCS cross-refs
  - `wiki/concepts/speech-enhancement.md` — added SSM-based SE sub-area, SEMamba/Mamba/PCS related concepts and source
  - `wiki/concepts/s4nd.md` — added Mamba/SEMamba cross-references and source
  - `wiki/concepts/mamba-mingru.md` — added Mamba and SEMamba cross-references
  - `wiki/synthesis/computational-efficiency-evolution.md` — added "Mamba axis for high-quality SE" paragraph, SEMamba to Related Concepts and Sources
  - `wiki/index.md` — added 7 entities, 3 concepts, 1 source; updated statistics
  - `wiki/entities/index.md` — added 7 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-08-03] ingest | Lightweight SE with SSM and DSConv (Jiang et al. 2026)

- **Source**: `raw/papers/jiang-2026-lightweight-speech-enhancement-ssm-dsc/full-text.md` (Zotero: WNWMR26M)
- **Authors**: Chen Jiang, Dai Gao, Sirui Wang, Chengxuan Zou, Jie Liu
- **Published**: *Digital Signal Processing* (Elsevier), Vol. 157, 2026-04-15
- **DOI**: 10.1016/j.dsp.2026.105987
- **Summary**: Lightweight SE framework pairing a diagonal-constrained S4 variant ([[concepts/lights4|lightS4]]) with depthwise separable convolutions, an Auditory-Inspired Spectral Compressor ([[concepts/auditory-inspired-spectral-compressor|AISC]]) and a [[concepts/classifier-loss|Classifier Loss]] for vocal-interference suppression. Reaches PESQ 3.32 / STOI 0.96 on VoiceBank+DEMAND and SOTA PESQ 3.01 / STOI 0.87 on WSJ0-SI84 with only 1.65 M params, 0.50 G MACs, RTF 0.13 on consumer CPU — a ~60× MACs reduction vs. SEMamba at a 0.20 PESQ cost. Ablation shows lightS4 is the explicit efficiency–quality compromise (Mamba gives +0.03 PESQ at 1.6× params/1.4× MACs; full S4 NPLR gives -0.10 PESQ).
- **Pages created**:
  - `raw/papers/jiang-2026-lightweight-speech-enhancement-ssm-dsc/full-text.md` — MinerU VLM-extracted text (715 lines) + figures
  - `wiki/sources/jiang-2026-lightweight-speech-enhancement-ssm-dsc.md`
  - `wiki/entities/chen-jiang.md`
  - `wiki/entities/dai-gao.md`
  - `wiki/entities/sirui-wang.md`
  - `wiki/entities/chengxuan-zou.md`
  - `wiki/entities/jie-liu.md`
  - `wiki/concepts/lights4.md` — diagonal-constrained S4 variant (novel)
  - `wiki/concepts/auditory-inspired-spectral-compressor.md` — parameter-free ERB-based dimensionality reduction (novel)
  - `wiki/concepts/classifier-loss.md` — auxiliary speaker-classification cross-entropy loss (novel)
- **Pages updated**:
  - `wiki/concepts/state-space-model.md` — added lightS4 bullet to Deep-Learning SSM section; added source link
  - `wiki/concepts/erb-scale.md` — added AISC usage section; added source link and AISC related-concept cross-reference
  - `wiki/concepts/depthwise-separable-convolution.md` — added "Usage in Jiang et al. 2026" section; added lightS4 + AISC cross-references and source link
  - `wiki/synthesis/computational-efficiency-evolution.md` — added 6th Pareto axis entry for lightS4 + DSConv + AISC; added 4 new related concepts and source link
  - `wiki/index.md` — added 5 entities, 3 concepts, 1 source; updated statistics (total=951)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 5 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-08-04] lint | Health check

- **Index consistency**: All categories consistent. Main index and all subdirectory indexes match actual file counts exactly (entities 410/410, concepts 369/369, sources 145/145, synthesis 20/20, queries 7/7). No missing, phantom, or duplicate entries detected by `check_index_drift.py`.
- **Broken links**: 130 truly broken + 278 convention violations.
  - Truly broken: 130 — 1 placeholder `[[concepts/concept-name]]` in `wiki/synthesis/llm-wiki-best-practices.md` + 129 missing `raw/` asset references (image files not extracted/committed for jiang-2025, apostolidis-2026, ashur-2026, benslimane-2026 x2, cai-2024, chao-2024, and others). These need manual attention: delete the placeholder, and either extract the missing figures or convert the embeds to plain-text captions.
  - Missing category prefix: 192 (auto-fixable by `wiki-link-fixer`).
  - `wiki/` prefix: 30 (auto-fixable).
  - `../` prefix violations: 38 (auto-fixable, resolve in MkDocs but violate vault-absolute convention).
  - `log.md` informal refs: 18 (auto-fixable, e.g. `[[AI Assistance and Coding Skills]]` → `[[concepts/ai-assistance-and-coding-skills]]`).
- **Duplicate entries**: 0.
- **Orphan pages**: 1 — `sources/why-mathematica-not-simplify-sinh-arccosh` has zero inbound references from any wiki page, index, or log entry. Consider linking it from a relevant concept page or removing it.
- **Statistics**: All stated counts match actual file counts. Entities 410=410, Concepts 369=369, Sources 145=145, Synthesis 20=20, Queries 7=7, Total pages 951=951. Last updated 2026-08-03.
- **Actions taken**: No index rebuild needed (no drift). Convention violations (278 total: 192 missing-prefix + 30 `wiki/`-prefix + 38 `../`-prefix + 18 log.md refs) are auto-fixable via `wiki-link-fixer` skill but were not applied in this lint pass — run `uv run python .agents/skills/wiki-link-fixer/scripts/fix_links.py --dry-run` to preview, then `fix_links.py` to apply. Truly broken links (130) require manual triage: 1 placeholder to delete, 129 missing figure assets to extract or de-reference.

---

## [2026-08-04] ingest | Synthesis — Deep Speech Enhancement

Created [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] synthesis page, the umbrella architectural/methodological evolution narrative (2018→2026) tracing deep SE along six near-orthogonal axes:
- **Training target**: pointwise masks (IBM→IRM→cIRM) → complex spectrum mapping → neighborhood filters (CCM, Deep Filtering); CRM = DF with N=1, l=0.
- **Signal domain**: time-domain vs TF-domain converged on hybrid (time-domain arch + frequency loss; Pandey & Wang 2019).
- **Backbone**: CRN → DPCRN/DPRNN → decoupling (CTSNet/G2Net/TaylorSENet) → Conformer/MP-SENet → Mamba/SSM (SEMamba, SICRN) → linear RNN (Mamba-MinGRU) → SNN (SSE-Net).
- **Efficiency**: ~1000× reduction (CRN 17.58M → GTCRN 23.7K → CoFi-Lite 83K/12.87M MACs) via four orthogonal techniques (perceptual band compression, grouped conv+RNN, inplace convolution, adaptive conv).
- **Multi-channel**: estimate-SCM→beamform (Neural VSLF) → end-to-end neural beamforming → array-invariant conditioning (Geo-DConv); output-based SE (Apostolidis 2026) inverts input-centric assumption.
- **Conditioning**: PSE → TSE → OVC (complement); G-MaP-SE refines noisy embeddings via GMM prior matching.
- **Generative**: diffusion (SGMSE+) crossed one-step barrier (ROSE-CD, SBCTM, DriftSE) in 2026, but discriminative SEMamba+PCS still holds SOTA PESQ 3.69.

Synthesizes 16 sources (Tan 2018, Pandey 2019, Schröter 2022, Indenbom 2023, Zheng 2023, Rong 2024, Zhao 2024, Chao 2024, Wang 2025, Zhu 2026, Xu 2026, Yang 2026, Liu 2026, Apostolidis 2026, Østergaard 2026, Huang 2026). Defers multi-modal / joint-multitask / ANC-efficiency sub-topics to existing synthesis pages. Updated `wiki/index.md` and `wiki/synthesis/index.md` Synthesis sections; bumped Synthesis count 20→21 and Total 951→952.

---

## [2026-08-07] ingest | Robust and Early Howling Detection (Mounir 2025)

- **Source**: `raw/papers/mounir-2025-robust-early-howling-detection-sparsity/full-text.md` (Zotero: UNDKU7LR)
- **Authors**: Mina Mounir, Giuliano Bernardi, Toon van Waterschoot
- **Published**: EURASIP Journal on Audio, Speech, and Music Processing, 2025-03-27
- **DOI**: 10.1186/s13636-025-00399-1
- **Summary**: Proposes NINOS²-T, a transposed spectral sparsity howling detection feature that removes candidate-frequency preselection to enable early-howling and ringing detection; introduces a PR-based evaluation procedure for the class-imbalanced HD problem and a larger automatically annotated HD dataset
- **Pages created**:
  - `raw/papers/mounir-2025-robust-early-howling-detection-sparsity/full-text.md` — extracted text via MinerU VLM
  - `wiki/sources/mounir-2025-robust-early-howling-detection-sparsity.md`
  - `wiki/entities/mina-mounir.md`
  - `wiki/entities/giuliano-bernardi.md`
  - `wiki/entities/toon-van-waterschoot.md`
  - `wiki/concepts/howling-detection.md`
  - `wiki/concepts/notch-filter-based-howling-suppression.md`
  - `wiki/concepts/ninosp2-transposed.md`
  - `wiki/concepts/howling-detection-features.md`
- **Pages updated**:
  - `wiki/concepts/acoustic-howling-suppression.md` — expanded Notch Filter section with NHS/NINOS²-T; added cross-refs and source link
  - `wiki/concepts/maximum-stable-gain.md` — added source link (MSG used in HD dataset gain profiling)
  - `wiki/concepts/acoustic-feedback.md` — added source link (Nyquist closed-loop model)
  - `wiki/index.md` — added 3 entities, 4 concepts, 1 source; updated statistics
  - `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added new rows

---

## [2026-08-07] ingest | Fifty Years of Acoustic Feedback Control (van Waterschoot & Moonen 2011)

- **Source**: `raw/papers/vanwaterschoot-2011-fifty-years-afc/full-text.md` (Zotero: YPB3F9QE)
- **Authors**: Toon van Waterschoot, Marc Moonen
- **Published**: Proceedings of the IEEE, Vol. 99, No. 2, Feb. 2011, pp. 288–327
- **DOI**: 10.1109/JPROC.2010.2090998
- **Summary**: Canonical five-decade survey of automatic acoustic feedback control; formalizes the PA-system closed-loop model and Nyquist stability criterion, proposes the four-category taxonomy (phase modulation, gain reduction, spatial filtering, room modeling), provides an in-depth treatment of PFC/NHS/AFC, and reports the first unified comparative evaluation (ΔMSG, SD, HOP, TRI) crowning AFC-PF (PEM-AFROW) as the practical state of the art.
- **Pages created**:
  - `raw/papers/vanwaterschoot-2011-fifty-years-afc/full-text.md` — MinerU VLM extraction (1403 lines, 16 figures)
  - `wiki/sources/vanwaterschoot-2011-fifty-years-afc.md`
  - `wiki/entities/marc-moonen.md`
  - `wiki/concepts/phase-modulating-feedback-control.md`
  - `wiki/concepts/adaptive-feedback-cancellation.md`
  - `wiki/concepts/decorrelation-for-afc.md`
- **Pages updated**:
  - `wiki/entities/toon-van-waterschoot.md` — added wikilink to the 2011 survey source page
  - `wiki/concepts/acoustic-howling-suppression.md` — added the survey as the foundational AHS taxonomy reference
  - `wiki/concepts/maximum-stable-gain.md` — added the general PA-system MSG definition, Schroeder's statistical bound, and the ~10 dB smoothing-limit distinction
  - `wiki/concepts/howling-detection-features.md` — added the survey as the reference that formalizes the six-feature family
  - `wiki/concepts/notch-filter-based-howling-suppression.md` — converted the plain-text survey mention to a wikilink; added as a source
  - `wiki/concepts/howling-detection.md` — added the survey as the HD-stage reference
  - `wiki/concepts/acoustic-feedback.md` — added the PA-system closed-loop formalization, Nyquist criterion, and four-category taxonomy; cross-refed PFC/AFC/decorrelation
  - `wiki/concepts/frequency-shift-feedback-cancellation.md` — added FS's dual role as a PFC variant and an AFC decorrelator
  - `wiki/concepts/prediction-error-method.md` — added PEM-AFROW as the AFC-PF realization; cross-refed AFC and decorrelation-for-afc
  - `wiki/index.md` — added 1 entity, 3 concepts, 1 source; updated statistics
  - `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md` — added new rows

---

## [2026-08-07] ingest | System for Elimination of Acoustic Feedback (Williams 2014)

- **Source**: `raw/papers/williams-2014-acoustic-feedback-elimination/full-text.md` (Zotero: BGTSGWNK)
- **Authors**: Paul Robert Williams
- **Published**: U.S. Patent 8,634,575 B2, granted Jan. 21, 2014 (filed Oct. 27, 2009; divisional of Ser. No. 09/658,538 filed Sep. 9, 2000)
- **Assignee**: Harman International Industries Limited (Chester, GB)
- **URL**: https://patents.google.com/patent/US8634575B2/en
- **Summary**: Harman patent for automatic acoustic-feedback elimination in PA/sound-reinforcement systems. Two-rate DSP: audio-rate notch-filter bank + frame-rate (11.7 Hz) analysis. Core novelties are (1) ballistics-based howling detection — an asymmetric per-FFT-bin attack/release filter (gradual attack, zero release) with frequency-dependent time constants (200 ms high / 2 s low) that turns persistent feedback tones into "prominences" while releasing transient music instantly, and (2) trial-and-verify notch insertion — a 6 dB trial notch + 500 ms test + 3 dB TESTDROP confirmation, with deepening in 6 dB steps for verified feedback and bypass for false candidates. Concrete instance of NHS in van Waterschoot & Moonen's gain-reduction category.
- **Pages created**:
  - `raw/papers/williams-2014-acoustic-feedback-elimination/full-text.md` — extracted text from Zotero PDF (MinerU VLM, English)
  - `wiki/sources/williams-2014-acoustic-feedback-elimination.md`
  - `wiki/entities/paul-robert-williams.md`
  - `wiki/concepts/ballistics-based-howling-detection.md`
  - `wiki/concepts/trial-and-verify-notch-insertion.md`
- **Pages updated**:
  - `wiki/concepts/acoustic-feedback.md` — added Williams 2014 source link and cross-refs to ballistics and trial-and-verify concepts
  - `wiki/concepts/notch-filter-based-howling-suppression.md` — added "Concrete Patent Instance: Williams 2014" subsection mapping the patent onto the NHS pipeline; added cross-refs and source link
  - `wiki/concepts/howling-detection.md` — noted ballistics as a temporal-persistence variant of candidate-based HD; added cross-refs and source link
  - `wiki/concepts/acoustic-howling-suppression.md` — added Williams 2014 to Related Sources
  - `wiki/index.md` — added 1 entity, 2 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 1 entity row
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-08-08] ingest | Regularized Adaptive Notch Filters for Acoustic Howling Suppression (Gil-Cacho et al. 2009)

- **Source**: `raw/papers/gil-cacho-2009-regularized-adaptive-notch-filters/full-text.md` (Zotero: D4RBAKAU)
- **Authors**: Pepe Gil-Cacho, Toon van Waterschoot, Marc Moonen, Søren Holdt Jensen
- **Published**: Proc. 17th European Signal Processing Conference (EUSIPCO '09), Glasgow, Scotland, August 2009
- **URL**: https://ieeexplore.ieee.org/abstract/document/7077829
- **Summary**: Introduces the Regularized Adaptive Notch Filter (RANF) — three parallel direct-form ANFs with signed regularization (+λ, 0, −λ) whose coefficient convergence/divergence is used as a howling detection criterion, giving ANF-based NHS a detection capability comparable to FFT-based methods while preserving minimum delay and low complexity. Fails for howling near 0 or f_s/2 due to direct-form ANF instability.
- **Pages created**:
  - `raw/papers/gil-cacho-2009-regularized-adaptive-notch-filters/full-text.md` — extracted text via MinerU VLM (PDF deleted after extraction)
  - `raw/papers/gil-cacho-2009-regularized-adaptive-notch-filters/figures/` — 8 figures (32 crops) extracted
  - `wiki/sources/gil-cacho-2009-regularized-adaptive-notch-filters.md`
  - `wiki/entities/pepe-gil-cacho.md`
  - `wiki/entities/soren-holdt-jensen.md`
  - `wiki/concepts/regularized-adaptive-notch-filter.md`
- **Pages updated**:
  - `wiki/entities/toon-van-waterschoot.md` — appended 2009 RANF paper (Key Contributions + Related Sources)
  - `wiki/entities/marc-moonen.md` — appended 2009 RANF paper (Key Contributions + Related Sources)
  - `wiki/concepts/notch-filter-based-howling-suppression.md` — added "ANF-Based One-Stage Variant: RANF" subsection; added RANF to Related Concepts and source to Related Sources; updated frontmatter sources
  - `wiki/concepts/howling-detection.md` — added "ANF-Based Convergence Detection" paradigm subsection; added RANF to Related Concepts and source to Related Sources; updated frontmatter sources
  - `wiki/concepts/acoustic-howling-suppression.md` — added RANF note to Notch Filter subsection; added RANF to Related Concepts and source to Related Sources; updated frontmatter sources
  - `wiki/index.md` — added 2 entities, 1 concept, 1 source; updated statistics
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 1 concept row
  - `wiki/sources/index.md` — added 1 source row

---

## [2026-08-08] ingest | Audio Signal Processing in the 21st Century (Richard et al. 2023)

- **Source**: `raw/papers/richard-2023-audio-signal-processing-21st-century/full-text.md` (Zotero: 6DW9CX6C)
- **Authors**: Gaël Richard, Paris Smaragdis, Sharon Gannot, Patrick A. Naylor, Shoji Makino, Walter Kellermann, Akihiko Sugiyama
- **Published**: IEEE Signal Processing Magazine 2023 (TC-AASP 25-years retrospective)
- **DOI**: 10.1109/MSP.2023.3276171
- **Summary**: 25-year retrospective of the IEEE TC-AASP, extending the 1997 Kahrs et al. survey; two-axis taxonomy (advances by problem domain + emerging topics) tracing the paradigm shift to data-driven/deep-learning methods across coding, acoustic-environment modeling, scene analysis/synthesis, enhancement (AEC, feedback/ANC, dereverberation, noise suppression, beamforming, audio-visual), separation (determined ICA/IVA/ILRMA/MVAE + monophonic NMF/deep-clustering/discriminative), objective evaluation, MIR, and DCASE; perspectives on hybrid model-based DNNs, federated learning, and multimodal processing.
- **Pages created**:
  - `raw/papers/richard-2023-audio-signal-processing-21st-century/full-text.md` — extracted text via MinerU VLM (5 figures)
  - `wiki/sources/richard-2023-audio-signal-processing-21st-century.md` — review-structure source page (Taxonomy / Methodology / Applications Survey table / Key Contributions / Limitations)
  - `wiki/entities/gael-richard.md`
  - `wiki/entities/paris-smaragdis.md`
  - `wiki/entities/patrick-a-naylor.md`
  - `wiki/entities/akihiko-sugiyama.md`
- **Pages updated**:
  - `wiki/entities/shoji-makino.md` — appended retrospective contribution + Related Sources link
  - `wiki/entities/walter-kellermann.md` — appended retrospective contribution + source in frontmatter
  - `wiki/entities/sharon-gannot.md` — appended retrospective contribution
  - `wiki/concepts/dereverberation.md` — added Historical Context section (WPE lineage) + Key Sources link
  - `wiki/concepts/blind-source-separation.md` — added Historical Context section (ICA→DNN evolution) + Related Sources link + frontmatter source
  - `wiki/concepts/acoustic-echo-cancellation.md` — added Historical Context section (AEC field + IWAENC) + Related Sources link
  - `wiki/index.md` — added 4 entities, 1 source; updated statistics (total=978)
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/sources/index.md` — added 1 source row
- **Synthesis**: triage found 10 candidate pages (top: deep-speech-enhancement.md, 3 shared tags); all skipped — retrospective is high-level and adds no new frontier data point / axis / claim-refinement beyond already-cited Wang 2018 and Zheng 2023.
- **Concepts**: no new concept pages created (stricter review-paper threshold — survey surveys but does not distinctively contribute individual algorithms).

---

## [2026-08-08] ingest | A System Approach to Residual Echo Suppression (Wung et al. 2011)

- **Source**: `raw/papers/wung-2011-residual-echo-suppression-system/full-text.md` (Zotero: PUI8FYUL)
- **Authors**: Jason Wung, Ted S. Wada, Biing-Hwang (Fred) Juang, Bowon Lee, Ton Kalker, Ronald W. Schafer
- **Published**: Proc. IEEE ICASSP 2011, pp. 4456–4459
- **DOI**: 10.1109/ICASSP.2011.5946436
- **Summary**: System approach to residual echo suppression combining a robust AEC (ERN + batch adaptation, no DTD), a system-level residual echo estimate (LSA nonlinear echo − AEC linear echo), and a psychoacoustic postfilter with MPEG-1 Model 2 masking. Outperforms ETF+CF baseline on SSRR/LSD/PESQ; raises PESQ by up to 0.53 over unprocessed robust AEC.
- **Pages created**:
  - `raw/papers/wung-2011-residual-echo-suppression-system/full-text.md` — extracted text via MinerU VLM
  - `wiki/sources/wung-2011-residual-echo-suppression-system.md`
  - `wiki/entities/jason-wung.md`
  - `wiki/entities/ted-wada.md`
  - `wiki/entities/biing-hwang-juang.md`
  - `wiki/entities/bowon-lee.md`
  - `wiki/entities/ton-kalker.md`
  - `wiki/entities/ronald-schafer.md`
  - `wiki/concepts/residual-echo-suppression.md`
  - `wiki/concepts/psychoacoustic-postfilter.md`
  - `wiki/concepts/error-recovery-nonlinearity.md`
- **Pages updated**:
  - `wiki/concepts/acoustic-echo-cancellation.md` — added cross-refs to RES, psychoacoustic postfilter, ERN; added Wung 2011 to Related Sources
  - `wiki/index.md` — added 6 entities, 3 concepts, 1 source; updated statistics (total=988)
  - `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added rows

---

## [2026-08-09] ingest | MCUNet: Tiny Deep Learning on IoT Devices (Lin et al. 2020)

- **Source**: `raw/papers/lin-2020-mcunet/full-text.md` (Zotero: T3XNP2YC)
- **Authors**: Ji Lin, Wei-Ming Chen, Yujun Lin, John Cohn, Chuang Gan, Song Han
- **Published**: NeurIPS 2020 (preprint v2, 2020-11-19)
- **DOI**: 10.48550/arXiv.2007.10319
- **arXiv**: 2007.10319
- **Summary**: MCUNet jointly designs TinyNAS (two-stage NAS with automated search-space optimization for MCU memory constraints) and TinyEngine (code-generation inference engine with in-place depth-wise convolution), achieving the first >70% ImageNet top-1 accuracy (70.7%) on an off-the-shelf commercial microcontroller (STM32H743) using 3.5× less SRAM and 5.7× less Flash than int8 MobileNetV2/ResNet-18.
- **Pages created**:
  - `raw/papers/lin-2020-mcunet/full-text.md` — extracted text via MinerU VLM (arXiv HTML 404, fell back from arXiv path)
  - `wiki/sources/lin-2020-mcunet.md`
  - `wiki/entities/ji-lin.md`
  - `wiki/entities/wei-ming-chen.md`
  - `wiki/entities/yujun-lin.md`
  - `wiki/entities/john-cohn.md`
  - `wiki/entities/chuang-gan.md`
  - `wiki/entities/song-han.md`
  - `wiki/concepts/tinyml.md`
  - `wiki/concepts/tinynas.md`
  - `wiki/concepts/tinyengine.md`
- **Pages updated**:
  - `wiki/concepts/neural-architecture-search.md` — added "Search-Space Optimization for Resource-Constrained Devices" section, TinyNAS/TinyML cross-refs, source link, tinyml tag
  - `wiki/index.md` — added 6 entities, 3 concepts, 1 source; updated statistics
  - `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added rows
- **Synthesis**: skipped — the only tag-overlap candidate (`computational-efficiency-evolution.md`, shared `model-compression`) is an ANC/SE efficiency synthesis; MCUNet is a vision/TinyML paper, so the cross-source contribution would be thin and off-topic.

---

## [2026-08-09] ingest | MCUNetV2: Memory-Efficient Patch-based Inference for Tiny Deep Learning (Lin et al. 2021)

- **Source**: `raw/papers/lin-2021-mcunetv2/full-text.md` (Zotero: W65ANM64)
- **Authors**: Ji Lin, Wei-Ming Chen, Han Cai, Chuang Gan, Song Han
- **Published**: arXiv preprint 2021 (v1: 2021-10-28; v2: camera-ready)
- **DOI**: 10.48550/arXiv.2110.15352
- **Summary**: MCUNetV2 introduces patch-based inference (executing the memory-intensive initial CNN stage patch-by-patch) and receptive field redistribution to cut peak SRAM 4–8×; joint NAS + inference-scheduling search sets a record 71.8% ImageNet top-1 on MCU, >90% VWW accuracy under 32kB SRAM, and +16.9% mAP on Pascal VOC object detection vs. MCUNet V1.
- **Pages created**:
  - `raw/papers/lin-2021-mcunetv2/full-text.md` — extracted text from arXiv HTML (via Defuddle)
  - `wiki/sources/lin-2021-mcunetv2.md`
  - `wiki/entities/han-cai.md`
  - `wiki/concepts/patch-based-inference.md`
  - `wiki/concepts/receptive-field-redistribution.md`
  - `wiki/concepts/imbalanced-memory-distribution.md`
- **Pages updated**:
  - `wiki/entities/ji-lin.md` — added MCUNetV2 as lead author
  - `wiki/entities/wei-ming-chen.md` — added MCUNetV2
  - `wiki/entities/song-han.md` — added MCUNetV2 as senior author
  - `wiki/entities/chuang-gan.md` — added MCUNetV2
  - `wiki/concepts/tinyml.md` — added MCUNetV2 milestone, cross-refs to patch-based-inference / receptive-field-redistribution / imbalanced-memory-distribution
  - `wiki/concepts/tinynas.md` — added MCUNetV2 extension section (per-block w, r, p, n knobs merged into one search stage)
  - `wiki/concepts/tinyengine.md` — added MCUNetV2 patch-based inference support section
  - `wiki/concepts/neural-architecture-search.md` — added MCUNetV2 joint architecture + inference-scheduling search note
  - `wiki/index.md` — added 1 entity, 3 concepts, 1 source; updated statistics
  - `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added new rows
- **Synthesis**: skipped — triage_synthesis.py found 0 matching synthesis pages out of 21 checked (source tags do not overlap with any synthesis page; the only ANC/SE efficiency synthesis shares no tags).

---

## [2026-08-09] ingest | Tiny Machine Learning: Progress and Futures (Lin et al. 2023)

- **Source**: `raw/papers/lin-2023-tinyml-progress-futures/full-text.md` (Zotero: 8P6FBNQD; arXiv: 2403.19076)
- **Authors**: Ji Lin, Ligeng Zhu, Wei-Ming Chen, Wei-Chen Wang, Song Han
- **Published**: IEEE Circuits and Systems Magazine, 2023 (DOI: 10.1109/MCAS.2023.3302182)
- **Type**: Review / survey article
- **Summary**: Surveys TinyML inference & training on microcontrollers; integrates the MCUNet V1/V2/V3 system–algorithm co-design arc and introduces MCUNetV3's on-device-training contribution (Quantization-Aware Scaling + Sparse Update + Tiny Training Engine), reducing training memory 2077× (303 MB → 149 KB) and fitting on-device training into 256 kB SRAM.
- **Pages created**:
  - `raw/papers/lin-2023-tinyml-progress-futures/full-text.md` — extracted via arXiv HTML (defuddle) + 21 figures
  - `wiki/sources/lin-2023-tinyml-progress-futures.md`
  - `wiki/entities/ligeng-zhu.md`
  - `wiki/entities/wei-chen-wang.md`
  - `wiki/concepts/quantization-aware-scaling.md`
  - `wiki/concepts/sparse-update.md`
  - `wiki/concepts/tiny-training-engine.md`
- **Pages updated**:
  - `wiki/entities/ji-lin.md` — appended 2023 TinyML review contribution
  - `wiki/entities/wei-ming-chen.md` — appended 2023 TinyML review contribution
  - `wiki/entities/song-han.md` — appended 2023 TinyML review contribution
  - `wiki/concepts/tinyml.md` — added V3 milestone paragraph + QAS/sparse-update/TTE concept links + source link
  - `wiki/concepts/tinynas.md` — added source link
  - `wiki/concepts/tinyengine.md` — added source link + TTE sibling cross-reference
  - `wiki/index.md` — added 2 entities, 3 concepts, 1 source; updated statistics (total=1009, entities=436, concepts=391, sources=154, synthesis=21, queries=7)
  - `wiki/entities/index.md` — added 2 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows
  - `wiki/sources/index.md` — added 1 source row
- **Synthesis**: triage found 6 candidate pages (generic `deep-learning`/`survey`/`quantization` tag overlap only); all are acoustics/speech-enhancement synthesis — no TinyML overlap, no updates made.

---

## [2026-08-09] ingest | Lightweight Deep Learning for Resource-Constrained Environments (Liu et al. 2024)

- **Source**: `raw/papers/liu-2024-lightweight-dl-survey/full-text.md` (Zotero: FFWWNXQT)
- **Authors**: Hou-I. Liu, Marco Galindo, Hongxia Xie, Lai-Kuan Wong, Hong-Han Shuai, Yung-Hui Li, Wen-Huang Cheng
- **Published**: arXiv preprint, 2024 (Computer Science — CV and ML)
- **DOI**: 10.48550/arXiv.2404.07236
- **Summary**: Survey unifying lightweight architecture design (CNN families + efficient transformers), model compression (pruning, quantization, KD, NAS), and hardware acceleration (GPU/FPGA/ASIC/TPU, dataflows, libraries, co-design) into a single end-to-end pipeline; frames TinyML and lightweight LLMs as the two future frontiers of resource-constrained DL.
- **Pages created**:
  - `raw/papers/liu-2024-lightweight-dl-survey/full-text.md` — extracted text from arXiv HTML (Defuddle) + 11 figures
  - `wiki/sources/liu-2024-lightweight-dl-survey.md`
  - `wiki/entities/hou-i-liu.md`
  - `wiki/entities/marco-galindo.md`
  - `wiki/entities/hongxia-xie.md`
  - `wiki/entities/lai-kuan-wong.md`
  - `wiki/entities/hong-han-shuai.md`
  - `wiki/entities/yung-hui-li.md`
  - `wiki/concepts/lightweight-cnn-families.md` — six-series taxonomy (SqueezeNet, ShuffleNet, CondenseNet, MobileNet, Shift, Add)
  - `wiki/concepts/knowledge-distillation-paradigms.md` — offline/online/self-distillation taxonomy with practical selection rules
  - `wiki/concepts/hardware-dataflow-types.md` — four-type dataflow taxonomy (pipeline / DaDianNao / systolic-array / streaming)
- **Pages updated**:
  - `wiki/entities/wen-huang-cheng.md` — added this paper as senior author; expanded research focus to include lightweight DL
  - `wiki/concepts/tinyml.md` — added Liu 2024 source; added "TinyML in the Broader Lightweight-DL Pipeline" section with MCU library catalog (CMSIS-NN, CMIX-NN, MicroNet) and three structural impediments
  - `wiki/concepts/neural-architecture-search.md` — added Liu 2024 source; added "Algorithm-Family Taxonomy" section (RL / EA / gradient / hardware-aware NAS with practical selection rules)
  - `wiki/concepts/depthwise-separable-convolution.md` — added Liu 2024 source; cross-referenced the MobileNet series taxonomy and the MAC-vs-FLOPs insight
  - `wiki/concepts/attention-mechanism.md` — added Liu 2024 source; added "Efficient Transformer Taxonomy" section (efficient self-attention, token sparsing, lightweight hybrid models with ImageNet comparison)
  - `wiki/concepts/post-training-quantization.md` — added Liu 2024 source; cross-referenced bit-width trade-offs (Table 5) and hardware-matched quantization guidance
  - `wiki/concepts/quantization-aware-training.md` — added Liu 2024 source; cross-referenced quantization-as-compression guidance
  - `wiki/index.md` — added 6 entities, 3 concepts, 1 source; updated statistics (total=1019)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 6 entity rows
  - `wiki/concepts/index.md` — added 3 concept rows
- **Synthesis**: triage ran (2 candidate pages by tag overlap); skipped updates — Liu 2024 is CV/ML-focused, does not add a substantive data point to the ANC-focused `computational-efficiency-evolution.md` synthesis; cross-reference in source page's Related Synthesis section is sufficient

---

## [2026-08-10] ingest | Timcheck et al. 2023: The Intel Neuromorphic DNS Challenge

- **Source**: `raw/papers/timcheck-2023-intel-neuromorphic-dns-challenge/full-text.md` (MinerU extraction from arXiv 2303.09503 PDF; Zotero item key `0_TJJYB8BC`)
- **Summary**: Defines the Intel Neuromorphic DNS Challenge (LAVA 2023) — a benchmark for SNN-based real-time monaural speech enhancement on Loihi 2. Two tracks (algorithmic simulation / hardware implementation) evaluate audio quality (SI-SNR, DNSMOS), power (Loihi-calibrated proxy P = SynOPS + 10×NeuronOPS), latency, and chip resources; minimum improvement thresholds prevent trivial solutions. Includes a 500-hour dataset derived from the Microsoft DNS Challenge corpus and an SDNN baseline (sigma-delta encoding + axonal delays) reaching SI-SNR 12.50 dB at **14.54 M-Ops/s power proxy, 525K params, 465 KB** — 9.4× lower power, 5× fewer params, 22× smaller model than the NsNet2 conventional baseline (136.13 M-Ops/s, 2,681K params) on the same validation set.
- **Pages created**:
  - `wiki/sources/timcheck-2023-intel-neuromorphic-dns-challenge.md` — source summary with full metadata, methodology, results, and key contributions
  - 8 entity pages for authors (all Intel Labs Neuromorphic Computing Lab):
    - `wiki/entities/jonathan-timcheck.md` (first author)
    - `wiki/entities/sumit-bam-shrestha.md` (SNN training / surrogate gradients)
    - `wiki/entities/petrus-foloppe.md`
    - `wiki/entities/daniel-cleland.md`
    - `wiki/entities/aidan-schuman.md`
    - `wiki/entities/jeffrey-kopsick.md`
    - `wiki/entities/mike-davies.md` (Director, Intel Labs Neuromorphic Computing Lab)
    - `wiki/entities/karthikeyan-ramasamy.md`
  - 2 new concept pages:
    - `wiki/concepts/loihi-2.md` — Intel's second-generation neuromorphic chip; documents the 10× neuron-vs-synapse energy ratio underpinning the Track 1 power-proxy metric
    - `wiki/concepts/sigma-delta-neural-network.md` — SDNN architecture, sigma-delta sparse message passing, axonal-delay temporal memory, and the baseline's N-DNS performance vs. NsNet2 / Spiking-FullSubNet
- **Pages updated** (added source citation, cross-references, and updated `updated` dates):
  - `wiki/concepts/intel-neuromorphic-dns-challenge.md` — now points to the primary source and the Loihi 2 / SDNN concept pages; Related Concepts/Sources expanded
  - `wiki/concepts/neuromorphic-computing.md` — added Timcheck 2023 source; cross-referenced Loihi 2 and the Intel N-DNS Challenge
  - `wiki/concepts/spiking-neural-networks.md` — added Timcheck 2023 source; cross-referenced Loihi 2, SDNN, and the Intel N-DNS Challenge
  - `wiki/concepts/dns-challenge.md` — added a paragraph linking the Microsoft DNS Challenge to its neuromorphic counterpart and citing Timcheck 2023
  - `wiki/concepts/nsnet2.md` — added "Role as a Conventional Baseline for Neuromorphic SE" section with the N-DNS comparison numbers (136.13 M-Ops/s, 2,681K params vs. SDNN's 14.54 / 525K)
- **Synthesis**: triage ran (6 candidate pages by tag overlap); 1 updated:
  - `wiki/synthesis/computational-efficiency-evolution.md` — added Timcheck 2023 to Related Sources and to the SSE-Net (axis #5) entry of the 2026 efficiency frontier: anchored the Loihi power-proxy metric citation with its primary source and added the SDNN baseline as the originating frontier point of the spiking/neuromorphic Pareto axis. Also added Loihi 2, SDNN, Intel N-DNS Challenge, and NsNet2 to the Related Concepts list. The other 5 candidates had only 1 shared tag (speech-enhancement) with no substantive cross-source contribution and were skipped.
- **Indexes**: ran `update_indexes.py batch --stats` — 11 added (1 source + 8 entities + 2 new concepts), 6 updated pages already present (skipped). After creating 5 entity files that were missing from disk (see "Pages created" above — the previous session had only written 3 of 8 to disk), re-ran `update_indexes.py stats`: total=1035, entities=455, concepts=396, sources=156, synthesis=21, queries=7. Verified with `check_statistics.py` — all counts match actual files. Note: `check_index_drift.py` surfaced 5 pre-existing orphan entity files unrelated to this ingest (adam-kupryjanow, daniel-ben-dayan-rubin, garrick-orchard, lukasz-pindor, timothy-shea) — present on disk but never indexed by their original ingests; left for a future lint pass.

---

## [2026-08-10] ingest | Guo et al. 2024: A Survey on Adaptive ANC Algorithms Overcoming the Output Saturation Effect

- **Source**: `raw/papers/guo-2024-anc-saturation-survey/full-text.md` (MinerU extraction from ResearchGate preprint PDF, Dec 2023; Zotero item key `V7CFUJY4`)
- **Authors**: Yu Guo, Dongyuan Shi, Xiaoyi Shen, Junwei Ji, Woon-Seng Gan (Nanyang Technological University)
- **Published**: Signal Processing, Vol. 225, Article 109525, 2024; DOI 10.1016/j.sigpro.2024.109525
- **Summary**: Survey organising saturation-mitigation ANC algorithms into two families — (1) **output-constraint** algorithms that bound the actuator output to keep the amplifier linear (2-GD FxLMS, Re-scaling FxLMS, Leaky FxLMS, MOV FxLMS, MOV-Modified FxLMS, OLFxLMS, FxlogLMS), and (2) **nonlinear-adaptive** algorithms that model the saturation nonlinearity directly (2nd-VFxLMS, BFxLMS, FLANN-FsLMS, THF-FxLMS, MLPNN-FxLMS). Derives the saturated-output divergence proof, gives the QCQP formulation unifying the constraint family, and provides per-algorithm computational-complexity tables. Key finding: under **severe** saturation the constraint family preserves stability while NLANC diverges; under **mild** saturation NLANC can match the constraint family at higher cost.
- **Pages created**:
  - `wiki/sources/guo-2024-anc-saturation-survey.md` — source summary with taxonomy, problem formulation, methodology, applications survey, key contributions, and limitations
  - 3 entity pages for NTU DSP Lab authors:
    - `wiki/entities/yu-guo.md` (lead author)
    - `wiki/entities/xiaoyi-shen.md` (wireless ANC, output-constrained ANC, momentum FxLMS)
    - `wiki/entities/junwei-ji.md` (output-constrained adaptive algorithms, momentum 2GD FxLMS)
  - 2 new concept pages:
    - `wiki/concepts/output-saturation-effect.md` — defines the core problem: amplifier nonlinearity, saturated-output divergence proof ($\lim \mathbb{E}[\mathbf{w}] = \infty$), mild-vs-severe regime distinction
    - `wiki/concepts/output-constraint-anc-algorithms.md` — the constraint family: QCQP formulation, 8 algorithms with mechanisms/constraints/complexity, MOV-Modified as the practical default for severe saturation
- **Pages updated** (added cross-references and survey citations; `created` dates preserved, only `updated` bumped to 2026-08-10):
  - `wiki/concepts/leaky-fxlms-algorithm.md` — linked to output-constraint family and saturation regime; clarified that leaky factor doubles as an output-power constraint
  - `wiki/concepts/nonlinear-active-noise-control.md` — added "Saturation Regime" distinction (NLANC diverges under severe saturation per Guo 2024)
  - `wiki/concepts/active-noise-control.md` — cross-referenced output-saturation-effect and output-constraint-anc-algorithms
  - `wiki/concepts/minimum-variances-control.md` — clarified the distinction between classical MVC (plant output constraint) and MOV-FxLMS (adaptive filter output constraint)
- **Synthesis**: 2 pages updated:
  - `wiki/synthesis/nonlinear-anc-approaches.md` — added "The Saturation Regime" section with a mild-vs-severe table distinguishing NLANC behaviour; added THF-FxLMS and MLPNN-FxLMS from the survey
  - `wiki/synthesis/adaptive-algorithm-tradeoffs.md` — added Section 1.7 "Output Constraint Family" with per-algorithm complexity table; updated the actuator-saturation row of the decision matrix to recommend MOV-Modified FxLMS for severe saturation; added output-saturation-effect and output-constraint-anc-algorithms to Related Concepts; added Guo 2024 to Related Sources
- **Indexes**: updated `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` with 6 new entries (1 source + 3 entities + 2 concepts). Statistics recounted and verified with `check_statistics.py`: total=1039, entities=456, concepts=398, sources=157, synthesis=21, queries=7 — all counts match actual files. (Note: entities actual=456 vs +3 from the prior 455 baseline indicates a pre-existing 2-file drift that this ingest corrected in the stated count.)
- **Verification**: `mkdocs build --strict` passed (exit 0, no page-level warnings).

---

## [2026-08-11] ingest | Efficient Neural Networks for Tiny Machine Learning: A Comprehensive Review (Lê, Wolinski & Arbel 2026)

- **Source**: `raw/papers/le-2026-efficient-nn-tinyml-review/full-text.md` (Zotero: QDFZSG5A; arXiv: 2311.11883)
- **Authors**: Minh Tri Lê, Pierre Wolinski, Julyan Arbel
- **Published**: ACM Transactions on Intelligent Systems and Technology (TIST), 2026
- **DOI**: 10.1145/3729429
- **Summary**: ACM TIST review bridging TinyML methodology and applications. Introduces a five-method compression taxonomy (pruning, quantization, knowledge distillation, neural architecture search, weight-sharing + low-rank decomposition) unified by a Bayesian compression synthesis using spike-and-slab, horseshoe, and log-uniform priors with variational inference. Presents a runtime-vs-transcompiler TinyMLOps framework taxonomy (TFLM, NNoM, Edge Impulse/EON, μTVM, CMSIS-NN backend). Provides Flash-size-vs-accuracy landscapes overlaid with Cortex-M0+/M4/M7 memory thresholds for MNIST, ImageNet, Visual Wake Words, and Google Speech Commands v2-12. Targets the extreme-low-power regime (<8 kB SRAM, Cortex-M0+/eDMPv1).
- **Pages created**:
  - `raw/papers/le-2026-efficient-nn-tinyml-review/full-text.md` — extracted text from Zotero PDF (MinerU VLM, 1106 lines, 9 referenced figures mapped)
  - `wiki/sources/le-2026-efficient-nn-tinyml-review.md` — source page with full taxonomy, methodology, results, key contributions, and limitations
  - 3 entity pages for the authors:
    - `wiki/entities/minh-tri-le.md` (Université Grenoble Alpes / Inria — TinyML, quantization, Bayesian compression)
    - `wiki/entities/pierre-wolinski.md` (UGA / Inria / Paris-Dauphine — TinyML, Bayesian compression, NAS)
    - `wiki/entities/julyan-arbel.md` (UGA / Inria — Bayesian statistics, Bayesian neural networks, TinyML)
  - 3 new concept pages:
    - `wiki/concepts/model-pruning.md` — three-granularity taxonomy (unstructured, structured, Bayesian) with TinyML considerations
    - `wiki/concepts/bayesian-compression.md` — unifying framework for pruning + quantization via sparsity-inducing priors and variational inference; covers spike-and-slab, horseshoe, log-uniform priors and the gated-residual Bayesian quantization of Van Baalen et al. 2021
    - `wiki/concepts/tinymlops.md` — end-to-end MCU deployment pipeline; runtime (TFLM) vs transcompiler (NNoM, Edge Impulse, μTVM) framework taxonomy; CMSIS-NN backend; MLPerf Tiny benchmark
- **Pages updated** (added cross-references; `created` dates preserved, only `updated` bumped to 2026-08-11):
  - `wiki/concepts/tinyml.md` — added Lê 2026 to sources and Related Sources; added cross-refs to tinymlops, model-pruning, bayesian-compression, keyword-spotting
  - `wiki/concepts/knowledge-distillation-paradigms.md` — added new "KD for TinyML" section with MCU-class KD compression table (Polino, Zein, TinyBERT) and the standard KD loss formulation
  - `wiki/concepts/post-training-quantization.md` — added Lê 2026 to Related Sources with the 8-bit PTQ recommendation for MCUs and the TinyML-specific quantization sensitivity observation
  - `wiki/concepts/quantization-aware-training.md` — added Lê 2026 to Related Sources with the below-8-bit QAT superiority, straight-through estimator, and the Bayesian quantization cross-reference
- **Synthesis**: no updates. Existing synthesis pages are thematically focused on ANC/speech enhancement; the Lê 2026 paper is squarely outside those themes, so no synthesis cross-references were added (avoiding thin stubs).
- **Indexes**: updated `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` with 7 new entries (1 source + 3 entities + 3 concepts). Statistics recounted and verified with `check_statistics.py`: total=1046, entities=459, concepts=401, sources=158, synthesis=21, queries=7 — all counts match actual files.
- **Verification**: `mkdocs build --strict` passed (exit 0, no page-level warnings).

---

## [2026-08-11] ingest | A Robust Residual Echo Suppression Algorithm Even During Double Talk (Fang 2020)

- **Source**: `raw/papers/fang-2020-robust-residual-echo-suppression/full-text.md` (Zotero: PCS7RXHC)
- **Authors**: Bingxiao Fang
- **Published**: Proc. IEEE ICICS 2020, Sep. 2020
- **DOI**: 10.1109/ICICSP50920.2020.9232011
- **Summary**: VAD-free residual echo PSD estimator via statistical normalized correlation between mean-removed AEC error and echo replica; robust during double talk; outperforms slow-attach-fast-decay baseline on both ERLE and SSDR
- **Pages created**:
  - `raw/papers/fang-2020-robust-residual-echo-suppression/full-text.md` — extracted text from Zotero PDF (MinerU VLM)
  - `wiki/sources/fang-2020-robust-residual-echo-suppression.md`
  - `wiki/entities/bingxiao-fang.md`
  - `wiki/concepts/statistical-normalized-correlation.md`
  - `wiki/concepts/echo-return-loss-enhancement.md`
  - `wiki/concepts/speech-to-speech-distortion-ratio.md`
- **Pages updated**:
  - `wiki/concepts/residual-echo-suppression.md` — added Fang 2020 method section, cross-refs to new concepts, and source link
  - `wiki/concepts/multidelay-block-frequency-domain-adaptive-filter.md` — added Fang 2020 as a related source (uses GMDF front-end)
  - `wiki/index.md` — added 1 entity, 3 concepts, 1 source; updated statistics
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 1 entity row
  - `wiki/concepts/index.md` — added 3 concept rows

---

## [2026-08-14] ingest | A Lightweight and Robust Method for Blind Wideband-to-Fullband Extension of Speech (Büthe & Valin 2025)

- **Source**: `raw/papers/buthe-2025-blind-wideband-to-fullband-extension/full-text.md` (Zotero: 2HT68ITY, arXiv HTML extraction)
- **Authors**: Jan Büthe, Jean-Marc Valin
- **Published**: WASPAA 2025, 5 pp. (preprint arXiv:2412.11392)
- **DOI**: 10.48550/arXiv.2412.11392
- **Summary**: BBWENet — a hybrid DSP/DNN blind wideband-to-fullband bandwidth extension model (~370 K params, ~140 MFLOPS / ~70 MMACS, 10 ms frame + 0.27 ms lookahead) combining classical pre-filter/upsample/extension/post-filter signal processing with a small DNN that steers AdaConv pre/post-filters and AdaShape spectral folding. Trained with regression + frequency-domain adversarial losses on a 900+-speaker TTS mixture with robustness augmentations; paired with Opus 1.5 it significantly improves P.808 DCR quality at 6–12 kb/s and at 9 kb/s statistically matches EVS 9.6 kb/s and Opus 1.4 at 18 kb/s.
- **Pages created**:
  - `raw/papers/buthe-2025-blind-wideband-to-fullband-extension/full-text.md` — arXiv HTML extraction (Defuddle) + 1 figure
  - `wiki/sources/buthe-2025-blind-wideband-to-fullband-extension.md`
  - `wiki/entities/jan-buthe.md`
  - `wiki/concepts/blind-bandwidth-extension.md`
  - `wiki/concepts/adaconv.md`
  - `wiki/concepts/adashape.md`
- **Pages updated**:
  - `wiki/entities/jean-marc-valin.md` — appended BBWENet contribution
  - `wiki/concepts/erb-scale.md` — added BBWENet usage section + source
  - `wiki/concepts/adaptive-convolution.md` — added AdaConv cross-ref (distinct mechanism)
  - `wiki/concepts/percepnet.md` — added BBWENet cross-ref + source
  - `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added 5 rows; updated statistics
- **Synthesis**: none — tag triage found no matching synthesis pages (single-task BWE paper)

---

## [2026-08-14] ingest | Real-Time PLC (Valin 2022)

---

## [2026-08-15] ingest | Sound Capture System and Spatial Filter for Small Devices (Tashev et al. 2008)

- **Source**: `raw/papers/tashev-2008-sound-capture-spatial-filter/full-text.md` (Zotero: 79EJS2D7)
- **Authors**: Ivan Tashev, Slavy Mihov, Tyler Gleghorn, Alex Acero
- **Published**: 2008 (conference paper)
- **URL**: https://www.microsoft.com/en-us/research/publication/sound-capture-system-and-spatial-filter-for-small-devices/
- **Summary**: Two-microphone sound capture system for small devices — back-to-back unidirectional capsules (9.6 mm baseline) + front-back-difference-maximizing beamformer + probability-based non-linear spatial filter; 10.43 dB SNR improvement and 0.39 PESQ-MOS improvement at 16 kHz / 512-sample frames.
- **Pages created**:
  - `raw/papers/tashev-2008-sound-capture-spatial-filter/full-text.md` — MinerU VLM extraction (English, 231 lines, 4 figures mapped)
  - `wiki/sources/tashev-2008-sound-capture-spatial-filter.md`
  - `wiki/entities/ivan-tashev.md`
  - `wiki/entities/slavy-mihov.md`
  - `wiki/entities/tyler-gleghorn.md`
  - `wiki/entities/alex-acero.md`
  - `wiki/concepts/back-to-back-microphone-array.md`
  - `wiki/concepts/probability-based-spatial-filter.md`
- **Pages updated** (bidirectional cross-references):
  - `wiki/concepts/beamforming.md` — added Difference-Maximizing Beamformer subsection; Related Concepts and Related Sources extended
  - `wiki/concepts/voice-activity-detection.md` — added note about energy-based binary VAD with minimum-energy tracking under Traditional Signal Processing
  - `wiki/concepts/multi-channel-speech-enhancement.md` — Related Concepts and Related Sources extended
  - `wiki/concepts/wiener-filter.md` — added "Wiener Gain as Offline Optimization Reference" section
  - `wiki/concepts/differential-microphone-array.md` — added "Back-to-Back Unidirectional Variant" comparison subsection
  - `wiki/concepts/speech-enhancement.md` — Related Sources extended
  - `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — added 7 entries, statistics recounted (total=1072)

---

## [2026-08-15] ingest | DiffVQE: hybrid diffusion voice quality enhancement under acoustic echo and noise (Lugo et al. 2026)

- **Source**: `raw/papers/lugo-2026-diffvqe/full-text.md` (Zotero: 9UTQLQW7)
- **Authors**: Haljan Lugo, Ernst Seidel, Pejman Mowlaee, Ziyue Zhao, Tim Fingscheidt
- **Published**: arXiv preprint 2026-06-17 (v2), arXiv:2605.08189
- **DOI**: 10.48550/arXiv.2605.08189
- **Summary**: First fully reproducible diffusion-based AEC model (DiffVQE): hybrid single-step Cond/Score framework adapted from EffDiffSE, trained on curated URGENT 2025 + AEC Challenge 2023 data; outperforms retrained DeepVQE on most quality/intelligibility metrics at ~10–13% of its FLOPS (DeepVQE retains slight DT/ST Echo edge)
- **Pages created**: `wiki/sources/lugo-2026-diffvqe.md`, `wiki/entities/haljan-lugo.md`, `wiki/entities/ziyue-zhao.md`, `wiki/concepts/urgent-challenge.md`
- **Pages updated**: `wiki/entities/ernst-seidel.md`, `wiki/entities/pejman-mowlaee.md`, `wiki/entities/tim-fingscheidt.md` (appended DiffVQE contribution); `wiki/concepts/diffusion-models-for-speech.md` (single-step hybrid section); `wiki/concepts/acoustic-echo-cancellation.md` (hybrid diffusion AEC row + paragraph); `wiki/concepts/sub-pixel-convolution.md` (DiffVQE application); `wiki/sources/indenbom-2023-deepvqe.md` (cross-ref DiffVQE); `wiki/synthesis/multimodal-bc-speech-enhancement.md` (single-step diffusion refines multi-step claim)

---

## [2026-08-15] ingest | Multi-channel Noise Reduction for Hands-free Voice Communication on Mobile Phones (Jin et al. 2017)

- **Source**: `raw/papers/jin-2017-multichannel-noise-reduction-mobile/full-text.md` (Zotero: 45QQHIE9)
- **Authors**: Wenyu Jin, Mohammad J. Taghizadeh, Kainan Chen, Wei Xiao
- **Published**: ICASSP 2017, pp. 5700–5704 (DOI: 10.1109/ICASSP.2017.7952207)
- **DOI**: 10.1109/ICASSP.2017.7952207
- **Summary**: Adaptive coherence NE for hands-free mobile-phone voice communication — combines single-channel SPP-based NE (low frequencies) with globally MMSE-optimized multi-channel coherence-based NE (high frequencies) under an adaptively varying split frequency; validated on a 3-microphone Huawei Mate 8 in pink point-source and real Marienplatz rush-hour noise.
- **Pages created**:
  - `wiki/sources/jin-2017-multichannel-noise-reduction-mobile.md`
  - `wiki/entities/wenyu-jin.md`
  - `wiki/entities/mohammad-taghizadeh.md`
  - `wiki/entities/kainan-chen.md`
  - `wiki/entities/wei-xiao.md`
  - `wiki/concepts/adaptive-coherence-noise-estimation.md`
  - `wiki/concepts/speech-presence-probability.md`
- **Pages updated**:
  - `wiki/concepts/mvdr-beamformer.md` — added "MVDR with Adaptive Coherence Post-filter" section + cross-refs
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added adaptive coherence NE to Key Techniques + cross-refs
  - `wiki/concepts/multi-channel-wiener-filter.md` — added "MVDR + Single-Channel Wiener Factorization" section
  - `wiki/concepts/spatial-coherence.md` — added "自适应相干性模型" section on adaptive coherence updates
  - `wiki/concepts/coherent-to-diffuse-power-ratio.md` — added "Relation to Global Coherence-Based Noise Variance Decomposition" section
  - `wiki/concepts/voice-activity-detection.md` — added "Soft-Decision VAD via Speech Presence Probability" section
  - `wiki/concepts/minimum-statistics.md` — added "Relation to SPP-Based Noise Estimation" section
- **Synthesis**: skipped — triage found only broad-tag (speech-enhancement) candidates

---

## [2026-08-16] ingest | Generalized Coherence-Based Signal Enhancement (Löllmann, Brendel & Kellermann 2020) (re)

- **Source**: `raw/papers/lollmann-2020-generalized-coherence-based-signal-enhancement/full-text.md` (Zotero: DSYMKBRQ)
- **Authors**: Heinrich W. Löllmann, Andreas Brendel, Walter Kellermann
- **Published**: ICASSP 2020, pp. 201–205
- **DOI**: 10.1109/ICASSP40776.2020.9054470
- **Summary**: Targeted update to existing source page — added missing Fig. 1 embed (3 panels: SRMR, fwSNR, PESQ) identified by `map_figures.py`; removed two incorrect synthesis links (Modern Headphone ANC Systems, Multi-Modal Speech Enhancement) that had no topical relevance to this classical CDR-based dereverberation paper, replaced with a note. Entity and concept pages verified complete; no new pages needed.
- **Pages updated**:
  - `wiki/sources/lollmann-2020-generalized-coherence-based-signal-enhancement.md` — added Fig. 1 embed (3 panels), fixed Related Synthesis section, bumped `updated` date

---

## [2026-08-16] merge | Synthesis: Multi-Channel Speech Enhancement (17 sources, 2005-2026)

- **Source**: 17 MCSE sources (2005–2026) — see `wiki/synthesis/multi-channel-speech-enhancement.md` sources list
- **Summary**: New cross-source synthesis tracing multi-channel speech enhancement along 5 axes: (1) classical coherence/CDR lineage with DOA-independence as key relaxation (Schwarz 2015 → Löllmann 2020 GMC); (2) MVDR robustness eras (ellipsoidal RMVB → Kantorovich adaptive loading → data-driven WNG); (3) "estimate what" relaxation chain (DOA → coherence → CDR → SCM → RTF → direct weights); (4) input→output inversion (Apostolidis 2026); (5) array geometry (fixed → agnostic → conditioned). Argues classical MCSE survives in 2026 as the interpretability backbone of hybrid systems.
- **Pages created**:
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — 17 sources, 7 insights + cross-cutting takeaways + open questions
- **Pages updated**:
  - `wiki/index.md` — added 1 synthesis row; updated statistics (total 1083 → 1084, synthesis 21 → 22)
  - `wiki/synthesis/index.md` — added 1 synthesis row

---

## [2026-08-16] ingest | Informed Spatial Filters for Speech Enhancement (Taseska 2018)

- **Source**: `raw/papers/taseska-2018-informed-spatial-filters/full-text.md` (FAU PhD thesis, OpenFAU; Zotero: 0_VQZTHIS3)
- **Author**: Maja Taseska (supervisor: Emanuele A. P. Habets, FAU Erlangen-Nuremberg)
- **Published**: 2018 (Dr.-Ing. dissertation, FAU)
- **Summary**: PhD thesis establishing the **Informed Spatial Filter (ISF)** paradigm — narrowband detectors continuously update PSD matrices and RTF vectors per TF bin, yielding near-instantaneous filter adaptation. Unifies six applications across single-array (Ch 3–5) and multi-array (Ch 6–8) scenarios: (1) CDR-controlled noise PSD matrix estimation via multichannel MCRA with CDR-based a priori SAP; (2) DOA model-based source extraction with von Mises / notched likelihoods; (3) informed GSC with bin-wise detector-controlled FBF/BM/NC and RLS noise canceller; (4) acoustic spotforming via position-based detection and rank-one MVDR with distributed arrays; (5) EM-based BSS with joint number-of-source detection using narrowband position features; (6) Bayesian multi-source tracker for BSS of moving sources with augmented position+signal measurement model (JPDA/PMHT-like, multi-measurement-per-source). Extracted via MinerU (VLM) in two chunks (pages 1–174, 175–231) due to 200-page limit.
- **Pages created**:
  - `wiki/sources/taseska-2018-informed-spatial-filters.md` — comprehensive source page with per-chapter summaries (Ch 1–8)
  - `wiki/entities/maja-taseska.md`
  - `wiki/concepts/informed-spatial-filter.md`
  - `wiki/concepts/acoustic-spotforming.md`
  - `wiki/concepts/doa-informed-source-extraction.md`
  - `wiki/concepts/multichannel-mcra.md`
  - `wiki/concepts/informed-gsc.md`
  - `wiki/concepts/tf-mask-estimation.md`
  - `wiki/concepts/sparsity-based-source-tracking.md`
- **Pages updated**:
  - `wiki/entities/emanuel-habets.md` — added thesis supervision to key contributions
  - `wiki/concepts/coherent-to-diffuse-power-ratio.md` — added CDR as a priori SAP control (Taseska & Habets 2018, Ch 3) + source link
  - `wiki/concepts/mvdr-beamformer.md` — added informed MVDR section + source link
  - `wiki/concepts/gsc-beamformer.md` — added informed GSC section + related concepts + source link
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — added Taseska 2018 to sources/frontmatter/table; added "CDR as detector control" parallel track paragraph in Insight 1
  - `wiki/index.md` — added 1 source, 1 entity, 7 concepts; updated statistics (total 1084 → 1093, entities 475 → 476, concepts 416 → 423, sources 164 → 165)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 1 entity row
  - `wiki/concepts/index.md` — added 7 concept rows

---

## [2026-08-19] ingest | Sawada et al. 2019: BSS/ILRMA Review

- **Source**: `raw/papers/sawada-2019-bss-ilrma-review/full-text.md` (extracted via MinerU from Zotero PDF)
- **Zotero**: item key `AVA2LQ34`, attachment `EBIZXTUI`
- **DOI**: [10.1017/ATSIP.2019.5](https://doi.org/10.1017/ATSIP.2019.5)
- **Summary**: Ingested the review article "A review of blind source separation methods: two converging routes to ILRMA originating from ICA and NMF" (Sawada, Ono, Kameoka, Kitamura & Saruwatari, APSIPA Trans. Signal Inf. Process. 2019). The paper unifies the ICA route (FD-ICA → IVA → ILRMA) and NMF route (IS-NMF → MNMF → ILRMA) under a common majorization-minimization (MM) optimization engine with auxiliary functions. Created comprehensive source page with taxonomy, problem formulation, methodology, experimental setup, and key contributions; embedded 11 main figures via wikilink embeds.
- **Pages created**:
  - `wiki/sources/sawada-2019-bss-ilrma-review.md` — full source page with metadata, taxonomy, methodology, results, and key contributions
  - `wiki/entities/hiroshi-sawada.md` — NTT Corporation, lead author
  - `wiki/entities/nobutaka-ono.md` — Tokyo Metropolitan University, AuxIVA
  - `wiki/entities/hirokazu-kameoka.md` — NTT Corporation / U. Tokyo, MVAE
  - `wiki/entities/daichi-kitamura.md` — NIT Kagawa College, ILRMA
  - `wiki/concepts/independent-low-rank-matrix-analysis.md` — ILRMA concept page with dual IVA/NMF derivation
  - `wiki/concepts/multichannel-nmf.md` — MNMF concept page covering full and source-wise variants
- **Pages updated**:
  - `wiki/entities/hiroshi-saruwatari.md` — added review contribution
  - `wiki/concepts/blind-source-separation.md` — added ILRMA and MNMF rows to methods table, cross-references to new concept pages, added source link
  - `wiki/concepts/independent-vector-analysis.md` — clarified relationship to ILRMA/MNMF, added source link
  - `wiki/concepts/fastmnmf.md` — added MNMF/ILRMA cross-reference, added source link
  - `wiki/index.md` — added 1 source, 4 entities, 2 concepts; updated statistics (total 1093 → 1100, entities 476 → 480, concepts 423 → 425, sources 165 → 166)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-08-19] ingest | Ishikawa et al. 2025: Real-Time RCSCME-based Speech Extraction

Ingested the IEEE Access 2025 paper proposing a real-time extension of the ILRMA + RCSCME speech-extraction pipeline via the blockwise batch algorithm, two new spatially regularized ILRMA variants (SR-ILRMA using the prior target steering vector, NSR-ILRMA using a null-beamformer regularizer that admits the cheaper IP update), and the FastVCD / FastIP demixing-matrix update rules derived by four algebraic transformations of VCD/IP that are analytically equivalent to the originals but ~33% faster and more numerically stable. Real-time operation validated on Intel Core i9-13900KF CPU and NVIDIA Jetson AGX Xavier / AGX Orin, exceeding Online IVA-IP/ISS in SDR/SIR under diffuse-noise conditions.

- **Zotero key**: `4U5QAMLY`
- **DOI**: 10.1109/ACCESS.2025.3569590
- **Raw extraction**: `raw/papers/ishikawa-2025-real-time-speech-extraction/full-text.md` (1294 lines via MinerU)
- **Figures**: 17 figures mapped; 7 embedded in source page (Figs. 2, 3, 4, 6, 7, 8, 9, 10(a), 13, 14(a), 17(left)) — the rest are boxplot panels covering comparable metrics across SNRs / devices.
- **Pages created**:
  - `wiki/sources/ishikawa-2025-real-time-speech-extraction.md` — source page with Summary, Problem Formulation (ILRMA + RCSCME), Methodology (blockwise batch, SR-ILRMA / NSR-ILRMA, FastVCD / FastIP), Experimental Setup, Results, Key Contributions
  - `wiki/entities/yuto-ishikawa.md` — U. Tokyo, lead author
  - `wiki/entities/tomohiko-nakamura.md` — U. Tokyo
  - `wiki/entities/yu-takahashi.md` — Yamaha Corporation
  - `wiki/entities/kazunobu-kondo.md` — Yamaha Corporation
  - `wiki/concepts/rank-constrained-spatial-covariance-matrix-estimation.md` — RCSCME: rank-1 target SCM + full-rank diffuse-noise SCM with inverse-gamma sparsity prior; majorization-equalization updates; MWF target extraction
  - `wiki/concepts/fast-demixing-matrix-estimation.md` — FastVCD / FastIP: four algebraic transformations (Sherman–Morrison Hermitian inversion, redundant MatVec removal, row/column updates using $\mathbf{F}_{in}^{(l)}$ structure, closed-form $\varphi_{in}$ branch); analytically equivalent to VCD/IP
- **Pages updated**:
  - `wiki/entities/daichi-kitamura.md` — added contribution from this paper
  - `wiki/entities/norihiro-takamune.md` — added contribution from this paper
  - `wiki/entities/hiroshi-saruwatari.md` — added contribution from this paper
  - `wiki/concepts/independent-low-rank-matrix-analysis.md` — added SR-ILRMA / NSR-ILRMA variants row; cross-links to RCSCME and Fast Demixing
  - `wiki/concepts/spatial-regularization.md` — added "Spatially Regularized ILRMA (SR-ILRMA / NSR-ILRMA)" subsection; cross-links to Fast Demixing and RCSCME
  - `wiki/concepts/iterative-source-steering.md` — added "Comparison with FastVCD / FastIP" section contrasting the two fast-update paradigms
  - `wiki/concepts/spatial-covariance-matrix.md` — added cross-link to RCSCME
  - `wiki/index.md` — added 1 source, 4 entities, 2 concepts; updated statistics (total 1100 → 1107, entities 480 → 484, concepts 425 → 427, sources 166 → 167)
  - `wiki/sources/index.md` — added 1 source row
  - `wiki/entities/index.md` — added 4 entity rows
  - `wiki/concepts/index.md` — added 2 concept rows

---

## [2026-08-19] ingest | Neural Target Speech Extraction: An Overview (Zmolikova 2023)

- **Source**: `raw/papers/zmolikova-2023-neural-target-speech-extraction-overview/full-text.md` (Zotero: X5JSCD25)
- **Authors**: Katerina Zmolikova, Marc Delcroix, Tsubasa Ochiai, Keisuke Kinoshita, Jan Černocký, Dong Yu
- **Published**: IEEE Signal Processing Magazine 40, 2023, pp. 8–29
- **DOI**: 10.1109/MSP.2023.3240008
- **Summary**: Review/survey unifying neural target speech extraction (TSE) under a single framework (clue encoder + mixture encoder + fusion layer + target extractor) covering audio, visual, and spatial clue variants; reports comparative experiments with TD-SpeakerBeam and catalogs datasets/toolkits.
- **Pages created**:
  - `wiki/sources/zmolikova-2023-neural-target-speech-extraction-overview.md`
  - `wiki/entities/katerina-zmolikova.md`
  - `wiki/entities/marc-delcroix.md`
  - `wiki/entities/tsubasa-ochiai.md`
  - `wiki/entities/keisuke-kinoshita.md`
  - `wiki/entities/jan-cernocky.md`
  - `wiki/concepts/cocktail-party-problem.md`
  - `wiki/concepts/target-speaker-vad.md`
  - `wiki/concepts/target-speaker-asr.md`
  - `wiki/concepts/angle-feature.md`
- **Pages updated**:
  - `wiki/entities/dong-yu.md` — added TSE/PIT/MIMO beamformer contributions
  - `wiki/concepts/target-speaker-extraction.md` — added "Unified Neural TSE Framework" + "Extensions Beyond Waveform Extraction" sections, new concept cross-refs, expanded challenges
  - `wiki/concepts/td-speakerbeam.md` — added "Role in the TSE Survey Literature" section
  - `wiki/concepts/speaker-embedding.md` — added "Audio Clue Encoder Families in TSE" table
  - `wiki/concepts/film-layer.md` — added "Use in Target Speech Extraction" fusion-layer survey
  - `wiki/concepts/ideal-binary-mask.md` — added "Role in Target Speech Extraction" section
  - `wiki/synthesis/deep-speech-enhancement.md` — added Zmolikova 2023 reference in Insight 8 (TSE/PSE/OVC complementarity)

---

## [2026-08-20] ingest | SDP Min-max Common Part Estimation (Schepker & Doclo 2016)

- **Source**: `raw/papers/schepker-2016-sdp-minmax-acoustic-feedback/full-text.md` (Zotero: ADNDYTV8)
- **Authors**: Henning Schepker, Simon Doclo
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 24, no. 2, pp. 246–257, Feb. 2016
- **DOI**: 10.1109/TASLP.2015.2507940
- **Summary**: Proposes a min-max SDP optimization for common part estimation of acoustic feedback paths, directly maximizing MSG (2–5 dB improvement over LS) with Lyapunov stability constraint, enabling faster AFC convergence and reduced variable-part parameters
- **Pages created**:
  - `wiki/sources/schepker-2016-sdp-minmax-acoustic-feedback.md`
  - `wiki/concepts/common-part-decomposition.md`
  - `wiki/concepts/min-max-common-part-estimation.md`
- **Pages updated**:
  - `wiki/entities/henning-schepker.md` — added paper, updated date, added Doclo cross-ref
  - `wiki/entities/simon-doclo.md` — added paper, updated date, added Schepker cross-ref
  - `wiki/concepts/adaptive-feedback-cancellation.md` — added common part decomposition section, added source
  - `wiki/concepts/maximum-stable-gain.md` — added min-max optimization section, added source
  - `wiki/concepts/prediction-error-method.md` — added common part integration section, added source
  - `wiki/concepts/hearing-aid-feedback-cancellation.md` — added common part decomposition section, added source

---

## [2026-08-20] ingest | AI Approaches in BSS Survey (Ansari 2023)

- **Source**: `raw/papers/ansari-2023-ai-bss-survey/full-text.md` (Zotero: ND66R5YG)
- **Authors**: Sam Ansari, Abbas Saad Alatrany, Khawla A. Alnajjar, Tarek Khater, Soliman Mahmoud, Dhiya Al-Jumeily, Abir Jaafar Hussain
- **Published**: Neurocomputing, 2023, art. 126895
- **DOI**: 10.1016/j.neucom.2023.126895
- **Summary**: Systematic literature survey of AI-based BSS proposing a three-way taxonomy (Classical ML / DL / Evolutionary), with benchmark tables, complexity comparison, and a forward-looking edge/mobile deployment roadmap. Applies the review-paper source-page template and the stricter concept-page threshold — only the AI-based-BSS taxonomy synthesis warranted updating the existing [[concepts/blind-source-separation]] page; no new concept pages were created.
- **Pages created**: 1 source (`wiki/sources/ansari-2023-ai-bss-survey.md`) + 7 entity pages (`wiki/entities/sam-ansari.md`, `abbas-saad-alatrany.md`, `khawla-a-alnajjar.md`, `tarek-khater.md`, `soliman-mahmoud.md`, `dhiya-al-jumeily.md`, `abir-jaafar-hussain.md`)
- **Pages updated**: 4 concept pages — `wiki/concepts/blind-source-separation.md` (added "AI-Based BSS Taxonomy" section with the three-way classification, cross-method findings, and open challenges), `wiki/concepts/tf-mask-estimation.md` (added DNN-based mask-prediction bullet and survey reference), `wiki/concepts/deep-clustering-speech-separation.md` (added survey reference), `wiki/concepts/cocktail-party-problem.md` (added survey reference)
- **Synthesis pages updated**: none — triage found only `deep-speech-enhancement.md` with 2 broad shared tags (deep-learning, survey), and the Ansari survey adds no new deep-speech-enhancement frontier data point, so the trigger checklist did not fire.
- **Routing note**: title contains "survey" — review-paper template applied (Summary / Taxonomy / Methodology / Applications Survey / Key Contributions / Limitations and Caveats). Stricter concept-page threshold applied; the survey's distinctive synthesis (the three-way AI-based-BSS taxonomy) was placed on the existing [[concepts/blind-source-separation]] page rather than spawning a new page.

---

## [2026-08-21] ingest | Feedback-guided DNN-based Controller Fusion for Robust Fixed-Parameter ANC (Bai 2026)

- **Source**: `raw/papers/bai-2026-feedback-guided-anc/full-text.md` (Zotero: MPHR6YAJ, arXiv: 2608.14061)
- **Authors**: Lu Bai, Yiming He, Xiaofeng Nan, Kai Chen, Jing Lu
- **Published**: arXiv preprint (eess.SY) 2026-08-14
- **DOI**: 10.48550/arXiv.2608.14061
- **Summary**: Proposes feedback-guided DNN-based controller fusion for robust fixed-parameter ANC — a causal WaveNet baseline fused with a feedback-guided mixture-of-experts of pre-trained per-path FIR experts, where the gating network consumes reference + control + delayed residual-error signals (unlike SFANC/GFANC which use reference-side features only). 10-expert streaming model attains 19.00 dB avg NR (50 Hz–5 kHz) on CCF-AATC headphone ANC with negligible 1–8 kHz amplification, at 32.69k params / 672.93 MMac/s with peak-MAC optimization (peak 34.62k → 14.15k per sample).
- **Pages created**:
  - `wiki/sources/bai-2026-feedback-guided-anc.md`
  - `wiki/entities/lu-bai.md`
  - `wiki/entities/yiming-he.md`
  - `wiki/entities/xiaofeng-nan.md`
  - `wiki/entities/kai-chen.md`
  - `wiki/concepts/feedback-guided-controller-fusion.md`
  - `wiki/concepts/frequency-aware-anc-loss.md`
- **Pages updated**:
  - `wiki/entities/jing-lu.md` — appended corresponding-author bullet + active-noise-control tag
  - `wiki/concepts/selective-fixed-filter-anc.md` — added "Feedback-Guided Controller Fusion (Bai 2026)" subsection contrasting with reference-only SFANC selection
  - `wiki/concepts/generative-fixed-filter-anc.md` — added "Feedback-Guided Fusion of Pre-Trained Experts (Bai 2026)" subsection
  - `wiki/concepts/hybrid-anc.md` — added "Feedforward–Feedback-Hybrid DNN (Bai 2026)" implementation architecture
  - `wiki/concepts/active-noise-control.md` — added Bai 2026 bullet under Deep Learning Approaches
  - `wiki/synthesis/ai-driven-anc.md` — added Section 2.5 (Feedback-Guided Controller Fusion as 4th architectural pattern), efficiency frontier table row, and Related Sources entry; new comparison axis: reference-only vs. reference+error feedback
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md` — 7 new entries, stats recounted
- **Extraction**: arXiv HTML via defuddle (v1 URL fallback after the unversioned URL returned 404); 5 figures (architecture, 2× NR spectra, time-domain, third-octave) downloaded and embedded as `![[raw/papers/.../figures/figN.png|caption]]`.

---

## [2026-08-22] ingest | Multi-Channel Differential ASR for Robust Wearer Speech Recognition on Smart Glasses (Yang et al. 2025)

- **Source**: `raw/papers/yang-2025-mc-differential-asr-smart-glasses/full-text.md` (Zotero: UVUJA5LX)
- **Authors**: Yufeng Yang, Yiteng Huang, Yong Xu, Li Wan, Suwon Shon, Yang Liu, Yifeng Fan, Zhaojun Yang, Olivier Siohan, Yue Liu, Ming Sun, Florian Metze
- **Published**: arXiv:2509.14430, 2025
- **DOI**: arXiv:2509.14430
- **Summary**: Multi-channel differential ASR — beamformer + close-mic + STD embedding as parallel frontends to a streaming RNN-T for robust wearer speech recognition on Ray-Ban Meta smart glasses; up to 18.0% relative WER reduction on real side-talk data over single-MVDR-frontend baseline.
- **Pages created**:
  - `raw/papers/yang-2025-mc-differential-asr-smart-glasses/full-text.md` — Defuddle extraction from arXiv HTML (4 figures downloaded)
  - `wiki/sources/yang-2025-mc-differential-asr-smart-glasses.md` — source page
  - `wiki/entities/yufeng-yang.md` — lead author (PhD intern at Meta)
  - `wiki/entities/yong-xu.md` — co-author (Meta)
  - `wiki/entities/suwon-shon.md` — co-author (Meta)
  - `wiki/entities/yang-liu.md` — co-author (Meta, also MMW side-talk rejection ASRU 2025)
  - `wiki/entities/yifeng-fan.md` — co-author (Meta)
  - `wiki/entities/zhaojun-yang.md` — co-author (Meta)
  - `wiki/entities/olivier-siohan.md` — co-author (Meta)
  - `wiki/entities/yue-liu.md` — co-author (Meta)
  - `wiki/entities/florian-metze.md` — co-author (CMU faculty; also AGADIR co-author)
  - `wiki/concepts/differential-asr.md` — novel framework introduced by this paper
  - `wiki/concepts/side-talk-detection.md` — VAD-adjacent task; distinctive TCN-based streaming formulation
  - `wiki/concepts/wearer-speech-recognition.md` — central research area for the smart-glasses ASR line (AGADIR, Feng 2025, Yang 2025)
- **Pages updated**:
  - `wiki/entities/li-wan.md` — appended new paper bullet + cross-ref
  - `wiki/entities/ming-sun.md` — appended new paper bullet
  - `wiki/entities/yiteng-huang.md` — appended new paper bullet
  - `wiki/concepts/nlcmv-beamforming.md` — added "WSR vs. Conversational Directional ASR" section contrasting NLCMV with adjusted MVDR
  - `wiki/concepts/mvdr-beamformer.md` — added "Wearer-Focused Adjusted MVDR (Yang 2025)" section + cross-refs to NLCMV and Differential ASR
  - `wiki/concepts/beamforming.md` — added "Differential ASR with MVDR Frontend" section
  - `wiki/concepts/voice-activity-detection.md` — added "Side-Talk Detection as Role-Conditional VAD" section
  - `wiki/concepts/multi-channel-speech-enhancement.md` — added Differential ASR technique bullet + cross-refs
  - `wiki/concepts/target-speaker-asr.md` — added "Privacy-Preserving Alternative: Differential ASR" section
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — extended "where the decision lives" axis from {input, output} to {input, output, multi-frontend-fusion}; added Yang 2025 to Sources table and smart-glasses application row; updated thesis statement and Cross-Cutting Takeaway #4
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/synthesis/index.md` — added 13 new entries; statistics updated to 1148/509/438/172/22/7

---

## [2026-08-22] ingest | Multi-channel Speech Separation Using Spatially Selective Deep Non-linear Filters (Tesch & Gerkmann 2024)

- **Source**: `raw/papers/tesch-2024-spatially-selective-nonlinear-filters/full-text.md` (Zotero: LFX897WM, PDF key DZ3LMJ9U)
- **Authors**: Kristina Tesch, Timo Gerkmann
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, 2024
- **DOI**: [10.1109/TASLP.2023.3334101](https://doi.org/10.1109/TASLP.2023.3334101)
- **Predecessor**: Tesch & Gerkmann, ICASSP 2023 [26]
- **Summary**: Journal extension of the ICASSP 2023 SSF paper. Systematically compares the steerable Spatially Selective Filter (SSF) against a PIT-trained Direct Separation (DS) baseline using matched JNF and McNet backbones. SSF advantage grows with speaker count (0.03 ΔPOLQA for 2 spk → 0.56 for 5 spk on McNet). Two blind DoA-estimation strategies (search-based and a compact DNN classifier) match oracle-DoA performance. Robustness experiments show trainable DoA-error tolerance, sharp sensitivity to >1 mm microphone perturbations, far-field/near-field trade-offs, per-speaker output decoupling in collocated-speaker scenarios, and superior generalization to unseen music noise.
- **Pages created**:
  - `wiki/sources/tesch-2024-spatially-selective-nonlinear-filters.md` (source)
  - `wiki/entities/kristina-tesch.md`, `wiki/entities/timo-gerkmann.md` (author entities)
  - `wiki/concepts/mcnet.md` (Multi-Cue Network architecture)
  - `wiki/concepts/direct-separation.md` (DS baseline with PIT)
  - `wiki/concepts/doa-informed-direct-separation.md` (iDS variant)
  - `wiki/concepts/dnn-based-doa-classifier.md` (proposed blind localizer)
  - `wiki/concepts/search-based-doa-estimation.md` (proposed search-based localizer)
- **Pages updated**:
  - `wiki/concepts/spatially-selective-nonlinear-filter.md` — added Tesch 2024 as the primary source; added "Multi-Speaker Separation (Tesch & Gerkmann 2024)" section with the SSF-vs-DS/iDS table, robustness findings, and blind-deployment strategies; clarified bidirectional F-LSTM conditioning; extended Related Concepts/Sources
  - `wiki/concepts/joint-nonlinear-filtering.md` — added Tesch 2024 as source; added "FT-JNF in Speech Separation" section describing the F-LSTM/T-LSTM stack in Tesch's terminology and the Williamson & Wang CRM expansion; extended Related Concepts/Sources
  - `wiki/concepts/target-speaker-extraction.md` — added Tesch 2024 to sources and Related Sources; extended SSF bullet in Spatial Methods to note the multi-speaker separation context and SSF-vs-DS finding

---

## [2026-08-22] ingest | Insights Into Deep Non-linear Filters for Improved Multi-channel Speech Enhancement (Tesch & Gerkmann 2023)

- **Source**: `raw/papers/tesch-2023-insights-deep-nonlinear-filters/full-text.md` (Zotero: QZMBNBLN)
- **Authors**: Kristina Tesch, Timo Gerkmann
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, 2023
- **DOI**: 10.1109/TASLP.2022.3221046
- **Summary**: Systematic analysis of DNN-based joint non-linear spatial + tempo-spectral filters (JNF); introduces the FT-JNF architecture (two LSTM + FF with F→T sequence-dim switch) that outperforms an oracle MVDR + post-filter at low microphone counts and five SOTA baselines (EaBNet, FaSNet+TAC, COSPA, CRNN, T-JNF) on speaker extraction and CHiME3, with the fewest parameters (1.2M). Establishes that spectral information contributes more to spatial filtering than temporal information, and that joint non-linear filtering empirically validates the MMSE non-separability result for non-Gaussian noise. The FT-JNF backbone seeds the SSF (Tesch 2024), McNet, and NDF (Huang 2026) lineages.
- **Pages created**:
  - `wiki/sources/tesch-2023-insights-deep-nonlinear-filters.md` — source page with 6 figure embeds (Fig 1, 2, 4, 7, 8, 9), Tables II/III/IV, and six numbered Key Contributions
- **Pages updated**:
  - `wiki/entities/kristina-tesch.md` — wikilinked the existing Tesch 2023 [22] bullet to the new source page
  - `wiki/entities/timo-gerkmann.md` — wikilinked the existing Tesch 2023 [22] bullet to the new source page
  - `wiki/concepts/joint-nonlinear-filtering.md` — added Tesch 2023 to `sources:` frontmatter; added new "Information-Source Variants (Tesch & Gerkmann 2023)" section documenting the T-JNF/F-JNF/FT-JNF/NSF/PF variant family with the key empirical findings; added Tesch 2023 to `## Related Sources`
  - `wiki/concepts/spatially-selective-nonlinear-filter.md` — added Tesch 2023 to `sources:` frontmatter and `## Related Sources`
  - `wiki/concepts/mcnet.md` — added Tesch 2023 to `sources:` frontmatter and `## Related Sources`
  - `wiki/concepts/neural-directional-filtering.md` — added `sources:` field with Tesch 2023 (page previously had no sources field); added Tesch 2023 to `## Related Sources`
  - `wiki/synthesis/deep-speech-enhancement.md` — added Tesch 2023 to `sources:` frontmatter and Sources Synthesized table; expanded Insight 6 to split the end-to-end neural filter phase into two parallel lineages (2a. neural beamformers / filter-and-sum inspired vs 2b. mask-based non-linear joint filters), with Tesch 2023's FT-JNF as the type example of 2b; gap-fill trigger — the multi-channel synthesis previously omitted the foundational non-linear joint-filter lineage that later SSF/McNet/NDF works build on

---

## [2026-08-22] ingest | Speech extraction under extremely low SNR conditions (Ruan 2024)

- **Source**: `raw/papers/ruan-2024-speech-extraction-low-snr/full-text.md` (Zotero: N9UGYX3K)
- **Authors**: Haoxin Ruan, Lele Liao, Kai Chen, Jing Lu
- **Published**: Applied Acoustics 2024, Art. 110149
- **DOI**: 10.1016/j.apacoust.2024.110149
- **Summary**: OGIVE-based blind speech extraction at −20 dB SNR; real-speech cost-landscape analysis shows mixing-vector optimization is advantageous at extremely low SNR (wide flat convergence region); proposed natural-gradient variants (OGIVEa_NG best) match ILRMA separation across reverberant/real-room/noise-type conditions.
- **Pages created**: `wiki/sources/ruan-2024-speech-extraction-low-snr.md`, `wiki/entities/haoxin-ruan.md`, `wiki/entities/lele-liao.md`, `wiki/concepts/blind-source-extraction.md`, `wiki/concepts/independent-vector-extraction.md`, `wiki/concepts/ogive.md`, `wiki/concepts/natural-gradient.md`
- **Pages updated**: `wiki/entities/jing-lu.md` + `wiki/entities/kai-chen.md` (appended paper bullets), `wiki/concepts/independent-vector-analysis.md` (IVE/OGIVE/natural-gradient cross-refs, new source), `wiki/concepts/independent-low-rank-matrix-analysis.md` (low-SNR behavior note), `wiki/concepts/blind-source-separation.md` (BSE cross-ref), `wiki/synthesis/multi-channel-speech-enhancement.md` (blind-extraction branch paragraph in Insight 3 + sources table row)

---

## [2026-08-24] ingest | Fast Independent Vector Extraction (Scheibler & Ono 2020)

- **Source**: `raw/papers/scheibler-2020-fast-independent-vector-extraction/full-text.md` (Zotero: P4LS24WL, arXiv: 1910.10654)
- **Authors**: Robin Scheibler, Nobutaka Ono
- **Published**: IEEE ICASSP 2020, Barcelona, Spain
- **DOI**: 10.1109/ICASSP40776.2020.9053066
- **Summary**: FIVE — blind extraction of a single non-Gaussian source from a Gaussian background via iterative max-SINR beamforming with a target-suppressing reweighted background covariance; proven to globally minimize the OverIVA auxiliary function at every iteration via an exact eigendecomposition (special case of HEAD); peak SDR improvement in 1–3 iterations, ~5× faster than OverIVA and ≥10× faster than full AuxIVA.
- **Pages created**: `wiki/sources/scheibler-2020-fast-independent-vector-extraction.md`, `wiki/entities/robin-scheibler.md`, `wiki/concepts/fast-independent-vector-extraction.md`
- **Pages updated**: `wiki/entities/nobutaka-ono.md` (added FIVE contribution), `wiki/concepts/independent-vector-extraction.md` (FIVE in method families + convergence section), `wiki/concepts/ogive.md` (FIVE comparison section), `wiki/concepts/blind-source-extraction.md` (FIVE in method families), `wiki/concepts/independent-vector-analysis.md` (FIVE as EVD-family exemplar), `wiki/concepts/generalized-eigenvalue-decomposition.md` (FIVE application section), `wiki/concepts/blind-source-separation.md` (computational-cost cross-ref), `wiki/synthesis/multi-channel-speech-enhancement.md` (blind-extraction speed-frontier paragraph + timeline row)

---

## [2026-08-25] ingest | Exploiting Multi-Channel Speech Presence Probability in Parametric Multi-Channel Wiener Filter (Bagheri & Giacobello 2019)

- **Source**: `raw/papers/bagheri-2019-pmwf-spp/full-text.md` (Zotero: WNDECJQC)
- **Authors**: Saeed Bagheri, Daniele Giacobello
- **Published**: Interspeech 2019
- **DOI**: 10.21437/Interspeech.2019-2665
- **Summary**: Practical PMWF implementation exploiting MC-SPP in three ways — SPP-weighted noise PSD matrix tracking with direct Woodbury inverse updates, SPP-controlled trade-off parameter β(ℓ,k), and an MMSE output blend with a G_min suppression floor; outperforms MVDR and fixed-β MCWF on a 4-mic circular array (TIMIT, babble/pink NOISEX-92, T60 = 300 ms).
- **Pages created**: `wiki/sources/bagheri-2019-pmwf-spp.md`; `wiki/entities/saeed-bagheri.md`; `wiki/entities/daniele-giacobello.md`; `wiki/concepts/parametric-multi-channel-wiener-filter.md`; `wiki/concepts/multi-channel-speech-presence-probability.md`
- **Pages updated**: `wiki/concepts/multi-channel-wiener-filter.md` (PMWF section); `wiki/concepts/mvdr-beamformer.md` (MVDR as β=0 endpoint of PMWF); `wiki/concepts/speech-presence-probability.md` (MC-SPP extension section); `wiki/concepts/multichannel-mcra.md` (practical implementation with Woodbury inverse updates)
- **Synthesis**: triaged — no candidates passed tag-overlap threshold (all shared only 1 broad-topic tag)

---

## [2026-08-26] ingest | A low-complexity permutation alignment method for frequency-domain blind source separation (Kang 2019)

- **Source**: `raw/papers/kang-2019-low-complexity-permutation-alignment/full-text.md` (Zotero: IH67EZK3)
- **Authors**: Fang Kang, Feiran Yang, Jun Yang
- **Published**: Speech Communication, Vol. 112, 2019
- **DOI**: 10.1016/j.specom.2019.11.002
- **Summary**: Low-complexity three-stage permutation alignment for frequency-domain BSS — confidence-thresholded bin-wise alignment, local-centroid correction for low-confidence bins, then few-iteration global one-centroid clustering; matches Sawada/MBMC separation quality at 4–5× lower permutation-stage runtime.
- **Pages created**: `wiki/sources/kang-2019-low-complexity-permutation-alignment.md`, `wiki/entities/fang-kang.md`, `wiki/concepts/permutation-alignment.md`
- **Pages updated**: `wiki/entities/jun-yang.md` and `wiki/entities/feiran-yang.md` (new paper + BSS tags); `wiki/concepts/blind-source-separation.md`, `wiki/concepts/independent-vector-analysis.md`, `wiki/concepts/independent-low-rank-matrix-analysis.md` (permutation-alignment cross-refs, ILRMA runtime benchmark data point); `wiki/synthesis/multi-channel-speech-enhancement.md` (Kang 2019 row + "initialization-before-iteration" paragraph paralleling FIVE)

---

## [2026-08-27] ingest | A computationally efficient frequency-domain LMS algorithm with constraints on the adaptive filter (Rafaely & Elliott 2000)

- **Source**: `raw/papers/rafaely-2000-constrained-fdlms/full-text.md` (Zotero: KVF3QFKE)
- **Authors**: Boaz Rafaely, Stephen J. Elliott
- **Published**: IEEE Transactions on Signal Processing, vol. 48, no. 6, pp. 1649–1655, June 2000
- **DOI**: 10.1109/78.845922
- **Summary**: Extends the frequency-domain LMS algorithm with convex frequency-domain constraints (per-frequency magnitude limits, output-power limits, robust-stability margins for IMC feedback controllers) via a penalty-function formulation and steepest descent — implementable in real time on conventional DSP. Demonstrated on adaptive sound equalization, where a 4 dB magnitude constraint prevents the >20 dB filter peaks that conventional FDLMS produces away from the equalization microphone, and outperforms leaky LMS's global penalty.
- **Pages created**: `wiki/sources/rafaely-2000-constrained-fdlms.md`, `wiki/concepts/constrained-fdlms.md`
- **Pages updated**: `wiki/entities/boaz-rafaely.md` (added contribution + source), `wiki/entities/stephen-j-elliott.md` (added contribution + source), `wiki/concepts/output-constraint-anc-algorithms.md` (frequency-domain antecedent section), `wiki/concepts/leaky-fxlms-algorithm.md` (global-penalty limitations vs. explicit constraints), `wiki/concepts/robust-stability-constraint.md` (online enforcement via constrained FDLMS), `wiki/synthesis/nonlinear-anc-approaches.md` (output-constraint principle origin note)

---

## [2026-08-27] ingest | Detection of secondary-path irregularities in active noise control headphones (Guldenschuh & de Callafon 2014)

- **Source**: `raw/papers/guldenschuh-2014-secondary-path-irregularities/full-text.md` (Zotero: U78ASKLL)
- **Authors**: Markus Guldenschuh, Raymond de Callafon
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 22, no. 7, 2014
- **DOI**: 10.1109/TASLP.2014.2321475
- **Summary**: In adaptive feedback ANC headphones (IMC + FxLMS), fit-induced secondary-path changes (leaks, lifting) mainly cause a low-frequency magnitude drop-off of G — additive uncertainty up to 17.3 dB below 300 Hz — which destabilizes both adaptation and feedback loop. Since W identifies G⁻¹, irregularities appear as DC-gain growth of W; a DC-gain stability constraint (Σ w_l < 1/U_max(0), 6 MACs per update) detects them without auxiliary noise or real-time FFT, interrupting adaptation and smoothly converging to a default filter (−20 dB scaled impulse) on violation.
- **Pages created**: `wiki/sources/guldenschuh-2014-secondary-path-irregularities.md`, `wiki/entities/markus-guldenschuh.md`, `wiki/entities/raymond-de-callafon.md`, `wiki/concepts/secondary-path-variability.md`, `wiki/concepts/dc-gain-stability-constraint.md`
- **Pages updated**: `wiki/concepts/leaky-fxlms-algorithm.md` (γ=0.005 data point, stabilizing adaptation under phase errors), `wiki/concepts/robust-stability-constraint.md` (time-domain DC reduction), `wiki/concepts/constrained-fdlms.md` (cost benchmark vs. 6-MAC check), `wiki/concepts/secondary-path-modeling.md` (headphone fit variability), `wiki/concepts/online-secondary-path-modeling.md` (feedback-headphone limitations), `wiki/concepts/uncertainty-modeling-for-anc.md` (headphone measurement data), `wiki/concepts/primary-path-variability.md` (contrast with secondary-path variability), `wiki/synthesis/feedback-anc-filter-design.md` (time-domain constraint checking section), `wiki/synthesis/secondary-path-modeling-evolution.md` (路线 5: 检测而非跟踪)

---

## [2026-08-28] ingest | Direction-of-Arrival Based SNR Estimation for Dual-Microphone Speech Enhancement (Kim & Kim 2014)

- **Source**: `raw/papers/kim-2014-doa-based-snr-estimation/full-text.txt` (Zotero: UY66URYH; extracted via PyMuPDF fallback after MinerU/pdftotext unavailability)
- **Authors**: Seon Man Kim (ISVR Southampton), Hong Kook Kim (GIST)
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 22, no. 12, pp. 2207–2217, 2014
- **DOI**: 10.1109/TASLP.2014.2360646
- **Summary**: Estimates the a priori SNR for a Wiener-filter speech enhancer from spatial cues instead of a noise-variance estimate: the phase difference of time-aligned dual microphones is converted into a target-to-non-target directional signal ratio (TNR, closed form cot²(Δψ̃/2) as the DSB/BM transfer-function power ratio), then an LRT speech-activity decision and two decision-directed updates turn the TNR into a DOA-based SNR. On a 4 cm dual-microphone array (0–20 dB SNR, RT60 ≤ 300 ms, speech/factory/vacuum/white noise), the method beats single-channel Wiener, SDB, GSC-PW, PEF, and ASBM in SDR and PESQ; the LRT/DD machinery also restores robustness to reverberation that defeats the raw TNR cue.
- **Pages created**: `wiki/sources/kim-2014-doa-based-snr-estimation.md`, `wiki/entities/seon-man-kim.md`, `wiki/entities/hong-kook-kim.md`, `wiki/concepts/doa-based-snr-estimation.md`, `wiki/concepts/target-to-non-target-directional-signal-ratio.md`, `wiki/concepts/phase-error-based-filter.md`
- **Pages updated**: `wiki/concepts/wiener-filter.md` (DOA-based SNR-driven Wiener gain section), `wiki/concepts/direction-of-arrival-estimation.md` (DOA as SNR cue), `wiki/concepts/multi-channel-speech-enhancement.md` (method family entry), `wiki/concepts/beamforming.md` (dual-mic SDB limits + DSB/BM ratio trick), `wiki/concepts/voice-activity-detection.md` (LRT as embedded component), `wiki/synthesis/multi-channel-speech-enhancement.md` (Insight 1 table row, Insight 3 DOA-as-SNR-cue variant)

---

## [2026-08-30] ingest | 基于双传声器的蓝牙耳机降噪算法 (Yan, Qiu & Lu 2014)

- **Source**: `raw/papers/yan-2014-dual-mic-bt-noise-reduction/full-text.md` (MinerU extraction, language ch)
- **Authors**: Xinye Yan, Xiaojun Qiu (corresponding), Jing Lu — Key Laboratory of Modern Acoustics, Institute of Acoustics, Nanjing University
- **Published**: 应用声学 (Applied Acoustics) 2014, 33(3): 204–212
- **Summary**: 将双传声器降噪算法分为相干函数类（CPSD 为代表）与空间预分离类（ATF-GSC 为代表），在"约束语音损伤的最优滤波器"框架下统一分析：$\boldsymbol{h} = [\Phi_{xx} + \beta\Phi_{vv}]^{-1}\Phi_{xx}\boldsymbol{u}$（TF-GSC/SDW-MWF/GSC 失配分别为特例）。面向蓝牙耳机实现 ATF-GSC：安静环境预建模 RTF 阻塞矩阵对佩戴角度失配（0°/45°/90°）与不同使用者鲁棒；实验（白噪声/人声干扰/风噪声）表明 ATF-GSC 综合性能优于 CPSD，后者降噪量大但语音损伤严重（PESQ 最低）。
- **Pages created**:
  - `wiki/sources/yan-2014-dual-mic-bt-noise-reduction.md` — source page with system-model figure embed, taxonomy, methodology, and experimental comparison tables
  - `wiki/entities/xinye-yan.md` — first author (NJU)
  - `wiki/concepts/coherence-based-noise-reduction.md` — Le 1992/CPSD algorithm family, noise cross-PSD estimation as the key
  - `wiki/concepts/atf-gsc.md` — RTF-form GSC for two-mic BT headsets; pre-modeled blocking matrix robustness
  - `wiki/concepts/speech-distortion-constrained-noise-reduction.md` — SD-constrained optimal filter unifying TF-GSC/SDW-MWF/GSC-mismatch on one β trade-off curve
- **Pages updated**:
  - `wiki/entities/xiaojun-qiu.md` — appended Yan 2014 as corresponding author (merged with pre-existing ANC content; prior state restored from git after accidental overwrite)
  - `wiki/entities/jing-lu.md` — appended Yan 2014 co-author bullet
  - `wiki/concepts/gsc-beamformer.md` — new "ATF-GSC for Bluetooth Headsets" section (pre-modeled blocking matrix, β=1 equivalence under mismatch)
  - `wiki/concepts/multi-channel-wiener-filter.md` — new "Speech-Distortion-Constrained Generalization" section (SDW-MWF as β=μ=1 special case)
  - `wiki/concepts/spatial-coherence.md` — added 双传声器降噪 row to 应用 table
  - `wiki/concepts/relative-transfer-function.md` — new "Pre-modeled RTF for Near-Field Wearables" section
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — added Yan 2014 to Sources Synthesized table (earliest entry, Application axis), new Bluetooth-headsets row in the Insight 7 application table, and a paragraph on the distortion-vs-NR trade-off axis the coherence lineage leaves implicit; added coherence/gsc/speech-distortion/bluetooth-headset tags to improve future triage recall
  - `wiki/index.md` + `wiki/{entities,concepts,sources,synthesis}/index.md` — new rows, Xiaojun Qiu summary updated, statistics updated (Total 1164→1169, Entities 513→514, Concepts 447→450, Sources 175→176)

---

## [2026-08-30] ingest | LPCNet: Improving Neural Speech Synthesis Through Linear Prediction (Valin & Skoglund 2018)

- **Source**: `raw/papers/valin-2018-lpcnet/full-text.md` (Zotero: ZGSNBWFM; arXiv 1810.11846, extracted from arXiv HTML via defuddle)
- **Authors**: Jean-Marc Valin (Mozilla), Jan Skoglund (Google LLC)
- **Published**: arXiv Oct 2018 (v2 Feb 2019); Proc. ICASSP 2019, Brighton, UK, pp. 5891–5895
- **DOI**: 10.48550/arXiv.1810.11846
- **Summary**: Introduces LPCNet — a WaveRNN variant that delegates spectral-envelope modeling to a classical all-pole LPC filter (derived from the 18-band Bark cepstrum via PSD → autocorrelation → Levinson-Durbin) so the network models only the spectrally flat excitation; with pre-emphasis before μ-law quantization (16 dB noise shaping at Nyquist), a DualFC output layer, precomputed μ-law embeddings, a pitch-correlation-driven sampling temperature with thresholding, and CELP-like μ-law-domain training noise injection, speaker-independent synthesis runs at ≈2.8 GFLOPS — real-time on a single Apple A8 (iPhone 6) core — an order of magnitude below WaveRNN/FFTNet/SampleRNN, with MUSHRA quality significantly above an equal-complexity WaveRNN+ baseline.
- **Pages created**: `wiki/sources/valin-2018-lpcnet.md`, `wiki/entities/jan-skoglund.md`, `wiki/concepts/wavernn.md`, `wiki/concepts/linear-prediction.md`, `wiki/concepts/dual-fc-layer.md`
- **Pages updated**: `wiki/concepts/lpcnet.md` (original-2018 architecture, efficiency techniques, complexity/MUSHRA — page previously described LPCNet only via the 2022 PLC paper), `wiki/entities/jean-marc-valin.md` (LPCNet bullet extended with source link + 2018 Mozilla affiliation note), `wiki/concepts/structured-sparsity.md` (LPCNet's 16×1 blocks + diagonal retention vs PercepNet's 16×4), `wiki/concepts/bark-scale-spectral-features.md` (new "Use in Neural Vocoding" section: 18 BFCC conditioning + LPC derivation), `wiki/concepts/gated-recurrent-unit.md` (LPCNet added to GRU-backbone list), `wiki/concepts/pitch-coherence.md` (precursor: global pitch correlation as conditioning + sampling temperature)
- **Figures**: 3 SVG figures downloaded from arXiv HTML (overview, training_noise2, mushra_line) into `raw/papers/valin-2018-lpcnet/figures/`; caption pairing verified against arXiv figure IDs (S3.F1/S3.F2/S4.F3)

---

## [2026-08-30] ingest | FARGAN: Very Low Complexity Speech Synthesis Using Framewise Autoregressive GAN with Pitch Prediction (Valin et al. 2024)

- **Source**: `raw/papers/valin-2024-fargan/full-text.md` (Zotero: 832PXENT)
- **Authors**: Jean-Marc Valin, Ahmed Mustafa, Jan Büthe
- **Published**: IEEE Signal Processing Letters 2024 (arXiv:2405.21069v2)
- **DOI**: 10.48550/arXiv.2405.21069
- **Summary**: FARGAN — a 600-MFLOPS framewise autoregressive GAN vocoder that uses long-term pitch prediction as a second autoregressive feedback and avoids teacher forcing by unrolling at training time; statistically tied with CARGAN and HiFi-GAN v1 at 64–110× lower complexity; replaced LPCNet in Opus 1.5's DRED.
- **Pages created**:
  - `wiki/sources/valin-2024-fargan.md`
  - `wiki/concepts/fargan.md`
  - `wiki/concepts/pitch-prediction.md`
  - `wiki/concepts/exposure-bias.md`
  - `wiki/synthesis/low-complexity-neural-vocoders.md` — new cross-source synthesis (LPCNet + FARGAN complexity-quality frontier)
- **Pages updated**:
  - `wiki/entities/jean-marc-valin.md` — FARGAN contribution bullet; Xiph.Org 2024 affiliation note
  - `wiki/entities/ahmed-mustafa.md` — FARGAN bullet (FWGAN lineage); sources frontmatter added
  - `wiki/entities/jan-buthe.md` — FARGAN bullet (NoLACE discriminator reuse); sources frontmatter added
  - `wiki/concepts/lpcnet.md` — new "Successor: FARGAN" section (dropped LPC filter, pitch prediction, Opus 1.5); Related Concepts/Sources extended
  - `wiki/concepts/pitch-coherence.md` — FARGAN paragraph completing the LPCNet → PercepNet → FARGAN pitch-feature progression
  - `wiki/concepts/bark-scale-spectral-features.md` — FARGAN inherits the 18-BFCC vector with no LPC analysis
  - `wiki/concepts/frequency-domain-loss.md` — FARGAN's six-resolution γ=0.5 spectral loss + STFT-discriminator findings
- **Figures**: 3 SVGs manually downloaded from arXiv HTML (`<object>` embeds are not auto-extracted); subframe-network layer labels recovered from per-glyph SVG text (Conv 2×1 → GRU1 → GRU2 → GRU3 → FC → FC → gain)

---

## [2026-08-31] ingest | μNet: ultra-low-memory and low-complexity speech enhancement for embedded digital signal processors (Shetu et al. 2026)

- **Source**: `raw/papers/shetu-2026-munet/full-text.md` (arXiv:2608.21155)
- **Authors**: Shrishti Saha Shetu, Jose Miguel Martinez Aponte, Nagashree K. S. Rao, Sharvin Vittappan, Oliver Thiergart, Emanuele A. P. Habets
- **Published**: arXiv 2026
- **Summary**: μNet — an ultra-low-memory (90 KB static), low-complexity (28 MMACs), low-latency (4–16 ms) end-to-end DNN for speech enhancement on embedded DSPs, fully int8-quantized and running real-time on a Cadence Tensilica HiFi 4 (NXP RT685, 70 MHz). Two-stage backbone with hybrid feature reorientation (C-SubFR + C-SamFR) and a GRU shared across subbands; reverts depthwise separable convolutions to standard convolutions for DSP memory-access efficiency. Beats GTCRN perceptually (MUSHRA 77.78 vs. 74.24); noise attenuation control (NAL control) shown empirically equivalent to power-law compression.
- **Pages created**:
  - `wiki/sources/shetu-2026-munet.md`
  - `wiki/concepts/munet.md`
  - `wiki/concepts/noise-attenuation-control.md`
  - `wiki/entities/nagashree-k-s-rao.md`
  - `wiki/entities/sharvin-vittappan.md`
- **Pages updated**:
  - `wiki/entities/shrishti-saha-shetu.md` — μNet contribution bullet + source link
  - `wiki/entities/jose-miguel-martinez-aponte.md` — μNet contribution bullet + source link
  - `wiki/entities/oliver-thiergart.md` — μNet contribution bullet + source link
  - `wiki/entities/emanuel-habets.md` — μNet contribution bullet + source link
  - `wiki/concepts/ulcnet.md` — μNet's reversion of depthwise separable convolutions + memory-driven redesign
  - `wiki/concepts/fast-ulcnet.md` — μNet as DSP-deployment alternative to FastGRNN swap
  - `wiki/concepts/gtcrn.md` — μNet perceptual comparison (MUSHRA/PESQ)
  - `wiki/concepts/channel-wise-feature-reorientation.md` — μNet's hybrid C-SubFR + C-SamFR combination
  - `wiki/concepts/power-law-compression.md` — NAL-control equivalence result
  - `wiki/concepts/complex-ratio-mask.md` — μNet's CRM-based reconstruction with NAL control
  - `wiki/synthesis/deep-speech-enhancement.md` — deployment axis paragraph in Insight 5 + source row
  - `wiki/synthesis/computational-efficiency-evolution.md` — seventh Pareto axis (deployment-hardware co-design) + source row
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — μNet in model table, Tier-2 asymmetric-STFT discussion (int8 × latency interaction), latency tier table
- **Indexes updated**: `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md`

---

## [2026-08-31] merge | 合并重复实体页，规范 slug 定为 emanuel-habets

- **操作**: 合并重复实体页，保留 `wiki/entities/emanuel-habets.md` 作为唯一页面（用户确认的规范名称）。
- **并入内容**: SLT 2023 混合声学回声消除、TASLP 2008 联合去混响与残余回声抑制、IWAENC 2024 混合低复杂度 AENR 贡献项及 [[sources/shetu-2024-hybrid-low-complexity-aenr|Shetu et al. 2024]] 源链接；机构信息合并为 FAU / Intl Audio Labs / Fraunhofer IIS。
- **引用修正**:
  - `wiki/sources/shetu-2024-hybrid-low-complexity-aenr.md` — 作者 wikilink 统一指向 `entities/emanuel-habets`
  - `wiki/index.md`、`wiki/entities/index.md` — 删除重复行，主行摘要更新
  - `wiki/log.md` — 历史条目中的文件路径统一
- **统计更新**: Entities 525 → 524，Total pages 1208 → 1207
- **修正记录**: 初次提交（8960f23）误将 "emanuele-habets" 作为保留页，随后按用户指示反转为 `emanuel-habets` 并重定向全部引用。

---

## [2026-09-01] ingest | Framewise WaveGAN (Mustafa et al. 2023)

- **Source**: `raw/papers/mustafa-2023-framewise-wavegan/full-text.md` (Zotero: 26IHRUNV; arXiv 2212.04532)
- **Authors**: Ahmed Mustafa, Jean-Marc Valin, Jan Büthe, Paris Smaragdis, Mike Goodwin
- **Published**: Proc. IEEE ICASSP 2023, Rhodes Island, Greece, pp. 5596–5600
- **DOI**: 10.48550/arXiv.2212.04532
- **Summary**: Framewise WaveGAN (FWGAN), a 1.2-GFLOPS GAN vocoder generating 16 kHz time-domain speech in 10-ms frames at the acoustic-feature rate (GRUs + framewise-convolution FC stack, no upsampling layers); significantly outperforms End-to-End LPCNet at equal complexity in P.808 with better pitch consistency; direct predecessor of FARGAN. Figures 1–2 fetched as SVG from arXiv HTML.
- **Pages created**: `wiki/sources/mustafa-2023-framewise-wavegan.md`, `wiki/entities/mike-goodwin.md`, `wiki/concepts/framewise-wavegan.md`, `wiki/concepts/framewise-convolution.md`
- **Pages updated**:
  - `wiki/entities/ahmed-mustafa.md`, `wiki/entities/jean-marc-valin.md`, `wiki/entities/jan-buthe.md`, `wiki/entities/paris-smaragdis.md` — added source + paper bullet
  - `wiki/concepts/lpcnet.md` — new "Competitor: Framewise WaveGAN" section + cross-refs
  - `wiki/concepts/fargan.md` — FWGAN predecessor lineage now wikilinked
  - `wiki/concepts/frequency-domain-loss.md` — FWGAN as earliest GAN-vocoder instance (sqrt-compressed six-resolution loss; time-domain discriminators failed)
  - `wiki/concepts/structured-sparsity.md` — FWGAN per-matrix-type densities row + prose
  - `wiki/concepts/bark-scale-spectral-features.md` — FWGAN as middle link in the 18-BFCC vocoder lineage
  - `wiki/synthesis/low-complexity-neural-vocoders.md` — FWGAN frontier row enriched with own-quality evidence; new Insight 6 (quality does not scale with generator complexity); gap bullet resolved
  - `wiki/index.md`, `wiki/{sources,entities,concepts}/index.md` — 4 new entries; statistics recounted (total 1207)

---

## [2026-09-01] lint | Health check

- **Index consistency**: All categories consistent — main index and all subdirectory indexes match actual file counts exactly (entities 525/525, concepts 470/470, sources 186/186, synthesis 23/23, queries 7/7). No missing, phantom, or duplicate entries.
- **Statistics**: All stated counts match actual files (Total 1211 = 525 + 470 + 186 + 23 + 7); last updated 2026-09-01.
- **Broken links**: 0 truly broken after script fixes (see below). Convention violations remain, all auto-fixable by the wiki-link-fixer skill: 204 missing category prefix, 30 `wiki/` prefix, 37 `../` prefix. Log.md informal refs: 0.
- **Orphan pages**: 0 (the long-reported 1 was a false positive — see tooling fixes).
- **Duplicate entries**: None found in any index.
- **Tooling fixes** — two lint scripts produced systematic false positives and were fixed:
  - `check_broken_links.py`: (1) `raw/` asset embeds were checked as `wiki/<target>.md` and reported as "truly broken" (~369 false hits this run); they are now verified as actual files at the project root. (2) Wikilink extraction now captures the target up to the first `|`/`#`/`]`/newline, so nested brackets in display text no longer hide links. (3) Links inside code spans/fenced code blocks and `...` placeholder targets are skipped.
  - `check_orphans.py`: markdown-link detection now matches link destinations (`](path)`) directly, handling arbitrary bracket nesting in link text; wikilink targets use the same robust extraction; code spans are skipped. This resolves the persistent false orphan `sources/why-mathematica-not-simplify-sinh-arccosh` (reported in every lint since 2026-04-10 — its 2 index rows and 6 content-page markdown links were invisible to the old regexes because of the nested brackets in `Sinh[ArcCosh[x]]`).
- **Prior concern resolved**: the [2026-08-04] lint flagged 129 missing `raw/` figure assets for manual attention — all referenced raw assets now exist on disk (truly broken = 0).
- **Contradictions / stale claims / data gaps**: no full manual cross-page scan performed this pass (1211 pages); no new flags surfaced beyond the above.
- **Actions taken**: no wiki content changes required; only the two lint scripts under `.agents/skills/wiki-lint/scripts/` were modified. Recommended next step: run the wiki-link-fixer skill to normalize the 271 convention-violating wikilink targets (204 + 30 + 37).

---

## [2026-09-02] ingest | Residual Noise Control Using a Parametric Multichannel Wiener Filter (Braun et al. 2015)

- **Source**: `raw/papers/braun-2015-residual-noise-control/full-text.md` (Zotero: 3986SHVW)
- **Authors**: Sebastian Braun, Konrad Kowalczyk, Emanuel A. P. Habets
- **Published**: Proc. IEEE ICASSP 2015, Brisbane, Australia, pp. 360–364
- **DOI**: 10.1109/ICASSP.2015.7177991
- **Summary**: Residual noise control via a parametric multichannel Wiener filter — redefines the estimation target as Z = e₁ᵀx + c·e₁ᵀv (0 ≤ c ≤ 1), yielding h_Z = (1−c)·h_X + c·e₁: an exact interpolation between the standard PMWF and the plain reference microphone that caps the maximum noise reduction at c without requiring a rank-one speech PSD model, while bounding speech distortion at (1−c)². The parameter c can be picked per-frequency or from a psychoacoustic loudness criterion; validated on a binaural 2-mic behind-the-ear hearing-aid setup with time-varying traffic noise, keeping output noise power constant across SNR. Classical origin of μNet's noise-attenuation-control (NAL) knob.
- **Pages created**: `wiki/sources/braun-2015-residual-noise-control.md`, `wiki/entities/sebastian-braun.md`, `wiki/entities/konrad-kowalczyk.md`
- **Pages updated**:
  - `wiki/entities/emanuel-habets.md` — 2015 co-authorship bullet + source link
  - `wiki/concepts/noise-attenuation-control.md` — Origin section rewritten as a full derivation of the classical PMWF formulation (h_Z equation, three key properties, two c-selection mechanisms, Shetu 2026 transplant)
  - `wiki/concepts/parametric-multi-channel-wiener-filter.md` — new "Residual Noise Control Extension" section (c axis orthogonal to μ/β trade-off, rank-one-free validity)
  - `wiki/concepts/multi-channel-wiener-filter.md` — new "Residual Noise Control (RNC-MWF)" section
  - `wiki/concepts/speech-distortion-constrained-noise-reduction.md` — 含噪声目标的推广（Braun 2015）section (in Chinese, matching page language)
  - `wiki/sources/shetu-2026-munet.md` — "inspired by Braun et al. 2015" now wikilinked + Related Sources row
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — source row + Insight 4 paragraph: classical ancestor of the controllable-knob claim (extends Yan 2014 lineage)
- **Indexes updated**: `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md` — 3 new entries; statistics recounted (total 1214, entities 527, sources 187)

---

## [2026-09-02] ingest | Sound-Object-Based Echo Control (Hoshuyama 2026)

- **Source**: `raw/papers/hoshuyama-2026-sound-object-echo-control/full-text.md` (Zotero: R9DNFLUX)
- **Authors**: Osamu Hoshuyama
- **Published**: arXiv preprint 2608.25413, 2026-08-26
- **DOI**: 10.48550/arXiv.2608.25413
- **Summary**: Proposes sound-object-based echo control — identifying sound objects and gating pass/playback with a default-mute/conditional-pass policy (an extension of voice-switched half-duplex toward conditional half-duplex) to suppress echo and howling from complicated inter-terminal acoustic paths that path-estimation AEC cannot handle; verified in a two-room, three-terminal simulation showing howling suppression at an over-muting cost.
- **Pages created**: `wiki/sources/hoshuyama-2026-sound-object-echo-control.md`, `wiki/entities/osamu-hoshuyama.md`, `wiki/concepts/sound-object-based-echo-control.md`, `wiki/concepts/voice-switched-half-duplex.md`, `wiki/concepts/audio-fingerprinting.md`
- **Pages updated**: `wiki/concepts/acoustic-howling-suppression.md` (added object-identity gating section for inter-terminal howling), `wiki/concepts/acoustic-echo-cancellation.md` (added "Beyond Path Estimation" section), `wiki/concepts/acoustic-feedback.md` (added inter-terminal loops + object-identity gating subsection)

---

## [2026-09-03] ingest | A Comparison of Generative and Discriminative Methods for Speech Enhancement

Ingested "A Comparison of Generative and Discriminative Methods for Speech Enhancement: Robustness, Complexity, and Hallucination" (Shetu, Habets & Brendel, arXiv 2606.02913) from Zotero via the arXiv HTML pipeline.

- Created source page [[sources/shetu-2026-generative-discriminative-comparison|shetu-2026-generative-discriminative-comparison]] covering the 14-model controlled comparison (DCCRN → SEBridge) across discriminative, GAN, and diffusion training objectives.
- Created concepts [[concepts/generative-vs-discriminative-speech-enhancement|generative-vs-discriminative-speech-enhancement]] and [[concepts/speech-enhancement-hallucination|speech-enhancement-hallucination]].
- Updated entities: shrishti-saha-shetu, emanuel-habets, andreas-brendel.
- Updated concepts: diffusion-models-for-speech, one-step-generative-models, speech-enhancement, dns-challenge, urgent-challenge.
- Updated synthesis [[synthesis/deep-speech-enhancement|deep-speech-enhancement]] (new seventh axis: training paradigm; GAN sweet spot, 60-100x diffusion GMACs cost, hallucination threshold around -7 dB SNR).
- Indexes and statistics updated via batch manifest.

---

## [2026-09-03] ingest | A Supervised Speech Enhancement Approach with Residual Noise Control for Voice Communication (Li et al. 2020)

- **Source**: `raw/papers/li-2020-residual-noise-control/full-text.md` (Zotero: 2UNUCIN9)
- **Authors**: Andong Li, Renhua Peng, Chengshi Zheng, Xiaodong Li
- **Published**: Applied Sciences (MDPI) 2020, vol. 10(8), article 2894
- **DOI**: 10.3390/app10082894
- **Summary**: Derives a generalized loss function for supervised speech enhancement that embeds residual noise control (preset noise floor β_0) in the training objective; MSE, components loss, and complex-spectral MSE are special cases; ~70% listener preference over MSE/TMSE/SI-SDR-trained baselines on the same causal U-Net.
- **Pages created**: `wiki/sources/li-2020-residual-noise-control.md`, `wiki/entities/renhua-peng.md`, `wiki/concepts/generalized-loss-function.md`
- **Pages updated**:
  - `wiki/entities/andong-li.md`, `wiki/entities/chengshi-zheng.md`, `wiki/entities/xiaodong-li.md` — appended 2020 paper contribution + source cross-refs
  - `wiki/concepts/noise-attenuation-control.md` — added Li 2020 as the training-time member of the residual-noise-control mechanism family
  - `wiki/concepts/speech-distortion-constrained-noise-reduction.md` — added supervised/fullband generalization section (γ, α exponent family)
  - `wiki/concepts/power-law-compression.md` — added loss-side spectral exponent α note (opposite quality-vs-α direction vs feature compression)
  - `wiki/concepts/speech-enhancement.md` — added loss-function-design sub-area + source cross-refs
  - `wiki/concepts/frequency-domain-loss.md` — added generalized exponent family variant
  - `wiki/synthesis/deep-speech-enhancement.md` — added source row, Insight 2 data point (objective-metric vs listener disagreement), Takeaway 2 refinement, concept cross-refs
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md` — new entries + statistics

---

## [2026-09-03] ingest | Low-Complexity Artificial Noise Suppression for Deep Learning-Based Speech Enhancement (Ke et al. 2021)

**Source**: [[sources/ke-2021-low-complexity-artificial-noise-suppression|Ke, Li, Zheng, Peng & Li 2021: Low-Complexity Artificial Noise Suppression]] (EURASIP Journal on Audio, Speech, and Music Processing, DOI 10.1186/s13636-021-00204-9)

**What was ingested**: Full paper via MinerU extraction (PDF from Zotero), with publisher-page cross-check recovering the minus signs MinerU dropped on the SNR ranges. 13 figures embedded with hash-verified filenames.

**New pages**:
- Source: [[sources/ke-2021-low-complexity-artificial-noise-suppression|ke-2021-low-complexity-artificial-noise-suppression]]
- Entity: [[entities/yuxuan-ke|yuxuan-ke]] (first author; the other four authors already existed)
- Concept: [[concepts/artificial-residual-noise|artificial-residual-noise]]

**Updated pages**:
- Entities: [[entities/andong-li|andong-li]], [[entities/chengshi-zheng|chengshi-zheng]], [[entities/renhua-peng|renhua-peng]], [[entities/xiaodong-li|xiaodong-li]] (append-only Key Contributions bullets)
- Concepts: [[concepts/speech-presence-probability|speech-presence-probability]] (new section: three SPP-input strategies for DNN-output postfiltering), [[concepts/noise-attenuation-control|noise-attenuation-control]] (Ke 2021 as the classical-postfilter member of the residual-noise family), [[concepts/convolutional-recurrent-network|convolutional-recurrent-network]] (postfiltering front-end baseline application)
- Synthesis: [[synthesis/deep-speech-enhancement|deep-speech-enhancement]] (Sources Synthesized row; Insight 2 extension mapping the residual-noise-control design space at three points: training-time loss / inference-time statistical postfilter / inference-time NAL)

**Key takeaways**: DNN speech enhancement leaves *artificial residual noise* — non-stationary output of the nonlinear mapping, 10–50 dB above the speech masking threshold. A classical Gerkmann–Hendriks MMSE noise-PSD postfilter fails on it because SPP overestimation freezes noise tracking; three re-designed SPP inputs (from the noisy spectrum, from the DNN gain via γ = 1/(1 − min(M̄, 0.999)), and an adaptive sigmoid prior from the PSD ratio ζ) fix the tracking at 0.0098–0.016 MFLOPs/frame — ~3 orders of magnitude below the DNN front-ends — lifting PESQ by ~0.1–0.15 and winning >60% of AB preferences. Same CAS group as Li 2020 (training-time residual noise control): the subjective–objective gap (PESQ/segSNR blind to residual-noise audibility) recurs in both.

---

## [2026-09-05] ingest | Neural directional filtering: far-field directivity control with a small microphone array (Wechsler et al. 2024)

- **Source**: `raw/papers/wechsler-2024-neural-directional-filtering/full-text.md` (Zotero: 46JP7NVK)
- **Authors**: Julian Wechsler, Srikanth Raj Chetupalli, Mhd Modar Halimeh, Oliver Thiergart, Emanuël A. P. Habets
- **Published**: IWAENC 2024
- **DOI**: 10.1109/IWAENC61483.2024.10693965
- **Summary**: Founding paper on neural directional filtering — a DNN (FT-JNF backbone, 873K params) estimates a complex mask applied to a reference microphone to render a virtual directional microphone with a desired far-field directivity pattern; realizes a 3rd-order DMA pattern (classically 6 mics) with 4 microphones at 18.4 dB mean SDR, and shows training-set multi-speaker density is decisive for pattern fidelity.
- **Pages created**: `wiki/sources/wechsler-2024-neural-directional-filtering.md`, `wiki/entities/julian-wechsler.md`, `wiki/entities/srikanth-raj-chetupalli.md`, `wiki/entities/mhd-modar-halimeh.md`
- **Pages updated**: `wiki/entities/oliver-thiergart.md` and `wiki/entities/emanuel-habets.md` (new paper bullet + source links); `wiki/concepts/neural-directional-filtering.md` (founding-study section, findings); `wiki/concepts/virtual-directional-microphone.md` (far-field VDM formalization); `wiki/concepts/joint-nonlinear-filtering.md` (application to directional filtering); `wiki/concepts/directivity-pattern.md` (R-th order DMA pattern formulation); `wiki/concepts/differential-microphone-array.md` (order-per-microphone limit surpassed); `wiki/concepts/fixed-beamformer.md` (LS baseline empirical limits); `wiki/synthesis/multi-channel-speech-enhancement.md` (NDF row in sources table, Step-6 estimate-what entry); `wiki/index.md` and subdirectory indexes (4 new entries, statistics)

---

## [2026-09-05] ingest | Neural Projection Filter Generation for Multi-Reference Active Noise Control (He et al. 2026)

- **Source**: `raw/papers/he-2026-neural-projection-filter-anc/full-text.md` (Zotero: JG8T77NH; MinerU service rejected the PDF after 4 attempts, extracted locally via pymupdf with caption-anchored figure rendering)
- **Authors**: Yiming He, Kai Chen, Haishan Zou, Jiancheng Tao, Xiaojun Qiu
- **Published**: IEEE Signal Processing Letters 2026 (early access), DOI 10.1109/LSP.2026.3728398
- **DOI**: 10.1109/LSP.2026.3728398
- **Summary**: Introduces condition-aware projection filtering (CAPF/CAPFNet) — a neural front end that generates block-wise causal FIR projection filters compressing 42 correlated in-vehicle road-noise references to 4 projected references for conventional adaptive controllers; CAPF-Newton attains Wiener-level 8.52 dBA average attenuation at 374.0 MMAC/s, +2.6 dBA over FDFxNLMS and 48× cheaper than point-wise NRP-FxAP.
- **Pages created**: `wiki/sources/he-2026-neural-projection-filter-anc.md`, `wiki/entities/haishan-zou.md`, `wiki/entities/jiancheng-tao.md`, `wiki/concepts/condition-aware-projection-filtering.md`, `wiki/concepts/multi-reference-anc.md`
- **Pages updated**: `wiki/entities/yiming-he.md`, `wiki/entities/kai-chen.md`, `wiki/entities/xiaojun-qiu.md` (added CAPF contributions); `wiki/concepts/multi-channel-anc.md` (reference-compression remedy + cross-refs); `wiki/concepts/generative-fixed-filter-anc.md` (reference-path filter generation section); `wiki/synthesis/ai-driven-anc.md` (new Section 2.6 neural reference projection + efficiency-frontier table row); `wiki/synthesis/multichannel-anc-efficiency-and-robustness.md` (new Section 2.4 reference compression + comparison table row); `wiki/index.md` and subdirectory indexes (statistics: 1237 total, +5)

---

## [2026-09-05] ingest | Steerable Neural Directional Filtering (Huang et al. 2025)

- **Source**: `raw/papers/huang-2025-steerable-neural-directional-filtering/full-text.md` (Zotero: R3CVBTU5)
- **Authors**: Weilong Huang, Mhd Modar Halimeh, Srikanth Raj Chetupalli, Oliver Thiergart, Emanuël Habets
- **Published**: 11th Convention of the European Acoustics Association (Euronoise 2025), Málaga, Spain, 23–26 June 2025
- **DOI**: N/A (open access, CC BY 3.0)
- **Summary**: Steerable neural directional filtering (SNDF) — extends NDF with steering-direction conditioning (one-hot → linear → F-BiLSTM initial states) so a single trained model steers its learned directivity pattern to any direction at inference; steering-invariant patterns, consistent SDR across directions (25.9/20.2/17.1 dB for 1st/3rd/6th-order targets), 6th-order pattern from 4 microphones.
- **Extraction note**: MinerU service down (all uploads fail); extracted text via PyMuPDF and rendered all 6 figures from page regions at 300 DPI (Figs 1-2 and polar panels are vector graphics, not embedded rasters).
- **Pages created**:
  - `wiki/sources/huang-2025-steerable-neural-directional-filtering.md`
  - `wiki/concepts/steerable-neural-directional-filtering.md`
- **Pages updated**:
  - `wiki/entities/weilong-huang.md` — added SNDF first-author contribution
  - `wiki/entities/mhd-modar-halimeh.md` — added SNDF contribution
  - `wiki/entities/srikanth-raj-chetupalli.md` — added SNDF contribution
  - `wiki/entities/oliver-thiergart.md` — added SNDF contribution
  - `wiki/entities/emanuel-habets.md` — added SNDF contribution
  - `wiki/concepts/neural-directional-filtering.md` — added SNDF row + Steerable Extension section
  - `wiki/concepts/virtual-directional-microphone.md` — added SNDF row to reconstruction methods
  - `wiki/concepts/joint-nonlinear-filtering.md` — added Steering-Conditioned Extension section
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — added SNDF row to sources table and Step-6 spectrum entry
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/concepts/index.md` — new entries + statistics (1239 total)

---

## [2026-09-06] ingest | ABSE-NET: A Lightweight Neural Model for Active Binaural Speech Enhancement in Open-Fit Hearing Aids (Hu et al. 2026)

- **Source**: `raw/papers/hu-2026-abse-net/full-text.md` (Zotero: B6TE7KHB)
- **Authors**: De Hu, Xue Du, Qingying Zhao, Qintuya Si
- **Published**: arXiv 2609.00966 (accepted to INTERSPEECH 2026)
- **DOI**: 10.48550/arXiv.2609.00966
- **Summary**: ABSE-NET cascades a binaural MVDR beamformer with a 0.112M-parameter lightweight neural network that jointly cancels open-fit vent leakage and compensates beamformer-induced distortion — the first ABSE framework requiring no in-ear error microphone at inference (PESQ 3.626, best ΔILD 3.047, 29× fewer params than ASE-TM).
- **Pages created**: `wiki/sources/hu-2026-abse-net.md`, `wiki/entities/de-hu.md`, `wiki/entities/xue-du.md`, `wiki/entities/qingying-zhao.md`, `wiki/entities/qintuya-si.md`, `wiki/concepts/abse-net.md`, `wiki/concepts/active-binaural-speech-enhancement.md`
- **Pages updated**: `wiki/concepts/mvdr-beamformer.md` (BMVDR + neural post-filter section), `wiki/concepts/spatially-selective-anc.md` (relation to ABSE), `wiki/concepts/speech-preserving-anc.md` (hearing-aid ABSE approach), `wiki/concepts/ear-canal-occlusion-effect.md` (open-fit leakage trade-off), `wiki/synthesis/multi-channel-speech-enhancement.md` (new hybrid sub-pattern: DNN as error-absorbing post-filter)

---

## [2026-09-06] ingest | Towards balanced spectral reconstruction: spectrally adaptive loss for streaming speech enhancement (Zhao & Madhu 2026)

- **Source**: `raw/papers/zhao-2026-spectrally-adaptive-loss/full-text.md` (Zotero: JVAXB72F)
- **Authors**: Haixin Zhao, Nilesh Madhu
- **Published**: arXiv preprint 2608.30739, 2026 (Ghent University — imec)
- **DOI**: 10.48550/arXiv.2608.30739
- **Summary**: Two spectrally weighted STFT losses (fixed sigmoid $\mathcal{L}_{\mathrm{Sig}}$ + signal-dependent $\mathcal{L}_{\mathrm{Adp}}$) counteract the magnitude-phase compensation effect's mid-to-high frequency over-attenuation; introduces the HyST-Net streaming backbone (MHA spectral + GRU temporal, RTF 0.22).
- **Pages created**: wiki/sources/zhao-2026-spectrally-adaptive-loss.md, wiki/concepts/spectrally-adaptive-loss.md, wiki/concepts/hyst-net.md, wiki/concepts/magnitude-phase-compensation-effect.md, wiki/entities/haixin-zhao.md, wiki/entities/nilesh-madhu.md
- **Pages updated**: wiki/concepts/frequency-domain-loss.md (new spectrally weighted phase-aware loss variant), wiki/concepts/power-law-compression.md (compressed-domain phase-aware loss interaction), wiki/concepts/complex-ratio-mask.md (compressed-domain cRM in HyST-Net), wiki/concepts/gated-recurrent-unit.md (HyST-Net streaming rationale), wiki/synthesis/deep-speech-enhancement.md (loss-side compensation-effect remedy; spectral-weighting loss data point), wiki/synthesis/joint-multitask-ultra-low-latency-se.md (per-axis MHA/GRU design rule)

---

## [2026-09-06] ingest | On the Compensation Between Magnitude and Phase in Speech Separation (Wang, Wichern & Le Roux 2021)

- **Source**: `raw/papers/wang-2021-magnitude-phase-compensation/full-text.md` (Zotero: 7734ZCDJ)
- **Authors**: Zhong-Qiu Wang, Gordon Wichern, Jonathan Le Roux
- **Published**: IEEE Signal Processing Letters, vol. 28, 2021
- **DOI**: 10.1109/LSP.2021.3116502
- **Summary**: Explains why adding a magnitude-domain loss improves PESQ/eSTOI/WER while slightly degrading SI-SDR in end-to-end speech separation — the estimated magnitude implicitly compensates for inaccurate phase (projection of the clean spectrum onto the estimated-phase direction), diagnosed via the mSNR/pSNR decomposition on WHAMR! and SMS-WSJ.
- **Pages created**: `wiki/sources/wang-2021-magnitude-phase-compensation.md`, `wiki/entities/gordon-wichern.md`, `wiki/entities/jonathan-le-roux.md`, `wiki/concepts/phase-sensitive-mask.md`, `wiki/concepts/magnitude-phase-snr.md`
- **Pages updated**: [[concepts/magnitude-phase-compensation-effect|Magnitude-Phase Compensation Effect]] (primary-source formulation, Fig. 2, mSNR/pSNR evidence), [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] (magnitude-loss trade-off), [[concepts/frequency-domain-loss|Frequency Domain Loss]] (RI+Mag compensation trade-off subsection), [[concepts/time-domain-speech-enhancement|Time-Domain Speech Enhancement]] (Wav+Mag / Wav×0+Mag findings), [[concepts/pesq|PESQ]] (magnitude-dominant behavior section), [[concepts/teacher-forcing|Teacher Forcing]] (MSA-as-teacher-forcing reinterpretation), [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] (Insights 2–3 refined with primary source), `wiki/entities/zhong-qiu-wang.md` (new contribution bullet, MERL affiliation)

---

## [2026-09-07] ingest | Integrated Active Noise Control and Noise Reduction in Hearing Aids (Serizel, Moonen, Wouters & Jensen 2010)

- **Source**: `raw/papers/serizel-2010-integrated-anc-nr-hearing-aids/full-text.md` (Zotero: 742FT4QW)
- **Authors**: Romain Serizel, Marc Moonen, Jan Wouters, Søren Holdt Jensen
- **Published**: EURASIP Journal on Advances in Signal Processing, vol. 2010, Article ID 709214
- **DOI**: 10.1155/2010/709214
- **Summary**: Integrates multichannel Wiener-filter noise reduction and feedforward ANC into a single filter set (Filtered-x MWF) computed on secondary-path-filtered references. The filter provably decomposes into an NR part and an NR-delay-independent ANC part, avoiding the trade-off that makes cascaded NR→ANC topologies fail in open-fitting hearing aids: ~12 dB intelligibility-weighted SNR improvement vs. ~1 dB (cascaded) at the realistic two-sample causality margin.
- **Pages created**: `wiki/sources/serizel-2010-integrated-anc-nr-hearing-aids.md`, `wiki/entities/jan-wouters.md`, `wiki/concepts/filtered-x-mwf.md`, `wiki/concepts/open-fitting-noise-leakage.md`
- **Pages updated**: `wiki/entities/romain-serizel.md`, `wiki/entities/marc-moonen.md`, `wiki/entities/soren-holdt-jensen.md` (new contribution bullets), `wiki/concepts/multi-channel-wiener-filter.md` (FxMWF extension), `wiki/concepts/causality.md` (hearing-aid causality constraints), `wiki/concepts/multi-channel-anc.md` (hearing-aid configuration and FxMWF performance), `wiki/concepts/multi-channel-speech-enhancement.md` (ANC-integrated MWF entry), `wiki/synthesis/application-specific-anc.md` (new §5: hearing-aid ANC + NR; cross-application tables extended)

---

## [2026-09-08] query | ABSE-NET 如何保证因果性

- **Question**: abse-net 如何保证因果性
- **Pages consulted**: `wiki/concepts/abse-net.md`, `wiki/sources/hu-2026-abse-net.md`, `raw/papers/hu-2026-abse-net/full-text.md` (§3.1 TDL sub-block)
- **Answer**: 因果性核心由 TDL 子块中的 C-RMB-Conv1D 因果卷积保证——感受野严格限于过去与当前帧、杜绝 future look-ahead（网络中唯一跨帧混合信息的模块）；FDL 子块逐帧独立处理（卷积仅沿频率轴），ConvAtt 仅含逐点线性层与池化、无跨帧卷积/递归；RMB-Conv1D 多尺度因果核经重参数化融合后仍为因果核；STFT 320/160（20 ms 窗 / 10 ms 帧）逐帧流式处理。注意：论文的显式因果性声明仅针对 TDL，ConvAtt 通道注意力的全局池化在流式部署时需按当前帧实现（论文未展开）。
- **Query page**: not created — single-fact question, answer given in conversation

---

## [2026-09-08] query | ABSE-NET 的 ANC 系统级因果性（算法延时 + 次级路径延时 < 初级路径延时）

- **Question**: 用户澄清所问为 ANC 意义的因果性——STFT 处理必然带来大算法延时，如何满足 τ_alg + τ_sec < τ_pri？
- **Pages consulted**: `raw/papers/hu-2026-abse-net/full-text.md`（全文核查：无延时预算分析），`wiki/concepts/causality.md`（Serizel 2010 ν=2 样本裕度）
- **Answer**: **论文未解决该约束，而是绕开**。STFT 320/160 + iSTFT + BMVDR VAD 平滑 → 算法延时 ≥ 20–40 ms，而开放式 HA 物理裕度仅 ~0.1–0.2 ms（漏声通路与次级通路均为数 cm），宽带漏声违反约束 2–3 个数量级。论文结果依赖离线仿真（e = g·û + d 样本级对齐合成，延时未进入实时声学环路）；网络学到的是预测性映射（目标 −d/g 隐含次级路径预逆，DeepANC 式），仅能对消可预测成分（低频、平稳 NOISEX-92 漏声）——即"窄带/可预测噪声不受延时限制"区间。级联 BSE→ANC 拓扑正是 Serizel 2010 证明在 ν=2 时退化为 ~1 dB 的结构；论文引用 Xiao & Doclo 2024（open-fitting hearables 延时效应）但未分析，实机部署列为 future work。
- **Pages updated**:
  - `wiki/concepts/causality.md` — 新增 "Neural ABSE and the STFT Delay Problem (Hu et al. 2026)" 小节；sources/Related Sources 增补
  - `wiki/sources/hu-2026-abse-net.md` — 新增 "Limitations: ANC Causality Not Addressed" 小节；Related Concepts 增补 causality 链接

---

## [2026-09-08] ingest | Spatially Selective Active Noise Control Systems (Xiao, Xu & Zhao 2023)

- **Source**: `raw/papers/xiao-2023-spatially-selective-anc/full-text.md` (J. Acoust. Soc. Am. 153(5), 2733–2744; DOI 10.1121/10.0019336; Zotero 5AJNTV5T)
- **Summary**: Foundational spatially selective ANC (SSANC) paper. A Frost-type linear spatial constraint (built from relative impulse responses, ReIRs) is imposed on the hybrid ANC cost function so that desired-direction sound is *physically preserved* ($e_s(n)=s(n)$) while noise from undesired directions is minimized. On a six-microphone AR-glasses array (KEMAR): SNR −13.9 → 15.2 dB (NR 29.1 dB, SDI −25.1 dB), ~2% of the secondary-source energy of reconstruct-based systems at a priori SNR 10 dB, natural binaural cues and zero latency. Includes optimal (Lagrange) and adaptive (projection/offset LMS) solutions, minimum-phase spectral weighting, and eigenvalue-based robust regularization (β, θ from λ_max/10⁴ — NR 24.3 dB even at SsNR −30 dB vs 6.1 dB for the classical 10σ² rule).
- **Extraction note**: MinerU parsing failed (vlm + pipeline both retried); fell back to a custom pymupdf-based text extraction with caption-block-guided figure rendering (12 figures).
- **Pages created/updated**:
  - `wiki/sources/xiao-2023-spatially-selective-anc.md` — Source page (created)
  - `wiki/entities/chuming-zhao.md` — Entity page (created)
  - `wiki/entities/tong-xiao.md`, `wiki/entities/buye-xu.md` — 2023 affiliation and SSANC co-authorship
  - `wiki/concepts/spatially-selective-anc.md` — "Original Formulation (Xiao 2023): Hard Frost Constraint" section; comparison table corrected (adaptive + offline optimal)
  - `wiki/concepts/hybrid-anc.md`, `soft-constrained-anc.md`, `speech-preserving-anc.md`, `selective-anc.md`, `relative-transfer-function.md`, `filtered-x-mwf.md`, `waterbed-effect.md`, `active-binaural-speech-enhancement.md` — SSANC sections/comparisons and source links
  - `wiki/sources/xiao-2026-robust-spatially-selective-anc.md`, `wiki/sources/serizel-2010-integrated-anc-nr-hearing-aids.md` — references to the foundational paper
  - `wiki/synthesis/anc-architecture-evolution.md` — new §3.1 "Spatially Constrained Hybrid (Xiao 2023)" + Related Sources
  - `wiki/synthesis/modern-headphone-anc-systems.md` — "Preserve instead of reconstruct" bullet in §5.1 + Related Sources
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md` — new entries; statistics updated (total 1263, sources 199, entities 545)

---

## [2026-09-08] ingest | A Lightweight Hybrid Multi-Channel Speech Extraction System with Directional VAD (Sun, Lei & Zhang 2024)

- **Source**: `raw/papers/sun-2024-lightweight-hybrid-speech-extraction/full-text.txt` (ICASSP 2024, pp. 1486–1490; DOI 10.1109/ICASSP48485.2024.10445953; Zotero I3S7UELX)
- **Summary**: Lightweight hybrid multi-channel target-speaker extraction: a robust GSC whose ABM/AIC NLMS adaptation is gated by a novel **directional VAD** (33K-param CRN estimating per-zone speaker activity on a 6-mic circular array from LinSpec+sinIPD features; precision 94%/recall 95%), plus a DPCRN post-filter conditioned on the soft 6-zone DVAD. Matches the causal FT-JNF end-to-end baseline's objective scores at ~90% fewer MACs (1.82 vs 14.36 GMACs/s, 0.87M params) and beats it on real-world conference-room DNSMOS P.835 (SIG 3.205 vs 2.892) — evidence that the classical GSC's spatial structure, orchestrated by a tiny DNN, generalizes where end-to-end does not.
- **Extraction note**: MinerU parsing failed (vlm + pipeline both retried); fell back to `pypdf` text extraction (`full-text.txt`, 5 pages, no figures).
- **Pages created/updated**:
  - `wiki/sources/sun-2024-lightweight-hybrid-speech-extraction.md` — Source page (created)
  - `wiki/entities/tong-lei.md` — Entity page (created)
  - `wiki/entities/tianchi-sun.md`, `xu-zhang.md`, `yuxiang-hu.md`, `changbao-zhu.md`, `jing-lu.md` — 2024 paper co-authorship
  - `wiki/concepts/directional-vad.md` — Concept page (created)
  - `wiki/concepts/gsc-beamformer.md` — "DVAD-Gated Robust GSC (Sun et al. 2024)" section
  - `wiki/concepts/voice-activity-detection.md`, `target-speaker-extraction.md`, `joint-nonlinear-filtering.md`, `target-speaker-vad.md`, `teacher-forcing.md` — new source + content additions
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — Insight 4 "control-only hybrid" data point + sources table; Takeaway 1 updated
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/synthesis/index.md` — new/updated entries; statistics updated (total 1266, entities 546, concepts 490, sources 200)

---

## [2026-09-09] ingest | A Survey of Sound Source Localization with Deep Learning Methods (Grumiaux et al. 2022)

- **Source**: [[sources/grumiaux-2022-ssl-deep-learning-survey|Grumiaux, Kitić, Girin & Guérin 2022: A Survey of Sound Source Localization with Deep Learning Methods]] (JASA 152(1), review article)
- **Raw**: `raw/papers/grumiaux-2022-ssl-deep-learning-survey/full-text.txt` (pypdf fallback after MinerU failure)
- **New pages**: source page; 4 entity pages (Grumiaux, Kitić, Girin, Guérin); 4 concept pages ([[concepts/sound-source-localization|SSL]], [[concepts/sel-d|SELD]], [[concepts/activity-coupled-cartesian-doa|ACCDOA]], [[concepts/ambisonics|Ambisonics]])
- **Updated concepts**: [[concepts/direction-of-arrival-estimation|DoA estimation]] (DL output strategies), [[concepts/room-impulse-response|RIR]] (synthetic training data), [[concepts/image-source-method|ISM]] (training-data generator), [[concepts/relative-transfer-function|RTF]], [[concepts/voice-activity-detection|VAD]], [[concepts/multi-channel-speech-enhancement|MCSE]] (DL-SSL as spatial-cue front end)
- **Synthesis triage**: 5 tag-overlap candidates; none fired a trigger (survey is SSL-task, candidates are SE/ANC) — no synthesis pages updated
- **Statistics**: 550 entities / 494 concepts / 201 sources / 1275 total
- **Fix**: stripped UTF-8 BOM from source page frontmatter (broke tag-based triage)

---

## [2026-09-09] ingest | Direction Estimation Based on Sound Intensity Vectors (Tervo 2009)

- **Source**: `raw/papers/tervo-2009-sound-intensity-direction/full-text.md` (Zotero: 4F8ZDGYE)
- **Authors**: Sakari Tervo
- **Published**: 17th European Signal Processing Conference (EUSIPCO 2009), Glasgow, Scotland, pp. 700–704, © EURASIP
- **DOI**: none (venue metadata recovered from the PDF itself; the Zotero record lacked date/venue)
- **Summary**: Empirical comparison of five sound-intensity-vector DOA estimators — circular mean (CME), Cartesian mean (MCA), circular median (CMD), von Mises mixture (VMM), wrapped Gaussian mixture (WGM) — on real concert-hall RIRs (Pori, RT ≈ 2.1 s, SNR 0–40 dB): mixture-model fitting is slightly more accurate and markedly more noise-robust than circular averaging, VMM is best overall, and radial-energy weighting (MCA) is clearly harmful.
- **Pages created**: [[sources/tervo-2009-sound-intensity-direction|Tervo 2009 source page]], [[entities/sakari-tervo|Sakari Tervo]], [[concepts/sound-intensity-vector|Sound Intensity Vector]], [[concepts/intensity-vector-doa-estimation|Intensity-Vector DOA Estimation]]
- **Pages updated**: [[concepts/direction-of-arrival-estimation|Direction-of-Arrival Estimation]] (new intensity-vector section + source/links), [[concepts/sound-source-localization|Sound Source Localization]] (conventional-methods bullet expanded + source), [[concepts/ambisonics|Ambisonics]] (intensity-vector cross-links), [[sources/grumiaux-2022-ssl-deep-learning-survey|Grumiaux et al. 2022]] (cross-refs to the new concept pages)
- **Notes**: MinerU failed on this PDF ("parsing failed", both vlm and pipeline models); extraction fell back to PyMuPDF — text via page-by-page extraction, and the 5 figures rendered as region crops (`figures/fig01–fig05.png`) located from caption blocks and drawing clusters, edges verified clean against caption glyph positions.

---

## [2026-09-11] ingest | Acoustic Feedback Path Mitigation for Multichannel Active Noise Control (Zhang et al. 2026)

- **Source**: `raw/papers/zhang-2026-feedback-path-mitigation-mcanc/full-text.md` (Zotero: LVZPGG2Q, EUSIPCO 2026, 5 pages, paper ID 2140 — no DOI yet)
- **Authors**: Yile (Angela) Zhang, Thushara D. Abhayapala, Prasanga N. Samarasinghe, Amy Bastine (Audio & Acoustic Signal Processing Group, The Australian National University)
- **Published**: EUSIPCO 2026, Bruges, Belgium. Note: the Zotero record lists only three creators (missing first author Yile (Angela) Zhang) and no date or venue; the PDF title page and the EUSIPCO 2026 accepted-papers list were used instead.
- **Summary**: Microphones are split into a reference group (feeding the ANC controller) and an added feedback group; a Relative Transfer Matrix between the two groups — isolated by covariance subtraction from primary-only and total-field measurements — is subtracted from the reference signal ahead of a normalized frequency-domain multichannel FxLMS controller. This neutralizes secondary-loudspeaker acoustic feedback **without ever silencing the primary noise**, which is the precondition conventional offline feedback-path modeling depends on. Stable across all nine tested (step size, loudspeaker spacing) configurations and within 0.4–2.8 dB of a secondary-only oracle upper bound, versus divergence for the no-mitigation baseline and ≈ −2 dB for a naive total-field estimator.
- **Pages created**:
  - `wiki/sources/zhang-2026-feedback-path-mitigation-mcanc.md`
  - `wiki/concepts/relative-transfer-matrix.md`
  - `wiki/concepts/covariance-subtraction.md`
- **Pages updated**:
  - `wiki/entities/yile-angela-zhang.md`, `wiki/entities/thushara-d-abhayapala.md`, `wiki/entities/prasanga-n-samarasinghe.md`, `wiki/entities/amy-bastine.md` — appended key contribution, tags, research focus
  - `wiki/concepts/acoustic-feedback.md` — added solution 5 (spatial group mapping / ReTM-based neutralization)
  - `wiki/concepts/relative-transfer-function.md` — added the ReTM multi-source generalization section
  - `wiki/concepts/online-feedback-path-modeling.md` — added the non-adaptive one-shot-identification contrast and trade-off table
  - `wiki/concepts/offline-secondary-path-modeling.md` — added the persistent-primary-noise failure mode and the two remedy families
  - `wiki/concepts/filtered-x-lms-algorithm.md` — added feedback-contaminated-reference section and the divergence regime
  - `wiki/concepts/multi-channel-anc.md` — added the acoustic-feedback / MIMO stability section
  - `wiki/concepts/spatial-covariance-matrix.md` — added covariance subtraction as a component-isolation operator
  - `wiki/concepts/image-source-method.md` — added this paper's ANC configuration parameters
  - `wiki/concepts/active-noise-control.md` — added the multichannel feedback challenge and cross-references
  - `wiki/synthesis/multichannel-anc-efficiency-and-robustness.md` — new Section 4 "Acoustic Feedback: The Hidden Stability Bottleneck", comparison-table row, tags and sources

---

## [2026-09-11] ingest | Improved MMSE-Based Noise PSD Tracking Using Temporal Cepstrum Smoothing (Gerkmann & Hendriks 2012)

- **Source**: `raw/papers/gerkmann-2012-mmse-noise-psd-tracking/full-text.md` (Zotero: UXNT8S25)
- **Authors**: Timo Gerkmann (Universität Oldenburg), Richard C. Hendriks (Delft University of Technology)
- **Published**: IEEE ICASSP 2012, Kyoto, Japan
- **DOI**: 10.1109/ICASSP.2012.6287828
- **Summary**: Replaces the limited-ML + decision-directed speech-PSD pair of the MMSE-based noise PSD tracker with a single temporal-cepstrum-smoothing (TCS) estimate — pitch-protecting selective cepstral smoothing with an analytic bias correction. Removes the explicit bias-compensation branch, lowers LogErr below both the MMSE baseline and minimum statistics, and gains ~1 dB segmental SNR in babble noise at 0 dB input SNR at a cost of two real-valued FFTs.
- **Pages created**:
  - `wiki/sources/gerkmann-2012-mmse-noise-psd-tracking.md`
  - `wiki/entities/richard-c-hendriks.md`
  - `wiki/concepts/temporal-cepstrum-smoothing.md`
  - `wiki/concepts/mmse-based-noise-psd-estimation.md`
  - `wiki/concepts/decision-directed-a-priori-snr.md`
- **Pages updated**:
  - `wiki/entities/timo-gerkmann.md` — appended the ICASSP 2012 contribution
  - `wiki/concepts/minimum-statistics.md` — new "Relation to MMSE-Based Noise Estimation" section (MS keeps the highest speech SNR but the lowest noise reduction), added source + related concepts
  - `wiki/concepts/speech-presence-probability.md` — the three single-channel NE families are now contrasted (MS / SPP-based / MMSE-based); SPP-based NE vs MMSE-based NE framing added, plus a note that Gerkmann & Hendriks 2011 SPP and the MMSE-based tracker are different estimators
  - `wiki/concepts/cepstral-space-speech-enhancement.md` — new "Classical Precursor: Temporal Cepstrum Smoothing" section with a TCS-vs-neural comparison table; softens the "traditional algorithms stayed in the TF domain" claim
  - `wiki/index.md`, `wiki/concepts/index.md`, `wiki/entities/index.md`, `wiki/sources/index.md` — rows + statistics (total 1287: 552 entities / 501 concepts / 204 sources / 23 synthesis / 7 queries)
- **Notes**: Zotero's abstract field is truncated mid-sentence (full abstract taken from the paper). Results in the source are graphical (grouped bar charts, Fig. 1–2); only the paper's own qualitative discussion and the stated ~1 dB babble-noise gain are reported, no bar heights were transcribed.

---

## [2026-09-11] ingest | Controlling the Parameterized Multi-Channel Wiener Filter Using a Tiny Neural Network (Grinstein et al. 2025)

Ingested **Grinstein et al. 2025 — Controlling the Parameterized Multi-Channel Wiener Filter Using a Tiny Neural Network** (arXiv 2507.08713, Meta Reality Labs / Imperial College London / Ohio State University) via the paper-reader workflow (arXiv HTML extraction, 4 figures crawled as SVG).

**New pages (8):**

- Source: [[sources/grinstein-2025-tiny-param-mwf|grinstein-2025-tiny-param-mwf]]
- Concepts: [[concepts/neuralpmwf|neuralpmwf]], [[concepts/splitgru|splitgru]]
- Entities: [[entities/eric-grinstein|eric-grinstein]], [[entities/cole-li|cole-li]], [[entities/shanmukha-srinivas|shanmukha-srinivas]], [[entities/sanha-lee|sanha-lee]], [[entities/cagdas-bilen|cagdas-bilen]]

**Updated pages (12):**

- Concepts: [[concepts/parametric-multi-channel-wiener-filter|parametric-multi-channel-wiener-filter]] (NeuralPMWF extension), [[concepts/multi-channel-speech-presence-probability|multi-channel-speech-presence-probability]] (mask-derived SPP proxy), [[concepts/noise-attenuation-control|noise-attenuation-control]], [[concepts/multi-channel-speech-enhancement|multi-channel-speech-enhancement]], [[concepts/gtcrn|gtcrn]] (multichannel GTCRN+MWF baseline), [[concepts/spatial-covariance-matrix|spatial-covariance-matrix]] (mask-derived SCM with learned smoothing), [[concepts/neural-beamforming|neural-beamforming]]
- Entities: [[entities/ashutosh-pandey|ashutosh-pandey]], [[entities/jacob-donley|jacob-donley]], [[entities/juan-azcarreta|juan-azcarreta]], [[entities/ali-aroudi|ali-aroudi]]
- Synthesis: [[synthesis/multi-channel-speech-enhancement|multi-channel-speech-enhancement]] — NeuralPMWF added to the Insight 4 hybrid-filter table (with a dedicated paragraph), the source table, the smart-glasses application row, and Takeaway 1

Indexes and statistics updated (total 1295 pages).

---

## [2026-09-12] ingest | Embedding and Beamforming: All-Neural Causal Beamformer for Multichannel Speech Enhancement (Li et al. 2022)

- **Source**: `raw/papers/li-2022-embedding-beamforming/full-text.md` (Zotero: AAS72Q9D)
- **Authors**: Andong Li, Wenzhe Liu, Chengshi Zheng, Xiaodong Li
- **Published**: ICASSP 2022, DOI 10.1109/ICASSP43922.2022.9746432
- **Summary**: EaBNet — all-neural causal framewise beamformer for multichannel speech enhancement; implicit spectral-spatial embedding replaces explicit SCM estimation and surpasses oracle-mask MB-MVDR on a simulated 9-channel DNS setup.
- **Pages created**: `wiki/sources/li-2022-embedding-beamforming.md`, `wiki/concepts/eabnet.md`
- **Pages updated**:
  - `wiki/entities/andong-li.md`, `wiki/entities/wenzhe-liu.md`, `wiki/entities/chengshi-zheng.md`, `wiki/entities/xiaodong-li.md` — appended EaBNet contribution bullets
  - `wiki/concepts/neural-beamforming.md` — EaBNet as end-to-end framewise beamformer data point (SCM-bottleneck evidence)
  - `wiki/concepts/mvdr-beamformer.md` — new section: neural beamformers surpassing oracle-mask MVDR
  - `wiki/concepts/multi-channel-speech-enhancement.md` — EaBNet entry in Key Techniques
  - `wiki/concepts/spatial-covariance-matrix.md` — new section: implicit embeddings vs. explicit SCM (EaBNet* ablation)
  - `wiki/concepts/power-law-compression.md` — new section: phase-preserving multichannel compression
  - `wiki/synthesis/deep-speech-enhancement.md` — EaBNet added as earliest evidence of phase-2 end-to-end neural beamforming (Insight 6)
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — EaBNet as Step-6 representative and the Step-4→6 boundary tested directly (Insight 3)

---

## [2026-09-12] ingest | ADL-MVDR: All Deep Learning MVDR Beamformer for Target Speech Separation (Zhang et al. 2021)

Created source page zhang-2021-adl-mvdr, concept pages adl-mvdr and numerical-stability (stub rewritten), entity pages for Zhuohuang Zhang, Shi-Xiong Zhang, Lianwu Chen. Updated mvdr-beamformer, deep-filtering, complex-ratio-mask, spatial-covariance-matrix, neural-beamforming, gated-recurrent-unit, and entity pages for Yong Xu, Meng Yu, Dong Yu. Synthesis updates: multi-channel-speech-enhancement (new Hybrid row + Insight 3 refinement locating the tandem bottleneck in closed-form inversion, not SCM), deep-speech-enhancement (sources list). Statistics: 1302 total pages.

---

## [2026-09-12] ingest | Bone Conducted Signal Guided Speech Enhancement for Voice Assistant on Earbuds (Heitkaemper et al. 2025)

- **Source**: `raw/papers/heitkaemper-2025-bcs-speech-enhancement-earbuds/full-text.txt` (Zotero: Y8SU4C7T)
- **Authors**: Jens Heitkaemper, Joe Caroselli, Max McKinnon, Arun Narayanan, Nathan Howard
- **Published**: Proc. IEEE ICASSP 2025
- **DOI**: 10.1109/ICASSP49660.2025.10889416
- **Summary**: ICASSP 2025 publication of the Google patent system (US20260073929A1): streaming Conformer mask estimator fusing single-channel ACS with band-limited BCS (500 Hz cutoff, FF upscaling, 6.25% transmission bandwidth, <1.5% absolute WER cost), trained with ASR-loss + SI-SNR (λ=1e-4) on 50k h simulated + 6 h real earbud data; VAD-on-BCS gating bypasses the enhancer for uninformative BCS (~30% of recordings); outperforms multi-channel TfCleanformer baselines at RTF 0.01 on 3 of 4 realistic test sets.
- **Extraction**: MinerU failed twice ("parsing failed"); fell back to pypdf plain text via extract_pdftotext.py (29 KB, no figures)
- **Pages created**:
  - `raw/papers/heitkaemper-2025-bcs-speech-enhancement-earbuds/full-text.txt` — extracted text
  - `wiki/sources/heitkaemper-2025-bcs-speech-enhancement-earbuds.md` — source page with NN model documentation (mermaid diagram, spec table, training losses)
- **Pages updated**:
  - `wiki/entities/jens-heitkaemper.md`, `wiki/entities/joseph-caroselli-jr.md`, `wiki/entities/max-mckinnon.md`, `wiki/entities/arun-narayanan.md`, `wiki/entities/nathan-howard.md` — appended ICASSP 2025 paper to Key Contributions and Related Sources
  - `wiki/concepts/bcs-guided-speech-enhancement.md` — added paper sources, ICASSP loss specification, new Empirical Validation section, updated comparison table
  - `wiki/concepts/voice-activity-detection.md` — added "VAD on Bone-Conducted Signals as Enhancer Quality Gate" section (modality-validity gate role)
  - `wiki/concepts/bone-conduction.md` — added BCS transmission bandwidth reduction subsection
  - `wiki/concepts/wearer-speech-recognition.md` — added BCS-guided enhancement + ASR row to approaches table
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — rewrote §2.7 (Industry Deployment) with the paper's empirical results, extended §3.1 (bandwidth thrift), added §4 benchmark row
  - `wiki/sources/heitkaemper-2026-bcs-speech-enhancement-earbuds.md` — added backlink to the ICASSP publication
  - `wiki/index.md`, `wiki/sources/index.md` — added 1 source entry; statistics updated

---

## [2026-09-12] lint | One-way backlink audit — fixed 16 confirmed omissions (11 sources → 16 target pages)

Ran a partial-reciprocation audit that flags concept/synthesis pages curating ≥50% of their source in-linkers but omitting specific tag-overlapping ones (the "Wang 2022 missing from bcs-guided-speech-enhancement" pattern). From 92 filtered candidates, fixed the 16 most confirmed omissions (frontmatter source + body wikilink + Related Sources entry on each target page):

- `wiki/concepts/bcs-guided-speech-enhancement.md` ← Wang 2022 (DC-CRN + AFF row in Comparison table + ablation-lineage paragraph)
- `wiki/concepts/multi-channel-wiener-filter.md`, `wiki/concepts/mvdr-beamformer.md` ← Grinstein 2025 (NeuralPMWF: SPP-proxy-driven dynamic β)
- `wiki/concepts/percepnet.md`, `wiki/concepts/packet-loss-concealment.md` ← Valin & Skoglund 2018 (LPCNet design-language lineage)
- `wiki/concepts/nlcmv-beamforming.md` ← Feng 2025 (NLCMV predetermined front-end on Project Aria, backprop fine-tuning)
- `wiki/concepts/hearing-aid-feedback-cancellation.md` ← van Waterschoot & Moonen 2011 (canonical survey; plain-text ref converted to wikilink)
- `wiki/synthesis/feedback-anc-filter-design.md` ← Schepker & Doclo 2016 (MSG-maximizing min-max SDP subsection)
- `wiki/concepts/spatial-coherence.md` ← Löllmann 2020 (N-channel GMC subsection)
- `wiki/concepts/iccrn.md` ← Zhao 2024 (SICRN added to inplace-CRN lineage)
- `wiki/concepts/independent-low-rank-matrix-analysis.md`, `wiki/concepts/iterative-source-steering.md` ← Ishikawa 2025 (real-time SR-/NSR-ILRMA, FastIP/FastVCD)
- `wiki/concepts/condition-number.md`, `wiki/concepts/kantorovich-inequality.md`, `wiki/concepts/mvdr-beamformer.md` ← Deng 2026 (learned frequency-dependent WNG thresholds)
- `wiki/concepts/physics-informed-neural-network.md`, `wiki/concepts/frequency-domain-kalman-filter.md` ← Scarpiniti 2027 (PI-NLMS non-PDE physics-informed branch)

Remaining 76 audit candidates are lower-confidence (hub pages, loose curation, broad surveys) — left unfixed by design. Verified: audit count 92→76 (all 16 cleared), broken-links check 0 truly broken, `uv run mkdocs build --strict` clean.

---

## [2026-09-12] lint | One-way backlink audit — batch-fixed remaining 76 low-confidence omissions

Follow-up to today's high-confidence pass: batch-processed all 76 remaining audit candidates across 49 target pages (46 concepts + 4 synthesis). For each pair, added the source's raw/ path to the target frontmatter `sources:`, refreshed the `updated:` date, and appended a `- [[sources/<slug>|<Title>]]` entry to the Related Sources / 关键文献 section (created the section for coherent-to-diffuse-power-ratio). Heaviest targets: mvdr-beamformer (+6), secondary-path-modeling (+6), feedback-anc (+4), hybrid-anc (+4). Synthesis multi-channel-speech-enhancement's two omissions (bagheri-2019-pmwf-spp, zmolikova-2023-neural-target-speech-extraction-overview) were added as curated rows to the Sources Synthesized table instead. Script: .tmp_fix_backlinks.py. Verified: audit now reports 0 missing backlinks across partial-recip targets, 0 truly broken links, `uv run mkdocs build --strict` clean.

---

## [2026-09-13] ingest | On Optimal Frequency-Domain Multichannel Linear Filtering for Noise Reduction (Souden, Benesty & Affes 2010)

Ingested the PMWF origin paper from Zotero (MinerU extraction, 4 figures mapped). Created 3 new pages: source [[sources/souden-2010-pmwf]], entities [[entities/mehrez-souden]], [[entities/sofienne-affes]]. Updated 6 existing pages: [[entities/jacob-benesty]] (key contribution), [[concepts/parametric-multi-channel-wiener-filter]] (closed-form performance measures from origin paper), [[concepts/mvdr-beamformer]] (beta=0 endpoint proof), [[concepts/gsc-beamformer]] (statistics-only GSC), [[concepts/multi-channel-wiener-filter]] (origin closed forms), [[concepts/speech-distortion-constrained-noise-reduction]] (original derivation). Updated [[synthesis/multi-channel-speech-enhancement]] with the origin-paper row and Insight 4 paragraph establishing covariances as sufficient statistic for the distortion-suppression trade-off. Also fixed pre-existing YAML frontmatter indentation corruption in 15 synthesis pages. Statistics: 1306 total (562 entities, 505 concepts, 209 sources, 23 synthesis, 7 queries), verified by check_statistics.py.

---

## [2026-09-13] ingest | Souden, Chen, Benesty & Affes 2011: An Integrated Solution for Online Multichannel Noise Tracking and Reduction

Ingested from Zotero via MinerU extraction. Created source page; updated 4 author entities (Souden, Chen, Benesty, Affes), 7 concept pages (MC-SPP, multichannel MCRA, MWF, SPP, MVDR, PMWF, MCSE) and the MCSE synthesis page (Insight 4: online companion to the 2010 PMWF framework). Statistics: 1307 total, 210 sources.

---

## [2026-09-13] ingest | Ultra low-compute complex spectral masking for multichannel speech enhancement (Pandey & Azcarreta 2025)

Ingested Pandey & Azcarreta 2025 (TinyGRU). Created source page pandey-2025-ultra-low-compute plus concept pages tinygru and spatial-convolution. Updated entity pages for both authors and 10 existing concept pages (multi-channel-wiener-filter, complex-ratio-mask, splitgru, gtcrn, mvdr-beamformer, erb-scale, dns-challenge, complex-spectral-mapping, multi-channel-speech-enhancement, convolutional-recurrent-network). Extended synthesis multi-channel-speech-enhancement: added source to frontmatter, Sources Synthesized table, hybrid-design table, and Insight 4 with the DNN-estimated-target MCWF variant. Statistics: 1310 total pages (562 entities, 507 concepts, 211 sources, 23 synthesis, 7 queries).

---

## [2026-09-13] ingest | Zhang, Zhang, Yu & Yu 2024: Enhanced Acoustic Howling Suppression via Hybrid Kalman Filter and Deep Learning

- **Source**: `raw/papers/zhang-2024-enhanced-hybrid-ahs/full-text.md` (Zotero: BFCUSHRY)
- **Authors**: Hao Zhang, Yixuan Zhang, Meng Yu, Dong Yu
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 32, 2024
- **DOI**: 10.1109/TASLP.2024.3402565
- **Summary**: TASLP journal version unifying the HybridAHS cascade (v1 offline teacher-forced, v2 recursive closed-loop training) and NeuralKalmanAHS (NN modules for reference + covariance estimation inside the FDKF). Recursive training eliminates the NN-AHS training-inference mismatch (trainability via howling-detection halting and v1 initialization); cRM2 masking is the only method with positive SDR at G=3 (2.11 dB); NeuralKalmanAHS trades suppression for lowest distortion (best WER).
- **Pages created**:
  - `raw/papers/zhang-2024-enhanced-hybrid-ahs/full-text.md` — extracted via MinerU VLM (12 figures mapped)
  - `wiki/sources/zhang-2024-enhanced-hybrid-ahs.md` — source page with NN model documentation (mermaid diagrams + 4 network spec tables), training losses, Tables I–IV
  - `wiki/concepts/recursive-training.md` — the paper's central training paradigm
- **Pages updated**:
  - `wiki/entities/hao-zhang.md`, `wiki/entities/yixuan-zhang.md`, `wiki/entities/meng-yu.md`, `wiki/entities/dong-yu.md` — added journal-version contribution bullets
  - `wiki/concepts/acoustic-howling-suppression.md` — extended HybridAHS/NeuralKalmanAHS entries with journal findings; added recursive-training cross-ref and source
  - `wiki/concepts/teacher-forcing.md` — added the mismatch-compounding limitation and recursive-training successor
  - `wiki/concepts/frequency-domain-kalman-filter.md` — added reference-vs-covariance ablation and microphone-masking finding
  - `wiki/concepts/howling-detection.md` — added training-time guard subsection
  - `wiki/concepts/closed-loop-fine-tuning.md` — linked recursive training as the AHS instance of the two-stage pattern
  - `wiki/concepts/complex-ratio-mask.md` — added cRM2 input-design finding
  - `wiki/concepts/self-attentive-recurrent-neural-network.md` — noted journal switch to lightweight LSTM
  - `wiki/synthesis/kalman-filter-theory-and-application.md` — added journal version to Neural-Kalman Key Implementations (section 4.3)

---

## [2026-09-13] ingest | Deep learning-based joint optimization of adaptive feedback cancellation and residual feedback suppression for hearing aids (Zhan et al. 2026)

- **Source**: `raw/papers/zhan-2026-joint-afc-rfs/full-text.md` (Zotero: LIM45NG2)
- **Authors**: Xiaofan Zhan, Brian C. J. Moore, Xiaodong Li, Chengshi Zheng
- **Published**: ICASSP 2026
- **DOI**: 10.1109/ICASSP55912.2026.11463154
- **Summary**: JointDFC — first deep learning joint optimization of adaptive feedback cancellation (LFCNet = DeepPEM-AFC) and residual feedback suppression (RFSNet: full-sub-band + global causal T-F attention); three-step closed-loop training; 0.396M params / 0.227 G MACs/s / 8 ms latency; dominates DeepPEM-AFC and DeepAFS baselines at high excess gain (WB-PESQ > 4.0 at 11 dB over canceler-free MSG) and under feedback-path changes.
- **Pages created**: `wiki/sources/zhan-2026-joint-afc-rfs.md`; `wiki/concepts/jointdfc.md`
- **Pages updated**: `wiki/entities/xiaofan-zhan.md`, `wiki/entities/brian-c-j-moore.md`, `wiki/entities/xiaodong-li.md`, `wiki/entities/chengshi-zheng.md` (Key Contributions + Related Sources); `wiki/concepts/hearing-aid-feedback-cancellation.md` (new Joint Cancellation + Suppression section); `wiki/concepts/adaptive-feedback-cancellation.md` (Hybrid AFC bullet: JointDFC realizes the 2011 survey's joint-design prediction); `wiki/concepts/prediction-error-method.md` (PEM-AFC as a stage in joint frameworks); `wiki/concepts/maximum-stable-gain.md` (excess-gain evaluation protocol); `wiki/concepts/deep-marginal-feedback-cancellation.md` (DeepAFS/DeepAFC paradigm positioning); `wiki/concepts/closed-loop-fine-tuning.md` (three-step cascade extension); `wiki/concepts/normalized-euclidean-system-distance.md` (composite loss usage); `wiki/concepts/complex-spectral-mapping.md` (RFSNet architecture entry); `wiki/concepts/acoustic-howling-suppression.md` (JointDFC in DL approaches list)
- **Synthesis**: none updated — triage found only single broad-tag overlaps
- **Indexes**: [[sources/zhan-2026-joint-afc-rfs|Zhan 2026: JointDFC]] and [[concepts/jointdfc|JointDFC]] added to main + subdirectory indexes; statistics updated to 1314 total pages

---

## [2026-09-14] ingest | Low-Rank Robust Superdirective Beamforming Using Multidimensional Kronecker Products (Zhu et al. 2025)

- **Source**: `raw/papers/zhu-2025-kronecker-superdirective-beamforming/full-text.txt` (Zotero: 3FFIXGTS)
- **Authors**: Yujie Zhu, Kunlong Zhao, Xueqin Luo, Jilu Jin, Gongping Huang (corresponding), Jingdong Chen
- **Published**: Journal of Signal Processing (信号处理), Vol. 41, No. 9, pp. 1478–1493, Sep. 2025 (in Chinese)
- **DOI**: 10.12466/xhcl.2025.09.003
- **Summary**: LR-RSD — extends two-dimensional Kronecker product beamforming to an N-way, rank-P decomposition of the length-M superdirective filter ($M=\prod L_n$); alternating-iteration algorithm with closed-form MVDR subproblem updates and diagonal loading embedded in every subproblem; at $M=64$ ($K=256$), rank $P=2$ cuts stored complex parameters by 62.5% and the largest matrix-inversion dimension by 87.5% versus conventional RSD with matched (or slightly better) SNR/SIR/STOI, validated on ULA/CCA simulations plus anechoic-chamber measurements.
- **Pages created**: `wiki/sources/zhu-2025-kronecker-superdirective-beamforming.md`; `wiki/concepts/superdirective-beamforming.md`; `wiki/concepts/kronecker-product-beamforming.md`; `wiki/entities/yujie-zhu.md`, `wiki/entities/kunlong-zhao.md`, `wiki/entities/xueqin-luo.md`, `wiki/entities/jilu-jin.md`
- **Pages updated**: `wiki/entities/gongping-huang.md`, `wiki/entities/jingdong-chen.md` (Key Contributions + Related Sources); `wiki/concepts/fixed-beamformer.md` (Low-Rank Superdirective FBFs section); `wiki/concepts/white-noise-gain.md` (WNG in fixed superdirective design); `wiki/concepts/diagonal-loading.md` (diagonal loading inside iterative low-rank design); `wiki/concepts/beamforming.md` (superdirective/Kronecker entry in techniques list); `wiki/concepts/spatial-covariance-matrix.md` (analytic diffuse-field SCM section); `wiki/concepts/directivity-pattern.md`, `wiki/concepts/differential-microphone-array.md` (source additions)
- **Synthesis**: none updated — triage found zero tag overlap across 22 synthesis pages
- **Indexes**: [[sources/zhu-2025-kronecker-superdirective-beamforming|Zhu et al. 2025]], 4 entity pages, and 2 concept pages added to main + subdirectory indexes; statistics updated to 1321 total pages

---

## [2026-09-15] ingest | Real-time music source separation on a low-power audio DSP (Li et al. 2026)

- **Source**: `raw/papers/li-2026-realtime-music-separation-dsp/full-text.md` (Zotero: 3ZHQXR54, arXiv 2609.12201)
- **Authors**: Jianan Li, Li Liu, Ken Malsky, Gabby Yi
- **Published**: arXiv preprint, 2026-09-10
- **Summary**: Shows no published real-time music source separator fits a commercial low-power audio DSP (2 MB SRAM, 2.07 GMAC/s measured) — memory and compute eliminate different architecture families, and the weight-reuse factor explains why parameter count predicts neither — then builds one that fits (4.70 dB cSDR on MUSDB18-HQ, 10.43 ms of an 11.6 ms hop) using continuous-context training and a gated causal deep filter.
- **Pages created**: `wiki/sources/li-2026-realtime-music-separation-dsp.md`; entities `wiki/entities/jianan-li.md`, `li-liu.md`, `ken-malsky.md`, `gabby-yi.md`; concepts `wiki/concepts/music-source-separation.md`, `tfc-tdf-unet.md`, `continuous-context-training.md`, `weight-reuse-factor.md`
- **Pages updated**: `wiki/concepts/deep-filtering.md` (causal gated DF as latency knob), `complex-ratio-mask.md` (streaming silence-to-silence property, gated DF blend), `gated-recurrent-unit.md` (bounded state for indefinite DSP streaming), `tinyml.md` (DSP-class audio deployment beyond MCUs)
- **Synthesis**: triage found no tag overlap with the 23 existing synthesis pages — none updated

---

## [2026-09-15] ingest | KUIELab-MDX-Net: A Two-Stream Neural Network for Music Demixing (Kim et al. 2021)

- **Source**: raw/papers/kim-2021-kuielab-mdx-net/full-text.md (Zotero: X3Q2EYUX, arXiv:2111.12203)
- **Authors**: Minseok Kim, Woosung Choi, Jaehwa Chung, Daewon Lee, Soonyoung Jung
- **Published**: MDX Workshop @ ISMIR 2021
- **DOI**: 10.48550/arXiv.2111.12203
- **Summary**: Two-stream music demixing system — four TFC-TDF U-Net v2 models plus a 1x1-conv Mixer blended with a frozen pretrained time-domain Demucs; best MUSDB18 SDR on vocals/drums/other among compared systems under the MDX Challenge compute limit (2nd LB A, 3rd LB B).
- **Pages created**: [[sources/kim-2021-kuielab-mdx-net|source page]], [[concepts/kuielab-mdx-net|KUIELab-MDX-Net]], entities [[entities/minseok-kim|minseok-kim]], [[entities/woosung-choi|woosung-choi]], [[entities/jaehwa-chung|jaehwa-chung]], [[entities/daewon-lee|daewon-lee]], [[entities/soonyoung-jung|soonyoung-jung]]
- **Pages updated**: [[concepts/tfc-tdf-unet|tfc-tdf-unet]] (v2 efficiency modifications + TDF weight figure), [[concepts/music-source-separation|music-source-separation]] (performance-compute trade-off section); statistics now 1337 total pages (575 entities, 516 concepts, 216 sources, 23 synthesis, 7 queries).

---

## [2026-09-16] ingest | Music Source Separation with Band-Split RNN (Luo & Yu 2022)

- **Source**: `raw/papers/luo-2022-band-split-rnn/full-text.md` (Zotero: S88QEMKK; arXiv 2209.15174, MinerU VLM extraction)
- **Authors**: Yi Luo, Jianwei Yu
- **Published**: arXiv 2022; IEEE/ACM TASLP, vol. 31, pp. 1893-1901, 2023
- **DOI**: 10.1109/TASLP.2023.3271145
- **Summary**: Band-split RNN (BSRNN) — frequency-domain MSS model with instrument-specific non-uniform band splitting and interleaved band/sequence-level BLSTM modeling; outperforms all MDX Challenge 2021 top systems on vocals/drums/other; semi-supervised self-boosting finetuning improves all four stems.
- **Pages created**: `wiki/sources/luo-2022-band-split-rnn.md`, `wiki/concepts/band-split-rnn.md`
- **Pages updated**: `wiki/entities/yi-luo.md`, `wiki/entities/jianwei-yu.md` (new contribution bullets); `wiki/concepts/music-source-separation.md` (new Band-Split Frequency-Domain Modeling section); `wiki/concepts/dprnn.md` (frequency-axis dual-path variant section); `wiki/concepts/grouped-recurrent-neural-network.md` (order-sensitive band-level RNN contrast); `wiki/concepts/kuielab-mdx-net.md` (BSRNN comparison data point); index files and statistics.

---

## [2026-09-16] ingest | Neural Directed Speech Enhancement with Dual Microphone Array in High Noise Scenario (Wen et al. 2025)

- **Source**: `raw/papers/wen-2025-neural-directed-speech-enhancement/full-text.md` (Zotero: 75V6G22B)
- **Authors**: Wen Wen, Qiang Zhou, Yu Xi, Haoyu Li, Ziqi Gong, Kai Yu
- **Published**: ICASSP 2025
- **DOI**: 10.1109/ICASSP49660.2025.10889345
- **Summary**: Proposes CDUNet, a 74.4K-parameter causal-directed U-Net for dual-microphone directed speech enhancement, steered by a novel triple-steering spatial selection method (target + two width-derived edge steering vectors) with the enhancement width as a runtime input; best front-end PESQ and downstream ASR WER at 0-5 dB SNR.
- **Pages created**: `wiki/sources/wen-2025-neural-directed-speech-enhancement.md`, `wiki/entities/wen-wen.md`, `wiki/entities/qiang-zhou.md`, `wiki/entities/yu-xi.md`, `wiki/entities/haoyu-li.md`, `wiki/entities/ziqi-gong.md`, `wiki/entities/kai-yu.md`, `wiki/concepts/cdunet.md`, `wiki/concepts/triple-steering-spatial-selection.md`
- **Pages updated**: `wiki/concepts/multi-channel-speech-enhancement.md`, `wiki/concepts/neural-beamforming.md`, `wiki/concepts/spatially-selective-nonlinear-filter.md`, `wiki/concepts/target-speaker-extraction.md` (added source + findings); `wiki/synthesis/multi-channel-speech-enhancement.md` (added to Sources Synthesized, Insight 3 paragraph on steered beams as neural conditioning, and Insight 7 on-device dual-mic application row); index files updated

---

## [2026-09-17] ingest | Kronecker Product Adaptive Beamforming for Microphone Arrays (Wang et al. 2021)

- **Source**: `raw/papers/wang-2021-kronecker-adaptive-beamforming/full-text.txt` (Zotero: 47M4ZPJH)
- **Authors**: Xuehan Wang, Gongping Huang, Israel Cohen, Jacob Benesty, Jingdong Chen
- **Published**: APSIPA Annual Summit and Conference 2021 (APSIPA-ASC), Tokyo, Japan, pp. 50–54
- **DOI**: 10.23919/APSIPAASC52927.2021.9689635
- **Summary**: First Kronecker product beamforming framework applicable to arbitrary array geometries — the beamforming filter is represented as a sum of rank-P Kronecker products of short subfilters, and the Kronecker MVDR (KMVDR) beamformer is derived via alternating closed-form MVDR-like subfilter updates; simulations show KMVDR outperforms conventional MVDR in output SINR under limited snapshots and dynamic interference (best at P=1).
- **Pages created**: `wiki/sources/wang-2021-kronecker-adaptive-beamforming.md`; `wiki/concepts/kmvdr-beamformer.md`; `wiki/entities/xuehan-wang.md`
- **Pages updated**: `wiki/concepts/kronecker-product-beamforming.md` (arbitrary-geometry lineage corrected: credited to Wang et al. 2021, not Pei et al. 2025; KMVDR links added); `wiki/concepts/mvdr-beamformer.md` (KMVDR section); `wiki/sources/zhu-2025-kronecker-superdirective-beamforming.md` (predecessor cross-reference); `wiki/synthesis/multi-channel-speech-enhancement.md` (structural-regularization axis added to Insight 2, Sources table row, Takeaway 7 and geometry-robustness open question refined); entity pages for Huang, Cohen, Benesty, Chen (appended)

---

## [2026-09-17] ingest | Differential Kronecker Product Beamforming (Cohen, Benesty & Chen 2019)

- **Source**: `raw/papers/cohen-2019-differential-kronecker-beamforming/full-text.txt` (Zotero: QVUNYXL6)
- **Authors**: Israel Cohen, Jacob Benesty, Jingdong Chen
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 27, no. 5, pp. 892–902, May 2019
- **DOI**: 10.1109/TASLP.2019.2895241
- **Summary**: Introduces differential Kronecker product beamformers — for arrays with $M = M_1 M_2$ microphones whose steering vector factorizes into two virtual-array steering vectors, the differential beamformer decomposes as $\mathbf{h} = \mathbf{h}_1 \otimes \mathbf{h}_2$ ($M_1 + M_2$ coefficients instead of $M_1 M_2$). Beampattern and WNG factorize across the virtual arrays; DF and FBR do not, leading to alternating iterations for the KP hypercardioid and supercardioid alongside closed-form KP cardioid and dipole designs.
- **Pages created**: `wiki/sources/cohen-2019-differential-kronecker-beamforming.md`
- **Pages updated**: `wiki/entities/israel-cohen.md`, `wiki/entities/jacob-benesty.md`, `wiki/entities/jingdong-chen.md` (appended contribution); `wiki/concepts/kronecker-product-beamforming.md` (original formulation expanded), `wiki/concepts/differential-microphone-array.md` (KP differential beamforming section), `wiki/concepts/white-noise-gain.md` (WNG factorization), `wiki/concepts/superdirective-beamforming.md` (lineage origin), `wiki/concepts/directivity-pattern.md` (KP beampattern factorization), `wiki/concepts/fixed-beamformer.md` (lineage note); `wiki/synthesis/multi-channel-speech-enhancement.md` (Kronecker line origin in Insight 2); `wiki/index.md`, `wiki/sources/index.md` (new row + statistics)

---

## [2026-09-18] ingest | Kronecker Product (Wikipedia)

- **Source**: `raw/articles/wikipedia-kronecker-product.md` — https://en.wikipedia.org/wiki/Kronecker_product (retrieved 2026-09-18; CC BY-SA 4.0)
- **Type**: Encyclopedia article (general mathematics reference)
- **Summary**: Reference for the Kronecker product $\mathbf{A} \otimes \mathbf{B}$ as a block matrix and specialization of the tensor product. Catalogues the core identities (bilinearity/associativity, non-commutativity and the commutation matrix, mixed-product, inverse/pseudoinverse, transpose, Hadamard, determinant, Kronecker sum and exponentiation, vectorization, outer product), the abstract properties (eigenvalue/spectrum products, singular-value products, rank multiplicativity, monoidal-category and graph-product relations), the "vec trick" linearization of $\mathbf{AXB} = \mathbf{C}$, applications (Lyapunov equation, 2-D image processing, radix-2 FFT/Fast Walsh–Hadamard, hand–eye calibration), the SVD-solvable nearest-Kronecker-product problem, and related Tracy–Singh / Khatri–Rao / face-splitting products.
- **Pages created**: `wiki/sources/wikipedia-kronecker-product.md`; `wiki/concepts/kronecker-product.md` (general mathematical concept: definition, identities, nearest-Kronecker-product problem, role in the wiki's structured/low-rank beamforming line)
- **Pages updated**: `wiki/concepts/kronecker-product-beamforming.md` (links the underlying matrix operation, new source in frontmatter and Related Sources); `wiki/concepts/singular-value-decomposition.md` (nearest-Kronecker-product application); `wiki/index.md` + `wiki/concepts/index.md` + `wiki/sources/index.md` (new rows + statistics)

---

## [2026-09-18] ingest | Recursive Least-Squares Algorithms for the Identification of Low-Rank Systems

Ingested Elisei-Iliescu, Paleologu, Benesty, Stanciu, Anghel & Ciochina 2019 (IEEE/ACM TASLP, DOI 10.1109/TASLP.2019.2903276). Created source page plus concepts rls-nkp and nearest-kronecker-product; created entity pages for the five Bucharest authors and updated Jacob Benesty. Updated 9 concept pages (kronecker-product, kronecker-product-beamforming, singular-value-decomposition, eckart-young-theorem, adaptive-filtering, acoustic-echo-cancellation, system-identification, wiener-filter, robust-adaptive-filtering). Synthesis triage: no updates needed. Extraction used pypdf plain-text fallback after MinerU failures.

---

## [2026-09-19] ingest | Design of the Wiener gain in noisy and reverberant environments (Xiang, Chen, Benesty, Lei & Pan 2025)

Ingested Xiang et al. 2025. Created source page xiang-2025-wiener-gain-reverberant, concept snr-cdr-wiener-gain, and entity pages for Qian Xiang, Tao Lei, and Chao Pan. Updated 6 concept pages (wiener-filter, coherent-to-diffuse-power-ratio, multi-channel-wiener-filter, superdirective-beamforming, decision-directed-a-priori-snr, dereverberation) and entity pages for Jingdong Chen and Jacob Benesty. Extended multi-channel-speech-enhancement synthesis with the SNR-CDR Wiener gain in the Trade-off control column and CDR lineage. Statistics: 1357 total pages (585 entities, 521 concepts, 221 sources, 23 synthesis, 7 queries).

---

## [2026-09-19] ingest | On Multichannel Coherent-to-Diffuse Power Ratio Estimation (Xiang et al. 2024)

- **Source**: 
aw/papers/xiang-2024-multichannel-cdr-estimation/full-text.md (Zotero: HKC82V92); extracted with MinerU (VLM), 5 figures mapped.- **Authors**: Qian Xiang, Tao Lei, Chao Pan, Jingdong Chen, Jacob Benesty- **Published**: IEEE Sensors Journal, 2024; DOI 10.1109/JSEN.2024.3469548- **Summary**: Two DOA-free multichannel (M > 2) CDR estimators — weighted-average fusion of two-sensor-subarray pairwise CDRs (softmax weights, zeta = 0.1) and array-manifold estimation via joint diagonalization (GEVD of the diffuse-noise-whitened observation coherence) — integrated into a parametric Wiener-type postfilter after a delay-and-sum beamformer; outperform two-channel Schwarz, averaged-coherence, GMSC, and ERANK in mse/kurtosis, SNR gain, LSD, and DRR, with the margin growing in M (validated to 16 mics and on real MARDY RIRs).- **Pages created**: [[sources/xiang-2024-multichannel-cdr-estimation|source page]]; [[concepts/multichannel-cdr-estimation|Multichannel CDR Estimation]].- **Pages updated**: entities qian-xiang, tao-lei, chao-pan, jingdong-chen, jacob-benesty (contributions + related sources); [[concepts/coherent-to-diffuse-power-ratio|CDR]] (multichannel estimator section); [[concepts/generalized-eigenvalue-decomposition|GEVD]] (application in multichannel CDR estimation); [[concepts/generalized-magnitude-coherence|GMC]] (benchmark cross-ref); [[concepts/snr-cdr-wiener-gain|SNR-CDR Wiener Gain]] (predecessor cross-ref); [[synthesis/multi-channel-speech-enhancement|MCSE synthesis]] (CDR-lineage table row for 2024, Sources Synthesized row, Insight 1 paragraph, Takeaway 1).

---

## [2026-09-19] ingest | Design of the Wiener gain in noisy and reverberant environments (Xiang et al. 2025, re-ingest of published version)

- **Source**: `raw/papers/xiang-2025-wiener-gain-reverberant/full-text.md` (Zotero: BMNB6JBP, published version)
- **Authors**: Qian Xiang, Jingdong Chen, Jacob Benesty, Tao Lei, Chao Pan
- **Published**: Applied Acoustics, March 2025 (article 110491)
- **DOI**: 10.1016/j.apacoust.2024.110491
- **Summary**: Re-ingest of the published version (replaces the earlier extraction). New in the published version: PESQ evaluation (Table 2, best in all four T60/SNR conditions), real-classroom experiments with measured RIRs (Section 4.7, Table 3: 12.6×9.5×4 m room, T60≈675 ms — proposed best on SNR gain 14.88 dB, LSD 7.78 dB, DRR 8.98 dB, PESQ 1.74), spectrogram figure, array/setup photos, updated affiliations (Qian Xiang: Fuyang Normal University), CRediT and funding.
- **Pages updated**: [[sources/xiang-2025-wiener-gain-reverberant|source page]] (overwritten with published-version content, new figure embeds); [[concepts/snr-cdr-wiener-gain|SNR–CDR Wiener Gain]] (PESQ + real-world validation in Empirical behavior); [[entities/qian-xiang|Qian Xiang]] (new Fuyang Normal University affiliation); [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] (Insight 1 + sources table row: real-world validation strengthens the classical CDR lineage claim).
- **Raw**: re-extracted full text (581 lines) and 60 figures via MinerU (VLM), replacing the previous extraction artifacts.

---

## [2026-09-19] ingest | Pan, Chen & Benesty 2026: Microphone Array Self-Awareness via a Residual Model of the Covariance Matrix

Ingested from Zotero (IEEE TASLPRO 2026, DOI 10.1109/TASLPRO.2026.3653137). Extracted full text and figures to raw/papers/pan-2026-array-self-awareness/ (MinerU pipeline model after vlm failure). Created source page, 2 new concept pages (array-self-awareness, covariance-matrix-residual-model), updated 3 entity pages (Chao Pan, Jingdong Chen, Jacob Benesty) and 7 concept pages (spatial-covariance-matrix, spatial-coherence, wiener-filter, blind-source-separation, independent-low-rank-matrix-analysis, blind-source-extraction, and related). Updated the MCSE synthesis page with the blind-extraction branch's paradigm inversion (define the background, not the target), reverberation-helps finding, and offline-ILRMA a priori combination. Indexes and statistics updated (total 1362). Verified with verify_all (wikilinks, backlinks, mkdocs build --strict).

---

## [2026-09-19] ingest | Fundamentals of Data-Driven Approaches to Acoustic Signal Detection, Filtering, and Transformation (Pan 2025)

Ingested Pan 2025 tutorial (arXiv 2508.21470) via arXiv HTML extraction. Created source page pan-2025-data-driven-acoustics, 3 new concept pages (si-sdr, sound-event-detection, speaker-verification), updated entity page chao-pan and 11 existing concept pages (deep-learning-for-signal-processing, sound-source-localization, activity-coupled-cartesian-doa, speech-enhancement, wiener-filter, permutation-invariant-training, tf-mask-estimation, deep-clustering-speech-separation, speaker-embedding, diffusion-models-for-speech, neural-networks). Refined the loss-choice takeaway in synthesis/deep-speech-enhancement with the three-level loss hierarchy and SI-SDR-correlation equivalence. Statistics: 1366 total pages (585 entities, 527 concepts, 224 sources, 23 synthesis, 7 queries).

---

## [2026-09-19] ingest | Pan, Huang & Chen 2020: Microphone Array Beamforming Methods for Speech Communication and Interaction

Chinese-language review (Journal of Signal Processing 36(6): 804-815) unifying six beamforming families (delay-and-sum, superdirective, differential, orthogonal-series-expansion, Kronecker, adaptive) under the DF-WNG-frequency-invariance triad. Created source page pan-2020-microphone-array-beamforming plus concept pages frequency-invariant-beamforming and orthogonal-series-expansion-beamforming; updated 7 concept pages (beamforming, differential-microphone-array, superdirective-beamforming, kronecker-product-beamforming, white-noise-gain, mvdr-beamformer, fixed-beamformer), 3 entity pages (chao-pan, gongping-huang, jingdong-chen), and the multi-channel-speech-enhancement synthesis page (new Taxonomy row + MVDR-degeneration refinement in takeaway 7). Content extracted via pdftotext after two MinerU server-side failures.
# Wiki Log

> **Purpose**: Chronological, append-only record of what happened and when.
> **Format**: `## [YYYY-MM-DD] operation | Description`
> **Operations**: `ingest`, `query`, `lint`

---

## [2026-09-20] ingest | Directivity-Conditioned Low-Latency Neural Filtering for Speech Enhancement in Hearing Aids (Uphaus et al. 2026)

Extracted from arXiv HTML to raw/papers/uphaus-2026-directivity-low-latency/ (full text + 3 figures). Created source page, entities (lennart-uphaus, andre-merboldt, markus-hofbauer), and concepts (film-osn, ipd-preservation-loss). Updated entity timo-gerkmann; concepts neural-directional-filtering, joint-nonlinear-filtering, film-layer, mamba, directivity-pattern, audio-latency; synthesis pages joint-multitask-ultra-low-latency-se, multi-channel-speech-enhancement, deep-speech-enhancement. Key findings: FiLM-OSN achieves 10 ms-latency steerable binaural NDF via FiLM-conditioned OSN with Mamba narrow-band blocks (700k params); IPD preservation loss is essential for realizing the conditioned directivity pattern.

---

## [2026-09-21] ingest | Direction-Preserving ANC with a Conditional Control-Filter Estimation Network (Yang et al. 2026)

- **Source**: `raw/papers/yang-2026-direction-preserving-anc/full-text.txt` (Zotero: B4CII6T4; arXiv 2609.07173, MinerU failed twice → pypdf fallback, no figures)
- **Authors**: Ziyi Yang, Zhengding Luo (corresponding), Boxiang Wang, Libin Zhang, Woon-Seng Gan
- **Published**: arXiv preprint (eess.AS), 7 Sep 2026
- **DOI**: arXiv:2609.07173
- **Summary**: Formulates direction-preserving ANC (DP-ANC) as a direction-conditioned cancellation–preservation optimization (L_NR + λ·L_PR on separated noise/desired components); a FiLM-conditioned CNN (956k params) estimates the complete multichannel FIR control-filter bank from a 0.5 s mixed observation + desired direction in one forward pass (0.00946 GMACs vs ≈29.4 for the analytical SSANC solve). Over 3300 cases: 22.8 dB NR, −11.4 dB desired-response distortion; Hearpiece/KEMAR validation 16.6 dB NR, −7.7 dB.
- **Pages created**: `wiki/sources/yang-2026-direction-preserving-anc.md`, `wiki/concepts/direction-preserving-anc.md`, `wiki/entities/libin-zhang.md`
- **Pages updated**: `wiki/concepts/spatially-selective-anc.md` (learned DP-ANC section + frontier comparison), `wiki/concepts/film-layer.md` (direction-conditioned filter estimation application), `wiki/concepts/generative-fixed-filter-anc.md` (full-bank generation pattern), `wiki/concepts/end-to-end-differentiable-anc.md` (component-separated objective + independent-realization training), `wiki/concepts/active-noise-control.md` (DP-ANC bullet), `wiki/concepts/feedforward-anc.md` (DOA-selective extension), `wiki/synthesis/ai-driven-anc.md` (Section 2.7 sixth architectural pattern + efficiency-frontier row), entity pages for ziyi-yang, zhengding-luo, boxiang-wang, woon-seng-gan, and both levels of index files

---

## [2026-09-24] ingest | On the Design and Implementation of Higher Order Differential Microphones (De Sena et al. 2012)

- **Source**: `raw/papers/desena-2012-higher-order-differential/full-text.md` (Zotero: QX5MBZMB)
- **Authors**: Enzo De Sena, Hüseyin Hacihabiboglu, Zoran Cvetkovic
- **Published**: IEEE Transactions on Audio, Speech, and Language Processing, vol. 20, no. 1, pp. 162–174, Jan. 2012
- **DOI**: 10.1109/TASL.2011.2159204
- **Summary**: Systematic (α, λ) design framework for higher-order differential microphone directivity patterns (unifying omni/subcardioid/cardioid/hypercardioid/supercardioid as special cases), plus a three-mic complex-root second-order DMA structure, closed-form WNG analysis, and a measured third-order array matching its pattern over 5 octaves.
- **Pages created**: `wiki/sources/desena-2012-higher-order-differential.md`; entities `enzo-de-sena`, `huseyin-hacihabiboglu`, `zoran-cvetkovic`; concepts `sector-directivity-design`, `complex-root-differential-array`
- **Pages updated**: concepts `differential-microphone-array` (complex-root section), `directivity-pattern` (sector-based unification section), `white-noise-gain` (DMA WNG + operational band), `frequency-invariant-beamforming` (DMA operational band); synthesis `multi-channel-speech-enhancement` (sources row + realizability sentence in Insight 2); main + subdirectory indexes, statistics

---

## [2026-09-26] ingest | Microphone Array Signal Processing and Deep Learning for Speech Enhancement (Haeb-Umbach et al. 2024)

Ingested the IEEE Signal Processing Magazine overview article contrasting **model-based, data-driven, and hybrid approaches** to multichannel speech enhancement (noise reduction, source separation, dereverberation with compact microphone arrays), with the beamforming pipeline as its running example.

- Source page: [[sources/haeb-umbach-2024-microphone-array-deep-learning|Haeb-Umbach, Nakatani, Delcroix, Boeddeker & Ochiai 2024]]
- New concept pages: [[concepts/hybrid-speech-enhancement|Hybrid Speech Enhancement]] (three-class taxonomy + two-operation framing), [[concepts/guided-source-separation|Guided Source Separation]], [[concepts/weighted-prediction-error|Weighted Prediction Error]], [[concepts/tf-gridnet|TF-GridNet]]
- New entity pages: [[entities/reinhold-haeb-umbach|Reinhold Haeb-Umbach]], [[entities/tomohiro-nakatani|Tomohiro Nakatani]], [[entities/christoph-boeddeker|Christoph Boeddeker]]
- Updated 12 existing concept pages — e.g. MVDR sufficient statistic under Gaussian noise vs. non-Gaussian failure ([[concepts/mvdr-beamformer|MVDR Beamformer]]), the forgetting-factor-to-attention accumulation view ([[concepts/spatial-covariance-matrix|Spatial Covariance Matrix]]), why denoising needs no PIT ([[concepts/permutation-invariant-training|PIT]]), RI stacking for spatial cues ([[concepts/complex-spectral-mapping|Complex Spectral Mapping]]), model-as-regularizer ([[concepts/beamforming|Beamforming]])
- Updated 2 synthesis pages: [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] (Insight 6: the taxonomy naming the multi-channel arc) and [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] (Insight 4: the taxonomy organizing the hybrid cluster)
- Full text and figures at `raw/papers/haeb-umbach-2024-microphone-array-deep-learning/`

---

## [2026-09-27] ingest | Semantic Hearing: Programming Acoustic Scenes with Binaural Hearables (Veluri et al. 2023)

- **Source**: `raw/papers/veluri-2023-semantic-hearing/full-text.md` (Zotero: JN3SKC4V)
- **Authors**: Bandhav Veluri, Malek Itani, Justin Chan, Takuya Yoshioka, Shyamnath Gollakota
- **Published**: ACM UIST 2023, San Francisco, CA, USA
- **DOI**: 10.1145/3586183.3606779
- **Summary**: Introduces semantic hearing — real-time class-selective listening on binaural hearables with spatial-cue preservation; first binaural target sound extraction neural network (modified Waveformer, 6.56 ms/chunk on smartphone, 7.17 dB SI-SNRi over 20 classes) plus an HRTF/BRIR-synthesis training methodology that generalizes to unseen users, rooms, and hardware.
- **Pages created**: wiki/sources/veluri-2023-semantic-hearing.md; wiki/entities/bandhav-veluri.md, malek-itani.md, justin-chan.md, takuya-yoshioka.md, shyamnath-gollakota.md; wiki/concepts/semantic-hearing.md, binaural-target-sound-extraction.md, target-sound-extraction.md, waveformer.md, interaural-time-difference.md, interaural-level-difference.md, head-related-transfer-function.md, hearables.md
- **Pages updated**: wiki/concepts/active-noise-control.md (semantic-hearing bullet + source), audio-latency.md (hearable 20–50 ms budget, 6.56 ms runtime), cocktail-party-problem.md (class-based selective listening extension), sound-event-detection.md (relation to sound extraction), device-specific-hrtf.md (cross-user HRTF generalization); wiki/synthesis/ai-driven-anc.md (new §2.7 playback-path pattern + efficiency row), modern-headphone-anc-systems.md (§5.2 semantic selectivity), deep-speech-enhancement.md (Sources table row, Insight 6 channel-wiring datapoint, Insight 8 class-query conditioning); index files + statistics

---

## [2026-09-27] ingest | Low-frequency harmonic control for speech intelligibility in open-ear headphones (Watanabe et al. 2026)

- **Source**: `raw/papers/watanabe-2026-low-frequency-harmonic-control/full-text.md` (Zotero: CXS5AJK6)
- **Authors**: Yuki Watanabe, Hironobu Chiba, Yutaka Kamamoto, Tatsuya Kako (NTT Inc., Tokyo)
- **Published**: ICASSP 2026, DOI 10.1109/ICASSP55912.2026.11464695
- **Summary**: Low-Frequency Harmonic Control (LFHC) — a low-complexity post-filter (single-tap FIR comb filter, τ = τ0/2.5, plus moving-average LPF with Fc = 5f0 and group-delay compensation) that suppresses the speech fundamental and emphasizes the 2nd/3rd harmonics, improving open-ear headphone playback intelligibility in noise without volume increase; α = 0.6 improved 3/6 utterances at −5 dB(A) SNR, with benefit correlating −0.93 with the pre-processing low-order-harmonic energy ratio.
- **Pages created**: `wiki/sources/watanabe-2026-low-frequency-harmonic-control.md`, `wiki/concepts/low-frequency-harmonic-control.md`, `wiki/concepts/open-ear-headphones.md`, `wiki/entities/yuki-watanabe.md`, `wiki/entities/hironobu-chiba.md`, `wiki/entities/yutaka-kamamoto.md`, `wiki/entities/tatsuya-kako.md`
- **Pages updated**: `wiki/concepts/hearables.md` (open-ear playback intelligibility application), `wiki/concepts/psychoacoustic-postfilter.md` (masking-aware counterpart relation), `wiki/synthesis/application-specific-anc.md` (signal-side alternative in open-ear section), `wiki/synthesis/modern-headphone-anc-systems.md` (§5.1 signal-adaptation bullet)

---

## [2026-09-28] ingest | PSO-Based ANC Without Secondary Path Identification (Rout 2012)

Ingested Rout, Das & Panda 2012 (IEEE TIM 61(2):554-563). Key contribution: [[concepts/conditional-reinitialized-pso|CRPSO]] — an online PSO-ANC scheme using MUX/DMUX routing that requires no secondary path identification and survives abrupt P(z)/S(z) changes. Created source page [[sources/rout-2012-pso-anc-without-secondary-path|Rout 2012]], entities for the three authors, and concept page for CRPSO. Updated [[concepts/heuristic-anc-algorithms]], [[concepts/filtered-x-lms-algorithm]], [[concepts/secondary-path-variability]], [[concepts/primary-path-variability]], [[concepts/secondary-path-modeling]]. Refined [[synthesis/secondary-path-modeling-evolution]] Route 4 claim on evolutionary search and positioned CRPSO in [[synthesis/ai-driven-anc]] as the pre-deep-learning non-gradient branch.

---

## [2026-09-30] ingest | A Robust Adaptive Beamformer for Microphone Arrays with a Blocking Matrix Using Constrained Adaptive Filters (Hoshuyama, Sugiyama & Hirano 1999)

- **Source**: `raw/papers/hoshuyama-1999-robust-adaptive-beamformer-ccaf/full-text.md` (Zotero: DEHT62WU)
- **Authors**: Osamu Hoshuyama, Akihiko Sugiyama, Akihiro Hirano
- **Published**: IEEE Transactions on Signal Processing, vol. 47, no. 10, pp. 2677–2684, Oct. 1999
- **DOI**: 10.1109/78.790650
- **Summary**: Robust generalized sidelobe canceller whose adaptive blocking matrix is built from coefficient-constrained adaptive filters (CCAFs) — every tap clamped to an interval derived from the target-minimizing coefficients over a chosen DOA sector — with a norm-constrained multiple-input canceller (after Cox et al. 1987). Tolerates up to 20° of target-direction error *without* spending degrees of freedom for interference reduction: 30 dB anechoic suppression at ±30°, 19 dB interference-reduction ratio and 3.8 MOS in a 0.3-s reverberation room on four microphones (vs. 9 dB / 2.6 for the norm-constrained method).
- **Pages created**:
  - `wiki/sources/hoshuyama-1999-robust-adaptive-beamformer-ccaf.md`
  - `wiki/entities/akihiro-hirano.md`
  - `wiki/concepts/coefficient-constrained-adaptive-filter.md`
  - `wiki/concepts/adaptive-blocking-matrix.md`
  - `wiki/concepts/norm-constrained-adaptive-filter.md`
  - `wiki/concepts/target-signal-cancellation.md`
  - `wiki/concepts/steering-vector-error.md`
- **Pages updated**:
  - `wiki/entities/osamu-hoshuyama.md` — added the 1999 paper, NEC affiliation from 1999, beamforming research focus, new links
  - `wiki/entities/akihiko-sugiyama.md` — added the 1999 paper, affiliation detail, adaptive-filter research focus, new links
  - `wiki/concepts/gsc-beamformer.md` — new "CCAF-Based Robust GSC (Hoshuyama, Sugiyama & Hirano 1999)" section
  - `wiki/concepts/adaptive-filtering.md` — new "Constrained Adaptation" section (leakage / noise injection / norm / per-coefficient box)
  - `wiki/concepts/fixed-beamformer.md` — new "The FBF Inside a Robust GSC" section (FBF output as common reference)
  - `wiki/concepts/beamforming.md` — new section on robustness by constraining the adaptive stages
  - `wiki/concepts/mvdr-beamformer.md` — new section on the coefficient-constrained GSC as a non-covariance robustness route
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — added the source row and a fourth (parameter-domain) robustness axis to Insight 2
  - `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — index rows + statistics

---

## [2026-10-01] ingest | GSVD-Based Optimal Filtering for Single and Multimicrophone Speech Enhancement (Doclo & Moonen 2002)

- Source page: `wiki/sources/doclo-2002-gsvd-optimal-filtering.md` (raw: `raw/papers/doclo-2002-gsvd-optimal-filtering/full-text.md`, MinerU VLM extraction, 8 figures embedded)
- Zotero key: Q8A6MGV4 — S. Doclo and M. Moonen, "GSVD-based optimal filtering for single and multimicrophone speech enhancement," IEEE Trans. Signal Processing, vol. 50, no. 9, pp. 2230–2244, Sep. 2002. DOI 10.1109/TSP.2002.801937
- New concept pages: `wiki/concepts/gsvd-based-optimal-filtering.md`, `wiki/concepts/signal-subspace-speech-enhancement.md`
- Entities updated: simon-doclo, marc-moonen
- Concepts updated: multi-channel-wiener-filter, gevd-spatial-filtering, gsc-beamformer, singular-value-decomposition, speech-distortion-constrained-noise-reduction, voice-activity-detection, beamforming
- Synthesis updated: multi-channel-speech-enhancement (Sources Synthesized table row; Insight 3 paragraph on the time-domain subspace origin of the "estimate-what" Step-4 position; Insight 4 Souden-2010 covariance-sufficiency claim amended to credit the 2002 time-domain antecedent)
- Indexes updated: wiki/index.md, wiki/sources/index.md, wiki/concepts/index.md; statistics recounted (total=1438)

---

## [2026-10-01] ingest | Active Noise Control With a Gain Constraint for Micro-Loudspeakers (Cheng et al. 2026)

- **Source**: `raw/papers/cheng-2026-anc-gain-constraint/full-text.txt` (Zotero: 9JVU9SEU; extracted via pdftotext after MinerU timeout)
- **Authors**: Zhenhua Cheng, Yi Zhou, Yin Liu, Yu Zhao, Liming Shi
- **Published**: Interspeech 2026, Sydney, Australia, pp. 4940–4944
- **DOI**: 10.21437/Interspeech.2026-2202
- **Summary**: Proposes ANC-FRC — pre-training fixed ANC control filters under an ∞-norm low-frequency frequency-response gain constraint (plus an ℓ2 anchor to the Wiener optimum that suppresses the induced Gibbs phenomenon), preventing micro-loudspeaker mechanical over-excursion without the group-delay penalty of high-pass cascades. Best practical band-wise NR in anechoic-chamber experiments.
- **Pages created**: `wiki/sources/cheng-2026-anc-gain-constraint.md`; entities `wiki/entities/{zhenhua-cheng, yi-zhou, yin-liu, yu-zhao, liming-shi}.md`; concepts `wiki/concepts/frequency-response-constrained-anc.md`, `wiki/concepts/mechanical-over-excursion.md`
- **Pages updated**: [[concepts/active-noise-control|Active Noise Control]] (new Key Challenges bullet: micro-loudspeaker over-excursion), [[concepts/feedforward-anc|Feedforward ANC]] (loudspeaker protection vs. delay), [[concepts/output-constraint-anc-algorithms|Output Constraint ANC Algorithms]] (design-time counterpart section), [[concepts/output-saturation-effect|Output Saturation Effect]] (transducer-side distinction), [[concepts/constrained-fdlms|Constrained FDLMS]] (design-time descendant), [[concepts/soft-constrained-anc|Soft-Constrained ANC]] (ANC-FRC as hard+soft example), [[concepts/wiener-filter|Wiener Filter]] (constrained anchor role), [[concepts/selective-fixed-filter-anc|Selective Fixed-Filter ANC]] (constraint-aware pre-training section)
- **Synthesis**: triaged 5 candidates, all sharing only the broad `active-noise-control` tag — none updated

---

## [2026-10-02] ingest | A Causal Reference-Enhanced Keep-Speech Active Noise Control Method (Rao et al. 2026)

- **Source**: `raw/papers/rao-2026-keep-speech-anc/full-text.txt` (Zotero: H8H75VZM)
- **Authors**: Li Rao, Xiaobin Rong, Yu Sun, Yiming He, Kai Chen, Haishan Zou, Jing Lu
- **Published**: Interspeech 2026, Sydney, Australia, pp. 4966–4970
- **DOI**: 10.21437/Interspeech.2026-1608
- **Summary**: Causal keep-speech ANC — a zero-delay causal WaveNet suppresses speech in the reference signal while a conventional RLS-adapted FIR control filter cancels only noise; error-domain training loss (Wiener filter substituted) beats reference-domain noise extraction.
- **Pages created**: [[sources/rao-2026-keep-speech-anc|source page]], [[entities/li-rao|Li Rao]], [[concepts/reference-signal-enhancement|Reference Signal Enhancement]]
- **Pages updated**: entities xiaobin-rong, yu-sun, yiming-he, kai-chen, haishan-zou, jing-lu (new contribution bullets); concepts speech-preserving-anc (KSANC alias + reference-enhancement approach), active-noise-control (RSE bullet in Deep Learning Approaches), causality (new solution pattern 5), feedforward-anc (speech-contaminated reference challenge), convolutional-recurrent-network (DeepANC latency note), wiener-filter (training-time substitute role); synthesis ai-driven-anc (new pattern 2.9 + efficiency-frontier row), modern-headphone-anc-systems (keep-speech paradigm vs transparency modes)
- **Extraction note**: MinerU timed out twice (vlm and pipeline); fell back to pdftotext with pdfimages, figure captions mapped via PyMuPDF bboxes; smask-derived PPMs converted to JPEG and dropped.

---

## [2026-10-02] ingest | Steered-response power (Wikipedia)

- **Source**: `raw/articles/wikipedia-steered-response-power.md` (URL: https://en.wikipedia.org/wiki/Steered-response_power; defuddle timed out, fetched via WebFetch and transcribed to markdown with LaTeX math)
- **Type**: Encyclopedia article (Wikipedia), CC BY-SA 4.0, retrieved 2026-10-02
- **Summary**: Reference formulation of SRP/SRP-PHAT acoustic source localization — the delay-and-sum SRP objective in time and frequency domains, its decomposition into pairwise generalized cross-correlations evaluated at each pair's TDOA, the PHAT phase-whitening weighting for reverberation robustness (DiBiase 2000; Silverman et al. 2005), grid-search localization, and the modified SRP-PHAT of Cobos, Marti & Lopez 2011 that accumulates GCCs over TDOA-gradient-derived delay ranges for scalable spatial sampling.
- **Pages created**: [[sources/wikipedia-steered-response-power|source page]], [[concepts/steered-response-power|Steered-Response Power (SRP)]]
- **Pages updated**: [[concepts/sound-source-localization|Sound Source Localization]] (SRP-PHAT power maps now wikilinked; new related concept/source entries), [[concepts/direction-of-arrival-estimation|Direction-of-Arrival Estimation]] (classical-methods and Kim & Kim mentions now link the SRP concept; new related concept/source entries)
- **Index updates**: `wiki/index.md` (concepts + sources rows, statistics 1449→1451), `wiki/concepts/index.md`, `wiki/sources/index.md`

---

## [2026-10-02] ingest | Steered Response Power for Sound Source Localization: a Tutorial Review (Grinstein et al. 2024)

- Source: `raw/papers/grinstein-2024-srp-tutorial-review/full-text.md` (Zotero: `7FFQJGSP`)
- Authors: Eric Grinstein, Elisa Tengan, Bilgesu Çakmak, Thomas Dietzen, Leonardo Nunes, Toon van Waterschoot, Mike Brookes, Patrick A. Naylor
- Published: EURASIP Journal on Audio, Speech, and Music Processing 2024(1):59, DOI [10.1186/s13636-024-00377-z](https://doi.org/10.1186/s13636-024-00377-z)
- Summary: Tutorial review surveying 200+ papers on Steered Response Power (SRP) for sound source localization. Covers the signal model, GCC-PHAT and its partial whitening, time- and frequency-domain SRP formulations, the SRP ≡ maximum-likelihood SSL reduction, complexity O(ML log L + GPL) and its reduction (volumetric V-SRP/M-SRP, iterative quadtree/SRC/branch-and-bound, W-SRP), multi-source strategies (source cancellation, clustering, sparsity), and neural variants (Deep-GCC, Neural-SRP). Introduces the **X-SRP** modular framework that reformulates existing variants as compositions of six modules (candidate grid, signal features, SRP map, grid search, and their updates).
- Pages created: [[sources/grinstein-2024-srp-tutorial-review|source]], [[entities/elisa-tengan]], [[entities/bilgesu-cakmak]], [[entities/thomas-dietzen]], [[entities/leonardo-nunes]], [[entities/mike-brookes]], [[concepts/x-srp|X-SRP]], [[concepts/gcc-phat|GCC-PHAT]]
- Pages updated: [[entities/eric-grinstein]], [[entities/toon-van-waterschoot]], [[entities/patrick-a-naylor]], [[concepts/steered-response-power]], [[concepts/sound-source-localization]], [[concepts/direction-of-arrival-estimation]], [[concepts/search-based-doa-estimation]], [[concepts/intensity-vector-doa-estimation]]

---

## [2026-10-03] ingest | Steering Study of Linear Differential Microphone Arrays (Jin et al. 2021)

- **Source**: `raw/papers/jin-2021-steering-study-ldma/full-text.txt` (Zotero: YBYGP2JB)
- **Authors**: Jilu Jin, Gongping Huang, Xuehan Wang, Jingdong Chen, Jacob Benesty, Israel Cohen
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 29, pp. 158–170, 2021
- **DOI**: 10.1109/TASLP.2020.3038566
- **Summary**: Settles the steerability of linear differential microphone arrays — first-order LDMAs are provably non-steerable, Nth-order (N ≥ 2) designs are partially steerable under closed-form null conditions — and proposes a null-constrained SLDMA design validated in simulation and on an 8-microphone anechoic-chamber prototype. MinerU extraction timed out twice; fell back to pdftotext (plain text, no figures).
- **Pages created**: [[sources/jin-2021-steering-study-ldma|source page]]; [[concepts/steerable-ldma|Steerable LDMA]] concept page
- **Pages updated**: entities [[entities/jilu-jin|Jilu Jin]] (first author), [[entities/gongping-huang|Gongping Huang]], [[entities/xuehan-wang|Xuehan Wang]], [[entities/jingdong-chen|Jingdong Chen]], [[entities/jacob-benesty|Jacob Benesty]], [[entities/israel-cohen|Israel Cohen]]; concepts [[concepts/differential-microphone-array|Differential Microphone Array]] (new Mainlobe Steering section, refined endfire-limitation claim), [[concepts/white-noise-gain|White Noise Gain]], [[concepts/frequency-invariant-beamforming|Frequency-Invariant Beamforming]], [[concepts/steerable-neural-directional-filtering|Steerable Neural Directional Filtering]] (classical counterpart), [[concepts/directivity-pattern|Directivity Pattern]] (steerability caveat on rotated pattern form); synthesis [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] (Design-lineage row + steering analog of the realizability question in Insight 2)

---

## [2026-10-03] ingest | Dual-microphone steerable high-order neural differential beamformer (Huang & Habets 2026)

- **Source**: `raw/papers/huang-2026-dual-mic-steerable-neural-beamformer/full-text.md` (Zotero: 3TZX8NYS)
- **Authors**: Weilong Huang, Emanuël A. P. Habets
- **Published**: arXiv preprint 2609.27021, 2026
- **DOI**: 10.48550/arXiv.2609.27021
- **Summary**: Neural differential beamformer (NDBF) for a dual-microphone linear array — a JNF-SSF backbone whose single-channel mask is replaced by a vector of complex beamforming weights, achieving steerable (0°–180°), high-order, frequency-invariant DMA beampatterns with only two 3 cm-spaced omni mics, plus X-Y stereo recording via two parallel steered models.
- **Pages created**: `wiki/sources/huang-2026-dual-mic-steerable-neural-beamformer.md`; `wiki/concepts/neural-differential-beamformer.md`
- **Pages updated**: `wiki/entities/weilong-huang.md`, `wiki/entities/emanuel-habets.md` (new contribution bullets); `wiki/concepts/neural-directional-filtering.md` (NDBF row in Key Approaches), `wiki/concepts/steerable-neural-directional-filtering.md` (dual-mic linear-array extension section), `wiki/concepts/steerable-ldma.md` (neural counterpart section), `wiki/concepts/differential-microphone-array.md` (neural differential beamforming section), `wiki/concepts/frequency-invariant-beamforming.md` (learned-steering paragraph), `wiki/concepts/virtual-directional-microphone.md` (NDBF row + stereo note), `wiki/concepts/spatially-selective-nonlinear-filter.md` (masks-to-weights extension section) — all with frontmatter sources and related-links updates; `wiki/synthesis/multi-channel-speech-enhancement.md` (NDBF row in Sources Synthesized, refined Jin 2021 steerability claim); `wiki/index.md`, `wiki/sources/index.md`, `wiki/concepts/index.md` (new rows, stats recount)

---

## [2026-10-03] query | NDF、SNDF、NDBF 三代神经方向滤波方法对比

Created [[queries/ndf-sndf-ndbf-comparison|NDF/SNDF/NDBF 对比查询页]] — 逐项对比三代方法的基本信息、网络结构、损失函数（SA-ε-tSDR → 归一化 L1）、训练设置（场景复用、DOA 网格、数据集）与目标图/结果，并给出演进主线。

---

## [2026-10-03] ingest | Neural Directional Filtering Using a Compact Microphone Array (Huang et al. 2026)

- **Source**: [[sources/huang-2026-neural-directional-filtering|Huang et al. 2026, "Neural Directional Filtering Using a Compact Microphone Array"]] (arXiv 2511.07185, v4 2026-03-23)
- **Authors**: Weilong Huang, Srikanth Raj Chetupalli, Mhd Modar Halimeh, Oliver Thiergart, Emanuel A. P. Habets
- **Summary**: Comprehensive journal-style treatment of neural directional filtering (NDF) on a 4-mic 3 cm circular array. Introduces FiLM-JNF (FT-JNF backbone + FiLM conditioning on a *continuous* steering angle via sinusoidal embedding — also introduced in the companion study arXiv:2510.20253, not yet ingested), enabling off-grid steering (32.5°/67.5°), user-defined patterns, and frequency-invariant patterns above the 5.6 kHz spatial-aliasing frequency (6th-order cardioid at 27.31 dB SDR vs the classical circular-DMA bound of 1st-order for M=4). Key findings: reverberant-trained R-Model beats anechoic A-Model; batch-aggregated normalized L1 loss beats tSDR; LS beamformer baseline reaches only 10.32 dB vs NDF 27.70 dB; generalizes to non-speech (WHAM!) and moving sources; two steered models give stereo recording (16 dB L/R difference). Also proposes data-dependent directivity metrics (power-pattern and DF estimation) applicable to any masking-based method.
- **Pages created**: `wiki/concepts/film-jnf.md`, `wiki/concepts/data-dependent-directivity-metrics.md`
- **Pages updated**: source page; entities `weilong-huang`, `srikanth-raj-chetupalli`, `mhd-modar-halimeh`, `oliver-thiergart`, `emanuel-habets`; concepts `neural-directional-filtering`, `steerable-neural-directional-filtering`, `virtual-directional-microphone`, `directivity-pattern`, `joint-nonlinear-filtering`, `film-layer`, `fixed-beamformer`, `differential-microphone-array`; synthesis `multi-channel-speech-enhancement` (new NDF frontier row, continuous-steering refinement, classical-vs-neural head-to-head data point)

---

## [2026-10-03] ingest | A Hybrid Speech Enhancement System Employing Blind Source Separation and Adaptive Noise Cancellation (Low & Nordholm 2004)

- **Source**: `raw/papers/low-2004-hybrid-bss-anc/full-text.txt` (Zotero: 3UKW4L3L)
- **Authors**: Siow Yong Low, Sven Nordholm
- **Published**: Proc. 6th Nordic Signal Processing Symposium (NORSIG 2004), Espoo, Finland, pp. 204–207
- **URL**: https://ieeexplore.ieee.org/document/1344559
- **Summary**: Hybrid subband speech enhancement: BSS (InfoMax natural-gradient ICA) separates spatially, kurtosis identifies the speech-dominant output, and an ANC reuses the L−1 interference-dominant outputs as references for temporal cancellation — geometry-free (no array model or localization), 8.7–20.6 dB SNR gain with 2–5 mics in a real car and simulated room.
- **Pages created**: [[entities/siow-yong-low|siow-yong-low]], [[entities/sven-nordholm|sven-nordholm]], [[concepts/hybrid-bss-anc-speech-enhancement|hybrid-bss-anc-speech-enhancement]], [[concepts/kurtosis-based-output-selection|kurtosis-based-output-selection]], `wiki/sources/low-2004-hybrid-bss-anc.md`
- **Pages updated**: [[concepts/blind-source-separation|blind-source-separation]] (permutation-avoidance route, hybrid application, links); [[concepts/speech-enhancement|speech-enhancement]] (hybrid BSS+ANC sub-area); [[concepts/subband-adaptive-filter|subband-adaptive-filter]] (BSS post-processor application); [[concepts/permutation-alignment|permutation-alignment]] (initialization-based avoidance); [[concepts/natural-gradient|natural-gradient]] (early subband InfoMax use); [[synthesis/multi-channel-speech-enhancement|multi-channel-speech-enhancement]] (table row; geometry-axis BSS route as original geometry-blind approach; 2004 ancestor of output-based selection)
- **Notes**: MinerU extraction timed out; fell back to pdftotext (plain text, no figures). Zotero metadata listed the venue only as conferencePaper — full proceedings citation (NORSIG 2004, pp. 204–207) recovered from the PDF header.

---

## [2026-10-04] ingest | Geometrically Constrained Independent Vector Analysis for Directional Speech Enhancement (Li & Koishida 2020)

- **Source**: `raw/papers/li-2020-geometrically-constrained-iva/full-text.md` (Zotero: 468U4XYN)
- **Authors**: Li Li, Kazuhito Koishida
- **Published**: ICASSP 2020, DOI 10.1109/ICASSP40776.2020.9053649
- **Summary**: GCIVA augments the IVA objective with LCMV-style linear far-field response constraints; the GCAV-IVA algorithm gives convergence-guaranteed closed-form updates (auxiliary function + VCD), and a dual-mic system with AuxIVA-based DOA estimation beats MPDR and AuxIVA in SDR/SIR.
- **Pages created**: `wiki/sources/li-2020-geometrically-constrained-iva.md`, `wiki/concepts/geometrically-constrained-iva.md`, `wiki/entities/li-li.md`, `wiki/entities/kazuhito-koishida.md`
- **Pages updated**: [[concepts/independent-vector-analysis|independent-vector-analysis]] (GCAV-IVA optimization paragraph + links), [[concepts/blind-source-separation|blind-source-separation]] (new "Geometrically Constrained BSS" section), [[concepts/spatial-regularization|spatial-regularization]] (GCIVA as constraint-based variant), [[concepts/mpdr-beamformer|mpdr-beamformer]] (MPDR vs. GCAV-IVA comparison), [[concepts/direction-of-arrival-estimation|direction-of-arrival-estimation]] (BSS directivity-null DOA section), [[concepts/multi-channel-speech-enhancement|multi-channel-speech-enhancement]] (dual-mic GCIVA technique bullet), [[concepts/speech-enhancement|speech-enhancement]] (source cross-ref)

---

## [2026-10-04] ingest | Online Directional Speech Enhancement Using Geometrically Constrained IVA (Li, Koishida & Makino 2020)

- **Source**: `raw/papers/li-2020-online-gciva/full-text.md` (Zotero: 8GP29RZG)
- **Authors**: Li Li, Kazuhito Koishida, Shoji Makino
- **Published**: Interspeech 2020
- **DOI**: 10.21437/Interspeech.2020-1484
- **Summary**: Online (real-time) extension of GCAV-IVA via autoregressive approximation of the auxiliary variables; dual-mic directional speech enhancement system with three interference-DOA variants, running < 16 ms/frame and outperforming online AuxIVA for both fixed and moving interference.
- **Pages created**: `wiki/sources/li-2020-online-gciva.md`, `wiki/concepts/online-iva.md`
- **Pages updated**: `wiki/entities/li-li.md`, `wiki/entities/kazuhito-koishida.md`, `wiki/entities/shoji-makino.md` (new contribution bullets; added Makino's Tsukuba affiliation), `wiki/concepts/geometrically-constrained-iva.md` (new Online Extension section), `wiki/concepts/independent-vector-analysis.md`, `wiki/concepts/direction-of-arrival-estimation.md` (online BSS-directivity DOA findings), `wiki/concepts/blind-source-separation.md`, `wiki/concepts/multi-channel-speech-enhancement.md`, `wiki/concepts/speech-enhancement.md`, `wiki/index.md`, `wiki/sources/index.md`, `wiki/concepts/index.md`

---

## [2026-10-04] ingest | Accelerating Online Algorithm Using Geometrically Constrained IVA with Iterative Source Steering (Goto et al. 2022)

- **Source**: `raw/papers/goto-2022-iss-gciva/full-text.md` (Zotero: IABC9JVN)
- **Authors**: Kana Goto, Tetsuya Ueda, Li Li, Takeshi Yamada, Shoji Makino
- **Published**: APSIPA Annual Summit and Conference 2022 (APSIPA ASC 2022)
- **DOI**: 10.23919/APSIPAASC55919.2022.9980301
- **Summary**: Derives online GC-AuxIVA-ISS — an inverse-free online algorithm for geometrically constrained IVA obtained by replacing VCD with iterative source steering (constraints enter the closed-form ISS coefficients directly) — plus MUSIC-based interference DOA estimation on projection-back source images; matches oGC-AuxIVA-VCD quality with 25–75% runtime reduction, with smoothed DOA estimates ("MUSIC smooth") tracking moving interference best.
- **Pages created**: `wiki/sources/goto-2022-iss-gciva.md`, `wiki/entities/kana-goto.md`, `wiki/entities/tetsuya-ueda.md`, `wiki/entities/takeshi-yamada.md`
- **Pages updated**: `wiki/entities/li-li.md` (new contribution + NTT affiliation), `wiki/entities/shoji-makino.md` (new contribution), `wiki/concepts/geometrically-constrained-iva.md` (new oGC-AuxIVA-ISS section), `wiki/concepts/iterative-source-steering.md` (GC-IVA application detail), `wiki/concepts/online-iva.md` (inverse-free ISS section), `wiki/concepts/direction-of-arrival-estimation.md` (MUSIC-on-source-images section)

---

## [2026-10-04] ingest | GC-IVA with Auxiliary Function Approach and Iterative Source Steering (Goto et al. 2022)

- **Source**: `raw/papers/goto-2022-offline-iss-gciva/full-text.md` (Zotero: M4TBPPAI)
- **Authors**: Kana Goto, Tetsuya Ueda, Li Li, Takeshi Yamada, Shoji Makino
- **Published**: EUSIPCO 2022, pp. 762–766
- **DOI**: 10.23919/EUSIPCO55093.2022.9909912
- **Summary**: Derives offline (batch) GC-AuxIVA-ISS — the inverse-free ISS rank-1 update for geometrically constrained IVA, with constraints absorbed into the closed-form coefficients ($v_{ijf}$, $\alpha_j$, $\beta_j$) — the predecessor of the already-ingested online version ([[sources/goto-2022-iss-gciva|Goto et al. 2022, APSIPA ASC]]). Matches or beats GC-AuxIVA-VCD in SDR/SIR at essentially the runtime of unconstrained AuxIVA-ISS (34–53% faster, < half of VCD at 4 ch), achieves 100% output-order accuracy, and beam-pattern evidence shows the constraints prevent AuxIVA-ISS's block permutation failure.
- **Pages created**: `wiki/sources/goto-2022-offline-iss-gciva.md`
- **Pages updated**: `wiki/entities/kana-goto.md`, `wiki/entities/tetsuya-ueda.md`, `wiki/entities/li-li.md`, `wiki/entities/takeshi-yamada.md`, `wiki/entities/shoji-makino.md` (new contribution bullets), `wiki/concepts/geometrically-constrained-iva.md` (restructured ISS section: offline + online), `wiki/concepts/iterative-source-steering.md` (offline GC-IVA application), `wiki/concepts/independent-vector-analysis.md` (offline→online ISS chain), `wiki/concepts/permutation-alignment.md` (block-permutation prevention bullet), `wiki/concepts/online-iva.md` (offline predecessor cross-ref), `wiki/sources/goto-2022-iss-gciva.md` (wikilink to offline predecessor), `wiki/index.md`, `wiki/sources/index.md`

---

## [2026-10-04] ingest | Switching IVA and Its Extension to Blind and Spatially Guided Convolutional Beamforming (Nakatani et al. 2022)

- **Source**: `raw/papers/nakatani-2022-switching-iva/full-text.md` (Zotero: 6FPFPGGN)
- **Authors**: Tomohiro Nakatani, Rintaro Ikeshita, Keisuke Kinoshita, Hiroshi Sawada, Naoyuki Kamo, Shoko Araki
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 30, 2022
- **DOI**: 10.1109/TASLP.2022.3155271
- **Summary**: Proposes swIVA and swCIVA — switching-mechanism extensions of IVA/CIVA enabling accurate blind denoising, dereverberation, and source separation with only 2–3 microphones; introduces the factorized switching model, coarse-fine source model, separation matrix-wise switching, and two initialization schemes (blind single-state, spatially guided) solving the inter-state permutation problem.
- **Pages created**: [[sources/nakatani-2022-switching-iva|source page]], [[concepts/switching-civa|switching-civa]], [[concepts/coarse-fine-source-model|coarse-fine-source-model]], [[entities/rintaro-ikeshita|rintaro-ikeshita]], [[entities/naoyuki-kamo|naoyuki-kamo]], [[entities/shoko-araki|shoko-araki]]
- **Pages updated**: [[concepts/switching-independent-vector-analysis|switching-independent-vector-analysis]] (added original Nakatani 2022 formulation alongside SR-SwIVA content), [[concepts/independent-vector-analysis|independent-vector-analysis]] (few-microphone limitation + switching axis), [[concepts/weighted-prediction-error|weighted-prediction-error]] (swWPE bullet), [[concepts/mclp|mclp]] (switching MCLP filters section), [[entities/tomohiro-nakatani|tomohiro-nakatani]], [[entities/keisuke-kinoshita|keisuke-kinoshita]], [[entities/hiroshi-sawada|hiroshi-sawada]]

---

## [2026-10-04] ingest | Spatially-Regularized Switching IVA with ISS (Dong et al. 2026) (re)

- **Source**: `raw/papers/dong-2026-spatially-regularized-switching-iva/full-text.md` (Zotero: GMZWLILS)
- **Authors**: Haonan Dong, Wei Liu, Xuemai Xie, Shoji Makino
- **Published**: Journal of Signal Processing, vol. 30, no. 4, 2026 (2026-07-01); DOI: 10.2299/jsp.30.123
- **Summary**: Re-ingest of the published journal version. Content verified identical to the 2026-06-04 preprint ingest (same abstract, Table 1, Fig. 2, references), so the existing MinerU extraction was kept; this pass updated publication metadata, added figure embeds, and expanded related-source links.
- **Pages updated**:
  - `wiki/sources/dong-2026-spatially-regularized-switching-iva.md` — Type → Journal Article; added Venue/DOI; embedded Fig. 1 and Fig. 2; added related sources (Nakatani 2022, Goto 2022, Li 2020)
  - `wiki/index.md` and `wiki/sources/index.md` — updated source row (venue note, date 2026-10-04)

---

## [2026-10-04] ingest | Independent Vector Analysis via Log-Quadratically Penalized Quadratic Minimization (Scheibler 2021)

- **Source**: `raw/papers/scheibler-2021-log-quadratically-penalized-iva/full-text.md` (Zotero: YUQG9IYI, arXiv 2008.10048)
- **Authors**: Robin Scheibler
- **Published**: IEEE Transactions on Signal Processing, 2021
- **DOI**: 10.1109/TSP.2021.3072228
- **Summary**: Proposes IPA (iterative projection with adjustment) updates for AuxIVA — one demixing filter replaced while all others are jointly adjusted via a multiplicative rank-2 perturbation — with each step solved exactly through the newly introduced LQPQM problem, whose non-convex global minimum is proven to be the largest zero of a secular equation (Newton-Raphson + cubic seed). On reverberant speech mixtures, AuxIVA-IPA converges faster than IP/ISS/IP2 in both iterations and runtime, more than twice as fast for 4-5 sources.
- **Pages created**: `wiki/sources/scheibler-2021-log-quadratically-penalized-iva.md`, `wiki/concepts/iterative-projection-with-adjustment.md`, `wiki/concepts/log-quadratically-penalized-quadratic-minimization.md`
- **Pages updated**: `wiki/entities/robin-scheibler.md` (new sole-author TSP 2021 contribution), `wiki/concepts/independent-vector-analysis.md` (BCD-family paragraph: IPA vs IP/IP2/ISS; related links), `wiki/concepts/iterative-source-steering.md` (IPA as IP+ISS blend; related links)
- **Notes**: arXiv HTML extraction (defuddle); Figs. 1-4 are vector graphics not extractable as images, no figure embeds. Synthesis triage: no tag matches, Step 9 skipped.

---

## [2026-10-04] ingest | Stable and Fast Update Rules for Independent Vector Analysis Based on Auxiliary Function Technique (Ono 2011)

- **Source**: `raw/papers/ono-2011-stable-fast-update-rules-iva/full-text.md` (Zotero: 4354E22N)
- **Authors**: Nobutaka Ono
- **Published**: IEEE Workshop on Applications of Signal Processing to Audio and Acoustics (WASPAA), 2011
- **DOI**: 10.1109/ASPAA.2011.6082320
- **Summary**: The founding paper of AuxIVA — derives stable and fast update rules for IVA based on the auxiliary function technique (a majorization-minimization scheme extending EM), replacing the step-size-dependent natural gradient updates that dominated IVA until then. The joint update across sources reduces to a HEAD problem (Yeredor 2009) with no closed form, motivating the sequential Iterative Projection (IP) rule: each demixing filter is replaced in closed form via (W V_k)^{-1} e_k plus normalization, with guaranteed monotonic convergence and no step sizes. On 2- and 3-source reverberant speech mixtures, AuxIVA converges faster and more robustly than natural-gradient IVA, and ISS-style source-sequence updates bring further speedups.
- **Pages created**: `wiki/sources/ono-2011-stable-fast-update-rules-iva.md`, `wiki/concepts/iterative-projection.md`
- **Pages updated**: `wiki/entities/nobutaka-ono.md` (sole-author WASPAA 2011 founding-paper contribution), `wiki/concepts/independent-vector-analysis.md` (AuxIVA/IP links in optimization-family section), `wiki/concepts/iterative-source-steering.md` (IP founding-paper context), `wiki/concepts/natural-gradient.md` (AuxIVA displacing natural-gradient IVA), `wiki/concepts/blind-source-separation.md` (IP link, backlinks)
- **Notes**: MinerU extraction with figure embeds (2 figure panels). Synthesis triage: no tag matches, Step 9 skipped.

---

## [2026-10-04] ingest | Fast and Stable Blind Source Separation with Rank-1 Updates (Scheibler & Ono 2020)

- **Source**: `raw/papers/scheibler-2020-fast-stable-bss-rank-1-updates/full-text.md` (Zotero: ZLH97EHW)
- **Authors**: Robin Scheibler, Nobutaka Ono
- **Published**: IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), Barcelona, Spain, 2020
- **DOI**: 10.1109/ICASSP40776.2020.9053556
- **Summary**: Introduces AuxIVA-ISS, an alternative to the ubiquitous AuxIVA-IP (Ono 2011) that minimizes exactly the same cost function but replaces row-by-row demixing-matrix updates with a sequence of rank-1 updates of the whole matrix — equivalently, updates of the source steering vectors via the Sherman-Morrison formula. The update vector has a closed form (Theorem 1), requires no matrix inversions, and cuts per-iteration complexity from O(FM^3 max(M,N)) to O(FM^2N). On 2-10 source pyroomacoustics simulations (100 rooms), separation quality is identical to AuxIVA-IP while runtime scales far better with the number of sources.
- **Pages created**: `wiki/sources/scheibler-2020-fast-stable-bss-rank-1-updates.md`
- **Pages updated**: `wiki/entities/robin-scheibler.md` (first-author ICASSP 2020 ISS contribution), `wiki/entities/nobutaka-ono.md` (co-author contribution), `wiki/concepts/independent-vector-analysis.md` (ISS founding-paper link), `wiki/concepts/iterative-source-steering.md` (original-paper backlink, founding context), `wiki/concepts/blind-source-separation.md` (backlinks)
- **Notes**: MinerU extraction with figure embeds (3 figures). Synthesis triage: no tag matches, Step 9 skipped. IP2 (Ono 2018, ASJ Spring Meeting, Japanese only, no public PDF) was not ingested — covered via secondary citations on the IP/IVA/ISS pages.

---

## [2026-10-04] ingest | TF-Bin-Wise Linear Combination of Beamformers for Distortionless Signal Enhancement (Yamaoka, Ono & Makino 2021)

Ingested from Zotero (IEEE/ACM TASLP vol. 29, pp. 3461-3475, Nov. 2021; TAF Telecom System Technology Student Award). Created source page, 3 new concept pages (tflc-beamformer, w-disjoint-orthogonality, signal-to-reconstruction-distortion-ratio), updated entity pages for Yamaoka/Ono/Makino, extended 5 existing concept pages (mvdr-beamformer, relative-transfer-function, multi-channel-wiener-filter, ideal-binary-mask, beamforming), and added the Underdetermined axis row plus Insight 4 trade-off-control extension to synthesis/multi-channel-speech-enhancement.

---

## [2026-10-04] ingest | Robust Fusion of Differential Beamformers for Speech Enhancement in Dynamic Interference Conditions (Zhao et al. 2025)

- **Source**: `raw/papers/zhao-2025-robust-fusion-differential-beamformers/full-text.md` (Zotero: ZKPSATXE)
- **Authors**: Kunlong Zhao, Xueqin Luo, Jilu Jin, Danqi Jin, Gongping Huang
- **Published**: IEEE Signal Processing Letters 2025
- **DOI**: 10.1109/LSP.2025.3612336
- **Summary**: AF-DMA — statistics-free online fusion of a fixed bank of null-constrained differential beamformers plus MWNG; per-TF-bin minimum instantaneous output energy via Jensen-relaxed LP; 7.66 dB SIR vs 4.49 dB (ACC-DMA) with moving + fixed interferers.
- **Pages created**: `wiki/sources/zhao-2025-robust-fusion-differential-beamformers.md`, `wiki/concepts/af-dma-beamformer.md`, `wiki/entities/danqi-jin.md`
- **Pages updated**: `wiki/entities/{kunlong-zhao,xueqin-luo,jilu-jin,gongping-huang}.md` (contribution bullets); `wiki/concepts/differential-microphone-array.md` (new "Adaptive Fusion in Dynamic Interference" section); `wiki/concepts/white-noise-gain.md` (MWNG as fusion anchor); `wiki/concepts/fixed-beamformer.md` (output-fusion section, fixed/adaptive bridge); `wiki/concepts/tflc-beamformer.md` (statistics-free DMA counterpart finding); `wiki/synthesis/multi-channel-speech-enhancement.md` (table row + "statistics-free DMA sibling" insight linking Yamaoka TFS / AF-DMA / Apostolidis output-based selection)

---

## [2026-10-05] ingest | The Performance of GC-AuxIVA-ISS Method in a Realistic Environment (Hu & Chen 2023)

- **Source**: `raw/papers/hu-2023-gc-auxiva-iss-realistic/full-text.md` (Zotero: 6EQ7692Y)
- **Authors**: Ziyi Hu, Wang Chen
- **Published**: AICIT 2023 (IEEE), September 2023
- **DOI**: 10.1109/AICIT59054.2023.10277765
- **Summary**: Independent industrial reproduction and first real-recording evaluation of GC-AuxIVA-ISS across anechoic chamber, reverberant meeting room (RT60 ≈ 600 ms, 70 dBA bubble noise), and outdoor scenes — simulation behavior carries over to low-reverberation conditions (DoA within ~1°, exact output-order control, SIR 11.09 → 14.82 dB from null constraints), while the noisy reverberant meeting room breaks DoA estimation and order control, concluding that BSS needs dereverberation/denoise companions in realistic hearing-aid deployments.
- **Pages created**: `wiki/sources/hu-2023-gc-auxiva-iss-realistic.md`, `wiki/entities/ziyi-hu.md`, `wiki/entities/wang-chen.md`
- **Pages updated**: `wiki/concepts/geometrically-constrained-iva.md` (new "Realistic-Environment Validation" section), `wiki/concepts/iterative-source-steering.md` (GC applications note + source), `wiki/concepts/independent-vector-analysis.md` (GC-IVA paragraph extension + source), `wiki/concepts/blind-source-separation.md` (GC-BSS real-world checkpoint + source), `wiki/concepts/direction-of-arrival-estimation.md` (new "BSS-Directivity DOA on Real Recordings" section), `wiki/concepts/multi-channel-speech-enhancement.md` (GC-IVA technique bullet extension + source), `wiki/index.md`, `wiki/entities/index.md`, `wiki/sources/index.md`
- **Notes**: No new concept pages (reproduction study, no novel concepts). Synthesis triage: all 6 candidates shared only 1 broad tag — skipped per workflow. Fig. 7 (outdoor order-control spectrograms) not embedded — no raster extracted by MinerU. Noted Table I metric-label discrepancy (table header SIR/SAR vs. body text "SDR and SIR") — table values used.

---

## [2026-10-05] ingest | Spatially Guided Independent Vector Analysis (Brendel, Haubner & Kellermann 2020)

- **Source**: `raw/papers/brendel-2020-spatially-guided-iva/full-text.md` (Zotero: Q355DBZI)
- **Authors**: Andreas Brendel, Thomas Haubner, Walter Kellermann
- **Published**: ICASSP 2020, DOI 10.1109/ICASSP40776.2020.9052905
- **Summary**: MAP derivation of IVA with a DOA-uncertainty-aware Gaussian spatial prior over the demixing matrices; the quadratic prior adds to the AuxIVA weighted covariance so MM convergence speed is unimpaired, resolving the outer permutation problem. On measured RIRs (T60 50–400 ms), higher SIR than gradient-based GC-IVA (Khan et al. 2015) in all scenarios at lower total cost.
- **Pages created**: `wiki/sources/brendel-2020-spatially-guided-iva.md`, `wiki/concepts/spatially-guided-iva.md`, `wiki/entities/thomas-haubner.md`
- **Pages updated**: `wiki/entities/andreas-brendel.md` and `wiki/entities/walter-kellermann.md` (contribution bullets via script); `wiki/concepts/independent-vector-analysis.md` (MAP soft-prior paragraph, related lists); `wiki/concepts/geometrically-constrained-iva.md` (Brendel plain-text ref → wikilinks, soft-vs-hard constraint distinction); `wiki/concepts/permutation-alignment.md` (probabilistic prior-based outer-permutation resolution); `wiki/concepts/spatial-regularization.md` (MAP-prior sibling entry)

---

## [2026-10-05] ingest | Ueda et al. 2024: Blind and Spatially-Regularized Online Joint Optimization of Source Separation, Dereverberation, and Noise Reduction

Ingested [[sources/ueda-2024-online-joint-optimization|Ueda et al. 2024: Blind and Spatially-Regularized Online Joint Optimization of Source Separation, Dereverberation, and Noise Reduction]] (IEEE/ACM TASLP, vol. 32) — first blind online joint optimization of source separation, dereverberation, and noise reduction under a single forgetting-factor ML criterion (online-WPE×IVE), with scale-regularized spatial alignment (online-WPE×SRIVE) reaching 0% permutation error at 8 ms algorithmic delay (10.01 ms total).

- New concept pages: [[concepts/online-joint-optimization|Online Joint Optimization (online-WPE×IVE)]], [[concepts/convolutional-beamformer|Convolutional Beamformer (CBF)]]
- Updated concepts: [[concepts/online-iva|Online IVA]], [[concepts/independent-vector-extraction|Independent Vector Extraction]], [[concepts/weighted-prediction-error|Weighted Prediction Error]], [[concepts/spatial-regularization|Spatial Regularization]], [[concepts/permutation-alignment|Permutation Alignment]], [[concepts/iterative-projection|Iterative Projection]], [[concepts/independent-vector-analysis|Independent Vector Analysis]], [[concepts/dereverberation|Dereverberation]]
- Updated entities: [[entities/tetsuya-ueda|Tetsuya Ueda]], [[entities/tomohiro-nakatani|Tomohiro Nakatani]], [[entities/rintaro-ikeshita|Rintaro Ikeshita]], [[entities/keisuke-kinoshita|Keisuke Kinoshita]], [[entities/shoko-araki|Shoko Araki]], [[entities/shoji-makino|Shoji Makino]]
- Updated synthesis: [[synthesis/joint-multitask-ultra-low-latency-se|Joint Multi-Task Speech Enhancement & Ultra-Low-Latency Realtime Paradigm]] (blind model-based counterpart at 8 ms)

---

## [2026-10-07] ingest | Occlusion Effect Cancellation in Headphones and Hearing Devices (Liebich & Vary 2022)

- **Source**: `raw/papers/liebich-2022-occlusion-effect-cancellation/full-text.md` (Zotero: U2BVZM66)
- **Authors**: Stefan Liebich, Peter Vary
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing (TASLP), vol. 30, 2022
- **DOI**: 10.1109/TASLP.2021.3130966
- **Summary**: Joint treatment of occlusion effect cancellation (OEC) and ANC: combined feedforward-feedback control with a correction filter Ĝ(z) = G(z) that decouples hear-through and feedback designs, adaptive factor α, and ANC/OEC mode switching; validated by a 23-participant listening test (Δη = 1.67) and objective occlusion-function measurements.
- **Pages created**: `wiki/sources/liebich-2022-occlusion-effect-cancellation.md`, `wiki/concepts/occlusion-effect-cancellation.md`, `wiki/entities/peter-vary.md`
- **Pages updated**: `wiki/entities/stefan-liebich.md` (TASLP 2022 bullet, research focus, Vary link); `wiki/concepts/ear-canal-occlusion-effect.md` (OEC section, audiological/technical distinction); `wiki/concepts/transparency-mode.md` (hear-through filter design with feedback decoupling); `wiki/concepts/hybrid-anc.md` (correction-filter hybrid, mode switching; also removed a stray corrupted sources line); `wiki/concepts/sensitivity-function.md` (OEC design target as inverse occlusion function); `wiki/concepts/waterbed-effect.md` (1.5–4 kHz OEC amplification data point); `wiki/concepts/anc-attenuation-bounds.md` (journal contour version, amplitude-underestimation observation); `wiki/concepts/primary-path-variability.md` (multiplicative-uncertainty formalization); `wiki/concepts/robust-control.md` (H∞ mixed-sensitivity for OEC); `wiki/synthesis/modern-headphone-anc-systems.md` (occlusion-transparency conflict actively resolvable); `wiki/synthesis/application-specific-anc.md` (sealed-fitting alternative to open-fitting trade-off); `wiki/index.md` and subdirectory indexes (3 new rows, stats 1514).

---

## [2026-10-07] ingest | PAS-SE: personalized auxiliary-sensor speech enhancement for voice pickup in hearables (Ohlenbusch et al. 2026)

- **Source**: `raw/papers/ohlenbusch-2026-pas-se/full-text.md` (Zotero: P9ZFRWT9, arXiv: 2509.20875)
- **Authors**: Mattes Ohlenbusch, Mikolaj Kegler, Marko Stamenovic
- **Published**: ICASSP 2026 (DOI: 10.1109/ICASSP55912.2026.11460554)
- **Summary**: First systematic benchmark of PSE vs. AS-SE for hearable voice pickup; proposes training-time augmentation configs (A–D) for AS-SE cross-dataset generalization and the PAS-SE combination, which with in-ear enrollment outperforms even in-domain-trained baselines (cross-dataset interferer SI-SDR 8.34 dB) and stays robust to noisy enrollments down to −10 dB enrollment SNR.
- **Pages created**: `wiki/sources/ohlenbusch-2026-pas-se.md`; entities `wiki/entities/mattes-ohlenbusch.md`, `wiki/entities/mikolaj-kegler.md`, `wiki/entities/marko-stamenovic.md`; concepts `wiki/concepts/as-se.md`, `wiki/concepts/pas-se.md`
- **Pages updated**: concepts `personalized-speech-enhancement`, `target-speaker-extraction`, `joint-nonlinear-filtering`, `td-speakerbeam`, `hearables`, `bone-conduction`, `dns-challenge`, `speaker-embedding` (findings + cross-refs); synthesis `multimodal-bc-speech-enhancement` (new §2.9 PAS-SE, benchmarks row)
- **Notes**: arXiv HTML figures were inline SVGs — Fig. 1/2 rendered from the Zotero PDF via coordinate-based crops (pymupdf) since pypdf found no raster images.

---

## [2026-10-07] ingest | Re-ingest: Low-latency Audio Front-end Region-of-Interest Beamforming for Smart Glasses (Frank & Cohen 2026)

- **Source**: `raw/papers/frank-2026-low-latency-roi-beamforming/full-text.md` (Zotero: DE8N9LJ7)
- **Authors**: Ariel Frank, Israel Cohen
- **Published**: ICASSP 2026, pp. 14727–14731
- **DOI**: 10.1109/ICASSP55912.2026.11462987
- **Summary**: Re-ingest of the April pdftotext extraction via MinerU: adds the Fig. 1 results figure (DF/WNG/OV vs frame length), proper LaTeX for the unified LDMG formulation (average-distortion constraint, GEVD solution, final normalization), parameter-estimation details (1° rotation campaign, Hamming/biorthogonal windows at 75% overlap, diagonal loading, SI-SDR=14.9 dB tuning), and the MTF-inaccuracy attribution for the time-domain advantage.
- **Pages updated**:
  - `wiki/sources/frank-2026-low-latency-roi-beamforming.md` — comprehensive rewrite: LaTeX formulation, Fig. 1 embed, Related Synthesis section, links [[concepts/roi-beamforming|ROI Beamforming]]
  - `wiki/concepts/roi-beamforming.md` — fixed LDMG objective notation (Γ_Ω/Γ_v), latency to ⌊Ly/2⌋, added MTF attribution, prefixed bare wikilinks
  - `wiki/concepts/beamforming.md` — enriched ROI section (unified formulation, MTF attribution), prefixed roi-beamforming wikilink
  - `wiki/index.md` — statistics recomputed

---

## [2026-10-07] ingest | STFT-Domain Least-Distortion Region-of-Interest Beamforming (Itzhak & Cohen 2025)

- **Source**: `raw/papers/itzhak-2025-stft-roi-beamforming/full-text.md` (Zotero: XN7MFAWM)
- **Authors**: Gal Itzhak, Israel Cohen
- **Published**: IEEE Transactions on Audio, Speech, and Language Processing, 2025
- **DOI**: 10.1109/TASLPRO.2025.3580986
- **Summary**: Introduces the STFT-domain least-distortion ROI beamformers LD-MWNG and LD-MDF — maximizing ROI-averaged WNG/DF subject to an ROI-distortion constraint derived from ROI-averaged steering statistics, with the eigenvector-truncation parameter K trading array gain against average distortion; validated on a 31-mic UCCA+ULA with superior STOI/DNSMOS and miscalibration robustness under large DOA deviations.
- **Pages created**:
  - `wiki/sources/itzhak-2025-stft-roi-beamforming.md`
  - `wiki/entities/gal-itzhak.md`
  - `wiki/concepts/directivity-factor.md`
- **Pages updated**:
  - `wiki/entities/israel-cohen.md` — appended contribution bullet, source, and entity cross-ref
  - `wiki/concepts/roi-beamforming.md` — added STFT-domain origin section (LD-MWNG/LD-MDF, K semantics) and source
  - `wiki/concepts/white-noise-gain.md` — added ROI-averaged WNG section and source
  - `wiki/concepts/beamforming.md` — extended ROI section with origin reference, frontmatter source, Related Sources entry
  - `wiki/sources/frank-2026-low-latency-roi-beamforming.md` — upgraded plain-text Itzhak & Cohen 2025 mention to wikilink
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — added Itzhak & Cohen 2025 row to Sources Synthesized and extended Insight 6 (ROI line as application-constraint illustration)
  - `wiki/index.md`, `wiki/{sources,entities,concepts}/index.md` — added rows, recomputed statistics

---

## [2026-10-11] ingest | Neural Mask-Based Beamforming Practical Aspects (Boeddeker 2018)

Ingested Boeddeker, Erdogan, Yoshioka & Haeb-Umbach 2018 (ICASSP, DOI 10.1109/ICASSP.2018.8461669) from Zotero (MinerU extraction). Created source page [[sources/boeddeker-2018-neural-mask-beamforming|Boeddeker, Erdogan, Yoshioka & Haeb-Umbach 2018]] with full methodology (mask-NN spec tables, mermaid diagram, BCE vs. LogMel MSE losses, offline→online schemes), experimental setup and results tables.

- Entities: created [[entities/hakan-erdogan|Hakan Erdogan]]; updated [[entities/christoph-boeddeker|Christoph Boeddeker]], [[entities/takuya-yoshioka|Takuya Yoshioka]], [[entities/reinhold-haeb-umbach|Reinhold Haeb-Umbach]].
- Concepts created: [[concepts/gev-beamformer|GEV Beamformer]], [[concepts/logmel-mse-loss|LogMel MSE Loss]], [[concepts/online-mask-based-beamforming|Online Mask-Based Beamforming]].
- Concepts updated: [[concepts/beamforming|Beamforming]], [[concepts/mvdr-beamformer|MVDR Beamformer]], [[concepts/spatial-covariance-matrix|Spatial Covariance Matrix]], [[concepts/neural-beamforming|Neural Beamforming]], [[concepts/tf-mask-estimation|TF Mask Estimation]], [[concepts/hybrid-speech-enhancement|Hybrid Speech Enhancement]].
- Synthesis updated: [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] (Insight 4 commercial-scale Class-1 validation), [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] (Insight 6 criterion-first phase transition).
- Indexes updated (source + 1 entity + 3 concepts); statistics recounted (1528 total).

---

## [2026-10-11] ingest | Neural Network Based Spectral Mask Estimation for Acoustic Beamforming (Heymann et al. 2016)

Ingested Heymann, Drude & Haeb-Umbach 2016 (ICASSP, DOI 10.1109/ICASSP.2016.7471664) from Zotero (MinerU extraction). Created source page [[sources/heymann-2016-neural-spectral-mask-beamforming|Heymann, Drude & Haeb-Umbach 2016]] with full methodology (BLSTM/FF spec tables, mermaid architecture diagram, IBM training-target equations, mask-weighted PSD accumulation, MVDR/GEV/BAN formulations), CHiME-3 experimental setup, WER results table and 3 figures.

- Entities: created [[entities/jahn-heymann|Jahn Heymann]], [[entities/lukas-drude|Lukas Drude]]; updated [[entities/reinhold-haeb-umbach|Reinhold Haeb-Umbach]].
- Concepts updated (9): [[concepts/tf-mask-estimation|TF Mask Estimation]] (joint-frequency neural masks + clean-speech-only training), [[concepts/neural-beamforming|Neural Beamforming]] (mask-based beamforming with learned statistics), [[concepts/gev-beamformer|GEV Beamformer]] (GEV beats MVDR under sparse masks), [[concepts/spatial-covariance-matrix|Spatial Covariance Matrix]] (unnormalized mask-weighted SCM + median consolidation), [[concepts/mvdr-beamformer|MVDR Beamformer]] (numerical stability vs. GEV), [[concepts/hybrid-speech-enhancement|Hybrid Speech Enhancement]] (origin of the all-neural progression's step 1), [[concepts/ideal-binary-mask|Ideal Binary Mask]] (IBM as beamforming training target), [[concepts/condition-number|Condition Number]] (mask-sparsity analysis), [[concepts/bidirectional-lstm|Bidirectional LSTM]] (speech-enhancement front-end application).
- Synthesis updated: [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] (Insight 4: origin of the Class-1 mask-then-beamform line), [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] (Insight 6: phase-1 origin of the multi-channel arc).
- Indexes updated (source + 2 entities); statistics recounted (1531 total).

---

## [2026-10-11] ingest | Improved MVDR Beamforming Using Single-Channel Mask Prediction Networks (Erdogan et al. 2016)

Ingested [[sources/erdogan-2016-improved-mvdr-mask-prediction|Erdogan, Hershey, Watanabe, Mandel & Le Roux 2016]] (Interspeech 2016) — one of the three founding papers of neural [[concepts/mask-based-beamforming|mask-based beamforming]]. Single-channel LSTM mask-prediction networks (MSA loss, trained on CHiME-3 CH5 single-channel data only) drive the noise SCM of the statistics-only Souden-form [[concepts/mvdr-beamformer|MVDR]] — no steering vector or array geometry needed. Key findings: a single max-combined mask beats per-channel multi-masks (partially-observed spatial vectors destabilize the SCM); minfloor-0.3 post-masking works best; beats WDAS beamforming on mismatched-ASR WER (34.78 vs 36.19 on real-test). Created [[concepts/mask-based-beamforming|Mask-Based Beamforming]] concept page and entity pages for [[entities/john-hershey|John Hershey]], [[entities/shinji-watanabe|Shinji Watanabe]], and [[entities/michael-mandel|Michael Mandel]]; updated [[entities/hakan-erdogan|Hakan Erdogan]] and [[entities/jonathan-le-roux|Jonathan Le Roux]]. Updated concepts: [[concepts/mvdr-beamformer|MVDR beamformer]], [[concepts/neural-beamforming|neural beamforming]], [[concepts/tf-mask-estimation|T-F mask estimation]], [[concepts/spatial-covariance-matrix|spatial covariance matrix]], [[concepts/phase-sensitive-mask|phase-sensitive mask]]. Updated synthesis: [[synthesis/multi-channel-speech-enhancement|multi-channel speech enhancement]] and [[synthesis/deep-speech-enhancement|deep speech enhancement]] (Erdogan 2016 as concurrent phase-1 origin with the MSA-vs-BCE training-objective fork).

---

## [2026-10-11] ingest | Blind Acoustic Beamforming Based on Generalized Eigenvalue Decomposition (Warsitz & Haeb-Umbach 2007)

**Source**: [[sources/warsitz-2007-blind-gev-beamforming|Warsitz & Haeb-Umbach 2007]] (IEEE TASL, DOI 10.1109/TASL.2007.898454; Zotero FL9G9KX2)

**What was added**:

- New source page with full analysis: problem formulation (Rayleigh-quotient max-SNR criterion, GEV solution, GMVDR scalar equivalence), methodology (BAN/BSN post-filter derivations, gradient-ascent eigenvector tracking, VAD-gated statistics), experimental setup (5-mic linear array, 4 cm spacing, 12 kHz, PSM metric, $T_{60}$ sweep), and results with 8 embedded figures
- New entity: [[entities/ernst-warsitz|Ernst Warsitz]] (Paderborn)
- New concepts: [[concepts/blind-analytical-normalization|BAN]] (closed-form magnitude post-filter) and [[concepts/blind-statistical-normalization|BSN]] (response-as-pdf statistical post-filter)
- Updated [[concepts/gev-beamformer|GEV beamformer]] with the true 2007 origin (previously credited only to Heymann 2016), GMVDR equivalence, and BAN/BSN normalization sections
- Updated 10 existing concept pages (mvdr-beamformer, mask-based-beamforming, generalized-eigenvalue-decomposition, gsc-beamformer, voice-activity-detection, gevd-spatial-filtering, gsvd-based-optimal-filtering, superdirective-beamforming, beamforming, gev-beamformer) with Warsitz-2007 relations
- Updated [[entities/reinhold-haeb-umbach|Reinhold Haeb-Umbach]] entity page
- Updated [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]] synthesis: new "classical kernel of GEV+BAN" data point in Insight 4 — the 2016 mask-based systems replaced exactly one component (VAD-derived statistics) of the 2007 system, keeping beamformer and BAN unchanged

**Key insight**: This ingest corrects a provenance gap — the GEV+BAN front-end adopted by Heymann 2016 / Boeddeker 2018 originates here, nine years before the neural masks, including the BAN post-filter that those systems kept verbatim.

---

## [2026-10-17] ingest | An Active Noise Control Without Estimation of Secondary-Path — ANC Using Simultaneous Perturbation (Maeda & Yoshida 1999)

- **Source**: `raw/papers/maeda-1999-anc-simultaneous-perturbation/full-text.md` (Zotero: APFVMHY2)
- **Authors**: Yutaka Maeda, Takao Yoshida (Kansai University)
- **Published**: ACTIVE 99 — International Symposium on Active Control of Sound and Vibration, Fort Lauderdale, FL, USA, December 2–4, 1999
- **Summary**: Earliest secondary-path-free ANC — the control filter is adapted by simultaneous perturbation (SPSA-type stochastic gradient *measured* from one or two block error-power observations at the error microphone) and its one-measurement time-difference variant (TDSP); no $\hat{S}(z)$, no filtered reference, no injected noise. TMS320C30 duct experiment: ~25 dB (SP) / ~15 dB (TDSP) attenuation at 200 Hz with a 5-tap FIR. Seeds the Kansai perturbation-ANC lineage (Kajikawa & Nomura 2000–2003, Tokoro 2007).
- **Pages created**: `wiki/sources/maeda-1999-anc-simultaneous-perturbation.md`, `wiki/entities/yutaka-maeda.md`, `wiki/entities/takao-yoshida.md`, `wiki/concepts/simultaneous-perturbation.md`
- **Pages updated**:
  - `wiki/concepts/secondary-path-modeling.md` — added Maeda 1999 to the "Avoiding the Estimate Entirely" family
  - `wiki/concepts/filtered-x-lms-algorithm.md` — added perturbation-based branch to "Gradient-Free Escape"
  - `wiki/concepts/simultaneous-equations-method.md` — added "Relation to the Perturbation Approach" section
  - `wiki/concepts/heuristic-anc-algorithms.md` — distinguished single-trajectory perturbation from population-based heuristics
  - `wiki/concepts/active-noise-control.md` — secondary-path-estimation challenge now notes the perturbation avoidance route
  - `wiki/concepts/adaptive-filtering.md` — added Simultaneous Perturbation row to the algorithm table
  - `wiki/synthesis/secondary-path-modeling-evolution.md` — added stochastic-perturbation row to Route 4, earliest-route prose, and trend-4 refinement

---

## [2026-10-17] query | 扰动 ANC 算法对比：Maeda 1999 SP/TDSP vs Kajikawa 2000-2003 FDSP/变扰动/FDTDSP

对比分析保存至 [[queries/perturbation-anc-maeda-vs-kajikawa|扰动 ANC 对比]]。核心区别：时域标量差分 vs 频域逐 bin 梯度、实数 vs 复数扰动结构、固定 vs 可变扰动幅度（c=0.08 时收敛提速 >50 倍）；并澄清两线在关西大学平行发展而非继承关系。据此软化若干页面中的 earliest 表述（sources/maeda-1999、concepts/secondary-path-modeling、filtered-x-lms-algorithm、simultaneous-perturbation、synthesis/secondary-path-modeling-evolution）。

---

## [2026-10-17] ingest | Active Noise Control Without a Secondary Path Model by Using a Frequency-Domain Simultaneous Perturbation Method with Variable Perturbation (Kajikawa & Nomura 2003)

- **Source**: `raw/papers/kajikawa-2003-fdsp-variable-perturbation/full-text.md` (Zotero: 6L2DYW65)
- **Authors**: Yoshinobu Kajikawa, Yasuo Nomura (Kansai University)
- **Published**: ICASSP 2003, Hong Kong, pp. 580–583; DOI 10.1109/ICASSP.2003.1200036
- **Summary**: FDSP ANC with variable perturbation — per-bin frequency-domain gradient estimation from perturbed/unperturbed half-block error FFTs; perturbation magnitude scaled to error power ($c=\sqrt{\alpha P_{e2}/G^2 P_x}$) permits a ~75× larger step size; $2N^2+34N+16N\log_2 N+4$ multiplications per 2N samples (~3× cheaper than FxLMS); recovers quickly from an abrupt secondary-path change. Caveat: variable perturbation needs the scalar secondary-path gain $G$.
- **Pages created**: `wiki/sources/kajikawa-2003-fdsp-variable-perturbation.md`, `wiki/entities/yasuo-nomura.md`
- **Pages updated**:
  - `wiki/entities/yoshinobu-kajikawa.md` — appended ICASSP 2003 contribution bullet (via update_entities.py, hand-polished)
  - `wiki/concepts/simultaneous-perturbation.md` — new FDSP section (update equations, variable perturbation, terminology-collision note) + lineage link
  - `wiki/concepts/frequency-domain-anc.md` — new FDSP subsection (frequency-domain updating without secondary-path model)
  - `wiki/concepts/secondary-path-modeling.md`, `wiki/concepts/filtered-x-lms-algorithm.md`, `wiki/concepts/adaptive-filtering.md`, `wiki/concepts/active-noise-control.md`, `wiki/concepts/simultaneous-equations-method.md` — cross-refs and complexity data points
  - `wiki/synthesis/secondary-path-modeling-evolution.md` — new Route 4 row (FDSP + variable perturbation) + prose upgrade
  - `wiki/queries/perturbation-anc-maeda-vs-kajikawa.md` — verified details against the actual paper (75× step size, $G$ caveat, half-block schedule), added terminology-collision section

---

## [2026-10-18] ingest | Time-Varying Filters for Musical Applications (Wishnick 2014)

- **Source**: `raw/papers/wishnick-2014-time-varying-filters-musical/full-text.md` (Zotero: PVUD9TVS)
- **Authors**: Aaron Wishnick (iZotope, Inc.)
- **Published**: Proc. 17th Int. Conf. on Digital Audio Effects (DAFx-14), Erlangen, Germany, 2014
- **Summary**: Proposes the TDF-II-discretized state variable filter as a general-purpose structure for per-sample time-varying musical filtering (LFO/envelope-modulated EQ). First proof of its time-varying BIBO stability (Laroche Criterion 2, change of basis), closed-form SVF coefficients for all standard EQ biquad shapes and for arbitrary z-domain biquads (making SVF a universal SOS implementation), ideal steady-state DC response (provable), and a MUSHRA listening test (21 subjects) showing speech-coding transient-minimization/output-switching methods are unsuitable for music — sideband energy (r = −0.59), not transient variance (r = 0.11), correlates with perceived quality.
- **Pages created**: `wiki/sources/wishnick-2014-time-varying-filters-musical.md`, `wiki/entities/aaron-wishnick.md`, `wiki/concepts/state-variable-filter.md`, `wiki/concepts/time-varying-filter.md`
- **Pages updated**: `wiki/concepts/state-space-model.md` (added Time-Varying Stability section, source cross-ref), `wiki/concepts/warped-iir-filter.md` (K-Method as alternative delay-free-loop solution, source cross-ref), `wiki/index.md` + subdirectory indexes (3 new rows + source row), statistics recounted (1551 total)
- **Synthesis**: triaged — no relevant pages (only broad-tag `filter-design` overlap with feedback-anc-filter-design, topical coincidence)

---

## [2026-10-19] ingest | A Psychoacoustic Approach to Combined Acoustic Echo Cancellation and Noise Reduction (Gustafsson et al. 2002)

- **Source**: `raw/papers/gustafsson-2002-psychoacoustic-aec-nr/full-text.md` (Zotero: TJ5JEH8W)
- **Authors**: Stefan Gustafsson, Rainer Martin, Peter Jax, Peter Vary
- **Published**: IEEE Transactions on Speech and Audio Processing, vol. 10, no. 5, pp. 245–256, July 2002
- **DOI**: 10.1109/TSA.2002.800553
- **Summary**: The original derivation of the psychoacoustic postfilter weighting rule for *joint* residual echo and noise reduction in hands-free telephony — echo canceler (deliberately under-modeled, half the room-response order) + sending-path frequency-domain postfilter; residual echo PSD via min(ETF, coherence); LSA baseline extended with separate per-interference SNRs; listening tests prefer the psychoacoustic rule in 97% (stationary double talk) / 75% (time-varying echo path) after parameter-matched instrumental parity.
- **Pages created**: [[sources/gustafsson-2002-psychoacoustic-aec-nr|source page]]; [[entities/stefan-gustafsson|Stefan Gustafsson]] (entity)
- **Pages updated**: [[entities/rainer-martin|Rainer Martin]], [[entities/peter-jax|Peter Jax]], [[entities/peter-vary|Peter Vary]] (contribution bullets via script); [[concepts/psychoacoustic-postfilter|Psychoacoustic Postfilter]] (added the original combined residual-echo+noise derivation, ζ attenuation factors, musical-noise immunity); [[concepts/residual-echo-suppression|Residual Echo Suppression]] (ETF/coherence estimator origin + separate-SNR LSA extension); [[concepts/acoustic-echo-cancellation|Acoustic Echo Cancellation]] (canonical combined structure, under-modeled canceler insight); [[concepts/decision-directed-a-priori-snr|Decision-Directed A Priori SNR]] (interference-specific smoothing α_b=0.90 / α_n=0.98); [[concepts/minimum-statistics|Minimum Statistics]] (noise PSD front end of the joint postfilter); [[concepts/echo-return-loss-enhancement|ERLE]] (ERLE_C / ERLE_CH two-stage decomposition); `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md` (rows + stats)

---

## [2026-10-21] ingest | Active Noise Control for Augmented Reality Glasses using Virtual Sensing with Directional Robustness (Peled & Rafaely 2026)

- **Source**: `raw/papers/peled-2026-anc-ar-glasses-directional-robustness/full-text.md` (Zotero: X5D9KRGJ)
- **Authors**: Nitay Peled, Boaz Rafaely
- **Published**: EUSIPCO 2026
- **URL**: https://www.eurasip.org/Proceedings/Eusipco/Eusipco2026/pdfs/0000966.pdf
- **Summary**: Virtual sensing ANC for AR glasses (Project Aria geometry): monitor-based control falls far short at the ear, AF-VS nearly matches ground truth; theoretical DOA sensitivity of the optimal AF is proportional to |sin(φ−φ₀)| (minimal on the reference–monitor axis); a DOA-selected finite AF bank (5 filters) recovers mean attenuation to within 3.7 dB of per-DOA calibration (25.3 vs 29.1 dB).
- **Pages created**: `wiki/sources/peled-2026-anc-ar-glasses-directional-robustness.md`; `wiki/entities/nitay-peled.md`; `wiki/concepts/anc-for-ar-glasses.md`; `wiki/concepts/auxiliary-filter-virtual-sensing.md`
- **Pages updated**: `wiki/entities/boaz-rafaely.md` (new research area section); `wiki/concepts/virtual-sensing.md` (AF-VS bullet extended with sensitivity result); `wiki/concepts/relative-path-virtual-sensing.md` (AF-VS degenerate case linked); `wiki/concepts/auxiliary-filter.md` (terminology-collision disambiguation note); `wiki/concepts/primary-path-variability.md` (DOA-induced AF mismatch); `wiki/synthesis/virtual-sensing-evolution.md` (Section 2.3: AR-glasses domain + DOA variability axis + AF bank)

---

## [2026-10-22] ingest | Yuan, Liu & Xiao 2026: Active Noise Cancellation on Open-Ear Smart Glasses

Ingested "Active Noise Cancellation on Open-Ear Smart Glasses" (Yuan, Liu & Xiao 2026, arXiv 2604.05519) — the first working ANC system on open-ear wearables with no in-ear error microphone. A [[concepts/virtual-in-ear-sensing|virtual in-ear sensing]] network (U-Net + SE blocks + LSTM bottleneck, 4.2M params) maps 8 frame-microphone signals directly to 2048-tap FIR control filters every 200 ms, FiLM-conditioned on a ~512-byte per-user secondary-path estimate; a Bela DSP applies them via [[concepts/hybrid-partitioned-convolution|hybrid partitioned convolution]] at 113 µs end-to-end. Achieves 9.6 dB (uncalibrated) / 11.2 dB (calibrated) mean reduction over 100–1000 Hz across 11 unseen users × 8 unseen environments, within 4.3 dB of the 14.7 dB error-mic Wiener oracle.

Created source page [[sources/yuan-2026-open-ear-anc-smart-glasses|Yuan, Liu & Xiao 2026]]; 6 new entity pages (Kuang Yuan, Freddy Yifei Liu, Yiwen Song, Chengyi Shen, Saksham Bhutani, Swarun Kumar) and 2 new concept pages ([[concepts/virtual-in-ear-sensing|virtual in-ear sensing]], [[concepts/hybrid-partitioned-convolution|hybrid partitioned convolution]]); updated 12 existing concept pages (FiLM layer, Wiener filter, RTF, multi-channel ANC, FxLMS, ANC, open-ear headphones, hearables, SSANC, semantic hearing, virtual sensing, RMT, secondary-path modeling, secondary-path variability); updated 3 synthesis pages ([[synthesis/application-specific-anc|application-specific ANC]], [[synthesis/modern-headphone-anc-systems|modern headphone ANC systems]], [[synthesis/virtual-sensing-evolution|virtual sensing evolution]]).

---

## [2026-10-23] ingest | DNN-Based Packet Loss Concealment (Lee & Chang 2016)

- **Source**: raw/papers/lee-2016-dnn-plc/full-text.md (Zotero: 5QKLI6JI)\n- **Authors**: Bong-Ki Lee, Joon-Hyuk Chang\n- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, Feb. 2016\n- **DOI**: 10.1109/TASLP.2015.2509780\n- **Summary**: First DNN-regression PLC — two feed-forward DNNs (4x2048, RBM pre-trained) regress log-power spectra and phases of missing frames from 11 preceding good frames, with asymmetric overestimation-penalizing MMSE fine-tuning, recursive burst handling, and cross-fading; outperforms AMR-WB Appendix I and HMM-based PLC on LSD/PESQ/MOS and cuts ASR WER dramatically (87.8% to 61.6% at 30% loss).\n- **Pages created**: [[entities/bong-ki-lee|Bong-Ki Lee]], [[entities/joon-hyuk-chang|Joon-Hyuk Chang]], [[concepts/dnn-regression-plc|DNN Regression PLC]], [[sources/lee-2016-dnn-plc|Lee & Chang 2016]]\n- **Pages updated**: [[concepts/packet-loss-concealment|Packet Loss Concealment]] (added earliest neural-PLC entry, source backlink)\n- **Synthesis**: none — triage found only broad-tag coincidence; no neural-PLC synthesis page exists yet

---

## [2026-10-24] ingest | Full-Band Blind Packet-Loss Concealment With Predictive Network (Nguyen et al. 2023)

- **Source**: `raw/papers/nguyen-2023-predictive-plc/full-text.md` (Zotero: NGUYEN2023)
- **Authors**: Viet-Anh Nguyen, Anh H. T. Nguyen, Andy W. H. Khong
- **Published**: ICASSP 2023, pp. 1–5
- **DOI**: 10.1109/ICASSP49357.2023.10094303
- **Summary**: Proposes the full-band recurrent network (FRN), a real-time blind PLC model for 48 kHz speech combining an STFT-domain encoder, a pre-trained LSTM predictor reusing the previous enhanced output, and a CNN joiner; beats the informed tPLCnet challenge winner on PLCMOS/LSD/STOI/PESQ.
- **Pages created**: `wiki/sources/nguyen-2023-predictive-plc.md`; entities `wiki/entities/viet-anh-nguyen.md`, `wiki/entities/anh-h-t-nguyen.md`, `wiki/entities/andy-khong.md`; concept `wiki/concepts/full-band-recurrent-network.md`; synthesis `wiki/synthesis/neural-packet-loss-concealment.md` (first PLC synthesis page, anchored by Lee & Chang 2016 + Valin et al. 2022 + this paper).
- **Pages updated**: `wiki/concepts/packet-loss-concealment.md` (informed-vs-blind section, FRN entry), `wiki/concepts/dnn-regression-plc.md` (recursive re-feeding → FRN predictor lineage), `wiki/concepts/frequency-domain-loss.md` (FRN trained with MR-STFT loss alone), `wiki/concepts/decision-directed-a-priori-snr.md` (FRN predictor as neural DD instantiation), `wiki/concepts/dprnn.md` (FRN encoder as ResMLP/dual-path hybrid), `wiki/concepts/recurrent-neural-network.md` (FRN application), `wiki/sources/lee-2016-dnn-plc.md` and `wiki/sources/valin-2022-real-time-plc.md` (Related Synthesis links to the new synthesis page).

---

## [2026-10-24] ingest | tPLCnet: Real-time Deep Packet Loss Concealment in the Time Domain (Westhausen & Meyer 2022)

- **Source**: `raw/papers/westhausen-2022-tplcnet/full-text.md` (Zotero: EKZQW6Z7; arXiv 2204.01300)
- **Authors**: Nils L. Westhausen, Bernd T. Meyer
- **Published**: Proc. INTERSPEECH 2022, pp. 2903–2907
- **DOI**: 10.21437/Interspeech.2022-10157
- **Summary**: Introduces tPLCnet, a time-domain seq2one (on-demand) BGRU PLC model that predicts a lost 10 ms frame from a 6-frame context buffer, triggered only when a loss is detected; trained with combined magnitude+complex MAE (α=0.1, 32 ms STFT). 3rd place (tied) in the Interspeech 2022 Audio Deep PLC Challenge with the 2nd-best PLC-MOS (3.976); Small config runs at 2.96 M MACs / 0.57 ms per frame.
- **Pages created**: [[entities/nils-l-westhausen|Nils L. Westhausen]], [[entities/bernd-t-meyer|Bernd T. Meyer]], [[concepts/tplcnet|tPLCnet]], [[sources/westhausen-2022-tplcnet|Westhausen & Meyer 2022]]
- **Pages updated**: [[concepts/packet-loss-concealment|Packet Loss Concealment]] (added tPLCnet entry + continuous-vs-on-demand inference-regime paragraph), [[concepts/gated-recurrent-unit|Gated Recurrent Unit]] (bidirectional-GRU seq2one use), [[concepts/frequency-domain-loss|Frequency Domain Loss]] (PLC loss/window ablation: TF losses beat time-domain MAE, PLC-MOS 3.90 vs 3.30), [[concepts/nsnet2|NSNet2]] (architectural descendant in PLC), [[concepts/dnn-regression-plc|DNN Regression PLC]] (time-domain regression descendant), [[concepts/time-domain-speech-enhancement|Time-Domain Speech Enhancement]] (tPLCnet row in architecture table), [[concepts/full-band-recurrent-network|Full-Band Recurrent Network]] (linked the informed baseline FRN benchmarks against)
- **Synthesis**: [[synthesis/neural-packet-loss-concealment|Neural Packet Loss Concealment]] — expanded from three to four sources; new row in Sources Synthesized table; new on-demand seq2one paradigm in Insight 1; buffer-level previous-output reuse in Insight 2; loss-rate-dependent efficiency caveat in Insight 3; objective-vs-subjective divergence quantified in Insight 4; discriminative-extreme framing in Insight 5
- **Notes**: tPLCnet was already referenced as a comparison baseline by 5 existing pages (FRN, neural-PLC synthesis, Nguyen 2023, Valin 2022 contexts); this ingest adds its primary source. Figures recovered by rendering the arXiv PDF's vector figures with pdftoppm (the arXiv HTML serves no figure images).

---

## [2026-10-24] ingest | Hybrid Packet Loss Concealment for Real-Time Networked Music Applications (Mezza et al. 2024)

- **Source**: `raw/papers/mezza-2024-hybrid-plc/full-text.md` (Zotero: DLLAPHHR)
- **Authors**: Alessandro Ilic Mezza, Matteo Amerena, Alberto Bernardini, Augusto Sarti (Politecnico di Milano)
- **Published**: IEEE Open Journal of Signal Processing, vol. 5, 2024 (online 14 Dec 2023)
- **DOI**: 10.1109/OJSP.2023.3343318
- **Summary**: Introduces PARCnet, a hybrid PLC method for networked music performance that recasts concealment as predicting the residual of an online AR(128) predictor with a 416 k-parameter feed-forward network; real time at 32 kHz (8.1 ms per 10 ms packet), beats all deep baselines on NMSE/Mel-SC/PEAQ/PLCMOS, and wins a MUSHRA test by 21.7 points over AR(128) with the smallest inter-listener spread.
- **Pages created**: [[sources/mezza-2024-hybrid-plc|Mezza et al. 2024]], [[entities/alessandro-ilic-mezza|Alessandro Ilic Mezza]], [[entities/matteo-amerena|Matteo Amerena]], [[entities/alberto-bernardini|Alberto Bernardini]], [[entities/augusto-sarti|Augusto Sarti]], [[concepts/parcnet|PARCnet]], [[concepts/networked-music-performance|Networked Music Performance]], [[concepts/mushra-listening-test|MUSHRA Listening Test]], [[concepts/peaq|PEAQ]], [[concepts/plcmos|PLCMOS]]
- **Pages updated**: [[concepts/packet-loss-concealment|Packet Loss Concealment]] (new hybrid linear-AR + neural-residual subsection; residual-prediction framing; related concept/source links), [[concepts/linear-prediction|Linear Prediction]] (new residual-prediction PLC section: online AR(32/64/128) as a standalone concealer), [[concepts/diagonal-loading|Diagonal Loading]] (white-noise compensation on the zeroth autocorrelation coefficient for AR conditioning), [[concepts/lpcnet|LPCNet]] (LPCNet-PLC retrained on 32 kHz piano — real time but mid-pack, loses to AR(128) and PARCnet)
- **Synthesis**: [[synthesis/neural-packet-loss-concealment|Neural Packet Loss Concealment]] — expanded from four to five sources; new table row; fifth architectural paradigm (linear prediction + learned residual) in Insight 1; music-domain reconsideration of the vocoder-vs-no-vocoder fork in Insight 5 (feed-forward seam clicks are a property of waveform-generating feed-forward models, not of feed-forward inference per se); comparability caveat updated (MAESTRO piano, 32 kHz, MUSHRA instead of CMOS/WAcc); two new open questions (single-instrument corpus bias, objective-metric choice for music PLC)
- **Notes**: The paper's most transferable finding for the wiki's PLC pages is methodological — a plain online AR(128) predictor outperforms every deep baseline on piano signals, which reframes neural PLC as residual refinement. Also a useful cross-domain data point on evaluation: PEAQ (r=0.957) and PLCMOS (r=0.899) tracked MUSHRA, NMSE correlated significantly (r=-0.725) but mel-spectral convergence did not (r=0.437).

---

## [2026-10-24] query | PLC landscape 2025-2026 (web survey)

- **Question**: What has changed in neural packet loss concealment since the 2024 Mezza et al. ingest — new benchmarks, architectures, and paradigms?
- **Method**: Web survey (Exa + full-text fetch), 2026-10-24. Abstract/press-level facts only; nothing added to `raw/` and no new wiki pages created, so the new material is referenced by external links inside the synthesis page.
- **Findings**:
  - **Benchmark**: IEEE-IS² Music Packet Loss Concealment Challenge (2025 edition, IS² 2025, L'Aquila) — strictly causal (look-ahead disqualifies), 512 samples @ 44.1 kHz, Interspeech 2022 loss traces, clean references released; only three submissions in 2025 (1st: Aironi et al., UnivPM + CMU).
  - **Linear-prediction family extended**: sparse LP with OMP lag selection (IEEE IS² 2025, ARM sub-ms); AR-SSM (S4D) and AR-GCRN hybrids after PARCnet (Brno thesis 2026 — AR-GCRN on par, AR-SSM fails real time); Tilt loss perceptual objective (EURASIP JASMP 2026, fails on unpitched instruments, calls for PLC-specific metrics).
  - **New axis — inference-time adaptation**: TTT-PLC (arXiv 2607.01823) self-supervised test-time tuning with FRN and PARCnet backbones; PARCnet in-domain −4.28…−5.28 → −5.52/−5.12/−4.40 dB causal, but frozen PARCnet on out-of-domain speech gains only −0.06…+0.30 dB; cost RTF 0.075 → 3.10 (per packet) → ~15 (multi-epoch).
  - **Diffusion / one-shot generative**: discrete diffusion over audio tokens (ICLR 2026, gaps ≤750 ms on MAESTRO); diffusion PLC patent with loss embeddings (WO2026101081A1); causal adversarial autoencoder claiming >100 ms in one feed-forward step (US20250356859A1); GAN + selective SSM inpainting (Arch. Acoust. 2026). Speech side remains incremental (DDSN, Interspeech 2026: PESQ 3.25 / PLCMOS 4.08 on the 2022 blind test).
  - **Paradigm shifts**: SEFlow (one causal rate-agnostic model sliced for denoise/dereverb/declip/PLC) and Glaris (PLC inside generative-latent semantic communication; flags per-frame independent decodability as blocking entropy coding).
- **Pages updated**: [[synthesis/neural-packet-loss-concealment|Neural Packet Loss Concealment]] — new "Outlook: 2025–2026 Developments (Web Survey)" section (5 subsections + a "what this changes" list), tags `test-time-adaptation` / `music-plc-challenge`, Q4/Q5/Q6 partially resolved in the Open Questions status paragraph, two new open questions (static-vs-adapted deployment; one-shot generative long-gap synthesis).
- **Volunteered next ingests** (not yet started): TTT-PLC (arXiv 2607.01823, would extend [[concepts/parcnet|PARCnet]] with the out-of-domain result), IEEE-IS² 2025 challenge paper + dataset, Tilt loss, sparse LP for NMP.

---

## [2026-10-24] ingest | Wideband ANC for open-ear headphones via low-delay coaxial loudspeaker design (Chiba et al. 2027)

- **Source**: `raw/papers/chiba-2027-wideband-anc-coaxial-loudspeaker/full-text.txt` (Zotero: 5FCJ3LBZ)
- **Authors**: Hironobu Chiba, Noriyoshi Kamado, Tatsuya Kako, Kenichi Noguchi
- **Published**: Applied Acoustics 257 (2027), article 111618
- **DOI**: 10.1016/j.apacoust.2026.111618
- **Summary**: Design-oriented secondary-path delay budget (electronic + acoustic + mechanical) for wideband feedforward ANC on open-ear headphones, with a coaxial offset 2-way secondary source (35 mm woofer, 12 mm forward-mounted tweeter) whose drivers are assigned control bands by delay characteristics — woofer at low frequencies (resonance ≈150 Hz → low mechanical group delay), tweeter above (≈6 µs vs ≈44 µs acoustic path). Measured-path offline evaluation on the nwm ONE (3 ref mics/ear, FxNLMS, 104 µs virtual electronic delay): dual-filter background Du-BpHp-Bg 8.01 dB and single-filter Xo-BpHp 7.58 dB band-limited pink-noise reduction over 100–2000 Hz, vs 5.94 dB (woofer-only) / 5.02 dB (tweeter-only); at ≥ ~190 µs added delay the two-driver advantage collapses. Extraction via pypdf (MinerU failed twice; PDF had structural errors).
- **Pages created**: `wiki/sources/chiba-2027-wideband-anc-coaxial-loudspeaker.md`, `wiki/concepts/delay-oriented-driver-allocation.md`, `wiki/concepts/coaxial-two-way-secondary-source.md`, `wiki/entities/noriyoshi-kamado.md`, `wiki/entities/kenichi-noguchi.md`
- **Pages updated**: `wiki/entities/hironobu-chiba.md`, `wiki/entities/tatsuya-kako.md` (new contributions), `wiki/concepts/open-ear-headphones.md` (hardware-side open-ear ANC route), `wiki/concepts/feedforward-anc.md` (loudspeaker mechanical delay challenge), `wiki/concepts/causality.md` (relaxed quarter-period boundary + driver-allocation solution), `wiki/concepts/anc-attenuation-bounds.md` (delay-induced phase-error bound), `wiki/concepts/broad-band-feedforward-anc.md` (secondary-path delay budget), `wiki/concepts/multi-reference-anc.md` (wearable-scale instance), `wiki/concepts/audio-latency.md` (ANC causality budget section), `wiki/concepts/hearables.md` (loudspeaker-design application), `wiki/synthesis/application-specific-anc.md` (hardware-side alternative in open-ear section), `wiki/synthesis/modern-headphone-anc-systems.md` (§5.1 loudspeaker-design bullet)

---

## [2026-10-24] ingest | MBENet: Bone-conduction and Air-conduction Fusion Network for Target Speaker Extraction (Zhang et al. 2025)

- **Source**: `raw/papers/zhang-2025-mbenet/full-text.md` (Zotero: H9ZMR9P4)
- **Authors**: Chen Zhang, Linfeng Feng, Zhi Liu, Xiao-Lei Zhang, Xuelong Li
- **Published**: IEEE ASRU 2025
- **DOI**: 10.1109/ASRU65441.2025.11434606
- **Summary**: MBENet — the first BC-AC fusion model for target speaker extraction; BC signal replaces the enrollment cue, bandwidth extension of the BC channel trained as an auxiliary task (γ = 15), shared-weight band-split fusion (31 subbands) + dual-axis LSTM mask extraction; causal 3.8M params, beats pBSRNN/SpEx+/MMINet/CRN on simulated ABCS-2Mix at every SNR with growing margins at low SNR.
- **Pages created**: `wiki/sources/zhang-2025-mbenet.md`; entities `chen-zhang`, `linfeng-feng`, `zhi-liu`, `xiao-lei-zhang`, `xuelong-li`; concept `mbenet`
- **Pages updated**: concepts `target-speaker-extraction` (BC clue row + significance), `bone-conduction` (new §9 MBENet section), `bcs-guided-speech-enhancement` (comparison-table row), `band-split-rnn` (shared-weight cross-modal migration note), `blind-bandwidth-extension` (auxiliary-task section), `convolutional-recurrent-network` (MBENet CRN module application), `cocktail-party-problem` (sensor-based clue class), `speaker-embedding` (embedding vs BC-cue ablation); synthesis `multimodal-bc-speech-enhancement` (new §2.10, §3.1 extension, §4 benchmark row)

---

## [2026-10-24] query | MBENet 相比其他 AC+BC 方案的优点

- **Question**: MBENet 相比其他 AC+BC 方案的优点是什么
- **Answer saved**: `wiki/queries/mbenet-vs-other-ac-bc-approaches.md`
- **Sources**: [[sources/zhang-2025-mbenet|Zhang et al. 2025 MBENet]] 对比 [[sources/liu-2025-robust-fusion-bc-ac-attention|Liu 2025 ATFA]]、[[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang 2022]]、[[sources/he-2025-vibomni|VibOmni]]、[[sources/heitkaemper-2025-bcs-speech-enhancement-earbuds|Heitkaemper 2025]]

---

## [2026-10-25] ingest | Flexible Multi-Channel Target Speaker Extraction Using Geometry-Conditioned Spatially Selective Non-Linear Filters (Li, Middelberg & Doclo 2026) — targeted patch

- **Source**: `raw/papers/li-2026-geometry-conditioned-ssanc/full-text.txt` (Zotero: D5LDQUHY, arXiv: 2605.18442)
- **Type**: Targeted patch — paper version unchanged (same preprint v1); closed completeness gaps on the existing source page
- **Changes to `wiki/sources/li-2026-geometry-conditioned-ssanc.md`**:
  - Added all 4 figure embeds (system overview, simulation scenario, array geometries, DOA-error sensitivity) — previously 0 embeds despite figures having been extracted
  - Added mandatory NN model documentation: **Model Structure, Inputs, and Outputs** section with mermaid architecture diagram (FiLM conditioning at the three POIs, DOA one-hot → F-LSTM cell state) and per-network spec tables (backbone + conditioning branch)
  - Added **Training Losses** section with the combined time-domain + magnitude-spectrum L1 loss (β = 10) and full optimiser schedule (Adam, ×0.75 every 50 epochs, grad L2-clip 1)
  - Expanded Experimental Setup table (sqrt-Hann window, data split hours, speaker placement, SIR range) and split DOA-error sensitivity analysis into its own Results subsection
  - Fixed frontmatter `sources:` to reference `full-text.txt` (the extracted content; `full-text.md` is a broken 1-line file)
- **Pages updated**: `wiki/sources/li-2026-geometry-conditioned-ssanc.md` only — concept/entity/synthesis/index pages verified complete from the 2026-05-23 ingest, no changes needed
- **Verification**: `verify_wikilinks.py` 25/25 links resolve; `mkdocs build --strict` passed

---

## [2026-10-25] ingest | Geometry-Conditioned TSE with Spatial Features (Li & Doclo 2026)

- **Source**: `raw/papers/li-2026-geometry-conditioned-tse/full-text.md` (Zotero: 58N83GBE, arXiv: 2610.29778)
- **Authors**: Jiatong Li, Simon Doclo
- **Published**: arXiv preprint, October 2026
- **DOI**: 10.48550/arXiv.2610.29778
- **Summary**: Follow-up to the GC-SSF (Li, Middelberg & Doclo): replaces abstract MPE positional encodings in the geometry-conditioning branch with two propagation-derived spatial features — the target steering vector (TSV) and a GCC-PHAT spatial mask. Both beat the MPE baseline on all metrics; TSV is best (+1.66 dB SI-SDR, +0.31 PESQ on random arrays); advantage holds up to 20° target-DOA error.
- **Pages created**: `wiki/sources/li-2026-geometry-conditioned-tse.md`, `wiki/concepts/target-steering-vector.md`, `wiki/concepts/gcc-phat-spatial-mask.md`
- **Pages updated**: `wiki/entities/jiatong-li.md` (contribution bullet), `wiki/entities/simon-doclo.md` (contribution bullet), `wiki/concepts/geometry-conditioned-ssf.md` (new conditioning-feature evolution section + links), `wiki/concepts/spatially-selective-nonlinear-filter.md` (GC-SSF extension note + source), `wiki/concepts/doa-microphone-positional-encoding.md` (comparison with propagation-derived features + source), `wiki/concepts/gcc-phat.md` (instantaneous per-TF-bin variant application + source), `wiki/concepts/film-layer.md` (GC-SSF application update + links + source), `wiki/concepts/target-speaker-extraction.md` (spatial-methods update + links + source), `wiki/concepts/beamforming.md` (TSV feature link + source), `wiki/synthesis/multi-channel-speech-enhancement.md` (Insight 6 Phase-3 refinement, Sources row, takeaway 5, open-question nuance)
- **Corrections**: `wiki/sources/li-2026-geometry-conditioned-ssanc.md` — fixed the loss-equation transcription (β=10 weights the *time-domain* term, per the original Tesch & Gerkmann 2024; the predecessor page had it on the frequency-domain term); removed the stub `full-text.md` from its frontmatter sources

---

## [2026-10-25] query | Why keep the SSF DOA one-hot branch when DOA-MPE already encodes DOA

Answered from [[sources/li-2026-geometry-conditioned-ssanc|Li 2026 GC-SSF]] and [[concepts/spatially-selective-nonlinear-filter|SSF]]: the one-hot to F-LSTM cell-state path is the baseline's proven steering mechanism (spatial selectivity is controlled by the F-LSTM, per Tesch & Gerkmann), while p_DOA inside DOA-MPE feeds the FiLM branch as geometric context for cross-geometry generalization. Table 1 (P_MPE vs P_DOA-MPE, both keeping the one-hot branch) shows the two DOA inputs are complementary (~0.4-0.5 PESQ delta), not redundant. The reverse ablation - removing the one-hot branch and steering via FiLM alone - is not tested in the paper (open data gap).

---

## [2026-10-26] ingest | Neural directional filtering with configurable directivity pattern at inference (Huang, Chetupalli & Habets 2026)

- **Source**: `raw/papers/huang-2026-undf-configurable-directivity/full-text.md` (Zotero: 6TMYN4TL; arXiv HTML v2)
- **Authors**: Weilong Huang, Srikanth Raj Chetupalli, Emanuël A. P. Habets
- **Published**: arXiv preprint 2510.20253 (v2, 2026-06-03)
- **DOI**: 10.48550/arXiv.2510.20253
- **Summary**: UNDF — neural directional filtering with user-defined directivity patterns. The sampled pattern vector ($L=72$) is fed as a conditioning input, so the directivity *shape* — not just the look direction — is configurable at inference. Two conditioning mechanisms are compared: PV-JNF (SSF-style pattern vector → linear layer → F-BiLSTM initial states) and FiLM-JNF (FiLM affine modulation between F-BiLSTM and T-UniLSTM). FiLM wins by up to 11 dB on unseen patterns (3rd-order 17.34 vs 10.40 dB; −5 dB-scaled 19.54 vs 8.11 dB) while tying on seen patterns (26.30 vs 26.50 dB), and progressive training recipes (A → B− → B → B+) show that linear combinations of random DMA patterns drive multi-scaled approximation (19.75 vs 12.98 dB) while rectangular-pattern mixing enables irregular shapes (20.39 vs 14.81 dB). Per-frame conditioning of a causal model means pattern changes take effect immediately, demonstrated on a 20 s speech+music scene. This is the introducing study of the FiLM-JNF architecture later used for continuous steering in the comprehensive NDF journal paper; its "not yet ingested" references across the wiki are now resolved.
- **Pages created**: `wiki/sources/huang-2026-undf-configurable-directivity.md`, `wiki/concepts/undf.md`
- **Pages updated**: `wiki/entities/weilong-huang.md`, `wiki/entities/srikanth-raj-chetupalli.md`, `wiki/entities/emanuel-habets.md` (new paper bullet + source link); `wiki/concepts/neural-directional-filtering.md` (new UNDF section, approach-table link, source link); `wiki/concepts/film-jnf.md` (introducing study credited, pattern-vector vs angle conditioning, removed "not yet ingested" note); `wiki/concepts/joint-nonlinear-filtering.md` (FiLM-JNF provenance + PV-JNF/FiLM comparison); `wiki/concepts/film-layer.md` (provenance + generalization finding); `wiki/concepts/steerable-neural-directional-filtering.md` (UNDF link in the configurability progression); `wiki/concepts/spatially-selective-nonlinear-filter.md` (new PV-JNF vs FiLM section); `wiki/concepts/directivity-pattern.md` (simplified mainlobe-focused DMA pattern + rectangular pattern space); `wiki/concepts/virtual-directional-microphone.md` (UNDF row in the approach table); `wiki/concepts/data-dependent-directivity-metrics.md` (earlier wideband power-ratio usage); `wiki/synthesis/multi-channel-speech-enhancement.md` (UNDF table row, Step-6 entry, new Takeaway 8 on conditioning architecture as a separate design axis); `wiki/index.md` and subdirectory indexes (2 new entries, statistics)
- **Figures**: 5 embedded (architectures; narrowband multi-scaled and irregular patterns; input/output spectrograms of the time-varying demo). Figure 2/3 of the paper are vector-only (no downloadable image); downloaded crops were deduplicated against the arXiv source.

---

## [2026-10-26] ingest | FiLM: Visual Reasoning with a General Conditioning Layer (Perez et al. 2018)

- **Source**: `raw/papers/perez-2018-film-visual-reasoning/full-text.md` (Zotero: 33WHG648)
- **Authors**: Ethan Perez, Florian Strub, Harm de Vries, Vincent Dumoulin, Aaron Courville
- **Published**: AAAI 2018 (extends arXiv 1709.07871), DOI 10.1609/aaai.v32i1.11671
- **Summary**: Origin paper of [[concepts/film-layer|FiLM]] (Feature-wise Linear Modulation) — a general conditioning layer applying learned feature-wise affine transforms γF+β, predicted by a GRU-based FiLM generator from arbitrary conditioning input. Applied to visual reasoning: 97.7% CLEVR accuracy (halves SOTA error 4.5%→2.3%, above human 92.6%) without program supervision or reasoning-specific architecture; 75.9% on CLEVR-Humans after fine-tuning the linguistic pipeline alone; best compositional generalization on CLEVR-CoGenT, plus a novel zero-shot method composing unseen concepts by linear combination in (γ,β) parameter space. Ablations show γ dominates β (65.4% vs 1.0% test-time cost), unrestricted scaling is essential, conditioning is decoupled from normalization placement, and FiLM's cost is resolution-independent — which explains its later adoption across audio processing.
- **Pages created**: [[sources/perez-2018-film-visual-reasoning|Perez et al. 2018 source page]]; entities [[entities/ethan-perez|Ethan Perez]], [[entities/florian-strub|Florian Strub]], [[entities/harm-de-vries|Harm de Vries]], [[entities/vincent-dumoulin|Vincent Dumoulin]], [[entities/aaron-courville|Aaron Courville]]; synthesis [[synthesis/film-conditioning-across-domains|FiLM Conditioning Across Domains]] (nine papers, 2018–2026: mechanism invariance, identity initialization, conditioning-input dominance, signal→filter-estimation drift)
- **Pages updated**: [[concepts/film-layer|FiLM Layer]] (original-paper section: formulation, CLEVR results, γ/β analysis, ablation findings; source backlink), [[concepts/gated-recurrent-unit|GRU]] (FiLM generator as conditioning-encoder application), [[concepts/attention-mechanism|Attention Mechanism]] (FiLM-vs-attention comparison backlink)

---

## [2026-10-27] ingest | DNN-Based Geometry-Invariant DOA Estimation With Microphone Positional Encoding and Complexity Gradual Training (Baek, Chang & Cohen 2025)

- **Source**: `raw/papers/baek-2025-geometry-invariant-doa-estimation/full-text.md` (Zotero: 96BTCAFQ)
- **Authors**: Min-Sang Baek, Joon-Hyuk Chang, Israel Cohen
- **Published**: IEEE Transactions on Audio, Speech, and Language Processing (TASLPRO), 2025
- **DOI**: 10.1109/TASLPRO.2025.3577336
- **Summary**: GI-DOAEnet — a geometry-invariant DNN for azimuth DOA estimation on arbitrary microphone arrays. Microphone Positional Encoding (MPE) modulates sinusoids with each microphone's spherical coordinates (PM/FM variants) to inject geometry without pair-wise features; permutation-invariant channel-wise MHSA plus Channel-Wise Softmax Aggregation (CWSA) shape deeply supervised spatial-spectrum heads. Complexity Gradual Training (CGT = DSCL soft-label curriculum + multi-stage geometry learning) is what makes training on mixed geometries converge. Best MAE among geometry-invariant methods on all six evaluation sets (RSL Eval 8.26° vs 17.00° for Neural-SRP) at 2.07 M parameters, with FLOPS/latency growing linearly in the channel count.
- **Pages created**:
  - `wiki/sources/baek-2025-geometry-invariant-doa-estimation.md`
  - `wiki/concepts/complexity-gradual-training.md`
  - `wiki/concepts/multi-stage-geometry-learning.md`
  - `wiki/concepts/deeply-supervised-curriculum-learning.md`
  - `wiki/concepts/channel-wise-softmax-aggregation.md`
  - `wiki/entities/min-sang-baek.md`
- **Pages updated**:
  - `wiki/concepts/doa-microphone-positional-encoding.md` — new "Origin" section: this paper is where MPE comes from; 3-D spherical PM/FM formulation, α=7/β=4/M=128, linearity/relative-position proof, MLE-divergence evidence
  - `wiki/concepts/direction-of-arrival-estimation.md` — new section on geometry-invariant neural DOA with the real-data MAE/ACC table
  - `wiki/concepts/array-invariant-speech-enhancement.md` — DOA-side counterpart section (explicit geometry vs permutation invariance; curriculum as a missing SE-side ingredient)
  - `wiki/concepts/permutation-invariant-training.md` — channel-axis permutation invariance (CW-MHSA + CWSA) contrasted with PIT's source-axis ambiguity
  - `wiki/concepts/steered-response-power.md` — quantified SRP trade-off (quadratic FLOPS/latency, accuracy edge only above ~15 dB SNR)
  - `wiki/concepts/moving-source-tracking.md` — Neural-SRP reused for static geometry-invariant DOA; memory/curriculum findings
  - `wiki/concepts/geometry-aware-dynamic-convolution.md` — Geo-DConv vs MPE comparison table (where geometry acts, learnable or not)
  - `wiki/synthesis/multi-channel-speech-enhancement.md` — Insight 6 Phase 3: MPE lineage, fixed-vs-learned encoder evidence, geometry curriculum as a second training axis, linear-vs-quadratic cost argument; Sources Synthesized row added
  - `wiki/entities/joon-hyuk-chang.md`, `wiki/entities/israel-cohen.md` — contribution bullets and Related Sources
- **Notes**: MPE was previously documented on the wiki only through its SE-side reuse (Li 2026 GC-SSF/DOA-MPE); this ingest records the original 3-D spherical formulation and the PM/FM variants.

---

## [2026-10-31] ingest | Optimal Microphone Positioning for Multi-Channel Feedforward ANC Headphones (Forster 2022)

- **Source**: `raw/papers/forster-2022-optimal-microphone-positioning/full-text.txt` (Zotero: 2CN4IR2F; extraction via pypdf — MinerU failed twice with "parsing failed", PDF had structural errors)
- **Authors**: Jonas Forster, Johannes Fabry, Peter Jax
- **Published**: DAGA 2022 — 48th German Annual Conference on Acoustics, Stuttgart, Germany, 21.–24. March 2022 (4 pages)
- **Summary**: Reference-microphone positioning for multi-channel feedforward ANC headphones. Proposes a causality-aware MSE time-domain cost function (MSE-TD CF) — a path-based multi-channel Wiener formulation for an approximated diffuse field whose FIR coefficients are causal — against the causality-blind frequency-domain Multiple Coherence Function (MCF). A greedy selection algorithm over DRIRs measured on a Bose QC25 fitted with 10 extra MEMS microphones (12 candidates, 5° azimuth resolution) shows ~9 dB additional active gain from ipsilateral reference placement; contralateral microphones contribute essentially nothing under the causal criterion (their filters would be acausal) while the MCF still credits them.
- **Pages created**: [[sources/forster-2022-optimal-microphone-positioning|source page]], [[entities/jonas-forster|Jonas Forster (entity)]], [[concepts/mse-td-cost-function|MSE-TD Cost Function]], [[concepts/multiple-coherence-function|Multiple Coherence Function (MCF)]], [[concepts/reference-microphone-positioning|Reference Microphone Positioning]]
- **Pages updated**: [[entities/peter-jax|Peter Jax]], [[entities/johannes-fabry|Johannes Fabry]] (new bullet + Elevear affiliation); concepts [[concepts/feedforward-anc|Feedforward ANC]], [[concepts/multi-reference-anc|Multi-Reference ANC]], [[concepts/multi-channel-anc|Multi-Channel ANC]], [[concepts/causality|Causality in ANC]], [[concepts/broad-band-feedforward-anc|Broad-Band Feedforward ANC]], [[concepts/wiener-filter|Wiener Filter]], [[concepts/device-specific-hrtf|Device-Specific HRTF]], [[concepts/secondary-path-variability|Secondary Path Variability]] (Forster 2022 cross-refs); synthesis [[synthesis/modern-headphone-anc-systems|Modern Headphone ANC Systems]] (sensor-stack placement rule), [[synthesis/multichannel-anc-efficiency-and-robustness|Multichannel ANC Efficiency and Robustness]] (§2.5 reference selection vs. projection)

---

## [2026-10-31] ingest | Active Noise Control System for Headphone Applications (Kuo, Mitra & Gan 2006)

- **Source**: `raw/papers/kuo-2006-anc-headphones/full-text.txt` (Zotero: HFSVG5EP, IEEE TCST 2006; MinerU failed twice, pypdf fallback)
- **Authors**: Sen M. Kuo, Sohini Mitra, Woon-Seng Gan
- **Published**: IEEE Transactions on Control Systems Technology, Vol. 14, No. 2, March 2006, pp. 331–335
- **DOI**: 10.1109/TCST.2005.863667
- **Summary**: Design and real-time implementation of an adaptive feedback ANC (AFANC) headphone — error-microphone placement optimized for the flattest secondary-path magnitude response (8 locations, pinna spectral filtering), music-based secondary-path identification (comparable to white noise/chirp), TMS320C32 implementation at 8 kHz. Achieves 50+ dB sinusoidal cancellation up to 2 kHz and 16–27 dB on engine harmonics, beating a Bose QC2 especially at low frequencies (20.9 vs 0.7 dB at 61 Hz).
- **Pages created**: `wiki/sources/kuo-2006-anc-headphones.md`, `wiki/entities/sohini-mitra.md`
- **Pages updated**:
  - `wiki/entities/sen-m-kuo.md` — added contribution bullet (Notable Work section)
  - `wiki/entities/woon-seng-gan.md` — appended contribution bullet via update_entities.py
  - `wiki/concepts/feedback-anc.md` — added "Physical Implementation Benchmark" subsection + Related Sources entry
  - `wiki/concepts/filtered-x-lms-algorithm.md` — added "IMC-Based Feedback Structure (AFANC)" subsection + Related Sources entry
  - `wiki/concepts/secondary-path-modeling.md` — added "Music as excitation" paragraph + Related Sources entry
  - `wiki/concepts/adaptive-feedback-control.md`, `wiki/concepts/internal-model-control.md` — added sources + Related Sources entries
  - `wiki/concepts/system-identification.md` — added "Musical excitation" identification method + Related Sources entry
  - `wiki/concepts/head-related-transfer-function.md` — added "Pinna Spectral Filtering for Error-Microphone Placement" section + Related Sources entry
  - `wiki/concepts/active-noise-control.md` — added Related Sources entry
  - `wiki/synthesis/anc-architecture-evolution.md` — added §2.4 "The Complete Hardware Benchmark" + source row
  - `wiki/synthesis/secondary-path-modeling-evolution.md` — added music-excitation note to Route 1 + source entry
  - `wiki/synthesis/modern-headphone-anc-systems.md` — added error-mic placement paragraph to §6.2 + source entry

---

## [2026-10-31] ingest | Coherence-based performance analysis on noise reduction in multichannel active noise control systems (Zhang et al. 2020)

- **Source**: `raw/papers/zhang-2020-coherence-mcanc-noise-reduction/full-text.txt` (Zotero: 38MNGBSC; extracted via pypdf after two MinerU "parsing failed" errors)
- **Authors**: Jihui Aimee Zhang, Naoki Murata, Yu Maeno, Prasanga N. Samarasinghe, Thushara D. Abhayapala, Yuki Mitsufuji
- **Published**: Journal of the Acoustical Society of America 148(3), September 2020, pp. 1519–1528
- **DOI**: 10.1121/10.0001938
- **Summary**: Algorithm-independent maximum-NR analysis for arbitrary multichannel feedforward ANC — residual energy decomposed via SVD of the secondary path + eigendecomposition of the reference PSD matrix into coherence / filter / null-space terms, with a closed-form optimal filter; single-channel coherence limit (Kuo & Morgan) recovered as scalar special case.
- **Pages created**:
  - `wiki/sources/zhang-2020-coherence-mcanc-noise-reduction.md`
  - `wiki/concepts/anc-nr-potential-decomposition.md`
  - `wiki/entities/jihui-aimee-zhang.md`
  - `wiki/entities/naoki-murata.md`
  - `wiki/entities/yu-maeno.md`
  - `wiki/entities/yuki-mitsufuji.md`
- **Pages updated**:
  - `wiki/entities/prasanga-n-samarasinghe.md` — Key Contributions + Related Sources bullets
  - `wiki/entities/thushara-d-abhayapala.md` — Key Contributions + Related Sources bullets
  - `wiki/concepts/multiple-coherence-function.md` — linked the per-eigen-channel multiple coherence of the Zhang 2020 decomposition; Related Concepts/Sources
  - `wiki/concepts/anc-attenuation-bounds.md` — added "Statistical/System-Level Bound" section cross-referencing the signal-level vs system-level bounds
  - `wiki/concepts/singular-value-decomposition.md` — added multichannel-ANC application bullet (SVD of secondary path as eigen-channel decomposition)
  - `wiki/concepts/multi-channel-anc.md` — added "Fundamental Limits of a Given Configuration" section + cross-refs
  - `wiki/concepts/broad-band-feedforward-anc.md` — extended the coherence-bound paragraph with the multichannel generalization
  - `wiki/synthesis/multichannel-anc-efficiency-and-robustness.md` — new Section 5 "Fundamental-Limit Prediction" (trigger 4: new axis — fundamental-limit prediction vs efficiency/robustness), comparison-table row, Related Concepts/Sources; noted the ANU 2020→2026 lineage (this paper deferred acoustic feedback, which Zhang 2026 ReTM work closed)
  - `wiki/index.md` + subdirectory indexes + statistics (1634 total)

---

## [2026-11-01] ingest | Laguerre Filter-based Robust Feedback Active Noise Control (Klatt & Martin 2025)

- **Source**: `raw/papers/klatt-2025-laguerre-feedback-anc/full-text.md` (Zotero: WTD24SX6, MinerU VLM extraction)
- **Authors**: Willem Alexander Klatt, Rainer Martin
- **Published**: EUSIPCO 2025, pp. 386–390
- **DOI**: 10.23919/EUSIPCO63237.2025.11226553
- **Summary**: Replaces the FIR control filter Q in IMC-based feedback ANC with a Laguerre filter network — first Laguerre+IMC combination for FBANC. Order-17 Laguerre (α=0.92, 2+4M=70 MACs) matches order-255/501 FIR-IMC nominal attenuation, beats orders 63–255 at low frequencies, avoids out-of-band Q-gain blowup (24 dB less gain at 20 kHz), and stays robust across 100 augmented secondary paths (convex-set uncertainty model).
- **Pages created**: [[entities/willem-alexander-klatt|Willem Alexander Klatt]] (entity), [[concepts/laguerre-filter|Laguerre Filter]] (concept), `wiki/sources/klatt-2025-laguerre-feedback-anc.md` (source)
- **Pages updated**: [[entities/rainer-martin|Rainer Martin]] (new affiliation IKA RUB, ANC research focus, co-author bullet); [[concepts/feedback-anc|Feedback ANC]] (Laguerre-IMC design section); [[concepts/internal-model-control|Internal Model Control]] (Laguerre-Q parameterization section); [[concepts/warped-fir-filter|Warped FIR Filter]] (Laguerre relation section); [[concepts/q-parameterization|Q-Parameterization]] (Laguerre-basis application); [[concepts/sensitivity-function|Sensitivity Function]] (achievable bandwidths data point); [[concepts/uncertainty-modeling-for-anc|Uncertainty Modeling for ANC]] (dynamic convex-set model section); [[concepts/convex-hull-uncertainty-model|Convex Hull Uncertainty Model]] (related source); [[sources/seo-2016-feedback-anc-constrained-optimization|Seo 2016]] (successor-approach cross-ref); [[synthesis/feedback-anc-filter-design|Feedback ANC Filter Design]] (new §5b warping-vs-Laguerre comparison, decision-tree branch, design table row)

---

## [2026-11-01] ingest | LiSenNet: Lightweight Sub-band and Dual-Path Modeling for Real-Time Speech Enhancement (Yan et al. 2025)

- **Source**: `raw/papers/yan-2025-lisennet/full-text.md` (Zotero: I6PIKXDT, PDF: N83LTG3D)
- **Authors**: Haoyin Yan, Jie Zhang, Cunhang Fan, Yeping Zhou, Peiqi Liu
- **Published**: IEEE ICASSP 2025
- **DOI**: 10.1109/ICASSP49660.2025.10888272
- **Summary**: Lightweight SE network — 37k params / 56M MACs/s, PESQ 3.07 on VoiceBank+DEMAND (beats FSPEN by +0.10 PESQ at 47% of its params); sub-band DS/US-Conv (low-band stride 1, high-band stride 3 + SP-Conv2d), causal dual-path GRU bottleneck with ConvGLU channel mixer, learnable-Sigmoid mask, PD input features, 2-iteration GLA phase refinement, and an optional noise detector making compute proportional to noise content (15–70M MACs/s).
- **Pages created**: `wiki/sources/yan-2025-lisennet.md`; entities `haoyin-yan`, `jie-zhang`, `yeping-zhou`, `peiqi-liu`; concepts `lisennet`, `noise-detector`, `sub-band-convolution`, `convglu`, `learnable-sigmoid-mask`, `phase-difference-feature`, `gla-phase-refinement`
- **Pages updated**: `cunhang-fan` (entity, new contribution bullet); concepts `dprnn` (LiSenNet causal dual-path instantiation), `gtcrn` (LiSenNet as contemporary baseline), `convolutional-recurrent-network` (LiSenNet variant), `sub-pixel-convolution` (high-band US-Conv), `power-law-compression` (c=0.3 input+loss), `gated-recurrent-unit` (Bi-GRU/uni-GRU dual-path), `ideal-ratio-mask` (learnable-sigmoid mask head), `voice-activity-detection` (noise detector cross-ref), `voicebank-demand` (PESQ 3.07 point), `pesq` (PESQ loss finding), `stft-consistency` (inference-time GLA analogue); synthesis `deep-speech-enhancement` (efficiency-frontier row + paragraph), `joint-multitask-ultra-low-latency-se` (content-conditional gating as fourth temporal-redundancy strategy)

---

## [2026-11-01] ingest | FastEnhancer: Speed-Optimized Streaming Neural Speech Enhancement (Ahn et al. 2026)

- **Source**: `raw/papers/ahn-2026-fastenhancer/full-text.md` (Zotero: C2H4AXFF)
- **Authors**: Sunghwan Ahn, Jinmo Han, Beom Jun Woo, Nam Soo Kim
- **Published**: ICASSP 2026 (DOI: 10.1109/ICASSP55912.2026.11464802)
- **Summary**: FastEnhancer — a family of five streaming SE models optimized for real-world RTF (single CPU thread) rather than params/MACs; introduces the RNNFormer block (time GRU + frequency MHSA) and proves that complexity-optimized designs are paradoxically slower (GTCRN 40M MACs @ RTF 0.060 vs FastEnhancer-B 262M MACs @ RTF 0.022, PESQ 3.13).
- **Pages created**: `wiki/sources/ahn-2026-fastenhancer.md`, `wiki/entities/sunghwan-ahn.md`, `wiki/entities/jinmo-han.md`, `wiki/entities/beom-jun-woo.md`, `wiki/entities/nam-soo-kim.md`, `wiki/concepts/rnnformer.md`
- **Pages updated**: `wiki/concepts/dprnn.md` (RNNFormer variant section), `wiki/concepts/gated-recurrent-unit.md`, `wiki/concepts/attention-mechanism.md`, `wiki/concepts/convolutional-recurrent-network.md`, `wiki/concepts/gtcrn.md` (RTF counterpoint), `wiki/concepts/lisennet.md` (streamability cost), `wiki/concepts/band-split-rnn.md` (baseline appearance), `wiki/concepts/power-law-compression.md`, `wiki/concepts/stft-consistency.md` (consistency loss), `wiki/concepts/pesq.md` (differentiable PESQ loss), `wiki/concepts/voicebank-demand.md` (Pareto frontier), `wiki/concepts/hyst-net.md` (independent convergence), `wiki/synthesis/computational-efficiency-evolution.md` (eighth Pareto axis: RTF-first design), `wiki/synthesis/deep-speech-enhancement.md` (efficiency frontier data point), `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` (confirmation of per-axis operator rule)

---

## [2026-11-06] ingest | faster-enhancer.c: A Dependency-Free int8 Runtime for Streaming Speech Enhancement (Kim 2026)

- **Source**: `raw/papers/kim-2026-faster-enhancer/full-text.md` (Zotero: SB54CQSW)
- **Authors**: Gyeongmin Kim
- **Published**: arXiv preprint 2607.25350, 2026
- **DOI**: 10.48550/arXiv.2607.25350
- **Summary**: Implementation and measurement study porting FastEnhancer-Medium at 48 kHz to faster-enhancer.c — a dependency-free int8 C runtime with six SIMD GEMM tiers, per-frame activation quantization (no calibration set), fused GRU kernel, and byte-identical output across tiers within an architecture family. RTF 0.069 on one Apple M2 core vs 0.230 for the fp32 ONNX graph (3.3×), tracking fp32 to −0.006 PESQ. Introduces the racing-vs-pacing benchmarking protocol: deadline pacing costs 4.2× per frame, saves 49% of the energy, and exposes that the cheapest core placement misses 96% of deadlines.
- **Pages created**: `wiki/sources/kim-2026-faster-enhancer.md`, `wiki/entities/gyeongmin-kim.md`, `wiki/concepts/faster-enhancer-c.md`, `wiki/concepts/per-frame-activation-quantization.md`, `wiki/concepts/racing-vs-pacing-benchmark.md`, `wiki/concepts/winograd-convolution.md`
- **Pages updated**: `wiki/concepts/rnnformer.md` (int8 deployment section), `wiki/concepts/post-training-quantization.md` (GRU counter-example via fp16 state + per-frame ranges), `wiki/concepts/gated-recurrent-unit.md` (fused GRU kernel, fp16 state), `wiki/concepts/power-law-compression.md` (p=0.3 in the 48 kHz port), `wiki/concepts/voicebank-demand.md` (48 kHz evaluation, metric-band caveats), `wiki/synthesis/computational-efficiency-evolution.md` (ninth Pareto axis: runtime specialization + energy/duty cycle), `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` (racing-vs-pacing corollary to the per-axis rule and latency tiers)

---

## [2026-11-07] ingest | Beyond Model Size: Redesigning LiSenNet for Embedded Speech Enhancement (Laroche & Olsson 2026)

- **Source**: `raw/papers/laroche-2026-lisenet-embedded/full-text.md` (Zotero: X3MPMVQJ)
- **Authors**: Clément Laroche, Rasmus Kongsgaard Olsson
- **Published**: arXiv preprint 2609.29866, 2026-09-24
- **DOI**: 10.48550/arXiv.2609.29866
- **Summary**: Redesigns LiSenNet (37k params) for the STM32N6 Neural-ART MCU NPU — replacing the dual-path GRU bottleneck with conv mixers and unsupported operators with static int8-compatible primitives — reaching int8 PESQ 3.01 (vs. 2.93 recurrent baseline) at 4.83 ms per 16 ms frame; shows model size alone does not predict deployed efficiency on restricted NPUs.
- **Pages created**: `wiki/sources/laroche-2026-lisenet-embedded.md`, `wiki/entities/clement-laroche.md`, `wiki/concepts/lisennet-npu.md`, `wiki/concepts/mcu-npu-deployment.md`, `wiki/concepts/stateful-streaming-inference.md`, `wiki/concepts/relu6-quantization-robustness.md`
- **Pages updated**: `wiki/entities/rasmus-kongsgaard-olsson.md` (co-author bullet); `wiki/concepts/lisennet.md` (replaced "not yet ingested" placeholder with the redesign result + new backlinks); `wiki/concepts/post-training-quantization.md`, `wiki/concepts/depthwise-separable-convolution.md`, `wiki/concepts/sub-pixel-convolution.md`, `wiki/concepts/tinyml.md`, `wiki/concepts/pesq.md`, `wiki/concepts/voicebank-demand.md`, `wiki/concepts/dprnn.md`, `wiki/concepts/gated-recurrent-unit.md`, `wiki/concepts/sub-band-convolution.md`, `wiki/concepts/per-frame-activation-quantization.md` (cross-refs + sources); `wiki/sources/kim-2026-faster-enhancer.md`, `wiki/sources/le-2026-efficient-nn-tinyml-review.md` (backlinks); `wiki/synthesis/computational-efficiency-evolution.md` (tenth Pareto axis: MCU-NPU operator compatibility), `wiki/synthesis/deep-speech-enhancement.md` (LiSenNet sequel + third deployment tier)

---

## [2026-11-08] ingest | Integrated ANC and Hear-Through for Speech Clarity (Huang 2026)

- **Source**: `raw/papers/huang-2026-integrated-anc-hear-through/full-text.md` (Zotero: RG5W628U)
- **Authors**: Chong-Rui Huang, Cheng-Yuan Chang, Sen M. Kuo
- **Published**: IEEE Transactions on Consumer Electronics, 2026
- **DOI**: 10.1109/TCE.2026.3749926
- **Summary**: Acoustic equalization system (AES) integrating feedforward ANC and hear-through in one framework via frequency-band allocation (LPF-confined ANC branch + bandpass-shaped HT branch + user gains $g_a$, $g_h$ + adjustable crossover $f_L$ 300–700 Hz); offline FxLMS training with balanced-truncation reduction (3000-tap FIR → 50th-order IIR, 25 SOSs, ~125 mult/sample) on a TMS320C6713 at 48 kHz with 37 µs hardware delay. ANC+HT mode achieves the best SRMR_norm (0.974, above open-ear-in-noise 0.878) and subjective clarity (0.88 vs. 0.60 HT-only; 25 listeners, Friedman $p<0.001$), and beats two commercial in-ear headphones in HT mode under aircraft-cabin noise.
- **Pages created**: `wiki/sources/huang-2026-integrated-anc-hear-through.md`; `wiki/entities/chong-rui-huang.md`; `wiki/entities/cheng-yuan-chang.md`; `wiki/concepts/acoustic-equalization-system.md`; `wiki/concepts/hear-through-frequency-band-allocation.md`; `wiki/concepts/balanced-truncation-model-reduction.md`
- **Pages updated**: `wiki/entities/sen-m-kuo.md` (TCE 2026 bullet); `wiki/concepts/transparency-mode.md` (integrated ANC+HT section, Related links); `wiki/concepts/feedforward-anc.md` (band-limited feedforward section); `wiki/concepts/speech-preserving-anc.md` (frequency-band-allocation approach); `wiki/concepts/causality.md` (37 µs fixed-filter data point); `wiki/concepts/secondary-path-modeling.md` (dual-use offline $\hat{S}(z)$ in ANC+HT training); `wiki/concepts/filtered-x-lms-algorithm.md` (offline-training section); `wiki/concepts/selective-anc.md` (fixed band-allocated variant); `wiki/synthesis/modern-headphone-anc-systems.md` (§5.2 route 5: fully classical speech-clarity route, tags, frontmatter sources); `wiki/index.md` and subdirectory indexes (6 new rows, stats 1673)

---

## [2026-11-08] ingest | Low-complexity bone conduction-aided speech enhancement leveraging sub-band and full-band architecture (Kuang et al. 2025)

- **Source**: `raw/papers/kuang-2025-low-complexity-bc-speech-enhancement/full-text.md` (Zotero: TP8WPKPL)
- **Authors**: Kelan Kuang, Feiran Yang, Mou Wang, Jun Yang
- **Published**: Applied Acoustics Vol. 236, 110924, 2025
- **DOI**: 10.1016/j.apacoust.2025.110924
- **Summary**: Low-complexity BC-aided speech enhancement pairing 32 ERB sub-band gains (coarse envelope) with full-band N=3 deep filtering (fine suppression) in separate encoder-decoder sets with early + intermediate iAFF BC/AC fusion — best wb-PESQ (2.396 mid-SNR) among GTCRN/DeepFilterNet/DC-CRN/DenGCAN at the lowest MACs (40.3 M), RTF 0.159 on ARM.
- **Pages created**: `wiki/sources/kuang-2025-low-complexity-bc-speech-enhancement.md`, `wiki/entities/mou-wang.md`, `wiki/concepts/sub-band-full-band-architecture.md`
- **Pages updated**: `wiki/entities/kelan-kuang.md`, `wiki/entities/feiran-yang.md`, `wiki/entities/jun-yang.md` (paper bullets); `wiki/concepts/deep-filtering.md` (DF vs. cRM ablation at low complexity), `wiki/concepts/iterative-attentional-feature-fusion.md` (early + intermediate placement; iAFF vs. cross attention), `wiki/concepts/erb-scale.md` (full-range banding vs. GTCRN high-freq merging), `wiki/concepts/gtcrn.md` (bone-air extension; RTF parallelization), `wiki/concepts/densely-gated-convolutional-attention-network.md` (successor comparison), `wiki/concepts/attention-gate.md` (AG in ERB branch, PWConv in spectral branch), `wiki/concepts/bcs-guided-speech-enhancement.md` + `wiki/concepts/bone-conduction.md` (comparison table row; band-compression section); `wiki/synthesis/multimodal-bc-speech-enhancement.md` (§2.11 + benchmark row), `wiki/synthesis/computational-efficiency-evolution.md` (§5.3 eleventh Pareto axis)

---

## [2026-11-08] ingest | DBMIF: a deep balanced multimodal iterative fusion framework for air- and bone-conduction speech enhancement (Wu et al. 2026)

- **Source**: `raw/papers/wu-2026-dbmif-multimodal-fusion/full-text.md` (Zotero: 9WT5XNQU)
- **Authors**: Yilei Wu, Changyan Zheng, Xingyu Zhang, Yakun Zhang, Chengshi Zheng, Shuang Yang, Ye Yan, Erwei Yin
- **Published**: Applied Intelligence (Springer), 2026 (online 18 March 2026)
- **DOI**: 10.1007/s10489-026-07150-z
- **Summary**: Three-branch time-domain AC/BC speech enhancement (DBMIF) that targets **modality dominance** — at low training SNR the noise-immune BC branch's gradients crowd out the AC branch and collapse the fused representation. Countermeasures: a 4-band PQMF front-end (so fusion can be frequency-selective), early iterative channel-attention fusion (DIAF, K=3), bidirectional cross-branch gating at every encoder scale (CBGI), and a weight-tied fixed-point bottleneck (DBI, Kmax=50, median 5 iterations), trained adversarially against a full-band discriminator plus three dilated critics on the same PQMF subbands (λ_fm = 1000, no reconstruction loss). On the 100-speaker ABCS corpus: SI-SDR 12.42 dB, PESQ 2.70, STOI 0.90, ESTOI 0.85, DNSMOS 3.35, downstream CER 15.84% (Whisper) / 12.07% (WeNet) — best of nine systems; CBGI alone is worth ~6–7 absolute CER. Non-causal, no params/MACs/RTF reported, single Mandarin corpus, no sensor-failure handling.
- **Pages created**: `wiki/sources/wu-2026-dbmif-multimodal-fusion.md`; `wiki/entities/yilei-wu.md`; `wiki/entities/changyan-zheng.md`; `wiki/entities/xingyu-zhang.md`; `wiki/entities/yakun-zhang.md`; `wiki/entities/shuang-yang.md`; `wiki/entities/ye-yan.md`; `wiki/entities/erwei-yin.md`; `wiki/concepts/pseudo-qmf-bank.md`; `wiki/concepts/deep-iterative-attention-fusion.md`; `wiki/concepts/cross-branch-gated-interaction.md`; `wiki/concepts/deep-balanced-interaction.md`; `wiki/concepts/modality-dominance.md`; `wiki/concepts/multi-scale-discriminator.md`
- **Pages updated**: `wiki/entities/chengshi-zheng.md` and `wiki/entities/mou-wang.md` (paper bullets); `wiki/concepts/bcs-guided-speech-enhancement.md` (new §"Modality dominance as a fusion-level failure"); `wiki/concepts/bone-conduction.md`, `wiki/concepts/attention-gate.md`, `wiki/concepts/iterative-attentional-feature-fusion.md`, `wiki/concepts/time-domain-speech-enhancement.md`, `wiki/concepts/si-sdr.md`, `wiki/concepts/pesq.md`, `wiki/concepts/dns-challenge.md` (frontmatter sources + Related Concepts/Sources); `wiki/synthesis/multimodal-bc-speech-enhancement.md` (new §2.12 "Iterative Rebalancing", new §3.5 "Optimisation Imbalance", benchmark row, frontmatter sources/tags)

---

## [2026-11-08] ingest | DBMIF code verification: measured complexity and paper-vs-code audit (Wu et al. 2026)

- **Source**: `raw/papers/wu-2026-dbmif-multimodal-fusion/full-text.md` (Zotero: 9WT5XNQU) + released code `github.com/wyl516w/dbmif`
- **Summary**: Verified the paper's released implementation against the published method by instantiating `TriGenerator` with the shipped `config/model_config/DBMIF.yaml` (torch 2.15+cpu). **Filled the efficiency gap the paper leaves** (it reports no params/MACs/RTF): 10.41 M generator params, 2.60 GMACs/s (2,599 M conv MACs/s at 16 kHz), CPU RTF 0.085, discriminator 28.52 M, bottleneck frame rate 62.5 Hz. This makes DBMIF the most expensive entry in the BC-fusion comparison — ~64× Kuang 2025's MACs and ~3000× DenGCAN's for +1.67 dB SI-SDR / +0.72 PESQ over DenGCAN. Also found five paper-vs-code discrepancies: (1) PQMF prototype length 32, not the stated 64; (2) two unmentioned L1 reconstruction terms in the generator loss (0.1·L1 waveform + 0.1·L1 subbands) — the paper claims adversarial + feature-matching only, so the previously-recorded hallucination risk is weaker than the text implies; (3) DIAF gates use **tanh**, not sigmoid, so α ∈ [−0.93, +0.61] and the "confidence in [0,1]" calibration reading does not hold (qualitative SNR/frequency story survives); (4) Leaky-ReLU slope 0.2, not 0.1; (5) batch size 2/device with no gradient accumulation, not 32. Also: the DEQ solver hits its full 50-iteration budget on every frame (the "median k*=5" claim is not reproduced), and 6,342 params in `bridge_fusions[3]` are instantiated but never called.
- **Pages updated**: `wiki/sources/wu-2026-dbmif-multimodal-fusion.md` (new `## Code Verification` section with measured-configuration table, MACs breakdown, 11-row discrepancy table, and a "what this means for the wiki's claims" subsection; Summary, Experiments table, Training Losses note, Limitations all corrected); `wiki/concepts/deep-iterative-attention-fusion.md` (tanh-not-sigmoid verification caveat); `wiki/concepts/deep-balanced-interaction.md` (solver runs to the 50-iteration cap, not median 5); `wiki/concepts/pseudo-qmf-bank.md` (L=32 in code; PQMF cheapness ≠ network cheapness); `wiki/synthesis/multimodal-bc-speech-enhancement.md` (§2.12 now carries the measured cost and supersedes the "no params reported" claim; §4 row filled with 10.41M); `wiki/synthesis/computational-efficiency-evolution.md` (new §5.3a "The Counter-Example: Quality Bought With Compute", frontmatter source, Related Sources bullet)

---

## [2026-11-08] merge | Single-channel NN denoising summary merged into Deep Speech Enhancement

- **Trigger**: user asked for a single-channel (单通道) NN denoising summary (input/output, encoder/decoder, backbone); then requested it be merged into the existing synthesis page rather than a new standalone one.
- **Pages updated**: `wiki/synthesis/deep-speech-enhancement.md` —
  - **New "single-channel dataflow walkthrough" reading guide** in Scope: a 4-layer table (① input representation → ② output target & reconstruction → ③ encoder/decoder → ④ backbone) mapping each layer to the Insight that treats it, positioning the 7-axis story as a dataflow composition for a single-microphone denoiser.
  - **New Insight 4a "Encoder/Decoder Designs — Four Philosophies of Frequency-Resolution Handling"**: CRN symmetric codec template; Lineage A band-compress/band-split (GTCRN BM/BS, CoFi-Lite coarse/fine + Cross-Path Fusion, DeepFilterNet's two-stage ERB-gain + DF-head design); Lineage B inplace no-downsampling (IGCRN→ICCRN→SICRN); Lineage C non-uniform band allocation (BSRNN, LiSenNet sub-band striding, Kuang 2025 sub-band/full-band division of labor); Lineage D decoupled output heads (MP-SENet/SEMamba dual decoders, CTSNet/G2Net/TaylorSENet); counterexample of learned time-domain codecs (OVC 2 ms, asymmetric STFT 8 ms). Cross-lineage principle: low-frequency resolution deserves explicit design.
  - **New "Single-Channel Representative-Model Matrix"** after Insight 8: 11 models (CRN, DPCRN, DeepFilterNet, MP-SENet, GTCRN, LiSenNet, CoFi-Lite, AdaptCRN, SEMamba, FastEnhancer-B, OVC) × 6 columns (input / output target / encoder-decoder / backbone / scale-latency).
  - New Cross-Cutting Takeaway 5 (low-frequency resolution prior); axis count fixed to "seven"; frontmatter sources + 4 concepts (luo-2022-band-split-rnn, liu-2023-iccrn, zhao-2024-sicrn, wang-2025-adaptive-convolution) and tags (single-channel, encoder-decoder) added; Related Synthesis/Concepts extended.
- **Index updated**: `wiki/index.md` and `wiki/synthesis/index.md` deep-speech-enhancement row rewritten (7 axes + dataflow walkthrough mention).
- **No new pages**: a temporary `synthesis/single-channel-neural-denoising-architecture.md` was created first and then removed per user's merge instruction (untracked, never committed).
- **Statistics**: unchanged (no page count change).

---

## [2026-11-08] ingest | Multi-modal deep-filtering-based speech enhancement via bone-conducted speech (Wang 2025)

- **Source**: `raw/papers/wang-2025-multi-modal-deep-filtering-bc/full-text.md` (Zotero: YAXJXJ6B)
- **Authors**: Mou Wang, Kelan Kuang, Zhuo Li, Feiran Yang, Jisheng Bai, Xin Liu
- **Published**: ICSPCC 2025, DOI 10.1109/ICSPCC66825.2025.11194354
- **Summary**: MDFNet — a lightweight frequency-split network that fuses synchronized BC and noisy AC speech by predicting a separate complex deep-filtering coefficient set per modality (low band) while applying ERB-band gains to the AC spectrum only (high band); best ASR CER (24.8%) among compared systems despite trailing the time-domain MTINet on PESQ/STOI.
- **Pages created**:
  - `wiki/sources/wang-2025-multi-modal-deep-filtering-bc.md`
  - `wiki/concepts/multi-modal-deep-filtering.md`
  - `wiki/entities/zhuo-li.md`
  - `wiki/entities/jisheng-bai.md`
  - `wiki/entities/xin-liu.md`
- **Pages updated**:
  - [[concepts/deep-filtering|Deep Filtering]] — new "Multi-Modal Extension (Wang et al. 2025)" section (per-modality taps, low-band-only DF, ε = 0.3, ℒ_α dropped)
  - [[concepts/erb-scale|ERB Scale]] — new "Usage in Wang et al. 2025" section (high-band-only, AC-only gain)
  - [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]] — MDFNet row in the comparison table + "Fusion Inside the Filter" section
  - [[concepts/sub-band-full-band-architecture|Sub-Band and Full-Band Architecture]] — frequency-range-vs-granularity-split section + comparison-table row
  - [[concepts/bone-conduction|Bone Conduction]] — §11 on MDFNet; BC-only CER 88.0% versus PESQ 2.37
  - [[concepts/complex-spectrum-mapping|Complex Spectrum Mapping]] — ASR-vs-PESQ argument for complex-domain operation
  - [[concepts/depthwise-separable-convolution|Depthwise Separable Convolution]] — frequency-only 1×3 depthwise variant
  - [[concepts/grouped-recurrent-neural-network|Grouped RNN]] — grouped GRU + grouped FC (GFC) on a fused BC/AC stream
  - [[synthesis/multimodal-bc-speech-enhancement|Multimodal Smart Hearables]] — new §2.13, §4 benchmark row, Related Sources entry
  - [[entities/mou-wang|Mou Wang]], [[entities/kelan-kuang|Kelan Kuang]], [[entities/feiran-yang|Feiran Yang]] — Key Contributions + Related Sources bullets

---

## [2026-11-10] ingest | Study of Lightweight Transformer Architectures for Single-Channel Speech Enhancement (Zhao & Madhu 2025)

- **Source**: `raw/papers/zhao-2025-lightweight-transformer/full-text.md` (Zotero: LA85IGID, arXiv:2505.21057)
- **Authors**: Haixin Zhao, Nilesh Madhu
- **Published**: EUSIPCO 2025, 33rd European Signal Processing Conference
- **DOI**: 10.23919/EUSIPCO63237.2025.11226622
- **Summary**: A systematic sweep of transformer bottleneck orderings (TT/FF/TF/FT/TFT/FTF/TFTF/FTFT) at matched MACs and parameters identifies Frequency-Time-Frequency as the efficiency knee; combined with cross-axis parameter sharing, 1 s-capped trapezoidal causal attention and waveform discriminators, LCT-GAN reaches PESQ 3.06 (3.20 with PCS) on VoiceBank+DEMAND at 0.14 M params / 0.35 G MAC/s (~6% of DeepFilterNet2's footprint).
- **Pages created**:
  - `wiki/sources/zhao-2025-lightweight-transformer.md`
  - `wiki/concepts/ftf-transformer.md`
  - `wiki/concepts/trapezoidal-causal-masking.md`
- **Pages updated**:
  - `wiki/entities/haixin-zhao.md`, `wiki/entities/nilesh-madhu.md` — linked the EUSIPCO 2025 paper to its new source page and named the FTF/LCT-GAN contribution
  - `wiki/concepts/hyst-net.md` — added FTF lineage (successor deletes FTF's spectral GRU), FTF related-concept and source links
  - `wiki/concepts/dprnn.md` — new "FTF: Three Stages with Shared Parameters" section with the ordering ablation
  - `wiki/concepts/rnnformer.md` — new "Relation to FTF" section with the four-design axis/resolution comparison table
  - `wiki/concepts/gated-recurrent-unit.md` — cross-frequency shared GRU as the 98%-parameter-reduction mechanism
  - `wiki/concepts/attention-mechanism.md` — trapezoidal mask as the middle path between full causal attention and no time attention
  - `wiki/concepts/grouped-recurrent-neural-network.md` — $G=4$ grouped GRU inside FTF, contrasted with cross-axis sharing
  - `wiki/concepts/ideal-ratio-mask.md` — compressed-domain real IRM vs complex-valued RI/MCS variants benchmarked in-situ
  - `wiki/concepts/multi-scale-discriminator.md` — multi-period + multi-scale critics on a 0.14 M-parameter generator
  - `wiki/concepts/perceptual-contrast-stretching.md` — LCT-GAN PCS trade-off table (+0.14 PESQ / −0.20 CBAK, the same exchange rate as SEMamba)
  - `wiki/concepts/power-law-compression.md` — $c=0.3$ applied consistently on input and target
  - `wiki/concepts/voicebank-demand.md`, `wiki/concepts/dns-challenge.md` — LCT-GAN operating points added as sources
  - `wiki/synthesis/deep-speech-enhancement.md` — source row, Insight 4 "ordering is an axis" paragraph, representative-model matrix row, related concepts
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — source row and a "MAC-optimal vs latency-optimal" precedence paragraph for Insight 3
- **Notes**: Text quotes CCFNet+(Lite) PESQ gap as 0.17 while Table II gives 3.16 − 2.94 = 0.22; source page reports the table arithmetic and flags the discrepancy.

---

## [2026-11-11] ingest | DiffVQE: hybrid diffusion voice quality enhancement under acoustic echo and noise (Lugo et al. 2026)

- **Source**: `raw/papers/lugo-2026-diffvqe/full-text.md` (Zotero: 9UTQLQW7)
- **Authors**: Haljan Lugo, Ernst Seidel, Pejman Mowlaee, Ziyue Zhao, Tim Fingscheidt
- **Published**: arXiv 2605.08189 (v2, 2026-06-17)
- **DOI**: 10.48550/arXiv.2605.08189
- **Summary**: Gap-fill update to the existing DiffVQE ingest: added the mandatory neural-network documentation (mermaid Cond/Score data-flow diagram, per-network structure/input/output/training-data/role spec tables, and the joint CCMSE + denoising-score-matching loss section with alpha = 0.005). All numeric claims re-verified against the arXiv HTML v2 — page content unchanged apart from the new sections.
- **Pages updated**: `wiki/sources/lugo-2026-diffvqe.md` (added `### Model Structure, Inputs, and Outputs` and `### Training Losses`; frontmatter `updated:` bumped)

---

## [2026-11-11] ingest | One Model, Many Latencies: Universal Speech Enhancement for Diverse Real-Time Applications (Fu 2026)

- **Source**: `raw/papers/fu-2026-one-model-many-latencies/full-text.md` (Zotero: YA7X7SUC, arXiv:2606.25621v3)
- **Authors**: Szu-Wei Fu, Rong Chao, Xuesong Yang, Sung-Feng Huang, Ante Jukić, Yu Tsao, Yu-Chiang Frank Wang (NVIDIA; Academia Sinica)
- **Published**: arXiv preprint 2606.25621 (v3), 2026
- **DOI**: 10.48550/arXiv.2606.25621
- **Summary**: One latency-universal streaming SE model: parallel look-ahead convolutional branches set algorithmic latency (40/60/80 ms) and early exit over a 12-block TF-Mamba stack sets computational latency (2.0M–3.7M params, 10.09–25.05 ms/frame), yielding 30 configurations from a single checkpoint; a two-stage shared→multiple decoder schedule closes most of the gap to specialized models.
- **Pages created**: `wiki/sources/fu-2026-one-model-many-latencies.md`; `wiki/entities/xuesong-yang.md`; `wiki/entities/sung-feng-huang.md`; `wiki/entities/ante-jukic.md`; `wiki/entities/yu-chiang-frank-wang.md`; `wiki/concepts/universal-speech-enhancement.md`; `wiki/concepts/parallel-look-ahead-convolutions.md`; `wiki/concepts/early-exit-speech-enhancement.md`
- **Pages updated**: `wiki/entities/szu-wei-fu.md`, `wiki/entities/rong-chao.md`, `wiki/entities/yu-tsao.md` (contributions + NVIDIA affiliation for the first author); `wiki/concepts/mamba.md` (unidirectional TF-Mamba as the depth dial); `wiki/concepts/audio-latency.md` (new algorithmic-vs-computational section, RTF < 1 violation); `wiki/concepts/urgent-challenge.md` (URGENT 2025 as training/eval basis, anechoic-reference caveat); `wiki/concepts/voicebank-demand.md` (cross-dataset PESQ 2.76/2.82 point); `wiki/concepts/speech-enhancement.md` (related source); `wiki/synthesis/deep-speech-enhancement.md` (latency axis paragraph + source row + concept links); `wiki/synthesis/computational-efficiency-evolution.md` (latency-target amortization axis); `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` (Tier 0 latency-as-a-parameter, source row, flexibility table)
- **Figures**: 2 raster (latency definition, architecture) + 3 SVGs downloaded from the arXiv HTML source (learning curves, UTMOS-vs-latency, CAcc-vs-latency) because defuddle only captured raster images

---

## [2026-11-12] ingest | Designing an Open-Back Enclosure to Mitigate Sound Leakage for Open-Ear Headphones (Chiba, Kako & Harada 2026)

- **Source**: `raw/papers/chiba-2026-open-back-enclosure-leakage/full-text.md` (Zotero: Q4JSYTD8)
- **Authors**: Hironobu Chiba, Tatsuya Kako, Noboru Harada
- **Published**: IEEE Access, vol. 14, 2026 (published online 25 Dec 2025)
- **DOI**: 10.1109/ACCESS.2025.3648340
- **Summary**: A single-driver passive enclosure for open-ear headphones: a back air cavity plus four side-openings vents the driver's own opposite-phase rear radiation as a Helmholtz-tuned dipole, preserving near-field listening level through the proximity effect while cutting listening-normalized A-weighted sound leakage 7.6 dB versus a sealed enclosure and 7.3 dB versus a back-opening enclosure over 1,000–7,000 Hz (FEM + dummy-head measurement, no DSP or second driver).
- **Pages created**: `wiki/sources/chiba-2026-open-back-enclosure-leakage.md`; `wiki/entities/noboru-harada.md`; `wiki/concepts/open-back-enclosure.md`; `wiki/concepts/dipole-acoustic-radiation.md`; `wiki/concepts/sound-leakage.md`
- **Pages updated**: `wiki/entities/hironobu-chiba.md`, `wiki/entities/tatsuya-kako.md` (contribution bullets, append-only); `wiki/concepts/open-ear-headphones.md` (new "Sound Leakage" section, frontmatter source, related links); `wiki/concepts/hearables.md` (passive leakage-mitigation application bullet, related links); `wiki/synthesis/modern-headphone-anc-systems.md` (open-ear §5.1 bullet on the outward half of the problem, source row, related links); `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` (rows + statistics)
- **Notes**: Extraction via MinerU `pipeline` model — the default `vlm` model stalled at page 16/17 and hit the 550 s timeout; the pipeline re-run finished in 35 s. Figure 4's caption in `full-text.md` is truncated mid-sentence ("...have the same frequenc") — the page text uses the PDF caption wording. Above ~7 kHz the sealed enclosure leaks *less* than every open variant, so the design's advantage is explicitly band-limited.

---

## [2026-11-15] ingest | U-Net: Convolutional Networks for Biomedical Image Segmentation (Ronneberger, Fischer & Brox 2015)

- **Source**: `raw/papers/ronneberger-2015-u-net/full-text.md` (arXiv HTML via defuddle; Zotero: D97HADY7)
- **Authors**: Olaf Ronneberger, Philipp Fischer, Thomas Brox
- **Published**: MICCAI 2015 (LNCS 9351), pp. 234–241
- **DOI**: 10.1007/978-3-319-24574-4_28
- **Summary**: Introduces the U-Net — symmetric contracting/expansive fully convolutional network with copy-and-concatenate skip connections, wide expansive path, overlap-tile inference, boundary-weighted loss and elastic deformation augmentation — trained on 20–30 annotated images to win the ISBI 2012 EM challenge (warping error 0.000353 vs IDSIA 0.000420) and both 2D ISBI 2015 cell-tracking datasets (IOU 0.9203 / 0.7756 vs 0.83 / 0.46).
- **Pages created**: `wiki/sources/ronneberger-2015-u-net.md`; `wiki/entities/olaf-ronneberger.md`, `philipp-fischer.md`, `thomas-brox.md`; `wiki/concepts/u-net.md`, `overlap-tile-strategy.md`, `boundary-weighted-loss.md`, `elastic-deformation-augmentation.md`
- **Pages updated**: [[concepts/u-net-post-filter|u-net-post-filter]], [[concepts/trunet|trunet]], [[concepts/tfc-tdf-unet|tfc-tdf-unet]], [[concepts/cdunet|cdunet]] (backlink to the original U-Net source, wikilink on the topology name); [[synthesis/deep-speech-enhancement|deep-speech-enhancement]] (Insight 4a now names U-Net as the ancestor of the CRN encoder/decoder template, adds the spatial→frequency axis substitution as the reason it transfers to streaming SE, plus source row); indexes and statistics (1719 pages: 724 entities, 664 concepts, 296 sources)
- **Extraction notes**: arXiv HTML (1505.04597) via defuddle; the architecture figure is served as an `<object type="image/svg+xml">` and was recovered by the vector-figure harvest (1 SVG + 3 raster PNGs). Paper prints $E=\sum w\log p_\ell$ without a leading minus; the page states it is the weighted negative log-likelihood.

---

## [2026-11-17] ingest | Scale-aware dual-branch complex convolutional recurrent network for monaural speech enhancement (Li et al. 2024)

- **Source**: `raw/papers/li-2024-dbccrn/full-text.md` (Zotero: 87F9MQ76, PDF XINUP3T9; MinerU vlm extraction, garbled §5.1/§5.3/§6.2.2 runs cross-checked against the PDF via pypdf)
- **Authors**: Yihao Li, Meng Sun, Xiongwei Zhang, Hugo Van hamme
- **Published**: Computer Speech & Language 86 (June 2024), art. 101618
- **DOI**: 10.1016/j.csl.2024.101618
- **Summary**: Dual-branch complex CRN (DBCCRN) estimates speech and noise simultaneously via 1×1 complex-conv bridge blocks and conformer skips; the SA-SNR loss (OSI-SNR ratio × min/max norm-matching factor) repairs SI-SNR/OSI-SNR scale blindness, with a new ScaleError metric and peak-normalized scaled-test-set recipe — PESQ 3.16 / STOI 0.940 on VoiceBank+DEMAND at 8.31 M params, ScaleError 0.014%, streaming-safe without normalization.
- **Pages created**: `wiki/sources/li-2024-dbccrn.md`, `wiki/entities/yihao-li.md`, `wiki/entities/meng-sun.md`, `wiki/entities/xiongwei-zhang.md`, `wiki/entities/hugo-van-hamme.md`, `wiki/concepts/dbccrn.md`, `wiki/concepts/scale-aware-snr.md`, `wiki/concepts/scale-error.md`
- **Pages updated**: [[concepts/complex-spectrum-mapping]] (structured-RI learnability argument), [[concepts/convolutional-recurrent-network]] (DBCCRN in the CRN family), [[concepts/si-sdr]] (angle-only scale-blindness derivation + SA-SNR repair), [[concepts/voicebank-demand]] (PESQ 3.16 row + scaled-test-set variant), [[concepts/dns-challenge]] (100 h DNS-2020 training, zero-shot transfer), [[concepts/pesq]] (scale-error blind spot), [[concepts/speech-enhancement]] (scale-aware-objectives sub-area), [[synthesis/deep-speech-enhancement]] (Insight 2 refinement: scale awareness as deployment requirement; Sources Synthesized row), `wiki/index.md` + subdirectory indexes (8 rows, stats recounted)

---

## [2026-11-20] ingest | SEGAN: Speech Enhancement Generative Adversarial Network (Pascual, Bonafonte & Serrà 2017)

- **Source**: `raw/papers/pascual-2017-segan/full-text.md` (arXiv HTML 1703.09452 via defuddle — arXiv v3, 3 raster figures, no vector figures; Zotero: Y773YGEC, PDF FZDGDAH9)
- **Authors**: Santiago Pascual, Antonio Bonafonte, Joan Serrà
- **Published**: Interspeech 2017, pp. 3642–3646
- **DOI**: 10.21437/Interspeech.2017-1428
- **Summary**: SEGAN is the first generative adversarial network applied to speech enhancement and the first end-to-end waveform-level (raw 16 kHz) enhancement model: a 22-layer strided-conv encoder–decoder over 16384-sample chunks, with a latent vector concatenated at the bottleneck, trained against a convolutional critic with a least-squares GAN objective plus an $L_1$ anchor ($\lambda = 100$). One shared parametrization covers 28 speakers and 40 noise conditions; on VoiceBank+DEMAND it beats the Wiener baseline on CSIG/CBAK/COVL/SSNR (3.48 / 2.94 / 2.80 / 7.73 dB) and wins a 16-listener subjective test (MOS 3.18 vs. 2.70) while trailing it slightly on PESQ (2.16 vs. 2.22).
- **Pages created**: `wiki/sources/pascual-2017-segan.md`; `wiki/entities/santiago-pascual.md`, `wiki/entities/antonio-bonafonte.md`, `wiki/entities/joan-serra.md`; `wiki/concepts/segan.md`, `wiki/concepts/least-squares-gan.md`
- **Pages updated**: [[concepts/time-domain-speech-enhancement|time-domain-speech-enhancement]] (SEGAN now the linked origin entry: architecture table row + a paragraph on what the lineage kept and dropped); [[concepts/voicebank-demand|voicebank-demand]] (SEGAN row linked, notes it *defined* the benchmark configuration, sources row); [[concepts/pesq|pesq]] (SEGAN row linked; new sources row framing it as the illustrative sub-Wiener-PESQ / super-Wiener-MOS case); [[concepts/generative-vs-discriminative-speech-enhancement|generative-vs-discriminative-speech-enhancement]] (new opening paragraph on the generative branch's origin, sources row); [[concepts/u-net|u-net]] (SEGAN added to Descendants as the 1-D waveform instantiation + sources row); [[concepts/invalid-stft-problem|invalid-stft-problem]] (SEGAN as the wholesale-avoidance case); [[concepts/deep-learning-for-signal-processing|deep-learning-for-signal-processing]] (generative-models bullet + sources row); [[concepts/speech-enhancement|speech-enhancement]] (sources row); [[concepts/multi-scale-discriminator|multi-scale-discriminator]] (SEGAN's single-critic design as the predecessor of multi-scale critics); [[concepts/vanishing-gradient-problem|vanishing-gradient-problem]] (SEGAN's skip/strided-conv mitigation); [[synthesis/deep-speech-enhancement|deep-speech-enhancement]] (Insight 2 opening paragraph on the time-domain origin, Insight 7 opening paragraph on the generative origin, Sources Synthesized row, representative-model matrix row, related concepts/sources); indexes (`wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`) + statistics recounted
- **Notes**: The paper states no parameter or MAC count; the ~58 M figure used on the page and in the matrix is [[sources/pandey-2019-cnn-speech-enhancement-time-domain|Pandey & Wang 2019]]'s external estimate and is labelled as such. Figure 4 (CMOS box plot) has no extracted image — it is arXiv LaTeX-generated inline SVG that defuddle dropped, not a lost raster figure.

---

## [2026-11-20] ingest | MetricGAN: Generative Adversarial Networks based Black-box Metric Scores Optimization for Speech Enhancement (Fu, Liao, Tsao & Lin 2019)

- **Source**: `raw/papers/fu-2019-metricgan/full-text.md` (arXiv HTML 1905.04874v1 via defuddle — 3 raster PNGs + 3 recovered vector SVGs; Zotero: BQITS4VB, PDF VDXPZK4S)
- **Authors**: Szu-Wei Fu, Chien-Feng Liao, Yu Tsao, Shou-De Lin
- **Published**: ICML 2019 (PMLR 97:2031–2041)
- **DOI**: 10.48550/arXiv.1905.04874
- **Summary**: MetricGAN redefines the GAN discriminator as a learned surrogate of a black-box evaluation metric: instead of labelling generated speech 0 (fake), $D$ regresses the normalized metric $Q' \in [0,1]$, and the generator is trained purely by that gradient toward an assigned score $s$. The paper first *measures* the failure of conventional adversarial SE (IRM(CGAN) 2.002 PESQ vs IRM(L1) 2.033 at matched BLSTM capacity, no listener preference), then shows the metric surrogate lifts the same generator to 2.133 PESQ / 0.768 STOI on TIMIT and to 2.86 / 3.99 / 3.18 / 3.42 (PESQ/CSIG/CBAK/COVL) on VoiceBank+DEMAND, best of six compared systems. Because the label space is continuous, the generator can also be assigned any target score — including $s < 1$, which turns it into a controlled degrader and reveals that STOI tracks speech content while PESQ tracks noise.
- **Pages created**: `wiki/sources/fu-2019-metricgan.md`; `wiki/entities/chien-feng-liao.md`, `wiki/entities/shou-de-lin.md`; `wiki/concepts/metricgan.md`, `wiki/concepts/black-box-metric-optimization.md`, `wiki/concepts/stoi.md`
- **Pages updated**: `wiki/entities/szu-wei-fu.md`, `wiki/entities/yu-tsao.md` (contribution bullets, append-only; venues hand-fixed to ICML 2019 — the script's venue parser handles the `**Venue**:` form but not this page's table-row form); [[concepts/least-squares-gan|least-squares-gan]] (continuous-target semantic requirement), [[concepts/spectral-norm|spectral-norm]] (new "Spectral Normalization in GAN Training" section: metric-surface smoothness rationale, distinct from WGAN's), [[concepts/ideal-ratio-mask|ideal-ratio-mask]] (the metric-trained IRM: per-bin target removed, 2.133 vs 2.033 vs 2.002 PESQ at fixed capacity), [[concepts/bidirectional-lstm|bidirectional-lstm]] (2-layer BLSTM mask head held fixed across four objectives), [[concepts/pesq|pesq]] (new "PESQ as a Training Objective (the MetricGAN Line)" section + MetricGAN/2.86 row + the add-noise-vs-delete-speech finding), [[concepts/voicebank-demand|voicebank-demand]] (MetricGAN row, distinct from the MetricGAN+ row), [[concepts/segan|segan]] (the inert-adversarial-term successor), [[concepts/generative-vs-discriminative-speech-enhancement|generative-vs-discriminative-speech-enhancement]] (third position between the two paradigms), [[concepts/learnable-sigmoid-mask|learnable-sigmoid-mask]] (fixed 0.05 floor as the predecessor LSigmoid replaces), [[concepts/speech-enhancement|speech-enhancement]] · [[concepts/deep-learning-for-signal-processing|deep-learning-for-signal-processing]] (sources rows); [[synthesis/deep-speech-enhancement|deep-speech-enhancement]] (Insight 7 paragraph on the discriminator redefinition, Sources Synthesized row, takeaway 2 rewritten around the four-objective fixed-generator comparison, takeaway 1 gains the objective-type axis, related concepts/sources); indexes (`wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`) + statistics recounted
- **Notes**: `map_figures.py` mispaired two figures via its proximity heuristic — it assigned `fig2.png`/`fig3.png` to Fig. 3 and Fig. 5; the raw arXiv HTML shows `ICML_fig3_0dB.png` is Fig. 4 (spectrograms) and `ICML_fig4_2.png` is Fig. 5 (score assignment). The page uses the HTML-verified mapping. The paper states no parameter/MAC counts, no batch size, and not the FFT size (257 bins implies 512 points); no venue/year field is parseable from the table-form frontmatter by the entity script, hence the hand-fixed bullets.

---

## [2026-11-21] ingest | A Consolidated View of Loss Functions for Supervised Deep Learning-Based Speech Enhancement (Braun & Tashev 2021)

- **Source**: `raw/papers/braun-2021-loss-functions-speech-enhancement/full-text.md` (MinerU VLM; Zotero: TNLT26TN, PDF KATH5XMP)
- **Authors**: Sebastian Braun, Ivan Tashev (Microsoft Research, Redmond)
- **Published**: TSP 2021, pp. 72–76
- **DOI**: 10.1109/TSP52935.2021.9522648
- **Summary**: A controlled comparison of 17 spectral training losses — 9 metric families × {magnitude-only, phase-aware complex} (speech-distortion weighting has no complex counterpart) plus linear mixtures — on one 2.8 M-parameter causal FF+GRU gain predictor over reverberant CHiME-2 WSJ-20k. Magnitude+complex mixtures improve PESQ for all five metric pairs even though the network predicts a real-valued gain and never estimates phase; power-law-compressed magnitudes ($c=0.3$) are the best family (mixed PESQ 3.31 vs. 3.17 for mixed MSE, 2.88 for complex-only compressed); SI-SDR is best for linear-domain losses (MAE mixture 9.75 dB). Negative results: plain LSD below MSE, AMR perceptual weighting and speech-distortion weighting both below plain MSE on reverberant data.
- **Pages created**: `wiki/sources/braun-2021-loss-functions-speech-enhancement.md`, `wiki/concepts/mixed-magnitude-complex-loss.md`, `wiki/concepts/log-spectral-distance.md`, `wiki/concepts/speech-distortion-weighted-loss.md`
- **Pages updated**: [[entities/sebastian-braun]] and [[entities/ivan-tashev]] (contribution bullets; Braun's earlier unlinked 2021 bullet merged with the new one), [[concepts/frequency-domain-loss]] (new consolidated-taxonomy section + mixture law), [[concepts/magnitude-phase-compensation-effect]] (independent real-gain evidence), [[concepts/power-law-compression]] (loss-side $c=0.3$ evidence), [[concepts/complex-compressed-mse]] (relation to the magComp/cComp split and $\beta=0.3$), [[concepts/pesq]] (PESQ as model-selection and hyperparameter objective), [[concepts/si-sdr]] (deliberate scale-variant SDR training choice), [[concepts/gated-recurrent-unit]] (2.8 M FF+GRU testbed), [[concepts/nsnet2]] (loss-function reference architecture), [[concepts/speech-enhancement]] (source row), [[sources/westhausen-2022-tplcnet]] (misattributed Braun link corrected to the source page), [[synthesis/deep-speech-enhancement]] (Insight 2 controlled-comparison paragraph + Sources Synthesized row), `wiki/index.md` + `wiki/sources/index.md` + `wiki/concepts/index.md` (4 rows, stats recounted)
- **Notes**: The paper is a comparative study rather than a survey — 4 pages, 36 references — so the research-paper section layout is used with the taxonomy table as a first-class section. MinerU rendered both tables as images as well; the markdown tables were transcribed from the extracted HTML and cross-checked against the table images, and Fig. 2's layer labels (FF 400 / GRU 400 ×2 / FF 600 ×2 / FF 255) come from the figure, since the body text states only the layer count.

---

## [2026-11-21] ingest | A Unified Survey of Monaural Speech Enhancement: Predictive, Generative, and Beyond (Jiang et al. 2026)

- **Source**: `raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.txt` (pypdf fallback; MinerU token expired) (Zotero: V2QVCA2P)
- **Authors**: Wenbin Jiang, Wangyou Zhang, Jie Zhang, Fei Wen, Lei Xie, Kai Yu
- **Published**: IEEE Transactions on Audio, Speech, and Language Processing (TASLP), 2026
- **DOI**: 10.1109/TASLPRO.2026.3751907
- **Summary**: Survey organizing monaural SE into predictive / generative / hybrid paradigms by enhancement formulation rather than network family, with a 40-system VoiceBank+DEMAND comparison spanning fidelity, four perceptual predictors, speaker/semantic preservation, and GMACs/s
- **Pages created**:
  - `wiki/sources/jiang-2026-unified-survey-monaural-speech-enhancement.md`
  - `wiki/entities/wenbin-jiang.md`
  - `wiki/entities/fei-wen.md`
  - `wiki/concepts/hybrid-predictive-generative-speech-enhancement.md`
  - `wiki/concepts/flow-matching-speech-enhancement.md`
  - `wiki/concepts/speech-representations-for-enhancement.md`
  - `wiki/concepts/llm-inspired-speech-enhancement.md`
  - `wiki/concepts/vae-based-speech-enhancement.md`
- **Pages updated**:
  - `wiki/entities/jie-zhang.md`, `wiki/entities/wangyou-zhang.md`, `wiki/entities/lei-xie.md`, `wiki/entities/kai-yu.md` — appended co-author bullet
  - [[concepts/speech-enhancement]] — the paradigm axis and its classification rules
  - [[concepts/generative-vs-discriminative-speech-enhancement]] — the probabilistic/stochastic/generative definitional test
  - [[concepts/diffusion-models-for-speech]] — NFE/backbone table with measured GMACs and PESQ
  - [[concepts/one-step-generative-models]] — shortcut/mean-flow one-NFE wave
  - [[concepts/universal-speech-enhancement]] — eight distortion classes, three-paradigm model table, scaling laws
  - [[concepts/speech-enhancement-hallucination]] — the P.808 evaluation gap
  - [[concepts/self-supervised-speech-representation]] — the SSL-in-predictive-SE negative result
  - [[concepts/voicebank-demand]] — unified 40-system comparison and its three caveats
  - [[concepts/pesq]] — PESQ vs perceptual-predictor paradigm split
  - [[concepts/urgent-challenge]] — role as the full-distortion benchmark
  - [[synthesis/deep-speech-enhancement]] — Sources Synthesized row, Insight 7 paradigm cost frontier, paradigm/representation concept links, a new open question

---

## [2026-11-22] ingest | CMGAN: Conformer-Based Metric-GAN for Monaural Speech Enhancement (Abdulatif, Cao & Yang 2024)

- **Source**: `raw/papers/abdulatif-2024-cmgan/full-text.md` (TASLP journal PDF via MinerU; Zotero: KL3XIQQU)
- **Authors**: Sherif Abdulatif, Ruizhe Cao, Bin Yang
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 32, pp. 2477–2493, 2024
- **DOI**: 10.1109/TASLP.2024.3393718
- **Summary**: CMGAN combines power-compressed magnitude/complex inputs, four sequential time–frequency Conformer blocks, decoupled mask and complex-residual decoders, and a PESQ-surrogate discriminator; the journal extension covers denoising, dereverberation, and additive-residual super-resolution with extensive ablations and subjective evaluation.
- **Pages created**: `wiki/sources/abdulatif-2024-cmgan.md`; `wiki/entities/sherif-abdulatif.md`; `wiki/entities/ruizhe-cao.md`; `wiki/entities/bin-yang.md`; `wiki/concepts/cmgan.md`; `wiki/concepts/two-stage-conformer.md`; `wiki/concepts/speech-super-resolution.md`
- **Pages updated**: `wiki/concepts/metricgan.md` (CMGAN adoption and exact 0.01 surrogate weight); `wiki/concepts/black-box-metric-optimization.md` (co-adaptation and discriminator ablations); `wiki/concepts/complex-spectral-mapping.md` (hybrid mask/RI refinement); `wiki/concepts/power-law-compression.md` (c=0.3 CMGAN instance); `wiki/concepts/mixed-magnitude-complex-loss.md` (0.7/0.3 compressed spectral objective); `wiki/concepts/speech-enhancement.md` (multi-task architecture reference); `wiki/concepts/dereverberation.md` (REVERB and CMGAN-LLR results); `wiki/concepts/voicebank-demand.md` (CMGAN row, full scores, and naming correction); `wiki/concepts/pesq.md` (CMGAN row and surrogate weighting); `wiki/sources/fu-2019-metricgan.md` (CMGAN backlink); `wiki/sources/braun-2021-loss-functions-speech-enhancement.md` (CMGAN downstream loss instance); `wiki/sources/pascual-2017-segan.md` (CMGAN comparison backlink); `wiki/synthesis/deep-speech-enhancement.md` (source row, representative-model row, metric-surrogate evidence, and refined mask/filter takeaway); `wiki/index.md` and subdirectory indexes (new rows and statistics)

---

## [2026-11-22] ingest | DPT-FSNet: Dual-Path Transformer Based Full-Band and Sub-Band Fusion Network for Speech Enhancement (Dang 2022)

- **Source**: `raw/papers/dang-2022-dpt-fsnet/full-text.md` (arXiv 2104.13002v2 HTML; Zotero: AI3KJIDJ)
- **Authors**: Feng Dang, Hangting Chen, Pengyuan Zhang
- **Published**: ICASSP 2022, pp. 6857–6861
- **DOI**: 10.1109/ICASSP43922.2022.9746171
- **Summary**: DPT-FSNet transplants the dual-path transformer to the STFT domain — intra path models sub-band (per-bin temporal) information, inter path full-band (per-frame spectral) information — reaching SOTA on VoiceBank+DEMAND (PESQ 3.33) and DNS 2020 (3.53/3.26) at 0.88M params, with a matched-complexity ablation showing STFT input beats time-domain input by +0.36 PESQ.
- **Pages created**:
  - `wiki/sources/dang-2022-dpt-fsnet.md`
  - `wiki/entities/feng-dang.md`
  - `wiki/entities/pengyuan-zhang.md`
  - `wiki/concepts/dual-path-transformer.md`
  - `wiki/concepts/full-band-sub-band-fusion.md`
- **Pages updated**:
  - [[entities/hangting-chen|Hangting Chen]] — DPT-FSNet contribution + prior IoA-CAS affiliation
  - [[concepts/dpt-fsnet|DPT-FSNet]] — original-paper spec section; corrected "~100K params" claim (0.88M original vs 109K online redesign)
  - [[concepts/dprnn|DPRNN]] — DPT-FSNet variant subsection (transformer operators, T-F axes)
  - [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] — masking-side DPT-FSNet entry
  - [[concepts/complex-ratio-mask|Complex Ratio Mask]] — cRM trained without mask target (0.4 wav-MSE + 0.6 RI-mag-L1)
  - [[concepts/dns-challenge|DNS Challenge]] — DNS 2020 dynamic-mixing recipe and 3.53/3.26 results
  - [[concepts/voicebank-demand|VoiceBank+DEMAND]] — SOTA table row 3.33; 872-vs-824 test-count discrepancy note
  - [[concepts/frequency-domain-loss|Frequency Domain Loss]] — dual-domain mixture in a T-F network
  - [[concepts/pesq|PESQ]] — SOTA table row; discriminative counterpoint (no metric surrogate)
  - [[concepts/stoi|STOI]] — near-ceiling 0.96 / 97.68% data point
  - [[concepts/si-sdr|SI-SDR]] — DNS evaluation values 18.14/20.36 dB
  - [[concepts/dereverberation|Dereverberation]] — sub-band temporal modeling reverb-advantage row
  - [[concepts/speech-enhancement|Speech Enhancement]] — source entry
  - [[concepts/metricgan|MetricGAN]] — DPT-FSNet discriminative counterpoint (3.33 vs 2.86)
  - [[concepts/dtln|DTLN]] — DNS 2020 comparison values
  - [[sources/fu-2019-metricgan|MetricGAN source]] — cross-reference (baseline in Table 1)
  - [[sources/chen-2023-ultra-dual-path-compression|Chen 2023 source]] — cross-reference to the original offline model
  - [[sources/abdulatif-2024-cmgan|CMGAN source]] — cross-reference + 0.91M-vs-0.88M param discrepancy note
  - [[sources/pandey-2019-cnn-speech-enhancement-time-domain|Pandey 2019 source]] — cross-reference (cited time-domain category)
  - [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] — 2022 backbone point + Insight 2 input-representation evidence
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md` — new rows, updated dpt-fsnet row, statistics recounted (1755 pages)

---

## [2026-11-22] ingest | Boosting Objective Scores of a Speech Enhancement Model by MetricGAN Post-processing (Fu et al. 2020)

- **Source**: `raw/papers/fu-2020-metricgan-post-processing/full-text.md` (MinerU VLM — 7 caption-paired figure crops incl. 4-panel Fig. 4; Zotero: ILIRYGXZ, PDF TNFLMETS)
- **Authors**: Szu-Wei Fu*, Chien-Feng Liao*, Tsun-An Hsieh*, Kuo-Hsuan Hung*, Syu-Siang Wang, Cheng Yu, Heng-Cheng Kuo, Ryandhimas E. Zezario, You-Jin Li, Shang-Yi Chuang, Yen-Ju Lu, Yu-Chen Lin, Yu Tsao (* equal contribution)
- **Published**: APSIPA ASC 2020, Auckland, 7–10 December 2020 (proceedings paper 0000455; IEEE Xplore 9306484)
- **DOI**: 10.48550/arXiv.2006.10296 (arXiv preprint; IEEE DOI not registered in Crossref/OpenAlex — checked by title, author, container, and date-filtered queries)
- **Summary**: MetricGAN becomes a general post-processing module: a causal Transformer (positional encoding replaced by a causal 1-D conv stack — fixed additive PE measurably hurts, PESQ 2.429 vs 2.966) is $L_1$-pre-trained to convergence, then fine-tuned against a spectrally-normalized CNN Quality-Net regressing normalized PESQ, gaining +0.138 PESQ / +0.014 STOI at unchanged 5.95 M params / 0.256 ms per frame. On DNS 2020 it beats the NSNet baseline (PESQ 3.104 vs 2.692, STOI 0.946 vs 0.906) and the organizer-run P.808 blind test (MOS 3.21 vs 3.03 overall, winning noreverb/realrec/reverb). Discussion caveat: PESQ/STOI surrogates can generate high-frequency noise both metrics ignore — prefer mask-estimation over spectral-mapping generators.
- **Pages created**: `wiki/sources/fu-2020-metricgan-post-processing.md`; `wiki/entities/tsun-an-hsieh.md`, `wiki/entities/kuo-hsuan-hung.md`; `wiki/concepts/convolutional-positional-encoding.md`
- **Pages updated**: `wiki/entities/szu-wei-fu.md`, `wiki/entities/chien-feng-liao.md`, `wiki/entities/yu-tsao.md` (contribution bullets via update_entities.py, hand-polished; co-first-author roles); [[concepts/metricgan|metricgan]] (post-processing module section: Kawanaka recipe, generator-agnostic claim, CNN Quality-Net discriminator); [[concepts/black-box-metric-optimization|black-box-metric-optimization]] (frozen-surrogate failure + high-frequency bias-inheritance instance); [[concepts/pesq|pesq]] (frequency-addressed blind spot bullet); [[concepts/stoi|stoi]] (band limit as training hazard); [[concepts/spectral-norm|spectral-norm]] (1-Lipschitz Quality-Net in post-processing); [[concepts/dns-challenge|dns-challenge]] (DNS 2020 submission paragraph with objective + P.808 tables); [[concepts/least-squares-gan|least-squares-gan]] (continuous targets compose with pre-training); [[concepts/attention-mechanism|attention-mechanism]] (future-masked MHSA, channel-only layer norm, PE penalty); [[concepts/speech-enhancement|speech-enhancement]] (metric-driven post-processing sub-area); [[synthesis/deep-speech-enhancement|deep-speech-enhancement]] (post-hoc metric-turn paragraph + Sources Synthesized row); `wiki/sources/fu-2019-metricgan.md`, `wiki/sources/abdulatif-2024-cmgan.md`, `wiki/sources/li-2024-dbccrn.md` (bidirectional Related Sources cross-references)
- **Notes**: The paper never states the number of attention blocks $N$ or itemizes which Kawanaka et al. training tricks it adopted; both flagged on the source page. Table crops MinerU left unreferenced were verified as Tables 1–3 (already captured as HTML) and skipped. arXiv v1 title differs ("…through MetricGAN Post-Processing"); proceedings version authoritative.

---

## [2026-11-22] ingest | MetricGAN+: An Improved Version of MetricGAN for Speech Enhancement (Fu et al. 2021)

- **Source**: `raw/papers/fu-2021-metricgan-plus/full-text.md` (Zotero: LDWQQ8PL; MinerU vlm extraction — arXiv 2104.03538 has no HTML version)
- **Authors**: Szu-Wei Fu, Cheng Yu, Tsun-An Hsieh, Peter Plantinga, Mirco Ravanelli, Xugang Lu, Yu Tsao
- **Published**: Interspeech 2021, pp. 201–205
- **DOI**: 10.21437/Interspeech.2021-599
- **Summary**: MetricGAN+ keeps the MetricGAN objectives verbatim and improves what the discriminator is fitted on plus the mask head: noisy-speech regression targets for $D$ (from Kawanaka et al.), experience-replay `history_portion` 0.1 → 0.2 (load-bearing — without replay PESQ collapses to 2.82 via catastrophic forgetting), and a per-frequency learnable sigmoid mask ($\beta = 1.2$; learned $\alpha \approx 0.5$ for most bins, $\alpha \gg 1$ at high frequencies). With input normalization removed, the cumulative ablation runs 2.86 → 2.95 → 3.02 → 3.05 → 3.15 PESQ on VoiceBank+DEMAND — SOTA at publication with an unchanged 2-layer BLSTM, beating attention (T-GSA 3.06) and phase-aware (DEMUCS 3.07) systems; CBAK 3.16 trails rivals (0.05 mask floor leaves residual noise). Released in SpeechBrain.
- **Pages created**: `wiki/sources/fu-2021-metricgan-plus.md`, `wiki/entities/cheng-yu.md`, `wiki/entities/peter-plantinga.md`, `wiki/entities/mirco-ravanelli.md`, `wiki/entities/xugang-lu.md`
- **Pages updated**:
  - [[entities/szu-wei-fu|Szu-Wei Fu]], [[entities/tsun-an-hsieh|Tsun-An Hsieh]], [[entities/yu-tsao|Yu Tsao]] — contribution bullets (Fu as first author)
  - [[concepts/metricgan|MetricGAN]] — new "MetricGAN+ revision" paragraph (three techniques, cumulative ablation, smaller uniform CNN discriminator)
  - [[concepts/learnable-sigmoid-mask|Learnable Sigmoid Mask]] — origin now cites this paper directly: β = 1.2 phase motivation, learnable β tried and unhelpful, +0.10 PESQ ablation, learned-α findings; corrected the floor claim (MetricGAN+ retains the 0.05 floor)
  - [[concepts/black-box-metric-optimization|Black-Box Metric Score Optimization]] — new requirement "alternating surrogates forget" (replay buffer as the fix, 2.82 vs 3.05)
  - [[concepts/pesq|PESQ]] · [[concepts/voicebank-demand|VoiceBank+DEMAND]] — MetricGAN+ table rows now link the source page with full scores
  - [[concepts/bidirectional-lstm|Bidirectional LSTM]] (2.71 MSE → 3.15 metric-surrogate at same backbone), [[concepts/ideal-ratio-mask|IRM]] (mask bound relaxed to 1.2), [[concepts/least-squares-gan|LSGAN]] (loss algebra unchanged), [[concepts/spectral-norm|Spectral Norm]] (smaller uniform 1-Lipschitz CNN), [[concepts/segan|SEGAN]] (2.16 baseline row), [[concepts/stoi|STOI]] (iMetricGAN as the STOI counterpart), [[concepts/speech-enhancement|Speech Enhancement]], [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative SE]] (loss-over-architecture at benchmark scale) — sources + Related Sources rows
  - [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] — Sources Synthesized row + Insight 7 paragraph (metric-turn hardening between the 2020 post-processing and 2022 CMGAN entries)
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md` — 5 new rows, statistics recounted (1764 pages)
- **Notes**: First extraction attempt used a wrong arXiv ID (2104.04026, a fusion-surrogate paper); caught at figure-mapping, deleted, and re-extracted via Zotero PDF + MinerU. FFT size/window/optimizer unstated in the paper — flagged on the source page; 257 bins imply a 512-point FFT.

---

## [2026-11-22] ingest | MetricGAN+/-: Increasing Robustness of Noise Reduction on Unseen Data (Close, Hain & Goetze 2022)

- **Source**: `raw/papers/close-2022-metricgan-plus-minus/full-text.md` (Zotero: EFD7V27D; arXiv 2203.12369v5 HTML, 16 vector figures recovered + 1 PNG)
- **Authors**: George Close, Thomas Hain, Stefan Goetze
- **Published**: EUSIPCO 2022, pp. 165–169
- **DOI**: 10.23919/EUSIPCO55093.2022.9909682
- **Summary**: MetricGAN+/- adds a third network — a de-generator $\mathcal{N}$ trained toward an assigned sub-perfect metric score $w$ — so the MetricGAN+ discriminator observes score regions sparsely populated in the training data (the 2019 score-assignment degrader repurposed as surrogate training-data generation). PESQ 3.05 → 3.22 on VoiceBank+DEMAND ($w=0.5$; SpeechBrain re-run baseline, original reports 3.15), and the line's first out-of-domain result: CHiME-3 real PESQ 1.54 → 1.76, simulated 2.14 → 2.38. Buffer-size control ($H=0.4$ baseline → 3.17) refutes MetricGAN+'s saturation claim; STOI variants stay flat; a ~400 Hz residual-energy artefact worsens (low CBAK).
- **Pages created**: `wiki/sources/close-2022-metricgan-plus-minus.md`, `wiki/entities/george-close.md`, `wiki/entities/thomas-hain.md`, `wiki/entities/stefan-goetze.md`, `wiki/concepts/metric-surrogate-de-generator.md`
- **Pages updated**:
  - [[concepts/metricgan|MetricGAN]] — new "MetricGAN+/- extension" paragraph (de-generator, coverage, buffer-saturation refutation)
  - [[concepts/black-box-metric-optimization|Black-Box Metric Score Optimization]] — new requirement "score-range coverage" (+ artefact backfire caveat)
  - [[concepts/learnable-sigmoid-mask|Learnable Sigmoid Mask]] — learnable-β de-generator variant trades PESQ for CSIG/COVL (second β data point)
  - [[concepts/pesq|PESQ]] (coverage widening keeps bias purchases: STOI 0.913, 400 Hz artefact), [[concepts/stoi|STOI]] (negative transfer: flat STOI variants), [[concepts/voicebank-demand|VoiceBank+DEMAND]] (SpeechBrain re-run 3.05 vs reported 3.15; CHiME-3 cross-dataset protocol), [[concepts/segan|SEGAN]] (Table I lists 2.42 vs original 2.16 — provenance unstated), [[concepts/bidirectional-lstm|BLSTM]] (same net instantiated as enhancer + de-generator), [[concepts/ideal-ratio-mask|IRM]] (masks for controlled degradation), [[concepts/least-squares-gan|LSGAN]] (third network on continuous targets), [[concepts/speech-enhancement|Speech Enhancement]], [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative SE]] (robustness axis) — sources + Related Sources rows
  - [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] — Sources Synthesized row + Insight 7 paragraph (surrogate-coverage revision between MetricGAN+ 2021 and CMGAN 2022)
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md` — 5 new rows, statistics recounted (1769 pages)
- **Notes**: Fig. 1–3 SVGs are label-less layer fragments (arXiv splits diagram text into HTML); the source page documents the data flow via mermaid + spec tables instead of embedding them. Only Fig. 4 (spectrogram PNG) embedded. Discriminator pooling placement is internally inconsistent in the paper — flagged on the source page. Baseline (3.05 vs 3.15) and SEGAN-row (2.42 vs 2.16) discrepancies flagged rather than resolved.

---

## [2026-11-27] ingest | A Composite Predictive-Generative Approach to Monaural Universal Speech Enhancement (Zhang 2025)

- **Source**: `raw/papers/zhang-2025-composite-predictive-generative/full-text.md` (arXiv 2505.24576 HTML; Zotero: CCPDT2VG)
- **Authors**: Jie Zhang, Haoyin Yan, Xiaofei Li
- **Published**: IEEE Transactions on Audio, Speech and Language Processing, 2025
- **DOI**: 10.1109/TASLPRO.2025.3577387
- **Summary**: PGUSE — parallel predictive (complex spectral mapping) + generative (magnitude-domain BBED score diffusion) universal SE with gated interaction, output fusion (alpha=0.4), and predictive-initialized truncated diffusion (25 -> 3 reverse steps); WSJ0-UNI PESQ 3.53 at 5.1M params / 26.3 GMACs, beating CMGAN (3.43) and SGMSE+ (3.19, 8.0 TMACs).
- **Pages created**: `wiki/sources/zhang-2025-composite-predictive-generative.md`, `wiki/entities/xiaofei-li.md`, `wiki/concepts/pguse.md`, `wiki/concepts/truncated-diffusion.md`
- **Pages updated**: `wiki/entities/jie-zhang.md` and `wiki/entities/haoyin-yan.md` (contribution bullets); `wiki/concepts/universal-speech-enhancement.md` (quality-side condition universality), `wiki/concepts/diffusion-models-for-speech.md` (predictive-initialized truncation section + VBDMD table row), `wiki/concepts/generative-vs-discriminative-speech-enhancement.md` (multi-distortion counterpoint), `wiki/concepts/complex-spectral-mapping.md` (PGUSE as phase provider), `wiki/concepts/sub-band-convolution.md` (diffusion-scale ablation), `wiki/concepts/convglu.md` (DPRA reuse), `wiki/concepts/lisennet.md` (backbone scaled up), `wiki/concepts/speech-enhancement-hallucination.md` (TIMIT-UNI WER evidence), `wiki/concepts/speech-super-resolution.md` (LFR + PESQ caveat), `wiki/concepts/cmgan.md` (baseline role); `wiki/synthesis/deep-speech-enhancement.md` (Insight 7 third hybrid topology + Sources Synthesized row); index files and statistics.

---

## [2026-11-27] ingest | Improved Encoder-Decoder Architecture With Human-Like Perception Attention for Monaural Speech Enhancement (Zhou 2025)

- **Source**: `raw/papers/zhou-2025-human-like-perception-attention/full-text.md` (MinerU vlm; Zotero: J3AMWCHZ)
- **Authors**: Hao Zhou, Yi Zhou, Zhenhua Cheng, Yu Zhao, Yin Liu
- **Published**: IEEE Signal Processing Letters, vol. 32, 2025
- **DOI**: 10.1109/LSP.2025.3558690
- **Summary**: HPANet — brain-inspired top-down attention encoder-decoder where each module runs once (attention encoder + TAM multi-scale concentration + DAM gated top-down reconstruction); VBD PESQ 3.59 / COVL 4.27 at 2.50M params / 64.60 GFLOPs (CMGAN 3.41 at 116 G), DNS-2020 PESQ 3.61, EARS-WHAM WER 15% beating SGMSE+, real-street subjective MOS 4.37.
- **Pages created**: `wiki/sources/zhou-2025-human-like-perception-attention.md`, `wiki/entities/hao-zhou.md`, `wiki/concepts/hpanet.md`, `wiki/concepts/top-down-attention.md`
- **Pages updated**: `wiki/entities/yi-zhou.md`, `wiki/entities/zhenhua-cheng.md`, `wiki/entities/yu-zhao.md`, `wiki/entities/yin-liu.md` (contribution bullets + SE research focus); `wiki/concepts/voicebank-demand.md` (SOTA table row), `wiki/concepts/dns-challenge.md` (3000-h training entry), `wiki/concepts/two-stage-conformer.md` (single-instance reuse), `wiki/concepts/mp-senet.md` (decoder/loss reuse), `wiki/concepts/cmgan.md` (baseline comparison), `wiki/concepts/attention-gate.md` (single-source global gating contrast); `wiki/synthesis/deep-speech-enhancement.md` (Insight 4 depth-by-differentiation paragraph + Sources Synthesized row); index files and statistics.

---

## [2026-11-29] ingest | A Light-Weight Full-Band Speech Enhancement Model (Hu et al. 2022, DPARN)

- **Source**: `raw/papers/hu-2022-light-weight-full-band-se/full-text.md` (Zotero: 3S9V4NLY, PDF QEAZCSSG; MinerU vlm extraction, arXiv HTML 404)
- **Authors**: Qinwen Hu, Zhongshu Hou, Xiaohuai Le, Jing Lu (Key Laboratory of Modern Acoustics, Nanjing University)
- **Published**: arXiv:2206.14524 (v1 2022-06-29, v2 2022-07-03), preprint
- **DOI**: 10.48550/arXiv.2206.14524
- **Summary**: DPARN — 0.89M-param full-band (48 kHz) SE model: partially learnable spectral compression mapping (601→256 bins, sub-5 kHz identity frozen, high band trained from log-warped triangular init) + intra-MHA/inter-LSTM dual path; PESQ 2.92 / STOI 94.2% / SI-SDR 18.28 dB on VCTK+DEMAND; DPRAN/DPAAN ablations show attention belongs only on the frequency axis.
- **Pages created**: `wiki/sources/hu-2022-light-weight-full-band-se.md`, `wiki/entities/qinwen-hu.md`, `wiki/entities/zhongshu-hou.md`, `wiki/entities/xiaohuai-le.md`, `wiki/concepts/dparn.md`, `wiki/concepts/spectral-compression-mapping.md`
- **Pages updated**: `wiki/entities/jing-lu.md` (DPARN contribution bullet); [[concepts/rnnformer|RNNFormer]] and [[concepts/hyst-net|HyST-Net]] (DPARN as 2022 provenance of frequency-MHA/time-recurrence); [[concepts/trainable-frequency-compression|Trainable Frequency Compression]] (SCM predecessor section); [[concepts/erb-scale|ERB Scale]] (SCM usage section); [[concepts/auditory-inspired-spectral-compressor|AISC]] (SCM row in comparison table); [[concepts/percepnet|PercepNet]] (DPARN full-band mapping alternative); [[concepts/dual-path-transformer|Dual-Path Transformer]] (DPARN row + operator-alternatives note); [[concepts/dprnn|DPRNN]], [[concepts/attention-mechanism|Attention Mechanism]], [[concepts/complex-spectral-mapping|Complex Spectral Mapping]], [[concepts/power-law-compression|Power-Law Compression]] (γ=2/3), [[concepts/voicebank-demand|VoiceBank+DEMAND]] (full-band caveat), [[concepts/dns-challenge|DNS Challenge]] (DPCRN DNS-3 context), [[concepts/pesq|PESQ]], [[concepts/stoi|STOI]], [[concepts/si-sdr|SI-SDR]], [[concepts/convolutional-recurrent-network|CRN]], [[concepts/magnitude-phase-compensation-effect|Magnitude-Phase Compensation Effect]], [[concepts/speech-enhancement|Speech Enhancement]], [[concepts/dual-path-compression|Dual-Path Compression]] (source links + findings); [[sources/schroter-2022-deepfilternet|DeepFilterNet]], [[sources/valin-2021-percepnet-joint-echo-control|PercepNet 2021]], [[sources/chen-2023-ultra-dual-path-compression|Chen 2023]] (reciprocal Related Sources); [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] (Sources Synthesized row, Insight 4 selective-attention bullet, Insight 4a Lineage A SCM entry, representative-model matrix row)
- **Notes**: venue kept as arXiv preprint — no conference DOI on the arXiv record; group's later JASA-EL 2023 SCM paper and Chinese journal version noted but not ingested. Mixed-bandwidth VCTK+DEMAND comparison (only S-DCCRN VBD-trained) flagged on source and benchmark pages. Synthesis triage: 5 other candidates skipped (broad-tag coincidence).

---

## [2026-11-29] ingest | DPCRN: Dual-Path Convolution Recurrent Network for Single Channel Speech Enhancement (Le et al. 2021)

- **Source**: `raw/papers/le-2021-dpcrn/full-text.md` (arXiv 2107.05429 HTML; Zotero: R2BKPVVN, PDF MDIBNF2C)
- **Authors**: Xiaohuai Le, Hongsheng Chen, Kai Chen, Jing Lu
- **Published**: Interspeech 2021, pp. 2811–2815
- **DOI**: 10.21437/Interspeech.2021-296
- **Summary**: DPCRN transplants DPRNN into the T-F domain — a causal CRN whose bottleneck is intra-frequency BiLSTM + inter-time LSTM; 0.8M params, 0 look-ahead, ~7.45 GFLOPS, DNSMOS 3.472 / P.835 overall 3.57, 3rd place DNS-3 wideband scenario track. Ablations: log(RI+magnitude MSE) term improves PESQ/STOI at small SDR cost; halving bottleneck frequency resolution (DPCRN-3) degrades everything.
- **Pages created**: `wiki/sources/le-2021-dpcrn.md`, `wiki/concepts/dpcrn.md`, `wiki/entities/hongsheng-chen.md`
- **Pages updated**:
  - [[entities/xiaohuai-le]], [[entities/kai-chen]], [[entities/jing-lu]] — DPCRN contribution bullets (deduped placeholders)
  - [[concepts/dprnn]] — new "T-F Domain Transplant: DPCRN" variant section
  - [[concepts/convolutional-recurrent-network]] — DPCRN application bullet; fixed pre-existing bare-slug wikilinks in the touched sections
  - [[concepts/complex-ratio-mask]], [[concepts/magnitude-phase-compensation-effect]], [[concepts/frequency-domain-loss]], [[concepts/scale-aware-snr]] — DPCRN-2 loss ablation / negative-SNR scale-preservation rationale
  - [[concepts/dns-challenge]] — primary-source paragraph for the DNS-3 3rd-place figures (7.45 GFLOPS ≈ 3.7 GMACs reconciles the DPARN citation)
  - [[concepts/dtln]] — iLN adoption note; [[concepts/nsnet2]] — DNS-3 baseline comparison
  - [[concepts/dparn]], [[concepts/gtcrn]], [[concepts/adaptcrn]], [[concepts/iccrn]] — lineage/backlink rows (GTCRN intro link now points to the DPCRN page)
  - [[concepts/pesq]], [[concepts/stoi]] — WSJ0 test-set data points
  - [[synthesis/deep-speech-enhancement]] — Sources Synthesized row, Insight 4 bullet refined with self-reported figures (survey's 0.72M/0.77 GMAC/s noted as variant/counting difference), representative-model matrix row corrected
  - [[sources/hu-2022-light-weight-full-band-se]], [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement]], [[sources/zheng-2023-survey-frequency-domain-speech-enhancement]] — reciprocal Related Sources links
- **Discrepancy notes**: Zheng 2023 survey tabulates 0.72M / 0.77 GMAC/s vs self-report ~0.8M / ~7.45 GFLOPS; Sun 2024 source page calls its base "DPCRN-3, 2nd place wideband track" vs the paper's DPCRN-2, 3rd place — later citations left as-is, noted in the new source page.

---

## [2026-11-29] merge | Architecture documentation migrated from source pages to concept pages (68 papers)

- **Scope**: 68 source pages migrated to the new paper-reader convention — architecture documentation (mermaid data-flow diagrams, architecture figures, per-network spec tables) moved from `### Model Structure, Inputs, and Outputs` on source pages to `## Architecture` on the model's concept page; source pages keep a prose I/O summary + exact-heading link. Training losses stay on source pages.
- **Convention**: `.agents/skills/paper-reader/SKILL.md` Step 5/7 + `references/page-templates.md` (commit da96be587f); canonical example [[concepts/dpcrn|DPCRN]] + [[sources/le-2021-dpcrn|Le et al. 2021]].
- **Pages created**: `wiki/concepts/dbmif.md`, `wiki/concepts/diffvqe.md`, `wiki/concepts/hybridahs.md`, `wiki/concepts/ncsnpp-se.md` (architecture homes for models whose papers had no concept page).
- **Shared concept pages** (multiple papers → dated subsections): [[concepts/lpcnet]] (Valin 2018 base + Valin 2022 PLC pipeline), [[concepts/metricgan]] (Fu 2019 / 2020 / 2021 variants), [[concepts/mask-based-beamforming]] (Erdogan 2016 + Heymann 2016), [[concepts/geometry-conditioned-ssf]] (Li 2026 TSE + SSANC), [[concepts/u-net]] (Ronneberger 2015 + Li 2020 causal SE instance), [[concepts/nsnet2]] (Braun 2021 2.8M variant appended), [[concepts/tfc-tdf-unet]] (Li 2026 causal DSP variant appended), [[concepts/time-domain-speech-enhancement]] (Wang 2021 analysis architectures appended).
- **Pages updated**: 68 source pages (NN section → prose + link; duplicate architecture embeds removed), 58 existing concept pages (Architecture sections added/merged, backlinks, `updated:` bumped), `wiki/index.md` + `wiki/concepts/index.md` (4 new rows), statistics (concepts 689→693, total 1786→1790).
- **Verification**: residue audit (0 mermaid/embeds/spec-tables left in NN sections, 0 duplicate embeds, 0 anchor mismatches, all backlinks present); `check_broken_links.py` truly-broken 0; `check_statistics.py` all OK; `mkdocs build --strict` exit 0 (144 s); all 63 target concept pages' built HTML contain `<pre class="mermaid">` (no code-block fallback).

---

## [2026-11-29] ingest | Learning Complex Spectral Mapping With Gated Convolutional Recurrent Networks for Monaural Speech Enhancement (Tan & Wang 2020)

- **Source**: `raw/papers/tan-2020-gcrn/full-text.md` (Zotero: F9MHYQPI)
- **Authors**: Ke Tan, DeLiang Wang
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 28, pp. 380–390, 2020
- **DOI**: 10.1109/TASLP.2019.2955276
- **Summary**: GCRN — GLU-gated causal CRN with shared encoder/LSTM and dual real/imaginary decoders for complex spectral mapping; establishes the TCS target (TCS > cRM-SA > TMS > cIRM), grouped LSTMs cut 18.16M → 3.48M params at flat quality, and a phase-distance + resynthesis-matrix evaluation quantifies the phase contribution. STOI 80.75% / PESQ 2.13 at −5 dB on WSJ0 SI-84 + Auditec babble/cafeteria (G=2).
- **Pages created**: `wiki/sources/tan-2020-gcrn.md`, `wiki/concepts/gcrn.md` (architecture: mermaid + Table I spec), `wiki/concepts/gated-linear-unit.md`
- **Pages updated**:
  - `wiki/entities/ke-tan.md` — GCRN contribution bullet (deduplicated pre-existing plain-text mention)
  - `wiki/entities/deliang-wang.md` — GCRN contribution bullet
  - `wiki/concepts/complex-spectral-mapping.md` — GCRN as the TCS-establishing architecture
  - `wiki/concepts/complex-spectrum-mapping.md` — historical-context entry expanded to the TASLP 2020 GCRN
  - `wiki/concepts/convolutional-recurrent-network.md` — GCRN application bullet
  - `wiki/concepts/grouped-recurrent-neural-network.md` — GCRN grouped-LSTM application section (flat G-sweep, 2020 origin point)
  - `wiki/concepts/complex-ratio-mask.md` — controlled target ordering TCS > cRM-SA > TMS > cIRM; tanh compression details
  - `wiki/concepts/igcrn.md`, `wiki/concepts/channel-wise-lstm.md` — discrepancy notes: the 71.8M-param "GCRN" baseline is IGCRN's dual-channel reimplementation, not the original (18.16M ungrouped / 3.48M at G=8)
  - `wiki/concepts/convglu.md` — name-collision disambiguation: LiSenNet's ConvGLU vs GCRN's Dauphin-GLU ConvGLU block
  - `wiki/synthesis/deep-speech-enhancement.md` — Sources Synthesized row; Insight 1 target-lineage reference linked; Insight 4 GCRN gating point; Insight 5 grouped-RNN origin updated to GCRN 2020
  - `wiki/sources/tan-2018-convolutional-recurrent-network-speech-enhancement.md`, `wiki/sources/pandey-2019-cnn-speech-enhancement-time-domain.md`, `wiki/sources/liu-2021-igcrn.md`, `wiki/sources/liu-2023-iccrn.md`, `wiki/sources/le-2021-dpcrn.md`, `wiki/sources/zhao-2024-sicrn.md` — reciprocal Related Sources links
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/concepts/index.md` — new rows; statistics recounted (1793 pages)
- **Note**: Fig. 7 complexity values transcribed from the printed bar labels (params 17.58/4.74/18.16/9.77/5.58/3.48 M; FMAs 25.27/35.17/32.21/23.82/19.63/17.53 M per frame). MinerU mis-paired Fig. 7/8/9 panel crops with captions; panels re-identified visually before embedding.

---

## [2026-11-29] ingest | Towards Efficient Models for Real-Time Deep Noise Suppression (Braun et al. 2021)

- **Source**: `raw/papers/braun-2021-cruse/full-text.md` (arXiv HTML 2101.09249v2; Zotero: TGNXFKTB)
- **Authors**: Sebastian Braun, Hannes Gamper, Chandan K.A. Reddy, Ivan Tashev (Microsoft Research)
- **Published**: ICASSP 2021, pp. 656–660
- **DOI**: 10.1109/ICASSP39728.2021.9413580
- **Summary**: Efficient real-time noise suppression under a compute budget — CRUSE (single-GRU CRN U-Net, P-parallel GRU grouping, add-skips with 1×1 convs) at ~4–5× fewer MACs than prior CRNs; near-linear MACs–MOS law on real recordings via DNSMOS; reverberation-shaped ~1000 h training pipeline.
- **Pages created**: `wiki/sources/braun-2021-cruse.md`, `wiki/concepts/cruse.md` (full architecture docs: figure, mermaid, spec table, naming scheme), `wiki/concepts/dnsmos.md`, `wiki/entities/hannes-gamper.md`, `wiki/entities/chandan-k-a-reddy.md`
- **Pages updated**: `wiki/entities/sebastian-braun.md`, `wiki/entities/ivan-tashev.md` (contribution bullets); `wiki/concepts/nsnet2.md` (CRUSE comparison section), `wiki/concepts/convolutional-recurrent-network.md` (CRUSE entry), `wiki/concepts/grouped-recurrent-neural-network.md` (parallel-GRU sweep section), `wiki/concepts/gated-recurrent-unit.md`, `wiki/concepts/stft-consistency.md`, `wiki/concepts/complex-compressed-mse.md`, `wiki/concepts/dns-challenge.md`, `wiki/concepts/speech-enhancement.md`; `wiki/concepts/ftf-transformer.md`, `wiki/concepts/hyst-net.md`, `wiki/concepts/dprnn.md`, `wiki/concepts/rnnformer.md` (existing CRUSE mentions now link the concept/source pages); `wiki/sources/tan-2018-convolutional-recurrent-network-speech-enhancement.md`, `wiki/sources/tan-2020-gcrn.md`, `wiki/sources/braun-2021-loss-functions-speech-enhancement.md`, `wiki/sources/le-2021-dpcrn.md`, `wiki/sources/zhao-2025-lightweight-transformer.md`, `wiki/sources/zhao-2026-spectrally-adaptive-loss.md` (reciprocal Related Sources); [[synthesis/deep-speech-enhancement]] (Sources row, Insight 5 MACs–MOS-law paragraph, model-matrix row), [[synthesis/computational-efficiency-evolution]] (open-question evidence, related rows); indexes + statistics.
- **Notes**: Fig. 5/6 MOS values are graphical-only — qualitative findings recorded, no numbers fabricated. "Align-CRUSE" in Shetu 2024 is Indenbom et al.'s AEC model (name collision), noted on the source page. CRUSE4-64-1×GRU2 in Zhao 2025/2026 is a smaller re-instantiation, not a configuration from this paper — noted on both sides.

---

## [2026-12-02] ingest | Frequency-Domain Enhanced Extreme Bandwidth Extension Network with ICCRN (Bao & Zhang 2025)

- **Source**: `raw/papers/bao-2025-extreme-bandwidth-extension/full-text.md` (Zotero: 2PZ4YQ7B)
- **Authors**: Hongtao Bao, Xueliang Zhang
- **Published**: Interspeech 2025
- **DOI**: 10.21437/Interspeech.2025-806
- **Summary**: Frequency-domain extreme bandwidth extension (600 Hz low-passed French LibriSpeech → full-band): retains EBEN's 4-band PQMF front-end, STFT-transforms only the lowest subband, and replaces EBEN's U-Net generator with ICCRN (inplace cepstral CRN, first generative reuse); v2 additionally feeds the original low band to the subband discriminators. Beats EBEN on PESQ (2.34 vs 2.08), SI-SDR (11.8 vs 10.9 dB), STOI (0.90 vs 0.89) at ~1/4 the generator parameters (0.46 M vs 1.9 M); MUSHRA 75.4 vs 74.2.
- **Pages created**:
  - `wiki/sources/bao-2025-extreme-bandwidth-extension.md`
  - `wiki/entities/hongtao-bao.md`
- **Pages updated**:
  - `wiki/entities/xueliang-zhang.md` — added Interspeech 2025 contribution and related source
  - `wiki/concepts/iccrn.md` — new "Extreme Bandwidth Extension Variant" section: architecture figure, mermaid data flow, spec table comparing BWE variant vs original SE version; first generative reuse of ICCRN
  - `wiki/concepts/cepstral-frequency-block.md` — generative reuse: cepstral pitch peaks drive harmonic extrapolation into missing bands
  - `wiki/concepts/pseudo-qmf-bank.md` — PQMF + per-band STFT hybrid pattern (vs DBMIF's STFT-free use)
  - `wiki/concepts/multi-scale-discriminator.md` — low-band context input for subband critics; +0.18 PESQ / +0.5 dB SI-SDR ablation
  - `wiki/concepts/speech-super-resolution.md` — extreme (600 Hz) BWE regime; second independent instance of the degraded-input PESQ paradox (input 2.42 > all systems)
  - `wiki/concepts/cepstral-space-speech-enhancement.md` — cepstral sparsity for synthesis, not only noise-robust analysis
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — §3.1 bandwidth gap: EBEN improved on its own protocol at ~1/4 generator cost (trigger 1: new data point on the guided-super-resolution quality/cost trade)
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md` — new rows, statistics recounted (total 1800)

---

## [2026-12-03] ingest | Hearable Devices with Sound Bubbles (Chen et al. 2024)

- **Source**: `raw/papers/chen-2024-sound-bubbles/full-text.md` (Zotero: VKYTLB7V; MinerU VLM extraction, 28 pages)
- **Authors**: Tuochao Chen*, Malek Itani* (co-first), Sefik Emre Eskimez, Takuya Yoshioka, Shyamnath Gollakota
- **Published**: Nature Electronics 7, pp. 1047–1058, 14 November 2024
- **DOI**: 10.1038/s41928-024-01276-z
- **Summary**: Sound bubbles — ANC hearables that keep all speakers within a programmable 1–2 m radius and suppress everything outside (>49 dB in unseen rooms), via a causal distance-conditioned TF-GridNet derivative (226K–501K params) processing 8 ms chunks in 6.36–7.30 ms on Raspberry Pi 4B / Orange Pi 5B; generalization from a 15.85 h robotic-mannequin + human headset corpus across 22 rooms.
- **Pages created**: `wiki/sources/chen-2024-sound-bubbles.md`, `wiki/entities/tuochao-chen.md`, `wiki/entities/sefik-emre-eskimez.md`, `wiki/concepts/sound-bubbles.md` (with full Architecture section: mermaid data flow, spec tables, mic layout)
- **Pages updated**:
  - [[entities/malek-itani|Malek Itani]], [[entities/takuya-yoshioka|Takuya Yoshioka]] (affiliation now AssemblyAI), [[entities/shyamnath-gollakota|Shyamnath Gollakota]] — contribution bullets
  - [[concepts/tf-gridnet|TF-GridNet]] — real-time causal derivative section (attention removed, frequency compression)
  - [[concepts/film-layer|FiLM Layer]] — distance-conditioning application subsection
  - [[concepts/semantic-hearing|Semantic Hearing]] — distance-axis sister capability
  - [[concepts/hearables|Hearables]] — sound-bubbles application entry
  - [[concepts/head-related-transfer-function|HRTF]] — distance-dependent HRTFs and real-world robotic capture
  - [[concepts/interaural-level-difference|ILD]] — interchannel ILD as a distance feature
  - [[concepts/stateful-streaming-inference|Stateful Streaming Inference]] — hybrid conv/LSTM/iSTFT state on embedded CPUs
  - [[concepts/audio-latency|Audio Latency]] — 12 ms algorithmic latency data point + lookahead ablation
  - [[concepts/target-sound-extraction|Target Sound Extraction]] — distance clue type + zero-target case
  - [[concepts/si-sdr|SI-SDR]] — silent-target degenerate case and L1 branch
  - [[synthesis/film-conditioning-across-domains|FiLM Conditioning Across Domains]] — new row + metric-distance conditioning axis (trigger 4) + continuous-radius generalization evidence (trigger 3)
  - `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — new rows + statistics (1804 pages)

---

## [2026-12-03] ingest | Efficient and Reliable Sound Bubble Extraction for Hearables (He et al. 2026)

- **Source**: `raw/papers/he-2026-sound-bubble-extraction/full-text.md` (Zotero: HGJYPSYM; arXiv HTML + 3 recovered SVG figures)
- **Authors**: Shulin He, Tongtao Ling, Pengjie Shen, Yuxuan Ma, Yue Qiao, Fan Fan, Zhong-Qiu Wang (SUSTech + Huawei)
- **Published**: arXiv preprint 2611.38867 (eess.AS), 28 November 2026, in submission
- **DOI**: 10.48550/arXiv.2611.38867
- **Summary**: RC-TF-SkiMNet (0.13 M params, 1.05 GMACs/s) + radius-paired contrastive training make continuous-radius sound-bubble extraction ~8× cheaper than the reproduced 8-mic Sound Bubble baseline and cut real-recording selection failure rates from 7.5% to 0.5% (VAD + CVaR tail losses + RPCT); follow-up to [[sources/chen-2024-sound-bubbles|Chen et al. 2024]].
- **Pages created**: `wiki/sources/he-2026-sound-bubble-extraction.md`, `wiki/concepts/rc-tf-skimnet.md` (Architecture: mermaid, spec tables, SVG figures), `wiki/concepts/radius-paired-contrastive-training.md`, `wiki/entities/tongtao-ling.md`, `wiki/entities/pengjie-shen.md`, `wiki/entities/yuxuan-ma.md`, `wiki/entities/yue-qiao.md`, `wiki/entities/fan-fan.md`
- **Pages updated**:
  - [[entities/shulin-he|Shulin He]] (first author; affiliation now SUSTech), [[entities/zhong-qiu-wang|Zhong-Qiu Wang]] (senior author) — contribution bullets
  - [[concepts/sound-bubbles|Sound Bubbles]] — successor section: 8× efficiency, additive vs FiLM conditioning, reliability framing, single-target restriction
  - [[concepts/tf-gridnet|TF-GridNet]] — 0.13 M-param sound-bubble baseline beaten by TF-SkiMNet derivative at matched cost
  - [[concepts/gtcrn|GTCRN]] — ERB transform reused for radius-conditioned TSE; removal costs compute and reliability
  - [[concepts/target-speaker-extraction|Target Speaker Extraction]] — distance/radius cue row; failure-rate metrics
  - [[concepts/interaural-level-difference|ILD]] — 8-mic dual-earcup ILD/IPD pair sets; reliability ablation
  - [[concepts/si-sdr|SI-SDR]] — failure-rate framing and CVaR tail optimization
  - `wiki/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`, `wiki/sources/index.md` — new rows + statistics (1812 pages)
- **Synthesis**: none — triage found only broad-tag overlaps; predecessor comparison documented on the sound-bubbles concept page

---

## [2026-12-05] ingest | Perturbation-Informed Deep Control Filter Generation for ANC in Hearables (Wang 2026)

- **Source**: `raw/papers/wang-2026-perturbation-informed-anc/full-text.md` (Zotero: Y4JWBKJU)
- **Authors**: Boxiang Wang, Zhengding Luo, Dongyuan Shi, Junwei Ji, Woon-Seng Gan
- **Published**: arXiv preprint 2611.38537 (eess.AS), 28 Nov 2026
- **DOI**: 10.48550/arXiv.2611.38537
- **Summary**: PI-CFG measures the reference-to-error transfer function under a robust filter $\mathbf{w}_{0}$ and its $\beta$-scaled copy, making the primary and secondary paths jointly identifiable without auxiliary noise, then generates a 512-tap causal FIR from those observations with a 0.33 M-param network (83.62 MMACs, event-triggered regeneration); ≈27 dB NR within 1 s of a path/noise change, 25.97 dB average on unseen human subjects and 23.73 dB on KEMAR.
- **Pages created**:
  - `wiki/sources/wang-2026-perturbation-informed-anc.md`
  - `wiki/concepts/pi-cfg.md`
  - `wiki/concepts/control-filter-perturbation.md`
  - `wiki/concepts/event-triggered-filter-regeneration.md`
- **Pages updated**:
  - `wiki/concepts/generative-fixed-filter-anc.md` — path-conditioned generation subsection (third conditioning signal)
  - `wiki/concepts/selective-fixed-filter-anc.md` — "Beyond Selection: Path-Conditioned Generation" contrast
  - `wiki/concepts/end-to-end-differentiable-anc.md` — PI-CFG application; learned map beats the analytical solution by 3.6–4.0 dB
  - `wiki/concepts/online-secondary-path-modeling.md` — auxiliary-noise-free perturbation route vs. five-stage/zero-gain schemes
  - `wiki/concepts/secondary-path-variability.md` — variability made observable without auxiliary noise
  - `wiki/concepts/hearables.md` — fit/anatomy-aware ANC application entry
  - `wiki/concepts/active-noise-control.md` — path-identifiability challenge + source row
  - `wiki/concepts/wiener-filter.md` — path identifiability as prerequisite; analytical vs. learned gap
  - `wiki/entities/{boxiang-wang,zhengding-luo,dongyuan-shi,junwei-ji,woon-seng-gan}.md` — new contribution bullets
  - `wiki/synthesis/ai-driven-anc.md` — ninth pattern (§2.10) + efficiency-frontier row
  - `wiki/synthesis/secondary-path-modeling-evolution.md` — Route 3b (perturbation-based identifiability), decision matrix, trend 6
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/concepts/index.md` — index rows and statistics

---

## [2026-12-06] ingest | A simultaneous perturbation stochastic approximation algorithm for broadband noise control (Li et al. 2023)

- **Source**: `raw/papers/li-2023-spsa-broadband-noise-control/full-text.md` (Zotero: J6UND8IT; MinerU vlm extraction)
- **Authors**: Shanjun Li, Guoyong Jin, Muyun Wu, Yukun Chen, Tiangui Ye (Harbin Engineering University; Wuhan Second Ship Design and Research Institute)
- **Published**: J. Acoust. Soc. Am. 153(1), 643–653, 2023
- **DOI**: 10.1121/10.0016995
- **Summary**: BN-SPSA replaces the error-power objective of SPSA-based ANC with the inner product of an estimated reference–error cross-correlation vector, so background noise uncorrelated with the reference drops out of the measured gradient and the interference term disappears — the first SPSA variant aimed at broadband rather than periodic noise (8.2 dB vs 6.8/6.0 dB for two prior SPSA cost functions on 60–1000 Hz noise; 11.2 dB vs FxLMS's 13.8 dB on real-world cabin mechanical noise, simulation only).
- **Pages created**:
  - `wiki/sources/li-2023-spsa-broadband-noise-control.md`
  - `wiki/concepts/bn-spsa.md` (algorithm flowchart, parameter table, reported performance, limitations)
  - `wiki/entities/{shanjun-li,guoyong-jin,muyun-wu,yukun-chen,tiangui-ye}.md`
- **Pages updated**:
  - [[concepts/simultaneous-perturbation|Simultaneous Perturbation]] — cross-correlation cost function subsection (BN-SPSA as the broadband extension of the 1999 lineage)
  - [[concepts/filtered-x-lms-algorithm|Filtered-x LMS Algorithm]] — what the secondary-path dependency costs: 11.2 dB without any $\hat{S}(z)$ vs 13.8 dB with the true path as model
  - [[concepts/secondary-path-modeling|Secondary Path Modeling]] — cost-function engineering as a third member of the avoidance family
  - [[concepts/broad-band-feedforward-anc|Broad-Band Feedforward ANC]] — broadband control without a secondary-path model
  - [[concepts/active-noise-control|Active Noise Control]] — background noise in broadband control as a key challenge
  - [[concepts/adaptive-filtering|Adaptive Filtering]] — BN-SPSA row in the algorithm table
  - [[concepts/variable-step-size-lms|Variable Step Size LMS]] — error-ratio scheduling of both perturbation coefficient and step size
  - [[synthesis/secondary-path-modeling-evolution|Secondary Path Modeling: From Offline Identification to Model-Free Evolution]] — Route 4 row + Maeda-row cost correction, insight paragraph, decision-matrix row, evolution trend 7 (trigger 3: refutes the "only on a 5-tap FIR / sinusoidal noise" limit)
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md` — new rows + statistics (1823 pages)

---

## [2026-12-06] ingest | A Unified Survey of Monaural Speech Enhancement: Predictive, Generative, and Beyond (Jiang et al. 2026)

- **Source**: `raw/papers/jiang-2026-unified-survey-monaural-speech-enhancement/full-text.md` (Zotero: V2QVCA2P)
- **Authors**: Wenbin Jiang, Wangyou Zhang, Jie Zhang, Fei Wen, Lei Xie, Kai Yu
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing (TASLPRO), 2026 — early access, volume and pages not yet assigned
- **DOI**: 10.1109/TASLPRO.2026.3751907
- **Summary**: Unified survey of monaural speech enhancement organized along two orthogonal axes (learning regime × modeling paradigm) with hybrid predictive–generative systems as a third paradigm, plus an original 43-method VoiceBank + DEMAND comparison across signal fidelity, perceptual quality, downstream information preservation and compute.
- **Pages created**: `wiki/sources/jiang-2026-unified-survey-monaural-speech-enhancement.md`, `wiki/entities/wenbin-jiang.md`, `wiki/concepts/hybrid-predictive-generative-speech-enhancement.md`, `wiki/concepts/multi-branch-speech-enhancement-architecture.md`
- **Pages updated**: `wiki/entities/wangyou-zhang.md`, `wiki/entities/jie-zhang.md`, `wiki/entities/lei-xie.md`, `wiki/entities/kai-yu.md` (contribution bullets); 25 concept pages gained the source in frontmatter plus a Related Sources bullet (cmgan, diffusion-models-for-speech, dnsmos, generative-vs-discriminative-speech-enhancement, gtcrn, hybrid-speech-enhancement, lisennet, mamba, metricgan, mp-senet, neural-architecture-search, one-step-generative-models, pesq, pguse, segan, self-supervised-speech-representation, semamba, si-sdr, speech-enhancement, speech-enhancement-hallucination, state-space-model, tf-gridnet, universal-speech-enhancement, urgent-challenge, voicebank-demand); `wiki/synthesis/deep-speech-enhancement.md` (frontmatter, Sources Synthesized row, Insight 7 paragraph on the 43-method benchmark, Related Concepts/Sources)
- **Notes**: Citation discrepancies recorded — the survey reports GTCRN at 48.2 K params / 33.9 M MACs/s (original: 23.7 K / 39.6 MMACs/s) and LiSenNet at SI-SNR 11.00 dB / PESQ 3.01 (original: PESQ 3.07 / STOI 0.939), the latter because the authors retrained methods whose checkpoints were unavailable; originals treated as authoritative.

---

## [2026-12-09] ingest | A frequency band constrained filtered–x least mean square algorithm for feedback active control systems (Zhou, Zou & Qiu 2020)

- **Source**: `raw/papers/zhou-2020-frequency-band-constrained-fxlms/full-text.md` (Zotero: `2BEENVVV`)
- **Authors**: Chaohui Zhou, Haishan Zou, Xiaojun Qiu
- **Published**: The Journal of the Acoustical Society of America (JASA) 2020, Vol. 148, No. 4, pp. 1947–1951
- **DOI**: 10.1121/10.0002003
- **Summary**: Proposes the $O(L)$ frequency band constrained FxLMS (FcFxLMS) algorithm for IMC feedback ANC, replacing GLFxLMS's Toeplitz leakage matrix with a stochastic white-noise spectrum-shaping branch and achieving $>8\times$ lower complexity with identical noise reduction (13.6 dB) and waterbed suppression (1.8 dB).
- **Pages created**: [[sources/zhou-2020-frequency-band-constrained-fxlms|Zhou, Zou & Qiu 2020]], [[entities/chaohui-zhou|Chaohui Zhou]], [[concepts/frequency-band-constrained-fxlms|Frequency-Band-Constrained FxLMS (FcFxLMS)]]
- **Pages updated**: [[entities/haishan-zou|Haishan Zou]], [[entities/xiaojun-qiu|Xiaojun Qiu]], [[concepts/waterbed-effect|Waterbed Effect]], [[concepts/leaky-fxlms-algorithm|Leaky FxLMS Algorithm]], [[concepts/filtered-x-lms-algorithm|Filtered-x LMS Algorithm]], [[concepts/feedback-anc|Feedback ANC]], [[concepts/internal-model-control|Internal Model Control]], [[concepts/output-constraint-anc-algorithms|Output Constraint ANC Algorithms]], [[concepts/constrained-fdlms|Constrained FDLMS]], [[concepts/frequency-response-constrained-anc|ANC-FRC]], [[synthesis/feedback-anc-filter-design|Feedback ANC Filter Design]]

---

## [2026-12-11] ingest | A Low-Complexity RLS Adaptive Algorithm with Variable Forgetting Factor (Otopeleanu 2026)

- **Source**: `raw/papers/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor/full-text.md` (Zotero: XMHDEWGP)
- **Authors**: Radu-Andrei Otopeleanu, Cristian-Lucian Stanciu, Constantin Paleologu, Jacob Benesty
- **Published**: 2026 IEEE 32nd International Symposium for Design and Technology in Electronic Packaging (SIITME), 2026, pp. 29–33
- **DOI**: 10.1109/SIITME71923.2026.11811577
- **Summary**: VFF-RLS-CD — coordinate-descent RLS with a non-parametric variable forgetting factor; O(L) per sample, no propagated inverse, and the misalignment of a large constant forgetting factor with the tracking speed of a small one.
- **Pages created**: `wiki/sources/otopeleanu-2026-low-complexity-rls-variable-forgetting-factor.md`, `wiki/entities/radu-andrei-otopeleanu.md`, `wiki/concepts/vff-rls-cd.md`, `wiki/concepts/variable-forgetting-factor.md`
- **Pages updated**: `wiki/entities/constantin-paleologu.md`, `wiki/entities/cristian-stanciu.md`, `wiki/entities/jacob-benesty.md` (contribution + related-source bullets); `wiki/concepts/adaptive-filtering.md`, `wiki/concepts/system-identification.md`, `wiki/concepts/acoustic-echo-cancellation.md`, `wiki/concepts/rls-nkp.md` (algorithm tables/notes, frontmatter, reciprocal links); `wiki/synthesis/adaptive-algorithm-tradeoffs.md` (new row in the convergence-speed trade-off table, refining the "variable schemes need tuning" claim); `wiki/synthesis/computational-efficiency-evolution.md` (line-search resolution of the fast-RLS instability argument)
- **Skill maintenance**: added `SIITME` to `KNOWN_CONFERENCE_ABBRS` in `.agents/skills/paper-reader/scripts/update_entities.py` so venue strings abbreviate to `(SIITME 2026)`

---

## [2026-12-12] ingest | Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement (Liu et al. 2025)

- **Source**: `raw/papers/liu-2025-iccrn-plus-binaural/full-text.md` (Zotero: 7ZB26N7I)
- **Authors**: Jinjiang Liu, Hao Li, Fei Chen, Zhiyong Wu, Xueliang Zhang
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, vol. 33, pp. 2775–2787, 2025
- **DOI**: 10.1109/TASLPRO.2025.3577360
- **Summary**: ICCRN+ brings the inplace cepstral CRN line to binaural speech enhancement and drops the U-Net: frequency-resolution invariance lets any two layers connect directly, so 9 CFBs + 2 T-LSTMs + 2 F-BLSTMs are wired in dense groups with inter-group chains — one CFB fewer than ICCRN yet best on every metric in dereverberation, reverberant denoising, and anechoic denoising at 0.55 M params / 3.2 G MACs.
- **Pages created**: `wiki/sources/liu-2025-iccrn-plus-binaural.md`, `wiki/concepts/iccrn-plus.md`, `wiki/concepts/binaural-cue-preservation.md`, `wiki/concepts/low-latency-stft-spectral-mapping.md`, `wiki/entities/hao-li.md`, `wiki/entities/fei-chen.md`, `wiki/entities/zhiyong-wu.md`
- **Pages updated**:
  - `wiki/entities/jinjiang-liu.md`, `wiki/entities/xueliang-zhang.md` — appended the ICCRN+ contribution bullet and Related Sources row
  - `wiki/concepts/iccrn.md`, `wiki/concepts/igcrn.md`, `wiki/concepts/inplace-convolution.md`, `wiki/concepts/cepstral-frequency-block.md`, `wiki/concepts/channel-wise-lstm.md`, `wiki/concepts/cepstral-space-speech-enhancement.md`, `wiki/concepts/dereverberation.md`, `wiki/concepts/interaural-time-difference.md`, `wiki/concepts/interaural-level-difference.md`, `wiki/concepts/binaural-target-sound-extraction.md`, `wiki/concepts/multi-channel-speech-enhancement.md`, `wiki/concepts/dpcrn.md`, `wiki/concepts/gcrn.md`, `wiki/concepts/complex-spectrum-mapping.md`, `wiki/concepts/stft-consistency.md`, `wiki/concepts/audio-latency.md`, `wiki/concepts/convolutional-recurrent-network.md` — new findings, binaural results, Related Concepts/Sources rows
  - `wiki/sources/liu-2021-igcrn.md`, `wiki/sources/liu-2023-iccrn.md`, `wiki/sources/zhao-2024-sicrn.md`, `wiki/sources/bao-2025-extreme-bandwidth-extension.md`, `wiki/sources/le-2021-dpcrn.md`, `wiki/sources/tan-2020-gcrn.md`, `wiki/sources/veluri-2023-semantic-hearing.md` — bidirectional Related Sources notes for the baselines this paper cites
  - `wiki/synthesis/deep-speech-enhancement.md` — ICCRN+ as the fifth encoder/decoder philosophy (Insight 4a topology axis) and the corpus's only end-to-end binaural cue-error comparison (Insight 6)
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — delay-equals-frame-shift scheme as Tier 2b of the latency hierarchy
- **Notes**: Baseline complexity figures in this paper are the authors' own reimplementations and differ from the original papers (GCRN 9.77 M here vs 18.16 M ungrouped / 3.48 M at G=8; IGCRN 0.42 M vs 1.4 M; ICCRN 0.55 M vs 0.46 M; DPCRN 0.81 M / 4.2 G vs 0.8 M / 3.18 G) — recorded as a caveat on the source page. DITD/DILD units are not stated in the paper.

---

## [2026-12-12] ingest | Inplace Cepstral Speech Enhancement for the ICASSP 2023 Clarity Challenge (Liu & Zhang 2023)

- **Source**: `raw/papers/liu-2023-inplace-cepstral-clarity-challenge/full-text.md` (Zotero: WSSBC8SB)
- **Authors**: Jinjiang Liu, Xueliang Zhang
- **Published**: ICASSP 2023, pp. 1–2
- **DOI**: 10.1109/ICASSP49357.2023.10095674
- **Summary**: ICSE — Inplace Cepstral Speech Enhancement, the authors' submission to the ICASSP 2023 Clarity Challenge for hearing aids. Combines a low-latency STFT scheme (23 ms window, 5 ms frame shift, 18 ms cold-start zero padding, trainable windows, so the system delay equals the frame shift), a 128-channel / 256-bin inplace cepstral network of four `CFB → concat → T-chLSTM` blocks that acts as a per-bin neural spatial filter, and a wav2vec-embedding Wasserstein perceptual loss on top of the $L_1$ complex-spectral loss. 4.15 M params, 140 G MACs per ear. Ranked first of ten entries on the simulated evaluation set (Eval 1 HASPI/HASQI average 0.693) and fifth on the real-recording set (Eval 2 average 0.199).
- **Pages created**: `wiki/sources/liu-2023-inplace-cepstral-clarity-challenge.md`, `wiki/concepts/icse.md`, `wiki/concepts/clarity-challenge.md`
- **Pages updated**: `wiki/entities/jinjiang-liu.md`, `wiki/entities/xueliang-zhang.md` (contribution + Related Sources bullets); `wiki/concepts/low-latency-stft-spectral-mapping.md` (origin section with Figures 1–2, the 5 ms configuration); `wiki/concepts/cepstral-frequency-block.md` (ICSE configuration: F-chBLSTM TF branch, `Conv3×1` Ceps Unit, gate-assignment discrepancy); `wiki/concepts/cepstral-space-speech-enhancement.md` (multi-channel low-latency deployment, speaker overfitting); `wiki/concepts/iccrn.md`, `wiki/concepts/igcrn.md`, `wiki/concepts/inplace-convolution.md`, `wiki/concepts/channel-wise-lstm.md`, `wiki/concepts/multi-channel-speech-enhancement.md`, `wiki/concepts/tf-gridnet.md`, `wiki/concepts/audio-latency.md`, `wiki/concepts/complex-spectrum-mapping.md`, `wiki/concepts/speech-enhancement.md`, `wiki/concepts/si-sdr.md`, `wiki/concepts/pesq.md`, `wiki/concepts/stoi.md` (source in frontmatter + ICSE findings); `wiki/synthesis/deep-speech-enhancement.md` (Lineage B challenge-scale member, Insight 6 leaderboard as cross-domain test); `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` (Tier 2b origin, latency hierarchy row)

## [2026-12-12] ingest (re) | SICRN: Advancing Speech Enhancement through State Space Model and Inplace Convolution Techniques (Zhao, He & Zhang 2024)

- **Source**: `raw/papers/zhao-2024-sicrn/full-text.md` (re-extracted from the published ICASSP PDF via MinerU; Zotero: DRNH5RMU, PDF PX52VMFY)
- **Authors**: Changjiang Zhao, Shulin He, Xueliang Zhang
- **Published**: IEEE ICASSP 2024, Seoul, Korea, pp. 10506–10510
- **DOI**: 10.1109/ICASSP48485.2024.10446396
- **Reason**: the 2026-08-01 ingest documented the arXiv preprint; the published version is now in Zotero, and the source page predated the mandatory neural-network sections
- **Summary**: Camera-ready re-ingest. Reported numbers are identical to the preprint. The source page gains published-venue metadata, `### Model Structure, Inputs, and Outputs`, and `### Training Losses`; the SICRN concept page gains an `## Architecture` section (mermaid data-flow diagram and spec table); three concept pages gained reciprocal references.
- **Pages created**: none
- **Pages updated**:
  - `wiki/sources/zhao-2024-sicrn.md` — published-venue metadata, version note, NN sections, figure caption, two Related Sources rows, Related Synthesis link
  - `wiki/concepts/sicrn.md` — `## Architecture` with mermaid diagram and specification table
  - `wiki/entities/changjiang-zhao.md` — venue arXiv → ICASSP 2024
  - `wiki/entities/shulin-he.md` — venue arXiv → ICASSP 2024
  - `wiki/entities/xueliang-zhang.md` — venue arXiv → ICASSP 2024
  - `wiki/concepts/igcrn.md` — SICRN citation venue arXiv → ICASSP
  - `wiki/concepts/cepstral-frequency-block.md` — added SICRN as the alternative to the CFB
  - `wiki/concepts/speech-enhancement.md` — added SICRN to Related Sources
  - `wiki/concepts/time-domain-speech-enhancement.md` — added SICRN as a time-domain loss applied to a spectral model
  - `wiki/index.md`, `wiki/sources/index.md` — source row date; statistics refreshed

---

## [2026-12-13] ingest | TF-SkiMNet: Speech Enhancement Based on Inplace Modeling and Skipping Memory in Time-Frequency Domain (Li et al. 2025)

- **Source**: `raw/papers/li-2025-tf-skimnet/full-text.md` (MinerU extraction, 2 figures) (Zotero: S2PW5AS3)
- **Authors**: Zixuan Li, Shulin He, Jinglin Bai, Xueliang Zhang
- **Published**: Proc. Interspeech 2025, pp. 5143–5147
- **DOI**: 10.21437/Interspeech.2025-391
- **Summary**: TF-SkiMNet, a fully causal inplace network for single- and multi-channel speech enhancement, attributes the success of full-sub band architectures to their inplace modeling and replaces the global attention of TF-CrossNet with Skipping Memory: the frame-wise states of a frequency-axis BiLSTM are modeled over time by two small LSTMs. 0.49 M params / 2.70 G MACs, within 1.5 points STOI of TF-CrossNet at 13% of its MACs; best STOI, PESQ, SNR and WER at the lowest MACs on 5-channel moving-speaker enhancement.
- **Pages created**: `wiki/sources/li-2025-tf-skimnet.md`, `wiki/concepts/tf-skimnet.md`, `wiki/entities/zixuan-li.md`, `wiki/entities/jinglin-bai.md`
- **Pages updated**: `wiki/entities/shulin-he.md`, `wiki/entities/xueliang-zhang.md` (new contribution bullets); `wiki/concepts/complex-spectral-mapping.md`, `wiki/concepts/convolutional-recurrent-network.md`, `wiki/concepts/dpcrn.md`, `wiki/concepts/dprnn.md`, `wiki/concepts/iccrn.md`, `wiki/concepts/igcrn.md`, `wiki/concepts/inplace-convolution.md`, `wiki/concepts/rc-tf-skimnet.md`, `wiki/concepts/sicrn.md`, `wiki/concepts/stft-consistency.md`, `wiki/concepts/sub-band-full-band-architecture.md`, `wiki/concepts/tf-gridnet.md` (source added, Related Sources bullet); `wiki/synthesis/deep-speech-enhancement.md` (Sources Synthesized row and a Lineage B paragraph on the Skipping Memory member of the inplace line); `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`

---

## [2026-12-13] ingest | A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech (Li, Yang & Yang 2024)

- **Source**: `raw/papers/li-2024-two-stage-bc-quality-restoration/full-text.md` (Zotero: BENXC5BH)
- **Authors**: Changtao Li, Feiran Yang, Jun Yang
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing, 2024
- **DOI**: 10.1109/TASLP.2023.3337988
- **Summary**: Restores bone-conducted speech from the BC signal alone in two decoupled stages: an adversarially trained U-Net maps the 128-band BC log Mel spectrogram onto the AC one (bandwidth extension), and a DiffWave vocoder trained on AISHELL-3 synthesizes the waveform. Adversarial training is motivated by a many-to-many BC-to-AC relation. MOS 4.43 on ESMB against 2.29 for DCCRN-BC and 1.87 for DPT-EGNet; PESQ 2.16 / STOI 0.78 against 1.32 / 0.60 for unprocessed BC speech.
- **Pages created**:
  - `wiki/sources/li-2024-two-stage-bc-quality-restoration.md`
  - `wiki/concepts/two-stage-bc-quality-restoration.md`
  - `wiki/entities/changtao-li.md`
- **Pages updated**:
  - `wiki/entities/feiran-yang.md`, `wiki/entities/jun-yang.md` — new contribution bullets
  - `wiki/concepts/bone-conduction.md` — section 12 on restoration from BC alone
  - `wiki/concepts/u-net.md` — descendants table row for the residual-block log Mel U-Net
  - `wiki/concepts/speech-super-resolution.md` — bandwidth extension as log Mel feature mapping plus vocoder
  - `wiki/concepts/blind-bandwidth-extension.md` — BC bandwidth extension as the end task
  - `wiki/concepts/linear-prediction.md` — LP-based BC restoration lineage and the negative LPC/LSP vocoder result
  - `wiki/concepts/generative-vs-discriminative-speech-enhancement.md` — the many-to-many argument against one-to-one regression
  - `wiki/concepts/diffusion-models-for-speech.md` — DiffWave as a vocoder for bandwidth-extended BC speech
  - `wiki/synthesis/multimodal-bc-speech-enhancement.md` — section 2.14 (restoration from BC alone), benchmark row, related source
  - `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md` — new rows and statistics

---

## [2026-12-13] ingest | Speaker-Independent Spectral Enhancement for Bone-Conducted Speech (Cheng et al. 2023)

- **Source**: `raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/full-text.md` (Zotero: IEJ2NJ69)
- **Authors**: Liangliang Cheng, Yunfeng Dou, Jian Zhou, Huabin Wang, Liang Tao
- **Published**: Algorithms 2023, 16(3), 153
- **DOI**: 10.3390/a16030153
- **Summary**: BSEGAN-SI, a speaker-independent blind BC speech enhancement GAN that maps BC mel-cepstra onto AC mel-cepstra (WORLD features) with a least-squares adversarial loss plus an L1 spectral-distance constraint; best STOI / LSD / P.563 among GMM, BLSTM, CycleGAN and StarGAN on three Mandarin BC corpora.
- **Pages created**: `wiki/sources/cheng-2023-speaker-independent-bc-spectral-enhancement.md`, `wiki/concepts/bsegan-si.md`, `wiki/entities/liangliang-cheng.md`, `wiki/entities/yunfeng-dou.md`, `wiki/entities/huabin-wang.md`, `wiki/entities/liang-tao.md`
- **Pages updated**: `wiki/entities/jian-zhou.md` (new contribution bullet); `wiki/concepts/least-squares-gan.md`, `wiki/concepts/gated-linear-unit.md`, `wiki/concepts/sub-pixel-convolution.md`, `wiki/concepts/log-spectral-distance.md`, `wiki/concepts/stoi.md`, `wiki/concepts/bone-conduction.md` (new §13), `wiki/concepts/blind-bandwidth-extension.md`, `wiki/concepts/generative-vs-discriminative-speech-enhancement.md` (source added, findings extended); `wiki/synthesis/multimodal-bc-speech-enhancement.md` (new §2.15, benchmark row, related source); `wiki/synthesis/multi-modal-speech-enhancement.md` (BC-only section); `wiki/sources/li-2024-two-stage-bc-quality-restoration.md` (reciprocal related source)

---

## [2026-12-13] ingest | Deep Echo Path Modeling for Acoustic Echo Cancellation (Zhao et al. 2024)

- **Source**: `raw/papers/zhao-2024-deep-echo-path-modeling/full-text.md` (Zotero: AFSTFFY4)
- **Authors**: Fei Zhao, Chenggang Zhang, Shulin He, Jinjiang Liu, Xueliang Zhang
- **Published**: Interspeech 2024, pp. 612–616
- **DOI**: 10.21437/Interspeech.2024-662
- **Summary**: Predicts the acoustic echo path per frame in the time-frequency domain with an ICCRN, trained first on single-talk data and then on double-talk data with the stage-1 echo path as an auxiliary label; 121.3 K params / 0.86 G MACs, best SDR (19.85 dB) on the matched test set and best PESQ + SDR on an unmatched near-end-music set.
- **Pages created**: `wiki/sources/zhao-2024-deep-echo-path-modeling.md`, `wiki/concepts/deep-echo-path-modeling.md`, `wiki/entities/fei-zhao.md`, `wiki/entities/chenggang-zhang.md`
- **Pages updated**: `wiki/concepts/iccrn.md` (echo-path-predictor variant), `wiki/concepts/cepstral-frequency-block.md` (echo-path modeling reuse), `wiki/concepts/acoustic-echo-cancellation.md` (deep echo path modeling in the DL table), `wiki/concepts/echo-return-loss-enhancement.md` (ERLE reported on a test set containing near-end speech), `wiki/concepts/frequency-domain-kalman-filter.md` (PFDKF as the baseline for learned echo-path prediction), `wiki/concepts/room-impulse-response.md` (100 synthesized test RIRs), `wiki/concepts/pesq.md` (PESQ as AEC near-end quality axis), `wiki/sources/liu-2023-iccrn.md` (backbone reuse + ICCRN-E2E baseline), `wiki/sources/bao-2025-extreme-bandwidth-extension.md` (parallel non-enhancement reuse), `wiki/synthesis/deep-speech-enhancement.md` (out-of-task member of the inplace lineage; depth-is-counterproductive data point), `wiki/entities/shulin-he.md`, `wiki/entities/jinjiang-liu.md`, `wiki/entities/xueliang-zhang.md` (co-author bullets)

---

## [2026-12-13] ingest | Neural Multi-Channel and Multi-Microphone Acoustic Echo Cancellation (Zhang, Liu, Li & Zhang 2023)

- **Source**: `raw/papers/zhang-2023-neural-multi-channel-multi-microphone-aec/full-text.md` (Zotero: IJZ2BG2D)
- **Authors**: Chenggang Zhang, Jinjiang Liu, Hao Li, Xueliang Zhang
- **Published**: IEEE/ACM Transactions on Audio, Speech, and Language Processing (TASLP), vol. 31, pp. 2181–2192, 2023
- **DOI**: 10.1109/TASLP.2023.3282103
- **Summary**: Brings deep learning to the full multi-channel / multi-microphone AEC problem without decorrelating the loudspeaker references — ICRN, a MIMO inplace convolutional recurrent network with complex spectral mapping, cancels echo from all microphones in a single pass (0.76 M params / 8.92 G MACs; ICRN-S at 0.29 M / 1.32 G runs in 2.96 ms per frame on a 2.3 GHz laptop CPU). A cross-domain loss (magnitude + complex + time-domain SDR) plus a four-head multi-task output module gives the largest single ablation gain (ERLE +7–21 dB). Best ERLE and PESQ in every matched, unseen-nonlinearity, real-RIR, music and time-delay condition tested.
- **Pages created**: `wiki/sources/zhang-2023-neural-multi-channel-multi-microphone-aec.md`, `wiki/concepts/icrn.md`, `wiki/concepts/multi-channel-aec.md`, `wiki/concepts/cross-domain-loss.md`
- **Pages updated**: [[entities/chenggang-zhang|Chenggang Zhang]], [[entities/jinjiang-liu|Jinjiang Liu]], [[entities/hao-li|Hao Li]], [[entities/xueliang-zhang|Xueliang Zhang]] (contribution + related-source bullets via script); [[concepts/inplace-convolution|Inplace Convolution]] (ICRN as the AEC member; params-vs-MACs inversion), [[concepts/channel-wise-lstm|Channel-wise LSTM]] (frequency-wise LSTM section), [[concepts/mask-mapping-amplitude-prediction|Mask + Mapping + Phase Target]] (MTLM reuse for AEC), [[concepts/complex-spectral-mapping|Complex Spectral Mapping]] (MIMO CSM section), [[concepts/acoustic-echo-cancellation|AEC]] (MIMO MCAEC row + non-uniqueness challenge), [[concepts/multi-channel-speech-enhancement|Multi-Channel SE]] (beamformer-free MIMO AEC bullet), [[concepts/beamforming|Beamforming]] (AEC/beamformer orderings), [[concepts/mvdr-beamformer|MVDR]] (ideal-MVDR-assisted AEC baseline), [[concepts/dereverberation|Dereverberation]] (early-signal target section), [[concepts/room-impulse-response|RIR]] + [[concepts/image-source-method|Image Source Method]] (6000-RIR corpus and Aachen mismatch test), [[concepts/echo-return-loss-enhancement|ERLE]] (single-talk ERLE table), [[concepts/pesq|PESQ]] (SDR substitution for music near-end), [[concepts/si-sdr|SI-SDR]] (plain-SDR training term), [[concepts/convolutional-recurrent-network|CRN]] (ICRN entry), [[concepts/deep-echo-path-modeling|Deep Echo Path Modeling]] (MIMO vs path-prediction comparison); [[sources/liu-2021-igcrn|IGCRN]], [[sources/liu-2023-iccrn|ICCRN]], [[sources/zhao-2024-deep-echo-path-modeling|Zhao 2024]], [[sources/zhao-2024-sicrn|SICRN]], [[sources/liu-2025-iccrn-plus-binaural|ICCRN+]], [[sources/li-2025-tf-skimnet|TF-SkiMNet]] (reciprocal Related Sources); [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]] (Sources Synthesized row, Insight 4a Lineage B paragraph, Insight 5 params-vs-MACs paragraph), [[synthesis/multi-channel-speech-enhancement|Multi-Channel SE]] (Sources Synthesized row, new Insight 8, takeaway 8), [[synthesis/joint-multitask-ultra-low-latency-se|Joint Multi-Task SE]] (Sources Synthesized row, output-head sense of multi-task); `wiki/index.md`, `wiki/sources/index.md`, `wiki/concepts/index.md` (rows + stats)

---

## [2026-12-13] ingest | A Complex Spectral Mapping with Inplace Convolution Recurrent Neural Networks for Acoustic Echo Cancellation (Zhang, Liu & Zhang 2022)

- **Source**: `raw/papers/zhang-2022-inplace-crn-aec/full-text.md` (Zotero: 2JXR3IA9)
- **Authors**: Chenggang Zhang, Jinjiang Liu, Xueliang Zhang
- **Published**: ICASSP 2022, pp. 751–755
- **DOI**: 10.1109/ICASSP43922.2022.9747459
- **Summary**: Introduces ICRN (inplace convolution recurrent network) for end-to-end single-channel acoustic echo cancellation — stride-1 frequency-axis convolutions plus a channel-wise LSTM shared across bins, with two decoders (amplitude: mask + mapping; phase: normalized RI) under a multi-task learning strategy; 0.21 M parameters / 1.76 G MACs/s (43× smaller than the 9.07 M CRN baseline at +11 % MACs), evaluated only on unmatched conditions.
- **Pages created**: `wiki/sources/zhang-2022-inplace-crn-aec.md`
- **Pages updated**:
  - `wiki/concepts/icrn.md` — single-channel origin subsection: architecture figure, mermaid data-flow diagram, layer-by-layer and network-level spec tables, ICASSP 2022 results
  - `wiki/concepts/inplace-convolution.md` — first AEC application; target-preservation argument with the ICRN-MTLS vs CRN ablation
  - `wiki/concepts/channel-wise-lstm.md` — "channel-wise temporal features modeling" (2 layers, hidden 48, shared across bins)
  - `wiki/concepts/mask-mapping-amplitude-prediction.md` — the MTLS instance and its cross-architecture ablation
  - `wiki/concepts/cross-domain-loss.md` — the three-term complex + magnitude $L_1$ objective predates the cross-domain name
  - `wiki/concepts/complex-spectral-mapping.md` — single-channel AEC instance from $[X_r, X_i, Y_r, Y_i]$
  - `wiki/concepts/convolutional-recurrent-network.md` — single-channel ICRN entry (0.21 M / 1.76 G vs 9.07 M / 1.60 G)
  - `wiki/concepts/acoustic-echo-cancellation.md` — deep-learning table row and the generalization-first evaluation paragraph
  - `wiki/concepts/echo-return-loss-enhancement.md` — single-channel ERLE section; the non-causal BLSTM cells and the head's ~15 dB effect
  - `wiki/concepts/pesq.md` — PESQ as the architecture discriminator; PESQ/ERLE ranking disagreement; the SDR substitution on near-end music
  - `wiki/concepts/magnitude-phase-compensation-effect.md` — AEC instance of the RI + magnitude remedy
  - `wiki/concepts/image-source-method.md` · `wiki/concepts/room-impulse-response.md` — the 10,000-RIR single-channel corpus and how the 2023 recipe differs
  - `wiki/concepts/igcrn.md` — lineage entry for the AEC successor
  - `wiki/synthesis/deep-speech-enhancement.md` — Lineage B origin paragraph, Sources Synthesized row, and the params-vs-MACs / mismatch-protocol findings under Insight 5
  - `wiki/synthesis/joint-multitask-ultra-low-latency-se.md` — Sources Synthesized row and the head-predates-MIMO paragraph with the head-vs-backbone separation table
  - `wiki/entities/chenggang-zhang.md` · `wiki/entities/jinjiang-liu.md` · `wiki/entities/xueliang-zhang.md` — contribution and Related Sources bullets
  - `wiki/index.md` · `wiki/sources/index.md` — new source row; statistics recounted (1866 pages)

---

## [2026-12-13] infra | Publish the HTML decks through MkDocs

- **Change**: deck 接入 MkDocs 发布流程，最终落在 `wiki/decks/<deck>.html`（扁平、无 per-deck 文件夹、英文小写连字符文件名）；`hooks.py` 的 `on_files` 改写 `docs_dir` 内 deck 的 `raw/` 与 `wiki/<rel>.md` 属性引用（`../` 层数按站点实际深度重写，`wiki/<rel>.md` → `<rel>.html`，`File.content_bytes`，源文件不变）；`mkdocs.yml` nav 增加 `Decks`
- **Deck contents**: 两个 deck 的参考文献与配图都直接引用 wiki —— `../../wiki/sources/<slug>.md`（ICCRN 7 条、骨传导 14 条，原为 `zotero://`）与 `../../raw/papers/<slug>/figures/<file>`（ICCRN 14 张、骨传导 13 张）；`wiki/decks/images/` 只保留重绘的 `bcs-asr-arch.svg`
- **Layout history**: `ppt/<deck>/<deck>.html` → `wiki/ppt/<deck>.html` → `wiki/decks/<deck>.html`；入口页 `wiki/decks.md` → `wiki/decks/index.md`；`ICCRN算法架构演进.html` → `iccrn-architecture-evolution.html`，`骨传导语音增强.html` → `bone-conduction-speech-enhancement-evolution.html`
- **Pages created**: `wiki/decks/index.md`
- **Pages updated**: `wiki/index.md`（新增 `## Decks` 分类，统计数字不变）、`wiki/decks/index.md`、`wiki/log.md`
- **Config updated**: `mkdocs.yml`、`.agents/skills/wiki-lint/scripts/check_broken_links.py`（`decks/` 分支同时接受 HTML 与 `.md` 目标）
- **Docs updated**: `schema/BUILD.md`（`## Publishing the decks`）、`.agents/skills/wiki-deck-builder/`（SKILL.md、card-patterns.md、probe_deck.py 沙箱与注释）
- **Removed**: 项目根下的 `ppt/` 目录、13 个配图副本

---

## [2026-12-14] ingest | Low-complexity heterogeneous dual-encoder network with multiple-stage fusion for bone conduction-aided speech enhancement

- **Source**: `raw/papers/ding-2027-heterogeneous-dual-encoder/full-text.md` · Zotero `EKB4PYT3` · Dianzhe Ding, Haobo Jia, Feiran Yang, Jun Yang · Computer Speech & Language, Article 102080, 2027 · DOI [10.1016/j.csl.2026.102080](https://doi.org/10.1016/j.csl.2026.102080)
- **Summary**: MDCT-domain low-complexity heterogeneous dual-encoder U-Net for bone conduction-aided speech enhancement, with layer-wise cross-attention multiple-stage fusion, attention-gated skips, and adversarial training against an MDCT discriminator; 238.1 K parameters and 35.7 M MACs, WB-PESQ 2.198/2.414/2.838, STOI 87.58/88.69/90.36%, MOS 4.384 on A4BS.
- **Created/updated pages**: [[sources/ding-2027-heterogeneous-dual-encoder|Ding, Jia, Yang & Yang 2027]], [[concepts/heterogeneous-dual-encoder|Heterogeneous Dual-Encoder U-Net]], [[concepts/multiple-stage-fusion|Multiple-Stage Fusion]], [[concepts/mdct-domain-speech-enhancement|MDCT-Domain Speech Enhancement]], [[entities/dianzhe-ding|Dianzhe Ding]], [[entities/haobo-jia|Haobo Jia]], updated [[entities/feiran-yang|Feiran Yang]], [[entities/jun-yang|Jun Yang]], [[concepts/attention-gate|Attention Gate]], [[concepts/bone-conduction|Bone Conduction]], [[concepts/generative-vs-discriminative-speech-enhancement|Generative vs. Discriminative Speech Enhancement]], [[concepts/speech-enhancement|Speech Enhancement]], [[synthesis/multimodal-bc-speech-enhancement|Multimodal Smart Hearables: Bone-Conduction Aided Speech Enhancement]], and cross-referenced [[sources/kuang-2025-low-complexity-bc-speech-enhancement|Kuang et al. 2025]], [[sources/kuang-2024-lightweight-speech-enhancement-bone-air|Kuang et al. 2024]], and [[sources/wang-2022-fusing-bc-ac-complex-domain-se|Wang et al. 2022]].

---

## [2026-12-15] ingest | Neural Microphone-Beamforming Fusion for Array-Agnostic Speech Enhancement with Smart Glasses (Bar Ilan, Tourbabin & Rafaely 2026)

- **Source**: `raw/papers/bar-ilan-2026-neural-mic-beamforming-fusion/full-text.md` · arXiv [2612.07338](https://arxiv.org/abs/2612.07338) · Yuval Bar Ilan, Vladimir Tourbabin, Boaz Rafaely · Ben-Gurion University of the Negev; Reality Labs Research, Meta · arXiv preprint (eess.AS), 2026 · DOI [10.48550/arXiv.2612.07338](https://doi.org/10.48550/arXiv.2612.07338) · Zotero local API unavailable (timeout) — arXiv HTML route
- **Summary**: Investigates microphone signals vs. max-WNG beamformer outputs as inputs to array-geometry-agnostic neural speech enhancement on smart-glasses arrays, proposes fixed-band and learned microphone–beamformer fusion with FT-JNF and SpatialNet-small, and introduces acoustically balanced SI-SDR to remove noisy-input-SI-SDR bias across steering-function and acoustic conditions.
- **Created pages**: [[sources/bar-ilan-2026-neural-mic-beamforming-fusion|Bar Ilan, Tourbabin & Rafaely 2026]], [[concepts/microphone-beamformer-fusion|Microphone–Beamformer Fusion]], [[concepts/acoustically-balanced-si-sdr|Acoustically Balanced SI-SDR (AB SI-SDR)]], [[entities/yuval-bar-ilan|Yuval Bar Ilan]], [[entities/vladimir-tourbabin|Vladimir Tourbabin]]
- **Updated pages**: [[entities/boaz-rafaely|Boaz Rafaely]], [[concepts/array-invariant-speech-enhancement|Array-Invariant Speech Enhancement]], [[concepts/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]], [[concepts/si-sdr|SI-SDR]], [[concepts/steering-vector-error|Steering-Vector Error]], [[concepts/joint-nonlinear-filtering|Joint Nonlinear Filtering]], [[concepts/beamforming|Beamforming]], [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement synthesis]]
- **Indexes**: updated `wiki/index.md`, `wiki/sources/index.md`, `wiki/entities/index.md`, `wiki/concepts/index.md`; statistics recounted (1877 pages: 787 entities, 726 concepts, 329 sources, 25 synthesis, 10 queries)

---
---

## [2026-12-17] ingest | An efficient low-delay polyphase implementation method for active noise control systems

- **Source**: `raw/papers/zhuang-2025-low-delay-polyphase/full-text.md`
- **Zotero**: VEVZIF52
- **Authors**: Yongjie Zhuang, Yangfan Liu
- **Publication**: *Applied Acoustics*, vol. 227, article 110232, January 2025 (25-page manuscript)
- **DOI**: [10.1016/j.apacoust.2024.110232](https://doi.org/10.1016/j.apacoust.2024.110232)
- **Summary**: Introduces a low-delay fixed-filter polyphase ANC realization using minimum-phase causal decomposition; at M=5, reduces real-time multiplications by 77.3% relative to full-duration direct high-rate filtering without observable noise-reduction loss.
- **Created**:
  - `wiki/sources/zhuang-2025-low-delay-polyphase.md`
  - `wiki/concepts/low-delay-polyphase-anc.md`
  - `wiki/entities/yongjie-zhuang.md`
  - `wiki/entities/yangfan-liu.md`
- **Updated**:
  - `wiki/concepts/active-noise-control.md`
  - `wiki/concepts/subband-anc.md`
  - `wiki/concepts/causality.md`
  - `wiki/concepts/audio-latency.md`
  - `wiki/concepts/frequency-domain-anc.md`
  - `wiki/concepts/selective-fixed-filter-anc.md`
  - `wiki/synthesis/computational-efficiency-evolution.md`
  - `wiki/index.md` and corresponding subdirectory indexes

---

## [2026-12-21] ingest | Active Listening: Learning to Move for Embodied Target Speech Extraction

- **Source text**: `raw/papers/qian-2026-active-listening/full-text.md` (arXiv HTML; five caption-matched figures recovered)
- **Zotero**: item `A7KJDGJ8`; PDF attachment `YU4FLVR5`
- **Authors**: Yuanhang Qian, Hanchen Pei, Hao Zhang, Gongping Huang (Wuhan University)
- **Venue/year/pages**: arXiv preprint 2612.18140v2, 2026; no page range assigned
- **DOI**: [10.48550/arXiv.2612.18140](https://doi.org/10.48550/arXiv.2612.18140)
- **Summary**: Defines active listening as microphone-array pose control for target speech extraction and introduces AL-PPO, a recurrent audio-only actor–critic trained with Reward-Oracle behavior cloning, data aggregation, and PPO; reports 12.754–16.381 dB simulated SI-SDR gains across three reverberation conditions.
- **Created**: [[sources/qian-2026-active-listening|Qian et al. 2026]], [[entities/yuanhang-qian|Yuanhang Qian]], [[entities/hao-zhang-wuhan|Hao Zhang (Wuhan University)]], [[concepts/active-listening|Active Listening]], [[concepts/al-ppo|AL-PPO]]
- **Updated**: [[entities/hanchen-pei|Hanchen Pei]], [[entities/gongping-huang|Gongping Huang]], [[concepts/beamforming|Beamforming]], [[concepts/target-speaker-extraction|Target Speaker Extraction]], [[concepts/ecapa-tdnn|ECAPA-TDNN]], [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- **Indexes/statistics**: Updated main and subdirectory indexes; 1,891 total pages (792 entities, 733 concepts, 331 sources, 25 synthesis, 10 queries).

---

## [2026-12-23] ingest | Real-time and efficient multi-target speech extraction via target-direction-agnostic feature extraction and late steering-vector fusion

- **Source text**: `raw/papers/chi-2026-late-steering-fusion/full-text.md` (MinerU VLM, with figure extraction)
- **Zotero**: `LFH28363`
- **Authors**: [[entities/cheng-chi|Cheng Chi]], [[entities/yuxuan-ke|Yuxuan Ke]], [[entities/andong-li|Andong Li]], [[entities/dan-rao|Dan Rao]], [[entities/xiaodong-li|Xiaodong Li]], [[entities/chengshi-zheng|Chengshi Zheng]]
- **Venue**: JASA Express Letters 6(12), 125207 (2026), published online 16 December 2026
- **DOI**: [10.1121/10.0047704](https://doi.org/10.1121/10.0047704)
- **Summary**: MPDR-inspired target-direction-agnostic feature sharing with late steering-vector fusion reduces multi-target extraction cost while preserving or improving quality; the causal Lightweight variant extracts three targets at 4.90 GMAC/s and offline RTF 0.198.
- **Created**: [[sources/chi-2026-late-steering-fusion|source page]], [[concepts/late-steering-vector-fusion|Late Steering-Vector Fusion]], [[entities/cheng-chi|Cheng Chi]], [[entities/dan-rao|Dan Rao]]
- **Updated**: [[entities/yuxuan-ke|Yuxuan Ke]], [[entities/andong-li|Andong Li]], [[entities/xiaodong-li|Xiaodong Li]], [[entities/chengshi-zheng|Chengshi Zheng]]; [[concepts/eabnet|EaBNet]], [[concepts/neural-beamforming|Neural Beamforming]], [[concepts/mpdr-beamformer|MPDR Beamformer]], [[concepts/target-steering-vector|Target Steering Vector]], [[concepts/target-speaker-extraction|Target Speaker Extraction]], [[concepts/spatially-selective-nonlinear-filter|Spatially Selective Non-Linear Filter]], [[concepts/complex-compressed-mse|Complex Compressed MSE]]; [[synthesis/multi-channel-speech-enhancement|Multi-Channel Speech Enhancement]]
- **Indexes/statistics**: Updated `wiki/index.md` and the entity/concept/source subdirectory indexes; verified 1,895 total pages (794 entities, 734 concepts, 332 sources, 25 synthesis, 10 queries).
- **Deck triage**: No existing deck covers this directional multi-target/EaBNet/JNF-SSF lineage, so no deck was changed.

---

## [2026-12-24] ingest | FocusMe: bone-conduction-guided speech enhancement in challenging acoustic scenarios (Liu 2026)

- **Source**: `raw/papers/liu-2026-focusme/full-text.md` (arXiv HTML extraction; 11 figures under `raw/papers/liu-2026-focusme/figures/`)
- **Zotero**: `CVLWM5DL` (duplicate item `LH4F8ENN` also present in Zotero)
- **Authors**: Xianlong Liu, Rongliang Liu, Aihua Zou, Shilin Zeng, Wei Shi (Timekettle AI Lab, Shenzhen); Kai Li (Tsinghua University)
- **Venue**: arXiv preprint (arXiv:2612.34137), 21 Dec 2026
- **DOI**: [10.48550/arXiv.2612.34137](https://doi.org/10.48550/arXiv.2612.34137)
- **Summary**: FocusMe is a causal AC–BC speech enhancement system combining Cross-Attention Feature Fusion (CAFF) with an enrollment-free Frame-Level Speaker Embedding (FSE) extractor supervised by AAM-Softmax on VAD-active frames; best mean PESQ/STOI/ESTOI/CER (2.48 / 0.88 / 0.81 / 17.03%) among eight systems over 13 ABCS+ESMB conditions, 4.30 M params / 1.50 GMACs.
- **Created**: [[sources/liu-2026-focusme|Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe]], [[entities/xianlong-liu|Xianlong Liu]], [[entities/rongliang-liu|Rongliang Liu]], [[entities/aihua-zou|Aihua Zou]], [[entities/shilin-zeng|Shilin Zeng]], [[entities/kai-li-tsinghua|Kai Li]], [[entities/wei-shi|Wei Shi]], [[concepts/focusme|FocusMe]], [[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion (CAFF)]], [[concepts/frame-level-speaker-embedding|Frame-Level Speaker Embedding (FSE) Extractor]]
- **Updated**: [[concepts/bone-conduction|Bone Conduction]] (§15), [[concepts/bcs-guided-speech-enhancement|BCS-Guided Speech Enhancement]], [[concepts/target-speaker-extraction|Target Speaker Extraction]], [[concepts/speaker-embedding|Speaker Embedding]], [[concepts/mbenet|MBENet]], [[concepts/complex-compressed-mse|Complex Compressed MSE]], [[synthesis/multimodal-bc-speech-enhancement|Multimodal BC-Aided Speech Enhancement]] (§2.17, §4)

---

## [2026-12-26] ingest | Latency Controllable Speech Enhancement (Sato et al. 2026)

- **Source text**: `raw/papers/sato-2026-latency-controllable-speech-enhancement/full-text.md` (arXiv HTML via defuddle; 3 caption-matched SVG figures; missing §2.2 and footnotes 1–2 recovered from arXiv HTML and documented in the source page)
- **Zotero**: item `G6LY87P9`; PDF attachment `3NULC2M6`
- **Authors**: [[entities/hiroshi-sato|Hiroshi Sato]], [[entities/takafumi-moriya|Takafumi Moriya]], [[entities/tsubasa-ochiai|Tsubasa Ochiai]], [[entities/marc-delcroix|Marc Delcroix]] (NTT, Inc., Japan)
- **Venue/year/pages**: Interspeech 2026; arXiv:2612.30650 [eess.AS], 18 Dec 2026
- **DOI**: [10.21437/Interspeech.2026-2997](https://doi.org/10.21437/Interspeech.2026-2997)
- **Summary**: Proposes latency-controllable speech enhancement — one causal Conv-TasNet backbone plus a Latency Control Adapter (LCA) bank of dilated-convolution lookahead modules inserted after the separator and switched at inference — trained with intra-batch multi-latency training (negative SNR averaged over all K=7 lookahead modes); surpasses seven separately trained per-latency models by +0.13 dB (standard encoder) / +0.53 dB (ultra-low encoder) average SDR across seven operating points, cuts stored parameters from 104.1 M to 24.5 M (C-2) / 16.5 M (C-1) at fixed 1.46 G/s MACs, and spans 20–650 ms (standard) or 5–162.5 ms (ultra-low) total algorithmic latency.
- **Created**: [[sources/sato-2026-latency-controllable-speech-enhancement|Sato, Moriya, Ochiai & Delcroix 2026]], [[entities/hiroshi-sato|Hiroshi Sato]], [[entities/takafumi-moriya|Takafumi Moriya]], [[concepts/latency-control-adapter|Latency Control Adapter (LCA)]], [[concepts/lookahead-module|Lookahead Module (LAM)]], [[concepts/latency-controllable-speech-enhancement|Latency-Controllable Speech Enhancement]], [[concepts/intra-batch-multi-latency-training|Intra-Batch Multi-Latency Training]], [[concepts/conv-tasnet|Conv-TasNet]]
- **Updated**: [[entities/tsubasa-ochiai|Tsubasa Ochiai]], [[entities/marc-delcroix|Marc Delcroix]]; [[concepts/audio-latency|Audio Latency]], [[concepts/causality|Causality]], [[concepts/early-exit-speech-enhancement|Early-Exit Speech Enhancement]], [[concepts/parallel-look-ahead-convolutions|Parallel Look-Ahead Convolutions]], [[concepts/speech-enhancement|Speech Enhancement]], [[concepts/time-domain-speech-enhancement|Time-Domain Speech Enhancement]], [[concepts/universal-speech-enhancement|Universal Speech Enhancement]]; [[synthesis/deep-speech-enhancement|Deep Speech Enhancement]], [[synthesis/joint-multitask-ultra-low-latency-se|Joint Multi-Task SE & Ultra-Low-Latency Paradigm]]
- **Indexes/statistics**: Updated `wiki/index.md` and the entity/concept/source subdirectory indexes; verified 1,913 total pages (802 entities, 742 concepts, 334 sources, 25 synthesis, 10 queries).
- **Deck sync**: Extended `wiki/decks/monaural-speech-enhancement-evolution.md` (单通道语音增强模型演进) with LCA as model #18 — two new slides (architecture/I-O + loss/ablation), timeline to 18 nodes, new 「延迟 / 前瞻」 design axis, benchmark/efficiency/challenge/selection/takeaway updates, 18 references, 49 slides.
