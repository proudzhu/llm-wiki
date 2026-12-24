---
theme: '@llm-wiki/slidev-theme'
title: 骨传导语音增强算法演进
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


<div class="wiki-meta">Speech Enhancement · Bone Conduction &amp; TWS Dual-Mic · 2020 — 2027</div>

# 骨传导语音增强算法演进

<div class="wiki-lead">16 个系统，三条路线：骨导 + 气导融合、仅骨导复原、TWS 耳内外双麦融合。每个模型按「架构 / 输入输出 / 损失 / 消融」四维展开，并附关键指标对比。</div>

<div class="wiki-route-board">
<WikiPanel title="① 骨导 + 气导融合 · 12 个系统">

SEANet · DC-CRN + AFF · VibOmni · DenGCAN · ATFA · Sub-band + DF · Hetero-DE · MDFNet · MBENet · DBMIF · FocusMe · BCS-ASR

</WikiPanel>
<WikiPanel title="② 仅骨导复原 · 2">

BSEGAN-SI · Two-Stage

</WikiPanel>
<WikiPanel title="③ TWS 耳内外双麦 · 2">

QuaSE · PAS-SE

</WikiPanel>
</div>

<!--
所有数字来自本 wiki 的 sources 页面与 raw/papers 全文，未做跨论文的数值合并。16 个系统覆盖 2020（SEANet）到 2027（Ding et al. / Hetero-DE）；2026 仍有 DBMIF / FocusMe / QuaSE / PAS-SE。耳内麦克风（in-ear mic）在物理上也是身体传导拾音，因此与骨导传感器放在同一张地图里，但单列为第三章。
-->

---
kicker: Premise
class: dense
---

## 骨导给的是「抗噪但缺带宽」的第二观测

<div class="wiki-lead">气导麦克风拿到全频带但怕噪声；骨导传感器（加速度计 / 耳内麦）几乎不受环境噪声影响，却丢掉 2 kHz 以上的内容。</div>

| 维度 | 气导 AC（麦克风） | 骨导 BC（加速度计 / 耳内麦） |
|---|---|---|
| 带宽 | 全频带 | 低通，2 kHz 以上严重衰减 |
| 抗噪 | 低，−10 dB 下基本不可用 | 高，环境噪声几乎不进传感器 |
| 干扰说话人 | 全部录入 | 只录到佩戴者本人（颅骨振动） |
| 失真 | 近似线性 | 非线性，且随佩戴位置变化（喉 / 头顶 / 髁突 / 耳道） |
| 代价 | — | 音质发闷，需要带宽扩展才能听清 |

<div class="wiki-grid three">
<WikiPanel title="互补，不是替代">

MDFNet 实测：BC-only 的 PESQ 2.37 与 DCCRN 持平，但 CER 高达 88.0%。感知指标容忍带限谱，识别不容忍。

</WikiPanel>
<WikiPanel title="极低 SNR 是主场">

−10 dB 时仅用 BC 复原的 MOS 为 4.43，AC + BC 融合 2.32，AC-only 去噪 1.78。

</WikiPanel>
<WikiPanel title="0 dB 以上融合更优">

非正式 WV-MOS 测试显示，SNR 高于 0 dB 后融合与去噪模型反超 BC-only 复原。

</WikiPanel>
</div>

<!--
骨导的两条传播路径：内耳路径（颅骨直接振动耳蜗）与耳道辐射路径（软组织振动在耳道内辐射出声波）。耳内麦克风在密封耳道内主要拾取第二条路径，因此同样具备抗环境噪声的优势，但会受耳道形变影响（见 QuaSE）。表中「BC-only CER 88.0%」与「−10 dB MOS 4.43」分别来自 MDFNet（ABCS）与 Li et al. 2024（ESMB）。
-->

---
kicker: Three Routes
class: compact
---

## 三条路线：融合、复原、耳内外双麦

<div class="wiki-grid three">
<WikiPanel title="① BC + AC 融合增强">

12 个系统，2020–2027。推理时两路信号都在，输出增强后的气导语音。核心问题从「怎么融合」逐步变成「怎么在低 SNR 下不被 BC 主导」。

</WikiPanel>
<WikiPanel title="② 仅 BC 复原">

2 个系统，2023–2024。推理时没有可用的 AC，把 BC 映射回 AC 的谱或倒谱，再由声码器合成波形。适合只传语音特征的通信场景。

</WikiPanel>
<WikiPanel title="③ TWS 耳内外双麦融合">

2 个系统，2026。耳内麦（原本给 ANC 用）靠身体传导拾取本人语音、隔绝环境噪声；耳外麦提供全频带。硬件零增量。

</WikiPanel>
</div>

| 路线 | 推理时可用信号 | 输出 | 代表系统 |
|---|---|---|---|
| 融合增强 | BC + 含噪 AC | 增强的 AC 语音（或双通道掩码求和） | SEANet、DC-CRN + AFF、VibOmni、DenGCAN、ATFA、Sub-band + DF、Hetero-DE、MDFNet、MBENet、DBMIF、FocusMe、BCS-ASR |
| 仅 BC 复原 | 只有 BC | 复原后的宽带语音 | BSEGAN-SI、Two-Stage |
| 耳内外双麦 | 耳内麦 + 耳外麦 | 增强的耳外（airborne）语音 | QuaSE、PAS-SE |

<!--
「辅助传感器语音增强（AS-SE）」这个术语由 Ohlenbusch et al. 2026 系统化：外侧麦克风 + 辅助身体传导传感器（耳内麦或加速度计）。MBENet 严格说属于目标说话人提取（TSE）而非增强，但它是同一条 BC-AC 融合谱系的延伸，放在第一章。
-->

---
kicker: Timeline
class: dense
---

## 16 个节点，2020 → 2027

<div class="wiki-grid wiki-timeline" style="grid-template-columns: repeat(6, minmax(0, 1fr))">
<WikiPanel title="SEANet · 2020">

首次把耳塞加速度计当条件信号，wave-to-wave UNet，输入端拼接。

</WikiPanel>
<WikiPanel title="DC-CRN + AFF · 2022">

复数域注意力软选择融合 + CycleGAN 半监督。

</WikiPanel>
<WikiPanel title="BSEGAN-SI · 2023">

WORLD 梅尔倒谱域 GAN，仅用 BC 复原。

</WikiPanel>
<WikiPanel title="VibOmni · 2023">

复用耳戴已有 IMU，BCF 数据增强 + 辅助解码器。

</WikiPanel>
<WikiPanel title="DenGCAN · 2024">

iAFF 粗→精融合 + 稠密门控骨干，1.03 M / 0.859 GMACs。

</WikiPanel>
<WikiPanel title="Two-Stage · 2024">

对抗 U-Net 带宽扩展 + DiffWave 声码器，仅用 BC。

</WikiPanel>
<WikiPanel title="ATFA · 2025">

共享卷积预融合 + 时频双轴注意力 + 双通道掩码 + 随机通道失活。

</WikiPanel>
<WikiPanel title="BCS-ASR · 2025">

Google 耳机语音助手：BCS 压到 500 Hz 传输 + VAD 硬旁路。

</WikiPanel>
<WikiPanel title="Sub-band + DF · 2025">

32 个 ERB 增益 + 全带深度滤波，256.4 K / 40.3 MMACs。

</WikiPanel>
<WikiPanel title="MDFNet · 2025">

把融合搬进深度滤波系数本身，且频率不对称。

</WikiPanel>
<WikiPanel title="MBENet · 2025">

首个 BC-AC 融合的目标说话人提取，BC 取代注册语音。

</WikiPanel>
<WikiPanel title="DBMIF · 2026">

把模态主导当一等训练问题，DIAF → CBGI → DBI 再平衡。

</WikiPanel>
<WikiPanel title="QuaSE · 2026">

耳道形变导致耳内质量波动，质量感知加权融合。

</WikiPanel>
<WikiPanel title="PAS-SE · 2026">

耳内麦作辅助传感器 + 注册语音作第三线索。

</WikiPanel>
<WikiPanel title="FocusMe · 2026">

BC 双用途：CAFF 融合 + FSE 逐帧说话人条件，4.30 M / 1.50 GMACs。

</WikiPanel>
<WikiPanel title="Hetero-DE · 2027">

MDCT plog 谱 + 异构双编码器 + 逐层交叉注意力，238.1 K / 35.7 MMACs。

</WikiPanel>
</div>

<!--
年份取首次发表年。VibOmni 是 MobiSys 2023 系统的 2025 扩展版（arXiv 2512.02515），此处记 2023。BCS-ASR 的 ICASSP 2025 论文与 2026 年公开的美国专利 US20260073929A1 是同一系统。
-->

---
kicker: Fusion Spectrum
class: dense
---

## 融合发生在哪里：从输入拼接到训练动力学

<div class="wiki-lead">这条谱系真正的分歧不是「用什么权重」，而是「在网络的哪个位置、用什么算子把两路信号合起来」。</div>

| 阶段 | 代表工作 | 融合位置 / 算子 | 一句话 |
|---|---|---|---|
| 输入端拼接 | SEANet 2020、BCS-ASR 2025 | 波形或 STFT 通道维 | 最朴素，BC 只当条件信号 |
| 注意力软选择 | DC-CRN + AFF 2022 | 编码器输入，M·Y + (1−M)·Y_BC | 局部 + 全局上下文生成模态选择掩码 |
| 逐层交叉注意力 | Hetero-DE（Ding）2027 | 每个编码层：BC 作 Q，AC 作 K/V | 每个分辨率都对齐一次低频与全带信息 |
| 迭代精炼 | DenGCAN 2024、Sub-band + DF 2025 | 编码器输入（两处粒度） | iAFF 粗融合 → 精融合两阶段 |
| 结构化预融合 + 双掩码 | ATFA 2025 | 共享卷积预融合 + 四个并行解码器 | 波束形成式：逐通道滤波后求和 |
| 滤波器系数内融合 | MDFNet 2025 | 深度滤波系数本身 | 每模态一套复系数，频率不对称 |
| 共享权重 band-split | MBENet 2025 | 31 个子带的逐带投影 | 两模态共用同一套投影权重 |
| 训练动力学再平衡 | DBMIF 2026 | DIAF / CBGI / DBI 三级 | 不改位置，改梯度主导关系 |
| 质量感知加权 | QuaSE 2026 | 融合之前 | 按自评质量动态加权耳内特征 |
| 双用途 BC：声学 + 说话人线索 | FocusMe 2026 | CAFF 逐 bin 门控融合 + FSE 逐帧嵌入 | BC 同时当声学观测与显式监督的说话人条件 |

<div class="wiki-note">DBMIF 与 QuaSE 处理的不是「怎么融合」，而是「融合是否真的用上了两路信号」——DBMIF 解决优化期的模态主导，QuaSE 解决运行期的质量波动。FocusMe 把 BC 的用途从声学模态扩展到说话人线索：FSE 输出逐帧嵌入并接受 AAM-Softmax 说话人分类监督。</div>

<!--
Heitkaemper 2025 明确沿用 Wang 2022 的早期拼接融合（STFT 域拼接），只是把骨干换成单层 Conformer，因此归入第一行。QuaSE 属于第三章（耳内外双麦），但它的质量加权算子在谱系上与 DBMIF 的再平衡互补。Hetero-DE 的交叉注意力发生在三个编码层（每层一次），而不是早期 / 中间融合只做一次。
-->

---
layout: default
kicker: "01 / 03 · BC + AC Fusion"
class: chapter
---

# 骨导 + 气导融合

<div class="wiki-lead">12 个系统。共同前提是推理时两路信号都在；分歧在于融合算子、输出形式，以及如何保证低 SNR 下两路信号都被真正用上。</div>

<div class="wiki-grid">
<WikiPanel title="2020—2027">

- 输出形式：波形 / 复谱映射 / 复数比率掩码 / 双通道实掩码 / 深度滤波系数 / MDCT plog 谱
- 骨干：UNet、CRN、DPRNN、DenseNet、sConformer、Conformer、GAN、双编码器 U-Net
- 算力跨度：35.7 MMACs/s 到 2.60 GMACs/s，相差约 73 倍

</WikiPanel>
</div>

<!--
本章展开 12 个系统：SEANet、DC-CRN + AFF、VibOmni、DenGCAN、ATFA、Sub-band + DF、Hetero-DE、MDFNet、MBENet、DBMIF、FocusMe、BCS-ASR。每个系统两页：第一页讲架构与输入输出，第二页讲损失、消融与关键指标。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/tagliasacchi-2020-seanet/figures/12662f6d63e775cf6448acca2b8317b33dafa7120146680b483df125a72e9579.jpg" alt="SEANet 生成器架构（Fig. 2）" ref="1" caption="Tagliasacchi, Li, Misiunas &amp; Roblek, INTERSPEECH 2020 · Fig. 2" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">SEANet</span>wave-to-wave UNet：加速度计只做输入端拼接

- 对称 UNet：编解码各 4 个 block，stride (2, 2, 8, 8)，通道 64 → 512
- 解码 block = 转置卷积 + 3 个残差单元（dilation 1 / 3 / 9）；编码 block 镜像
- 最外层 skip 只传语音通道；weight norm + ELU
- 判别器：多分辨率 MelGAN 式，3 个尺度（原始 / 2× / 4× 下采样）

- <b>输入</b>：16 kHz 麦克风波形 + 加速度计 1 轴（原生 4 kHz 插值到 16 kHz），通道维拼接；20 Hz 高通 + 分位数归一。
- <b>输出</b>：单通道增强波形，全程无 STFT / mel。
- <b>带宽</b>：加速度计需 &gt; 400 Hz 才能做说话人分离；纯降噪在更低带宽仍稳健。

</div>
</div>

<!--
Tagliasacchi, Li, Misiunas & Roblek（Google Research），INTERSPEECH 2020。这是首篇把耳塞骨导加速度计当作噪声免疫条件信号用于语音增强的工作。合成加速度计由自训练的 audio→accel 映射生成，用于 LibriSpeech 实验。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">SEANet</span>对抗 + 特征匹配（λ = 100），去掉加速度计直接崩

$$\mathrm{L}_{G}= \mathrm{L}_{\mathrm{adv}} + \lambda \cdot \mathrm{L}_{\mathrm{rec}} , \quad \lambda= 100 , \quad \mathrm{L}_{\mathrm{rec}}= \frac{1}{K} \sum_{k,l} \frac{\| D_{k}^{(l)}(y) - D_{k}^{(l)}(G) \|_{1}}{T_{k,l}}$$

<div class="wiki-note">判别器用 hinge 损失；<b>L<sub>rec</sub></b> 是判别器内部层特征的 L1 距离（MelGAN 式特征匹配），K = 3 个分辨率尺度。Adam，batch 16，lr 1e-4，β = (0.5, 0.9)，200k 迭代。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（SI-SDRi，dB）">

| 设置 | 混合噪声 | 混合说话人 |
|---|---|---|
| <b>完整模型</b> | <b>8.9</b> | <b>9.6</b> |
| audio-only（去加速度计） | 8.0 | −0.9 |
| 加速度计带宽 1000 → 160 Hz | 8.9 → 8.0 | &lt; 400 Hz 骤降，&lt; 200 Hz 无法分离 |
| 混合增益 +10 → −10 dB | 3.7 → 15.0 | 6.2 → 15.1 |

<div class="wiki-note">audio-only 在重叠说话人场景完全失败（−0.9 dB），因为训练没有用 PIT 损失。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 项目 | 数值 |
|---|---|
| 自建集（25 人，1.25 h） | 噪声 8.9 / 说话人 9.6 dB |
| LibriSpeech + 合成加速度计 | 12.4 dB |
| 基线 iTDCN++（纯音频） | 7.5 / 4.2 dB |
| 基线 Wavesplit（纯音频） | 8.8 dB |
| 参数量 / MACs / RTF | 未报告 |

<div class="wiki-note">只报 SI-SDR，没有 PESQ / STOI 与主观评测。</div>

</WikiPanel>
</div>

