---
theme: '@llm-wiki/slidev-theme'
title: ICCRN 算法架构演进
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

<div class="wiki-meta">SPEECH ENHANCEMENT · INPLACE-CRN LINEAGE · 2021—2025</div>

# ICCRN 算法架构演进

<div class="wiki-lead">六个模型，一条主线：inplace 卷积保住了逐频点分辨率，却丢掉了全频带建模能力；六篇论文用三条路径补回来，并延伸到多通道与回声消除。</div>

<div class="wiki-route-board">
<WikiPanel title="① 倒谱域变换 CFB">ICCRN · ICSE · ICCRN+ · ICCRN-BWE</WikiPanel>
<WikiPanel title="② 并联全局 SSM">SICRN</WikiPanel>
<WikiPanel title="③ 稠密非 U-Net">ICCRN+</WikiPanel>
</div>

<!--
本 PPT 覆盖 inplace-CRN 谱系的六个模型：IGCRN（Interspeech 2021）、ICCRN（ICASSP 2023）、ICSE（ICASSP 2023 Clarity Challenge）、SICRN（ICASSP 2024）、ICCRN+（IEEE/ACM TASLP 2025）、ICCRN-BWE（Interspeech 2025）。每个模型统一按「模型架构 / 输入输出 / 损失函数 / 消融实验」四块展开。所有数字来自 wiki 的 sources 页面，未做跨论文的数值合并。
-->

---
kicker: Lineage
class: dense
---

## 六个节点，三条补全路径

<div class="wiki-grid three">
<WikiPanel title="IGCRN · 2021">双通道增强：6 × inplace GLU + 通道共享 Bi-LSTM + 双解码器。1.4 M / 19.9 G。</WikiPanel>
<WikiPanel title="ICCRN · 2023">用 CFB 换掉 GLU，把全频带建模搬进倒谱域。0.46 M / 2.09 G。</WikiPanel>
<WikiPanel title="ICSE · 2023">扁平 4 × [CFB → T-chLSTM]，5 ms 延迟，助听器 MISO。4.15 M / 140 G。</WikiPanel>
<WikiPanel title="SICRN · 2024">换一条路：S4ND 全局分支与 inplace 卷积并联。2.16 M / 4.24 G/s。</WikiPanel>
<WikiPanel title="ICCRN+ · 2025">去掉 U-Net：9 个 CFB 稠密连接 + 双轴 LSTM。0.55 M / 3.2 G。</WikiPanel>
<WikiPanel title="ICCRN-BWE · 2025">复用 ICCRN 做 0–2 kHz 子带带宽扩展，配 GAN 判别器。生成器 0.46 M。</WikiPanel>
</div>

<!--
三条补全路径：① 倒谱域变换（CFB）——ICCRN / ICSE / ICCRN+ / ICCRN-BWE；② 并联全局状态空间分支（S4ND）——SICRN；③ 稠密的非 U-Net 拓扑——ICCRN+。这六个模型之外，ICCRN 还被改造成回声路径预测器（Interspeech 2024），并由 ICSE / ICCRN+ 落到多通道与双耳部署，见第 07 节。注意六个模型用了四个互不相交的基准（TIMIT + NOISEX-92 双通道 / WSJ0 SI-84 + Auditec / DNS 2020 / 100k KEMAR 双耳），指标口径也不同（SDR vs SI-SDR vs SI-SNR，STOI vs MBSTOI），跨论文的数字不可直接比较。
-->

---
kicker: Thesis
---

## inplace 卷积：得到什么，付出什么

<div class="wiki-grid three">
<WikiPanel title="得到">频率维 stride = 1，每个频点独立处理：逐频点的空间/双耳线索不会被下采样混叠；通道共享 LSTM 只需隐藏维 64。</WikiPanel>
<WikiPanel title="代价">没有频率下采样，就没有全频带建模能力。IGCRN 的单通道表现因此偏弱，混响与多干扰源场景同样吃力。</WikiPanel>
<WikiPanel title="补全">① 倒谱域变换 CFB；② 并联全局 SSM（S4ND）；③ 稠密非 U-Net 拓扑。三条路径互不重叠，都在保留 inplace 的前提下找回全频带信息。</WikiPanel>
</div>

<WikiFigure src="../../raw/papers/liu-2023-iccrn/figures/d3f5dc251edbce021ab9910ab93b00dfaddca05fa19a38a88dd31806caa0a8d4.jpg" alt="ICCRN 图 1：噪声语音的频谱与对应的倒谱" ref="2" caption="Liu &amp; Zhang, ICASSP 2023 · Fig. 1" />

<!--
这是整条谱系的论证起点：IGCRN 的下采样消融（Table 5）证明 inplace 是双通道增强的主要增益来源；ICCRN 论文则明确指出 IGCRN 丢掉频率下采样后「单通道性能偏弱」，因此必须换一种方式补回全频带建模能力。倒谱域的稀疏性正是 ICCRN 选择 CFB 的动机：语音的激励/声道分解在倒谱域分离为低倒谱段的谱包络与高倒谱段的基音峰，而多数噪声不具备这种结构。
-->

---
kicker: 01 / 06 · Interspeech 2021
layout: default
class: chapter
---

# IGCRN

<div class="wiki-lead">Inplace Gated CRN：把「DOA 估计 → 波束形成 → 后置滤波」的三段式流程，装进一个端到端网络。</div>

<div class="wiki-grid two">
<WikiPanel title="2021 · 配置">


- 6 × inplace GLU 编码器 + 6 × inplace TGLU 解码器
- 通道共享 Bi-LSTM（隐藏 64），256 个频点复用同一套权重
- 1.4 M 参数 / 19.9 G MACs
</WikiPanel>
<WikiPanel title="出发点">多通道增强任务有自身的流形结构：传统波束形成是逐频点做空间滤波，而标准 CRN 的频率下采样卷积会把空间线索和谱模式混在一起。</WikiPanel>
</div>

<!--
Liu & Zhang, Interspeech 2021（arXiv 2107.11968）。作者为内蒙古大学刘金江、张学良。
-->

---
kicker: IGCRN · Architecture
---

## <span class="wiki-model">IGCRN</span>三段式波束形成流程的神经网络版

<div class="wiki-grid split">
<WikiFigure class="wiki-split-figure" src="../../raw/papers/liu-2021-igcrn/figures/eb310a979fe02b2cfeb0651b57a4923a89bccc13d26f03875558cfbf9d8e361e.jpg" alt="IGCRN 架构图（Fig. 2）" ref="1" caption="Liu &amp; Zhang, Interspeech 2021 · Fig. 2" />
<div>
<WikiPanel title="对应关系">


- **inplace 编码器（6 × iGLU）** → 对应 DOA 估计 / 空间线索提取
- **通道共享 Bi-LSTM** → 对应逐频点波束形成，一套权重复用于全部频点
- **inplace 解码器（6 × iTGLU + skip）** → 对应后置滤波
- **两个并行解码器**：幅度（掩码 + 映射）与相位
</WikiPanel>
<WikiPanel title="核心算子">


$$Y=\operatorname{ELU}\!\big(\operatorname{BN}(\operatorname{iConv}(X)\otimes\operatorname{Sigmoid}(\operatorname{iConv}(X)))\big)$$

频率维 stride = 1，频点数全程保持 256；LSTM 隐藏维因此只需 64。
</WikiPanel>
</div>
</div>

<!--
「模型复用」的依据：同一指向的逐频点时延在各频率上相同（只有相位补偿不同，而 LSTM 通过时延本身就能分析空间线索），所以一套 LSTM 权重可以覆盖全部 256 个频点。作者同时强调三段只是类比——端到端网络学到的是合适的中间表示，而不是手工接口。
-->

---
kicker: IGCRN · Input / Output
class: dense
---

## <span class="wiki-model">IGCRN</span>双通道实虚部进，幅度与相位出

<div class="wiki-grid two">
<div>
<WikiPanel title="输入 / 输出 / 目标">


- **输入**：16 kHz 双通道波形 → STFT（32 ms 帧 / 16 ms 移，sqrt-Hann，512 点 DFT，256 频点）；两通道实虚部堆叠后由 iGLU1 投影。
- **输出**：幅度解码器给出 $A_{\text{msk}}$ 与 $A_{\text{map}}$，相位解码器给出实虚部；合成 $X_{\text{est}}=A_{\text{est}}\otimes P_{\text{est}}$ 后 iSTFT 回波形。
- **目标**：掩码 + 映射 + 相位：高 SNR 下掩码直接复用输入特征，低 SNR 下映射分支更稳，两者互补。
</WikiPanel>
<WikiPanel title="合成公式">


$$A_{\text{est}}=A_{\text{msk}}\otimes A_{\text{nsy}}+A_{\text{map}}$$
$$P_{\text{est}}=\frac{P_{\text{est}_r}+jP_{\text{est}_i}}{\sqrt{P_{\text{est}_r}^2+P_{\text{est}_i}^2}}$$
</WikiPanel>
</div>
<div>
<WikiPanel title="逐层张量形状">


| 层 | 输入 | 超参 | 输出 |
|---|---|---|---|
| iGLU1 | [B, 2, 256, T] | 5×1, s=1, 64 | [B, 64, 256, T] |
| iGLU2–6 | [B, 64, 256, T] | 5×1, s=1, 64 | [B, 64, 256, T] |
| reshape | [B, 64, 256, T] | — | [B·256, T, 64] |
| Bi-LSTM ×2 | [B·256, T, 64] | hidden 64 | [B·256, T, 128] |
| linear | [B·256, T, 128] | (128, 64) | [B·256, T, 64] |
| reshape | [B·256, T, 64] | — | [B, 64, 256, T] |
| iTGLU6–2 | [B, 128, 256, T] | 5×1, s=1, 64 | [B, 64, 256, T] |
| iTGLU1 | [B, 128, 256, T] | 5×1, s=1, 64 | [B, 2, 256, T] |
</WikiPanel>
</div>
</div>

<!--
论文正文说明输入特征是「两通道 STFT 的实部与虚部沿通道维拼接」，即 4 通道，由 iGLU1 投影到 2 通道；但架构表把 iGLU1 的输入记为 [B, 2, 256, T]。此处保留原表并在此标注该不一致，不做单方面修正。解码器用 skip 连接（把第 i 个 iTGLU 的输出与第 i−1 个的输入拼接），所以 iTGLU 的输入通道数是 128。
-->

---
kicker: IGCRN · Loss
---

## <span class="wiki-model">IGCRN</span>Phasen 压缩幅度 RI 损失

