---

layout: paper
title: "Noise Scheduling as Information-Guided Allocation"
description: "A diffusion noise schedule is not just a corruption curve. During training, it decides where optimization effort is spent. InfoNoise makes that allocation data-adaptive."

teaser_title: '<p align="center"><strong>A good noise schedule can become the wrong training allocation.</strong></p>'
teaser_caption: 'The animations show how conditional entropy $H(X_0 \mid X_u)$ evolves along the corruption path for CIFAR-10, FFHQ, DNA, and ImageNet. Read from high to low noise, the steep part of each curve shows where uncertainty about the clean sample falls fastest per unit log noise. That region shifts across datasets, resolutions, and representations. InfoNoise estimates an entropy-rate profile during training to guide noise sampling.'

date: 2026-02-10
published: true
comments: true
permalink: /blog/2026/infonoise/
tags: diffusion noise-schedule efficient-training InfoNoise symmetry-breaking adaptive-schedules

affiliations:
  - "JADS & Tilburg University"
  - "Sony AI"
  - "University of Cambridge"
  - "Radboud University"
  - "Sony AI & Sony Group Corporation"

authors:
  - name: Gabriel Raya
    affil: 1
  - name: Bac Nguyen
    affil: 2
  - name: Georgios Batzolis
    affil: 3
  - name: Yuhta Takida
    affil: 2
  - name: Dejan Stancevic
    affil: 4
  - name: Naoki Murata
    affil: 2
  - name: Chieh-Hsin Lai
    affil: 2
  - name: Yuki Mitsufuji
    affil: 5
  - name: Luca Ambrogioni
    affil: 4

image:
  - location: "assets/img/infonoise/entropy_evolution.gif"
  - location: "assets/img/infonoise/entropy_evolution_dna.gif"
  - location: "assets/img/infonoise/entropy_evolution_cifar10.gif"
  - location: "assets/img/infonoise/entropy_evolution_imagenet.gif"

arxiv: "https://arxiv.org/abs/2602.18647"

# github: "https://github.com/gabrielraya/infonoise"

