/* Logika latihan 3 mode: terminal simulasi (nano, cat, history), pindah otomatis, isi awal berkas, langkah, hasil. */

const ICN = { ok: "✓", warn: "≈", err: "✗", skip: "–" },
  MN = ["Tanpa Petunjuk", "Petunjuk Tanpa Template", "Full Petunjuk"],
  MDESC = [
    "Uji hafalan penuh tanpa instruksi maupun teks bayangan (template bawaan Debian tetap tampil jika ada).",
    "Instruksi ditampilkan, tetapi perintah atau isi berkas diketik sendiri.",
    "Instruksi disertai petunjuk lampu (untuk baris template) dan teks bayangan (untuk baris baru).",
  ];

V.pilih = function () {
  const m = gm(P.m);
  const services = svcList(m);
  cmd = "latihan";
  return `<div class="narrow">
    <button class="back-link" data-a="home">${SVG.back} Kembali ke Beranda</button>
    <div class="page-head">
      <div>
        <h1>${E(m.judul)}</h1>
        <p class="page-sub">Pilih cakupan service dan mode bantuan sebelum memulai sesi latihan.</p>
      </div>
    </div>
    <section class="card">
      <label>Pilih Service / Bab
        <select id="psv">
          <option value="">Semua service (${cnt(m)} soal)</option>
          ${services.map((s) => `<option value="${E(s)}" ${s == P.svc ? "selected" : ""}>${E(s)} (${flat(m, s).length} soal)</option>`).join("")}
        </select>
      </label>
      <div style="margin-top:16px">
        <span class="field-label">Mode Latihan</span>
        <div class="mode-list">
          ${[1, 2, 3]
            .map(
              (k) => `<label class="mode-card">
                <input type="radio" name="pm" value="${k}" ${P.mode == k ? "checked" : ""} />
                <div>
                  <div class="mode-title">Mode ${k} — ${MN[k - 1]}</div>
                  <div class="mode-desc">${MDESC[k - 1]}</div>
                </div>
              </label>`,
            )
            .join("")}
        </div>
      </div>
      <div class="row" style="margin-top:20px;margin-bottom:0">
        <button class="b" data-a="mulai">${SVG.play} Mulai Latihan</button>
        <button class="s" data-a="home">Batal</button>
      </div>
    </section>
  </div>`;
};

