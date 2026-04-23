import InscriptionsService from "./inscriptions.service.js";

export default {
  // Page inscription
  async page(req, res) {
    const tournois = await InscriptionsService.getTournoisOuverts();

    res.render("inscription", {
      title: "Inscription",
      pageCss: "inscription.css",
      tournois,
      error: null,
      message: null
    });
  },

  // Soumission du formulaire
  async submit(req, res) {
    try {
      await InscriptionsService.inscrireEmployeRetraite(req.body);

      const tournois = await InscriptionsService.getTournoisOuverts();

      return res.render("inscription", {
        title: "Inscription",
        pageCss: "inscription.css",
        tournois,
        error: null,
        message: "Inscription réussie ✔"
      });

    } catch (e) {
      const tournois = await InscriptionsService.getTournoisOuverts();

      let errorMessage = e.message || "Une erreur est survenue.";

      if (e.message?.includes("utilisateurs.courriel")) {
        errorMessage = "Ce courriel est déjà utilisé. Veuillez utiliser un autre.";
      } else if (e.message?.includes("UNIQUE")) {
        errorMessage = "Cet utilisateur existe déjà.";
      } else if (e.message?.includes("Nombre maximum d’équipes atteint")) {
        errorMessage = "Le nombre maximum d’équipes pour ce tournoi est déjà atteint.";
      } else if (e.message?.includes("Equipe pleine")) {
        errorMessage = "Cette équipe est déjà complète. Maximum 4 joueurs.";
      } else if (e.message?.includes("Inscriptions fermées")) {
        errorMessage = "Les inscriptions sont fermées pour ce tournoi.";
      } else if (e.message?.includes("Equipe invalide")) {
        errorMessage = "Cette équipe ne correspond pas au tournoi sélectionné.";
      } else if (e.message?.includes("Seuls les EMPLOYE_RETRAITE")) {
        errorMessage = "Seuls les employés/retraités peuvent utiliser ce formulaire.";
      }

      return res.render("inscription", {
        title: "Inscription",
        pageCss: "inscription.css",
        tournois,
        error: errorMessage,
        message: null
      });
    }
  }
};