/* ============================================
   ACCURANT - V20.JS
   Upgrade v20 (dimuat setelah baca.js). Gayanya ada di css/v20.css.

   1. Beranda baru: Toko/Museum/Kamar di kiri, kartu "Pergi" di kanan,
      Data/Setelan/Keluar jadi ikon kecil di pojok kanan bawah.
      Foto profil di beranda diketuk = masuk Kamar.
   2. Kamar: profil lengkap (nama, pangkat, level, motto, catatan tarung),
      Edit Profil (pangkas/geser/zoom/putar foto, nama, motto, bingkai foto),
      buku di meja = Daftar Karakter, pena di tengah meja = Surat Izin.
   3. Surat Izin: secarik kertas "Ingin pergi ke mana?" dengan 3 pilihan.
      Surat yang ditulis masuk ke tas (paling banyak V20_PERMIT_MAX per tujuan).
   4. Pergi: Berpetualang, Akademi Sihir, Bertempur (+2 slot terkunci).
      Setiap kepergian ditagih "Sudah punya surat izin?" dan pemain
      menyerahkan surat dari tasnya.
   5. Berpetualang: "Sabar, guild-mu belum ada" (surat dikembalikan).
   6. Akademi Sihir: gerbang (tombol Masuk) -> halaman akademi dengan
      Ruang Belajar (pintu), Ruang Pelatihan (tangga), Ambil Misi (segera).
   7. Ruang Belajar: bar "Pelajari" di kanan (isi panduan Baca), melebar ke kiri.
   8. Ruang Pelatihan: kamera menoleh pelan kanan-kiri, tombol Berlatih &
      Tutorial, "Lihat Peralatan" (6 tongkat, belum dijual).
   9. Berlatih: lawan Junior/Senior, 1-2 karakter, Easy/Normal/Hard.
   Tutorial ada di js/tutorial.js.

   Pangkat (sementara mengikuti level akun, 3 level per pangkat): lihat V20_RANKS.
   ============================================ */

/* ---------- 0. Alat bantu ---------- */
function v20El(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

function v20Icon(id, cls) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "ic " + (cls || ""));
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", "#" + id);
  svg.appendChild(use);
  return svg;
}

function v20Back(text, onClick) {
  const b = v20El("button", "back-btn v20-back", "← " + text);
  b.type = "button";
  b.addEventListener("click", onClick);
  return b;
}

/** Gambar latar yang menutupi layar dengan perbandingan tetap, tombol diletakkan dalam % gambar. */
function v20Scene(src, ratio, cls) {
  const sc = v20El("div", "v20-scene " + (cls || ""));
  sc.style.setProperty("--ar", String(ratio));
  sc.style.backgroundImage = "url('" + src + "')";
  return sc;
}

function v20Hot(x, y, cls) {
  const b = v20El("button", "v20-hot " + (cls || ""));
  b.type = "button";
  b.style.setProperty("--x", x + "%");
  b.style.setProperty("--y", y + "%");
  return b;
}

let v20ToastTimer = null;
function v20Toast(text) {
  let t = document.getElementById("v20-toast");
  if (!t) {
    t = v20El("div", "v20-toast");
    t.id = "v20-toast";
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.classList.remove("show");
  void t.offsetWidth;
  t.classList.add("show");
  clearTimeout(v20ToastTimer);
  v20ToastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
}

const V20_SCREENS = [
  "kamar-screen", "surat-screen", "pergi-screen", "petualang-screen", "gerbang-screen",
  "akademi-screen", "belajar-screen", "pelatihan-screen", "peralatan-screen", "berlatih-screen"
];

function v20CloseOverlays() {
  document.querySelectorAll(".v20-modal").forEach(function (m) { m.remove(); });
}

hideAllScreens = (function (orig) { // main.js (+ uiPatches.js, baca.js)
  return function () {
    const r = orig.apply(this, arguments);
    V20_SCREENS.forEach(function (id) {
      const s = document.getElementById(id);
      if (s) s.classList.add("hidden");
    });
    v20CloseOverlays();
    return r;
  };
})(hideAllScreens);

function v20Show(id) {
  hideAllScreens();
  const s = document.getElementById(id);
  s.classList.remove("hidden");
  return s;
}


/* ---------- 1. Data tambahan v20 (ikut tersimpan lewat storage.js) ---------- */
const V20_PERMIT_MAX = 5;
const V20_PERMITS = {
  adventure: { name: "Surat Izin Berpetualang", short: "Berpetualang", ask: "Ingin berpetualang", icon: "🧭", rgb: "120, 200, 140" },
  academy:   { name: "Surat Izin Akademi Sihir", short: "Akademi Sihir", ask: "Ingin ke akademi sihir", icon: "🔮", rgb: "150, 130, 255" },
  battle:    { name: "Surat Izin Bertempur", short: "Bertempur", ask: "Ingin bertempur", icon: "⚔️", rgb: "240, 120, 100" }
};
const V20_PERMIT_ORDER = ["adventure", "academy", "battle"];

const V20_FRAMES = {
  emas:   { name: "Emas",   c: "#fff1c4, #c9a24b, #5c4520, #e8c874, #8a6a2a, #fff1c4" },
  perak:  { name: "Perak",  c: "#ffffff, #b9c2cf, #5d6673, #e3e8ef, #7d8794, #ffffff" },
  giok:   { name: "Giok",   c: "#d9ffe9, #3fbf7a, #14532f, #8ff0b8, #1f7a4a, #d9ffe9" },
  mawar:  { name: "Mawar",  c: "#ffe0e6, #e0556f, #6b1427, #ff9db0, #9c2a40, #ffe0e6" },
  arcane: { name: "Arcane", c: "#e6dcff, #7b5cff, #251660, #b6a3ff, #4a35b0, #e6dcff" }
};

function v20DefaultState() {
  return {
    permits: { adventure: 0, academy: 0, battle: 0 },
    motto: "",
    frame: "emas",
    stats: { wins: 0, losses: 0 }
  };
}

function v20Sanitize(raw) {
  const s = v20DefaultState();
  if (!raw || typeof raw !== "object") return s;
  const p = raw.permits || {};
  V20_PERMIT_ORDER.forEach(function (k) { s.permits[k] = toSafeInt(p[k], 0, V20_PERMIT_MAX, 0); }); // storage.js
  if (typeof raw.motto === "string") s.motto = raw.motto.trim().slice(0, 40);
  if (typeof raw.frame === "string" && V20_FRAMES[raw.frame]) s.frame = raw.frame;
  const st = raw.stats || {};
  s.stats.wins = toSafeInt(st.wins, 0, 1000000, 0);
  s.stats.losses = toSafeInt(st.losses, 0, 1000000, 0);
  return s;
}

let v20State = v20DefaultState();

// storage.js sudah memuat data SEBELUM file ini dimuat, jadi bagian v20 dibaca sendiri di sini.
(function loadV20State() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); // storage.js
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.v20) v20State = v20Sanitize(d.v20);
    }
  } catch (e) { /* abaikan: pakai nilai awal */ }
})();

buildSaveData = (function (orig) { // storage.js
  return function () {
    const d = orig.apply(this, arguments);
    d.v20 = JSON.parse(JSON.stringify(v20State));
    return d;
  };
})(buildSaveData);

applySaveData = (function (orig) { // storage.js (dipakai "Muat dari Kode")
  return function (data) {
    const r = orig.apply(this, arguments);
    if (r && r.ok) { v20State = v20Sanitize(data && data.v20); v20ApplyFrame(); }
    return r;
  };
})(applySaveData);

