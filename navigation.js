const engagementMenu = document.querySelector(".engagement-menu");

if (engagementMenu) {
  document.addEventListener("click", event => {
    if (engagementMenu.open && (!engagementMenu.contains(event.target) || event.target.closest("a"))) {
      engagementMenu.open = false;
    }
  });

  document.addEventListener("focusin", event => {
    if (engagementMenu.open && !engagementMenu.contains(event.target)) engagementMenu.open = false;
  });

  engagementMenu.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !engagementMenu.open) return;
    engagementMenu.open = false;
    engagementMenu.querySelector("summary").focus();
  });
}
