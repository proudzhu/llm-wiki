Boxiang Wang    Zhengding Luo    Dongyuan Shi    Junwei Ji    and Woon-Seng Gan

###### Abstract

Active noise control (ANC) hearables, such as headphones and earphones, operate under diverse acoustic conditions where noise spectra vary and acoustic paths are influenced by source direction, wearing conditions, and individual ear anatomy. Adaptive ANC can track these variations but requires iterative convergence. Existing learning-based fixed-filter methods rely solely on reference signals, limiting their awareness of acoustic path changes, and are constrained to predefined filter libraries or bases. To address these limitations, this paper proposes Perturbation-Informed Control Filter Generation (PI-CFG). PI-CFG applies a pre-designed control filter and its perturbed version to capture acoustic path information from the reference and error signals while maintaining noise reduction. A deep neural network (DNN) then directly generates a control filter tailored to the current acoustic condition without explicit path modeling. Experiments with measured Hearpiece acoustic paths show that PI-CFG outperforms representative ANC baselines under dynamic path and noise changes and generalizes to unseen human subjects and a KEMAR dummy head. Ablations further confirm the benefit of the perturbation.

## I Introduction

Active noise control (ANC) attenuates unwanted sound by driving a secondary source to generate anti-noise that destructively interferes with the disturbance [^1] [^2]. Owing to its compact implementation and effectiveness at low frequencies, ANC has been widely adopted in various applications [^3] [^4], particularly in hearable devices such as headphones [^5] [^6] and earphones [^7] [^8].

Conventional ANC systems often employ adaptive algorithms, such as the filtered-x least mean square (FxLMS) algorithm [^9]. However, iterative adaptation may suffer from slow convergence, limited tracking capability, empirical parameter tuning, and a risk of divergence [^10] [^11] [^12] [^13]. In contrast, fixed-filter ANC eliminates online coefficient adaptation, enabling faster response, lower complexity, and greater stability [^14] [^15]. Nevertheless, the pre-trained control filter is optimized for a specific acoustic condition, resulting in degraded noise reduction performance under different conditions [^16] [^17].

Recently, deep-learning-based ANC methods have been developed to cope with variations in noise spectra. Selective fixed-filter ANC selects a control filter from a pre-trained library [^18] [^19], whereas generative fixed-filter ANC (GFANC) generates a control filter by recombining sub control filters [^20]. Alternatively, deep neural networks (DNNs) have been employed directly as ANC controllers to generate control signals [^21] [^22] [^23]. Furthermore, hybrid deep-learning-adaptive approaches have been explored to improve robustness to noise distribution shifts [^24] [^25] [^26]. In addition to noise spectra, changes in noise source location also alter the required control filter [^27]. Recent methods therefore exploit both spectral and spatial information from multiple reference microphones to obtain an appropriate control filter [^28], including spatial-frequency cued GFANC (SF-GFANC) [^29].

However, beyond noise spectra and source location, hearable ANC must also accommodate acoustic path changes caused by wearing conditions and individual ear anatomy [^30] [^31]. Online secondary path modeling (OSPM) methods can follow such changes, but they often require auxiliary noise [^32] and still rely on iterative adaptation [^33]. Existing learning-based fixed-filter methods rely solely on reference signals, limiting their ability to characterize such path changes. Moreover, filter selection or recombination of sub control filters constrains the resulting control filter to a predefined library or basis. A recent study directly generates control filters from noise, but assumes fixed acoustic paths and therefore requires retraining when the paths change [^34].

To address these limitations, we propose *Perturbation-Informed Control Filter Generation* (PI-CFG) to accommodate acoustic conditions that vary in both the noise spectrum and the acoustic paths of hearable ANC. Since a single reference–error observation cannot uniquely separate the primary and secondary paths, PI-CFG applies a pre-designed control filter and its perturbed version to make them identifiable from the existing reference and error signals without auxiliary noise. A DNN then directly generates a control filter tailored to the current acoustic condition from these perturbed observations, without explicit path modeling or iterative adaptation. The control filter is regenerated only when a condition change is detected. Experiments using measured Hearpiece acoustic paths demonstrate the effectiveness of PI-CFG under dynamic path and noise changes and its generalization to unseen human subjects and a KEMAR dummy head.

## II Problem Formulation

### II-A Optimal Control Filter

We consider a single-channel feedforward ANC system consisting of a reference microphone, a secondary source, and an error microphone. Let $X(\omega)$, $P(\omega)$, $S(\omega)$, and $W(\omega)$ denote the reference signal, primary path, secondary path, and control filter in the frequency domain, respectively. The residual error is

$$
E(\omega)=\left[P(\omega)-S(\omega)W(\omega)\right]X(\omega).
$$

Let $\Phi_{xx}(\omega)$ denote the power spectral density (PSD) of the reference signal and $\Omega_{x}$ the set of frequencies at which $\Phi_{xx}(\omega)>0$. The optimal control filter is expressed as [^35]

$$
W_{\mathrm{opt}}(\omega)=\frac{P(\omega)}{S(\omega)},\qquad\omega\in\Omega_{x}.
$$