resetAllData = (function (orig) { // storage.js
  return function () {
    v20State = v20DefaultState();
    v20ApplyFrame();
    try { localStorage.removeItem(SAVE_KEY + "_foto_asli"); } catch (e) { /* abaikan */ }
    return orig.apply(this, arguments);
  };
})(resetAllData);

// Catatan menang/kalah (tutorial tidak dihitung: tutorial.js menyela lebih dulu)
handleBattleWin = (function (orig) { // account.js
  return function () {
    v20State.stats.wins += 1;
    return orig.apply(this, arguments); // menyimpan lewat addAccountRewards
  };
})(handleBattleWin);

handleBattleLoss = (function (orig) { // account.js
  return function () {
    v20State.stats.losses += 1;
    const r = orig.apply(this, arguments);
    if (typeof saveGame === "function") saveGame();
    return r;
  };
})(handleBattleLoss);

function v20PermitTotal() {
  return V20_PERMIT_ORDER.reduce(function (n, k) { return n + v20State.permits[k]; }, 0);
}


/* ---------- 2. Pangkat (sementara mengikuti level akun) ---------- */
const V20_RANKS = [
  { name: "Seed", law: "Hukum Bumi" }, { name: "Sprout", law: "Hukum Bumi" }, { name: "Grove", law: "Hukum Bumi" },
  { name: "Forest", law: "Hukum Bumi" }, { name: "Ridge", law: "Hukum Bumi" }, { name: "Summit", law: "Hukum Bumi" },
  { name: "Gale", law: "Hukum Langit" }, { name: "Thunder", law: "Hukum Langit" }, { name: "Tempest", law: "Hukum Langit" },
  { name: "Aurora", law: "Hukum Langit" }, { name: "Zenith", law: "Hukum Langit" },
  { name: "Crescent", law: "Hukum Bintang" }, { name: "Equinox", law: "Hukum Bintang" },
  { name: "Eclipse", law: "Hukum Bintang" }, { name: "Nova", law: "Hukum Bintang" },
  { name: "Nebula", law: "Hukum Semesta" }, { name: "Galaxy", law: "Hukum Semesta" }, { name: "Cosmos", law: "Hukum Semesta" }
];
const V20_LEVELS_PER_RANK = 3;
const V20_LAW_RGB = { "Hukum Bumi": "164, 196, 110", "Hukum Langit": "120, 200, 255", "Hukum Bintang": "240, 200, 110", "Hukum Semesta": "190, 140, 255" };

function v20RankIndex(level) {
  return Math.max(0, Math.min(V20_RANKS.length - 1, Math.floor((level - 1) / V20_LEVELS_PER_RANK)));
}
function v20Rank(level) { return V20_RANKS[v20RankIndex(level)]; }
function v20NextRankLevel(level) {
  const i = v20RankIndex(level);
  return i >= V20_RANKS.length - 1 ? null : (i + 1) * V20_LEVELS_PER_RANK + 1;
}

playerTitle = function (level) { // v16.js: tulisan kecil di atas nama (beranda)
  return "Pangkat " + v20Rank(level).name;
};

function v20ApplyFrame() {
  const f = V20_FRAMES[v20State.frame] || V20_FRAMES.emas;
  document.documentElement.style.setProperty("--v20-frame", "conic-gradient(from 0deg, " + f.c + ")");
}
v20ApplyFrame();
updateAccountBar();


/* ---------- 3. Beranda ---------- */
function goToKamar() {
  const s = v20Show("kamar-screen");
  renderKamar(s);
}
function goToPergi() {
  const s = v20Show("pergi-screen");
  renderPergi(s);
}

(function setupHome() {
  const kamar = document.getElementById("home-kamar-btn");
  if (kamar) kamar.addEventListener("click", goToKamar);
  const pergi = document.getElementById("home-pergi-btn");
  if (pergi) pergi.addEventListener("click", goToPergi);
  const camBadge = document.querySelector("#avatar-btn .avatar-cam");
  if (camBadge) camBadge.textContent = "✎";
  const avatarBtn = document.getElementById("avatar-btn");
  if (avatarBtn) avatarBtn.setAttribute("aria-label", "Buka Kamar (profil)");

  // Tombol lama yang tujuannya berubah. Dipasang di document (fase tangkap) supaya
  // jalan lebih dulu daripada pendengar bawaan di file lain, lalu menghentikannya.
  document.addEventListener("click", function (e) {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    function take(fn) { e.stopPropagation(); e.preventDefault(); fn(); }
    if (t.closest("#avatar-btn")) return take(goToKamar);                 // dulu: pilih foto dari galeri
    if (t.closest("#daftar-back-btn")) return take(goToKamar);            // dulu: ke Beranda
    if (t.closest("#arena-menu-back-btn")) return take(goToPergi);        // dulu: ke Beranda
    if (t.closest("#result-arena-btn") && typeof lastBattle !== "undefined" && lastBattle && lastBattle.mode === "latihan") {
      return take(goToPelatihan);                                         // hasil latihan: kembali ke Ruang Pelatihan
    }
  }, true);
})();


/* ---------- 4. Kamar ---------- */
const V20_KAMAR = { src: "assets/v20/kamar.jpg", ratio: 512 / 286, daftar: [31, 61], surat: [45.5, 64] };
let kamarHintShown = false;

function v20AvatarNode(cls) {
  const wrap = v20El("span", "v20-avatar " + (cls || ""));
  wrap.appendChild(v20El("span", "v20-avatar-ring"));
  const img = v20El("span", "v20-avatar-img");
  if (playerAccount.avatar) {
    const i = new Image();
    i.src = playerAccount.avatar;
    i.alt = "";
    img.appendChild(i);
  } else {
    img.textContent = "👤";
  }
  wrap.appendChild(img);
  return wrap;
}

function v20RankBadge(level, cls) {
  const r = v20Rank(level);
  const b = v20El("span", "v20-rank " + (cls || ""));
  b.style.setProperty("--rk", V20_LAW_RGB[r.law] || "232, 200, 116");
  const sig = v20El("span", "v20-rank-sigil", r.name.charAt(0));
  b.appendChild(sig);
  const txt = v20El("span", "v20-rank-text");
  txt.appendChild(v20El("span", "v20-rank-name", r.name));
  txt.appendChild(v20El("span", "v20-rank-law", r.law));
  b.appendChild(txt);
  return b;
}

