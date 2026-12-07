---
layout: paper
title: "Spontaneous symmetry breaking in generative diffusion models"
title_line1: "Spontaneous symmetry breaking in"
title_line2: "generative diffusion models"
date: 2023-05-31
tags: diffusion symmetry-breaking generative-models
authors:
  - name: Gabriel Raya
    url: "https://gabrielraya.com/"
    affiliations:
      name: JADS Research
      url: "https://www.jads.nl/"
  - name: Luca Ambrogioni
    url: "https://www.ru.nl/en/people/ambrogioni-l"
    affiliations:
      name: Radboud University


arxiv: "https://arxiv.org/abs/2305.19693"
github: "https://github.com/gabrielraya/symmetry_breaking_diffusion_models"

image:
  - location: "assets/img/ssdm/main_image_hq.png"
teaser_caption: "Figure 1: Symmetry breaking in a one-dimensional problem (a) with two data points (-1,1) and on (b) CelebA-HQ 256 × 256. Figures on top show the potential at different time points."

# Below is an example of injecting additional post-specific styles.
# If you use this post as a template, delete this _styles block.
_styles: > 
  /* This paper only: larger authors and abstract figure */
  .paper-authors-compact .paper-author-name {
    font-size: 1.05rem;
    margin-bottom: 0.25rem;
  }
  .paper-authors-compact .paper-author-affil {
    font-size: 0.85rem;
    margin-bottom: 0.75rem;
  }
  .paper-teaser-stack {
    max-width: 100% !important;
  }
  .paper-teaser-stack .figure-caption {
    font-size: 0.95rem;
  }
  .fake-img {
    background: #bbb;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: 0 0px 4px rgba(0, 0, 0, 0.1);
    margin-bottom: 12px;
  }
  .fake-img p {
    font-family: monospace;
    color: white;
    text-align: left;
    margin: 12px 0;
    text-align: center;
    font-size: 16px;
  }
  .list li {
    margin-top: 0.1em;
    margin-bottom: 0.1em;
  }
  .list ul {
    margin-top: 0.;
    margin-bottom: 0.;
    line-height: 1.1em;
  }
  .responsive-video {
    position: relative;
    padding-bottom: 56.25%; /* 16:9 Aspect Ratio */
    height: 0;
  }
  .responsive-video iframe {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
  }
  .ssb-opening-extras {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .ssb-opening-extras details {
    flex: 0 1 auto;
    border: 1px solid var(--article-rule);
    border-radius: 6px;
    padding: 6px 12px;
  }
  .ssb-opening-extras details[open] {
    flex-basis: 100%;
  }
  .ssb-opening-extras summary {
    cursor: pointer;
    font-size: 0.875rem;
  }
  .ssb-opening-extras details > p {
    margin: 8px 0 2px;
  }
  .ssb-opening-extras .responsive-video {
    width: min(100%, 560px);
    height: auto;
    aspect-ratio: 16 / 9;
    padding-bottom: 0;
    margin: 8px 0 2px;
  }
  .ssb-potential-narrow { display: none; }
  @media (max-width: 600px) {
    .ssb-potential-wide { display: none; }
    .ssb-potential-narrow { display: inline; }
  }
  .ssb-gls-panels {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 328px));
    justify-content: center;
    gap: 16px;
  }
  .ssb-gls-panels img { display: block; width: 100%; height: auto; }
  @media (max-width: 559px) {
    .ssb-gls-panels { grid-template-columns: minmax(0, 328px); }
  }
---

<div class="ssb-opening-extras">
  <details id="talk">
    <summary>NeurIPS talk</summary>
<div class="responsive-video">
    <iframe src="https://www.youtube.com/embed/IG0NNE9bpWU?si=UJWq4pH10XxrY9nE&start=1" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>
    <p><a href="https://www.youtube.com/watch?v=IG0NNE9bpWU">Watch the NeurIPS talk on YouTube</a></p>
  </details>
  <details id="abstract">
    <summary>Paper abstract</summary>
<p align="justify">
 Generative diffusion models have recently emerged as a leading approach for generating high-dimensional data. In this paper, we show that the dynamics of these models exhibit a spontaneous symmetry breaking that divides the generative dynamics into two distinct phases: 1) A linear steady-state dynamics around a central fixed-point and 2) an attractor dynamics directed towards the data manifold. These two "phases'' are separated by the change in stability of the central fixed-point, with the resulting window of instability being responsible for the diversity of the generated samples. Using both theoretical and empirical evidence, we show that an accurate simulation of the early dynamics does not significantly contribute to the final generation, since early fluctuations are reverted to the central fixed point. To leverage this insight, we propose a Gaussian late initialization scheme, which significantly improves model performance, achieving up to 3x FID improvements on fast samplers, while also increasing sample diversity (e.g., racial composition of generated CelebA images). Our work offers a new way to understand the generative dynamics of diffusion models that has the potential to bring about higher performance and less biased fast-samplers.
 </p>
  </details>
