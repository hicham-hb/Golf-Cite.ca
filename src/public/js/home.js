import HomeVM from "./viewmodels/HomeVM.js";
import { bindList, bindText } from "./core/binder.js";

const vm = HomeVM();

/* couleurs automatiques */
const COLORS = ["bg-fairway", "bg-forest", "bg-pine", "bg-olive", "bg-lake", "bg-sand"];

/* messages succès */
const okMessages = {
  tournoi_created: { text: "Tournoi créé avec succès", type: "success" },
  tournoi_updated: { text: "Tournoi modifié avec succès", type: "success" },
  tournoi_deleted: { text: "Tournoi supprimé avec succès", type: "danger" },
  tournoi_opened: { text: "Inscriptions ouvertes", type: "success" },
  tournoi_closed: { text: "Inscriptions fermées", type: "danger" },

  admin_created: { text: "Administrateur ajouté avec succès", type: "success" },
  user_deleted: { text: "Utilisateur supprimé", type: "danger" },

  reserved_team_created: { text: "Équipe réservée créée avec succès", type: "success" },
  empty_team_deleted: { text: "Équipe vide supprimée avec succès", type: "danger" },
  team_member_removed: { text: "Joueur retiré de l’équipe", type: "danger" },
  team_member_moved: { text: "Joueur déplacé avec succès", type: "success" }
};

/* éléments du DOM */
const okBox = document.querySelector("#okBox");
const errorBox = document.querySelector("#errorBox");

const tournoiOkBox = document.querySelector("#tournoiOkBox");
const tournoiErrorBox = document.querySelector("#tournoiErrorBox");

const adminOkBox = document.querySelector("#adminOkBox");
const adminErrorBox = document.querySelector("#adminErrorBox");

const equipeCreateOkBox = document.querySelector("#equipeCreateOkBox");
const equipeCreateErrorBox = document.querySelector("#equipeCreateErrorBox");

const equipeOkBox = document.querySelector("#equipeOkBox");
const equipeErrorBox = document.querySelector("#equipeErrorBox");

const tournoiFormTitle = document.querySelector("#tournoiFormTitle");
const tournoiForm = document.querySelector("#tournoiForm");
const tournoiId = document.querySelector("#tournoiId");
const nomTournoi = document.querySelector("#nomTournoi");
const dateTournoi = document.querySelector("#dateTournoi");
const maxEquipesEmployes = document.querySelector("#maxEquipesEmployes");
const btnSubmitTournoi = document.querySelector("#btnSubmitTournoi");
const btnCancelEdit = document.querySelector("#btnCancelEdit");

/* paramètres URL */
const params = new URLSearchParams(window.location.search);

const okTournoi = params.get("okTournoi");
const errorTournoi = params.get("errorTournoi");

const okAdmin = params.get("okAdmin");
const errorAdmin = params.get("errorAdmin");

const okEquipe = params.get("okEquipe");
const errorCreateEquipe = params.get("errorCreateEquipe");
const errorMoveEquipe = params.get("errorMoveEquipe");
const errorDeleteEquipe = params.get("errorDeleteEquipe");

const equipe = params.get("equipe");

/* retourne une couleur selon l’id */
function colorFromId(id) {
  const n = Number(id) || 0;
  return COLORS[Math.abs(n) % COLORS.length];
}