function renderKamar(screen) {
  // Tombol Daftar (dari index.html) dipindah ke atas gambar sebelum isi lama dibuang.
  const daftar = document.getElementById("home-daftar-btn");
  screen.innerHTML = "";

  const scene = v20Scene(V20_KAMAR.src, V20_KAMAR.ratio, "km-scene");
  if (daftar) {
    daftar.classList.add("v20-hot", "hot-daftar");
    daftar.style.setProperty("--x", V20_KAMAR.daftar[0] + "%");
    daftar.style.setProperty("--y", V20_KAMAR.daftar[1] + "%");
    scene.appendChild(daftar);
  }
  const surat = v20Hot(V20_KAMAR.surat[0], V20_KAMAR.surat[1], "hot-surat");
  surat.setAttribute("aria-label", "Buat Surat Izin");
  const pena = new Image();
  pena.src = "assets/v20/pena.png";
  pena.alt = "";
  pena.className = "hot-pena";
  surat.appendChild(pena);
  surat.appendChild(v20El("span", "hot-label", "Surat Izin"));
  surat.addEventListener("click", goToSurat);
  scene.appendChild(surat);
  screen.appendChild(scene);
  screen.appendChild(v20El("div", "v20-vignette"));

  // Bar profil di kiri
  const strip = v20El("aside", "km-strip");
  strip.appendChild(v20Back("Beranda", goToHomeScreen));

  const head = v20El("div", "km-head");
  const av = v20El("button", "km-avatar-btn");
  av.type = "button";
  av.setAttribute("aria-label", "Edit foto profil");
  av.appendChild(v20AvatarNode("km-avatar"));
  av.appendChild(v20El("span", "km-avatar-lv", "Lv. " + playerAccount.level));
  av.addEventListener("click", openProfileEditor);
  head.appendChild(av);
  const who = v20El("div", "km-who");
  who.appendChild(v20El("div", "km-name", playerAccount.name));
  who.appendChild(v20RankBadge(playerAccount.level, "km-rank"));
  head.appendChild(who);
  strip.appendChild(head);

  const need = expNeededForLevel(playerAccount.level); // account.js
  const lv = v20El("div", "km-level");
  const lvTop = v20El("div", "km-level-top");
  lvTop.appendChild(v20El("span", "km-level-num", "Level " + playerAccount.level));
  lvTop.appendChild(v20El("span", "km-level-exp", playerAccount.exp + "/" + need + " EXP"));
  lv.appendChild(lvTop);
  const bar = v20El("div", "km-exp-bar");
  const fill = v20El("div", "km-exp-fill");
  fill.style.width = Math.max(0, Math.min(100, (playerAccount.exp / need) * 100)) + "%";
  bar.appendChild(fill);
  lv.appendChild(bar);
  const nextLv = v20NextRankLevel(playerAccount.level);
  lv.appendChild(v20El("div", "km-next", nextLv ? "Naik pangkat ke " + V20_RANKS[v20RankIndex(playerAccount.level) + 1].name + " di Level " + nextLv : "Pangkat tertinggi"));
  strip.appendChild(lv);

  strip.appendChild(v20El("p", "km-motto" + (v20State.motto ? "" : " empty"), v20State.motto ? "“" + v20State.motto + "”" : "Belum ada motto. Tulis di Edit Profil."));

  const stats = v20El("div", "km-stats");
  function stat(label, value) {
    const s = v20El("div", "km-stat");
    s.appendChild(v20El("span", "km-stat-val", String(value)));
    s.appendChild(v20El("span", "km-stat-lbl", label));
    stats.appendChild(s);
  }
  stat("Menang", v20State.stats.wins);
  stat("Kalah", v20State.stats.losses);
  stat("Karakter", getAvailableCharacters().length);
  stat("Surat", v20PermitTotal());
  strip.appendChild(stats);

  const edit = v20El("button", "km-edit-btn", "✎ Edit Profil");
  edit.type = "button";
  edit.addEventListener("click", openProfileEditor);
  strip.appendChild(edit);
  screen.appendChild(strip);

  if (!kamarHintShown) {
    kamarHintShown = true;
    v20Toast("Ketuk buku untuk Daftar Karakter, ketuk pena untuk menulis surat izin.");
  }
}


/* ---------- 4b. Edit Profil (pangkas foto) ---------- */
const V20_CROP_OUT = 512;        // ukuran foto profil yang disimpan (px), tajam di layar HP
const V20_AVATAR_MAX = 350000;   // batas panjang data foto (karakter); storage.js menerima s.d. 400000
const V20_SRC_MAX_SIDE = 1280;   // foto asli disimpan terpisah (maks 1280 px) supaya bisa dipangkas ulang tanpa rabun
const V20_AVATAR_SRC_KEY = SAVE_KEY + "_foto_asli"; // storage.js

function v20AvatarSig(url) { return url ? url.length + ":" + url.slice(-24) : ""; }
function v20LoadAvatarSrc() {
  try {
    const o = JSON.parse(localStorage.getItem(V20_AVATAR_SRC_KEY) || "null");
    if (o && typeof o.src === "string" && o.src.indexOf("data:image/") === 0 && o.sig === v20AvatarSig(playerAccount.avatar)) return o;
  } catch (e) { /* abaikan */ }
  return null;
}
function v20SaveAvatarSrc(o) {
  try {
    if (o) localStorage.setItem(V20_AVATAR_SRC_KEY, JSON.stringify(o));
    else localStorage.removeItem(V20_AVATAR_SRC_KEY);
  } catch (e) {
    try { localStorage.removeItem(V20_AVATAR_SRC_KEY); } catch (e2) { /* abaikan */ }
  }
}

