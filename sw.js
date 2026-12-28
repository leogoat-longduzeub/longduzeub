// Garde l'app sur le téléphone : chaque page s'ouvre depuis la copie locale, et le menu fait venir les nouveautés.
// Une mise à jour est tout ou rien : la nouvelle copie ne sert que lorsqu'elle est complète.
// Rien à changer ici quand on modifie ou ajoute un jeu : les pages viennent de jeux.js et leurs fichiers sont lus dans le HTML et le CSS.
const NOM = "longduzeub-", PRET = new URL("pret", registration.scope).href, EN_PLUS = ["partage.js", "commun/soiree.js"];
const OPTIONS = { ignoreSearch: true, ignoreVary: true };
let courant = null, enCours = null, derniere = 0;

async function copie() {
  if (courant) return courant;
  for (const n of (await caches.keys()).filter(n => n.startsWith(NOM)).sort().reverse()) { const c = await caches.open(n); if (await c.match(PRET)) return courant = c; }
  return null;
}
const gardable = u => u.origin === location.origin && u.href.startsWith(registration.scope) && !/\.mp3$|\/sw\.js$|\/bon-ordre\/images\//.test(u.pathname); // sons et photos en nombre : le réseau suffit

addEventListener("install", () => skipWaiting());
addEventListener("activate", e => e.waitUntil(clients.claim()));
addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || e.request.headers.has("range") || !gardable(u)) return;
  e.respondWith((async () => {
    try {
      const c = await copie(), r = await c?.match(e.request, OPTIONS); if (r) return r;
      const f = await fetch(e.request);
      if (c && f.ok && !f.redirected) e.waitUntil(c.put(u.origin + u.pathname, f.clone()).catch(() => {}));
      return f;
    } catch { return fetch(e.request); }
  })());
});
addEventListener("message", e => {
  if (!e.data?.pages || enCours || Date.now() - derniere < 30000) return;
  enCours = actualiser(e.data.pages).then(neuf => { derniere = Date.now(); if (neuf) e.source?.postMessage("nouveau"); }).catch(() => {}).finally(() => { enCours = null; });
  e.waitUntil(enCours);
});

const marque = r => r.headers.get("etag") ?? r.headers.get("last-modified");
async function actualiser(pages) {
  const ancien = await copie(), lus = new Map(), base = registration.scope;
  const liens = (texte, motif, d) => [...texte.matchAll(motif)].map(m => new URL(m[1], d)).filter(u => gardable(u) && /\.(js|css|svg|png|jpg|webp|woff2|json)$/.test(u.pathname));
  const file = [...pages, ...EN_PLUS].map(p => new URL(p, base)); if (ancien) file.push(...(await ancien.keys()).map(k => new URL(k.url)).filter(u => u.href !== PRET));
  const vus = new Set();
  async function lire(u, exige) {
    const r = await fetch(u.href, { cache: "no-cache" });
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
  if (!change) for (const [k, r] of lus) { const v = await ancien.match(k, OPTIONS); if (!v || !marque(r) || marque(v) !== marque(r)) { change = true; break; } }
  if (!change) return false;
  const nom = NOM + Date.now(), c = await caches.open(nom);
  // « no-cache » : le navigateur redemande toujours ici, il ne ressort pas un ancien fichier de sa propre mémoire.
  for (const [k, r] of lus) { const h = new Headers(r.headers); h.set("cache-control", "no-cache"); h.delete("content-encoding"); h.delete("content-length"); await c.put(k, new Response(r.body, { status: 200, headers: h })); }
  await c.put(PRET, new Response("ok"));
  courant = c;
  for (const n of await caches.keys()) if (n.startsWith(NOM) && n !== nom) await caches.delete(n);
  return !!ancien;
}