</div>

<h2 id="summary">Summary</h2>
<div class="list">
<ul>
  <li><p align="justify">We show that the generative dynamics of diffusion models exhibit a <em>spontaneous symmetry-breaking</em> phenomenon, resulting in two distinct generative phases:</p></li>
  <div class="list">
  <ul>
    <li><b>Phase 1</b>: A linear steady-state dynamics centered around a fixed point.</li>
    <li><b>Phase 2</b>: An attractor dynamics that guides the model towards the data manifold.</li>
  </ul>
  </div>
  <li><p align="justify">The period of instability during this transition contributes to the diversity of generated samples.</p></li>
  <li><p align="justify">We propose Gaussian late initialization, which reduces FID by nearly a factor of three on CelebA32 with five-step DDPM sampling (40.92 to 14.79). This follows from the early dynamics, where fluctuations are pulled back toward a central fixed point and need not be accurately simulated.</p></li>
</ul>
<!-- <div style="align: left; text-align:center;" id="figure2">
        <img class="img-fluid  " src="{{ site.baseurl }}/assets/img/ssdm/1d-example-phase-portrait_.png" style="width: 70%;">
        <figcaption class="figure-caption text-center"><b>Figure 2</b>. Bifurcation analysis of the generative dynamics of a one-dimensional diffusion model, demonstrating a bifurcation at the critical value θc</figcaption>
</div> -->
</div>

<figure id="figure1">
  <img class="img-fluid" src="{{ page.image[0].location | relative_url }}" alt="Paper Figure 1 shows potentials and stochastic paths for the two-point model and selected denoising trajectories on CelebA-HQ 256 × 256" width="2455" height="886" loading="lazy" decoding="async">
  <figcaption class="figure-caption">{{ page.teaser_caption }} <a href="{{ page.image[0].location | relative_url }}">View Figure 1 at full size</a></figcaption>
</figure>

<p align="justify">
In the two-point example in Figure 1a, the reverse diffusion initially pulls small fluctuations back toward the origin. As the origin loses stability, the drift amplifies small displacements and the trajectories begin to separate.
</p>

<h2 id="when-one-well-becomes-two">When one well becomes two</h2>

<p>Follow the stochastic reverse diffusion from Figure 1a toward two equally likely data points, −1 and +1. Watch what happens to fluctuations around the origin as the restoring force weakens.</p>

{% include v3/ssb_experiment.html %}

<h2 id="curvature-and-stability">Curvature and stability</h2>

<p align="justify">
For the purpose of our analysis, we re-express the generative dynamics of the diffusion model in terms of a potential energy function \(u(x,t)\). The deterministic drift is \(-\partial_x u\). The stochastic process also has a Brownian term with amplitude \(\sqrt{\beta(1-t)}\). Write \(t\) for normalized reverse time, \(s=1-t\) for forward time, and \(\theta=\theta_s\), where \(\theta_s=\exp(-\tfrac12\int_0^s\beta(r)\,dr)\) and \(\beta(s)=0.1+19.9s\) for the schedule used here. The two noisy components have means \(\pm\theta\) and variance \(v=1-\theta^2\).
</p>

<p id="equation" align="justify">
The potential in the paper’s VP-SDE (DDPM), up to a term independent of \(x\), is
<span class="ssb-potential-wide">
\[
  \begin{aligned}
  u(x,t) &= \beta(s)\Bigl[-\frac{x^2}{4}  - \log\bigl(e^{-(x-\theta)^2/(2v)} + e^{-(x+\theta)^2/(2v)}\bigr)\Bigr].
  \end{aligned}
\]
</span>
<span class="ssb-potential-narrow">
\[
  \begin{aligned}
  &u(x,t) = \beta(s)\Bigl[-\frac{x^2}{4} \\
  &\quad{} - \log\bigl(e^{-(x-\theta)^2/(2v)} \\
  &\qquad\quad{} + e^{-(x+\theta)^2/(2v)}\bigr)\Bigr].
  \end{aligned}
\]
</span>
The simulation plots \(u(x,t)-u(0,t)\), which leaves the drift and curvature unchanged. <a href="{{ '/assets/img/ssdm/eq1.PNG' | relative_url }}">Original equation figure</a>
</p>

