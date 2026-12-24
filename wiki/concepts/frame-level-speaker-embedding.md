---
type: concept
created: 2026-12-24
updated: 2026-12-24
sources:
  - raw/papers/liu-2026-focusme/full-text.md
tags:
  - speech-enhancement
  - speaker-embedding
  - bone-conduction
  - target-speaker-extraction
  - causal
---

# Frame-Level Speaker Embedding (FSE) Extractor

The **Frame-Level Speaker Embedding (FSE) extractor** is the causal speaker-conditioning branch introduced by Liu et al. (2026) in [[concepts/focusme|FocusMe]]. It maps synchronized bone-conduction (BC) log-Mel features to one speaker vector **per frame**, providing an enrollment-free target-speaker cue aligned with the acoustic frames — in contrast to utterance-level speaker embeddings that pool over time and are typically obtained from a separate enrollment recording.

## Formulation

A pointwise projection maps each BC log-Mel frame to a shared feature space:

$$
\mathbf{U}^{(0)}=\mathcal{P}_{0}(\mathbf{M}_{\mathrm{bc}})\in\mathbb{R}^{C_e\times T},
$$

followed by $N_e=4$ causal residual blocks. For block $l$:

$$
\mathbf{H}^{(l)}=\mathcal{N}(\mathbf{U}^{(l-1)}),\quad
\mathbf{Z}^{(l)}_{1}=\mathcal{W}_{l}(\mathbf{H}^{(l)}),\quad
\mathbf{Z}^{(l)}_{2}=\operatorname{GLU}\!\left(\mathcal{P}^{\mathrm{in}}_{l}(\mathbf{Z}^{(l)}_{1})\right),\quad
\mathbf{U}^{(l)}=\mathbf{U}^{(l-1)}+\mathcal{P}^{\mathrm{out}}_{l}(\mathbf{Z}^{(l)}_{2}),
$$

where $\mathcal{W}_l$ is a depthwise temporal convolution with kernel size $K_e=5$ and dilation $d_l\in\{1,2,4,8\}$, left-padded by $(K_e-1)d_l$ frames so every output depends only on the current and preceding frames. A final projection yields

$$
\mathbf{E}_{\mathrm{bc}}=\mathcal{N}\!\left(\mathcal{P}_{e}\!\left(\operatorname{SiLU}\!\left(\mathcal{N}(\mathbf{U}^{(N_e)})\right)\right)\right)\in\mathbb{R}^{D_e\times T}.
$$

In FocusMe's configuration: $C_m=80$ Mel bins over 20–2000 Hz, $C_e=144$, $D_e=192$, $N_e=4$, $K_e=5$, dilations 1/2/4/8. Each frame $t$ carries an embedding $\mathbf{e}_t\in\mathbb{R}^{192}$ that the reconstruction backbone concatenates to its temporal bottleneck features before the unidirectional T-GRU.

![[raw/papers/liu-2026-focusme/figures/fig3.png|FSE extractor]]
*Figure 3: The FSE extractor preserves temporal resolution through causal residual blocks and produces one speaker representation per frame.*

## Supervision

The embeddings are trained with an AAM-Softmax speaker-classification loss applied only to frames selected by voice activity detection (VAD) on the clean AC speech:

$$
\mathcal{L}_{\mathrm{spk}}=-\frac{1}{|\mathcal{V}|}\sum_{t\in\mathcal{V}}\log\frac{\exp(\tau\,\psi(c_{t,y}))}{\exp(\tau\,\psi(c_{t,y}))+\sum_{k\neq y}\exp(\tau\,c_{t,k})},
\qquad c_{t,k}=\frac{\mathbf{e}_{t}^{\top}\mathbf{w}_{k}}{\|\mathbf{e}_{t}\|_{2}},\quad \psi(c)=\cos(\arccos(c)+\mu),
$$

with unit-norm class weights $\mathbf{w}_k$, margin $\mu=0.2$, and scale $\tau=30$. Masking to active frames prevents silent intervals from biasing identity learning. The extractor is trained **jointly** with the reconstruction backbone under $\mathcal{L}_{\mathrm{rec}}+\mathcal{L}_{\mathrm{spk}}$, so the embeddings are optimized to be useful for target-speech recovery rather than only for closed-set classification.

## Frame-Level vs. Utterance-Level Embeddings

| Aspect | Utterance-level embedding (e.g. x-vector, ECAPA-TDNN) | Frame-level BC embedding (FSE) |
|:-------|:------------------------------------------------------|:-------------------------------|
| Temporal granularity | One vector per utterance | One vector per frame $t$ |
| Source | Separate enrollment utterance (usually same speaker, different recording) | Synchronized BC recording — concurrent with the mixture |
| Cost at inference | Enrollment network + recording | Shares the existing BC sensor; no enrollment utterance |
| Alignment | Not time-aligned with the mixture | Aligned with acoustic frames; injected before the T-GRU |
| Supervision | Off-the-shelf speaker identification/verification model | Joint AAM-Softmax classification on VAD-active frames |
| Failure mode | Enrollment noise/short duration, utterance variation | BC contact/motion artifacts; identity vs. phonetic-content ambiguity |

## Evidence

- **Speaker-conditioning ablation** at SNR −15 dB / SIR −10 dB: removing the FSE extractor changes SI-SDR 1.30 → 0.86 dB, CER 45.50% → 62.08%; keeping the extractor but removing the speaker-classification loss gives CER 51.33% and degrades all six metrics.
- **Depth ablation**: $N_e$ 4 → 3 → 2 lowers parameters (4.30 → 4.24 → 4.17 M) at unchanged MACs but degrades SI-SDR (1.30 → 0.96 → 0.91 dB) and CER (45.50% → 54.88% → 57.76%).
- **Unseen-speaker structure**: PCA of frame-level embeddings from three speakers excluded from training (100 utterances each) forms largely distinct speaker groups, and unsupervised $K$-means ($K=3$) broadly recovers them with boundary overlap — see Figure 4 on the [[sources/liu-2026-focusme#Speaker representation analysis|source page]].

## Related Concepts

- [[concepts/focusme|FocusMe]] — the full system
- [[concepts/cross-attention-feature-fusion|Cross-Attention Feature Fusion (CAFF)]] — the acoustic-fusion branch
- [[concepts/speaker-embedding|Speaker Embedding]]
- [[concepts/ecapa-tdnn|ECAPA-TDNN]]
- [[concepts/target-speaker-extraction|Target Speaker Extraction]]
- [[concepts/bone-conduction|Bone Conduction]]
- [[concepts/mbenet|MBENet]] — BC-as-cue TSE without explicit speaker supervision

## Related Sources

- [[sources/liu-2026-focusme|Liu, Liu, Zou, Zeng, Li & Shi 2026: FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios]]
- [[sources/zhang-2025-mbenet|Zhang, Feng, Liu, Zhang & Li 2025: MBENet — Bone-Conduction and Air-Conduction Fusion Network for Target Speaker Extraction]]
