(() => {
  const setupReferenceLayout = () => {
    const sectionBody = document.querySelector(".project-body, .project-detail-body");
    const heroInfo = document.querySelector(".project-hero-info, .project-detail-info");
    const titleEl = document.querySelector(".project-hero-title, .project-detail-title");
    const categoryEl = document.querySelector(".meta-item dd, .project-meta-row .project-meta-value");
    const dateEl = document.querySelectorAll(".meta-item dd, .project-meta-row .project-meta-value")[1] || null;

    if (heroInfo && !heroInfo.querySelector(".project-hero-stats")) {
      const stats = document.createElement("div");
      stats.className = "project-hero-stats";
      stats.innerHTML = `
        <div class="project-hero-stat">
          <div class="project-hero-stat-num">8</div>
          <div class="project-hero-stat-label">Complete Packages</div>
        </div>
        <div class="project-hero-stat">
          <div class="project-hero-stat-num">120+</div>
          <div class="project-hero-stat-label">Drawing Sheets</div>
        </div>
        <div class="project-hero-stat">
          <div class="project-hero-stat-num">3</div>
          <div class="project-hero-stat-label">Project RFIs</div>
        </div>`;
      heroInfo.appendChild(stats);
    }

    if (sectionBody) {
      const alreadyShell = sectionBody.querySelector(".project-body-shell");
      if (!alreadyShell) {
        const narrative = sectionBody.querySelector(".project-body-content, .project-detail-content");
        const hostContainer = sectionBody.querySelector(":scope > .container");
        if (narrative) {
          const shell = document.createElement("div");
          shell.className = "container project-body-shell";

          narrative.classList.add("project-narrative");
          narrative.classList.remove("container");

          if (hostContainer && hostContainer !== narrative && hostContainer.parentElement === sectionBody) {
            if (narrative.parentElement === hostContainer) {
              hostContainer.removeChild(narrative);
            }
            sectionBody.insertBefore(shell, hostContainer);
            shell.appendChild(narrative);
            hostContainer.remove();
          } else {
            if (narrative.parentElement === sectionBody) {
              sectionBody.insertBefore(shell, narrative);
            } else {
              sectionBody.appendChild(shell);
            }
            shell.appendChild(narrative);
          }

          const sidebar = document.createElement("aside");
          sidebar.className = "project-sidebar";

          const projectTitle = titleEl?.textContent?.trim() || "Project";
          const projectCategory = categoryEl?.textContent?.trim() || "Steel Detailing";
          const projectDate = dateEl?.textContent?.trim() || "2025";

          sidebar.innerHTML = `
            <div class="project-sidebar-widget">
              <div class="project-sidebar-title">Project Specs</div>
              <div class="project-spec-list">
                <div class="project-spec-row"><span class="project-spec-key">Category</span><span class="project-spec-val">${projectCategory}</span></div>
                <div class="project-spec-row"><span class="project-spec-key">Delivery Date</span><span class="project-spec-val">${projectDate}</span></div>
                <div class="project-spec-row"><span class="project-spec-key">Platform</span><span class="project-spec-val">Tekla + BIM</span></div>
                <div class="project-spec-row"><span class="project-spec-key">QA Flow</span><span class="project-spec-val">Multi-gate</span></div>
              </div>
            </div>
            <div class="project-sidebar-widget">
              <div class="project-sidebar-title">Project Outcomes</div>
              <div class="project-outcome-box"><div class="project-outcome-num">3</div><div class="project-outcome-label">Total RFIs</div></div>
              <div class="project-outcome-box"><div class="project-outcome-num">5</div><div class="project-outcome-label">Days to key milestone</div></div>
              <div class="project-outcome-box"><div class="project-outcome-num">0</div><div class="project-outcome-label">Inspection comments</div></div>
            </div>
            <div class="project-sidebar-widget">
              <div class="project-sidebar-title">Start Your Project</div>
              <p class="project-sidebar-copy">Need precise detailing support for ${projectTitle.toLowerCase()}? Let’s align scope, schedule, and fabrication requirements.</p>
              <a class="project-sidebar-cta" href="#contact">Request a Free Quote</a>
            </div>`;

          shell.appendChild(sidebar);
        }
      }
    }

    // Keep related works markup as authored per page (no runtime restructuring)
  };

  const setupMediaRibbon = () => {
    const ribbons = document.querySelectorAll(".project-media-ribbon");

    ribbons.forEach((ribbon) => {
      const carousel = ribbon.querySelector("[data-media-carousel]");
      const prevBtn = ribbon.querySelector("[data-media-prev]");
      const nextBtn = ribbon.querySelector("[data-media-next]");

      if (!carousel || !prevBtn || !nextBtn) return;

      const getScrollStep = () => {
        const firstCard = carousel.querySelector(".project-media-card");
        if (!firstCard) return 280;
        const gap = 12;
        return firstCard.getBoundingClientRect().width + gap;
      };

      const stepBack = () => {
        carousel.scrollBy({ left: -getScrollStep(), behavior: "smooth" });
      };

      const stepForward = () => {
        const step = getScrollStep();
        const atEnd = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 8;
        if (atEnd) {
          carousel.scrollTo({ left: 0, behavior: "smooth" });
          return;
        }
        carousel.scrollBy({ left: step, behavior: "smooth" });
      };

      prevBtn.addEventListener("click", stepBack);
      nextBtn.addEventListener("click", stepForward);

      let autoTimer = 0;
      const startAuto = () => {
        if (autoTimer) return;
        autoTimer = window.setInterval(stepForward, 3600);
      };

      const stopAuto = () => {
        if (!autoTimer) return;
        window.clearInterval(autoTimer);
        autoTimer = 0;
      };

      startAuto();

      ribbon.addEventListener("mouseenter", stopAuto);
      ribbon.addEventListener("mouseleave", startAuto);
      ribbon.addEventListener("focusin", stopAuto);
      ribbon.addEventListener("focusout", startAuto);

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopAuto();
        } else {
          startAuto();
        }
      });
    });
  };

  const setupMediaLightbox = () => {
    const ribbons = document.querySelectorAll(".project-media-ribbon");
    if (ribbons.length === 0) return;

    let lightbox = document.querySelector("[data-project-media-lightbox]");
    if (!lightbox) {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = `
        <section class="project-media-lightbox" hidden data-project-media-lightbox aria-modal="true" role="dialog" aria-label="Project media viewer">
          <div class="project-media-lightbox-backdrop" data-media-lightbox-backdrop></div>
          <div class="project-media-lightbox-panel">
            <div class="project-media-lightbox-top">
              <p class="project-media-lightbox-counter" data-media-lightbox-counter>1 / 1</p>
              <button class="project-media-lightbox-close" type="button" data-media-lightbox-close aria-label="Close media viewer">×</button>
            </div>
            <div class="project-media-lightbox-stage" data-media-lightbox-stage></div>
            <div class="project-media-lightbox-bottom">
              <p class="project-media-lightbox-caption" data-media-lightbox-caption>Project Media</p>
              <div class="project-media-lightbox-nav">
                <button class="project-media-lightbox-btn" type="button" data-media-lightbox-prev aria-label="Previous media">&#10094;</button>
                <button class="project-media-lightbox-btn" type="button" data-media-lightbox-next aria-label="Next media">&#10095;</button>
              </div>
            </div>
          </div>
        </section>`;
      lightbox = wrapper.firstElementChild;
      if (lightbox) {
        document.body.appendChild(lightbox);
      }
    }

    if (!lightbox) return;

    const stage = lightbox.querySelector("[data-media-lightbox-stage]");
    const caption = lightbox.querySelector("[data-media-lightbox-caption]");
    const counter = lightbox.querySelector("[data-media-lightbox-counter]");
    const closeBtn = lightbox.querySelector("[data-media-lightbox-close]");
    const backdrop = lightbox.querySelector("[data-media-lightbox-backdrop]");
    const prevBtn = lightbox.querySelector("[data-media-lightbox-prev]");
    const nextBtn = lightbox.querySelector("[data-media-lightbox-next]");

    if (!stage || !caption || !counter || !closeBtn || !backdrop || !prevBtn || !nextBtn) return;

    ribbons.forEach((ribbon) => {
      const cards = Array.from(ribbon.querySelectorAll(".project-media-card"));
      if (cards.length === 0) return;

      const mediaItems = cards.map((card) => {
        const image = card.querySelector("img");
        const video = card.querySelector("video");
        const source = video?.querySelector("source");
        const text = card.querySelector("figcaption")?.textContent?.trim() || "Project media";
        return {
          type: video ? "video" : "image",
          src: video ? source?.getAttribute("src") || "" : image?.getAttribute("src") || "",
          poster: video ? video.getAttribute("poster") || "" : "",
          alt: image?.getAttribute("alt") || text,
          caption: text,
        };
      });

      let index = 0;

      const render = () => {
        const item = mediaItems[index];
        if (!item) return;

        stage.innerHTML = "";

        if (item.type === "video") {
          const media = document.createElement("video");
          media.controls = true;
          media.autoplay = true;
          media.playsInline = true;
          if (item.poster) media.poster = item.poster;
          const mediaSource = document.createElement("source");
          mediaSource.src = item.src;
          mediaSource.type = "video/mp4";
          media.appendChild(mediaSource);
          stage.appendChild(media);
        } else {
          const media = document.createElement("img");
          media.src = item.src;
          media.alt = item.alt;
          media.loading = "eager";
          stage.appendChild(media);
        }

        caption.textContent = item.caption;
        counter.textContent = `${index + 1} / ${mediaItems.length}`;
      };

      const open = (atIndex) => {
        index = atIndex;
        render();
        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
      };

      const close = () => {
        lightbox.hidden = true;
        document.body.style.overflow = "";
        stage.innerHTML = "";
      };

      const prev = () => {
        index = (index - 1 + mediaItems.length) % mediaItems.length;
        render();
      };

      const next = () => {
        index = (index + 1) % mediaItems.length;
        render();
      };

      cards.forEach((card, cardIndex) => {
        let expandBtn = card.querySelector(".project-media-expand");
        if (!expandBtn) {
          expandBtn = document.createElement("button");
          expandBtn.className = "project-media-expand";
          expandBtn.type = "button";
          expandBtn.setAttribute("aria-label", "Expand media");
          expandBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 3 21 3 21 9"></polyline>
              <polyline points="9 21 3 21 3 15"></polyline>
              <line x1="21" y1="3" x2="14" y2="10"></line>
              <line x1="3" y1="21" x2="10" y2="14"></line>
            </svg>`;
          card.appendChild(expandBtn);
        }

        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");

        const handleOpen = () => open(cardIndex);

        card.addEventListener("click", handleOpen);
        card.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleOpen();
          }
        });

        expandBtn.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          handleOpen();
        });
      });

      closeBtn.addEventListener("click", close);
      backdrop.addEventListener("click", close);
      prevBtn.addEventListener("click", prev);
      nextBtn.addEventListener("click", next);

      document.addEventListener("keydown", (event) => {
        if (lightbox.hidden) return;
        if (event.key === "Escape") close();
        if (event.key === "ArrowLeft") prev();
        if (event.key === "ArrowRight") next();
      });
    });
  };

  const setup3DExperience = () => {
    const ensureOpenButton = () => {
      let trigger = document.querySelector("[data-open-3d-experience]");
      if (trigger) return trigger;

      const host = document.querySelector(".project-hero-info, .project-detail-info");
      if (!host) return null;

      trigger = document.createElement("button");
      trigger.className = "project-3d-open-btn";
      trigger.type = "button";
      trigger.setAttribute("data-open-3d-experience", "");
      trigger.textContent = "3D Experience";
      const stats = host.querySelector(".project-hero-stats");
      if (stats) {
        host.insertBefore(trigger, stats);
      } else {
        host.appendChild(trigger);
      }
      return trigger;
    };

    const ensureModal = () => {
      let modalEl = document.querySelector("[data-3d-modal]");
      if (modalEl) return modalEl;

      // Get project title and meta from hero
      const projectTitle = document.querySelector(".project-hero-title, .project-detail-title")?.textContent || "Project";
      const categoryEl = document.querySelector(".project-hero-category-value, .project-detail-category-value");
      const dateEl = document.querySelector(".project-hero-date-value, .project-detail-date-value");
      const projectMeta = [categoryEl?.textContent, dateEl?.textContent].filter(Boolean).join(" • ") || "";

      const wrapper = document.createElement("div");
      wrapper.innerHTML = `
        <div class="project-expanded-view" hidden data-3d-modal aria-modal="true" role="dialog">
          <div class="project-expanded-backdrop" data-3d-modal-backdrop></div>
          <div class="project-expanded-container">
            <button class="project-expanded-close" type="button" data-close-3d-modal aria-label="Close expanded view">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            <div class="project-expanded-header">
              <h2 class="project-expanded-title">${projectTitle}</h2>
              <p class="project-expanded-meta">${projectMeta}</p>
            </div>

            <div class="project-expanded-actions">
              <button class="project-action-btn active" type="button" data-action-tab="3d">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
                <span>3D Experience</span>
              </button>
            </div>

            <div class="project-expanded-content">
              <div class="project-tab-content active" data-tab-content="3d">
                <div class="project-3d-viewer">
                  <div class="project-3d-grid"></div>
                  <div class="project-3d-placeholder" data-3d-screen>
                    <div class="placeholder-icon">
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                        <line x1="12" y1="22.08" x2="12" y2="12"></line>
                      </svg>
                    </div>
                    <h3 class="placeholder-title">3D Viewer</h3>
                    <p class="placeholder-desc">Interactive Three.js experience</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>`;

      modalEl = wrapper.firstElementChild;
      if (modalEl) {
        document.body.appendChild(modalEl);
      }
      return modalEl;
    };

    const loadThree = () => {
      if (window.THREE) return Promise.resolve(window.THREE);

      return new Promise((resolve, reject) => {
        const existing = document.querySelector("script[data-threejs-runtime]");
        if (existing) {
          existing.addEventListener("load", () => resolve(window.THREE));
          existing.addEventListener("error", reject);
          return;
        }

        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
        script.defer = true;
        script.setAttribute("data-threejs-runtime", "true");
        script.onload = () => resolve(window.THREE);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    };

    const openBtn = ensureOpenButton();
    const modal = ensureModal();
    if (!openBtn || !modal) return;

    const closeBtn = modal.querySelector("[data-close-3d-modal]");
    const backdrop = modal.querySelector("[data-3d-modal-backdrop]");
    const screen = modal.querySelector("[data-3d-screen]");

    if (!screen) return;

    let renderer;
    let camera;
    let scene;
    let mesh;
    let animationId = 0;

    const ensureThreeScene = () => {
      if (!window.THREE || renderer) return;

      const { THREE } = window;

      // Use the .project-3d-viewer as the rendering container
      const viewer = modal.querySelector(".project-3d-viewer");
      if (!viewer) return;

      // Hide placeholder content once Three.js loads
      const placeholder = screen;
      if (placeholder) placeholder.style.display = "none";

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, viewer.clientWidth / viewer.clientHeight, 0.1, 1000);
      camera.position.set(0, 0.2, 3.5);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(viewer.clientWidth, viewer.clientHeight);
      renderer.domElement.style.position = "absolute";
      renderer.domElement.style.inset = "0";
      renderer.domElement.style.zIndex = "1";
      viewer.appendChild(renderer.domElement);

      const geometry = new THREE.IcosahedronGeometry(1.05, 1);
      const material = new THREE.MeshStandardMaterial({
        color: 0xf2b705,
        metalness: 0.35,
        roughness: 0.4,
        wireframe: true,
      });
      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const ambient = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambient);

      const keyLight = new THREE.PointLight(0xffffff, 1.1);
      keyLight.position.set(2.2, 1.6, 3.2);
      scene.add(keyLight);

      const fillLight = new THREE.PointLight(0x3b82f6, 0.8);
      fillLight.position.set(-2.8, -1.4, 2.4);
      scene.add(fillLight);

      const loop = () => {
        if (!mesh || !renderer || !camera || !scene) return;
        mesh.rotation.x += 0.004;
        mesh.rotation.y += 0.006;
        renderer.render(scene, camera);
        animationId = window.requestAnimationFrame(loop);
      };

      loop();
    };

    const resizeThreeScene = () => {
      if (!renderer || !camera) return;
      const viewer = modal.querySelector(".project-3d-viewer");
      if (!viewer) return;
      const width = viewer.clientWidth;
      const height = viewer.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const openModal = async () => {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      try {
        await loadThree();
      } catch {
        return;
      }
      ensureThreeScene();
      resizeThreeScene();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
    };

    openBtn.addEventListener("click", openModal);
    closeBtn?.addEventListener("click", closeModal);
    backdrop?.addEventListener("click", closeModal);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });

    window.addEventListener("resize", resizeThreeScene);

    // Avoid stale RAF when leaving page
    window.addEventListener("beforeunload", () => {
      if (animationId) window.cancelAnimationFrame(animationId);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setupReferenceLayout();
      setupMediaRibbon();
      setupMediaLightbox();
      setup3DExperience();
    });
  } else {
    setupReferenceLayout();
    setupMediaRibbon();
    setupMediaLightbox();
    setup3DExperience();
  }
})();
