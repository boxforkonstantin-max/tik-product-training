(() => {
  const viewportSizes = {
    desktop: { width: 1280, height: 800 },
    mobile: { width: 390, height: 844 },
  };

  const cards = Array.from(document.querySelectorAll("[data-screen]"));
  const sections = Array.from(document.querySelectorAll("[data-group]"));
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const viewportButtons = Array.from(document.querySelectorAll("[data-viewport]"));
  const status = document.getElementById("screenStatus");
  let activeViewport = "desktop";

  const loadFrame = (iframe) => {
    if (iframe.dataset.loaded === "true") return;
    const card = iframe.closest("[data-screen]");
    iframe.addEventListener("load", () => card.classList.add("is-loaded"));
    iframe.src = iframe.dataset.src;
    iframe.dataset.loaded = "true";
  };

  const resizeCard = (card) => {
    const shell = card.querySelector("[data-viewport-shell]");
    const iframe = card.querySelector("iframe");
    const sizeLabel = card.querySelector(".screen__size");
    const dimensions = viewportSizes[activeViewport];
    const availableWidth = shell.clientWidth;
    const scale = Math.min(availableWidth / dimensions.width, 1);
    const renderedWidth = Math.round(dimensions.width * scale);

    iframe.style.width = dimensions.width + "px";
    iframe.style.height = dimensions.height + "px";
    iframe.style.left = Math.max(0, Math.round((availableWidth - renderedWidth) / 2)) + "px";
    iframe.style.transform = "scale(" + scale + ")";
    shell.style.height = Math.ceil(dimensions.height * scale) + "px";
    sizeLabel.textContent = dimensions.width + " × " + dimensions.height;
  };

  const resizeAll = () => cards.forEach(resizeCard);

  const frameObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          loadFrame(entry.target.querySelector("iframe"));
          frameObserver.unobserve(entry.target);
        });
      }, { rootMargin: "500px 0px" })
    : null;

  cards.forEach((card) => {
    resizeCard(card);
    if (frameObserver) {
      frameObserver.observe(card);
    } else {
      loadFrame(card.querySelector("iframe"));
    }

    card.querySelector(".screen__reset").addEventListener("click", () => {
      const iframe = card.querySelector("iframe");
      card.classList.remove("is-loaded");
      iframe.src = iframe.dataset.src;
    });
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      sections.forEach((section) => {
        section.hidden = filter !== "all" && section.dataset.group !== filter;
      });

      const visibleCards = cards.filter((card) => !card.closest("[data-group]").hidden);
      status.textContent = "Показаны " + visibleCards.length + " " + (visibleCards.length === 1 ? "экран" : visibleCards.length < 5 ? "экрана" : "экранов");
      visibleCards.forEach((card) => {
        resizeCard(card);
        if (!frameObserver) loadFrame(card.querySelector("iframe"));
      });
    });
  });

  viewportButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeViewport = button.dataset.viewport;
      viewportButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      resizeAll();
    });
  });

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => resizeCard(entry.target.closest("[data-screen]")));
    });
    cards.forEach((card) => resizeObserver.observe(card.querySelector("[data-viewport-shell]")));
  } else {
    window.addEventListener("resize", resizeAll);
  }
})();
