/* Normalisasi jawaban, ekstraksi kunci konfigurasi, penilaian (ok / hampir benar / salah), dan diff per baris. */

const PR = /^(?:[\w.-]+@[\w.-]+:[^\s#$]*[#$]\s*|\$\s+)/;

const normLine = (l) =>
  String(l ?? "")
    .replace(PR, "")
    .trim()
    .replace(/[ \t]+/g, " ");

const norm = (t, ig = []) =>
  String(t ?? "")
    .split("\n")
    .map(normLine)
    .filter((l) => l && !ig.some((p) => p && l.startsWith(p)));

/* Cek apakah baris adalah komentar konfigurasi (#, ;, //). */
const isCommentLine = (raw) => /^\s*(?:#|;|\/\/)/.test(String(raw ?? ""));

const stripComment = (raw) =>
  String(raw ?? "")
    .replace(/^\s*(?:#+|;+|\/\/+)\s*/, "")
    .trim();

const COMMENT_STOP = new Set([
  "the", "a", "an", "if", "for", "see", "use", "to", "in", "of", "on", "and",
  "or", "is", "are", "be", "this", "that", "these", "those", "set", "edit",
  "add", "file", "note", "example", "default", "warning", "please", "you",
  "your", "can", "will", "with", "from", "by", "as", "at", "it", "not", "do",
  "contoh", "isi", "bawaan", "lokasi", "pengaturan", "catatan", "untuk", "yang",
]);

/* Ekstrak kunci direktif konfigurasi dari baris Debian (baik aktif maupun berkomentar). */
function lineKey(raw, allowComment = true) {
  const s = allowComment ? stripComment(raw) : String(raw ?? "").trim();
  if (!s) return "";
  // Jika baris berkomentar, hindari kalimat komentar panjang tanpa tanda konfigurasi.
  const hasSep = /[=:{;]/.test(s);
  if (allowComment && isCommentLine(raw) && !hasSep) {
    const tokens = s.split(/\s+/);
    if (tokens.length > 4) return "";
  }
  const m = s.match(/^(\$?[\w.[\]'"-]+)(?=\s*(?:[=:{;]|\s|$))/);
  if (!m) return "";
  const k = m[1].toLowerCase();
  if (!hasSep && COMMENT_STOP.has(k)) return "";
  if (k.length < 2 && !/^\$/.test(k)) return "";
  return k;
}

/* Kurangi baris-baris yang persis sama dengan isi awal (multiset). */
function subtractMultiset(lines, baseLines) {
  const counts = new Map();
  for (const b of baseLines) counts.set(b, (counts.get(b) || 0) + 1);
  const out = [];
  for (const l of lines) {
    const c = counts.get(l) || 0;
    if (c > 0) counts.set(l, c - 1);
    else out.push(l);
  }
  return out;
}

function lev(a, b) {
  if (a == b) return 0;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++)
      c[j] = Math.min(
        p[j] + 1,
        c[j - 1] + 1,
        p[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1),
      );
    p = c;
  }
  return p[b.length];
}

const sim = (a, b) => {
  const m = Math.max(a.length, b.length);
  return m ? 1 - lev(a, b) / m : 1;
};

function diff(U, Rf) {
  const n = U.length,
    m = Rf.length,
    D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      D[i][j] =
        U[i] === Rf[j]
          ? D[i + 1][j + 1] + 1
          : Math.max(D[i + 1][j], D[i][j + 1]);
  const o = [];
  let i = 0,
    j = 0;
  while (i < n && j < m) {
    if (U[i] === Rf[j]) {
      o.push({ t: "=", l: U[i] });
      i++;
      j++;
    } else if (D[i + 1][j] >= D[i][j + 1]) o.push({ t: "+", l: U[i++] });
    else o.push({ t: "-", l: Rf[j++] });
  }
  while (i < n) o.push({ t: "+", l: U[i++] });
  while (j < m) o.push({ t: "-", l: Rf[j++] });
  return o;
}

function gradeInteractive(ansObj, st) {
  const cmdUser = normLine(ansObj?.cmd || "");
  const cmdRefs = [st.jawaban, ...(st.alternatif || [])]
    .map(normLine)
    .filter(Boolean);
  const dialog = Array.isArray(st.dialog) ? st.dialog : [];
  const answers = Array.isArray(ansObj?.answers) ? ansObj.answers : [];

  if (!cmdUser && !answers.length) {
    const miss = [];
    if (cmdRefs[0]) miss.push({ t: "-", l: "$ " + cmdRefs[0] });
    dialog.forEach((d, i) => {
      miss.push({
        t: "-",
        l: `[${i + 1}] ${d.label}: ${d.jawaban || "(kosong)"}`,
      });
    });
    return { st: "skip", d: miss, frac: 0, s: 0, eq: false };
  }

  const diffOut = [];
  let matched = 0;
  let total = 0;

  if (cmdRefs.length) {
    total++;
    const cmdOk = cmdRefs.some((r) => r === cmdUser);
    if (cmdOk) {
      matched++;
      diffOut.push({ t: "=", l: "$ " + cmdUser });
    } else {
      diffOut.push({ t: "+", l: "$ " + (cmdUser || "(kosong)") });
      diffOut.push({ t: "-", l: "$ " + cmdRefs[0] });
    }
  }

  dialog.forEach((d, i) => {
    total++;
    const uRaw = String(answers[i] ?? "").trim().replace(/[ \t]+/g, " ");
    const cands = [d.jawaban, ...(d.alt || [])].map((c) =>
      String(c ?? "").trim().replace(/[ \t]+/g, " "),
    );
    const isOk = cands.some((c) =>
      d.jenis == "select"
        ? c.toLowerCase() === uRaw.toLowerCase()
        : c === uRaw,
    );
    const dispU = d.jenis == "password" && uRaw ? "••••••" : uRaw || "(kosong)";
    const dispE =
      d.jenis == "password" && d.jawaban
        ? "••••••"
        : d.jawaban || "(kosong)";
    if (isOk) {
      matched++;
      diffOut.push({ t: "=", l: `[${i + 1}] ${d.label}: ${dispU}` });
    } else {
      diffOut.push({ t: "+", l: `[${i + 1}] ${d.label}: ${dispU}` });
      diffOut.push({ t: "-", l: `[${i + 1}] ${d.label}: ${dispE}` });
    }
  });

  const frac = total ? matched / total : 1;
  const th = +S.set.ketat;
  const eq = matched === total;
  return {
    d: diffOut,
    s: frac,
    frac,
    eq,
    st: eq ? "ok" : frac >= Math.min(th, 0.75) ? "warn" : "err",
  };
}

function grade(ans, st) {
  if (st.tipe == "interaktif") {
    return gradeInteractive(ans, st);
  }
  const ig = st.abaikan || [],
    U = norm(ans, ig),
    th = +S.set.ketat,
    Init = st.tipe == "berkas" && st.isiAwal ? norm(st.isiAwal, ig) : [];
  if (!U.length)
    return { st: "skip", d: norm(st.jawaban, ig).map((l) => ({ t: "-", l })) };

  const initSet = new Set(Init);
  let best = null;
  for (const c of [st.jawaban, ...(st.alternatif || [])]) {
    const Rf = norm(c, ig);
    // Jika jawaban acuan tidak menyalin ulang baris bawaan Debian (mode delta),
    // abaikan baris bawaan yang tidak berubah agar penilaian adil.
    const sharesBoilerplate =
      Init.length > 0 && Rf.some((l) => initSet.has(l));
    const userCmp =
      Init.length > 0 && !sharesBoilerplate ? subtractMultiset(U, Init) : U;
    const d = diff(userCmp, Rf),
      s = sim(userCmp.join("\n"), Rf.join("\n")),
      eq = d.every((x) => x.t == "=");
    if (!best || s > best.s)
      best = {
        d,
        s,
        eq,
        frac: d.filter((x) => x.t == "=").length / Math.max(Rf.length, 1),
      };
  }
  return { ...best, st: best.eq ? "ok" : best.s >= th ? "warn" : "err" };
}