V.hasil = function () {
  cmd = "hasil";
  const c = { ok: 0, warn: 0, err: 0, skip: 0 };
  R.rows.forEach((r) => c[r.g.st]++);
  const total = R.rows.length;
  const pct = total ? Math.round((c.ok / total) * 100) : 0;
  const barCls = pct >= 80 ? "ok" : pct >= 50 ? "warn" : "err";

  return (
    `<div class="page-head">
      <div>
        <h1>Hasil Latihan</h1>
        <p class="page-sub">${E(gm(P.m)?.judul || P.m)} · Mode ${P.mode} (${MN[P.mode - 1]})</p>
      </div>
      <div class="row" style="margin:0">
        <button class="b" data-a="ulang">Ulangi Semua</button>
        <button class="s" data-a="ulangsalah">Ulangi yang Salah</button>
        <button class="s" data-a="pilih" data-m="${P.m}">Ganti Mode</button>
        <button class="g" data-a="home">Beranda</button>
      </div>
    </div>
    <section class="card" style="margin-top:0">
      <div class="result-summary">
        <div>
          <div class="stat-label">Skor Akhir</div>
          <div class="score-big">${c.ok} <span>/ ${total} benar (${pct}%)</span></div>
        </div>
        <div class="chips" style="gap:8px">
          <span class="chip ok">✓ ${c.ok} benar</span>
          <span class="chip warn">≈ ${c.warn} hampir benar</span>
          <span class="chip err">✗ ${c.err} salah</span>
          <span class="chip skip">– ${c.skip} dilewati</span>
        </div>
      </div>
      <div class="progress-track" style="margin-top:16px">
        <div class="progress-fill ${barCls}" style="width:${pct}%"></div>
      </div>
    </section>
    <div class="row" style="margin:18px 0 8px">
      <span class="mu" style="font-size:12.5px">Keterangan diff:</span>
      <span class="chip ok">= cocok</span>
      <span class="chip err">− kurang</span>
      <span class="chip warn">+ berlebih</span>
    </div>` +
    R.rows
      .map(
        (r, i) =>
          `<section class="card ${r.g.st}">
            <div class="result-head">
              <span class="ic ${r.g.st}">${ICN[r.g.st]}</span>
              <div class="result-title">Langkah ${i + 1}: ${E(r.s.instruksi)}</div>
              <span class="chip">${E(r.s.svc)}</span>
              ${r.g.frac != null && r.g.st != "ok" ? `<span class="chip">${Math.round(r.g.frac * 100)}% cocok</span>` : ""}
            </div>
            <div class="cols">
              <div>
                <div class="cols-label">Jawaban Anda</div>
                <pre>${
                  r.s.tipe == "interaktif"
                    ? E(
                        [
                          r.ans?.cmd ? "$ " + r.ans.cmd : "",
                          ...(r.s.dialog || []).map((d, di) => {
                            const v = String(r.ans?.answers?.[di] ?? "").trim();
                            const dv =
                              d.jenis == "password" && v
                                ? "••••••"
                                : v || "(kosong)";
                            return `[${di + 1}] ${d.label}: ${dv}`;
                          }),
                        ]
                          .filter(Boolean)
                          .join("\n"),
                      ) || "(kosong)"
                    : E(r.ans) || "(kosong)"
                }</pre>
              </div>
              <div>
                <div class="cols-label">Acuan (Diff)</div>
                <pre>${r.g.d.map((x) => `<div class="diff-line ${{ "=": "lm", "-": "ld", "+": "lp" }[x.t]}">${{ "=": "= ", "-": "− ", "+": "+ " }[x.t]}${E(x.l)}</div>`).join("")}</pre>
              </div>
            </div>
            ${r.s.catatan ? `<div class="notice" style="margin-top:12px;padding:9px 12px"><span style="display:inline-flex;align-items:center;gap:8px">${SVG.info} <span><strong>Catatan:</strong> ${E(r.s.catatan)}</span></span></div>` : ""}
            <div class="row" style="margin-top:12px;margin-bottom:0">
              <button class="s sm-btn" data-a="copy" data-i="${i}">Salin Acuan</button>
              <button class="s sm-btn" data-a="editSoal" data-id="${r.s.id}">Edit Soal</button>
            </div>
          </section>`,
      )
      .join("")
  );
};

act.pilih = (d) => {
  P = { m: d.m, svc: "", mode: 1 };
  go("pilih");
};

act.mulai = () => {
  const m = gm(P.m);
  P.svc = gid("psv").value;
  P.mode = +q("input[name=pm]:checked").value;
  const f = flat(m, P.svc);
  f.length ? start(f) : T("Belum ada soal pada pilihan ini");
};

act.ulang = () => start(R.rows.map((r) => r.s));

act.ulangsalah = () => {
  const f = R.rows.filter((r) => r.g.st != "ok").map((r) => r.s);
  f.length ? start(f) : T("Semua langkah sudah benar");
};

act.copy = async (d) => {
  try {
    await navigator.clipboard.writeText(R.rows[d.i].s.jawaban);
    T("Acuan disalin");
  } catch {
    T("Tidak bisa menyalin otomatis; pilih teks secara manual");
  }
};

function cancelAuto() {
  if (P && P.autoT) {
    clearTimeout(P.autoT);
    P.autoT = null;
  }
}

function scheduleAuto(message, delay = 600) {
  cancelAuto();
  T(message);
  P.autoT = setTimeout(() => {
    P.autoT = null;
    if (cur == "practice") nx();
  }, delay);
}

function start(q) {
  cancelAuto();
  P.q = q;
  P.i = 0;
  P.ans = {};
  P.fs = {};
  P.sc = {};
  P.nf = {};
  P.ix = {};
  P.log = [];
  P.hist = [];
  P.op = {};
  P.autoT = null;
  go("practice");
}

function ansLines(s) {
  const kc = /(^|\n)\s*(sudo\s+)?cat\s/.test(s.jawaban);
  return (P.sc[s.id] || []).filter(
    (c) =>
      !/^(clear|history|pwd|ls\b.*)$/.test(c) &&
      (kc || !/^(sudo\s+)?cat\s/.test(c)),
  );
}

