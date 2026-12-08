const colors = ["#f96015", "#d52518", "#18542a", "#9abc05", "#ffc926"];

document.querySelectorAll(".word").forEach((word, w) => {
  const letters = word.textContent.trim().split("");
  word.innerHTML = letters
    .map((l, i) => `<i style="--n:${i + w * 7};color:${colors[(i + w * 2) % colors.length]}">${l}</i>`)
    .join("");
});

document.querySelectorAll(".word i").forEach(l => {
  l.addEventListener("pointerdown", () => {
    l.classList.remove("hop");
    void l.offsetWidth;
    l.classList.add("hop");
  });
  l.addEventListener("animationend", e => e.animationName === "bounce" && l.classList.remove("hop"));
});

const links = document.querySelectorAll("nav a");
const sections = document.querySelectorAll("main section");
const spy = new IntersectionObserver(
  entries => entries.forEach(e => {
    if (e.isIntersecting) {
      links.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
    }
  }),
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach(s => spy.observe(s));

const reveal = new IntersectionObserver(
  entries => entries.forEach(e => e.isIntersecting && e.target.classList.add("in")),
  { threshold: .08, rootMargin: "0px 0px -6% 0px" }
);
sections.forEach(s => reveal.observe(s));

const canvas = document.createElement("canvas");
document.body.append(canvas);
const ctx = canvas.getContext("2d");
let bits = [];
let running = false;

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
resize();
addEventListener("resize", resize);

function confetti(x, y) {
  for (let i = 0; i < 40; i++) {
    bits.push({
      x, y,
      vx: (Math.random() - .5) * 12,
      vy: Math.random() * -10 - 3,
      size: Math.random() * 8 + 5,
      color: colors[i % colors.length],
      spin: Math.random() * 6
    });
  }
  if (!running) {
    running = true;
    draw();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  bits = bits.filter(b => b.y < canvas.height + 20);
  bits.forEach(b => {
    b.x += b.vx;
    b.y += b.vy;
    b.vy += .35;
    b.spin += .2;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.spin);
    ctx.fillStyle = b.color;
    ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
    ctx.restore();
  });
  if (bits.length) {
    requestAnimationFrame(draw);
  } else {
    running = false;
  }
}

addEventListener("click", e => confetti(e.clientX, e.clientY));

const lanyard = document.querySelector(".lanyard");
const badge = lanyard.querySelector(".badge");
let angle = 0, speed = 0, dragging = false, last = 0, frame, startX, startY;

function tilt(a) {
  angle = a;
  badge.style.transform = `rotate(${a}rad)`;
}

function swingBack(t) {
  const dt = Math.min((t - last) / 1000, .033);
  last = t;
  speed += (-30 * Math.sin(angle) - 2 * speed) * dt;
  tilt(angle + speed * dt);
  if (Math.abs(angle) > .01 || Math.abs(speed) > .08) {
    frame = requestAnimationFrame(swingBack);
  } else {
    tilt(0);
    lanyard.classList.remove("drag");
  }
}

function flip() {
  badge.classList.toggle("flipped");
  badge.classList.remove("shine");
  void badge.offsetWidth;
  badge.classList.add("shine");
  lanyard.classList.add("pulled");
}

badge.addEventListener("pointerdown", e => {
  cancelAnimationFrame(frame);
  dragging = true;
  speed = 0;
  last = e.timeStamp;
  startX = e.clientX;
  startY = e.clientY;
  lanyard.classList.add("drag", "pulled");
  badge.setPointerCapture(e.pointerId);
});

badge.addEventListener("pointermove", e => {
  if (!dragging) return;
  const box = lanyard.getBoundingClientRect();
  const a = -Math.atan2(e.clientX - (box.left + box.width / 2), Math.max(e.clientY - box.top, 40));
  const dt = (e.timeStamp - last) / 1000;
  if (dt > 0) speed = (a - angle) / dt;
  last = e.timeStamp;
  tilt(Math.max(-1.2, Math.min(1.2, a)));
});

badge.addEventListener("pointerup", e => {
  dragging = false;
  if (Math.hypot(e.clientX - startX, e.clientY - startY) < 8) {
    flip();
    speed = badge.classList.contains("flipped") ? 2.5 : -2.5;
  } else {
    speed = Math.max(-8, Math.min(8, speed));
  }
  last = performance.now();
  frame = requestAnimationFrame(swingBack);
});

badge.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    flip();
  }
});

lanyard.addEventListener("click", e => e.stopPropagation());

const header = document.querySelector(".top");
function shadow() {
  header.classList.toggle("scrolled", scrollY > 10);
}
addEventListener("scroll", shadow);
shadow();


