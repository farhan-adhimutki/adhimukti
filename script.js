/* =========================================================
   Farhan Adhimukti — Portfolio (GSAP + ScrollTrigger + Lenis)
   ========================================================= */
gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- 0. Slot gambar: tampilkan placeholder kalau file belum ada ---------- */
$$(".slot-img").forEach((img) => {
  const miss = () => img.classList.add("is-missing");
  img.addEventListener("error", miss);
  img.addEventListener("load", () => img.classList.remove("is-missing"));
  if (img.complete && img.naturalWidth === 0) miss();
});
$("#year").textContent = new Date().getFullYear();

/* ---------- 1. Smooth scroll (Lenis) ---------- */
const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
lenis.stop();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* ---------- 2. Helper: pecah teks jadi huruf / kata ---------- */
function splitChars(el, text, wrapClass, charClass) {
  el.textContent = "";
  [...text].forEach((ch) => {
    const wrap = document.createElement("span");
    wrap.className = wrapClass;
    const c = document.createElement("span");
    c.className = charClass;
    c.textContent = ch === " " ? " " : ch;
    wrap.appendChild(c);
    el.appendChild(wrap);
  });
  return $$("." + charClass, el);
}

/* ---------- 3. Hero: teks raksasa berganti ---------- */
const wordBox = $(".hero__word");
const wordItems = $$(".hero__word-item");
const wordChars = wordItems.map((item) => splitChars(item, item.dataset.word, "char-wrap", "char"));

function fitHeroWord() {
  wordBox.style.fontSize = "100px";
  const widest = Math.max(...wordItems.map((i) => $$(".char-wrap", i).reduce((sum, c) => sum + c.getBoundingClientRect().width, 0)));
  const target = window.innerWidth * 0.96;
  wordBox.style.fontSize = (100 * target) / widest + "px";
}

function heroWordLoop() {
  const tl = gsap.timeline({ repeat: -1 });
  const n = wordChars.length;
  for (let i = 0; i < n; i++) {
    const cur = wordChars[i];
    const next = wordChars[(i + 1) % n];
    tl.to(cur, { yPercent: -110, duration: 0.8, ease: "power4.in", stagger: 0.035 }, "+=2.2")
      .fromTo(next, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.035, immediateRender: false }, "-=0.45");
  }
  return tl;
}

/* ---------- 4. Preloader (ketik HELLO.) + intro hero ---------- */
function buildLoader() {
  const L = $(".loader");
  const hello = $(".ld-hello", L);
  const letters = $$(".ld-l", L);
  const caret = $(".ld-caret", L);
  const sel = $(".ld-sel", L);
  const cursor = $(".ld-cursor", L);

  // garis bantu mengikuti kotak HELLO
  const r = hello.getBoundingClientRect();
  const g = (k) => $(`[data-g="${k}"]`, L);
  g("top").style.top = r.top + "px"; g("bottom").style.top = r.bottom + "px";
  g("left").style.left = r.left + "px"; g("right").style.left = r.right + "px";

  const cur = { x: window.innerWidth * 0.9, y: window.innerHeight * 1.1 };
  const placeCursor = () => gsap.set(cursor, { x: cur.x, y: cur.y });
  placeCursor();
  const caretTo = (i) => { const l = letters[i]; gsap.set(caret, { x: l.offsetLeft + l.offsetWidth + 4 }); };

  gsap.set(letters, { autoAlpha: 0, filter: "blur(14px)", x: -18 });
  gsap.set(".ld-dot", { scale: 0 });
  gsap.set(sel, { autoAlpha: 0 });
  gsap.set($$("i", sel), { scale: 0 });
  gsap.set(caret, { x: letters[0].offsetLeft });

  const tl = gsap.timeline();
  tl.from(".ld-guide", { autoAlpha: 0, duration: 0.4, stagger: 0.03 }, 0)
    .fromTo(caret, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, repeat: 3, yoyo: true }, 0.05);

  // 1) ketik HELLO huruf demi huruf
  letters.forEach((l, i) => {
    tl.to(l, { autoAlpha: 1, filter: "blur(0px)", x: 0, duration: 0.28, ease: "power3.out", onStart: () => caretTo(i) }, 0.45 + i * 0.11);
  });
  tl.to(".ld-dot", { scale: 1, duration: 0.35, ease: "back.out(3)" }, 1.0)
    .to(caret, { autoAlpha: 0, duration: 0.15 }, 1.15);

  // 2) kursor datang, frame terpilih
  const corner = () => { const rr = sel.getBoundingClientRect(); return { x: rr.right, y: rr.bottom }; };
  tl.to(cur, { x: () => corner().x, y: () => corner().y, duration: 0.6, ease: "power3.out", onUpdate: placeCursor }, 1.05)
    .to(sel, { autoAlpha: 1, duration: 0.15 }, 1.45)
    .fromTo(sel, { clipPath: "inset(0 100% 100% 0)" }, { clipPath: "inset(-20px -20px -20px -20px)", duration: 0.35, ease: "power2.out" }, 1.45)
    .to($$("i", sel), { scale: 1, duration: 0.3, ease: "back.out(2.5)", stagger: 0.025 }, 1.55)
    .to(cur, { x: "+=14", y: "+=8", duration: 0.25, ease: "power1.inOut", yoyo: true, repeat: 1, onUpdate: placeCursor }, 1.8);

  // 3) HELLO buram lalu hilang
  tl.to([hello, cursor], { filter: "blur(16px)", autoAlpha: 0, scale: 0.97, duration: 0.4, ease: "power2.in" }, 2.35)
    .to(".ld-guide", { autoAlpha: 0, duration: 0.3 }, 2.35);

  return tl;
}

