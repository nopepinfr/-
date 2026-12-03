/* Prototype navigable Nopépin — routeur par ancre + interactions en JavaScript natif.
   Ce fichier est aussi scanné par Tailwind pour générer les classes utilisées ici. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const METIERS = [
  { id: "plomberie", nom: "Plomberie", besoins: ["Fuite d'eau", "Canalisation bouchée", "Installation", "Remplacement d'équipement", "Recherche de fuite", "Autre"] },
  { id: "assainissement", nom: "Assainissement", besoins: ["WC bouchés", "Canalisation bouchée", "Mauvaises odeurs", "Curage", "Inspection caméra", "Pompage", "Autre"] },
  { id: "electricite", nom: "Électricité", besoins: ["Panne de courant", "Disjoncteur qui saute", "Installation / ajout de prises", "Tableau électrique", "Mise en conformité", "Odeur de brûlé / étincelles", "Autre"], dangers: ["Odeur de brûlé / étincelles"] },
  { id: "chauffage", nom: "Chauffage", besoins: ["Panne de chauffage", "Panne d'eau chaude", "Entretien de chaudière", "Installation", "Odeur de gaz", "Autre"], dangers: ["Odeur de gaz"] },
  { id: "serrurerie", nom: "Serrurerie", besoins: ["Porte claquée", "Clés perdues", "Changement de serrure", "Porte blindée", "Après effraction", "Autre"] },
  { id: "peinture", nom: "Peinture", besoins: ["Peinture intérieure", "Peinture extérieure / façade", "Papier peint", "Rafraîchissement avant location ou vente", "Autre"] },
  { id: "couverture", nom: "Couverture", besoins: ["Fuite de toiture", "Tuiles déplacées", "Gouttières", "Nettoyage / démoussage", "Réfection", "Autre"] },
  { id: "maconnerie", nom: "Maçonnerie", besoins: ["Fissures", "Création d'ouverture", "Mur / muret", "Dalle / terrasse", "Autre"] },
  { id: "climatisation", nom: "Climatisation", besoins: ["Installation", "Entretien", "Panne", "Pompe à chaleur", "Autre"] },
  { id: "renovation", nom: "Rénovation", besoins: ["Salle de bain", "Cuisine", "Rénovation complète", "Sols", "Isolation", "Autre"] },
  { id: "menuiserie", nom: "Menuiserie", besoins: ["Fenêtres", "Portes", "Volets", "Placards / agencement", "Autre"] },
  { id: "autre", nom: "Autres travaux", besoins: ["Autre"] },
];
const TUNNEL_IDS = ["plomberie", "assainissement", "electricite", "chauffage", "serrurerie", "peinture", "renovation", "autre"];
const URGENCES = [["asap", "Dès que possible"], ["aujourdhui", "Aujourd'hui"], ["jours", "Dans les prochains jours"], ["semaines", "Dans les prochaines semaines"], ["projet", "Je prépare un projet"]];
const LOGEMENTS = ["Maison", "Appartement", "Local professionnel", "Immeuble / copropriété", "Autre"];
const getM = (id) => METIERS.find((m) => m.id === id);
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/* ---------------- Routeur ---------------- */
const routes = $$("[data-route]");
let prefill = null;
function aller() {
  const [r, ancre] = (location.hash.slice(1) || "accueil").split("__");
  const cible = routes.find((s) => s.dataset.route === r) ? r : "accueil";
  routes.forEach((s) => (s.hidden = s.dataset.route !== cible));
  $$("header nav a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + cible));
  fermerMenu();
  majBarre(cible);
  if (cible === "trouver-un-artisan") demarrerTunnel();
  const sec = routes.find((s) => s.dataset.route === cible);
  const el = ancre && sec.querySelector("#" + CSS.escape(ancre));
  if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 30);
  else window.scrollTo(0, 0);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-metier]");
  if (a) prefill = { metier: a.dataset.metier };
});
window.addEventListener("hashchange", aller);