$$\mathcal{L}=\frac{1}{F}\sum_{i=1}^{F}\left(A_s[i]^{1/3}-A_{\text{est}}[i]^{1/3}\right)^2$$
$$+\ \frac{1}{F}\sum_{i=1}^{F}\left(A_s[i]^{1/3}\otimes P_{s_r}[i]-A_{\text{est}}[i]^{1/3}\otimes P_{\text{est}_r}[i]\right)^2$$
$$+\ \frac{1}{F}\sum_{i=1}^{F}\left(A_s[i]^{1/3}\otimes P_{s_i}[i]-A_{\text{est}}[i]^{1/3}\otimes P_{\text{est}_i}[i]\right)^2$$

<div class="wiki-note">$A_s/A_{\text{est}}$：干净 / 估计幅度；$P_{s_r},P_{s_i}$：相位的实部与虚部；$\otimes$ 为逐元素相乘；$F$ 为频点数（256）。</div>

<div class="wiki-grid three">
<WikiPanel title="为什么压缩到 1/3 次幂">立方根压缩让低能量频点也参与优化，避免损失被高能量频点主导。</WikiPanel>
<WikiPanel title="三项分别约束什么">压缩幅度、压缩幅度 × 相位实部、压缩幅度 × 相位虚部——相当于在压缩域做 RI 映射，幅度与相位解耦。</WikiPanel>
<WikiPanel title="训练设置">Adam，lr 2×10⁻⁴，batch 4；AISHELL-1 训练 29 h，TIMIT 测试；NOISEX-92 12 种噪声训练，white / destroyerops / babble 测试；SNR −3 / 0 / 3 dB。</WikiPanel>
</div>

<!--
损失取自 Yin et al. 2020（Phasen）的式 (7)。它与 IGCRN 的训练目标配套：网络同时预测幅度（掩码 + 映射）与相位实虚部，因此损失也要在「压缩幅度」和「压缩幅度 × 相位分量」两个层面同时约束。房间仿真用镜像法，房间 5×5×3 m，双麦克风间距 2 cm，训练 9 个声源位置、测试 17 个（含未见 DOA）。
-->

---
kicker: IGCRN · Ablation
class: dense
---

## <span class="wiki-model">IGCRN</span>消融：inplace 架构的贡献远大于训练目标

<div class="wiki-lead">左：换训练目标（−3 dB，三种测试噪声）。右：加回频率下采样（−3 dB babble）。</div>

<div class="wiki-grid two">
<div>
<WikiPanel title="训练目标消融（Table 3）">


| 方法 | STOI 白/舰舱/鸡尾酒 | PESQ | SDR |
|---|---|---|---|
| noisy | 0.64 / 0.61 / 0.58 | 1.29 / 1.46 / 1.49 | −3 / −3 / −3 |
| GCRN(CS) | 0.85 / 0.84 / 0.85 | 2.35 / 2.54 / 2.59 | 3.4 / 3.5 / 3.3 |
| GCRN(Msk+Ps) | 0.90 / 0.87 / 0.85 | 2.74 / 2.75 / 2.62 | 11.6 / 10.0 / 8.5 |
| GCRN(Msk+Map+Ps) | 0.90 / 0.88 / 0.87 | 2.89 / 2.87 / 2.77 | 11.8 / 11.3 / 10.4 |
| **IGCRN** | **0.94 / 0.95 / 0.96** | **3.36 / 3.68 / 3.75** | **15.6 / 18.6 / 19.2** |

预测幅度与相位分开（Msk+Ps）优于直接映射复谱（CS）；再叠加幅度映射项进一步提升。
</WikiPanel>
</div>
<div>
<WikiPanel title="频率下采样扫描（Table 5）">


| 方法 | STOI | PESQ | 参数 (M) | MAC (G) |
|---|---|---|---|---|
| noisy | 0.583 | 1.49 | — | — |
| GCRN | 0.847 | 2.59 | 71.8 | 28.8 |
| **IGCRN64** | **0.968** | **3.83** | **1.4** | **19.9** |
| IGCRN80 | 0.982 | 4.02 | 2.3 | 31.1 |
| IGCRN64-1DS | 0.982 | 3.94 | 3.5 | 32.1 |
| IGCRN64-2DS | 0.981 | 3.91 | 9.5 | 53.3 |
| IGCRN64-3DS | 0.974 | 3.73 | 24.1 | 85.3 |
| IGCRN64-4DS | 0.961 | 3.58 | 82.5 | 149.5 |
| IGCRN64-5DS | 0.954 | 3.52 | 316.3 | 277.8 |
| IGCRN64-6DS | 0.949 | 3.51 | 777.3 | 430.8 |
</WikiPanel>
</div>
</div>

<!--
右表是论文里最有力的证据：每加一次下采样，通道数翻倍、复杂度上升一个量级，性能却单调下降。IGCRN64-6DS 的参数量是 IGCRN64 的 556 倍、MAC 是 22 倍，STOI 反而从 0.968 掉到 0.949。IGCRN80 把通道从 64 加宽到 80 以对齐 1DS 的 MAC，仍然在 STOI 与 PESQ 上都更好，说明「加宽 inplace 模型」比「重新引入下采样」更省参数。论文另有 DOA 扫描（Table 4）：从 0° 到 90°，IGCRN 在每个 DOA 上都优于给定真实 DOA 的 MVDR 与 GCRN。
-->

---
kicker: 02 / 06 · ICASSP 2023
layout: default
class: chapter
---

# ICCRN

<div class="wiki-lead">Inplace Cepstral CRN：把全频带建模搬进倒谱域，用一个 CFB 换掉 GLU。</div>

<div class="wiki-grid two">
<WikiPanel title="2023 · 配置">


- U-Net 骨架：5 个 CFB 编码器 + 5 个 CFB 解码器
- 倒谱分支：rFFT → 倒谱 LN → 倒谱通道 BLSTM
- 0.46 M 参数 / 2.09 G MACs（神经 1.94 G + FFT 0.15 G）
</WikiPanel>
<WikiPanel title="论文动机">直接点名 IGCRN 的软肋：丢弃频率下采样等于丢弃全频带建模能力，所以单通道表现偏弱；ICCRN 把 GLU 换成 Cepstral Frequency Block，在倒谱空间里补回这部分能力。</WikiPanel>
</div>

<!--
Liu & Zhang, ICASSP 2023。
-->

---
kicker: ICCRN · Architecture
---

## <span class="wiki-model">ICCRN</span>U-Net 骨架 + 倒谱域 CFB

<div class="wiki-grid split">
<div>
<WikiPanel title="流程">


- 输入 $[B,2,F=160,T]$ → F-chBLSTM 投影到 $c=20$ 通道
- 编码器：5 个 CFB 顺序堆叠，$f$ 全程保持 160，无频率下采样
- 瓶颈：2 层 T-chLSTM（隐藏 $2c$）产生掩码，与编码器输出相乘
- 解码器：5 个 CFB 处理「掩码特征 + skip 特征」
- 输出：T-chLSTM 精修时间维 → 1×1 卷积压回 2 通道（估计的实虚部）
</WikiPanel>
<WikiPanel title="指标">


| 项 | 值 |
|---|---|
| 参数 | 0.46 M |
| MAC | 2.09 G |
| 因果 | 全因果 |
| $f$ | 160 全程 |
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/liu-2023-iccrn/figures/b78acf3d0bc11bceeff9039178d18aaf8bd657e876b235079d7ee227ec209696.jpg" alt="ICCRN 实现架构（Fig. 3）" ref="2" caption="Liu &amp; Zhang, ICASSP 2023 · Fig. 3" />
</div>

<!--
与 IGCRN 的差别只有两处：GLU 换成 CFB、通道维从 64 降到 c = 20。inplace 的部分完全继承——没有频率下采样，通道 LSTM 逐频点独立处理。参数量只有 DPCRN 的一半左右、DCCRN 的八分之一，主要来自「不下采样就不需要通道扩张」。
-->

---
kicker: ICCRN · Core Module
class: dense
---

## <span class="wiki-model">ICCRN</span>CFB：任务分割门 + 倒谱单元 + TF 残差

<WikiFigure wide src="../../raw/papers/liu-2023-iccrn/figures/3e6ba05bde3daf360d53cc18c4ec6214b4b956971227ab629b14c74049135d2a.jpg" alt="Cepstral Frequency Block 与倒谱单元（Fig. 2）" ref="2" caption="Liu &amp; Zhang, ICASSP 2023 · Fig. 2" />

<div class="wiki-grid three">
<WikiPanel title="任务分割门">LN → Conv1×1 → Sigmoid 生成门 $g$；特征经 Conv1×1 投影后与 $g$ 相乘分给倒谱分支，残差 $(1-g)$ 留给 TF 分支。</WikiPanel>
<WikiPanel title="倒谱单元">逐通道逐帧 rFFT 进入倒谱域 → 倒谱 LN → 倒谱通道 BLSTM → iFFT 回到 TF 域。</WikiPanel>
<WikiPanel title="TF 残差分支">LN → Conv3×1 直接在 TF 域处理残差。语音在倒谱域稀疏，而音调/窄带噪声在频域更稀疏，两域互补。</WikiPanel>
</div>

$$\operatorname{LN}(x)=\frac{x-\mathbb{E}_{c,f}[x]}{\sqrt{\operatorname{Var}_{c,f}[x]+\varepsilon}}\odot\gamma+\beta,\quad \gamma,\beta\in\mathbb{R}^{c\times f}$$

<div class="wiki-note">倒谱域的乘法等价于频域的循环卷积，因此学到的 $\gamma$ 相当于一组 160 抽头的全尺寸频率滤波器——这解释了为什么只保留倒谱 LN（去掉 BLSTM）也能带来明显增益。</div>

<!--
倒谱 LN 的统计量 E 与 Var 在通道维和倒谱维上联合计算，用来稳住不同倒谱段之间差异极大的能量分布。选经典 FFT 而不是可学习变换有三条理由：DFT 正交、系数相互独立、不引入数据集偏置；倒谱频点有清晰的物理顺序（低→高倒谱），便于分析与调参；FFT 无参数且复杂度线性对数——此处只花 0.15 G MAC，而 DFT 或神经变换约需 0.95 G MAC。倒谱通道 BLSTM 把倒谱频点当作序列处理，使网络知道自己在滤哪一段倒谱，替代了「把倒谱切成 ≥10 个子带各配一个 3×1 卷积」的高成本做法。
-->

