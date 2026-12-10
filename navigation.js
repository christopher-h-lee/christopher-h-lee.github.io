const mast = document.querySelector(".mast");
const primaryNav = mast.querySelector("nav");
const mastIdentity = mast.querySelector(".mast-identity");
const menuToggle = primaryNav.querySelector(".mast-menu-toggle");
const menuLinks = primaryNav.querySelector(".mast-menu-links");
const engagementMenu = primaryNav.querySelector(".engagement-menu");
const engagementSummary = engagementMenu.querySelector("summary");
const compactNav = matchMedia("(max-width: 640px)");

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  if (!open) engagementMenu.open = false;
}

function syncNavigation() {
  const focused = document.activeElement;
  setMenuOpen(false);
  if (compactNav.matches) {
    menuToggle.hidden = false;
    mast.append(primaryNav);
    if (menuLinks.contains(focused)) menuToggle.focus();
  } else {
    menuToggle.hidden = true;
    mast.insertBefore(primaryNav, mastIdentity);
    if (focused === menuToggle) menuLinks.querySelector("a").focus();
    else if (menuLinks.contains(focused)) focused.focus();
  }
}

syncNavigation();
compactNav.addEventListener("change", syncNavigation);
menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("click", event => {
  const followedLink = Boolean(event.target.closest("a"));
  if (engagementMenu.open && (!engagementMenu.contains(event.target) || followedLink)) {
    engagementMenu.open = false;
  }
  if (compactNav.matches && (!primaryNav.contains(event.target) || followedLink)) setMenuOpen(false);
});

document.addEventListener("focusin", event => {
  if (engagementMenu.open && !engagementMenu.contains(event.target)) engagementMenu.open = false;
  if (compactNav.matches && !primaryNav.contains(event.target)) setMenuOpen(false);
});

primaryNav.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (engagementMenu.open && engagementMenu.contains(event.target)) {
    engagementMenu.open = false;
    engagementSummary.focus();
  } else if (compactNav.matches && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  } else {
    return;
  }
  event.preventDefault();
});

// Let decoration brighten briefly when a site section comes into view.
if ("IntersectionObserver" in window) {
  const backgroundMotion = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle("has-arrived", entry.intersectionRatio >= .16);
    }
  }, { threshold: .16 });
  document.querySelectorAll("[data-background-motion]").forEach(surface => backgroundMotion.observe(surface));
}
