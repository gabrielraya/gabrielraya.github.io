(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var SVGNS = "http://www.w3.org/2000/svg";

  /* Research map: theme lanes, paper nodes and documented relationships ---- */
  var pmap = document.querySelector("[data-pmap]");
  var dataEl = document.getElementById("pubs-data");
  if (pmap && dataEl) {
    var data = JSON.parse(dataEl.textContent);
    var readout = document.querySelector("[data-readout]");
    var idle = readout.innerHTML;
    var themes = {};
    var nodes = {};
    var items = {};
    data.themes.forEach(function (th) {
      themes[th.id] = th;
      var lane = document.createElement("div");
      lane.className = "lane t-" + th.id;
      lane.setAttribute("role", "group");
      lane.setAttribute("aria-label", th.label);
      var own = data.items.filter(function (p) { return p.theme === th.id; });
      var head = document.createElement("div");
      head.className = "lane-head";
      head.innerHTML = "<span></span><span class=\"n\"></span>";
      head.firstChild.textContent = th.label;
      head.lastChild.textContent = own.length + (own.length === 1 ? " entry" : " entries");
      lane.appendChild(head);
      own.forEach(function (p) {
        items[p.id] = p;
        var a = document.createElement("a");
        a.className = "node " + (p.kind === "co" ? "co" : p.kind === "ongoing" ? "on" : "f");
        a.href = p.href;
        a.setAttribute("aria-label", th.label + ": " + p.title + ". " + p.record + ". " + p.role + ".");
        var mk = document.createElement("span"); mk.className = "mk"; mk.setAttribute("aria-hidden", "true");
        var nt = document.createElement("span"); nt.className = "nt"; nt.textContent = p.short;
        var nr = document.createElement("span"); nr.className = "nr"; nr.textContent = p.record;
        a.appendChild(mk); a.appendChild(nt); a.appendChild(nr);
        a._id = p.id;
        if (p.slot) a.style.gridRow = String(p.slot + 1);
        lane.appendChild(a);
        nodes[p.id] = a;
      });
      pmap.appendChild(lane);
    });

    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "wires");
    svg.setAttribute("aria-hidden", "true");
    pmap.insertBefore(svg, pmap.firstChild);
    var paths = [];

    var draw = function () {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      paths = [];
      if (getComputedStyle(svg).display === "none") return;
      var box = pmap.getBoundingClientRect();
      var defs = document.createElementNS(SVGNS, "defs");
      svg.appendChild(defs);
      data.links.forEach(function (l, i) {
        var A = nodes[l.a], B = nodes[l.b];
        if (!A || !B) return;
        var ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect();
        var r = function (q) { return { l: q.left - box.left, r: q.right - box.left, t: q.top - box.top, m: q.top - box.top + q.height / 2 }; };
        ra = r(ra); rb = r(rb);
        var d, x1, y1, x2, y2;
        if (Math.abs(ra.l - rb.l) < 4) {
          var top = ra.t < rb.t ? ra : rb, bot = ra.t < rb.t ? rb : ra;
          x1 = top.l; y1 = top.m; x2 = bot.l; y2 = bot.m;
          d = "M" + x1 + " " + y1 + " C" + (x1 - 18) + " " + y1 + " " + (x2 - 18) + " " + y2 + " " + x2 + " " + y2;
        } else {
          var L = ra.l < rb.l ? ra : rb, R = ra.l < rb.l ? rb : ra;
          x1 = L.r; y1 = L.m; x2 = R.l; y2 = R.m;
          var dx = (x2 - x1) / 2;
          d = "M" + x1 + " " + y1 + " C" + (x1 + dx) + " " + y1 + " " + (x2 - dx) + " " + y2 + " " + x2 + " " + y2;
        }
        var g = document.createElementNS(SVGNS, "linearGradient");
        g.setAttribute("id", "wire" + i);
        g.setAttribute("gradientUnits", "userSpaceOnUse");
        g.setAttribute("x1", x1); g.setAttribute("y1", y1); g.setAttribute("x2", x2); g.setAttribute("y2", y2 + 0.01);
        [[0, A], [1, B]].forEach(function (s) {
          var stop = document.createElementNS(SVGNS, "stop");
          stop.setAttribute("offset", s[0]);
          stop.setAttribute("stop-color", getComputedStyle(s[1]).getPropertyValue("--t-glow").trim());
          g.appendChild(stop);
        });
        defs.appendChild(g);
        var p = document.createElementNS(SVGNS, "path");
        p.setAttribute("d", d);
        p.setAttribute("stroke", "url(#wire" + i + ")");
        if (l.style === "shared") p.setAttribute("class", "dashed");
        p._l = l;
        svg.appendChild(p);
        paths.push(p);
      });
    };

    var show = function (a) {
      var id = a ? a._id : null;
      var linked = {};
      data.links.forEach(function (l) {
        if (l.a === id) linked[l.b] = l;
        if (l.b === id) linked[l.a] = l;
      });
      Object.keys(nodes).forEach(function (k) {
        nodes[k].classList.toggle("is-active", k === id);
        nodes[k].classList.toggle("is-linked", !!linked[k]);
      });
      paths.forEach(function (p) { p.classList.toggle("is-active", !!id && (p._l.a === id || p._l.b === id)); });
      pmap.classList.toggle("is-pointing", !!a);
      if (!a) { readout.className = "map-readout"; readout.innerHTML = idle; return; }
      var p = items[id];
      readout.className = "map-readout t-" + p.theme;
      readout.innerHTML = "";
      var m = document.createElement("span"); m.className = "ro-meta"; m.textContent = themes[p.theme].label + " \u00b7 " + p.record;
      var t = document.createElement("span"); t.className = "ro-title"; t.textContent = p.title;
      var r = document.createElement("span"); r.className = "ro-role"; r.textContent = p.role;
      readout.appendChild(m); readout.appendChild(t); readout.appendChild(r);
      var keys = Object.keys(linked);
      if (keys.length) {
        var ul = document.createElement("ul"); ul.className = "ro-links";
        keys.forEach(function (k) {
          var li = document.createElement("li");
          var b = document.createElement("b"); b.textContent = items[k].short;
          li.appendChild(b);
          li.appendChild(document.createTextNode(" \u2014 " + linked[k].reason));
          ul.appendChild(li);
        });
        readout.appendChild(ul);
      }
    };
    Object.keys(nodes).forEach(function (k) {
      var a = nodes[k];
      a.addEventListener("mouseenter", function () { show(a); });
      a.addEventListener("focus", function () { show(a); });
      a.addEventListener("blur", function () { show(null); });
    });
    pmap.addEventListener("mouseleave", function () { show(null); });

    var relations = document.querySelector(".relations");
    if (relations && window.matchMedia("(max-width: 1000px)").matches) relations.open = true;

    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    if ("ResizeObserver" in window) new ResizeObserver(function () { draw(); }).observe(pmap);
    else window.addEventListener("resize", draw);
  }

  /* Publications: group by theme (default) or by year ----------------------- */
  var pubsRoot = document.querySelector("[data-pubs]");
  var pubTools = document.querySelector("[data-pub-group]");
  if (pubsRoot && pubTools) {
    // Fonts and the research map can shift the publications after the initial fragment scroll.
    function alignPublicationAlias() {
      var target = document.getElementById(window.location.hash.slice(1));
      if (target && target.classList.contains("pub-alias")) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }

    window.addEventListener("hashchange", alignPublicationAlias);
    window.addEventListener("load", function () {
      document.fonts.ready.then(alignPublicationAlias);
    });

    var themeGroups = Array.prototype.slice.call(pubsRoot.querySelectorAll(".pgroup"));
    var original = Array.prototype.slice.call(pubsRoot.querySelectorAll(".pub")).map(function (el) { return [el, el.parentNode]; });
    var yearBox = null;
    var setMode = function (mode) {
      pubTools.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode") === mode ? "true" : "false"); });
      if (mode === "year") {
        if (!yearBox) { yearBox = document.createElement("div"); pubsRoot.appendChild(yearBox); }
        yearBox.innerHTML = "";
        var sorted = original.map(function (o) { return o[0]; }).sort(function (x, y) {
          return (y.getAttribute("data-year") - x.getAttribute("data-year")) ||
            (y.getAttribute("data-sort") > x.getAttribute("data-sort") ? 1 : -1);
        });
        var cur = null, list = null;
        sorted.forEach(function (el) {
          var yr = el.getAttribute("data-year");
          if (yr !== cur) {
            cur = yr;
            var g = document.createElement("div"); g.className = "pgroup year";
            var h = document.createElement("div"); h.className = "pgroup-h"; h.textContent = yr;
            list = document.createElement("div");
            g.appendChild(h); g.appendChild(list); yearBox.appendChild(g);
          }
          list.appendChild(el);
        });
        themeGroups.forEach(function (g) { g.hidden = true; });
      } else {
        original.forEach(function (o) { o[1].appendChild(o[0]); });
        if (yearBox) yearBox.innerHTML = "";
        themeGroups.forEach(function (g) { g.hidden = false; });
      }
    };
    pubTools.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-mode]");
      if (b) setMode(b.getAttribute("data-mode"));
    });
  }

  /* Blog index filters ------------------------------------------------------ */
  var filters = document.querySelector("[data-filters]");
  if (filters) {
    filters.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-type]");
      if (!btn) return;
      var type = btn.getAttribute("data-type");
      filters.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      document.querySelectorAll("[data-entry-type]").forEach(function (el) {
        el.hidden = !(type === "all" || el.getAttribute("data-entry-type") === type);
      });
    });
  }

  /* Article table of contents ---------------------------------------------- */
  var body = document.querySelector(".a-body");
  var toc = document.querySelector("[data-toc]");
  var tocMobile = document.querySelector("[data-toc-mobile]");
  if (body && toc) {
    var heads = Array.prototype.slice.call(body.querySelectorAll("h2[id]"));
    var tocItems = [{ id: "top", text: "Introduction", intro: true }].concat(
      heads.map(function (h) { return { id: h.id, text: h.textContent.trim() }; })
    );
    var links = [];
    tocItems.forEach(function (it) {
      var li = document.createElement("li");
      if (it.intro) li.className = "toc-intro";
      var a = document.createElement("a");
      a.href = "#" + it.id;
      a.textContent = it.text;
      li.appendChild(a);
      toc.appendChild(li);
      links.push(a);
      if (tocMobile && !it.intro) {
        var li2 = document.createElement("li");
        var a2 = document.createElement("a");
        a2.href = "#" + it.id;
        a2.textContent = it.text;
        li2.appendChild(a2);
        tocMobile.appendChild(li2);
      }
    });
    var targets = [document.getElementById("top")].concat(heads);
    var update = function () {
      var y = window.scrollY + 160;
      var idx = 0;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top + window.scrollY <= y) idx = i; });
      links.forEach(function (a, i) {
        a.classList.toggle("active", i === idx);
        if (i === idx) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* Animation figures: dataset tabs, play/pause, frame scrubber ------------- */
  document.querySelectorAll("[data-anim]").forEach(function (fig) {
    var video = fig.querySelector("video");
    var playBtn = fig.querySelector("[data-play]");
    var range = fig.querySelector("input[type=range]");
    var out = fig.querySelector("[data-frame]");
    var tabs = Array.prototype.slice.call(fig.querySelectorAll("[role=tab]"));
    var fps = parseFloat(fig.getAttribute("data-fps")) || 5;
    var frames = parseInt(fig.getAttribute("data-frames"), 10) || 30;
    var wantPlay = !reduceMotion.matches;
    var visible = false;

    var setBtn = function () {
      var playing = !video.paused;
      playBtn.textContent = playing ? "Pause" : "Play";
      playBtn.setAttribute("aria-label", (playing ? "Pause" : "Play") + " animation");
    };
    var showFrame = function () {
      var f = Math.min(frames - 1, Math.floor(video.currentTime * fps + 1e-6));
      range.value = f;
      out.textContent = String(f + 1).padStart(2, "0") + " / " + frames;
    };
    var sync = function () { if (wantPlay && visible) video.play().catch(function () {}); else video.pause(); };

    var blobs = {};
    var load = function (src, poster) {
      video.poster = poster;
      var apply = function (url) {
        video.src = url;
        video.addEventListener("loadeddata", function once() {
          video.removeEventListener("loadeddata", once);
          if (!wantPlay) video.currentTime = (frames - 0.5) / fps;
          sync();
        });
      };
      if (blobs[src]) return apply(blobs[src]);
      fetch(src).then(function (r) { return r.blob(); })
        .then(function (b) { blobs[src] = URL.createObjectURL(b); apply(blobs[src]); })
        .catch(function () { apply(src); });
    };

    playBtn.addEventListener("click", function () { wantPlay = video.paused; sync(); });
    video.addEventListener("play", setBtn);
    video.addEventListener("pause", setBtn);
    video.addEventListener("timeupdate", showFrame);
    range.addEventListener("input", function () {
      wantPlay = false; video.pause();
      video.currentTime = (parseInt(range.value, 10) + 0.5) / fps;
      showFrame();
    });
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); t.tabIndex = t === tab ? 0 : -1; });
        video.setAttribute("aria-label", tab.getAttribute("data-label"));
        document.querySelectorAll("[data-dataset-name]").forEach(function (el) { el.textContent = tab.textContent; });
        load(tab.getAttribute("data-src"), tab.getAttribute("data-poster"));
      });
      tab.addEventListener("keydown", function (e) {
        var i = tabs.indexOf(tab);
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
          n.focus(); n.click(); e.preventDefault();
        }
      });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(video);
    } else { visible = true; sync(); }
    reduceMotion.addEventListener && reduceMotion.addEventListener("change", function () { wantPlay = !reduceMotion.matches; sync(); });
    if (!wantPlay) fig.querySelector(".rm-note").hidden = false;
    var first = fig.querySelector("[role=tab][aria-selected=true]");
    load(first.getAttribute("data-src"), first.getAttribute("data-poster"));
    setBtn();
  });

  /* Copy citation ----------------------------------------------------------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var pre = document.getElementById(btn.getAttribute("data-copy"));
      navigator.clipboard && navigator.clipboard.writeText(pre.textContent.trim()).then(function () {
        btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy BibTeX"; }, 1600);
      });
    });
  });
})();
