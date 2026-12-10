/* =========================================================
   Carla Merino — Portfolio 2026
   Interacciones: loader, cursor, hero, filtros, modal,
   acordeón, copiar email, drag sticker, reveals.
   ========================================================= */

(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- Loader ---------- */
  const loader = $("#loader");
  const body = document.body;

  function startLoader() {
    if (!loader) return;
    if (reduced) {
      loader.classList.add("is-done");
      body.classList.add("is-loaded");
      return;
    }
    body.classList.add("is-locked");
    const count = $(".loader-count", loader);
    const bar = $(".loader-track i", loader);
    const started = performance.now();
    const duration = 850;

    requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, (now - started) / duration);
      if (bar) bar.style.transform = "scaleX(" + progress + ")";
      if (count) count.textContent = String(Math.round(progress * 100)).padStart(2, "0");
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(finishLoader, 140);
      }
    });
  }

  function finishLoader() {
    loader.classList.add("is-done");
    body.classList.add("is-loaded");
    body.classList.remove("is-locked");
    setTimeout(() => { loader.style.display = "none"; }, 1000);
  }

  /* ---------- Hero: letras y palabra rotatoria ---------- */
  const heroTitle = $(".hero-title");
  const letters = $$(".hero-letter");
  const cycleWords = $("#scriptCycle") ? $$("#scriptCycle span") : [];
  let cycleIndex = 0;

  function advanceCycle() {
    const current = cycleWords[cycleIndex];
    cycleIndex = (cycleIndex + 1) % cycleWords.length;
    const next = cycleWords[cycleIndex];
    current.classList.remove("is-on");
    current.classList.add("is-out");
    setTimeout(() => current.classList.remove("is-out"), 620);
    next.classList.add("is-on");
  }

  if (heroTitle && finePointer && !reduced) {
    let raf = null;
    let pointer = { x: 0, y: 0 };

    heroTitle.addEventListener("pointermove", (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const rect = heroTitle.getBoundingClientRect();
        letters.forEach((letter) => {
          const lr = letter.getBoundingClientRect();
          const cx = lr.left + lr.width / 2;
          const cy = lr.top + lr.height / 2;
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const max = 240;
          if (dist < max) {
            const force = (1 - dist / max) * 14;
            letter.style.transform =
              "translate(" + (dx / dist || 0) * force + "px," + (dy / dist || 0) * force + "px)";
          } else {
            letter.style.transform = "";
          }
        });
        raf = null;
      });
    });

    heroTitle.addEventListener("pointerleave", () => {
      letters.forEach((letter) => { letter.style.transform = ""; });
    });
  }

  if (cycleWords.length && !reduced) {
    setInterval(() => {
      if (!document.hidden) advanceCycle();
    }, 2700);
  }

  /* ---------- Navegación, progreso y sección activa ---------- */
  const nav = $("#nav");
  const progressBar = $("#progressBar");
  const navLinks = $$(".nav-links a");
  let scrollTicking = false;

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, y / max) : 0;
      progressBar.style.transform = "scaleX(" + ratio + ")";
    }
    scrollTicking = false;
  }

  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });
  onScroll();

  const sectionIds = ["inicio", "sobre-mi", "trayectoria", "proyectos", "contacto"];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          const active = link.getAttribute("href") === "#" + id;
          link.classList.toggle("is-current", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-46% 0px -50% 0px", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }

  /* ---------- Menú móvil ---------- */
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");

  function setMenu(open) {
    if (!burger || !mobileMenu) return;
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.inert = !open;
    body.classList.toggle("is-locked", open);
  }

  if (burger && mobileMenu) {
    mobileMenu.inert = true;
    burger.addEventListener("click", () => {
      setMenu(!mobileMenu.classList.contains("is-open"));
    });
    $$("a", mobileMenu).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        setMenu(false);
        burger.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 980 && mobileMenu.classList.contains("is-open")) setMenu(false);
    });
  }

  /* ---------- Cursor ---------- */
  const cursor = $("#cursor");
  const cursorLabel = cursor ? $(".cursor-label", cursor) : null;

  if (cursor && finePointer) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cx = mouseX;
    let cy = mouseY;
    let visible = false;

    window.addEventListener("pointermove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!visible) {
        cursor.classList.add("is-visible");
        visible = true;
      }
      const target = event.target.closest("[data-cursor], a, button");
      if (target) {
        const label = target.getAttribute("data-cursor");
        if (label) {
          cursor.classList.add("is-active");
          cursor.classList.remove("is-link");
          if (cursorLabel) cursorLabel.textContent = label;
        } else {
          cursor.classList.remove("is-active");
          cursor.classList.add("is-link");
        }
      } else {
        cursor.classList.remove("is-active", "is-link");
      }
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      cursor.classList.remove("is-visible");
      visible = false;
    });

    (function loop() {
      cx += (mouseX - cx) * 0.18;
      cy += (mouseY - cy) * 0.18;
      cursor.style.transform = "translate3d(" + cx + "px," + cy + "px,0) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Revelado al hacer scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Acordeón de formación ---------- */
  $$(".acc-item").forEach((item) => {
    const btn = $(".acc-btn", item);
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      $$(".acc-item").forEach((other) => {
        other.classList.remove("is-open");
        const otherBtn = $(".acc-btn", other);
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Retrato con inclinación ---------- */
  if (finePointer && !reduced) {
    $$(".portrait-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          "rotate(" + (-2 + x * 3) + "deg) translate(" + x * 8 + "px," + y * 8 + "px)";
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Datos de proyectos ---------- */
  const projects = {
    piccolo: {
      kicker: "Identidad visual · Branding",
      title: "Piccolo Sopietro",
      meta: "Bari, Italia · 2026 · Proyecto profesional (Erasmus)",
      bg: "#E8D9C8",
      desc: "Una masseria italiana necesitaba contar lo que es antes de que te sientes a la mesa. Diseñé una identidad que huele a horno de leña: un logotipo con bolsa de harina y espiga, tipografía redondeada, ilustraciones de utensilios y una paleta de terracota, crema y azul cobalto. El sistema se aplica a carta, vajilla, bolsas y redes con la misma calidez.",
      list: [
        "Logotipo, tipografía y sistema gráfico",
        "Ilustración y aplicaciones: carta, vajilla y packaging",
        "Adaptaciones para redes sociales"
      ],
      tags: ["Branding", "Identidad visual", "Ilustración", "Dirección de arte"],
      images: [
        { src: "assets/piccolo-illustration.webp", alt: "Ilustración de utensilios de cocina con el logotipo Piccolo Sopietro" },
        { src: "assets/piccolo-boards.webp", alt: "Diferentes versiones cromáticas del logotipo Piccolo Sopietro" },
        { src: "assets/plates.webp", alt: "Platos azules pintados a mano con el logotipo de Piccolo Sopietro" },
        { src: "assets/piccolo-menu.webp", alt: "Carta de Piccolo Sopietro impresa con ilustraciones y menú" }
      ]
    },
    aureum: {
      kicker: "Identidad · Sistema visual",
      title: "Aureum",
      meta: "Bari, Italia · 2026 · Proyecto profesional (Erasmus)",
      bg: "#C6A75E",
      desc: "Identidad construida desde la sección áurea para una empresa de ingeniería. El símbolo nace de una «a» geométrica y una espiral phi; la paleta de navy, beige cálido y oro suave traduce precisión sin perder cercanía. Del boceto al mockup: papelería, señalética y aplicaciones con un sistema flexible.",
      list: [
        "Símbolo y sistema de identidad desde la sección áurea",
        "Paleta, tipografía y papelería",
        "Aplicaciones y mockups de marca"
      ],
      tags: ["Identidad", "Sistema de color", "Papelería", "Mockups"],
      images: [
        { src: "assets/aureum-mockup.webp", alt: "Mockup de la identidad Aureum sobre un escritorio de ingeniería" },
        { src: "assets/aureum-logo.webp", alt: "Logotipo Aureum con el símbolo geométrico y la palabra aureum" },
        { src: "assets/aureum-palette.webp", alt: "Paleta de color Aureum: navy, beige cálido y oro suave" }
      ]
    },
    cooltool: {
      kicker: "UX/UI · Prototipo de app",
      title: "Cool Tool",
      meta: "EASDGC · 2025 · Proyecto académico en grupo",
      bg: "#DCEBF7",
      desc: "Una app para que diseñadores compartan trabajos y cursos sin ruido. Exploramos todo el proceso: investigación, arquitectura, wireframes y prototipo interactivo en Figma, cuidando la jerarquía, la accesibilidad y una interfaz que invita a subir lo que estás creando.",
      list: [
        "Investigación y arquitectura de la información",
        "Wireframes y UI de las pantallas clave",
        "Prototipo interactivo en Figma"
      ],
      tags: ["UX Research", "UI Design", "Prototipado", "Figma"],
      images: [
        { src: "assets/cooltool-detail.webp", alt: "Pantalla de detalle de Cool Tool con tipografía 3D" },
        { src: "assets/cooltool-feed.webp", alt: "Pantalla principal de Cool Tool con trabajos y cursos" },
        { src: "assets/cooltool-login.webp", alt: "Pantalla de inicio de sesión de la app Cool Tool" }
      ]
    },
    lopesan: {
      kicker: "UX/UI · Realidad virtual",
      title: "Lopesan · VR",
      meta: "The Wise Dreams · Las Palmas de G.C. · 2024 · Prácticas",
      bg: "#0E2F45",
      desc: "Diseño y prototipado de una interfaz de realidad virtual para recorrer un resort antes de reservar. Trabajé la interacción, la accesibilidad y la experiencia inmersiva: modos panorámico e inmersivo, navegación por espacios y una interfaz que desaparece para dejar ver el lugar.",
      list: [
        "Diseño de interfaz inmersiva",
        "Modos panorámico e inmersivo",
        "Accesibilidad e interacción en VR"
      ],
      tags: ["Realidad virtual", "Prototipado", "Accesibilidad", "Interacción"],
      images: [
        { src: "assets/vr-lopesan.webp", alt: "Interfaz de realidad virtual del resort Lopesan con menú de espacios" }
      ]
    },
    social: {
      kicker: "Redes & contenido · Diseño editorial",
      title: "Piccolo · Social",
      meta: "Bari, Italia · 2026 · Proyecto profesional (Erasmus)",
      bg: "#F4D9C6",
      desc: "Contenido para Instagram que mantiene la identidad de Piccolo Sopietro y, a la vez, se lee rápido. Una comunicación clara, cercana y accesible para captar camareros y artistas, con piezas editoriales, tipografía grande y el azul de la marca como hilo conductor.",
      list: [
        "Sistema de piezas para Instagram",
        "Jerarquía tipográfica clara y accesible",
        "Cartelería para captar nuevo equipo"
      ],
      tags: ["Social media", "Contenido", "Diseño editorial", "Copy"],
      images: [
        { src: "assets/social-proposta.webp", alt: "Pieza de Instagram con la frase Manda la tua proposta" },
        { src: "assets/social-joinus.webp", alt: "Cartel de Piccolo Sopietro con la frase Join us" }
      ]
    },
    camerino: {
      kicker: "Redes & contenido · Storytelling",
      title: "Camerino.mp4",
      meta: "Proyecto personal · 2025",
      bg: "#F5C9C4",
      desc: "Música, creatividad y una oveja negra. Un proyecto personal nacido de mi pasión por la música y de las ganas de experimentar con el diseño, el vídeo y el contenido digital. La serie #MujeresEnLaMúsica mezcla archivo, retrato y tipografía para contar historias que casi nadie cuenta.",
      list: [
        "Dirección de arte y contenido editorial",
        "Serie #MujeresEnLaMúsica",
        "Identidad y piezas para redes"
      ],
      tags: ["Contenido", "Dirección de arte", "Vídeo", "Storytelling"],
      images: [
        { src: "assets/camerino-sheep.webp", alt: "Oveja negra entre un rebaño con el texto Bienvenidx al Camerino" },
        { src: "assets/camerino-post.webp", alt: "Publicación de Camerino.mp4 sobre Ella Fitzgerald" },
        { src: "assets/camerino-badge.webp", alt: "Logotipo circular de Camerino.mp4 con una oveja y auriculares" }
      ]
    },
    noche: {
      kicker: "Audiovisual · Cortometraje",
      title: "Noche de guardia",
      meta: "2021 · Proyecto personal",
      bg: "#E7C9D3",
      desc: "Cortometraje en el que desarrollé el guion y participé en la producción y el vestuario. Una experiencia que me enseñó a pensar en imágenes, a coordinar equipos y a que cada detalle visual cuente algo. El cartel es también un ejercicio de póster: color, tipografía y tensión.",
      list: [
        "Desarrollo de guion",
        "Producción y vestuario",
        "Diseño de cartel"
      ],
      tags: ["Guion", "Producción", "Vestuario", "Cartelismo"],
      images: [
        { src: "assets/noche-poster.webp", alt: "Cartel del cortometraje Noche de guardia con tipografía rosa y amarilla" }
      ]
    },
    isola: {
      kicker: "Diseño gráfico · Merchandising",
      title: "Isola Studio",
      meta: "Bari, Italia · 2026 · Práctica Erasmus",
      bg: "#ECE9F1",
      desc: "Prácticas en Isola Studio: diseño de merchandising e identidad visual, técnicas manuales y vectorización en Adobe Illustrator. Un ejercicio de adaptar un sistema gráfico a soportes muy distintos sin perder el carácter, desde tarjetas de visita hasta publicaciones para redes.",
      list: [
        "Merchandising e identidad visual",
        "Técnicas manuales y vectorización",
        "Adaptaciones para redes sociales"
      ],
      tags: ["Merchandising", "Identidad", "Ilustración", "Adaptaciones"],
      images: [
        { src: "assets/isola-grid.webp", alt: "Tarjetas y papelería de Isola Studio con logotipo y símbolo geométrico" }
      ]
    }
  };

  const projectOrder = Object.keys(projects);

  /* ---------- Modal ---------- */
  const modal = $("#projectModal");
  const modalShell = modal ? $(".modal-shell", modal) : null;
  const modalImage = $("#modalImage");
  const modalThumbs = $("#modalThumbs");
  const modalKicker = $("#modalKicker");
  const modalTitle = $("#modalTitle");
  const modalMeta = $("#modalMeta");
  const modalDesc = $("#modalDesc");
  const modalList = $("#modalList");
  const modalTags = $("#modalTags");
  const modalCounter = $("#modalCounter");
  const modalNext = $("#modalNext");
  const modalClose = $("#modalClose");
  const modalMedia = modal ? $(".modal-media", modal) : null;
  let activeProject = null;
  let lastTrigger = null;

  function pad(n) { return String(n).padStart(2, "0"); }

  function renderProject(id) {
    const project = projects[id];
    if (!project) return;
    activeProject = id;

    const index = projectOrder.indexOf(id);
    if (modalKicker) modalKicker.textContent = project.kicker;
    if (modalTitle) modalTitle.textContent = project.title;
    if (modalMeta) modalMeta.textContent = project.meta;
    if (modalDesc) modalDesc.textContent = project.desc;
    if (modalCounter) modalCounter.textContent = pad(index + 1) + " / " + pad(projectOrder.length);
    if (modalMedia) modalMedia.style.background = project.bg;

    if (modalList) {
      modalList.innerHTML = "";
      project.list.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        modalList.appendChild(li);
      });
    }

    if (modalTags) {
      modalTags.innerHTML = "";
      project.tags.forEach((tag) => {
        const li = document.createElement("li");
        li.textContent = tag;
        modalTags.appendChild(li);
      });
    }

    if (modalImage) {
      modalImage.src = project.images[0].src;
      modalImage.alt = project.images[0].alt;
    }

    if (modalThumbs) {
      modalThumbs.innerHTML = "";
      if (project.images.length > 1) {
        project.images.forEach((image, i) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "modal-thumb" + (i === 0 ? " is-active" : "");
          button.setAttribute("aria-label", "Ver imagen " + (i + 1) + " de " + project.title);
          button.setAttribute("aria-pressed", i === 0 ? "true" : "false");
          const img = document.createElement("img");
          img.src = image.src;
          img.alt = "";
          img.loading = "lazy";
          button.appendChild(img);
          button.addEventListener("click", () => {
            if (modalImage) {
              modalImage.src = image.src;
              modalImage.alt = image.alt;
            }
            $$(".modal-thumb", modalThumbs).forEach((thumb) => {
              const active = thumb === button;
              thumb.classList.toggle("is-active", active);
              thumb.setAttribute("aria-pressed", active ? "true" : "false");
            });
          });
          modalThumbs.appendChild(button);
        });
      }
    }
  }

  function openProject(id, trigger) {
    if (!modal) return;
    lastTrigger = trigger || null;
    renderProject(id);
    if (typeof modal.showModal === "function") {
      modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
    body.classList.add("is-locked");
    if (modalClose) modalClose.focus({ preventScroll: true });
  }

  function closeProject() {
    if (!modal) return;
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
    body.classList.remove("is-locked");
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }

  $$("[data-project]").forEach((card) => {
    const trigger = $(".p-open", card);
    if (!trigger) return;
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openProject(card.dataset.project, trigger);
    });
  });

  if (modal) {
    modal.addEventListener("close", () => {
      body.classList.remove("is-locked");
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    });
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeProject();
    });
  }

  if (modalClose) modalClose.addEventListener("click", closeProject);

  if (modalNext) {
    modalNext.addEventListener("click", () => {
      if (!activeProject) return;
      const next = projectOrder[(projectOrder.indexOf(activeProject) + 1) % projectOrder.length];
      renderProject(next);
      if (modalShell) {
        modalShell.animate(
          [
            { opacity: 0.55, transform: "translateX(8px)" },
            { opacity: 1, transform: "none" }
          ],
          { duration: 320, easing: "cubic-bezier(.22,.8,.24,1)" }
        );
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!modal || !modal.open) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = projectOrder[(projectOrder.indexOf(activeProject) + 1) % projectOrder.length];
      renderProject(next);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const prev = projectOrder[(projectOrder.indexOf(activeProject) - 1 + projectOrder.length) % projectOrder.length];
      renderProject(prev);
    }
  });

  /* ---------- Filtros de proyectos ---------- */
  const filterButtons = $$(".filter");
  const cards = $$(".projects-grid .p-card");
  const grid = $("#projectsGrid");

  const live = document.createElement("p");
  live.className = "visually-hidden";
  live.setAttribute("role", "status");
  live.setAttribute("aria-live", "polite");
  live.style.cssText =
    "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;";
  document.body.appendChild(live);

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((other) => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });

      let shown = 0;
      cards.forEach((card, i) => {
        const isCta = card.classList.contains("p-card--cta");
        const matches = filter === "all" || card.dataset.cat === filter;
        const show = matches || isCta;
        card.classList.toggle("is-hidden", !show);
        if (show && !isCta) {
          shown += 1;
          card.animate(
            [
              { opacity: 0, transform: "translateY(18px)" },
              { opacity: 1, transform: "none" }
            ],
            { duration: 500, easing: "cubic-bezier(.22,.8,.24,1)", delay: i * 45, fill: "both" }
          );
        }
      });

      if (grid) grid.setAttribute("data-filter", filter);
      live.textContent = shown + (shown === 1 ? " proyecto mostrado" : " proyectos mostrados");
    });
  });

  /* ---------- Copiar email ---------- */
  const toast = $("#toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-on"), 2200);
  }

  const copyBtn = $("#copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const value = copyBtn.dataset.copy || "";
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
          ok = true;
        }
      } catch (error) {
        ok = false;
      }
      if (!ok) {
        const field = document.createElement("textarea");
        field.value = value;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        try { document.execCommand("copy"); } catch (error) { /* noop */ }
        field.remove();
      }
      copyBtn.classList.add("is-copied");
      showToast("Email copiado ✳");
      setTimeout(() => copyBtn.classList.remove("is-copied"), 1800);
    });
  }

  /* ---------- Volver arriba ---------- */
  const backTop = $("#backTop");
  if (backTop) {
    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---------- Pegatina arrastrable ---------- */
  const sticker = $("#dragSticker");
  const contact = $("#contacto");

  if (sticker && contact && finePointer) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;
    let startLeft = 0;
    let startTop = 0;
    let moved = false;

    sticker.addEventListener("pointerdown", (event) => {
      const stickerRect = sticker.getBoundingClientRect();
      const contactRect = contact.getBoundingClientRect();
      dragging = true;
      moved = false;
      offsetX = event.clientX - stickerRect.left;
      offsetY = event.clientY - stickerRect.top;
      startLeft = stickerRect.left - contactRect.left + contact.scrollLeft;
      startTop = stickerRect.top - contactRect.top + contact.scrollTop;
      sticker.style.left = startLeft + "px";
      sticker.style.top = startTop + "px";
      sticker.style.right = "auto";
      sticker.style.bottom = "auto";
      sticker.classList.add("is-dragging");
      sticker.setPointerCapture(event.pointerId);
    });

    sticker.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const contactRect = contact.getBoundingClientRect();
      const stickerRect = sticker.getBoundingClientRect();
      let left = event.clientX - contactRect.left - offsetX;
      let top = event.clientY - contactRect.top - offsetY;
      const maxLeft = contactRect.width - stickerRect.width;
      const maxTop = contactRect.height - stickerRect.height;
      left = Math.max(0, Math.min(maxLeft, left));
      top = Math.max(0, Math.min(maxTop, top));
      sticker.style.left = left + "px";
      sticker.style.top = top + "px";
      moved = true;
    });

    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      sticker.classList.remove("is-dragging");
      if (sticker.hasPointerCapture && sticker.hasPointerCapture(event.pointerId)) {
        sticker.releasePointerCapture(event.pointerId);
      }
      if (moved) {
        const rect = sticker.getBoundingClientRect();
        const contactRect = contact.getBoundingClientRect();
        const maxLeft = contactRect.width - rect.width;
        const maxTop = contactRect.height - rect.height;
        const left = Math.max(0, Math.min(maxLeft, rect.left - contactRect.left));
        const top = Math.max(0, Math.min(maxTop, rect.top - contactRect.top));
        sticker.style.left = left + "px";
        sticker.style.top = top + "px";
      }
    }

    sticker.addEventListener("pointerup", endDrag);
    sticker.addEventListener("pointercancel", endDrag);
  }

  /* ---------- Arranque ---------- */
  startLoader();
})();