<!--
带宽扫描的降采样因子为 {16, 20, 32, 40, 50, 64, 80, 100}，对应加速度计带宽 {1000, 800, 500, 400, 320, 250, 200, 160} Hz。结论是「分离需要带宽、降噪不需要」：噪声抑制在 160 Hz 仍保持 8.0 dB，而说话人分离在 200 Hz 以下彻底失效。局限：数据量仅 1.25 h、单一佩戴位置，加速度计在 300 Hz 以上灵敏度骤降。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/wang-2022-fusing-bc-ac-complex-domain-se/figures/dcac829443fa32355964ee304fe3a59606bb252132b59d67b95febc4512c6d3a.jpg" alt="DC-CRN 架构（Fig. 3）" ref="2" caption="Wang, Zhang &amp; Wang, IEEE/ACM TASLP 2022 · Fig. 3" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">DC-CRN + AFF</span>复数域 DC-CRN + 注意力软选择融合

- 编码器 7 个 DC block，输出通道 16 / 32 / 64 / 128 / 256，解码器镜像；用 pointwise 卷积做 skip 以省内存
- DC block = 5 层：前 4 层 2D conv（各 8 通道）+ BN + PReLU，第 5 层门控卷积，kernel 均为 (1, 4)
- 瓶颈 2 层分组 BLSTM，分 4 个不相交组，层间重排 + layer norm
- AFF：局部上下文（2 层 PWConv + BN + PReLU）与全局上下文（GAP）聚合后 sigmoid 得 M

$$Y_{\mathrm{AFF}}= M \odot Y + ( 1 - M ) \odot Y_{\mathrm{BC}} , \quad Y_{\mathrm{feat}}= \mathrm{Concat}( Y , Y_{\mathrm{BC}} , Y_{\mathrm{AFF}} )$$

- <b>输入</b>：AC 与 BC 复谱，8 kHz，32 ms 窗 50% 重叠，129 维；实虚部拼成 3D 特征图；BC 先过 8 阶 Butterworth 低通 + 均值方差归一。
- <b>输出</b>：复谱映射，直接预测干净谱的实部与虚部，而不是掩码。
- <b>效率</b>：6.43 M / 4.97 GB 显存 → 5.84 M / 4.53 GB（batch 8）。

</div>
</div>

<!--
Wang, Zhang & Wang（OSU / 内蒙古大学），IEEE/ACM TASLP 2022, 30:3134–3143，会议前身发表于 ICASSP 2022。AFF 的关键设计是同时保留单模态特征与跨模态融合特征（两者拼接进编码器），而不是用融合结果替换原特征。因果版本把 BLSTM 换成单向 LSTM，并让注意力只保留局部上下文。
-->

---
kicker: "Loss · Semi-supervised · Ablation"
class: dense
---

## <span class="wiki-model">DC-CRN + AFF</span>RI + 幅度 L1；50% 配对数据即可追平全监督

$$\mathrm{L}_{\text{RI-Mag}}= \frac{1}{TF} \sum ( |\hat{S}_{r} - S_{r}| + |\hat{S}_{i} - S_{i}| ) + \frac{1}{TF} \sum \| |\hat{S} | - |S| \|$$

<div class="wiki-note">半监督（CycleGAN）：<b>L<sub>total</sub> = L<sub>D</sub> + L<sub>G</sub> + α L<sub>cycle</sub> + β L<sub>identity</sub> + γ L<sub>sup</sub></b>，α = 5.0、β = 2.0、γ = 5.0；对抗项用最小二乘（LSGAN），监督项对有配对数据的两侧都用 RI-Mag。</div>

<div class="wiki-grid two">
<WikiPanel title="架构消融（−5 dB，ESMB）">

| 设置 | STOI (%) | PESQ |
|---|---|---|
| <b>完整（AFF）</b> | <b>74.8</b> | <b>3.01</b> |
| DC block → 标准卷积 | 69.5 | 2.72 |
| 去掉门控卷积 | 72.6 | 2.82 |
| pointwise skip → concat skip | 74.1 | 2.94 |
| 注意力融合 → 加法融合 | 68.4 | 2.73 |

<div class="wiki-note">融合策略对比：注意力融合一致优于早期融合与晚期融合；−5 dB 时比晚期融合高 1.0% STOI / 0.08 PESQ，而晚期融合需要两套 DNN。</div>

</WikiPanel>
<WikiPanel title="半监督：配对数据量 → STOI / PESQ">

| 配对数据 | 仅监督 | 半监督 |
|---|---|---|
| 1% | 57.6 / 2.27 | 66.2 / 2.65 |
| 5% | 64.2 / 2.55 | 70.7 / 2.79 |
| 10% | 67.6 / 2.71 | 72.6 / 2.86 |
| 20% | 70.0 / 2.83 | 73.9 / 2.99 |
| <b>50%</b> | <b>73.0 / 2.96</b> | <b>74.8 / 3.02</b> |
| 100% | 74.8 / 3.01 | 74.9 / 3.03 |

<div class="wiki-note">50% 配对数据的半监督结果已与 100% 全监督持平（74.8 / 3.01）。</div>

</WikiPanel>
</div>

<div class="wiki-note">ESMB：128 h、287 人；训练噪声 DNS 20000 文件、SNR ∈ {−5…0} dB；测试噪声 Auditec babble / cafeteria + NOISEX92 factory / engine，SNR ∈ {−5, 0, 5} dB。−5 dB 时比最佳 FCN 融合高 21.1% STOI、0.83 PESQ。</div>

<!--
半监督框架的意义在于解决配对数据稀缺：用非配对的 AC 数据通过循环一致性约束训练。训练细节：监督阶段 Adam lr 6e-4、batch 16、30 epoch、梯度裁剪 5.0；半监督阶段生成器 lr 4e-4、判别器 lr 2e-4、batch 8、120k 迭代，判别器每 5 次迭代更新一次，前 10% 迭代只用监督损失预热。局限：5.84 M 参数仍偏大，没有 MACs / RTF，作者自列「降低复杂度以部署移动端」为未来工作。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">VibOmni</span>复用耳戴已有 IMU：双分支 DPRNN + 辅助解码器

<WikiFigure src="../../raw/papers/he-2025-vibomni/figures/x10.png" alt="VibOmni 系统总览：麦克风与加速度计 STFT、BCF 数据增强、语音重建" ref="3" caption="He, Guo, Hou &amp; Yan, MobiSys 2023 / arXiv 2025 · Fig. 8" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

音频 16 kHz 与振动 1.6 kHz 各自取 STFT 幅度谱（窗长 640 / 64 以对齐时间维）；编码 block = 2D conv + BN + ReLU + max-pool，带残差 shortcut 与空洞卷积；音频分支多 3 层，振动分支末端加 projection 层对齐频率维（相差 10 倍）。DPRNN 做 inter-block（时间）与 intra-block（频率）建模。融合解码器输出频谱掩码乘以含噪音频谱，借噪声相位做 iSTFT；<b>辅助解码器只吃振动特征，预测干净语音的低频分量</b>，用来防止模态塌缩。全因果卷积 + 单向 RNN，可逐帧推理。

</WikiPanel>
<WikiPanel title="输入输出与数据增强">

输入：麦克风 16 kHz 波形 + 三轴加速度（IMU，先做 L2 归一）。输出：16 kHz 增强波形。<br>BCF 增强：5 s 窗切分配对录音 → Welch 法估计 PSD 作为频响 → 建模为频域高斯 f ~ N(μ, σ²) → 随机采样后与 LibriSpeech 频域相乘生成合成振动，与真实加速度谱图的相似度误差仅 4.5%。<br>多模态 SNR 估计器：音频与振动幅度谱拼接 → 5 个卷积层 → 统计池化 → 2×256 全连接 → sigmoid 归一到 [0, 1]（对应 −20 ~ 20 dB），用于持续自监督学习与自适应推理。

</WikiPanel>
</div>

<!--
He, Guo, Hou & Yan（香港中文大学），arXiv 2512.02515，MobiSys 2023 系统的扩展版。核心工程主张是「不增加硬件」：商用耳戴里本来就有的 IMU（加速度计 + 陀螺，用于头部追踪）能以约 1.6 kHz 采样率捕获骨导振动。局限：商用耳戴没有原始加速度 API（Apple 仅 100 Hz），需自研硬件原型；振动回传需 153.6 kbps 且要兼容蓝牙 profile。
-->

---
kicker: "Loss · Ablation"
class: dense
---

## <span class="wiki-model">VibOmni</span>SI-SNR + 0.05 权重的低通辅助损失；BCF 增强是最大贡献项

$$\mathrm{L}= 20 \mathrm{log}_{10} \frac{\| s \|^{2}}{\| s - \hat{s} \|^{2}} + 0.05 \cdot 20 \mathrm{log}_{10} \frac{\| s_{\mathrm{LP}} \|^{2}}{\| s_{\mathrm{LP}} - \hat{s}_{\mathrm{aux}} \|^{2}}$$

<div class="wiki-note">主损失为全频带 SI-SNR；辅助损失的目标是<b>低通后的干净音频</b>，权重 0.05，作用在辅助解码器上。自适应推理时用多深度损失 <b>L = Σ<sub>i</sub> w<sub>i</sub> · SI-SNR(ŝ<sub>i</sub>)</b>，ŝ<sub>i</sub> 为第 i 个 separator 模块后的输出。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（PESQ / SNR / LSD）">

| 设置 | PESQ | SNR | LSD |
|---|---|---|---|
| <b>完整模型</b> | <b>2.6</b> | <b>15.6</b> | <b>3.5</b> |
| 去掉辅助解码器 | 2.5 | 15.1 | 4.4 |
| 去掉 BCF 增强 | 1.9 | 14.0 | 5.0 |
| 去掉高斯近似（σ = 0） | 2.4 | 15.2 | 4.2 |
| 振动采样率 1200 Hz | 2.47 | 14.4 | 4.2 |
| 振动采样率 800 Hz | 2.45 | 14.3 | 4.5 |
| 振动采样率 400 Hz | 2.4 | 14.2 | 4.4 |

<div class="wiki-note">BCF 增强把配对数据需求降低 72 倍以上（正文另一处写约 24 倍：18–180 h 真实配对 vs 3 h + 增强）。</div>

</WikiPanel>
<WikiPanel title="关键指标">

| 项目 | 数值 |
|---|---|
| 低噪 10 dB 场景 PESQ | 2.7 vs FSN 2.21（+21%） |
| 真实场景 WER（22 人 × 7 地点） | 下降 44% |
| 用户研究（35 人） | 整体 WER 21.5%，87% 偏好胜过基线 |
| 6 个月间隔稳定性 | PESQ 2.6 → 2.5 |
| 手机端延迟（5 s 片段） | P30 0.16 s vs FSN 5.0 s（31×） |
| 参数量 / MACs | 未报告 |

<div class="wiki-note">公开集泛化（5 dB 输入 SNR 的 SNR 提升）：VibOmni(TFGridNet) 在 ABCS 10.76 / EMSB 11.46；同骨干的 TFGridNet 为 9.25 / 10.54。</div>

</WikiPanel>
</div>

<!--
辅助解码器的动机：音频分支容易主导训练，振动分支学不到有用表示——辅助任务强迫振动特征本身可解码。持续学习的 SNR 阈值在 7.5 / 12.5 dB 时训练失败，17.5 / 22.5 dB 时比域外模型高约 3 dB。局限：音乐噪声下 SNR 估计有偏差（人声与歌声谱相似）；10 个佩戴位置中有 5 个与基线持平或略低；手机端推理 ADC 功耗约 0.54 mW（耳机功耗 +1.5%）。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">DenGCAN</span>iAFF 粗→精融合 + 稠密门控骨干，把算力压到 1.03 M

<WikiFigure src="../../raw/papers/kuang-2024-lightweight-speech-enhancement-bone-air/figures/3c3d9fc2602eb29dfc919af914cce7d75e5491f1379ceffdb6e19f5348ca7108.jpg" alt="DenGCAN 模型结构（FIG. 2）：iAFF 融合、Encoder、sConformer、Decoder 与参数分布" ref="4" caption="Kuang, Yang &amp; Yang, JASA 2024 · FIG. 2" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

<b>iAFF</b>：粗融合 α' = F<sub>a1</sub>(y<sub>AC</sub> + y<sub>BC</sub>) → 精融合 α = F<sub>a2</sub>(y'<sub>AF</sub>)，两次都是 α ⊗ y<sub>AC</sub> + (1 − α) ⊗ y<sub>BC</sub>；通道注意力模块对帧内 F 个频点求均值得到全局上下文，局部与全局各过 2 层 PWConv + BN + PReLU，聚合后 sigmoid。融合结果与两路原特征拼接成 6 通道入骨干。<br><b>DenGCAN</b>：编解码各 5 个 dense block，瓶颈 2 层分组 sConformer，编解码之间用 AG skip。dense block = 4 个 2D conv（kernel (1,3)、各 8 通道，每层以前面所有层为输入）+ 门控层（kernel (1,4)、stride (1,2)）。

</WikiPanel>
<WikiPanel title="输入输出与复杂度">

输入：BC 与 AC 的 STFT 复谱，16 kHz，20 ms Hanning 窗 50% 重叠，320 点 FFT → 161 维，4 s 片段；复谱视为 2×T×F 实张量。<br>输出：复数比率掩码 m = W<sub>r</sub>·x̃<sub>r</sub> + j·W<sub>i</sub>·x̃<sub>i</sub>，ŝ = m ⊗ y<sub>AC</sub>。<br>参数与算力分布：Encoder 173 K / 290 MMACs，sConformer 574 K / 73 MMACs，Decoder 283 K / 608 MMACs。改进版 AG 用 3 个 PWConv 同时考虑局部与全局（区别于 Oktay 2018 的逐像素 AG）。

</WikiPanel>
</div>

<!--
Kuang, Yang & Yang（中科院声学所 / 国科大），JASA 2024, 156(2):1355–1366。逐层张量形状（channels×frames×features）：6×T×161 → 16×T×79 → 32×T×38 → 48×T×18 → 64×T×8 → 64×T×3 → reshape T×192 → 2× sConformer(T×192) → 镜像解码回 2×T×161。数据集 A4BS 为 109 人、约 107 h、普通话、4 个骨导位置（喉、头顶、颞骨髁突、外耳道）。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">DenGCAN</span>等权 RI-Mag；sConformer 与 iAFF 各自贡献 0.1 量级的 wb-PESQ

$$\mathrm{L}_{\text{RI-Mag}}= 0.5 \cdot ( \|\hat{S}_{r} - S_{r}\|_{F} + \|\hat{S}_{i} - S_{i}\|_{F} ) + 0.5 \cdot \| |\hat{S} | - |S| \|_{F}$$

<div class="wiki-note">Frobenius 范数，两项等权。Adam + weight decay，前 10 epoch 线性 warmup 2e-5 → 2e-4，随后余弦衰减回 2e-5；250 epoch，20 epoch 无改善则早停。</div>

<div class="wiki-grid two">
<WikiPanel title="消融">

| 设置 | 参数 / 算力 | 效果 |
|---|---|---|
| <b>DenGCAN（AG skip）</b> | <b>1.033 M / 0.859 G</b> | <b>wb-PESQ 比 concat skip 高 0.053</b> |
| AG → PWConv skip | 1.033 M / 0.858 G | 比 concat skip 高 0.030 |
| AG → concat skip | 1.021 M / 0.844 G | 基线 |
| 去掉 iAFF | 1.032 M / 0.853 G | 低 SNR 段 wb-PESQ 约 2.47 vs 2.69 |
| sConformer → LSTM | 0.771 M / 0.850 G | 平均 wb-PESQ −0.114 |

<div class="wiki-note">算法延迟扫描：0 / 40 / 80 / 120 / 160 ms → wb-PESQ 2.98 / 3.05 / 3.08 / 3.09 / 3.11，eSTOI 91.18 → 92.12%。</div>

</WikiPanel>
<WikiPanel title="复杂度与 RTF（Table III / IV）">