function ans(s) {
  if (s.tipe == "interaktif") {
    return (P.ix && P.ix[s.id]) || { cmd: "", answers: [] };
  }
  if (s.tipe == "berkas") {
    const n = P.nf[s.id];
    if (s.path && P.fs[s.path] != null) return P.fs[s.path];
    if (!s.path) return n ? n.t : "";
    return n ? `# disimpan di ${n.p}, seharusnya ${s.path}\n${n.t}` : "";
  }
  return ansLines(s).join("\n");
}

function finish() {
  cancelAuto();
  const rows = P.q.map((s) => {
    const a = ans(s);
    return { s, ans: a, g: grade(a, s) };
  });
  R = { rows };
  S.riwayat.push({
    materiId: P.m,
    mode: P.mode,
    tanggal: today(),
    skor: rows.filter((r) => r.g.st == "ok").length,
    total: rows.length,
    hasilPerLangkah: rows.map((r) => ({ id: r.s.id, st: r.g.st })),
  });
  save();
  go("hasil");
}

function nx() {
  cancelAuto();
  if (gid("inp") && gid("inp").querySelector(".ed"))
    T(
      "Keluar dari nano tanpa ^O: perubahan yang belum disimpan tidak dihitung",
    );
  if (P.i == P.q.length - 1) return finish();
  P.i++;
  render();
}

act.next = nx;

act.prev = () => {
  cancelAuto();
  P.i--;
  render();
};

function dh() {
  const h = gid("hist");
  h.innerHTML =
    `<div class="hist-head">
      <strong>Riwayat Terminal</strong>
      <span class="hist-note">Terbaru di atas · Simulasi mendukung: <code>nano</code>, <code>cat</code>, <code>clear</code>, <code>history</code>, <code>pwd</code></span>
    </div>` +
    (P.log.length
      ? [...P.log]
          .reverse()
          .map(
            (e) =>
              `<div class="lg"><div><span class="pt">root@debian:~#</span> ${E(e.c)}</div>${e.o ? `<pre>${E(e.o)}</pre>` : ""}</div>`,
          )
          .join("")
      : '<div class="mu" style="font-size:13px;padding:6px 0">Belum ada perintah yang dijalankan.</div>');
}

function tin() {
  const st = P.q[P.i],
    h = gid("inp"),
    typedLines = ansLines(st);
  let g = "";
  if (P.mode == 3)
    g =
      st.tipe == "berkas"
        ? P.op[st.id]
          ? ""
          : "nano -n " + (st.path || "")
        : norm(st.jawaban, st.abaikan || [])[typedLines.length] || "";
  h.innerHTML = `<div class="ti"><span class="pt">root@debian:~#</span><div class="tw"><div class="tg">${E(g)}</div><input id="ti" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="Terminal"></div></div>`;
  const i = gid("ti");
  i.focus();
  for (const ev of ["paste", "drop"])
    i.addEventListener(ev, (e) => {
      e.preventDefault();
      T("Tempel dimatikan: ketik manual");
    });
  let k = P.hist.length;
  i.addEventListener("keydown", (e) => {
    if (e.key == "Enter") {
      e.preventDefault();
      run(i.value);
    } else if (e.key == "ArrowUp" || e.key == "ArrowDown") {
      e.preventDefault();
      k = Math.max(
        0,
        Math.min(P.hist.length, k + (e.key == "ArrowUp" ? -1 : 1)),
      );
      i.value = P.hist[k] || "";
    }
  });
}

