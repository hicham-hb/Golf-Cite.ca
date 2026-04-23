const tournoiSelect = document.getElementById("tournoiSelect");
const typesContainer = document.getElementById("typesContainer");
const form = document.getElementById("partenaireForm");
const resumeCommandites = document.getElementById("resumeCommandites");
const joueursSection = document.getElementById("joueursSection");
const joueursContainer = document.getElementById("joueursContainer");

let currentTypes = [];

// Protège le HTML affiché en échappant les caractères spéciaux.
function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Récupère les types de commandites actuellement cochés par l’utilisateur.
function getSelectedTypes() {
  const checked = Array.from(
    document.querySelectorAll('input[name="type_commandite_ids[]"]:checked')
  );

  return checked
    .map((cb) => currentTypes.find((t) => String(t.id) === String(cb.value)))
    .filter(Boolean);
}

// Calcule le nombre total de joueurs autorisés selon les commandites sélectionnées.
function calculateTotalJoueurs(types) {
  let total = 0;

  for (const t of types) {
    total += Number(t.nbPlaces || 0);
    total += Number(t.nbEquipes || 0) * 4;
  }

  return total;
}

// Génère dynamiquement les champs du formulaire pour saisir les informations des joueurs.
function renderJoueursFields(total) {
  joueursContainer.innerHTML = "";

  if (!total || total <= 0) {
    joueursSection.style.display = "none";
    return;
  }

  joueursSection.style.display = "block";

  for (let i = 0; i < total; i += 1) {
    const block = document.createElement("div");
    block.className = "grid2";
    block.style.marginBottom = "14px";

    block.innerHTML = `
      <div class="field">
        <label>Prénom joueur ${i + 1}</label>
        <input name="joueurs[${i}][prenom]" placeholder="Prénom" required />
      </div>

      <div class="field">
        <label>Nom joueur ${i + 1}</label>
        <input name="joueurs[${i}][nom]" placeholder="Nom" required />
      </div>

      <div class="field">
        <label>Téléphone</label>
        <input name="joueurs[${i}][telephone]" placeholder="Téléphone" />
      </div>

      <div class="field">
        <label>Courriel professionnel</label>
        <input name="joueurs[${i}][courrielPro]" type="email" placeholder="Courriel professionnel" />
      </div>
    `;

    joueursContainer.appendChild(block);
  }
}

// Met à jour le résumé des commandites choisies et les champs des joueurs à remplir.
function updateResumeAndJoueurs() {
  const selectedTypes = getSelectedTypes();

  if (selectedTypes.length === 0) {
    resumeCommandites.innerHTML = `<p class="muted small">Aucune commandite sélectionnée.</p>`;
    joueursSection.style.display = "none";
    joueursContainer.innerHTML = "";
    return;
  }

  const total = calculateTotalJoueurs(selectedTypes);

  if (total > 4) {
    resumeCommandites.innerHTML = `
      <p class="error">
        Le nombre total de joueurs pour un commanditaire ne peut pas dépasser 4.
      </p>
    `;
    joueursSection.style.display = "none";
    joueursContainer.innerHTML = "";
    return;
  }

  resumeCommandites.innerHTML = `
    <p class="muted small">
      Commandites sélectionnées : <strong>${selectedTypes.length}</strong><br>
      Nombre total de joueurs requis : <strong>${total}</strong>
    </p>
  `;

  renderJoueursFields(total);
}

// Affiche dynamiquement la liste des types de commandites disponibles pour le tournoi choisi.
function renderTypes(types) {
  currentTypes = Array.isArray(types) ? types : [];
  typesContainer.innerHTML = "";

  if (!Array.isArray(types) || types.length === 0) {
    typesContainer.innerHTML = `<p class="muted small">Aucune commandite disponible pour ce tournoi.</p>`;
    updateResumeAndJoueurs();
    return;
  }

  for (const t of types) {
    const line = document.createElement("label");
    line.className = "checkboxRow";
    line.style.display = "flex";
    line.style.gap = "10px";
    line.style.alignItems = "flex-start";
    line.style.margin = "6px 0";

    line.innerHTML = `
      <input
        type="checkbox"
        name="type_commandite_ids[]"
        value="${escapeHtml(t.id)}"
      />
      <span>
        <strong>${escapeHtml(t.nom)}</strong>
        <span class="muted">
          — prix: ${escapeHtml(t.prix)}
          — places: ${escapeHtml(t.nbPlaces)}
          — équipes: ${escapeHtml(t.nbEquipes)}
          ${t.maxCommandites ? `(max: ${escapeHtml(t.maxCommandites)})` : ""}
        </span>
      </span>
    `;

    typesContainer.appendChild(line);
  }

  typesContainer.addEventListener("change", updateResumeAndJoueurs, { once: false });
  updateResumeAndJoueurs();
}

