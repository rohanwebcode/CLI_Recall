/* Routing halaman, registri tampilan (V) dan aksi (act), serta inisialisasi. Dimuat pertama karena mendefinisikan V dan act. */

const V = {};
const act = {};

let cur = "home",
  cmd = "cli-recall",
  after = null,
  CK = null,
  P = {},
  K = { m: null, edit: null, mf: undefined, imp: false },
  R = null,
  BK = "",
  FE = null,
  clip = "";

const SVG = {
  brand: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
  server: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><line x1="6" y1="7" x2="6.01" y2="7"/><line x1="6" y1="17" x2="6.01" y2="17"/></svg>`,
  play: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  plus: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  inbox: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>`,
  clock: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  info: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  back: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>`,
};

function T(m) {
  const t = gid("tt");
  t.textContent = m;
  t.hidden = false;
  clearTimeout(T.t);
  T.t = setTimeout(() => (t.hidden = true), 2800);
}

V.home = function () {
  cmd = "cli-recall";
  const totalSoal = S.materi.reduce((a, m) => a + cnt(m), 0);
  const totalSesi = S.riwayat.length;
  const stats = `
    <div class="stats-grid stats-grid-3">
      <div class="stat-card">
        <div class="stat-label">Total Materi</div>
        <div class="stat-val">${S.materi.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Soal</div>
        <div class="stat-val">${totalSoal}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Sesi Latihan Selesai</div>
        <div class="stat-val">${totalSesi}</div>
      </div>
    </div>`;

  const cards = S.materi.length
    ? `<div class="materi-grid">` +
      S.materi
        .map((m) => {
          const n = cnt(m);
          const svList = svcList(m);
          const svcs = svList.length
            ? svList
                .map((s) => `<span class="chip">${E(s)}</span>`)
                .join("")
            : `<span class="mu" style="font-size:12.5px">Belum ada service</span>`;
          return `<section class="materi-card">
            <div class="materi-top">
              <div class="materi-title-wrap">
                <div class="materi-icon">${SVG.server}</div>
                <div style="min-width:0">
                  <h2>${E(m.judul)}</h2>
                  <div class="materi-meta">${E(m.os || "Debian 13")} · ${svList.length} service</div>
                </div>
              </div>
              <span class="chip ${n ? "acc" : ""}">${n} soal</span>
            </div>
            <div class="chips">${svcs}</div>
            <div class="materi-actions">
              <button class="b" data-a="pilih" data-m="${m.id}">${SVG.play} Latihan</button>
              <button class="s" data-a="kelola" data-m="${m.id}">Kelola Soal</button>
              <button class="g push-right sm-btn" data-a="exp" data-m="${m.id}">Ekspor</button>
            </div>
          </section>`;
        })
        .join("") +
      `</div>`
    : `<section class="card empty">
        <div class="empty-icon">${SVG.inbox}</div>
        <h3>Belum ada materi</h3>
        <p>Tambahkan materi konfigurasi pertama Anda untuk mulai berlatih.</p>
        <button class="b" data-a="addMateriGo">${SVG.plus} Tambah Materi</button>
      </section>`;

  return (
    `<div class="page-head">
      <div>
        <h1>Daftar Materi</h1>
        <p class="page-sub">Latih dan ingat kembali perintah serta konfigurasi service di Debian 13 secara bertahap.</p>
      </div>
      <button class="b" data-a="addMateriGo">${SVG.plus} Materi Baru</button>
    </div>` +
    stats +
    cards +
    `<div class="notice">
      <span style="display:inline-flex;align-items:center;gap:8px">${SVG.info} Data tersimpan secara lokal di browser ini. Ekspor JSON secara berkala sebagai cadangan.</span>
      <button class="notice-link" data-a="nav" data-v="set">Buka Cadangan ›</button>
    </div>`
  );
};

V.riwayat = function () {
  cmd = "riwayat";
  const count = S.riwayat.length;
  const avg = count
    ? Math.round(
        (S.riwayat.reduce(
          (a, h) => a + (h.total ? h.skor / h.total : 0),
          0,
        ) /
          count) *
          100,
      )
    : 0;

  return (
    `<div class="page-head">
      <div>
        <h1>Riwayat Latihan</h1>
        <p class="page-sub">Pantau perkembangan hasil latihan Anda dari waktu ke waktu.</p>
      </div>
      ${count ? `<button class="${CK == "h" ? "d" : "s"}" data-a="clrH">${CK == "h" ? "Yakin hapus semua?" : "Hapus Riwayat"}</button>` : ""}
    </div>` +
    (count
      ? `<div class="stats-grid stats-grid-3" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:440px">
          <div class="stat-card">
            <div class="stat-label">Total Sesi</div>
            <div class="stat-val">${count}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Rata-rata Akurasi</div>
            <div class="stat-val">${avg}%</div>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Materi</th><th>Mode</th><th>Skor</th><th>Akurasi</th></tr>
            </thead>
            <tbody>
              ${[...S.riwayat]
                .reverse()
                .map((h) => {
                  const pct = h.total ? Math.round((h.skor / h.total) * 100) : 0;
                  const cls = pct >= 80 ? "ok" : pct >= 50 ? "warn" : "err";
                  return `<tr>
                    <td class="nw mu">${E(h.tanggal)}</td>
                    <td class="td-title">${E(gm(h.materiId)?.judul || h.materiId)}</td>
                    <td class="nw"><span class="chip">Mode ${h.mode}</span></td>
                    <td class="nw mono" style="font-size:13px">${h.skor}/${h.total}</td>
                    <td class="nw"><span class="chip ${cls}">${pct}%</span></td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>`
      : `<section class="card empty">
          <div class="empty-icon">${SVG.clock}</div>
          <h3>Belum ada riwayat latihan</h3>
          <p>Selesaikan satu sesi latihan untuk mulai melihat catatan skor dan perkembangan Anda di sini.</p>
          <button class="b" data-a="home">Pilih Materi</button>
        </section>`)
  );
};

function nav() {
  return `<div class="topbar"><header class="top">
    <button class="brand" data-a="home" aria-label="Beranda CLI Recall">
      <span class="brand-mark">${SVG.brand}</span>
      <span class="brand-name">CLI Recall</span>
      <span class="brand-badge">Debian 13</span>
    </button>
    <nav aria-label="Navigasi utama">${[
      ["home", "Beranda"],
      ["kelola", "Kelola Soal"],
      ["riwayat", "Riwayat"],
      ["set", "Pengaturan"],
    ]
      .map(
        ([v, t]) =>
          `<button data-a="nav" data-v="${v}" class="${cur == v ? "on" : ""}" ${cur == v ? 'aria-current="page"' : ""}>${t}</button>`,
      )
      .join("")}</nav>
  </header></div>`;
}

function render() {
  after = null;
  const b = V[cur]();
  gid("app").innerHTML = nav() + `<main>${b}</main>`;
  after && after();
}

function go(v) {
  if (P && P.autoT) {
    clearTimeout(P.autoT);
    P.autoT = null;
  }
  cur = v;
  CK = null;
  render();
  scrollTo(0, 0);
}

act.nav = (d) => {
  K.edit = null;
  K.imp = false;
  go(d.v);
};

act.home = () => go("home");

act.addMateriGo = () => {
  K = { m: K.m, edit: null, mf: "", imp: false };
  go("kelola");
  const el = gid("mf");
  el && el.focus();
};

act.clrH = () => {
  if (CK != "h") {
    CK = "h";
    return render();
  }
  S.riwayat = [];
  CK = null;
  save();
  T("Riwayat latihan dihapus");
  render();
};

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-a]");
  if (!t || t.disabled) return;
  if (!/^(del|clr)/.test(t.dataset.a)) CK = null;
  act[t.dataset.a](t.dataset);
});

document.addEventListener("DOMContentLoaded", () => {
  render();
  if (typeof migratedFromV1 !== "undefined" && migratedFromV1) {
    T("Data lama berhasil dimigrasikan ke format terbaru (v2)");
  }
});