/* ---------------- Menu mobile ---------------- */
const btnMenu = $('header button[aria-controls="menu-mobile"]');
const menu = document.createElement("div");
menu.id = "menu-mobile";
menu.hidden = true;
menu.className = "fixed inset-x-0 bottom-0 top-16 z-50 flex flex-col overflow-y-auto bg-bleu px-5 pb-8 pt-4 lg:hidden";
menu.innerHTML = `<nav aria-label="Navigation mobile" class="flex-1"><ul class="divide-y divide-creme/15">${[
  ["trouver-un-artisan", "Trouver un artisan"], ["comment-ca-marche", "Comment ça marche"], ["nos-metiers", "Nos métiers"], ["rejoindre-le-reseau", "Vous êtes artisan ?"], ["a-propos", "À propos"], ["faq", "Questions fréquentes"], ["contact", "Contact"],
].map(([h, l]) => `<li><a href="#${h}" class="titre-l flex items-center justify-between py-4 text-2xl">${l}<span class="text-citron" aria-hidden="true">→</span></a></li>`).join("")}</ul></nav>
<div class="mt-6 grid gap-3"><a href="#trouver-un-artisan" class="group inline-flex items-center justify-center gap-2 rounded-full font-bold min-h-14 px-7 text-base sm:text-lg bg-citron text-encre w-full">Trouver un artisan</a><a href="#rejoindre-le-reseau" class="group inline-flex items-center justify-center gap-2 rounded-full font-bold min-h-14 px-7 text-base border-2 border-creme/70 text-creme w-full">Rejoindre le réseau</a></div>`;
$("header").appendChild(menu);
function fermerMenu() { menu.hidden = true; if (typeof wa !== "undefined") wa.hidden = false; btnMenu?.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; }
btnMenu?.addEventListener("click", () => {
  const ouvrir = menu.hidden;
  menu.style.top = $("header").getBoundingClientRect().bottom + "px";
  menu.hidden = !ouvrir;
  wa.hidden = ouvrir;
  btnMenu.setAttribute("aria-expanded", String(ouvrir));
  document.body.style.overflow = ouvrir ? "hidden" : "";
});

/* ---------------- Barre d'action mobile ---------------- */
const barre = document.createElement("div");
barre.className = "fixed inset-x-0 bottom-0 z-30 border-t border-encre/10 bg-creme/95 p-3 backdrop-blur lg:hidden";
document.body.appendChild(barre);
function majBarre(r) {
  if (r === "trouver-un-artisan") { barre.hidden = true; return; }
  barre.hidden = false;
  const artisan = r === "rejoindre-le-reseau";
  const href = artisan ? "#rejoindre-le-reseau__candidature" : "#trouver-un-artisan";
  const label = artisan ? "Rejoindre le réseau" : r === "comment-ca-marche" || r === "nos-metiers" ? "Décrire mon pépin" : "Trouver un artisan";
  barre.innerHTML = `<a href="${href}" class="group inline-flex items-center justify-center gap-2 rounded-full font-bold min-h-14 px-7 text-base w-full ${artisan ? "bg-citron text-encre" : "bg-bleu text-creme"}">${label} →</a>`;
}

/* ---------------- WhatsApp flottant ---------------- */
const wa = document.createElement("div");
wa.className = "fixed bottom-24 right-4 z-40 flex flex-col items-end gap-3 lg:bottom-6 lg:right-6";
wa.innerHTML = `<div id="wa-bulle" hidden role="status" class="relative max-w-[16rem] animate-apparition rounded-2xl rounded-br-md bg-white p-4 pr-9 text-[15px] leading-snug text-encre shadow-[0_12px_40px_-12px_rgba(20,22,31,.35)] ring-2 ring-bleu/10"><button type="button" id="wa-fermer" aria-label="Fermer" class="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full text-encre-doux hover:bg-encre/5">✕</button><p class="font-bold text-bleu" id="wa-titre">Un pépin ?</p><p class="mt-0.5" id="wa-texte">Écrivez-nous sur WhatsApp, une vraie personne vous répond 7j/7, 24h/24.</p></div>
<button type="button" id="wa-btn" aria-label="Écrire à Nopépin sur WhatsApp" class="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(20,22,31,.45)] transition-transform hover:scale-105 active:scale-95 lg:h-16 lg:w-16"><span class="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-25 motion-reduce:hidden" style="animation-iteration-count:4" aria-hidden="true"></span><svg viewBox="0 0 24 24" class="relative h-7 w-7 lg:h-8 lg:w-8" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.3 21.8l4.9-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.1 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.5-.3Z"/></svg><span class="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full bg-citron ring-2 ring-white" aria-hidden="true"></span></button>`;
document.body.appendChild(wa);
const bulle = $("#wa-bulle");
setTimeout(() => (bulle.hidden = false), 5000);
$("#wa-fermer").onclick = () => (bulle.hidden = true);
$("#wa-btn").onclick = () => {
  bulle.hidden = false;
  $("#wa-titre").textContent = "Bientôt disponible";
  $("#wa-texte").textContent = "Prototype : le numéro WhatsApp sera ajouté au lancement. Le bouton ouvrira alors directement la conversation.";
};

