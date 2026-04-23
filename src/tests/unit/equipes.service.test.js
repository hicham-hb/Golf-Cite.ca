import { describe, it, expect, vi, beforeEach } from "vitest";
import EquipesService from "../../modules/equipes/equipes.service.js";
import EquipesRepository from "../../modules/equipes/equipes.repository.js";

vi.mock("../../modules/equipes/equipes.repository.js", () => ({
  default: {
    listAllForAdmin: vi.fn(),
    findById: vi.fn(),
    listMembers: vi.fn(),
    listMoveTargets: vi.fn(),
    findTournoiById: vi.fn(),
    countReservedTeamsByTournoi: vi.fn(),
    findByCode: vi.fn(),
    create: vi.fn(),
    unlinkInscriptionFromTeam: vi.fn(),
    removeMember: vi.fn(),
    addMember: vi.fn(),
    moveInscriptionToTeam: vi.fn(),
    deleteIfEmpty: vi.fn(),
    listAvailableForHome: vi.fn(),
  },
}));

describe("EquipesService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createReservedTeam", () => {
    it("crée une équipe réservée avec un code fourni par l’utilisateur", async () => {
      EquipesRepository.findTournoiById.mockResolvedValue({
        id: 1,
        inscriptionsOuvertes: 1,
        maxEquipesEmployes: 10,
      });
      EquipesRepository.countReservedTeamsByTournoi.mockResolvedValue(2);
      EquipesRepository.findByCode.mockResolvedValue(null);
      EquipesRepository.create.mockResolvedValue({
        id: 1,
        tournoi_id: 1,
        nom: "La cite",
        codeSecret: "ABC123",
        reservee: 1,
        creeParAdmin: 1,
        createur_id: 99,
      });

      const result = await EquipesService.createReservedTeam({
        tournoi_id: "1",
        nom: "  La cite  ",
        codeSecret: " abc123 ",
        createur_id: 99,
      });

      expect(EquipesRepository.findTournoiById).toHaveBeenCalledWith(1);
      expect(EquipesRepository.countReservedTeamsByTournoi).toHaveBeenCalledWith(1);
      expect(EquipesRepository.findByCode).toHaveBeenCalledWith(1, "ABC123");

      expect(EquipesRepository.create).toHaveBeenCalledWith({
        tournoi_id: 1,
        nom: "La cite",
        codeSecret: "ABC123",
        reservee: 1,
        creeParAdmin: 1,
        createur_id: 99,
      });

      expect(result).toEqual({
        id: 1,
        tournoi_id: 1,
        nom: "La cite",
        codeSecret: "ABC123",
        reservee: 1,
        creeParAdmin: 1,
        createur_id: 99,
      });
    });

    it("lance une erreur si le tournoi_id ou le nom est manquant", async () => {
      await expect(
        EquipesService.createReservedTeam({
          tournoi_id: "",
          nom: "",
          codeSecret: "ABC123",
          createur_id: 99,
        })
      ).rejects.toThrow("Tournoi et nom d’équipe obligatoires.");
    });

    it("lance une erreur si le createur_id est manquant", async () => {
      await expect(
        EquipesService.createReservedTeam({
          tournoi_id: "1",
          nom: "Equipe test",
          codeSecret: "ABC123",
        })
      ).rejects.toThrow("Créateur introuvable.");
    });

    it("lance une erreur si le tournoi est introuvable", async () => {
      EquipesRepository.findTournoiById.mockResolvedValue(null);

      await expect(
        EquipesService.createReservedTeam({
          tournoi_id: "1",
          nom: "Equipe test",
          codeSecret: "ABC123",
          createur_id: 99,
        })
      ).rejects.toThrow("Tournoi introuvable.");
    });

    it("lance une erreur si les inscriptions sont fermées", async () => {
      EquipesRepository.findTournoiById.mockResolvedValue({
        id: 1,
        inscriptionsOuvertes: 0,
        maxEquipesEmployes: 10,
      });

      await expect(
        EquipesService.createReservedTeam({
          tournoi_id: "1",
          nom: "Equipe test",
          codeSecret: "ABC123",
          createur_id: 99,
        })
      ).rejects.toThrow("Les inscriptions pour ce tournoi sont fermées.");
    });

    it("lance une erreur si le maximum d’équipes réservées est atteint", async () => {
      EquipesRepository.findTournoiById.mockResolvedValue({
        id: 1,
        inscriptionsOuvertes: 1,
        maxEquipesEmployes: 2,
      });
      EquipesRepository.countReservedTeamsByTournoi.mockResolvedValue(2);

      await expect(
        EquipesService.createReservedTeam({
          tournoi_id: "1",
          nom: "Equipe test",
          codeSecret: "ABC123",
          createur_id: 99,
        })
      ).rejects.toThrow(
        "Le nombre maximum d’équipes employées réservées pour ce tournoi est déjà atteint."
      );
    });

    it("lance une erreur si le code fourni existe déjà", async () => {
      EquipesRepository.findTournoiById.mockResolvedValue({
        id: 1,
        inscriptionsOuvertes: 1,
        maxEquipesEmployes: 10,
      });
      EquipesRepository.countReservedTeamsByTournoi.mockResolvedValue(1);
      EquipesRepository.findByCode.mockResolvedValue({ id: 99 });

      await expect(
        EquipesService.createReservedTeam({
          tournoi_id: "1",
          nom: "Equipe test",
          codeSecret: "ABC123",
          createur_id: 99,
        })
      ).rejects.toThrow("Ce code secret existe déjà pour ce tournoi.");

      expect(EquipesRepository.create).not.toHaveBeenCalled();
    });

    it("génère un code automatiquement si codeSecret est vide", async () => {
      EquipesRepository.findTournoiById.mockResolvedValue({
        id: 1,
        inscriptionsOuvertes: 1,
        maxEquipesEmployes: 10,
      });
      EquipesRepository.countReservedTeamsByTournoi.mockResolvedValue(1);
      EquipesRepository.findByCode.mockResolvedValue(null);
      EquipesRepository.create.mockImplementation(async (data) => ({
        id: 2,
        ...data,
      }));

      const result = await EquipesService.createReservedTeam({
        tournoi_id: "1",
        nom: "Equipe auto",
        codeSecret: "",
        createur_id: 99,
      });

      expect(EquipesRepository.findByCode).toHaveBeenCalled();

      const createArgs = EquipesRepository.create.mock.calls[0][0];

      expect(createArgs.tournoi_id).toBe(1);
      expect(createArgs.nom).toBe("Equipe auto");
      expect(createArgs.reservee).toBe(1);
      expect(createArgs.creeParAdmin).toBe(1);
      expect(createArgs.createur_id).toBe(99);
      expect(createArgs.codeSecret).toHaveLength(6);

      expect(result).toEqual({
        id: 2,
        tournoi_id: 1,
        nom: "Equipe auto",
        codeSecret: createArgs.codeSecret,
        reservee: 1,
        creeParAdmin: 1,
        createur_id: 99,
      });
    });
  });

  describe("moveMember", () => {
    it("déplace un joueur vers une autre équipe du même tournoi", async () => {
      EquipesRepository.findById
        .mockResolvedValueOnce({ id: 1, tournoi_id: 10 })
        .mockResolvedValueOnce({ id: 2, tournoi_id: 10 });

      await EquipesService.moveMember(1, 50, 2);

      expect(EquipesRepository.addMember).toHaveBeenCalledWith(2, 50);
      expect(EquipesRepository.moveInscriptionToTeam).toHaveBeenCalledWith(1, 2, 50);
      expect(EquipesRepository.removeMember).toHaveBeenCalledWith(1, 50);
    });

    it("lance une erreur si une équipe est introuvable", async () => {
      EquipesRepository.findById
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 2, tournoi_id: 10 });

      await expect(EquipesService.moveMember(1, 50, 2)).rejects.toThrow(
        "Équipe introuvable."
      );
    });

    it("lance une erreur si les équipes ne sont pas du même tournoi", async () => {
      EquipesRepository.findById
        .mockResolvedValueOnce({ id: 1, tournoi_id: 10 })
        .mockResolvedValueOnce({ id: 2, tournoi_id: 20 });

      await expect(EquipesService.moveMember(1, 50, 2)).rejects.toThrow(
        "Le joueur doit être déplacé vers une équipe du même tournoi."
      );
    });

    it("lance une erreur si l’équipe source et cible sont identiques", async () => {
      EquipesRepository.findById
        .mockResolvedValueOnce({ id: 1, tournoi_id: 10 })
        .mockResolvedValueOnce({ id: 1, tournoi_id: 10 });

      await expect(EquipesService.moveMember(1, 50, 1)).rejects.toThrow(
        "Veuillez choisir une autre équipe."
      );
    });

    it("lance une erreur claire si l’équipe cible est complète", async () => {
      EquipesRepository.findById
        .mockResolvedValueOnce({ id: 1, tournoi_id: 10 })
        .mockResolvedValueOnce({ id: 2, tournoi_id: 10 });

      EquipesRepository.addMember.mockRejectedValue(
        new Error("Equipe pleine: maximum 4 joueurs.")
      );

      await expect(EquipesService.moveMember(1, 50, 2)).rejects.toThrow(
        "Impossible de déplacer ce joueur : l’équipe cible est déjà complète (maximum 4 joueurs)."
      );
    });
  });

  describe("deleteIfEmpty", () => {
    it("supprime l’équipe si elle est vide", async () => {
      EquipesRepository.deleteIfEmpty.mockResolvedValue({ changes: 1 });

      await expect(EquipesService.deleteIfEmpty(1)).resolves.toBeUndefined();

      expect(EquipesRepository.deleteIfEmpty).toHaveBeenCalledWith(1);
    });

    it("lance une erreur si l’équipe contient encore des joueurs", async () => {
      EquipesRepository.deleteIfEmpty.mockResolvedValue({ changes: 0 });

      await expect(EquipesService.deleteIfEmpty(1)).rejects.toThrow(
        "Impossible de supprimer cette équipe : elle contient encore des joueurs."
      );
    });
  });

  describe("removeMember", () => {
    it("retire le membre de l’équipe et délier son inscription", async () => {
      await EquipesService.removeMember(1, 50);

      expect(EquipesRepository.unlinkInscriptionFromTeam).toHaveBeenCalledWith(1, 50);
      expect(EquipesRepository.removeMember).toHaveBeenCalledWith(1, 50);
    });
  });

  describe("listAllForAdmin", () => {
    it("retourne toutes les équipes pour l’admin", async () => {
      const data = [{ id: 1 }, { id: 2 }];
      EquipesRepository.listAllForAdmin.mockResolvedValue(data);

      const result = await EquipesService.listAllForAdmin();

      expect(EquipesRepository.listAllForAdmin).toHaveBeenCalled();
      expect(result).toEqual(data);
    });
  });

  describe("getEquipeForAdmin", () => {
    it("retourne une équipe par son id", async () => {
      const data = { id: 1, nom: "Equipe A" };
      EquipesRepository.findById.mockResolvedValue(data);

      const result = await EquipesService.getEquipeForAdmin(1);

      expect(EquipesRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(data);
    });
  });

  describe("listMembers", () => {
    it("retourne les membres d’une équipe", async () => {
      const data = [{ id: 10, nom: "Ali" }];
      EquipesRepository.listMembers.mockResolvedValue(data);

      const result = await EquipesService.listMembers(1);

      expect(EquipesRepository.listMembers).toHaveBeenCalledWith(1);
      expect(result).toEqual(data);
    });
  });

  describe("listMoveTargets", () => {
    it("retourne les équipes cibles possibles", async () => {
      const data = [{ id: 2, nom: "Equipe B" }];
      EquipesRepository.listMoveTargets.mockResolvedValue(data);

      const result = await EquipesService.listMoveTargets(1);

      expect(EquipesRepository.listMoveTargets).toHaveBeenCalledWith(1);
      expect(result).toEqual(data);
    });
  });

  describe("listAvailableForHome", () => {
    it("retourne les équipes disponibles pour la page d’accueil", async () => {
      const data = [{ id: 1, nom: "Equipe dispo" }];
      EquipesRepository.listAvailableForHome.mockResolvedValue(data);

      const result = await EquipesService.listAvailableForHome();

      expect(EquipesRepository.listAvailableForHome).toHaveBeenCalled();
      expect(result).toEqual(data);
    });
  });
});