/**
 * BREWORA Coffee — Interactive Frontend Controller
 * ------------------------------------------------
 * Handles navigation state, scroll animations, parallax, dynamic product
 * filtering via /api/products, wishlist persistence in localStorage,
 * interactive brewing guide, testimonial carousel, and Fetch API forms.
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------------
  // 1. Toast Notification Helper
  // ------------------------------------------------------------------------
  const toastContainer = document.getElementById("toast-container");

  function showToast(message, isError = false) {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast${isError ? " toast-error" : ""}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3800);
  }

  // ------------------------------------------------------------------------
  // 2. Sticky Navbar, Scroll Progress & Back-to-Top
  // ------------------------------------------------------------------------
  const header = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const backToTopBtn = document.getElementById("back-to-top");
  const parallaxElements = document.querySelectorAll("[data-parallax]");

  function handleScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    if (header) {
      header.classList.toggle("scrolled", scrollTop > 40);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollTop > 520);
    }

    if (!prefersReducedMotion && parallaxElements.length > 0) {
      parallaxElements.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || "0.1");
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const offset = (window.innerHeight / 2 - rect.top) * speed * 0.25;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      });
    }
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // ------------------------------------------------------------------------
  // 3. Mobile Hamburger Menu
  // ------------------------------------------------------------------------
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link, .mobile-shop-btn");

  function setMobileMenu(open) {
    if (!hamburgerBtn || !mobileMenu) return;
    hamburgerBtn.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
    mobileMenu.classList.toggle("open", open);
  }

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const isOpen = hamburgerBtn.getAttribute("aria-expanded") === "true";
      setMobileMenu(!isOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener("click", () => setMobileMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMobileMenu(false);
        closeProductModal();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 4. Active Nav Link Highlighting & Scroll Reveal Animations
  // ------------------------------------------------------------------------
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.section === id);
          });
        }
      });
    },
    { rootMargin: "-38% 0px -52% 0px" }
  );

  sections.forEach((sec) => navObserver.observe(sec));

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  function observeReveals(root = document) {
    root.querySelectorAll(".reveal-up, .reveal-image").forEach((el) => {
      revealObserver.observe(el);
    });
  }
  observeReveals();

  // Animated Counters
  const counterElements = document.querySelectorAll(".counter-number");
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count || "0", 10);
        const suffix = el.dataset.suffix || "";

        if (prefersReducedMotion) {
          el.textContent = `${target}${suffix}`;
          observer.unobserve(el);
          return;
        }

        const duration = 1300;
        const startTime = performance.now();

        function tick(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        }
        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counterElements.forEach((counter) => counterObserver.observe(counter));

  // ------------------------------------------------------------------------
  // 5. Wishlist (LocalStorage) & Product Quick-View Modal
  // ------------------------------------------------------------------------
  const WISHLIST_KEY = "brewora_wishlist";
  const wishlistCountEl = document.getElementById("wishlist-count");
  const wishlistPillBtn = document.getElementById("wishlist-pill");

  function getWishlist() {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveWishlist(ids) {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage quota errors
    }
  }

  function syncWishlistUI() {
    const saved = getWishlist();
    if (wishlistCountEl) {
      wishlistCountEl.textContent = String(saved.length);
    }
    document.querySelectorAll(".card-wishlist-btn").forEach((btn) => {
      const id = Number(btn.dataset.wishlistId);
      const isSaved = saved.includes(id);
      btn.classList.toggle("is-saved", isSaved);
      btn.setAttribute("aria-pressed", String(isSaved));
    });
  }

  function toggleWishlistItem(productId, productName = "Coffee") {
    const saved = getWishlist();
    const index = saved.indexOf(productId);
    if (index >= 0) {
      saved.splice(index, 1);
      showToast(`Removed ${productName} from your saved roasts.`);
    } else {
      saved.push(productId);
      showToast(`Saved ${productName} to your BREWORA wishlist.`);
    }
    saveWishlist(saved);
    syncWishlistUI();
  }

  if (wishlistPillBtn) {
    wishlistPillBtn.addEventListener("click", () => {
      const saved = getWishlist();
      if (saved.length === 0) {
        showToast("Tap the heart on any roast to save your favorites.");
      } else {
        showToast(`You have ${saved.length} saved coffee${saved.length > 1 ? "s" : ""} in your wishlist.`);
        document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  // Modal elements
  const modal = document.getElementById("product-modal");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalWishlistBtn = document.getElementById("modal-wishlist-btn");
  const modalBrewLink = document.getElementById("modal-brew-link");
  let activeModalProductId = null;

  function openProductModal(product) {
    if (!modal || !product) return;
    activeModalProductId = product.id;

    document.getElementById("modal-img").src = product.image_url;
    document.getElementById("modal-img").alt = product.name;
    document.getElementById("modal-category").textContent = product.category_label;
    document.getElementById("modal-title").textContent = product.name;
    document.getElementById("modal-price").textContent = `₹${product.price_inr} / ${product.weight_grams}g`;
    document.getElementById("modal-desc").textContent = product.description;
    document.getElementById("modal-origin").textContent = product.origin;
    document.getElementById("modal-roast").textContent = product.roast_level;
    document.getElementById("modal-notes").textContent = product.tasting_notes;

    const isSaved = getWishlist().includes(product.id);
    if (modalWishlistBtn) {
      modalWishlistBtn.textContent = isSaved ? "Saved in Wishlist" : "Save to Wishlist";
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn?.focus();
  }

  function closeProductModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    activeModalProductId = null;
  }

  modalCloseBtn?.addEventListener("click", closeProductModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeProductModal();
  });
  modalBrewLink?.addEventListener("click", closeProductModal);

  modalWishlistBtn?.addEventListener("click", () => {
    if (!activeModalProductId) return;
    const title = document.getElementById("modal-title")?.textContent || "Coffee";
    toggleWishlistItem(activeModalProductId, title);
    const isSaved = getWishlist().includes(activeModalProductId);
    modalWishlistBtn.textContent = isSaved ? "Saved in Wishlist" : "Save to Wishlist";
  });

  // ------------------------------------------------------------------------
  // 6. Coffee Collection Dynamic Filtering (/api/products + LocalStorage)
  // ------------------------------------------------------------------------
  const FILTER_KEY = "brewora_selected_category";
  const filterBtns = document.querySelectorAll(".filter-btn");
  const productsGrid = document.getElementById("products-grid");
  const collectionStatus = document.getElementById("collection-status");

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function createProductCardHTML(product, index) {
    const badgeHTML = product.badge
      ? `<span class="product-badge">${escapeHtml(product.badge)}</span>`
      : "";

    return `
      <article
        class="product-card reveal-up is-visible"
        style="--stagger: ${index * 0.05}s"
        data-category="${escapeHtml(product.category)}"
        data-product-id="${product.id}"
      >
        <div class="product-media">
          ${badgeHTML}
          <button
            type="button"
            class="card-wishlist-btn"
            data-wishlist-id="${product.id}"
            aria-label="Save ${escapeHtml(product.name)} to wishlist"
            aria-pressed="false"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.7-9.5-9.2C.9 7.6 3.3 4 7 4c2.1 0 3.9 1.1 5 2.8C13.1 5.1 14.9 4 17 4c3.7 0 6.1 3.6 4.5 7.3-2 4.5-9.5 9.2-9.5 9.2Z" />
            </svg>
          </button>
          <img
            src="${escapeHtml(product.image_url)}"
            alt="${escapeHtml(product.name)} — ${escapeHtml(product.category_label)}"
            loading="lazy"
            class="product-img"
          />
        </div>

        <div class="product-body">
          <div class="product-meta-row">
            <span class="product-type">${escapeHtml(product.category_label)}</span>
            <span class="product-roast">${escapeHtml(product.roast_level)}</span>
          </div>

          <h3 class="product-name">${escapeHtml(product.name)}</h3>
          <p class="product-desc">${escapeHtml(product.description)}</p>

          <div class="product-notes">
            <span class="notes-label">Notes:</span>
            <span>${escapeHtml(product.tasting_notes)}</span>
          </div>

          <div class="product-footer">
            <div class="product-price">
              <span class="price-currency">&#8377;${product.price_inr}</span>
              <span class="price-weight">/ ${product.weight_grams}g</span>
            </div>
            <button
              type="button"
              class="btn btn-outline-dark btn-sm explore-product-btn"
              data-product-id="${product.id}"
            >
              Explore Product
            </button>
          </div>
        </div>
      </article>
    `;
  }

  async function filterCollection(category, labelText = "All Coffee") {
    if (!productsGrid) return;

    filterBtns.forEach((btn) => {
      const isMatch = btn.dataset.category === category;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    try {
      localStorage.setItem(FILTER_KEY, category);
    } catch {
      // Ignore storage errors
    }

    if (collectionStatus) {
      collectionStatus.textContent = "Curating roasts...";
    }

    try {
      const response = await fetch(`/api/products?category=${encodeURIComponent(category)}`);
      if (!response.ok) throw new Error("Failed to fetch products.");
      const data = await response.json();
      const products = data.products || [];

      if (products.length === 0) {
        productsGrid.innerHTML = `<p class="body-paragraph">No roasts found in this category.</p>`;
      } else {
        productsGrid.innerHTML = products.map((p, idx) => createProductCardHTML(p, idx)).join("");
      }

      if (collectionStatus) {
        collectionStatus.textContent =
          category === "all"
            ? `Showing all ${products.length} signature roasts`
            : `Showing ${products.length} roast${products.length > 1 ? "s" : ""} in ${labelText}`;
      }

      syncWishlistUI();
    } catch (error) {
      if (collectionStatus) {
        collectionStatus.textContent = "Unable to refresh roasts right now.";
      }
      showToast(error.message || "Could not load coffee collection.", true);
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterCollection(btn.dataset.category, btn.textContent.trim());
    });
  });

  // Event delegation for product cards (wishlist + explore modal)
  productsGrid?.addEventListener("click", async (event) => {
    const wishBtn = event.target.closest(".card-wishlist-btn");
    if (wishBtn) {
      const id = Number(wishBtn.dataset.wishlistId);
      const card = wishBtn.closest(".product-card");
      const name = card?.querySelector(".product-name")?.textContent || "Coffee";
      toggleWishlistItem(id, name);
      return;
    }

    const exploreBtn = event.target.closest(".explore-product-btn");
    if (exploreBtn) {
      const id = Number(exploreBtn.dataset.productId);
      try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) throw new Error("Could not load product details.");
        const data = await res.json();
        openProductModal(data.product);
      } catch (err) {
        showToast(err.message || "Unable to open product details.", true);
      }
    }
  });

  // Restore saved category filter if user previously selected one
  try {
    const savedCategory = localStorage.getItem(FILTER_KEY);
    if (savedCategory && savedCategory !== "all") {
      const matchingBtn = Array.from(filterBtns).find((b) => b.dataset.category === savedCategory);
      if (matchingBtn) {
        filterCollection(savedCategory, matchingBtn.textContent.trim());
      }
    }
  } catch {
    // Ignore storage errors
  }
  syncWishlistUI();

  // ------------------------------------------------------------------------
  // 7. Interactive Brewing Guide (with LocalStorage)
  // ------------------------------------------------------------------------
  const BREW_METHOD_KEY = "brewora_brew_method";
  const BREW_METHODS = {
    "french-press": {
      name: "French Press",
      recommended: "Recommended: Dark Forest Blend",
      summary:
        "Classic immersion brewing that preserves natural coffee oils for a deeply comforting, velvety mouthfeel.",
      ratio: "1 : 15",
      time: "4 Minutes",
      temp: "93°C / 200°F",
      grind: "Coarse Sea Salt",
      steps: [
        "Pre-warm your French Press carafe with hot water, then discard.",
        "Add 20g of coarsely ground coffee and pour 300ml of 93°C water evenly over the grounds.",
        "Stir gently after 30 seconds, place the lid on top without plunging, and steep for 4 minutes.",
        "Press the plunger down slowly and steadily, then pour immediately to avoid over-extraction.",
      ],
    },
    espresso: {
      name: "Espresso",
      recommended: "Recommended: Midnight Espresso",
      summary:
        "High-pressure extraction producing concentrated sweetness, syrupy body, and thick tiger-striped crema.",
      ratio: "1 : 2",
      time: "27 – 30 Seconds",
      temp: "92°C / 198°F",
      grind: "Fine (Powder-like)",
      steps: [
        "Dose 18g of finely ground Midnight Espresso into a clean, dry 58mm portafilter basket.",
        "Distribute evenly and tamp with firm, level pressure (approx. 15 kg).",
        "Lock the portafilter in and start extraction immediately at 9 bars of pressure.",
        "Aim for 36g of liquid espresso in 28 seconds with a rich honey-like flow.",
      ],
    },
    "pour-over": {
      name: "Pour Over",
      recommended: "Recommended: Highland Arabica",
      summary:
        "Paper-filtered percolation that highlights sparkling clarity, floral aromatics, and clean sweetness.",
      ratio: "1 : 16",
      time: "2 Min 45 Sec",
      temp: "94°C / 201°F",
      grind: "Medium-Fine",
      steps: [
        "Rinse the paper filter with hot water to remove papery taste and pre-heat your server.",
        "Add 15g of medium-fine coffee and pour 35ml of water to bloom for 35 seconds.",
        "Pour remaining water up to 240ml in slow, concentric spirals, keeping the water level steady.",
        "Swirl the carafe gently once drawdown finishes at ~2:45 and serve.",
      ],
    },
    "cold-brew": {
      name: "Cold Brew",
      recommended: "Recommended: Golden Caramel Roast",
      summary:
        "Slow cold-water steeping yields a remarkably smooth, chocolatey concentrate with up to 60% lower acidity.",
      ratio: "1 : 8 (Concentrate)",
      time: "14 – 16 Hours",
      temp: "Cold / Filtered (4°C)",
      grind: "Extra Coarse",
      steps: [
        "Combine 80g of extra-coarse grounds with 640ml of cold filtered water in a glass pitcher.",
        "Stir thoroughly until every ground is saturated, then cover tightly.",
        "Steep in the refrigerator for 14 to 16 hours for balanced sweetness and body.",
        "Strain through a fine mesh and paper filter, then serve over ice with water or oat milk.",
      ],
    },
  };

  const brewTabs = document.querySelectorAll(".brew-tab");
  const brewStepsList = document.getElementById("brew-steps");

  function renderBrewMethod(methodKey) {
    const data = BREW_METHODS[methodKey] || BREW_METHODS["french-press"];

    brewTabs.forEach((tab) => {
      const active = tab.dataset.method === methodKey;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    document.getElementById("brew-recommended").textContent = data.recommended;
    document.getElementById("brew-name").textContent = data.name;
    document.getElementById("brew-summary").textContent = data.summary;
    document.getElementById("brew-ratio").textContent = data.ratio;
    document.getElementById("brew-time").textContent = data.time;
    document.getElementById("brew-temp").textContent = data.temp;
    document.getElementById("brew-grind").textContent = data.grind;

    if (brewStepsList) {
      brewStepsList.innerHTML = data.steps.map((step) => `<li><span>${escapeHtml(step)}</span></li>`).join("");
    }

    try {
      localStorage.setItem(BREW_METHOD_KEY, methodKey);
    } catch {
      // Ignore storage errors
    }
  }

  brewTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => renderBrewMethod(tab.dataset.method));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        const next = brewTabs[(index + 1) % brewTabs.length];
        next.focus();
        renderBrewMethod(next.dataset.method);
      } else if (event.key === "ArrowLeft") {
        const prev = brewTabs[(index - 1 + brewTabs.length) % brewTabs.length];
        prev.focus();
        renderBrewMethod(prev.dataset.method);
      }
    });
  });

  try {
    const savedMethod = localStorage.getItem(BREW_METHOD_KEY);
    renderBrewMethod(savedMethod && BREW_METHODS[savedMethod] ? savedMethod : "french-press");
  } catch {
    renderBrewMethod("french-press");
  }

  // ------------------------------------------------------------------------
  // 8. Testimonials Carousel
  // ------------------------------------------------------------------------
  const slides = document.querySelectorAll(".testimonial-slide");
  const dots = document.querySelectorAll(".slider-dot");
  const prevTestimonialBtn = document.getElementById("prev-testimonial");
  const nextTestimonialBtn = document.getElementById("next-testimonial");
  const sliderContainer = document.getElementById("testimonial-slider");

  let currentSlide = 0;
  let sliderTimer = null;

  function showSlide(index) {
    if (slides.length === 0) return;
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, idx) => {
      const active = idx === currentSlide;
      slide.classList.toggle("active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentSlide);
    });
  }

  function startSliderAutoPlay() {
    if (prefersReducedMotion || slides.length <= 1) return;
    stopSliderAutoPlay();
    sliderTimer = setInterval(() => showSlide(currentSlide + 1), 6000);
  }

  function stopSliderAutoPlay() {
    if (sliderTimer) {
      clearInterval(sliderTimer);
      sliderTimer = null;
    }
  }

  prevTestimonialBtn?.addEventListener("click", () => {
    showSlide(currentSlide - 1);
    startSliderAutoPlay();
  });

  nextTestimonialBtn?.addEventListener("click", () => {
    showSlide(currentSlide + 1);
    startSliderAutoPlay();
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      showSlide(Number(dot.dataset.slide || 0));
      startSliderAutoPlay();
    });
  });

  sliderContainer?.addEventListener("mouseenter", stopSliderAutoPlay);
  sliderContainer?.addEventListener("mouseleave", startSliderAutoPlay);
  startSliderAutoPlay();

  // ------------------------------------------------------------------------
  // 9. Newsletter Subscription Form (Fetch API -> /api/subscribe)
  // ------------------------------------------------------------------------
  const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const newsletterForm = document.getElementById("newsletter-form");
  const newsletterEmail = document.getElementById("newsletter-email");
  const newsletterBtn = document.getElementById("newsletter-submit");
  const newsletterFeedback = document.getElementById("newsletter-feedback");

  function setFeedback(el, message, isSuccess) {
    if (!el) return;
    el.textContent = message;
    el.className = `form-feedback ${isSuccess ? "is-success" : "is-error"}`;
  }

  newsletterForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = newsletterEmail.value.trim();

    if (!EMAIL_PATTERN.test(email)) {
      setFeedback(newsletterFeedback, "Please enter a valid email address.", false);
      newsletterEmail.focus();
      return;
    }

    newsletterBtn.classList.add("is-loading");
    newsletterBtn.disabled = true;

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      const isOk = response.ok && data.status === "success";
      setFeedback(newsletterFeedback, data.message, isOk);
      showToast(data.message, !isOk);

      if (isOk) {
        newsletterForm.reset();
      }
    } catch {
      const msg = "Network error. Please try again in a moment.";
      setFeedback(newsletterFeedback, msg, false);
      showToast(msg, true);
    } finally {
      newsletterBtn.classList.remove("is-loading");
      newsletterBtn.disabled = false;
    }
  });

  // ------------------------------------------------------------------------
  // 10. Contact Form (Fetch API -> /api/contact)
  // ------------------------------------------------------------------------
  const contactForm = document.getElementById("contact-form");
  const contactBtn = document.getElementById("contact-submit");
  const contactFeedback = document.getElementById("contact-feedback");

  contactForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const subject = document.getElementById("contact-subject").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (name.length < 2) {
      setFeedback(contactFeedback, "Please enter your full name (at least 2 characters).", false);
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setFeedback(contactFeedback, "Please enter a valid email address.", false);
      return;
    }
    if (subject.length < 3) {
      setFeedback(contactFeedback, "Please enter a brief subject.", false);
      return;
    }
    if (message.length < 10) {
      setFeedback(contactFeedback, "Please write a message of at least 10 characters.", false);
      return;
    }

    contactBtn.classList.add("is-loading");
    contactBtn.disabled = true;

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });

      const data = await response.json();
      const isOk = response.ok && data.status === "success";
      setFeedback(contactFeedback, data.message, isOk);
      showToast(data.message, !isOk);

      if (isOk) {
        contactForm.reset();
      }
    } catch {
      const msg = "Could not send your message. Please check your connection.";
      setFeedback(contactFeedback, msg, false);
      showToast(msg, true);
    } finally {
      contactBtn.classList.remove("is-loading");
      contactBtn.disabled = false;
    }
  });
});
