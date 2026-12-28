// Garde l'app sur le téléphone : chaque page s'ouvre depuis la copie locale, et le menu fait venir les nouveautés.
// Une mise à jour est tout ou rien : la nouvelle copie ne sert que lorsqu'elle est complète.
// Rien à changer ici quand on modifie ou ajoute un jeu : les pages viennent de jeux.js et leurs fichiers sont lus dans le HTML et le CSS.
const NOM = "longduzeub-", PRET = new URL("pret", registration.scope).href, EN_PLUS = ["partage.js", "commun/soiree.js", "commun/titres.js", "commun/reactions.js", "commun/album.js"];
// Les styles 3D : « laque » est aux chemins habituels, les autres ont les mêmes images dans styles/<style>/. Les pages demandent toujours le chemin habituel,
// et seules les images du style choisi (onglet Profil) sont téléchargées et gardées, sous ce chemin.
const STYLES = ["verre", "matiere"], REGLAGES = "reglages", CHOIX = new URL("style-3d", registration.scope).href;
const EN_STYLE = /^(commun\/(photos|objets)|undercover\/personnages|loup-garou\/cartes|(fugitif|course|rafale|plus-proche|classement|tanks)\/images)\/[\w-]+\.(png|jpg)$/;
const OPTIONS = { ignoreSearch: true, ignoreVary: true };
let courant = null, enCours = null, derniere = 0;

async function copie() {
  if (courant) return courant;
  for (const n of (await caches.keys()).filter(n => n.startsWith(NOM)).sort().reverse()) { const c = await caches.open(n); if (await c.match(PRET)) return courant = c; }
  return null;
}
let choix = null;
const style = () => choix ??= caches.open(REGLAGES).then(c => c.match(CHOIX)).then(r => r ? r.text() : "laque").catch(() => "laque");
const relatif = u => (u.origin + u.pathname).slice(registration.scope.length);
async function charger(u, options, demande = u.href) {
  const s = await style();
  if (STYLES.includes(s) && EN_STYLE.test(relatif(u))) { const r = await fetch(new URL(`styles/${s}/${relatif(u)}`, registration.scope), options).catch(() => null); if (r?.ok) return r; }
  return fetch(demande, options);
}
// Les trois styles ont la même adresse. Une image gardée porte donc son style (x-style), et « no-cache » empêche le navigateur de ressortir
// de sa propre mémoire celle du style d'avant : sans lui, seul le premier changement se voyait.
function porter(r, u, s) {
  const h = new Headers(r.headers); h.set("cache-control", "no-cache"); h.delete("content-encoding"); h.delete("content-length"); if (EN_STYLE.test(relatif(u))) h.set("x-style", s);
  return new Response(r.body, { status: 200, headers: h });
}
const juste = (r, u, s) => !!r && (!EN_STYLE.test(relatif(u)) || r.headers.get("x-style") === s);
async function changer(s) {
  if (!STYLES.includes(s)) s = "laque"; if (s === await style()) return;
  const r = await caches.open(REGLAGES); await r.put(CHOIX, new Response(s)); choix = Promise.resolve(s);
  return async () => { const c = await copie(); if (c) await regarnir(c, (await c.keys()).map(k => new URL(k.url)).filter(u => EN_STYLE.test(relatif(u))), s); };
}
// Après un changement de style, reprend en fond les images qui étaient gardées, pour que les jeux marchent toujours sans réseau.
async function regarnir(c, l, s) {
  await Promise.all([1, 2, 3, 4].map(async () => { while (l.length) { const u = l.shift(); if (s !== await style()) return; if (juste(await c.match(u.href), u, s)) continue; const r = await charger(u).catch(() => null); if (r?.ok && s === await style()) await c.put(u.href, porter(r, u, s)).catch(() => {}); } }));
}
const gardable = u => u.origin === location.origin && u.href.startsWith(registration.scope) && !/\.mp3$|\/sw\.js$|\/bon-ordre\/images\//.test(u.pathname); // sons et photos en nombre : le réseau suffit