/* ---------------- Module de recherche (accueil) ---------------- */
const INDEX = METIERS.flatMap((m) => [{ m: m.id, l: m.nom }, ...m.besoins.filter((b) => b !== "Autre").map((b) => ({ m: m.id, b, l: b }))]);
$$('form[role="search"]').forEach((f) => {
  const champ = f.querySelector('input[role="combobox"]');
  const lieu = f.querySelectorAll("input")[1];
  const liste = document.createElement("ul");
  liste.className = "absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-80 overflow-auto rounded-2xl border-2 border-encre/10 bg-white p-1.5 shadow-xl";
  liste.hidden = true;
  liste.setAttribute("role", "listbox");
  champ.parentElement.appendChild(liste);
  const afficher = () => {
    const q = norm(champ.value);
    const res = (q ? INDEX.filter((s) => norm(s.l).includes(q)) : INDEX.filter((s) => !s.b)).slice(0, 8);
    liste.innerHTML = res.map((s) => `<li role="option" data-m="${s.m}" data-b="${esc(s.b || "")}" data-l="${esc(s.l)}" class="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-creme"><span class="font-semibold">${esc(s.l)}</span>${s.b ? `<span class="ml-auto text-xs text-encre-doux">${esc(getM(s.m).nom)}</span>` : ""}</li>`).join("");
    liste.hidden = !res.length;
  };
  champ.addEventListener("focus", afficher);
  champ.addEventListener("input", () => { delete champ.dataset.m; afficher(); });
  champ.addEventListener("blur", () => setTimeout(() => (liste.hidden = true), 150));
  liste.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li"); if (!li) return;
    e.preventDefault();
    champ.value = li.dataset.l; champ.dataset.m = li.dataset.m; champ.dataset.b = li.dataset.b; liste.hidden = true;
  });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    let m = champ.dataset.m, b = champ.dataset.b;
    if (!m && champ.value) { const s = INDEX.find((x) => norm(x.l).includes(norm(champ.value))); m = s?.m || "autre"; b = s?.b; }
    if (!m) { champ.focus(); champ.setAttribute("aria-invalid", "true"); return; }
    const l = lieu.value.trim();
    prefill = { metier: m, besoin: b || "", codePostal: /^\d{5}$/.test(l) ? l : "", ville: /^\d{5}$/.test(l) ? "" : l, precision: !champ.dataset.m && !b ? champ.value : "" };
    location.hash = "trouver-un-artisan";
  });
});

/* ---------------- Tunnel particulier ---------------- */
const ETAPES = [["metier", "Quel est votre pépin ?", "Métier"], ["besoin", "Quel est votre besoin ?", "Besoin"], ["urgence", "Quand avez-vous besoin d'un professionnel ?", "Délai"], ["lieu", "Où se situe votre pépin ?", "Lieu"], ["details", "Pouvez-vous nous en dire plus ?", "Détails"], ["contact", "Comment peut-on vous contacter ?", "Contact"], ["recap", "On vérifie ensemble ?", "Récapitulatif"]];
const VIDE = { metier: "", besoin: "", precision: "", urgence: "", codePostal: "", ville: "", adresse: "", description: "", logement: "", complement: "", prenom: "", nom: "", telephone: "", email: "", contactPrefere: "telephone", ok: false, prospection: false };
let d = { ...VIDE }, etape = 0, retourRecap = false, erreurs = {}, photos = [];
const tunnel = $("#tunnel");

function demarrerTunnel() {
  if (prefill) {
    d = { ...VIDE, ...Object.fromEntries(Object.entries(prefill).filter(([, v]) => v)) };
    etape = d.besoin ? 2 : d.metier ? 1 : 0;
    prefill = null; retourRecap = false; erreurs = {}; photos = [];
  }
  rendre();
}

