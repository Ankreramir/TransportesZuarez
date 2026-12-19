const WHATSAPP_NUMBER = "56942298770";

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion && "IntersectionObserver" in window) {
    const revealGroups = [
      ".section-heading",
      ".service-card",
      ".fleet-slider",
      ".trust-grid > div",
      ".statement-inner",
      ".service-detail",
      ".safety-card",
      ".compliance-layout",
      ".contact-layout"
    ];
    const revealElements = document.querySelectorAll(revealGroups.join(", "));
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    document.body.classList.add("reveal-enabled");
    revealElements.forEach((element) => {
      element.classList.add("scroll-reveal");
      observer.observe(element);
    });

    document.querySelectorAll(".service-cards, .trust-grid, .safety-grid").forEach((group) => {
      group.querySelectorAll(".scroll-reveal").forEach((element, index) => {
        element.style.setProperty("--reveal-delay", `${Math.min(index, 3) * 90}ms`);
      });
    });
  }

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      menuToggle.setAttribute("aria-label", isExpanded ? "Abrir menú" : "Cerrar menú");
      navigation.classList.toggle("is-open", !isExpanded);
    });
  }

  const slider = document.querySelector("[data-slider]");
  if (slider) {
    const track = slider.querySelector(".slider-track");
    const slides = [...slider.querySelectorAll(".slider-slide")];
    const thumbs = [...slider.querySelectorAll("[data-slider-goto]")];
    const prevBtn = slider.querySelector("[data-slider-prev]");
    const nextBtn = slider.querySelector("[data-slider-next]");
    const counter = slider.querySelector("[data-slider-current]");
    let currentIndex = 0;

    const goToSlide = (nextIndex) => {
      const total = slides.length;
      currentIndex = ((nextIndex % total) + total) % total;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      slides.forEach((slide, index) => {
        slide.classList.toggle("is-active", index === currentIndex);
      });
      thumbs.forEach((thumb, index) => {
        const active = index === currentIndex;
        thumb.classList.toggle("is-active", active);
        thumb.setAttribute("aria-selected", String(active));
      });
      if (counter) {
        counter.textContent = String(currentIndex + 1).padStart(2, "0");
      }
    };

    prevBtn?.addEventListener("click", () => goToSlide(currentIndex - 1));
    nextBtn?.addEventListener("click", () => goToSlide(currentIndex + 1));
    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const target = Number(thumb.dataset.sliderGoto);
        if (!Number.isNaN(target)) goToSlide(target);
      });
    });

    slider.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToSlide(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goToSlide(currentIndex + 1);
      }
    });

    let touchStartX = 0;
    track.addEventListener("touchstart", (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    track.addEventListener("touchend", (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }, { passive: true });
  }

  const quoteForm = document.querySelector("#quote-form");
  if (quoteForm) {
    const fields = [...quoteForm.querySelectorAll("input, select, textarea")];
    const touchedFields = new Set();
    const getFieldError = (field) => quoteForm.querySelector(`#${field.name}-error`);

    const updateFieldValidation = (field) => {
      const error = getFieldError(field);
      if (!error) return field.checkValidity();

      let message = "";
      if (field.validity.valueMissing) {
        message = field.type === "checkbox"
          ? "Necesitamos tu autorización para continuar."
          : "Completa este campo para continuar.";
      } else if (field.validity.typeMismatch && field.type === "email") {
        message = "Escribe un correo válido, por ejemplo nombre@empresa.com.";
      } else if (field.validity.tooShort) {
        message = field.name === "message"
          ? "Cuéntanos un poco más (mínimo 10 caracteres)."
          : "Escribe al menos 2 caracteres.";
      } else if (field.name === "passengers" && (field.validity.rangeUnderflow || field.validity.stepMismatch)) {
        message = "Ingresa un número entero de personas mayor que cero.";
      } else if (!field.validity.valid) {
        message = "Revisa la información ingresada.";
      }

      field.setAttribute("aria-invalid", String(Boolean(message)));
      error.textContent = message;
      return !message;
    };

    fields.forEach((field) => {
      const validateIfTouched = () => {
        if (touchedFields.has(field)) updateFieldValidation(field);
      };
      field.addEventListener("blur", () => {
        touchedFields.add(field);
        updateFieldValidation(field);
      });
      field.addEventListener("input", validateIfTouched);
      field.addEventListener("change", validateIfTouched);
    });

    quoteForm.addEventListener("submit", (event) => {
      event.preventDefault();
      fields.forEach((field) => touchedFields.add(field));
      const invalidFields = fields.filter((field) => !updateFieldValidation(field));
      if (invalidFields.length) {
        invalidFields[0].focus();
        return;
      }

      const data = Object.fromEntries(new FormData(quoteForm));
      const name = data.name;
      const labels = [
        ["name", "Nombre"], ["company", "Empresa"], ["email", "Correo"], ["phone", "Teléfono"],
        ["service", "Servicio"], ["driver", "Conductor"], ["origin", "Origen"], ["destination", "Faena o destino"],
        ["passengers", "Cantidad de personas"], ["frequency", "Frecuencia"], ["start", "Fecha de inicio"],
        ["schedule", "Turnos y horarios"], ["message", "Detalle"]
      ];
      const lines = ["Hola, quiero cotizar un servicio con Transportes Zuárez.", ""];
      labels.forEach(([key, label]) => {
        const value = String(data[key] ?? "").trim();
        if (value) lines.push(`${label}: ${value}`);
      });
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;

      const result = document.querySelector("#quote-result");
      result.className = "form-result is-success quote-confirmation";
      result.textContent = "";
      const icon = document.createElement("span");
      icon.className = "confirmation-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "✓";
      const content = document.createElement("div");
      content.className = "confirmation-copy";
      const title = document.createElement("strong");
      title.textContent = `¡Gracias, ${name}!`;
      const message = document.createElement("span");
      message.textContent = "Abrimos WhatsApp con tu solicitud ya redactada. Presiona enviar allí para que llegue a Zuárez.";
      const note = document.createElement("small");
      note.append("¿No se abrió? ");
      const fallback = document.createElement("a");
      fallback.href = whatsappUrl;
      fallback.target = "_blank";
      fallback.rel = "noopener noreferrer";
      fallback.textContent = "Abrir WhatsApp";
      note.append(fallback);
      content.append(title, message, note);
      const restart = document.createElement("button");
      restart.className = "confirmation-restart";
      restart.type = "button";
      restart.textContent = "Enviar otra solicitud";
      restart.addEventListener("click", () => {
        quoteForm.reset();
        fields.forEach((field) => {
          touchedFields.delete(field);
          field.removeAttribute("aria-invalid");
          const error = getFieldError(field);
          if (error) error.textContent = "";
        });
        result.className = "form-result";
        result.textContent = "";
        quoteForm.querySelector("#name").focus();
      });
      result.append(icon, content, restart);
      window.open(whatsappUrl, "_blank", "noopener");
      quoteForm.reset();
    });
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const tabs = [...document.querySelectorAll(".fleet-tab")];
  const stage = document.querySelector(".ficha-stage");
  if (!tabs.length || !stage) return;

  const sweep = stage.querySelector(".ficha-sweep");
  const panels = tabs.map((tab) => document.getElementById(tab.dataset.ficha));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SWEEP_MS = 760;
  let current = Math.max(0, tabs.findIndex((tab) => tab.dataset.ficha === location.hash.slice(1)));
  let busy = false;

  const paint = (index) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
  };

  const select = (index, { instant = false } = {}) => {
    if (index === current || busy) return;
    const direction = index > current ? 1 : -1;
    const previous = current;
    current = index;
    history.replaceState(null, "", `#${tabs[index].dataset.ficha}`);

    const bar = document.querySelector(".flota-bar");
    const top = stage.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0) - 24;
    if (window.scrollY > top) window.scrollTo({ top, behavior: reducedMotion || instant ? "auto" : "smooth" });

    if (reducedMotion || instant || !sweep) {
      paint(index);
      return;
    }

    busy = true;
    tabs.forEach((tab, i) => {
      tab.classList.toggle("is-active", i === index);
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    sweep.style.setProperty("--from", direction > 0 ? "-115%" : "115%");
    sweep.style.setProperty("--to", direction > 0 ? "115%" : "-115%");
    sweep.classList.remove("is-running");
    void sweep.offsetWidth;
    sweep.classList.add("is-running");

    // a mitad del barrido (la ficha queda tapada) se cambia el contenido
    window.setTimeout(() => {
      panels[previous].hidden = true;
      panels[index].hidden = false;
    }, SWEEP_MS * 0.46);
    window.setTimeout(() => {
      sweep.classList.remove("is-running");
      busy = false;
    }, SWEEP_MS);
  };

  paint(current);
  tabs[current].scrollIntoView?.({ block: "nearest", inline: "center" });

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      select(index);
      tab.scrollIntoView?.({ behavior: "smooth", block: "nearest", inline: "center" });
    });
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      tabs[next].focus();
      select(next);
    });
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector("[data-hero-slider]");
  if (!hero) return;
  const track = hero.querySelector(".hero-track");
  const slides = [...hero.querySelectorAll(".hero-slide")];
  const dots = [...hero.querySelectorAll("[data-hero-goto]")];
  const counter = hero.querySelector("[data-hero-current]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INTERVAL = 6000;
  let index = 0;
  let timer = null;

  const go = (next) => {
    index = ((next % slides.length) + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    if (counter) counter.textContent = String(index + 1).padStart(2, "0");
  };
  const stop = () => { window.clearInterval(timer); timer = null; };
  const start = () => {
    if (reducedMotion || document.hidden) return;
    stop();
    timer = window.setInterval(() => go(index + 1), INTERVAL);
  };

  // se cargan todas las fotos al terminar la portada para que el cambio no parpadee
  window.addEventListener("load", () => {
    slides.forEach((slide) => { const img = slide.querySelector("img"); if (img) img.loading = "eager"; });
  });

  dots.forEach((dot) => dot.addEventListener("click", () => { go(Number(dot.dataset.heroGoto)); start(); }));
  hero.addEventListener("focusin", stop);
  hero.addEventListener("focusout", start);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  let touchStartX = 0;
  track.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", (event) => {
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40) { go(delta < 0 ? index + 1 : index - 1); start(); }
  }, { passive: true });

  go(0);
  start();
});

document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  if (!hero || !hero.querySelector(".hero-bg")) return;
  let ticking = false;
  const update = () => {
    const progress = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.5)));
    hero.style.setProperty("--bg-opacity", (1 - progress).toFixed(3));
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  update();
});
