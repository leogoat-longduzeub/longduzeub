// Le bouton « Rejoindre » du menu : un code, ou le carré à scanner, et le bon jeu s'ouvre. À charger après compte.js, sons.js, jeux.js et cadre.js.
//   Rejoindre.ouvrir()        la feuille avec le champ, le scan et les parties à reprendre
//   Rejoindre.aller("K7PRZM") cherche le jeu de ce code et l'ouvre ; une adresse avec ?code= le fait toute seule (lien d'invitation)
const Rejoindre = (() => {
  const $ = i => document.getElementById(i), feuille = $("rejoindre"), champ = $("rj-code"), mot = $("rj-mot"), video = $("rj-video");
  let flux = null, occupe = false;
  const dossier = j => j.page.replace("/", ""), lireCode = t => (/[?&]code=([A-Za-z2-9]{6})(?![A-Za-z0-9])/.exec(t)?.[1] ?? "").toUpperCase();

  function ouvrir(message = "") {
    Sons.reveiller(); mot.textContent = message; $("rj-tv").hidden = true; reprises(); arreter();
    if (!feuille.open) feuille.showModal();
  }
  // Les parties quittées sans les finir : celle de la soirée, et les longues comme Tueur.
  function reprises() {
    const l = [];
    for (const [cle, vie] of [["longduzeub.salon", 12], ["longduzeub.salon.tueur", 168]]) try { const v = JSON.parse(localStorage.getItem(cle)), j = JEUX.find(j => j.page && dossier(j) === v?.jeu); if (j && /^[A-Z2-9]{6}$/.test(v.code) && Date.now() - v.t < vie * 3600e3) l.push([j, v.code]); } catch {}
    $("rj-reprises").replaceChildren(...l.map(([j, code]) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = `Reprendre ${j.nom}`; b.onclick = () => aller(code); return b; }));
  }
  function entrer(page, jeu) {
    arreter(); feuille.close(); champ.value = "";
    if (self === top) { if (jeu) Sons.entrer(jeu + "/"); Cadre.ouvrir(page); } else location.href = page;
  }
  async function aller(saisie) {
    const code = lireCode(saisie) || saisie.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (occupe) return;
    $("rj-tv").hidden = true;
    if (!/^[A-Z2-9]{6}$/.test(code)) { mot.textContent = "Le code a 6 caractères, par exemple K7PRZM."; return; }
    champ.value = code; occupe = true; mot.textContent = "Je cherche la partie…";
    try {
      const { db, f } = await Compte.connecter(), d = await f.getDoc(f.doc(db, "salons", code)), v = d.exists() && d.data();
      if (v && v.expire.toMillis() > Date.now() && /^[a-z-]{2,30}$/.test(v.jeu)) { mot.textContent = ""; entrer(`${v.jeu}/?code=${code}&suite=1`, v.jeu); }
      else { mot.textContent = "Aucune partie avec ce code pour l'instant."; const b = $("rj-tv"); b.hidden = false; b.onclick = () => entrer(`tv/t.html?code=${code}`); }
    } catch (e) { console.warn(e); mot.textContent = e.code === "resource-exhausted" ? "La limite gratuite du jour est atteinte. Le jeu en ligne revient demain matin." : "Pas de connexion. Vérifie ton réseau, puis réessaie."; }
    occupe = false;
  }

  // Le scan se fait dans l'app, car l'appareil photo de l'iPhone ouvrirait Safari, où le compte n'est pas le même.
  const script = src => new Promise((ok, non) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = non; document.head.append(s); });
  async function scanner() {
    mot.textContent = "";
    try {
      const [f] = await Promise.all([navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }), typeof jsQR === "undefined" ? script("commun/jsqr.js") : null]);
      if (!feuille.open) return f.getTracks().forEach(t => t.stop());
      flux = f; video.srcObject = f; $("rj-vue").hidden = false; $("rj-scan").hidden = true; await video.play();
    } catch (e) { arreter(); mot.textContent = e?.name === "NotAllowedError" ? "L'appareil photo est bloqué. Autorise-le dans les réglages, ou tape le code." : "L'appareil photo ne s'ouvre pas. Tape le code."; return; }
    const t = document.createElement("canvas"), c = t.getContext("2d", { willReadFrequently: true }), moi = flux;
    const lire = () => {
      if (flux !== moi) return;
      const l = video.videoWidth, h = video.videoHeight, k = Math.min(1, 640 / Math.max(l, h));
      if (l) { t.width = l * k; t.height = h * k; c.drawImage(video, 0, 0, t.width, t.height); const q = jsQR(c.getImageData(0, 0, t.width, t.height).data, t.width, t.height, { inversionAttempts: "dontInvert" });
        if (q) { const code = lireCode(q.data); if (code) { Sons.jouer("pop"); arreter(); return aller(code); } mot.textContent = "Ce carré ne vient pas de Longduzeub."; } }
      setTimeout(lire, 180);
    };
    lire();
  }
  function arreter() { flux?.getTracks().forEach(t => t.stop()); flux = null; video.srcObject = null; $("rj-vue").hidden = true; $("rj-scan").hidden = false; }

  $("rj-form").onsubmit = e => { e.preventDefault(); champ.blur(); aller(champ.value); };
  $("rj-scan").onclick = scanner; $("rj-fermer").onclick = () => feuille.close(); $("b-rejoindre").onclick = () => ouvrir();
  feuille.addEventListener("close", arreter); feuille.onclick = e => { if (e.target === feuille) feuille.close(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) arreter(); });
  const recu = lireCode(location.search); if (recu) { history.replaceState(null, "", location.pathname + location.hash); ouvrir(); aller(recu); }
  return { ouvrir, aller };
})();
