/* ==========================================================================
   Jason Franklin | JAFFLE Media — Broadcast-Quality Video & Audio Worldwide
   Zero-reflow GPU scroll choreography + native HD showreel + standalone audio
   ========================================================================== */

// Configure live delivery for static GitHub Pages launch:
// - Set `endpoint` to your Formspree / Web3Forms URL (e.g. "https://formspree.io/f/xxxxxxx")
//   for direct background POST delivery without leaving the page.
// - Set `contactEmail` to Jason's real inbox for fallback email launch.
const FORM_CONFIG = {
  endpoint: "",
  contactEmail: ""
};

const PRODUCTION_CREDITS = {
  storm: {
    eyebrow: "NRMA INSURANCE & NETWORK TEN · BUSINESS BRANDED CONTENT",
    title: "Storm Season — Branded Television Content",
    img: "https://images.unsplash.com/photo-1784407089139-0ea7d4c10c0d?auto=format&fit=crop&w=1400&q=85",
    metric: "Branded Content",
    summary:
      "Branded television content produced for Network Ten and NRMA Insurance—demonstrating how broadcast-grade narrative, picture, and audio turn a commercial brand message into television audiences remember.",
    network: "NRMA Insurance & Network Ten",
    role: "Branded Content Producer"
  },
  bhg: {
    eyebrow: "SEVEN NETWORK · FLAGSHIP TELEVISION",
    title: "Better Homes & Gardens",
    img: "./assets/outcome-ev-track.jpg",
    metric: "Executive Producer",
    summary:
      "As Executive Producer of Better Homes & Gardens for the Seven Network, Jason Franklin led prime-time national television production—overseeing story direction, crews, schedules, and commercial-grade picture and sound across one of Australia's most watched programs.",
    network: "Seven Network",
    role: "Executive Producer"
  },
  flavour: {
    eyebrow: "SBS · NATIONAL TELEVISION SERIES",
    title: "Destination Flavour",
    img: "https://images.unsplash.com/photo-1724156042356-43773ad5f8ce?auto=format&fit=crop&w=1400&q=85",
    metric: "Series Producer",
    summary:
      "Series Producer for SBS's Destination Flavour—crafting visually rich, character-driven storytelling designed to hold audience attention from the opening sequence through final credits.",
    network: "SBS",
    role: "Series Producer"
  }
};

