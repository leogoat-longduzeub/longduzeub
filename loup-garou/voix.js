// La voix de la narratrice : un seul lecteur audio, les phrases de voix/comedienne/ (mêmes noms que dans narration.js), rien d'autre.
const Narrateur = (() => {
  const CLE = "longduzeub.loup-garou.voix", pretes = new Map(), boutons = new Set();
  let avertir = null, coupe = false, lecteur = null, jeton = 0, enRoute = false;
  try { coupe = localStorage.getItem(CLE) === "non"; } catch {}
  // iPhone n'autorise un lecteur que s'il a démarré pendant un geste : on joue un silence au premier toucher.
  const silence = () => { const o = new Uint8Array(844).fill(128), v = new DataView(o.buffer), t = (p, x) => [...x].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    t(0, "RIFF"); v.setUint32(4, 836, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, "data"); v.setUint32(40, 800, true);
    return URL.createObjectURL(new Blob([o], { type: "audio/wav" })); };
  const oublier = () => { removeEventListener("pointerup", reveiller); removeEventListener("click", reveiller); };
  function reveiller() {
    if (coupe || lecteur) return;
    const a = lecteur = new Audio(silence());
    a.play().then(oublier, e => { if (e.name === "NotAllowedError" && lecteur === a) lecteur = null; else oublier(); });
  }
  addEventListener("pointerup", reveiller); addEventListener("click", reveiller);

  function charger(k) {
    if (!pretes.has(k)) {
      const p = fetch(`voix/comedienne/${k}.mp3`).then(r => { if (!r.ok) throw new Error(k); return r.blob(); }).then(b => URL.createObjectURL(b));
      pretes.set(k, p); p.catch(() => pretes.delete(k));
    }
    return pretes.get(k);
  }
  // Les phrases arrivent une par une pendant la partie, sans gêner l'affichage.
  async function preparer() {
    if (coupe || enRoute) return; enRoute = true;
    for (const k of Object.keys(NARRATION.textes)) { if (coupe) break; await charger(k).catch(() => {}); }
    enRoute = false;
  }
  function taire() { jeton++; try { lecteur?.pause(); } catch {} }
  async function dire(k) {
    taire(); if (coupe) return;
    const mien = jeton;
    try { const url = await charger(k); if (mien !== jeton) return; lecteur ??= new Audio(); lecteur.src = url; lecteur.onended = lecteur.onerror = lecteur.onpause = () => { if (lecteur.paused || lecteur.ended) Sons.baisser(false); }; Sons.baisser(true); await lecteur.play(); } catch { if (mien === jeton) Sons.baisser(false); } // la phrase reste écrite à l'écran
  }

  const HAUT = '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor"/>', ONDES = '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', CROIX = '<path d="m16 9.500 5 5M21 9.500l-5 5"/>';
  function dessiner(b) {
    b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HAUT}${coupe ? CROIX : ONDES}</svg>`;
    b.setAttribute("aria-label", coupe ? "Remettre la voix de la narratrice" : "Couper la voix de la narratrice");
  }
  function couper(v) { coupe = v; try { localStorage.setItem(CLE, v ? "non" : "oui"); } catch {} if (v) taire(); else preparer(); if (avertir) avertir(); boutons.forEach(b => b.isConnected ? dessiner(b) : boutons.delete(b)); }
  Sons.reglage({ nom: "Voix de la narratrice", lire: () => !coupe, changer: oui => couper(!oui) });
  function bouton() { const b = document.createElement("button"); b.type = "button"; b.className = "son"; b.onclick = () => couper(!coupe); boutons.add(b); dessiner(b); return b; }
  return { dire, taire, preparer, couper, coupe: () => coupe, bouton, surCoupure: fn => { avertir = fn; return () => { if (avertir === fn) avertir = null; }; } };
})();