---
kicker: ICCRN · Input / Output
class: dense
---

## <span class="wiki-model">ICCRN</span>噪声复谱进，干净复谱出

<div class="wiki-grid two">
<WikiPanel title="输入 / 输出 / 目标 / 一致性">


- **输入**：16 kHz 波形 → STFT（20 ms Hamming，50% 重叠，160 频点）→ 实虚部堆叠为 2 通道 $[B,2,160,T]$；全因果，不引用未来帧。
- **输出**：1×1 卷积回到 2 通道，即估计的实部与虚部，再 iSTFT 回波形。
- **目标**：复谱映射（CSM）：直接把噪声复谱映射到干净复谱，而不是估计掩码。
- **一致性**：估计谱先 iSTFT、再 STFT 回 TF 域，之后才计算损失，以缓解 STFT 不一致问题。
</WikiPanel>
<div>
<WikiPanel title="复杂度对比（Table 2）">


| 模型 | MAC (G) | 参数 (M) |
|---|---|---|
| GCRN | 2.42 | 9.77 |
| DPCRN | 3.18 | 0.81 |
| DCCRN | 5.59 | 3.67 |
| **ICCRN** | **2.09** | **0.46** |

ICCRN 的神经部分 1.94 G MAC，FFT 变换 0.15 G MAC；inplace 设计省掉了下采样带来的通道扩张。
</WikiPanel>
</div>
</div>

<!--
与 FFC-SE（同为 FFT 域处理）的差别：FFC-SE 在 FFT 域用 1×1 卷积，适合「缺乏共享模式」的图像内容，而语音谱的倒谱模式相当固定，因此 ICCRN 改用倒谱 BLSTM 建模短时与长时模式；此外 ICCRN 用 LayerNorm 而非 BatchNorm，且保持因果与短窗。
-->

---
kicker: ICCRN · Loss
---

## <span class="wiki-model">ICCRN</span>实部 + 虚部 + 幅度的加权 L1

$$\mathcal{L}=\|\mathcal{R}(\hat S)-\mathcal{R}(S)\|_1+\|\mathcal{I}(\hat S)-\mathcal{I}(S)\|_1+\alpha\,\|\,|\hat S|-|S|\,\|_1,\quad \alpha=2$$

<div class="wiki-note">$\mathcal{R}(\cdot)/\mathcal{I}(\cdot)$：实部与虚部；$|\cdot|$：幅度；$\alpha=2$ 用于强调幅度误差。损失在「iSTFT → STFT」往返之后的 TF 域上计算。</div>

<div class="wiki-grid three">
<WikiPanel title="为什么加幅度项">纯 RI 的 L1 对幅度不敏感；加上 $\alpha=2$ 的幅度项后，低 SNR 下的可懂度指标（STOI）提升最明显。</WikiPanel>
<WikiPanel title="为什么做往返">网络输出的谱不一定满足 STFT 一致性，先 iSTFT 再 STFT 可以把不一致的部分显式暴露给损失。</WikiPanel>
<WikiPanel title="训练设置">WSJ0 SI-84（77 说话人训练，6 人做未见说话人测试）；约 126 h、10 000 种非语音噪声；SNR 从 {−5…0} dB 均匀采样；AdamW，lr 0.001，batch 24，DDP。</WikiPanel>
</div>

<!--
公平性处理：DCCRN(CSM) 与 DPCRN(CSM) 两个基线使用与 ICCRN 完全相同的复谱映射损失，避免把损失差异算成架构差异。测试用 Auditec CD 的 babble 与 cafeteria，SNR 为 −5 / 0 / 5 dB（其中 5 dB 未在训练中出现）；验证用 −5 dB 的 NOISEX-92（不含 babble）。
-->

---
kicker: ICCRN · Ablation
class: dense
---

## <span class="wiki-model">ICCRN</span>消融：倒谱分支是主力，TF 分支只是补充

<div class="wiki-lead">STOI (%)，WSJ0 SI-84 + Auditec 噪声，−5 / 0 / +5 dB。</div>

| 方法 | Babble −5 | 0 | +5 | Cafeteria −5 | 0 | +5 |
|---|---|---|---|---|---|---|
| Mixture | 58.50 | 70.35 | 81.18 | 57.52 | 69.86 | 81.06 |
| IGCRN | 77.38 | 88.98 | 94.25 | 75.73 | 88.32 | 93.84 |
| GCRN | 80.98 | 90.74 | 94.64 | 77.95 | 89.17 | 94.08 |
| DCCRN(CSM) | 81.72 | 91.03 | 94.93 | 80.30 | 90.39 | 94.57 |
| DPCRN(CSM) | 83.21 | 91.76 | 95.39 | 80.03 | 90.36 | 94.68 |
| **ICCRN** | **84.48** | **92.36** | **95.81** | **80.73** | **90.84** | **94.95** |
| ICCRN(−freq) | 83.21 | 91.91 | 95.62 | 80.14 | 90.54 | 94.83 |
| ICCRN(−ceps) | 74.12 | 86.82 | 93.19 | 72.76 | 86.25 | 92.72 |
| ICCRN(cepsLN) | 78.35 | 89.57 | 94.45 | 76.17 | 88.52 | 93.73 |

<div class="wiki-grid three">
<WikiPanel title="−ceps 最差">−5 dB babble：STOI 74.12 vs 84.48，PESQ 1.793 vs 2.231。倒谱分支的贡献远大于 TF 的 Conv3×1。</WikiPanel>
<WikiPanel title="−freq 仍然强">去掉 TF 分支后 STOI 83.21，仍高于全部基线——TF 分支是补充，不是主力。</WikiPanel>
<WikiPanel title="cepsLN 意外有效">只留倒谱 LN（去掉 BLSTM）就把 −ceps 拉回 +4.23 pp STOI / +0.154 PESQ。</WikiPanel>
</div>

<!--
对应 PESQ（−5 / 0 / +5 dB，babble）：ICCRN 2.231 / 2.818 / 3.242，ICCRN(−freq) 2.134 / 2.752 / 3.217，ICCRN(−ceps) 1.793 / 2.455 / 2.973，ICCRN(cepsLN) 1.947 / 2.625 / 3.079；cafeteria 分别为 2.257 / 2.737 / 3.172、2.085 / 2.689 / 3.126、1.900 / 2.491 / 2.949、1.961 / 2.578 / 3.017。论文另有一组「补回被破坏的频谱」实验：删掉干净语音的 1–3 kHz 并用 −5 dB 白噪声替换，ICCRN 能从谱上下文更精确地重建细结构，作者归因于倒谱域基音峰的稀疏性与可区分性。
-->

---
kicker: 03 / 06 · ICASSP 2023 Clarity Challenge
layout: default
class: chapter
---

# ICSE

<div class="wiki-lead">Inplace Cepstral Network：把 ICCRN 的 CFB 搬到 5 ms 延迟的助听器场景，去掉编码器/解码器。</div>

<div class="wiki-grid two">
<WikiPanel title="2023 · 配置">


- Conv5×1 → 4 × [CFB(128) → concat → T-chLSTM(128)] → Conv5×1
- 6 麦克风输入、单耳输出，同一套权重复用于两只耳朵
- 4.15 M 参数 / 140 G MACs（每只耳朵）
</WikiPanel>
<WikiPanel title="设计教训">从 CEC2 冠军 TF-GridNet 得到：结构简洁、稠密连接少、层数少，因此同样显存下 LSTM 单元可以更大。IGCRN 在这个任务上的两个困难是空间稀疏性低（混响 + 多干扰源）与缺少全频带建模。</WikiPanel>
</div>

<!--
Liu & Zhang, ICASSP 2023 Clarity Challenge（助听器语音增强）。
-->

---
kicker: ICSE · Architecture
class: dense
---

## <span class="wiki-model">ICSE</span>扁平主干：4 × [CFB → concat → T-chLSTM]

<WikiFigure wide src="../../raw/papers/liu-2023-inplace-cepstral-clarity-challenge/figures/d53149f0a14a5f4730cbfc3922369a3ea6fcb7568f4f2517722415afa548687c.jpg" alt="ICSE 模型、CFB 与倒谱单元（Fig. 3）" ref="3" caption="Liu &amp; Zhang, ICASSP 2023 · Fig. 3" />

<div class="wiki-lead">Conv5×1（12 → 128）→ 4 × [CFB(128) → concat → T-chLSTM(128)] → Conv5×1</div>

<div class="wiki-grid three">
<WikiPanel title="CFB 内部">Conv1×1 生成块输入特征；LN → Conv → Sig 产生掩码 $g$。$g$ 支路走 LN → F-chBLSTM(128)，互补的 $(1-g)$ 走倒谱单元，两支相加。</WikiPanel>
<WikiPanel title="倒谱单元">逐通道逐帧 rFFT（256 → 129 个倒谱频点），复数堆成 RI（128 → 256 通道），LN → Conv3×1，再重建复数并 irFFT 回 256。</WikiPanel>
<WikiPanel title="设计动机">无编码器/解码器、无频率下采样：CFB 提供全频带（倒谱）建模，通道 LSTM 提供逐频点空间滤波，正是纯 inplace 的 IGCRN 缺的那一半。</WikiPanel>
</div>

<!--
所有卷积输出通道与每个方向的 LSTM 隐藏维都是 128。与 ICCRN 相比，ICSE 的倒谱单元用 Conv3×1 而不是倒谱 BLSTM（ICCRN+ 的 CFB 又换回了倒谱 chBLSTM）。
-->

---
kicker: ICSE · Input / Output
---

## <span class="wiki-model">ICSE</span>6 麦克风进，单耳干净谱出

<div class="wiki-grid split">
<div>
<WikiPanel title="输入 / 输出 / 延迟 / 窗">


- **输入**：双耳 BTE 各 3 支麦克风的噪声复谱，实虚部堆叠为 12 通道 $[b,12,256,t]$；22050 Hz，512 点 FFT（≈23 ms），5 ms 帧移，冷启动前置 18 ms 零。
- **输出**：单耳干净复谱；同一套参数复用于另一只耳朵（MISO）。
- **延迟**：系统延迟 = 帧移 = 5 ms。LL-STFT 把延迟与窗长解耦：每帧前 5 ms 对应当前干净信号，其余 18 ms 是对未来的预测。
- **窗**：有效信息集中在帧边缘，常规窗在那里权重很低，因此分析/合成窗初始化为方窗并设为可训练。
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/liu-2023-inplace-cepstral-clarity-challenge/figures/6fb90defb47564055e2640cedff6588963e397b5bc5a33485ffed696f6c9d3b0.jpg" alt="LL-STFT 谱映射策略（Fig. 1）" ref="3" caption="Liu &amp; Zhang, ICASSP 2023 · Fig. 1" />
</div>

