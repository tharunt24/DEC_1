/**
 * ============================================================================
 * INTERACTIVE BIRTHDAY SURPRISE — STAGE & ANIMATION CONTROLLER
 * ============================================================================
 */
(function () {
  const TOTAL_PAGES = 4;
  const TRANSITION_MS = 380;

  const state = {
    currentPage: 1,
    highestUnlocked: 1,
    isTransitioning: false,
    envelopeOpened: false,
    typingTimer: null,
    typingComplete: false,
    dhoniStarted: false,
    dhoniTimers: [],
    lastFocusedBeforeModal: null
  };

  let confetti = null;

  function byId(id) {
    return document.getElementById(id);
  }

  function replacePlaceholders(str, config) {
    if (typeof str !== "string") return "";
    return str
      .replace(/\[Friend's Name\]/g, config.friendName)
      .replace(/\[Your Name\]/g, config.yourName);
  }

  /* --------------------------------------------------------------------------
     1. POPULATE CONTENT FROM CENTRAL CONFIG
     -------------------------------------------------------------------------- */
  function hydrateContent() {
    const cfg = window.BIRTHDAY_CONFIG;
    if (!cfg) return;

    document.title = `A Birthday Surprise For ${cfg.friendName}`;

    // Page 1
    byId("welcome-date-tag").textContent = cfg.birthdayDate;
    byId("welcome-eyebrow").textContent = cfg.page1.eyebrow;
    byId("welcome-friend-name").textContent = cfg.friendName;
    byId("welcome-subtitle").textContent = cfg.page1.subtitle;

    const previewCards = document.querySelectorAll(".mini-keepsake-card");
    cfg.page1.cards.forEach((card, idx) => {
      const el = previewCards[idx];
      if (!el) return;
      el.querySelector(".mini-card-icon").textContent = card.icon;
      el.querySelector(".mini-card-title").textContent = card.title;
      el.querySelector(".mini-card-desc").textContent = card.description;
    });

    // Page 2
    byId("surprise-heading").textContent = cfg.page2.heading;
    byId("surprise-subtitle").textContent = cfg.page2.subtitle;
    byId("gift-hint").textContent = cfg.page2.giftHint;

    // Page 3
    byId("envelope-to-name").textContent = cfg.friendName;
    byId("letter-date").textContent = cfg.birthdayDate;
    byId("letter-heading").textContent = replacePlaceholders(cfg.page3.heading, cfg);
    byId("letter-signoff").textContent = cfg.page3.signoff;
    byId("letter-signature").textContent = replacePlaceholders(cfg.page3.signature, cfg);

    // Page 4
    byId("memories-subtitle").textContent = replacePlaceholders(cfg.page4.subtitle, cfg);
    renderPolaroids(cfg.page4.photos);
    renderFavWords(cfg.page4.favWords);

    // Saranya × Dhoni Mode Section
    if (cfg.page4.dhoniSurprise) {
      const ds = cfg.page4.dhoniSurprise;
      byId("dhoni-sender-name").textContent = ds.senderName;
      byId("dhoni-mode-badge").textContent = ds.modeBadge;
      byId("dhoni-reveal-headline").textContent = ds.headline;
      byId("dhoni-reveal-subtext").textContent = ds.subtext;
      byId("dhoni-reveal-signature").textContent = ds.signature;
      byId("dhoni-reveal-note").textContent = replacePlaceholders(ds.note, cfg);
    }
  }

  function renderPolaroids(photos) {
    const grid = byId("polaroid-grid");
    grid.innerHTML = "";

    photos.forEach((photo, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card";
      card.setAttribute("aria-label", `View memory photo ${index + 1}`);

      const tape = document.createElement("span");
      tape.className = "polaroid-tape";
      tape.setAttribute("aria-hidden", "true");

      const frame = document.createElement("div");
      frame.className = `polaroid-frame tint-${photo.tint || "pink"}`;

      const img = document.createElement("img");
      img.src = photo.image;
      img.alt = `Birthday memory photo ${index + 1}`;
      img.loading = "lazy";
      frame.appendChild(img);

      card.appendChild(tape);
      card.appendChild(frame);

      card.addEventListener("click", () => openPhotoModal(photo, card, index));
      grid.appendChild(card);
    });
  }

  function renderFavWords(words) {
    const grid = byId("fav-words-grid");
    grid.innerHTML = "";

    words.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `fav-word-card tone-${item.color || "pink"}`;

      const num = document.createElement("span");
      num.className = "fav-word-num";
      num.textContent = `#${item.num}`;

      const phrase = document.createElement("span");
      phrase.className = "fav-word-phrase";
      phrase.textContent = item.phrase;

      btn.appendChild(num);
      btn.appendChild(phrase);

      btn.addEventListener("click", () => {
        btn.classList.remove("is-popped");
        void btn.offsetWidth;
        btn.classList.add("is-popped");
        if (confetti) {
          const rect = btn.getBoundingClientRect();
          confetti.burst({
            count: 20,
            originX: rect.left + rect.width / 2,
            originY: rect.top + rect.height / 2,
            spread: 7
          });
        }
      });

      grid.appendChild(btn);
    });
  }

  /* --------------------------------------------------------------------------
     2. AMBIENT FLOATING DECORATIONS (HEARTS, STARS, SPARKLES, FLOWERS)
     -------------------------------------------------------------------------- */
  function createAmbientDecorations() {
    const layer = byId("ambient-layer");
    if (!layer) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const svgTemplates = [
      // Heart
      `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.6-9.2-8.7C1.2 9.2 3 5.5 6.8 5.2c2.1-.2 4 .9 5.2 2.5 1.2-1.6 3.1-2.7 5.2-2.5 3.8.3 5.6 4 4 7.1C19 16.4 12 21 12 21z"/></svg>`,
      // Sparkle star
      `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg>`,
      // Simple flower
      `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="6" r="3.2"/><circle cx="17.5" cy="10.2" r="3.2"/><circle cx="15.4" cy="16.5" r="3.2"/><circle cx="8.6" cy="16.5" r="3.2"/><circle cx="6.5" cy="10.2" r="3.2"/><circle cx="12" cy="12" r="2.6" fill="#FFFDF7"/></svg>`
    ];

    const colors = ["#F7A8C9", "#C4B0F7", "#A7D8FA", "#FBCFE8", "#DDD6FE"];
    const total = window.innerWidth < 640 ? 12 : 20;

    for (let i = 0; i < total; i++) {
      const el = document.createElement("span");
      el.className = "ambient-floater";
      const size = 14 + (i % 4) * 5;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.left = `${(i * 100) / total + Math.random() * 4}%`;
      el.style.color = colors[i % colors.length];
      el.style.setProperty("--floater-opacity", String(0.35 + (i % 3) * 0.14));
      el.style.setProperty("--drift-x", `${(i % 2 === 0 ? 1 : -1) * (18 + Math.random() * 35)}px`);
      el.style.setProperty("--spin", `${(i % 2 === 0 ? 1 : -1) * 40}deg`);
      el.style.animationDuration = `${12 + (i % 6) * 2.6}s`;
      el.style.animationDelay = `${-1 * Math.random() * 14}s`;
      el.innerHTML = svgTemplates[i % svgTemplates.length];
      layer.appendChild(el);
    }
  }

  /* --------------------------------------------------------------------------
     3. PAGE NAVIGATION & SMOOTH TRANSITIONS
     -------------------------------------------------------------------------- */
  function updateHeaderUI() {
    const backBtn = byId("back-btn");
    const badge = byId("stage-badge");
    const dots = document.querySelectorAll(".stage-dot");

    backBtn.hidden = state.currentPage === 1;
    badge.textContent = `Page ${state.currentPage} of ${TOTAL_PAGES}`;

    dots.forEach((dot) => {
      const pageNum = Number(dot.dataset.goPage);
      const unlocked = pageNum <= state.highestUnlocked;
      const active = pageNum === state.currentPage;

      dot.disabled = !unlocked;
      dot.classList.toggle("is-unlocked", unlocked);
      dot.classList.toggle("is-active", active);
      if (active) {
        dot.setAttribute("aria-current", "step");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  function goToPage(targetPage) {
    if (
      state.isTransitioning ||
      targetPage === state.currentPage ||
      targetPage < 1 ||
      targetPage > TOTAL_PAGES
    ) {
      return;
    }

    state.isTransitioning = true;
    const currentEl = byId(`page-${state.currentPage}`);
    const nextEl = byId(`page-${targetPage}`);

    currentEl.classList.remove("is-active");
    currentEl.classList.add("is-leaving");

    window.setTimeout(() => {
      currentEl.hidden = true;
      currentEl.classList.remove("is-leaving");

      state.currentPage = targetPage;
      state.highestUnlocked = Math.max(state.highestUnlocked, targetPage);
      updateHeaderUI();

      nextEl.hidden = false;
      // Trigger reflow so transition plays smoothly
      void nextEl.offsetWidth;
      nextEl.classList.add("is-active");

      window.scrollTo({ top: 0, behavior: "smooth" });
      state.isTransitioning = false;

      if (targetPage === 4 && !state.dhoniStarted) {
        observeDhoniStage();
      }
    }, TRANSITION_MS);
  }

  /* --------------------------------------------------------------------------
     4. PAGE 3: ENVELOPE OPENING & SMOOTH TYPING LETTER REVEAL
     -------------------------------------------------------------------------- */
  function clearTypingTimer() {
    if (state.typingTimer) {
      window.clearTimeout(state.typingTimer);
      state.typingTimer = null;
    }
  }

  function finishLetterReveal() {
    clearTypingTimer();
    const cfg = window.BIRTHDAY_CONFIG;
    const body = byId("letter-body");
    body.innerHTML = "";

    cfg.page3.paragraphs.forEach((rawText) => {
      const p = document.createElement("p");
      p.className = "letter-paragraph";
      p.textContent = replacePlaceholders(rawText, cfg);
      body.appendChild(p);
    });

    state.typingComplete = true;
    byId("letter-footer").hidden = false;
    byId("skip-typing-btn").hidden = true;
    byId("replay-typing-btn").hidden = false;
    byId("letter-next-wrap").hidden = false;
  }

  function startTypingLetter() {
    clearTypingTimer();
    state.typingComplete = false;

    const cfg = window.BIRTHDAY_CONFIG;
    const paragraphs = cfg.page3.paragraphs.map((p) => replacePlaceholders(p, cfg));
    const body = byId("letter-body");
    body.innerHTML = "";

    byId("letter-footer").hidden = true;
    byId("skip-typing-btn").hidden = false;
    byId("replay-typing-btn").hidden = true;
    byId("letter-next-wrap").hidden = true;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      finishLetterReveal();
      return;
    }

    let pIdx = 0;
    let cIdx = 0;
    let currentP = document.createElement("p");
    currentP.className = "letter-paragraph";
    body.appendChild(currentP);

    const cursor = document.createElement("span");
    cursor.className = "typing-cursor";
    cursor.setAttribute("aria-hidden", "true");
    currentP.appendChild(cursor);

    function step() {
      const text = paragraphs[pIdx];
      if (cIdx < text.length) {
        cursor.insertAdjacentText("beforebegin", text.charAt(cIdx));
        cIdx++;
        const delay = text.charAt(cIdx - 1) === "." ? 55 : 20;
        state.typingTimer = window.setTimeout(step, delay);
      } else if (pIdx < paragraphs.length - 1) {
        cursor.remove();
        pIdx++;
        cIdx = 0;
        currentP = document.createElement("p");
        currentP.className = "letter-paragraph";
        body.appendChild(currentP);
        currentP.appendChild(cursor);
        state.typingTimer = window.setTimeout(step, 260);
      } else {
        cursor.remove();
        state.typingComplete = true;
        byId("letter-footer").hidden = false;
        byId("skip-typing-btn").hidden = true;
        byId("replay-typing-btn").hidden = false;
        byId("letter-next-wrap").hidden = false;
      }
    }

    state.typingTimer = window.setTimeout(step, 240);
  }

  function openEnvelope() {
    if (state.envelopeOpened) return;
    state.envelopeOpened = true;

    const wrapper = byId("envelope-wrapper");
    const openBtn = byId("open-envelope-btn");
    const scene = byId("envelope-scene");
    const paper = byId("letter-paper-card");

    wrapper.classList.add("is-open");
    wrapper.setAttribute("aria-expanded", "true");
    openBtn.disabled = true;

    if (confetti) {
      const rect = wrapper.getBoundingClientRect();
      confetti.burst({
        count: 45,
        originX: rect.left + rect.width / 2,
        originY: rect.top + rect.height / 2,
        spread: 10
      });
    }

    window.setTimeout(() => {
      scene.hidden = true;
      paper.hidden = false;
      byId("envelope-instruction").textContent = "Read carefully — every word is for you.";
      startTypingLetter();
    }, 950);
  }

  /* --------------------------------------------------------------------------
     5. POLAROID LIGHTBOX MODAL
     -------------------------------------------------------------------------- */
  function openPhotoModal(photo, triggerEl, index) {
    state.lastFocusedBeforeModal = triggerEl;
    const modal = byId("photo-modal");
    const wrap = byId("modal-image-wrap");
    wrap.innerHTML = "";
    wrap.className = `modal-image-wrap tint-${photo.tint || "pink"}`;

    const img = document.createElement("img");
    img.src = photo.image;
    img.alt = `Birthday memory photo ${index + 1}`;
    wrap.appendChild(img);

    modal.hidden = false;
    byId("modal-close-btn").focus();
  }

  function closePhotoModal() {
    const modal = byId("photo-modal");
    if (modal.hidden) return;
    modal.hidden = true;
    if (state.lastFocusedBeforeModal) {
      state.lastFocusedBeforeModal.focus();
      state.lastFocusedBeforeModal = null;
    }
  }

  /* --------------------------------------------------------------------------
     6. PAGE 4: INTERACTIVE BIRTHDAY CAKE & RESET
     -------------------------------------------------------------------------- */
  function revealFinalSurprise() {
    const candles = document.querySelectorAll(".cake-candle");
    candles.forEach((c) => c.classList.add("is-blown"));

    const actionsBox = byId("final-celebrate-actions");
    const blowBtn = byId("blow-candles-btn");
    const alreadyShown = !actionsBox.hidden;

    actionsBox.hidden = false;
    blowBtn.hidden = true;
    byId("wish-prompt").textContent = "Happy Birthday, Saranyu! Wish made ✨🎂";

    if (!alreadyShown && confetti) {
      confetti.shower();
    }
  }

  function resetExperience() {
    // Reset Page 3 envelope & letter
    clearTypingTimer();
    state.envelopeOpened = false;
    state.typingComplete = false;
    byId("envelope-wrapper").classList.remove("is-open");
    byId("envelope-wrapper").setAttribute("aria-expanded", "false");
    byId("open-envelope-btn").disabled = false;
    byId("envelope-scene").hidden = false;
    byId("letter-paper-card").hidden = true;
    byId("letter-next-wrap").hidden = true;
    byId("envelope-instruction").textContent =
      "Tap the wax-sealed envelope below to open your birthday letter.";

    // Reset Page 4 cake & Dhoni surprise
    document.querySelectorAll(".cake-candle").forEach((c) => c.classList.remove("is-blown"));
    byId("final-celebrate-actions").hidden = true;
    byId("blow-candles-btn").hidden = false;
    byId("wish-prompt").textContent =
      "Tap the glowing candles on the cake (or press the button below) to celebrate!";
    resetDhoniSurprise();

    goToPage(1);
  }

  function clearDhoniTimers() {
    state.dhoniTimers.forEach((t) => window.clearTimeout(t));
    state.dhoniTimers = [];
  }

  function populateStadiumHearts() {
    const container = byId("stadium-hearts");
    if (!container || container.childElementCount > 0) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const icons = ["💛", "💙", "✨", "🏏", "💛", "✨"];
    for (let i = 0; i < 16; i++) {
      const span = document.createElement("span");
      span.className = "stadium-heart-float";
      span.textContent = icons[i % icons.length];
      span.style.left = `${4 + i * 6.1}%`;
      span.style.animationDuration = `${4.4 + (i % 4) * 1.0}s`;
      span.style.animationDelay = `${-1 * (i % 5) * 0.85}s`;
      container.appendChild(span);
    }
  }

  function activateDhoniMode() {
    const stage = byId("dhoni-stage");
    const reveal = byId("dhoni-reveal-view");
    stage.classList.add("is-dhoni-mode");
    reveal.hidden = false;
    populateStadiumHearts();
    if (confetti) {
      confetti.cskShower();
    }
  }

  function startDhoniSequence() {
    clearDhoniTimers();
    state.dhoniStarted = true;

    const cfg = window.BIRTHDAY_CONFIG.page4.dhoniSurprise;
    const stage = byId("dhoni-stage");
    const reveal = byId("dhoni-reveal-view");
    const qEl = byId("dhoni-question-text");

    stage.classList.remove("is-dhoni-mode");
    reveal.hidden = true;
    qEl.textContent = "";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      qEl.textContent = cfg.question;
      activateDhoniMode();
      return;
    }

    const text = cfg.question;
    let idx = 0;
    const cursor = document.createElement("span");
    cursor.className = "typing-cursor";
    cursor.setAttribute("aria-hidden", "true");
    qEl.appendChild(cursor);

    function typeNext() {
      if (idx < text.length) {
        cursor.insertAdjacentText("beforebegin", text.charAt(idx));
        idx++;
        const t = window.setTimeout(typeNext, 42);
        state.dhoniTimers.push(t);
      } else {
        cursor.remove();
        // Short dramatic pause before automatic DHONI MODE activation
        const t = window.setTimeout(activateDhoniMode, 550);
        state.dhoniTimers.push(t);
      }
    }

    const startTimer = window.setTimeout(typeNext, 260);
    state.dhoniTimers.push(startTimer);
  }

  function resetDhoniSurprise() {
    clearDhoniTimers();
    state.dhoniStarted = false;
    byId("dhoni-stage").classList.remove("is-dhoni-mode");
    byId("dhoni-reveal-view").hidden = true;
    byId("dhoni-question-text").textContent = "";
  }

  function observeDhoniStage() {
    const stage = byId("dhoni-stage");
    if (!stage || state.dhoniStarted) return;

    if (!("IntersectionObserver" in window)) {
      startDhoniSequence();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !state.dhoniStarted && state.currentPage === 4) {
            observer.disconnect();
            startDhoniSequence();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(stage);
  }

  /* --------------------------------------------------------------------------
     7. WIRE ALL EVENTS
     -------------------------------------------------------------------------- */
  function bindEvents() {
    // Page 1 -> Page 2
    byId("btn-page-1").addEventListener("click", (e) => {
      if (confetti) {
        const rect = e.currentTarget.getBoundingClientRect();
        confetti.burst({
          count: 55,
          originX: rect.left + rect.width / 2,
          originY: rect.top + rect.height / 2,
          spread: 11
        });
      }
      goToPage(2);
    });

    // Page 2 gift wiggle
    byId("interactive-gift-btn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      btn.classList.remove("is-wiggling");
      void btn.offsetWidth;
      btn.classList.add("is-wiggling");

      if (confetti) {
        const rect = btn.getBoundingClientRect();
        confetti.burst({
          count: 26,
          originX: rect.left + rect.width / 2,
          originY: rect.top + rect.height * 0.45,
          spread: 8
        });
      }
    });

    // Page 2 -> Page 3
    byId("btn-page-2").addEventListener("click", (e) => {
      if (confetti) {
        const rect = e.currentTarget.getBoundingClientRect();
        confetti.burst({
          count: 45,
          originX: rect.left + rect.width / 2,
          originY: rect.top + rect.height / 2,
          spread: 10
        });
      }
      goToPage(3);
    });

    // Page 3 envelope & letter controls
    const envelopeWrapper = byId("envelope-wrapper");
    envelopeWrapper.addEventListener("click", openEnvelope);
    envelopeWrapper.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });

    byId("open-envelope-btn").addEventListener("click", openEnvelope);
    byId("skip-typing-btn").addEventListener("click", finishLetterReveal);
    byId("replay-typing-btn").addEventListener("click", startTypingLetter);

    // Page 3 -> Page 4
    byId("btn-page-3").addEventListener("click", () => {
      if (confetti) confetti.shower();
      goToPage(4);
    });

    // Header navigation
    byId("back-btn").addEventListener("click", () => {
      if (state.currentPage > 1) {
        goToPage(state.currentPage - 1);
      }
    });

    document.querySelectorAll(".stage-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const pageNum = Number(dot.dataset.goPage);
        if (pageNum <= state.highestUnlocked) {
          goToPage(pageNum);
        }
      });
    });

    // Page 4 cake & final surprise
    document.querySelectorAll(".cake-candle").forEach((candle) => {
      const blowOne = () => {
        candle.classList.add("is-blown");
        const remaining = document.querySelectorAll(".cake-candle:not(.is-blown)").length;
        if (remaining === 0) {
          revealFinalSurprise();
        }
      };
      candle.addEventListener("click", blowOne);
      candle.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          blowOne();
        }
      });
    });

    byId("blow-candles-btn").addEventListener("click", revealFinalSurprise);
    byId("celebrate-again-btn").addEventListener("click", () => {
      if (confetti) confetti.shower();
    });
    byId("replay-journey-btn").addEventListener("click", resetExperience);

    // Page 4 Saranya × Dhoni Mode replay
    byId("dhoni-replay-btn").addEventListener("click", startDhoniSequence);

    // Modal controls
    byId("modal-close-btn").addEventListener("click", closePhotoModal);
    byId("modal-backdrop").addEventListener("click", closePhotoModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closePhotoModal();
      }
    });
  }

  /* --------------------------------------------------------------------------
     8. INITIALIZE
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    confetti = new window.PastelConfetti(byId("confetti-canvas"));
    hydrateContent();
    createAmbientDecorations();
    updateHeaderUI();
    bindEvents();
  });
})();