const carte = (name, v, label, checked, compacte = true) => `<label class="group relative flex cursor-pointer items-center gap-3 rounded-2xl border-2 transition-[border-color,background-color,transform] duration-150 active:scale-[0.99] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-bleu/30 ${compacte ? "min-h-14 px-4 py-3" : "min-h-[5.5rem] flex-col justify-center px-3 py-4 text-center sm:min-h-28"} ${checked ? "border-bleu bg-bleu text-creme" : "border-encre/10 bg-white hover:border-bleu/50"}"><input type="radio" class="sr-only" name="${name}" value="${esc(v)}" ${checked ? "checked" : ""}>${compacte ? "" : `<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${checked ? "bg-citron text-bleu" : "bg-bleu/10 text-bleu"}">${PICTO[v] || "•"}</span>`}<span class="font-bold leading-tight text-[15px] sm:text-base">${esc(label)}</span>${checked && compacte ? '<span class="ml-auto text-citron font-black" aria-hidden="true">✓</span>' : ""}</label>`;
const PICTO = window.NP_ICONES || {};
const champ = (id, label, input, { aide = "", facultatif = false } = {}) => `<div><label for="${id}" class="mb-2 flex items-baseline justify-between gap-3 text-[15px] font-bold text-encre"><span>${label}</span>${facultatif ? '<span class="text-xs font-semibold text-encre-doux">Facultatif</span>' : ""}</label>${input}${erreurs[id] ? `<p role="alert" class="mt-1.5 text-sm font-semibold text-red-700">${erreurs[id]}</p>` : aide ? `<p class="mt-1.5 text-sm text-encre-doux">${aide}</p>` : ""}</div>`;
const saisie = (id, attrs = "", ph = "") => `<input id="${id}" name="${id}" class="champ" value="${esc(d[id])}" placeholder="${esc(ph)}" ${attrs} ${erreurs[id] ? 'aria-invalid="true"' : ""}>`;
const zone = (id, rows, ph = "") => `<textarea id="${id}" name="${id}" rows="${rows}" class="champ min-h-32 resize-y" placeholder="${esc(ph)}" ${erreurs[id] ? 'aria-invalid="true"' : ""}>${esc(d[id])}</textarea>`;
const securite = (b) => /gaz/i.test(b)
  ? `<div role="alert" class="flex gap-3 rounded-2xl border-2 border-red-600 bg-red-50 p-4 text-[15px] leading-relaxed text-red-900"><div><p class="font-bold">Votre sécurité d'abord.</p><p class="mt-1">En cas d'odeur de gaz : n'actionnez aucun interrupteur ni appareil électrique, ne faites pas de flamme, aérez, coupez le robinet de gaz si possible et quittez les lieux. Appelez ensuite Urgence Sécurité Gaz au <strong>0 800 47 33 33</strong> ou les secours au <strong>112</strong>.</p><p class="mt-2">Une fois en sécurité, vous pouvez continuer votre demande.</p></div></div>`
  : `<div role="alert" class="flex gap-3 rounded-2xl border-2 border-red-600 bg-red-50 p-4 text-[15px] leading-relaxed text-red-900"><div><p class="font-bold">Votre sécurité d'abord.</p><p class="mt-1">Ne touchez pas l'installation. Si vous pouvez le faire sans risque, coupez le courant au disjoncteur général. En cas de fumée ou de départ de feu, appelez les pompiers au <strong>18</strong> ou le <strong>112</strong>.</p><p class="mt-2">Une fois en sécurité, vous pouvez continuer votre demande.</p></div></div>`;

