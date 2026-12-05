---
type: synthesis
created: 2026-04-17
updated: 2026-12-05
tags:
  - active-noise-control
  - adaptive-filtering
  - deep-learning
  - generative-models
  - path-identification
sources:
  - raw/papers/jiang-2025-ai-driven-avnc-review/full-text.md
  - raw/papers/bai-2026-feedback-guided-anc/full-text.md
  - raw/papers/he-2026-neural-projection-filter-anc/full-text.md
  - raw/papers/veluri-2023-semantic-hearing/full-text.md
  - raw/papers/yang-2026-direction-preserving-anc/full-text.txt
  - raw/papers/rout-2012-pso-anc-without-secondary-path/full-text.txt
  - raw/papers/rao-2026-keep-speech-anc/full-text.txt
  - raw/papers/wang-2026-perturbation-informed-anc/full-text.md
---
# AI-Driven Active Noise Control

> **Objective**: Synthesize the recent shift from classical adaptive filtering (FxLMS/FxNLMS) to deep-learning-based ANC strategies, focusing on hybrid architectures, neural noise selection, and generative control.

---

## 1. The Shift from Linear to Nonlinear ANC
Classical ANC (e.g., FxLMS) is inherently linear and relies on the stationary noise assumption. While robust in steady-state environments, it struggles with:
- **Dynamic/Non-stationary noise**: Slow convergence of adaptive steps leads to "noise leakage" during transitions.
- **Nonlinear distortions**: Present in low-cost speakers or high-SPL scenarios where the linear superposition principle fails.

Deep learning approaches move toward **data-driven ANC**, formulating the problem as supervised learning where a network (e.g., CRN) encodes optimal control parameters for diverse environments.

A precursor to this shift predates deep learning: **evolutionary computation**. [[concepts/conditional-reinitialized-pso|CRPSO]] (Rout et al. 2012) already replaced gradient descent with population-based search — an online PSO-ANC scheme using MUX/DMUX routing to evaluate a population of FIR controllers on live noise, requiring no secondary-path estimate and surviving abrupt path changes that destabilize FxLMS. Its convergence to exactly the FxLMS optimum on static paths shows these methods search the same solution space by non-gradient means, at the price of population-level compute and generation-granular updates — the same cost/robustness trade-off that later motivated neural controllers.

---

## 2. Key Architectural Shifts

