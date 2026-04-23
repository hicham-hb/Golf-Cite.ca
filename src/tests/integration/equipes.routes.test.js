import express from "express";
import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../middlewares/auth.middleware.js", () => ({
  requireAdmin: (req, res, next) => next(),
}));

vi.mock("../../modules/equipes/equipes.service.js", () => ({
  default: {
    createReservedTeam: vi.fn(),
    removeMember: vi.fn(),
    moveMember: vi.fn(),
    deleteIfEmpty: vi.fn(),
    listAvailableForHome: vi.fn(),
  },
}));

import router from "../../modules/equipes/equipes.routes.js";
import EquipesService from "../../modules/equipes/equipes.service.js";

describe("Equipes routes", () => {
  let app;

  beforeEach(() => {
    vi.clearAllMocks();

    app = express();
    app.use(express.urlencoded({ extended: true }));
    app.use(express.json());

    app.use((req, res, next) => {
      req.session = {
        user: {
          id: 99,
        },
      };
      next();
    });

    app.use(router);
  });

  describe("POST /admin/equipes/reservees", () => {
    it("redirige vers succès quand les données sont valides", async () => {
      EquipesService.createReservedTeam.mockResolvedValue({ id: 1 });

      const response = await request(app)
        .post("/admin/equipes/reservees")
        .type("form")
        .send({
          tournoi_id: "1",
          nom: "Equipe Test",
          codeSecret: "XYZ123",
        });

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?okEquipe=reserved_team_created"
      );

      expect(EquipesService.createReservedTeam).toHaveBeenCalledWith({
        tournoi_id: "1",
        nom: "Equipe Test",
        codeSecret: "XYZ123",
        createur_id: 99,
      });
    });

    it("redirige vers erreur quand tournoi_id est vide", async () => {
      const response = await request(app)
        .post("/admin/equipes/reservees")
        .type("form")
        .send({
          tournoi_id: "",
          nom: "Equipe Test",
          codeSecret: "XYZ123",
        });

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?errorCreateEquipe=Tournoi%20et%20nom%20d%E2%80%99%C3%A9quipe%20obligatoires."
      );
      expect(EquipesService.createReservedTeam).not.toHaveBeenCalled();
    });

    it("redirige vers erreur quand nom est vide", async () => {
      const response = await request(app)
        .post("/admin/equipes/reservees")
        .type("form")
        .send({
          tournoi_id: "1",
          nom: "",
          codeSecret: "XYZ123",
        });

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?errorCreateEquipe=Tournoi%20et%20nom%20d%E2%80%99%C3%A9quipe%20obligatoires."
      );
      expect(EquipesService.createReservedTeam).not.toHaveBeenCalled();
    });

    it("redirige vers erreur si le service échoue", async () => {
      EquipesService.createReservedTeam.mockRejectedValue(
        new Error("Erreur de service")
      );

      const response = await request(app)
        .post("/admin/equipes/reservees")
        .type("form")
        .send({
          tournoi_id: "1",
          nom: "Equipe Test",
          codeSecret: "XYZ123",
        });

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?errorCreateEquipe=Erreur%20de%20service"
      );
    });
  });

  describe("POST /admin/equipes/:equipeId/members/:utilisateurId/remove", () => {
    it("redirige vers succès si le membre est supprimé", async () => {
      EquipesService.removeMember.mockResolvedValue();

      const response = await request(app).post(
        "/admin/equipes/10/members/50/remove"
      );

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?equipe=10&okEquipe=team_member_removed"
      );
      expect(EquipesService.removeMember).toHaveBeenCalledWith("10", "50");
    });

    it("redirige vers erreur si le service échoue", async () => {
      EquipesService.removeMember.mockRejectedValue(
        new Error("Suppression impossible")
      );

      const response = await request(app).post(
        "/admin/equipes/10/members/50/remove"
      );

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?equipe=10&errorMoveEquipe=Suppression%20impossible"
      );
    });
  });

  describe("POST /admin/equipes/:equipeId/members/:utilisateurId/move", () => {
    it("redirige vers succès si le déplacement fonctionne", async () => {
      EquipesService.moveMember.mockResolvedValue();

      const response = await request(app)
        .post("/admin/equipes/10/members/50/move")
        .type("form")
        .send({
          targetEquipeId: "20",
        });

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?equipe=20&okEquipe=team_member_moved"
      );
      expect(EquipesService.moveMember).toHaveBeenCalledWith("10", "50", "20");
    });

    it("redirige vers erreur si targetEquipeId est absent", async () => {
      const response = await request(app)
        .post("/admin/equipes/10/members/50/move")
        .type("form")
        .send({
          targetEquipeId: "",
        });

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?equipe=10&errorMoveEquipe=Veuillez%20choisir%20une%20%C3%A9quipe%20de%20destination."
      );
      expect(EquipesService.moveMember).not.toHaveBeenCalled();
    });

    it("redirige vers erreur si le service échoue", async () => {
      EquipesService.moveMember.mockRejectedValue(new Error("Équipe complète"));

      const response = await request(app)
        .post("/admin/equipes/10/members/50/move")
        .type("form")
        .send({
          targetEquipeId: "20",
        });

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?equipe=10&errorMoveEquipe=%C3%89quipe%20compl%C3%A8te"
      );
    });
  });

  describe("POST /admin/equipes/:equipeId/delete", () => {
    it("redirige vers succès si l’équipe vide est supprimée", async () => {
      EquipesService.deleteIfEmpty.mockResolvedValue();

      const response = await request(app).post("/admin/equipes/10/delete");

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?okEquipe=empty_team_deleted"
      );
      expect(EquipesService.deleteIfEmpty).toHaveBeenCalledWith("10");
    });

    it("redirige vers erreur si la suppression échoue", async () => {
      EquipesService.deleteIfEmpty.mockRejectedValue(
        new Error("Impossible de supprimer")
      );

      const response = await request(app).post("/admin/equipes/10/delete");

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "/admin/equipes?errorDeleteEquipe=Impossible%20de%20supprimer"
      );
    });
  });

  describe("GET /api/equipes/disponibles", () => {
    it("retourne la liste des équipes disponibles en JSON", async () => {
      const fakeList = [
        { id: 1, nom: "Equipe A" },
        { id: 2, nom: "Equipe B" },
      ];

      EquipesService.listAvailableForHome.mockResolvedValue(fakeList);

      const response = await request(app).get("/api/equipes/disponibles");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(fakeList);
      expect(EquipesService.listAvailableForHome).toHaveBeenCalled();
    });
  });
});