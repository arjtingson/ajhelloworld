const shots = (name, n = 8) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}.png`);

window.PROJECTS = [
  {
    id: "kimfresh-web",
    title: "KIMFRESH Website",
    category: "Website Design",
    text: "A capstone project in which I served as Project Manager and UI/UX Designer. I am particularly proud of the final design, especially its color palette.",
    images: shots("kimfresh-web")
  },
  {
    id: "barangay-links",
    title: "Barangay Links",
    category: "Website Design",
    text: "Case study to be published soon.",
    images: shots("barangay-links")
  },
  {
    id: "kimfresh-app",
    title: "KIMFRESH Mobile App",
    category: "Mobile Application Design",
    text: "A capstone project in which I served as Project Manager and UI/UX Designer. I am particularly proud of the final design, especially its color palette.",
    portrait: true,
    images: shots("kimfresh-app")
  },
  {
    id: "eztrip",
    title: "EZTRIP",
    category: "Mobile Application Design",
    text: "Case study to be published soon.",
    portrait: true,
    images: shots("eztrip")
  },
  {
    id: "furrpet",
    title: "FurrPet",
    category: "Mobile Application Design",
    text: "Case study to be published soon.",
    portrait: true,
    images: shots("furrpet")
  },
  {
    id: "nightosphere",
    title: "Nightosphere",
    category: "Infographic",
    text: "Case study to be published soon.",
    images: shots("nightosphere")
  }
];

;
(() => {
  "use strict";

  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const $ = (s, r =document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const FX = (window.FX = { reduce, fine, $, $$, lerp, clamp, esc, tasks: [], vel: 0 });

  // Keep image boxes stable and show a shimmer until each image is ready.
  const prepareImage = img => {
    if (!(img instanceof HTMLImageElement) || img.dataset.skeletonReady) return;
    img.dataset.skeletonReady = "1";
    img.classList.add("skeleton-image");
    const finish = () => {
      img.classList.remove("is-failed");
      img.classList.add("is-loaded");
      const holder = img.closest(".pc-media, figure, .photo-side");
      if (holder) holder.classList.add("is-loaded");
      if (holder) holder.classList.remove("is-loading");
    };
    const fail = () => {
      img.classList.remove("is-loaded");
      img.classList.add("is-failed");
      const holder = img.closest(".pc-media, figure, .photo-side");
      if (holder) holder.classList.remove("is-loading");
    };
    img.addEventListener("load", finish, { once: true });
    img.addEventListener("error", fail, { once: true });
    if (img.complete) {
      if (img.naturalWidth > 0) finish();
      else if (img.currentSrc || img.src) fail();
    }
  };
  document.querySelectorAll("img").forEach(prepareImage);
  new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType !== 1) return;
      if (node.matches?.("img")) prepareImage(node);
      node.querySelectorAll?.("img").forEach(prepareImage);
    }));
  }).observe(document.documentElement, { childList: true, subtree: true });


  let vh = innerHeight;
  let raf = 0;
  let lastY = scrollY;

  FX.wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  FX.addTask = fn => {
    FX.tasks.push(fn);
    FX.wake();
  };

  function frame() {
    raf = 0;
    const y = scrollY;
    FX.vel = lerp(FX.vel, y - lastY, 0.18);
    lastY = y;

    let busy = Math.abs(FX.vel) > 0.08;
    for (const t of FX.tasks) {
      if (t(y, FX.vel)) busy = true;
    }

    if (busy) raf = requestAnimationFrame(frame);
  }

  addEventListener("scroll", FX.wake, { passive: true });
  addEventListener("resize", () => {
    vh = innerHeight;
    fitHero();
    FX.wake();
  });

  const io = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );

  function split(el) {
    if (el._split) return;
    el._split = true;
    const text = el.textContent.trim();
    el.innerHTML = text
      .split(/\s+/)
      .map((w, i) => `<span class="w"><span class="wi" style="--i:${i}">${esc(w)}</span></span>`)
      .join(" ");
  }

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
      const r = rects[i];
      const o = el._px;
      if (r.bottom < -500 || r.top > vh + 500) return;

      const mid = r.top - o.c + r.height / 2;
      const target = -(mid - vh / 2) * o.s;

      if (!o.init) {
        o.c = target;
        o.init = true;
      } else {
        o.c = lerp(o.c, target, 0.12);
      }

      if (Math.abs(target - o.c) > 0.05) busy = true;
      el.style.translate = `0 ${o.c.toFixed(2)}px`;
    });

    return busy;
  });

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
      const f = {
        el,
        spans: $$("span", el),
        max: parseFloat(el.dataset.fill) || 1,
        cur: reduce ? 1 : 0
      };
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

  FX.scan = (root = document) => {
    if (FX.initFill) FX.initFill(root);

    $$("[data-split]", root).forEach(el => {
      split(el);
      if (reduce) el.classList.add("in");
      else if (!el.hasAttribute("data-hero")) io.observe(el);
    });

    $$("[data-wipe],[data-line],[data-reveal]", root).forEach(el => {
      if (reduce) el.classList.add("in");
      else io.observe(el);
    });

    scanParallax(root);
    FX.wake();
  };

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
  mnav.innerHTML = $$(".top nav a")
    .map((a, i) => `<a href="${a.getAttribute("href")}" style="--i:${i}">${esc(a.textContent)}</a>`)
    .join("");
  document.body.append(mnav);

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    doc.classList.toggle("menu-lock", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
    header.classList.remove("hide");
  }

  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  mnav.addEventListener("click", e => {
    if (e.target.closest("a")) setMenu(false);
  });
  addEventListener("keydown", e => {
    if (e.key === "Escape") setMenu(false);
  });

  const curtain = $(".curtain");

  function leavePage(href) {
    if (reduce) {
      location.href = href;
      return;
    }

    try {
      sessionStorage.setItem("ct", "1");
    } catch (e) {}

    curtain.style.transition = "none";
    curtain.classList.remove("leave");
    void curtain.offsetWidth;
    curtain.style.transition = "";
    curtain.classList.add("go");
    setTimeout(() => {
      location.href = href;
    }, 760);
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
    if (e.persisted) curtain.classList.remove("go", "leave");
  });

  if (fine && !reduce) {
    const c = document.createElement("div");
    c.className = "cursor";
    c.innerHTML = "<span></span>";
    document.body.append(c);

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let shown = false;

    addEventListener("mousemove", e => {
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        cx = tx;
        cy = ty;
        shown = true;
        c.classList.add("show");
      }
      FX.wake();

      $$("[data-magnet]").forEach(el => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const near = Math.abs(dx) < r.width / 2 + 90 && Math.abs(dy) < r.height / 2 + 90;
        el.style.translate = near ? `${(dx * 0.1).toFixed(1)}px ${(dy * 0.25).toFixed(1)}px` : "";
      });
    });

    doc.addEventListener("mouseleave", () => {
      shown = false;
      c.classList.remove("show");
    });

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
  }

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
    let mx = 0;
    let my = 0;
    let cmx = 0;
    let cmy = 0;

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

  if (contact && !reduce) {
    FX.addTask(() => {
      const t = contact.getBoundingClientRect().top;
      const p = clamp(1 - t / vh, 0, 1);
      contact.style.setProperty("--r", (innerWidth * 0.08 * (1 - p)).toFixed(1) + "px");
      return false;
    });
  }

  function ready() {
    document.body.classList.add("ready");
    $$("[data-hero], [data-hero-fade]").forEach(el => el.classList.add("in"));
  }

  FX.start = () => {
    FX.scan();

    const fonts =
      document.fonts && document.fonts.ready
        ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))])
        : Promise.resolve();

    fonts.then(() =>
      requestAnimationFrame(() => {
        fitHero();
        if (doc.classList.contains("arrive")) {
          doc.classList.remove("arrive");
          curtain.classList.add("leave");
          curtain.addEventListener(
            "transitionend",
            () => {
              curtain.style.transition = "none";
              curtain.classList.remove("leave");
              void curtain.offsetWidth;
              curtain.style.transition = "";
            },
            { once: true }
          );
          setTimeout(ready, 420);
        } else {
          setTimeout(ready, reduce ? 0 : 60);
        }
      })
    );
  };
})();
;
const { $, $$, lerp, clamp, esc, reduce, fine } = FX;

const links = $$(".top nav a");
const sections = $$("main section");

const spy = new IntersectionObserver(
  entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

sections.forEach(s => spy.observe(s));

const badge = $(".badge");
const hang = $(".hang");
const lanyard = $(".lanyard");
lanyard.dataset.reveal = "";

const flipBadge = () => badge.classList.toggle("flipped");

badge.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    flipBadge();
  }
});

if (reduce) {
  badge.addEventListener("click", flipBadge);
} else {
  let ang = 0;
  let av = 0;
  let str = 1;
  let sv = 0;
  let dragging = false;
  let running = false;
  let last = 0;
  let moved = false;
  let pid = null;
  let ax = 0;
  let ay = 0;
  let gy = 1;
  let sx = 0;
  let sy = 0;

  const GRAV = 26;
  const DAMP = 1.5;
  const K = 170;
  const KD = 8;

  const paint = () => {
    hang.style.transform = `rotate(${ang.toFixed(4)}rad) scale(${(1 / Math.sqrt(str)).toFixed(4)}, ${str.toFixed(4)})`;
  };

  function frame(t) {
    const dt = Math.min((t - last) / 1000 || 0.016, 1 / 30);
    last = t;

    if (!dragging) {
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        av += (-GRAV * Math.sin(ang) - DAMP * av) * h;
        ang += av * h;
        sv += (-K * (str - 1) - KD * sv) * h;
        str += sv * h;
      }
    }

    paint();

    const live =
      dragging ||
      Math.abs(ang) > 0.002 ||
      Math.abs(av) > 0.02 ||
      Math.abs(str - 1) > 0.002 ||
      Math.abs(sv) > 0.02;

    if (live) {
      requestAnimationFrame(frame);
    } else {
      running = false;
      ang = 0;
      av = 0;
      sv = 0;
      str = 1;
      paint();
    }
  }

  const run = () => {
    if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  };

  badge.addEventListener("pointerdown", e => {
    if (e.button > 0) return;

    const lr = lanyard.getBoundingClientRect();
    ax = lr.left + lr.width / 2;
    ay = lr.top;
    gy = Math.max(60, e.clientY - ay);
    sx = e.clientX;
    sy = e.clientY;
    dragging = true;
    moved = false;
    pid = e.pointerId;
    badge.setPointerCapture(pid);
    av = 0;
    sv = 0;
    run();
  });

  badge.addEventListener("pointermove", e => {
    if (!dragging || e.pointerId !== pid) return;

    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) moved = true;

    const vx = e.clientX - ax;
    const vy = Math.max(20, e.clientY - ay);
    const nAng = clamp(-Math.atan2(vx, vy), -1.35, 1.35);
    const over = Math.hypot(vx, vy) / gy - 1;
    const nStr = over > 0 ? 1 + 0.55 * (1 - Math.exp(-over * 1.6)) : 1;
    const dt = Math.max(0.008, (e.timeStamp - (badge._t || e.timeStamp - 16)) / 1000);

    badge._t = e.timeStamp;
    av = lerp(av, clamp((nAng - ang) / dt, -14, 14), 0.4);
    sv = lerp(sv, clamp((nStr - str) / dt, -10, 10), 0.4);
    ang = nAng;
    str = nStr;
  });

  const release = e => {
    if (!dragging || e.pointerId !== pid) return;
    dragging = false;
    if (badge.hasPointerCapture(pid)) badge.releasePointerCapture(pid);
    if (!moved && e.type === "pointerup") flipBadge();
    run();
  };

  badge.addEventListener("pointerup", release);
  badge.addEventListener("pointercancel", release);
}

const grid = $(".work-grid");
const filterBar = $(".filters");
grid.dataset.reveal = "";

const kindOf = c => (/mobile/i.test(c) ? "mobile" : /info/i.test(c) ? "info" : "web");

const mock = k =>
  k === "mobile"
    ? '<span class="dev dev-mobile"><span class="screen"><b class="a h"></b><b class="r"></b><b class="r"></b></span></span>'
    : k === "info"
    ? '<span class="dev dev-info"><span class="screen"><b class="a h"></b><b class="c"></b><b class="r"></b><b class="r"></b></span></span>'
    : '<span class="dev dev-web"><span class="screen"><b class="a h"></b><span class="r"><b></b><b></b><b></b></span></span></span>';

PROJECTS.forEach((p, n) => {
  const li = document.createElement("li");
  li.className = "pc-wrap";
  li.dataset.cat = p.category;
  li.style.setProperty("--i", n);

  const soon = /soon/i.test(p.text);
  const kind = kindOf(p.category);

  li.innerHTML = `<a class="pc" data-k="${kind}" href="project.html?p=${esc(p.id)}">
    <span class="pc-media"><span class="num">${String(n + 1).padStart(2, "0")}</span>${mock(kind)}</span>
    <span class="pc-body">
      <h3>${esc(p.title)}</h3>
      <span class="tags"><span class="tag">${esc(p.category)}</span>${soon ? '<span class="tag soon">Coming soon</span>' : ""}</span>
      <span class="go">${soon ? "Preview" : "View case study"}</span>
    </span></a>`;

  grid.append(li);

  const media = $(".pc-media", li);
  media.classList.add("is-loading");
  const probe = new Image();
  probe.onload = () => {
    media.classList.remove("is-loading");
    media.classList.add("is-loaded");
    probe.alt = "";
    if (kind === "mobile") {
      $(".screen", li).replaceChildren(probe);
    } else {
      const m = $(".pc-media", li);
      m.classList.add("has-cover");
      m.append(probe);
    }
  };
  probe.onerror = () => { media.classList.remove("is-loading"); };
  probe.src = "assets/work/" + p.images[0];
});

const cats = ["All", ...new Set(PROJECTS.map(p => p.category))];
filterBar.innerHTML = cats
  .map(
    (c, i) =>
      `<button type="button" class="${i ? "" : "on"}" data-c="${esc(c)}">${esc(c)}<b>${
        c === "All" ? PROJECTS.length : PROJECTS.filter(p => p.category === c).length
      }</b></button>`
  )
  .join("");

filterBar.addEventListener("click", e => {
  const b = e.target.closest("button[data-c]");
  if (!b) return;

  filterBar.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));

  let n = 0;
  $$(".pc-wrap", grid).forEach(li => {
    li.hidden = b.dataset.c !== "All" && li.dataset.cat !== b.dataset.c;
    if (!li.hidden) li.style.setProperty("--i", n++);
  });
});

const itsAlbum = {
  title: "ITS, College of Computing Studies",
  tag: "2025 \u2013 2026",
  role: "Online Manager and Layout Artist",
  text: "A few memorable moments with the team.",
  base: "assets/community/",
  photos: [
    { file: "its-1.jpg", thumb: "its-1-thumb.jpg", caption: "Group photo at the CCS Expo." },
    { file: "its-2.jpg", thumb: "its-2-thumb.jpg", caption: "The team together outdoors." },
    { file: "its-3.jpg", thumb: "its-3-thumb.jpg", caption: "Preparing materials for an event." },
    { file: "its-4.jpg", thumb: "its-4-thumb.jpg", caption: "Carrying supplies along the hallway." },
    { file: "its-5.jpg", thumb: "its-5-thumb.jpg", caption: "Refreshments prepared for guests." },
    { file: "its-6.jpg", thumb: "its-6-thumb.jpg", caption: "The officers with their certificates of recognition." }
  ]
};

const gdgAlbum = {
  title: "Google Developer Groups Bacolod",
  tag: "2026 \u2013 present",
  role: "Development Team Member",
  text: "Working alongside fellow student developers on GDG Bacolod community events.",
  base: "assets/community/",
  photos: [
    { file: "gdg-1.jpg", thumb: "gdg-1-thumb.jpg", caption: "DevFest Bacolod 2026 group photo." }
  ]
};

const albums = { its: itsAlbum, gdg: gdgAlbum };

const box = document.createElement("div");
box.className = "lightbox";
box.hidden = true;
box.innerHTML = `
  <div class="sheet" role="dialog" aria-modal="true" aria-label="Photo preview">
    <button class="x" aria-label="Close preview">&times;</button>
    <div class="photo-side">
      <img class="photo-big" alt="">
      <p class="soon">Photos will be added soon.</p>
      <button class="nav prev" aria-label="Previous photo">&lsaquo;</button>
      <button class="nav next" aria-label="Next photo">&rsaquo;</button>
    </div>
    <div class="info">
      <span class="chip"></span>
      <h3></h3>
      <p class="role"></p>
      <p class="text"></p>
      <p class="caption"></p>
      <div class="thumbs"></div>
      <p class="counter"></p>
    </div>
  </div>`;
document.body.append(box);

const sheet = $(".sheet", box);
const photoSide = $(".photo-side", box);
const big = $(".photo-big", box);
const chip = $(".chip", box);
const title = $("h3", box);
const role = $(".role", box);
const text = $(".text", box);
const caption = $(".caption", box);
const thumbs = $(".thumbs", box);
const counter = $(".counter", box);

let current;
let index = 0;
let opener;
let touchX = 0;

big.addEventListener("error", () => sheet.classList.add("nopic"));

function show(i) {
  index = (i + current.photos.length) % current.photos.length;
  const photo = current.photos[index];

  sheet.classList.remove("nopic");
  big.src = current.base + photo.file;
  big.alt = photo.caption || current.title + " photo " + (index + 1);
  caption.textContent = photo.caption || "";
  caption.hidden = !photo.caption;
  counter.textContent = "Photo " + (index + 1) + " of " + current.photos.length;
  thumbs.querySelectorAll("button").forEach((t, n) => t.classList.toggle("on", n === index));

  new Image().src = current.base + current.photos[(index + 1) % current.photos.length].file;
}

function openBox(p) {
  current = {
    title: p.title,
    tag: p.tag,
    role: p.role,
    text: p.text,
    base: p.base,
    photos: p.photos
  };

  chip.textContent = current.tag || "";
  chip.hidden = !current.tag;
  title.textContent = current.title;
  role.textContent = current.role || "";
  role.hidden = !current.role;
  text.textContent = current.text;

  thumbs.innerHTML = current.photos
    .map(
      (ph, n) =>
        `<button type="button" aria-label="Show photo ${n + 1}"><img src="${
          current.base + (ph.thumb || ph.file)
        }" alt=""></button>`
    )
    .join("");

  box.classList.toggle("single", current.photos.length === 1);
  opener = document.activeElement;
  show(0);
  box.hidden = false;
  document.documentElement.style.overflow = "hidden";
  $(".x", box).focus();
}

