const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const base = document.body.dataset.base || "";

// Mobile drawer: quick links keep every main page reachable on phones.
if (sidebar) {
  const quickLinks = document.createElement("nav");
  quickLinks.className = "sidebar-quick-links";
  quickLinks.setAttribute("aria-label", "Navigasi utama");
  quickLinks.innerHTML = [
    ["Beranda", "index.html"], ["Belajar", "belajar.html"],
    ["Bahasa", "bahasa.html"], ["Tools", "tools.html"],
    ["Panduan", "panduan.html"], ["Tentang", "tentang.html"]
  ].map(([label, href]) => `<a href="${base}${href}">${label}</a>`).join("");
  const heading = sidebar.querySelector(".sidebar-title");
  if (heading) heading.insertAdjacentElement("afterend", quickLinks);
}

let backdrop = document.querySelector(".sidebar-backdrop");
if (!backdrop) {
  backdrop = document.createElement("button");
  backdrop.type = "button";
  backdrop.className = "sidebar-backdrop";
  backdrop.setAttribute("aria-label", "Tutup menu");
  document.body.appendChild(backdrop);
}

function closeSidebar() {
  if (!sidebar || !menuBtn) return;
  sidebar.classList.remove("show");
  backdrop.classList.remove("show");
  document.body.classList.remove("menu-open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Buka menu");
  menuBtn.textContent = "☰";
}

function openSidebar() {
  if (!sidebar || !menuBtn) return;
  sidebar.classList.add("show");
  backdrop.classList.add("show");
  document.body.classList.add("menu-open");
  menuBtn.setAttribute("aria-expanded", "true");
  menuBtn.setAttribute("aria-label", "Tutup menu");
  menuBtn.textContent = "✕";
}

if (menuBtn && sidebar) {
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.addEventListener("click", () => {
    sidebar.classList.contains("show") ? closeSidebar() : openSidebar();
  });
  backdrop.addEventListener("click", closeSidebar);
  sidebar.querySelectorAll("a").forEach(link => link.addEventListener("click", closeSidebar));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeSidebar();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1000) closeSidebar();
  });
}

// Expand/collapse sidebar categories.
document.querySelectorAll(".sidebar-main").forEach((btn) => {
  btn.setAttribute("aria-expanded", "true");
  btn.addEventListener("click", () => {
    const group = btn.closest(".sidebar-group");
    const collapsed = group.classList.toggle("collapsed");
    btn.setAttribute("aria-expanded", String(!collapsed));
  });
});

// Highlight current page and active material.
(() => {
  const normalize = value => {
    const u = new URL(value, window.location.href);
    return u.pathname.replace(/\/+$/, "") || "/";
  };
  const current = normalize(window.location.href);
  document.querySelectorAll(".nav-menu a, .sidebar-quick-links a").forEach(a => {
    if (normalize(a.href) === current) a.classList.add("active");
  });
  document.querySelectorAll(".sidebar-submenu a").forEach(a => {
    if (normalize(a.href) === current) {
      a.classList.add("active");
      const group = a.closest(".sidebar-group");
      if (group) group.classList.add("active-group");
    }
  });
})();

// Local search across the learning topics; no server or API key required.
const searchData = [
  ["Pengenalan RPL","Dasar RPL","materi/pengenalan-rpl.html","rpl rekayasa perangkat lunak software"],
  ["Dasar-Dasar Pemrograman","Dasar RPL","materi/dasar-pemrograman.html","programming variabel tipe data kondisi perulangan fungsi array"],
  ["Algoritma & Flowchart","Dasar RPL","materi/algoritma.html","algoritma flowchart pseudocode sequence selection iteration"],
  ["C++","Pemrograman","bahasa/cpp.html","cpp c++ syntax variabel input output loop fungsi oop"],
  ["HTML","Web Development","bahasa/html.html","html tag element struktur web"],
  ["CSS","Web Development","bahasa/css.html","css style layout warna responsive"],
  ["JavaScript","Web Development","bahasa/javascript.html","javascript js dom event function web"],
  ["Dart","Pemrograman","bahasa/dart.html","dart flutter variable function class"],
  ["Python","Pemrograman","bahasa/python.html","python variable function list loop"],
  ["Database","Data & Sistem","materi/database.html","database sql table crud primary key foreign key join"],
  ["PBO / OOP","Pemrograman","materi/pbo-oop.html","pbo oop class object inheritance polymorphism encapsulation"],
  ["Analisis & Perancangan Sistem","Dasar RPL","materi/analisis-sistem.html","analisis sistem requirement use case erd activity"],
  ["SDLC & Metodologi","Dasar RPL","materi/sdlc.html","sdlc waterfall agile scrum"],
  ["Web Development","Web Development","materi/web-development.html","frontend backend http https api deployment"],
  ["Git & GitHub","Tools & Praktik","materi/git-github.html","git github repository commit branch merge push pull"],
  ["Tools RPL","Tools & Praktik","materi/tools-rpl.html","vs code devtools terminal git github tools"],
  ["Testing & Debugging","Tools & Praktik","materi/testing-debugging.html","testing debugging error syntax runtime logic"],
  ["UI/UX Dasar","Desain","materi/ui-ux.html","ui ux layout typography usability responsive"],
  ["Keamanan Web","Data & Sistem","materi/keamanan-web.html","security https xss sql injection authentication authorization"],
  ["Dunia Kerja RPL","Dunia Kerja","materi/dunia-kerja-rpl.html","karier kerja programmer developer tester ui ux portofolio"]
];
const search = document.getElementById("searchInput");
const results = document.getElementById("searchResults");
if (search && results) {
  const showResults = query => {
    const q = query.trim().toLowerCase();
    if (!q) { results.innerHTML = ""; results.classList.remove("show"); return; }
    const matches = searchData.map(item => {
      const name = item[0].toLowerCase();
      const haystack = (item[0] + " " + item[1] + " " + item[3]).toLowerCase();
      let score = name.startsWith(q) ? 5 : name.includes(q) ? 3 : haystack.includes(q) ? 1 : 0;
      return { item, score };
    }).filter(x => x.score > 0).sort((a,b) => b.score - a.score).slice(0, 6);
    results.innerHTML = matches.length
      ? matches.map(({item}) => `<a class="search-result" href="${base}${item[2]}"><strong>${item[0]}</strong><small>${item[1]}</small></a>`).join("")
      : '<div class="search-result"><strong>Materi tidak ditemukan</strong><small>Coba kata kunci lain.</small></div>';
    results.classList.add("show");
  };
  search.addEventListener("input", () => showResults(search.value));
  search.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      const first = results.querySelector("a");
      if (first) window.location.href = first.href;
    }
    if (event.key === "Escape") { results.classList.remove("show"); search.blur(); }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".nav-search")) results.classList.remove("show");
  });
}
