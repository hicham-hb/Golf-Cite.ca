import { describe, it, expect, vi, beforeEach } from "vitest";
import EquipesController from "../../modules/equipes/equipes.controller.js";
import EquipesService from "../../modules/equipes/equipes.service.js";

vi.mock("../../modules/equipes/equipes.service.js", () => ({
  default: {
    createReservedTeam: vi.fn(),
    removeMember: vi.fn(),
    moveMember: vi.fn(),
    deleteIfEmpty: vi.fn(),
  },
}));

describe("EquipesController", () => {
  let req;
  let res;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      body: {
        tournoi_id: "1",
        nom: "La cite",
        codeSecret: "ABC123",
      },
      params: {
        equipeId: "10",
        utilisateurId: "50",
      },
      session: {
        user: {
          id: 99,
        },
      },
    };

    res = {
      redirect: vi.fn(),
    };
  });

  describe("createReserved", () => {
    it("redirige vers succès quand la création fonctionne", async () => {
      EquipesService.createReservedTeam.mockResolvedValue({ id: 1 });

      await EquipesController.createReserved(req, res);

      expect(EquipesService.createReservedTeam).toHaveBeenCalledWith({
        tournoi_id: "1",
        nom: "La cite",
        codeSecret: "ABC123",
        createur_id: 99,
      });

      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?okEquipe=reserved_team_created"
      );
    });

    it("redirige vers erreur si tournoi_id est absent", async () => {
      req.body.tournoi_id = "";

      await EquipesController.createReserved(req, res);

      expect(EquipesService.createReservedTeam).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?errorCreateEquipe=Tournoi%20et%20nom%20d%E2%80%99%C3%A9quipe%20obligatoires."
      );
    });

    it("redirige vers erreur si nom est absent", async () => {
      req.body.nom = "";

      await EquipesController.createReserved(req, res);

      expect(EquipesService.createReservedTeam).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?errorCreateEquipe=Tournoi%20et%20nom%20d%E2%80%99%C3%A9quipe%20obligatoires."
      );
    });

    it("redirige vers erreur si le service échoue", async () => {
      EquipesService.createReservedTeam.mockRejectedValue(
        new Error("Erreur de service")
      );

      await EquipesController.createReserved(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?errorCreateEquipe=Erreur%20de%20service"
      );
    });
  });

  describe("removeMember", () => {
    it("redirige vers succès si la suppression fonctionne", async () => {
      EquipesService.removeMember.mockResolvedValue();

      await EquipesController.removeMember(req, res);

      expect(EquipesService.removeMember).toHaveBeenCalledWith("10", "50");
      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?equipe=10&okEquipe=team_member_removed"
      );
    });

    it("redirige vers erreur si le service échoue", async () => {
      EquipesService.removeMember.mockRejectedValue(
        new Error("Suppression impossible")
      );

      await EquipesController.removeMember(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?equipe=10&errorMoveEquipe=Suppression%20impossible"
      );
    });
  });

  describe("moveMember", () => {
    beforeEach(() => {
      req.body.targetEquipeId = "20";
    });

    it("redirige vers succès si le déplacement fonctionne", async () => {
      EquipesService.moveMember.mockResolvedValue();

      await EquipesController.moveMember(req, res);

      expect(EquipesService.moveMember).toHaveBeenCalledWith("10", "50", "20");
      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?equipe=20&okEquipe=team_member_moved"
      );
    });

    it("redirige vers erreur si targetEquipeId est absent", async () => {
      req.body.targetEquipeId = "";

      await EquipesController.moveMember(req, res);

      expect(EquipesService.moveMember).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?equipe=10&errorMoveEquipe=Veuillez%20choisir%20une%20%C3%A9quipe%20de%20destination."
      );
    });

    it("redirige vers erreur si le service échoue", async () => {
      EquipesService.moveMember.mockRejectedValue(new Error("Équipe complète"));

      await EquipesController.moveMember(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?equipe=10&errorMoveEquipe=%C3%89quipe%20compl%C3%A8te"
      );
    });
  });

  describe("deleteIfEmpty", () => {
    it("redirige vers succès si l’équipe vide est supprimée", async () => {
      EquipesService.deleteIfEmpty.mockResolvedValue();

      await EquipesController.deleteIfEmpty(req, res);

      expect(EquipesService.deleteIfEmpty).toHaveBeenCalledWith("10");
      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?okEquipe=empty_team_deleted"
      );
    });

    it("redirige vers erreur si la suppression échoue", async () => {
      EquipesService.deleteIfEmpty.mockRejectedValue(
        new Error("Impossible de supprimer")
      );

      await EquipesController.deleteIfEmpty(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/equipes?errorDeleteEquipe=Impossible%20de%20supprimer"
      );
    });
  });
});