Therefore, generating a control filter tailored to a specific acoustic condition requires jointly accounting for its primary path, secondary path, and noise spectrum.

### II-B Path Identifiability via Control Filter Perturbation

While the noise spectrum is available from the reference signal, the acoustic paths are not directly observable during operation. From (1), the reference-to-error transfer function is

$$
H(\omega)=\frac{E(\omega)}{X(\omega)}=P(\omega)-S(\omega)W(\omega).
$$

Although this transfer function contains information about the acoustic paths, it cannot uniquely separate the primary and secondary paths under a single control filter. This ambiguity can be resolved by perturbing the control filter [^36] [^37] [^33]. Let $H_{A}(\omega)$ and $H_{B}(\omega)$ denote the transfer functions under a control filter $W_{A}(\omega)$ and its perturbed version $W_{B}(\omega)$, respectively. Jointly solving the two resulting equations for the primary and secondary paths and substituting into (2) gives

$$
W_{\mathrm{opt}}(\omega)=\frac{H_{A}(\omega)W_{B}(\omega)-H_{B}(\omega)W_{A}(\omega)}{H_{A}(\omega)-H_{B}(\omega)},\;\omega\in\Omega_{x}.
$$

Thus, the control filter perturbation makes the acoustic paths identifiable from reference–error observations and thereby determines the optimal control filter. This analysis motivates PI-CFG, which uses a DNN to learn a direct mapping from these perturbed observations and the noise spectrum to a condition-specific control filter, as detailed in Sec. III.

## III Proposed PI-CFG Method

As illustrated in Fig. 1, PI-CFG monitors the acoustic condition and regenerates the control filter from the perturbed reference–error observations whenever a change is detected.

### III-A Control Filter Perturbation Design

To acquire the perturbed observations in Sec. II-B, PI-CFG implements $W_{A}(\omega)$ and $W_{B}(\omega)$ as causal finite impulse response (FIR) filters with coefficient vectors $\mathbf{w}_{A}$ and $\mathbf{w}_{B}$. In two consecutive stages $q\in\{A,B\}$, each lasting $T_{\mathrm{obs}}$, it applies $\mathbf{w}_{q}$ and records the reference and error signals $x_{q}(n)$ and $e_{q}(n)$. Unlike the five-stage method [^38], which sets the control filter to zero or a single gain and thus temporarily disables noise reduction or even increases the residual level, PI-CFG maintains noise reduction during acquisition. To this end, $\mathbf{w}_{A}$ and $\mathbf{w}_{B}$ are derived from a pre-designed robust control filter $\mathbf{w}_{0}$. The filter $\mathbf{w}_{0}$ is obtained by jointly minimizing the normalized residual energy across $N_{\mathrm{tr}}$ training conditions [^14]:

$$
\mathbf{w}_{0}=\arg\min_{\mathbf{w}}\sum\nolimits_{i=1}^{N_{\rm tr}}\frac{\mathbb{E}\{[d_{i}(n)-s_{i}(n)*\mathbf{w}^{\mathrm{T}}\mathbf{x}(n)]^{2}\}}{\mathbb{E}\{d_{i}^{2}(n)\}},
$$

where $d_{i}(n)$ and $s_{i}(n)$ are the disturbance signal and the secondary path impulse response under the $i$ th condition, $\mathbf{x}(n)$ is the reference signal vector, and $*$ denotes convolution. The expectations are evaluated using $50$ – $2000$ Hz broadband noise, covering the low-frequency range targeted by ANC hearables.

The two filters are then set as

$$
\mathbf{w}_{A}=\mathbf{w}_{0},\qquad\mathbf{w}_{B}=\beta\mathbf{w}_{0},\qquad\beta\neq 1,
$$

where $\beta$ denotes the perturbation factor. Rather than perturbing the deployed filter, PI-CFG perturbs the fixed $\mathbf{w}_{0}$, so that the observations are independent of the previously deployed filter and noise reduction is maintained after a condition change. A scalar scaling is adopted for simplicity, as it preserves the spectral shape of $\mathbf{w}_{0}$ while keeping the denominator of (4) nonzero. The value of $\beta$ balances path identifiability against noise reduction during acquisition: a value closer to one better preserves the noise reduction of $\mathbf{w}_{0}$ but reduces the difference between $H_{A}(\omega)$ and $H_{B}(\omega)$, thereby weakening path identifiability.

### III-B Deep Control Filter Generator

After acquiring the perturbed observations, PI-CFG extracts path-dependent and spectral features from them as inputs to the deep control filter generator, following the analysis in Sec. II. After joint peak normalization, $x_{q}(n)$ and $e_{q}(n)$ are analyzed by a $512$ -point short-time Fourier transform (STFT) with a $128$ -sample hop. This yields $X_{q}[k,m]$ and $E_{q}[k,m]$ over $N_{\mathrm{frm}}$ frames, where $k$ and $m$ index the frequency bins and frames, respectively. The transfer function in (3) is then estimated as

$$
\widehat{H}_{q}[k]=\frac{\sum\nolimits_{m}E_{q}[k,m]X_{q}^{*}[k,m]}{\sum\nolimits_{m}|X_{q}[k,m]|^{2}},\qquad q\in\{A,B\}.
$$
![[raw/papers/wang-2026-perturbation-informed-anc/figures/fig1.png|Refer to caption]]