_styles: >
  .method { font-variant: small-caps; }

  .key-message {
    padding: 0.8rem 1rem;
    margin: 1rem 0 1.35rem;
    border-left: 4px solid #0079FF;
    background: rgba(0, 121, 255, 0.06);
    border-radius: 0 6px 6px 0;
    font-size: 1.02em;
  }

  .status-note {
    padding: 0.85rem 1rem;
    margin: 0.25rem 0 1.35rem;
    border: 1px solid rgba(0, 121, 255, 0.18);
    border-left: 4px solid #0079FF;
    border-radius: 8px;
    background: rgba(0, 121, 255, 0.055);
    color: #263238;
    font-size: 0.98rem;
    line-height: 1.45;
  }

  .tldr-box, .checklist-box {
    padding: 1rem 1.25rem;
    margin: 1rem 0 1.35rem;
    border: 1px solid rgba(0,0,0,0.1);
    border-radius: 8px;
    background: #fafafa;
  }

  .tldr-box ul, .checklist-box ul {
    margin-bottom: 0;
    padding-left: 1.25rem;
  }

  .tldr-box li, .checklist-box li {
    margin-bottom: 0.35rem;
  }

  .contract-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.85rem;
    margin: 1rem 0 1.35rem;
  }

  .contract-card {
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(0,0,0,0.10);
    border-radius: 8px;
    background: #fff;
    padding: 0.95rem 1rem 0.9rem;
    box-shadow: 0 10px 26px rgba(31, 41, 55, 0.08);
  }

  .contract-card::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 4px;
    background: #0079FF;
  }

  .contract-card.allocation {
    border-color: rgba(37, 99, 235, 0.26);
    border-left: 5px solid #2563eb;
    background: #eef5ff;
  }

  .contract-card.allocation::before {
    background: #2563eb;
  }

  .contract-card.allocation .contract-kicker {
    color: #2563eb;
  }

  .contract-card.entropy {
    border-color: rgba(5, 150, 105, 0.26);
    border-left: 5px solid #059669;
    background: #ecfbf3;
  }

  .contract-card.entropy::before {
    background: #059669;
  }

  .contract-card.entropy .contract-kicker {
    color: #059669;
  }

  .contract-card.adaptive {
    border-color: rgba(180, 83, 9, 0.28);
    border-left: 5px solid #b45309;
    background: #fff6d7;
  }

  .contract-card.adaptive::before {
    background: #b45309;
  }

  .contract-card.adaptive .contract-kicker {
    color: #b45309;
  }

  .contract-kicker {
    font-size: 0.9rem;
    color: rgba(0,0,0,0.62);
    font-weight: 700;
    margin-bottom: 0.25rem;
  }

  .contract-title {
    font-weight: 700;
    margin-bottom: 0.25rem;
  }

  .contract-desc {
    margin: 0;
    font-size: 0.98rem;
    line-height: 1.35;
  }

  .schedule-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 1rem 0 1.35rem;
  }

  .schedule-pill {
    border: 1px solid rgba(0,0,0,0.12);
    border-radius: 999px;
    padding: 0.3rem 0.7rem;
    background: #fff;
    font-size: 0.95rem;
  }

  .figure-caption {
    margin-top: 1rem;
    font-size: 1em;
    color: #555;
    text-align: justify;
  }

  .table-wrap {
    width: 100%;
    overflow-x: auto;
    margin: 1rem 0 1.35rem;
  }

  .results-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.88rem;
  }

  .results-table th,
  .results-table td {
    border-bottom: 1px solid rgba(0,0,0,0.10);
    padding: 0.45rem 0.45rem;
    text-align: right;
    white-space: nowrap;
  }

  .results-table th:first-child,
  .results-table td:first-child,
  .results-table th:nth-child(2),
  .results-table td:nth-child(2) {
    text-align: left;
  }

  .results-table th {
    font-weight: 700;
    background: #f6f8fa;
  }

  .results-table .method-col {
    background: rgba(0, 121, 255, 0.08);
    font-weight: 700;
  }

  @media (max-width: 820px) {
    .contract-row { grid-template-columns: 1fr; }
  }
---

<div class="status-note">
  <strong>Work in progress.</strong>
  This post is being polished as we prepare the full release. The core ideas and figures are ready to read.
</div>

<p align="justify">
  Noise schedules are an essential design choice in diffusion models. They are also an awkward one. Everyone agrees that they matter, but the name hides several different decisions that are easy to mix together: how noise is added, which noise levels are sampled during training, how losses are weighted, and where the sampler later evaluates the trained model.
</p>

<p align="justify">
  This is why schedule design often feels less like a principle and more like inherited infrastructure. Early DDPMs used a linear \(\beta_t\) schedule. Improved DDPM made cosine schedules a strong default. EDM separated many design choices and popularized a log-normal distribution over noise levels. More recent rectified-flow text-to-image models use logit-normal timestep sampling to bias training toward perceptually relevant scales. Each of these choices works somewhere. That is useful, but it also creates a practical problem: when starting a new diffusion project, we often inherit a schedule because it worked for a related setting, not because we know it is the right allocation for the current one.
</p>

<p align="justify">
  If you are new to this topic, Sander Dieleman's post <a href="https://sander.ai/2024/06/14/noise-schedules.html" target="_blank" rel="noopener">Noise schedules considered harmful</a> is the best place to start. The useful lesson is not that schedules are unimportant. It is almost the opposite: schedules matter so much that using one word for several different objects can obscure what is actually being changed.
</p>

<p align="justify">
  This post picks up from the adaptive end of that story. The question is not only which schedule family to choose before training. The harder question is why a fixed schedule should transfer at all. A schedule tuned for natural images may put training effort in a useful part of the path for CIFAR-10, FFHQ, or ImageNet. But if we move to binarized images, digitized pixels, DNA sequences, or language, there is no reason the same part of the path should remain the most useful.
</p>