| 模型 | 参数 | MACs | RTF (ARM) |
|---|---|---|---|
| <b>DenGCAN</b> | <b>1.03 M</b> | <b>0.859 G</b> | <b>0.649</b> |
| DC-CRN | 1.34 M | 1.119 G | 0.865 |
| GaGNet | 5.95 M | 1.652 G | 0.740 |
| MMINet | 1.49 M | 3.055 G | 1.802 |
| FCN | 1.03 M | 9.435 G | 2.242 |
| DPT-EGNet | 0.52 M | 13.876 G | 15.260 |

<div class="wiki-note">ARM Cortex-A53（Allwinner H618 1.5 GHz）；x86 i5-8250U 上 DenGCAN 的 RTF 为 0.068。</div>

</WikiPanel>
</div>

<div class="wiki-note">A4BS（109 人 / 107 h）平均 wb-PESQ 3.036（比含噪 AC 高 1.870）、eSTOI 86.74%（+31.66%）；主观 ACR（30 名听者）MOS 4.355–4.533，高于 DC-CRN 的 4.155–4.298。</div>

<!--
测试集为合成噪声（DNS2022 + QUT + MUSAN 训练，Nonspeech115 + NOISEX92 + CHiME-3 + MUSAN 测试，SNR 均匀 [−15, 10] dB），作者自认未完全代表真实条件；真实噪声微调用 20 人录制的 7 h AC/BC 噪声合成 38 h 数据。局限：A4BS 不公开（available on request）、主结果只用喉部位置、没有传感器失效处理。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">ATFA</span>共享卷积预融合 + 时频双轴注意力 + 双通道掩码

<WikiFigure src="../../raw/papers/liu-2025-robust-fusion-bc-ac-attention/figures/b2b952e80b62ac570e5c8a756a61c07d43f8ef549674cd0874800236d94a9994.jpg" alt="ATFA 整体架构（Fig. 1）：预融合、膨胀 DenseNet、三级 ATFA、AHA、四个解码器与双掩码求和" ref="5" caption="Liu, Chen &amp; Yin, ICASSP 2025 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

<b>预融合</b>：BC 与 AC 谱在相同 T-F 位置共享相似局部模式，因此用<b>共享 2D 卷积核</b>（跨模态权值共享）提取共性，2 层（LN + PReLU），两路结果取 max；与原 X<sub>AC</sub>、X<sub>BC</sub> 拼接成 3 通道入编码器。<br><b>编码器</b>：膨胀 DenseNet，4 层 kernel (2,3)、膨胀率 1/2/4/8，加 2 层 (1,1) 与 (1,3)，频率维减半、通道升至 64。<br><b>ATFA ×3 级联</b>：频率分支 reshape 为 (BT)×F'×C、时间分支 reshape 为 (BF')×T×C，各做 MHSA + LN，再接 Bi-GRU 前馈网（PReLU + Linear + 残差），两支按可学习权重 α（频率）、β（时间）相加。<br><b>AHA</b>：三个阶段输出各自平均池化 → 1×1 conv → softmax 加权求和 → 乘可学习标量 γ 后加到最后一个 ATFA 输出。

</WikiPanel>
<WikiPanel title="输入输出与复杂度">

输入：BC 与 AC 的复 STFT 谱，8 kHz 下采样，32 ms Hanning 窗 50% 重叠，256 点 FFT → 129 维。<br>输出：四个并行解码器给出 <b>4 个实掩码</b>（AC 实/虚、BC 实/虚），按 X<sub>enhanced</sub> = M<sub>AC</sub> ⊗ X<sub>AC</sub> + M<sub>BC</sub> ⊗ X<sub>BC</sub> 求和后 iSTFT。选实掩码而非复掩码是性能与算力的折中，灵感来自 MVDR / MPDR 的逐通道滤波后求和。<br>复杂度：<b>1.6 M 参数</b>（约为 Aff-Fusion 31.4 M 的 5%），7.3 GFLOPs / 1 s 语音。

</WikiPanel>
</div>

<!--
Liu, Chen & Yin（大连理工大学），ICASSP 2025。语料为 ESMB（128 h、287 人，Elevoc Clear 耳塞 ST25ba 骨导传感器 + 近讲气导麦）。注意：该论文的 raw 全文在知识库中缺失（仅 244 字节），本页细节来自 wiki 源页面与合成页，无法回原文逐式核对。
-->

---
kicker: "Loss · Ablation · Robustness"
class: dense
---

## <span class="wiki-model">ATFA</span>注意力贡献最大；随机通道失活把「失效即崩」变成「优雅退化」

$$\mathrm{Loss}= \frac{1}{TF} \sum_{t,f} ( |\hat{S}_{r} - S_{r}| + |\hat{S}_{i} - S_{i}| ) + \frac{1}{TF} \sum_{t,f} \| |\hat{S} | - |S| \|$$

<div class="wiki-note">实虚部 L1 加幅度 L1，幅度项对应「去噪感知中幅度重于相位」的先验。Adam，batch 6，32 epoch，lr 1e-3（验证 4 epoch 平台则减半）。<b>Special Training（ST）</b>：训练时每个通道以 p = 0.2 的概率被替换为低幅白噪声。</div>

<div class="wiki-grid two">
<WikiPanel title="架构消融（5 dB）">

| 设置 | PESQ | STOI |
|---|---|---|
| <b>完整模型</b> | <b>3.70</b> | <b>0.87</b> |
| 去掉预融合 | 3.67 | 0.86 |
| 去掉双掩码 + 预融合 | 3.63 | 0.84 |
| ATFA → LSTM | 3.21 | 0.81 |

<div class="wiki-note">双通道掩码在 DCCRN 骨干上单独验证，仍带来 +0.2 PESQ / +0.02 STOI，说明它不是 ATFA 专属技巧。</div>

</WikiPanel>
<WikiPanel title="传感器失效（AC 5 dB，PESQ / STOI）">

| 方法 | BC 失效 | AC 失效 |
|---|---|---|
| 含噪输入 | 2.16 / 0.69 | 1.24 / 0.52 |
| FCN | 2.13 / 0.64 | 1.45 / 0.43 |
| MMINet | 1.88 / 0.63 | 1.18 / 0.46 |
| Aff-Fusion | 1.98 / 0.63 | 1.22 / 0.42 |
| 本文（无 ST） | 2.62 / 0.79 | 1.53 / 0.38 |
| <b>本文 + ST</b> | <b>3.39 / 0.84</b> | <b>2.54 / 0.73</b> |

<div class="wiki-note">既有融合方法的输出比输入还差；ST 把 AC 失效时 0.31 PESQ 的退化变成 +1.30 PESQ 的提升。</div>

</WikiPanel>
</div>

<div class="wiki-note">主对比（−5 / 0 / 5 / 10 / 15 dB 的 PESQ）：含噪 AC 1.6–2.7，MMINet 2.1–3.0，Aff-Fusion 3.0–3.8，本文融合 3.3–4.0；平均比 Aff-Fusion 高 0.2 PESQ、0.03 STOI。</div>

<!--
ST 是训练期的随机二值失活，只能处理「传感器彻底失效」；后续 QuaSE 处理的是连续的质量波动（耳道形变），两者互补。局限：7.3 GFLOPs/s 相对 DenGCAN 的 0.859 GMACs 偏高；8 kHz 下采样；单一语料。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">Sub-band + DF</span>粗（32 个 ERB 增益）+ 细（全带深度滤波）两步级联

<WikiFigure src="../../raw/papers/kuang-2025-low-complexity-bc-speech-enhancement/figures/44c587a96f264fab666b11a000bea31881c0eeda76088dc7c08c0a8642abed5d.jpg" alt="Sub-band + full-band 模型结构（Fig. 4）：ERB 特征与谱特征两路编码、iAFF 融合、共享分组 sConformer 瓶颈" ref="6" caption="Kuang, Yang, Wang &amp; Yang, Applied Acoustics 2025 · Fig. 4" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

ERB 支路：ERB_Encoder 两个 3-block 卷积组（12 通道），ERB_Decoder 3 层，末层 1 通道输出 1×T×36。<br>谱支路：Spec_Encoder 5 个 block（12 通道），Spec_Decoder 5 层，末层 6 通道 = 2×N（实/虚部）。<br>瓶颈：1 个共享 + 2 个并行 grouped sConformer（T×144 → 各 T×72），4 组 + channel shuffle。<br>细节：HardSwish 激活；解码器用深度可分离卷积；ERB 支路用 AG 跳连、谱支路用 pointwise 跳连；iAFF 在<b>早期（ERB 特征）与中间（编码特征）两处</b>做融合。

</WikiPanel>
<WikiPanel title="输入输出与复杂度">

输入：16 kHz、512 点 STFT、50% 重叠、F = 257；AC 与 BC 的复谱，外加两模态各 B = 32 个 ERB 子带能量。<br>输出：(a) 32 个 ERB 增益，经插值矩阵 W ∈ R<sup>F×B</sup> 作用于 AC 谱；(b) 257×3 复深度滤波系数（N = 3）。<br>两步增强：ŷ(t) = W·g(t) ⊗ y<sub>AC</sub>(t)；Ŝ(t,f) = Σ<sub>i=1..N</sub> C(t,f,i)·Ŷ(t−i+1,f)。<br>复杂度：<b>256.4 K 参数 / 40.3 MMACs/s</b>，RTF 0.159（四核 ARM）、0.043（x86）。

</WikiPanel>
</div>

<!--
Kuang, Yang, Wang & Yang（中科院声学所），Applied Acoustics 2025, 236:110924，是同组 DenGCAN 的后继工作。动机是把 PercepNet / DeepFilterNet / GTCRN 的「带压缩」低算力路线引入骨导辅助增强：纯带压缩无法抑制带内窄带噪声，因此补一个全带深度滤波阶段。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">Sub-band + DF</span>深度滤波是主导项；iAFF 比交叉注意力更便宜也更好

$$\mathrm{L}_{\text{RI-Mag}}= 0.5 \cdot ( \|\hat{S}_{r} - S_{r}\|_{F} + \|\hat{S}_{i} - S_{i}\|_{F} ) + 0.5 \cdot \| |\hat{S} | - |S| \|_{F}$$

<div class="wiki-note">与 DenGCAN 完全相同的等权 RI-Mag。Adam + weight decay，lr 2e-5 → 2e-4 线性 warmup 后余弦回落，250 epoch，early-stop patience 20。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（wb-PESQ，三个 SNR 段）">

| 设置 | MMACs | [−15,−9] | [−9,−2] | [−2,5] |
|---|---|---|---|---|
| <b>完整模型</b> | <b>40.26</b> | <b>2.102</b> | <b>2.396</b> | <b>2.747</b> |
| 去掉深度滤波 | 24.9 | 1.126 | 1.219 | 1.420 |
| 去掉 ERB 增益 | 37.8 | 1.809 | 2.061 | 2.359 |
| 深度滤波 → cRM（N = 1） | 39.6 | 2.031 | 2.322 | 2.670 |
| iAFF 全部去掉 | 38.98 | — | 2.376 | — |
| iAFF → 交叉注意力 | 44.21 | — | 2.337 | — |
| 改成 GTCRN 式高频合并 | 44.3 | 1.969 | 2.251 | 2.588 |

<div class="wiki-note">激活函数：HardSwish 2.396 &gt; ReLU 2.355 ≈ PReLU 2.355。去掉深度滤波后指标崩塌到接近噪声水平，ERB 阶段只花约 2.5 MMACs。</div>

</WikiPanel>
<WikiPanel title="关键指标（A4BS）">

| 模型 | MMACs | wb-PESQ（中段） | RTF (ARM) |
|---|---|---|---|
| <b>本文</b> | <b>40.3</b> | <b>2.396</b> | <b>0.159</b> |
| GTCRN | 42.8 | — | 0.446 |
| DeepFilterNet | 88.7 | — | — |
| DenGCAN | 162.9 | — | — |
| DC-CRN | 181.1 | — | — |

<div class="wiki-note">eSTOI 74.82 / 79.84 / 84.61，SI-SDR 7.08 / 10.18 / 13.55（SI-SDR 略低于 GTCRN 的 7.14 / 10.40 / 14.02）。GTCRN-AC 消融显示：在 [−15, −9] dB 段，骨导模态本身值 +0.61 wb-PESQ。</div>

</WikiPanel>
</div>

<!--
RTF 洞察：sConformer 瓶颈在同等 MACs 下比 GTCRN 的 DPRNN 并行性好得多（0.159 vs 0.446），代价是逐层缓存 Q/K 带来的推理内存。局限：高频残余噪声仍略高于 DC-CRN / DenGCAN；只用 A4BS（外耳道位置骨导）与合成噪声；数据不公开。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/ding-2027-heterogeneous-dual-encoder/figures/36aeff6311e2fd05c163bc93c3b9e88cd31383fa1059c4b5b0e9112e5a4b08d3.jpg" alt="Hetero-DE 双编码器 U-Net 结构（Fig. 3）：上下 BC/AC 异构编码器、中间三层 feature fusion、瓶颈与解码器、Attention gate 跳连" ref="15" caption="Ding, Jia, Yang &amp; Yang, Computer Speech &amp; Language 2027 · Fig. 3" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">Hetero-DE</span>MDCT 域异构双编码器：每层交叉注意力融合 + AG 跳连

- BC 编码器每层：3×3 conv → GroupNorm → Swish（轻量，抓抗噪低频结构）
- AC 编码器每层：3×3 与 1×1→3×3 两路并联相加 → GroupNorm → Swish（更重，抓全带含噪信息）
- 3 层编码 + 2 conv 瓶颈 + 3 层解码；每层配一个 feature fusion：BC 作 Q，AC 作 K/V，softmax(QKᵀ/√C)V
- AG 跳连：AC − BC 取高频残差，与 BC concat → ReLU → 1×1 conv → Sigmoid
- MDCT：32 ms Hanning、50% 重叠；plog = arcsinh(x)/ln 10 保号压缩

- <b>输入</b>：16 kHz 喉部 BC + 含噪 AC 的 MDCT plog 谱（f, k），两路独立编码。
- <b>输出</b>：干净 AC 的 plog 谱 → plog⁻¹（sinh(x·ln 10)）→ iMDCT 波形。
- <b>复杂度</b>：<b>238.1 K 参数 / 35.7 M MACs</b>；论文未报告 RTF / 延迟。

</div>
</div>

<!--
Ding, Jia, Yang & Yang（中科院声学所），Computer Speech & Language, Article 102080, 2027。论文未给模型起缩写，本 deck 暂记作 Hetero-DE。核心组合：MDCT 表示（比 STFT 实值、省算力、联合幅度相位）+ 异构双编码器（BC/AC 用不同卷积模块）+ 每编码层一次交叉注意力（multiple-stage fusion）+ AG 跳连。plog 不是装饰：作者报告没有 plog 模型无法正常训练。AG 先做 AC − BC 分离高频残差，再与 BC 拼接，避免两路同源特征直接 skip 引入冗余。配图为原文 Fig. 3。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">Hetero-DE</span>MAE + 特征匹配 + 条件对抗；关键消融各贡献 0.2–0.4 wb-PESQ

$$\mathrm{L}_{U}= \mathrm{L}_{\mathrm{MAE}} + \mathrm{L}_{\mathrm{Feat}} + \mathrm{L}_{\mathrm{GAN}}$$

<div class="wiki-note">L<sub>MAE</sub> = ‖X<sup>plog</sup> − X̂<sup>plog</sup>‖<sub>1</sub>；L<sub>Feat</sub> = Σ<sub>i</sub> (1/N<sub>i</sub>)‖D<sup>(i)</sup>(X) − D<sup>(i)</sup>(X̂)‖<sub>1</sub>；L<sub>GAN</sub> = log(1 − ‖D(X)‖<sub>1</sub>) + log(‖D(X̂)‖<sub>1</sub>)。判别器 = 4×(3×3 conv + LeakyReLU) + 1×1 conv。Adam，lr 1e-4，batch 16，G/D 交替各 1M 步。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（wb-PESQ，三个 SNR 段）">

