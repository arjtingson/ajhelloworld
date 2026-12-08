const colors = ["#f96015", "#d52518", "#18542a", "#9abc05", "#ffc926"];

document.querySelectorAll(".word").forEach((word, w) => {
  const letters = word.textContent.trim().split("");
  word.innerHTML = letters
    .map((l, i) => `<i style="--n:${i + w * 7};color:${colors[(i + w * 2) % colors.length]}">${l}</i>`)
    .join("");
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
  { threshold: .3 }
);
sections.forEach(s => reveal.observe(s));

const canvas = document.createElement("canvas");
document.body.append(canvas);
const ctx = canvas.getContext("2d");
let bits = [];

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
  requestAnimationFrame(draw);
}
draw();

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
                    { cat: "website", title: "KIMFRESH", text: "A capstone project where I serve as a Project Manager and UI/UX Designer. This design I was proud of because of the outcome of the colors.", images: ["kimfresh-web-1.png", "kimfresh-web-2.png", "kimfresh-web-3.png"] },
                    { cat: "website", title: "GDG Check-in", text: "A QR code check-in system for GDG Bacolod events.", images: ["gdg-checkin-1.png", "gdg-checkin-2.png", "gdg-checkin-3.png"] },
                    { cat: "website", title: "Barangay Links", text: "Case study coming soon.", images: ["barangay-links-1.png", "barangay-links-2.png", "barangay-links-3.png"] },
                    { cat: "mobile", title: "KIMFRESH", text: "A capstone project where I serve as a Project Manager and UI/UX Designer. This design I was proud of because of the outcome of the colors.", images: ["kimfresh-app-1.png", "kimfresh-app-2.png", "kimfresh-app-3.png"] },
                    { cat: "mobile", title: "EZTRIP", text: "Case study coming soon.", images: ["eztrip-1.png", "eztrip-2.png", "eztrip-3.png"] },
                    { cat: "mobile", title: "FurrPet", text: "Case study coming soon.", images: ["furrpet-1.png", "furrpet-2.png", "furrpet-3.png"] },
                    { cat: "infographic", title: "Nightosphere", text: "Case study coming soon.", images: ["nightosphere-1.png", "nightosphere-2.png", "nightosphere-3.png"] }
                ];

const grid = document.querySelector(".projects");
projects.forEach(p => {
  const card = document.createElement("article");
  card.className = "project";
  card.dataset.cat = p.cat;
  card.tabIndex = 0;
  //card.innerHTML = `<div class="thumb"><img src="${path + p.images[0]}" alt="${p.title} preview"></div><h3>${p.title}</h3><p>${p.text}</p>`;
  card.innerHTML = `<div class="thumb"><img src="" ></div><h3>${p.title}</h3><p>${p.text}</p>`;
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
      if (!el.hidden) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  }
  tabs.addEventListener("click", e => e.target.dataset.cat && pick(e.target.dataset.cat));
  pick(tabs.querySelector(".on").dataset.cat);
});

const box = document.createElement("div");
box.className = "lightbox";
box.hidden = true;
box.innerHTML = `<div class="sheet"><button class="x" aria-label="Close">&times;</button><div class="stage"><button class="nav prev" aria-label="Previous">&lsaquo;</button><img alt=""><button class="nav next" aria-label="Next">&rsaquo;</button></div><div class="thumbs"></div><h3></h3><p></p></div>`;
document.body.append(box);
const stage = box.querySelector(".stage img");
const thumbs = box.querySelector(".thumbs");
let current, index = 0;

function show(i) {
  index = (i + current.images.length) % current.images.length;
  stage.src = path + current.images[index];
  thumbs.querySelectorAll("img").forEach((t, n) => t.classList.toggle("on", n === index));
}

function openBox(p) {
  current = p;
  box.querySelector("h3").textContent = p.title;
  box.querySelector("p").textContent = p.text;
 // thumbs.innerHTML = p.images.map((src, n) => `<img src="${path + src}" alt="${p.title} screen ${n + 1}">`).join("");
  thumbs.innerHTML = p.images.map((src, n) => `<img src="" >`).join("");
  show(0);
  box.hidden = false;
  document.documentElement.style.overflow = "hidden";
}

function closeBox() {
  box.hidden = true;
  document.documentElement.style.overflow = "";
}

box.addEventListener("click", e => {
  e.stopPropagation();
  if (e.target === box || e.target.closest(".x")) closeBox();
  if (e.target.closest(".prev")) show(index - 1);
  if (e.target.closest(".next")) show(index + 1);
  if (e.target.parentElement === thumbs) show([...thumbs.children].indexOf(e.target));
});

addEventListener("keydown", e => {
  if (box.hidden) return;
  if (e.key === "Escape") closeBox();
  if (e.key === "ArrowLeft") show(index - 1);
  if (e.key === "ArrowRight") show(index + 1);
});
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