<div class="contract-row">
  <div class="contract-card allocation">
    <div class="contract-kicker">Hidden variable</div>
    <div class="contract-title">Training allocation</div>
    <p class="contract-desc">
      A schedule is not only a corruption curve. With the loss weight, it decides where optimization effort goes.
    </p>
  </div>
  <div class="contract-card entropy">
    <div class="contract-kicker">Reference signal</div>
    <div class="contract-title">Entropy-rate profile</div>
    <p class="contract-desc">
      The useful region is where noisy observations reduce uncertainty about the clean sample fastest.
    </p>
  </div>
  <div class="contract-card adaptive">
    <div class="contract-kicker">Minimal intervention</div>
    <div class="contract-title">Adaptive sampler</div>
    <p class="contract-desc">
      <span class="method">InfoNoise</span> changes the training-noise distribution while leaving the rest of the recipe fixed.
    </p>
  </div>
</div>

<p align="justify">
  The community has repeatedly noticed a related pattern. Many successful schedules and weightings put extra pressure on intermediate noise levels: not the almost-clean endpoint, and not the pure-noise endpoint, but the region where signal and noise are both present. People describe this in different coordinates: middle timesteps, intermediate noise, logSNR near zero, perceptually relevant scales, or a transition region between signal-dominated and noise-dominated regimes.
</p>

<p align="justify">
  But “the middle” is not an invariant object. The middle of time is not necessarily the middle of \(\sigma\). The middle of \(\sigma\) is not necessarily the middle of log-SNR. And none of these coordinates tells us, by itself, where a particular dataset reveals information about its clean samples. A middle-biased schedule may be a good guess for one representation and a poor guess for another.
</p>

<p align="justify">
  The object we want is therefore not the middle of a coordinate. It is the part of the corruption path where noisy observations actually reduce uncertainty about the clean sample. That is the point of <span class="method">InfoNoise</span>: turn the vague intuition that “some intermediate region matters” into a data-dependent target for training allocation.
</p>

<h2 id="the-schedule-is-not-what-the-optimizer-sees">The schedule is not what the optimizer sees</h2>

<p align="justify">
  A diffusion model is trained on many denoising problems. At one noise level, the model may only need to restore fine detail. At another, it may need to infer coarse structure. At very high noise, the observation may contain almost no usable information about the clean sample. The schedule decides how often these problems appear during training, but that is only part of the story.
</p>

<p align="justify">
  The optimizer does not see a named schedule. It sees examples and weighted losses. If some noise levels are sampled often and their errors are weighted heavily, those regions dominate training. If other noise levels are sampled rarely or downweighted, they almost disappear. Once written this way, a schedule stops looking like a curve and starts looking like a distribution of training pressure.
</p>

<p align="justify">
  Let \(u\) denote a coordinate along a corruption path, written in the data-to-noise direction. For an affine Gaussian path,
</p>

<p align="center">
  \[
  x_u = a(u)x_0 + b(u)\epsilon,
  \qquad
  \epsilon \sim \mathcal N(0,I).
  \]
</p>

<p align="justify">
  The coordinate \(u\) could be time, noise scale, log-SNR, or another monotone parameterization. At each \(u\), the model faces a different denoising problem. If the training sampler has density \(\pi(u)\), the loss has weight \(w(u)\), and the denoising risk at that noise level is \(R_x(u;\theta)\), then the training objective can be written as
</p>

<p align="center">
  \[
  \mathcal L(\theta)
  =
  \int
  \underbrace{\pi(u)w(u)}_{\phi(u)}
  R_x(u;\theta)\,du .
  \]
</p>

<p align="justify">
  The named schedule is not the only important object here. The product
  \[
  \phi(u)=\pi(u)w(u)
  \]
  is the effective training allocation. It tells us how much the objective cares about each part of the denoising path after sampling and weighting have been taken into account.
</p>

<p align="justify">
  This is the first useful reframing. If a schedule sweep improves a model, it may not be because one corruption curve is magically better than another. It may be because the sweep moved training effort toward a more useful part of the path.
