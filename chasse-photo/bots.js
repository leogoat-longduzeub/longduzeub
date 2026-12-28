// Les bots de « Chasse photo » (voir commun/essai.js) : ils « photographient » un petit tableau dessiné au hasard.
{
const DECORS = [["#8fd3ff", "#4c9a4a"], ["#ffd9a0", "#c97b4a"], ["#2b2f63", "#4a3a78"], ["#cfe9d6", "#7aa87a"], ["#f7c4d4", "#a85a7a"], ["#d8dbe6", "#8a8fa8"]];
const MOTS = ["Sans filtre", "J'ai fait de mon mieux", "Une œuvre d'art", "Ne posez pas de questions", "Prix Nobel de la photo", "C'était ça ou rien"];
const SUJETS = "🐈 🐕 🦆 🧦 🍌 🥔 🧀 🪑 🚲 🚽 🧸 🌵 🥄 📎 🎩 🧻 🍕 👟 🪴 🧢 🐌 🥖 🛁 🪣".split(" "), PLUS = "✨ 💥 🍂 ☁️ 🫧 🎈 ⭐ 💨".split(" ");
async function tableau(b) {
  const t = document.createElement("canvas"); t.width = 720; t.height = 960; const c = t.getContext("2d"), [ciel, sol] = b.pris(DECORS), h = 520 + b.hasard(160);
  c.fillStyle = ciel; c.fillRect(0, 0, 720, 960); c.fillStyle = sol; c.fillRect(0, h, 720, 960 - h);
  c.textAlign = "center"; c.textBaseline = "middle";
  for (let i = 0; i < 4; i++) { c.font = `${50 + b.hasard(50)}px sans-serif`; c.fillText(b.pris(PLUS), 60 + b.hasard(600), 60 + b.hasard(h - 200)); }
  c.save(); c.translate(280 + b.hasard(160), h); c.rotate((Math.random() - .5) * .5); c.fillStyle = "#0003"; c.beginPath(); c.ellipse(0, 170, 190, 34, 0, 0, 7); c.fill();
  c.fillStyle = "#000"; c.font = "340px sans-serif"; c.fillText(b.pris(SUJETS), 0, 0); c.restore();
  return new Promise(ok => t.toBlob(ok, "image/jpeg", .85));
}
Essai.robots(b => {
  let mienne = "";
  return e => {
    if (e.phase === "chasse" && !e.faits.includes(b.moi)) b.une([e.id, e.tour, "photo"].join(), 7000, Math.min(35000, e.duree * 700), async () => {
      if (b.L.etat.faits.includes(b.moi)) return; // un équipier a déjà rendu la photo
      const { texte } = await Images.reduire(await tableau(b)), l = Images.couper(texte), id = "bot" + Math.random().toString(36).slice(2, 11).padEnd(9, "0"), mot = b.hasard(3) ? b.pris(MOTS) : ""; mienne = id;
      await Promise.all(l.map((d, i) => b.s.agir("photo", { tour: e.tour, id, i, n: l.length, d, ...(mot ? { mot } : {}) })));
    });
    if (e.phase === "vote" && !e.faits.includes(b.moi)) b.une([e.id, e.tour, "vote"].join(), 2500, 8000, () => {
      const d = b.s.canaux["equipe-" + b.moi], sienne = d?.partie === e.id && d.tour === e.tour ? d.id : mienne, l = e.photos.filter(p => p !== sienne);
      return b.s.agir("vote", { tour: e.tour, pour: Array.from({ length: e.categories || 1 }, () => b.pris(l)) });
    });
  };
});
}