Fig. 1: Block diagram of PI-CFG. The real-time controller applies the control filter at the sampling rate, while the co-processor monitors the acoustic condition at the frame rate. At start-up or upon a detected change, the filter switch sequentially loads 𝐰 A \\mathbf{w}\_{A} and B \\mathbf{w}\_{B} in stages to acquire the perturbed observations. The deep control filter generator then maps these observations to a condition-specific control filter ^ \\widehat{\\mathbf{w}} for subsequent noise control.

The PSD of the reference signal is estimated as

$$
\widehat{\Phi}_{xx,q}[k]=\frac{1}{N_{\rm frm}}\sum\nolimits_{m}|X_{q}[k,m]|^{2},\qquad q\in\{A,B\}.
$$

These estimates form the path-dependent feature $\mathbf{Z}_{p}=[\operatorname{Re}\{\widehat{H}_{A}\},\operatorname{Im}\{\widehat{H}_{A}\},\operatorname{Re}\{\widehat{H}_{B}\},\operatorname{Im}\{\widehat{H}_{B}\}]\in\mathbb{R}^{4\times 257}$ and the spectral feature $\mathbf{Z}_{f}=[\widehat{\Phi}_{xx,A},\widehat{\Phi}_{xx,B}]\in\mathbb{R}^{2\times 257}$. The real and imaginary parts of $\widehat{H}_{A}$ and $\widehat{H}_{B}$ are both used, as the control filter in (4) depends on their magnitude and phase. Moreover, since $\mathbf{w}_{A}$ and $\mathbf{w}_{B}$ are fixed, they are not provided as inputs, and their role in (4) is learned implicitly during training.

![[raw/papers/wang-2026-perturbation-informed-anc/figures/fig2.png|Refer to caption]]

Fig. 2: Architecture of the deep control filter generator, which maps the perturbed observations to a 512 -tap causal FIR control filter.

As shown in Fig. 2, $\mathbf{Z}_{p}$ and $\mathbf{Z}_{f}$ are processed by an acoustic path encoder $\mathcal{E}_{p}$, consisting of a Conv1D layer followed by batch normalization (BN) and a sigmoid linear unit (SiLU) activation, and a frequency encoder $\mathcal{E}_{f}$, consisting of three such layers. This produces the path embedding $\mathbf{F}_{p}=\mathcal{E}_{p}(\mathbf{Z}_{p})$ and the frequency embedding $\mathbf{F}_{f}=\mathcal{E}_{f}(\mathbf{Z}_{f})$. The two embeddings are concatenated and passed to a control filter decoder $\mathcal{D}$, which fuses them with a $1\times 1$ convolution and then applies six residual blocks with dilations $1,2,4,8,16,$ and $32$. An output head predicts the real and imaginary parts of the one-sided filter spectrum, which is extended by conjugate symmetry and converted by the inverse fast Fourier transform (IFFT) into the $512$ -tap causal FIR control filter

$$
\widehat{\mathbf{w}}=\operatorname{IFFT}\left\{\mathcal{D}([\mathbf{F}_{p},\mathbf{F}_{f}])\right\}.
$$

The proposed network has low complexity, with only $0.33$ M parameters and $83.62$ M multiply-accumulate operations (MACs) per filter generation.

The network is trained in an unsupervised manner without target control filter coefficients. For each training sample, the generated filter is applied to a separate segment under the same acoustic condition, and the network minimizes the logarithm of the normalized residual energy over a $0.5$ -s interval $\mathcal{I}_{\rm tr}$:

$$
\mathcal{L}=\log\frac{\sum\nolimits_{n\in\mathcal{I}_{\rm tr}}e^{2}(n)}{\sum\nolimits_{n\in\mathcal{I}_{\rm tr}}d^{2}(n)}.
$$

### III-C Event-Triggered Control Filter Regeneration

To avoid unnecessarily disturbing noise reduction, PI-CFG regenerates the control filter only upon acoustic condition changes, which are detected by monitoring noise reduction degradation and noise spectral change. Motivated by the divergence detection in [^39], the noise reduction degradation is measured by

$$
\eta_{E}[m]=10\log_{10}\frac{\sigma_{e}^{2}[m]}{\sigma_{x}^{2}[m]}-10\log_{10}\frac{\sigma_{e,0}^{2}}{\sigma_{x,0}^{2}},
$$

where $\sigma_{e}^{2}[m]$ and $\sigma_{x}^{2}[m]$ are the powers of the error and reference signals in frame $m$, and $\sigma_{e,0}^{2}$ and $\sigma_{x,0}^{2}$ are their nominal values after the latest control filter deployment. Motivated by the spectral-flux detection in [^40], the noise spectral change is measured by

$$
\eta_{X}[m]=\frac{1}{2}\sum\nolimits_{k}\left|\widetilde{X}[k,m]-\widetilde{X}_{0}[k]\right|\in[0,1],
$$

