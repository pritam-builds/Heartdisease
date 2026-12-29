document.body.classList.add("js-enabled");

const themeToggle = document.querySelector(".theme-toggle");
const themeLabel = themeToggle?.querySelector(".theme-label");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#site-nav");

if (themeToggle) {
  const currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const label = currentTheme === "dark" ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", `Switch to ${label.toLowerCase()}`);
  themeLabel.textContent = label;

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const nextLabel = nextTheme === "dark" ? "Light mode" : "Dark mode";
    document.documentElement.dataset.theme = nextTheme;
    themeToggle.setAttribute("aria-label", `Switch to ${nextLabel.toLowerCase()}`);
    themeLabel.textContent = nextLabel;
    try {
      localStorage.setItem("hearthealth-theme", nextTheme);
    } catch (error) {
      themeToggle.title = "Theme changed for this page only; browser storage is unavailable.";
    }
    document.dispatchEvent(new CustomEvent("hearthealth:themechange", { detail: { theme: nextTheme } }));
  });
}

if (navToggle && siteNav) {
  const closeMenu = () => {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
    navToggle.querySelector(".nav-toggle-label").textContent = "Menu";
    siteNav.classList.remove("is-open");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navToggle.querySelector(".nav-toggle-label").textContent = isOpen ? "Menu" : "Close";
    siteNav.classList.toggle("is-open", !isOpen);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