| 设置 | [−15,−9] | [−9,−2] | [−2,5] |
|---|---|---|---|
| <b>完整模型</b> | <b>2.198</b> | <b>2.414</b> | <b>2.838</b> |
| BC 双编码器替换异构 | 1.964 | 2.205 | 2.511 |
| AC 双编码器替换异构 | 2.038 | 2.293 | 2.627 |
| 拼接融合替换多层融合 | 1.826 | 2.109 | 2.431 |
| 注意力融合替换多层融合 | 2.058 | 2.304 | 2.756 |
| STFT 替换 MDCT | 2.109 | 2.398 | 2.761 |
| 仅 MAE 监督训练 | 1.974 | 2.183 | 2.551 |

<div class="wiki-note">参数 238.1 K 与 twin baseline 239.5 / 240.6 K 对齐复杂度。完整模型 STOI 87.58 / 88.69 / 90.36%。</div>

</WikiPanel>
<WikiPanel title="对比（A4BS，论文表 5–6）">

| 模型 | 参数 K | MACs M | wb-PESQ 低 / 中 / 高 |
|---|---|---|---|
| <b>Hetero-DE</b> | <b>238.1</b> | <b>35.7</b> | <b>2.198 / 2.414 / 2.838</b> |
| Sub-band + DF | 256.4 | 40.3 | 2.102 / 2.396 / 2.747 |
| DCCRN | 205.5 | 181.1 | 1.896 / 2.189 / 2.541 |
| GTCRN | 24.9 | 42.8 | 2.002 / 2.300 / 2.652 |
| DMC-Net | 84.2 | 60.4 | 2.039 / 2.312 / 2.716 |
| DeepFilterNet | 755.6 | 88.7 | 1.820 / 2.102 / 2.433 |

<div class="wiki-note">MOS 4.384（20 人 ACR）；A4BS 318 人 ~340 h，训练 300 h / 评测 30 h，SNR [−15, 10] dB；论文未报 RTF。</div>

</WikiPanel>
</div>

<!--
四项消融：异构编码器 vs 同复杂度 twin 编码器 +0.16~0.23 wb-PESQ；多层融合 vs concat +0.37 wb-PESQ / +15.5 STOI 点（低 SNR），vs 注意力融合 +0.14/+0.11/+0.08；MDCT vs STFT +0.08~0.09；对抗训练 vs 仅 MAE 监督 +0.22/+0.23/+0.29 wb-PESQ。局限：监督基线只用 MAE（作者承认其他监督损失可能缩小差距）；A4BS 是 318 人扩展切分（Kuang 2025 用 109 人），跨论文数字不严格同表；STOI 与 Sub-band + DF 的 eSTOI 口径不同；未报告 RTF / 硬件。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">MDFNet</span>把融合搬进滤波器系数本身，而且频率不对称

<WikiFigure src="../../raw/papers/wang-2025-multi-modal-deep-filtering-bc/figures/031e57870b1f476ec5285a3b2b45b934971dec193c8cec95b5ad1d8c71283867.jpg" alt="MDFNet 多模态深度滤波流程（Fig. 1）：高频 ERB 增益与低频深度滤波拼接成增强复谱" ref="7" caption="Wang, Kuang, Li, Yang, Bai &amp; Liu, ICSPCC 2025 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

单编码器 + 双解码器（UNet 式）。ERB 特征（两模态）过 4 个卷积模块，复谱特征（两模态）过 2 个卷积模块，两路经前置 FC 对齐后<b>加法融合</b>；随后多组 grouped GRU 做时序建模。<br>每个卷积模块 = 深度可分离卷积：depthwise 核 1×3、pointwise 1×1 共 64 通道，只在频率轴变换。<br>ERB 解码器：grouped GRU + 转置卷积上采样，编码器与解码器之间用 1×1 卷积跳连。<br>深度滤波解码器：grouped GRU + grouped FC，并从两模态的复域输入引入跳连。

</WikiPanel>
<WikiPanel title="输入输出与信号模型">

输入：16 kHz 同步 AC + BC；两模态复谱及其 ERB 带特征。<br>输出：高频段 ERB 带增益 g（<b>只作用于噪声 AC 谱</b>）+ 低频段复深度滤波系数 c<sup>a</sup>、c<sup>b</sup>（<b>同时滤波 AC 与 BC 谱</b>），两段拼接成增强复谱后 iSTFT。<br>信号模型：Ŝ(k,f) = Σ<sub>j</sub> c<sup>a</sup>(k,j,f) X<sup>a</sup>(k−j,f) + Σ<sub>j</sub> c<sup>b</sup>(k,j,f) X<sup>b</sup>(k−j,f)；令 c<sup>b</sup> = 0 即退化为单模态 AC 增强。<br>论文未给：层宽、GRU 分组数、高低频分界频率、滤波阶数 D、ERB 带数、STFT 参数。

</WikiPanel>
</div>

<!--
Wang, Kuang, Li, Yang, Bai & Liu（OPPO / 中科院声学所 / 西安邮电大学），ICSPCC 2025。这是本谱系里唯一把融合放进增强滤波器内部、并且按频率不对称处理的工作：高频 BC 本来就没有内容，所以只对 AC 做 ERB 增益；低频两模态都做全分辨率深度滤波。模态权重因此是逐 bin、逐抽头、随 SNR 自适应的。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">MDFNet</span>只有一项消融：同一滤波器加不加 BC

$$\mathrm{L}= \lambda_{\mathrm{spec}} \cdot \mathrm{L}_{\mathrm{spec}} + \lambda_{\mathrm{MR}} \cdot \mathrm{L}_{\mathrm{MR}} , \quad \varepsilon= 0.3 , \quad 窗长 \in [ 128 , 256 , 512 , 1024 ]$$

<div class="wiki-note">沿用 DeepFilterNet：L<sub>spec</sub> 在 ε = 0.3 压缩幅度谱与复谱上做平方误差；L<sub>MR</sub> 把增强谱转回时域后再做多分辨率 STFT（8–64 ms）。<b>λ<sub>spec</sub> 与 λ<sub>MR</sub> 论文未给数值</b>，且去掉了 DeepFilterNet 的深度滤波激活项。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（ABCS，5 个 SNR 档合并）">

| 系统 | PESQ | STOI | ESTOI | CER (%) |
|---|---|---|---|---|
| noisy | 1.36 | 0.64 | 0.46 | 79.3 |
| BC only | 2.37 | 0.68 | 0.57 | 88.0 |
| AC-DFNet（去 BC） | 2.37 | 0.69 | 0.54 | 57.0 |
| <b>MDFNet</b> | <b>3.21</b> | <b>0.79</b> | <b>0.69</b> | <b>24.8</b> |
| MTINet（时域多模态） | 3.29 | 0.91 | 0.84 | 27.3 |
| DCCRN | 2.37 | 0.76 | 0.65 | 61.9 |

<div class="wiki-note">干净语音的 CER 为 13.4%。BC-only 的 PESQ 与 DCCRN 持平但 CER 88.0%，是「骨导不能替代气导」最直接的量化证据。</div>

</WikiPanel>
<WikiPanel title="怎么读这张表">

<b>加 BC 的收益</b>：同一滤波器从 AC-DFNet 到 MDFNet，PESQ 2.37 → 3.21、STOI 0.69 → 0.79、CER 57.0% → 24.8%。<br><b>指标分歧</b>：MDFNet 在 PESQ / STOI / ESTOI 三项上都输给时域 MTINet，却在 ASR 上赢（24.8% vs 27.3%）。作者的解释是复域操作且不做卷积特征学习与重建，保留了 ASR 前端需要的谱细节。<br><b>缺失项</b>：没有参数量、MACs、RTF，也没有分频点、阶数、ERB 带数等关键超参，论文无法复现。

</WikiPanel>
</div>

<!--
ABCS：100 人（80 训练 / 10 验证 / 10 测试），训练与验证噪声 MUSAN + NOISEX-92，训练 SNR 均匀 [−15, 5] dB，测试 SNR {−15, −10, −5, 0, 5} dB；AdamW，batch 128，30 epoch，lr 1e-3。ABCS 与 A4BS 的结果不可直接比较。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">MBENet</span>BC 取代注册语音，成为目标说话人线索

<WikiFigure src="../../raw/papers/zhang-2025-mbenet/figures/d98c7dd6379dfbfec35c6ae25c33910275ed54710f5e415fa7ebc0d09e5eb3df.jpg" alt="MBENet 架构（Fig. 1）：band-split 融合模块与掩码提取模块" ref="8" caption="Zhang, Feng, Liu, Zhang &amp; Li, ASRU 2025 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构（三模块，全因果）">

<b>① BC 增强模块（辅助任务）</b>：对称 CRN，编码器 3 个因果卷积层（通道 16 / 32 / 64，核 (3,2)、步长 (2,1)），瓶颈 1 层 GRU（64 隐单元）+ FC 投影到 1984 维，解码器 3 个因果转置卷积层，dense skip；只增强幅度，再与原始 BC 相位合成复谱。<br><b>② Band-split 融合</b>：AC 谱与增强后的 BC 谱各分成 K = 31 个子带，每带 Linear + LayerNorm，<b>两模态共享权重</b>，拼接为 Z ∈ R<sup>2N×K×T</sup>。<br><b>③ 掩码提取</b>：时间轴 LSTM(64) + 频带轴 LSTM(64) 重复 6 次，再做 band merging 得到复掩码 M。

</WikiPanel>
<WikiPanel title="输入输出与复杂度">

输入：16 kHz，32 ms Hanning 窗 / 8 ms 帧移（75% 重叠）；BC 波形（只含目标说话人、带限）+ 含噪 AC 混合 y = x<sub>a</sub> + x<sub>i</sub> + n。<br>输出：提取出的目标波形 x̂<sub>a</sub>（iSTFT），以及辅助输出——宽带 BC 复谱 X̂<sub>b</sub>。<br>主路径 X̂<sub>a</sub> = M ⊙ Y：<b>掩码只作用于 AC</b>，BC 在这里是线索而不是被增强的输出。<br>复杂度：<b>3.8 M 参数</b>（与 pBSRNN 相同），未报告 MACs / RTF。

</WikiPanel>
</div>

<!--
Zhang, Feng, Liu, Zhang & Li（西工大 / TeleAI / 深圳黄鹂科技），ASRU 2025。关键观察：骨导传感器不仅滤掉环境噪声，也滤掉其他说话人——它只录到佩戴者本人的颅骨振动，因此天然是目标说话人线索，且是「并发的」而注册语音是「事前的」。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">MBENet</span>SI-SDR + γ = 15 的带宽扩展辅助任务；BC 线索比说话人嵌入高 5.48 dB

$$\mathrm{L}= \mathrm{L}_{\mathrm{sisdr}} + \gamma \cdot \mathrm{L}_{\mathrm{mse}} , \quad \gamma= 15 , \quad \mathrm{L}_{\mathrm{mse}}= \frac{1}{T\times F} \| |X_{a}| - |\hat{X}_{b}| \|^{2}$$

<div class="wiki-note">主损失是 SI-SDR；辅助损失的目标其实是<b>干净目标 AC 语音的幅度谱</b>（不是原始 BC），即让 BC 增强模块学会带宽扩展。AdamW，lr 1e-3，梯度裁剪 5，训练片段 3 s。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（ABCS-2Mix 平均）">

| 设置 | SI-SDR | PESQ | DNSMOS OVRL |
|---|---|---|---|
| 含噪 AC | 1.20 | 2.15 | 1.40 |
| 原始 BC | 8.81 | 2.95 | 2.50 |
| AC MBENet（说话人嵌入线索） | 11.19 | 2.68 | 2.39 |
| MNet（去掉 BC 增强模块） | 16.12 | 3.03 | 3.39 |
| <b>MBENet 完整</b> | <b>16.67</b> | <b>3.17</b> | <b>3.47</b> |

<div class="wiki-note">BC 线索 vs 说话人嵌入：+5.48 dB SI-SDR / +0.49 PESQ；带宽扩展辅助任务：+0.55 dB / +0.14 PESQ。</div>

</WikiPanel>
<WikiPanel title="与基线对比（平均 SI-SDR / PESQ）">

| 方法 | 参数 | SI-SDR | PESQ |
|---|---|---|---|
| CRN | 1.6 M | 10.58 | 2.54 |
| SpEx+ | 11.1 M | 15.06 | 2.91 |
| MMINet | 5.2 M | 15.81 | 2.92 |
| pBSRNN | 3.8 M | 15.77 | 3.03 |
| <b>MBENet</b> | <b>3.8 M</b> | <b>16.67</b> | <b>3.17</b> |

<div class="wiki-note">对 pBSRNN 的 PESQ 相对增益随 SNR 下降而扩大：10 dB 时 +2.74%，−5 dB 时 +6.03%。</div>

</WikiPanel>
</div>

<!--
ABCS-2Mix：ABCS 100 人（50 男 / 50 女）→ 训练 40+40、验证 5+5、测试 5+5；干净混合 SIR ∈ [0, 2] dB 加 MUSAN 噪声 SNR ∈ [−5, 10] dB，共 80,225 / 13,650 / 13,650 条混合。由于此前没有 BC-AC 的 TSE 模型，基线都是被改造来适配任务的：CRN 改为掩码分支 + AC/BC 拼接输入，SpEx+ 与 pBSRNN 用 BC 替换注册语音，MMINet 是时域 AC-BC 融合增强。局限：仅仿真数据、无真机录音、无传感器失效处理、无 MACs / RTF。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/wu-2026-dbmif-multimodal-fusion/figures/cb953e140223f4507f06ac3f557048689ab8d590677e33266429d73436614b94.jpg" alt="DBMIF 总体架构（Fig. 1）：PQMF 分析、三分支生成器、全带与子带判别器" ref="9" caption="Wu, Zheng, Zhang, Zhang, Zheng, Yang, Yan &amp; Yin, Applied Intelligence 2026 · Fig. 1" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">DBMIF</span>三分支 + 三级再平衡，正面攻击模态主导

- 前端 PQMF 分析，M = 4 子带（论文写原型滤波长度 L = 64，放出代码实测为 32）
- DIAF（早期）：x<sup>(0)</sup> = x<sub>a</sub> + x<sub>b</sub> 无参数初始化，K = 3 轮通道注意力细化权重
- 三分支多尺度编解码（AC / BC / 融合），通道 32 / 64 / 128 / 256；每个尺度都放 CBGI 双向门控
- DBI 瓶颈：权重共享的定点迭代，K<sub>max</sub> = 50，取 k* = argmin δ<sub>k</sub>（中位 5、均值 6.89）
- 判别器：全带 D<sub>wav</sub> 7 层 + 3 个子带判别器（各 8 层，膨胀 1 / 2 / 3）

- <b>输入</b>：16 kHz、1 s 同步 AC + BC 波形，噪声只注入 AC；4 个 PQMF 子带入网。
- <b>输出</b>：增强后的全带波形（PQMF 合成）。
- <b>复杂度</b>：非因果；生成器 10.41 M / 2.60 GMACs/s / CPU RTF 0.085（判别器 28.52 M，仅训练用）。

</div>
</div>

<!--
Wu, Zheng, Zhang, Zhang, Zheng, Yang, Yan & Yin（军事科学院国防创新研究院 / 中科院声学所），Applied Intelligence 2026。诊断：低训练 SNR 下 AC 的干净目标几乎学不到，噪声免疫的 BC 支路能更快降损失，其梯度主导共享融合流，表征塌缩到带宽受限的模态上，而单阶段融合之后没有机制把 AC 信息重新引入。CBGI 的双向门控（融合→分支调制 + 分支→融合反馈）在每个编码尺度上把这条回路闭合。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">DBMIF</span>对抗 + 特征匹配（λ = 1000），论文声称不用重建损失

$$\mathrm{L}_{G}= \sum_{k} \mathrm{E}[ max( 0 , 1 - D_{k}(\hat{y} ) ) ] + \lambda \cdot \sum_{k} \sum_{i} \frac{1}{M_{i}} \| D_{k}^{(i)}(y) - D_{k}^{(i)}(\hat{y} ) \|_{1} , \quad \lambda= 1000$$

