/* ==========================================================================
   Jason Franklin | JAFFLE Media — Television, Video & Audio Production
   Zero-reflow GPU scroll choreography + Vimeo showreel integration
   ========================================================================== */

const VIMEO_ID = "599446048";

const PRODUCTION_CREDITS = {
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
  },
  storm: {
    eyebrow: "NETWORK TEN & NRMA INSURANCE · BRANDED CONTENT",
    title: "Storm Season",
    img: "https://images.unsplash.com/photo-1784407089139-0ea7d4c10c0d?auto=format&fit=crop&w=1400&q=85",
    metric: "Branded Content",
    summary:
      "Branded television content produced for Network Ten and NRMA Insurance—demonstrating how broadcast-grade narrative, picture, and audio turn a brand message into television audiences remember.",
    network: "Network Ten & NRMA Insurance",
    role: "Branded Content Producer"
  }
};

(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const siteRoot = document.getElementById("siteRoot");

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return "";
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

  // Smooth scrolling for nav & anchor links (replaces global CSS scroll-behavior)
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
  // 1. Real Vimeo Showreel Embed (https://vimeo.com/599446048)
  // ------------------------------------------------------------------------
  const proPlayer = document.getElementById("proPlayer");
  const proReelPoster = document.getElementById("proReelPoster");
  const proVimeoSlot = document.getElementById("proVimeoSlot");
  const proPlayOverlay = document.getElementById("proPlayOverlay");
  const proPlayLabel = document.getElementById("proPlayLabel");
  const proReelTitleLabel = document.getElementById("proReelTitleLabel");
  const proTheaterBtn = document.getElementById("proTheaterBtn");
  const reelModalTitle = document.getElementById("reelModalTitle");

  function createVimeoIframe(autoplay = true) {
    const iframe = document.createElement("iframe");
    const params = new URLSearchParams({
      autoplay: autoplay ? "1" : "0",
      title: "0",
      byline: "0",
      portrait: "0",
      color: "ffffff",
      dnt: "1"
    });
    iframe.src = `https://player.vimeo.com/video/${VIMEO_ID}?${params.toString()}`;
    iframe.title = "Jason Franklin — JAFFLE Media Showreel";
    iframe.allow = "autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media";
    iframe.allowFullscreen = true;
    return iframe;
  }

  // Opportunistically fetch real Vimeo thumbnail, title & duration via oEmbed
  fetch(`https://vimeo.com/api/oembed.json?url=https%3A%2F%2Fvimeo.com%2F${VIMEO_ID}&width=1280`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data) return;
      if (data.thumbnail_url && proReelPoster) {
        proReelPoster.src = data.thumbnail_url;
      }
      if (data.title) {
        if (proReelTitleLabel) proReelTitleLabel.textContent = data.title.toUpperCase();
        if (reelModalTitle) reelModalTitle.textContent = data.title;
      }
      if (data.duration && proPlayLabel) {
        const dur = formatTime(data.duration);
        if (dur) proPlayLabel.innerHTML = `PLAY SHOWREEL &nbsp;•&nbsp; ${dur}`;
      }
    })
    .catch(() => {
      // Keep crisp fallback poster & label silently
    });

  // Smooth ease-out programmatic scroll (used when Play is clicked before showreel finishes enlarging)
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
      const eased = 1 - Math.pow(1 - t, 4); // Smooth Apple ease-out quart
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

  function startInlineVimeo() {
    if (!proPlayer || !proVimeoSlot || proPlayer.classList.contains("is-playing")) return;
    proVimeoSlot.innerHTML = "";
    proVimeoSlot.appendChild(createVimeoIframe(true));
    proVimeoSlot.hidden = false;
    proPlayer.classList.add("is-playing");

    // If played before showreel finishes enlarging, smoothly scroll to full max-size point
    measureLayout();
    if (window.scrollY < metrics.stageExpandEnd - 4) {
      animateScrollTo(Math.round(metrics.stageExpandEnd), 700);
    }
  }

  function stopInlineVimeo() {
    if (!proPlayer || !proVimeoSlot) return;
    proVimeoSlot.innerHTML = "";
    proVimeoSlot.hidden = true;
    proPlayer.classList.remove("is-playing");
  }

  if (proPlayOverlay) {
    proPlayOverlay.addEventListener("click", (e) => {
      e.stopPropagation();
      startInlineVimeo();
    });
  }

  if (proPlayer) {
    proPlayer.addEventListener("click", () => {
      if (!proPlayer.classList.contains("is-playing")) {
        startInlineVimeo();
      }
    });
  }

  if (proTheaterBtn) {
    proTheaterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      stopInlineVimeo();
      openReelModal();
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
  const proRoiLeft = document.getElementById("proRoiLeft");
  const proRoiRight = document.getElementById("proRoiRight");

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

    // Pure GPU scaleY (left vertical) & scaleX (right horizontal) — 1:1 exact sync, zero layout reflow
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

    // A. Floating Pill Nav compression on scroll
    if (proNav) {
      proNav.classList.toggle("is-scrolled", sy > 56);
    }

    // B. Sticky Showreel Stage — 100% locked to native scrollY (zero lerp desync)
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

      if (!isMobile) {
        const roiLiftLeft = -expandProg * 18;
        const roiLiftRight = -expandProg * 12;
        if (proRoiLeft) proRoiLeft.style.transform = `translate3d(0, ${roiLiftLeft.toFixed(1)}px, 0)`;
        if (proRoiRight) proRoiRight.style.transform = `translate3d(0, ${roiLiftRight.toFixed(1)}px, 0)`;
      } else {
        if (proRoiLeft) proRoiLeft.style.transform = "";
        if (proRoiRight) proRoiRight.style.transform = "";
      }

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

    // C. Sticky 3-Act Craft Stage — 1:1 synced left vertical + right horizontal bars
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

  // Initial pass
  setChapter(0, 0);
  measureLayout();
  renderScrollFrame();

  // ------------------------------------------------------------------------
  // 3. IntersectionObserver Reveals + Tier Cascade + Smooth Numeric Counters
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
  // 4. Cursor-Tracking Spotlights, 3D Tier Tilt & Magnetic Buttons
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
  // 5. Modals (Vimeo Theater, Broadcast Credit, Direct Enquiry)
  // ------------------------------------------------------------------------
  const reelModal = document.getElementById("reelModal");
  const modalVimeoSlot = document.getElementById("modalVimeoSlot");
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
    if (modalVimeoSlot) modalVimeoSlot.innerHTML = "";
  }

  function openReelModal() {
    openModal(reelModal);
    if (modalVimeoSlot) {
      modalVimeoSlot.innerHTML = "";
      modalVimeoSlot.appendChild(createVimeoIframe(true));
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

  const bookingForm = document.getElementById("bookingForm");
  const bookingSuccess = document.getElementById("bookingSuccess");
  const budgetBtns = document.querySelectorAll("#budgetPills button");

  function selectBudget(val) {
    budgetBtns.forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.value === val);
    });
  }

  budgetBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectBudget(btn.dataset.value));
  });

  document.querySelectorAll("[data-open-booking]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      bookingForm.hidden = false;
      bookingSuccess.hidden = true;
      if (trigger.dataset.tier) selectBudget(trigger.dataset.tier);
      openModal(bookingModal);
    });
  });

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    bookingForm.hidden = true;
    bookingSuccess.hidden = false;
    bookingForm.reset();
  });
})();