<!--
论文另有一张学到的窗曲线：分析窗对当前与前一个 5 ms 权重最大，合成窗对当前 5 ms 的估计权重显著高于对未来的预测。麦克风间距约 7.6 mm（前/中/后三支）。挑战音频以 44.1 kHz 分发，实际处理在 22050 Hz。
-->

---
kicker: ICSE · Loss
---

## <span class="wiki-model">ICSE</span>L1 复谱损失 + wav2vec 感知损失

$$\mathcal{L}=\|S_r-\hat S_r\|_1+\|S_i-\hat S_i\|_1+\|S_a-\hat S_a\|_1+D_W\!\big(\Phi_{w2v}(S),\Phi_{w2v}(\hat S)\big)$$

<div class="wiki-note">$S/\hat S$：干净目标谱与估计谱；下标 $r,i,a$ 分别表示实部、虚部与幅度；$D_W$ 为 Wasserstein 距离；$\Phi_{w2v}$ 为预训练 wav2vec 编码器的嵌入特征。</div>

<div class="wiki-grid three">
<WikiPanel title="三项 L1 管信号保真">实部、虚部、幅度各一个 L1，与 ICCRN 的损失同源，只是把幅度项的权重固定为 1。</WikiPanel>
<WikiPanel title="感知项管听感">用 wav2vec 嵌入的 Wasserstein 距离对齐「信号损失」与「感知质量/可懂度」，直接对应挑战赛的 HASPI / HASQI 指标。</WikiPanel>
<WikiPanel title="训练设置">AdamW，初始 lr 0.002，按 0.7 的速率衰减；官方 6000 个训练场景，扩展数据额外生成 10 000 个 LibriSpeech 混合；所有项联合训练同一个网络，论文未报告权重系数。</WikiPanel>
</div>

<!--
感知损失来自 Hsieh et al.（Interspeech 2021）。作者给出的理由是它「能有效减少信号类损失与感知语音质量/可懂度之间的不一致」。注意：这一项是 ICSE 相对 ICCRN 的新增损失，后面 ICCRN+ 又把它去掉了。
-->

---
kicker: ICSE · Ablation
class: dense
---

## <span class="wiki-model">ICSE</span>只有数据扩展与感知损失两项，没有架构消融

<div class="wiki-lead">两页的挑战赛报告，只对比了 ED（扩展数据）与 PLoss（感知损失）。</div>

| 系统 | Dev SI-SDR | Dev STOI | Dev PESQ | Eval1 HASPI | Eval1 HASQI | Eval2 HASPI | Eval2 HASQI |
|---|---|---|---|---|---|---|---|
| DRC-NET (CEC2) | 5.26 | 0.821 | 2.08 | — | — | — | — |
| ICSE | 4.51 | 0.866 | 2.18 | 0.780 | 0.525 | 0.026 | 0.018 |
| ICSE + ED | 7.02 | 0.897 | 2.25 | — | — | — | — |
| **ICSE + ED + PLoss** | **6.57** | **0.914** | **2.32** | **0.816** | **0.570** | **0.246** | **0.154** |

<div class="wiki-grid three">
<WikiPanel title="数据补上 SI-SDR">ED 把 SI-SDR 从 4.51 拉到 7.02，STOI 0.866 → 0.897。作者把官方数据上的 SI-SDR 缺口归因于对 24 位说话人的过拟合。</WikiPanel>
<WikiPanel title="感知损失换来听感">PLoss 让 STOI 0.897 → 0.914、PESQ 2.25 → 2.32，真实录音 Eval2 的 HASPI 从 0.026 升到 0.246，但 SI-SDR 略降到 6.57。</WikiPanel>
<WikiPanel title="官方排名">扩展数据条目 E028_data 在 Eval1 上以平均 0.693 排名第一；Eval2 平均 0.199，与基线 0.149 同量级。</WikiPanel>
</div>

<!--
官方成绩表中两个 ICSE 条目同属一队：E028_data（Eval1 HASPI 0.816 / HASQI 0.570 / 平均 0.693；Eval2 0.249 / 0.154 / 平均 0.199）与 E028（仅官方数据，0.780 / 0.526 / 0.653；0.026 / 0.019 / 0.022），基线为 0.266 / 0.128 / 0.197 与 0.176 / 0.121 / 0.149。论文表格与官方表格之间有微小舍入差异（Eval2 HASPI 0.246 vs 0.249，Eval1 HASQI 0.525 vs 0.526）。
-->

---
kicker: 04 / 06 · ICASSP 2024
layout: default
class: chapter
---

# SICRN

<div class="wiki-lead">换一条补全路径：把全局状态空间模型（S4ND）与 inplace 卷积并联，用注意力图让全局视野调制局部特征。</div>

<div class="wiki-grid two">
<WikiPanel title="2024 · 配置">


- 主干：inplace conv → SIC block → 2 层 LSTM → 实部 / 虚部两条并行分支
- SIC block：通道对半切，一半 inplace 卷积、一半 S4ND
- 2.16 M 参数 / 4.24 G MACs 每秒 / 0 ms look-ahead
</WikiPanel>
<WikiPanel title="对标准 CRN 的批评">频率下采样会破坏语音固有的特征结构（幅度谱谐波与空间位置信息被混叠），以及卷积层本身缺乏长程时序建模能力。</WikiPanel>
</div>

<!--
Zhao, He & Zhang, ICASSP 2024（arXiv 2402.14225）。与前三个模型不同，SICRN 不用倒谱域变换，而是引入 S4ND（多维状态空间模型）作为全局分支。
-->

---
kicker: SICRN · Architecture
---

## <span class="wiki-model">SICRN</span>SIC block：局部卷积 × 全局 S4ND

<div class="wiki-grid split">
<div>
<WikiPanel title="主干">


- 3×3 inplace conv + BN + ELU → 1 个 SIC block（编码，16 → 32）→ 2 层 LSTM → 实部 / 虚部两条并行分支（各 1 个 SIC block）→ 3×3 inplace conv + BN + tanh
- 两条分支的输出各自乘以第一个 SIC block 的 skip，再拼成复掩码
- 每个 SIC block = 3 层 inplace conv + 4 个 S4ND block；S4ND block = S4ND → ELU → linear → 残差 → BN
</WikiPanel>
<WikiPanel title="注意力调制">


$$\text{ATmap}=\sigma\!\big(C_{1d}(\operatorname{IC}(X_{0\sim c/2}))+X^R_{c/2\sim c}\big)$$
$$X=X^L_{0\sim c/2}\cdot \text{ATmap}$$

通道对半切：前半走 2D inplace conv + 1D conv 得到**局部特征** $X^L$，后半走 S4ND 得到**全局特征** $X^R$；注意力图由两者相加后过 sigmoid 得到，再去调制局部特征。
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/zhao-2024-sicrn/figures/fig1.png" alt="SICRN 系统总览（Fig. 1）" ref="4" caption="Zhao, He &amp; Zhang, ICASSP 2024 · Fig. 1" />
</div>

<!--
论文把 S4ND 描述为「双路模型」，同时捕捉全局频率依赖与长时时间依赖；camera-ready 版本补充说明 S4ND「缺少细致的子带特征信息」，因此与 inplace 卷积的配对是互相补足，而不是单向替代。
-->

---
kicker: SICRN · Input / Output
class: dense
---

## <span class="wiki-model">SICRN</span>波形进，复掩码出

<div class="wiki-grid two">
<WikiPanel title="输入 / 输出 / 因果 / 效率">


- **输入**：16 kHz 波形 → STFT（510 点 DFT，510 点 Hann 窗，160 点帧移）→ 256 维复谱，实虚部堆叠后送入网络。
- **输出**：实部与虚部两条分支各自产生掩码，拼成复掩码后与噪声实虚部相乘，再 iSTFT 回波形。
- **因果**：0 ms look-ahead：只使用当前帧与过去帧，严格因果。
- **效率**：相对 FullSubNet：参数 0.38×、MAC 0.14×、look-ahead 从 32 ms 降到 0 ms。
</WikiPanel>
<div>
<WikiPanel title="效率对比">


| 方法 | 参数 (M) | MACs (G/s) | Look-ahead (ms) |
|---|---|---|---|
| FullSubNet | 5.64 | 30.84 | 32 |
| **SICRN** | **2.16** | **4.24** | **0** |

DNS 测试集上与 FullSubNet 的差距约 0.05 WB-PESQ / 0.04 NB-PESQ / 0.25 STOI / 0.5 dB SI-SDR。
</WikiPanel>
</div>
</div>

<!--
基线包括 NSNet、DTLN、Conv-TasNet、DCCRN-E、PoCoNet 与 FullSubNet，其中 FullSubNet 是主要对比对象（同为因果友好，但需要 32 ms look-ahead）。
-->

---
kicker: SICRN · Loss
---

## <span class="wiki-model">SICRN</span>只有一项：时域 SI-SNR

$$s_{\text{target}}=\frac{\langle\hat s,s\rangle\, s}{\|s\|^2},\quad e_{\text{noise}}=\hat s-s_{\text{target}}$$
$$\mathcal{L}=\mathcal{L}_{\text{si-snr}}=10\log_{10}\frac{\|s_{\text{target}}\|^2}{\|e_{\text{noise}}\|^2}$$

<div class="wiki-note">$\hat s/s$：估计与干净的时域信号（$\hat s,s\in\mathbb{R}^{1\times T}$）；$\|s\|^2=\langle s,s\rangle$ 为信号功率。</div>

<div class="wiki-grid three">
<WikiPanel title="没有第二项">全网只用这一个损失，没有权重系数，也没有谱域项。</WikiPanel>
<WikiPanel title="掩码从不被直接监督">损失作用在 iSTFT 之后的波形上，梯度只能通过增强波形回传到复掩码。</WikiPanel>
<WikiPanel title="训练设置">DNS 2020：500 h 干净语音 / 2150 说话人，180 h 噪声 / 150 类，75% 混响；SNR −5 ~ 20 dB 动态混合；Adam，lr 2×10⁻⁴，验证损失 4 个 epoch 无改进则减半。</WikiPanel>
</div>

<!--
这是整条谱系里最「纯粹」的损失：IGCRN/ICCRN/ICCRN+ 用谱域 L1，ICSE 加了感知项，SICRN 只留时域 SI-SNR。代价是掩码本身没有直接约束，全靠波形层面的尺度不变信噪比。
-->