</p>

<div class="key-message">
  <strong>Allocation view.</strong>
  Noise schedules are usually drawn as curves, but during training they behave more like a budget. They help decide which denoising problems receive updates. The question is where that budget should go.
</div>

<h2 id="allocation-needs-a-target">Allocation needs a target</h2>

<p align="justify">
  Once we look at schedules this way, the next question is unavoidable. If training effort can be moved around the path, what should it be moved toward?
</p>

<p align="justify">
  Raw denoising loss is not enough. A noise level can have high loss because it is important, but it can also have high loss because the problem is nearly impossible. A low-loss region may be easy because the model has already learned it, or because there was little uncertainty there to resolve in the first place.
</p>

<p align="justify">
  We instead look at conditional entropy:
</p>

<p align="center">
  \[
  H(X_0 \mid X_u).
  \]
</p>

<p align="justify">
  This quantity asks how much uncertainty remains about the clean sample \(X_0\) after observing the noisy sample \(X_u\). At high noise, the observation says little about \(X_0\). At low noise, it almost reveals \(X_0\). The interesting region is where this uncertainty changes fastest.
</p>

<p align="center">
  \[
  \rho^\star(u)
  \propto
  \left|
  \frac{d}{du}H(X_0 \mid X_u)
  \right|.
  \]
</p>

<p align="justify">
  We call this the information profile. It is not “the middle” of an arbitrary coordinate. It is the part of the path where noisy observations reduce uncertainty about the clean sample most rapidly.
</p>

<p align="justify">
  For affine Gaussian corruption paths, this profile is connected to Bayes-optimal denoising error through the I-MMSE identity. If the signal-to-noise ratio is
  \[
  \gamma(u)=\frac{a(u)^2}{b(u)^2},
  \]
  then the unnormalized information profile is
</p>

<p align="center">
  \[
  \rho^\star(u)
  =
  \frac{1}{2}|\gamma'(u)|\,\mathrm{MMSE}(u).
  \]
</p>

<p align="justify">
  In VE coordinates, where
  \[
  x_\sigma=x_0+\sigma\epsilon,
  \]
  the same relationship becomes
</p>

<p align="center">
  \[
  \frac{d}{d\sigma}H(X_0\mid X_\sigma)
  =
  \frac{\mathrm{MMSE}(\sigma)}{\sigma^3}.
  \]
</p>

<p align="justify">
  The MMSE tells us how much uncertainty remains. The entropy rate tells us where uncertainty is being resolved. That distinction is the reason this profile is useful as an allocation target: it does not simply chase large errors; it identifies where the denoising problem is changing. The slope in the teaser is measured per unit \(\log\sigma\), so it is \(\sigma\) times the rate per unit \(\sigma\) for the natural logarithm. Compare the profile and allocation as densities in the same coordinate.
</p>

<h2 id="the-decision-window">The decision window</h2>

<figure class="text-center my-4" style="max-width: 920px; margin-left: auto; margin-right: auto;">
  <img src="{{ site.baseurl }}/assets/img/infonoise/overview.png"
       alt="InfoNoise allocation mismatch overview"
       class="img-fluid d-block w-100"
       style="border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.10);"
       loading="lazy">
  <figcaption class="figure-caption">
    <strong>Training allocation can miss the informative region.</strong>
    <strong>(a)</strong> In a two-state Gaussian channel, the posterior changes most quickly in a narrow decision window.
    <strong>(b)</strong> In mature image settings, inherited schedules often already place effort near this region.
    <strong>(c)</strong> Under representation or modality shift, the information profile can move while the inherited allocation stays put.
    <br><a href="{{ site.baseurl }}/assets/img/infonoise/overview.png">View the full-size allocation overview</a>
  </figcaption>
</figure>

<p align="justify">
  The toy example shows the local mechanism. At high noise, the posterior averages over possible clean states. At low noise, the clean state has essentially been decided. Between these regimes, the observation begins to select one explanation over another. The entropy-rate peak marks this decision window. The dashed score fixed points show a separate feature: where the noisy marginal changes from one mode to two as noise decreases.
