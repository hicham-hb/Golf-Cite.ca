import TournoisRepo from "./tournois.repository.js";
import { tournoiToVM } from "./tournois.vm.js";

export default {
  // Retourne la liste des tournois transformés en ViewModel
  async listVM(isAdmin = false) {
    const rows = await TournoisRepo.list();
    return (rows || []).map((t) => tournoiToVM(t, isAdmin)).filter(Boolean);
  },

  // Retourne uniquement les tournois ouverts
  // dont le maximum d’équipes employées réservées n’est pas atteint
  async listOpen() {
    return TournoisRepo.listOpen();
  },

  // Crée un nouveau tournoi
  async create(data) {
    return TournoisRepo.create(data);
  },

  // Ouvre les inscriptions d’un tournoi
  async open(id) {
    return TournoisRepo.setOpen(id, true);
  },

  // Ferme les inscriptions d’un tournoi
  async close(id) {
    return TournoisRepo.setOpen(id, false);
  },

  // Met à jour les informations d’un tournoi
  async update(id, { nom, dateTournoi, maxEquipesEmployes }) {
    return TournoisRepo.update(id, { nom, dateTournoi, maxEquipesEmployes });
  },

  // Supprime un tournoi
  async delete(id) {
    return TournoisRepo.deleteById(id);
  },
};