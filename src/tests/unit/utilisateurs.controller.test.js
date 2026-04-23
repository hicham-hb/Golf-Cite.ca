import { describe, it, expect, vi, beforeEach } from "vitest";
import UtilisateursController from "../../modules/utilisateurs/utilisateurs.controller.js";
import UtilisateursService from "../../modules/utilisateurs/utilisateurs.service.js";

vi.mock("../../modules/utilisateurs/utilisateurs.service.js", () => ({
  default: {
    createAdmin: vi.fn(),
    deleteUser: vi.fn(),
  },
}));

describe("UtilisateursController", () => {
  let req;
  let res;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      body: {
        courriel: "admin@test.com",
        prenom: "Admin",
        nom: "User",
      },
      params: {
        id: "5",
      },
      session: {
        user: {
          id: 1,
        },
      },
    };

    res = {
      redirect: vi.fn(),
    };
  });

  describe("pageAdmin", () => {
    it("redirige vers la page gestion des administrateurs", async () => {
      await UtilisateursController.pageAdmin(req, res);

      expect(res.redirect).toHaveBeenCalledWith("/admin/administrateurs");
    });
  });

  describe("createAdmin", () => {
    it("redirige avec succès si l’admin est créé", async () => {
      UtilisateursService.createAdmin.mockResolvedValue();

      await UtilisateursController.createAdmin(req, res);

      expect(UtilisateursService.createAdmin).toHaveBeenCalledWith(req.body);
      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/administrateurs?okAdmin=admin_created"
      );
    });

    it("redirige avec erreur si la création échoue", async () => {
      UtilisateursService.createAdmin.mockRejectedValue(
        new Error("Erreur création admin")
      );

      await UtilisateursController.createAdmin(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/administrateurs?errorAdmin=Erreur%20cr%C3%A9ation%20admin"
      );
    });
  });

  describe("deleteUser", () => {
    it("redirige avec succès si l’utilisateur est supprimé", async () => {
      UtilisateursService.deleteUser.mockResolvedValue();

      await UtilisateursController.deleteUser(req, res);

      expect(UtilisateursService.deleteUser).toHaveBeenCalledWith("5", 1);
      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/administrateurs?okAdmin=user_deleted"
      );
    });

    it("redirige avec erreur si la suppression échoue", async () => {
      UtilisateursService.deleteUser.mockRejectedValue(
        new Error("Suppression refusée")
      );

      await UtilisateursController.deleteUser(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "/admin/administrateurs?errorAdmin=Suppression%20refus%C3%A9e"
      );
    });
  });
});