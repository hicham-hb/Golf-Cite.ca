import { describe, it, expect, vi, beforeEach } from "vitest";
import InscriptionsController from "../../modules/inscriptions/inscriptions.controller.js";
import InscriptionsService from "../../modules/inscriptions/inscriptions.service.js";

vi.mock("../../modules/inscriptions/inscriptions.service.js", () => ({
  default: {
    getTournoisOuverts: vi.fn(),
    inscrireEmployeRetraite: vi.fn(),
  },
}));

describe("InscriptionsController", () => {
  let req;
  let res;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      body: {
        nom: "Chaimae",
        courriel: "test@email.com",
        tournoi_id: "1",
      },
    };

    res = {
      render: vi.fn(),
    };
  });

  describe("page", () => {
    it("affiche la page inscription avec les tournois ouverts", async () => {
      const tournois = [
        { id: 1, nom: "Golf Ottawa" },
        { id: 2, nom: "Golf Toronto" },
      ];

      InscriptionsService.getTournoisOuverts.mockResolvedValue(tournois);

      await InscriptionsController.page(req, res);

      expect(InscriptionsService.getTournoisOuverts).toHaveBeenCalled();
      expect(res.render).toHaveBeenCalledWith("inscription", {
        title: "Inscription",
        pageCss: "inscription.css",
        tournois,
        error: null,
        message: null,
      });
    });
  });

  describe("submit", () => {
    it("affiche un message de succès si l’inscription réussit", async () => {
      const tournois = [{ id: 1, nom: "Golf Ottawa" }];

      InscriptionsService.inscrireEmployeRetraite.mockResolvedValue();
      InscriptionsService.getTournoisOuverts.mockResolvedValue(tournois);

      await InscriptionsController.submit(req, res);

      expect(InscriptionsService.inscrireEmployeRetraite).toHaveBeenCalledWith(req.body);
      expect(InscriptionsService.getTournoisOuverts).toHaveBeenCalled();
      expect(res.render).toHaveBeenCalledWith("inscription", {
        title: "Inscription",
        pageCss: "inscription.css",
        tournois,
        error: null,
        message: "Inscription réussie ✔",
      });
    });

    it("affiche une erreur personnalisée si le courriel est déjà utilisé", async () => {
      const tournois = [{ id: 1, nom: "Golf Ottawa" }];

      InscriptionsService.inscrireEmployeRetraite.mockRejectedValue(
        new Error("utilisateurs.courriel")
      );
      InscriptionsService.getTournoisOuverts.mockResolvedValue(tournois);

      await InscriptionsController.submit(req, res);

      expect(res.render).toHaveBeenCalledWith("inscription", {
        title: "Inscription",
        pageCss: "inscription.css",
        tournois,
        error: "Ce courriel est déjà utilisé. Veuillez utiliser un autre.",
        message: null,
      });
    });

    it("affiche une erreur si l’équipe est pleine", async () => {
      const tournois = [{ id: 1, nom: "Golf Ottawa" }];

      InscriptionsService.inscrireEmployeRetraite.mockRejectedValue(
        new Error("Equipe pleine")
      );
      InscriptionsService.getTournoisOuverts.mockResolvedValue(tournois);

      await InscriptionsController.submit(req, res);

      expect(res.render).toHaveBeenCalledWith("inscription", {
        title: "Inscription",
        pageCss: "inscription.css",
        tournois,
        error: "Cette équipe est déjà complète. Maximum 4 joueurs.",
        message: null,
      });
    });

    it("affiche une erreur générique si le message n’est pas reconnu", async () => {
      const tournois = [{ id: 1, nom: "Golf Ottawa" }];

      InscriptionsService.inscrireEmployeRetraite.mockRejectedValue(
        new Error("Erreur inconnue")
      );
      InscriptionsService.getTournoisOuverts.mockResolvedValue(tournois);

      await InscriptionsController.submit(req, res);

      expect(res.render).toHaveBeenCalledWith("inscription", {
        title: "Inscription",
        pageCss: "inscription.css",
        tournois,
        error: "Erreur inconnue",
        message: null,
      });
    });
  });
});