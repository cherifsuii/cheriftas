(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const progressBar = document.getElementById("scroll-progress");
  const topbar = document.getElementById("nav");
  const navToggle = document.getElementById("nav-toggle");
  const navDock = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-dock a[href^='#']"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  let scrollFrame = 0;

  const smoothScrollTo = (targetY, duration = 720) => {
    if (prefersReducedMotion) {
      window.scrollTo(0, targetY);
      return;
    }

    const startY = window.scrollY;
    const delta = targetY - startY;
    if (Math.abs(delta) < 2) return;

    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);

      window.scrollTo(0, startY + delta * eased);

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const softlyMarkTarget = (target) => {
    if (!target || prefersReducedMotion) return;
    target.classList.remove("is-soft-target");
    window.requestAnimationFrame(() => {
      target.classList.add("is-soft-target");
      window.setTimeout(() => target.classList.remove("is-soft-target"), 900);
    });
  };

  const setScrollProgress = () => {
    if (!progressBar) return;
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
    progressBar.style.width = `${progress}%`;
  };

  const setActiveSection = () => {
    const offset = window.scrollY + window.innerHeight * 0.33;
    let currentId = sections[0]?.id ?? "";

    sections.forEach((section) => {
      if (offset >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
    });
  };

  const handleWindowScroll = () => {
    topbar?.classList.toggle("is-scrolled", window.scrollY > 18);
    setScrollProgress();
    setActiveSection();
  };

  const queueScrollUpdate = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      handleWindowScroll();
    });
  };

  navToggle?.addEventListener("click", () => {
    const isOpen = navDock?.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href) return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      const topOffset = (topbar?.offsetHeight ?? 0) + 24;
      const targetY = target.getBoundingClientRect().top + window.scrollY - topOffset;
      smoothScrollTo(targetY);
      softlyMarkTarget(target);

      navDock?.classList.remove("is-open");
      navToggle?.setAttribute("aria-expanded", "false");
    });
  });

  const preview = {
    image: document.getElementById("preview-image"),
    kicker: document.getElementById("preview-kicker"),
    title: document.getElementById("preview-title"),
    focus: document.getElementById("preview-focus"),
    copy: document.getElementById("preview-copy"),
    role: document.getElementById("preview-role"),
    outcome: document.getElementById("preview-outcome"),
    status: document.getElementById("preview-status"),
    link: document.getElementById("preview-link"),
  };

  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  const updatePreview = (card) => {
    if (!card) return;

    projectCards.forEach((item) => item.classList.toggle("is-active", item === card));

    if (preview.image) {
      preview.image.src = card.dataset.previewImage ?? "";
      preview.image.alt = `${card.dataset.previewTitle ?? "Project"} preview`;
    }
    if (preview.kicker) preview.kicker.textContent = card.dataset.previewKicker ?? "";
    if (preview.title) preview.title.textContent = card.dataset.previewTitle ?? "";
    if (preview.focus) preview.focus.textContent = card.dataset.previewFocus ?? "";
    if (preview.copy) preview.copy.textContent = card.dataset.previewCopy ?? "";
    if (preview.role) preview.role.textContent = card.dataset.previewRole ?? "";
    if (preview.outcome) preview.outcome.textContent = card.dataset.previewOutcome ?? "";
    if (preview.status) preview.status.textContent = card.dataset.previewStatus ?? "";

    if (preview.link) {
      const href = card.dataset.previewLink ?? "";
      const label = card.dataset.previewLinkLabel ?? "";

      if (href) {
        preview.link.href = href;
        preview.link.textContent = label || "Open project";
        preview.link.classList.remove("is-hidden");
      } else {
        preview.link.removeAttribute("href");
        preview.link.classList.add("is-hidden");
      }
    }
  };

  projectCards.forEach((card) => {
    const activate = () => updatePreview(card);
    card.addEventListener("mouseenter", activate);
    card.addEventListener("focus", activate);
    card.addEventListener("click", activate);
  });

  document.querySelectorAll(".shelf-button").forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.getAttribute("data-scroll-target");
      const direction = Number(button.getAttribute("data-direction") ?? "1");
      if (!targetId) return;

      const target = document.getElementById(targetId);
      if (!target) return;

      target.scrollBy({
        left: direction * Math.min(target.clientWidth * 0.8, 420),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });

  const revealNodes = document.querySelectorAll("[data-reveal]");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -48px 0px",
      }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  window.addEventListener("scroll", queueScrollUpdate, { passive: true });
  window.addEventListener("resize", queueScrollUpdate, { passive: true });

  updatePreview(projectCards[0]);
  handleWindowScroll();
})();