---
kicker: SICRN · Ablation
class: dense
---

## <span class="wiki-model">SICRN</span>消融：把 S4ND 换回 inplace 卷积（IICRN）

<div class="wiki-lead">DNS 合成测试集，150 条 × {混响, 无混响}，SNR 0 ~ 20 dB。</div>

| 方法 | WB-PESQ | NB-PESQ | STOI (%) | SI-SDR (dB) |
|---|---|---|---|---|
| **混响** | | | | |
| Mixture | 1.822 | 2.753 | 86.62 | 9.033 |
| IICRN | 2.797 | 3.378 | 91.71 | 14.929 |
| **SICRN** | **2.891** | **3.433** | **92.59** | **15.137** |
| **无混响** | | | | |
| Noisy | 1.582 | 2.454 | 91.52 | 9.071 |
| IICRN | 2.596 | 3.218 | 95.56 | 15.795 |
| **SICRN** | **2.624** | **3.233** | **95.83** | **15.998** |

<div class="wiki-grid three">
<WikiPanel title="IICRN 是什么">把每个 SIC block 里的 4 个 S4ND 换成 4 层 inplace 卷积——纯局部，没有全局分支，其余配置不变。</WikiPanel>
<WikiPanel title="增益在混响集更大">混响：+0.094 WB-PESQ / +0.88 pt STOI / +0.21 dB SI-SDR；无混响：+0.028 / +0.27 / +0.20。</WikiPanel>
<WikiPanel title="结论">全局分支在长时混响下更有价值；S4ND 缺子带细节，inplace 卷积缺全局视野，两者互补。</WikiPanel>
</div>

<!--
这是 SICRN 论文里唯一的消融。它回答的问题很窄：全局状态空间分支相对「同样深度的 inplace 卷积」值多少。答案是全指标正向，且混响条件下的收益明显大于无混响条件。
-->

---
kicker: 05 / 06 · IEEE/ACM TASLP 2025
layout: default
class: chapter
---

# ICCRN+

<div class="wiki-lead">第三条路径：去掉 U-Net，换成稠密连接的非 U-Net 拓扑——用连接方式而不是容量来保住双耳线索。</div>

<div class="wiki-grid two">
<WikiPanel title="2025 · 配置">


- Conv7×1 → F-BLSTM1 → 3 组 [CFB ×3 → T-LSTM] → F-BLSTM2 → Conv1×1
- 16 个 CFB 通道 / 96 个 T-LSTM 通道，f = 160 全程
- 0.55 M 参数 / 3.2 G MACs，因果，系统延迟 10 ms
</WikiPanel>
<WikiPanel title="任务转变">从单通道/双通道增强转为双耳增强：输入双耳噪声谱，输出双耳干净谱，因此可以直接量化双耳线索（DITD / DILD）的保持程度。基准是 100 000 个 KEMAR-HRTF 双耳场景。</WikiPanel>
</div>

<!--
Liu, Li, Chen, Wu & Zhang, IEEE/ACM TASLP, vol. 33, pp. 2775–2787, 2025。
-->

---
kicker: ICCRN+ · Architecture
class: dense
---

## <span class="wiki-model">ICCRN+</span>9 个 CFB 的稠密非 U-Net 拓扑

<div class="wiki-grid split">
<div>
<WikiPanel title="拓扑">


Conv7×1 → F-BLSTM1 → **CFB1–3 → T-LSTM1** → **CFB4–6 → T-LSTM2** → **CFB7–9 → F-BLSTM2** → Conv1×1

- 组内稠密连接；组间 CFB1 → CFB4 → CFB7、CFB2 → CFB5 → CFB8、CFB3 → CFB6 → CFB9
- 每个 LSTM 的输出切成四等份，分别喂给下一组的四个模块
- 最长路径 13 层、最短 4 个节点；没有编码器/解码器
</WikiPanel>
<WikiPanel title="CFB（16 通道）">


Conv1×1 投影 → 门 $g=\operatorname{LN}\to\operatorname{Conv1×1}\to\operatorname{Sig}$；$P\odot g$ 走倒谱单元，$P\odot(1-g)$ 走 LN → Conv3×1，两支相加。

**倒谱单元**：rFFT 160 → 81 → RI 拼接 16 → 32 通道 → LN → 倒谱 chBLSTM(16)×1 → Conv1×1 → 复掩码，与未处理的倒谱特征复数相乘 → irFFT 81 → 160。
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/liu-2025-iccrn-plus-binaural/figures/fb18aef54be8ca6cd0fa2e879e51bf79c7cdd8efd71fe5bff3d6f20a0fa98cc6.jpg" alt="ICCRN+ 模型与 CFB（Fig. 5）" ref="5" caption="Liu, Li, Chen, Wu &amp; Zhang, IEEE/ACM TASLP 2025 · Fig. 5" />
</div>

<!--
CFB 本身与 ICCRN 相同，只是通道数从 20 降到 16、倒谱分支看到 81 个倒谱频点（f = 160）。真正的改动在拓扑：ICCRN 是「编码器 5 → 瓶颈 → 解码器 5 + skip」，ICCRN+ 是三组各 3 个 CFB 的稠密网络，中间用 T-LSTM（时间维）与 F-BLSTM（频率维）交替串联。
-->

---
kicker: ICCRN+ · Input / Output
---

## <span class="wiki-model">ICCRN+</span>双耳噪声谱进，双耳干净谱出

<div class="wiki-grid split">
<div>
<WikiPanel title="输入 / 输出 / 意义 / 规模">


- **输入**：双耳噪声谱的实虚部堆叠（4 通道，$f=160$，帧移 = 系统延迟 10 ms）；前端是低延迟 STFT 映射，分析/合成窗可训练（初始化为方窗）。
- **输出**：同分辨率的干净双耳实虚部 → iSTFT + overlap-add。
- **意义**：输出保留双耳线索，因此可以直接量化 DITD / DILD 的保持程度。
- **规模**：0.55 M 参数 / 3.2 G MACs（神经 3.28 G + FFT 0.1 G），因果。
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/liu-2025-iccrn-plus-binaural/figures/a834603d6227dc2b8c0d287016ea30db44b3db34438e64c1673d243fd8435f55.jpg" alt="低延迟 STFT 映射（Fig. 7）" ref="5" caption="Liu, Li, Chen, Wu &amp; Zhang, IEEE/ACM TASLP 2025 · Fig. 7" />
</div>

<!--
低延迟 STFT 映射沿用 ICSE 的 LL-STFT 思路：系统延迟只等于帧移，窗长与延迟解耦。与 ICSE 不同的是这里的帧移是 10 ms（ICSE 为 5 ms），任务也从助听器 MISO 换成双耳输入/双耳输出。
-->

---
kicker: ICCRN+ · Loss
---

## <span class="wiki-model">ICCRN+</span>与 ICCRN 完全相同的三项 L1

$$\mathcal{L}=\|\mathcal{R}(\hat S)-\mathcal{R}(S)\|_1+\|\mathcal{I}(\hat S)-\mathcal{I}(S)\|_1+\alpha\,\|\,|\hat S|-|S|\,\|_1,\quad \alpha=2$$

<div class="wiki-note">同样在 iSTFT → STFT 往返之后的 TF 域上计算；**损失里没有任何双耳线索保持项**。</div>

<div class="wiki-grid three">
<WikiPanel title="没有 DITD / DILD 惩罚">双耳指标不进损失，因此消融里双耳线索的差异只能归因于架构，而不是损失设计。</WikiPanel>
<WikiPanel title="沿用 STFT 一致性">与 ICCRN 相同的往返处理，谱不一致的部分显式暴露给损失。</WikiPanel>
<WikiPanel title="训练配置未报告">论文没有给出优化器、学习率、batch 等训练细节；主表的基线均为作者复现。</WikiPanel>
</div>

<!--
这一点在解读结果时很关键：ICCRN+ 与 IGCRN 在双耳线索上的差距（DITD / DILD）不是靠损失项补出来的，而是拓扑差异的直接后果。论文内部还存在若干数值不一致（如 DPCRN 的 MAC 记为 3.2 G 与 4.2 G、3.28 + 0.1 ≠ 3.2 的舍入），引用时需注意。
-->

---
kicker: ICCRN+ · Ablation
class: dense
---

## <span class="wiki-model">ICCRN+</span>消融：保住双耳线索的是连接方式，不是容量

<div class="wiki-lead">左：同一批模块改用 ICCRN 的 U-Net 接线（ICCRN+*）。右：延迟扫描。</div>

<div class="wiki-grid two">
<div>
<WikiFigure src="../../raw/papers/liu-2025-iccrn-plus-binaural/figures/6c6101470b035768680f9f85d66d5d210672d4c75396e0d92a953f5952d2acc4.jpg" alt="ICCRN 的 U-Net 结构（Fig. 6）" ref="5" caption="Liu, Li, Chen, Wu &amp; Zhang, IEEE/ACM TASLP 2025 · Fig. 6" />
<WikiPanel title="接线消融">


| 模型 | DITD 混响 | DITD 无混响 | DILD 混响 | DILD 无混响 |
|---|---|---|---|---|
| ICCRN+*（U-Net 接线） | 0.3312 | 0.2793 | 4.4311 | 4.2157 |
| **ICCRN+** | **0.2799** | **0.2495** | **4.3576** | **4.2966** |

模块与通道数完全相同，只换接线方式：U-Net 接线下 DITD / DILD 双双变差。
</WikiPanel>
</div>
<div>
<WikiPanel title="延迟扫描（去混响 / 降噪）">


| 延迟 | STOI | MBSTOI | PESQ | SI-SDR |
|---|---|---|---|---|
| 5 ms（S，算力对齐） | 86.62 / 80.52 | 80.07 / 72.62 | 2.74 / 2.29 | 3.34 / 2.12 |
| 5 ms | 88.09 / 82.45 | 81.61 / 74.65 | 2.86 / 2.37 | 3.91 / 2.57 |
| **10 ms** | **89.27 / 83.82** | **83.24 / 76.28** | **2.93 / 2.46** | **4.70 / 3.38** |
| 30 ms | 90.85 / 86.07 | 85.17 / 79.21 | 3.02 / 2.57 | 5.48 / 4.11 |

主配置为 10 ms；延迟是这套架构的主要代价。
</WikiPanel>
</div>
</div>