function run(l) {
  cancelAuto();
  const st = P.q[P.i],
    c = l.trim();
  if (!c) return tin();
  const a = c.replace(/^sudo\s+/, "").split(/\s+/),
    w = a[0],
    f = a
      .slice(1)
      .filter((x) => !x.startsWith("-"))
      .pop(),
    en = { c, o: "" };
  (P.sc[st.id] = P.sc[st.id] || []).push(c);
  P.hist.push(c);
  if (w == "clear") {
    P.log = [];
    dh();
    return tin();
  }
  if (w == "cat")
    en.o = f
      ? f in P.fs
        ? P.fs[f].replace(/\n$/, "")
        : st.tipe == "berkas" && st.isiAwal && (!st.path || f == st.path)
          ? st.isiAwal.replace(/\n$/, "")
          : `cat: ${f}: No such file or directory`
      : "";
  else if (w == "history")
    en.o = P.hist
      .map((x, i) => String(i + 1).padStart(5) + "  " + x)
      .join("\n");
  else if (w == "pwd") en.o = "/root";
  else if (w == "nano" && !f) en.o = "Simulasi: gunakan nano -n /path/berkas";
  P.log.push(en);
  dh();

  if (w == "nano" && f) {
    nano(f);
    return;
  }

  // Untuk soal Dialog Interaktif, perintah non-utilitas langsung memicu dialog / prompt berurutan.
  if (st.tipe == "interaktif") {
    const isUtil =
      /^(clear|history|pwd|ls\b.*)$/.test(c) || /^(sudo\s+)?cat\s/.test(c);
    if (!isUtil) {
      P.ix = P.ix || {};
      P.ix[st.id] = { cmd: c, answers: [] };
      const dialog = Array.isArray(st.dialog) ? st.dialog : [];
      if (dialog.length) {
        renderDialogStep(st, 0);
        return;
      }
    }
  }

  // Pindah soal otomatis untuk tipe perintah setelah seluruh baris perintah dimasukkan.
  if (st.tipe == "perintah" && S.set.autoNext !== false) {
    const isUtil =
      /^(clear|history|pwd|ls\b.*)$/.test(c) ||
      (!/(^|\n)\s*(sudo\s+)?cat\s/.test(st.jawaban) && /^(sudo\s+)?cat\s/.test(c));
    if (!isUtil) {
      const need = Math.max(1, norm(st.jawaban, st.abaikan || []).length);
      const done = ansLines(st).length;
      if (done >= need) {
        tin();
        gid("ti").disabled = true;
        scheduleAuto(
          P.i == P.q.length - 1
            ? "Sesi selesai — menampilkan hasil latihan..."
            : "Lanjut ke instruksi soal berikutnya...",
        );
        return;
      } else {
        T(`Perintah ${done}/${need} dicatat — lanjutkan perintah berikutnya`);
      }
    }
  }
  tin();
}

function nano(f) {
  const st = P.q[P.i];
  P.op[st.id] = 1;
  const isTargetFile =
    st.tipe == "berkas" && (!st.path || f == st.path);
  const hasInit = !!(isTargetFile && st.isiAwal && st.isiAwal.length > 0);
  // Muat isi awal Debian di SEMUA mode (Mode 1, 2, 3) bila berkas belum pernah disimpan.
  const sv = () => (P.fs[f] != null ? P.fs[f] : hasInit ? st.isiAwal : "");
  let arm = false;
  const old = S.set;
  S.set = { ...old, nums: true, wrap: false };
  const ed = mkEd(gid("inp"), {
    t: "GNU nano 8.4",
    u: f,
    v: sv(),
    g: P.mode == 3 && isTargetFile ? st.jawaban : "",
    hasInit,
    initText: hasInit ? st.isiAwal : "",
    paste: false,
    save: (t) => {
      P.fs[f] = t;
      P.nf[st.id] = { p: f, t };
      arm = false;
      sp.textContent = f;
      return `Menulis ${t.replace(/\n$/, "").split("\n").length} baris`;
    },
    next: (t) => {
      if (t !== sv() && !arm) {
        arm = true;
        return "Belum disimpan! ^O untuk simpan, atau ^X lagi untuk keluar tanpa menyimpan";
      }
      if (P.nf[st.id] && S.set.autoNext !== false) {
        scheduleAuto(
          P.i == P.q.length - 1
            ? "Berkas disimpan — menampilkan hasil latihan..."
            : "Berkas disimpan — lanjut ke instruksi soal berikutnya...",
          450,
        );
        return;
      }
      tin();
    },
  });
  S.set = old;
  const sp = gid("inp").querySelector(".tb span");
  ed.ta.addEventListener(
    "input",
    () => (sp.textContent = f + (ed.get() !== sv() ? "   Diubah" : "")),
  );
  ed.ta.focus();
}

