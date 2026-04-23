import CommanditesRepository from "./commandites.repository.js";
import CommanditesService from "./commandites.service.js";

const CommanditesController = {
  // API JSON pour partenaire.js
  async typesByTournoi(req, res) {
    try {
      const { tournoiId } = req.params;
      const types = await CommanditesService.getTypesByTournoi(tournoiId);
      return res.json(types);
    } catch (err) {
      console.log("ERREUR typesByTournoi =", err.message);
      return res.status(500).json({ error: err.message });
    }
  },

  // Admin - créer un type de commandite
  async createType(req, res) {
    try {
      const {
        tournoi_id,
        nom,
        prix,
        nbPlaces,
        nbEquipes,
        maxCommandites
      } = req.body;

      await CommanditesService.createType({
        tournoi_id,
        nom,
        prix,
        nbPlaces,
        nbEquipes,
        maxCommandites
      });

      return res.redirect("/admin/commandites?okCommandite=type_created");
    } catch (err) {
      return res.redirect(
        `/admin/commandites?errorCommandite=${encodeURIComponent(err.message)}`
      );
    }
  },

  // Admin - supprimer un type de commandite
  async deleteType(req, res) {
    try {
      const { id } = req.params;

      await CommanditesService.deleteType(id);

      return res.redirect("/admin/commandites?okCommandite=type_deleted");
    } catch (err) {
      return res.redirect(
        `/admin/commandites?errorCommandite=${encodeURIComponent(err.message)}`
      );
    }
  },

  async listAllForAdmin(req, res) {
    try {
      const rows = await CommanditesRepository.listAllWithTournoi();
      return res.json(rows);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};

export default CommanditesController;