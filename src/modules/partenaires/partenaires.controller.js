import TournoisRepository from "../tournois/tournois.repository.js";
import PartenairesService from "./partenaires.service.js";
import CommanditesRepository from "../commandites/commandites.repository.js";

const PartenairesController = {
  // Affiche la page partenaire en récupérant les tournois ouverts et les messages éventuels.
  async page(req, res) {
    const tournois = await TournoisRepository.listOpen();

    return res.render("partenaire", {
      title: "Partenaire",
      pageCss: "partenaire.css",
      bodyClass: "page-partenaire",
      tournois,
      message: req.query.message ?? null,
      error: req.query.error ?? null,
      types: [],
    });
  },

  // Retourne en JSON les types de commandites associés à un tournoi donné ou une erreur si problème.
  async apiTypesCommandites(req, res) {
    try {
      const tournoiId = req.params.id;
      if (!tournoiId) return res.status(400).json([]);

      const types = await CommanditesRepository.findTypesByTournoi(tournoiId);
      return res.json(types);
    } catch (e) {
      return res
        .status(500)
        .json({ error: "Impossible de charger les types de commandites." });
    }
  },

  // Traite l’inscription d’un partenaire et redirige vers un message de succès ou d’erreur.
  async submit(req, res) {
    try {
      await PartenairesService.inscrirePartenaire(req.body);

      return res.redirect(
        "/partenaire?message=Inscription%20partenaire%20enregistr%C3%A9e%20avec%20succ%C3%A8s"
      );
    } catch (e) {
      return res.redirect(
        `/partenaire?error=${encodeURIComponent(e.message || "Une erreur est survenue.")}`
      );
    }
  },

  // Supprime un commanditaire depuis l’admin.
  async deletePartenaire(req, res) {
    try {
      const { id } = req.params;
      await PartenairesService.deletePartenaire(id);
      return res.redirect("/admin/partenaires?okPartenaire=deleted");
    } catch (e) {
      return res.redirect(
        `/admin/partenaires?errorPartenaire=${encodeURIComponent(e.message || "Une erreur est survenue.")}`
      );
    }
  },
};

export default PartenairesController;