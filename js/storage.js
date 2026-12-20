/* Utilitas dasar, skema v2 + migrasi v1, simpan/muat localStorage, serta ekspor dan impor JSON. */

const LS = "clirecall.v2",
  LS_V1 = "clirecall.v1",
  E = (s) =>
    String(s ?? "").replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    ),
  q = (s) => document.querySelector(s),
  gid = (s) => document.getElementById(s);

const uid = () =>
  "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
  today = () => new Date().toISOString().slice(0, 10);

const L = (id, svc, instruksi, tipe, jawaban, x = {}) => ({
  id,
  svc: svc || "Umum",
  instruksi,
  tipe,
  jawaban,
  isiAwal: "",
  alternatif: [],
  catatan: "",
  abaikan: [],
  tag: [],
  ...x,
});

function normDialog(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((d) => d && typeof d == "object")
    .map((d) => ({
      label: String(d.label || "").trim(),
      jenis: ["select", "input", "password"].includes(d.jenis)
        ? d.jenis
        : "input",
      opsi: Array.isArray(d.opsi)
        ? d.opsi.map((o) => String(o).trim()).filter(Boolean)
        : [],
      def: String(d.def ?? ""),
      jawaban: String(d.jawaban ?? ""),
      alt: Array.isArray(d.alt)
        ? d.alt.map((a) => String(a).trim())
        : [],
    }))
    .filter((d) => d.label);
}

const DEF_SET = () => ({
  fs: 14,
  tab: "4",
  nums: true,
  wrap: false,
  cur: "block",
  blink: true,
  keys: true,
  rows: "auto",
  ketat: "0.9",
  autoNext: true,
});

const DEF = () => ({
  versi: 2,
  materi: [
    {
      id: "mail-server",
      judul: "Konfigurasi Mail Server",
      os: "Debian 13",
      dibuat: today(),
      langkah: [
        L("d1", "Postfix", "Install paket Postfix", "perintah", "apt install postfix -y", {
          alternatif: ["apt-get install postfix -y"],
          catatan: "Pilih 'Internet Site' saat diminta.",
        }),
        L(
          "d2",
          "Postfix",
          "Atur hostname dan tambahkan domain di main.cf",
          "berkas",
          "myhostname = mail.contoh.local\nmydomain = contoh.local",
          {
            path: "/etc/postfix/main.cf",
            isiAwal:
              "# /etc/postfix/main.cf (template Debian)\nsmtpd_banner = $myhostname ESMTP $mail_name (Debian)\nbiff = no\n#myhostname = debian.localdomain\ninet_interfaces = all",
            catatan:
              "Sesuaikan baris #myhostname lalu tambahkan baris mydomain di bawahnya.",
          },
        ),
        L("d3", "Postfix", "Restart service Postfix", "perintah", "systemctl restart postfix"),
        L(
          "d3b",
          "Postfix",
          "Konfigurasi ulang Postfix melalui dialog interaktif",
          "interaktif",
          "dpkg-reconfigure postfix",
          {
            tampilan: "debconf",
            catatan:
              "Gunakan panah atas/bawah untuk memilih opsi lalu tekan Enter.",
            dialog: [
              {
                label: "General type of mail configuration",
                jenis: "select",
                opsi: [
                  "No configuration",
                  "Internet Site",
                  "Internet with smarthost",
                  "Satellite system",
                  "Local only",
                ],
                def: "",
                jawaban: "Internet Site",
                alt: [],
              },
              {
                label: "System mail name",
                jenis: "input",
                opsi: [],
                def: "",
                jawaban: "webmail.itnsa2025-smk4.net",
                alt: [],
              },
              {
                label: "Root and postmaster mail recipient",
                jenis: "input",
                opsi: [],
                def: "",
                jawaban: "",
                alt: [],
              },
              {
                label: "Other destinations to accept mail for (blank for none)",
                jenis: "input",
                opsi: [],
                def: "",
                jawaban: "",
                alt: ["webmail.itnsa2025-smk4.net"],
              },
              {
                label: "Local networks",
                jenis: "input",
                opsi: [],
                def: "127.0.0.0/8 [::ffff:127.0.0.0]/104 [::1]/128",
                jawaban: "127.0.0.0/8 [::ffff:127.0.0.0]/104 [::1]/128 0.0.0.0/0",
                alt: ["0.0.0.0/0"],
              },
              {
                label: "Mailbox size limit (bytes)",
                jenis: "input",
                opsi: [],
                def: "0",
                jawaban: "0",
                alt: [],
              },
              {
                label: "Local address extension character",
                jenis: "input",
                opsi: [],
                def: "+",
                jawaban: "+",
                alt: [""],
              },
              {
                label: "Internet protocols to use",
                jenis: "select",
                opsi: ["all", "ipv6", "ipv4"],
                def: "",
                jawaban: "ipv4",
                alt: [],
              },
            ],
          },
        ),
        L(
          "d4",
          "Dovecot",
          "Install Dovecot IMAP dan POP3",
          "perintah",
          "apt install dovecot-imapd dovecot-pop3d -y",
        ),
        L(
          "d5",
          "Dovecot",
          "Atur format Maildir",
          "berkas",
          "mail_location = maildir:~/Maildir",
          {
            path: "/etc/dovecot/conf.d/10-mail.conf",
            isiAwal:
              "# Lokasi default mailbox Dovecot\n#mail_location = mbox:~/mail:INBOX=/var/mail/%u\nnamespace inbox {\n  inbox = yes\n}",
          },
        ),
        L("d6", "Roundcube", "Install Roundcube", "perintah", "apt install roundcube -y"),
        L(
          "d7",
          "Roundcube",
          "Atur koneksi IMAP dan SMTP",
          "berkas",
          "$config['imap_host'] = 'localhost:143';\n$config['smtp_host'] = 'localhost:25';",
          { path: "/etc/roundcube/config.inc.php" },
        ),
      ],
    },
  ],
  riwayat: [],
  set: DEF_SET(),
});

