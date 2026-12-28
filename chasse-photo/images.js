// Les photos : réduites sur le téléphone, puis changées en texte pour passer par le salon.
// Chaque caractère porte 15 bits (U+3400 à U+B3FF) : les limites de Firebase comptent les caractères, pas les octets.
const Images = (() => {
  const POIDS = 73000, MORCEAU = 9800, DEBUT = 0x3400;

  function coder(octets) {
    let t = "", sac = 0, bits = 0;
    for (const o of octets) { sac = sac << 8 | o; bits += 8; if (bits >= 15) { bits -= 15; t += String.fromCharCode(DEBUT + (sac >> bits)); sac &= (1 << bits) - 1; } }
    if (bits) t += String.fromCharCode(DEBUT + (sac << 15 - bits));
    return octets.length + ":" + t;
  }
  function decoder(texte) {
    const k = texte.indexOf(":"), n = Number(texte.slice(0, k)), r = new Uint8Array(Math.min(n, 200000) || 0);
    let sac = 0, bits = 0, j = 0;
    for (let i = k + 1; i < texte.length && j < r.length; i++) { sac = sac << 15 | texte.charCodeAt(i) - DEBUT & 32767; bits += 15; while (bits >= 8 && j < r.length) { bits -= 8; r[j++] = sac >> bits & 255; } sac &= (1 << bits) - 1; }
    return new Blob([r], { type: "image/jpeg" });
  }
  // Redessiner la photo enlève aussi le lieu et la date que le téléphone y range.
  async function reduire(fichier) {
    const url = URL.createObjectURL(fichier), t = document.createElement("canvas");
    try {
      const i = new Image(); i.src = url; await i.decode();
      const grand = Math.max(i.naturalWidth, i.naturalHeight);
      for (const [cote, qualite] of [[1200, .74], [1080, .64], [960, .56], [840, .48], [640, .42], [480, .35]]) {
        const z = Math.min(1, cote / grand); t.width = Math.max(1, Math.round(i.naturalWidth * z)); t.height = Math.max(1, Math.round(i.naturalHeight * z));
        const c = t.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, t.width, t.height); c.drawImage(i, 0, 0, t.width, t.height);
        const b = await new Promise(ok => t.toBlob(ok, "image/jpeg", qualite));
        if (b && b.size <= POIDS) return { blob: b, texte: coder(new Uint8Array(await b.arrayBuffer())) };
      }
      throw new Error();
    } catch { throw new Error("Cette photo ne s'ouvre pas. Essaie encore."); }
    finally { URL.revokeObjectURL(url); t.width = t.height = 0; }
  }
  const couper = t => { const l = []; for (let i = 0; i < t.length; i += MORCEAU) l.push(t.slice(i, i + MORCEAU)); return l; };
  return { coder, decoder, reduire, couper, MORCEAUX: 5, MORCEAU };
})();
