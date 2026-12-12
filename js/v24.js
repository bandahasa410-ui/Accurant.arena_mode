/* ============================================
   ACCURANT - V24.JS
   Akademi Sihir (halaman setelah tombol Masuk):
   tombol persegi panjang di tengah layar, bertumpuk ke bawah.
   Menggantikan tombol-tombol yang dulu menempel di gambar (v20.js).
   Dimuat setelah v20.js dan v22.js.
   ============================================ */

const V24_ACADEMY_MENU = [
  { label: "Ruang Belajar", sub: "Pelajari, karakter, ramuan & kuis", icon: "ic-book", go: function () { goToBelajar(); }, main: true }, // v22.js
  { label: "Ruang Pelatihan", sub: "Berlatih, tutorial & peralatan", icon: "ic-swords", go: function () { goToPelatihan(); } },  // v20.js
  { label: "Ambil Misi", sub: "Papan misi akademi", icon: "ic-letter", go: function () { goToMisi(); } }                         // v22.js
];

function v24AkBtn(item, i) {
  const b = v20El("button", "ak-btn" + (item.main ? " main" : ""));
  b.type = "button";
  b.style.setProperty("--i", String(i));
  const ic = v20El("span", "ak-btn-ic");
  ic.innerHTML = '<svg class="ic"><use href="#' + item.icon + '"/></svg>';
  b.appendChild(ic);
  const txt = v20El("span", "ak-btn-txt");
  txt.appendChild(v20El("span", "ak-btn-label", item.label));
  txt.appendChild(v20El("span", "ak-btn-sub", item.sub));
  b.appendChild(txt);
  b.appendChild(v20El("span", "ak-btn-chev", "›"));
  b.addEventListener("click", item.go);
  return b;
}

goToAkademi = function () {
  const s = v20Show("akademi-screen");
  s.innerHTML = "";
  s.appendChild(v20Scene(V20_ACADEMY.src, V20_ACADEMY.ratio, "ak-scene")); // gambar saja, tanpa tombol menempel
  s.appendChild(v20El("div", "v20-vignette soft"));
  const menu = v20El("nav", "ak-menu");
  V24_ACADEMY_MENU.forEach(function (item, i) { menu.appendChild(v24AkBtn(item, i)); });
  s.appendChild(menu);
  const top = v20El("div", "v20-topbar");
  top.appendChild(v20Back("Beranda", goToHomeScreen));
  top.appendChild(v20El("div", "ak-title", "Akademi Sihir"));
  s.appendChild(top);
};