function submitDialogAnswer(st, idx, value) {
  const rec = P.ix[st.id];
  const dialog = st.dialog || [];
  const d = dialog[idx];
  rec.answers[idx] = value;

  const disp =
    d.jenis == "password" && value ? "••••••" : value || "(kosong / Enter)";
  P.log.push({ c: `${d.label}: ${disp}`, o: "" });
  dh();

  if (idx + 1 < dialog.length) {
    renderDialogStep(st, idx + 1);
    return;
  }

  // Semua dialog / prompt selesai.
  if (S.set.autoNext !== false) {
    gid("inp").innerHTML = "";
    scheduleAuto(
      P.i == P.q.length - 1
        ? "Dialog selesai — menampilkan hasil latihan..."
        : "Dialog selesai — lanjut ke instruksi soal berikutnya...",
      550,
    );
  } else {
    tin();
    T("Semua dialog/prompt telah dijawab. Klik Langkah Berikutnya untuk lanjut.");
  }
}

function renderDialogStep(st, idx) {
  const host = gid("inp");
  const dialog = st.dialog || [];
  const d = dialog[idx];
  const hintTxt =
    P.mode == 3
      ? d.jawaban
        ? d.jawaban
        : "(biarkan kosong lalu tekan Enter)"
      : "";

  if (st.tampilan == "prompt") {
    const rec = P.ix[st.id];
    const prevHtml = rec.answers
      .slice(0, idx)
      .map((val, i) => {
        const pd = dialog[i];
        const dv =
          pd.jenis == "password" && val ? "••••••" : val || "(kosong)";
        return `<div class="pr-done"><span class="pr-lbl">${E(pd.label)}:</span> <span>${E(dv)}</span></div>`;
      })
      .join("");
    host.innerHTML = `<div class="pr-box">
      <div class="pr-head">
        <span>Prompt Interaktif (${idx + 1}/${dialog.length})</span>
        <span class="mu">Tekan Enter untuk mengirim</span>
      </div>
      <div class="pr-cmd"><span class="pt">root@debian:~#</span> ${E(rec.cmd)}</div>
      ${prevHtml}
      <div class="pr-active">
        <span class="pr-lbl">${E(d.label)}:</span>
        <div class="tw">
          ${hintTxt && d.jenis != "password" ? `<div class="tg">${E(hintTxt)}</div>` : ""}
          <input id="ix-in" type="${d.jenis == "password" ? "password" : "text"}" value="${E(d.def || "")}" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${E(d.label)}" />
        </div>
      </div>
      ${hintTxt && d.jenis == "password" ? `<div class="pr-hint">Petunjuk: <code>${E(hintTxt)}</code></div>` : ""}
    </div>`;
    const inp = gid("ix-in");
    inp.focus();
    inp.addEventListener("keydown", (e) => {
      if (e.key == "Enter") {
        e.preventDefault();
        submitDialogAnswer(st, idx, inp.value);
      }
    });
    return;
  }

  // Tampilan klasik Debian Blue Dialog (debconf / whiptail)
  const opts = d.jenis == "select" ? d.opsi || [] : [];
  let selIdx = Math.max(
    0,
    opts.findIndex((o) => o === d.def),
  );

  host.innerHTML = `<div class="debconf-screen" role="dialog" aria-label="Dialog Konfigurasi Debian">
    <div class="debconf-top">
      <span>Package configuration</span>
      <span>${idx + 1} / ${dialog.length}</span>
    </div>
    <div class="debconf-box">
      <div class="debconf-title">Configuring ${E(st.svc || "package")}</div>
      <div class="debconf-q">${E(d.label)}</div>
      ${
        d.jenis == "select"
          ? `<div class="debconf-opts" id="dc-opts">${opts
              .map(
                (o, i) =>
                  `<button type="button" class="debconf-opt${i === selIdx ? " on" : ""}" data-dc-i="${i}">${E(o)}</button>`,
              )
              .join("")}</div>`
          : `<input id="dc-in" class="debconf-input" type="${d.jenis == "password" ? "password" : "text"}" value="${E(d.def || "")}" spellcheck="false" autocomplete="off" aria-label="${E(d.label)}" />`
      }
      ${hintTxt ? `<div class="debconf-hint">Petunjuk: ${E(hintTxt)}</div>` : ""}
      <div class="debconf-btns">
        <button type="button" class="debconf-ok" id="dc-ok">&lt;Ok&gt;</button>
      </div>
    </div>
  </div>`;

  const okBtn = gid("dc-ok");
  if (d.jenis == "select") {
    const optBtns = [...host.querySelectorAll(".debconf-opt")];
    const paint = () => {
      optBtns.forEach((b, i) => b.classList.toggle("on", i === selIdx));
      if (optBtns[selIdx]) optBtns[selIdx].focus();
    };
    optBtns.forEach((b) => {
      b.addEventListener("click", () => {
        selIdx = +b.dataset.dcI;
        paint();
      });
      b.addEventListener("dblclick", () => {
        selIdx = +b.dataset.dcI;
        submitDialogAnswer(st, idx, opts[selIdx] || "");
      });
    });
    const onKey = (e) => {
      if (e.key == "ArrowDown") {
        e.preventDefault();
        selIdx = (selIdx + 1) % Math.max(1, opts.length);
        paint();
      } else if (e.key == "ArrowUp") {
        e.preventDefault();
        selIdx = (selIdx - 1 + Math.max(1, opts.length)) % Math.max(1, opts.length);
        paint();
      } else if (e.key == "Enter") {
        e.preventDefault();
        submitDialogAnswer(st, idx, opts[selIdx] || "");
      }
    };
    host.querySelector(".debconf-box").addEventListener("keydown", onKey);
    okBtn.addEventListener("click", () =>
      submitDialogAnswer(st, idx, opts[selIdx] || ""),
    );
    paint();
  } else {
    const inp = gid("dc-in");
    inp.focus();
    if (inp.select) inp.select();
    inp.addEventListener("keydown", (e) => {
      if (e.key == "Enter") {
        e.preventDefault();
        submitDialogAnswer(st, idx, inp.value);
      }
    });
    okBtn.addEventListener("click", () =>
      submitDialogAnswer(st, idx, inp.value),
    );
  }
}