function corps() {
  const m = getM(d.metier);
  const danger = m?.dangers?.includes(d.besoin);
  switch (ETAPES[etape][0]) {
    case "metier":
      return `<fieldset><legend class="sr-only">Choisissez le métier</legend><div class="grid grid-cols-2 gap-3 sm:grid-cols-4">${TUNNEL_IDS.map((id) => carte("metier", id, id === "autre" ? "Autre" : getM(id).nom, d.metier === id, false)).join("")}</div><p class="mt-4 text-sm text-encre-doux">Votre métier n'est pas dans la liste ? Choisissez « Autre » ou <a href="#nos-metiers" class="lien">voyez tous nos métiers</a>.</p>${erreurs.metier ? `<p role="alert" class="mt-3 text-sm font-semibold text-red-700">${erreurs.metier}</p>` : ""}</fieldset>`;
    case "besoin":
      return `<div class="space-y-6"><fieldset><legend class="mb-3 text-[15px] font-bold">${esc(m?.nom || "Votre besoin")}</legend><div class="grid gap-2.5 sm:grid-cols-2">${(m?.besoins || ["Autre"]).map((b) => carte("besoin", b, b, d.besoin === b)).join("")}</div>${erreurs.besoin ? `<p role="alert" class="mt-3 text-sm font-semibold text-red-700">${erreurs.besoin}</p>` : ""}</fieldset>${danger ? securite(d.besoin) : ""}${champ("precision", "En quelques mots", zone("precision", 3), { facultatif: true, aide: "Par exemple : « fuite sous l'évier de la cuisine »." })}</div>`;
    case "urgence":
      return `<fieldset class="space-y-6"><legend class="sr-only">Délai souhaité</legend>${danger ? securite(d.besoin) : ""}<div class="grid gap-2.5">${URGENCES.map(([v, l]) => carte("urgence", v, l, d.urgence === v)).join("")}</div>${erreurs.urgence ? `<p role="alert" class="text-sm font-semibold text-red-700">${erreurs.urgence}</p>` : ""}<p class="text-sm text-encre-doux">⚠ Nous faisons au mieux selon les disponibilités du réseau. En cas de danger immédiat, appelez le 112.</p></fieldset>`;
    case "lieu":
      return `<div class="space-y-5"><div class="grid gap-5 sm:grid-cols-[10rem_1fr]">${champ("codePostal", "Code postal", saisie("codePostal", 'inputmode="numeric" maxlength="5" autocomplete="postal-code"', "75011"))}${champ("ville", "Ville", saisie("ville", 'autocomplete="address-level2"', "Paris"))}</div><details class="rounded-2xl border-2 border-encre/10 bg-white px-4 py-3" ${d.adresse ? "open" : ""}><summary class="cursor-pointer text-[15px] font-bold text-bleu">Ajouter l'adresse précise (facultatif)</summary><div class="mt-3">${champ("adresse", "Adresse", saisie("adresse", 'autocomplete="street-address"', "12 rue des Lilas"), { aide: "Utile pour un dépannage. Elle ne sera transmise qu'au professionnel sélectionné." })}</div></details></div>`;
    case "details":
      return `<div class="space-y-6">${champ("description", "Décrivez votre problème", zone("description", 5, d.precision || "Expliquez-nous votre pépin…"), { aide: "Plus c'est précis, plus le professionnel pourra vous répondre vite." })}<fieldset><legend class="mb-2 flex w-full justify-between text-[15px] font-bold">Type de logement ou de bâtiment <span class="text-xs font-semibold text-encre-doux">Facultatif</span></legend><div class="flex flex-wrap gap-2">${LOGEMENTS.map((l) => `<button type="button" data-logement="${esc(l)}" aria-pressed="${d.logement === l}" class="min-h-11 rounded-full border-2 px-4 text-[15px] font-semibold transition-colors ${d.logement === l ? "border-bleu bg-bleu text-creme" : "border-encre/15 bg-white hover:border-bleu/50"}">${l}</button>`).join("")}</div></fieldset>${champ("complement", "Informations complémentaires", zone("complement", 3), { facultatif: true, aide: "Étage, code d'accès, créneaux de disponibilité…" })}<div><p class="mb-2 flex justify-between text-[15px] font-bold">Photos <span class="text-xs font-semibold text-encre-doux">Facultatif — 5 max.</span></p><label class="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-bleu/40 bg-white px-4 py-5 text-center transition-colors hover:bg-bleu/5"><span class="font-bold text-bleu">📷 Ajouter des photos</span><span class="text-sm text-encre-doux">Depuis votre téléphone ou votre ordinateur</span><input type="file" id="photos" accept="image/*" multiple class="sr-only"></label>${photos.length ? `<ul class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">${photos.map((p, i) => `<li class="relative aspect-square overflow-hidden rounded-xl bg-encre/5"><img src="${p.url}" alt="" class="h-full w-full object-cover"><button type="button" data-retirer="${i}" aria-label="Retirer la photo" class="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-encre/75 text-creme">✕</button></li>`).join("")}</ul>` : ""}</div></div>`;
    case "contact":
      return `<div class="space-y-5"><div class="grid gap-5 sm:grid-cols-2">${champ("prenom", "Prénom", saisie("prenom", 'autocomplete="given-name"'))}${champ("nom", "Nom", saisie("nom", 'autocomplete="family-name"'))}</div>${champ("telephone", "Téléphone", saisie("telephone", 'type="tel" inputmode="tel" autocomplete="tel"', "06 12 34 56 78"))}${champ("email", "Email", saisie("email", 'type="email" inputmode="email" autocomplete="email"', "vous@exemple.fr"))}<fieldset><legend class="mb-2 text-[15px] font-bold">Moyen de contact préféré</legend><div class="grid grid-cols-3 gap-2">${[["telephone", "Appel"], ["sms", "SMS"], ["email", "Email"]].map(([v, l]) => carte("contactPrefere", v, l, d.contactPrefere === v)).join("")}</div></fieldset><div class="rounded-2xl bg-white p-4 text-sm leading-relaxed text-encre-doux"><p><strong class="text-encre">Vos données, en clair :</strong> Nopépin utilise ces informations pour traiter votre demande et les transmet au professionnel sélectionné afin qu'il vous contacte. Elles ne sont pas vendues. <a href="#politique-de-confidentialite" class="lien">Politique de confidentialité</a></p></div><div><label class="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-encre"><input type="checkbox" id="ok" ${d.ok ? "checked" : ""} class="mt-1 h-5 w-5 shrink-0 rounded accent-bleu"><span>J'accepte que mes informations soient transmises au professionnel sélectionné pour être recontacté au sujet de ma demande.</span></label>${erreurs.ok ? `<p role="alert" class="ml-8 mt-1 text-sm font-semibold text-red-700">${erreurs.ok}</p>` : ""}</div><label class="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed"><input type="checkbox" id="prospection" ${d.prospection ? "checked" : ""} class="mt-1 h-5 w-5 shrink-0 rounded accent-bleu"><span class="text-encre-doux">Facultatif : j'accepte de recevoir des conseils et offres de Nopépin.</span></label></div>`;
    case "recap": {
      const u = URGENCES.find(([v]) => v === d.urgence)?.[1];
      const ligne = (t, i, c) => `<div class="flex items-start justify-between gap-4 rounded-2xl bg-white p-4"><div class="min-w-0"><p class="etiquette text-bleu">${t}</p><div class="mt-1 font-semibold text-encre">${c}</div></div><button type="button" data-modifier="${i}" class="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-bleu hover:bg-bleu/10">✎ Modifier</button></div>`;
      return `<div class="space-y-3">${ligne("Votre pépin", 0, esc(m?.nom))}${ligne("Votre besoin", 1, esc(d.besoin) + (d.precision ? `<span class="block text-encre-doux">${esc(d.precision)}</span>` : ""))}${ligne("Délai", 2, esc(u))}${ligne("Lieu", 3, esc(`${d.codePostal} ${d.ville}`) + (d.adresse ? `<span class="block text-encre-doux">${esc(d.adresse)}</span>` : ""))}${ligne("Détails", 4, `<span class="line-clamp-3 whitespace-pre-line">${esc(d.description)}</span>${d.logement || photos.length ? `<span class="mt-1 block text-encre-doux">${esc([d.logement, photos.length ? photos.length + " photo(s)" : ""].filter(Boolean).join(" · "))}</span>` : ""}`)}${ligne("Contact", 5, esc(`${d.prenom} ${d.nom}`) + `<span class="block text-encre-doux">${esc(d.telephone)} · ${esc(d.email)}</span>`)}<p class="pt-2 text-sm text-encre-doux">Le professionnel établira son devis, réalisera l'intervention et vous facturera directement. Vous restez libre d'accepter ou non son devis.</p></div>`;
    }
  }
}

