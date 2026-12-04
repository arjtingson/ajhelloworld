const menu = document.getElementById('menu');
document.getElementById('menuBtn').onclick = () => menu.classList.toggle('open');
menu.onclick = () => menu.classList.remove('open');

const words = ['interfaces', 'experiences', 'websites', 'ideas'];
let i = 0;
setInterval(() => {
  i = (i + 1) % words.length;
  document.getElementById('role').textContent = words[i];
}, 2000);

document.getElementById('year').textContent = new Date().getFullYear();