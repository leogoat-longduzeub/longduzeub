// Le film de la partie : les trajets de chacun rejoués en accéléré sur la carte, une fois la partie finie.
// Chaque téléphone envoie son trajet avec son bilan (voir Moteur.coder) ; rien ne part pendant la partie.
const Film = (() => {
  const M = Moteur, $ = id => document.getElementById(id), DUREE = 25000, TEINTE = { c: "#ff8145", f: "#1fc9c0" };
  const LIRE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13a1 1 0 0 0 1.500.900l10.500-6.500a1 1 0 0 0 0-1.800L9.500 4.600A1 1 0 0 0 8 5.500Z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.200" height="14" rx="1.600"/><rect x="13.800" y="5" width="4.200" height="14" rx="1.600"/></svg>';
  let carte = null, groupe, f = null, image = 0;

  function ouvrir({ partie: e, situation, nom, regle, moi }) {
    const fin = (situation.fini?.t ?? M.finA(e)) - e.debut, couleur = (j, t) => TEINTE[j.sorti && t >= j.sorti.t && j.camp !== j.depart || j.rejoint && t >= j.rejoint ? j.camp : j.depart];
    $("film").hidden = false;
    if (!carte) {
      carte = L.map("filmcarte", { zoomControl: false, zoomSnap: .25 }); carte.attributionControl.setPrefix(false);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(carte); groupe = L.layerGroup().addTo(carte);
    }
    groupe.clearLayers(); carte.invalidateSize();
    for (const l of e.reglages.interdits ?? []) L.polygon(l, { color: "#ff5a5a", weight: 2, fillColor: "#ff3b3b", fillOpacity: .25, interactive: false }).addTo(groupe);
    const zone = L.circle(e.reglages.zone, { radius: e.reglages.zone.r, color: "#fff", weight: 2, fillOpacity: .05, interactive: false }).addTo(groupe), tout = L.latLng(e.reglages.zone).toBounds(e.reglages.zone.r * 2.1);
    const gens = Object.values(situation.joueurs).map(j => ({ j, l: M.decoder(situation.bilans[j.id]?.trajet, e.reglages.zone) })).filter(g => g.l.length > 1).map(g => {
      for (const p of g.l) tout.extend(p); const d = document.createElement("div"), i = document.createElement("i"), n = document.createElement("span"); i.className = "point"; n.textContent = nom(g.j.id); d.append(i, n);
      return { ...g, ligne: L.polyline([], { weight: g.j.id === moi ? 5 : 3, opacity: .8, interactive: false }).addTo(groupe), pion: L.marker(g.l[0], { icon: L.divIcon({ className: "pion", html: d, iconSize: [0, 0] }), interactive: false, keyboard: false }).addTo(groupe) };
    });
    // Les moments forts, affichés en haut pendant quelques secondes de film.
    const faits = Object.values(situation.joueurs).flatMap(j => [
      j.sorti && { t: j.sorti.t - e.debut, texte: j.sorti.cause === "abandon" ? `${nom(j.id)} : parti` : j.sorti.par ? `${nom(j.id)} : attrapé par ${nom(j.sorti.par) === "Toi" ? "toi" : nom(j.sorti.par)}` : `${nom(j.id)} : éliminé` },
      j.rejoint && { t: j.rejoint - e.debut, texte: `${nom(j.id)} : cachette trouvée` }]).filter(Boolean);
    for (const [id, b] of Object.entries(situation.balises ?? {})) faits.push({ t: b.t - e.debut, texte: `${nom(b.par)} : balise ${+id + 1} activée` });
    for (const b of M.balises(e)) L.circle(b, { radius: M.RAYON_BALISE, color: "#ffc42e", weight: 2, fillOpacity: .2, interactive: false }).addTo(groupe);
    faits.push({ t: M.chasseA(e) - e.debut, texte: regle.solo || regle.moitie ? "C'est parti" : "La chasse commence" }); faits.sort((a, b) => a.t - b.t);
    carte.fitBounds(tout, { animate: false });
    f = { e, fin, gens, faits, zone, couleur, t: 0, joue: true, avant: 0 }; dessiner(); lire(true);
  }
  function endroit(l, s) {
    if (s <= l[0].t) return { p: l[0], n: 1 }; let i = 1; while (i < l.length && l[i].t < s) i++;
    if (i === l.length) return { p: l.at(-1), n: i }; const a = l[i - 1], b = l[i], k = (s - a.t) / (b.t - a.t || 1); return { p: { lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k }, n: i };
  }
  function dessiner() {
    const { e, t, gens, faits, fin } = f, z = M.zone(e, e.debut + t); f.zone.setLatLng(z).setRadius(z.r);
    for (const g of gens) {
      const { p, n } = endroit(g.l, t / 1000), c = f.couleur(g.j, e.debut + t), d = g.pion.getElement(), sorti = !g.j.actif && g.j.sorti && e.debut + t >= g.j.sorti.t;
      g.ligne.setLatLngs([...g.l.slice(0, n), p]).setStyle({ color: c }); g.pion.setLatLng(p); d?.style.setProperty("--teinte", c); d?.classList.toggle("sorti", !!sorti);
    }
    const fait = faits.filter(x => x.t <= t && t - x.t < fin / DUREE * 2600).at(-1); $("filmtitre").textContent = fait?.texte ?? "";
    const s = Math.floor(t / 1000); $("filmheure").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; $("filmtemps").value = Math.round(1000 * t / fin);
  }
  function lire(oui) { if (!f) return; cancelAnimationFrame(image); f.joue = oui; f.avant = 0; $("filmjouer").innerHTML = oui ? PAUSE : LIRE; $("filmjouer").setAttribute("aria-label", oui ? "Pause" : "Lecture"); if (oui) { if (f.t >= f.fin) f.t = 0; image = requestAnimationFrame(avancer); } }
  function avancer(m) {
    if (!f?.joue) return; if (f.avant) f.t = Math.min(f.fin, f.t + Math.min(100, m - f.avant) * f.fin / DUREE); f.avant = m; dessiner();
    if (f.t >= f.fin) lire(false); else image = requestAnimationFrame(avancer);
  }
  function fermer() { cancelAnimationFrame(image); f = null; $("film").hidden = true; }
  $("filmjouer").onclick = () => lire(!f.joue); $("filmfermer").onclick = fermer;
  $("filmtemps").oninput = ev => { lire(false); f.t = f.fin * ev.target.value / 1000; dessiner(); };
  return { ouvrir, fermer };
})();