<p align="justify">
The symmetry under \(x\mapsto -x\) makes the origin a fixed point of the drift at every time. Its curvature tells us what happens to a small displacement:
\[
  \left.\frac{\partial^2 u}{\partial x^2}\right|_{x=0}
    = -\beta(s)\left(\frac{1}{2}+\frac{2\theta^2-1}{(1-\theta^2)^2}\right).
\]
Positive curvature gives a restoring drift. As \(\theta\) increases, the curvature falls to zero at \(\theta_c=\sqrt{\sqrt{2}-1}\). Beyond that point, the curvature is negative and the drift amplifies small displacements from the origin. Two stable fixed points emerge. Their locations satisfy
\[
  (1+\theta^2)x^*=2\theta\tanh\left(\frac{\theta x^*}{1-\theta^2}\right).
\]
</p>

<p align="justify">
The three branches form the pitchfork shown in the experiment. They are the equilibria of the drift at each instant. The stochastic paths continue to fluctuate and can still cross the origin after the instability. The potential retains its symmetry, and both outcomes remain equally probable across the ensemble. The critical parameter and fixed-point equation are the paper’s results <a href="https://arxiv.org/html/2305.19693v3#S3.SS1">(§3.1, Eqs. 7–10)</a>. The value \(t_c\) in the simulation is obtained by evaluating when the paper’s linear VP schedule reaches \(\theta_c\) <a href="https://arxiv.org/html/2305.19693v3#A5.SS2">(Appendix E.2)</a>.
</p>

<h2 id="trained-diffusion-models">Spontaneous symmetry breaking in trained diffusion models</h2>

In the two-point model, the early drift damps fluctuations around the origin. This suggests asking how much of the early dynamics a fast sampler needs to simulate.

The two-point model has an analytically determined stability threshold. For trained models, we varied the starting time while initializing from a standard Gaussian. FID changed little at first, then rose sharply when sampling started too late. This gives an indirect estimate of an early transition, without measuring a Hessian eigenvalue crossing.

<figure id="figure2">
    <img class="img-fluid" src="{{ site.baseurl }}/assets/img/ssdm/late_start.png" loading="lazy" decoding="async" alt="FID against starting time and ImageNet64 samples initialized at different times" style="width: 100%;">
    <figcaption class="figure-caption" style="text-align: justify;"><b>Figure 2</b>. Analysis of the model’s performance, as measured by FID scores, for different starting times using three different sampling methods: the normal DDPM sampler with decreasing time steps from T = 1000 to 0, and fast sampler DDIM and PSDM for 10 and 5 denoising steps. The vertical line marks the maximum of the second derivative of the FID curve, an indirect indicator of an early transition. (e) Illustrates sample generation on Imagenet64, while progressively varying the starting time from 1000 to 100. <a href="{{ site.baseurl }}/assets/img/ssdm/late_start.png">View Figure 2 at full size</a></figcaption>
</figure>

Figure 1b shows the potential along interpolating paths between generated samples. The potential along these paths split into two wells later in the reverse process than the transition suggested by FID, indicating that trained models may undergo more than one instability.

<h3 id="late-start-initialization">Late start initialization</h3>

<p align="justify">
The idea is to skip part of the early mean-reverting phase while the noisy data distribution is still close to a multivariate Gaussian. For the trained models, we select the starting time empirically by comparing FID at different starts with a fixed number of denoising steps. Our Gaussian initialization scheme, "Gaussian late start" (gls), estimates the mean and covariance matrix of the noise-corrupted dataset at the chosen time and draws the initial samples from the fitted Gaussian. This addresses the distributional mismatch issue that arises from a late start initialization.
</p>

<figure id="gls-comparison">
  <div class="ssb-gls-panels">
    <div>
      <strong>Standard Gaussian</strong>
      <img src="{{ '/assets/img/ssdm/gls-standard-start-500.png' | relative_url }}" alt="Grid of CelebA64 samples from five-step DDIM with standard Gaussian initialization" width="328" height="328" loading="lazy" decoding="async">
    </div>
    <div>
      <strong>Gaussian fitted at the start</strong>
      <img src="{{ '/assets/img/ssdm/gls-fitted-start-500.png' | relative_url }}" alt="Grid of CelebA64 samples from five-step DDIM with a Gaussian fitted to the noisy data at the starting step" width="328" height="328" loading="lazy" decoding="async">
    </div>
  </div>
  <figcaption class="figure-caption">
    Same CelebA64 checkpoint, five-step DDIM schedule, and starting time <span style="white-space: nowrap;">(\(s_{\mathrm{start}}=500\));</span> only the initialization distribution changes. Independent draws shown for qualitative comparison.<br>
    <a href="https://colab.research.google.com/drive/1ONQgBFye2MF9YSHszNvYApzqKYmh_JpA?usp=sharing" style="text-decoration: underline;">Run the GLS notebook in Colab</a>
  </figcaption>