/* Normalisasi satu objek langkah (v2). */
function migrateLangkah(l, defaultSvc = "Umum") {
  const tipe =
    l.tipe == "berkas"
      ? "berkas"
      : l.tipe == "interaktif"
        ? "interaktif"
        : "perintah";
  const out = {
    id: l.id || uid(),
    svc: String(l.svc || defaultSvc),
    instruksi: String(l.instruksi || ""),
    tipe,
    jawaban: String(l.jawaban ?? ""),
    isiAwal: typeof l.isiAwal == "string" ? l.isiAwal : "",
    path: tipe == "berkas" ? String(l.path || "") : l.path,
    alternatif: Array.isArray(l.alternatif) ? l.alternatif : [],
    catatan: String(l.catatan || ""),
    abaikan: Array.isArray(l.abaikan) ? l.abaikan : [],
    tag: Array.isArray(l.tag) ? l.tag : [],
  };
  if (tipe == "interaktif") {
    out.tampilan = l.tampilan == "prompt" ? "prompt" : "debconf";
    out.dialog = normDialog(l.dialog);
  }
  return out;
}

/* Normalisasi satu objek materi dari format v1 (service[].langkah[]) maupun v2 (langkah[]). */
function migrateMateri(x) {
  if (!x || typeof x.judul != "string") return null;
  let langkah = [];
  if (Array.isArray(x.langkah)) {
    langkah = x.langkah
      .filter((l) => l && typeof l == "object")
      .map((l) => migrateLangkah(l));
  } else if (Array.isArray(x.service)) {
    for (const s of x.service) {
      if (!s || !Array.isArray(s.langkah)) continue;
      const svName = String(s.nama || "Umum");
      for (const l of s.langkah) {
        if (!l || typeof l != "object") continue;
        langkah.push(migrateLangkah(l, svName));
      }
    }
  } else {
    return null;
  }
  return {
    id: String(x.id || uid()).replace(/[^\w-]/g, "") || uid(),
    judul: x.judul,
    os: x.os || "Debian 13",
    dibuat: x.dibuat || today(),
    langkah,
  };
}

function migrateState(raw) {
  if (!raw || !Array.isArray(raw.materi)) return null;
  const materi = raw.materi.map(migrateMateri).filter(Boolean);
  return {
    versi: 2,
    materi,
    riwayat: Array.isArray(raw.riwayat) ? raw.riwayat : [],
    set: { ...DEF_SET(), ...(raw.set || {}) },
  };
}

let S;
let migratedFromV1 = false;

try {
  const v2 = JSON.parse(localStorage.getItem(LS));
  if (v2 && Array.isArray(v2.materi)) {
    S = migrateState(v2);
  } else {
    const v1 = JSON.parse(localStorage.getItem(LS_V1));
    if (v1 && Array.isArray(v1.materi)) {
      S = migrateState(v1);
      migratedFromV1 = true;
    }
  }
} catch { }

S = S || DEF();
S.versi = 2;
S.set = { ...DEF_SET(), ...S.set };

const save = () => {
  try {
    S.versi = 2;
    localStorage.setItem(LS, JSON.stringify(S));
  } catch { }
};

if (migratedFromV1) save();

const gm = (id) => S.materi.find((m) => m.id == id),
  cnt = (m) => (m && Array.isArray(m.langkah) ? m.langkah.length : 0);

const svcList = (m) => {
  const seen = new Set();
  const out = [];
  for (const l of m?.langkah || []) {
    const name = l.svc || "Umum";
    if (!seen.has(name)) {
      seen.add(name);
      out.push(name);
    }
  }
  return out;
};