function closeBox() {
  box.hidden = true;
  document.documentElement.style.overflow = "";
  if (opener) opener.focus();
}

box.addEventListener("click", e => {
  e.stopPropagation();
  if (e.target === box || e.target.closest(".x")) closeBox();
  if (e.target.closest(".prev")) show(index - 1);
  if (e.target.closest(".next")) show(index + 1);

  const thumb = e.target.closest(".thumbs button");
  if (thumb) show([...thumbs.children].indexOf(thumb));
});

addEventListener("keydown", e => {
  if (box.hidden) return;
  if (e.key === "Escape") closeBox();
  if (e.key === "ArrowLeft") show(index - 1);
  if (e.key === "ArrowRight") show(index + 1);
});

photoSide.addEventListener(
  "touchstart",
  e => {
    touchX = e.touches[0].clientX;
  },
  { passive: true }
);

photoSide.addEventListener(
  "touchend",
  e => {
    const moved = e.changedTouches[0].clientX - touchX;
    if (Math.abs(moved) > 50) show(index + (moved < 0 ? 1 : -1));
  },
  { passive: true }
);

$$(".org-img").forEach(b => b.addEventListener("click", () => openBox(albums[b.dataset.album])));

const typed = $(".typed");
if (typed && !reduce) {
  const words = ["look twice", "smile", "stay a little longer", "come back"];
  let w = 0;
  let n = words[0].length;
  let erasing = false;

  const tick = () => {
    const word = words[w];
    typed.textContent = word.slice(0, n);

    if (!erasing && n === word.length) {
      erasing = true;
      return setTimeout(tick, 1900);
    }

    if (erasing && n === 0) {
      erasing = false;
      w = (w + 1) % words.length;
      return setTimeout(tick, 350);
    }

    n += erasing ? -1 : 1;
    setTimeout(tick, erasing ? 35 : 80);
  };

  setTimeout(tick, 2200);
}

const heroEl = $(".hero");
if (heroEl && fine && !reduce) {
  heroEl.addEventListener("mousemove", e => {
    const r = heroEl.getBoundingClientRect();
    heroEl.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    heroEl.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
}

if (fine && !reduce) {
  $$(".pc").forEach(card => {
    card.addEventListener("mousemove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(
        x * 10
      ).toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

$$(".stat b").forEach(b => {
  const to = +b.dataset.to;
  if (reduce) {
    b.textContent = to;
    return;
  }

  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    let n = 0;
    const t = setInterval(() => {
      b.textContent = ++n;
      if (n >= to) clearInterval(t);
    }, 160);
  }).observe(b);
});

FX.start();