### 2.1 Selective Fixed-Filter ANC (SFANC)
SFANC pre-trains a library of filters and selects the most appropriate one in real-time.
- **Neural Selection**: Modern implementations use Convolutional Neural Networks (CNNs) for selection.
    - **1D CNN**: Lightweight, operates directly in the time domain for ultra-low latency on hearables ([XS7Z5XTN](zotero://select/items/XS7Z5XTN)).
    - **2D CNN**: Spectrogram-based classification, often offloaded to a mobile co-processor for higher accuracy ([XS7Z5XTN](zotero://select/items/XS7Z5XTN)).
- **The Hybrid Edge**: The **SFANC-FxNLMS** hybrid ([MKAWB86B](zotero://select/items/MKAWB86B)) uses a CNN for instant coarse filter selection and an FxNLMS kernel for fine-grained steady-state adaptation, combining speed with precision.
- **Non-Neural Selection**: **FRM-SFANC** (Yin et al. 2023) uses online frequency response matching instead of CNNs to select filters. It estimates the primary path frequency response in real time and compares it against pre-trained filter profiles. This approach requires no training data or neural network inference, making it suitable for resource-constrained embedded platforms. The method is formally derived from a hidden Markov model framework where the optimal control filter is the hidden state and the reference signal is the observation.

### 2.2 Generative Fixed-Filter ANC (GFANC)
Unlike SFANC which is limited by its pre-trained library, **GFANC** ([UCJR5KDZ](zotero://select/items/UCJR5KDZ)) uses a generative model and a perfect-reconstruction filter bank to synthesize custom control filters from minimal prior data (e.g., a single broadband filter). This allows for better generalization to untrained, dynamic noises.

### 2.3 Deep ANC (Spectrogram Domain)
**Deep ANC** ([EPKYEGUP](zotero://select/items/EPKYEGUP)) employs a **Convolutional Recurrent Network (CRN)** to estimate the complex spectrograms (real and imaginary parts) of the anti-noise signal.
- **Nonlinear Handling**: Successfully attenuates noise in the presence of nonlinear distortions where linear FxLMS diverges.
- **Delay Compensation**: Uses specialized training strategies to handle the causality constraints and latency of real-time audio buffers.
- **Speech Preservation**: Dai 2026 extends Deep ANC with a [[concepts/speech-preserving-anc|speech-preserving loss function]] that algebraically cancels speech components, training the network to selectively cancel noise while leaving speech transparent. Validated in reverberant environments (RT60=0.3s) with 10-15 dB improvement over FxLMS at harmonic frequencies.

### 2.4 Joint Deep SPE + Adaptive Control
Fareedha et al. (2026) propose an end-to-end framework that jointly estimates the secondary path and generates adaptive control signals. Unlike SFANC/GFANC which assume a fixed secondary path, **DeepSPE** (Conv1D + BiLSTM + Attention) predicts $\hat{S}(z)$ in real time at frame level (32 ms), achieving −16.27 dB NMSE — 3.92 dB better than the best classical method. The estimated path conditions an **ANC-Net** controller that uses SE blocks and temporal attention to generate binary weights for selecting sub-control filters from a pre-trained bank. The dual-stream design achieves −12.38 dB NMSE with only 1.05 M parameters and 0.43 ms latency, outperforming ResNet50 (23.5 M params, 2.6 ms) and DenseNet121 (7.98 M params, 2.2 ms).

### 2.5 Feedback-Guided Controller Fusion (Bai 2026)
A fourth architectural pattern beyond selection, generation, and joint SPE+control: **feedback-guided fusion of pre-trained per-path experts**. [[concepts/feedback-guided-controller-fusion|Bai et al. 2026]] observe that SFANC, GFANC, and DeepSPE all determine the controller from **reference-side features** (input-noise characteristics or estimated secondary path) — none directly reflects the *actual control outcome* under the current acoustic system. Their framework closes this loop by driving a gating network with reference $\mathbf{x}(n)$ + control $\mathbf{y}(n)$ + **delayed residual-error** $\mathbf{e}(n-1)$ signals to dynamically fuse $N$ pre-trained FIR experts (one per acoustic path) with a WaveNet baseline. The delayed-error signal is causal: $\mathbf{e}(n)$ becomes available only after $\mathbf{y}(n)$ propagates through the secondary path. This introduces a **new axis of comparison** for AI-driven ANC: *what signals drive the controller-selection/generation mechanism* — reference-only (SFANC/GFANC/DeepSPE) vs. reference + control + delayed-error (Bai 2026).

The fusion is $\mathbf{y}(n) = \alpha\, \mathbf{y}_W(n) + (1-\alpha)\, \mathbf{y}_M(n)$, exploiting the same FF+FB complementarity as classical [[concepts/hybrid-anc|hybrid ANC]]: the WaveNet branch stabilizes high-frequency behavior (mitigating the MoE-only branch's amplification on certain paths), while the MoE branch substantially improves low-frequency reduction on path outliers. Training is staged (WaveNet → per-path FIR experts → frozen-backbone gating network with cross-entropy path-label auxiliary), and the [[concepts/frequency-aware-anc-loss|frequency-aware ANC loss]] jointly optimizes one-third-octave-band NR, high-frequency rebound, and broadband NMSE.

**Empirical result**: On the CCF-AATC headphone ANC dataset, the 10-expert streaming model achieves **19.00 dB avg NR (50 Hz–5 kHz) with negligible 1–8 kHz amplification**, with stable reduction across condition switches (no convergence time).

### 2.6 Neural Reference Projection on the Reference Path (He 2026)

A fifth architectural pattern: **neural processing of the reference path** rather than the control path. [[concepts/condition-aware-projection-filtering|CAPF]] (He et al. 2026) uses a 500k-parameter network (CAPFNet) to generate block-wise FIR *projection* filters compressing 42 correlated road-noise references into 4 decorrelated projected references, while the control loop remains a *conventional* adaptive algorithm (FDFxNLMS or LMS-Newton). This positioning is deliberate: the neural stage attacks the inter-channel correlation and dimensionality that slow classical multi-reference adaptation, without replacing the adaptive controller's stability and tracking guarantees. Inference runs at block rate (every 8 STFT frames), yielding 374.0 MMAC/s total — a 48× reduction over the point-wise neural projection baseline NRP-FxAP (17.9 GMAC/s) at equal attenuation (8.52 dBA average, Wiener-comparable), and it generalizes to an unseen 60 km/h driving condition. Compared with the reference-vs-feedback axis of Section 2.5, this adds a second axis: **which pipeline stage the network occupies** — controller (SFANC/GFANC/E2E-CFG), controller fusion (Bai 2026), or reference conditioning (CAPF).

### 2.7 Semantic Hearing: Neural Processing on the Playback Path (Veluri 2023)

A sixth architectural pattern — the network occupies neither the control path (2.1–2.4, 2.5) nor the reference path (2.6) but the **playback path**. [[concepts/semantic-hearing|Semantic hearing]] (Veluri et al. 2023) exploits commercial ANC headphones (Sony WH-1000XM4) as an "acoustic clean slate" that attenuates *all* external sound, then reintroduces only user-selected sound classes: a binaural [[concepts/target-sound-extraction|target sound extraction]] network (modified [[concepts/waveformer|Waveformer]], jointly processing both ears, 0.52 M params) extracts the chosen classes from the binaural microphones in **6.56 ms per 10 ms chunk** on a smartphone while preserving [[concepts/interaural-time-difference|ITD]]/[[concepts/interaural-level-difference|ILD]] spatial cues. This decouples the neural stage from the ANC loop: an end-to-end experiment showed the semantic-hearing playback coexisting with adaptive feedforward ANC, though residual-noise-aware playback adaptation (feeding the ANC residual back into the extraction) remains open — and would tighten the latency budget further.

### 2.8 Direction-Conditioned Filter Generation with Preservation (Yang 2026)

A seventh architectural pattern: **direction-conditioned generation of the complete control-filter bank with an explicit preservation objective**. [[concepts/direction-preserving-anc|DP-ANC]] (Yang et al. 2026) generates all $K \times L_w$ FIR coefficients in one forward pass from a 0.5 s mixed-reference observation *plus the user-specified desired direction* (injected via FiLM into every conv block), and is trained through a differentiable secondary-path-aware forward model on a component-separated loss — residual noise + $\lambda$-weighted desired-induced control response. This adds a third comparison axis to Sections 2.5–2.6: **what the control objective preserves** — none of the earlier patterns (SFANC, GFANC, Deep ANC, DeepSPE, Bai 2026, CAPF) train with a preservation term; DP-ANC is the first filter-estimation network to do so, dominating the analytical SSANC frontier by 0.7–3.1 dB NR at matched distortion at ≈1/3000 of the per-observation compute.

### 2.9 Neural Reference Enhancement for Keep-Speech ANC (Rao 2026)

An eighth architectural pattern: **neural enhancement of the reference signal itself**, rather than compression (CAPF, §2.6) or control (§2.1–2.5, §2.8). [[concepts/reference-signal-enhancement|Rao et al. 2026]] address conversational ANC, where the reference microphone captures speech along with noise and conventional ANC suppresses both: a causal time-domain WaveNet (stride 1, causal padding → **zero additional algorithmic delay**) suppresses the speech component of the reference, and a conventional RLS-adapted FIR control filter cancels only the noise. On the stage axis of §2.6 this occupies the reference path like CAPF but with the opposite purpose — *de-speaking* the reference (making ANC speech-aware) vs. decorrelating/compressing references (making multi-reference adaptation tractable); on the objective axis of §2.8 it trains with a preservation term, like DP-ANC, but the error-domain loss $E[d + s \ast w \ast g_\phi]^2$ (Wiener-optimal control filter substituted during training) preserves *speech in the error signal* rather than a desired spatial direction.

The empirical contrast with §2.3 is instructive: on measured headphone IRs, DeepANC's frame-level CRN latency violates causality and degrades it to near-unprocessed STOI/DNSMOS, while the zero-delay RSE variant improves both metrics over all baselines (STOI 77.99 vs. 76.71 unprocessed / 75.17 conventional ANC at −5 dB SNR; DNSMOS 1.81 vs. 1.60 / 1.72), and a reference-domain noise-extraction loss underperforms the error-domain loss despite *higher* reference-to-noise coherence — optimizing the reference fidelity alone does not serve the closed-loop objective. The reported 9.53 M parameters / 38.12 GMACs per second leave model reduction for headphone deployment as future work.

### 2.10 Path Identification by Control-Filter Perturbation (Wang 2026)

A ninth architectural pattern, and the first one in this list that makes the **acoustic paths themselves** an observable rather than an assumption. Every pattern above takes the secondary path as given (SFANC/GFANC/E2E-CFG), estimated by a separate model (DeepSPE, §2.4), or bypassed via feedback (Bai, §2.5). [[concepts/pi-cfg|PI-CFG]] (Wang et al. 2026) closes the last gap: in a hearable, $S(\omega)$ moves with fit and ear anatomy and $P(\omega)$ with source direction, and both must be re-acquired after every change.

The mechanism is a **deliberate control-filter perturbation**. Under one filter, $H = P - SW$ is one complex equation in two unknowns; measuring $H_{A}$ and $H_{B}$ under $\mathbf{w}_{A} = \mathbf{w}_{0}$ and $\mathbf{w}_{B} = \beta\mathbf{w}_{0}$ makes the pair solvable, yielding $W_{\mathrm{opt}} = (H_{A}W_{B} - H_{B}W_{A})/(H_{A} - H_{B})$ in closed form ([[concepts/control-filter-perturbation|control-filter perturbation]]). PI-CFG does *not* solve this analytically — it feeds $[\mathrm{Re}/\mathrm{Im}\,\widehat{H}_{A}, \mathrm{Re}/\mathrm{Im}\,\widehat{H}_{B}, \widehat{\Phi}_{xx,A}, \widehat{\Phi}_{xx,B}]$ to a 0.33 M-param Conv1D encoder–decoder that outputs a 512-tap causal FIR by IFFT, and beats the analytical solution by 3.6–4.0 dB on unseen conditions.

The scheduling dimension is equally new: regeneration is **event-triggered** by an NR-degradation detector ($\tau_{E} = 6$ dB, catches path changes) OR'd with a spectral-flux detector ($\tau_{X} = 0.5$, catches noise changes), both requiring 128 ms persistence ([[concepts/event-triggered-filter-regeneration|event-triggered filter regeneration]]). Cost per regeneration is 2 × 250 ms of acquisition at ≈10 dB instead of ≈27 dB, plus 83.62 MMACs — a cost structure none of the earlier patterns have, since they either recompute every frame (SFANC selection) or never (fixed filters).

**Empirical position**: on measured Hearpiece paths, ≈27 dB NR within 1 s of each path/noise change, 25.97 dB average on unseen subjects and 23.73 dB on KEMAR. The ablations are what make this a genuinely different pattern rather than a tuning delta — removing the path features drops NR by 15.26/18.34 dB, and removing the perturbation ($\mathbf{w}_{B} = \mathbf{w}_{A}$) drops it by 2.18/5.04 dB, with the KEMAR gap showing that the identifiability, not the network, is what transfers across domains.

---

## 3. The Efficiency Frontier: Real-Time Implementation

The primary hurdle for AI-driven ANC is the computational cost of deep networks on low-power DSPs.

| Strategy | Computational Load | Primary Benefit | Target Device |
|----------|-------------------|-----------------|---------------|
| **1D CNN Selection** | Low | Fast response to dynamic noise | TWS Earbuds |
| **FRM-SFANC** | Very Low | No training data needed; interpretable | Embedded ANC |
| **Hybrid SFANC-FxNLMS** | Moderate | High steady-state reduction | High-end Headphones |
| **CRN Spectrogram** | High | Handles nonlinear distortion | Smart Speakers/Mobile |
| **Feedback-guided MoE fusion** (Bai 2026) | Moderate (672.83 MMac/s, 28.57k params) | Robust to acoustic-path mismatch; no online adaptation; 19 dB avg NR (50 Hz–5 kHz) | Headphones |
| **Neural reference projection** (He 2026) | Moderate (374.0 MMAC/s, 500k params) | Compresses 42 correlated references to 4; keeps adaptive back end; +2.6 dBA over FDFxNLMS | Automotive road noise |
| **Semantic hearing** (Veluri 2023) | Moderate (240 MFLOPS, 0.52M params, 6.56 ms/chunk on smartphone) | Reintroduces user-selected sound classes on top of the ANC clean slate, preserving spatial cues | ANC headphones + phone |
| **Direction-conditioned filter generation** (Yang 2026) | Low per estimate (0.00946 GMACs/filter bank, 956k params, 0.5 s block) | Cancels non-desired directions while preserving desired-direction sound; 22.8 dB NR at −11.4 dB desired-response distortion | Hearables / in-ear devices |
| **Reference enhancement for KSANC** (Rao 2026) | High (38.12 GMAC/s, 9.53M params — reduction is future work) | Zero-delay speech-aware ANC: de-speeched reference + conventional RLS FIR controller; STOI/DNSMOS gains over all baselines; large causality margin | Headphones (conversational scenarios) |
| **Path-identified filter generation** (Wang 2026) | Very low per regeneration (0.33M params, 83.62 MMACs, event-triggered) | Perturbed observations make $P$ and $S$ identifiable; ≈27 dB within 1 s of a path/noise change; 25.97 dB (unseen human) / 23.73 dB (KEMAR) average NR | Hearables (fit/anatomy variability) |

### 3.1 Neural Stability and Robustness
Recent research focuses on using RNNs as "stability observers." By predicting the innovative whiteness of the error signal, the network can dynamically adjust the step-size of a traditional FxLMS filter, preventing divergence during impulsive events without the full overhead of an end-to-end neural controller.

---

## Related Synthesis

- [[computational-efficiency-evolution]]
- [[impulsive-noise-control]]
- [[nonlinear-anc-approaches]]

## Related Concepts

- [[concepts/active-noise-control]]
- [[concepts/filtered-x-lms-algorithm]]
- [[concepts/deep-learning-for-signal-processing]]
- [[concepts/secondary-path-modeling]]
- [[concepts/deep-secondary-path-estimation]]
- [[concepts/conditional-reinitialized-pso]]
- [[concepts/heuristic-anc-algorithms]]

## Related Sources

- [[sources/dai-2026-speech-preserving-deep-anc|Dai 2026: Speech-Preserving Deep ANC]]
- [[sources/fareedha-2026-joint-deep-spe-anc|Fareedha 2026: Joint Deep SPE and Adaptive Control for ANC]]
- [[sources/wang-2026-predictive-dsfanc-crnn|Wang 2026: Predictive Directional SFANC via CRNN]]
- [[sources/yin-2023-selective-fixed-filter-anc-headphones|Yin 2023: Selective Fixed-Filter ANC Based on Frequency Response Matching in Headphones]]
- [[sources/tan-2018-convolutional-recurrent-network-speech-enhancement|Tan & Wang 2018: CRN for Real-Time Speech Enhancement (original CRN proposal)]]
- [[sources/jiang-2025-ai-driven-avnc-review|Jiang et al. 2025: AI-Driven AVNC Review]] — comprehensive review classifying AI-AVNC into four technical paths
- [[sources/he-2026-neural-projection-filter-anc|He et al. 2026: Neural Projection Filter Generation for Multi-Reference ANC]] — neural reference-projection front end (CAPF) with conventional adaptive back end
- [[sources/veluri-2023-semantic-hearing|Veluri et al. 2023: Semantic Hearing]] — sixth pattern: neural processing on the playback path (ANC clean slate + class-selective binaural reinsertion)
- [[sources/yang-2026-direction-preserving-anc|Yang et al. 2026: Direction-Preserving ANC with a Conditional Control-Filter Estimation Network]] — direction-conditioned full-bank generation with cancellation–preservation objective
- [[sources/rout-2012-pso-anc-without-secondary-path|Rout et al. 2012: PSO-Based ANC Without Secondary Path Identification]] — pre-deep-learning evolutionary branch: online CRPSO control with no secondary-path estimate
- [[sources/rao-2026-keep-speech-anc|Rao, Rong, Sun, He, Chen, Zou & Lu 2026: Causal Reference-Enhanced Keep-Speech Active Noise Control]] — eighth pattern: zero-delay neural reference enhancement (de-speaking) with a conventional RLS FIR controller; keep-speech ANC with a large causality margin
- [[sources/wang-2026-perturbation-informed-anc|Wang, Luo, Shi, Ji & Gan 2026: Perturbation-Informed Control Filter Generation]] — ninth pattern: control-filter perturbation makes both acoustic paths identifiable from reference–error signals, then a 0.33 M-param generator outputs a 512-tap FIR; event-triggered regeneration, ≈27 dB within 1 s of a change
