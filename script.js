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

/* Static hosting has no server endpoint. This validated form prepares an
   addressed email for review and sending in the visitor's mail application. */
const contactForm = document.querySelector("[data-contact-form]");

if (contactForm) {
  const status = document.querySelector("[data-form-status]");

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const fields = new FormData(contactForm);
    const name = String(fields.get("name") || "").trim();
    const phone = String(fields.get("phone") || "").trim();
    const email = String(fields.get("email") || "").trim();
    const site = String(fields.get("site") || "").trim();
    const message = String(fields.get("message") || "").trim();
    const subject = "สอบถามบริการรักษาความปลอดภัย - " + name;
    const body = [
      "ชื่อผู้ติดต่อ: " + name,
      "เบอร์โทรศัพท์: " + phone,
      "อีเมล: " + (email || "-"),
      "ประเภทธุรกิจหรือพื้นที่: " + (site || "-"),
      "",
      "รายละเอียด:",
      message
    ].join("\n");

    if (status) {
      status.textContent = "เปิดโปรแกรมอีเมลแล้ว โปรดตรวจทานข้อความและกดส่งถึง ssskk08@hotmail.com";
    }
    window.location.href = "mailto:ssskk08@hotmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  });
}

/* Keep footer copyright years current. */
document.querySelectorAll("[data-current-year]").forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});