V.practice = () => {
  const st = P.q[P.i],
    md = P.mode,
    pct = Math.round(((P.i + 1) / P.q.length) * 100),
    m = gm(P.m);
  cmd = "latihan";
  after = () => {
    dh();
    tin();
  };
  return `<button class="back-link" data-a="pilih" data-m="${P.m}">${SVG.back} Kembali ke Pilihan Mode</button>
    <div class="page-head" style="margin-bottom:14px">
      <div>
        <h1>${E(m ? m.judul : P.m)}</h1>
        <p class="page-sub">Mode ${md} — ${MN[md - 1]}</p>
      </div>
      <span class="chip acc">Langkah ${P.i + 1} / ${P.q.length}</span>
    </div>
    <div class="progress-wrap">
      <div class="progress-track">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    </div>
    <section class="card card-tight" style="margin-top:0">
      <div class="chips" style="min-height:0;margin-bottom:${md > 1 ? "6px" : "0"}">
        ${md > 1 ? `<span class="chip">${E(st.svc)}</span>` : ""}
        <span class="chip ${st.tipe == "berkas" ? "warn" : st.tipe == "interaktif" ? "ok" : "acc"}">${st.tipe == "berkas" ? "Berkas Konfigurasi" : st.tipe == "interaktif" ? (st.tampilan == "prompt" ? "Prompt CLI" : "Dialog Interaktif") : "Perintah CLI"}</span>
        ${md == 3 && st.tipe == "berkas" && st.isiAwal ? `<span class="chip ok">Petunjuk lampu aktif</span>` : ""}
      </div>
      ${
        md > 1
          ? `<div class="step-instruction">${E(st.instruksi)}</div>${st.tipe == "berkas" && st.path ? `<div class="step-file">Berkas target: <code>${E(st.path)}</code></div>` : ""}`
          : `<div class="mu" style="font-size:13.5px;margin-top:6px">Mode tanpa petunjuk: ketik perintah atau konfigurasi langkah ini secara mandiri.</div>`
      }
    </section>
    <div id="inp"></div>
    <section class="card card-tight" id="hist"></section>
    <div class="practice-foot">
      <button class="s" data-a="prev" ${P.i ? "" : "disabled"}>‹ Sebelumnya</button>
      <button class="b" data-a="next">${P.i == P.q.length - 1 ? "Selesai & Lihat Hasil" : "Langkah Berikutnya ›"}</button>
    </div>`;
};