<div class="wiki-note">判别器用 hinge 损失，k 遍历全带判别器与 3 个子带判别器；生成器与判别器交替更新，Adam lr 3e-4，β = (0.5, 0.9)，余弦退火。<b>论文称无任何重建损失，但放出代码额外含 0.1·L1(波形) + 0.1·L1(PQMF 子带)</b>。</div>

<div class="wiki-grid two">
<WikiPanel title="组件累积（CER %，Whisper / WeNet）">

| 配置 | Whisper | WeNet |
|---|---|---|
| 三支路基线 | 26.90 | 22.00 |
| + CBGI | 19.80 | 15.25 |
| + DIAF | 18.50 | 14.68 |
| <b>+ DBI</b> | <b>15.84</b> | <b>12.77</b> |

<div class="wiki-note">CBGI 单项贡献最大（约 −7.1 / −6.75 点）；预实验里标准 GMU 不如 CBGI。分支数消融：−15 dB 时 SI-SDR 为单支路 0.86 / 双支路 7.15 / 三支路 9.27 dB。</div>

</WikiPanel>
<WikiPanel title="九系统对比（ABCS）">

| 方法 | SI-SDR | PESQ | CER (Whisper) |
|---|---|---|---|
| 不增强 | — | — | 47.79 |
| FCN | 8.16 | 1.43 | 50.83 |
| MMINet | 10.45 | 1.77 | — |
| DC-CRN | 10.18 | 2.62 | 19.46 |
| DenGCAN | 10.75 | 1.98 | 20.65 |
| <b>DBMIF</b> | <b>12.42</b> | <b>2.70</b> | <b>15.84</b> |

<div class="wiki-note">DBMIF 另有 STOI 0.90 / ESTOI 0.85 / DNSMOS 3.35 / WeNet CER 12.07%，五项客观指标全部第一。</div>

</WikiPanel>
</div>

<div class="wiki-note">ABCS：100 人、47,182 句、42 h；训练噪声 DNS + UTD 只注入 AC，SNR 均匀 [−15, 5] dB；测试用未见的 QUT-NOISE / NOISEX-92 / Nonspeech。论文与代码多处不符（PQMF L、门控用 tanh 而非 sigmoid、batch 实际为 2、DBI 实测每帧跑满 50 次），方法章节不可直接照抄复现。</div>

<!--
这是本谱系里最贵的一条：约 6 倍 DenGCAN 的参数、3000 倍其 MACs、约 4 万倍 Kuang 2025 的 MACs，且非因果。主观 ACR（10 人）在 −15 dB 时 MOS 集中在 4–5、无低于 3 的样本。局限：单一普通话语料、无传感器失效处理、超低 SNR 下可懂度差距仍在。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">BCS-ASR</span>增强跑在手机上：BCS 压到 500 Hz 传输，VAD 负责硬旁路

<WikiFigure src="images/bcs-asr-arch.svg" alt="BCS 引导的语音增强系统框图：耳机端下采样与传输、手机端 STFT 拼接与 Conformer 掩码估计、VAD 门控与冻结 ASR" wide ref="10" caption="按 Heitkaemper, Caroselli, McKinnon, Narayanan &amp; Howard, ICASSP 2025 的 Fig. 1 / Fig. 2 重绘，块类型配色与原图语义一致。" />

<div class="wiki-grid three">
<WikiPanel title="骨干">

STFT 域早期拼接 → 1 层 Conformer → FF + Sigmoid 比率掩码；上采样投影仅微调训练。

</WikiPanel>
<WikiPanel title="输入输出">

16 kHz ACS + 500 Hz BCS → ACS 帧率（16 ms 移）上的比率掩码 → iSTFT 回 16 kHz。

</WikiPanel>
<WikiPanel title="训练与推理">

预训练 500k 步 / 50k h 仿真，微调 50k 步 / 6 h 真机；RTF 0.01；VAD 与 ASR 冻结。

</WikiPanel>
</div>

<!--
Heitkaemper, Caroselli, McKinnon, Narayanan & Howard（Google），ICASSP 2025；同一系统另有美国专利 US20260073929A1（2026 公开）。该论文与专利在知识库中都没有提取到配图，上方框图按论文 Fig. 1（增强器）与 Fig. 2（完整系统）的文字描述重绘，块类型配色沿用原图语义。设计要点是把「骨导低通」这一物理限制反过来当作传输优势：BCS 反正没有高频，不如在耳机端就丢掉；仿真阶段的 BCS 由未加噪的混响语音经 47 抽头 FIR 低通到 500 Hz 再衰减 7–13 dB 得到。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">BCS-ASR</span>ASR 损失 + SI-SNR；500 Hz 传输只多 1.5% 绝对 WER

$$\mathrm{L}= \lambda_{\mathrm{ASR}} \cdot \mathrm{L}_{\mathrm{ASR}} + \mathrm{L}_{\text{SI-SNR}} , \quad \lambda_{\mathrm{ASR}}= 10^{-4}$$

<div class="wiki-note">L<sub>ASR</sub> 比较增强语音与目标语音的 ASR 编码器输出（Howard 2021），直接优化下游识别；λ = 1e-4 用于对齐两项量级，预训练与微调都用。ADAM + 梯度裁剪 + 学习率衰减。</div>

<div class="wiki-grid two">
<WikiPanel title="WER (%)：四个真机测试集">

| 配置 | Easy | Moderate | Hard | Dynamic |
|---|---|---|---|---|
| 未处理 | 6.4 | 5.9 | 18.1 | 17.2 |
| 500 Hz，无 VAD | 6.2 | 6.8 | 16.8 | 10.6 |
| <b>500 Hz + VAD</b> | <b>6.2</b> | <b>6.2</b> | <b>15.8</b> | <b>10.9</b> |
| 8 kHz + VAD | 6.3 | 6.2 | 15.0 | 10.8 |
| McEnhancer S（RTF 0.01） | 6.4 | 6.5 | 17.2 | 15.3 |
| McEnhancer L（RTF 0.39） | 7.5 | 7.2 | 13.9 | 16.4 |

<div class="wiki-note">同等 RTF 下 3/4 个测试集胜出；Dynamic 集上大幅胜过算力高 39 倍的 McEnhancer L（10.9 vs 16.4）。</div>

</WikiPanel>
<WikiPanel title="两项消融">

<b>BCS 频带压缩</b>：f<sub>max</sub><sup>BCS</sup> 从 250 Hz 扫到 8 kHz，带上采样模块在除 1 kHz 外的全区间都降低 WER；500 Hz + 上采样是最佳折中——带宽降到 6.25%，WER 绝对增幅小于 1.5%。<br><b>VAD 门控</b>：WER 与关键词 BCS 的逐帧 VAD 活动占比强相关；活动占比低于 60% 的样本（约占 Hard 集 40%）增强反而劣化信号。因最优阈值依赖数据集，部署时取 L<sub>i</sub><sup>max</sup> = 0.0，即完全不检测到活动才旁路。启用 VAD 后 500 Hz 与全带宽的差距缩到 0.8%。

</WikiPanel>
</div>

<div class="wiki-note">测试集为 5 h 以上真机耳机录音、30 人以上；Easy 0.94 h、Moderate 2.10 h、Hard 1.40 h（30–80 dBA，风 0–6 m/s）、Dynamic 0.74 h（含多说话人）。最难条件（干扰噪声或风 ≥ 6 m/s）下相对 WER 下降超过 15%。</div>

<!--
局限：无参数量 / MACs，模型规模只能靠与 McEnhancer 的 RTF 间接对比；BCS 用固定 FIR 加固定衰减仿真，与真机 BCS 的差异未量化；作者否决了「给 BCS 加噪」的方案（会损害干净 BCS 性能），因此没有处理「有噪声但仍有语音信息」的中间态，只做 0/1 硬旁路；Hard 集上仍输给 McEnhancer L。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">FocusMe</span>BC 双用途：交叉注意力融合 + 逐帧说话人条件

<WikiFigure src="../../raw/papers/liu-2026-focusme/figures/fig1.png" alt="FocusMe 总体流水线（Fig. 1）：CAFF 融合与 FSE 说话人嵌入并行" ref="16" caption="Liu, Liu, Zou, Zeng, Li &amp; Shi, arXiv 2026 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构（全因果）">

<b>① CAFF 融合</b>：AC / BC 复谱各取 4 通道特征（实部 / 虚部 / 幅度 / log(1+幅度)）→ D = 16 token + 位置编码；AC 作 query、BC 频率 4× 池化作 key / value，4 头交叉注意力；门控 α 与有界残差 γ（η = 0.25）融合，Fused = α·X<sub>ac</sub> + (1−α)·X<sub>bc</sub> + γ → 6 通道特征。<br><b>② FSE 提取器</b>：80 bin BC log-Mel（20–2000 Hz）→ 4 个因果空洞深度卷积残差块（K = 5，d = 1/2/4/8，GLU）→ 每帧 192 维说话人向量，无 utterance pooling。<br><b>③ 重建骨干</b>：5 级因果卷积编码（32/64/64/64/128）→ 双向 F-GRU(128) → 拼接 E<sub>bc</sub> → 单向 T-GRU(512) → 5 级 sub-pixel 解码（64/64/64/32/27）→ 27 通道系数（上界 a = 2）。

</WikiPanel>
<WikiPanel title="输入输出与复杂度">

输入：16 kHz 含噪 AC + 同步 BC；32 ms Hann / 50% 重叠 / 512 点 FFT（257 维），p = 0.3。<br>输出：复重建算子 K(X<sub>ac</sub>, M) → 逆压缩 → iSTFT 波形。<br>复杂度：<b>4.30 M / 1.50 GMACs</b>（DCCRN 少 12.42% / 8.54%）；250.5 ms CPU / 6.7 ms GPU（3 s）。<br>因果：是。

</WikiPanel>
</div>

<!--
Liu, Liu, Zou, Zeng, Li & Shi（Timekettle AI Lab / 清华），arXiv 2026。关键点：同一路 BC 同时做两件事——CAFF 用 AC query 检索池化后的 BC token 做逐 bin 声学融合；FSE 从 BC log-Mel 输出逐帧说话人嵌入，在 T-GRU 之前注入骨干，替代注册语音。FSE 的因果卷积左填充保证逐帧输出只看当前与过去帧。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">FocusMe</span>重建 + AAM-Softmax 说话人分类；−15 dB / −10 dB 下 CER 45.50%

$$\mathrm{L} = \mathrm{L}_{\mathrm{mag}} + \lambda_{\mathrm{RI}} \mathrm{L}_{\mathrm{RI}} + \mathrm{L}_{\mathrm{wav}} + \mathrm{L}_{\mathrm{spk}} , \quad \lambda_{\mathrm{RI}}= 0.2 , \; p = 0.3 , \; \mu = 0.2 , \; \tau = 30$$

<div class="wiki-note">压缩幅度 MSE + 压缩复谱 MSE（λ<sub>RI</sub> = 0.2）+ 波形 MSE；AAM-Softmax 说话人分类只作用于 VAD 检出的语音活跃帧。FSE 与重建骨干联合训练；Adam lr 1e-3，150 epoch，有效 batch 32，8× RTX 4090。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（SNR −15 dB / SIR −10 dB，CER %）">

| 配置 | CER | SI-SDR |
|---|---|---|
| w/o CAFF | 65.15 | 0.47 |
| w/ add | 72.68 | 0.45 |
| w/ concat | 52.38 | 0.77 |
| w/ AFF | 48.83 | 0.77 |
| w/o FSE | 62.08 | 0.86 |
| w/o 说话人损失 | 51.33 | 0.98 |
| <b>FocusMe（N<sub>e</sub> = 4）</b> | <b>45.50</b> | <b>1.30</b> |
| FocusMe（N<sub>e</sub> = 2） | 57.76 | 0.91 |

<div class="wiki-note">CAFF 优于拼接与 AFF；去掉 FSE 或只去掉说话人分类损失都显著变差，说明显式说话人监督本身有贡献。FSE 深度 4 → 2：参数 4.30 → 4.17 M，CER 45.50 → 57.76%。</div>

</WikiPanel>
<WikiPanel title="八系统对比（13 条件均值）">

| 方法 | PESQ | CER (%) | SI-SDR |
|---|---|---|---|
| EBEN | 1.34 | 81.04 | −0.17 |
| FCN | 1.26 | 50.69 | 4.78 |
| DCCRN | 2.29 | 22.85 | 9.74 |
| MMINet | 1.76 | 29.22 | 11.44 |
| VibVoice | 1.96 | 34.59 | 8.40 |
| MBENet | 2.22 | 21.65 | 12.60 |
| DBMIF | 1.59 | 36.82 | 7.57 |
| <b>FocusMe</b> | <b>2.48</b> | <b>17.03</b> | 11.27 |

<div class="wiki-note">13 条件均值：STOI 0.88 / ESTOI 0.81 / DNSMOS 3.17（与 MBENet 并列第一）；−15 dB / −10 dB 联合条件下 CER 45.50% vs MBENet 56.46% / DCCRN 62.21%。</div>

</WikiPanel>
</div>

<!--
13 条件来自 ABCS + ESMB 的 1,300 条混合（6 个噪声 SNR + 6 个干扰 SIR + 1 个联合条件，每条件 100 条）；说话人不重叠 8:1:1，120 h / 15 h / 15 h。模型输入只有 AC 通道加噪，BC 不加噪；真实耳机附录含地铁、运动 / 接触 WER 与松戴失败案例。局限：只对 AC 注入干扰；说话人身份 vs 语音内容在 BC 嵌入中的贡献未分离；未测端到端流式延迟；代码未发布。
-->

---
layout: default
kicker: "02 / 03 · BC-only Restoration"
class: chapter
---

# 没有气导信号时

<div class="wiki-lead">推理时只有 BC。两条路线都在做同一件事——把 BC 映射回 AC 的某个域——差别在于选哪个域、用什么声码器。</div>

<div class="wiki-grid">
<WikiPanel title="2023—2024">

- BSEGAN-SI：WORLD 梅尔倒谱域 GAN + WORLD 重合成，只学谱包络
- Two-Stage：log Mel 域对抗 U-Net 带宽扩展 + DiffWave 声码器
- 共同动机：BC → AC 是多对多映射，单一回归目标会过度约束

</WikiPanel>
</div>

<!--
这条路线适合「通信链路本来就只传语音特征、在接收端声码化」的场景，也适合极低 SNR 下 AC 完全不可用的情况。两篇论文没有在同一个语料上对比过。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/cheng-2023-speaker-independent-bc-spectral-enhancement/figures/e2a74d4d1dc97b9b33b19fb2c77addcd60c86de4ddc9022c7d3126c8a2988da8.jpg" alt="BSEGAN-SI 总架构（Fig. 1）：训练阶段与盲增强阶段" ref="11" caption="Cheng, Dou, Zhou, Wang &amp; Tao, Algorithms 2023 · Fig. 1" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">BSEGAN-SI</span>只在梅尔倒谱域学谱包络，其余全部沿用 BC

- 生成器 10 层：Conv2D 5×15 c128 → 编码 5×5 s2 c256 / c512 → 中间 4 层（5×5 c512、3×3 c512、5×5 c1024、3×3 c1024）→ 解码 5×5 c512 / c256 → Conv2D 5×15 c24
- 每层配 GLU + InstanceNorm；解码器用 pixel-2D-shuffler 上采样；全程无池化
- 判别器 9 层门控卷积，末层 sigmoid

- <b>输入</b>：16 kHz BC → WORLD（25 ms 帧、5 ms 移）分解 F<sub>0</sub>、A<sub>p</sub>、S<sub>p</sub>，S<sub>p</sub> 转 MCEP；训练单元为随机截取的 128 帧 MCEP 段。
- <b>输出</b>：增强后的 MCEP，与对数高斯归一化的 BC F<sub>0</sub>、<b>原样复制的 BC A<sub>p</sub></b> 一起送 WORLD 合成波形。
- <b>特点</b>：说话人无关；不需要 DTW 特征对齐。