<!--
主表（去混响 SI-SDR / PESQ / STOI / MBSTOI）：ICCRN+ 4.70 / 2.93 / 89.28 / 83.82，ICCRN 4.02 / 2.87 / 88.30 / 82.59，IGCRN 1.50 / 2.72 / 85.20 / 78.38；降噪 MBSTOI（混响 / 无混响）：ICCRN+ 76.28 / 86.47，ICCRN 74.18 / 85.17，IGCRN 68.96 / 81.48。ICCRN+ 只用 9 个 CFB（ICCRN 用 10 个），却在每项指标上都更好；IGCRN 的 DILD 最好（2.7035 / 2.4961），但降噪最差。另有移动/静止声源对比：静止目标 SI-SDR 5.60 / 4.10，移动目标 4.70 / 3.38。
-->

---
kicker: 06 / 06 · Interspeech 2025
layout: default
class: chapter
---

# ICCRN-BWE

<div class="wiki-lead">把 ICCRN 搬到极端带宽扩展：只留 0–2 kHz 的低频子带，用 PQMF + GAN 把 16 kHz 全频带补回来。</div>

<div class="wiki-grid two">
<WikiPanel title="2025 · 配置">


- PQMF 分析（4 子带，各降到 4 kHz）→ 最低子带 320 点 STFT → 161 频点复谱
- ICCRN 主体（c = 20，f = 161），1×1 卷积输出四个子带的实虚部
- 生成器 0.46 M（EBEN 1.9 M），判别器 27.8 M / 28.3 M
</WikiPanel>
<WikiPanel title="与语音增强的差别">带宽扩展任务目标不是去掉干扰，而是补出输入里根本不存在的高频内容，因此损失从谱域 L1 换成了对抗训练。</WikiPanel>
</div>

<!--
Bao & Zhang, Interspeech 2025。
-->

---
kicker: ICCRN-BWE · Architecture
class: dense
---

## <span class="wiki-model">ICCRN-BWE</span>PQMF 子带 + ICCRN 主体 + 多尺度判别器

<div class="wiki-grid split">
<div>
<WikiPanel title="前端 / 主体 / 后端 / 判别器">


- **前端**：16 kHz 退化波形 → $M=4$ 的 PQMF 分析滤波器组（每子带降到 4 kHz）→ 最低子带 320 点 FFT（320 点 Hamming，80 点帧移）→ 161 频点双通道复谱（0–2 kHz）
- **主体**（$c=20,f=161$）：F-chBLSTM 投影 → $n$ 个 CFB 编码器 → 2 层 T-chLSTM（隐藏 $2c$）产生乘性掩码 → $n$ 个堆叠 CFB + skip 解码 → T-chLSTM 精修 → 1×1 卷积扩展到 $2m=8$ 通道（四个子带的 RI）
- **后端**：iSTFT → PQMF 合成，输出全频带 16 kHz 波形
- **判别器**：EBEN 的 MelGAN 式多尺度，直接作用在 PQMF 子带信号上，另加一个全尺度 MelGAN；v1 27.8 M，v2 28.3 M（额外接收原始低频带）
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/bao-2025-extreme-bandwidth-extension/figures/7573b425d3418bf035d15502dfabe6ef7d3e95c9e3b888cfef1e857297a73260.jpg" alt="用于带宽扩展的 ICCRN 架构（Fig. 3）" ref="6" caption="Bao &amp; Zhang, Interspeech 2025 · Fig. 3" />
</div>

<!--
把 ICCRN 的 f 从 160 换成 161、输入输出从 2 通道换成 2×m = 8 通道，是这个模型相对 ICCRN 的全部结构改动。子带化带来两个好处：每子带降到 4 kHz，帧移与窗长都更小；判别器可以直接在子带信号上工作。论文声称整个系统是因果的。
-->

---
kicker: ICCRN-BWE · Input / Output
---

## <span class="wiki-model">ICCRN-BWE</span>600 Hz 截止的退化波形进，全频带波形出

<div class="wiki-grid split">
<div>
<WikiPanel title="输入 / 中间 / 输出 / 陷阱">


- **输入**：16 kHz 退化波形：二阶低通（截止 600 Hz，unitary Q，filtfilt）叠加 AWGN（低于信号功率 23 dB）。
- **中间**：最低子带的 161 频点复谱，只覆盖 0–2 kHz。
- **输出**：四个子带的实虚部 → iSTFT → PQMF 合成，得到全频带 16 kHz 波形。
- **陷阱**：退化输入本身的 PESQ 最高（2.42），解读指标时不能只看 PESQ。
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/bao-2025-extreme-bandwidth-extension/figures/c63099a5dd26f3784f9e8938f44a8d3af32336cef7207ef291fc877b0621c7b4.jpg" alt="PQMF 分析与合成滤波器组（Fig. 2）" ref="6" caption="Bao &amp; Zhang, Interspeech 2025 · Fig. 2" />
</div>

<!--
退化流程在论文中描述得比较清楚：低通用二阶 Butterworth、unitary Q、filtfilt（零相位），再加 23 dB 以下的加性白噪声。这也是为什么「退化输入的 PESQ 最高」——PESQ 对缺失高频的惩罚不足以抵消噪声惩罚。
-->

---
kicker: ICCRN-BWE · Loss
---

## <span class="wiki-model">ICCRN-BWE</span>对抗损失 + 特征匹配，没有谱重建项

$$\mathcal{L}_G=\mathcal{L}_G^{\text{adv}}+\lambda\,\mathcal{L}_G^{\text{rec}}$$

<div class="wiki-note">$\mathcal{L}_G^{\text{adv}}$：生成器的对抗项；$\mathcal{L}_G^{\text{rec}}$：MelGAN 特征匹配——判别器内部激活之间的 L1 距离；$\lambda$：权重。判别器一侧是 $K=4$ 个尺度的 hinge 损失。</div>

<div class="wiki-grid three">
<WikiPanel title="没有显式谱重建项">损失里没有 L1 或谱距离，高频的真实感完全由对抗项与特征匹配提供。</WikiPanel>
<WikiPanel title="判别器在子带上工作">多尺度判别器直接作用于 PQMF 子带信号，与生成器的子带输出对齐，另加一个全尺度 MelGAN。</WikiPanel>
<WikiPanel title="赢在规模而非容量">生成器 0.46 M 对 EBEN 的 1.9 M，说明补出高频靠的是结构（inplace + CFB），不是参数量。</WikiPanel>
</div>

<!--
这是整条谱系里唯一使用 GAN 训练的模型。EBEN 的多尺度判别器被直接沿用，差别只在生成器：EBEN 用的是全频带卷积生成器，这里换成了子带化的 ICCRN。
-->

---
kicker: ICCRN-BWE · Ablation
class: dense
---

## <span class="wiki-model">ICCRN-BWE</span>消融：判别器多看原始低频带就够

<div class="wiki-lead">v1 与 v2 只差判别器的输入；生成器完全相同。</div>

| 系统 | PESQ | SI-SDR | STOI | 生成器 (M) | 判别器 (M) |
|---|---|---|---|---|---|
| EBEN | 2.08 | 10.9 | 0.89 | 1.9 | 27.8 |
| Ours v1 | 2.16 | 11.3 | 0.89 | 0.46 | 27.8 |
| **Ours v2** | **2.34** | **11.8** | **0.90** | **0.46** | **28.3** |

<div class="wiki-grid three">
<WikiPanel title="v1 → v2 的唯一改动">判别器额外接收原始低频带（27.8 M → 28.3 M），PESQ 从 2.16 升到 2.34，SI-SDR +0.5 dB。</WikiPanel>
<WikiPanel title="生成器小 4 倍">0.46 M 对 EBEN 的 1.9 M，PESQ 仍高出 0.26、SI-SDR 高出 0.9 dB。</WikiPanel>
<WikiPanel title="主观评测">MUSHRA（40 名参与者）：EBEN 74.2，本方法 75.4，差距小于客观指标的差距。</WikiPanel>
</div>

<!--
唯一的消融是判别器输入的差别，没有针对 CFB / inplace / PQMF 的结构消融。解读时注意两点：退化输入的 PESQ（2.42）高于所有系统；主观评测的差距（1.2 分）明显小于 PESQ 的差距（0.26）。
-->

---
kicker: 07 / 07 · Applications
layout: default
class: chapter
---

# 应用分支

<div class="wiki-lead">ICCRN 论文的结论写着「将进一步探索 ICCRN 在多通道语音增强与声学回声消除中的效果」——这两条线后来都落地了。</div>

<div class="wiki-grid two">
<WikiPanel title="2024 · 配置">


- 多通道：同一套 CFB 的三次部署（2 麦 / 6 麦 / 双耳）
- 回声消除：ICCRN 改造成逐帧回声路径预测器
- 121.3 K 参数 / 0.86 G MACs，与端到端 ICCRN 同量级
</WikiPanel>
<WikiPanel title="落地路径">多通道这条线由 ICSE（2023，6 麦助听器）与 ICCRN+（2025，双耳）完成；回声消除这条线由 Zhao, Zhang, He, Liu & Zhang（Interspeech 2024）完成——同一个 inplace + CFB 骨架，只改输出头。</WikiPanel>
</div>

<!--
ICCRN（ICASSP 2023）结论原文：We will further explore the ICCRN effectiveness in multi-channel speech enhancement and acoustics echo cancellation.
-->

---
kicker: Multi-Channel · Same CFB
class: dense
---

## 多通道：同一套 CFB 的三次部署

<div class="wiki-lead">inplace 保住逐频点分辨率，这正是空间滤波需要的；换的只是前端（麦克风数、STFT、延迟）与拓扑。</div>

| 模型 | 麦克风 | 输入通道 | 频点 / 帧移 | 参数 · MAC | 任务 |
|---|---|---|---|---|---|
| IGCRN 2021 | 2 支，间距 2 cm | 4（双通道 RI） | 256 / 16 ms | 1.4 M · 19.9 G | 双通道增强 |
| ICSE 2023 | 6 支（每耳 3 支） | 12（6 麦 RI） | 256 / 5 ms | 4.15 M · 140 G | 助听器 MISO |
| **ICCRN+ 2025** | **2 支（双耳）** | **4（双耳 RI）** | **160 / 10 ms** | **0.55 M · 3.2 G** | **双耳增强 + 去混响** |