function openProfileEditor() {
  v20CloseOverlays();
  const modal = v20El("div", "v20-modal km-editor-wrap");
  const box = v20El("div", "km-editor");
  modal.appendChild(box);

  const headRow = v20El("div", "km-ed-head");
  headRow.appendChild(v20El("h3", "km-ed-title", "Edit Profil"));
  const x = v20El("button", "km-ed-x", "✕");
  x.type = "button";
  x.setAttribute("aria-label", "Tutup");
  headRow.appendChild(x);
  box.appendChild(headRow);

  const body = v20El("div", "km-ed-body");
  box.appendChild(body);

  /* --- kolom foto --- */
  const colPhoto = v20El("div", "km-ed-photo");
  const view = v20El("div", "km-crop");
  const canvas = document.createElement("canvas");
  canvas.className = "km-crop-canvas";
  view.appendChild(canvas);
  const empty = v20El("div", "km-crop-empty", "👤");
  view.appendChild(empty);
  view.appendChild(v20El("div", "km-crop-mask"));
  colPhoto.appendChild(view);
  const hint = v20El("p", "km-crop-hint", "Geser foto untuk memangkas. Cubit atau pakai bar untuk zoom.");
  colPhoto.appendChild(hint);

  const zoomRow = v20El("label", "km-zoom");
  zoomRow.appendChild(v20El("span", "", "Zoom"));
  const zoom = document.createElement("input");
  zoom.type = "range"; zoom.min = "1"; zoom.max = "4"; zoom.step = "0.01"; zoom.value = "1";
  zoomRow.appendChild(zoom);
  colPhoto.appendChild(zoomRow);

  const tools = v20El("div", "km-tools");
  const btnPick = v20El("button", "km-tool", "🖼 Ganti foto");
  const btnRot = v20El("button", "km-tool", "⟳ Putar");
  const btnDel = v20El("button", "km-tool km-tool-del", "🗑 Hapus");
  [btnPick, btnRot, btnDel].forEach(function (b) { b.type = "button"; tools.appendChild(b); });
  colPhoto.appendChild(tools);
  const file = document.createElement("input");
  file.type = "file"; file.accept = "image/*"; file.className = "hidden-file";
  colPhoto.appendChild(file);
  body.appendChild(colPhoto);

  /* --- kolom data --- */
  const colInfo = v20El("div", "km-ed-info");
  function field(label, input) {
    const f = v20El("label", "km-field");
    f.appendChild(v20El("span", "km-field-lbl", label));
    f.appendChild(input);
    colInfo.appendChild(f);
    return f;
  }
  const nameIn = document.createElement("input");
  nameIn.type = "text"; nameIn.maxLength = 16; nameIn.value = playerAccount.name; nameIn.autocomplete = "off";
  field("Nama", nameIn);
  const mottoIn = document.createElement("input");
  mottoIn.type = "text"; mottoIn.maxLength = 40; mottoIn.value = v20State.motto; mottoIn.placeholder = "contoh: Pedangku untuk yang lemah"; mottoIn.autocomplete = "off";
  field("Motto", mottoIn);

  let frame = v20State.frame;
  const frames = v20El("div", "km-frames");
  Object.keys(V20_FRAMES).forEach(function (k) {
    const sw = v20El("button", "km-frame" + (k === frame ? " active" : ""));
    sw.type = "button";
    sw.title = V20_FRAMES[k].name;
    sw.style.setProperty("--sw", "conic-gradient(from 0deg, " + V20_FRAMES[k].c + ")");
    sw.appendChild(v20El("span", "km-frame-name", V20_FRAMES[k].name));
    sw.addEventListener("click", function () {
      frame = k;
      frames.querySelectorAll(".km-frame").forEach(function (b) { b.classList.toggle("active", b === sw); });
      view.style.setProperty("--crop-frame", "conic-gradient(from 0deg, " + V20_FRAMES[k].c + ")");
    });
    frames.appendChild(sw);
  });
  const fr = v20El("div", "km-field");
  fr.appendChild(v20El("span", "km-field-lbl", "Bingkai foto"));
  fr.appendChild(frames);
  colInfo.appendChild(fr);

  const rankRow = v20El("div", "km-field");
  rankRow.appendChild(v20El("span", "km-field-lbl", "Pangkat"));
  rankRow.appendChild(v20RankBadge(playerAccount.level, "km-rank-sm"));
  colInfo.appendChild(rankRow);
  body.appendChild(colInfo);

  const foot = v20El("div", "km-ed-foot");
  const cancel = v20El("button", "km-btn", "Batal");
  const save = v20El("button", "km-btn km-btn-primary", "Simpan");
  cancel.type = "button"; save.type = "button";
  foot.appendChild(cancel);
  foot.appendChild(save);
  box.appendChild(foot);
  document.body.appendChild(modal);
  view.style.setProperty("--crop-frame", "conic-gradient(from 0deg, " + V20_FRAMES[frame].c + ")");

  /* --- logika pangkas --- */
  const st = { img: null, srcUrl: "", zoom: 1, ox: 0, oy: 0, rot: 0, dirty: false, removed: false };
  const ctx = canvas.getContext("2d");

  function viewSize() { return view.clientWidth || 150; }
  function rotDims() {
    if (!st.img) return { w: 1, h: 1 };
    const w = st.img.naturalWidth || st.img.width, h = st.img.naturalHeight || st.img.height;
    return (st.rot % 180) ? { w: h, h: w } : { w: w, h: h };
  }
  function baseScale(V) { const d = rotDims(); return V / Math.min(d.w, d.h); }
  function clamp() {
    const V = viewSize(), d = rotDims(), s = baseScale(V) * st.zoom;
    const mx = Math.max(0, (d.w * s - V) / 2), my = Math.max(0, (d.h * s - V) / 2);
    st.ox = Math.max(-mx, Math.min(mx, st.ox));
    st.oy = Math.max(-my, Math.min(my, st.oy));
  }
  function drawTo(c2, size) {
    const V = viewSize(), k = size / V;
    c2.save();
    c2.fillStyle = "#0c1222";
    c2.fillRect(0, 0, size, size);
    c2.imageSmoothingEnabled = true;
    c2.imageSmoothingQuality = "high";
    if (st.img) {
      const w = st.img.naturalWidth || st.img.width, h = st.img.naturalHeight || st.img.height;
      c2.translate(size / 2 + st.ox * k, size / 2 + st.oy * k);
      c2.rotate(st.rot * Math.PI / 180);
      const s = baseScale(V) * st.zoom * k;
      c2.scale(s, s);
      c2.drawImage(st.img, -w / 2, -h / 2);
    }
    c2.restore();
  }
  function draw() {
    const V = viewSize(), dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(V * dpr); canvas.height = Math.round(V * dpr);
    drawTo(ctx, canvas.width);
    empty.style.display = st.img ? "none" : "flex";
    zoom.disabled = !st.img; btnRot.disabled = !st.img; btnDel.disabled = !st.img;
  }
  function setImage(img, fresh) {
    st.img = img; st.zoom = 1; st.ox = 0; st.oy = 0; st.rot = 0;
    zoom.value = "1";
    if (fresh) { st.dirty = true; st.removed = false; st.srcUrl = ""; }
    draw();
  }
  const savedSrc = playerAccount.avatar ? v20LoadAvatarSrc() : null;
  if (savedSrc) {
    // Pakai foto asli yang disimpan + posisi pangkas terakhir, supaya zoom ulang tetap tajam.
    const orig = new Image();
    orig.onload = function () {
      setImage(orig, false);
      st.srcUrl = savedSrc.src;
      st.zoom = Math.max(1, Math.min(4, Number(savedSrc.z) || 1));
      st.rot = [0, 90, 180, 270].indexOf(savedSrc.rot) >= 0 ? savedSrc.rot : 0;
      st.ox = (Number(savedSrc.fx) || 0) * viewSize();
      st.oy = (Number(savedSrc.fy) || 0) * viewSize();
      zoom.value = String(st.zoom);
      clamp(); draw();
    };
    orig.src = savedSrc.src;
  } else if (playerAccount.avatar) {
    const cur = new Image();
    cur.onload = function () { setImage(cur, false); };
    cur.src = playerAccount.avatar;
  }
  draw();

  zoom.addEventListener("input", function () {
    st.zoom = Number(zoom.value); st.dirty = true; clamp(); draw();
  });
  btnRot.addEventListener("click", function () {
    st.rot = (st.rot + 90) % 360; st.dirty = true; clamp(); draw();
  });
  btnDel.addEventListener("click", function () {
    st.img = null; st.removed = true; st.dirty = false; draw();
  });
  btnPick.addEventListener("click", function () { file.click(); });
  file.addEventListener("change", function () {
    const f = file.files && file.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = function () {
      const raw = new Image();
      raw.onload = function () {
        // Foto besar dari kamera dikecilkan dulu (maks 1280 px) supaya ringan tapi tetap tajam.
        const w = raw.width, h = raw.height, k = Math.min(1, V20_SRC_MAX_SIDE / Math.max(w, h));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
        const cx = c.getContext("2d");
        cx.imageSmoothingQuality = "high";
        cx.drawImage(raw, 0, 0, c.width, c.height);
        let url = "";
        try { url = c.toDataURL("image/jpeg", 0.88); } catch (err) { url = ""; }
        if (!url) { setImage(raw, true); return; }
        const small = new Image();
        small.onload = function () { setImage(small, true); st.srcUrl = url; };
        small.src = url;
      };
      raw.src = reader.result;
      file.value = "";
    };
    reader.readAsDataURL(f);
  });

  // Geser (1 jari) dan cubit (2 jari)
  const pts = {};
  let pinch = null;
  view.addEventListener("pointerdown", function (e) {
    if (!st.img) return;
    view.setPointerCapture(e.pointerId);
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    const ids = Object.keys(pts);
    if (ids.length === 2) {
      const a = pts[ids[0]], b = pts[ids[1]];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: st.zoom };
    }
  });
  view.addEventListener("pointermove", function (e) {
    const p = pts[e.pointerId];
    if (!p || !st.img) return;
    const ids = Object.keys(pts);
    if (ids.length >= 2 && pinch) {
      p.x = e.clientX; p.y = e.clientY;
      const a = pts[ids[0]], b = pts[ids[1]];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      st.zoom = Math.max(1, Math.min(4, pinch.z * d / Math.max(1, pinch.d)));
      zoom.value = String(st.zoom);
    } else {
      st.ox += e.clientX - p.x; st.oy += e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
    }
    st.dirty = true; clamp(); draw();
  });
  function up(e) { delete pts[e.pointerId]; if (Object.keys(pts).length < 2) pinch = null; }
  view.addEventListener("pointerup", up);
  view.addEventListener("pointercancel", up);

  function close() { modal.remove(); }
  x.addEventListener("click", close);
  cancel.addEventListener("click", close);
  modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
  save.addEventListener("click", function () {
    playerAccount.name = cleanPlayerName(nameIn.value); // account.js
    v20State.motto = mottoIn.value.trim().slice(0, 40);
    v20State.frame = frame;
    let srcToKeep;
    if (st.removed && !st.img) {
      playerAccount.avatar = "";
      srcToKeep = null;
    } else if (st.img && st.dirty) {
      let url = "";
      [V20_CROP_OUT, 384, 256].some(function (size) {
        const out = document.createElement("canvas");
        out.width = size; out.height = size;
        drawTo(out.getContext("2d"), size);
        return [0.9, 0.84, 0.78, 0.7].some(function (q) {
          try { url = out.toDataURL("image/jpeg", q); } catch (err) { url = ""; return true; }
          return url.length <= V20_AVATAR_MAX;
        }) && url.length <= V20_AVATAR_MAX;
      });
      if (url && url.length <= V20_AVATAR_MAX) {
        playerAccount.avatar = url;
        const V = viewSize();
        srcToKeep = st.srcUrl ? { src: st.srcUrl, z: st.zoom, rot: st.rot, fx: st.ox / V, fy: st.oy / V, sig: v20AvatarSig(url) } : null;
      }
    }
    v20ApplyFrame();
    if (typeof saveGame === "function") saveGame();
    if (srcToKeep !== undefined) v20SaveAvatarSrc(srcToKeep);
    updateAccountBar();
    close();
    const ks = document.getElementById("kamar-screen");
    if (ks && !ks.classList.contains("hidden")) renderKamar(ks);
    v20Toast("Profil disimpan.");
  });
}