</figure>

### Boost performance on fast samplers

Tables 1a, 1b, and 1c present results for stochastic DDPM and deterministic dynamics using the DDIM and PNDM samplers, demonstrating the performance boost achieved by the Gaussian late start approach in the vanilla samplers.

<figure id="table1" style="text-align: center;">
    <img class="img-fluid" src="{{ site.baseurl }}/assets/img/ssdm/results.png" loading="lazy" decoding="async" alt="Table 1 compares FID with and without Gaussian late initialization for DDPM, DDIM, and PNDM" style="width: 100%;">
  <figcaption class="figure-caption" style="text-align: justify;">Table 1: Summary of findings regarding image generation quality, as measured by FID scores. The performance of the stochastic DDPM sampler (a) is compared to the deterministic DDIM (b) and PNDM (c) samplers in the vanilla case, as well as our Gaussian late start initialization scheme denoted as "gls". Results are presented for 3, 5, and 10 denoising steps (denoted as "n") across diverse datasets.<br><a href="{{ site.baseurl }}/assets/img/ssdm/results.png">View Table 1 at full size</a></figcaption>
</figure>



###  The Striking Performance Boost

<p align="justify">
On CelebA32, Gaussian late initialization reduced DDPM FID from 26.79 to 11.05 with ten denoising steps and from 40.92 to 14.79 with five steps (Table 1a in the paper). Lower FID is better.
</p>
<figure id="figure3" style="text-align: center;">
    <img class="img-fluid" src="{{ site.baseurl }}/assets/img/ssdm/ddpm_results.PNG" loading="lazy" decoding="async" alt="CelebA64 DDPM samples for five and ten denoising steps, with and without Gaussian late initialization" style="width: 100%;">
    <figcaption class="figure-caption" style="text-align: justify;">Figure 3.  Comparison of stochastic DDPM samplers on CelebA64 with varying denoising steps. Subfigures (a) and (c) represent the generative model performance for 5 denoising steps, while (b) and (d) showcase the results for 10 denoising steps. The DDPM was initialized with the common standard initialization point sstart = 800 for 5 steps and sstart = 900 for 10 steps. Gaussian late start (gls-DDPM) used sstart = 400 and achieved lower FID at both step counts.</figcaption>
</figure>


### Diversity analysis
Our analysis suggests that sampling around the instability matters for diversity because small changes during this window can be amplified and affect the final samples. In the CelebA64 comparison in Figure 4, five-step GLS-DDIM produced a broader distribution of classifier-assigned facial race categories than five-step DDIM.

<figure style="align: left; text-align:center;" id="figure4">
        <img class="img-fluid  " src="{{ site.baseurl }}/assets/img/ssdm/diversity_analysis.png" loading="lazy" decoding="async" alt="CelebA64 race composition for the training set and three DDPM or DDIM sampler settings" style="width: 100%;">
        <figcaption class="figure-caption" style="text-align: justify;">Figure 4. Distribution of classifier-assigned facial race categories on CelebA64, measured over 50,000 generated samples for (c) GLS-DDIM and (d) DDIM with 5 denoising steps. Results obtained on (a) training set and (b) DDPM using 1000 denoising steps are provided for reference. Corresponding samples obtained by each set are shown on top of the pie charts. <a href="{{ site.baseurl }}/assets/img/ssdm/diversity_analysis.png">View Figure 4 at full size</a></figcaption>
</figure>

<h2 id="citation">Cite the paper</h2>

<p><a href="https://proceedings.neurips.cc/paper_files/paper/2023/hash/d0da30e312b75a3fffd9e9191f8bc1b0-Abstract-Conference.html">NeurIPS 2023 proceedings</a> · <a href="{{ page.arxiv }}">arXiv version</a></p>

<pre><code>@article{raya2023spontaneous,
  title={Spontaneous symmetry breaking in generative diffusion models},
  author={Raya, Gabriel and Ambrogioni, Luca},
  journal={Advances in Neural Information Processing Systems},
  volume={36},
  pages={66377--66389},
  year={2023}
}</code></pre>
