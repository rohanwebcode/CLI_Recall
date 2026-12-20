/* Dashboard Kelola Soal: CRUD materi dan soal (skema v2), urutan lintas service, isi awal berkas, impor massal. */

V.kelola = function () {
  cmd = "kelola-soal";
  const m = gm(K.m) || S.materi[0];
  K.m = m && m.id;
  const all = S.materi.flatMap((x) => flat(x)),
    fl = {};
  S.riwayat.forEach((h) =>
    (h.hasilPerLangkah || []).forEach(
      (x) => x.st == "err" && (fl[x.id] = (fl[x.id] || 0) + 1),
    ),
  );
  const tp = Object.entries(fl).sort((a, b) => b[1] - a[1])[0],
    tps = tp && all.find((s) => s.id == tp[0]),
    last = S.riwayat.at(-1);

  let h = `<div class="page-head">
      <div>
        <h1>Kelola Soal</h1>
        <p class="page-sub">Atur materi, urutan langkah lintas service, isi awal berkas konfigurasi, dan impor perintah.</p>
      </div>
    </div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Total Materi</div>
        <div class="stat-val">${S.materi.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Soal</div>
        <div class="stat-val">${all.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Sering Salah</div>
        <div class="stat-val sm" title="${tps ? E(tps.instruksi) : "Belum ada data"}">${tps ? E(tps.instruksi) : "—"}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Latihan Terakhir</div>
        <div class="stat-val sm">${last ? E(last.tanggal) : "—"}</div>
      </div>
    </div>
    <div class="kl">
      <aside class="card kl-side">
        <div class="kl-side-title">Daftar Materi</div>
        <div class="materi-list">${
          S.materi
            .map(
              (x) =>
                `<button class="materi-item ${x.id == K.m ? "on" : ""}" data-a="selm" data-m="${x.id}">
                  <span class="materi-item-name">${E(x.judul)}</span>
                  <span class="materi-count">${cnt(x)}</span>
                </button>`,
            )
            .join("") || `<p class="mu" style="font-size:13px;padding:6px 0">Belum ada materi.</p>`
        }</div>
        <div class="kl-side-foot">${
          K.mf !== undefined
            ? `<label style="margin-bottom:8px">${K.mf ? "Ubah nama materi" : "Nama materi baru"}
                <input id="mf" placeholder="Contoh: DNS Server" value="${E(K.mf ? gm(K.mf).judul : "")}" />
              </label>
              <div class="row row-tight">
                <button class="b sm-btn" data-a="savem">Simpan</button>
                <button class="s sm-btn" data-a="cancelm">Batal</button>
              </div>`
            : `<div class="row row-tight" style="margin-top:0">
                <button class="b sm-btn" data-a="newm" style="flex:1">${SVG.plus} Materi</button>
                ${m ? `<button class="s sm-btn" data-a="renm">Ubah</button><button class="${CK == "m" + m.id ? "d" : "s"} sm-btn" data-a="delM" data-m="${m.id}">${CK == "m" + m.id ? "Yakin?" : "Hapus"}</button>` : ""}
              </div>`
        }</div>
      </aside>
      <div style="min-width:0">`;

  if (!m)
    return (
      h +
      `<section class="card empty" style="margin-top:0">
        <div class="empty-icon">${SVG.inbox}</div>
        <h3>Pilih atau buat materi</h3>
        <p>Klik tombol <strong>+ Materi</strong> di sebelah kiri untuk membuat materi konfigurasi pertama Anda.</p>
      </section></div></div>`
    );

  const items = flat(m);
  const services = svcList(m);
  h += `<div class="kl-toolbar">
      <div>
        <h2>${E(m.judul)}</h2>
        <div class="materi-meta">${services.length} service · ${items.length} soal · Urutan di bawah adalah urutan saat latihan</div>
      </div>
      <div class="row" style="margin:0">
        <button class="b" data-a="newS">${SVG.plus} Soal Baru</button>
        <button class="s" data-a="imp">${K.imp ? "Tutup Impor" : "Impor Massal"}</button>
        <button class="s" data-a="exp" data-m="${m.id}">Ekspor JSON</button>
      </div>
    </div>`;

  if (K.imp)
    h += `<section class="card card-accent" style="margin-top:0">
      <div class="card-head">
        <div>
          <h3 style="margin-bottom:2px">Impor Massal</h3>
          <p class="mu" style="font-size:13px">Masukkan satu perintah per baris. Awali baris dengan <code># teks</code> untuk menjadikannya instruksi perintah berikutnya.</p>
        </div>
      </div>
      <label>Nama Service
        <input id="isv" placeholder="Contoh: Postfix" />
      </label>
      <label>Daftar Perintah
        <textarea id="itx" class="mono" rows="6" placeholder="# Install paket Postfix&#10;apt install postfix -y&#10;# Restart layanan&#10;systemctl restart postfix"></textarea>
      </label>
      <div class="row row-tight">
        <button class="b" data-a="doimp">Proses Impor</button>
        <button class="s" data-a="imp">Batal</button>
      </div>
    </section>`;

  h += items.length
    ? `<div class="table-wrap">
        <table>
          <thead>
            <tr><th style="width:42px">#</th><th>Service</th><th>Judul / Instruksi</th><th>Tipe</th><th style="text-align:right">Aksi</th></tr>
          </thead>
          <tbody>${items
            .map(
              (l, i) => `<tr>
                <td class="mu">${i + 1}</td>
                <td class="nw"><span class="chip">${E(l.svc)}</span></td>
                <td class="td-title">${E(l.instruksi)}${l.tipe == "berkas" && l.isiAwal ? ` <span class="chip skip" style="font-size:11px;margin-left:4px" title="Memiliki isi awal template Debian">Template</span>` : ""}${l.tipe == "interaktif" && (l.dialog || []).length ? ` <span class="chip skip" style="font-size:11px;margin-left:4px">${l.dialog.length} langkah</span>` : ""}</td>
                <td class="nw"><span class="chip ${l.tipe == "berkas" ? "warn" : l.tipe == "interaktif" ? "ok" : "acc"}">${l.tipe == "berkas" ? "Berkas" : l.tipe == "interaktif" ? (l.tampilan == "prompt" ? "Prompt CLI" : "Dialog") : "Perintah"}</span></td>
                <td class="nw" style="text-align:right">
                  <div class="act-group">
                    <button class="g sm-btn" data-a="mv" data-d="-1" data-id="${l.id}" ${i === 0 ? "disabled" : ""} title="Pindah ke atas" aria-label="Pindah ke atas">↑</button>
                    <button class="g sm-btn" data-a="mv" data-d="1" data-id="${l.id}" ${i === items.length - 1 ? "disabled" : ""} title="Pindah ke bawah" aria-label="Pindah ke bawah">↓</button>
                    <button class="s sm-btn" data-a="ed" data-id="${l.id}">Ubah</button>
                    <button class="s sm-btn" data-a="dup" data-id="${l.id}">Duplikat</button>
                    <button class="${CK == "s" + l.id ? "d" : "s"} sm-btn" data-a="delS" data-id="${l.id}">${CK == "s" + l.id ? "Yakin?" : "Hapus"}</button>
                  </div>
                </td>
              </tr>`,
            )
            .join("")}</tbody>
        </table>
      </div>`
    : `<section class="card empty" style="margin-top:0">
        <div class="empty-icon">${SVG.inbox}</div>
        <h3>Materi ini belum memiliki soal</h3>
        <p>Tambahkan soal satu per satu atau gunakan fitur impor massal.</p>
        <div class="row" style="justify-content:center;margin-top:0">
          <button class="b" data-a="newS">${SVG.plus} Tambah Soal</button>
          <button class="s" data-a="imp">Impor Massal</button>
        </div>
      </section>`;

  if (K.edit != null) {
    const e =
      K.edit == "new"
        ? {
            svc: services[0] || "",
            tipe: "perintah",
            isiAwal: "",
            tampilan: "debconf",
            dialog: [],
          }
        : (loc(m, K.edit) || { l: {} }).l;
    const isBerkas = e.tipe == "berkas";
    const isIx = e.tipe == "interaktif";
    const ixRows =
      Array.isArray(e.dialog) && e.dialog.length
        ? e.dialog
        : [
            {
              label: "",
              jenis: e.tampilan == "prompt" ? "input" : "select",
              opsi: [],
              def: "",
              jawaban: "",
              alt: [],
            },
          ];

    const renderIxRow = (d, idx) => `<div class="ix-row" data-ix-row>
      <div class="ix-row-head">
        <span class="ix-row-num">Langkah ${idx + 1}</span>
        <div class="act-group">
          <button type="button" class="g sm-btn" data-ix-act="up" title="Naik">↑</button>
          <button type="button" class="g sm-btn" data-ix-act="dn" title="Turun">↓</button>
          <button type="button" class="s sm-btn" data-ix-act="rm">Hapus</button>
        </div>
      </div>
      <div class="g2">
        <label style="margin-bottom:8px">Pertanyaan / Label Prompt
          <input data-ix-f="label" placeholder="Contoh: System mail name" value="${E(d.label || "")}" />
        </label>
        <label style="margin-bottom:8px">Jenis Input
          <select data-ix-f="jenis">
            <option value="select" ${d.jenis == "select" ? "selected" : ""}>Pilihan (Select / Daftar)</option>
            <option value="input" ${d.jenis == "input" ? "selected" : ""}>Teks (Input)</option>
            <option value="password" ${d.jenis == "password" ? "selected" : ""}>Password (Tersembunyi)</option>
          </select>
        </label>
      </div>
      <label class="${d.jenis == "select" ? "" : "is-hidden"}" data-ix-opsi-wrap style="margin-bottom:8px">Opsi Pilihan (pisah dengan koma)
        <input data-ix-f="opsi" placeholder="No configuration, Internet Site, Local only" value="${E((d.opsi || []).join(", "))}" />
      </label>
      <div class="g2">
        <label style="margin-bottom:8px">Jawaban Benar (boleh kosong untuk Enter)
          <input data-ix-f="jawaban" class="mono" placeholder="Internet Site / webmail.itnsa2025-smk4.net" value="${E(d.jawaban || "")}" />
        </label>
        <label style="margin-bottom:8px">Alternatif Benar (opsional, pisah dengan |)
          <input data-ix-f="alt" class="mono" placeholder="0.0.0.0/0 | kosong" value="${E((d.alt || []).join(" | "))}" />
        </label>
      </div>
      <label style="margin-bottom:0">Nilai Default Awal (opsional)
        <input data-ix-f="def" class="mono" placeholder="Misal: + atau 0" value="${E(d.def || "")}" />
      </label>
    </div>`;

    const syncIxNums = () => {
      const list = gid("ix-list");
      if (!list) return;
      [...list.querySelectorAll("[data-ix-row]")].forEach((row, i) => {
        const num = row.querySelector(".ix-row-num");
        if (num) num.textContent = `Langkah ${i + 1}`;
        const sel = row.querySelector('[data-ix-f="jenis"]');
        const ow = row.querySelector("[data-ix-opsi-wrap]");
        if (sel && ow) ow.classList.toggle("is-hidden", sel.value != "select");
      });
    };

    after = () => {
      FE = mkEd(gid("fed"), {
        t: isIx ? "Perintah Pemicu" : "Editor Jawaban Acuan",
        u: "Tempel teks diperbolehkan",
        v: e.jawaban || "",
        paste: true,
      });
      const fpWrap = gid("fp-wrap");
      const initWrap = gid("init-wrap");
      const fedHint = gid("fed-hint");
      const fedLabel = gid("fed-label");
      const ixWrap = gid("ix-wrap");
      document.querySelectorAll("input[name=ft]").forEach((r) => {
        r.addEventListener("change", () => {
          if (!r.checked) return;
          const berkas = r.value == "berkas";
          const ix = r.value == "interaktif";
          fpWrap.classList.toggle("is-hidden", !berkas);
          initWrap.classList.toggle("is-hidden", !berkas);
          fedHint.classList.toggle("is-hidden", !berkas && !ix);
          fedHint.textContent = ix
            ? "Masukkan perintah yang memicu dialog/prompt (contoh: dpkg-reconfigure postfix, adduser siswa, atau openssl req ...)."
            : "Jika memakai Isi Awal Berkas, Anda boleh menuliskan hanya baris yang diubah/ditambahkan saja, atau seluruh isi berkas akhir.";
          fedLabel.textContent = ix ? "Perintah Pemicu" : "Jawaban Acuan";
          ixWrap.classList.toggle("is-hidden", !ix);
        });
      });

      const ixList = gid("ix-list");
      const addBtn = gid("ix-add");
      if (ixList && addBtn) {
        addBtn.addEventListener("click", () => {
          const mode = q("input[name=fixt]:checked")?.value || "debconf";
          const tmp = document.createElement("div");
          tmp.innerHTML = renderIxRow(
            {
              label: "",
              jenis: mode == "prompt" ? "input" : "select",
              opsi: [],
              def: "",
              jawaban: "",
              alt: [],
            },
            ixList.querySelectorAll("[data-ix-row]").length,
          );
          ixList.appendChild(tmp.firstElementChild);
          syncIxNums();
        });
        ixList.addEventListener("change", (ev) => {
          if (ev.target.matches('[data-ix-f="jenis"]')) syncIxNums();
        });
        ixList.addEventListener("click", (ev) => {
          const btn = ev.target.closest("[data-ix-act]");
          if (!btn) return;
          const row = btn.closest("[data-ix-row]");
          const a = btn.dataset.ixAct;
          if (a == "rm") {
            if (ixList.querySelectorAll("[data-ix-row]").length <= 1)
              return T("Minimal 1 langkah dialog");
            row.remove();
          } else if (a == "up" && row.previousElementSibling) {
            ixList.insertBefore(row, row.previousElementSibling);
          } else if (a == "dn" && row.nextElementSibling) {
            ixList.insertBefore(row.nextElementSibling, row);
          }
          syncIxNums();
        });
      }
    };
    h += `<section class="card card-accent" id="soal-form" style="margin-top:20px">
      <div class="card-head">
        <div>
          <h3 style="margin-bottom:2px">${K.edit == "new" ? "Tambah Soal Baru" : "Ubah Soal"}</h3>
          <p class="mu" style="font-size:13px">Lengkapi instruksi dan jawaban acuan untuk digunakan saat latihan.</p>
        </div>
        <button class="g sm-btn" data-a="cancelS">Tutup</button>
      </div>
      <div class="g2">
        <label>Service / Bab
          <input id="fs" list="sl" placeholder="Contoh: Postfix" value="${E(e.svc || "")}" />
          <datalist id="sl">${services.map((s) => `<option value="${E(s)}">`).join("")}</datalist>
        </label>
        <div style="margin-bottom:12px">
          <span class="field-label">Tipe Soal</span>
          <div class="seg-group seg-group-3">
            <label class="seg-opt"><input type="radio" name="ft" value="perintah" ${!isBerkas && !isIx ? "checked" : ""} /> Perintah CLI</label>
            <label class="seg-opt"><input type="radio" name="ft" value="berkas" ${isBerkas ? "checked" : ""} /> Berkas Konfigurasi</label>
            <label class="seg-opt"><input type="radio" name="ft" value="interaktif" ${isIx ? "checked" : ""} /> Dialog Interaktif</label>
          </div>
        </div>
      </div>
      <label id="fp-wrap" class="${isBerkas ? "" : "is-hidden"}">Path Berkas
        <input id="fp" class="mono" placeholder="/etc/postfix/main.cf" value="${E(e.path || "")}" />
        <span class="field-hint">Lokasi lengkap berkas konfigurasi yang harus disunting dengan nano.</span>
      </label>
      <label>Judul / Instruksi Soal
        <input id="fi" placeholder="Contoh: Atur hostname dan domain di main.cf" value="${E(e.instruksi || "")}" />
      </label>
      <label id="init-wrap" class="${isBerkas ? "" : "is-hidden"}">Isi Awal Berkas / Template Debian (opsional)
        <textarea id="finit" class="mono" rows="6" spellcheck="false" placeholder="# Contoh isi bawaan Debian yang sudah ada saat nano dibuka&#10;#myhostname = debian.localdomain&#10;inet_interfaces = all">${E(e.isiAwal || "")}</textarea>
        <span class="field-hint">Isi ini langsung tampil di editor nano pada <strong>semua mode</strong> (termasuk Mode 1). Pada <strong>Mode 3</strong>, baris yang perlu diubah/dihapus komentarnya akan ditandai ikon lampu di nomor baris.</span>
      </label>
      <div style="margin-bottom:12px">
        <span class="field-label" id="fed-label">${isIx ? "Perintah Pemicu" : "Jawaban Acuan"}</span>
        <span id="fed-hint" class="field-hint ${isBerkas || isIx ? "" : "is-hidden"}" style="margin-top:2px;margin-bottom:6px">${
          isIx
            ? "Masukkan perintah yang memicu dialog/prompt (contoh: dpkg-reconfigure postfix, adduser siswa, atau openssl req ...)."
            : "Jika memakai Isi Awal Berkas, Anda boleh menuliskan hanya baris yang diubah/ditambahkan saja, atau seluruh isi berkas akhir."
        }</span>
        <div id="fed"></div>
      </div>
      <div id="ix-wrap" class="${isIx ? "" : "is-hidden"}" style="margin-bottom:14px">
        <div style="margin-bottom:12px">
          <span class="field-label">Tampilan Dialog / Prompt</span>
          <div class="seg-group">
            <label class="seg-opt"><input type="radio" name="fixt" value="debconf" ${e.tampilan != "prompt" ? "checked" : ""} /> Dialog Biru Debian (debconf / whiptail)</label>
            <label class="seg-opt"><input type="radio" name="fixt" value="prompt" ${e.tampilan == "prompt" ? "checked" : ""} /> Prompt CLI Berurutan (adduser / openssl)</label>
          </div>
        </div>
        <div class="card-head" style="margin-bottom:8px">
          <span class="field-label">Daftar Langkah Interaktif</span>
          <button type="button" class="s sm-btn" id="ix-add">${SVG.plus} Tambah Langkah</button>
        </div>
        <div id="ix-list" class="ix-list">${ixRows.map(renderIxRow).join("")}</div>
      </div>
      <label>Jawaban Alternatif (opsional)
        <textarea id="fa" class="mono" rows="3" placeholder="Pisahkan setiap alternatif dengan baris ---">${E((e.alternatif || []).join("\n---\n"))}</textarea>
        <span class="field-hint">Gunakan baris <code>---</code> untuk memisahkan beberapa variasi jawaban yang benar.</span>
      </label>
      <label>Catatan / Tips (opsional)
        <input id="fc" placeholder="Contoh: Pilih 'Internet Site' saat diminta." value="${E(e.catatan || "")}" />
      </label>
      <div class="g2">
        <label>Baris Diabaikan (opsional)
          <input id="fg" class="mono" placeholder="#, ;" value="${E((e.abaikan || []).join(","))}" />
          <span class="field-hint">Awalan baris yang diabaikan saat penilaian, pisahkan dengan koma.</span>
        </label>
        <label>Tag (opsional)
          <input id="ft2" placeholder="instalasi, jaringan" value="${E((e.tag || []).join(","))}" />
          <span class="field-hint">Pisahkan beberapa tag dengan koma.</span>
        </label>
      </div>
      <div class="notice notice-warn">
        <span>Gunakan data contoh, bukan kata sandi, kunci privat, atau token asli.</span>
      </div>
      <div class="row" style="justify-content:space-between;margin-top:16px;padding-top:14px;border-top:1px solid var(--bd-soft)">
        <div class="row" style="margin:0">
          <button class="b" data-a="saveS">Simpan Soal</button>
          <button class="s" data-a="saveS" data-again="1">Simpan &amp; Tambah Lagi</button>
          <button class="g" data-a="cancelS">Batal</button>
        </div>
        <div class="row" style="margin:0">
          <span class="mu" style="font-size:12.5px">Pratinjau:</span>
          ${[1, 2, 3].map((k) => `<button class="s sm-btn" data-a="pv" data-k="${k}">Mode ${k}</button>`).join("")}
        </div>
      </div>
      <div id="pv"></div>
    </section>`;
  }
  return h + `</div></div>`;
};