where $\widetilde{X}[k,m]$ is the $L_{1}$ -normalized reference magnitude spectrum in frame $m$, and $\widetilde{X}_{0}[k]$ is its nominal value. The control filter is generated at start-up and regenerated whenever $\eta_{E}[m]>\tau_{E}$ or $\eta_{X}[m]>\tau_{X}$ persists for $T_{\rm p}$.

Table I summarizes PI-CFG’s online operation.

TABLE I: Pseudocode of the proposed PI-CFG method.

Initialization: Set $\mathbf{w}_{A}=\mathbf{w}_{0}$ and $\mathbf{w}_{B}=\beta\mathbf{w}_{0}$. Input: Reference signal $x(n)$ and error signal $e(n)$. While PI-CFG is on: # Delayless noise control in the real-time controller: $y(n)\leftarrow\mathbf{w}^{\mathrm{T}}\mathbf{x}(n)$ $\triangleright$ Control signal. # Event-triggered control filter regeneration in the co-processor: Evaluate $\eta_{E}[m]$ and $\eta_{X}[m]$ by (11) and (12). $\triangleright$ Condition-change detector. if start-up or an acoustic condition change is detected then Apply $\mathbf{w}_{A}$ and collect $(x_{A},e_{A})$ for $T_{\rm obs}$. $\triangleright$ ① Stage $A$. Apply $\mathbf{w}_{B}$ and collect $(x_{B},e_{B})$ for $T_{\rm obs}$. $\triangleright$ ② Stage $B$. Compute $\widehat{H}_{A}$, $\widehat{H}_{B}$, $\widehat{\Phi}_{xx,A}$, and $\widehat{\Phi}_{xx,B}$ by (7) and (8). $\triangleright$ Data preprocessing. $\widehat{\mathbf{w}}\leftarrow\mathrm{DNN}(\widehat{H}_{A},\widehat{H}_{B},\widehat{\Phi}_{xx,A},\widehat{\Phi}_{xx,B})$ $\triangleright$ Generate control filter. $\mathbf{w}\leftarrow\widehat{\mathbf{w}}$ $\triangleright$ ③ Deploy for subsequent noise control. Record $\sigma_{e,0}^{2}$, $\sigma_{x,0}^{2}$, and $\widetilde{X}_{0}$ for monitoring. end if

## IV Numerical Simulations

Experiments use measured acoustic paths from the Hearpiece database [^31]. The single-channel configuration uses the ipsilateral Concha microphone as reference, the Outer Driver as secondary source, and the In-Ear microphone as error sensor. The human subjects are split $17/4/4$ for training, validation, and testing, corresponding to $14{,}616/3{,}480/3{,}480$ acoustic conditions, each defined by a combination of subject, ear, fitting, and source direction. The $870$ KEMAR conditions are reserved for evaluating generalization under a human-to-KEMAR domain shift. The training noise set contains equal proportions of synthesized bandlimited white noise and real recordings from UrbanSound8K [^41]. For evaluation, additional unseen real recordings from ESC-50 [^42] are included.

TABLE II: Implementation, Training, and Baseline Settings.

<table><tbody><tr><th>Item</th><td>Setting</td></tr><tr><th colspan="2">Implementation</th></tr><tr><th>Sampling frequency</th><td><math><semantics><mn>8</mn> <annotation>8</annotation></semantics></math> kHz</td></tr><tr><th>Primary / secondary path</th><td><math><semantics><mn>512</mn> <annotation>512</annotation></semantics></math> / <math><semantics><mn>256</mn> <annotation>256</annotation></semantics></math> taps</td></tr><tr><th>Perturbed observation</th><td><math><semantics><mrow><mi>β</mi> <mo>=</mo> <mn>0.875</mn></mrow> <annotation>\beta=0.875</annotation></semantics></math>, <math><semantics><mrow><msub><mi>T</mi> <mi>obs</mi></msub> <mo>=</mo> <mn>250</mn></mrow> <annotation>T_{\rm obs}=250</annotation></semantics></math> ms</td></tr><tr><th>Detection</th><td><math><semantics><mrow><msub><mi>τ</mi> <mi>E</mi></msub> <mo>=</mo> <mn>6</mn></mrow> <annotation>\tau_{E}=6</annotation></semantics></math> dB, <math><semantics><mrow><msub><mi>τ</mi> <mi>X</mi></msub> <mo>=</mo> <mn>0.5</mn></mrow> <annotation>\tau_{X}=0.5</annotation></semantics></math>, <math><semantics><mrow><msub><mi>T</mi> <mi>p</mi></msub> <mo>=</mo> <mn>128</mn></mrow> <annotation>T_{\rm p}=128</annotation></semantics></math> ms</td></tr><tr><th colspan="2">Training</th></tr><tr><th>Sensor SNR</th><td>Uniformly sampled in <math><semantics><mrow><mo>[</mo><mn>20</mn><mo>,</mo><mn>40</mn><mo>]</mo></mrow> <annotation>[20,40]</annotation></semantics></math> dB</td></tr><tr><th>Optimizer</th><td>AdamW <sup><a href="#fn:43">43</a></sup></td></tr><tr><th>Learning rate / schedule</th><td><math><semantics><mrow><mn>2</mn> <mo>×</mo> <msup><mn>10</mn> <mrow><mo>−</mo> <mn>4</mn></mrow></msup></mrow> <annotation>2\times 10^{-4}</annotation></semantics></math> / cosine decay</td></tr><tr><th>Weight decay</th><td><math><semantics><mrow><mn>5</mn> <mo>×</mo> <msup><mn>10</mn> <mrow><mo>−</mo> <mn>4</mn></mrow></msup></mrow> <annotation>5\times 10^{-4}</annotation></semantics></math></td></tr><tr><th>Batch size / training steps</th><td><math><semantics><mn>32</mn> <annotation>32</annotation></semantics></math> / <math><semantics><mn>146,160</mn> <annotation>146{,}160</annotation></semantics></math></td></tr><tr><th colspan="2">Baselines</th></tr><tr><th>FxLMS</th><td>Step size <math><semantics><mn>0.001</mn> <annotation>0.001</annotation></semantics></math></td></tr><tr><th>Hu’s OSPM</th><td>FxLMS step size <math><semantics><mn>0.001</mn> <annotation>0.001</annotation></semantics></math>, RLS forgetting factor <math><semantics><mn>0.9999</mn> <annotation>0.9999</annotation></semantics></math></td></tr><tr><th>GFANC</th><td><math><semantics><mn>16</mn> <annotation>16</annotation></semantics></math> sub control filters decomposed from <math><semantics><msub><mi>𝐰</mi> <mn>0</mn></msub> <annotation>\mathbf{w}_{0}</annotation></semantics></math></td></tr><tr><th>SF-GFANC</th><td><math><semantics><mn>87</mn> <annotation>87</annotation></semantics></math> direction-specific filters, each with <math><semantics><mn>16</mn> <annotation>16</annotation></semantics></math> sub control filters</td></tr><tr><th>Hybrid GFANC-FxNLMS</th><td>GFANC initialization followed by FxNLMS, step size <math><semantics><mn>0.04</mn> <annotation>0.04</annotation></semantics></math></td></tr></tbody></table>

