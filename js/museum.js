/* ============================================
   ACCURANT - MUSEUM.JS  (v15: Museum Artefak)
   Tiga tahap:
     1. GEDUNG  : latar gedung museum + tombol kecil "Masuk" di tengah.
     2. RUANG   : latar ruangan (buram), tulisan "Artefact :" dan 3 tombol kasta:
                  Cataclysm (bisa masuk), Nightmare & Extinction (terkunci).
     3. GALERI  : artefak satu kasta dipajang; ketuk satu untuk melihat detailnya.
   Data diambil dari Katalog Artefak Spell. Museum hanya MEMAMERKAN
   (belum bisa dibeli / dipakai di arena).
   Gambar: assets/museum/ (nama berkas = id artefak).
   ============================================ */

const MUSEUM_IMG = "assets/museum/";

const ARTIFACT_TIERS = [
  { id: "cataclysm",  name: "Cataclysm",  theme: "Bencana besar skala kota", color: "#f0a64a", open: true },
  { id: "nightmare",  name: "Nightmare",  theme: "Mimpi buruk dan teror",    color: "#b46cff", open: false },
  { id: "extinction", name: "Extinction", theme: "Kepunahan total",           color: "#ff4d5e", open: false }
];

// target: "all" = semua musuh, "one" = 1 musuh. img: false = belum ada gambar.
const MUSEUM_ARTIFACTS = [
  // ----- Cataclysm -----
  { id: "art_mahkota",  tier: "cataclysm", name: "Mahkota Raja Terakhir",   price: 8000, target: "all", damage: "1.200",
    effect: "Seluruh tim kebal total dari semua serangan selama 2 giliran." },
  { id: "art_cermin",   tier: "cataclysm", name: "Cermin Distrik Bayangan", price: 7000, target: "one", damage: "2.500",
    effect: "Menghancurkan Shield. Damage mutlak." },
  { id: "art_kompas",   tier: "cataclysm", name: "Kompas Gravitasi Nol",    price: 6500, target: "all", damage: "75% Max HP",
    effect: "Damage dihitung dari Max HP tiap musuh." },
  { id: "art_sektor09", tier: "cataclysm", name: "Kapsul Sektor-09",        price: 5500, target: "all", damage: "1.000",
    effect: "Menghancurkan semua Shield. Stun pasti 1 giliran." },
  { id: "art_surya",    tier: "cataclysm", name: "Inti Surya Padam",        price: 5000, target: "all", damage: "950",
    effect: "Menghapus semua Buff. Bakar 200 per giliran selama 3 giliran." },
  { id: "art_paku",     tier: "cataclysm", name: "Paku Fondasi Bumi",       price: 4800, target: "all", damage: "800",
    effect: "Eksekusi: musuh dengan HP di bawah 60% langsung tewas." },
  { id: "art_babel",    tier: "cataclysm", name: "Baterai Menara Babel",    price: 4500, target: "all", damage: "900",
    effect: "85% peluang Stun selama 2 giliran." },
  { id: "art_pompeii",  tier: "cataclysm", name: "Jam Pasir Pompeii",       price: 4300, target: "all", damage: "700",
    effect: "Racun 180 per giliran (3 giliran). DEF musuh -80% (3 giliran)." },
  { id: "art_lonceng",  tier: "cataclysm", name: "Lonceng Katedral Abu",    price: 4200, target: "all", damage: "850",
    effect: "Menguras seluruh Mana musuh menjadi 0." },
  { id: "art_atlantis", tier: "cataclysm", name: "Botol Badai Atlantis",    price: 4000, target: "all", damage: "750",
    effect: "Slow 200% (4 giliran). ATK musuh -70% (3 giliran)." },
  // ----- Nightmare (terkunci) -----
  { id: "nm_paku",       tier: "nightmare", name: "Paku Kebenaran Gila",   price: 16000, target: "one", damage: "3.500", img: false,
    effect: "Menghancurkan Shield. Damage mutlak. Stun pasti 3 giliran." },
  { id: "nm_topeng",     tier: "nightmare", name: "Topeng Raja Tanpa Wajah", price: 15000, target: "all", damage: "1.600", img: false,
    effect: "Eksekusi: musuh dengan HP di bawah 75% langsung tewas." },
  { id: "nm_jantung",    tier: "nightmare", name: "Jantung Parasit Abyss", price: 14000, target: "all", damage: "1.500", img: false,
    effect: "Racun 350 per giliran (3 giliran). Memulihkan 100% HP tim." },
  { id: "nm_kotakmusik", tier: "nightmare", name: "Kotak Musik Insomnia",  price: 12000, target: "all", damage: "1.200", img: false,
    effect: "Menguras Mana jadi 0, menghapus Buff, ATK musuh -90% (4 giliran)." },
  { id: "nm_lentera",    tier: "nightmare", name: "Lentera Kabut Phobia",  price: 10500, target: "all", damage: "1.400", img: false,
    effect: "Menghancurkan semua Shield. Stun pasti 2 giliran. Slow 200% (4 giliran)." },
  // ----- Extinction (terkunci) -----
  { id: "ex_omega",    tier: "extinction", name: "Inti Singularitas Nol",     price: 50000, target: "all", damage: "99.999", img: false,
    effect: "Menghancurkan Shield. Tim mendapat Shield Mutlak 5 giliran." },
  { id: "ex_gulungan", tier: "extinction", name: "Gulungan Dekrit Akhir Zaman", price: 35000, target: "all", damage: "3.000", img: false,
    effect: "Menghancurkan Shield. Membangkitkan semua teman yang gugur dengan HP & Mana 100%." },
  { id: "ex_telur",    tier: "extinction", name: "Telur Bintang Kiamat",      price: 25000, target: "all", damage: "5.000", img: false,
    effect: "Menghancurkan semua Shield." }
];