function rendre() {
  const [, titre, court] = ETAPES[etape];
  const pct = Math.round(((etape + 1) / ETAPES.length) * 100);
  const recap = etape === ETAPES.length - 1;
  tunnel.innerHTML = `<div class="flex items-center justify-between text-sm font-semibold text-encre-doux"><span>Étape ${etape + 1} sur ${ETAPES.length}</span><span>${court}</span></div><div class="mt-2 h-2 overflow-hidden rounded-full bg-encre/10" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="h-full rounded-full bg-bleu transition-[width] duration-300 ease-out" style="width:${pct}%"></div></div>
  <div class="mt-8 animate-apparition"><h1 tabindex="-1" class="titre-xl text-[2rem] text-bleu outline-none sm:text-5xl">${titre}</h1><form novalidate class="mt-8" id="form-tunnel">${corps()}
  <div class="sticky bottom-0 -mx-5 mt-10 flex items-center gap-3 border-t border-encre/10 bg-creme/95 px-5 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">${etape > 0 ? '<button type="button" id="retour" class="group inline-flex items-center justify-center gap-2 rounded-full font-bold min-h-12 px-4 text-[15px] text-bleu hover:bg-bleu/10">← <span class="hidden sm:inline">Retour</span></button>' : ""}<button type="submit" class="group ml-auto inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-bleu font-bold text-creme hover:bg-bleu-fonce min-h-14 px-7 text-base sm:flex-none sm:text-lg">${recap ? "Trouver mon artisan →" : retourRecap ? "Valider →" : "Continuer →"}</button></div></form></div>`;
  lier();
}