</div>
</div>

<!--
Cheng, Dou, Zhou, Wang & Tao（安徽大学等），Algorithms 2023, 16, 153。论文同时记录了更早的盲增强路线为何失败：固定均衡滤波器无法重建几乎没有能量的频带，谱扩展对没有谐波结构的辅音无能为力。
-->

---
kicker: "Loss · Metrics"
class: dense
---

## <span class="wiki-model">BSEGAN-SI</span>LSGAN + λ = 10 的谱距离约束；论文没有做消融

$$\mathrm{L}_{\mathrm{gen}}^{\mathrm{adv}}= \frac{1}{2} \mathrm{E}[ ( D(G(s)) - 1 )^{2} ] , \quad \mathrm{L}_{\mathrm{sd}}= \mathrm{E}[ \| G(s) - t \|_{1} ] , \quad \mathrm{L}_{\mathrm{total}}= \mathrm{L}_{\mathrm{gen}}^{\mathrm{adv}} + \lambda_{\mathrm{sd}} \cdot \mathrm{L}_{\mathrm{sd}} , \quad \lambda_{\mathrm{sd}}= 10$$

<div class="wiki-note">最小二乘对抗损失（判别器目标 a = 1、b = 0，生成器目标 c = 1）。Adam，生成器 lr 2e-4、判别器 lr 1e-4，2×10<sup>5</sup> 次迭代交替更新。</div>

<WikiPanel title="三个说话人无关语料（4:1 划分）">

| 方法 | STOI | LSD | P.563 | MOS |
|---|---|---|---|---|
| 未处理 BC | 0.620 / 0.686 / 0.661 | 1.779 / 1.235 / 1.794 | 2.912 / 1.948 / 2.689 | 2.49 / 2.56 / 2.75 |
| GMM | 0.656 / 0.717 / 0.718 | — | — | — |
| BLSTM | 0.771 / 0.813 / 0.780 | — | — | — |
| StarGAN | 0.730 / 0.749 / 0.743 | — | — | — |
| CycleGAN | 0.778 / 0.821 / 0.773 | — | — | — |
| <b>BSEGAN-SI</b> | <b>0.809 / 0.842 / 0.810</b> | <b>1.119 / 0.986 / 1.101</b> | <b>4.433 / 4.515 / 4.207</b> | <b>3.92 / 4.18 / 4.05</b> |

<div class="wiki-note">三个数依次对应 AEUCHSAC&amp;BC-2017 / TMHINT / TMBCS（喉麦或颅骨麦录制）。LSD 越低越好，其余越高越好。MOS 由 20 名听者给出。</div>

</WikiPanel>

<div class="wiki-note">三点必须记住：① 论文没有对 GLU、InstanceNorm、pixel-shuffler、λ<sub>sd</sub> 与对抗项做任何消融，未证明增益来自 GAN 而非卷积映射本身；② 对 CycleGAN 的 STOI 领先只有 0.021–0.037，且没有显著性检验；③ 无参数量、MACs、RTF，只声称「复杂度低」。</div>

<!--
其余基线的 STOI：GMM 0.656 / 0.717 / 0.718，BLSTM 0.771 / 0.813 / 0.780，StarGAN 0.730 / 0.749 / 0.743。论文内部还有几处不一致：Table 1 末层写 24 通道而 Fig. 3 画的是 1 通道（MCEP 阶数未说明）；公式 (3)(4) 中激励与包络的角色写反；表格列名写作 SIGAN-BCSE 而正文称 BSEGAN-SI。
-->

---
class: compact
---

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/li-2024-two-stage-bc-quality-restoration/figures/0dbb1c66c24b3644b9d1bea6fcaa58183329c97c0092656242049c10b25ea2ba.jpg" alt="两阶段方法的 U-Net 骨干（Fig. 2）：各层特征图形状" ref="12" caption="Li, Yang &amp; Yang, IEEE/ACM TASLP 2024 · Fig. 2" />
<div>

<div class="wiki-meta">模型架构 · 输入输出</div>

## <span class="wiki-model">Two-Stage</span>对抗 U-Net 做带宽扩展，DiffWave 负责出声

- Stage 1 改进 U-Net：编码器 4 级 [Res + 1×1 conv stride 2]，通道 32 → 64 → 128 → 256；中间 2 个 Res(256, 256)；解码器 4 级线性插值上采样；编解码各 5 个残差连接
- 残差块 = GroupNorm → Swish → 3×3 conv ×2；自注意力只放在中间 4 块
- 判别器 6 个残差卷积块（仿 SoundStream STFT 判别器），输出 patch-wise logits；Stage 2 为 DiffWave Base

- <b>输入</b>：16 kHz BC → STFT（N = 1024 / 64 ms，R = 256 / 16 ms）→ 128-band log Mel。
- <b>输出</b>：U-Net 给出同形状的 Ŝ<sub>ac</sub> → DiffWave → 16 kHz 波形。
- <b>范围</b>：映射同时覆盖 2 kHz 以上的衰减频带与低频段的非线性失真。

</div>
</div>

<!--
Li, Yang & Yang（中科院声学所），IEEE/ACM TASLP 2024。两阶段解耦、可独立训练：声码器在 AISHELL-3 上训练、完全没见过 BC 数据，仍能泛化到未见说话人。作者主张对抗训练的理由是 BC → AC 是多对多映射：同一句话用录音棚话筒和手机录出的 AC 谱不同，颅顶与乳突传感器录出的 BC 谱也不同，单一回归目标会过度约束。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">Two-Stage</span>L1 + 对抗 + 特征匹配三项等权；自注意力没有用，声码器不能省

$$\mathrm{L}_{U}= \| S_{\mathrm{ac}} - U(S_{\mathrm{bc}}) \|_{1} - D( U(S_{\mathrm{bc}}) ) + \sum_{i} \frac{1}{N_{i}} \| D^{(i)}( U(S_{\mathrm{bc}}) ) - D^{(i)}(S_{\mathrm{ac}}) \|_{1}$$

<div class="wiki-note">三项等权（论文未给权重系数）；判别器用 hinge 损失。生成器与判别器交替更新，Adam lr 1e-4，batch 16，生成器 500k 步。声码器用扩散噪声预测目标。</div>

<div class="wiki-grid two">
<WikiPanel title="消融（PESQ / STOI；未处理 BC 为 1.32 / 0.60）">

| 设置 | PESQ | STOI |
|---|---|---|
| CRN 骨干 | 2.06 | 0.72 |
| 原始 U-Net | 2.10 | 0.73 |
| 改进 U-Net（无自注意力） | 2.16 | 0.77 |
| <b>改进 U-Net（完整）</b> | <b>2.16</b> | <b>0.78</b> |
| 声码器 MelGAN 替换 DiffWave | 1.94 | 0.75 |
| 监督训练替换对抗训练 | 2.10 | 0.75 |
| 特征换 LPC（20 维） | 1.18 | 0.60 |
| 特征换 LSP | 1.14 | 0.42 |

<div class="wiki-note">LPC / LSP 失败的原因是声码器：即使喂入真值 AC 特征也只有 1.30 / 0.72 与 1.16 / 0.49，而真值 log Mel 为 3.02 / 0.91。</div>

</WikiPanel>
<WikiPanel title="主观 MOS（ESMB，20 名听者 ACR）">

| 系统 | MOS |
|---|---|
| <b>两阶段完整系统</b> | <b>4.43 [4.22, 4.65]</b> |
| U-Net 幅度复原 + BC 相位（无声码器） | 3.66 |
| 声码器直接作用于未扩展的 BC 特征 | 2.29 |
| DCCRN-BC | 2.29 |
| DPT-EGNet | 1.87 |

<div class="wiki-note">声码器训练数据：AISHELL-3 用 5 天收敛、2.16 / 0.78；ESMB 的 AC 数据需 15 天、2.22 / 0.78——收益 0.06 PESQ 不值三倍训练时间。</div>

</WikiPanel>
</div>

<!--
−10 dB（CHiME-3 未见噪声）时：本文 MOS 4.43，AC + BC 融合（DCCRN-AF）2.32，AC-only 去噪（WaveNet）1.78。对抗训练在主观评测里与监督训练无显著差异，真正收益是大学习率下监督训练发散而对抗训练仍收敛。DiffWave 自身的上限（真值谱上 PESQ 3.02）意味着剩余增益只能来自特征映射。局限：两阶段都没有参数量、MACs 或延迟数字；DiffWave 推理慢；「0 dB 以上融合更优」只是非正式 WV-MOS 评估，未在论文中报告；单一普通话语料（ESMB）。
-->

---
layout: default
kicker: "03 / 03 · TWS In-ear / Outer Mic"
class: chapter
---

# 耳机里已有的麦克风

<div class="wiki-lead">耳内麦原本是给 ANC 用的。它在密封耳道内主要靠身体传导拾取本人语音，环境噪声与干扰说话人被设备声学屏蔽——硬件零增量的多模态方案。</div>

<div class="wiki-grid">
<WikiPanel title="2026">

- AS-SE：外侧麦 + 辅助身体传导传感器的系统化框架（Ohlenbusch 2026）
- QuaSE：耳道形变让耳内质量连续波动，需要质量感知加权
- PAS-SE：再叠加注册语音作为第三条线索

</WikiPanel>
</div>

<!--
知识库里真正使用「耳内麦 + 耳外麦」双麦融合做增强的源页面只有 QuaSE 与 PAS-SE 两篇；EarSpeech 与 ClearSpeech 只作为基线被引用，没有独立源页面。物理上耳内麦属于身体传导，因此与骨导传感器同源，但工程问题不同：它受耳道形变与佩戴密封性影响更大。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">QuaSE</span>先自评耳内语音质量，再按质量动态加权融合

<WikiFigure src="../../raw/papers/han-2026-quality-aware-earable-se/figures/97983eca64312a1cc3de5b8ef72d524fd68e459f03d683e48d4c9fdcae42f6c9.jpg" alt="QuaSE 总体框架（Fig. 6）：多尺度特征提取、质量评估与自适应、特征级跨模态融合、双通道重建" ref="13" caption="Han, Yan, Wang, Huang, Feng &amp; Yang, ACM IMWUT 2026 · Fig. 6" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

<b>多尺度编码器</b>（耳内 / 耳外对称）：ConvBlock（通道 12 / 24 / 48）与 Frequency Transformation Block 交替；ConvBlock = 3×3 (d = 2) → 三并行 3×3 (d = 1 / 2 / 3) → concat → 3×3 (d = 2)。<br><b>质量自评估</b>：全卷积自编码器（5×5、无下采样，瓶颈 C = 48），只用高质量耳内谱 + MSE 训练；推理时用重构 MAE 作为质量矩阵 Q<sub>m</sub>。<br><b>质量嵌入与融合</b>：1×1 conv + 频率维 GAP → 2 个 FC → Q<sub>e</sub>；Q<sub>e</sub> ⊙ F<sub>ie</sub> 与 F<sub>air</sub> 拼接 + CBAM；airborne 分支 4 个 3×3 块 + sigmoid 输出 Mask<sub>air</sub>，耳内重建分支仅训练期存在。

</WikiPanel>
<WikiPanel title="输入输出与问题设定">

输入：耳内 + 耳外双通道，100 Hz 高通、降采样到 16 kHz、STFT 得 T-F 谱。<br>输出：ŝ<sub>air</sub> = iSTFT(Mask<sub>air</sub> · S<sub>air</sub>)，即增强后的耳外语音。<br>问题来源：<b>耳道形变（ECD）</b>——发音动作改变密封耳道内的气压，使麦克风振膜被「钳住」（stuck-at-low），耳内语音质量随时间与用户波动，破坏了双麦融合依赖的跨通道相关性假设。<br>数据：32 人自研原型（耳内麦 AS-B6027AL30-RC1 + 耳外麦 SO-COURT-MIC-2，3 种耳塞），约 2800 对 5 s 真实数据 + 约 8000 对 LibriSpeech + GMM 合成数据。

</WikiPanel>
</div>

<!--
Han, Yan, Wang, Huang, Feng & Yang（南京信息工程大学、河北大学、港理工、合肥工大、电通大），ACM IMWUT 2026, 10(2), Article 40。高质量样本的筛选用谱峰-谷匹配加 DTW 对齐；相似度阈值 ξ 从 0.1 扫到 0.9，性能随阈值上升、0.5 以上饱和，最终取 0.5。质量评估网络的瓶颈通道从 96 降到 48，整体延迟由 14 s 降到 8.8 s。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">QuaSE</span>三项平方 L2；质量感知模块可作为插件插到别的模型上

$$\mathrm{L}= \| \hat{S}_{\mathrm{ie}} - S_{\mathrm{ie}} \|_{2}^{2} + \| \hat{S}_{\mathrm{air}} - S_{\mathrm{air}} \|_{2}^{2} + \| \hat{s}_{\mathrm{air}} - s_{\mathrm{air}} \|_{2}^{2}$$

<div class="wiki-note">耳内重建的 T-F 域损失 + 耳外重建的 T-F 域损失 + 耳外重建的时域损失，三项均为平方 L2 且无权重系数。</div>

<div class="wiki-grid two">
<WikiPanel title="消融与插件化">

| 系统 | PESQ | STOI | SI-SDR | SegSNR |
|---|---|---|---|---|
| QuaSE w/o QA | 3.09 | 0.86 | 13.11 | 11.91 |
| <b>QuaSE</b> | <b>3.39</b> | <b>0.92</b> | <b>14.11</b> | <b>13.14</b> |
| EarSpeech | 3.10 | 0.88 | 11.99 | 11.64 |
| EarSpeech + QA | 3.27 | 0.88 | 13.40 | 12.84 |

<div class="wiki-note">QA 模块带来 +6.27% PESQ / +14.90% SI-SDR；作为插件加到 EarSpeech 上仍有 +5.48% PESQ / +11.76% SI-SDR。内容感知数据增强在未见句子上带来约 10% 的 SI-SDR 相对提升。</div>

</WikiPanel>
<WikiPanel title="与基线对比（Table 1 均值）">

| 方法 | PESQ | STOI | SI-SDR | SegSNR |
|---|---|---|---|---|
| Noisy | 2.45 | 0.81 | 5.00 | 5.93 |
| Phasen | 3.11 | 0.82 | 9.81 | 10.22 |
| Inter-Subnet | 3.19 | 0.83 | 10.41 | 10.69 |
| ClearSpeech | 3.12 | 0.85 | 12.28 | 11.74 |
| EarSpeech | 3.10 | 0.88 | 11.99 | 11.64 |
| <b>QuaSE</b> | <b>3.39</b> | <b>0.92</b> | <b>14.11</b> | <b>13.14</b> |

<div class="wiki-note">相对最优基线：+9.35% PESQ、+4.55% STOI、+17.68% SI-SDR、+12.89% SegSNR。</div>

</WikiPanel>
</div>

<div class="wiki-note">真实场景 WER 相对下降 35%（食堂）与 30%（街道）；10 人 MOS 高于 EarSpeech。延迟（5 s 片段）：桌面 GPU 0.119 s、桌面 CPU 1.009 s（RTF 0.20）、Redmi Note 12 上 8.849 s（RTF 1.77）——手机端尚未实时。无参数量与 MACs。</div>

<!--
与 ATFA 的区别：ATFA 用随机二值失活处理「传感器彻底失效」，QuaSE 用连续的质量加权处理「部分退化」，粒度更细。局限：合成耳内数据依赖 GMM 建模；质量度量是自编码器重构误差这一启发式；部分真实场景 WER 仍略高于 EarSpeech；32 人、单一原型硬件。
-->

---
kicker: "Architecture · I/O"
class: dense
---

## <span class="wiki-model">PAS-SE</span>FT-JNF 掩码估计 + 说话人嵌入乘法条件

<WikiFigure src="../../raw/papers/ohlenbusch-2026-pas-se/figures/d4a5eac76dc139639295641e0e8362decd45ef0b5e8807a0a7ad4cfa648b55f6.png" alt="PAS-SE 系统架构（Fig. 1）：F-LSTM、说话人嵌入乘法条件、T-LSTM、幅度掩码" ref="14" caption="Ohlenbusch, Kegler &amp; Stamenovic, ICASSP 2026 · Fig. 1" wide />

