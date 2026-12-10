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

  const probe = new Image();
  probe.onload = () => {
    probe.alt = "";
    if (kind === "mobile") {
      $(".screen", li).replaceChildren(probe);
    } else {
      const m = $(".pc-media", li);
      m.classList.add("has-cover");
      m.append(probe);
    }
  };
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