function intro() {
  gsap.set(wordChars.flat(), { yPercent: 110 });
  gsap.set(".hero__name .line > span", { yPercent: 105 });
  gsap.set([".hero__hello", ".hero__top", ".hero__tagline", ".hero__scroll", ".nav"], { autoAlpha: 0 });
  gsap.set(".hero__photo", { autoAlpha: 0, y: 80, scale: 1.04 });

  const tl = gsap.timeline({
    onComplete: () => {
      document.body.classList.remove("is-loading");
      $(".loader").style.display = "none";
      gsap.set(".nav", { clearProps: "opacity,visibility" });
      lenis.start();
      if (!REDUCE) heroWordLoop();
    },
  });

  if (REDUCE) tl.to(".loader", { autoAlpha: 0, duration: 0.3 });
  else tl.add(buildLoader()).to(".loader", { yPercent: -100, duration: 1, ease: "power4.inOut" }, "-=0.1");

  tl.to(wordChars[0], { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.05 }, "-=0.45")
    .to(".hero__photo", { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, ease: "power3.out" }, "-=1.1")
    .to(".hero__name .line > span", { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.1 }, "-=1.1")
    .fromTo(".hero__hello", { autoAlpha: 0, clipPath: "inset(0 100% 0 0)" }, { autoAlpha: 1, clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "power2.out" }, "-=0.8")
    .to([".hero__top", ".nav", ".hero__tagline", ".hero__scroll"], { autoAlpha: 1, duration: 0.8, stagger: 0.08 }, "-=1");
}

document.fonts.ready.then(() => {
  fitHeroWord();
  intro();
  ScrollTrigger.refresh();
});
window.addEventListener("resize", () => { fitHeroWord(); });

/* ---------- 5. Hero parallax saat scroll ---------- */
if (!REDUCE) {
  gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
    .to(".hero__word", { yPercent: 40, ease: "none" }, 0)
    .to(".hero__photo", { y: 120, scale: 0.94, ease: "none" }, 0)
    .to(".hero__name", { y: -60, autoAlpha: 0.2, ease: "none" }, 0);
}

/* ---------- 6. Nav: di desktop sembunyi saat scroll turun (di HP selalu tampil di bawah) ---------- */
const nav = $(".nav");
const navLinks = $(".nav__links");
const isMobile = () => window.innerWidth <= 860;
let lastY = 0;
let scrollIdle;
let navJumping = false; // true selama scroll otomatis karena menu ditekan
lenis.on("scroll", ({ scroll }) => {
  nav.classList.toggle("is-scrolled", scroll > 40);
  nav.classList.toggle("is-hidden", !isMobile() && scroll > lastY && scroll > 300);
  // di HP: kapsul transparan selama di-scroll, muncul lagi saat berhenti
  if (isMobile() && !navJumping && Math.abs(scroll - lastY) > 0.5) {
    nav.classList.add("is-scrolling");
    clearTimeout(scrollIdle);
    scrollIdle = setTimeout(() => nav.classList.remove("is-scrolling"), 260);
  }
  lastY = scroll;
});

