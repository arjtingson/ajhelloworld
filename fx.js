/* Shared motion for every page: smoothed parallax, word reveals,
   cursor, header behaviour, menu, page curtain. No libraries. */
(() => {
  "use strict";

  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const FX = (window.FX = { reduce, fine, $, $$, lerp, clamp, esc, tasks: [], vel: 0 });

  let vh = innerHeight;
  let raf = 0;
  let lastY = scrollY;

  /* ---------- one frame loop, only runs while something is moving ---------- */
  FX.wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  FX.addTask = fn => { FX.tasks.push(fn); FX.wake(); };

  function frame() {
    raf = 0;
    const y = scrollY;
    FX.vel = lerp(FX.vel, y - lastY, 0.18);
    lastY = y;
    let busy = Math.abs(FX.vel) > 0.08;
    for (const t of FX.tasks) if (t(y, FX.vel)) busy = true;
    if (busy) raf = requestAnimationFrame(frame);
  }

  addEventListener("scroll", FX.wake, { passive: true });
  addEventListener("resize", () => { vh = innerHeight; fitHero(); FX.wake(); });

  /* ---------- reveal on view ---------- */
  const io = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }),
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );

  function split(el) {
    if (el._split) return;
    el._split = true;
    const text = el.textContent.trim();
    el.innerHTML = text.split(/\s+/).map((w, i) =>
      `<span class="w"><span class="wi" style="--i:${i}">${esc(w)}</span></span>`
    ).join(" ");
  }

  /* ---------- smoothed parallax: any element with data-speed ---------- */
  const px = [];
  function scanParallax(root) {
    $$("[data-speed]", root).forEach(el => {
      if (el._px) return;
      el._px = { s: parseFloat(el.dataset.speed) || 0, c: 0, init: false };
      px.push(el);
    });
  }
  FX.addTask(() => {
    if (reduce || !px.length) return false;
    const rects = px.map(el => el.getBoundingClientRect());
    let busy = false;
    px.forEach((el, i) => {
      const r = rects[i], o = el._px;
      if (r.bottom < -500 || r.top > vh + 500) return;
      const mid = r.top - o.c + r.height / 2;
      const target = -(mid - vh / 2) * o.s;
      if (!o.init) { o.c = target; o.init = true; } else o.c = lerp(o.c, target, 0.12);
      if (Math.abs(target - o.c) > 0.05) busy = true;
      el.style.translate = `0 ${o.c.toFixed(2)}px`;
    });
    return busy;
  });

  FX.scan = (root = document) => {
    if (FX.initFill) FX.initFill(root);
    $$("[data-split]", root).forEach(el => {
      split(el);
      if (reduce) el.classList.add("in");
      else if (!el.hasAttribute("data-hero")) io.observe(el);
    });
    $$("[data-wipe],[data-line],[data-reveal]", root).forEach(el => {
      if (reduce) el.classList.add("in"); else io.observe(el);
    });
    scanParallax(root);
    FX.wake();
  };

  /* ---------- header, progress, menu ---------- */
  const header = $(".top");
  const progress = $(".progress");
  const contact = $(".contact");
  const menuBtn = $(".menu-btn");
  let prevY = scrollY;

  function onScroll() {
    const y = scrollY;
    header.classList.toggle("scrolled", y > 10);
    if (!document.body.classList.contains("menu-open")) {
      const dy = y - prevY;
      if (y > vh * 0.6 && dy > 2) header.classList.add("hide");
      else if (dy < -2 || y <= vh * 0.6) header.classList.remove("hide");
    }
    prevY = y;
    const max = doc.scrollHeight - innerHeight;
    progress.style.setProperty("--p", max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0);
    header.classList.toggle("dark", !!contact && contact.getBoundingClientRect().top < 36);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const mnav = document.createElement("nav");
  mnav.className = "mnav";
  mnav.setAttribute("aria-label", "Mobile");
  mnav.innerHTML = $$(".top nav a").map((a, i) =>
    `<a href="${a.getAttribute("href")}" style="--i:${i}">${esc(a.textContent)}</a>`
  ).join("");
  document.body.append(mnav);

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    doc.classList.toggle("menu-lock", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
    header.classList.remove("hide");
  }
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  mnav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  /* ---------- page curtain between pages ---------- */
  const curtain = $(".curtain");
  function leavePage(href) {
    if (reduce) { location.href = href; return; }
    try { sessionStorage.setItem("ct", "1"); } catch (e) {}
    curtain.style.transition = "none";
    curtain.classList.remove("leave");
    void curtain.offsetWidth;
    curtain.style.transition = "";
    curtain.classList.add("go");
    setTimeout(() => { location.href = href; }, 760);
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (!/^(https?:|file:)$/.test(u.protocol)) return;
    if (u.protocol !== location.protocol || u.host !== location.host) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    e.preventDefault();
    leavePage(u.href);
  });
  addEventListener("pageshow", e => {
    if (e.persisted) { curtain.classList.remove("go", "leave"); }
  });

  /* ---------- cursor (mouse only, no text) and magnets ---------- */
  if (fine && !reduce) {
    const c = document.createElement("div");
    c.className = "cursor";
    c.innerHTML = "<span></span>";
    document.body.append(c);
    let tx = -100, ty = -100, cx = -100, cy = -100, shown = false;

    addEventListener("mousemove", e => {
      tx = e.clientX; ty = e.clientY;
      if (!shown) { cx = tx; cy = ty; shown = true; c.classList.add("show"); }
      FX.wake();
    });
    doc.addEventListener("mouseleave", () => { shown = false; c.classList.remove("show"); });
    document.addEventListener("mouseover", e => {
      c.classList.toggle("link", !!e.target.closest("a, button, [role=button]"));
      c.classList.toggle("dark", !!e.target.closest(".contact, footer, .lightbox, .viewer, .mnav"));
    });
    FX.addTask(() => {
      cx = lerp(cx, tx, 0.2);
      cy = lerp(cy, ty, 0.2);
      c.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      return Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3;
    });

    addEventListener("mousemove", e => {
      $$("[data-magnet]").forEach(el => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const near = Math.abs(dx) < r.width / 2 + 90 && Math.abs(dy) < r.height / 2 + 90;
        el.style.translate = near ? `${(dx * 0.1).toFixed(1)}px ${(dy * 0.25).toFixed(1)}px` : "";
      });
    });
  }

  /* ---------- hero: layered name and photo ---------- */
  const stage = $(".stage");
  function fitHero() {
    if (!stage) return;
    stage.style.setProperty("--fit", 1);
    const avail = innerWidth * 0.94;
    const widest = Math.max(...$$(".li", stage).map(el => el.offsetWidth));
    if (widest > avail) stage.style.setProperty("--fit", (avail / widest).toFixed(3));
  }

  if (stage && !reduce) {
    const back = $(".line.back", stage);
    const front = $(".line.front", stage);
    const cutout = $(".cutout", stage);
    let mx = 0, my = 0, cmx = 0, cmy = 0;
    addEventListener("mousemove", e => {
      mx = (e.clientX / innerWidth - 0.5) * 2;
      my = (e.clientY / innerHeight - 0.5) * 2;
      FX.wake();
    });
    FX.addTask(y => {
      cmx = lerp(cmx, mx, 0.06);
      cmy = lerp(cmy, my, 0.06);
      if (y > vh * 1.4) return false;
      const s = Math.min(y, vh * 1.2);
      back.style.translate = `${(s * 0.22 - cmx * 5).toFixed(1)}px ${(s * 0.34 - cmy * 3).toFixed(1)}px`;
      cutout.style.translate = `${(-cmx * 10).toFixed(1)}px ${(s * 0.1 - cmy * 6).toFixed(1)}px`;
      front.style.translate = `${(-s * 0.3 - cmx * 20).toFixed(1)}px ${(-s * 0.08 - cmy * 9).toFixed(1)}px`;
      return Math.abs(mx - cmx) + Math.abs(my - cmy) > 0.004;
    });
  }

  /* ---------- copy: words light up as you scroll (any [data-fill]) ---------- */
  const fills = [];
  const MIN = 0.16;
  function paintFill(f) {
    const n = f.spans.length;
    f.spans.forEach((s, i) => {
      s.style.opacity = (MIN + (f.max - MIN) * clamp(f.cur * (n + 2) - i, 0, 1)).toFixed(3);
    });
  }
  function initFill(root) {
    $$("[data-fill]", root).forEach(el => {
      if (el._fill) return;
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map(w => `<span>${esc(w)}</span>`).join(" ");
      const f = { el, spans: $$("span", el), max: parseFloat(el.dataset.fill) || 1, cur: reduce ? 1 : 0 };
      el._fill = f;
      fills.push(f);
      paintFill(f);
    });
  }
  FX.initFill = initFill;
  if (!reduce) {
    FX.addTask(() => {
      if (!fills.length) return false;
      const rects = fills.map(f => f.el.getBoundingClientRect());
      let busy = false;
      fills.forEach((f, i) => {
        const r = rects[i];
        const target = clamp((vh * 0.9 - r.top) / (r.height + vh * 0.3), 0, 1);
        if (Math.abs(target - f.cur) < 0.001) return;
        f.cur = lerp(f.cur, target, 0.12);
        paintFill(f);
        busy = true;
      });
      return busy;
    });
  }

  /* ---------- contact: top corners flatten as it arrives ---------- */
  if (contact && !reduce) {
    FX.addTask(() => {
      const t = contact.getBoundingClientRect().top;
      const p = clamp(1 - t / vh, 0, 1);
      contact.style.setProperty("--r", (innerWidth * 0.08 * (1 - p)).toFixed(1) + "px");
      return false;
    });
  }

  /* ---------- start: wait for fonts, lift the curtain, run the intro ---------- */
  function ready() {
    document.body.classList.add("ready");
    $$("[data-hero], [data-hero-fade]").forEach(el => el.classList.add("in"));
  }

  FX.start = () => {
    FX.scan();
    const fonts = document.fonts && document.fonts.ready
      ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))])
      : Promise.resolve();
    fonts.then(() => requestAnimationFrame(() => {
      fitHero();
      if (doc.classList.contains("arrive")) {
        doc.classList.remove("arrive");
        curtain.classList.add("leave");
        curtain.addEventListener("transitionend", () => {
          curtain.style.transition = "none";
          curtain.classList.remove("leave");
          void curtain.offsetWidth;
          curtain.style.transition = "";
        }, { once: true });
        setTimeout(ready, 420);
      } else {
        setTimeout(ready, reduce ? 0 : 60);
      }
    }));
  };
})();