const rd = (i) => gid(i).value.trim(),
  sp = (s) =>
    s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

act.editSoal = (d) => {
  K = { m: P.m, edit: d.id, mf: undefined, imp: false };
  go("kelola");
  const el = gid("soal-form");
  el && el.scrollIntoView({ behavior: "smooth", block: "start" });
};

act.kelola = (d) => {
  K = { m: d.m, edit: null, mf: undefined, imp: false };
  go("kelola");
};

act.selm = (d) => {
  K.m = d.m;
  K.edit = null;
  go("kelola");
};

act.newm = () => {
  K.mf = "";
  render();
  const el = gid("mf");
  el && el.focus();
};

act.renm = () => {
  K.mf = K.m;
  render();
  const el = gid("mf");
  el && el.focus();
};

act.cancelm = () => {
  K.mf = undefined;
  render();
};

act.savem = () => {
  const v = rd("mf");
  if (!v) return T("Nama materi wajib diisi");
  if (K.mf) gm(K.mf).judul = v;
  else {
    const m = {
      id: uid(),
      judul: v,
      os: "Debian 13",
      langkah: [],
      dibuat: today(),
    };
    S.materi.push(m);
    K.m = m.id;
  }
  K.mf = undefined;
  save();
  T("Materi disimpan");
  render();
};