const flat = (m, sv) =>
  (m?.langkah || []).filter((l) => !sv || l.svc == sv);

const loc = (m, id) => {
  const i = (m?.langkah || []).findIndex((l) => l.id == id);
  return i > -1 ? { i, l: m.langkah[i] } : null;
};

function slugFile(name) {
  return (
    String(name || "materi")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "materi"
  );
}

function downloadJson(filename, text) {
  try {
    const blob = new Blob([text], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

function addMateri(list, opts = {}) {
  const overwrite = !!opts.overwrite;
  let added = 0;
  let updated = 0;
  for (const raw of list) {
    const x = migrateMateri(raw);
    if (!x) continue;
    const existingIdx = S.materi.findIndex((m) => m.id == x.id);
    if (existingIdx > -1) {
      if (overwrite) {
        S.materi[existingIdx] = x;
        updated++;
      } else {
        x.id = uid();
        S.materi.push(x);
        added++;
      }
    } else {
      S.materi.push(x);
      added++;
    }
  }
  save();
  return { added, updated, total: added + updated };
}

function importHistory(list) {
  if (!Array.isArray(list) || !list.length) return 0;
  const sig = (h) =>
    `${h.materiId}|${h.tanggal}|${h.mode}|${h.skor}|${h.total}`;
  const seen = new Set(S.riwayat.map(sig));
  let added = 0;
  for (const h of list) {
    if (!h || typeof h != "object" || !h.materiId) continue;
    const rec = {
      materiId: String(h.materiId),
      mode: +h.mode || 1,
      tanggal: String(h.tanggal || today()),
      skor: +h.skor || 0,
      total: +h.total || 0,
      hasilPerLangkah: Array.isArray(h.hasilPerLangkah)
        ? h.hasilPerLangkah
        : [],
    };
    const k = sig(rec);
    if (seen.has(k)) continue;
    seen.add(k);
    S.riwayat.push(rec);
    added++;
  }
  if (added) save();
  return added;
}

act.exp = (d) => {
  const m = gm(d.m);
  if (!m) return;
  const payload = { versi: 2, dieksportPada: today(), materi: [m] };
  const text = JSON.stringify(payload, null, 2);
  BK = text;
  const fname = `${slugFile(m.judul)}.json`;
  if (downloadJson(fname, text)) {
    T(`Modul diunduh sebagai ${fname}`);
  } else {
    go("set");
    T("Gagal mengunduh otomatis; silakan salin teks JSON");
  }
};

act.expAll = () => {
  BK = JSON.stringify(
    { versi: 2, dieksportPada: today(), materi: S.materi, riwayat: S.riwayat },
    null,
    2,
  );
  const el = gid("bk");
  if (el) el.value = BK;
  T("Semua materi & riwayat siap diunduh atau disalin");
};

act.dlBk = () => {
  const el = gid("bk");
  let text = el ? el.value.trim() : "";
  if (!text) {
    text = JSON.stringify(
      { versi: 2, dieksportPada: today(), materi: S.materi, riwayat: S.riwayat },
      null,
      2,
    );
    BK = text;
    if (el) el.value = BK;
  }
  const fname = `cli-recall-cadangan-${today()}.json`;
  if (downloadJson(fname, text)) {
    T(`Cadangan diunduh sebagai ${fname}`);
  } else {
    T("Gagal mengunduh otomatis; gunakan tombol Salin JSON");
  }
};

act.copyBk = async () => {
  const t = gid("bk");
  t.select();
  try {
    await navigator.clipboard.writeText(t.value);
    T("JSON disalin");
  } catch {
    T("Pilih teks lalu salin manual (Ctrl+C)");
  }
};

act.impBk = () => {
  try {
    const rawText = gid("bk").value.trim();
    if (!rawText) return T("Pilih berkas JSON atau tempel teks JSON terlebih dahulu");
    const j = JSON.parse(rawText);
    const list = Array.isArray(j) ? j : Array.isArray(j.materi) ? j.materi : [j];
    const overwrite = q('input[name="impmode"]:checked')?.value == "overwrite";
    const wantHist = !!gid("imphist")?.checked;
    const res = addMateri(list, { overwrite });
    const histAdded =
      wantHist && j && !Array.isArray(j) && Array.isArray(j.riwayat)
        ? importHistory(j.riwayat)
        : 0;
    const parts = [];
    if (res.added) parts.push(`${res.added} materi ditambahkan`);
    if (res.updated) parts.push(`${res.updated} materi diperbarui`);
    if (histAdded) parts.push(`${histAdded} riwayat dipulihkan`);
    if (!parts.length) {
      return T("Format tidak valid: butuh judul dan daftar langkah/service");
    }
    BK = "";
    T(parts.join(", "));
    go("home");
  } catch {
    T("JSON tidak bisa dibaca");
  }
};
