document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.querySelector("#app-search");
  const filterButtons = document.querySelectorAll(".filter-button");
  const appCards = document.querySelectorAll(".app-card");
  const noResults = document.querySelector("#no-results");

  const modal = document.querySelector("#download-modal");
  const modalTitle = document.querySelector("#modal-title");
  const modalMessage = document.querySelector("#modal-message");
  const modalClose = document.querySelector(".modal-close");
  const modalDownloadLink = document.querySelector("#modal-download-link");
  const downloadStatus = document.querySelector("#download-status");
  const downloadButtons = document.querySelectorAll(".download-button");

  const mobileMenuButton = document.querySelector("#menu-btn");
  const mainNav = document.querySelector("#main-nav");
  const screenshotButtons = document.querySelectorAll(".screenshot-trigger");
  const lightbox = document.querySelector("#screenshot-lightbox");
  const lightboxImage = document.querySelector("#lightbox-image");
  const lightboxCounter = document.querySelector("#lightbox-counter");
  const lightboxClose = document.querySelector(".lightbox-close");
  const lightboxPrevious = document.querySelector(".lightbox-previous");
  const lightboxNext = document.querySelector(".lightbox-next");

  let activeFilter = "all";
  let downloadTimeoutId = null;
  let lastFocusedElement = null;
  let lastScreenshotTrigger = null;
  let activeScreenshotIndex = -1;

  function showScreenshot(index) {
    if (!(lightboxImage instanceof HTMLImageElement) || screenshotButtons.length === 0) return;

    activeScreenshotIndex = (index + screenshotButtons.length) % screenshotButtons.length;
    const image = screenshotButtons[activeScreenshotIndex].querySelector("img");
    if (!image) return;

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeScreenshotIndex + 1} of ${screenshotButtons.length}`;
    }
  }

  function filterApps() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    let visibleCount = 0;

    appCards.forEach(card => {
      const searchText = (card.dataset.search || card.textContent || "").toLowerCase();
      const year = card.dataset.year || "";
      const visible = (!query || searchText.includes(query)) &&
                      (activeFilter === "all" || year === activeFilter);

      card.hidden = !visible;
      if (visible) visibleCount++;
    });

    if (noResults) noResults.hidden = visibleCount !== 0;
  }

  function openModal(appName, downloadUrl) {
    if (!modal || !downloadUrl) return;

    lastFocusedElement = document.activeElement;

    if (modalTitle) modalTitle.textContent = `Preparing ${appName}`;
    if (modalMessage) modalMessage.textContent = "Your APK is ready. The browser will open the download shortly.";
    if (downloadStatus) downloadStatus.textContent = "Preparing…";

    if (modalDownloadLink) {
      modalDownloadLink.hidden = true;
      modalDownloadLink.href = downloadUrl;
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose?.focus();

    clearTimeout(downloadTimeoutId);

    downloadTimeoutId = window.setTimeout(() => {
      if (downloadStatus) downloadStatus.textContent = "Opening APK download…";
      if (modalMessage) modalMessage.textContent =
        "If the download does not start automatically, use the button below.";

      if (modalDownloadLink) {
        modalDownloadLink.hidden = false;
        modalDownloadLink.focus();
      }

      // GitHub Release assets are cross-origin. A normal browser link is
      // more reliable than the download attribute and avoids pretending
      // that JavaScript can report the actual APK download progress.
      window.open(downloadUrl, "_blank", "noopener,noreferrer");
    }, 900);
  }

  function closeModal() {
    if (!modal) return;
    clearTimeout(downloadTimeoutId);
    downloadTimeoutId = null;
    modal.hidden = true;
    document.body.style.overflow = "";
    lastFocusedElement?.focus?.();
  }

  searchInput?.addEventListener("input", filterApps);

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      activeFilter = button.dataset.filter || "all";
      filterApps();
    });
  });

  downloadButtons.forEach(button => {
    button.addEventListener("click", event => {
      if (button.disabled) return;

      const card = event.currentTarget.closest(".app-card");
      const appName =
        button.dataset.name ||
        card?.querySelector("h3")?.textContent?.trim() ||
        "ZINICH LM";

      const downloadUrl = button.dataset.download || "";
      if (!downloadUrl) return;

      openModal(appName, downloadUrl);
    });
  });

  modalClose?.addEventListener("click", closeModal);

  modal?.addEventListener("click", event => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal && !modal.hidden) closeModal();
    if (event.key === "Escape" && lightbox instanceof HTMLDialogElement && lightbox.open) {
      lightbox.close();
    }
    if (lightbox instanceof HTMLDialogElement && lightbox.open) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showScreenshot(activeScreenshotIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showScreenshot(activeScreenshotIndex + 1);
      }
    }
  });

  mobileMenuButton?.addEventListener("click", () => {
    if (!mainNav) return;
    const isOpen = mainNav.classList.toggle("mobile-open");
    mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
    mobileMenuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  mainNav?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("mobile-open");
      mobileMenuButton?.setAttribute("aria-expanded", "false");
      mobileMenuButton?.setAttribute("aria-label", "Open menu");
    });
  });

  screenshotButtons.forEach(button => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      if (!image || !(lightbox instanceof HTMLDialogElement) ||
          !(lightboxImage instanceof HTMLImageElement)) return;

      lastScreenshotTrigger = button;
      activeScreenshotIndex = Array.from(screenshotButtons).indexOf(button);
      showScreenshot(activeScreenshotIndex);
      lightbox.showModal();
      lightboxClose?.focus();
    });
  });

  lightboxPrevious?.addEventListener("click", () => {
    showScreenshot(activeScreenshotIndex - 1);
  });

  lightboxNext?.addEventListener("click", () => {
    showScreenshot(activeScreenshotIndex + 1);
  });

  lightboxClose?.addEventListener("click", () => {
    if (lightbox instanceof HTMLDialogElement) lightbox.close();
  });

  lightbox?.addEventListener("click", event => {
    if (event.target === lightbox && lightbox instanceof HTMLDialogElement) {
      lightbox.close();
    }
  });

  lightbox?.addEventListener("close", () => {
    lastScreenshotTrigger?.focus();
    lastScreenshotTrigger = null;
  });

  const revealItems = document.querySelectorAll(
    ".hero-text, .app-card, .feature, .screenshot-card, .step, .faq-item, .notice-content, .footer-column"
  );

  revealItems.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  filterApps();
});