act.delM = (d) => {
  if (CK != "m" + d.m) {
    CK = "m" + d.m;
    return render();
  }
  S.materi = S.materi.filter((m) => m.id != d.m);
  K.m = null;
  CK = null;
  save();
  T("Materi dihapus");
  render();
};

act.newS = () => {
  K.edit = "new";
  render();
  const el = gid("soal-form");
  el && el.scrollIntoView({ behavior: "smooth", block: "start" });
  gid("fi").focus();
};

act.ed = (d) => {
  K.edit = d.id;
  render();
  const el = gid("soal-form");
  el && el.scrollIntoView({ behavior: "smooth", block: "start" });
};

act.cancelS = () => {
  K.edit = null;
  render();
};

act.imp = () => {
  K.imp = !K.imp;
  render();
};

act.saveS = (d) => {
  const m = gm(K.m),
    ins = rd("fi"),
    ans = FE.get().replace(/\s+$/, "");
  if (!ins || !ans.trim()) return T("Judul dan jawaban acuan wajib diisi");
  const tipe = q("input[name=ft]:checked").value;
  const o = {
    id: uid(),
    svc: rd("fs") || "Umum",
    instruksi: ins,
    tipe,
    jawaban: ans,
    isiAwal: tipe == "berkas" ? gid("finit").value.replace(/\s+$/, "") : "",
    alternatif: gid("fa")
      .value.split(/\n---\n/)
      .map((x) => x.trim())
      .filter(Boolean),
    catatan: rd("fc"),
    abaikan: sp(gid("fg").value),
    tag: sp(gid("ft2").value),
  };
  if (tipe == "berkas") o.path = rd("fp");
  if (tipe == "interaktif") {
    o.tampilan = q("input[name=fixt]:checked")?.value == "prompt" ? "prompt" : "debconf";
    const rows = [...document.querySelectorAll("[data-ix-row]")].map((row) => {
      const f = (k) => row.querySelector(`[data-ix-f="${k}"]`).value;
      return {
        label: f("label").trim(),
        jenis: f("jenis"),
        opsi: f("opsi")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        def: f("def"),
        jawaban: f("jawaban").trim(),
        alt: f("alt")
          .split("|")
          .map((x) => x.trim()),
      };
    });
    o.dialog = normDialog(rows);
    if (!o.dialog.length)
      return T("Tambahkan minimal 1 langkah dialog dengan label pertanyaan");
  }
  if (K.edit != "new") {
    const x = loc(m, K.edit);
    o.id = K.edit;
    if (x) m.langkah[x.i] = o;
    else m.langkah.push(o);
  } else m.langkah.push(o);
  save();
  K.edit = d.again ? "new" : null;
  render();
  T(
    /(pass(word)?|passwd|token|secret)\s*[=:]/i.test(ans)
      ? "Soal disimpan. Peringatan: jawaban tampak memuat kata sandi/token, pakai data contoh"
      : "Soal disimpan",
  );
};