/* ---------- 5. Surat Izin ---------- */
function goToSurat() {
  const s = v20Show("surat-screen");
  renderSurat(s);
}

function v20BagRow(cls) {
  const row = v20El("div", "v20-bag " + (cls || ""));
  row.appendChild(v20El("span", "v20-bag-title", "🎒 Tas"));
  V20_PERMIT_ORDER.forEach(function (k) {
    const p = V20_PERMITS[k];
    const chip = v20El("span", "v20-bag-chip" + (v20State.permits[k] ? "" : " zero"));
    chip.style.setProperty("--pc", p.rgb);
    chip.dataset.permit = k;
    chip.appendChild(v20El("span", "", p.icon));
    chip.appendChild(v20El("span", "v20-bag-name", p.short));
    chip.appendChild(v20El("b", "v20-bag-n", "×" + v20State.permits[k]));
    row.appendChild(chip);
  });
  return row;
}

function renderSurat(screen) {
  screen.innerHTML = "";
  screen.appendChild(v20El("div", "sr-desk"));
  screen.appendChild(v20El("div", "v20-vignette"));

  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Kamar", goToKamar));
  const bag = v20BagRow("sr-bag");
  top.appendChild(bag);
  screen.appendChild(top);

  const paper = v20El("div", "sr-paper");
  paper.appendChild(v20El("div", "sr-kicker", "Surat Izin"));
  paper.appendChild(v20El("p", "sr-to", "Kepada Penjaga Gerbang Accurant,"));
  paper.appendChild(v20El("p", "sr-line", "Dengan surat ini, saya memohon izin untuk pergi."));

  const q = v20El("div", "sr-question");
  q.appendChild(v20El("span", "sr-q-text", "Ingin pergi ke mana?"));
  paper.appendChild(q);

  const opts = v20El("div", "sr-options");
  V20_PERMIT_ORDER.forEach(function (k, i) {
    const p = V20_PERMITS[k];
    const b = v20El("button", "sr-opt");
    b.type = "button";
    b.style.setProperty("--i", String(i));
    b.style.setProperty("--pc", p.rgb);
    b.appendChild(v20El("span", "sr-box"));
    b.appendChild(v20El("span", "sr-opt-text", "“" + p.ask + "”"));
    b.appendChild(v20El("span", "sr-opt-n", "di tas ×" + v20State.permits[k]));
    b.addEventListener("click", function () { writePermit(k, b, paper); });
    opts.appendChild(b);
  });
  paper.appendChild(opts);

  const sign = v20El("div", "sr-sign");
  sign.appendChild(v20El("span", "sr-sign-lbl", "Tertanda,"));
  sign.appendChild(v20El("span", "sr-sign-name", playerAccount.name));
  paper.appendChild(sign);
  paper.appendChild(v20El("div", "sr-seal"));
  screen.appendChild(paper);

  const quill = new Image();
  quill.src = "assets/v20/pena.png";
  quill.alt = "";
  quill.className = "sr-quill";
  screen.appendChild(quill);
}

let suratBusy = false;
function writePermit(kind, btn, paper) {
  if (suratBusy) return;
  const p = V20_PERMITS[kind];
  if (v20State.permits[kind] >= V20_PERMIT_MAX) {
    v20Toast("Tasmu sudah berisi " + V20_PERMIT_MAX + " " + p.name + ". Pakai dulu sebelum menulis lagi.");
    btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake");
    return;
  }
  suratBusy = true;
  paper.querySelectorAll(".sr-opt").forEach(function (b) { b.classList.toggle("chosen", b === btn); });
  paper.classList.add("writing");
  const quill = document.querySelector("#surat-screen .sr-quill");
  if (quill) quill.classList.add("writing");

  setTimeout(function () {
    paper.classList.add("sealed");
  }, 900);
  setTimeout(function () {
    v20State.permits[kind] += 1;
    if (typeof saveGame === "function") saveGame();
    paper.classList.add("fly");
    v20Toast("✉ " + p.name + " masuk ke tas (×" + v20State.permits[kind] + ").");
  }, 1700);
  setTimeout(function () {
    suratBusy = false;
    const s = document.getElementById("surat-screen");
    if (s && !s.classList.contains("hidden")) renderSurat(s);
  }, 2400);
}


/* ---------- 6. Pergi & tagihan surat izin ---------- */
const V20_DESTINATIONS = [
  { id: "adventure", label: "Berpetualang", sub: "Keluar kota bersama guild", icon: "🧭", go: function () { goToPetualang(); }, permit: "adventure", keep: true },
  { id: "academy", label: "Akademi Sihir", sub: "Ability Classroom", icon: "🔮", go: function () { goToGerbang(); }, permit: "academy" },
  { id: "battle", label: "Bertempur", sub: "Arena: Roulette & Roster", icon: "⚔️", go: function () { goToArenaMenu(); }, permit: "battle" }, // arena.js
  { id: "lock1", locked: true },
  { id: "lock2", locked: true }
];

function renderPergi(screen) {
  screen.innerHTML = "";
  screen.appendChild(v20El("div", "pg-bg"));
  screen.appendChild(v20El("div", "v20-vignette"));
  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Beranda", goToHomeScreen));
  top.appendChild(v20BagRow("pg-bag"));
  screen.appendChild(top);

  const wrap = v20El("div", "pg-wrap");
  const head = v20El("div", "pg-head");
  head.appendChild(v20El("div", "pg-kicker", "Gerbang Kota"));
  head.appendChild(v20El("h2", "pg-title", "Pergi"));
  wrap.appendChild(head);

  const list = v20El("div", "pg-list");
  V20_DESTINATIONS.forEach(function (d, i) {
    const b = v20El("button", "pg-btn" + (d.locked ? " locked" : ""));
    b.type = "button";
    b.style.setProperty("--i", String(i));
    if (d.locked) {
      b.appendChild(v20Icon("ic-lock", "pg-lock"));
      b.appendChild(v20El("span", "pg-btn-label", "Terkunci"));
      b.addEventListener("click", function () { v20Toast("Tujuan ini belum dibuka. Tunggu update berikutnya."); });
    } else {
      const p = V20_PERMITS[d.permit];
      b.style.setProperty("--pc", p.rgb);
      b.appendChild(v20El("span", "pg-btn-ic", d.icon));
      const t = v20El("span", "pg-btn-text");
      t.appendChild(v20El("span", "pg-btn-label", d.label));
      t.appendChild(v20El("span", "pg-btn-sub", d.sub));
      b.appendChild(t);
      b.appendChild(v20El("span", "pg-btn-permit" + (v20State.permits[d.permit] ? "" : " zero"), "✉ " + v20State.permits[d.permit]));
      b.addEventListener("click", function () { askPermit(d); });
    }
    list.appendChild(b);
  });
  wrap.appendChild(list);
  screen.appendChild(wrap);
}