// Charge depuis l’API les types de commandites correspondant au tournoi sélectionné.
async function loadTypesForTournoi(tournoiId) {
  typesContainer.innerHTML = `<p class="muted small">Chargement...</p>`;

  try {
    const res = await fetch(`/api/tournois/${tournoiId}/types-commandites`, {
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} ${txt}`);
    }

    const data = await res.json();
    renderTypes(data);
  } catch (err) {
    console.error("Erreur chargement types de commandites:", err);
    typesContainer.innerHTML = `<p class="error">Impossible de charger les types de commandites.</p>`;
  }
}

if (tournoiSelect && typesContainer) {
  // Recharge les commandites quand l’utilisateur choisit un autre tournoi.
  tournoiSelect.addEventListener("change", () => {
    const id = tournoiSelect.value;

    if (!id) {
      currentTypes = [];
      typesContainer.innerHTML = "";
      updateResumeAndJoueurs();
      return;
    }

    loadTypesForTournoi(id);
  });
}

/* GESTION DES 3 ETAPES */
(function () {
  if (!form) return;

  const steps = Array.from(form.querySelectorAll(".step"));
  const panels = Array.from(form.querySelectorAll(".panel"));
  let current = 1;

  // Affiche l’étape active du formulaire et masque les autres panneaux.
  function show(stepNumber) {
    current = stepNumber;

    steps.forEach((s) => {
      const active = Number(s.dataset.step) === stepNumber;
      s.classList.toggle("is-active", active);
      s.setAttribute("aria-selected", active ? "true" : "false");
    });

    panels.forEach((p) => {
      const active = Number(p.dataset.panel) === stepNumber;
      p.classList.toggle("is-active", active);
      p.setAttribute("aria-hidden", active ? "false" : "true");
    });
  }

  // Vérifie que l’étape 1 est valide en s’assurant qu’un tournoi est sélectionné.
  function validateStep1() {
    if (!tournoiSelect?.value) {
      tournoiSelect.reportValidity();
      return false;
    }
    return true;
  }

  // Vérifie que tous les champs obligatoires de l’étape 2 sont correctement remplis.
  function validateStep2() {
    const panel2 = form.querySelector('[data-panel="2"]');
    const requiredFields = panel2.querySelectorAll("input[required], select[required]");

    for (const el of requiredFields) {
      if (!el.checkValidity()) {
        el.reportValidity();
        return false;
      }
    }

    return true;
  }

  // Vérifie que l’étape 3 contient au moins une commandite valide et les informations requises des joueurs.
  function validateStep3() {
    const checked = document.querySelectorAll('input[name="type_commandite_ids[]"]:checked');

    if (checked.length === 0) {
      alert("Veuillez choisir au moins une commandite.");
      return false;
    }

    const selectedTypes = getSelectedTypes();
    const total = calculateTotalJoueurs(selectedTypes);

    if (total > 4) {
      alert("Le nombre total de joueurs pour un commanditaire ne peut pas dépasser 4.");
      return false;
    }

    const requiredPlayerFields = joueursContainer.querySelectorAll("input[required]");
    for (const el of requiredPlayerFields) {
      if (!el.checkValidity()) {
        el.reportValidity();
        return false;
      }
    }

    return true;
  }

  // Passe à l’étape suivante seulement si l’étape courante est valide.
  function goNext() {
    if (current === 1) {
      if (!validateStep1()) return;
      show(2);
      return;
    }

    if (current === 2) {
      if (!validateStep2()) return;
      show(3);
    }
  }

  // Revient à l’étape précédente du formulaire si possible.
  function goPrev() {
    if (current > 1) {
      show(current - 1);
    }
  }

  // Gère les clics sur les étapes, le bouton suivant et le bouton précédent.
  form.addEventListener("click", (e) => {
    const stepBtn = e.target.closest(".step");
    if (stepBtn) {
      const target = Number(stepBtn.dataset.step);

      if (target === 1) {
        show(1);
        return;
      }

      if (target === 2) {
        if (!validateStep1()) return;
        show(2);
        return;
      }

      if (target === 3) {
        if (!validateStep1()) return;
        if (!validateStep2()) return;
        show(3);
      }
    }

    if (e.target.closest("[data-next]")) {
      goNext();
      return;
    }

    if (e.target.closest("[data-prev]")) {
      goPrev();
    }
  });

  // Empêche l’envoi du formulaire si l’une des trois étapes n’est pas valide.
  form.addEventListener("submit", (e) => {
    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      e.preventDefault();
    }
  });

  // Initialise l’affichage en montrant la première étape du formulaire.
  show(1);
})();