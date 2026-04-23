import EquipesRepository from "./equipes.repository.js";

// Génère un code secret aléatoire pour les équipes
function randomCode(length = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default {
  // Retourne toutes les équipes avec les informations nécessaires pour l’admin
  async listAllForAdmin() {
    return EquipesRepository.listAllForAdmin();
  },

  // Récupère les détails d’une équipe spécifique pour l’administration
  async getEquipeForAdmin(equipeId) {
    return EquipesRepository.findById(equipeId);
  },

  // Retourne la liste des membres d’une équipe
  async listMembers(equipeId) {
    return EquipesRepository.listMembers(equipeId);
  },

  // Retourne les équipes possibles pour déplacer un membre (même tournoi)
  async listMoveTargets(equipeId) {
    return EquipesRepository.listMoveTargets(equipeId);
  },

  // Crée une équipe réservée avec un code secret unique (généré ou fourni)
  async createReservedTeam({ tournoi_id, nom, codeSecret, createur_id }) {
    const tournoiIdNum = Number(tournoi_id);

    if (!tournoiIdNum || !nom?.trim()) {
      throw new Error("Tournoi et nom d’équipe obligatoires.");
    }

    if (!createur_id) {
      throw new Error("Créateur introuvable.");
    }

    const tournoi = await EquipesRepository.findTournoiById(tournoiIdNum);
    if (!tournoi) {
      throw new Error("Tournoi introuvable.");
    }

    if (!Number(tournoi.inscriptionsOuvertes)) {
      throw new Error("Les inscriptions pour ce tournoi sont fermées.");
    }

    const nbEquipesReservees =
      await EquipesRepository.countReservedTeamsByTournoi(tournoiIdNum);
    const maxEquipesEmployes = Number(tournoi.maxEquipesEmployes ?? 0);

    if (maxEquipesEmployes > 0 && nbEquipesReservees >= maxEquipesEmployes) {
      throw new Error(
        "Le nombre maximum d’équipes employées réservées pour ce tournoi est déjà atteint."
      );
    }

    let finalCode = (codeSecret || "").trim().toUpperCase();

    if (!finalCode) {
      let exists = true;
      while (exists) {
        finalCode = randomCode(6);
        exists = await EquipesRepository.findByCode(tournoiIdNum, finalCode);
      }
    } else {
      const exists = await EquipesRepository.findByCode(tournoiIdNum, finalCode);
      if (exists) {
        throw new Error("Ce code secret existe déjà pour ce tournoi.");
      }
    }

    return EquipesRepository.create({
      tournoi_id: tournoiIdNum,
      nom: nom.trim(),
      codeSecret: finalCode,
      reservee: 1,
      creeParAdmin: 1,
      createur_id
    });
  },

  // Supprime un membre d’une équipe et met à jour son inscription
  async removeMember(equipeId, utilisateurId) {
    await EquipesRepository.unlinkInscriptionFromTeam(equipeId, utilisateurId);
    await EquipesRepository.removeMember(equipeId, utilisateurId);
  },

  // Déplace un membre d’une équipe vers une autre avec validations
  async moveMember(equipeId, utilisateurId, targetEquipeId) {
    const source = await EquipesRepository.findById(equipeId);
    const target = await EquipesRepository.findById(targetEquipeId);

    if (!source || !target) {
      throw new Error("Équipe introuvable.");
    }

    if (Number(source.tournoi_id) !== Number(target.tournoi_id)) {
      throw new Error("Le joueur doit être déplacé vers une équipe du même tournoi.");
    }

    if (Number(source.id) === Number(target.id)) {
      throw new Error("Veuillez choisir une autre équipe.");
    }

    try {
      await EquipesRepository.addMember(targetEquipeId, utilisateurId);
    } catch (err) {
      if (
        err.message.includes("Equipe pleine") ||
        err.message.includes("Équipe pleine") ||
        err.message.includes("SQLITE_CONSTRAINT")
      ) {
        throw new Error(
          "Impossible de déplacer ce joueur : l’équipe cible est déjà complète (maximum 4 joueurs)."
        );
      }
      throw err;
    }

    await EquipesRepository.moveInscriptionToTeam(
      equipeId,
      targetEquipeId,
      utilisateurId
    );
    await EquipesRepository.removeMember(equipeId, utilisateurId);
  },

  // Supprime une équipe uniquement si elle ne contient aucun membre
  async deleteIfEmpty(equipeId) {
    const result = await EquipesRepository.deleteIfEmpty(equipeId);

    if (!result?.changes) {
      throw new Error(
        "Impossible de supprimer cette équipe : elle contient encore des joueurs."
      );
    }
  },

  // Équipes disponibles page accueil
  async listAvailableForHome() {
    return EquipesRepository.listAvailableForHome();
  }
};