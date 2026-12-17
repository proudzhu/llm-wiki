---
type: concept
created: 2026-12-17
updated: 2026-12-17
sources:
  - raw/papers/zhuang-2025-low-delay-polyphase/full-text.md
tags:
  - active-noise-control
  - polyphase-filtering
  - multirate-signal-processing
  - minimum-phase-filter
  - computational-efficiency
  - low-latency
---

# Low-Delay Polyphase ANC

**Low-delay polyphase ANC** is a fixed-controller realization introduced by [[sources/zhuang-2025-low-delay-polyphase|Zhuang and Liu (2025)]]. It factors a high-sampling-rate ANC filter into two causal low-pass subfilters whose polyphase components run at a reduced internal sampling rate. The two factors also serve as decimation and reconstruction filters, eliminating the *additional* digital filter pair used by conventional multirate implementations.

## Architecture

![[raw/papers/zhuang-2025-low-delay-polyphase/figures/23223ad8926fd99d255fae63c88a3ce7a00c12e93065fa7a23c53a8ec62aac81.jpg|Cascaded control subfilters and their reduced-rate polyphase implementation]]
*Figure 3 from Zhuang and Liu (2025): replacing separate low-pass filters and controller with the factored controller $A(z)B(z)$, then applying the noble identities.*

```mermaid
flowchart LR
    X["Reference x(n) at fH"] --> D["Downsample and phase-select by M"]
    D --> A["A0 through A(M-1)<br/>all at fL"]
    A --> U["Intermediate low-rate signal"]
    U --> P["Phase-select in reverse order"]
    P --> B["B(M-1) through B0<br/>all at fL"]
    B --> I["Interleave and upsample by M"]
    I --> Y["Control output y(n) at fH"]
```

| Component | Role | Implementation requirement |
|:--|:--|:--|
| Original $W(z)$ | High-rate ANC controller | Designed with at least $2K$ dB stopband attenuation above the desired control band |
| $A(z)$ | First control factor and decimation filter | Causal, minimum-phase low-pass response; approximately $K$ dB stopband attenuation |
| $B(z)$ | Complementary control factor and reconstruction filter | Causal fit to $W(z)/A(z)$; approximately $K$ dB stopband attenuation |
| $A_m(z)$, $B_m(z)$ | Polyphase subfilters | Operate at $f_L=f_H/M$; lengths padded so $L_a/M$ and $L_b/M$ are integers |
| External ADC/DAC filters | Analog-band limiting and signal reconstruction | Still required; the method removes only additional *digital* multirate filters |

## Key Formulations

For a decimation factor $M$, an FIR factor $A(z)$ of length $L_a=MP_a$ is represented by

$$A(z)=\sum_{m=0}^{M-1}z^{-m}A_m(z^M),\qquad A_m(z)=\sum_{n=0}^{P_a-1}a_{nM+m}z^{-n},$$

with the analogous expression for $B(z)$. The factored controller approximates the original response within the desired control band:

$$W(e^{j2\pi f})\simeq A(e^{j2\pi f})B(e^{j2\pi f}),\qquad f<f_L/2.$$

The minimum-phase choice of $A(z)$ is essential: its inverse is causal and stable, making $W(z)/A(z)$ a causal stable target for fitting $B(z)$. If $A(z)$ has stopband ripple $\delta_s$ and the original controller has $2K$ dB attenuation, then

$$20\log_{10}|B(e^{j2\pi f})|\lesssim-K+\delta_s,\qquad f>f_L/2.$$

Both factors therefore suppress frequencies above the low-rate Nyquist frequency sufficiently to perform the multirate filtering roles.

## Computation and Delay

Let $T$ be the desired impulse-response duration, $f_L$ the base rate, and $f_H=Mf_L$ the input/output rate. If the combined duration of $A(z)$ and $B(z)$ is $\alpha T$, then

$$C_{\mathrm{direct}}=M^2Tf_L^2,\qquad C_{\mathrm{polyphase}}=\alpha MTf_L^2.$$

Thus, direct high-rate filtering scales as $\mathcal{O}(M^2)$, whereas the polyphase realization scales as $\mathcal{O}(M)$. In the reported experiment ($M=5$), orders 40 and 300 give $\alpha=340/300\simeq1.13$, reducing 300 multiplications per 50 µs interval to 68 and preserving essentially the same measured noise-reduction curve.

“Low delay” requires two qualifications:

1. No **additional** digital anti-aliasing/reconstruction stage is inserted relative to the direct high-rate controller; the causal factors themselves still have frequency-dependent group delay.
2. Input/output converters and their analog filters remain. The experimental high-rate electronic delay is below 0.06 ms versus above 2 ms for the low-rate controller, not zero.

This addresses the electronic component of the [[concepts/causality|ANC causality budget]] and complements other [[concepts/audio-latency|audio-latency]] reductions. Unlike [[concepts/subband-anc|subband ANC]], it need not adapt independent frequency-band controllers or insert a conventional analysis/synthesis bank. Unlike [[concepts/frequency-domain-anc|frequency-domain ANC]], it does not rely on FFT block buffering.

## Limitations

- The controller is designed and factored offline; the demonstrated implementation is fixed-coefficient. Online adaptation of $B(z)$ is a proposed extension, not a validated result.
- The factors must satisfy stopband and causality requirements jointly. Approximation error depends on $A(z)$'s stopband ripple and the causal fit/order of $B(z)$.
- Complexity measurements count multiplications only. Memory, filter-state storage, finite-precision behavior, and measured processor time remain open.
- Experimental evidence covers one single-channel rig and $M=5$; the claimed channel-wise multichannel extension is analytical.

## Related Concepts

- [[concepts/active-noise-control|Active Noise Control]]
- [[concepts/causality|Causality in ANC]]
- [[concepts/audio-latency|Audio Latency]]
- [[concepts/subband-anc|Subband ANC]]
- [[concepts/frequency-domain-anc|Frequency-Domain ANC]]
- [[concepts/selective-fixed-filter-anc|Selective Fixed-Filter ANC]] — each precomputed library filter can use this realization

## Related Sources

- [[sources/zhuang-2025-low-delay-polyphase|Zhuang & Liu 2025: Low-Delay Polyphase Implementation for ANC]]

## Related Synthesis

- [[synthesis/computational-efficiency-evolution|Computational Efficiency in ANC]]