We compare PI-CFG with FxLMS [^9], Hu’s OSPM [^33], GFANC [^20], SF-GFANC [^29], and Hybrid GFANC-FxNLMS [^24]. In addition, a causal Wiener solution computed offline with the true paths is included as an idealized reference. Experimental settings are summarized in Table II, with baseline step sizes chosen as the largest values that remain stable and $\beta$ selected by a grid search on the validation set. During testing, the sensor signal-to-noise ratio (SNR) is set to $30$ dB. Performance is evaluated by the noise reduction (NR):

$$
\mathrm{NR}=10\log_{10}\frac{\sum\nolimits_{n\in\mathcal{I}_{\rm eval}}d^{2}(n)}{\sum\nolimits_{n\in\mathcal{I}_{\rm eval}}e^{2}(n)},
$$

where $\mathcal{I}_{\rm eval}$ denotes the evaluation interval.

### IV-A Dynamic Acoustic Path Changes

In the dynamic acoustic path change experiment, the unseen acoustic path is changed every $10$ s under fixed $50$ – $2000$ Hz broadband noise, with the fitting, source direction, and subject changed successively. FxLMS and Hybrid GFANC-FxNLMS use the secondary path model of the initial condition throughout, whereas Hu’s OSPM updates it online. As shown in Fig. 3, PI-CFG reaches around $27$ dB NR within $1$ s after start-up and each path change, approaching the Wiener solution. Even during the perturbed acquisition, $\mathbf{w}_{A}$ and $\mathbf{w}_{B}$ provide around $10$ dB of attenuation. In contrast, the adaptive baselines converge much more slowly. GFANC is constrained by its predefined sub control filters and thus cannot track path changes, while SF-GFANC additionally adapts to source direction but remains mismatched to the current subject and fitting.

![[raw/papers/wang-2026-perturbation-informed-anc/figures/fig3.png|Refer to caption]]

Fig. 3: Noise reduction performance under unseen acoustic path changes occurring every 10 s with fixed 50 – 2000 Hz broadband noise.

### IV-B Dynamic Noise Changes

In the dynamic noise change experiment, the noise is changed every $10$ s under a fixed unseen acoustic path. Hence, the secondary path models of the adaptive baselines remain matched, and Hu’s OSPM and SF-GFANC are omitted. As shown in Fig. 4, PI-CFG regenerates its control filter within $1$ s of each noise change, achieving an NR close to the Wiener solution of approximately $27$ dB. Even with matched secondary path models, FxLMS and Hybrid GFANC-FxNLMS respond slowly after each change because of their iterative adaptation. GFANC adapts to each noise by recombining predefined sub control filters but yields low NR, as these filters would need to be retrained for the unseen path.

![[raw/papers/wang-2026-perturbation-informed-anc/figures/fig4.png|Refer to caption]]

Fig. 4: Noise reduction performance under noise changes occurring every 10 s with a fixed unseen acoustic path.

### IV-C Generalization and Ablation Study

