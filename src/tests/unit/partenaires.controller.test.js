import { describe, it, expect, vi, beforeEach } from "vitest";
import PartenairesController from "../../modules/partenaires/partenaires.controller.js";
import TournoisRepository from "../../modules/tournois/tournois.repository.js";
import PartenairesService from "../../modules/partenaires/partenaires.service.js";
import CommanditesRepository from "../../modules/commandites/commandites.repository.js";

vi.mock("../../modules/tournois/tournois.repository.js", () => ({
  default: {
    listOpen: vi.fn(),
  },
}));

vi.mock("../../modules/partenaires/partenaires.service.js", () => ({
  default: {
    inscrirePartenaire: vi.fn(),
  },
}));

vi.mock("../../modules/commandites/commandites.repository.js", () => ({
  default: {
    findTypesByTournoi: vi.fn(),
  },
}));

describe("PartenairesController", () => {
  let req;
  let res;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      query: {},
      params: {},
      body: {},
    };

    res = {
      render: vi.fn(),
      redirect: vi.fn(),
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
  });

  describe("page", () => {
    it("affiche la page partenaire avec les tournois ouverts", async () => {
      const tournois = [{ id: 1, nom: "Golf Ottawa" }];
      TournoisRepository.listOpen.mockResolvedValue(tournois);

      await PartenairesController.page(req, res);

      expect(TournoisRepository.listOpen).toHaveBeenCalled();
      expect(res.render).toHaveBeenCalledWith("partenaire", {
        title: "Partenaire",
        pageCss: "partenaire.css",
        bodyClass: "page-partenaire",
        tournois,
        message: null,
        error: null,
        types: [],
      });
    });

    it("passe le message et l'erreur depuis req.query", async () => {
      req.query = {
        message: "Succès",
        error: "Erreur test",
      };

      TournoisRepository.listOpen.mockResolvedValue([]);

      await PartenairesController.page(req, res);

      expect(res.render).toHaveBeenCalledWith("partenaire", {
        title: "Partenaire",
        pageCss: "partenaire.css",
        bodyClass: "page-partenaire",
        tournois: [],
        message: "Succès",
        error: "Erreur test",
        types: [],
      });
    });
  });

  describe("apiTypesCommandites", () => {
    it("retourne les types de commandites", async () => {
      req.params.id = "1";
      const types = [{ id: 10, nom: "Or" }];
      CommanditesRepository.findTypesByTournoi.mockResolvedValue(types);

      await PartenairesController.apiTypesCommandites(req, res);

      expect(CommanditesRepository.findTypesByTournoi).toHaveBeenCalledWith("1");
      expect(res.json).toHaveBeenCalledWith(types);
    });

    it("retourne 400 si tournoiId manque", async () => {
      req.params.id = "";

      await PartenairesController.apiTypesCommandites(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("retourne 500 si une erreur survient", async () => {
      req.params.id = "1";
      CommanditesRepository.findTypesByTournoi.mockRejectedValue(
        new Error("Erreur DB")
      );

      await PartenairesController.apiTypesCommandites(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: "Impossible de charger les types de commandites.",
      });
    });
  });

  describe("submit", () => {
    it("redirige vers succès si les données sont valides", async () => {
      req.body = {
        tournoi_id: "1",
        courriel: "test@email.com",
        appellation: "Mme",
        prenom: "Chaimae",
        nom: "Ziane",
        titre: "Directrice",
        nomEntreprise: "ABC Inc",
        adresse: "Ottawa",
        dateNaissance: "1990-01-01",
        telephone: "123456789",
        "type_commandite_ids[]": ["10", "11"],
      };

      PartenairesService.inscrirePartenaire.mockResolvedValue();

      await PartenairesController.submit(req, res);

      expect(PartenairesService.inscrirePartenaire).toHaveBeenCalledWith(req.body);
      expect(res.redirect).toHaveBeenCalledWith(
        "/partenaire?message=Inscription%20partenaire%20enregistr%C3%A9e%20avec%20succ%C3%A8s"
      );
    });

    it("redirige avec erreur si le service lance une erreur simple", async () => {
      req.body = {
        tournoi_id: "1",
      };

      PartenairesService.inscrirePartenaire.mockRejectedValue(
        new Error("Veuillez choisir un tournoi.")
      );

      await PartenairesController.submit(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/partenaire?error=Veuillez%20choisir%20un%20tournoi."
      );
    });

    it("redirige avec erreur encodée si aucun type n’est choisi", async () => {
      req.body = {
        tournoi_id: "1",
      };

      PartenairesService.inscrirePartenaire.mockRejectedValue(
        new Error("Veuillez choisir au moins un type de commandite.")
      );

      await PartenairesController.submit(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/partenaire?error=Veuillez%20choisir%20au%20moins%20un%20type%20de%20commandite."
      );
    });

    it("redirige avec erreur si le type de commandite est invalide", async () => {
      req.body = {
        tournoi_id: "1",
        courriel: "test@email.com",
        "type_commandite_ids[]": ["10"],
      };

      PartenairesService.inscrirePartenaire.mockRejectedValue(
        new Error("Type de commandite invalide.")
      );

      await PartenairesController.submit(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/partenaire?error=Type%20de%20commandite%20invalide."
      );
    });

    it("redirige avec erreur si le type ne correspond pas au tournoi", async () => {
      req.body = {
        tournoi_id: "1",
        courriel: "test@email.com",
        "type_commandite_ids[]": ["10"],
      };

      PartenairesService.inscrirePartenaire.mockRejectedValue(
        new Error(
          "Un type de commandite choisi ne correspond pas au tournoi."
        )
      );

      await PartenairesController.submit(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/partenaire?error=Un%20type%20de%20commandite%20choisi%20ne%20correspond%20pas%20au%20tournoi."
      );
    });

    it("redirige avec message convivial si doublon SQLite", async () => {
      req.body = {
        tournoi_id: "1",
        courriel: "test@email.com",
        "type_commandite_ids[]": ["10"],
      };

      PartenairesService.inscrirePartenaire.mockRejectedValue(
        new Error(
          "Vous avez déjà sélectionné ce type de commandite. Veuillez choisir un autre type."
        )
      );

      await PartenairesController.submit(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/partenaire?error=Vous%20avez%20d%C3%A9j%C3%A0%20s%C3%A9lectionn%C3%A9%20ce%20type%20de%20commandite.%20Veuillez%20choisir%20un%20autre%20type."
      );
    });

    it("redirige avec un message par défaut si l'erreur n'a pas de message", async () => {
      req.body = {
        tournoi_id: "1",
      };

      PartenairesService.inscrirePartenaire.mockRejectedValue({});

      await PartenairesController.submit(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/partenaire?error=Une%20erreur%20est%20survenue."
      );
    });
  });
});