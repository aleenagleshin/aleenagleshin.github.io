(function () {
  "use strict";

  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const navList = document.getElementById("navList");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function onScroll() {
    if (window.scrollY > 24) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    navList.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  navToggle.addEventListener("click", function () {
    const open = navList.classList.toggle("open");
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  navLinks.forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", function (e) {
    if (navList.classList.contains("open") && !navList.contains(e.target) && !navToggle.contains(e.target)) {
      closeMenu();
    }
  });

  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach(function (el) {
    revealObserver.observe(el);
  });

  const proficiency = document.querySelector(".proficiency");
  if (proficiency) {
    const barObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            proficiency.classList.add("in-view");
            barObserver.unobserve(proficiency);
          }
        });
      },
      { threshold: 0.3 }
    );
    barObserver.observe(proficiency);
  }

  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const linkById = {};
  navLinks.forEach(function (link) {
    const id = link.getAttribute("href");
    if (id && id.startsWith("#")) linkById[id.slice(1)] = link;
  });

  const navObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        const link = linkById[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove("active"); });
          if (!link.classList.contains("nav-cta")) link.classList.add("active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach(function (s) { navObserver.observe(s); });

  const typeEl = document.getElementById("typewriter");
  const roles = [
    ".NET Developer",
    "ASP.NET Core Engineer",
    "API & SQL Specialist",
    "Gen AI Explorer"
  ];
  if (typeEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const current = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        typeEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 1600);
          return;
        }
      } else {
        charIndex--;
        typeEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }
      setTimeout(tick, deleting ? 45 : 85);
    }
    tick();
  } else if (typeEl) {
    typeEl.textContent = roles[0];
  }

  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseFloat(el.dataset.count);
          const decimals = parseInt(el.dataset.decimals || "0", 10);
          const suffix = el.dataset.suffix || "";
          const duration = 1400;
          const start = performance.now();

          function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = target * eased;
            el.textContent = value.toFixed(decimals) + suffix;
            if (progress < 1) requestAnimationFrame(step);
            else el.textContent = target.toFixed(decimals) + suffix;
          }
          requestAnimationFrame(step);
          countObserver.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (c) { countObserver.observe(c); });
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  if (parallaxEls.length && !prefersReduced) {
    let pTicking = false;
    const applyParallax = function () {
      const vh = window.innerHeight;
      const enabled = window.innerWidth > 920;
      parallaxEls.forEach(function (el) {
        if (!enabled) { el.style.transform = ""; return; }
        const speed = parseFloat(el.getAttribute("data-parallax")) || 0;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) return;
        const center = rect.top + rect.height / 2;
        const delta = center - vh / 2;
        const y = Math.max(-110, Math.min(110, delta * (speed / 100)));
        el.style.transform = "translate3d(0," + y.toFixed(2) + "px,0)";
      });
      pTicking = false;
    };
    const requestParallax = function () {
      if (!pTicking) { pTicking = true; requestAnimationFrame(applyParallax); }
    };
    window.addEventListener("scroll", requestParallax, { passive: true });
    window.addEventListener("resize", requestParallax);
    applyParallax();
  }

  const heroEl = document.getElementById("hero");
  if (heroEl && finePointer && !prefersReduced) {
    const mouseLayers = Array.from(heroEl.querySelectorAll("[data-mouse]"));
    let targetX = 0, targetY = 0, curX = 0, curY = 0, mouseRaf = null;
    const renderMouse = function () {
      curX += (targetX - curX) * 0.09;
      curY += (targetY - curY) * 0.09;
      mouseLayers.forEach(function (el) {
        const depth = parseFloat(el.getAttribute("data-mouse")) || 12;
        el.style.transform = "translate3d(" + (curX * depth).toFixed(2) + "px," + (curY * depth).toFixed(2) + "px,0)";
      });
      if (Math.abs(curX - targetX) > 0.001 || Math.abs(curY - targetY) > 0.001) {
        mouseRaf = requestAnimationFrame(renderMouse);
      } else {
        mouseRaf = null;
      }
    };
    const startMouse = function () {
      if (!mouseRaf) mouseRaf = requestAnimationFrame(renderMouse);
    };
    heroEl.addEventListener("pointermove", function (e) {
      const r = heroEl.getBoundingClientRect();
      targetX = (e.clientX - r.left) / r.width - 0.5;
      targetY = (e.clientY - r.top) / r.height - 0.5;
      startMouse();
    });
    heroEl.addEventListener("pointerleave", function () {
      targetX = 0; targetY = 0; startMouse();
    });
  }

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const form = document.getElementById("contactForm");
  if (form) {
    const submitBtn = document.getElementById("contactSubmit");
    const btnLabel = submitBtn.querySelector(".btn-label");
    const statusEl = document.getElementById("formStatus");
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const fields = {
      name: { input: document.getElementById("cName"), error: document.getElementById("errName") },
      email: { input: document.getElementById("cEmail"), error: document.getElementById("errEmail") },
      message: { input: document.getElementById("cMessage"), error: document.getElementById("errMessage") }
    };

    function setFieldError(field, msg) {
      const wrap = field.input.closest(".field");
      if (msg) {
        wrap.classList.add("invalid");
        field.error.textContent = msg;
        field.input.setAttribute("aria-invalid", "true");
      } else {
        wrap.classList.remove("invalid");
        field.error.textContent = "";
        field.input.removeAttribute("aria-invalid");
      }
    }

    function validate() {
      let firstInvalid = null;

      if (!fields.name.input.value.trim()) {
        setFieldError(fields.name, "Please enter your name.");
        firstInvalid = firstInvalid || fields.name.input;
      } else {
        setFieldError(fields.name, "");
      }

      const email = fields.email.input.value.trim();
      if (!email) {
        setFieldError(fields.email, "Please enter your email.");
        firstInvalid = firstInvalid || fields.email.input;
      } else if (!emailRe.test(email)) {
        setFieldError(fields.email, "Please enter a valid email address.");
        firstInvalid = firstInvalid || fields.email.input;
      } else {
        setFieldError(fields.email, "");
      }

      if (!fields.message.input.value.trim()) {
        setFieldError(fields.message, "Please add a short message.");
        firstInvalid = firstInvalid || fields.message.input;
      } else {
        setFieldError(fields.message, "");
      }

      if (firstInvalid) firstInvalid.focus();
      return !firstInvalid;
    }

    Object.values(fields).forEach(function (field) {
      field.input.addEventListener("input", function () {
        if (field.input.closest(".field").classList.contains("invalid")) setFieldError(field, "");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      statusEl.textContent = "";
      statusEl.className = "form-status";

      if (!validate()) return;

      submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = "Sending...";

      const data = new FormData(form);

      fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      })
        .then(function (res) {
          if (!res.ok) throw new Error("Request failed");
          return res.json();
        })
        .then(function () {
          form.reset();
          statusEl.textContent = "Thanks! Your message has been sent — I'll get back to you soon.";
          statusEl.className = "form-status success";
          if (btnLabel) btnLabel.textContent = "Message sent";
          setTimeout(function () {
            if (btnLabel) btnLabel.textContent = "Send message";
          }, 4000);
        })
        .catch(function () {
          statusEl.innerHTML =
            'Something went wrong. Please email me directly at <a href="mailto:ogaleena@gmail.com" style="color:var(--primary-2)">ogaleena@gmail.com</a>.';
          statusEl.className = "form-status error";
          if (btnLabel) btnLabel.textContent = "Send message";
        })
        .finally(function () {
          submitBtn.disabled = false;
        });
    });
  }
})();