(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const siteRoot = document.getElementById("siteRoot");

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  // Trigger hero entrance immediately on load
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (siteRoot) siteRoot.classList.add("is-mounted");
    });
  });

  // Smooth scrolling for nav & anchor links
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion ? "auto" : "smooth" });
    });
  });

  // ------------------------------------------------------------------------
  // 1. Native HTML5 Primary Showreel Player (assets/jason-showreel.mp4)
  // ------------------------------------------------------------------------
  const proPlayer = document.getElementById("proPlayer");
  const proVideo = document.getElementById("proReelVideo");
  const proPlayOverlay = document.getElementById("proPlayOverlay");
  const proPlayDur = document.getElementById("proPlayDur");
  const proInlinePlayBtn = document.getElementById("proInlinePlayBtn");
  const proIconPlay = document.getElementById("proIconPlay");
  const proIconPause = document.getElementById("proIconPause");
  const proScrubRail = document.getElementById("proScrubRail");
  const proScrubRange = document.getElementById("proScrubRange");
  const proScrubProgress = document.getElementById("proScrubProgress");
  const proScrubKnob = document.getElementById("proScrubKnob");
  const proScrubTime = document.getElementById("proScrubTime");
  const proMuteBtn = document.getElementById("proMuteBtn");
  const proIconVolOn = document.getElementById("proIconVolOn");
  const proIconVolOff = document.getElementById("proIconVolOff");
  const proTheaterBtn = document.getElementById("proTheaterBtn");
  const workPlayReelBtn = document.getElementById("workPlayReelBtn");

  let hasStartedReelOnce = false;

  // Smooth ease-out programmatic scroll when Play is clicked before enlargement finishes
  let activeAutoScrollRaf = null;

  function cancelAutoScroll() {
    if (activeAutoScrollRaf !== null) {
      cancelAnimationFrame(activeAutoScrollRaf);
      activeAutoScrollRaf = null;
    }
  }

  ["wheel", "touchstart", "pointerdown"].forEach((evt) => {
    window.addEventListener(evt, cancelAutoScroll, { passive: true });
  });

  function animateScrollTo(targetY, duration = 680) {
    cancelAutoScroll();
    const startY = window.scrollY;
    const delta = targetY - startY;
    if (Math.abs(delta) < 3) return;
    if (reducedMotion) {
      window.scrollTo(0, targetY);
      renderScrollFrame();
      return;
    }
    const startTime = performance.now();
    function step(now) {
      const t = clamp((now - startTime) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      window.scrollTo(0, startY + delta * eased);
      renderScrollFrame();
      if (t < 1) {
        activeAutoScrollRaf = requestAnimationFrame(step);
      } else {
        activeAutoScrollRaf = null;
      }
    }
    activeAutoScrollRaf = requestAnimationFrame(step);
  }

  function syncInlinePlayerUI() {
    if (!proVideo) return;
    const playing = !proVideo.paused && !proVideo.ended;
    proPlayer.classList.toggle("is-playing", playing);
    if (proIconPlay) proIconPlay.hidden = playing;
    if (proIconPause) proIconPause.hidden = !playing;

    const dur = proVideo.duration || 234;
    const cur = hasStartedReelOnce ? (proVideo.currentTime || 0) : 0;
    const pct = clamp((cur / dur) * 100, 0, 100);
    if (proScrubProgress) proScrubProgress.style.width = `${pct.toFixed(2)}%`;
    if (proScrubKnob) proScrubKnob.style.left = `${pct.toFixed(2)}%`;
    if (proScrubRange) proScrubRange.value = String(Math.round(pct * 10));
    if (proScrubTime) proScrubTime.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
    if (proPlayDur) proPlayDur.textContent = formatTime(dur);
  }

  function toggleInlineVideo() {
    if (!proVideo) return;
    if (proVideo.paused || proVideo.ended) {
      if (!hasStartedReelOnce || proVideo.ended) {
        hasStartedReelOnce = true;
        proVideo.currentTime = 0;
      }
      proVideo.play().catch(() => {});

      // If played before showreel finishes enlarging, smoothly scroll to full max-size point
      measureLayout();
      if (window.scrollY < metrics.stageExpandEnd - 4) {
        animateScrollTo(Math.round(metrics.stageExpandEnd), 700);
      }
    } else {
      proVideo.pause();
    }
  }

  if (proVideo) {
    proVideo.addEventListener("loadedmetadata", syncInlinePlayerUI);
    proVideo.addEventListener("play", syncInlinePlayerUI);
    proVideo.addEventListener("pause", syncInlinePlayerUI);
    proVideo.addEventListener("ended", syncInlinePlayerUI);
    proVideo.addEventListener("timeupdate", syncInlinePlayerUI);
    proVideo.addEventListener("seeked", syncInlinePlayerUI);

    if (proPlayOverlay) {
      proPlayOverlay.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleInlineVideo();
      });
    }

    proVideo.addEventListener("click", () => {
      toggleInlineVideo();
    });

    if (proInlinePlayBtn) {
      proInlinePlayBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleInlineVideo();
      });
    }

    function applySeekRatio(ratio) {
      hasStartedReelOnce = true;
      const dur = proVideo.duration || 234;
      const target = clamp(ratio, 0, 1) * dur;
      proVideo.currentTime = target;
      const pct = clamp(ratio, 0, 1) * 100;
      if (proScrubProgress) proScrubProgress.style.width = `${pct.toFixed(2)}%`;
      if (proScrubKnob) proScrubKnob.style.left = `${pct.toFixed(2)}%`;
      if (proScrubTime) proScrubTime.textContent = `${formatTime(target)} / ${formatTime(dur)}`;
    }

    if (proScrubRange) {
      proScrubRange.addEventListener("click", (e) => e.stopPropagation());
      proScrubRange.addEventListener("input", () => {
        applySeekRatio(Number(proScrubRange.value) / 1000);
      });
      proScrubRange.addEventListener("change", () => {
        applySeekRatio(Number(proScrubRange.value) / 1000);
      });
    }

    if (proScrubRail) {
      proScrubRail.addEventListener("click", (e) => {
        e.stopPropagation();
        const rect = proScrubRail.getBoundingClientRect();
        if (rect.width > 0) {
          const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
          if (proScrubRange) proScrubRange.value = String(Math.round(ratio * 1000));
          applySeekRatio(ratio);
        }
      });
    }

    if (proMuteBtn) {
      proMuteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        proVideo.muted = !proVideo.muted;
        if (proIconVolOn) proIconVolOn.hidden = proVideo.muted;
        if (proIconVolOff) proIconVolOff.hidden = !proVideo.muted;
      });
    }

    if (proTheaterBtn) {
      proTheaterBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const t = hasStartedReelOnce ? (proVideo.currentTime || 0) : 0;
        proVideo.pause();
        openReelModal(t);
      });
    }
  }

  if (workPlayReelBtn) {
    workPlayReelBtn.addEventListener("click", () => {
      if (proVideo && !proVideo.paused) proVideo.pause();
      openReelModal(0);
    });
  }

  // ------------------------------------------------------------------------
  // 2. Zero-Reflow GPU Scroll Engine (Cached Metrics + Passive Scroll + rAF)
  // ------------------------------------------------------------------------
  const proNav = document.getElementById("proNav");
  const proStageTrack = document.getElementById("proStageTrack");
  const proStageSticky = document.getElementById("proStageSticky");
  const proStageShell = document.getElementById("proStageShell");
  const proStageScrollRail = document.getElementById("proStageScrollRail");
  const proStageScrollFill = document.getElementById("proStageScrollFill");
  const proStageCue = document.getElementById("proStageCue");
  const proStageCuePct = document.getElementById("proStageCuePct");
  const proStudioHalo = document.getElementById("proStudioHalo");

  const proStickyTrack = document.getElementById("proStickyTrack");
  const proStickyViewport = proStickyTrack ? proStickyTrack.querySelector(".pro-sticky-viewport") : null;
  const proChapters = Array.from(document.querySelectorAll("#proChapters .pro-chapter"));
  const proSlides = Array.from(document.querySelectorAll(".pro-cinema-slide"));
  const chapterBars = proChapters.map((ch) => ch.querySelector(".pro-chapter__bar span"));
  const slideBars = proSlides.map((sl) => sl.querySelector(".pro-cinema-progress span"));

  let currentChapter = -1;
  let lastCuePct = -1;
  let metrics = {
    isMobile: window.innerWidth <= 960,
    vh: window.innerHeight,
    stagePinStart: 0,
    stagePinEnd: 1,
    stageExpandEnd: 1,
    craftTrackTop: 0,
    craftStickyTop: 84,
    craftScrollable: 1
  };

  function measureLayout() {
    const sy = window.scrollY;
    const isMobile = window.innerWidth <= 960;
    const vh = window.innerHeight;
    metrics.isMobile = isMobile;
    metrics.vh = vh;

    if (proStageTrack && proStageSticky) {
      const trackTopDoc = proStageTrack.getBoundingClientRect().top + sy;
      const stickyTopPx = parseFloat(getComputedStyle(proStageSticky).top) || (isMobile ? 68 : 82);
      const stickyH = proStageSticky.offsetHeight || (isMobile ? 380 : 520);
      const pinStart = Math.max(1, trackTopDoc - stickyTopPx);
      const pinEnd = Math.max(pinStart + 1, trackTopDoc + proStageTrack.offsetHeight - stickyH - stickyTopPx);
      const pinSpan = pinEnd - pinStart;
      metrics.stagePinStart = pinStart;
      metrics.stagePinEnd = pinEnd;
      metrics.stageExpandEnd = pinStart + pinSpan * 0.28;
    }

    if (proStickyTrack && proStickyViewport) {
      metrics.craftTrackTop = proStickyTrack.getBoundingClientRect().top + sy;
      metrics.craftStickyTop = parseFloat(getComputedStyle(proStickyViewport).top) || (isMobile ? 66 : 84);
      metrics.craftScrollable = Math.max(1, proStickyTrack.offsetHeight - vh);
    }
  }

  function setChapter(idx, localProgress = 0) {
    if (idx !== currentChapter) {
      currentChapter = idx;
      proChapters.forEach((ch, i) => ch.classList.toggle("is-active", i === idx));
      proSlides.forEach((sl, i) => sl.classList.toggle("is-active", i === idx));
    }

    const activeRatio = clamp(localProgress, 0, 1);

    for (let i = 0; i < chapterBars.length; i += 1) {
      const ratio = i < idx ? 1 : i > idx ? 0 : activeRatio;
      const rStr = ratio.toFixed(4);
      if (chapterBars[i]) chapterBars[i].style.transform = `scaleY(${rStr})`;
      if (slideBars[i]) slideBars[i].style.transform = `scaleX(${rStr})`;
    }
  }

  function renderScrollFrame() {
    if (reducedMotion) return;
    const sy = window.scrollY;
    const { isMobile } = metrics;

    if (proNav) {
      proNav.classList.toggle("is-scrolled", sy > 56);
    }

    if (proStageShell) {
      const expandProg = clamp(sy / Math.max(1, metrics.stageExpandEnd), 0, 1);
      const holdProg = clamp(
        (sy - metrics.stageExpandEnd) / Math.max(1, metrics.stagePinEnd - metrics.stageExpandEnd),
        0,
        1
      );

      const startScale = isMobile ? 0.86 : 0.78;
      const scale = startScale + expandProg * (1.0 - startScale);
      const tiltX = isMobile ? 0 : (1 - expandProg) * 3.0;
      proStageShell.style.transform = isMobile
        ? `scale(${scale.toFixed(4)})`
        : `rotateX(${tiltX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

      const isHolding = holdProg > 0.005;
      if (proStageScrollRail) proStageScrollRail.classList.toggle("is-active", isHolding);
      if (proStageScrollFill) proStageScrollFill.style.transform = `scaleX(${holdProg.toFixed(4)})`;
      if (proStageCue) proStageCue.classList.toggle("is-visible", isHolding);

      const pctInt = Math.round(holdProg * 100);
      if (proStageCuePct && pctInt !== lastCuePct) {
        lastCuePct = pctInt;
        proStageCuePct.textContent = `${pctInt}%`;
      }

      if (proStudioHalo) {
        const haloShift = clamp(sy, 0, metrics.stagePinEnd) * 0.12;
        proStudioHalo.style.transform = `translate3d(-50%, ${haloShift.toFixed(1)}px, 0)`;
      }
    }

    if (proStickyTrack) {
      const craftTopNow = metrics.craftTrackTop - sy;
      const rawProgress = clamp((metrics.craftStickyTop - craftTopNow) / metrics.craftScrollable, 0, 1);

      if (rawProgress >= 0.999) {
        setChapter(2, 1);
      } else {
        const scaled = rawProgress * 3;
        const chapterIdx = clamp(Math.floor(scaled), 0, 2);
        const localProg = scaled - chapterIdx;
        setChapter(chapterIdx, localProg);
      }
    }
  }

  let rafPending = false;
  function scheduleScrollRender() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      renderScrollFrame();
    });
  }

  proChapters.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      measureLayout();
      const targetY = metrics.craftTrackTop - metrics.craftStickyTop + metrics.craftScrollable * ((idx + 0.05) / 3);
      window.scrollTo({ top: Math.max(0, targetY), behavior: reducedMotion ? "auto" : "smooth" });
    });
  });

  window.addEventListener("scroll", scheduleScrollRender, { passive: true });

  let resizeTimer = null;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measureLayout();
        scheduleScrollRender();
      }, 120);
    },
    { passive: true }
  );

  window.addEventListener("load", () => {
    measureLayout();
    renderScrollFrame();
  });

  setChapter(0, 0);
  measureLayout();
  renderScrollFrame();

  // ------------------------------------------------------------------------
  // 4. IntersectionObserver Reveals + Tier Cascade + Smooth Numeric Counters
  // ------------------------------------------------------------------------
  const revealEls = document.querySelectorAll(".pro-reveal, .pro-tier-reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.classList.contains("pro-tier-reveal")) {
          setTimeout(() => entry.target.classList.add("is-interactive"), 1050);
        }
      });
    },
    { threshold: 0.06, rootMargin: "0px 0px -10px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    const target = parseFloat(el.dataset.countTo || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 1100;
    const start = performance.now();

    function step(now) {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      const val = target * eased;
      el.textContent = `${prefix}${val.toFixed(decimals)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterEls = document.querySelectorAll("[data-count-to]");
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) animateCounter(entry.target);
      });
    },
    { threshold: 0.35 }
  );
  counterEls.forEach((el) => counterObserver.observe(el));

  // ------------------------------------------------------------------------
  // 5. Cursor-Tracking Spotlights, 3D Tier Tilt & Magnetic Buttons
  // ------------------------------------------------------------------------
  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll(".tilt-card").forEach((card) => {
      const isFeatured = card.classList.contains("pro-tier--featured");
      card.addEventListener("pointermove", (e) => {
        if (!card.classList.contains("is-interactive") || window.innerWidth <= 960) return;
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const rotY = nx * 7.5;
        const rotX = -ny * 6.5;
        const lift = isFeatured ? -16 : -8;
        const scale = isFeatured ? 1.025 : 1.015;
        card.style.transform = `perspective(1100px) translateY(${lift}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale})`;
      });
      card.addEventListener("pointerleave", () => {
        if (!card.classList.contains("is-interactive")) return;
        card.style.transform = "";
      });
    });

    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "translate3d(0, 0, 0)";
      });
    });
  }

  // ------------------------------------------------------------------------
  // 6. Modals (Showreel Theater, Credit Details, Direct Enquiry Form)
  // ------------------------------------------------------------------------
  const reelModal = document.getElementById("reelModal");
  const modalReelVideo = document.getElementById("modalReelVideo");
  const caseModal = document.getElementById("caseModal");
  const bookingModal = document.getElementById("bookingModal");
  const allModals = [reelModal, caseModal, bookingModal];

  function openModal(modal) {
    closeAllModals();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    allModals.forEach((m) => {
      m.classList.remove("is-open");
      m.setAttribute("aria-hidden", "true");
    });
    document.body.style.overflow = "";
    if (modalReelVideo && !modalReelVideo.paused) {
      modalReelVideo.pause();
    }
  }

  function openReelModal(startSec = 0) {
    openModal(reelModal);
    if (modalReelVideo) {
      modalReelVideo.currentTime = startSec;
      modalReelVideo.play().catch(() => {});
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeAllModals);
  });

  const caseEyebrow = document.getElementById("caseEyebrow");
  const caseTitle = document.getElementById("caseTitle");
  const caseImg = document.getElementById("caseImg");
  const caseMetric = document.getElementById("caseMetric");
  const caseSummary = document.getElementById("caseSummary");
  const caseDeliverables = document.getElementById("caseDeliverables");
  const caseSpecs = document.getElementById("caseSpecs");

  document.querySelectorAll("[data-case]").forEach((card) => {
    card.addEventListener("click", () => {
      const data = PRODUCTION_CREDITS[card.dataset.case];
      if (!data) return;
      caseEyebrow.textContent = data.eyebrow;
      caseTitle.textContent = data.title;
      caseImg.src = data.img;
      caseImg.alt = data.title;
      caseMetric.textContent = data.metric;
      caseSummary.textContent = data.summary;
      caseDeliverables.textContent = data.network;
      caseSpecs.textContent = data.role;
      openModal(caseModal);
    });
  });

  // Enquiry Form with Validation, Real Endpoint POST Support & Mailto Fallback
  const bookingForm = document.getElementById("bookingForm");
  const bookingError = document.getElementById("bookingError");
  const bookingSubmitBtn = document.getElementById("bookingSubmitBtn");
  const bookingSuccess = document.getElementById("bookingSuccess");
  const bookingSuccessTitle = document.getElementById("bookingSuccessTitle");
  const bookingSuccessMsg = document.getElementById("bookingSuccessMsg");
  const bookingMailtoLink = document.getElementById("bookingMailtoLink");
  const serviceBtns = document.querySelectorAll("#servicePills button");
  const selectedServiceInput = document.getElementById("selectedServiceInput");

  function selectService(val) {
    if (selectedServiceInput) selectedServiceInput.value = val;
    serviceBtns.forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.value === val);
    });
  }

  serviceBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectService(btn.dataset.value));
  });

  document.querySelectorAll("[data-open-booking]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      bookingForm.hidden = false;
      bookingSuccess.hidden = true;
      if (bookingError) {
        bookingError.hidden = true;
        bookingError.textContent = "";
      }
      if (trigger.dataset.tier) selectService(trigger.dataset.tier);
      openModal(bookingModal);
    });
  });

  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (bookingError) {
      bookingError.hidden = true;
      bookingError.textContent = "";
    }

    const fd = new FormData(bookingForm);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const location = String(fd.get("location") || "").trim();
    const service = String(fd.get("service") || "General Production").trim();
    const vision = String(fd.get("vision") || "").trim();

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !vision) {
      if (bookingError) {
        bookingError.textContent = "Please enter your name, a valid email address, and a brief note about your project.";
        bookingError.hidden = false;
      }
      return;
    }

    const payload = { name, email, location: location || "Not specified", service, project: vision };

    // Path A: Real static-site POST delivery when Formspree/Web3Forms endpoint is configured
    if (FORM_CONFIG.endpoint) {
      bookingSubmitBtn.disabled = true;
      bookingSubmitBtn.textContent = "Sending to Jason...";
      try {
        const res = await fetch(FORM_CONFIG.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        bookingForm.hidden = true;
        bookingSuccess.hidden = false;
        bookingSuccessTitle.textContent = "Message Sent to Jason";
        bookingSuccessMsg.textContent = `Thanks, ${name}. Your ${service.toLowerCase()} enquiry has been delivered directly to Jason Franklin at JAFFLE Media.`;
        if (bookingMailtoLink) bookingMailtoLink.hidden = true;
        bookingForm.reset();
      } catch (err) {
        if (bookingError) {
          bookingError.textContent = "Could not send right now—please check your connection and try again.";
          bookingError.hidden = false;
        }
      } finally {
        bookingSubmitBtn.disabled = false;
        bookingSubmitBtn.textContent = "Discuss Your Project →";
      }
      return;
    }

    // Path B: Preview / pre-launch mode (no endpoint configured yet)
    const subject = encodeURIComponent(`JAFFLE Media Enquiry — ${service} (${name})`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nLocation / Timezone: ${location || "Not specified"}\nService: ${service}\n\nProject Details:\n${vision}`
    );
    const mailtoHref = `mailto:${FORM_CONFIG.contactEmail}?subject=${subject}&body=${body}`;

    bookingForm.hidden = true;
    bookingSuccess.hidden = false;
    bookingSuccessTitle.textContent = "Enquiry Ready to Send";
    bookingSuccessMsg.textContent = FORM_CONFIG.contactEmail
      ? `Thanks, ${name}. Click below to send your ${service.toLowerCase()} enquiry straight to Jason Franklin via your email app.`
      : `Thanks, ${name}. Form validation passed for "${service}"—connect Jason's email address or a Formspree/Web3Forms endpoint in app.js before launch so enquiries deliver directly to his inbox.`;
    if (bookingMailtoLink) {
      bookingMailtoLink.href = mailtoHref;
      bookingMailtoLink.hidden = !FORM_CONFIG.contactEmail;
    }
    bookingForm.reset();
  });
})();
