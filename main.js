const slides = [
  {
    src: "./assets/img/diseños/alma_de_nadia.webp",
    title: "Trabajos",
    meta: "Alma de Nadia - Tinta y color digital",
    sectionId: "obra-alma",
  },
  {
    src: "./assets/img/diseños/bodega.webp",
    title: "Galería",
    meta: "Bodega Ritual - Texturas y contraste",
    sectionId: "obra-bodega",
  },
  {
    src: "./assets/img/diseños/ave.webp",
    title: "Proyectos/Bocetos",
    meta: "Serie Gusanoarte - Estudio de forma y atmosfera",
    sectionId: "obra-ojala",
  },
];
const TRANSITION_MS = 500;
const AUTOPLAY_MS = 3500;

let currentIndex = 0;
let isAnimating = false;
let autoPlayTimer = null;
let progressRaf = null;
let cycleStartTime = 0;
let cycleDuration = AUTOPLAY_MS;
let remainingMs = AUTOPLAY_MS;
let progressValue = 0;
let progressStartValue = 0;
let progressFromRight = false;

const prevImg = document.getElementById("prevImg");
const currentImg = document.getElementById("currentImg");
const nextImg = document.getElementById("nextImg");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const carousel = document.querySelector(".carousel");
const carouselProgress = document.getElementById("carouselProgress");
const slideTitle = document.getElementById("slideTitle");
const slideMeta = document.getElementById("slideMeta");
const carouselDots = document.getElementById("carouselDots");
const proyectosSection = document.getElementById("proyectos");

const dotButtons = [];

function setProgress(value) {
  const clamped = Math.min(Math.max(value, 0), 1);
  carouselProgress.style.transform = `scaleX(${clamped})`;
}

function updateDots() {
  dotButtons.forEach((dot, index) => {
    dot.classList.toggle("is-active", index === currentIndex);
    dot.setAttribute("aria-current", index === currentIndex ? "true" : "false");
  });
}

function renderCaption() {
  const currentSlide = slides[currentIndex];
  slideTitle.textContent = currentSlide.title;
  slideMeta.textContent = currentSlide.meta;
}