This subsection examines the generalization of PI-CFG and presents an ablation study. Generalization is evaluated on six noise types using the unseen acoustic paths of the four human subjects and the KEMAR dummy head, the latter introducing a human-to-KEMAR domain shift. Table III reports the steady-state NR over the $2$ s after the generated control filter is loaded. PI-CFG achieves average NRs of $25.97$ dB and $23.73$ dB for the human subjects and KEMAR, respectively.

TABLE III: Steady-State NR (dB) Averaged over Acoustic Conditions.

<table><tbody><tr><th>Method</th><td>0.4–0.6 kHz</td><td>0.9–1.3 kHz</td><td>1.1–1.5 kHz</td><td>Engine idling</td><td>Drilling</td><td>Vacuum cleaner</td><td>Avg.</td></tr><tr><th colspan="8">Human (unseen subjects)</th></tr><tr><th>Analytical solution</th><td>26.59</td><td>23.07</td><td>22.94</td><td>20.46</td><td>18.24</td><td>20.74</td><td>22.01</td></tr><tr><th>PI-CFG (ref. only)</th><td>10.62</td><td>11.36</td><td>10.33</td><td>10.90</td><td>10.41</td><td>10.61</td><td>10.71</td></tr><tr><th>PI-CFG (<math><semantics><mrow><msub><mi>𝐰</mi> <mi>B</mi></msub> <mo>=</mo> <msub><mi>𝐰</mi> <mi>A</mi></msub></mrow> <annotation>\mathbf{w}_{B}{=}\mathbf{w}_{A}</annotation></semantics></math>)</th><td>22.90</td><td>23.72</td><td>23.68</td><td>24.40</td><td>23.56</td><td>24.45</td><td>23.79</td></tr><tr><th>PI-CFG</th><td>26.73</td><td>26.10</td><td>26.19</td><td>25.87</td><td>24.84</td><td>26.07</td><td>25.97</td></tr><tr><th colspan="8">KEMAR (human-to-KEMAR domain shift)</th></tr><tr><th>Analytical solution</th><td>22.45</td><td>22.65</td><td>23.22</td><td>17.89</td><td>15.91</td><td>18.73</td><td>20.14</td></tr><tr><th>PI-CFG (ref. only)</th><td>2.92</td><td>6.98</td><td>8.02</td><td>4.90</td><td>5.35</td><td>4.17</td><td>5.39</td></tr><tr><th>PI-CFG (<math><semantics><mrow><msub><mi>𝐰</mi> <mi>B</mi></msub> <mo>=</mo> <msub><mi>𝐰</mi> <mi>A</mi></msub></mrow> <annotation>\mathbf{w}_{B}{=}\mathbf{w}_{A}</annotation></semantics></math>)</th><td>18.22</td><td>18.57</td><td>21.47</td><td>17.81</td><td>18.08</td><td>18.00</td><td>18.69</td></tr><tr><th>PI-CFG</th><td>24.63</td><td>24.66</td><td>25.61</td><td>22.57</td><td>22.02</td><td>22.86</td><td>23.73</td></tr></tbody></table>

For ablation, the variants of the learned generator are trained from scratch under the same setup. First, removing the path-dependent features reduces the average NR by $15.26$ dB and $18.34$ dB for the human subjects and KEMAR, respectively, confirming that the reference spectrum alone cannot characterize varying acoustic paths. Second, applying $\mathbf{w}_{A}$ in both stages reduces the average NR by $2.18$ dB and $5.04$ dB. Without perturbation, the network must resolve the path ambiguity using priors learned from human subjects, which generalize poorly to KEMAR. Finally, replacing the network with the analytical solution, which computes a causal Wiener filter from the paths estimated as in Sec. II-B, reduces the average NR by $3.96$ dB and $3.59$ dB, showing that the learned generator is more robust to estimation errors in finite noisy observations.

## V Conclusion

This paper proposed PI-CFG for hearable ANC under varying noise spectra and acoustic paths. PI-CFG perturbs a robust control filter to obtain acoustic path information from the reference and error signals while maintaining noise reduction. From these perturbed observations, a DNN directly generates a condition-specific control filter that is not limited to a predefined filter library or basis. Experiments using measured Hearpiece acoustic paths demonstrated that PI-CFG rapidly responds to dynamic path and noise variations and achieves effective noise reduction on unseen human subjects and a KEMAR dummy head. Ablations showed that this path information is essential for handling path variations and that the perturbation further improves noise reduction, particularly under the human-to-KEMAR domain shift.

[^1]: S. J. Elliott and P. A. Nelson, “Active noise control,” *IEEE signal processing magazine*, vol. 10, no. 4, pp. 12–35, 1993.

[^2]: S. M. Kuo and D. R. Morgan, “Active noise control: a tutorial review,” *Proceedings of the IEEE*, vol. 87, no. 6, pp. 943–973, 1999.

[^3]: P. N. Samarasinghe, W. Zhang, and T. D. Abhayapala, “Recent advances in active noise control inside automobile cabins: Toward quieter cars,” *IEEE Signal Processing Magazine*, vol. 33, no. 6, pp. 61–73, 2016.