/** "Sudah punya surat izin?" Pemain menyerahkan surat yang cocok dari tasnya. */
function askPermit(dest) {
  v20CloseOverlays();
  const need = dest.permit;
  const p = V20_PERMITS[need];
  const modal = v20El("div", "v20-modal pm-wrap");
  const box = v20El("div", "pm-box");
  box.style.setProperty("--pc", p.rgb);
  box.appendChild(v20El("div", "pm-guard", "🛡️"));
  box.appendChild(v20El("h3", "pm-title", "Sudah punya surat izin?"));
  box.appendChild(v20El("p", "pm-sub", "Tujuan: " + dest.label + ". Serahkan " + p.name + " dari tasmu."));

  const msg = v20El("p", "pm-msg");
  const letters = v20El("div", "pm-letters");
  let done = false;
  V20_PERMIT_ORDER.forEach(function (k) {
    const q = V20_PERMITS[k];
    const n = v20State.permits[k];
    const card = v20El("button", "pm-letter" + (n ? "" : " empty") + (k === need ? " match" : ""));
    card.type = "button";
    card.style.setProperty("--lc", q.rgb);
    card.appendChild(v20El("span", "pm-letter-ic", "✉"));
    card.appendChild(v20El("span", "pm-letter-name", q.short));
    card.appendChild(v20El("span", "pm-letter-n", "×" + n));
    card.disabled = !n;
    card.addEventListener("click", function () {
      if (done) return;
      if (k !== need) {
        msg.textContent = "Ini surat untuk " + q.short + ", bukan " + dest.label + ".";
        msg.className = "pm-msg bad";
        card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
        return;
      }
      done = true;
      card.classList.add("given");
      if (!dest.keep) {
        v20State.permits[need] = Math.max(0, v20State.permits[need] - 1);
        if (typeof saveGame === "function") saveGame();
      }
      msg.textContent = dest.keep ? "Penjaga membaca suratmu..." : "Surat diterima. Silakan lewat.";
      msg.className = "pm-msg ok";
      setTimeout(function () { modal.remove(); dest.go(); }, 850);
    });
    letters.appendChild(card);
  });
  box.appendChild(v20El("div", "pm-bag-lbl", "🎒 Isi tasmu"));
  box.appendChild(letters);
  box.appendChild(msg);

  const actions = v20El("div", "pm-actions");
  if (!v20State.permits[need]) {
    msg.textContent = "Kamu belum punya " + p.name + ". Tulis dulu di meja Kamar.";
    msg.className = "pm-msg bad";
    const write = v20El("button", "km-btn km-btn-primary", "✎ Tulis di Kamar");
    write.type = "button";
    write.addEventListener("click", function () { modal.remove(); goToSurat(); });
    actions.appendChild(write);
  }
  const cancel = v20El("button", "km-btn", "Batal");
  cancel.type = "button";
  cancel.addEventListener("click", function () { modal.remove(); });
  actions.appendChild(cancel);
  box.appendChild(actions);
  modal.appendChild(box);
  modal.addEventListener("click", function (e) { if (e.target === modal) modal.remove(); });
  document.body.appendChild(modal);
}


/* ---------- 7. Berpetualang ---------- */
const V20_CASTLE = { src: "assets/v20/kastil.jpg", ratio: 1600 / 893 };

function goToPetualang() {
  const s = v20Show("petualang-screen");
  s.innerHTML = "";
  s.appendChild(v20Scene(V20_CASTLE.src, V20_CASTLE.ratio, "pt-scene"));
  s.appendChild(v20El("div", "v20-vignette"));
  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Pergi", goToPergi));
  s.appendChild(top);
  const card = v20El("div", "pt-card");
  card.appendChild(v20El("div", "pt-ic", "🧭"));
  card.appendChild(v20El("h2", "pt-title", "Sabar, guild-mu belum ada"));
  card.appendChild(v20El("p", "pt-sub", "Petualangan dibuka setelah guild berdiri. Penjaga mengembalikan surat izinmu ke tas."));
  s.appendChild(card);
}


/* ---------- 8. Akademi Sihir ---------- */
const V20_ACADEMY = {
  src: "assets/v20/akademi.jpg", ratio: 1600 / 893,
  belajar: [57.8, 64],   // pintu utama
  latih: [30, 74],       // di atas tangga yang turun (kiri bawah), panah ke kiri bawah
  misi: [9.5, 84]        // kiri bawah, panah ke kiri
};

function goToGerbang() {
  const s = v20Show("gerbang-screen");
  s.innerHTML = "";
  s.appendChild(v20Scene(V20_CASTLE.src, V20_CASTLE.ratio, "gb-scene"));
  s.appendChild(v20El("div", "v20-vignette"));
  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Pergi", goToPergi));
  s.appendChild(top);
  const head = v20El("div", "gb-head");
  head.appendChild(v20El("div", "pg-kicker", "Ability Classroom"));
  head.appendChild(v20El("h2", "pg-title", "Akademi Sihir"));
  s.appendChild(head);
  const enter = v20El("button", "gb-enter", "Masuk");
  enter.type = "button";
  enter.addEventListener("click", goToAkademi);
  s.appendChild(enter);
}

function v20HotBtn(pos, label, arrow, cls, onClick) {
  const b = v20Hot(pos[0], pos[1], "ak-hot " + (cls || ""));
  if (arrow) b.appendChild(v20El("span", "ak-arrow", arrow));
  b.appendChild(v20El("span", "ak-label", label));
  b.addEventListener("click", onClick);
  return b;
}

function goToAkademi() {
  const s = v20Show("akademi-screen");
  s.innerHTML = "";
  const sc = v20Scene(V20_ACADEMY.src, V20_ACADEMY.ratio, "ak-scene");
  sc.appendChild(v20HotBtn(V20_ACADEMY.belajar, "Ruang Belajar", "", "ak-belajar", goToBelajar));
  sc.appendChild(v20HotBtn(V20_ACADEMY.latih, "Ruang Pelatihan", "↙", "ak-latih", goToPelatihan));
  sc.appendChild(v20HotBtn(V20_ACADEMY.misi, "Ambil Misi", "←", "ak-misi", function () { v20Toast("Ambil Misi segera hadir."); }));
  s.appendChild(sc);
  s.appendChild(v20El("div", "v20-vignette soft"));
  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Keluar Akademi", goToPergi));
  const t = v20El("div", "ak-title", "Akademi Sihir");
  top.appendChild(t);
  s.appendChild(top);
}


