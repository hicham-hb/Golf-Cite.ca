import CommanditesRepository from "./commandites.repository.js";

export default {
  // Retourne les types de commandites d’un tournoi
  async getTypesByTournoi(tournoiId) {
    return CommanditesRepository.findTypesByTournoi(tournoiId);
  },

  // Vérifie si un type de commandite est disponible
  async checkDisponibilite(typeCommanditeId) {
    const type = await CommanditesRepository.findTypeById(typeCommanditeId);

    if (!type) {
      throw new Error("Type de commandite introuvable.");
    }

    if (type.maxCommandites > 0) {
      const count = await CommanditesRepository.countByType(typeCommanditeId);

      if (count >= type.maxCommandites) {
        throw new Error("Cette commandite est complète.");
      }
    }

    return type;
  },

  // Crée un type de commandite pour l’admin
  async createType({ tournoi_id, nom, prix, nbPlaces, nbEquipes, maxCommandites }) {
    if (!tournoi_id || !nom?.trim()) {
      throw new Error("Le tournoi et le nom de la commandite sont obligatoires.");
    }

    const finalPrix = Number(prix ?? 0);
    const finalNbPlaces = Number(nbPlaces ?? 0);
    const finalNbEquipes = Number(nbEquipes ?? 0);
    const finalMaxCommandites = Number(maxCommandites ?? 0);

    if (
      Number.isNaN(finalPrix) ||
      Number.isNaN(finalNbPlaces) ||
      Number.isNaN(finalNbEquipes) ||
      Number.isNaN(finalMaxCommandites)
    ) {
      throw new Error("Les valeurs numériques sont invalides.");
    }

    if (
      finalPrix < 0 ||
      finalNbPlaces < 0 ||
      finalNbEquipes < 0 ||
      finalMaxCommandites < 0
    ) {
      throw new Error("Les valeurs numériques doivent être positives.");
    }

    try {
      return await CommanditesRepository.createType({
        tournoi_id,
        nom: nom.trim(),
        prix: finalPrix,
        nbPlaces: finalNbPlaces,
        nbEquipes: finalNbEquipes,
        maxCommandites: finalMaxCommandites
      });
    } catch (err) {
      if (
        err.message.includes("UNIQUE constraint failed") &&
        err.message.includes("type_commandites.tournoi_id") &&
        err.message.includes("type_commandites.nom")
      ) {
        throw new Error("Cette commandite existe déjà pour ce tournoi.");
      }

      throw err;
    }
  },

  // Supprime un type de commandite
  async deleteType(id) {
    const result = await CommanditesRepository.deleteType(id);

    if (!result?.changes) {
      throw new Error("Impossible de supprimer cette commandite.");
    }

    return result;
  }
};