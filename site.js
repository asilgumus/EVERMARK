/* DenovA Chain — sayfa etkileşimleri (hero 3D sahnesi index.html içindeki modülde) */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ================= yumuşak kaydırma ================= */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollToTarget = (t) => {
    if (lenis) lenis.scrollTo(t, { duration: 1.4 });
    else (t === 0 ? window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }) : t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }));
  };
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(id === "#top" ? 0 : t);
    })
  );

  /* ================= navbar ================= */
  const nav = $("#nav");
  const inner = $(".nav-inner");
  const small = matchMedia("(max-width: 960px)");
  let compactTl;
  let compact = false;

  function buildNavTl() {
    const p = compactTl ? compactTl.progress() : 0;
    if (compactTl) compactTl.kill();
    gsap.set(inner, { clearProps: "maxWidth,height,marginTop,paddingLeft,paddingRight,backgroundColor,borderColor,boxShadow" });
    const s = small.matches;
    compactTl = gsap
      .timeline({ paused: true, defaults: { duration: 0.7, ease: "power3.inOut" } })
      .to(inner, {
        maxWidth: s ? 1440 : 1080,
        height: s ? 58 : 62,
        marginTop: s ? 10 : 14,
        paddingLeft: 16,
        paddingRight: s ? 6 : 11,
        backgroundColor: "rgba(14, 18, 28, 0.74)",
        borderColor: "rgba(255, 255, 255, 0.08)",
        boxShadow: "0 24px 60px -24px rgba(0, 0, 0, 0.7)",
      })
      .to(".logo-mark", { height: s ? 26 : 28 }, 0)
      .to(".logo-word", { scale: 0.9 }, 0)
      .to(".nav-progress", { opacity: 1, duration: 0.3 }, 0.4);
    compactTl.progress(p);
  }
  buildNavTl();
  small.addEventListener("change", buildNavTl);

  const setCompact = (v) => {
    if (v === compact) return;
    compact = v;
    nav.classList.toggle("is-compact", v);
    v ? compactTl.play() : compactTl.reverse();
  };
  ScrollTrigger.create({ start: 40, end: "max", onUpdate: (self) => setCompact(self.scroll() > 40) });
  setCompact(window.scrollY > 40);

  gsap.to(".nav-progress i", {
    scaleX: 1, ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
  });

  // linklerin arkasında kayan vurgu
  const linksEl = $(".links");
  const pill = $(".links-pill");
  const navLinks = $$(".links a");
  let activeLink = null;
  const movePill = (a, instant) => {
    if (!a) return gsap.to(pill, { opacity: 0, duration: 0.25 });
    gsap.to(pill, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: instant ? 0 : 0.45, ease: "power3.out" });
  };
  navLinks.forEach((a) => a.addEventListener("mouseenter", () => movePill(a, pill.style.opacity === "0" || !pill.style.opacity)));
  linksEl.addEventListener("mouseleave", () => movePill(activeLink));
  const setActive = (a) => {
    activeLink = a;
    navLinks.forEach((l) => l.classList.toggle("is-active", l === a));
    if (!linksEl.matches(":hover")) movePill(a);
  };

  // mobil menü
  const burger = $(".burger");
  const mmenu = $("#mmenu");
  $$("#mmenu nav a").forEach((a) => (a.innerHTML = `<span>${a.textContent}</span>`));
  const menuTl = gsap
    .timeline({ paused: true })
    .set(mmenu, { visibility: "visible" })
    .to(mmenu, { clipPath: "inset(0 0 0% 0)", duration: 0.75, ease: "power4.inOut" })
    .from("#mmenu nav a span", { yPercent: 110, duration: 0.8, stagger: 0.05, ease: "power4.out" }, "-=0.35")
    .from(".mmenu-foot", { opacity: 0, y: 12, duration: 0.5 }, "-=0.5");
  function openMenu() {
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Close menu");
    mmenu.setAttribute("aria-hidden", "false");
    lenis && lenis.stop();
    menuTl.timeScale(1).play();
  }
  function closeMenu() {
    if (burger.getAttribute("aria-expanded") !== "true") return;
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    mmenu.setAttribute("aria-hidden", "true");
    lenis && lenis.start();
    menuTl.timeScale(1.7).reverse();
  }
  burger.addEventListener("click", () => (burger.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu()));
  addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

  /* ================= başlık açılışları ================= */
  $$("[data-reveal]").forEach((h) => {
    h.innerHTML = h.innerHTML
      .split(/<br\s*\/?>/)
      .map((line) => line.trim().split(/\s+/).map((w) => `<span class="rw"><span>${w}</span></span>`).join(" "))
      .join("<br>");
    if (reduce) return;
    gsap.from(h.querySelectorAll(".rw > span"), {
      yPercent: 108, duration: 1.1, ease: "power4.out", stagger: 0.035,
      scrollTrigger: { trigger: h, start: "top 86%", once: true },
    });
  });

  /* ================= hero: kaydırınca geri çekilme ================= */
  if (!reduce && matchMedia("(min-width: 961px)").matches) {
    gsap.to(".stage", { yPercent: -6, opacity: 0.35, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero .copy", { yPercent: -10, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* ================= sorun: kelime kelime aydınlanan cümle ================= */
  const statement = $("#statement");
  statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span class="sw">${w}</span>`).join(" ");
  if (!reduce) {
    gsap.to("#statement .sw", {
      color: "#F2F3F6", stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: statement, start: "top 78%", end: "bottom 40%", scrub: 0.5 },
    });
    gsap.from(".fact-stat", { opacity: 0, y: 24, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".why-grid", start: "top 80%", once: true } });
  }

  /* ================= nasıl çalışır: rota animasyonu ================= */
  const stops = $$(".route-stops li");
  const vial = $(".route-vial");
  const fill = $(".route-fill");
  const msg = $("#route-msg");
  const X = (i) => `${10 + i * 20}%`;
  const NAMES = ["factory", "warehouse", "truck", "pharmacy", "patient"];
  const say = (t, cls = "") => { msg.textContent = t; msg.className = "route-msg " + cls; };
  const resetRoute = () => {
    stops.forEach((li) => li.classList.remove("ok", "skipped", "bad"));
    vial.classList.remove("bad");
    gsap.set(vial, { left: X(0), y: 0, x: 0 });
    gsap.set(fill, { width: "0%", background: "#7C9CFF" });
  };

  if (reduce) {
    stops.forEach((li) => li.classList.add("ok"));
    gsap.set(vial, { left: X(4) });
    gsap.set(fill, { width: "100%" });
    say("Every handoff checked and recorded.", "ok");
  } else {
    const route = gsap.timeline({ repeat: -1, paused: true });
    // 1. tur: doğru sırayla
    route.call(() => { resetRoute(); stops[0].classList.add("ok"); say("A vial leaves the factory. Scan recorded.", "ok"); });
    route.to({}, { duration: 1.2 });
    for (let i = 1; i < 5; i++) {
      route.to(vial, { left: X(i), duration: 0.9, ease: "power2.inOut" })
        .to(fill, { width: `${i * 25}%`, duration: 0.9, ease: "power2.inOut" }, "<")
        .call(() => {
          stops[i].classList.add("ok");
          say(i < 4 ? `Scanned at the ${NAMES[i]}. In the right order, so it's recorded.` : "Reached the patient. Every handoff is on record.", "ok");
        })
        .to({}, { duration: i < 4 ? 1.1 : 2 });
    }
    // 2. tur: depoyu atlıyor
    route.call(() => { resetRoute(); stops[0].classList.add("ok"); say("Another vial leaves the factory\u2026"); });
    route.to({}, { duration: 1.2 });
    route.to(vial, { left: X(2), duration: 1, ease: "power1.inOut" })
      .to(vial, { y: -34, duration: 0.5, ease: "power2.out" }, "<")
      .to(vial, { y: 0, duration: 0.5, ease: "power2.in" }, ">")
      .call(() => {
        stops[1].classList.add("skipped");
        stops[2].classList.add("bad");
        vial.classList.add("bad");
        gsap.to(fill, { width: "50%", background: "#FF5252", duration: 0.3 });
        say("Blocked. It skipped the warehouse, so the network refused the scan.", "bad");
      })
      .to(vial, { x: -6, duration: 0.06, repeat: 5, yoyo: true })
      .to({}, { duration: 1 })
      .to(vial, { left: X(0), duration: 0.9, ease: "power2.inOut" })
      .call(() => say("Sent back. Nothing was written to the record.", "bad"))
      .to({}, { duration: 2 });

    ScrollTrigger.create({
      trigger: "#route", start: "top 85%", end: "bottom 10%",
      onToggle: (self) => (self.isActive ? route.play() : route.pause()),
    });
    gsap.from(".steps li", { opacity: 0, y: 20, duration: 0.9, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".steps", start: "top 88%", once: true } });
    gsap.from(".who-list li", { opacity: 0, y: 16, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".who-list", start: "top 88%", once: true } });
  }

  /* ================= zincir anı: halkalar kaydırdıkça birleşir ================= */
  const lks = $$("#seal-svg .lk");
  const lkOvers = $("#seal-svg .lk-overs");
  const sealLine = $("#seal-svg .seal-line");
  const sealNote = $("#seal-note");
  if (reduce) {
    gsap.set(lkOvers, { opacity: 1 });
    gsap.set(sealLine, { strokeDashoffset: 0 });
  } else {
    gsap.set(sealNote, { opacity: 0, y: 10 });
    const seal = gsap.timeline({
      scrollTrigger: { trigger: "#seal-svg", start: "top 88%", end: "top 38%", scrub: 0.8 },
    });
    lks.forEach((g, i) => {
      const k = i - 2;
      seal.fromTo(g,
        { x: k * 70, y: (i % 2 ? 1 : -1) * 46, rotation: (i % 2 ? 1 : -1) * 14, opacity: 0.25, transformOrigin: "50% 50%" },
        { x: 0, y: 0, rotation: 0, opacity: 1, ease: "power2.inOut", duration: 1 }, i * 0.08);
    });
    seal.to(lkOvers, { opacity: 1, duration: 0.15 }, ">-0.05")
      .to(sealLine, { strokeDashoffset: 0, ease: "power1.inOut", duration: 0.5 }, "<")
      .to(sealNote, { opacity: 1, y: 0, duration: 0.3 }, "-=0.2");
  }

  /* ================= iletişim ================= */
  // sunucu yok: talep, repoda önceden doldurulmuş bir GitHub issue olarak açılır
  const REPO = "https://github.com/asilgumus/tubitak-hyperledger-fabric-assisted-product-trace-system";
  $("#cta-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#email").value.trim();
    const note = $("#form-note");
    const url = `${REPO}/issues/new?title=${encodeURIComponent("Demo request")}&body=${encodeURIComponent(
      `Contact: ${email}\n\nWhat we'd like to trace:\n\nNumber of stations / organisations:\n`
    )}`;
    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    note.className = "form-note ok";
    note.innerHTML = win
      ? "A pre-filled request opened in a new tab. Submit it on GitHub and we'll reply there."
      : `Your browser blocked the new tab. <a class="text-link" href="${url}" target="_blank" rel="noopener">Open the request on GitHub</a>`;
  });

  /* ================= aktif bölüm (en sonda: pin boşlukları hesaplandıktan sonra) ================= */
  navLinks.forEach((a) => {
    const sec = document.getElementById(a.dataset.sec);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: "top 45%", end: "bottom 45%",
      onToggle: (self) => {
        if (self.isActive) setActive(a);
        else if (activeLink === a) setActive(null);
      },
    });
  });

  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
})();