function lire() {
  $$("#form-tunnel input:not([type=radio]):not([type=checkbox]):not([type=file]), #form-tunnel textarea").forEach((el) => (d[el.name] = el.value));
  const ok = $("#ok"); if (ok) d.ok = ok.checked;
  const pr = $("#prospection"); if (pr) d.prospection = pr.checked;
}
function valider() {
  lire(); erreurs = {};
  const e = ETAPES[etape][0];
  if (e === "metier" && !d.metier) erreurs.metier = "Choisissez un métier.";
  if (e === "besoin" && !d.besoin) erreurs.besoin = "Choisissez votre besoin.";
  if (e === "urgence" && !d.urgence) erreurs.urgence = "Indiquez votre délai.";
  if (e === "lieu") {
    if (!/^(?:0[1-9]|[1-8]\d|9[0-8])\d{3}$/.test(d.codePostal)) erreurs.codePostal = "Code postal invalide (5 chiffres).";
    if (d.ville.trim().length < 2) erreurs.ville = "Indiquez votre ville.";
  }
  if (e === "details" && d.description.trim().length < 10) erreurs.description = "Décrivez votre pépin en quelques mots (10 caractères minimum).";
  if (e === "contact") {
    if (!d.prenom.trim()) erreurs.prenom = "Indiquez votre prénom.";
    if (!d.nom.trim()) erreurs.nom = "Indiquez votre nom.";
    if (!/^(?:\+33|0033|0)[1-9]\d{8}$/.test(d.telephone.replace(/[\s.\-()]/g, ""))) erreurs.telephone = "Numéro de téléphone français invalide (ex. 06 12 34 56 78).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) erreurs.email = "Adresse email invalide.";
    if (!d.ok) erreurs.ok = "Votre accord est nécessaire pour transmettre votre demande à un professionnel.";
  }
  return !Object.keys(erreurs).length;
}
function avancer() {
  if (retourRecap) { retourRecap = false; etape = ETAPES.length - 1; } else etape = Math.min(etape + 1, ETAPES.length - 1);
  rendre(); window.scrollTo(0, 0); $("#tunnel h1")?.focus();
}
function lier() {
  const f = $("#form-tunnel");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (ETAPES[etape][0] === "recap") return confirmer();
    if (!valider()) { rendre(); $('#tunnel [aria-invalid="true"], #tunnel [role=alert]')?.focus?.(); return; }
    avancer();
  });
  $("#retour")?.addEventListener("click", () => { lire(); erreurs = {}; etape = Math.max(etape - 1, 0); rendre(); });
  $$('#form-tunnel input[type=radio]').forEach((r) => r.addEventListener("change", () => {
    lire();
    if (r.name === "metier" && r.value !== d.metier) d.besoin = "";
    d[r.name] = r.value; erreurs = {};
    const danger = r.name === "besoin" && getM(d.metier)?.dangers?.includes(r.value);
    if (r.name === "contactPrefere" || danger) return rendre();
    rendre(); setTimeout(() => (r.name === "metier" ? (etape++, rendre()) : avancer()), 180);
  }));
  $$("[data-logement]").forEach((b) => b.addEventListener("click", () => { lire(); d.logement = d.logement === b.dataset.logement ? "" : b.dataset.logement; rendre(); }));
  $$("[data-modifier]").forEach((b) => b.addEventListener("click", () => { retourRecap = true; erreurs = {}; etape = +b.dataset.modifier; rendre(); }));
  $("#photos")?.addEventListener("change", (e) => { lire(); for (const file of e.target.files) if (photos.length < 5 && file.type.startsWith("image/")) photos.push({ url: URL.createObjectURL(file) }); rendre(); });
  $$("[data-retirer]").forEach((b) => b.addEventListener("click", () => { lire(); photos.splice(+b.dataset.retirer, 1); rendre(); }));
}
function confirmer() {
  const m = getM(d.metier);
  tunnel.innerHTML = `<div class="animate-apparition"><div class="relative mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-bleu"><span class="block h-12 w-8 animate-pop rounded-[50%] bg-citron" aria-hidden="true"></span></div>
  <p class="etiquette text-bleu">Prototype — demande non envoyée</p>
  <h1 tabindex="-1" class="titre-xxl mt-3 text-5xl text-bleu outline-none sm:text-7xl">Un pépin de moins !</h1>
  <p class="mt-5 text-lg text-encre-doux">Voilà ce que verra votre client une fois le site branché : sa demande est reçue, notre équipe lui trouve un professionnel adapté.</p>
  <div class="mt-8 rounded-carte bg-white p-6"><p class="etiquette text-bleu">Référence de votre demande</p><p class="titre-l mt-1 font-mono text-2xl tracking-wider">NP-EXEMPLE</p><dl class="mt-5 grid gap-3 text-[15px] sm:grid-cols-2"><div><dt class="text-encre-doux">Pépin</dt><dd class="font-semibold">${esc(m?.nom)} — ${esc(d.besoin)}</dd></div><div><dt class="text-encre-doux">Délai souhaité</dt><dd class="font-semibold">${esc(URGENCES.find(([v]) => v === d.urgence)?.[1])}</dd></div><div><dt class="text-encre-doux">Lieu</dt><dd class="font-semibold">${esc(d.codePostal + " " + d.ville)}</dd></div><div><dt class="text-encre-doux">Contact</dt><dd class="font-semibold">${esc(d.telephone)}</dd></div></dl></div>
  <h2 class="titre-l mt-10 text-2xl text-encre">Et maintenant ?</h2><ol class="mt-4 space-y-3">${["Nous recherchons un professionnel adapté, selon les disponibilités du réseau.", "Vous recevez la fiche de l'artisan retenu (prénom, photo, vérifications) : vous savez qui va vous appeler.", "Il vous contacte, établit son devis, réalise l'intervention et vous facture directement."].map((t, i) => `<li class="flex gap-4"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-citron text-sm font-black text-bleu">${i + 1}</span><span class="pt-1 text-encre-doux">${t}</span></li>`).join("")}</ol>
  <div class="mt-10 flex flex-col gap-3 sm:flex-row"><button type="button" id="recommencer" class="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-bleu px-6 font-bold text-bleu hover:bg-bleu hover:text-creme">Refaire une demande</button><a href="#accueil" class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-bold text-bleu hover:bg-bleu/10">Retour à l'accueil</a></div></div>`;
  window.scrollTo(0, 0);
  $("#recommencer").onclick = () => { d = { ...VIDE }; etape = 0; photos = []; rendre(); };
}

/* ---------------- Simulateur ---------------- */
$$("#sim-clients").forEach(() => {
  const ids = ["sim-clients", "sim-panier", "sim-pub"];
  const racine = $("#sim-clients").closest(".grid");
  const dd = $$("[aria-live] dd", racine);
  const eur = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  const calc = () => {
    const [c, p, b] = ids.map((id) => Math.max(0, +$("#" + id).value || 0));
    const ca = Math.floor(c) * p, com = ca * 0.1, reste = ca - com - b;
    dd[0].textContent = eur(ca) + " HT"; dd[1].textContent = "− " + eur(com) + " HT"; dd[2].textContent = "− " + eur(b);
    dd[3].innerHTML = `${eur(reste)} <span class="text-2xl">HT</span>`;
    dd[3].classList.toggle("text-red-700", reste < 0); dd[3].classList.toggle("text-bleu", reste >= 0);
  };
  ids.forEach((id) => {
    const range = $("#" + id), num = range.parentElement.querySelector("input[type=number]");
    range.addEventListener("input", () => { num.value = range.value; calc(); });
    num.addEventListener("input", () => { range.value = num.value; calc(); });
  });
});

/* ---------------- Formulaires candidature et contact ---------------- */
$$("form[data-proto-form]").forEach((f) => {
  $$("input[type=radio]", f).forEach((r) => r.addEventListener("change", () => {
    $$(`input[name="${r.name}"]`, f).forEach((x) => {
      const l = x.closest("label"); const on = x.checked;
      l.classList.toggle("border-bleu", on); l.classList.toggle("bg-bleu", on); l.classList.toggle("text-creme", on);
      l.classList.toggle("border-encre/15", !on); l.classList.toggle("border-encre/10", !on); l.classList.toggle("bg-white", !on && l.classList.contains("rounded-2xl"));
    });
  }));
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    $$("[data-proto-err]", f).forEach((x) => x.remove());
    let premier = null;
    const erreur = (el, msg) => { el.setAttribute("aria-invalid", "true"); const p = document.createElement("p"); p.dataset.protoErr = ""; p.setAttribute("role", "alert"); p.className = "mt-1.5 text-sm font-semibold text-red-700"; p.textContent = msg; (el.closest("label")?.parentElement || el.parentElement).appendChild(p); premier ??= el; };
    $$("input.champ, select.champ, textarea.champ", f).forEach((el) => {
      el.removeAttribute("aria-invalid");
      const optionnel = el.id === "telephone" && f.dataset.protoForm === "contact";
      if (!optionnel && !el.value.trim()) erreur(el, "Ce champ est nécessaire.");
      else if (el.type === "email" && el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) erreur(el, "Adresse email invalide.");
    });
    const radios = $$("input[type=radio]", f);
    if (radios.length && !radios.some((r) => r.checked) && f.dataset.protoForm === "candidature") erreur(radios[0], "Choisissez votre objectif principal.");
    const cb = $("input[type=checkbox]", f);
    if (cb && !cb.checked) erreur(cb, "Votre accord est nécessaire.");
    if (premier) { premier.focus(); return; }
    const titre = f.dataset.protoForm === "candidature" ? "Bienvenue dans la boucle !" : "Message bien reçu !";
    const texte = f.dataset.protoForm === "candidature" ? "Voilà ce que verra l'artisan une fois le site branché : sa candidature est enregistrée, vous le rappelez pour faire connaissance, puis il dépose ses documents via un lien sécurisé." : "Voilà ce que verra votre visiteur une fois le site branché : son message arrive dans votre back-office et par email.";
    f.outerHTML = `<div class="animate-apparition rounded-[2rem] bg-white p-6 sm:p-10"><span class="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-bleu"><span class="block h-10 w-6 animate-pop rounded-[50%] bg-citron" aria-hidden="true"></span></span><p class="etiquette text-bleu">Prototype — rien n'a été envoyé</p><h3 class="titre-xl mt-3 text-3xl text-bleu sm:text-5xl">${titre}</h3><p class="mt-4 text-lg text-encre-doux">${texte}</p></div>`;
  });
});

/* ---------------- Démarrage ---------------- */
aller();
}
