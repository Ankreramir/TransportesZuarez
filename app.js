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

    document.querySelectorAll(".service-cards, .trust-grid").forEach((group) => {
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

      const name = new FormData(quoteForm).get("name");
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
      message.textContent = "El formulario se validó correctamente en esta demostración. Aún no se envió a Zuarez.";
      const note = document.createElement("small");
      note.textContent = "Para recibir respuesta, conecta el formulario a un servicio de atención.";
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
      quoteForm.reset();
    });
  }
});