<div class="wiki-grid two">
<WikiPanel title="模型架构">

幅度 STFT（外侧麦 OM；AS-SE / PAS-SE 另加耳内麦 IM；32 ms 帧 / 16 ms 移，sqrt-Hann，逐通道均值-方差归一）→ <b>F-LSTM 512 单元</b>（频率维）→ 说话人嵌入<b>乘法条件</b> → <b>因果 T-LSTM 128 单元</b>（时间维）→ linear + tanh → 幅度掩码 M(k,l)，Ŝ<sub>o</sub> = M · Y<sub>o</sub>。<br>说话人编码器为 SpeakerBeam 式：可学习滤波器组 + 1D conv + 时间平均 → 128 维嵌入 e → dense 对齐维度，仅 PSE / PAS-SE 使用。

</WikiPanel>
<WikiPanel title="输入输出与信号模型">

输入：OM（+IM）幅度 STFT；输出：作用于 OM 的幅度掩码，得到 62.5 Hz 帧率的增强 OM 语音。<br>信号模型：Y<sub>{o,i}</sub> = S<sub>{o,i}</sub> + N<sub>{o,i}</sub> + V<sub>{o,i}</sub>（本人语音 + 噪声 + 干扰说话人）。<b>关键设计问题是训练时如何建模耳内的 N<sub>i</sub> 与 V<sub>i</sub></b>，因为几乎没有耳内干扰的录音数据。<br>参数量：SE 1.384 M；AS-SE / PAS-SE 1.386 M；说话人编码器 1.810 M；基线 TD-SpeakerBeam 4.985 M（不含编码器）。

</WikiPanel>
</div>

<!--
Ohlenbusch, Kegler & Stamenovic（Bose），ICASSP 2026。训练数据为 Vibravox speech_clean（约 33 h、198 人；刚性耳塞耳内麦 + 近讲 boom 作 OM）；跨库测试用 Oldenburg（306 句，12 / 2 / 4 人；同款耳塞但 OM 是设备外侧面麦，阵列差异大）。噪声为 Vibravox speechless_noisy 与 DNS5 经 8 扬声器环形脉冲响应空间化。
-->

---
kicker: "Loss · Ablation · Metrics"
class: dense
---

## <span class="wiki-model">PAS-SE</span>耳内噪声必须建模，否则直接崩溃

$$\mathrm{L}= \| S_{o} - \hat{S}_{o} \|_{1} + \| |S_{o}| - |\hat{S}_{o}| \|_{1}$$

<div class="wiki-note">时域 L1 + STFT 幅度 L1，两项等权。Adam lr 1e-3（每 5 epoch 减半），50 epoch，batch 8，3 s 片段，梯度裁剪 L2 &gt; 10。</div>

<div class="wiki-grid two">
<WikiPanel title="训练期增强配置（SI-SDR，dB）">

| 配置 | OM 噪声/干扰 | IM 噪声/干扰 | 域内 N | 跨库 V / N+V |
|---|---|---|---|---|
| A | ✓ / ✓ | ✗ / ✗ | −0.92 | 3.52 / −1.72 |
| B | ✓ / ✗ | ✓ / ✗ | 11.23 | 2.62 / 2.60 |
| C | ✓ / ✓ | ✓ / ✗ | 10.42 | 5.15 / 3.59 |
| D | ✓ / ✓ | ✓ / a·V<sub>o</sub> | 9.98 | 7.20 / 4.97 |
| PAS-SE (IM, C) | — | — | 10.88 | 7.40 / 5.35 |
| <b>PAS-SE (IM, D)</b> | <b>—</b> | <b>—</b> | <b>10.29</b> | <b>8.34 / 5.85</b> |

<div class="wiki-note">配置 D 用衰减的外侧干扰近似耳内干扰（a ~ U[0.001, 1]），在没有耳内干扰录音的情况下实现跨设备泛化。</div>

</WikiPanel>
<WikiPanel title="结论与注册传感器选择">

<b>耳内噪声必须在训练中出现</b>：配置 A（完全不加耳内噪声）域内 SI-SDR 为 −0.92 dB，比不增强还差。<br><b>跨阵列泛化需要干扰建模</b>：C 或 D 才能跨库；D 的干扰抑制 7.20 dB vs B 的 2.62 dB。<br><b>跨库 PAS-SE(IM, D) 的 8.34 dB 超过在 Oldenburg 域内训练的 AS-SE（7.27 dB）</b>。<br><b>注册用哪个麦克风</b>：域内用 OM 注册更好（5.78 vs 4.81）；跨库与带噪注册时 IM 更好——IM 注册到 −10 dB 仍有增益，OM 注册低于 0 dB 就没收益了。

</WikiPanel>
</div>

<div class="wiki-note">域内（V）参考值：含噪 −0.04 / 1.24；SE 0.55 / 1.31；SpeakerBeam(OM) 5.21 / 1.39；PSE(OM) 5.78 / 1.56；PSE(IM) 4.81 / 1.52（SI-SDR / PESQ）。跨库时 SpeakerBeam 直接崩溃（V −7.02 dB，低于含噪输入）。</div>

<!--
局限：Oldenburg 训练集只有 12 人，域内个性化增益小；Vibravox 没有耳内干扰录音，只能用 a·Vo 近似；没有做注册增强训练；单通道 SE 几乎无法抑制干扰说话人；仅 16 kHz。无 MACs 与 RTF。
-->

---
kicker: Metrics
class: dense
---

## 16 个系统的复杂度与主指标

<div class="wiki-lead">七个互不相交的基准、六套指标口径——这张表只能看同一行内部的关系，不能跨行比大小。</div>

| 系统（年份） | 参数 | 算力 | RTF | 主指标 | 基准 |
|---|---|---|---|---|---|
| SEANet（2020） | — | — | — | SI-SDRi 9.6 dB | 自建 25 人 1.25 h |
| DC-CRN + AFF（2022） | 5.84 M | — | — | STOI 74.8% / PESQ 3.01 | ESMB 128 h |
| BSEGAN-SI（2023） | — | — | — | STOI 0.81–0.84 / MOS 3.92–4.18 | 3 个 BC 语料 |
| VibOmni（2023） | — | — | 0.12 手机 | PESQ +21% / WER −44% | 22 人 × 7 地点 |
| DenGCAN（2024） | 1.03 M | 0.859 GMACs | 0.649 ARM | wb-PESQ 3.036 | A4BS 107 h |
| Two-Stage（2024） | — | — | — | MOS 4.43 / PESQ 2.16 | ESMB |
| ATFA（2025） | 1.6 M | 7.3 GFLOPs/s | — | PESQ 3.70 / STOI 0.87 | ESMB |
| BCS-ASR（2025） | — | — | 0.01 | WER 6.2 / 6.2 / 15.8 / 10.9 | 真机 &gt; 5 h |
| <b>Sub-band + DF（2025）</b> | <b>256.4 K</b> | <b>40.3 MMACs/s</b> | <b>0.159 ARM</b> | <b>wb-PESQ 2.396</b> | <b>A4BS</b> |
| Hetero-DE（2027） | 238.1 K | 35.7 MMACs/s | — | wb-PESQ 2.414 / STOI 88.69% / MOS 4.384 | A4BS（318 人） |
| MDFNet（2025） | — | — | — | PESQ 3.21 / CER 24.8% | ABCS 100 人 |
| MBENet（2025） | 3.8 M | — | — | SI-SDR 16.67 / PESQ 3.17 | ABCS-2Mix |
| DBMIF（2026） | 10.41 M | 2.60 GMACs/s | 0.085 CPU | SI-SDR 12.42 / CER 15.84% | ABCS |
| FocusMe（2026） | 4.30 M | 1.50 GMACs | 0.083 CPU（250 ms / 3 s） | PESQ 2.48 / CER 17.03%（13 条件均值） | ABCS + ESMB 13 条件 |
| QuaSE（2026） | — | — | 0.20 CPU | PESQ 3.39 / SI-SDR 14.11 | 32 人原型 |
| PAS-SE（2026） | 1.386 M + 1.810 M | — | — | 跨库 SI-SDR 8.34 dB | Vibravox → Oldenburg |

<!--
「—」表示论文未报告。16 篇里有 8 篇完全没有复杂度数字，这本身是本领域的一个问题：声称「轻量」「可部署」的模型无法互相比较。口径差异举例：DenGCAN 与 Sub-band + DF 用 wb-PESQ，ATFA / MDFNet / MBENet 用窄带 PESQ；SI-SDR、SI-SNR、SI-SDRi 混用；RTF 的硬件从 ARM Cortex-A53、x86 i5 到手机 SoC 各不相同。唯一可比的同表数字来自各论文内部复现的基线，例如 DBMIF 与 DenGCAN / DC-CRN 在同一 ABCS 上的对比，以及 FocusMe 的八系统对比在同一 ABCS+ESMB 13 条件测试集上完成。Hetero-DE 自报的 318 人 A4BS 切分与 Sub-band + DF 的 109 人切分不同，wb-PESQ 不严格同表；其 STOI 与 Sub-band + DF 的 eSTOI 口径亦不同。
-->

---
kicker: Summary
class: dense
---

## 16 个系统的输入特征、输出、损失与融合策略

| 模型 | 输入特征 | 输出 | 损失函数 | 融合策略 |
|---|---|---|---|---|
| SEANet | 16 kHz 波形 + 加速度计 1 轴 | 单通道增强波形 | 对抗 + 特征匹配（λ = 100） | 输入端通道拼接 |
| DC-CRN + AFF | AC / BC 复谱（8 kHz，129 维） | 干净复谱（直接映射） | 实虚部 L1 + 幅度 L1 | 注意力软选择（AFF） |
| VibOmni | 音频 / 振动幅度谱（16 k / 1.6 k） | 频谱掩码 → 增强波形 | SI-SNR + 0.05 低通辅助 | 双分支编码 + 通道拼接 |
| DenGCAN | AC / BC 复谱（16 kHz，161 维） | 复数比率掩码 | 0.5 RI + 0.5 幅度 | iAFF 粗 → 精两阶段 |
| ATFA | AC / BC 复谱（8 kHz，129 维） | 4 个实掩码（双通道求和） | 实虚部 L1 + 幅度 L1 | 共享卷积预融合 + 双掩码 |
| Sub-band + DF | 复谱 + 两模态各 32 个 ERB 能量 | ERB 增益 + 深度滤波系数 | 0.5 RI + 0.5 幅度 | iAFF（早期 + 中间两处） |
| Hetero-DE | BC / 含噪 AC 的 MDCT plog 谱（32 ms / 50%） | 干净 AC plog 谱 → iMDCT 波形 | MAE + 特征匹配 + 条件 GAN（等权） | 每编码层 cross-attention（BC-Q / AC-KV） |
| MDFNet | 两模态复谱 + ERB 带特征 | 高频 ERB 增益 + 低频 DF 系数 | 谱损失 + 多分辨率（ε = 0.3） | 滤波器系数内融合 |
| MBENet | BC 波形 + 含噪 AC 混合 | 目标说话人波形 + 宽带 BC | SI-SDR + γ = 15 辅助 MSE | 共享权重 band-split |
| DBMIF | AC / BC 波形（4 个 PQMF 子带） | 全带增强波形 | 对抗 + 特征匹配（λ = 1000） | DIAF + CBGI + DBI 再平衡 |
| FocusMe | AC / BC 复谱（257 维）+ BC 80 bin Mel | 复谱系数 → 增强波形 | 压缩 RI + 幅度（λ<sub>RI</sub> = 0.2）+ 波形 MSE + AAM-Softmax | CAFF 逐 bin 门控 + 残差 + FSE 逐帧条件 |
| BCS-ASR | ACS 谱 + 500 Hz BCS 上投影 | ACS 谱上的比率掩码 | SI-SNR + 1e-4 ASR 损失 | STFT 域早期拼接 |
| BSEGAN-SI | BC 的 WORLD MCEP（128 帧段） | 增强 MCEP → WORLD 合成 | LSGAN + λ = 10 谱距离 L1 | 无（仅 BC 盲复原） |
| Two-Stage | BC 的 128 维 log Mel | 扩展谱 → DiffWave 波形 | L1 + 对抗 + 特征匹配（等权） | 无（仅 BC 盲复原） |
| QuaSE | 耳内 / 耳外双通道 T-F 谱 | 耳外谱上的掩码 | 三项平方 L2（无权重） | 质量感知加权 + CBAM |
| PAS-SE | OM（+ IM）幅度 STFT | OM 上的幅度掩码 | 时域 L1 + 幅度 L1 | 早期拼接 + 说话人嵌入条件 |

<!--
读表约定：两条路线没有融合算子：仅骨导复原（BSEGAN-SI / Two-Stage）推理时只有 BC 一个输入；PAS-SE 则是把耳内麦当辅助通道，再用注册语音做乘法条件。「复谱」指 STFT 复数谱按实虚部拆成两通道；「掩码」需区分复数比率掩码、实掩码与幅度掩码，它们的作用域不同（DenGCAN 作用于 AC 谱，ATFA 分别作用于 AC 与 BC 谱后求和，PAS-SE 只作用于外侧麦）。损失列中的 λ / γ 为各论文给出的权重，未标注即等权。MDFNet 与 Sub-band + DF 的融合在频率上不对称——高频段只有 AC 参与。Hetero-DE 的输入输出都在 MDCT 域，plog 是逐元素保号压缩 arcsinh/ln 10。逐模型的层数、通道数与超参见各自页面。
-->

---
kicker: Loss
class: compact
---

## 六类训练目标，没有一个是通用的

<div class="wiki-grid three">
<WikiPanel title="复谱 RI + 幅度">

DC-CRN、DenGCAN、Sub-band + DF、ATFA 都是实虚部 L1 加幅度 L1（等权或 0.5 / 0.5），PAS-SE 用时域 L1 + 幅度 L1，这是主流选择；FocusMe 改为压缩幅度 + 压缩复谱（λ<sub>RI</sub> = 0.2，p = 0.3）+ 波形 MSE，并增加 AAM-Softmax 说话人分类。

</WikiPanel>
<WikiPanel title="尺度不变 SNR">

VibOmni（SI-SNR + 0.05 低通辅助）、MBENet（SI-SDR + γ = 15 辅助 MSE）、BCS-ASR（SI-SNR + 1e-4 ASR 损失）。

</WikiPanel>
<WikiPanel title="对抗 + 特征匹配">

SEANet λ = 100；BSEGAN-SI 用 LSGAN + λ<sub>sd</sub> = 10 的 L1 谱距离；Two-Stage 三项等权；DBMIF λ = 1000 且声称不用重建损失；Hetero-DE 在 MDCT 域用等权 MAE + 特征匹配 + 条件对抗。

</WikiPanel>
<WikiPanel title="扩散">

只出现在 Two-Stage 的第二阶段：DiffWave 声码器用噪声预测目标，把扩展后的 log Mel 谱变成波形。

</WikiPanel>
<WikiPanel title="感知 / 下游任务">

BCS-ASR 的 ASR 损失直接比较 ASR 编码器输出（λ = 1e-4），是唯一把下游识别写进训练目标的工作。

</WikiPanel>
<WikiPanel title="多任务辅助">

VibOmni 的辅助解码器防模态塌缩；MBENet 的带宽扩展辅助任务；QuaSE 只在训练期存在的耳内重建分支。

</WikiPanel>
</div>

<div class="wiki-meta">两条值得记住的观察：① 只有 DBMIF 声称完全不用重建损失，而放出代码里仍有两项 L1；② Two-Stage 的主观评测里对抗训练与监督训练没有显著差异，真正的收益是训练稳定性（大学习率下监督训练发散）。</div>

