// Fabrique les noms des rôles pour l'écran TV : les vieilles TV ne lisent pas roles.js. Les images des cartes viennent de source/objets-3d/personnages.py.
// À relancer après un changement dans roles.js : node loup-garou/cartes/generer.js
const fs = require("fs"), path = require("path"), { ROLES } = require("../roles.js");
fs.writeFileSync(path.join(__dirname, "roles.js"), "// Fait par generer.js : nom et camp de chaque rôle, pour la TV.\nvar ROLES_TV = " + JSON.stringify(Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [k, { nom: r.nom, camp: r.camp }]))) + ";\n");