/* protège le texte HTML */
function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* affiche une boîte de confirmation */
function confirmCustom(message) {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.background = "rgba(0,0,0,.45)";
    overlay.style.display = "flex";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.zIndex = "9999";
    overlay.style.padding = "20px";

    const box = document.createElement("div");
    box.style.width = "min(520px, 95vw)";
    box.style.background = "#fff";
    box.style.borderRadius = "14px";
    box.style.boxShadow = "0 18px 50px rgba(0,0,0,.25)";
    box.style.padding = "18px";

    box.innerHTML = `
      <div style="font-weight:700; font-size:18px; margin-bottom:10px;">Confirmation</div>
      <div style="font-size:14px; color:#222; margin-bottom:16px;">${escapeHtml(message)}</div>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button
          type="button"
          data-cancel
          style="padding:10px 14px; border-radius:10px; border:1px solid #ddd; background:#fff; color:#111; font-weight:600;"
        >
          Annuler
        </button>
        <button
          type="button"
          data-ok
          style="padding:10px 14px; border-radius:10px; border:0; background:#111; color:#fff; font-weight:700;"
        >
          OK
        </button>
      </div>
    `;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const cleanup = (val) => {
      overlay.remove();
      resolve(val);
    };

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) cleanup(false);
    });

    box.querySelector("[data-cancel]").addEventListener("click", () => cleanup(false));
    box.querySelector("[data-ok]").addEventListener("click", () => cleanup(true));

    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") cleanup(false);
      },
      { once: true }
    );
  });
}

/* affiche un message */
function show(el, msg, type = "success") {
  if (!el) return;
  el.textContent = msg;
  el.style.display = "block";
  el.style.color = type === "danger" ? "red" : "green";
}

/* cache un message */
function hide(el) {
  if (!el) return;
  el.textContent = "";
  el.style.display = "none";
}

/* retire un paramètre de l’URL */
function clearUrlParam(paramName) {
  params.delete(paramName);

  const hash = window.location.hash || "";
  const newUrl =
    window.location.pathname +
    (params.toString() ? `?${params.toString()}` : "") +
    hash;

  window.history.replaceState({}, "", newUrl);
}

/* cache un message après délai */
function autoHide(el) {
  if (!el) return;
  if (!el.textContent.trim()) return;

  setTimeout(() => {
    el.style.display = "none";
    el.textContent = "";
  }, 6000);
}

/* mode création du formulaire */
function setModeCreate() {
  if (!tournoiForm) return;

  tournoiFormTitle.textContent = "Créer un tournoi";
  tournoiForm.action = "/admin/tournois";
  btnSubmitTournoi.textContent = "Créer";
  btnCancelEdit.style.display = "none";

  tournoiId.value = "";
  nomTournoi.value = "";
  dateTournoi.value = "";
  maxEquipesEmployes.value = "0";
}