<!--
辅助任务的共同动机是「让第二模态本身可解码」：如果只有融合损失，音频分支会主导训练，振动 / 耳内分支学不到有用表示。权重上，VibOmni 用 0.05 的轻量辅助，MBENet 用 γ = 15 的强辅助——后者之所以能取这么大，是因为辅助目标（干净 AC 幅度谱）与主任务目标高度一致。Hetero-DE 的对抗训练比仅 MAE 监督高 0.22–0.29 wb-PESQ（低 / 中 / 高 SNR 段）。
-->

---
kicker: Ablation
class: dense
---

## 哪些组件真的有用

<div class="wiki-grid two">
<WikiPanel title="融合算子与骨干">

| 组件 | 论文 | 量化收益 |
|---|---|---|
| 注意力融合 vs 加法融合 | DC-CRN + AFF | −5 dB STOI 74.8 → 68.4 |
| iAFF vs 无融合模块 | DenGCAN | 低 SNR 段 wb-PESQ 2.47 → 2.69 |
| AG skip vs concat skip | DenGCAN | +0.053 wb-PESQ |
| sConformer vs LSTM | DenGCAN | +0.114 wb-PESQ |
| ATFA vs LSTM | ATFA | +0.49 PESQ（最大贡献） |
| 随机通道失活（ST） | ATFA | AC 失效 PESQ 1.53 → 2.54 |
| 深度滤波 vs cRM | Sub-band + DF | 中段 wb-PESQ 2.670 → 2.747 |
| ERB 增益（+2.5 MMACs） | Sub-band + DF | 中段 wb-PESQ 2.061 → 2.396 |
| iAFF vs 交叉注意力 | Sub-band + DF | 2.337 → 2.396 且更省算力 |
| 跨分支门控 CBGI | DBMIF | CER −7.1 / −6.75 点（最大贡献） |
| 异构双编码 + 多层融合 | Hetero-DE | vs twin +0.23 PESQ；vs concat +15.5 STOI 点 |
| CAFF vs concat | FocusMe | −15 dB / −10 dB CER 52.38 → 45.50%（AFF 48.83%） |

</WikiPanel>
<WikiPanel title="模态、数据与训练策略">

| 组件 | 论文 | 量化收益 |
|---|---|---|
| 骨导模态本身 | Sub-band + DF | [−15, −9] dB 段 +0.61 wb-PESQ |
| 骨导模态本身 | MDFNet | PESQ 2.37 → 3.21，CER 57.0% → 24.8% |
| BC 线索 vs 说话人嵌入 | MBENet | +5.48 dB SI-SDR |
| 带宽扩展辅助任务 | MBENet | +0.55 dB SI-SDR / +0.14 PESQ |
| 三分支 vs 单分支 | DBMIF | −15 dB SI-SDR 0.86 → 9.27 |
| BCF 数据增强 | VibOmni | 去掉后 PESQ 2.6 → 1.9 |
| 辅助解码器 | VibOmni | PESQ 2.6 → 2.5，LSD 3.5 → 4.4 |
| 质量感知模块 QA | QuaSE | +6.27% PESQ / +14.90% SI-SDR |
| 耳内干扰建模（配置 D） | PAS-SE | 跨库干扰 SI-SDR 2.62 → 7.20 dB |
| 声码器 | Two-Stage | 无声码器 MOS 4.43 → 3.66 |
| 对抗训练 vs 仅 MAE 监督 | Hetero-DE | +0.22~0.29 wb-PESQ，STOI +5~8 点 |
| FSE 说话人分支 | FocusMe | CER 62.08 → 45.50%（去说话人损失 51.33%） |

</WikiPanel>
</div>

<!--
反例同样值得记：Two-Stage 的自注意力在 PESQ 上没有任何增益（2.16 有无都一样）；MDFNet 与 BSEGAN-SI 完全没有结构消融；PAS-SE 的配置 A（不加耳内噪声）比不增强还差。跨论文比较这些数字时要注意：每行的「量化收益」都来自各自论文的测试条件，基准与 SNR 段不同，量级只能作为「该组件在自己论文里的相对重要性」来读。唯一跨论文可比的同表消融是 DBMIF 在 ABCS 上对 DenGCAN / DC-CRN 的复现。
-->

---
kicker: Challenges
class: compact
---

## 五个尚未解决的问题

<div class="wiki-grid three">
<WikiPanel title="带宽鸿沟">

BC 在 2 kHz 以上几乎没有能量。生成式超分会「编」高频；MBENet 改为训练期辅助任务规避幻觉风险；Bao &amp; Zhang 2025 用 ICCRN 生成器把 EBEN 的 1.9 M 压到 0.46 M（PESQ 2.08 → 2.34）。

</WikiPanel>
<WikiPanel title="配对数据稀缺">

四条缓解路线：BCF 频域高斯增强（数据需求 −72×）、CycleGAN 半监督（50% 配对追平全监督）、47 抽头 FIR 仿真 BCS、a·V<sub>o</sub> 近似耳内干扰。

</WikiPanel>
<WikiPanel title="传感器失效">

ATFA 的随机通道失活把 AC 失效时的 PESQ 从 1.53 拉到 2.54；BCS-ASR 用 VAD 硬旁路；QuaSE 用连续质量加权处理「部分失效」。三者互补。

</WikiPanel>
<WikiPanel title="模态主导">

低 SNR 下 BC 梯度主导，融合退化为单模态。DBMIF 用 DIAF → CBGI → DBI 再平衡；诊断信号是「去掉难学的模态性能几乎不变」。

</WikiPanel>
<WikiPanel title="实时性与算力">

最好质量（DBMIF 2.60 GMACs/s）与最省算力（Hetero-DE 35.7 MMACs/s）相差约 73 倍；Hetero-DE 未报 RTF，扩散声码器的多步推理仍是端侧瓶颈。

</WikiPanel>
<WikiPanel title="评测不可比">

ESMB / A4BS / ABCS / ABCS-2Mix / Vibravox / Oldenburg / ABCS+ESMB 13 条件，七个基准，指标口径各异（A4BS 还分 109 / 318 人切分）。跨论文只能读趋势，不能比数值。

</WikiPanel>
</div>

<!--
带宽鸿沟的第三条路是「带宽节流」而非扩展：BCS-ASR 主动把 BCS 限制在 500 Hz 以下再传输，只用 6.25% 的带宽换来不到 1.5% 的绝对 WER 损失。模态主导与传感器失效是正交问题：两个传感器都健康时融合也可能实际上是单模态，而且这种失效在聚合指标上看不出来，只表现为高频质量莫名封顶。
-->

---
kicker: Selection
class: dense
---

## 按场景选路线

<div class="wiki-lead">没有一个模型在所有维度上最好；下面按部署约束与失效模式给出起点。</div>

| 场景 / 约束 | 推荐起点 | 理由 |
|---|---|---|
| 极低 SNR（≤ −10 dB）且 AC 不可用 | Two-Stage（仅 BC 复原） | −10 dB 时 MOS 4.43，融合 2.32、纯去噪 1.78 |
| 端侧 ARM 实时 | Sub-band + DF / DenGCAN；追最低 MACs 看 Hetero-DE | 40.3 MMACs / RTF 0.159；Hetero-DE 238.1 K / 35.7 MMACs 但未报 RTF |
| 耳机 + 手机协同的语音助手 | BCS-ASR | RTF 0.01，BCS 500 Hz 传输，VAD 硬旁路无信息样本 |
| 不能加硬件，只有 IMU | VibOmni | 复用耳戴 IMU，BCF 增强把配对数据需求降 72 倍 |
| 传感器可能松动或失效 | ATFA + Special Training | 随机通道失活把失效时的退化变成提升 |
| 融合后高频质量莫名封顶 | 先查模态主导（DBMIF） | 去掉难学模态性能几乎不变即是信号 |
| 耳内麦质量随佩戴波动 | QuaSE 质量感知加权 | 处理连续质量变化，QA 可作为插件复用 |
| 跨设备 / 跨耳塞泛化 | PAS-SE 配置 D + 耳内注册 | 无耳内干扰录音也能跨库，跨库干扰 SI-SDR 8.34 dB |
| 目标说话人提取 | MBENet | BC 线索比注册嵌入高 5.48 dB SI-SDR，且 SNR 越低优势越大 |
| 目标说话人提取 + 显式说话人监督 / 极低 SNR 抗干扰 | FocusMe | 因果，4.30 M / 1.50 GMACs；13 条件均值 PESQ 2.48 / CER 17.03%；−15 dB SNR / −10 dB SIR 下 CER 45.50%（MBENet 56.46%） |
| 低算力 + 想补高频细节（MDCT 域） | Hetero-DE（Ding 2027） | 35.7 MMACs，多层交叉注意力 + AG + 对抗训练；仅 A4BS 单基准，无 RTF |

<!--
如果目标是「把骨导当独立通道出货」，先确认两件事：BC 通道在目标 SNR 段是否真的比 AC 干净（QuaSE 的质量自评估可以给出运行时答案），以及训练数据里是否建模了耳内 / 骨导通道的噪声泄漏（PAS-SE 的配置 A 是最常见的失败方式）。选型时还要注意两个常被忽略的工程事实：① 骨导传感器的有效带宽与佩戴位置强相关（DenGCAN 的 A4BS 覆盖喉、头顶、髁突、外耳道四个位置，主结果只用喉部）；② 多数论文的测试集是合成噪声，真实噪声下需要额外微调（DenGCAN 用 20 人录制的 7 h 真实 AC/BC 噪声做了微调）。
-->

---
kicker: Takeaway
class: compact
---

## 三条结论

<div class="wiki-grid three">
<WikiPanel title="融合的位置比权重更重要">

从输入拼接、注意力软选择、滤波器系数到训练动力学，每一步都在换「在哪里融合」这个问题；权重只是每个位置上的实现细节。Hetero-DE 进一步把融合拆到每个编码层的交叉注意力。

</WikiPanel>
<WikiPanel title="骨导是互补，不是替代">

BC-only 的 CER 是 88.0%，融合后降到 24.8%。骨导的价值集中在低 SNR、抗干扰说话人与零硬件增量三点上。

</WikiPanel>
<WikiPanel title="算力与质量尚未收敛">

35.7 MMACs/s 到 2.60 GMACs/s 跨约 73 倍，而 16 篇里有 8 篇不报任何复杂度数字——「轻量」目前无法互相验证。

</WikiPanel>
</div>

<div class="wiki-meta">数据来源：本 wiki 的 16 个 sources 页面与 raw/papers 全文；跨论文数字不可直接比较，引用时请注明出处年份与测试条件。</div>

<!--
下一步可读的方向：① BC-AC 融合目前没有统一的公开基准，ESMB / A4BS / ABCS 各自为政；② 生成式路线（扩散条件生成）在本谱系里只有零散工作，尚未与判别式融合在同一基准上对比；③ 耳内麦 + 骨导加速度计 + 外侧麦的三路融合尚无人做。
-->

---
kicker: References
class: dense
---

## 参考文献

<div class="wiki-refs">
<WikiRef n="1" href="../../wiki/sources/tagliasacchi-2020-seanet.md" text="Tagliasacchi, Li, Misiunas &amp; Roblek. SEANet — A Multi-modal Speech Enhancement Network. INTERSPEECH 2020." />
<WikiRef n="2" href="../../wiki/sources/wang-2022-fusing-bc-ac-complex-domain-se.md" text="Wang, Zhang &amp; Wang. Fusing BC and AC Sensors for Complex-Domain Speech Enhancement. IEEE/ACM TASLP, 30:3134–3143, 2022." />
<WikiRef n="3" href="../../wiki/sources/he-2025-vibomni.md" text="He, Guo, Hou &amp; Yan. VibOmni — Towards Scalable Bone-Conduction Speech Enhancement on Earables. arXiv:2512.02515, 2025." />
<WikiRef n="4" href="../../wiki/sources/kuang-2024-lightweight-speech-enhancement-bone-air.md" text="Kuang, Yang &amp; Yang. A Lightweight Speech Enhancement Network Fusing Bone- and Air-Conducted Speech. JASA, 156(2):1355–1366, 2024." />
<WikiRef n="5" href="../../wiki/sources/liu-2025-robust-fusion-bc-ac-attention.md" text="Liu, Chen &amp; Yin. Robust Fusion of Bone and Air-Conducted Sensors with Adaptive Temporal-Frequency Attention. ICASSP 2025." />
<WikiRef n="6" href="../../wiki/sources/kuang-2025-low-complexity-bc-speech-enhancement.md" text="Kuang, Yang, Wang &amp; Yang. Low-Complexity BC-Aided Speech Enhancement Leveraging Sub-Band and Full-Band Architecture. Applied Acoustics, 236:110924, 2025." />
<WikiRef n="7" href="../../wiki/sources/wang-2025-multi-modal-deep-filtering-bc.md" text="Wang, Kuang, Li, Yang, Bai &amp; Liu. Multi-Modal Deep-Filtering-Based Speech Enhancement via Bone-Conducted Speech. ICSPCC 2025." />
<WikiRef n="8" href="../../wiki/sources/zhang-2025-mbenet.md" text="Zhang, Feng, Liu, Zhang &amp; Li. MBENet — Bone-Conduction and Air-Conduction Fusion Network for Target Speaker Extraction. ASRU 2025." />
<WikiRef n="9" href="../../wiki/sources/wu-2026-dbmif-multimodal-fusion.md" text="Wu, Zheng, Zhang, Zhang, Zheng, Yang, Yan &amp; Yin. DBMIF — A Deep Balanced Multimodal Iterative Fusion Framework for AC/BC Speech Enhancement. Applied Intelligence, 2026." />
<WikiRef n="10" href="../../wiki/sources/heitkaemper-2025-bcs-speech-enhancement-earbuds.md" text="Heitkaemper, Caroselli, McKinnon, Narayanan &amp; Howard. BCS-Guided Speech Enhancement for Voice Assistant on Earbuds. ICASSP 2025." />
<WikiRef n="11" href="../../wiki/sources/cheng-2023-speaker-independent-bc-spectral-enhancement.md" text="Cheng, Dou, Zhou, Wang &amp; Tao. Speaker-Independent Spectral Enhancement for Bone-Conducted Speech. Algorithms, 16(3):153, 2023." />
<WikiRef n="12" href="../../wiki/sources/li-2024-two-stage-bc-quality-restoration.md" text="Li, Yang &amp; Yang. A Two-Stage Approach to Quality Restoration of Bone-Conducted Speech. IEEE/ACM TASLP, 2024." />
<WikiRef n="13" href="../../wiki/sources/han-2026-quality-aware-earable-se.md" text="Han, Yan, Wang, Huang, Feng &amp; Yang. QuaSE — Quality-Aware Earable Dual-Microphone Speech Enhancement. ACM IMWUT, 10(2), Article 40, 2026." />
<WikiRef n="14" href="../../wiki/sources/ohlenbusch-2026-pas-se.md" text="Ohlenbusch, Kegler &amp; Stamenovic. PAS-SE — Personalized Auxiliary-Sensor Speech Enhancement for Voice Pickup in Hearables. ICASSP 2026." />
<WikiRef n="15" href="../../wiki/sources/ding-2027-heterogeneous-dual-encoder.md" text="Ding, Jia, Yang &amp; Yang. Low-Complexity Heterogeneous Dual-Encoder Network with Multiple-Stage Fusion for Bone Conduction-Aided Speech Enhancement. Computer Speech &amp; Language, 2027." />
<WikiRef n="16" href="../../wiki/sources/liu-2026-focusme.md" text="Liu, Liu, Zou, Zeng, Li &amp; Shi. FocusMe — Bone-Conduction-Guided Speech Enhancement in Challenging Acoustic Scenarios. arXiv:2612.34137, 2026." />
</div>

<!--
点击文献标题打开本 wiki 的 sources 页面（wiki/sources/<slug>.md），页面内含该论文的 Zotero 条目链接；架构页图注里的编号跳到本页对应条目。第 10 篇另有同系统的美国专利 US20260073929A1（2026 公开），其架构与 ICASSP 论文一致；第 3 篇是 MobiSys 2023 系统的 2025 扩展版。各模型页配图下方的图注已标注对应论文与图号。
-->
