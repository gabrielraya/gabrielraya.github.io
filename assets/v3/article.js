(() => {
  const reading = document.querySelector("[data-article-reading]");
  if (reading) {
    const contents = reading.querySelector("[data-article-contents]");
    const list = contents.querySelector("ol");
    const headings = [...reading.querySelectorAll("d-article > h2[id]")];
    const introduction = reading.querySelector("#article-introduction");

    if (headings.length && introduction) {
      const sections = [introduction, ...headings];
      const links = sections.map((section) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = "#" + section.id;
        link.textContent = section === introduction ? "Introduction" : section.textContent.trim();
        item.append(link);
        list.append(item);
        return link;
      });
      const desktop = window.matchMedia("(min-width: 1080px)");
      contents.open = desktop.matches;
      contents.hidden = false;
      desktop.addEventListener("change", () => { contents.open = desktop.matches; });
      list.addEventListener("click", (event) => {
        if (!desktop.matches && event.target.closest("a")) contents.open = false;
      });

      let active = -1;
      let scheduled = false;
      const header = document.querySelector(".site-header");
      function updateContents() {
        const threshold = (header?.offsetHeight ?? 0) + 44;
        let current = 0;
        for (let i = 1; i < sections.length; i++) {
          if (sections[i].getBoundingClientRect().top > threshold) break;
          current = i;
        }
        if (current !== active) {
          links[active]?.removeAttribute("aria-current");
          links[current].setAttribute("aria-current", "location");
          active = current;
        }
        scheduled = false;
      }
      window.addEventListener("scroll", () => {
        if (!scheduled) {
          scheduled = true;
          requestAnimationFrame(updateContents);
        }
      }, { passive: true });
      window.addEventListener("resize", updateContents);
      updateContents();
    }

    const table = reading.querySelector(".table-wrap");
    if (table) {
      table.tabIndex = 0;
      table.setAttribute("role", "region");
      table.setAttribute("aria-label", "Results table");
    }
  }

  const animation = document.querySelector("[data-article-animation]");
  if (!animation) return;

  const video = animation.querySelector("video");
  const controls = animation.querySelector("[data-animation-controls]");
  const tablist = animation.querySelector('[role="tablist"]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const plot = animation.querySelector('[role="tabpanel"]');
  const play = animation.querySelector("[data-animation-play]");
  const range = animation.querySelector("[data-animation-frame]");
  const counter = animation.querySelector("[data-frame-count]");
  const status = animation.querySelector(".v3-animation-status");
  const fps = Number(animation.dataset.fps);
  const frames = Number(animation.dataset.frames);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let selected = tabs[0];
  let pendingFrame = null;
  let callback = null;

  function showFrame(frame) {
    range.value = frame;
    range.setAttribute("aria-valuetext", `Frame ${frame} of ${frames}`);
    counter.textContent = `${frame} / ${frames}`;
  }
  function showTime(time) {
    if (pendingFrame === null) showFrame(Math.min(frames, Math.floor(time * fps + 0.0001) + 1));
  }
  function seek(frame) {
    // Seek inside the frame interval to avoid rounding onto the preceding frame.
    video.currentTime = (frame - 0.5) / fps;
  }
  function loadSelectedVideo() {
    if (!video.hasAttribute("src")) {
      video.preload = "auto";
      video.src = selected.dataset.video;
    }
  }
  function playbackError() {
    status.textContent = "The video could not load. The original GIFs are available below.";
    status.hidden = false;
  }
  function trackPresentedFrame(_time, metadata) {
    showTime(metadata.mediaTime);
    callback = video.paused ? null : video.requestVideoFrameCallback(trackPresentedFrame);
  }
  function syncMotionPreference() {
    video.loop = !motion.matches;
    if (motion.matches) video.pause();
  }

  function selectDataset(tab) {
    if (tab === selected) return;
    selected.setAttribute("aria-selected", "false");
    selected.tabIndex = -1;
    selected = tab;
    selected.setAttribute("aria-selected", "true");
    selected.tabIndex = 0;
    plot.setAttribute("aria-labelledby", selected.id);
    video.pause();
    pendingFrame = null;
    video.removeAttribute("src");
    video.preload = "none";
    video.poster = selected.dataset.poster;
    video.setAttribute("aria-label", `${selected.textContent} forward noising and conditional entropy`);
    video.load();
    status.hidden = true;
    showFrame(1);
  }
  tablist.addEventListener("click", (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) selectDataset(tab);
  });
  tablist.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    let next;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectDataset(tabs[next]);
    tabs[next].focus();
  });
  play.addEventListener("click", () => {
    if (video.paused) {
      loadSelectedVideo();
      video.play().catch((error) => { if (error.name !== "AbortError") playbackError(); });
    } else {
      video.pause();
    }
  });
  range.addEventListener("input", () => {
    const frame = Number(range.value);
    video.pause();
    showFrame(frame);
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      seek(frame);
    } else {
      pendingFrame = frame;
      loadSelectedVideo();
    }
  });
  video.addEventListener("loadedmetadata", () => {
    if (pendingFrame !== null) {
      const frame = pendingFrame;
      pendingFrame = null;
      seek(frame);
    }
  });
  video.addEventListener("play", () => {
    play.textContent = "Pause";
    if (video.requestVideoFrameCallback && callback === null) {
      callback = video.requestVideoFrameCallback(trackPresentedFrame);
    }
  });
  video.addEventListener("pause", () => {
    play.textContent = "Play";
    if (callback !== null) {
      video.cancelVideoFrameCallback(callback);
      callback = null;
    }
  });
  video.addEventListener("seeked", () => showTime(video.currentTime));
  if (!video.requestVideoFrameCallback) {
    video.addEventListener("timeupdate", () => showTime(video.currentTime));
  }
  video.addEventListener("error", playbackError);
  motion.addEventListener("change", syncMotionPreference);
  syncMotionPreference();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    }).observe(video);
  }
  showFrame(1);
  controls.hidden = false;
})();
