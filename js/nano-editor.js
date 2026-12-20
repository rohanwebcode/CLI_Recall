/* Komponen editor ala nano: kursor, pintasan, bar status, nomor baris, ghost layer, dan petunjuk lampu per baris (Mode 3 + isiAwal). */

const BULB_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`;
const CHECK_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

function mkEd(host, o) {
  const s = S.set,
    smart = !!(o.hasInit && o.g),
    cs = { block: "block", bar: "bar", under: "underscore" }[s.cur] || "block";

  host.innerHTML =
    `<div class="ed${smart ? " has-hints" : ""}" style="--fs:${s.fs}px;--cs:${cs};--ca:${s.blink ? "auto" : "manual"}">` +
      `<div class="tb"><b>${E(o.t)}</b><span>${E(o.u || "")}</span></div>` +
      `<div class="hint-pop" hidden></div>` +
      `<div class="bd">` +
        `<div class="gut"></div>` +
        `<div class="wr"><pre class="gh"></pre><textarea spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="Editor jawaban"></textarea></div>` +
      `</div>` +
      `<div class="st"><span class="ps"></span><span class="mg"></span></div>` +
      `${s.keys ? '<div class="ks"></div>' : ""}` +
    `</div>`;

  const w = (x) => host.querySelector(x),
    ta = w("textarea"),
    gh = w(".gh"),
    gu = w(".gut"),
    bd = w(".bd"),
    hp = w(".hint-pop"),
    gl = !smart && o.g ? o.g.split("\n").length : 0;

  ta.value = o.v || "";
  gh.textContent = smart ? "" : o.g || "";
  ta.style.tabSize = gh.style.tabSize = s.tab == "t" ? 8 : +s.tab;
  ta.wrap = s.wrap ? "soft" : "off";
  ta.style.whiteSpace = gh.style.whiteSpace = s.wrap ? "pre-wrap" : "pre";
  gu.style.display = s.nums && !s.wrap ? "" : "none";

  let openHintLine = null;
  let lastHints = new Map();

  const initNormSet = smart
    ? new Set(norm(o.initText || "", []))
    : new Set();
  const refTargets = smart
    ? o.g
        .split("\n")
        .map((l) => l.replace(/\s+$/, ""))
        .filter((l) => l.trim() && !initNormSet.has(normLine(l)))
    : [];

  const ln = () => ta.value.split("\n").length;
  const cursorLineIdx = () =>
    ta.value.slice(0, ta.selectionStart).split("\n").length - 1;

  function computeSmartState() {
    const curLines = ta.value.split("\n");
    const curNormSet = new Set(curLines.map(normLine).filter(Boolean));
    const hintsByLine = new Map();
    const usedLineIdx = new Set();
    const pendingAdds = [];

    for (const target of refTargets) {
      const tNorm = normLine(target);
      const tKey = lineKey(target, false);

      // Baris target sudah cocok persis di file saat ini.
      if (curNormSet.has(tNorm)) {
        const idx = curLines.findIndex(
          (cl, i) => !usedLineIdx.has(i) && normLine(cl) === tNorm,
        );
        if (idx > -1) {
          usedLineIdx.add(idx);
          // Tampilkan centang hijau bila baris aslinya memang ada di template (pernah dikomentari/berbeda).
          const hadKeyInInit =
            tKey &&
            (o.initText || "")
              .split("\n")
              .some((il) => lineKey(il, true) === tKey);
          if (hadKeyInInit) {
            hintsByLine.set(idx, {
              lineNo: idx + 1,
              target,
              wasComment: false,
              done: true,
            });
          }
        }
        continue;
      }

      // Cari baris yang cocok kuncinya di editor (prioritaskan baris komentar template).
      let matchIdx = -1;
      if (tKey) {
        matchIdx = curLines.findIndex(
          (cl, i) =>
            !usedLineIdx.has(i) &&
            isCommentLine(cl) &&
            lineKey(cl, true) === tKey,
        );
        if (matchIdx < 0) {
          matchIdx = curLines.findIndex(
            (cl, i) => !usedLineIdx.has(i) && lineKey(cl, true) === tKey,
          );
        }
      }

      if (matchIdx > -1) {
        usedLineIdx.add(matchIdx);
        hintsByLine.set(matchIdx, {
          lineNo: matchIdx + 1,
          target,
          wasComment: isCommentLine(curLines[matchIdx]),
          done: false,
        });
      } else {
        pendingAdds.push(target);
      }
    }

    // Tentukan posisi baris untuk teks transparan (ghost) penambahan baris baru.
    let ghostLines = [];
    let ghostLineIdx = -1;
    if (pendingAdds.length > 0) {
      const nextAdd = pendingAdds[0];
      const ci = cursorLineIdx();
      const curAtCursor = curLines[ci] ?? "";
      const cursorIsBlank = curAtCursor.trim() === "";
      const cursorIsPrefix =
        !cursorIsBlank &&
        !hintsByLine.has(ci) &&
        nextAdd.startsWith(curAtCursor) &&
        normLine(curAtCursor) !== normLine(nextAdd);

      if (cursorIsBlank || cursorIsPrefix) {
        ghostLineIdx = ci;
      } else if (curLines[curLines.length - 1].trim() === "") {
        ghostLineIdx = curLines.length - 1;
      } else {
        ghostLineIdx = curLines.length;
      }
      const totalGhostRows = Math.max(curLines.length, ghostLineIdx + 1);
      ghostLines = new Array(totalGhostRows).fill("");
      ghostLines[ghostLineIdx] = nextAdd;
    }

    return { curLines, hintsByLine, pendingAdds, ghostLines, ghostLineIdx };
  }

  function renderHintPop() {
    if (openHintLine == null || !lastHints.has(openHintLine)) {
      hp.hidden = true;
      hp.innerHTML = "";
      return;
    }
    const h = lastHints.get(openHintLine);
    hp.hidden = false;
    hp.innerHTML =
      `<div class="hint-pop-head">` +
        `<span class="hint-pop-title ${h.done ? "ok" : ""}">${h.done ? CHECK_SVG : BULB_SVG} Petunjuk Baris ${h.lineNo}${h.done ? " · Sudah sesuai" : ""}</span>` +
        `<div class="hint-pop-actions">` +
          `<button type="button" class="s sm-btn" data-hp="copy">Salin</button>` +
          `<button type="button" class="g sm-btn" data-hp="close">Tutup</button>` +
        `</div>` +
      `</div>` +
      `<div class="hint-pop-desc">${
        h.done
          ? "Baris ini sudah cocok dengan jawaban acuan."
          : h.wasComment
            ? "Hapus tanda komentar (#) dan sesuaikan baris ini menjadi:"
            : "Sesuaikan baris ini menjadi:"
      }</div>` +
      `<pre class="hint-pop-code">${E(h.target)}</pre>`;
  }

  hp.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-hp]");
    if (!b) return;
    if (b.dataset.hp == "close") {
      openHintLine = null;
      renderHintPop();
      ta.focus();
    } else if (b.dataset.hp == "copy" && lastHints.has(openHintLine)) {
      const txt = lastHints.get(openHintLine).target;
      try {
        await navigator.clipboard.writeText(txt);
        msg("Petunjuk disalin");
      } catch {
        msg("Salin manual teks petunjuk di atas");
      }
      ta.focus();
    }
  });

  gu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-hint]");
    if (!b) return;
    const idx = +b.dataset.hint;
    openHintLine = openHintLine === idx ? null : idx;
    renderHintPop();
    ta.focus();
  });

  const pos = () => {
    const b = ta.value.slice(0, ta.selectionStart).split("\n");
    let text = `[ Baris ${b.length}/${ln()}, Kol ${b.at(-1).length + 1} ]`;
    if (smart) {
      const pendingEdit = [...lastHints.values()].filter((x) => !x.done).length;
      const parts = [];
      if (pendingEdit) parts.push(`${pendingEdit} petunjuk lampu`);
      if (lastPendingAddsCount) parts.push(`${lastPendingAddsCount} baris baru`);
      if (parts.length) text += `  ·  ${parts.join(" · ")}`;
    }
    w(".ps").textContent = text;
  };

  let lastPendingAddsCount = 0;

  const msg = (m, ms = 2500) => {
    const e = w(".mg");
    e.textContent = `[ ${m} ]`;
    clearTimeout(msg.t);
    msg.t = setTimeout(() => (e.textContent = ""), ms);
  };

  const upd = () => {
    if (smart) {
      const st = computeSmartState();
      lastHints = st.hintsByLine;
      lastPendingAddsCount = st.pendingAdds.length;
      const n = Math.max(st.curLines.length, st.ghostLines.length);
      gh.textContent = st.ghostLines.join("\n");
      bd.style.height = `calc(${s.rows == "auto" ? Math.max(n, 5) + 1 : s.rows} * 1.5 * var(--fs) + 16px)`;
      gu.innerHTML = Array.from({ length: n }, (_, i) => {
        const hint = st.hintsByLine.get(i);
        if (hint) {
          return `<div class="gl"><button type="button" class="hint-btn${hint.done ? " done" : ""}${openHintLine === i ? " active" : ""}" data-hint="${i}" title="${hint.done ? "Sudah sesuai" : "Klik untuk petunjuk baris " + (i + 1)}" aria-label="Petunjuk baris ${i + 1}">${hint.done ? CHECK_SVG : BULB_SVG}</button><span class="gn">${i + 1}</span></div>`;
        }
        return `<div class="gl"><span class="gn">${i + 1}</span></div>`;
      }).join("");
      if (openHintLine != null && !st.hintsByLine.has(openHintLine)) {
        openHintLine = null;
      }
      if (!hp.hidden) renderHintPop();
    } else {
      const n = Math.max(ln(), gl);
      bd.style.height = `calc(${s.rows == "auto" ? Math.max(n, 5) + 1 : s.rows} * 1.5 * var(--fs) + 16px)`;
      gu.innerHTML = Array.from(
        { length: n },
        (_, i) => `<div class="gl"><span class="gn">${i + 1}</span></div>`,
      ).join("");
    }
    pos();
  };

  const A = {
    O: () => {
      const r = o.save && o.save(ta.value);
      msg(r || "Jawaban disimpan");
    },
    X: () => {
      const r = o.next && o.next(ta.value);
      r && msg(r, 6000);
    },
    K: () => {
      const v = ta.value,
        a = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
      let b = v.indexOf("\n", ta.selectionStart);
      b = b < 0 ? v.length : b + 1;
      ta.setSelectionRange(a, b);
      clip = v.slice(a, b);
      document.execCommand("delete");
      msg("Baris dipotong");
    },
    U: () => {
      if (clip) {
        document.execCommand("insertText", false, clip);
        msg("Baris ditempel");
      }
    },
    G: () =>
      msg(
        "^O Simpan  ^X Lanjut  ^K Potong  ^U Tempel  M-C Posisi  M-U Undo  M-E Redo  Ctrl+Enter Lanjut",
        7000,
      ),
    C: () => {
      pos();
      msg(w(".ps").textContent.slice(2, -2));
    },
    UN: () => document.execCommand("undo"),
    RE: () => document.execCommand("redo"),
  };

  ta.addEventListener("keydown", (e) => {
    if (e.key == "Escape" && openHintLine != null) {
      e.preventDefault();
      openHintLine = null;
      renderHintPop();
      return;
    }
    const c = e.ctrlKey && !e.altKey && !e.metaKey,
      k = e.code,
      m = { KeyO: "O", KeyX: "X", KeyK: "K", KeyU: "U", KeyG: "G" }[k];
    if (c && m) {
      e.preventDefault();
      A[m]();
      return;
    }
    if (c && k == "Enter") {
      e.preventDefault();
      A.X();
      return;
    }
    if (e.altKey && !e.ctrlKey) {
      const a = { KeyC: "C", KeyU: "UN", KeyE: "RE" }[k];
      if (a) {
        e.preventDefault();
        A[a]();
        return;
      }
    }
    if (k == "Tab") {
      e.preventDefault();
      document.execCommand(
        "insertText",
        false,
        s.tab == "t" ? "\t" : " ".repeat(+s.tab),
      );
    }
  });

  if (!o.paste) {
    for (const ev of ["paste", "drop"])
      ta.addEventListener(ev, (e) => {
        e.preventDefault();
        msg("Tempel dimatikan: ketik manual");
      });
    ta.addEventListener("beforeinput", (e) => {
      if (e.inputType == "insertFromPaste" || e.inputType == "insertFromDrop")
        e.preventDefault();
    });
  }

  ta.addEventListener("input", upd);
  for (const ev of ["keyup", "click", "focus"]) {
    ta.addEventListener(ev, () => (smart ? upd() : pos()));
  }
  ta.addEventListener("scroll", () => {
    gh.scrollTop = gu.scrollTop = ta.scrollTop;
    gh.scrollLeft = ta.scrollLeft;
  });

  const ks = w(".ks");
  if (ks) {
    ks.innerHTML = [
      ["^G", "Bantuan", "G"],
      ["^O", "Simpan", "O"],
      ["^K", "Potong", "K"],
      ["M-C", "Posisi", "C"],
      ["^X", "Lanjut", "X"],
      ["^U", "Tempel", "U"],
      ["M-U", "Undo", "UN"],
      ["M-E", "Redo", "RE"],
    ]
      .map(
        ([a, b, c]) =>
          `<button type="button" data-k="${c}"><b>${a}</b> ${b}</button>`,
      )
      .join("");
    ks.onclick = (e) => {
      const b = e.target.closest("[data-k]");
      if (b) {
        ta.focus();
        A[b.dataset.k]();
      }
    };
  }

  upd();
  return { get: () => ta.value, ta };
}