</p>

<p align="justify">
  This is close to what people often mean informally when they say that intermediate noise levels matter. But the figure also shows why the informal version is not enough. The useful region is not defined by being halfway along a chosen axis. It is defined by the posterior changing quickly.
</p>

<figure class="text-center my-4" style="max-width: 760px; margin-left: auto; margin-right: auto;">
  <img src="{{ site.baseurl }}/assets/img/infonoise/toy_decision_window.png"
       alt="Toy decision window"
       class="img-fluid d-block w-100"
       style="border-radius: 8px 8px 0 0; box-shadow: 0 4px 16px rgba(0,0,0,0.10);"
       loading="lazy">
  <img src="{{ site.baseurl }}/assets/img/infonoise/opitmal_denoiser.png"
       alt="Optimal denoiser diagnostic"
       class="img-fluid d-block w-100"
       style="border-radius: 0 0 8px 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.10); margin-top: 16px;"
       loading="lazy">
  <figcaption class="figure-caption">
    <strong>Posterior concentration in the toy model and a CIFAR-10 example.</strong>
    In the toy problem, the optimal denoiser moves from averaging over possible clean samples to committing to one branch. The CIFAR-10 strip shows noisy observations of one example (top) and the corresponding posterior means under the empirical data distribution (bottom). It illustrates how a prediction can change sharply as noise varies.
    <br><a href="{{ site.baseurl }}/assets/img/infonoise/toy_decision_window.png">View the full-size toy decision window</a>
    <br><a href="{{ site.baseurl }}/assets/img/infonoise/opitmal_denoiser.png">View the full-size CIFAR-10 strip</a>
  </figcaption>
</figure>

<p align="justify">
  This also connects to our earlier work on <a href="{{ '/blog/2023/symmetry-breaking-diffusion-models/' | relative_url }}">spontaneous symmetry breaking in diffusion models</a>. In generation, structure is not recovered uniformly along the reverse trajectory. There are regimes where samples remain ambiguous, and regimes where they commit. Here we ask the training-side version of the same question: if the denoising problem changes unevenly along the path, why should training effort be inherited from a fixed schedule?
</p>

<h2 id="a-schedule-sweep-is-allocation-search">A schedule sweep is allocation search</h2>

<p align="justify">
  The DNA experiment makes the allocation view concrete. Across the fixed EDM sweep, we keep the per-noise loss, weighting, prediction parameterization, model, optimizer, inference sampler, and evaluation protocol fixed. The only change is \(P_{\mathrm{mean}}\), the location parameter of the EDM log-normal training distribution. Moving this parameter shifts training effort along \(\log\sigma\).
</p>

<figure class="text-center my-4" style="max-width: 920px; margin-left: auto; margin-right: auto;">
  <img src="{{ site.baseurl }}/assets/img/infonoise/dna_edm_alignment_search_1x3.png"
       alt="DNA EDM schedule search as allocation search"
       class="img-fluid d-block w-100"
       style="border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.10);"
       loading="lazy">
  <figcaption class="figure-caption">
    <strong>A schedule sweep repeatedly searches for the right allocation.</strong>
    Sweeping the EDM \(P_{\mathrm{mean}}\) parameter moves training effort along the DNA corruption path. In this sweep, retuned EDM reaches the plotted threshold of 0.460 Sei-FID at about 50,000 processed examples, compared with about 70,000 for the inherited EDM schedule. The <span class="method">InfoNoise</span> run reaches the same threshold at about 40,000 examples and moves toward the informative region online.
    <br><a href="{{ site.baseurl }}/assets/img/infonoise/dna_edm_alignment_search_1x3.png">View the full-size DNA sweep</a>
  </figcaption>
</figure>