/* ---------- 9. Ruang Belajar (Pelajari = isi panduan Baca) ---------- */
function goToBelajar() {
  const s = v20Show("belajar-screen");
  s.innerHTML = "";
  s.appendChild(v20Scene("assets/v20/kelas.jpg", 512 / 286, "bl-scene"));
  s.appendChild(v20El("div", "v20-vignette soft"));
  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Akademi", goToAkademi));
  top.appendChild(v20El("div", "ak-title", "Ruang Belajar"));
  s.appendChild(top);

  const panel = v20El("aside", "bl-panel");
  const tab = v20El("button", "bl-tab");
  tab.type = "button";
  tab.setAttribute("aria-label", "Pelajari");
  const ic = v20El("span", "bl-tab-ic");
  ic.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#0b1120" stroke="#e6cf9a" stroke-width="2"/><rect x="15" y="15" width="22" height="29" rx="2.5" fill="#bfae84" transform="rotate(-9 26 30)"/><path d="M21 17h19a2 2 0 0 1 2 2v19l-7 7H21a2 2 0 0 1-2-2V19a2 2 0 0 1 2-2z" fill="#fff6e0"/><path d="M42 38h-5a2 2 0 0 0-2 2v5z" fill="#bfae84"/><path d="M24 24h13M24 29h13M24 34h8" stroke="#0b1120" stroke-width="2.2" stroke-linecap="round"/></svg>';
  tab.appendChild(ic);
  tab.appendChild(v20El("span", "bl-tab-label", "Pelajari"));
  panel.appendChild(tab);

  const body = v20El("div", "bl-body");
  const root = document.getElementById("baca-root"); // index.html, isinya digambar baca.js
  if (root) body.appendChild(root);
  panel.appendChild(body);
  s.appendChild(panel);

  tab.addEventListener("click", function () {
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open);
    if (open && typeof renderBacaScreen === "function") renderBacaScreen(); // baca.js
  });
}


/* ---------- 10. Ruang Pelatihan & Peralatan ---------- */
function goToPelatihan() {
  const s = v20Show("pelatihan-screen");
  s.innerHTML = "";
  const pan = v20El("div", "pl-pan");
  pan.style.backgroundImage = "url('assets/v20/pelatihan.jpg')";
  const gear = v20El("button", "pl-gear");
  gear.type = "button";
  gear.appendChild(v20El("span", "pl-gear-ic", "🪄"));
  gear.appendChild(v20El("span", "pl-gear-label", "Lihat Peralatan"));
  gear.addEventListener("click", goToPeralatan);
  pan.appendChild(gear);
  s.appendChild(pan);
  s.appendChild(v20El("div", "v20-vignette soft"));

  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Akademi", goToAkademi));
  top.appendChild(v20El("div", "ak-title", "Ruang Pelatihan"));
  s.appendChild(top);

  const center = v20El("div", "pl-center");
  const train = v20El("button", "pl-btn pl-train", "Berlatih");
  train.type = "button";
  train.addEventListener("click", goToBerlatih);
  const tut = v20El("button", "pl-btn pl-tut", "Tutorial");
  tut.type = "button";
  tut.addEventListener("click", function () {
    if (typeof startTutorial === "function") startTutorial(); // tutorial.js
  });
  center.appendChild(train);
  center.appendChild(tut);
  s.appendChild(center);
}

const V20_WANDS = [
  { img: "assets/v20/tongkat-1.jpg", name: "Tongkat Safir Rune", plus: "Sihir Es & Air +",
    desc: "Safir di ujungnya memperkuat sihir es dan air. Rune di gagangnya menyimpan sisa mana, jadi mantra berikutnya lebih hemat." },
  { img: "assets/v20/tongkat-2.jpg", name: "Tongkat Akar Kelana", plus: "Kecepatan +",
    desc: "Dari akar pohon tua yang ringan. Penggunanya bergerak lebih gesit dan lebih sering mendapat giliran duluan." },
  { img: "assets/v20/tongkat-3.jpg", name: "Tongkat Pelajar Rune", plus: "Stabil",
    desc: "Tongkat murid akademi. Kekuatannya biasa saja, tetapi mantranya jarang meleset. Cocok untuk pemula." },
  { img: "assets/v20/tongkat-4.jpg", name: "Tongkat Bisikan Roh", plus: "Stun lebih lama",
    desc: "Roh yang tersegel di dalamnya berbisik ke telinga musuh. Efek stun dan bingung bertahan lebih lama." },
  { img: "assets/v20/tongkat-5.jpg", name: "Tongkat Tanduk Bulan Sabit", plus: "Petir tunggal +",
    desc: "Tanduk sabit di ujungnya memanggil petir. Damage besar ke satu musuh, tapi boros mana." },
  { img: "assets/v20/tongkat-6.jpg", name: "Tongkat Segel Ungu", plus: "Tahan sihir",
    desc: "Segel ungu menolak kutukan dan mengurangi damage sihir yang mengenai pemiliknya." }
];

function goToPeralatan() {
  const s = v20Show("peralatan-screen");
  s.innerHTML = "";
  s.appendChild(v20Scene("assets/v20/peralatan.jpg", 512 / 217, "pr-scene"));
  s.appendChild(v20El("div", "v20-vignette soft"));
  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Ruang Pelatihan", goToPelatihan));
  top.appendChild(v20El("div", "ak-title", "Peralatan"));
  s.appendChild(top);

  const bar = v20El("div", "pr-bar");
  const note = v20El("div", "pr-note");
  note.appendChild(v20El("span", "pr-note-ic", "🔒"));
  note.appendChild(v20El("span", "", "Kamu ga tau harganya, jangan dibeli dulu."));
  bar.appendChild(note);
  const row = v20El("div", "pr-row");
  V20_WANDS.forEach(function (w, i) {
    const c = v20El("div", "pr-card");
    c.style.setProperty("--i", String(i));
    const art = v20El("div", "pr-art");
    art.style.backgroundImage = "url('" + w.img + "')";
    art.appendChild(v20El("span", "pr-tag", "Tidak dijual"));
    c.appendChild(art);
    c.appendChild(v20El("div", "pr-name", w.name));
    c.appendChild(v20El("div", "pr-plus", w.plus));
    c.appendChild(v20El("div", "pr-desc", w.desc));
    row.appendChild(c);
  });
  bar.appendChild(row);
  s.appendChild(bar);
}


/* ---------- 11. Berlatih: lawan Junior/Senior, 1-2 karakter, Easy/Normal/Hard ---------- */
const V20_TRAIN_MAX = 2;
const V20_TRAIN_DIFFS = ["easy", "normal", "hard"];
const V20_TRAIN_FOES = {
  Junior: { title: "Junior", sub: "Lawan setingkat murid baru. Cocok untuk pemanasan." },
  Senior: { title: "Senior", sub: "Kakak tingkat. Lebih tebal dan lebih keras pukulannya." }
};
let berlatih = { step: "foe", foe: null, team: [] };

if (typeof ARENA_MODE_NAME !== "undefined") ARENA_MODE_NAME.latihan = "Latihan"; // arena.js

function goToBerlatih() {
  berlatih = { step: "foe", foe: null, team: savedTrainTeam() };
  v20Show("berlatih-screen");
  renderBerlatih();
}

function savedTrainTeam() {
  const ok = getAvailableCharacters().map(function (c) { return c.id; });
  return (savedFormationIds || []).filter(function (id) { return ok.indexOf(id) !== -1; }).slice(0, V20_TRAIN_MAX);
}

function berlatihBack() {
  if (berlatih.step === "diff") berlatih.step = "team";
  else if (berlatih.step === "team") berlatih.step = "foe";
  else { goToPelatihan(); return; }
  renderBerlatih();
}

function rankChars(rank) {
  return CHARACTER_DATABASE.filter(function (c) {
    return c.rank === rank && (typeof isCharacterVisible !== "function" || isCharacterVisible(c)); // progression/unlocks.js
  });
}