/* ---------- 7. Menu aktif mengikuti section yang sedang dilihat ---------- */
const navItems = $$("a", navLinks).map((a) => ({ a, sec: $(a.getAttribute("href")) })).filter((x) => x.sec);
let activeId = null;
function updateActive() {
  const line = window.innerHeight * 0.5;
  let cur = null;
  navItems.forEach(({ sec }) => { if (sec.getBoundingClientRect().top <= line) cur = sec.id; });
  if (cur === activeId) return;
  activeId = cur;
  navItems.forEach(({ a, sec }) => {
    const on = sec.id === cur;
    a.classList.toggle("is-active", on);
    if (on && isMobile() && navLinks.classList.contains("is-overflow")) {
      navLinks.scrollTo({ left: a.offsetLeft - (navLinks.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
    }
  });
}
function checkOverflow() {
  navLinks.classList.remove("is-overflow");
  navLinks.classList.toggle("is-overflow", isMobile() && navLinks.scrollWidth > navLinks.clientWidth + 1);
}
lenis.on("scroll", updateActive);
window.addEventListener("resize", () => { checkOverflow(); activeId = null; updateActive(); });
document.fonts.ready.then(() => { checkOverflow(); updateActive(); });

/* ---------- 8. Link anchor pakai smooth scroll ---------- */
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const target = $(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    const fromNav = !!a.closest(".nav");
    if (fromNav) { navJumping = true; nav.classList.remove("is-scrolling"); clearTimeout(scrollIdle); }
    lenis.scrollTo(target, {
      offset: 0, duration: 1.4,
      onComplete: () => { if (fromNav) setTimeout(() => (navJumping = false), 100); },
    });
  })
);

/* ---------- 9. Marquee (makin cepat saat scroll) ---------- */
const marquee = gsap.to(".marquee__track", { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
if (!REDUCE) {
  ScrollTrigger.create({
    onUpdate: (self) => {
      const v = Math.min(Math.abs(self.getVelocity()) / 250, 6);
      gsap.to(marquee, { timeScale: 1 + v, duration: 0.2, overwrite: true });
      gsap.to(marquee, { timeScale: 1, duration: 1, delay: 0.2 });
    },
  });
} else marquee.pause();

/* ---------- 10. Tentang: kata menyala saat di-scroll ---------- */
const aboutText = $(".about__text");
aboutText.innerHTML = aboutText.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
if (!REDUCE) {
  gsap.to($$(".w", aboutText), {
    opacity: 1, stagger: 0.05, ease: "none",
    scrollTrigger: { trigger: aboutText, start: "top 80%", end: "bottom 45%", scrub: true },
  });
} else gsap.set($$(".w", aboutText), { opacity: 1 });

/* ---------- 10b. Video profil: mulai saat terlihat di layar + tombol suara ---------- */
{
  const box = $(".about__video");
  const iframe = $(".about__video iframe");
  const soundBtn = $(".about__video-sound");
  const send = (msg) => iframe.contentWindow && iframe.contentWindow.postMessage(JSON.stringify(msg), "*");
  const yt = (func, args = []) => send({ event: "command", func, args });
  let ready = false, inView = false, started = false;

  const play = () => {
    if (!ready || !inView) return;
    if (!started) { yt("seekTo", [0, true]); started = true; } // pertama kali tampil: mulai dari awal
    yt("mute"); yt("playVideo");
    if (soundBtn && soundBtn.getAttribute("aria-pressed") === "true") yt("unMute");
  };

  if (box && iframe) {
    window.addEventListener("message", (e) => {
      let host; try { host = new URL(e.origin).hostname; } catch { return; }
      if (!/youtube(-nocookie)?\.com$/.test(host)) return;
      let data; try { data = JSON.parse(e.data); } catch { return; }
      if (data.event === "onReady" || data.event === "initialDelivery") { ready = true; play(); }
      const state = data.event === "onStateChange" ? data.info : data.info && data.info.playerState;
      if (state === undefined || state === null) return;
      box.classList.toggle("is-playing", state === 1);
      // selesai / jeda tak sengaja saat masih terlihat → putar lagi
      if (inView && (state === 0 || state === 2 || state === 5)) yt("playVideo");
    });
    iframe.addEventListener("load", () => {
      send({ event: "listening", id: "profil", channel: "widget" });
      ready = true; play();
    });
    // mulai hanya ketika video sudah terlihat; jeda saat keluar layar
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) play(); else yt("pauseVideo");
    }, { threshold: 0.5 }).observe(box);

    soundBtn && soundBtn.addEventListener("click", () => {
      const on = soundBtn.getAttribute("aria-pressed") !== "true";
      yt(on ? "unMute" : "mute");
      if (on) { yt("setVolume", [80]); yt("playVideo"); }
      soundBtn.setAttribute("aria-pressed", on);
      soundBtn.setAttribute("aria-label", on ? "Matikan suara" : "Nyalakan suara");
    });
  }
}