<p align="justify">
  This is the practical motivation. If the useful region were known in advance, we could tune a fixed schedule to place mass there. But in a new representation or modality, that region is often exactly what we do not know. A fixed schedule guesses once. A sweep guesses repeatedly. <span class="method">InfoNoise</span> uses a signal measured during training to update the guess.
</p>

<h2 id="infonoise-only-moves-the-sampler">InfoNoise only moves the sampler</h2>

<p align="justify">
  <span class="method">InfoNoise</span> is deliberately narrow. It does not change the architecture, per-noise loss, loss weighting, prediction parameterization, optimizer, EMA, augmentations, inference sampler, or evaluation budget. It changes only the distribution from which training noise levels are sampled. This changes how much each denoising problem contributes to the integrated objective.
</p>

<p align="justify">
  During training, the model already computes denoising losses. <span class="method">InfoNoise</span> bins the unweighted squared errors of the model's clean-sample predictions across noise levels as a proxy for Bayes MMSE. The path factor \(\tfrac12|\gamma'(u)|\) converts this error estimate into an entropy rate in \(u\). Smoothing reduces fluctuations between updates, and a low-noise gate keeps the amplified near-clean estimates from dominating the profile. The resulting normalized estimate \(\widehat{\rho}(u)\) guides the update to the training noise density:
</p>

<p align="center">
  \[
  \pi(u)
  \quad\longrightarrow\quad
  \pi_{\mathrm{InfoNoise}}(u).
  \]
</p>

<p align="justify">
  To obtain the adapted density, divide \(\widehat{\rho}(u)\) by the fixed positive weight \(w(u)\) and normalize. Inverse-CDF sampling draws new noise levels from this density. With \(w(u)\) unchanged, moving \(\pi(u)\) makes the effective allocation proportional to \(\widehat{\rho}(u)\):
</p>

<p align="center">
  \[
  \phi(u)=\pi(u)w(u).
  \]
</p>

<div class="checklist-box">
  <ul>
    <li><strong>Track</strong> denoising losses across corruption levels.</li>
    <li><strong>Estimate</strong> an online information profile \(\widehat{\rho}(u)\).</li>
    <li><strong>Adapt</strong> the training-noise density \(\pi_{\mathrm{InfoNoise}}(u)\).</li>
    <li><strong>Sample</strong> new training noise levels by inverse CDF while keeping the rest of training fixed.</li>
  </ul>
</div>

<figure class="text-center my-4" style="max-width: 760px; margin-left: auto; margin-right: auto;">
  <img src="{{ site.baseurl }}/assets/img/infonoise/entropic_scheduler_cifar10_clean.png"
       alt="InfoNoise inverse-CDF training noise sampler"
       class="img-fluid d-block w-100"
       style="border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.10);"
       loading="lazy">
  <figcaption class="figure-caption">
    <strong>Adaptive sampling with the same per-noise loss and weight.</strong>
    <span class="method">InfoNoise</span> estimates an information profile online, converts it into a training-noise density, and samples new noise levels through the inverse CDF. The two panels show the target allocation and the sampling density after accounting for the loss weight.
    <br><a href="{{ site.baseurl }}/assets/img/infonoise/entropic_scheduler_cifar10_clean.png">View the full-size sampler figure</a>
  </figcaption>
</figure>

<p align="justify">
  This is the first step toward adaptive schedule design in the training sense. The schedule is no longer chosen once, before the distribution of denoising difficulty is known. It is adjusted using a data-dependent signal from the current training run.
</p>

<h2 id="what-changes-in-practice">What changes in practice</h2>

<p align="justify">
  The empirical pattern is intentionally asymmetric. In standard image regimes, fixed schedules have already been tuned extensively. There, <span class="method">InfoNoise</span> mostly recovers a similar allocation and matches strong baselines. That is not a failure of adaptivity; it is what should happen when the inherited allocation is already good.
</p>

<p align="justify">
  The larger gains appear when the inherited allocation is mismatched. In binarized images, digitized images, DNA, and language, the informative region shifts. A schedule tuned for one regime can spend too many updates elsewhere. <span class="method">InfoNoise</span> helps because it follows the measured information profile rather than assuming the image-tuned allocation still applies.
