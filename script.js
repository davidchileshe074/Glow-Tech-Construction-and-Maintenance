document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const loader = document.querySelector(".site-loader");
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress span");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector(".main-nav");
  const backToTop = document.querySelector("[data-back-to-top]");

  requestAnimationFrame(() => body.classList.add("is-ready"));

  const finishLoader = () => {
    if (loader) {
      loader.classList.add("is-hidden");
    }
  };

  if (document.readyState === "complete") {
    finishLoader();
  } else {
    window.addEventListener("load", finishLoader, { once: true });
  }

  const setScrollState = () => {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }

    if (progress) {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const percent = total > 0 ? (window.scrollY / total) * 100 : 0;
      progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    }

    if (backToTop) {
      backToTop.classList.toggle("is-visible", window.scrollY > 380);
    }
  };

  window.addEventListener("scroll", setScrollState, { passive: true });
  setScrollState();

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.querySelectorAll(".reveal").forEach((element) => {
    if (!("IntersectionObserver" in window)) {
      element.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            instance.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px" }
    );

    observer.observe(element);
  });

  document.querySelectorAll("[data-particles]").forEach((holder) => {
    const count = Number(holder.dataset.particles || 18);
    for (let index = 0; index < count; index += 1) {
      const dot = document.createElement("span");
      dot.className = "particle";
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.top = `${Math.random() * 100}%`;
      dot.style.width = `${4 + Math.random() * 8}px`;
      dot.style.height = dot.style.width;
      dot.style.animationDelay = `${-Math.random() * 14}s`;
      dot.style.animationDuration = `${10 + Math.random() * 10}s`;
      dot.style.opacity = `${0.08 + Math.random() * 0.25}`;
      holder.appendChild(dot);
    }
  });

  const animateCounter = (element) => {
    const value = Number(element.dataset.count || 0);
    const suffix = element.dataset.suffix || "";
    const duration = 1400;
    const startTime = performance.now();

    const frame = (now) => {
      const progressAmount = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progressAmount, 3);
      element.textContent = `${Math.floor(value * eased)}${suffix}`;

      if (progressAmount < 1) {
        requestAnimationFrame(frame);
      }
    };

    requestAnimationFrame(frame);
  };

  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            instance.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.55 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  document.querySelectorAll("[data-filter-bar]").forEach((bar) => {
    const cards = Array.from(document.querySelectorAll("[data-project-item]"));
    if (!cards.length) return;

    bar.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;

      const filter = button.dataset.filter;
      bar.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");

      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  document.querySelectorAll("[data-testimonials-track]").forEach((track) => {
    const cards = Array.from(track.querySelectorAll(".testimonial-card"));
    if (!cards.length) return;

    let intervalId;

    const scrollNext = () => {
      const card = cards[0];
      const cardWidth = card.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).gap || "0") || 0;
      const nextLeft = track.scrollLeft + cardWidth + gap;
      const limit = track.scrollWidth - track.clientWidth - 8;

      if (nextLeft >= limit) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: cardWidth + gap, behavior: "smooth" });
      }
    };

    const start = () => {
      intervalId = window.setInterval(scrollNext, 4500);
    };

    const stop = () => {
      window.clearInterval(intervalId);
    };

    start();

    track.addEventListener("mouseenter", stop);
    track.addEventListener("mouseleave", start);
    track.addEventListener("touchstart", stop, { passive: true });
    track.addEventListener("touchend", start, { passive: true });
  });

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.querySelectorAll("form[data-contact-form]").forEach((form) => {
    const status = form.querySelector("[data-form-status]");
    const targetEmail = form.dataset.email || "glowtechconstruction22@gmail.com";

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = form.elements.name?.value.trim();
      const email = form.elements.email?.value.trim();
      const phone = form.elements.phone?.value.trim();
      const service = form.elements.service?.value.trim();
      const message = form.elements.message?.value.trim();

      if (!name || !email || !phone || !service || !message) {
        if (status) {
          status.textContent = "Please complete every field before sending.";
          status.style.color = "#b42318";
        }
        return;
      }

      const bodyLines = [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Service: ${service}`,
        "",
        message
      ];

      const subject = encodeURIComponent(`GlowTech inquiry from ${name}`);
      const bodyText = encodeURIComponent(bodyLines.join("\n"));
      window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${bodyText}`;

      if (status) {
        status.textContent = "Opening your email app so you can send the enquiry.";
        status.style.color = "#165a2c";
      }
    });
  });

  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === body.dataset.page) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });
});