const path = "assets/work/";
const projects = [
                    { cat: "website", title: "KIMFRESH", text: "A capstone project in which I served as Project Manager and UI/UX Designer. I am particularly proud of the final design, especially its color palette.", images: ["kimfresh-web-1.png", "kimfresh-web-2.png", "kimfresh-web-3.png"] },
                    { cat: "website", title: "GDG Check-in", text: "A QR code check-in system for GDG Bacolod events, designed to register guests quickly and efficiently.", images: ["gdg-checkin-1.png", "gdg-checkin-2.png", "gdg-checkin-3.png"] },
                    { cat: "website", title: "Barangay Links", text: "Case study to be published soon.", images: ["barangay-links-1.png", "barangay-links-2.png", "barangay-links-3.png"] },
                    { cat: "mobile", title: "KIMFRESH", text: "A capstone project in which I served as Project Manager and UI/UX Designer. I am particularly proud of the final design, especially its color palette.", images: ["kimfresh-app-1.png", "kimfresh-app-2.png", "kimfresh-app-3.png"] },
                    { cat: "mobile", title: "EZTRIP", text: "Case study to be published soon.", images: ["eztrip-1.png", "eztrip-2.png", "eztrip-3.png"] },
                    { cat: "mobile", title: "FurrPet", text: "Case study to be published soon.", images: ["furrpet-1.png", "furrpet-2.png", "furrpet-3.png"] },
                    { cat: "infographic", title: "Nightosphere", text: "Case study to be published soon.", images: ["nightosphere-1.png", "nightosphere-2.png", "nightosphere-3.png"] }
                ];

const categoryNames = { website: "Website Design", mobile: "Mobile Application Design", infographic: "Infographic", poster: "Poster" };

const grid = document.querySelector(".projects");
projects.forEach((p, i) => {
  const card = document.createElement("article");
  card.className = "project";
  card.dataset.cat = p.cat;
  card.tabIndex = 0;
  const initials = p.title.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
  card.innerHTML = `<div class="thumb tone-${i % 4}"><span class="ph">${initials}</span><img src="${path + p.images[0]}" alt="${p.title} preview" onload="this.previousElementSibling.hidden=true" onerror="this.remove()"></div><h3>${p.title}</h3><p>${p.text}</p>`;
  p.tag = categoryNames[p.cat];
  card.addEventListener("click", () => openBox(p));
  card.addEventListener("keydown", e => e.key === "Enter" && openBox(p));
  grid.append(card);
});

document.querySelectorAll(".tabs").forEach(tabs => {
  const section = tabs.parentElement;
  const empty = section.querySelector(".empty");
  function pick(cat) {
    tabs.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.cat === cat));
    let shown = 0;
    section.querySelectorAll("article[data-cat]").forEach(el => {
      el.hidden = el.dataset.cat !== cat;
      if (!el.hidden) {
        el.style.setProperty("--i", shown);
        shown++;
      }
    });
    if (empty) empty.hidden = shown > 0;
  }
  tabs.addEventListener("click", e => {
    const b = e.target.closest("button[data-cat]");
    if (!b) return;
    pick(b.dataset.cat);
    b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  });
  pick(tabs.querySelector(".on").dataset.cat);
});