</p>

<p id="infonoise-results-note" align="justify">
  Selected final scores at matched training budgets. NFE is the number of denoiser evaluations per generated sample. On DNA, <span class="method">InfoNoise</span> and cosine both finish at 0.42 Sei-FID, a separate result from the number of examples needed to reach 0.460 in the sweep above. Some transferred baselines also use different loss weights. For example, the transferred EDM setup uses its EDM weight, while log-uniform and <span class="method">InfoNoise</span> use unit weights in the discrete-endpoint comparisons.
</p>

<div class="table-wrap">
  <table class="results-table" aria-describedby="infonoise-results-note">
    <thead>
      <tr>
        <th>Dataset</th>
        <th>Metric</th>
        <th>NFE</th>
        <th>LogU</th>
        <th>Cos</th>
        <th>FM</th>
        <th>EDM</th>
        <th>KG</th>
        <th class="method-col">InfoNoise</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Fashion</td><td>FID down</td><td>35</td><td>2.75</td><td>1.76</td><td>1.93</td><td>1.78</td><td>1.82</td><td class="method-col">1.71</td></tr>
      <tr><td>CIFAR uncond.</td><td>FID down</td><td>35</td><td>5.93</td><td>2.16</td><td>2.31</td><td>2.04</td><td>2.00</td><td class="method-col">1.98</td></tr>
      <tr><td>CIFAR cond.</td><td>FID down</td><td>35</td><td>4.45</td><td>2.11</td><td>2.13</td><td>1.85</td><td>1.84</td><td class="method-col">1.84</td></tr>
      <tr><td>FFHQ 64</td><td>FID down</td><td>79</td><td>4.68</td><td>2.69</td><td>2.72</td><td>2.53</td><td>2.54</td><td class="method-col">2.53</td></tr>
      <tr><td>bMNIST</td><td>FID down</td><td>35</td><td>0.63</td><td>0.52</td><td>0.38</td><td>0.53</td><td>0.38</td><td class="method-col">0.33</td></tr>
      <tr><td>bFashion</td><td>FID down</td><td>35</td><td>1.10</td><td>1.20</td><td>0.80</td><td>0.94</td><td>1.22</td><td class="method-col">0.69</td></tr>
      <tr><td>Digit. CIFAR</td><td>FID down</td><td>255</td><td>17.30</td><td>-</td><td>-</td><td>9.90</td><td>-</td><td class="method-col">3.10</td></tr>
      <tr><td>DNA</td><td>Sei-FID down</td><td>35</td><td>0.61</td><td>0.42</td><td>0.44</td><td>0.45</td><td>0.43</td><td class="method-col">0.42</td></tr>
      <tr><td>OWT-2</td><td>MAUVE up</td><td>127</td><td>0.68</td><td>-</td><td>-</td><td>0.83</td><td>-</td><td class="method-col">0.87</td></tr>
    </tbody>
  </table>
</div>

<p align="justify">
  This table should not be read as saying that adaptive schedules always beat hand-designed schedules. The cleaner reading is: when a mature fixed schedule is already aligned, <span class="method">InfoNoise</span> preserves that allocation; when the information profile moves, <span class="method">InfoNoise</span> follows it.
</p>

<figure class="text-center my-4" style="max-width: 920px; margin-left: auto; margin-right: auto;">
  <img src="{{ site.baseurl }}/assets/img/infonoise/matched_shifted_profile_datasets.png"
       alt="Matched and shifted information profile diagnostics across datasets"
       class="img-fluid d-block w-100"
       style="border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.10);"
       loading="lazy">
  <figcaption class="figure-caption">
    <strong>Transferred schedules can miss the information profile.</strong>
    In matched image regimes, inherited schedules already allocate effort near the measured information profile. Under representation or modality shift, the profile moves away from the inherited allocation. This is where adaptive training noise sampling matters most. The reference profiles in this figure were computed after training from reference denoisers for analysis only. <span class="method">InfoNoise</span> estimates its own profile during training.
    <br><a href="{{ site.baseurl }}/assets/img/infonoise/matched_shifted_profile_datasets.png">View the full-size profile comparison</a>
  </figcaption>