const museumState = { stage: "gate", tier: null, selected: null };

function muEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

function muRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255);
}

function muPrice(n) {
  return n.toLocaleString("id-ID");
}

function muBackBtn(label, onClick) {
  const b = muEl("button", "back-btn mu-back", label);
  b.addEventListener("click", onClick);
  return b;
}

/** Dipanggil main.js setiap kali menu Museum dibuka: selalu mulai dari depan gedung. */
function openMuseum() {
  museumState.stage = "gate";
  museumState.tier = null;
  museumState.selected = null;
  renderMuseum();
}

function museumGo(stage, tier) {
  museumState.stage = stage;
  if (tier !== undefined) museumState.tier = tier;
  museumState.selected = null;
  renderMuseum();
}

function renderMuseum() {
  const root = document.getElementById("museum-root");
  if (!root) return;
  root.innerHTML = "";
  root.className = "mu-root mu-stage-" + museumState.stage;
  if (museumState.stage === "gate") renderMuseumGate(root);
  else if (museumState.stage === "hall") renderMuseumHall(root);
  else renderMuseumGallery(root);
}

/* ---------- 1. GEDUNG ---------- */
function renderMuseumGate(root) {
  root.appendChild(muEl("div", "mu-bg mu-bg-gate"));
  root.appendChild(muEl("div", "mu-vignette"));
  root.appendChild(muBackBtn("← Beranda", goToHomeScreen)); // main.js

  const center = muEl("div", "mu-gate-center");
  center.appendChild(muEl("div", "mu-gate-kicker", "Museum"));
  center.appendChild(muEl("div", "mu-gate-title", "Balai Artefak"));
  const enter = muEl("button", "mu-enter");
  enter.appendChild(muEl("span", "mu-enter-label", "Masuk"));
  enter.addEventListener("click", function () {
    root.classList.add("mu-leaving");
    setTimeout(function () { museumGo("hall"); }, 380);
  });
  center.appendChild(enter);
  root.appendChild(center);
}

/* ---------- 2. RUANG: pilih kasta ---------- */
function renderMuseumHall(root) {
  root.appendChild(muEl("div", "mu-bg mu-bg-hall mu-blur"));
  root.appendChild(muEl("div", "mu-vignette"));
  root.appendChild(muBackBtn("← Keluar", function () { museumGo("gate"); }));

  const panel = muEl("div", "mu-hall-panel");
  panel.appendChild(muEl("div", "mu-hall-title", "Artefact :"));
  const list = muEl("div", "mu-tier-list");
  ARTIFACT_TIERS.forEach(function (t, i) {
    const b = muEl("button", "mu-tier" + (t.open ? "" : " locked"));
    b.style.setProperty("--tc", t.color);
    b.style.setProperty("--tc-rgb", muRgb(t.color));
    b.style.setProperty("--i", String(i));
    const name = muEl("span", "mu-tier-name", t.name);
    b.appendChild(name);
    if (t.open) {
      b.appendChild(muEl("span", "mu-tier-sub", t.theme + " · " + MUSEUM_ARTIFACTS.filter(function (a) { return a.tier === t.id; }).length + " artefak"));
      b.addEventListener("click", function () { museumGo("gallery", t.id); });
    } else {
      b.disabled = true;
      b.setAttribute("aria-disabled", "true");
      b.appendChild(muEl("span", "mu-tier-sub", "🔒 Kamu belum bisa masuk"));
    }
    list.appendChild(b);
  });
  panel.appendChild(list);
  root.appendChild(panel);
}

