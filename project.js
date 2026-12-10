const { $, $$, esc } = FX;

const root = $("#project");
const id = new URLSearchParams(location.search).get("p");
const i = PROJECTS.findIndex(p => p.id === id);


if (i < 0) {
  document.title = "Project not found | Arianne Tingson";
  root.innerHTML = `
    <a class="back-btn" href="index.html#work"><span aria-hidden="true">&larr;</span> Back to all work</a>
    <h1 class="pp-title" data-split data-hero>Project not found</h1>
    <p class="pp-text">That project does not exist. Head back to the work section to pick another.</p>`;
} else {
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const initials = p.title.replace(/[^A-Za-z]/g, "").slice(0, 2);
  document.title = p.title + " | Arianne Tingson";

  root.innerHTML = `
    <a class="back-btn" href="index.html#work"><span aria-hidden="true">&larr;</span> Back to all work</a>
    <h1 class="pp-title" data-split data-hero>${esc(p.title)}</h1>
    <div class="pp-intro">
      <p class="pp-cat">${esc(p.category)}</p>
      <p class="pp-text" data-fill>${esc(p.text)}</p>
    </div>
    <div class="gallery${p.portrait ? " portrait" : ""}"></div>
    <div class="gallery-empty" hidden data-wipe>
      <span class="ghost" aria-hidden="true" data-speed="0.12">${esc(initials)}</span>
      <p>Screens for this project will be added soon.</p>
    </div>
    <a class="pp-next" href="project.html?p=${esc(next.id)}">
      <span>Next project</span>
      <h3>${esc(next.title)}</h3>
    </a>`;

  const gallery = $(".gallery", root);
  const empty = $(".gallery-empty", root);
  let files = [];

  function refresh() {
    const has = gallery.children.length > 0;
    gallery.hidden = !has;
    empty.hidden = has;
    files = $$("img", gallery).map(im => im.src);
  }

  p.images.forEach((file, n) => {
    const fig = document.createElement("figure");
    fig.dataset.wipe = "";
    if (n % 2 === 1) fig.dataset.speed = "0.05";
    const img = new Image();
    img.alt = p.title + " screen " + (n + 1);
    img.loading = "lazy";
    img.onerror = () => { fig.remove(); refresh(); };
    img.onload = refresh;
    img.src = "assets/work/" + file;
    fig.append(img);
    gallery.append(fig);
  });
  refresh();

  /* click a screen to enlarge it */
  const viewer = document.createElement("div");
  viewer.className = "viewer";
  viewer.hidden = true;
  viewer.innerHTML = `<img alt=""><button class="vx" aria-label="Close">&times;</button><button class="vp" aria-label="Previous">&lsaquo;</button><button class="vn" aria-label="Next">&rsaquo;</button><p class="vc"></p>`;
  document.body.append(viewer);
  const vimg = $("img", viewer);
  const vc = $(".vc", viewer);
  let at = 0;

  function view(n) {
    at = (n + files.length) % files.length;
    vimg.src = files[at];
    vc.textContent = (at + 1) + " / " + files.length;
    $$(".vp,.vn", viewer).forEach(b => (b.hidden = files.length < 2));
  }
  function close() {
    viewer.hidden = true;
    document.documentElement.style.overflow = "";
  }

  gallery.addEventListener("click", e => {
    const fig = e.target.closest("figure");
    if (!fig) return;
    view([...gallery.children].indexOf(fig));
    viewer.hidden = false;
    document.documentElement.style.overflow = "hidden";
  });
  viewer.addEventListener("click", e => {
    e.stopPropagation();
    if (e.target === viewer || e.target.closest(".vx")) close();
    if (e.target.closest(".vp")) view(at - 1);
    if (e.target.closest(".vn")) view(at + 1);
  });
  addEventListener("keydown", e => {
    if (viewer.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") view(at - 1);
    if (e.key === "ArrowRight") view(at + 1);
  });
}

FX.start();