</figure>

<h2 id="what-this-does-not-solve">What this does not solve</h2>

<p align="justify">
  <span class="method">InfoNoise</span> is not a complete theory of diffusion schedules. It adapts the training noise distribution, not the whole training system. The loss weight, prediction parameterization, architecture, optimizer, sampler, guidance mechanism, and endpoint choices still matter. Training allocation and inference discretization are related, but they are not the same problem.
</p>

<p align="justify">
  The online estimate also has practical degrees of freedom: warm-up, smoothing, binning, calibration, and boundary behavior near deterministic limits. These are not cosmetic details. They affect how quickly the sampler should move and how much noise should be trusted in the profile estimate.
</p>

<p align="justify">
  The point is therefore not that schedule design disappears. The point is that one expensive part of schedule design can be made explicit and data-adaptive. Instead of repeatedly sweeping a schedule family to find where effort should go, we can estimate where uncertainty is being resolved and allocate training there.
</p>

<h2 id="how-to-think-about-schedules-after-this">How to think about schedules after this</h2>

<p align="justify">
  The allocation view changes the checklist. When a schedule works or fails, ask:
</p>

<div class="checklist-box">
  <ul>
    <li>Which object changed: the corruption path, the training sampler, the loss weight, the prediction target, or the inference grid?</li>
    <li>After weighting, where is the effective allocation \(\phi(u)=\pi(u)w(u)\)?</li>
    <li>Does that allocation overlap the conditional-entropy-rate profile of the current data?</li>
    <li>If a schedule parameter is swept, is the sweep mainly moving mass along log-SNR?</li>
    <li>If the representation or modality changed, should the informative region be expected to stay in the same place?</li>
  </ul>
</div>

<p align="justify">
  A fixed schedule is not wrong by default. It is wrong when it allocates training effort to the wrong part of the denoising path. For familiar image settings, years of empirical tuning have often already found a good allocation. For new domains, that inherited allocation is a guess.
</p>

<p align="justify">
  <span class="method">InfoNoise</span> replaces that guess with a measured target: the rate at which noisy observations reduce uncertainty about the clean sample. That is the practical shift. Noise-schedule design becomes less about choosing a named curve, and more about asking where the current data actually become informative.
</p>

<h2 id="further-reading">Further reading</h2>

<ul>
  <li><a href="https://arxiv.org/abs/2602.18647" target="_blank" rel="noopener">InfoNoise paper</a></li>
  <li><a href="https://sander.ai/2024/06/14/noise-schedules.html" target="_blank" rel="noopener">Sander Dieleman: Noise schedules considered harmful</a></li>
  <li><a href="https://arxiv.org/abs/2006.11239" target="_blank" rel="noopener">DDPM: Denoising Diffusion Probabilistic Models</a></li>
  <li><a href="https://arxiv.org/abs/2102.09672" target="_blank" rel="noopener">Improved DDPM</a></li>
  <li><a href="https://arxiv.org/abs/2206.00364" target="_blank" rel="noopener">EDM: Elucidating the Design Space of Diffusion-Based Generative Models</a></li>
  <li><a href="https://arxiv.org/abs/2303.09556" target="_blank" rel="noopener">Efficient Diffusion Training via Min-SNR Weighting Strategy</a></li>
  <li><a href="https://arxiv.org/abs/2305.08891" target="_blank" rel="noopener">Common Diffusion Noise Schedules and Sample Steps are Flawed</a></li>
  <li><a href="https://arxiv.org/abs/2403.03206" target="_blank" rel="noopener">Scaling Rectified Flow Transformers for High-Resolution Image Synthesis</a></li>
  <li><a href="https://arxiv.org/abs/cs/0412108" target="_blank" rel="noopener">The I-MMSE identity</a></li>
</ul>