/* mode modification du formulaire */
function setModeEdit({ id, nom, date, max }) {
  if (!tournoiForm) return;

  tournoiFormTitle.textContent = "Modifier un tournoi";
  tournoiForm.action = `/admin/tournois/${id}/update`;
  btnSubmitTournoi.textContent = "Enregistrer";
  btnCancelEdit.style.display = "inline-block";

  tournoiId.value = String(id);
  nomTournoi.value = nom ?? "";
  dateTournoi.value = date ?? "";
  maxEquipesEmployes.value = String(max ?? 0);

  tournoiForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* lie les erreurs du viewmodel */
if (errorBox) {
  bindText(errorBox, vm.error);
}

/* affiche les messages tournoi */
if (okTournoi) {
  const data = okMessages[okTournoi];

  if (data) {
    show(tournoiOkBox, data.text, data.type);
    hide(tournoiErrorBox);
    setTimeout(() => hide(tournoiOkBox), 3000);
  }

  clearUrlParam("okTournoi");
}

if (errorTournoi) {
  show(tournoiErrorBox, errorTournoi, "danger");
  hide(tournoiOkBox);
  setTimeout(() => hide(tournoiErrorBox), 3000);

  clearUrlParam("errorTournoi");
}

/* affiche les messages admin */
if (okAdmin) {
  const data = okMessages[okAdmin];

  if (data) {
    show(adminOkBox, data.text, data.type);
    hide(adminErrorBox);
    setTimeout(() => hide(adminOkBox), 3000);
  }

  clearUrlParam("okAdmin");
}

if (errorAdmin) {
  show(adminErrorBox, errorAdmin, "danger");
  hide(adminOkBox);
  setTimeout(() => hide(adminErrorBox), 3000);

  clearUrlParam("errorAdmin");
}

/* affiche les messages équipe - création */
if (okEquipe === "reserved_team_created") {
  const data = okMessages[okEquipe];

  if (data) {
    show(equipeCreateOkBox, data.text, data.type);
    hide(equipeCreateErrorBox);
    setTimeout(() => hide(equipeCreateOkBox), 3000);
  }

  clearUrlParam("okEquipe");
}

if (errorCreateEquipe) {
  show(equipeCreateErrorBox, errorCreateEquipe, "danger");
  hide(equipeCreateOkBox);
  setTimeout(() => hide(equipeCreateErrorBox), 3000);

  clearUrlParam("errorCreateEquipe");
}

/* affiche les messages équipe - gestion */
if (okEquipe && okEquipe !== "reserved_team_created") {
  const data = okMessages[okEquipe];

  if (data) {
    show(equipeOkBox, data.text, data.type);
    hide(equipeErrorBox);
    setTimeout(() => hide(equipeOkBox), 3000);
  }

  clearUrlParam("okEquipe");
}

if (errorMoveEquipe) {
  show(equipeErrorBox, errorMoveEquipe, "danger");
  hide(equipeOkBox);
  setTimeout(() => hide(equipeErrorBox), 3000);

  clearUrlParam("errorMoveEquipe");
}

if (errorDeleteEquipe) {
  show(equipeErrorBox, errorDeleteEquipe, "danger");
  hide(equipeOkBox);
  setTimeout(() => hide(equipeErrorBox), 3000);

  clearUrlParam("errorDeleteEquipe");
}

/* affiche la liste des tournois */
bindList(document.querySelector("#tournoisList"), vm.tournois, (t) => {
  const colorClass = colorFromId(t.id);

  return `
    <article class="tournoi-card ${colorClass}">
      <h3>${escapeHtml(t.nom)}</h3>

      <p class="row"><strong>Date :</strong> ${escapeHtml(t.dateTournoi)}</p>

      <div class="badge inscription-badge">
        <strong>Inscriptions :</strong>
        <span class="${t.inscriptionsOuvertes ? "status-open" : "status-closed"}">
          ${t.inscriptionsOuvertes ? "Ouvertes" : "Fermées"}
        </span>
      </div>

      <p class="row">
        <strong>Equipes permises :</strong>
        ${t.maxEquipesEmployes == 0 ? "Illimité" : escapeHtml(t.maxEquipesEmployes)}
      </p>

      ${t.isAdmin ? `
        <div class="adminActions">
          <form method="post" action="/admin/tournois/${t.id}/open">
            <button type="submit" class="btn-ghost">Ouvrir</button>
          </form>

          <form method="post" action="/admin/tournois/${t.id}/close">
            <button type="submit" class="btn-ghost">Fermer</button>
          </form>

          <button
            type="button"
            class="btn-ghost"
            data-edit="${t.id}"
            data-nom="${escapeHtml(t.nom)}"
            data-date="${escapeHtml(t.dateTournoi)}"
            data-max="${t.maxEquipesEmployes ?? 0}"
          >
            Modifier
          </button>

          <form
            method="post"
            action="/admin/tournois/${t.id}/delete"
            class="deleteTournoiForm"
            data-nom="${escapeHtml(t.nom)}"
          >
            <button type="submit" class="btn-danger">Supprimer</button>
          </form>
        </div>
      ` : ``}
    </article>
  `;
});

/* gère le clic sur modifier */
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-edit]");
  if (!btn) return;

  setModeEdit({
    id: btn.dataset.edit,
    nom: btn.dataset.nom ?? "",
    date: btn.dataset.date ?? "",
    max: btn.dataset.max ?? "0"
  });
});

/* gère le bouton annuler */
if (btnCancelEdit) {
  btnCancelEdit.addEventListener("click", () => setModeCreate());
}