<div class="wiki-grid three">
<WikiPanel title="为什么 inplace 适合多通道">频率维不下采样，逐频点的空间线索（ITD / ILD）不会被混叠；通道 LSTM 逐频点独立处理，等价于逐频点波束形成。</WikiPanel>
<WikiPanel title="CFB 始终不变">三个系统里 CFB 的结构一致（门 + 倒谱单元 + TF 残差），差别只在通道数，以及倒谱单元内部用 Conv3×1 还是倒谱 BLSTM。</WikiPanel>
<WikiPanel title="论文的原始承诺">ICCRN 结论：We will further explore the ICCRN effectiveness in multi-channel speech enhancement and acoustics echo cancellation.</WikiPanel>
</div>

<!--
三次部署的麦克风配置：IGCRN 双麦间距 2 cm、镜像法 RIR（房间 5×5×3 m）；ICSE 双耳 BTE 各 3 支、间距约 7.6 mm，挑战赛音频 44.1 kHz 分发但按 22050 Hz 处理；ICCRN+ 用 100 000 个 KEMAR-HRTF 双耳场景，移动说话人 −20°…+20°（21 个位置）、T60 0.2–0.7 s。ICCRN+ 论文把 ICCRN 与 IGCRN 都当作双耳基线重新实现，因此三者可以在同一张表里比较。
-->

---
kicker: ICCRN-AEC · Architecture
---

## <span class="wiki-model">ICCRN-AEC</span>骨干不变，只改输出头

<div class="wiki-grid split">
<div>
<WikiPanel title="流程">


- 输入投影：F-chBLSTM($c=20$)×1 → Conv1×1
- 编码：$n=1$ 个 CFB；瓶颈 LN → T-chLSTM($2c$)×2 产生乘性掩码
- 解码：$n=1$ 个 CFB + skip；T-chLSTM($c$)×1 → Conv1×1 输出 $2K$ 通道
- reshape 成逐帧回声路径 $[b,2,f,t,K=10]$，再按 Eq.(3) 与远端参考相乘并从麦克风信号中减去
- 两个预测器 F₁（单讲）与 F₂（双讲）结构相同、参数不同
</WikiPanel>
<WikiPanel title="核心公式">


$$D[t,f]=S[t,f]+\sum_k H[k,f]\,X[t-k,f]$$
$$\hat S[t,f]=D[t,f]-\sum_k \hat H[k,t,f]*X[t-k,f]$$

与 PFDKF 式分块滤波器的区别：$\hat H$ 多出一个时间维——网络为每一帧预测一条独立的回声路径。
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/zhao-2024-deep-echo-path-modeling/figures/7d7e7eb7b940f145783aeef2abfc7e5cf9ec681935bdda0cffdc5c5634cd5a45.jpg" alt="ICCRN 回声路径预测器架构（Fig. 2）" ref="7" caption="Zhao, Zhang, He, Liu &amp; Zhang, Interspeech 2024 · Fig. 2" />
</div>

<!--
论文给出的理由是倒谱分析暴露了谐波结构，从而「显著简化回声路径建模」——远端参考与它产生的回声之间的关系在倒谱域更容易对齐。注意这里的倒谱单元用的是 LN → Ceps-chBLSTM(2c)×1（与 ICCRN 一致），而 ICSE 用的是 Conv3×1。频率维全程 f = 160，无下采样。
-->

---
kicker: ICCRN-AEC · Input / Output
---

## <span class="wiki-model">ICCRN-AEC</span>麦克风 + 远端进，回声路径出

<div class="wiki-grid split">
<div>
<WikiPanel title="输入 / 输出 / 因果 / 规模">


- **输入**：麦克风侧信号（F₁ 用只含回声的 $Y$，F₂ 用含近端语音的 $D$）与远端参考 $X$ 的实虚部堆叠成 4 通道 $[b,4,f=160,t]$；16 kHz，沿用 ICCRN 的默认 STFT 配置。
- **输出**：逐帧复数回声路径 $[b,2,f=160,t,K=10]$；近端谱由 Eq.(3) 相减得到，再 iSTFT 回 16 kHz 波形。
- **因果**：全部系统因果，不引用未来帧。
- **规模**：121.3 K 参数 / 0.86 G MACs，与端到端 ICCRN 基线（120.2 K / 0.84 G）几乎同量级。
</WikiPanel>
</div>
<WikiFigure class="wiki-split-figure" src="../../raw/papers/zhao-2024-deep-echo-path-modeling/figures/c078d553d8ede0eee64e75a46760c5454e4010cd1815ed3b89518091b3cc28c7.jpg" alt="单通道 AEC 系统框图（Fig. 1）" ref="7" caption="Zhao, Zhang, He, Liu &amp; Zhang, Interspeech 2024 · Fig. 1" />
</div>

<!--
关键区别在于「网络不合成近端语音」：它只预测回声路径，近端信号由麦克风信号减去「路径 × 远端参考」得到，因此语音失真低、泛化好。代价是阶段一需要「麦克风里只有回声」的数据——仿真可以提供，真实录音不行，论文默认单讲与双讲两套数据是平行的。
-->

---
kicker: ICCRN-AEC · Loss
---

## <span class="wiki-model">ICCRN-AEC</span>两阶段：单讲 MSE → 双讲四项

$$\mathcal{L}_{F_1}=\frac{1}{TF}\sum_t\sum_f|\hat S_1(t,f)-S_1(t,f)|^2$$
$$\mathcal{L}_{F_2}=\mathcal{L}_{RI}+\mathcal{L}_{\text{mag}}+\mathcal{L}_{\text{s-sisnr}}+\mathcal{L}_{\text{rir}}$$
$$\mathcal{L}_{\text{s-sisnr}}=10\log_{10}\cot^2(\alpha/2)=10\log_{10}\frac{1+\cos\alpha}{1-\cos\alpha}$$
$$\mathcal{L}_{\text{rir}}=\frac{1}{TFK}\sum_t\sum_f\sum_k\big|\,|\hat H_1(t,f,k)|-|\hat H_2(t,f,k)|\,\big|^2$$

<div class="wiki-note">四项权重均为 1。$\alpha$ 为理想近端信号与其预测之间的夹角；$p=0.5$ 是 RI / Mag 项的压缩因子；$\mathcal{L}_{\text{rir}}$ 只比较两条回声路径的幅度，不传递相位。</div>

<div class="wiki-grid three">
<WikiPanel title="RI + Mag">压缩到 $p=0.5$ 次幂后比较 $|S|^p e^{j\theta}$ 与 $|\hat S|^p e^{j\hat\theta}$，以及压缩幅度的平方误差。</WikiPanel>
<WikiPanel title="拉伸 SI-SNR">把 SI-SNR 的周期加倍（$\cot^2(\alpha/2)$），缓解时域信噪比损失的梯度饱和。</WikiPanel>
<WikiPanel title="L_rir：阶段一约束阶段二">单讲预测器 F₁ 学到干净回声路径，用它约束双讲预测器 F₂，防止 F₂ 为了拟合信号损失而误消近端语音。</WikiPanel>
</div>

<!--
训练数据来自 ICRN 工作生成的 TIMIT 派生 AEC 语料：SER 在 [−10, 10] dB 内均匀采样，55 000 条混合（50 000 训练 / 5 000 验证），每条 6 s、16 kHz；优化用 Adam，初始学习率 1e-3，验证 2 个 epoch 无改进则减半、10 个 epoch 无改进则停止，batch 16。RI / Mag 损失用 20 ms Hamming 窗、5 ms 帧移。
-->

---
kicker: ICCRN-AEC · Ablation
class: dense
---

## <span class="wiki-model">ICCRN-AEC</span>消融：更深的 CFB 堆叠反而更差

<div class="wiki-lead">左：匹配测试集主结果。右：$\mathcal{L}_{\text{rir}}$ 与网络深度 $n$ 的消融。</div>

<div class="wiki-grid two">
<div>
<WikiPanel title="匹配测试集（远端语音 + 近端语音）">


| 方法 | ERLE | PESQ | SDR | MAC (G) | 参数 (K) |
|---|---|---|---|---|---|
| PNLMS | 11.91 | 2.38 | 5.62 | — | — |
| PFDKF | 14.6 | 3.02 | 17.31 | — | — |
| NKF | 22.39 | 3.16 | 16.42 | 0.37 | 5.3 |
| ICCRN-E2E | **33.4** | **3.46** | 18.34 | 0.84 | 120.2 |
| **本文（回声路径）** | 29.65 | 3.38 | **19.85** | 0.86 | 121.3 |
</WikiPanel>
</div>
<div>
<WikiPanel title="L_rir 与深度 n">


| L_rir | n | ERLE | PESQ | SDR |
|---|---|---|---|---|
| **有** | **1** | **29.65** | **3.38** | **19.85** |
| 无 | 1 | 30.27 | 3.35 | 19.45 |
| 无 | 2 | 28.6 | 3.25 | 18.25 |
| 无 | 3 | 28.18 | 3.28 | 18.88 |
| 无 | 4 | 25.52 | 3.04 | 15.86 |
| 无 | 5 | 22.6 | 3.05 | 16 |
</WikiPanel>
</div>
</div>

<div class="wiki-grid three">
<WikiPanel title="深度是反效果">n = 1 → 5 掉 7.7 dB ERLE 与 3.5 dB SDR，论文因此只保留 1 个编码 + 1 个解码 CFB。</WikiPanel>
<WikiPanel title="L_rir 换来质量">+0.03 PESQ / +0.40 dB SDR，代价是 0.62 dB ERLE——用一点回声抑制换近端语音保真。</WikiPanel>
<WikiPanel title="泛化是主要卖点">近端换成音乐时：SDR 15.96 对端到端的 12.41（+3.55 dB），PESQ 2.85 对 2.76。</WikiPanel>
</div>

<!--
不匹配测试集（近端换成 MUSAN 音乐）：PNLMS 10.52 / 2.13 / 6.58，PFDKF 12.82 / 2.52 / 13.11，NKF 11.98 / 2.44 / 11.67，ICCRN-E2E 26.98 / 2.76 / 12.41，本文 26.96 / 2.85 / 15.96（ERLE / PESQ / SDR）。注意事项：论文把数据集写成「ICRN [10] 生成的 AEC 数据」，但参考文献 [10] 是 MTFAA-Net，真正的 inplace-CRN AEC 论文是 [9]（C. Zhang, Liu & X. Zhang, ICASSP 2022）；匹配集的 ERLE 是在双讲条件下报告的，严格说并不好定义。
-->

---
kicker: Comparison · Six Models + AEC
class: dense
---

## 横向对比：六个模型 + 回声消除应用

<div class="wiki-lead">共同的底座是频率维 stride = 1 的 inplace 卷积；差别只在如何补回全频带建模。</div>

