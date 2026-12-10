const lilyTemplate = document.querySelector(".footer-bloom");
if (lilyTemplate && "IntersectionObserver" in window) {
  const ambientMotion = matchMedia("(prefers-reduced-motion: no-preference)");
  const hoverPointer = matchMedia("(any-hover: hover)");
  const desktopPointer = matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)");
  const visits = [...document.querySelectorAll("[data-lily-scene]")].map((section, index) => {
    const isFooter = section.dataset.lilyScene === "footer";
    const visit = document.createElement(isFooter ? "button" : "div");
    visit.className = "lily-visit";
    if (isFooter) {
      visit.type = "button";
      visit.disabled = true;
      visit.setAttribute("aria-label", "Play the lily bloom");
    } else {
      visit.setAttribute("aria-hidden", "true");
    }

    const art = lilyTemplate.cloneNode(true);
    art.setAttribute("class", "lily-visit-art");
    for (const definition of art.querySelectorAll("[id]")) {
      const oldId = definition.id;
      definition.id = `${oldId}-visit-${index}`;
      for (const shape of art.querySelectorAll(`[fill="url(#${oldId})"]`)) {
        shape.setAttribute("fill", `url(#${definition.id})`);
      }
    }
    visit.append(art);
    section.append(visit);
    visit.addEventListener("transitionend", event => {
      // Let the lily keep gliding until it has faded from view.
      if (event.target === visit && event.propertyName === "opacity" && !visit.classList.contains("is-visible")) {
        visit.classList.remove("is-drifting");
      }
    });
    return visit;
  });

  let activeVisit;
  let pointer;
  let tapVisit;
  let tapTimer;
  let hoverFrame;
  let hoverReleaseAt = 0;
  const footerVisit = visits.find(visit => visit.matches("button"));

  function isOverLily(visit, point) {
    if (!point) return false;
    const bounds = visit.getBoundingClientRect();
    if (point.x < bounds.left || point.x > bounds.right || point.y < bounds.top || point.y > bounds.bottom) return false;
    // Use the painted shapes in screen coordinates, including the current tilt.
    const shapes = visit.querySelectorAll(".petal-silhouette, .lily-leaf, .lily-stem, .bloom-spark");
    return [...shapes].some(shape => {
      const matrix = shape.getScreenCTM();
      if (!matrix) return false;
      const local = point.matrixTransform(matrix.inverse());
      return shape.matches(".lily-stem") ? shape.isPointInStroke(local) : shape.isPointInFill(local);
    });
  }

  function queueHover() {
    if (hoverFrame) return;
    hoverFrame = requestAnimationFrame(time => {
      hoverFrame = 0;
      if (!activeVisit || tapVisit === activeVisit) return;
      if (isOverLily(activeVisit, pointer)) {
        // Let a passing bloom finish opening after it leaves the pointer.
        hoverReleaseAt = time + 1450;
        activeVisit.classList.add("lily-in-color");
      } else if (time >= hoverReleaseAt) {
        activeVisit.classList.remove("lily-in-color");
      }
      // A drifting lily can pass under a stationary pointer.
      if (pointer || time < hoverReleaseAt) queueHover();
    });
  }

  function setActive(next) {
    if (next === activeVisit) return;
    if (activeVisit === footerVisit) footerVisit.disabled = true;
    activeVisit?.classList.remove("is-visible", "lily-in-color");
    clearTimeout(tapTimer);
    tapVisit = undefined;
    hoverReleaseAt = 0;
    activeVisit = next;
    if (activeVisit === footerVisit) footerVisit.disabled = false;
    activeVisit?.classList.add("is-drifting", "is-visible");
    queueHover();
  }

  const eligible = new Set();
  function pickVisit() {
    if (!ambientMotion.matches) return setActive(undefined);
    const candidates = [...eligible].filter(visit => getComputedStyle(visit).display !== "none");
    const mast = candidates.find(visit => visit.parentElement.dataset.lilyScene === "mast");
    if (scrollY < 80 && mast) return setActive(mast);

    let next;
    let shortest = Infinity;
    for (const visit of candidates) {
      const box = visit.getBoundingClientRect();
      const distance = Math.abs(box.top + box.height / 2 - innerHeight / 2);
      if (distance < shortest) {
        next = visit;
        shortest = distance;
      }
    }
    setActive(next);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= .55) eligible.add(entry.target);
      // Keep a drift going if a turn briefly clips the viewport edge.
      else if (entry.intersectionRatio <= .25) eligible.delete(entry.target);
    }
    pickVisit();
  }, { threshold: [.25, .55] });
  visits.forEach(visit => observer.observe(visit));

  function syncDrift() {
    document.body.classList.toggle("lily-motion-mode", ambientMotion.matches);
    document.body.classList.toggle("lily-desktop", ambientMotion.matches && desktopPointer.matches);
    pickVisit();
  }
  ambientMotion.addEventListener("change", syncDrift);
  desktopPointer.addEventListener("change", syncDrift);
  syncDrift();

  footerVisit.addEventListener("click", event => {
    if (activeVisit !== footerVisit) return;
    const touchOrPen = event.pointerType === "touch" || event.pointerType === "pen"
      || (!event.pointerType && !hoverPointer.matches);
    if (event.detail !== 0 && !touchOrPen) return;
    clearTimeout(tapTimer);
    tapVisit = footerVisit;
    footerVisit.classList.add("lily-in-color");
    tapTimer = setTimeout(() => {
      tapVisit = undefined;
      queueHover();
    }, 3250);
  });

  function clearPointer() {
    pointer = undefined;
    queueHover();
  }
  addEventListener("pointermove", event => {
    pointer = event.pointerType === "mouse" && !event.buttons
      ? new DOMPoint(event.clientX, event.clientY)
      : undefined;
    queueHover();
  }, { passive: true });
  addEventListener("pointerout", event => {
    if (!event.relatedTarget) clearPointer();
  }, { passive: true });
  addEventListener("blur", clearPointer);
  addEventListener("scroll", () => {
    pickVisit();
    queueHover();
  }, { passive: true });
}