// ---------- photo preview (opens from Work and Community) ----------
const box = document.createElement("div");
box.className = "lightbox";
box.hidden = true;
box.innerHTML = `
  <div class="sheet" role="dialog" aria-modal="true" aria-label="Photo preview">
    <button class="x" aria-label="Close preview">&times;</button>
    <div class="photo-side">
      <img class="photo-big" alt="">
      <p class="soon">Screens will be added soon.</p>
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

const sheet = box.querySelector(".sheet");
const photoSide = box.querySelector(".photo-side");
const big = box.querySelector(".photo-big");
const chip = box.querySelector(".chip");
const title = box.querySelector("h3");
const role = box.querySelector(".role");
const text = box.querySelector(".text");
const caption = box.querySelector(".caption");
const thumbs = box.querySelector(".thumbs");
const counter = box.querySelector(".counter");

let current, index = 0, opener;

// if the big photo cannot load, show the "coming soon" message instead
big.addEventListener("error", () => sheet.classList.add("nopic"));

function show(i) {
  index = (i + current.photos.length) % current.photos.length;
  const photo = current.photos[index];

  sheet.classList.remove("nopic");
  big.classList.remove("swap");
  void big.offsetWidth;
  big.classList.add("swap");
  big.src = current.base + photo.file;
  big.alt = photo.caption || current.title + " photo " + (index + 1);

  caption.textContent = photo.caption || "";
  caption.hidden = !photo.caption;
  counter.textContent = "Photo " + (index + 1) + " of " + current.photos.length;
  thumbs.querySelectorAll("button").forEach((t, n) => t.classList.toggle("on", n === index));

  // load the next photo early so the arrow feels instant
  new Image().src = current.base + current.photos[(index + 1) % current.photos.length].file;
}

function openBox(p) {
  // projects only list file names, albums list photos with captions
  current = {
    title: p.title,
    tag: p.tag,
    role: p.role,
    text: p.text,
    base: p.base || path,
    photos: p.photos || p.images.map(file => ({ file }))
  };

  chip.textContent = current.tag || "";
  chip.hidden = !current.tag;
  title.textContent = current.title;
  role.textContent = current.role || "";
  role.hidden = !current.role;
  text.textContent = current.text;

  thumbs.innerHTML = current.photos.map((ph, n) =>
    `<button type="button" aria-label="Show photo ${n + 1}"><img src="${current.base + (ph.thumb || ph.file)}" alt="" onerror="this.parentElement.classList.add('missing')"></button>`
  ).join("");

  box.classList.toggle("single", current.photos.length === 1);
  opener = document.activeElement;
  show(0);
  box.hidden = false;
  document.documentElement.style.overflow = "hidden";
  box.querySelector(".x").focus();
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

// swipe left or right on a phone to change photos
let touchX = 0;
photoSide.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
photoSide.addEventListener("touchend", e => {
  const moved = e.changedTouches[0].clientX - touchX;
  if (Math.abs(moved) > 50) show(index + (moved < 0 ? 1 : -1));
}, { passive: true });

const menuBtn = document.querySelector(".menu-btn");
const navMenu = document.querySelector("header.top nav");

if (menuBtn && navMenu) {
  menuBtn.addEventListener("click", e => {
    e.stopPropagation();
    const open = navMenu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.innerHTML = open ? "&times;" : "&#9776;";
  });

  navMenu.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      navMenu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.innerHTML = "&#9776;";
    });
  });

  addEventListener("click", () => {
    navMenu.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.innerHTML = "&#9776;";
  });
}

// ---------- community albums (edit the captions to match your photos) ----------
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

document.querySelectorAll(".org-img").forEach(b => {
  b.addEventListener("click", () => openBox(albums[b.dataset.album]));
});


// ---------- extra touches ----------
// community cards pop in one by one
document.querySelectorAll(".org").forEach((o, n) => o.style.setProperty("--i", n));

// scroll progress bar + back to top button
const bar = document.createElement("div");
bar.className = "progress";
document.body.append(bar);

const toTop = document.createElement("a");
toTop.className = "to-top";
toTop.href = "#home";
toTop.setAttribute("aria-label", "Back to top");
toTop.innerHTML = "&uarr;";
document.body.append(toTop);

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
  toTop.classList.toggle("show", scrollY > 600);
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();


// sparkles that follow the mouse (desktop only)
let lastSpark = 0;
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || Date.now() - lastSpark < 70) return;
  lastSpark = Date.now();
  const s = document.createElement("span");
  s.className = "sparkle";
  s.style.left = e.clientX + "px";
  s.style.top = e.clientY + "px";
  s.style.background = colors[Math.floor(Math.random() * colors.length)];
  document.body.append(s);
  setTimeout(() => s.remove(), 700);
});

// the hero photo moves slightly with the mouse
const heroBox = document.querySelector(".hero");
const heroPhoto = document.querySelector(".me");
const heroBack = document.querySelector(".me-bg");
heroBox.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  const x = e.clientX / innerWidth - 0.5;
  const y = e.clientY / innerHeight - 0.5;
  heroPhoto.style.transform = "translate(" + x * -18 + "px," + y * -10 + "px)";
  heroBack.style.transform = "translate(" + x * -8 + "px," + y * -4 + "px)";
});
heroBox.addEventListener("pointerleave", () => {
  heroPhoto.style.transform = "";
  heroBack.style.transform = "";
});


// section titles: split into letters so they can pop in one by one
document.querySelectorAll("h2").forEach(h => {
  const text = h.textContent.trim();
  h.setAttribute("aria-label", text);
  h.innerHTML = text.split("").map((l, n) =>
    l === " " ? "<i aria-hidden='true' style='--n:" + n + "'>&nbsp;</i>" : "<i aria-hidden='true' style='--n:" + n + "'>" + l + "</i>"
  ).join("");
});

// project cards tilt toward the mouse (desktop only)
document.querySelectorAll(".project").forEach(card => {
  card.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = "perspective(800px) rotateX(" + y * -7 + "deg) rotateY(" + x * 7 + "deg) translateY(-6px)";
  });
  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});