addEventListener("install", () => skipWaiting());
addEventListener("activate", e => e.waitUntil(clients.claim()));
addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || e.request.headers.has("range") || !gardable(u)) return;
  e.respondWith((async () => {
    try {
      const c = await copie(), avant = await style(), r = await c?.match(e.request, OPTIONS); if (juste(r, u, avant)) return r;
      let f; try { f = await charger(u, undefined, e.request); } catch (x) { if (r) return r; throw x; } // sans réseau, l'image d'un autre style vaut mieux qu'un trou
      if (f.ok && !f.redirected && EN_STYLE.test(relatif(u))) f = porter(f, u, avant);
      if (c && f.ok && !f.redirected && avant === await style()) e.waitUntil(c.put(u.origin + u.pathname, f.clone()).catch(() => {}));
      return f;
    } catch { return fetch(e.request); }
  })());
});
addEventListener("message", e => {
  if (e.data?.style) return e.waitUntil(changer(e.data.style).then(suite => { e.ports[0]?.postMessage("fait"); return suite?.(); }));
  if (e.data === "style") return e.waitUntil(style().then(s => e.ports[0]?.postMessage(s)));
  if (!e.data?.pages || enCours || Date.now() - derniere < 30000) return;
  enCours = actualiser(e.data.pages).then(neuf => { derniere = Date.now(); if (neuf) e.source?.postMessage("nouveau"); }).catch(() => {}).finally(() => { enCours = null; });
  e.waitUntil(enCours);
});

const marque = r => r.headers.get("etag") ?? r.headers.get("last-modified");
async function actualiser(pages) {
  const debut = await style(), ancien = await copie(), lus = new Map(), base = registration.scope;
  const liens = (texte, motif, d) => [...texte.matchAll(motif)].map(m => new URL(m[1], d)).filter(u => gardable(u) && /\.(js|css|svg|png|jpg|webp|woff2|json)$/.test(u.pathname));
  const file = [...pages, ...EN_PLUS].map(p => new URL(p, base)); if (ancien) file.push(...(await ancien.keys()).map(k => new URL(k.url)).filter(u => u.href !== PRET));
  const vus = new Set();
  async function lire(u, exige) {
    const r = await charger(u, { cache: "no-cache" });
    if (r.status === 404 && !exige) return; // fichier ou jeu retiré depuis : seul le menu est indispensable
    if (!r.ok || r.redirected) throw new Error(u.href);
    lus.set(u.href, r); const type = r.headers.get("content-type") ?? "";
    if (/html/.test(type)) file.push(...liens(await r.clone().text(), /(?:src|href)="([^"#?:]+)"/g, u));
    else if (/css/.test(type)) file.push(...liens(await r.clone().text(), /url\(["']?([^"')#:]+)["']?\)/g, u));
  }
  while (file.length) {
    const lot = []; while (file.length && lot.length < 8) { const u = file.shift(); if (!vus.has(u.href)) { vus.add(u.href); lot.push(lire(u, vus.size === 1)); } }
    await Promise.all(lot);
  }
  let change = !ancien || (await ancien.keys()).length - 1 !== lus.size;
  if (!change) for (const [k, r] of lus) { const v = await ancien.match(k, OPTIONS); if (!juste(v, new URL(k), debut) || !marque(r) || marque(v) !== marque(r)) { change = true; break; } }
  if (!change) return false;
  if (debut !== await style()) throw new Error("style changé pendant la mise à jour");
  const nom = NOM + Date.now(), c = await caches.open(nom);
  // « no-cache » : le navigateur redemande toujours ici, il ne ressort pas un ancien fichier de sa propre mémoire.
  for (const [k, r] of lus) await c.put(k, porter(r, new URL(k), debut));
  await c.put(PRET, new Response("ok"));
  courant = c;
  for (const n of await caches.keys()) if (n.startsWith(NOM) && n !== nom) await caches.delete(n);
  return !!ancien;
}
