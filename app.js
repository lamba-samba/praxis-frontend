(() => {
  const header = document.querySelector(".site-header");
  const year = document.getElementById("year");
  const menuButton = document.querySelector("[data-menu-button]");
  const menu = document.querySelector("[data-menu]");
  const carousel = document.querySelector("[data-carousel]");
  const hero = document.querySelector(".hero");
  const heroSvg = document.querySelector(".hero-bg-svg");

  if (year) year.textContent = String(new Date().getFullYear());

  const setElevated = () => {
    const elevated = window.scrollY > 6;
    header?.setAttribute("data-elevated", elevated ? "true" : "false");
  };

  setElevated();
  window.addEventListener("scroll", setElevated, { passive: true });

  const closeMenu = () => {
    if (!menuButton || !menu) return;
    menu.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
  };

  const toggleMenu = () => {
    if (!menuButton || !menu) return;
    const isOpen = !menu.hidden;
    menu.hidden = isOpen;
    menuButton.setAttribute("aria-expanded", String(!isOpen));
  };

  menuButton?.addEventListener("click", toggleMenu);

  // Close mobile menu when navigating
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const link = target.closest("a[href^='#']");
    if (link) closeMenu();
  });

  // Close menu on Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  // Futuristic Portfolio Carousel System
  const portfolioWrapper = document.querySelector("[data-portfolio-wrapper]");
  const portfolioTrack = document.querySelector("[data-carousel-track]");
  const portfolioCards = portfolioTrack
    ? portfolioTrack.querySelectorAll("[data-portfolio-card], .portfolio-card-modern")
    : document.querySelectorAll("[data-portfolio-card], .portfolio-card-modern");
  const navDotsContainer = document.querySelector("[data-nav-dots]");
  const navPrevBtn = document.querySelector("[data-nav-prev]");
  const navNextBtn = document.querySelector("[data-nav-next]");
  
  if (portfolioWrapper && portfolioTrack && portfolioCards.length > 0) {
    let currentIndex = 0;
    let isAnimating = false;
    let startX = 0;
    let currentX = 0;
    let isDragging = false;

    // Background placeholder element
    const portfolioBg = document.querySelector("[data-portfolio-bg]");

    // Accent color map (RGB values matching CSS)
    const accentMap = {
      blue:   "59, 130, 246",
      teal:   "20, 184, 166",
      amber:  "245, 158, 11",
      indigo: "99, 102, 241",
      purple: "167, 139, 250",
    };

    // Update background grid accent to match active project
    const updateBgAccent = () => {
      if (!portfolioBg) return;
      const activeCard = portfolioCards[currentIndex];
      const accent = activeCard?.getAttribute("data-project-accent") || "blue";
      const rgb = accentMap[accent] || accentMap.blue;
      portfolioBg.style.setProperty("--grid-accent", rgb);
    };

    // Create navigation dots
    const createDots = () => {
      if (!navDotsContainer) return;
      navDotsContainer.innerHTML = "";
      portfolioCards.forEach((_, index) => {
        const dot = document.createElement("button");
        dot.className = "portfolio-nav-dot";
        dot.setAttribute("aria-label", `Go to project ${index + 1}`);
        if (index === 0) dot.classList.add("active");
        dot.addEventListener("click", () => goToSlide(index));
        navDotsContainer.appendChild(dot);
      });
    };

    // Update active states
    const updateCarousel = () => {
      portfolioCards.forEach((card, index) => {
        card.classList.toggle("active", index === currentIndex);
        card.setAttribute("tabindex", "0");
      });

      // Update dots
      const dots = navDotsContainer?.querySelectorAll(".portfolio-nav-dot");
      dots?.forEach((dot, index) => {
        dot.classList.toggle("active", index === currentIndex);
      });

      // Arrows are always enabled (wrap-around navigation)
      if (navPrevBtn) navPrevBtn.disabled = false;
      if (navNextBtn) navNextBtn.disabled = false;

      // Translate the track based on how many cards fit in the visible viewport
      const gap = 24;
      if (portfolioCards.length > 0) {
        const cardWidth = portfolioCards[0].offsetWidth;
        const viewportWidth = portfolioWrapper?.getBoundingClientRect().width || 0;
        const cardsPerView = Math.max(1, Math.floor((viewportWidth + gap) / (cardWidth + gap)));
        const maxIndex = Math.max(0, portfolioCards.length - cardsPerView);
        const clampedIndex = Math.min(currentIndex, maxIndex);
        const translateX = -(clampedIndex * (cardWidth + gap));
        portfolioTrack.style.transform = `translateX(${translateX}px)`;
      }

      // Update background placeholder accent
      updateBgAccent();
    };

    // Navigation functions
    const goToSlide = (index) => {
      if (isAnimating || index < 0 || index >= portfolioCards.length) return;
      isAnimating = true;
      currentIndex = index;
      updateCarousel();
      setTimeout(() => {
        isAnimating = false;
      }, 600);
    };

    const nextSlide = () => {
      const next = currentIndex < portfolioCards.length - 1 ? currentIndex + 1 : 0;
      goToSlide(next);
    };

    const prevSlide = () => {
      const prev = currentIndex > 0 ? currentIndex - 1 : portfolioCards.length - 1;
      goToSlide(prev);
    };

    // Keyboard navigation
    document.addEventListener("keydown", (event) => {
      if (!portfolioWrapper) return;
      const rect = portfolioWrapper.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      
      if (inView && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          prevSlide();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          nextSlide();
        }
      }
    });

    // Drag/Swipe support
    const handleDragStart = (clientX) => {
      if (isAnimating) return;
      isDragging = true;
      startX = clientX;
      currentX = clientX;
    };

    const handleDragMove = (clientX) => {
      if (!isDragging) return;
      currentX = clientX;
    };

    const handleDragEnd = () => {
      if (!isDragging) return;
      isDragging = false;

      const diff = currentX - startX;
      const threshold = 60;

      if (diff > threshold) {
        prevSlide();
      } else if (diff < -threshold) {
        nextSlide();
      }
    };

    // Mouse events
    portfolioTrack.addEventListener("mousedown", (e) => {
      e.preventDefault();
      handleDragStart(e.clientX);
    });

    document.addEventListener("mousemove", (e) => {
      handleDragMove(e.clientX);
    });

    document.addEventListener("mouseup", handleDragEnd);

    // Touch events
    portfolioTrack.addEventListener("touchstart", (e) => {
      handleDragStart(e.touches[0].clientX);
    }, { passive: true });

    document.addEventListener("touchmove", (e) => {
      if (isDragging) {
        handleDragMove(e.touches[0].clientX);
      }
    }, { passive: true });

    document.addEventListener("touchend", handleDragEnd);

    // Initialize
    createDots();
    updateCarousel();
    updateBgAccent();

    // Arrow button events
    navPrevBtn?.addEventListener("click", () => prevSlide());
    navNextBtn?.addEventListener("click", () => nextSlide());

    // Expanded Project View
    const expandedView = document.querySelector("[data-expanded-view]");
    const expandedBackdrop = document.querySelector("[data-expanded-backdrop]");
    const expandedClose = document.querySelector("[data-expanded-close]");
    const expandedTitle = document.querySelector("[data-expanded-title]");
    const expandedMeta = document.querySelector("[data-expanded-meta]");
    const actionTabs = document.querySelectorAll("[data-action-tab]");

    const openExpandedView = (card) => {
      if (!expandedView) return;
      
      // Extract project data
      const title = card.querySelector(".portfolio-card-title")?.textContent || "Project";
      const meta = card.querySelector(".portfolio-card-meta")?.textContent || "";
      
      // Update content
      if (expandedTitle) expandedTitle.textContent = title;
      if (expandedMeta) expandedMeta.textContent = meta;
      
      // Show expanded view
      expandedView.hidden = false;
      document.body.style.overflow = "hidden";
      
      // Set ARIA attributes
      expandedView.setAttribute("aria-hidden", "false");
      card.setAttribute("aria-expanded", "true");
    };

    const closeExpandedView = () => {
      if (!expandedView) return;
      expandedView.hidden = true;
      document.body.style.overflow = "";
      expandedView.setAttribute("aria-hidden", "true");
      
      // Reset active card aria
      portfolioCards.forEach(card => {
        card.setAttribute("aria-expanded", "false");
      });
    };

    // Card click handlers — cards are now <a> links, no expanded view needed
    // Legacy expanded view handlers kept for backwards compatibility
    // Close handlers
    expandedClose?.addEventListener("click", closeExpandedView);
    expandedBackdrop?.addEventListener("click", closeExpandedView);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && expandedView && !expandedView.hidden) {
        closeExpandedView();
      }
    });

    // Tab switching in expanded view
    actionTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const targetTab = tab.getAttribute("data-action-tab");
        
        // Update active tab button
        actionTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        
        // Toggle content visibility
        const content3d = document.querySelector("[data-tab-content='3d']");
        const contentGallery = document.querySelector("[data-tab-content='gallery']");
        
        if (targetTab === "3d") {
          if (content3d) content3d.hidden = false;
          if (contentGallery) contentGallery.hidden = true;
        } else if (targetTab === "gallery") {
          if (content3d) content3d.hidden = true;
          if (contentGallery) contentGallery.hidden = false;
        }
      });
    });
  }

  // Fluent section transitions: reveal key blocks as they enter the viewport.
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (!reduced && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      [
        "#services .section-header",
        "#services .card",
        "#portfolio .section-header",
        "#portfolio .portfolio-carousel-wrapper",
        "[aria-labelledby='whyTitle'] .section-header",
        "[aria-labelledby='whyTitle'] .bullets",
        "[aria-labelledby='whyTitle'] .fact",
        ".cta-inner",
        ".form",
        ".footer-inner",
      ].join(",")
    );

    revealTargets.forEach((el) => el.classList.add("reveal"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
    );

    revealTargets.forEach((el) => observer.observe(el));
  }

  // Hero parallax: extremely subtle, disabled for reduced motion.
  if (hero instanceof HTMLElement && heroSvg instanceof SVGElement) {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const finePointer = window.matchMedia?.("(pointer: fine)")?.matches;
    if (!reduced && finePointer) {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let raf = 0;

      const animate = () => {
        raf = 0;
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        heroSvg.style.setProperty("--hero-parallax-x", `${currentX.toFixed(2)}px`);
        heroSvg.style.setProperty("--hero-parallax-y", `${currentY.toFixed(2)}px`);
        raf = window.requestAnimationFrame(animate);
      };

      hero.addEventListener(
        "pointermove",
        (event) => {
          const rect = hero.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          targetX = x * 3;
          targetY = y * 3;
          if (!raf) raf = window.requestAnimationFrame(animate);
        },
        { passive: true }
      );

      hero.addEventListener(
        "pointerleave",
        () => {
          targetX = 0;
          targetY = 0;
          if (!raf) raf = window.requestAnimationFrame(animate);
        },
        { passive: true }
      );
    }
  }

  // Scroll-based parallax system for portfolio bg + section favicons
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (!reducedMotion) {
    const portfolioBgPlaceholder = document.querySelector(".portfolio-bg-placeholder");
    const portfolioFaviconLayer = document.querySelector(".portfolio-bg-favicon-layer");
    const portfolioBgSvgEl = document.querySelector(".portfolio-bg-svg");
    const parallaxFavicons = document.querySelectorAll(".section-parallax-favicon");
    const parallaxBgs = document.querySelectorAll("[data-parallax-bg]");

    // Collect all elements that need scroll-parallax
    const parallaxTargets = [];

    if (portfolioBgSvgEl) {
      parallaxTargets.push({ el: portfolioBgSvgEl, speed: 0.12, parent: portfolioBgPlaceholder });
    }
    if (portfolioFaviconLayer) {
      parallaxTargets.push({ el: portfolioFaviconLayer, speed: 0.08, parent: portfolioBgPlaceholder });
    }
    parallaxFavicons.forEach((el) => {
      parallaxTargets.push({ el, speed: 0.15, parent: el.closest("[data-parallax-section]") });
    });
    parallaxBgs.forEach((el) => {
      if (!el.classList.contains("section-parallax-favicon")) {
        parallaxTargets.push({ el, speed: 0.10, parent: el.closest("[data-parallax-section]") || el.parentElement });
      }
    });

    if (parallaxTargets.length > 0) {
      let scrollTicking = false;

      const updateParallax = () => {
        scrollTicking = false;
        const viewH = window.innerHeight;

        parallaxTargets.forEach(({ el, speed, parent }) => {
          const section = parent || el.parentElement;
          if (!section) return;
          const rect = section.getBoundingClientRect();

          // Only process if in view
          if (rect.bottom < -100 || rect.top > viewH + 100) return;

          // Normalize: 0 when section top hits viewport bottom, 1 when section bottom hits viewport top
          const progress = (viewH - rect.top) / (viewH + rect.height);
          const offset = (progress - 0.5) * speed * rect.height;

          el.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
        });
      };

      window.addEventListener("scroll", () => {
        if (!scrollTicking) {
          scrollTicking = true;
          window.requestAnimationFrame(updateParallax);
        }
      }, { passive: true });

      // Initial run
      updateParallax();
    }
  }
})();