/* active le mode création au départ */
setModeCreate();

/* gère les confirmations */
document.addEventListener("submit", async (e) => {
  const form = e.target;

  if (form.matches(".deleteTournoiForm")) {
    e.preventDefault();
    const nom = form.dataset.nom || "ce tournoi";
    const okConfirm = await confirmCustom(`Voulez-vous supprimer : "${nom}" ?`);
    if (okConfirm) form.submit();
    return;
  }

  if (form.matches(".deleteUserForm")) {
    e.preventDefault();

    const prenom = (form.dataset.prenom || "").trim();
    const nom = (form.dataset.nom || "").trim();
    const courriel = (form.dataset.courriel || "").trim();

    const nomComplet = `${prenom} ${nom}`.trim();
    const label = nomComplet || courriel || "cet utilisateur";

    const okConfirm = await confirmCustom(`Supprimer ${label} ?`);
    if (okConfirm) form.submit();
    return;
  }

  if (form.matches(".deleteEquipeForm")) {
    e.preventDefault();
    const nom = form.dataset.nom || "cette équipe";
    const okConfirm = await confirmCustom(`Voulez-vous supprimer l’équipe vide : "${nom}" ?`);
    if (okConfirm) form.submit();
    return;
  }

  if (form.matches(".removeMemberForm")) {
    e.preventDefault();

    const prenom = (form.dataset.prenom || "").trim();
    const nom = (form.dataset.nom || "").trim();
    const label = `${prenom} ${nom}`.trim() || "ce joueur";

    const okConfirm = await confirmCustom(`Retirer ${label} de l’équipe ?`);
    if (okConfirm) form.submit();
  }
});

// equipes disponibles page accueil
// equipes disponibles page accueil
bindList(document.querySelector("#equipesList"), vm.equipes, (e) => {
  const colorClass = colorFromId(e.id);

  return `
    <article class="tournoi-card ${colorClass}">
      <h3>${escapeHtml(e.nom)}</h3>

      <p class="row"><strong>Tournoi :</strong> ${escapeHtml(e.tournoiNom)}</p>

      <p class="row"><strong>Date :</strong> ${escapeHtml(e.dateTournoi)}</p>

      <div class="badge inscription-badge" style="justify-content:center;">
        <strong>Créée par :</strong>
        <span class="${e.creeParAdmin ? "admin-badge" : "user-badge"}">
          ${e.creeParAdmin ? "Admin" : "Utilisateur"}
        </span>
      </div>

      <p class="row">
        <strong>Joueurs :</strong>
        ${escapeHtml(e.nbMembres)} / 4
      </p>

     <p class="row">
  ${
    e.contact
      ? `
        Si vous souhaitez rejoindre notre équipe,<br/>
        contactez-nous :
        <br/>
        <a href="mailto:${e.contact}" class="emailLink">
          ${escapeHtml(e.contact)}
        </a>
      `
      : `<strong>Contact :</strong> Non disponible`
  }
</p>
    </article>
  `;
});

/* cache automatiquement certains messages */
autoHide(adminOkBox);
autoHide(adminErrorBox);

autoHide(equipeCreateOkBox);
autoHide(equipeCreateErrorBox);

autoHide(equipeOkBox);
autoHide(equipeErrorBox);

/* charge les données */
vm.load();

/* vérifie si on doit aller à l’admin */
const shouldScrollToAdmin =
  window.location.hash === "#adminSection" ||
  !!okTournoi ||
  !!errorTournoi ||
  !!okAdmin ||
  !!errorAdmin ||
  !!okEquipe ||
  !!errorCreateEquipe ||
  !!errorMoveEquipe ||
  !!errorDeleteEquipe ||
  !!equipe;

/* scroll vers administration */
if (shouldScrollToAdmin) {
  const adminSection = document.querySelector("#adminSection");

  if (adminSection) {
    setTimeout(() => {
      adminSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  }
}