/* ---------- 3. GALERI ---------- */
function renderMuseumGallery(root) {
  const tier = ARTIFACT_TIERS.find(function (t) { return t.id === museumState.tier; }) || ARTIFACT_TIERS[0];
  const items = MUSEUM_ARTIFACTS.filter(function (a) { return a.tier === tier.id; });
  let sel = items.find(function (a) { return a.id === museumState.selected; }) || items[0];
  museumState.selected = sel ? sel.id : null;

  root.style.setProperty("--tc", tier.color);
  root.style.setProperty("--tc-rgb", muRgb(tier.color));
  root.appendChild(muEl("div", "mu-bg mu-bg-hall mu-blur mu-dim"));
  root.appendChild(muEl("div", "mu-vignette"));

  const top = muEl("div", "mu-gal-top");
  top.appendChild(muBackBtn("← Ruang", function () { museumGo("hall"); }));
  const title = muEl("div", "mu-gal-title");
  title.appendChild(muEl("span", "mu-gal-tier", tier.name));
  title.appendChild(muEl("span", "mu-gal-theme", tier.theme));
  top.appendChild(title);
  top.appendChild(muEl("span", "mu-gal-count", items.length + " artefak"));
  root.appendChild(top);

  const body = muEl("div", "mu-gal-body");

  /* Panggung: artefak terpilih */
  const stage = muEl("div", "mu-showcase");
  if (sel) {
    const frame = muEl("div", "mu-show-frame");
    const img = muEl("img", "mu-show-img");
    img.src = MUSEUM_IMG + sel.id + ".jpg";
    img.alt = sel.name;
    img.draggable = false;
    frame.appendChild(img);
    stage.appendChild(frame);

    const info = muEl("div", "mu-show-info");
    info.appendChild(muEl("div", "mu-show-name", sel.name));
    const stats = muEl("div", "mu-show-stats");
    [
      ["Damage", sel.damage],
      ["Target", sel.target === "all" ? "Semua musuh" : "1 musuh"],
      ["Nilai", muPrice(sel.price)]
    ].forEach(function (s) {
      const st = muEl("div", "mu-stat");
      st.appendChild(muEl("span", "mu-stat-k", s[0]));
      st.appendChild(muEl("span", "mu-stat-v", s[1]));
      stats.appendChild(st);
    });
    info.appendChild(stats);
    info.appendChild(muEl("div", "mu-show-eff", sel.effect));
    info.appendChild(muEl("div", "mu-show-note", "Dipamerkan. Belum bisa dimiliki."));
    stage.appendChild(info);
  }
  body.appendChild(stage);

  /* Rak: semua artefak kasta ini */
  const shelf = muEl("div", "mu-shelf");
  items.forEach(function (a, i) {
    const card = muEl("button", "mu-item" + (sel && a.id === sel.id ? " selected" : ""));
    card.style.setProperty("--i", String(i));
    const pic = muEl("div", "mu-item-pic");
    const img = muEl("img");
    img.src = MUSEUM_IMG + a.id + ".jpg";
    img.alt = "";
    img.loading = "lazy";
    img.draggable = false;
    pic.appendChild(img);
    card.appendChild(pic);
    card.appendChild(muEl("span", "mu-item-name", a.name));
    card.addEventListener("click", function () {
      if (museumState.selected === a.id) return;
      museumState.selected = a.id;
      const y = shelf.scrollTop, x = shelf.scrollLeft;
      renderMuseum();
      const s2 = document.querySelector(".mu-shelf");
      if (s2) { s2.scrollTop = y; s2.scrollLeft = x; }
    });
    shelf.appendChild(card);
  });
  body.appendChild(shelf);
  root.appendChild(body);
}

/* Muat lebih dulu gambar latar supaya tidak berkedip saat pindah tahap. */
(function preloadMuseum() {
  ["museum-gedung.jpg", "museum-ruang.jpg"].forEach(function (f) { const i = new Image(); i.src = MUSEUM_IMG + f; });
})();