/* ── BIM Wireframe Hero Animation (High-Fidelity) ── */
(function initBIM() {
  function boot() {
    if (typeof THREE === "undefined") {
      return setTimeout(boot, 100);
    }

    const canvas = document.getElementById("hero-bim-canvas");
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      600
    );
    camera.position.set(55, 35, 60);
    camera.lookAt(0, 8, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);

    /* ══════════════ Materials ══════════════ */
    var matGhost    = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.06 });
    var matFaint    = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.10 });
    var matLight    = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18 });
    var matMid      = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 });
    var matBright   = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.40 });
    var matAccent   = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.50 });

    var site = new THREE.Group();

    /* ── Helpers ── */
    function wireBox(w, h, d, mat) {
      var g = new THREE.BoxGeometry(w, h, d);
      return new THREE.LineSegments(new THREE.EdgesGeometry(g), mat || matLight);
    }
    function wireCyl(rT, rB, h, seg, mat) {
      var g = new THREE.CylinderGeometry(rT, rB, h, seg);
      return new THREE.LineSegments(new THREE.EdgesGeometry(g), mat || matLight);
    }
    function polyLine(pts, mat) {
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat || matLight);
    }
    function placeMesh(mesh, x, y, z, parent) {
      mesh.position.set(x, y, z);
      (parent || site).add(mesh);
      return mesh;
    }

    /* ══════════════════════════════════════════
       MAIN TOWER  –  12 floors, 8×8 footprint
       ══════════════════════════════════════════ */
    var tFloors = 12, fH = 1.8, tW = 8, tD = 8;
    var tower = new THREE.Group();
    site.add(tower);

    for (var f = 0; f < tFloors; f++) {
      var yBase = f * fH;

      /* Floor slab */
      placeMesh(wireBox(tW, 0.15, tD, matMid), 0, yBase, 0, tower);

      /* Perimeter columns  – 4 corners + mid-span = ~12 per floor */
      var colW = 0.18, colD = 0.18;
      for (var cx = -tW / 2; cx <= tW / 2; cx += tW / 4) {
        for (var cz = -tD / 2; cz <= tD / 2; cz += tD / 4) {
          if (cx !== 0 && cz !== 0) {
            placeMesh(wireBox(colW, fH, colD, matMid), cx, yBase + fH / 2, cz, tower);
          }
        }
      }

      /* Primary beams along X (3 lines across) */
      for (var bz = -tD / 2; bz <= tD / 2; bz += tD / 2) {
        var beamY = yBase + fH - 0.12;
        placeMesh(polyLine([
          new THREE.Vector3(-tW / 2, beamY, bz),
          new THREE.Vector3(tW / 2, beamY, bz)
        ], matLight), 0, 0, 0, tower);
      }
      /* Primary beams along Z */
      for (var bx = -tW / 2; bx <= tW / 2; bx += tW / 2) {
        placeMesh(polyLine([
          new THREE.Vector3(bx, yBase + fH - 0.12, -tD / 2),
          new THREE.Vector3(bx, yBase + fH - 0.12, tD / 2)
        ], matLight), 0, 0, 0, tower);
      }

      /* Secondary beams (subdivide each bay) */
      for (var sx = -tW / 2 + tW / 8; sx < tW / 2; sx += tW / 4) {
        placeMesh(polyLine([
          new THREE.Vector3(sx, yBase + fH - 0.08, -tD / 2),
          new THREE.Vector3(sx, yBase + fH - 0.08, tD / 2)
        ], matFaint), 0, 0, 0, tower);
      }
      for (var sz = -tD / 2 + tD / 8; sz < tD / 2; sz += tD / 4) {
        placeMesh(polyLine([
          new THREE.Vector3(-tW / 2, yBase + fH - 0.08, sz),
          new THREE.Vector3(tW / 2, yBase + fH - 0.08, sz)
        ], matFaint), 0, 0, 0, tower);
      }

      /* Curtain-wall mullions on all 4 façades */
      var mullionSpacing = 0.9;
      // X faces (front & back)
      for (var side = -1; side <= 1; side += 2) {
        var faceZ = side * tD / 2;
        for (var mx = -tW / 2; mx <= tW / 2; mx += mullionSpacing) {
          placeMesh(polyLine([
            new THREE.Vector3(mx, yBase, faceZ),
            new THREE.Vector3(mx, yBase + fH, faceZ)
          ], matFaint), 0, 0, 0, tower);
        }
        // Horizontal transoms (2 per floor)
        for (var th = 0.35; th < fH; th += fH / 3) {
          placeMesh(polyLine([
            new THREE.Vector3(-tW / 2, yBase + th, faceZ),
            new THREE.Vector3(tW / 2, yBase + th, faceZ)
          ], matGhost), 0, 0, 0, tower);
        }
      }
      // Z faces (left & right)
      for (var side2 = -1; side2 <= 1; side2 += 2) {
        var faceX = side2 * tW / 2;
        for (var mz = -tD / 2; mz <= tD / 2; mz += mullionSpacing) {
          placeMesh(polyLine([
            new THREE.Vector3(faceX, yBase, mz),
            new THREE.Vector3(faceX, yBase + fH, mz)
          ], matFaint), 0, 0, 0, tower);
        }
        for (var th2 = 0.35; th2 < fH; th2 += fH / 3) {
          placeMesh(polyLine([
            new THREE.Vector3(faceX, yBase + th2, -tD / 2),
            new THREE.Vector3(faceX, yBase + th2, tD / 2)
          ], matGhost), 0, 0, 0, tower);
        }
      }

      /* Cross-bracing on core walls (every other floor) */
      if (f % 2 === 0) {
        var coreW = 2.4, coreD = 2.4;
        // X brace face
        placeMesh(polyLine([
          new THREE.Vector3(-coreW / 2, yBase, coreD / 2),
          new THREE.Vector3(coreW / 2, yBase + fH, coreD / 2)
        ], matLight), 0, 0, 0, tower);
        placeMesh(polyLine([
          new THREE.Vector3(coreW / 2, yBase, coreD / 2),
          new THREE.Vector3(-coreW / 2, yBase + fH, coreD / 2)
        ], matLight), 0, 0, 0, tower);
        // Z brace face
        placeMesh(polyLine([
          new THREE.Vector3(coreW / 2, yBase, -coreD / 2),
          new THREE.Vector3(coreW / 2, yBase + fH, coreD / 2)
        ], matLight), 0, 0, 0, tower);
        placeMesh(polyLine([
          new THREE.Vector3(coreW / 2, yBase, coreD / 2),
          new THREE.Vector3(coreW / 2, yBase + fH, -coreD / 2)
        ], matLight), 0, 0, 0, tower);
      }
    }

    /* Roof slab */
    placeMesh(wireBox(tW, 0.2, tD, matBright), 0, tFloors * fH, 0, tower);

    /* ── Elevator / lift core ── */
    var coreH = tFloors * fH;
    placeMesh(wireBox(2.4, coreH, 2.4, matMid), 0, coreH / 2, 0, tower);
    // Elevator car (small box mid-height)
    placeMesh(wireBox(1.1, 1.6, 1.1, matBright), 0, coreH * 0.6, 0, tower);
    // Guide rails
    placeMesh(polyLine([new THREE.Vector3(-0.4, 0, -0.4), new THREE.Vector3(-0.4, coreH, -0.4)], matFaint), 0, 0, 0, tower);
    placeMesh(polyLine([new THREE.Vector3(0.4, 0, -0.4), new THREE.Vector3(0.4, coreH, -0.4)], matFaint), 0, 0, 0, tower);

    /* ── Stairwell (zigzag) ── */
    var stairGroup = new THREE.Group();
    stairGroup.position.set(-1.5, 0, -1.5);
    tower.add(stairGroup);
    for (var sf = 0; sf < tFloors; sf++) {
      var sy = sf * fH;
      // Stair run 1
      var stairs1 = [];
      for (var s = 0; s <= 6; s++) {
        stairs1.push(new THREE.Vector3(0, sy + (fH / 2) * (s / 6), 0.6 * (s / 6)));
      }
      stairGroup.add(polyLine(stairs1, matFaint));
      // Landing
      stairGroup.add(polyLine([
        new THREE.Vector3(0, sy + fH / 2, 0.6),
        new THREE.Vector3(0.7, sy + fH / 2, 0.6)
      ], matFaint));
      // Stair run 2
      var stairs2 = [];
      for (var s2 = 0; s2 <= 6; s2++) {
        stairs2.push(new THREE.Vector3(0.7, sy + fH / 2 + (fH / 2) * (s2 / 6), 0.6 - 0.6 * (s2 / 6)));
      }
      stairGroup.add(polyLine(stairs2, matFaint));
    }

    /* ── Roof mechanical penthouse ── */
    var roofY = tFloors * fH;
    placeMesh(wireBox(3, 1.4, 3, matMid), 0, roofY + 0.7, 0, tower);
    // HVAC units
    placeMesh(wireBox(1.8, 0.7, 0.9, matLight), 1.5, roofY + 0.35, 2.0, tower);
    placeMesh(wireBox(1.2, 0.5, 0.8, matLight), -2.0, roofY + 0.25, 1.5, tower);
    // Cooling tower (cylinder)
    placeMesh(wireCyl(0.6, 0.7, 1.0, 8, matLight), 2.5, roofY + 0.5, -2.2, tower);
    placeMesh(wireCyl(0.4, 0.5, 0.8, 8, matFaint), -2.5, roofY + 0.4, -1.5, tower);
    // Antenna / mast
    placeMesh(wireCyl(0.04, 0.04, 3.5, 4, matBright), 0, roofY + 1.4 + 1.75, 0, tower);
    placeMesh(wireBox(0.6, 0.15, 0.6, matMid), 0, roofY + 1.4 + 0.9, 0, tower);

    /* ── Rooftop ductwork runs ── */
    for (var dr = -1.5; dr <= 1.5; dr += 1.5) {
      placeMesh(wireBox(0.35, 0.3, 6, matFaint), dr, roofY + 0.15, 0, tower);
    }

    /* ── MEP risers (vertical pipes on exterior) ── */
    var pipePositions = [
      { x: tW / 2, z: 1.2 }, { x: tW / 2, z: -1.2 },
      { x: -tW / 2, z: 0.8 }, { x: -tW / 2, z: -0.8 }
    ];
    pipePositions.forEach(function (pp) {
      placeMesh(wireCyl(0.06, 0.06, coreH, 6, matGhost), pp.x, coreH / 2, pp.z, tower);
    });

    /* ══════════════════════════════════════════
       PODIUM / LOW-RISE WING  –  4 floors
       ══════════════════════════════════════════ */
    var podium = new THREE.Group();
    podium.position.set(-8, 0, 2);
    site.add(podium);
    var pFloors = 4, pW = 10, pD = 6;

    for (var pf = 0; pf < pFloors; pf++) {
      var pyBase = pf * fH;
      placeMesh(wireBox(pW, 0.12, pD, matMid), 0, pyBase, 0, podium);

      // Columns
      for (var pcx = -pW / 2; pcx <= pW / 2; pcx += pW / 5) {
        for (var pcz = -pD / 2; pcz <= pD / 2; pcz += pD / 2) {
          placeMesh(wireBox(0.2, fH, 0.2, matLight), pcx, pyBase + fH / 2, pcz, podium);
        }
      }

      // Beams
      for (var pbz = -pD / 2; pbz <= pD / 2; pbz += pD / 2) {
        placeMesh(polyLine([
          new THREE.Vector3(-pW / 2, pyBase + fH - 0.1, pbz),
          new THREE.Vector3(pW / 2, pyBase + fH - 0.1, pbz)
        ], matFaint), 0, 0, 0, podium);
      }
      for (var pbx = -pW / 2; pbx <= pW / 2; pbx += pW / 5) {
        placeMesh(polyLine([
          new THREE.Vector3(pbx, pyBase + fH - 0.1, -pD / 2),
          new THREE.Vector3(pbx, pyBase + fH - 0.1, pD / 2)
        ], matFaint), 0, 0, 0, podium);
      }

      // Curtain wall – front & back
      for (var ps = -1; ps <= 1; ps += 2) {
        var pfz = ps * pD / 2;
        for (var pmx = -pW / 2; pmx <= pW / 2; pmx += 1.0) {
          placeMesh(polyLine([
            new THREE.Vector3(pmx, pyBase, pfz),
            new THREE.Vector3(pmx, pyBase + fH, pfz)
          ], matGhost), 0, 0, 0, podium);
        }
      }
    }
    placeMesh(wireBox(pW, 0.15, pD, matMid), 0, pFloors * fH, 0, podium);

    /* ── Podium skylight trusses ── */
    var trussY = pFloors * fH + 0.15;
    for (var tx = -pW / 2 + 1; tx < pW / 2; tx += 2.5) {
      // Bottom chord
      placeMesh(polyLine([
        new THREE.Vector3(tx, trussY, -pD / 2),
        new THREE.Vector3(tx, trussY, pD / 2)
      ], matFaint), 0, 0, 0, podium);
      // Top chord (peaked)
      placeMesh(polyLine([
        new THREE.Vector3(tx, trussY, -pD / 2),
        new THREE.Vector3(tx, trussY + 0.8, 0),
        new THREE.Vector3(tx, trussY, pD / 2)
      ], matLight), 0, 0, 0, podium);
      // Web members
      for (var tz = -pD / 2; tz <= pD / 2; tz += pD / 4) {
        var tPeak = trussY + 0.8 * (1 - Math.abs(tz) / (pD / 2));
        placeMesh(polyLine([
          new THREE.Vector3(tx, trussY, tz),
          new THREE.Vector3(tx, tPeak, tz)
        ], matGhost), 0, 0, 0, podium);
      }
    }

    /* ══════════════════════════════════════════
       CONNECTING BRIDGE / SKYWALK
       ══════════════════════════════════════════ */
    var bridgeY = 3 * fH + fH / 2;
    var bridgeGroup = new THREE.Group();
    site.add(bridgeGroup);
    // Main box
    placeMesh(wireBox(4.5, 1.2, 1.8, matMid), -3.8, bridgeY, 1.5, bridgeGroup);
    // Truss sides
    for (var bs = -1; bs <= 1; bs += 2) {
      var bsz = 1.5 + bs * 0.9;
      for (var btx = -6; btx < -1.5; btx += 0.8) {
        // Diagonal web
        placeMesh(polyLine([
          new THREE.Vector3(btx, bridgeY - 0.6, bsz),
          new THREE.Vector3(btx + 0.8, bridgeY + 0.6, bsz)
        ], matFaint), 0, 0, 0, bridgeGroup);
      }
    }

    /* ══════════════════════════════════════════
       ADJACENT TOWER B – slender, 16 floors
       ══════════════════════════════════════════ */
    var towerB = new THREE.Group();
    towerB.position.set(12, 0, -4);
    site.add(towerB);
    var bFloors = 16, bW = 5, bD = 5;
    for (var bf = 0; bf < bFloors; bf++) {
      var byBase = bf * fH;
      placeMesh(wireBox(bW, 0.1, bD, matLight), 0, byBase, 0, towerB);
      // Corner columns
      for (var bcx = -bW / 2; bcx <= bW / 2; bcx += bW) {
        for (var bcz = -bD / 2; bcz <= bD / 2; bcz += bD) {
          placeMesh(wireBox(0.2, fH, 0.2, matMid), bcx, byBase + fH / 2, bcz, towerB);
        }
      }
      // Mid columns
      placeMesh(wireBox(0.15, fH, 0.15, matFaint), 0, byBase + fH / 2, -bD / 2, towerB);
      placeMesh(wireBox(0.15, fH, 0.15, matFaint), 0, byBase + fH / 2, bD / 2, towerB);

      // Façade – vertical mullions
      if (bf < bFloors) {
        for (var bmx = -bW / 2; bmx <= bW / 2; bmx += 0.7) {
          placeMesh(polyLine([
            new THREE.Vector3(bmx, byBase, bD / 2),
            new THREE.Vector3(bmx, byBase + fH, bD / 2)
          ], matGhost), 0, 0, 0, towerB);
          placeMesh(polyLine([
            new THREE.Vector3(bmx, byBase, -bD / 2),
            new THREE.Vector3(bmx, byBase + fH, -bD / 2)
          ], matGhost), 0, 0, 0, towerB);
        }
      }

      // Diagonal bracing every 4 floors
      if (bf % 4 === 0 && bf < bFloors - 1) {
        placeMesh(polyLine([
          new THREE.Vector3(-bW / 2, byBase, -bD / 2),
          new THREE.Vector3(bW / 2, byBase + fH * 4, -bD / 2)
        ], matLight), 0, 0, 0, towerB);
        placeMesh(polyLine([
          new THREE.Vector3(bW / 2, byBase, bD / 2),
          new THREE.Vector3(-bW / 2, byBase + fH * 4, bD / 2)
        ], matLight), 0, 0, 0, towerB);
      }
    }
    placeMesh(wireBox(bW, 0.15, bD, matBright), 0, bFloors * fH, 0, towerB);
    // Roof helipad circle
    var heliPts = [];
    for (var ha = 0; ha <= 64; ha++) {
      var angle = (ha / 64) * Math.PI * 2;
      heliPts.push(new THREE.Vector3(Math.cos(angle) * 1.8, bFloors * fH + 0.2, Math.sin(angle) * 1.8));
    }
    towerB.add(polyLine(heliPts, matLight));
    // H in the circle
    towerB.add(polyLine([
      new THREE.Vector3(-0.5, bFloors * fH + 0.22, -0.7),
      new THREE.Vector3(-0.5, bFloors * fH + 0.22, 0.7)
    ], matFaint));
    towerB.add(polyLine([
      new THREE.Vector3(0.5, bFloors * fH + 0.22, -0.7),
      new THREE.Vector3(0.5, bFloors * fH + 0.22, 0.7)
    ], matFaint));
    towerB.add(polyLine([
      new THREE.Vector3(-0.5, bFloors * fH + 0.22, 0),
      new THREE.Vector3(0.5, bFloors * fH + 0.22, 0)
    ], matFaint));

    /* ══════════════════════════════════════════
       FOUNDATION & SUBSTRUCTURE
       ══════════════════════════════════════════ */
    // Foundation mat under main tower
    placeMesh(wireBox(tW + 2, 0.5, tD + 2, matFaint), 0, -0.25, 0, tower);
    // Piles
    for (var fpx = -tW / 2; fpx <= tW / 2; fpx += tW / 3) {
      for (var fpz = -tD / 2; fpz <= tD / 2; fpz += tD / 3) {
        placeMesh(wireCyl(0.12, 0.12, 2.5, 6, matGhost), fpx, -1.5, fpz, tower);
      }
    }
    // Basement level
    placeMesh(wireBox(tW + 4, 2.0, tD + 4, matGhost), 0, -1.25, 0, tower);

    /* ══════════════════════════════════════════
       SITE ELEMENTS
       ══════════════════════════════════════════ */

    /* ── Ground grid (construction site) ── */
    var gridGroup = new THREE.Group();
    var gridSize = 60, gridDiv = 40;
    var gStep = gridSize / gridDiv;
    for (var gi = -gridDiv / 2; gi <= gridDiv / 2; gi++) {
      var gp = gi * gStep;
      gridGroup.add(polyLine([
        new THREE.Vector3(-gridSize / 2, 0, gp),
        new THREE.Vector3(gridSize / 2, 0, gp)
      ], matGhost));
      gridGroup.add(polyLine([
        new THREE.Vector3(gp, 0, -gridSize / 2),
        new THREE.Vector3(gp, 0, gridSize / 2)
      ], matGhost));
    }
    scene.add(gridGroup);

    /* ── Grid axis markers (BIM reference lines with labels) ── */
    var axisMarkerMat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.15 });
    var axisLabelMat  = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 });

    /* Helper: make a text sprite */
    function makeTextSprite(text, scale) {
      var sz = 128;
      var c = document.createElement('canvas');
      c.width = sz; c.height = sz;
      var ctx = c.getContext('2d');
      ctx.clearRect(0, 0, sz, sz);
      // Circle background
      ctx.strokeStyle = 'rgba(0,0,0,0.80)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sz / 2, sz / 2, sz / 2 - 4, 0, Math.PI * 2);
      ctx.stroke();
      // Text
      ctx.fillStyle = 'rgba(0,0,0,1.0)';
      ctx.font = 'bold ' + Math.round(sz * 0.48) + 'px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, sz / 2, sz / 2);
      var tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      var spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.85, depthTest: false });
      var sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(scale || 1.2, scale || 1.2, 1);
      return sprite;
    }

    /* Helper: make a small coordinate label */
    function makeCoordLabel(text, scale) {
      var w = 256, h = 64;
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var ctx = c.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(0,0,0,1.0)';
      ctx.font = 'bold ' + Math.round(h * 0.55) + 'px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, w / 2, h / 2);
      var tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      var spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.80, depthTest: false });
      var sprite = new THREE.Sprite(spriteMat);
      var s = scale || 1.8;
      sprite.scale.set(s * (w / h), s, 1);
      return sprite;
    }

    /* ── X-axis grid lines (labeled A, B, C, …) ── */
    var xLabels = ['A', 'B', 'C', 'D', 'E'];
    var xPositions = [];
    for (var axi = 0; axi <= 4; axi++) {
      xPositions.push(-tW / 2 + axi * (tW / 4));
    }
    xPositions.forEach(function (ax, idx) {
      // Grid line
      site.add(polyLine([
        new THREE.Vector3(ax, 0.01, -24),
        new THREE.Vector3(ax, 0.01, 24)
      ], axisMarkerMat));
      // Bubble + label at bottom end
      var bubble = makeTextSprite(xLabels[idx] || String(idx + 1), 1.4);
      bubble.position.set(ax, 0.5, -25.5);
      site.add(bubble);
      // Bubble + label at top end
      var bubble2 = makeTextSprite(xLabels[idx] || String(idx + 1), 1.4);
      bubble2.position.set(ax, 0.5, 25.5);
      site.add(bubble2);
    });

    /* ── Z-axis grid lines (labeled 1, 2, 3, …) ── */
    var zPositions = [];
    for (var azi = 0; azi <= 4; azi++) {
      zPositions.push(-tD / 2 + azi * (tD / 4));
    }
    zPositions.forEach(function (az, idx) {
      // Grid line
      site.add(polyLine([
        new THREE.Vector3(-24, 0.01, az),
        new THREE.Vector3(24, 0.01, az)
      ], axisMarkerMat));
      // Bubble + label at left end
      var bubble = makeTextSprite(String(idx + 1), 1.4);
      bubble.position.set(-25.5, 0.5, az);
      site.add(bubble);
      // Bubble + label at right end
      var bubble2 = makeTextSprite(String(idx + 1), 1.4);
      bubble2.position.set(25.5, 0.5, az);
      site.add(bubble2);
    });

    /* ── Ground-level coordinate annotations ── */
    // Dimension ticks along X at z = -22
    for (var dxi = 0; dxi < xPositions.length - 1; dxi++) {
      var midX = (xPositions[dxi] + xPositions[dxi + 1]) / 2;
      var dimDist = Math.abs(xPositions[dxi + 1] - xPositions[dxi]).toFixed(1);
      var dimLabel = makeCoordLabel(dimDist + ' m', 1.0);
      dimLabel.position.set(midX, 0.3, -23);
      site.add(dimLabel);
      // Tick marks
      site.add(polyLine([
        new THREE.Vector3(xPositions[dxi], 0.02, -22.5),
        new THREE.Vector3(xPositions[dxi], 0.02, -23.5)
      ], axisMarkerMat));
      site.add(polyLine([
        new THREE.Vector3(xPositions[dxi + 1], 0.02, -22.5),
        new THREE.Vector3(xPositions[dxi + 1], 0.02, -23.5)
      ], axisMarkerMat));
      // Dimension line
      site.add(polyLine([
        new THREE.Vector3(xPositions[dxi] + 0.2, 0.02, -23),
        new THREE.Vector3(xPositions[dxi + 1] - 0.2, 0.02, -23)
      ], axisMarkerMat));
    }
    // Dimension ticks along Z at x = -22
    for (var dzi = 0; dzi < zPositions.length - 1; dzi++) {
      var midZ = (zPositions[dzi] + zPositions[dzi + 1]) / 2;
      var dimDistZ = Math.abs(zPositions[dzi + 1] - zPositions[dzi]).toFixed(1);
      var dimLblZ = makeCoordLabel(dimDistZ + ' m', 1.0);
      dimLblZ.position.set(-23, 0.3, midZ);
      site.add(dimLblZ);
      site.add(polyLine([
        new THREE.Vector3(-22.5, 0.02, zPositions[dzi]),
        new THREE.Vector3(-23.5, 0.02, zPositions[dzi])
      ], axisMarkerMat));
      site.add(polyLine([
        new THREE.Vector3(-22.5, 0.02, zPositions[dzi + 1]),
        new THREE.Vector3(-23.5, 0.02, zPositions[dzi + 1])
      ], axisMarkerMat));
      site.add(polyLine([
        new THREE.Vector3(-23, 0.02, zPositions[dzi] + 0.2),
        new THREE.Vector3(-23, 0.02, zPositions[dzi + 1] - 0.2)
      ], axisMarkerMat));
    }

    /* ── Elevation / level markers on main tower ── */
    var levelLabels = ['GL', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10', 'L11', 'ROOF'];
    for (var lvl = 0; lvl <= tFloors; lvl++) {
      var ly = lvl * fH;
      var label = makeCoordLabel((levelLabels[lvl] || 'L' + lvl) + '  +' + (ly * 1.0).toFixed(1) + 'm', 1.1);
      label.position.set(tW / 2 + 3.5, ly + 0.3, 0);
      site.add(label);
      // Small tick from building edge to label
      site.add(polyLine([
        new THREE.Vector3(tW / 2 + 0.2, ly, 0),
        new THREE.Vector3(tW / 2 + 2.5, ly, 0)
      ], axisMarkerMat));
    }

    /* ── Scattered site structures ── */
    var scatterDefs = [
      { x: -18, z: -12, w: 3, h: 2, d: 6 },
      { x: 20, z: -10, w: 4, h: 7, d: 3 },
      { x: -15, z: 14, w: 5, h: 3, d: 4 },
      { x: 18, z: 12, w: 3, h: 5, d: 3 },
      { x: -6, z: -18, w: 6, h: 2.5, d: 3 },
      { x: 8, z: 18, w: 4, h: 3, d: 5 },
      { x: 22, z: 4, w: 3, h: 4.5, d: 4 },
      { x: -20, z: 0, w: 2.5, h: 6, d: 2.5 },
    ];
    scatterDefs.forEach(function (s) {
      var g = new THREE.Group();
      g.position.set(s.x, 0, s.z);
      placeMesh(wireBox(s.w, s.h, s.d, matGhost), 0, s.h / 2, 0, g);
      // A few floors
      var sFloors = Math.floor(s.h / fH);
      for (var si = 1; si < sFloors; si++) {
        placeMesh(wireBox(s.w, 0.06, s.d, matGhost), 0, si * fH, 0, g);
      }
      site.add(g);
    });

    /* ── Site boundary / fence line ── */
    var fence = [
      new THREE.Vector3(-25, 0.1, -22),
      new THREE.Vector3(25, 0.1, -22),
      new THREE.Vector3(25, 0.1, 22),
      new THREE.Vector3(-25, 0.1, 22),
      new THREE.Vector3(-25, 0.1, -22)
    ];
    site.add(polyLine(fence, matFaint));

    /* ── Utility lines / underground pipes (dashed look via segments) ── */
    for (var ui = -12; ui <= 12; ui += 8) {
      for (var uj = -0.8; uj >= -2.5; uj -= 0.8) {
        site.add(polyLine([
          new THREE.Vector3(-25, uj, ui),
          new THREE.Vector3(25, uj, ui)
        ], matGhost));
      }
    }

    scene.add(site);

    /* ══════════════ Animation ══════════════ */
    var clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      var t = clock.getElapsedTime();

      // Slow rotation
      site.rotation.y = t * 0.05;
      gridGroup.rotation.y = t * 0.05;

      // Gentle float
      site.position.y = Math.sin(t * 0.3) * 0.2;

      // Camera orbit – pull back far enough so nothing clips
      var radius = 70;
      camera.position.x = Math.cos(t * 0.035) * radius;
      camera.position.z = Math.sin(t * 0.035) * radius;
      camera.position.y = 32 + Math.sin(t * 0.10) * 3;
      camera.lookAt(0, 7, 0);

      renderer.render(scene, camera);
    }

    animate();

    /* ── Resize ── */
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var w = canvas.clientWidth;
        var h = canvas.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }, 100);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