function renderBerlatih() {
  const s = document.getElementById("berlatih-screen");
  s.innerHTML = "";
  s.appendChild(v20El("div", "bt-bg"));
  s.appendChild(v20El("div", "v20-vignette"));
  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back(berlatih.step === "foe" ? "Ruang Pelatihan" : "Kembali", berlatihBack));
  const steps = v20El("div", "bt-steps");
  [["foe", "Lawan"], ["team", "Tim"], ["diff", "Kesulitan"]].forEach(function (st, i) {
    const order = ["foe", "team", "diff"];
    const cls = st[0] === berlatih.step ? " now" : (order.indexOf(st[0]) < order.indexOf(berlatih.step) ? " done" : "");
    steps.appendChild(v20El("span", "bt-step" + cls, (i + 1) + ". " + st[1]));
  });
  top.appendChild(steps);
  s.appendChild(top);

  const wrap = v20El("div", "bt-wrap");
  s.appendChild(wrap);

  if (berlatih.step === "foe") {
    wrap.appendChild(v20El("h2", "bt-title", "Siapa lawanmu?"));
    const row = v20El("div", "bt-foes");
    Object.keys(V20_TRAIN_FOES).forEach(function (rank, i) {
      const f = V20_TRAIN_FOES[rank];
      const b = v20El("button", "bt-foe bt-foe-" + rank.toLowerCase());
      b.type = "button";
      b.style.setProperty("--i", String(i));
      const faces = v20El("span", "bt-faces");
      rankChars(rank).slice(0, 4).forEach(function (c) {
        const p = v20El("span", "char-portrait bt-face");
        setPortrait(p, c); // selection.js
        faces.appendChild(p);
      });
      b.appendChild(faces);
      b.appendChild(v20El("span", "bt-foe-name", f.title));
      b.appendChild(v20El("span", "bt-foe-sub", f.sub));
      b.addEventListener("click", function () { berlatih.foe = rank; berlatih.step = "team"; renderBerlatih(); });
      row.appendChild(b);
    });
    wrap.appendChild(row);
    return;
  }

  if (berlatih.step === "team") {
    wrap.appendChild(v20El("h2", "bt-title", "Pilih karaktermu (1-2)"));
    const chars = getAvailableCharacters();
    if (!chars.length) {
      wrap.appendChild(v20El("p", "bt-empty", "Kamu belum punya karakter."));
      return;
    }
    const grid = v20El("div", "bt-grid");
    chars.forEach(function (c) {
      const idx = berlatih.team.indexOf(c.id);
      const card = v20El("button", "bt-char" + (idx !== -1 ? " picked" : ""));
      card.type = "button";
      const p = v20El("span", "char-portrait bt-char-portrait");
      setPortrait(p, c);
      card.appendChild(p);
      card.appendChild(v20El("span", "bt-char-name", c.name));
      card.appendChild(v20El("span", "bt-char-rank", c.rank));
      if (idx !== -1) card.appendChild(v20El("span", "bt-char-num", String(idx + 1)));
      card.addEventListener("click", function () {
        const i = berlatih.team.indexOf(c.id);
        if (i !== -1) berlatih.team.splice(i, 1);
        else if (berlatih.team.length < V20_TRAIN_MAX) berlatih.team.push(c.id);
        else { berlatih.team.shift(); berlatih.team.push(c.id); }
        berlatihScroll = grid.scrollTop; // posisi gulir tetap setelah digambar ulang
        renderBerlatih();
      });
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    if (berlatihScroll) grid.scrollTop = berlatihScroll;

    const foot = v20El("div", "bt-foot");
    foot.appendChild(v20El("span", "bt-foot-note", "Lawan: " + berlatih.foe + " · jumlah lawan = jumlah timmu"));
    const next = v20El("button", "bt-next", berlatih.team.length ? "Lanjut (" + berlatih.team.length + ")" : "Pilih minimal 1");
    next.type = "button";
    next.disabled = !berlatih.team.length;
    next.addEventListener("click", function () { berlatihScroll = 0; berlatih.step = "diff"; renderBerlatih(); });
    foot.appendChild(next);
    wrap.appendChild(foot);
    return;
  }

  // Kesulitan
  wrap.appendChild(v20El("h2", "bt-title", "Pilih kesulitan"));
  const row = v20El("div", "bt-diffs");
  V20_TRAIN_DIFFS.forEach(function (key, i) {
    const b = v20El("button", "dp-card dp-" + key + " bt-diff");
    b.type = "button";
    b.style.setProperty("--i", String(i));
    const sig = v20El("span", "dp-sigil");
    sig.innerHTML = difficultySigil(i + 1); // selection.js
    b.appendChild(sig);
    b.appendChild(v20El("span", "dp-title", DIFFICULTY_LEVELS[key].label));
    b.appendChild(v20El("span", "dp-sub", DIFFICULTY_STYLE[key].name));
    b.appendChild(v20El("span", "dp-desc", DIFFICULTY_STYLE[key].roster));
    b.appendChild(v20El("span", "dp-reward", "Hadiah dasar ×" + ROSTER_REWARD[key]));
    b.addEventListener("click", function () { startTraining(key); });
    row.appendChild(b);
  });
  wrap.appendChild(row);
}
let berlatihScroll = 0;

function startTraining(diffKey) {
  const team = buildTeamFromIds(berlatih.team).filter(Boolean); // selection.js
  if (!team.length) return;
  const ids = berlatih.team.slice();
  let pool = rankChars(berlatih.foe).filter(function (c) { return ids.indexOf(c.id) === -1; });
  if (pool.length < team.length) pool = rankChars(berlatih.foe);
  pool = shuffled(pool); // arena.js
  const foes = [];
  for (let i = 0; i < team.length; i++) foes.push(pool[i % pool.length]);
  arenaMode = "latihan";
  currentDifficulty = diffKey;
  freeBattleEnemyTeam = foes;
  startBattle(team); // main.js (+ arenaIntro.js)
}

// Latihan tidak menimpa formasi 4 orang yang tersimpan untuk Arena.
saveCurrentFormation = (function (orig) { // formation.js
  return function (ids) {
    if (typeof arenaMode !== "undefined" && arenaMode === "latihan") return;
    return orig.apply(this, arguments);
  };
})(saveCurrentFormation);

// Latar arena latihan (gambar ruang pelatihan; diganti gambar arena latihan saat sudah ada)
(function setupTrainBg() {
  const bg = document.getElementById("app-bg");
  if (bg && !bg.querySelector(".bg-train")) {
    const d = v20El("div", "bg-train");
    const shade = bg.querySelector(".bg-shade");
    bg.insertBefore(d, shade || null);
  }
})();

initBattle = (function (orig) { // battle.js (+ mechanics.js, progression.js)
  return function () {
    const training = (typeof arenaMode !== "undefined" && arenaMode === "latihan") || !!window.v20TutorialActive;
    document.body.classList.toggle("v20-train", training);
    return orig.apply(this, arguments);
  };
})(initBattle);

// Tombol hasil: "Ruang Pelatihan" untuk latihan, "Menu Arena" untuk arena biasa.
showResultScreen = (function (orig) { // account.js (+ progression.js)
  return function () {
    const r = orig.apply(this, arguments);
    const btn = document.getElementById("result-arena-btn");
    if (btn) btn.textContent = (typeof lastBattle !== "undefined" && lastBattle && lastBattle.mode === "latihan") ? "⚔ Ruang Pelatihan" : "⚔ Menu Arena";
    return r;
  };
})(showResultScreen);
