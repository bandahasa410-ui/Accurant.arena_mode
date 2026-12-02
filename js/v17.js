/* ============================================
   ACCURANT - V17.JS
   Tampilan baru v17 (dimuat setelah v16.js):
   - Toko Artefak: kartu kecil berjajar di tengah, latar ruang artefak
     (assets/bg/toko-artefak.jpg, gayanya di css/v17.css).
   Gambar artefak (opsional): taruh file di assets/artifacts/<id>.jpg
   lalu isi "img" di V17_ARTIFACT_ART di bawah. Tanpa gambar, kartu
   memakai lambang bawaan.
   ============================================ */

const V17_ARTIFACT_ART = {
  spell_execute:    { rgb: "214, 90, 90",   glyph: "blade",  img: null },
  spell_barrier:    { rgb: "94, 148, 214",  glyph: "shield", img: null },
  spell_revive:     { rgb: "240, 190, 90",  glyph: "flame",  img: null },
  spell_storm_stun: { rgb: "120, 200, 255", glyph: "frost",  img: null }
};

const V17_TARGET_LABEL = {
  single_enemy: "Satu musuh",
  all_enemies: "Semua musuh",
  area_enemies: "Area musuh",
  single_ally: "Satu teman",
  all_allies: "Semua teman",
  area_allies: "Area teman",
  single_fallen_ally: "Teman tumbang"
};

// Lambang bawaan (garis, viewBox 48x48)
const V17_GLYPHS = {
  blade:
    '<path d="M40 5l3 3-21 21-3-3z"/><path d="M15 25l8 8M12 36l5-5M10 34l4 4"/>' +
    '<path d="M7 22a17 17 0 0 1 19-15" opacity=".6"/>',
  shield:
    '<path d="M24 5l15 6v11c0 10-6.5 17-15 21C15.5 39 9 32 9 22V11z"/><path d="M24 12v25M16 21h16"/>',
  flame:
    '<path d="M24 5c3 7 11 11 11 21a11 11 0 0 1-22 0c0-6 4-9 5-14 2 3 3 5 6 7 1-5 0-9 0-14z"/>' +
    '<path d="M24 41a5 5 0 0 1-5-5c0-3 3-5 5-8 2 3 5 5 5 8a5 5 0 0 1-5 5z"/>',
  frost:
    '<path d="M24 4v40M6.7 14l34.6 20M6.7 34l34.6-20"/>' +
    '<path d="M19 8l5 4 5-4M19 40l5-4 5 4M7 20l6-2-1-6M41 28l-6 2 1 6M7 28l6 2-1 6M41 20l-6-2 1-6"/>'
};

function v17ArtifactVisual(item) {
  const art = V17_ARTIFACT_ART[item.id] || { rgb: "232, 200, 116", glyph: "blade", img: null };
  const box = v16El("div", "v17-acard-art"); // v16.js
  if (art.img) {
    const img = new Image();
    img.src = art.img;
    img.alt = item.name;
    img.draggable = false;
    box.classList.add("has-img");
    box.appendChild(img);
  } else {
    box.innerHTML =
      '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (V17_GLYPHS[art.glyph] || V17_GLYPHS.blade) + "</svg>";
  }
  return { box: box, rgb: art.rgb };
}

renderArtifactShop = function (list) { // shop.js memanggil ini untuk shopView "artifact"
  const wrap = v16El("div", "v17-art");
  const head = v16El("div", "v16-head");
  head.appendChild(v16El("div", "v16-kicker", "Balai Artefak"));
  head.appendChild(v16El("h2", "v16-title", "Toko Artefak"));
  wrap.appendChild(head);

  const grid = v16El("div", "v17-agrid");
  ITEM_DATABASE.filter(function (i) { return i.category === "spell"; }).forEach(function (item, i) {
    const vis = v17ArtifactVisual(item);
    const card = v16El("div", "v17-acard");
    card.style.setProperty("--ac", vis.rgb);
    card.style.setProperty("--i", String(i));
    card.appendChild(vis.box);

    const body = v16El("div", "v17-acard-body");
    body.appendChild(v16El("div", "v17-acard-name", item.name.replace(/^Artefak\s+/, "")));
    body.appendChild(v16El("div", "v17-acard-tag", V17_TARGET_LABEL[item.target] || ""));
    body.appendChild(v16El("div", "v17-acard-desc", item.description));
    card.appendChild(body);

    const foot = v16El("div", "v17-acard-foot");
    foot.appendChild(v16El("span", "v17-acard-owned", "Dimiliki " + getInventoryCount(item.id)));
    const buy = v16El("button", "v17-acard-buy");
    buy.appendChild(createCoinLabel(item.price)); // emblems.js
    buy.disabled = playerAccount.coins < item.price;
    buy.addEventListener("click", function () { buyItem(item.id); }); // shop.js
    foot.appendChild(buy);
    card.appendChild(foot);

    grid.appendChild(card);
  });
  wrap.appendChild(grid);
  list.appendChild(wrap);
};
