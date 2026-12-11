/* Moth Rogues — brand book interactions
   GSAP 3.13 (ScrollTrigger, SplitText, DrawSVG). Content is visible by default;
   every hidden start state is set from JS, and reduced motion skips movement. */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";

  if (reduce) document.documentElement.classList.add("reduced");
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  /* ---------- helpers ---------- */
  const toast = (() => {
    const el = $("#toast");
    let t;
    return (msg) => {
      el.textContent = msg;
      el.classList.add("is-on");
      clearTimeout(t);
      t = setTimeout(() => el.classList.remove("is-on"), 2600);
    };
  })();
  const fontsReady = () =>
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]);

  /* ---------- nav: chapter label + theme per section ---------- */
  const nav = $("#nav");
  const navNum = $(".nav__num");
  const navName = $(".nav__name");
  const themes = {
    "field-light": ["#B9CADA", "#1C2846", "#C9822F"],
    "field-sky": ["#B9CADA", "#1C2846", "#C9822F"],
    "field-ink": ["#1C2846", "#EEECE6", "#C9822F"],
    "field-graphite": ["#2E3B5E", "#EEECE6", "#C9822F"],
    paper: ["#DEDBD2", "#1C2846", "#C9822F"],
  };
  const setTheme = (sec) => {
    const key = ["field-light", "field-sky", "field-ink", "field-graphite"].find((c) => sec.classList.contains(c)) || "paper";
    const [bg, fg, halo] = themes[key];
    nav.style.setProperty("--nav-bg", bg);
    nav.style.setProperty("--nav-fg", fg);
    nav.style.setProperty("--nav-halo", halo);
    if (sec.dataset.chapter) {
      navNum.textContent = sec.dataset.chapter;
      navName.textContent = sec.dataset.name;
    }
  };
  const sections = $$("main > section, footer.close");

  /* ---------- index overlay ---------- */
  const indexBtn = $("#indexToggle");
  const panel = $("#indexPanel");
  const preview = $(".index__preview img");
  let indexOpen = false;
  let lastFocus = null;

  const openIndex = () => {
    if (indexOpen) return;
    indexOpen = true;
    lastFocus = document.activeElement;
    panel.hidden = false;
    document.body.classList.add("index-open");
    document.body.style.overflow = "hidden";
    indexBtn.setAttribute("aria-expanded", "true");
    $(".btn-index__label").textContent = "Close";
    if (hasGsap && !reduce) {
      gsap.killTweensOf([panel, ".index__list li"]);
      gsap.fromTo(panel, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.55, ease: "expo.out" });
      gsap.fromTo(".index__list li", { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.03, delay: 0.08 });
      gsap.fromTo(".index__preview", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.7, ease: "expo.out", delay: 0.15 });
    }
    $(".index__list a").focus({ preventScroll: true });
  };
  const closeIndex = (thenScrollTo) => {
    if (!indexOpen) return;
    indexOpen = false;
    indexBtn.setAttribute("aria-expanded", "false");
    $(".btn-index__label").textContent = "Contents";
    const done = () => {
      panel.hidden = true;
      document.body.classList.remove("index-open");
      document.body.style.overflow = "";
      if (thenScrollTo) {
        thenScrollTo.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        thenScrollTo.setAttribute("tabindex", "-1");
        thenScrollTo.focus({ preventScroll: true });
      } else if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    if (hasGsap && !reduce) {
      gsap.killTweensOf(panel);
      gsap.to(panel, { clipPath: "inset(0 0 100% 0)", duration: 0.35, ease: "power2.inOut", onComplete: done });
    } else done();
  };
  indexBtn.addEventListener("click", () => (indexOpen ? closeIndex() : openIndex()));
  $$(".index__list a").forEach((a) => {
    const swap = () => {
      if (preview.getAttribute("src") === a.dataset.img) return;
      preview.src = a.dataset.img;
      if (hasGsap && !reduce) gsap.fromTo(preview, { opacity: 0.2, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" });
    };
    a.addEventListener("mouseenter", swap);
    a.addEventListener("focus", swap);
    a.addEventListener("click", (e) => {
      e.preventDefault();
      closeIndex($(a.getAttribute("href")));
    });
  });
  document.addEventListener("keydown", (e) => {
    if (!indexOpen) return;
    if (e.key === "Escape") closeIndex();
    if (e.key === "Tab") {
      const f = [indexBtn, ...$$(".index__list a")];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* in-page anchors (cover CTA, nav, footer) */
  $$('a[href^="#"]:not(.index__list a):not(.skip)').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = $(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* ---------- colour swatches: copy ---------- */
  $$(".swatch").forEach((b) =>
    b.addEventListener("click", async () => {
      const hex = b.dataset.hex;
      const label = b.querySelector(".swatch__name").textContent;
      try {
        await navigator.clipboard.writeText(hex);
        toast(`Copied ${label} ${hex}`);
      } catch {
        toast(`${label} is ${hex}`);
      }
    })
  );

  /* ---------- everything below needs GSAP ---------- */
  if (!hasGsap) {
    $(".loader")?.remove();
    document.body.classList.remove("is-loading");
    return;
  }

  // nav theme + chapter label
  sections.forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: "top 56px",
      end: "bottom 56px",
      onToggle: (self) => self.isActive && setTheme(sec),
    });
  });
  const syncTheme = () => {
    const sec = sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= 56 && r.bottom > 56; }) || sections[0];
    setTheme(sec);
  };
  ScrollTrigger.addEventListener("refresh", syncTheme);
  syncTheme();

  // reading progress
  gsap.to(".nav__progress span", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { trigger: document.documentElement, start: 0, end: "max", scrub: 0.3 },
  });

  /* ---------- reduced motion: show everything, stop here ---------- */
  if (reduce) {
    $(".loader")?.remove();
    document.body.classList.remove("is-loading");
    return;
  }

  /* ---------- loader -> cover ---------- */
  const loader = $(".loader");
  const coverIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".wordmark__row", { yPercent: 70, opacity: 0, duration: 1.1, stagger: 0.08 })
      .from(".cover__p", { clipPath: "inset(100% 0 0 0)", y: 40, duration: 1.1, stagger: { each: 0.09, from: "center" } }, 0.1)
      .from(".cover__foot > *, .cover__stamp", { y: 18, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.4);
    return tl;
  };

  const runLoader = () => {
    const tl = gsap.timeline({
      onComplete: () => {
        loader.remove();
        document.body.classList.remove("is-loading");
        ScrollTrigger.refresh();
      },
    });
    // the signature writes itself left to right
    tl.fromTo(".loader__word", { clipPath: "inset(-20% 100% -30% 0)" }, { clipPath: "inset(-20% 0% -30% 0)", duration: 1.1, ease: "power2.inOut" })
      .addPause("+=0.1", () => {
        // hold on the loader only until webfonts land (capped), then lift it
        fontsReady().then(() => {
          buildOnce();
          tl.play();
        });
      })
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 0.75, ease: "expo.inOut" })
      .add(coverIntro(), "-=0.45");

    // safety net: never leave a visitor on the loader (slow devices, throttled tabs)
    setTimeout(() => {
      if (!document.body.contains(loader)) return;
      buildOnce();
      tl.progress(1);
      loader.remove();
      document.body.classList.remove("is-loading");
      ScrollTrigger.refresh();
    }, 6000);
  };

  let built = false;
  const buildOnce = () => {
    if (built) return;
    built = true;
    buildScroll();
  };

  runLoader();

  /* ---------- scroll choreography ---------- */
  function buildScroll() {
    // chapter titles: masked line rise
    $$(".ch-name").forEach((el) => {
      const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line" });
      gsap.from(split.lines, {
        yPercent: 105,
        duration: 1,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el.parentElement, start: "top 82%", once: true },
      });
      gsap.from(el.parentElement.querySelector(".ch-num"), {
        opacity: 0, x: -12, duration: 0.6, ease: "power3.out",
        scrollTrigger: { trigger: el.parentElement, start: "top 82%", once: true },
      });
    });

    // statement + manifesto: words ink in as you read
    $$(".reveal-words, .manifesto__text").forEach((el) => {
      const split = SplitText.create(el, { type: "words", wordsClass: "w" });
      gsap.fromTo(split.words, { opacity: 0.07 }, {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 45%", scrub: 0.6 },
      });
    });

    // prints: wipe up like paper coming out of a press
    $$(".print").forEach((p) => {
      if (p.closest(".cover, .index, .poster, .gazette, .photo__grid")) return;
      gsap.from(p, {
        clipPath: "inset(100% 0 0 0)",
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: p, start: "top 88%", once: true },
      });
    });

    // parallax inside frames
    $$(".parallax img").forEach((img) => {
      gsap.set(img, { scale: 1.16 });
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    // grouped lists: one entrance per container, short non-uniform stagger
    const groups = [
      ".contents__list", ".pillars__list", ".mv", ".values__list", ".lessons", ".audience__row", ".diff__list",
      ".flow__list", ".comm__cols", ".logos__grid", ".misuse__grid", ".scale", ".photo__grid", ".swatches", ".type__grid", ".graphic__grid", ".rules", ".sil__list",
      ".fabric__row", ".cats__list", ".cp", ".posters__row", ".pack__list", ".exp-grid", ".journey__list",
      ".evo__list", ".opps", ".ledger__cols", ".vt__row", ".ig__grid",
    ];
    groups.forEach((sel) => {
      $$(sel).forEach((group) => {
        const kids = [...group.children];
        gsap.from(kids, {
          y: 14,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          stagger: (i) => Math.min(i, 6) * 0.055 + (i > 0 ? 0.02 : 0),
          scrollTrigger: { trigger: group, start: "top 86%", once: true },
        });
      });
    });

    // positioning map: dots land
    gsap.from(".map__dot", {
      scale: 0.9, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.07,
      scrollTrigger: { trigger: ".map", start: "top 75%", once: true },
    });

    // packaging scene: objects scatter onto the table
    const packTl = gsap.timeline({ scrollTrigger: { trigger: ".pack__scene", start: "top 72%", once: true } });
    packTl.from(".gazette", { y: 40, opacity: 0, duration: 1.2, ease: "expo.out" })
      .from(".pack__card", { x: 40, opacity: 0, duration: 1.1, ease: "expo.out" }, 0.15)
      .from(".pack__sticker", { scale: 0.94, opacity: 0, duration: 1, ease: "expo.out" }, 0.3)
      .from(".pack__tag", { y: 30, opacity: 0, duration: 1.1, ease: "expo.out" }, 0.4);

    // posters: moth lands on the launch poster

    // metro line: drawn with the scroll
    const metroTl = gsap.timeline({ scrollTrigger: { trigger: ".metro", start: "top 70%", end: "bottom 40%", scrub: 0.8 } });
    metroTl.fromTo(".metro__line", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", duration: 1 });
    $$(".metro__st").forEach((st, i, all) => {
      metroTl.from(st, { opacity: 0.15, duration: 0.08, ease: "none" }, (i / (all.length - 1)) * 0.92);
    });

    // footer signature writes itself
    gsap.fromTo(".close__sig", { clipPath: "inset(-20% 100% -30% 0)" }, { clipPath: "inset(-20% 0% -30% 0)", duration: 1.4, ease: "power2.inOut", scrollTrigger: { trigger: ".close", start: "top 70%", once: true } });

    // Issue 01: pinned horizontal run on larger screens
    const mm = gsap.matchMedia();
    mm.add("(min-width: 761px)", () => {
      const track = $(".issue__track");
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const run = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: ".issue",
          start: "top top",
          end: () => "+=" + dist(),
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      $$(".piece__imgs").forEach((imgs) => {
        gsap.from(imgs.children, {
          y: 40, stagger: 0.08, ease: "none",
          scrollTrigger: { containerAnimation: run, trigger: imgs, start: "left right", end: "left center", scrub: true },
        });
      });
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  // late layout changes (images) refresh positions once
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
