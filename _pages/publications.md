---
layout: v3
permalink: /publications/
title: publications
description:
years: [2026, 2025, 2024, 2023, 2021, 2020]
nav: true
---

<section class="blog-top page-top dark field" aria-labelledby="h-pubs">
  <div class="wrap">
    <h1 id="h-pubs">Publications</h1>
    <div>
      <p class="dek">Full list of publications by year. PDF, code, and blog links are provided where available.</p>
      <ul class="id-links">
        <li><a class="ext" href="https://scholar.google.com/citations?user={{ site.scholar_userid }}">Google Scholar</a></li>
        <li><a href="{{ '/#research' | relative_url }}">Selected research by theme</a></li>
      </ul>
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap publications">
{% for y in page.years %}
    <div class="pgroup year">
      <h2 class="pgroup-h year">{{y}}</h2>
      <div>
{% bibliography -f papers -q @*[year={{y}}]* %}
      </div>
    </div>
{% endfor %}
  </div>
</section>
