const gallery = document.querySelector("[data-work-gallery]");

if (gallery) {
  const controls = gallery.querySelector(".work-gallery-controls");
  const arrows = gallery.querySelector(".work-gallery-arrows");
  const slideList = gallery.querySelector(".work-slides");
  const slides = [...slideList.children];
  const choices = [...controls.querySelectorAll("[data-project]")];
  const status = gallery.querySelector(".work-gallery-status");
  const quote = gallery.querySelector(".practice-quote");
  const quoteSlide = quote?.closest(".practice");
  const linkedProject = () => slides.findIndex(slide => "#" + slide.id === location.hash);
  let active = Math.max(0, linkedProject());
  let swipeStart;
  let quoteObserver;
  let quoteInView = false;

  function playQuotePulse() {
    if (!quoteObserver || !quoteInView || slides[active] !== quoteSlide) return;
    quote.classList.add("has-arrived");
    quoteObserver.disconnect();
    quoteObserver = undefined;
  }

  function show(index, announce = false) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const selected = position === active;
      slide.inert = !selected;
      slide.setAttribute("aria-hidden", String(!selected));
      choices[position].setAttribute("aria-pressed", String(selected));
    });
    if (announce) status.textContent = slides[active].querySelector("h3").textContent;
    playQuotePulse();
  }

  controls.hidden = false;
  arrows.hidden = false;
  gallery.setAttribute("aria-roledescription", "carousel");
  slideList.tabIndex = 0;
  slideList.setAttribute("role", "group");
  slideList.setAttribute("aria-label", "Projects. Use the left and right arrow keys to change projects.");
  slideList.classList.add("is-enhanced");
  show(active);
  requestAnimationFrame(() => requestAnimationFrame(() => slideList.classList.add("can-fade")));

  if (quote && "IntersectionObserver" in window) {
    quoteObserver = new IntersectionObserver(([entry]) => {
      quoteInView = entry.intersectionRatio >= .2;
      playQuotePulse();
    }, { threshold: .2 });
    quoteObserver.observe(quote);
  }

  choices.forEach((button, index) => {
    button.addEventListener("click", () => show(index, true));
  });

  arrows.querySelector("[data-work-previous]").addEventListener("click", () => show(active - 1, true));
  arrows.querySelector("[data-work-next]").addEventListener("click", () => show(active + 1, true));

  slideList.addEventListener("keydown", event => {
    if (event.target !== slideList || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    show(active + (event.key === "ArrowRight" ? 1 : -1), true);
  });
  slideList.addEventListener("pointerdown", event => {
    if (event.isPrimary && event.pointerType === "touch" && !event.target.closest("a")) {
      swipeStart = { x: event.clientX, y: event.clientY };
    }
  });
  slideList.addEventListener("pointerup", event => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      show(active + (dx < 0 ? 1 : -1), true);
    }
  });
  slideList.addEventListener("pointercancel", () => { swipeStart = undefined; });

  window.addEventListener("hashchange", () => {
    const index = linkedProject();
    if (index >= 0) {
      show(index, true);
      slides[index].scrollIntoView();
    }
  });
}