function goToSlideSection(index) {
  const targetId = slides[index].sectionId;
  const target = document.getElementById(targetId);

  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function applyImageStates() {
  prevImg.style.filter = "blur(1px) brightness(0.74)";
  prevImg.style.border = "1px solid rgba(255, 255, 255, 0.24)";
  prevImg.style.boxShadow = "0 18px 36px rgba(0, 0, 0, 0.45)";

  currentImg.style.filter = "none";
  currentImg.style.border = "2px solid rgba(255, 243, 187, 0.58)";
  currentImg.style.boxShadow =
    "0 0 0 1px rgba(0, 0, 0, 0.4), 0 0 32px rgba(255, 243, 187, 0.32), 0 30px 50px rgba(0, 0, 0, 0.55)";

  nextImg.style.filter = "blur(1px) brightness(0.74)";
  nextImg.style.border = "1px solid rgba(255, 255, 255, 0.24)";
  nextImg.style.boxShadow = "0 18px 36px rgba(0, 0, 0, 0.45)";
}

function createDots() {
  slides.forEach((slide, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Ver ${slide.title}`);
    dot.addEventListener("click", () => {
      if (index === currentIndex || isAnimating) return;

      moveToIndex(index);

      restartAutoplay();
    });

    carouselDots.appendChild(dot);
    dotButtons.push(dot);
  });
}

function setProgressDirection(fromRight) {
  carouselProgress.style.transformOrigin = fromRight ? "right center" : "left center";
}

function stopProgressLoop() {
  if (progressRaf !== null) {
    window.cancelAnimationFrame(progressRaf);
    progressRaf = null;
  }
}

function clearAutoplayTimers() {
  if (autoPlayTimer !== null) {
    window.clearTimeout(autoPlayTimer);
    autoPlayTimer = null;
  }

  stopProgressLoop();
}

function startProgressLoop() {
  stopProgressLoop();

  const tick = (now) => {
    const elapsed = now - cycleStartTime;
    const cycleProgress = cycleDuration <= 0 ? 1 : Math.min(elapsed / cycleDuration, 1);
    const totalProgress = progressStartValue + cycleProgress * (1 - progressStartValue);

    setProgress(totalProgress);

    if (cycleProgress < 1) {
      progressRaf = window.requestAnimationFrame(tick);
    }
  };

  progressRaf = window.requestAnimationFrame(tick);
}

function getIndexes() {
  return {
    prev: (currentIndex - 1 + slides.length) % slides.length,
    next: (currentIndex + 1) % slides.length,
  };
}

function placeSlots() {
  prevImg.style.transform = "translateX(-60%) scale(0.7)";
  prevImg.style.opacity = "0.35";

  currentImg.style.transform = "translateX(0%) scale(1)";
  currentImg.style.opacity = "1";

  nextImg.style.transform = "translateX(60%) scale(0.7)";
  nextImg.style.opacity = "0.35";
}

function setTransitions(enabled) {
  const transitionValue = enabled
    ? "transform 0.5s cubic-bezier(0.77, 0, 0.18, 1), opacity 0.35s"
    : "none";

  prevImg.style.transition = transitionValue;
  currentImg.style.transition = transitionValue;
  nextImg.style.transition = transitionValue;
}

function renderInstant() {
  setTransitions(false);
  render();

  // Force reflow so the browser applies the instant position before re-enabling transitions.
  void currentImg.offsetHeight;

  setTransitions(true);
}

function render() {
  const { prev, next } = getIndexes();
  prevImg.src = slides[prev].src;
  prevImg.alt = slides[prev].title;
  currentImg.src = slides[currentIndex].src;
  currentImg.alt = slides[currentIndex].title;
  nextImg.src = slides[next].src;
  nextImg.alt = slides[next].title;
  placeSlots();
  applyImageStates();
  renderCaption();
  updateDots();
}

function moveNext() {
  if (isAnimating) return;
  isAnimating = true;

  prevImg.style.transform = "translateX(-120%) scale(0.6)";
  prevImg.style.opacity = "0";
  currentImg.style.transform = "translateX(-60%) scale(0.7)";
  currentImg.style.opacity = "0.35";
  nextImg.style.transform = "translateX(0%) scale(1)";
  nextImg.style.opacity = "1";

  window.setTimeout(() => {
    currentIndex = (currentIndex + 1) % slides.length;
    renderInstant();
    isAnimating = false;
  }, TRANSITION_MS);
}

function movePrev() {
  if (isAnimating) return;
  isAnimating = true;

  nextImg.style.transform = "translateX(120%) scale(0.6)";
  nextImg.style.opacity = "0";
  currentImg.style.transform = "translateX(60%) scale(0.7)";
  currentImg.style.opacity = "0.35";
  prevImg.style.transform = "translateX(0%) scale(1)";
  prevImg.style.opacity = "1";

  window.setTimeout(() => {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    renderInstant();
    isAnimating = false;
  }, TRANSITION_MS);
}

function moveToIndex(targetIndex, direction = null) {
  if (isAnimating || targetIndex === currentIndex) return;

  const forwardDistance = (targetIndex - currentIndex + slides.length) % slides.length;
  const backwardDistance = (currentIndex - targetIndex + slides.length) % slides.length;

  const shouldGoNext =
    direction === "next" || (direction === null && forwardDistance <= backwardDistance);

  if (shouldGoNext) {
    currentIndex = (targetIndex - 1 + slides.length) % slides.length;
    moveNext();
  } else {
    currentIndex = (targetIndex + 1) % slides.length;
    movePrev();
  }
}

function stopAutoplay() {
  if (autoPlayTimer !== null && cycleDuration > 0) {
    const elapsed = performance.now() - cycleStartTime;
    remainingMs = Math.max(0, cycleDuration - elapsed);
    const cycleProgress = Math.min(elapsed / cycleDuration, 1);
    progressValue = progressStartValue + cycleProgress * (1 - progressStartValue);
    setProgress(progressValue);
  }

  clearAutoplayTimers();
}

function startAutoplay(reset = true) {
  if (reset) {
    remainingMs = AUTOPLAY_MS;
    progressValue = 0;
    setProgressDirection(progressFromRight);
    setProgress(0);
  }

  clearAutoplayTimers();

  if (remainingMs <= 0) {
    remainingMs = AUTOPLAY_MS;
    progressValue = 0;
    setProgressDirection(progressFromRight);
    setProgress(0);
  }

  cycleStartTime = performance.now();
  cycleDuration = remainingMs;
  progressStartValue = progressValue;
  startProgressLoop();

  autoPlayTimer = window.setTimeout(() => {
    moveNext();
    progressFromRight = !progressFromRight;
    startAutoplay(true);
  }, remainingMs);
}

function restartAutoplay() {
  progressFromRight = !progressFromRight;
  startAutoplay(true);
}

function setupProyectosNavVisibility() {
  if (!proyectosSection) return;

  const setVisible = (visible) => {
    document.body.classList.toggle("in-proyectos", visible);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setVisible(entry.isIntersecting);
      },
      {
        root: null,
        threshold: 0.15,
      }
    );

    observer.observe(proyectosSection);
    return;
  }

  const onScroll = () => {
    const rect = proyectosSection.getBoundingClientRect();
    const visible = rect.top < window.innerHeight * 0.8 && rect.bottom > window.innerHeight * 0.2;
    setVisible(visible);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

createDots();
render();
nextBtn.addEventListener("click", () => {
  moveNext();
  restartAutoplay();
});

prevBtn.addEventListener("click", () => {
  movePrev();
  restartAutoplay();
});

prevImg.addEventListener("click", () => {
  const { prev } = getIndexes();
  goToSlideSection(prev);
});

currentImg.addEventListener("click", () => {
  goToSlideSection(currentIndex);
});

nextImg.addEventListener("click", () => {
  const { next } = getIndexes();
  goToSlideSection(next);
});

carousel.addEventListener("mouseenter", stopAutoplay);
carousel.addEventListener("mouseleave", () => {
  startAutoplay(false);
});

setupProyectosNavVisibility();
startAutoplay(true);

const galerias = document.querySelectorAll(".proyecto-inner");

galerias.forEach(proyecto => {

  const imagenPrincipal = proyecto.querySelector(".imagen-principal");
  const miniaturas = proyecto.querySelectorAll(".miniaturas img");

  miniaturas.forEach(img => {

    img.addEventListener("click", () => {

      imagenPrincipal.src = img.src;

    });

  });

});