[^4]: Y. Kajikawa, W.-S. Gan, and S. M. Kuo, “Recent advances on active noise control: open issues and innovative applications,” *APSIPA Transactions on Signal and Information Processing*, vol. 1, p. e3, 2012.

[^5]: J. Cheer, V. Patel, and S. Fontana, “The application of a multi-reference control strategy to noise cancelling headphones,” *The Journal of the Acoustical Society of America*, vol. 145, no. 5, pp. 3095–3103, 2019.

[^6]: Y. Iotov, R. Elofsson, S. M. Nørholm, P. J. McCutcheon, and M. G. Christensen, “Speech prediction in anc headphones for improved attenuation: New methods and perceptual study,” *IEEE Transactions on Audio, Speech and Language Processing*, vol. 33, pp. 3594–3608, 2025.

[^7]: T. Xiao, R. Roden, M. Blau, and S. Doclo, “Soft-constrained spatially selective active noise control for open-fitting hearables,” in *2025 IEEE Workshop on Applications of Signal Processing to Audio and Acoustics (WASPAA)*. IEEE, 2025, pp. 1–5.

[^8]: C.-Y. Chang, A. Siswanto, C.-Y. Ho, T.-K. Yeh, Y.-R. Chen, and S. M. Kuo, “Listening in a noisy environment: Integration of active noise control in audio products,” *IEEE Consumer Electronics Magazine*, vol. 5, no. 4, pp. 34–43, 2016.

[^9]: F. Yang, J. Guo, and J. Yang, “Stochastic analysis of the filtered-x lms algorithm for active noise control,” *IEEE/ACM Transactions on Audio, Speech, and Language Processing*, vol. 28, pp. 2252–2266, 2020.

[^10]: H. Zhang, A. Pandey *et al.*, “Low-latency active noise control using attentive recurrent network,” *IEEE/ACM transactions on audio, speech, and language processing*, vol. 31, pp. 1114–1123, 2023.

[^11]: J. Ye, H. Zhao, and Y. Peng, “P-norm based fractional-order robust subband adaptive filtering algorithm for impulsive noise and noisy input,” *IEEE Signal Processing Letters*, vol. 33, pp. 281–285, 2025.

[^12]: Y. He, K. Chen, H. Zou, J. Tao, and X. Qiu, “Neural projection filter generation for multi-reference active noise control,” *IEEE Signal Processing Letters*, 2026.

[^13]: Y. Tang, H. Zhang, and Y. Zhang, “Stability guaranteed active noise control: Algorithms and applications,” *IEEE Transactions on Control Systems Technology*, vol. 31, no. 4, pp. 1720–1732, 2023.

[^14]: J. Fabry, F. König, S. Liebich, and P. Jax, “Acoustic equalization for headphones using a fixed feed-forward filter,” in *ICASSP 2019-2019 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)*. IEEE, 2019, pp. 980–984.

[^15]: X. Shen, D. Shi, W.-S. Gan, and S. Peksi, “Adaptive-gain algorithm on the fixed filters applied for active noise control headphone,” *Mechanical Systems and Signal Processing*, vol. 169, p. 108641, 2022.

[^16]: J. Y. Oh, J. Y. Kim, C. S. Oh, J. H. Doe, and Y. J. Kang, “Head-tracking active road noise control by real-time path adaptation using neural networks,” *Mechanical Systems and Signal Processing*, vol. 250, p. 114106, 2026.

[^17]: T. Li, S. Lian, S. Zhao, J. Lu, and I. S. Burnett, “Distributed active noise control based on an augmented diffusion fxlms algorithm,” *IEEE/ACM Transactions on Audio, Speech, and Language Processing*, vol. 31, pp. 1449–1463, 2023.

[^18]: D. Shi, B. Lam, K. Ooi, X. Shen, and W.-S. Gan, “Selective fixed-filter active noise control based on convolutional neural network,” *Signal Processing*, vol. 190, p. 108317, 2022.

[^19]: B. Wang, D. Shi, Z. Luo, X. Shen, J. Ji, and W.-S. Gan, “Transferable selective virtual sensing active noise control technique based on metric learning,” in *ICASSP 2025 - 2025 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)*, 2025, pp. 1–5.

[^20]: Z. Luo, D. Shi, X. Shen, J. Ji, and W.-S. Gan, “Deep generative fixed-filter active noise control,” in *ICASSP 2023-2023 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)*. IEEE, 2023, pp. 1–5.

[^21]: H. Zhang and D. Wang, “Deep anc: A deep learning approach to active noise control,” *Neural Networks*, vol. 141, pp. 1–10, 2021.

[^22]: Y.-J. Cha, A. Mostafavi, and S. S. Benipal, “Dnoisenet: Deep learning-based feedback active noise control in various noisy environments,” *Engineering Applications of Artificial Intelligence*, vol. 121, p. 105971, 2023.

[^23]: L. Bai, S. Lian, M. Li, Y. He, L. Rao, X. Zeng, R. Sun, K. Chen, and J. Lu, “Wavenet-volterra neural network for active noise control: A fully causal approach,” *Mechanical Systems and Signal Processing*, vol. 241, p. 113486, 2025.