act.mv = (d) => {
  const m = gm(K.m),
    i = m.langkah.findIndex((l) => l.id == d.id),
    j = i + +d.d;
  if (i < 0 || j < 0 || j >= m.langkah.length) {
    return T(
      +d.d < 0 ? "Sudah di urutan paling atas" : "Sudah di urutan paling bawah",
    );
  }
  [m.langkah[i], m.langkah[j]] = [m.langkah[j], m.langkah[i]];
  save();
  render();
};

act.dup = (d) => {
  const m = gm(K.m),
    x = loc(m, d.id);
  if (!x) return;
  m.langkah.splice(x.i + 1, 0, {
    ...x.l,
    id: uid(),
    instruksi: x.l.instruksi + " (salinan)",
  });
  save();
  T("Soal diduplikat");
  render();
};

act.delS = (d) => {
  if (CK != "s" + d.id) {
    CK = "s" + d.id;
    return render();
  }
  const m = gm(K.m),
    x = loc(m, d.id);
  if (x) m.langkah.splice(x.i, 1);
  CK = null;
  save();
  T("Soal dihapus");
  render();
};

act.pv = (d) => {
  const k = +d.k,
    i = rd("fi"),
    a = FE.get(),
    tipe = q("input[name=ft]:checked").value,
    init = tipe == "berkas" ? gid("finit").value.replace(/\s+$/, "") : "",
    initCount = init ? init.split("\n").length : 0,
    ixCount = tipe == "interaktif" ? document.querySelectorAll("[data-ix-row]").length : 0;
  gid("pv").innerHTML =
    `<div class="card card-tight" style="background:var(--ed);margin-bottom:0">
      <div class="mu" style="font-size:12px;margin-bottom:6px;font-weight:600">Pratinjau Mode ${k}${initCount ? ` · Memuat ${initCount} baris template awal` : ""}${ixCount ? ` · ${ixCount} langkah dialog/prompt` : ""}</div>
      <div style="font-size:14px;margin-bottom:${k == 3 ? "8px" : "0"}">${k == 1 ? '<span class="mu">Langkah disembunyikan (tanpa instruksi).</span>' : `<strong>Instruksi:</strong> ${E(i || "(belum diisi)")}`}</div>
      ${k == 3 ? `<pre class="mu">${E(a || "(jawaban kosong)")}</pre>` : ""}
    </div>`;
};

act.doimp = () => {
  const m = gm(K.m),
    sv = rd("isv") || "Umum";
  let ins = "",
    n = 0;
  for (const l of gid("itx")
    .value.split("\n")
    .map((x) => x.trim())
    .filter(Boolean)) {
    if (/^#\s/.test(l)) {
      ins = l.slice(2);
      continue;
    }
    m.langkah.push({
      id: uid(),
      svc: sv,
      instruksi: ins || "Perintah: " + l.slice(0, 50),
      tipe: "perintah",
      jawaban: l,
      isiAwal: "",
      alternatif: [],
      catatan: "",
      abaikan: [],
      tag: [],
    });
    ins = "";
    n++;
  }
  K.imp = false;
  save();
  render();
  T(n + " soal ditambahkan");
};
