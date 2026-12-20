/* Halaman pengaturan editor dan tampilan, serta cadangan JSON. */

V.set = function () {
  cmd = "pengaturan";
  const s = S.set,
    o = (k, v, t) =>
      `<option value="${v}" ${s[k] == v ? "selected" : ""}>${t}</option>`,
    ck = (k) => (s[k] ? "checked" : "");
  return `<div class="page-head">
      <div>
        <h1>Pengaturan</h1>
        <p class="page-sub">Sesuaikan kenyamanan editor latihan dan kelola cadangan data JSON Anda.</p>
      </div>
    </div>
    <section class="card" style="margin-top:0">
      <div class="card-head">
        <div>
          <h3 style="margin-bottom:2px">Editor &amp; Penilaian</h3>
          <p class="mu" style="font-size:13px">Pengaturan berlaku untuk editor jawaban acuan dan simulasi nano saat latihan.</p>
        </div>
      </div>
      <div class="g2">
        <label>
          <span class="label-row"><span>Ukuran Font Editor</span><span class="range-val">${s.fs}px</span></span>
          <input type="range" min="12" max="20" data-s="fs" value="${s.fs}" />
        </label>
        <label>Lebar Tab
          <select data-s="tab">
            ${o("tab", "2", "2 spasi") + o("tab", "4", "4 spasi") + o("tab", "8", "8 spasi") + o("tab", "t", "Karakter tab")}
          </select>
        </label>
        <label>Gaya Kursor
          <select data-s="cur">
            ${o("cur", "block", "Blok") + o("cur", "bar", "Garis vertikal") + o("cur", "under", "Garis bawah")}
          </select>
        </label>
        <label>Tinggi Editor
          <select data-s="rows">
            ${o("rows", "auto", "Otomatis mengikuti isi") + o("rows", "10", "10 baris") + o("rows", "16", "16 baris") + o("rows", "24", "24 baris")}
          </select>
        </label>
        <label>Tingkat Ketelitian Pencocokan
          <select data-s="ketat">
            ${o("ketat", "0.95", "Ketat (95%)") + o("ketat", "0.9", "Normal (90%)") + o("ketat", "0.8", "Longgar (80%)")}
          </select>
          <span class="field-hint">Batas kemiripan untuk status "hampir benar".</span>
        </label>
      </div>
      <div class="check-list">
        <label class="check-item">
          <input type="checkbox" data-s="nums" ${ck("nums")} />
          <div><span>Nomor Baris</span><small>Tersembunyi otomatis saat word wrap aktif.</small></div>
        </label>
        <label class="check-item">
          <input type="checkbox" data-s="wrap" ${ck("wrap")} />
          <div><span>Word Wrap</span><small>Bungkus baris panjang agar tidak perlu digulir.</small></div>
        </label>
        <label class="check-item">
          <input type="checkbox" data-s="blink" ${ck("blink")} />
          <div><span>Kursor Berkedip</span><small>Tampilkan animasi kedip pada kursor editor.</small></div>
        </label>
        <label class="check-item">
          <input type="checkbox" data-s="keys" ${ck("keys")} />
          <div><span>Bar Pintasan Nano</span><small>Tampilkan tombol pintasan (^O, ^X, dll.) di bawah editor.</small></div>
        </label>
        <label class="check-item">
          <input type="checkbox" data-s="autoNext" ${ck("autoNext")} />
          <div><span>Pindah Soal Otomatis</span><small>Lanjut otomatis setelah perintah selesai dikirim (Enter) atau berkas disimpan lalu ditutup (^X).</small></div>
        </label>
      </div>
    </section>
    <section class="card">
      <div class="card-head">
        <div>
          <h3 style="margin-bottom:2px">Cadangan &amp; Impor JSON</h3>
          <p class="mu" style="font-size:13px">Unduh modul langsung sebagai berkas <code>.json</code> atau pulihkan kembali tanpa perlu database server. Format v1 lama juga otomatis dimigrasikan.</p>
        </div>
      </div>
      <div class="row" style="margin-top:0;margin-bottom:12px">
        <button class="s" data-a="expAll">Muat Semua Data</button>
        <button class="b" data-a="dlBk">Unduh Berkas .json</button>
        <button class="s" data-a="copyBk">Salin JSON</button>
        <label class="file-btn">
          <span>Pilih Berkas JSON</span>
          <input type="file" id="bf" accept=".json,application/json" />
        </label>
      </div>
      <label>Data JSON
        <textarea id="bk" class="mono" rows="8" placeholder="Klik 'Muat Semua Data', 'Unduh Berkas .json', atau pilih/tempel berkas JSON di sini...">${E(BK)}</textarea>
      </label>
      <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--bd-soft)">
        <span class="field-label">Saat mengimpor modul dengan ID yang sama:</span>
        <div class="seg-group" style="margin-bottom:10px">
          <label class="seg-opt"><input type="radio" name="impmode" value="new" checked /> Tambah sebagai materi baru</label>
          <label class="seg-opt"><input type="radio" name="impmode" value="overwrite" /> Timpa / perbarui materi yang ada</label>
        </div>
        <label class="check-item" style="margin-bottom:14px">
          <input type="checkbox" id="imphist" checked />
          <div><span>Pulihkan riwayat latihan</span><small>Otomatis mengimpor riwayat dari cadangan penuh (data duplikat otomatis diabaikan).</small></div>
        </label>
        <button class="b" data-a="impBk">Impor Sekarang</button>
      </div>
    </section>`;
};

document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.s == "fs") {
    const v = t.parentElement.querySelector(".range-val");
    if (v) v.textContent = t.value + "px";
  }
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id == "bf") {
    const f = t.files[0];
    if (f) {
      const r = new FileReader();
      r.onload = () => {
        BK = r.result;
        gid("bk").value = BK;
        try {
          const j = JSON.parse(BK);
          const mCount = Array.isArray(j)
            ? j.length
            : Array.isArray(j.materi)
              ? j.materi.length
              : 1;
          const hCount =
            !Array.isArray(j) && Array.isArray(j.riwayat) ? j.riwayat.length : 0;
          T(
            `Berkas dimuat: ${mCount} materi${hCount ? ` & ${hCount} riwayat` : ""}. Klik Impor Sekarang`,
          );
        } catch {
          T("Berkas dimuat, namun format JSON belum valid");
        }
      };
      r.readAsText(f);
    }
    return;
  }
  const k = t.dataset.s;
  if (!k) return;
  S.set[k] =
    t.type == "checkbox" ? t.checked : t.type == "range" ? +t.value : t.value;
  save();
  if (t.type == "range") render();
});
