---
type: source
created: 2026-12-17
updated: 2026-12-17
sources:
  - raw/papers/zhuang-2025-low-delay-polyphase/full-text.md
  - https://doi.org/10.1016/j.apacoust.2024.110232
  - zotero://select/items/0_VEVZIF52
tags:
  - active-noise-control
  - polyphase-filtering
  - multirate-signal-processing
  - minimum-phase-filter
  - low-latency
  - computational-complexity
  - efficiency
---

# Zhuang & Liu 2025: Low-Delay Polyphase Implementation for ANC

**Authors**: [[entities/yongjie-zhuang|Yongjie Zhuang]], [[entities/yangfan-liu|Yangfan Liu]] (corresponding)
**Affiliation**: Purdue University, West Lafayette, Indiana, USA; Stony Brook University, Stony Brook, New York, USA
**Venue**: *Applied Acoustics*, vol. 227, article 110232, January 2025
**Type**: Journal article
**DOI**: [10.1016/j.apacoust.2024.110232](https://doi.org/10.1016/j.apacoust.2024.110232)
**Zotero**: [VEVZIF52](zotero://select/items/0_VEVZIF52)

## Summary

Zhuang and Liu introduce [[concepts/low-delay-polyphase-anc|low-delay polyphase ANC]], a fixed-filter implementation that decomposes a high-sampling-rate controller into two causal, low-pass subfilters and runs their polyphase components at a reduced internal rate. Because the subfilters themselves supply the attenuation needed for decimation and reconstruction, no additional digital anti-aliasing or reconstruction filters are inserted into the real-time signal path. A single-channel experiment reduces real-time multiplications by 77% relative to direct implementation of the full-duration high-rate controller, with no observable difference in noise-reduction performance.

## Problem Formulation

[[concepts/active-noise-control|Active noise control]] uses a controller $W(z)$ to generate a secondary signal that destructively interferes with the disturbance at an error sensor. In broadband feedforward systems, the [[concepts/causality|causality margin]] requires the anti-noise to arrive no later than the primary noise; ADC/DAC processing and analog anti-aliasing/reconstruction filters consume part of this margin through electronic delay.

Raising the input/output sampling rate reduces this electronic delay but makes direct FIR implementation expensive. Let the original rate be $f_L$, the high rate be $f_H=Mf_L$, and the desired impulse-response duration be $T$. Preserving $T$ requires a filter length proportional to $Tf_H$, while $f_H$ outputs must be computed each second. Ignoring the order-versus-length convention, the resulting multiplication rate is

$$C_{\mathrm{high}}=T f_H^2=M^2Tf_L^2.$$

A conventional multirate remedy inserts digital low-pass filters around a controller running at $f_L$. Polyphase decomposition moves those filters to the low-rate side of the downsampling/upsampling operations, but the filters still add signal-path delay. The paper therefore asks whether the *control filter itself* can supply both functions without adding another filtering stage.

## Methodology

### Low-delay polyphase realization

The desired control band is below $f_L/2$. The authors first design $W(z)$ at $f_H$ with strong attenuation above this band, then find two causal filters satisfying

$$W(e^{j2\pi f})\simeq A(e^{j2\pi f})B(e^{j2\pi f}),\qquad f<f_L/2,$$

where both factors attenuate the out-of-band response. Thus, $A(z)$ replaces the usual decimation filter, $B(z)$ replaces the usual reconstruction filter, and their cascade replaces the separately implemented controller.

For a factor of length $L_a$, with $P_a=L_a/M$ an integer after any required zero padding, its polyphase components are

$$A_m(z)=\sum_{n=0}^{P_a-1}a_{nM+m}z^{-n},\qquad m=0,\ldots,M-1,$$

and likewise $B_m(z)$ with $P_b=L_b/M$. The noble identities move decimation ahead of the $A_m$ bank and interpolation after the $B_m$ bank. All filtering then occurs at $f_L$, while input and output remain at $f_H$.

![[raw/papers/zhuang-2025-low-delay-polyphase/figures/23223ad8926fd99d255fae63c88a3ce7a00c12e93065fa7a23c53a8ec62aac81.jpg|Proposed cascaded subfilters and their polyphase realization]]
*Figure 3: The two control subfilters serve as the decimation and reconstruction filters; their polyphase components run at the reduced internal rate.*

If the combined subfilter duration is $\alpha T$, the real-time multiplication rate becomes

$$C_{\mathrm{poly}}=\alpha M Tf_L^2,$$

so cost grows linearly rather than quadratically with $M$. The experiment has $\alpha=340/300\simeq1.13$. Here “no additional delay” means no *extra* decimation/reconstruction stage relative to direct realization of $W(z)$; it does not mean zero group delay or zero filter duration. See the [[concepts/low-delay-polyphase-anc#Architecture|architecture and implementation details]].

### Minimum-phase causal filter decomposition

Directly partitioning the zeros of a high-order $W(z)$ is combinatorial and does not enforce the required stopbands or causality. The proposed construction instead proceeds in three steps:

1. **Constrain the original controller.** For a target stopband attenuation of $K$ dB in each subfilter, design $W(z)$ with at least $2K$ dB attenuation:
   $$20\log_{10}|W(e^{j2\pi f})|<-2K,\qquad f>f_L/2.$$
   The paper uses the authors' convex-conic constrained ANC filter design for this stage.
2. **Design a minimum-phase low-pass factor.** Choose $A(z)$ with cutoff $f_L/2$ and stopband ripple $\delta_s$:
   $$-K-\delta_s<20\log_{10}|A(e^{j2\pi f})|<-K+\delta_s,\qquad f>f_L/2.$$
   Minimum phase makes $1/A(z)$ causal and stable, so the ratio $W(z)/A(z)$ is also causal and stable.
3. **Fit the complementary causal factor.** Approximate $B(z)$ from $W(z)/A(z)$, for example by least-squares frequency-response fitting. Its stopband then satisfies
   $$20\log_{10}|B(e^{j2\pi f})|\approx20\log_{10}\left|\frac{W(e^{j2\pi f})}{A(e^{j2\pi f})}\right|<-K+\delta_s,\qquad f>f_L/2.$$

The implementation uses $K=30$ dB, a 40th-order $A(z)$, and a 300th-order $B(z)$. Their product closely matches the magnitude and phase of the original 300th-order $W(z)$ below 2 kHz.

![[raw/papers/zhuang-2025-low-delay-polyphase/figures/ff18d437a43f71bfc59accefc461309462979624b6d7265acc5e2f4b65d36f84.jpg|Full-band responses of the two causal subfilters]]
*Figure 8a: Both factors provide approximately 30 dB attenuation above the 2 kHz control band.*

![[raw/papers/zhuang-2025-low-delay-polyphase/figures/f94102bfc00d8882cf6411b8cd5e63cd64895cd6e7cb7f1eccad803ef8533bb1.jpg|In-band magnitude response of original and factored controllers]]
![[raw/papers/zhuang-2025-low-delay-polyphase/figures/0d01730d5491f0ab2070dabf7baa05515e82e14f033659e85dfb8d2fa08c9aae.jpg|In-band phase response of original and factored controllers]]
*Figure 8b: In the desired control band, the factored response closely matches the original controller in both magnitude and phase.*

### Complexity comparison

The paper compares four realizations while retaining low electronic delay where possible:

| Implementation | Sampling rate | Impulse-response duration | Reported filter order | Multiplications/s | Scaling in $M$ |
|:--|:--|:--|:--|:--|:--|
| Low-rate direct | $f_L$ | $T$ | $Tf_L$ | $Tf_L^2$ | $\mathcal{O}(1)$ |
| High-rate direct, full duration | $Mf_L$ | $T$ | $MTf_L$ | $M^2Tf_L^2$ | $\mathcal{O}(M^2)$ |
| High-rate direct, shortened filter | $Mf_L$ | $T/M$ | $Tf_L$ | $MTf_L^2$ | $\mathcal{O}(M)$ |
| Proposed polyphase | $Mf_L$ | $\alpha T$ | $\alpha MTf_L$ | $\alpha MTf_L^2$ | $\mathcal{O}(M)$ |

The shortened-filter baseline also scales linearly but sacrifices control-filter duration; the proposed approach preserves the effective duration at the cost of a modest factor $\alpha$.

## Experimental Setup

| Item | Setting |
|:--|:--|
| Rig | Single-channel feedforward ANC with primary and secondary loudspeakers, reference and error microphones |
| Real-time platform | dSPACE MicroLabBox |
| Primary noise | Low-pass-filtered white noise, 9 kHz cutoff |
| Desired control band | Below 2 kHz; $f_L=4$ kHz, $f_H=20$ kHz, $M=5$ |
| Acoustic geometry | Approximately 0.6 m primary/secondary path-length difference; stated maximum electronic delay 1.8 ms for broadband feedforward causality |
| Anti-aliasing/reconstruction emulation | Digital minimum-order Butterworth filters at 20 kHz, 2 kHz cutoff for the low-rate case and 10 kHz for the high-rate cases; 1 dB passband ripple and 30 dB stopband attenuation |
| Full-duration controllers | 15 ms: reported order 60 at 4 kHz and 300 at 20 kHz |
| Shortened high-rate controller | 3 ms, reported order 60 at 20 kHz |
| Proposed decomposition | $A(z)$ order 40 plus $B(z)$ order 300, combined duration 16.95 ms and $\alpha=1.13$ |
| Metric | Error-signal PSD normalized by the average ANC-off error-noise PSD across frequency; results shown graphically over 0–2 kHz |

The high-rate electronic delay, including the emulated anti-aliasing/reconstruction response and one controller sample, is reported as below 0.06 ms; the low-rate delay exceeds 2 ms. The digital emulation provides controlled filter parameters but is not a direct measurement of production analog converter hardware.

## Results

| Implementation | Rate | Duration | Reported order | Multiplications/s | Electronic delay |
|:--|:--|:--|:--|:--|:--|
| Low-rate, full duration | 4 kHz | 15 ms | 60 | 240k | >2 ms |
| High-rate, full duration | 20 kHz | 15 ms | 300 | 6000k | <0.06 ms |
| High-rate, shortened duration | 20 kHz | 3 ms | 60 | 1200k | <0.06 ms |
| **Proposed polyphase** | **20 kHz** | **16.95 ms** | **340 combined** | **1360k** | **<0.06 ms** |

- **Same-duration comparison:** the direct high-rate controller requires 300 multiplications per 50 µs interval; the proposed realization requires $(40+300)/5=68$, or 22.7% of the direct cost—a 77.3% reduction. Figure 9 shows no observable difference between their normalized error PSDs.
- **Similar-compute comparison:** the shortened high-rate controller costs 1.20 million multiplications/s versus 1.36 million for the proposed method, so it is approximately—but not exactly—compute-matched and is actually 11.8% cheaper. Figure 10 shows substantially worse noise reduction for the shortened controller and almost no reduction for the low-rate controller over much of the displayed band.
- **Graphical-only noise reduction:** the paper does not tabulate band-average dB reductions or statistical variability. The normalized-PSD comparisons above therefore remain qualitative rather than inferred from curve heights.

![[raw/papers/zhuang-2025-low-delay-polyphase/figures/e7fad2aa5e30109534a43b2071d1bb8cda00037a6bdf05981b4ee0747e07f644.jpg|Noise reduction at full controller duration]]
*Figure 9: The proposed method closely follows the full-duration high-rate baseline while saving 77% of real-time multiplications.*

![[raw/papers/zhuang-2025-low-delay-polyphase/figures/46ffcdb6031bf4afaa6f659bc72c6b7d83a7bab7d0f134f504cf51084daea986.jpg|Noise reduction for proposed and lower-compute baselines]]
*Figure 10: At comparable multiplication rates, preserving the longer effective controller response gives the proposed method better noise reduction.*

## Key Contributions

1. **A real-time polyphase controller without extra decimation/reconstruction filters:** two causal factors jointly implement the control response and supply out-of-band attenuation, allowing every digital filter to operate after downsampling and before upsampling.
2. **A causal minimum-phase decomposition:** designing $W(z)$ with $2K$ dB stopband attenuation and $A(z)$ as a minimum-phase $K$-dB low-pass factor yields a causal stable ratio $W(z)/A(z)$ from which the complementary factor $B(z)$ is fitted.
3. **Linear rather than quadratic sampling-rate scaling:** preserving the effective filter duration costs $\alpha MTf_L^2$ multiplications/s instead of $M^2Tf_L^2$. At $M=5$, the experiment cuts multiplication cost by 77.3% without observable loss of noise reduction.

## Limitations and Caveats

- Validation is a single-channel, fixed-coefficient experiment. Multichannel extension is claimed to be channel-wise, and adaptation of $B(z)$ using constrained FxLMS is proposed as future work; neither is experimentally demonstrated.
- Only $M=5$ is evaluated. The scaling result is analytical, not a sweep over decimation factors or hardware platforms.
- The reported savings count multiplications, not measured execution time, memory traffic, power, or scheduling overhead. The additional 40 taps in $A(z)$ make the proposed method slightly more expensive than the shortened-filter baseline.
- The factored response is approximate and depends on the original stopband constraint, $A(z)$'s ripple, and the order/fit of $B(z)$. No decomposition-error or finite-precision sensitivity study is reported.
- Noise-reduction results are graphical and come from one rig; no band-average metrics or repeated-trial statistics are supplied.
- The conclusion's future-work paragraph calls $A(z)$ a “maximum-phase” filter. That conflicts with the minimum-phase construction in Section 2.3 and the causal-stable inverse argument; the method description here uses **minimum phase**, as does the preceding conclusion paragraph and the original PDF.

## Related Concepts

- [[concepts/low-delay-polyphase-anc|Low-Delay Polyphase ANC]]
- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/audio-latency|Audio Latency]]
- [[concepts/causality|Causality in ANC]]
- [[concepts/subband-anc|Subband ANC]] — conventional multirate adaptation contrasted with this fixed-filter realization
- [[concepts/frequency-domain-anc|Frequency-Domain ANC]] — block-convolution alternative with a different latency mechanism
- [[concepts/selective-fixed-filter-anc|Selective Fixed-Filter ANC]] — compatible deployment setting for precomputed controllers

## Related Synthesis

- [[synthesis/computational-efficiency-evolution|Computational Efficiency in ANC]] — high-rate I/O with reduced-rate filtering as a distinct efficiency axis
