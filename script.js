(() => {
  // ── Grain Canvas ──
  const canvas = document.getElementById("grain");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0;
    const resize = () => { width = canvas.width = window.innerWidth; height = canvas.height = window.innerHeight; };
    const draw = () => {
      const imageData = ctx.createImageData(width, height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255;
        data[i] = v; data[i + 1] = v; data[i + 2] = v; data[i + 3] = 22;
      }
      ctx.putImageData(imageData, 0, 0);
      requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    draw();
  }

  // ══════════════════════════════════════════════════
  // SCROLL PROGRESS BAR
  // ══════════════════════════════════════════════════
  const progressBar = document.getElementById("scroll-progress");
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = progress + "%";
  };

  // ══════════════════════════════════════════════════
  // SECTION DOT NAVIGATOR + ACTIVE NAV HIGHLIGHTING
  // ══════════════════════════════════════════════════
  const sections = document.querySelectorAll("section[id], .signal-band");
  const navLinks = document.querySelectorAll(".nav-dock a");
  const dotNav = document.getElementById("dot-nav");
  const sectionIds = [];

  sections.forEach((section) => {
    const id = section.id || "";
    sectionIds.push(id);
  });

  // Build dot indicators
  if (dotNav) {
    sectionIds.forEach((id, i) => {
      const dot = document.createElement("button");
      dot.className = "dot-nav__dot";
      dot.dataset.section = id;
      dot.setAttribute("aria-label", id || `Section ${i + 1}`);
      if (i === 0) dot.classList.add("is-active");
      dot.addEventListener("click", () => {
        const target = id ? document.getElementById(id) : sections[i];
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      dotNav.appendChild(dot);
    });
  }

  const dots = document.querySelectorAll(".dot-nav__dot");

  const updateActiveSection = () => {
    const scrollY = window.scrollY + window.innerHeight * 0.35;
    let currentIdx = 0;

    sections.forEach((section, i) => {
      if (scrollY >= section.offsetTop) currentIdx = i;
    });

    // Update dots
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === currentIdx);
    });

    // Update nav links active state
    const currentId = sectionIds[currentIdx];
    navLinks.forEach((link) => {
      const href = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("is-active", href === currentId);
    });
  };

  // ══════════════════════════════════════════════════
  // SMOOTH SCROLL FOR NAV LINKS (override default)
  // ══════════════════════════════════════════════════
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const href = link.getAttribute("href");
      if (!href) return;
      const target = document.querySelector(href);
      if (target) {
        const topbarHeight = document.querySelector(".topbar")?.offsetHeight || 0;
        const targetY = target.getBoundingClientRect().top + window.scrollY - topbarHeight - 20;
        
        window.scrollTo({
          top: targetY,
          behavior: "smooth"
        });
      }
    });
  });

  // ══════════════════════════════════════════════════
  // TOPBAR SCROLL STATE
  // ══════════════════════════════════════════════════
  const topbar = document.getElementById("nav");
  let lastScrollY = 0;
  const handleScroll = () => {
    const scrollY = window.scrollY;
    topbar?.classList.toggle("scrolled", scrollY > 48);
    
    // Hide topbar on scroll down, show on scroll up
    if (scrollY > lastScrollY && scrollY > 200) {
      topbar?.classList.add("topbar--hidden");
    } else {
      topbar?.classList.remove("topbar--hidden");
    }
    lastScrollY = scrollY;
    
    updateProgress();
    updateActiveSection();
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  // Initial call
  handleScroll();

  // ══════════════════════════════════════════════════
  // TOOL BELT
  // ══════════════════════════════════════════════════
  const toolCaption = document.getElementById("toolbelt-caption");
  const toolButtons = document.querySelectorAll(".tool-orbit");
  toolButtons.forEach((button) => {
    const setActiveTool = () => {
      toolButtons.forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      if (toolCaption) toolCaption.textContent = button.dataset.tool || "";
    };
    button.addEventListener("mouseenter", setActiveTool);
    button.addEventListener("focus", setActiveTool);
    button.addEventListener("click", setActiveTool);
  });

  // ══════════════════════════════════════════════════
  // ARCHIVE PREVIEW (with smooth transition)
  // ══════════════════════════════════════════════════
  const previewImage = document.getElementById("preview-image");
  const previewMeta = document.getElementById("preview-meta");
  const previewTitle = document.getElementById("preview-title");
  const previewCopy = document.getElementById("preview-copy");
  const previewLink = document.getElementById("preview-link");
  const previewCard = document.querySelector(".preview-card");
  const archiveRows = document.querySelectorAll(".archive-row");

  archiveRows.forEach((row) => {
    const updatePreview = () => {
      archiveRows.forEach((item) => item.classList.remove("is-selected"));
      row.classList.add("is-selected");

      // Add transition class
      if (previewCard) {
        previewCard.classList.add("is-switching");
        setTimeout(() => {
          if (previewImage) previewImage.src = row.dataset.previewImage || "";
          if (previewTitle) previewTitle.textContent = row.dataset.previewTitle || "";
          if (previewMeta) previewMeta.textContent = row.dataset.previewMeta || "";
          if (previewCopy) previewCopy.textContent = row.dataset.previewCopy || "";
          if (previewLink) {
            const url = row.dataset.previewLink || "";
            if (url) {
              previewLink.href = url;
              previewLink.style.display = "inline-flex";
              previewLink.textContent = "Open reference";
            } else {
              previewLink.removeAttribute("href");
              previewLink.style.display = "none";
            }
          }
          setTimeout(() => previewCard.classList.remove("is-switching"), 50);
        }, 180);
      }
    };
    row.addEventListener("mouseenter", updatePreview);
    row.addEventListener("focus", updatePreview);
    row.addEventListener("click", updatePreview);
  });

  // ══════════════════════════════════════════════════
  // LANGUAGE BAR ANIMATION
  // ══════════════════════════════════════════════════
  const langObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll(".lang-fill").forEach((bar) => bar.classList.add("animated"));
        langObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });

  document.querySelectorAll(".context-card").forEach((card) => {
    if (card.querySelector(".lang-track")) langObserver.observe(card);
  });

  // ══════════════════════════════════════════════════
  // SCROLL-DRIVEN REVEAL ANIMATIONS (Content comes to user)
  // ══════════════════════════════════════════════════
  
  // Main sections: cinematic entrance
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -60px 0px" });

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // Staggered children with faster, more dramatic entrance
  const childObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const parent = entry.target;
        const children = parent.querySelectorAll(".reveal-child");
        children.forEach((child, i) => {
          setTimeout(() => {
            child.classList.add("is-visible");
          }, i * 120);
        });
        childObserver.unobserve(parent);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll(".signal-band, .evidence-wall, .carousel-track, .context-grid, .hero-facts").forEach((el) => {
    childObserver.observe(el);
  });

  // Standalone child reveals
  const standaloneChildObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        standaloneChildObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll(".archive-group.reveal-child, .context-card.reveal-child, .evidence-tile.reveal-child").forEach((el) => {
    standaloneChildObserver.observe(el);
  });

  // ══════════════════════════════════════════════════
  // PARALLAX ELEMENTS (subtle depth on scroll)
  // ══════════════════════════════════════════════════
  const parallaxElements = document.querySelectorAll(".shape-slab, .page-glow");
  const handleParallax = () => {
    const scrollY = window.scrollY;
    parallaxElements.forEach((el, i) => {
      const speed = 0.03 + (i * 0.015);
      const yOffset = scrollY * speed;
      el.style.transform = `translateY(${yOffset}px) ${el.style.transform?.replace(/translateY\([^)]*\)/g, '') || ''}`;
    });
  };

  // Use simpler parallax that doesn't fight existing transforms
  const parallaxShapes = document.querySelectorAll(".shape-slab");
  const parallaxGlows = document.querySelectorAll(".page-glow");
  
  const runParallax = () => {
    const scrollY = window.scrollY;
    parallaxShapes.forEach((el, i) => {
      const speed = 0.04 + (i * 0.02);
      el.style.setProperty("--parallax-y", `${scrollY * speed}px`);
    });
    parallaxGlows.forEach((el, i) => {
      const speed = 0.02 + (i * 0.01);
      el.style.setProperty("--parallax-y", `${scrollY * speed}px`);
    });
  };

  window.addEventListener("scroll", runParallax, { passive: true });

  // ══════════════════════════════════════════════════
  // CERTIFICATE CARD TILT EFFECT
  // ══════════════════════════════════════════════════
  document.querySelectorAll(".cert-card, .doc-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;
      
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px) scale(1.02)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // ══════════════════════════════════════════════════
  // CAROUSEL DRAG SCROLLING (enhanced)
  // ══════════════════════════════════════════════════
  document.querySelectorAll(".carousel-track").forEach((track) => {
    let isDown = false, startX, scrollLeft;

    track.addEventListener("mousedown", (e) => {
      isDown = true;
      track.style.cursor = "grabbing";
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });

    track.addEventListener("mouseleave", () => { isDown = false; track.style.cursor = "grab"; });
    track.addEventListener("mouseup", () => { isDown = false; track.style.cursor = "grab"; });

    track.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.5;
      track.scrollLeft = scrollLeft - walk;
    });

    track.style.cursor = "grab";
  });

  // ══════════════════════════════════════════════════
  // SECTION COUNTER ANIMATION
  // ══════════════════════════════════════════════════
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        if (isNaN(target)) return;
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 40));
        const interval = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(interval);
          }
          el.textContent = current + (el.dataset.suffix || "");
        }, 30);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll("[data-count]").forEach((el) => counterObserver.observe(el));

  // ══════════════════════════════════════════════════
  // MAGNETIC HOVER on contact links
  // ══════════════════════════════════════════════════
  document.querySelectorAll(".contact-links a").forEach((link) => {
    link.addEventListener("mousemove", (e) => {
      const rect = link.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      link.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    link.addEventListener("mouseleave", () => {
      link.style.transform = "";
    });
  });
})();
