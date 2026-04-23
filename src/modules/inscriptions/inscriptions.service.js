import UtilisateursRepo from "../utilisateurs/utilisateurs.repository.js";
import TournoisService from "../tournois/tournois.service.js";
import EquipesRepo from "../equipes/equipes.repository.js";
import InscriptionsRepo from "./inscriptions.repository.js";

// Génère un code secret aléatoire pour identifier une équipe.
function genCodeSecret() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

// Gère les erreurs liées à une équipe complète en renvoyant un message utilisateur clair.
function handleEquipeError(err) {
  if (
    err.message.includes("Equipe pleine") ||
    err.message.includes("Équipe pleine") ||
    err.message.includes("SQLITE_CONSTRAINT")
  ) {
    throw new Error(" Cette équipe est déjà complète (maximum 4 joueurs).");
  }
  throw err;
}

export default {
  // Récupère la liste des tournois ouverts via le service des tournois.
  async getTournoisOuverts() {
    return await TournoisService.listOpen();
  },

  // Inscrit un employé retraité en créant son compte, en le plaçant dans une équipe et en enregistrant son inscription.
  async inscrireEmployeRetraite(form) {
    // créer utilisateur
    const userId = await UtilisateursRepo.create({
      role: "EMPLOYE_RETRAITE",
      courriel: form.courriel.trim().toLowerCase(),
      appellation: form.appellation,
      prenom: form.prenom,
      nom: form.nom,
      titre: null,
      nomEntreprise: null,
      adresse: form.adresse,
      dateNaissance: form.dateNaissance,
      telephone: form.telephone,
      motdepasse_hash: null
    });

    let equipeId = null;

    // gestion de la création d'une équipe
    if (form.optionEquipe === "creer") {
      const code = genCodeSecret();
      const nomEquipe =
        form.nomEquipe && form.nomEquipe.trim()
          ? form.nomEquipe.trim()
          : `Equipe-${code}`;

      equipeId = await EquipesRepo.create({
        tournoi_id: form.tournoi_id,
        nom: nomEquipe,
        codeSecret: code,
        reservee: 0,
        creeParAdmin: 0,
        createur_id: userId
      });

      try {
        await EquipesRepo.addMember(equipeId, userId);
      } catch (err) {
        handleEquipeError(err);
      }
    }

    // gestion de rejoindre une équipe existante
    if (form.optionEquipe === "rejoindre") {
      const eq = await EquipesRepo.findByCode(
        form.tournoi_id,
        (form.codeSecret || "").trim().toUpperCase()
      );
      if (!eq) throw new Error("Code secret invalide.");

      equipeId = eq.id;

      try {
        await EquipesRepo.addMember(equipeId, userId);
      } catch (err) {
        handleEquipeError(err);
      }
    }

    // enregistre l'inscription du joueur au tournoi
    await InscriptionsRepo.create({
      tournoi_id: form.tournoi_id,
      utilisateur_id: userId,
      equipe_id: equipeId
    });

    return true;
  }
};