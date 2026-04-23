import PartenairesRepository from "./partenaires.repository.js";
import CommanditesRepository from "../commandites/commandites.repository.js";

// Transforme les joueurs reçus du formulaire en un tableau propre et ordonné.
function parseJoueurs(body) {
  const joueurs = [];
  const raw = body.joueurs;

  if (!raw || typeof raw !== "object") return joueurs;

  const keys = Object.keys(raw).sort((a, b) => Number(a) - Number(b));

  for (const k of keys) {
    const j = raw[k];
    joueurs.push({
      prenom: j?.prenom?.trim() || "",
      nom: j?.nom?.trim() || "",
      telephone: j?.telephone?.trim() || "",
      courrielPro: j?.courrielPro?.trim() || "",
    });
  }

  return joueurs;
}

export default {
  // Valide les données du formulaire, enregistre le partenaire et crée ses commandites avec les joueurs associés.
  async inscrirePartenaire(form) {
    const {
      tournoi_id,
      courriel,
      appellation,
      prenom,
      nom,
      titre,
      nomEntreprise,
      adresse,
      dateNaissance,
      telephone,
    } = form;

    if (!tournoi_id) throw new Error("Veuillez choisir un tournoi.");
    if (!courriel || !prenom || !nom || !nomEntreprise || !adresse || !dateNaissance || !telephone) {
      throw new Error("Veuillez remplir tous les champs obligatoires.");
    }

    const rawIds =
      form["type_commandite_ids[]"] ??
      form["type_commandite_ids"] ??
      [];

    const typeIds = (Array.isArray(rawIds) ? rawIds : [rawIds])
      .map((x) => String(x).trim())
      .filter(Boolean);

    if (typeIds.length === 0) {
      throw new Error("Veuillez choisir au moins un type de commandite.");
    }

    const types = [];
    for (const typeId of typeIds) {
      const type = await CommanditesRepository.findTypeById(typeId);

      if (!type) {
        throw new Error("Type de commandite invalide.");
      }

      if (String(type.tournoi_id) !== String(tournoi_id)) {
        throw new Error("Un type de commandite choisi ne correspond pas au tournoi.");
      }

      if (type.maxCommandites > 0) {
        const count = await CommanditesRepository.countByType(typeId);
        if (count >= type.maxCommandites) {
          throw new Error(`La commandite "${type.nom}" est complète.`);
        }
      }

      types.push(type);
    }

    let totalJoueurs = 0;
    for (const t of types) {
      totalJoueurs += Number(t.nbPlaces || 0);
      totalJoueurs += Number(t.nbEquipes || 0) * 4;
    }

    if (totalJoueurs > 4) {
      throw new Error("Le nombre total de joueurs pour un commanditaire ne peut pas dépasser 4.");
    }

    const joueurs = parseJoueurs(form);

    if (totalJoueurs > 0 && joueurs.length !== totalJoueurs) {
      throw new Error(`Vous devez saisir exactement ${totalJoueurs} joueur(s).`);
    }

    for (const j of joueurs) {
      if (!j.prenom || !j.nom) {
        throw new Error("Le prénom et le nom des joueurs sont obligatoires.");
      }
    }

    const partenaireId = await PartenairesRepository.upsertPartenaire({
      courriel,
      appellation,
      prenom,
      nom,
      titre,
      nomEntreprise,
      adresse,
      dateNaissance,
      telephone,
    });

    try {
      for (const type of types) {
        const commanditeId = await CommanditesRepository.createCommandite(partenaireId, type.id);

        if ((Number(type.nbPlaces || 0) + Number(type.nbEquipes || 0) * 4) > 0) {
          for (const j of joueurs) {
            await CommanditesRepository.addJoueurCommandite(commanditeId, j);
          }
        }
      }
    } catch (err) {
      const msg = String(err?.message || "");

      if (
        msg.includes("SQLITE_CONSTRAINT") &&
        msg.includes("commandites.partenaire_id") &&
        msg.includes("commandites.type_commandite_id")
      ) {
        throw new Error("Vous avez déjà sélectionné ce type de commandite.");
      }

      throw err;
    }

    return true;
  },

  // Supprime un partenaire et ses données liées.
  async deletePartenaire(partenaireId) {
    const partenaire = await PartenairesRepository.findById(partenaireId);

    if (!partenaire || partenaire.role !== "PARTENAIRE") {
      throw new Error("Commanditaire introuvable.");
    }

    await PartenairesRepository.deleteJoueursByPartenaire(partenaireId);
    await PartenairesRepository.deleteCommanditesByPartenaire(partenaireId);
    await PartenairesRepository.deletePartenaire(partenaireId);

    return true;
  }
};