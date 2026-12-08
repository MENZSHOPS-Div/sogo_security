/* Shared progressive enhancement for the four site pages.
   The HTML remains navigable even when this file is unavailable. */
document.documentElement.classList.add("js-enabled");

const menuButton = document.querySelector(".menu-toggle");
const siteNavigation = document.querySelector(".site-nav");

if (menuButton && siteNavigation) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "เปิดเมนู");
    siteNavigation.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    menuButton.setAttribute("aria-label", isExpanded ? "เปิดเมนู" : "ปิดเมนู");
    siteNavigation.classList.toggle("is-open", !isExpanded);
  });

  siteNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!siteNavigation.contains(event.target) && !menuButton.contains(event.target)) {
      closeMenu();
    }
  });
}

/* Hide future image paths cleanly when the owner has not added those assets.
   The adjacent brand text becomes a visible fallback for a missing logo. */
document.querySelectorAll("img").forEach((image) => {
  image.addEventListener("error", () => {
    image.hidden = true;
    if (image.classList.contains("brand-logo")) {
      const fallback = image.nextElementSibling;
      if (fallback && fallback.classList.contains("brand-fallback")) fallback.hidden = false;
    }
  }, { once: true });
});

/* Fade content into view. Users who prefer reduced motion see it immediately. */
const revealItems = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
}

/* Show the return-to-top control after the visitor has scrolled down. */
const backToTop = document.querySelector(".back-to-top");

if (backToTop) {
  const updateBackToTop = () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 480);
  };
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
}

/* The form posts directly to the Apps Script web app. A normal HTML POST
   avoids browser CORS restrictions and lets the endpoint return a real result
   page after MailApp has accepted the message. */
const contactForm = document.querySelector("[data-contact-form]");

if (contactForm) {
  const status = document.querySelector("[data-form-status]");
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const formEndpoint = contactForm.getAttribute("action") || "";

  contactForm.addEventListener("submit", (event) => {
    if (!contactForm.reportValidity()) {
      event.preventDefault();
      return;
    }

    if (formEndpoint.includes("https://script.google.com/macros/s/AKfycbyCVt5aJGvShE592HxAgv74PAZ4UoqC8qn05EOv4PrdZsS1oWQ7FEz53EfS001IsF8e/exec")) {
      event.preventDefault();
      if (status) status.textContent = "ยังเชื่อมต่อปลายทางส่งอีเมลไม่เสร็จ กรุณาตั้งค่า URL ของ Apps Script Web App ก่อน";
      return;
    }

    if (submitButton) submitButton.disabled = true;
    if (status) status.textContent = "กำลังส่งข้อความไปยังบริษัท…";
  });
}

/* Keep footer copyright years current. */
document.querySelectorAll("[data-current-year]").forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});