| 模型（年份） | 补全路径 | 参数 / MAC | 损失 | 消融结论 |
|---|---|---|---|---|
| IGCRN（2021） | 无（inplace 本身） | 1.4 M / 19.9 G | Phasen 压缩幅度 RI | 每加一次频率下采样，复杂度涨一个量级，性能单调下降 |
| ICCRN（2023） | 倒谱域变换 CFB | 0.46 M / 2.09 G | RI + 幅度 L1（α = 2） | −ceps 最差；仅倒谱 LN 就能把 −ceps 拉回 +4.23 pp STOI |
| ICSE（2023） | 倒谱域变换 CFB | 4.15 M / 140 G | L1 + wav2vec 感知 | 只有数据扩展与感知损失两项，没有架构消融 |
| SICRN（2024） | 并联全局 SSM（S4ND） | 2.16 M / 4.24 G/s | 时域 SI-SNR（唯一项） | 把 S4ND 换成 inplace 卷积即 IICRN，混响下收益更大 |
| ICCRN+（2025） | 稠密非 U-Net 拓扑 | 0.55 M / 3.2 G | 与 ICCRN 完全相同 | 改回 U-Net 接线（ICCRN+*）后双耳线索变差 |
| ICCRN-AEC（2024） | 输出头改为回声路径预测 | 121.3 K / 0.86 G | MSE + RI/Mag + s-SISNR + L_rir | 更深的 CFB 堆叠反而更差（n = 1 → 5 掉 7.7 dB ERLE） |
| ICCRN-BWE（2025） | 复用 CFB + PQMF + GAN | 0.46 M（生成器） | 对抗 + 特征匹配 | 判别器多看原始低频带，PESQ 2.16 → 2.34 |

<div class="wiki-note">六个模型用了四个互不相交的基准（TIMIT + NOISEX-92 双通道 / WSJ0 SI-84 + Auditec / DNS 2020 / 100k KEMAR 双耳），指标口径也不同（SDR vs SI-SDR vs SI-SNR，STOI vs MBSTOI）。跨论文的数字不可直接比较；唯一的同表对比是 ICCRN+ 论文中作者复现的基线。回声消除一行用的是 ICRN 工作生成的 TIMIT 派生 AEC 语料。</div>

<!--
复杂度同样不能跨论文混用：ICCRN 在 2023 年报 0.46 M / 2.09 G，在 ICCRN+（2025）的复现里是 0.42 M / 3.7 G；IGCRN 在 2021 年报 1.4 M / 19.9 G，在 ICCRN+ 的复现里是 0.42 M / 3.7 G 量级。差异来自实现与配置，引用时必须注明出处年份。
-->

---
kicker: I/O & Loss Comparison
class: dense
---

## 输入特征 · 输出 · 损失对照

<div class="wiki-lead">每格只回答一个问题：网络看到什么、产出什么、优化什么；维度写成张量形状，损失标明计算域与权重。</div>

| 模型 | 输入特征 | 输出 | 损失 |
|---|---|---|---|
| IGCRN 2021 | 波形 → TF 域：16 kHz 双通道，STFT 32 / 16 ms、512 点 → RI，256 频点 | 幅度（掩码 + 映射）与相位实虚部两路解码 → $A_{\text{est}}\otimes P_{\text{est}}$ → iSTFT | TF 域 · Phasen：压缩幅度 + 压缩幅度 × 相位实 / 虚部 |
| ICCRN 2023 | 波形 → TF 域：16 kHz，20 ms / 50% → RI $[B,2,160,T]$ | 2 通道 RI（复谱映射）→ iSTFT | TF 域（iSTFT → STFT 往返）· $\|R\|_1+\|I\|_1+2\||\cdot|\|_1$ |
| ICSE 2023 | TF 域：6 麦复谱 RI $[b,12,256,t]$，22050 Hz，帧移 5 ms | 单耳干净复谱，同一权重复用于另一耳（MISO） | TF 域 L1（实 / 虚 / 幅度）+ wav2vec 嵌入的 Wasserstein 距离 |
| SICRN 2024 | 波形 → TF 域：16 kHz，510 点 DFT、帧移 160 → 256 维 RI | 实部、虚部两条分支各出掩码 → 复掩码 × 噪声 RI → iSTFT | 时域 · SI-SNR（唯一项，掩码不直接监督） |
| ICCRN+ 2025 | TF 域：双耳噪声谱 RI 堆叠 4 通道，f = 160，帧移 = 系统延迟 10 ms | 双耳干净 RI → iSTFT + overlap-add | TF 域 · 与 ICCRN 完全相同（α = 2）；**无双耳线索保持项** |
| ICCRN-AEC 2024 | TF 域：麦克风侧信号 + 远端参考 RI $[b,4,160,t]$ | 逐帧复数回声路径 $[b,2,160,t,K=10]$ → 按 Eq.(3) 相减得近端谱 | TF + 时域 · F₁：MSE；F₂：RI + Mag(p = 0.5) + 拉伸 SI-SNR + $L_{\text{rir}}$，四项等权 |
| ICCRN-BWE 2025 | 波形 → 子带 TF 域：PQMF（M = 4）最低子带 320 点 STFT → 161 频点 RI | 四个子带的 RI（2m = 8 通道）→ iSTFT → PQMF 合成 | 子带 / 波形域 · 判别器 K = 4 尺度 hinge；生成器对抗项 + MelGAN 特征匹配 |

<div class="wiki-note">记号：$X$ 噪声谱 · $S$ 干净谱 · $\hat S$ 估计谱 · $\otimes$ 逐元素乘 · $\|\cdot\|_1$ L1 范数 · $p$ 幅度压缩因子 · $K$ 回声路径块数 · $m$ 子带数。「论文未报告」的项不写进表内，见备注。</div>

<!--
读表时注意三件事。① 训练目标与损失函数是两回事：IGCRN 是「掩码 + 映射 + 相位」目标配 Phasen 损失，ICCRN / ICCRN+ 是复谱映射目标配 RI + 幅度 L1。② 损失的计算域决定了它约束什么：SICRN 只在时域（掩码因此从不被直接监督），ICCRN / ICCRN+ 在 iSTFT → STFT 往返之后的 TF 域，ICSE 的感知项在 wav2vec 嵌入空间，ICCRN-BWE 完全没有谱重建项。③ 缺口：ICCRN+ 论文没有报告优化器、学习率与 batch；ICCRN-AEC 沿用 ICCRN 的默认 STFT 配置但未重述具体参数。
-->

---
kicker: Takeaway
---

## 三条结论

<div class="wiki-grid three">
<WikiPanel title="inplace 是共同地基">六个模型都保留频率维 stride = 1 的卷积；真正的分歧只在于「如何补回全频带建模能力」。</WikiPanel>
<WikiPanel title="三条路径各有代价">CFB 需要倒谱 LN + 倒谱 BLSTM；S4ND 多出一条全局分支；稠密拓扑把系统延迟推到 10 ms。</WikiPanel>
<WikiPanel title="消融指向同一件事">下采样、S4ND 换卷积、U-Net 接线——凡是破坏 inplace 或稠密结构的改动，指标都变差。</WikiPanel>
</div>

<div class="wiki-lead">同一套 inplace + CFB 骨架还被改造成回声路径预测器（Interspeech 2024），并由 ICSE / ICCRN+ 落到 6 麦与双耳部署。引用数字时注意各基准互不可比；ICCRN+ 的内部数值不一致与 ICSE 的表格 / 官方表舍入差异，已标注在对应页的备注中。</div>

<!--
下一步可读的方向：ICCRN+ 与 SICRN 的直接对比（同基准、同损失）目前仍是空白；ICCRN-BWE 缺少针对 CFB / PQMF 的结构消融；ICSE 是唯一带感知损失训练的模型，ICCRN+ 把这一项去掉了，两者在双耳任务上的差异尚未被系统比较。
-->

---
kicker: References · Linked Wiki Sources
class: dense
---

## 参考文献 · 7 条

<WikiRef n="1" href="../../wiki/sources/liu-2021-igcrn.md" text="Liu &amp; Zhang. Inplace Gated Convolutional Recurrent Neural Network for Dual-channel Speech Enhancement. Interspeech 2021." />
<WikiRef n="2" href="../../wiki/sources/liu-2023-iccrn.md" text="Liu &amp; Zhang. ICCRN: Inplace Cepstral Convolutional Recurrent Neural Network for Monaural Speech Enhancement. ICASSP 2023, pp. 1–5." />
<WikiRef n="3" href="../../wiki/sources/liu-2023-inplace-cepstral-clarity-challenge.md" text="Liu &amp; Zhang. Inplace Cepstral Speech Enhancement System for the ICASSP 2023 Clarity Challenge. ICASSP 2023, pp. 1–2." />
<WikiRef n="4" href="../../wiki/sources/zhao-2024-sicrn.md" text="Zhao, He &amp; Zhang. SICRN: Advancing Speech Enhancement through State Space Model and Inplace Convolution Techniques. ICASSP 2024, pp. 10506–10510." />
<WikiRef n="5" href="../../wiki/sources/liu-2025-iccrn-plus-binaural.md" text="Liu, Li, Chen, Wu &amp; Zhang. Inplace Frequency Filtering and Cepstral Speech Modeling in Binaural Speech Enhancement. IEEE/ACM TASLP, 33:2775–2787, 2025." />
<WikiRef n="6" href="../../wiki/sources/bao-2025-extreme-bandwidth-extension.md" text="Bao &amp; Zhang. Frequency-Domain Enhanced Extreme Bandwidth Extension Network with ICCRN for Superior Speech Quality. Interspeech 2025." />
<WikiRef n="7" href="../../wiki/sources/zhao-2024-deep-echo-path-modeling.md" text="Zhao, Zhang, He, Liu &amp; Zhang. Deep Echo Path Modeling for Acoustic Echo Cancellation. Interspeech 2024, pp. 612–616." />

<div class="wiki-note">模型页图注编号跳转到本页对应条目；点击本页文献标题进入 wiki source。</div>

<!--
点击文献标题打开本 wiki 的 sources 页面（wiki/sources/<slug>.md），页面内含该论文的 Zotero 条目链接；各模型页图注里的编号跳到本页对应条目。论文标题与 raw/papers 全文核对一致。IGCRN、ICCRN、ICSE 出自同一课题组（内蒙古大学刘金江、张学良），SICRN、ICCRN-AEC 与 ICCRN-BWE 的作者中同样包含张学良。
-->