/* ---------- 11. Judul: huruf naik satu per satu ---------- */
$$(".split-chars").forEach((el) => {
  const html = el.innerHTML;
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  el.innerHTML = "";
  tmp.childNodes.forEach((n) => {
    const holder = n.nodeName === "EM" ? document.createElement("em") : document.createDocumentFragment();
    [...n.textContent].forEach((ch) => {
      const w = document.createElement("span"); w.className = "c-wrap";
      const c = document.createElement("span"); c.className = "c";
      c.textContent = ch === " " ? " " : ch;
      w.appendChild(c); holder.appendChild(w);
    });
    el.appendChild(holder);
  });
  if (REDUCE) return;
  gsap.from($$(".c", el), {
    yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.03,
    scrollTrigger: { trigger: el, start: "top 85%" },
  });
});

/* ---------- 12. Elemen muncul saat di-scroll ---------- */
if (!REDUCE) {
  gsap.set(".reveal", { y: 70, autoAlpha: 0 });
  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1.1, ease: "power3.out", stagger: 0.12 }),
  });
}

/* ---------- 12b. Ikon keahlian muncul berurutan ---------- */
if (!REDUCE) {
  $$(".skills").forEach((list) => {
    gsap.from($$("li", list), {
      y: 30, autoAlpha: 0, scale: 0.85, duration: 0.7, ease: "back.out(1.7)", stagger: 0.07,
      scrollTrigger: { trigger: list, start: "top 88%" },
    });
  });
}

/* ---------- 13. Experience: poster berjalan otomatis (infinite) ---------- */
const posterTrack = $(".experience__track");
if (!REDUCE) {
  // gandakan poster supaya putarannya tanpa jeda
  $$(".poster", posterTrack).forEach((p) => {
    const clone = p.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    posterTrack.appendChild(clone);
  });
  const posterLoop = gsap.to(posterTrack, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
  // pelan saat disentuh / di-hover, jalan lagi saat dilepas
  const slow = () => gsap.to(posterLoop, { timeScale: 0, duration: 0.6, overwrite: true });
  const go = () => gsap.to(posterLoop, { timeScale: 1, duration: 0.8, overwrite: true });
  posterTrack.addEventListener("mouseenter", slow);
  posterTrack.addEventListener("mouseleave", go);
  posterTrack.addEventListener("touchstart", slow, { passive: true });
  posterTrack.addEventListener("touchend", () => setTimeout(go, 1200));
  // ikut makin cepat saat halaman di-scroll
  ScrollTrigger.create({
    trigger: ".experience", start: "top bottom", end: "bottom top",
    onUpdate: (self) => {
      if (posterTrack.matches(":hover")) return;
      const v = Math.min(Math.abs(self.getVelocity()) / 400, 4);
      gsap.to(posterLoop, { timeScale: 1 + v, duration: 0.3, overwrite: true });
      gsap.to(posterLoop, { timeScale: 1, duration: 1.2, delay: 0.3 });
    },
  });
  // pause saat section tidak terlihat (hemat baterai)
  ScrollTrigger.create({
    trigger: ".experience", start: "top bottom", end: "bottom top",
    onToggle: (self) => (self.isActive ? posterLoop.play() : posterLoop.pause()),
  });
  gsap.from(".experience__marquee", {
    y: 80, autoAlpha: 0, duration: 1.2, ease: "power3.out",
    scrollTrigger: { trigger: ".experience__marquee", start: "top 88%" },
  });
}

/* ---------- 14. Kontak: tombol magnetik ---------- */
if (FINE_POINTER && !REDUCE) {
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: "power3.out" });
    });
    btn.addEventListener("mouseleave", () => gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" }));
  });
}

/* ---------- 15. Kursor custom ---------- */
if (FINE_POINTER) {
  const cursor = $(".cursor");
  const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3.out" });
  const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3.out" });
  window.addEventListener("mousemove", (e) => { xTo(e.clientX); yTo(e.clientY); });
  $$("a, button, .tile, .poster, .cert").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-big"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-big"));
  });
}

/* ---------- 16. Lightbox untuk desain & poster ---------- */
const lb = $(".lightbox");
const lbImg = $("img", lb);
function closeLb() { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); lenis.start(); }
document.addEventListener("click", (e) => {
  const el = e.target.closest(".tile, .poster, .cert");
  if (!el) return;
  {
    const img = $(".slot-img", el);
    if (!img || img.classList.contains("is-missing")) return;
    lbImg.src = img.src; lbImg.alt = img.alt;
    lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); lenis.stop();
  }
});
lb.addEventListener("click", (e) => { if (e.target !== lbImg) closeLb(); });
window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });
