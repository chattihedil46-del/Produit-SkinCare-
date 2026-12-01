const PAGES_SITE = [
  { fichier: "index.html", titre: "Accueil" },
  { fichier: "diagnostic.html", titre: "Diagnostic Peau" },
  { fichier: "produits.html", titre: "Produits & Prix" },
  { fichier: "commande.html", titre: "Commande", avecPanier: true },
  { fichier: "contact.html", titre: "Contact" }
];
const LIEN_INSTAGRAM_OFFICIEL = "https://www.instagram.com/";
const IMAGE_SECOURS_ROSE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#ffe3ec"/><circle cx="300" cy="175" r="68" fill="#fff" opacity="0.85"/><text x="300" y="184" text-anchor="middle" font-family="Arial" font-size="24" font-weight="bold" fill="#a61e69">ROSEGLOW</text><text x="300" y="285" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#6b1445">SKIN CARE PHOTO</text></svg>`);

const PRODUITS_SKINCARE = [
  { id: "serum-niacinamide", nom: "Sérum Niacinamide 10% + Zinc", categorie: "traitement", prix: 42, ancienPrix: 55, reduction: "-24%", image: "images/serum-niacinamide.jpg", description: "Régule l'excès de sébum, resserre les pores et unifie le teint." },
  { id: "creme-hydratante-ceramides", nom: "Crème Hydratante Céramides Rose", categorie: "hydratation", prix: 48, ancienPrix: 60, reduction: "-20%", image: "images/creme-ceramides.jpg", description: "Répare la barrière cutanée et offre 48h d'hydratation douce." },
  { id: "gel-nettoyant-doux", nom: "Gel Nettoyant Visage Apaisant", categorie: "nettoyage", prix: 29, ancienPrix: 36, reduction: "-19%", image: "images/gel-nettoyant.jpg", description: "Nettoie sans dessécher, calme les rougeurs et respecte le pH." },
  { id: "ecran-solaire-spf50", nom: "Écran Solaire Invisible SPF 50+", categorie: "protection", prix: 39, ancienPrix: 49, reduction: "-20%", image: "images/ecran-solaire.jpg", description: "Protection UV haute performance sans traces blanches ni fini gras." },
  { id: "serum-vitamine-c", nom: "Sérum Éclat Vitamine C & Rose", categorie: "traitement", prix: 52, ancienPrix: 68, reduction: "-24%", image: "images/serum-vitamine-c.jpg", description: "Illumine le teint terne et aide à estomper les petites marques." },
  { id: "baume-reparateur-nuit", nom: "Masque de Nuit Régénérant", categorie: "hydratation", prix: 45, ancienPrix: 58, reduction: "-22%", image: "images/masque-nuit.jpg", description: "Nourrit intensément pendant le sommeil pour une peau rebondie." }
];

const getPageActuelle = () => window.location.pathname.split("/").pop() || "index.html";
const getTitrePage = (f) => PAGES_SITE.find((p) => p.fichier === f)?.titre || f;
const getPanier = () => JSON.parse(localStorage.getItem("skincare_panier") || "[]");

function sauvegarderPanier(panier) {
  localStorage.setItem("skincare_panier", JSON.stringify(panier));
  mettreAJourCompteurPanier();
}

function naviguerVersPage(cible) {
  if (cible !== getPageActuelle()) localStorage.setItem("skincare_derniere_page", getPageActuelle());
  window.location.href = cible;
}

function retourDernierePageVisitee() {
  const derniere = localStorage.getItem("skincare_derniere_page") || "index.html";
  window.location.href = derniere === getPageActuelle() ? "index.html" : derniere;
}

function activerMenuMobile() {
  document.querySelectorAll("nav.navbar").forEach((nav) => {
    const ul = nav.querySelector("ul.nav-liens");
    if (!ul || nav.querySelector(".btn-menu-mobile")) return;
    const btn = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-secondaire btn-menu-mobile", textContent: "☰ Menu" });
    const adapterAffichage = () => {
      const estMobile = window.innerWidth <= 900;
      btn.style.display = estMobile ? "inline-flex" : "none";
      ul.style.display = estMobile ? (ul.dataset.ouvert === "1" ? "flex" : "none") : "flex";
      ul.style.flexDirection = estMobile ? "column" : "row";
    };
    btn.addEventListener("click", () => {
      ul.dataset.ouvert = ul.dataset.ouvert === "1" ? "0" : "1";
      adapterAffichage();
    });
    nav.prepend(btn);
    adapterAffichage();
    window.addEventListener("resize", adapterAffichage);
  });
}

function initialiserNavigation() {
  const page = getPageActuelle();
  const stats = JSON.parse(localStorage.getItem("skincare_stats_pages") || "{}");
  stats[page] = (stats[page] || 0) + 1;
  localStorage.setItem("skincare_stats_pages", JSON.stringify(stats));

  document.querySelectorAll("nav.navbar").forEach((nav) => {
    const ul = nav.querySelector("ul.nav-liens") || Object.assign(document.createElement("ul"), { className: "nav-liens" });
    if (!ul.parentElement) nav.appendChild(ul);
    ul.innerHTML = PAGES_SITE.map((p) => `<li><a href="${p.fichier}" class="${p.fichier === page ? "actif" : ""}">${p.titre}${p.avecPanier ? ' (<span data-compteur-panier>0</span>)' : ""}</a></li>`).join("") +
      `<li><a href="${LIEN_INSTAGRAM_OFFICIEL}" target="_blank" rel="noopener noreferrer" class="lien-insta-btn">Instagram</a></li>`;
  });
  activerMenuMobile();

  document.querySelectorAll("a[href$='.html'], [data-aller-page]").forEach((el) => {
    const cible = el.getAttribute("href") || el.getAttribute("data-aller-page");
    el.addEventListener("click", (e) => { e.preventDefault(); naviguerVersPage(cible); });
  });

  const derniere = localStorage.getItem("skincare_derniere_page");
  if (derniere && derniere !== page) {
    const titre = getTitrePage(derniere);
    document.querySelectorAll("footer .footer-contenu").forEach((f) => {
      if (f.querySelector("[data-btn-retour-page]")) return;
      const btn = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-secondaire", textContent: `Retour : ${titre}` });
      btn.dataset.btnRetourPage = "1";
      btn.addEventListener("click", retourDernierePageVisitee);
      f.appendChild(btn);
    });
    const main = document.querySelector("main.container");
    if (main && !main.querySelector("[data-barre-retour-js]")) {
      main.insertAdjacentHTML("afterbegin", `<div data-barre-retour-js="1" style="display:flex;justify-content:flex-end;margin-bottom:16px;"><button type="button" class="btn btn-secondaire" id="btn-retour-haut">← Retour à "${titre}"</button></div>`);
      document.getElementById("btn-retour-haut").addEventListener("click", retourDernierePageVisitee);
    }
  }
}

function activerSecoursImages() {
  document.querySelectorAll("img").forEach((img) => {
    const poserSecours = () => { if (!img.dataset.fallbackApplied) { img.dataset.fallbackApplied = "1"; img.src = IMAGE_SECOURS_ROSE; } };
    img.addEventListener("error", poserSecours);
    if (img.complete && img.naturalWidth === 0) poserSecours();
  });
}

function ajouterAuPanier(id) {
  const prod = PRODUITS_SKINCARE.find((p) => p.id === id);
  if (!prod) return;
  const panier = getPanier();
  const item = panier.find((x) => x.id === id);
  item ? (item.quantite += 1) : panier.push({ id: prod.id, nom: prod.nom, prix: prod.prix, quantite: 1 });
  sauvegarderPanier(panier);
  afficherNotification(`"${prod.nom}" ajouté au panier !`);
}

function supprimerDuPanier(id) {
  sauvegarderPanier(getPanier().filter((x) => x.id !== id));
  afficherRecapCommande();
}

function mettreAJourCompteurPanier() {
  const total = getPanier().reduce((s, x) => s + x.quantite, 0);
  document.querySelectorAll("[data-compteur-panier]").forEach((el) => (el.textContent = total));
}

function afficherNotification(msg) {
  const toast = document.querySelector(".toast-notification") || Object.assign(document.createElement("div"), { className: "toast-notification" });
  if (!toast.parentElement) document.body.appendChild(toast);
  toast.textContent = msg;
  toast.classList.add("afficher");
  setTimeout(() => toast.classList.remove("afficher"), 2800);
}

function demarrerChronoPromo() {
  const el = document.getElementById("chrono-promo");
  if (!el) return;
  let sec = 2 * 3600 + 45 * 60 + 30;
  setInterval(() => {
    if (--sec <= 0) sec = 3 * 3600;
    const fmt = (n) => String(Math.floor(n)).padStart(2, "0");
    el.textContent = `${fmt(sec / 3600)}h : ${fmt((sec % 3600) / 60)}m : ${fmt(sec % 60)}s`;
  }, 1000);
}

function initialiserPageProduits() {
  const grille = document.getElementById("grille-produits");
  if (!grille) return;
  const rendre = (filtre = "tous") => {
    const liste = filtre === "tous" ? PRODUITS_SKINCARE : PRODUITS_SKINCARE.filter((p) => p.categorie === filtre);
    grille.innerHTML = liste.map((p) => `
      <article class="carte">
        <img src="${p.image}" alt="${p.nom}" class="photo-carte" />
        <span class="etiquette-reduction">Réduction ${p.reduction}</span>
        <h3>${p.nom}</h3>
        <p style="color:var(--texte-secondaire);font-size:0.95rem;">${p.description}</p>
        <div class="prix-ligne"><span class="prix-actuel">${p.prix.toFixed(2)} DT</span><span class="prix-ancien">${p.ancienPrix.toFixed(2)} DT</span></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:auto;">
          <button type="button" class="btn btn-primaire" onclick="ajouterAuPanier('${p.id}')">Ajouter au panier</button>
          <button type="button" class="btn btn-secondaire" onclick="naviguerVersPage('commande.html')">Commander</button>
        </div>
      </article>`).join("");
    activerSecoursImages();
  };
  document.querySelectorAll(".filtre-btn").forEach((btn) => btn.addEventListener("click", () => {
    document.querySelectorAll(".filtre-btn").forEach((b) => b.classList.remove("actif"));
    btn.classList.add("actif");
    rendre(btn.dataset.filtre);
  }));
  rendre("tous");
}

function initialiserDiagnostic() {
  const form = document.getElementById("form-diagnostic");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const typePeau = document.getElementById("type-peau").value;
    const probleme = document.getElementById("probleme-peau").value;
    const sensibilite = document.getElementById("sensibilite-peau").value;
    let titre, routine, idProd, code;
    if (typePeau === "grasse" || probleme === "imperfections") {
      [titre, routine, idProd, code] = ["Peau à tendance grasse / imperfections", "Matin : Gel Nettoyant Doux + Sérum Niacinamide 10% + SPF 50+. Soir : Nettoyage doux + Sérum purifiant.", "serum-niacinamide", "PURE20"];
    } else if (typePeau === "seche" || probleme === "secheresse") {
      [titre, routine, idProd, code] = ["Peau sèche / déshydratée", "Matin : Nettoyant apaisant + Crème Céramides Rose + SPF 50+. Soir : Masque de Nuit Régénérant.", "creme-hydratante-ceramides", "HYDRA20"];
    } else {
      [titre, routine, idProd, code] = ["Peau mixte / éclat & protection", "Matin : Sérum Éclat Vitamine C + Écran Solaire SPF 50+. Soir : Hydratation équilibrante.", "serum-vitamine-c", "ROSE15"];
    }
    const p = PRODUITS_SKINCARE.find((x) => x.id === idProd);
    const box = document.getElementById("resultat-diagnostic");
    box.innerHTML = `<h3>Résultat de votre diagnostic : ${titre}</h3><p style="margin:10px 0;"><strong>Niveau de sensibilité :</strong> ${sensibilite}</p><p style="margin-bottom:14px;"><strong>Routine conseillée :</strong> ${routine}</p>
      <div class="carte" style="margin-bottom:16px;"><img src="${p.image}" alt="${p.nom}" class="photo-carte" /><span class="etiquette-reduction">Offre Spéciale Diagnostic : ${code} (-15% supp.)</span><h4>Produit phare recommandé : ${p.nom}</h4><p>${p.description}</p>
      <div class="prix-ligne"><span class="prix-actuel">${p.prix.toFixed(2)} DT</span><span class="prix-ancien">${p.ancienPrix.toFixed(2)} DT</span></div><button type="button" class="btn btn-primaire" onclick="ajouterAuPanier('${p.id}')">Ajouter ce produit au panier</button></div>
      <button type="button" class="btn btn-secondaire" onclick="naviguerVersPage('commande.html')">Aller vers la page de commande</button>`;
    activerSecoursImages();
    box.classList.add("visible");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

function afficherRecapCommande() {
  const listeEl = document.getElementById("liste-recap-panier");
  const totalEl = document.getElementById("total-commande");
  if (!listeEl || !totalEl) return;
  const select = document.getElementById("ajout-rapide-produit");
  if (select && !select.options.length) PRODUITS_SKINCARE.forEach((p) => select.add(new Option(`${p.nom} — ${p.prix.toFixed(2)} DT`, p.id)));
  const panier = getPanier();
  if (!panier.length) {
    listeEl.innerHTML = `<li>Votre panier est vide. <a href="produits.html" style="color:var(--rose-vif);font-weight:800;">Voir les produits</a></li>`;
    totalEl.textContent = "0.00 DT";
    return;
  }
  const sousTotal = panier.reduce((s, item) => s + item.prix * item.quantite, 0);
  listeEl.innerHTML = panier.map((item) => `<li><span><strong>${item.nom}</strong> × ${item.quantite}</span><span><strong>${(item.prix * item.quantite).toFixed(2)} DT</strong> <button type="button" onclick="supprimerDuPanier('${item.id}')" style="margin-left:10px;background:#ffe3ec;color:#a61e69;border:none;padding:4px 8px;border-radius:6px;font-weight:800;cursor:pointer;">X</button></span></li>`).join("");
  const code = (document.getElementById("code-promo-commande")?.value || "").trim().toUpperCase();
  const remise = ["GLOW15", "ROSE15", "HYDRA20", "PURE20"].includes(code) ? sousTotal * 0.15 : 0;
  totalEl.textContent = `${Math.max(0, sousTotal - remise).toFixed(2)} DT${remise ? ` (Remise -${remise.toFixed(2)} DT appliquée)` : ""}`;
}

function initialiserCommande() {
  const form = document.getElementById("form-commande");
  if (!form) return;
  document.getElementById("btn-ajout-rapide")?.addEventListener("click", () => { ajouterAuPanier(document.getElementById("ajout-rapide-produit").value); afficherRecapCommande(); });
  document.getElementById("code-promo-commande")?.addEventListener("input", afficherRecapCommande);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!getPanier().length) return afficherNotification("Ajoutez au moins un produit avant de commander !");
    const box = document.getElementById("confirmation-commande");
    box.innerHTML = `<h3>Commande confirmée avec succès !</h3><p style="margin-top:8px;">Merci <strong>${document.getElementById("nom-client").value.trim()}</strong>, votre commande (${document.getElementById("total-commande").textContent}) sera livrée à <strong>${document.getElementById("ville-client").value.trim()}</strong> (${document.getElementById("adresse-client").value.trim()}).</p><p style="margin-top:6px;">Nous vous contacterons au <strong>${document.getElementById("tel-client").value.trim()}</strong>.</p>`;
    box.classList.add("visible");
    localStorage.removeItem("skincare_panier");
    mettreAJourCompteurPanier();
    form.reset();
    afficherRecapCommande();
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  afficherRecapCommande();
}

document.addEventListener("DOMContentLoaded", () => {
  initialiserNavigation(); activerSecoursImages(); mettreAJourCompteurPanier();
  demarrerChronoPromo(); initialiserPageProduits(); initialiserDiagnostic(); initialiserCommande();
});