[^24]: Z. Luo, H. Ma, B. Wang, Z. Yang, D. Shi, and W.-S. Gan, “A stabilized hybrid active noise control algorithm of gfanc and fxnlms with online clustering,” in *ICASSP 2026-2026 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)*. IEEE, 2026, pp. 14 912–14 916.

[^25]: A. Aboutiman, K. S. A. Maamoun, H. R. Karimi, and F. Ripamonti, “Hybrid deep learning–based active noise control for encapsulated structures with openings,” *Expert Systems With Applications*, p. 131247, 2026.

[^26]: L. Bai, J. Xue, S. Lian, Y. He, Y. Liang, L. Rao, S. Wang, and J. Lu, “An adaptive deep neural network for active road noise control,” *The Journal of the Acoustical Society of America*, vol. 159, no. 4, pp. 3674–3685, 2026.

[^27]: H. Zhang, J. Zhang, F. Ma, P. N. Samarasinghe, and H. Sun, “A time-domain multi-channel directional active noise control system,” in *2023 31st European Signal Processing Conference (EUSIPCO)*. IEEE, 2023, pp. 376–380.

[^28]: X. Su, D. Shi, B. Wu, L. Ye, and W.-S. Gan, “Co-forecasting of time-varying spatial-frequency map for selective fixed-filter multichannel anc based on dynamic factor graph,” *IEEE Transactions on Audio, Speech and Language Processing*, 2025.

[^29]: B. Wang, H. Li, D. Shi, J. Ji, Z. Yang, Z. Luo, and W.-S. Gan, “Spatial-frequency cued generative fixed-filter active noise control based on deep learning in reverberant environments,” *Signal Processing*, vol. 247, p. 110682, 2026.

[^30]: S. Liebich, J.-G. Richter, J. Fabry, C. Durand, J. Fels, and P. Jax, “Direction-of-arrival dependency of active noise cancellation headphones,” in *Noise Control and Acoustics Division Conference*, vol. 51425. American Society of Mechanical Engineers, 2018, p. V001T08A003.

[^31]: F. Denk and B. Kollmeier, “The hearpiece database of individual transfer functions of an in-the-ear earpiece for hearing device research,” *Acta Acustica*, vol. 5, p. 2, 2021.

[^32]: M. Zhang, H. Lan, and W. Ser, “A robust online secondary path modeling method with auxiliary noise power scheduling strategy and norm constraint manipulation,” *IEEE Transactions on Speech and Audio Processing*, vol. 11, no. 1, pp. 45–53, 2003.

[^33]: M. Hu, J. Wang, J. Xue, and J. Lu, “Inspection of the secondary path modeling in active noise control from the viewpoint of channel identification in stereo acoustic echo cancellation,” *The Journal of the Acoustical Society of America*, vol. 145, no. 5, pp. 3024–3030, 2019.

[^34]: Z. Yang, Z. Luo, Y. Zou, B. Wang, Q. Huang, and W.-S. Gan, “Transformer-based end-to-end control filter generation for active noise control,” *arXiv preprint arXiv:2605.00494*, 2026.

[^35]: D. Shi, W.-S. Gan, B. Lam, and S. Wen, “Feedforward selective fixed-filter active noise control: Algorithm and implementation,” *IEEE/ACM Transactions on Audio, Speech, and Language Processing*, vol. 28, pp. 1479–1492, 2020.

[^36]: S. Li, G. Jin, M. Wu, Y. Chen, and T. Ye, “A simultaneous perturbation stochastic approximation algorithm for broadband noise control,” *The Journal of the Acoustical Society of America*, vol. 153, no. 1, pp. 643–653, 2023.

[^37]: K. Fujii, M. Muneyasu, and Y. Fujita, “Frequency domain simultaneous equations method for active noise control systems,” in *2006 14th European Signal Processing Conference*. IEEE, 2006, pp. 1–5.

[^38]: S. Pradhan and X. Qiu, “A 5-stage active control method with online secondary path modelling using decorrelated control signal,” *Applied Acoustics*, vol. 164, p. 107252, 2020.

[^39]: J. Ji, D. Shi, W.-S. Gan, X. Shen, and Z. Luo, “A computation-efficient online secondary path modeling technique for modified fxlms algorithm,” in *INTER-NOISE and NOISE-CON Congress and Conference Proceedings*, vol. 268, no. 3. Institute of Noise Control Engineering, 2023, pp. 5216–5226.

[^40]: S. Dixon, “Onset detection revisited,” in *Proceedings of the 9th international conference on digital audio effects*, vol. 120, no. 133-137. Citeseer Princeton, NJ, USA, 2006, p. 17.

[^41]: J. Salamon, C. Jacoby, and J. P. Bello, “A dataset and taxonomy for urban sound research,” in *Proceedings of the 22nd ACM international conference on Multimedia*, 2014, pp. 1041–1044.

[^42]: K. J. Piczak, “ESC: Dataset for environmental sound classification,” in *Proceedings of the 23rd ACM International Conference on Multimedia*. ACM, 2015, pp. 1015–1018.

[^43]: I. Loshchilov and F. Hutter, “Decoupled weight decay regularization,” in *International Conference on Learning Representations*, 2019.