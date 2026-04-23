import { describe, it, expect, vi, beforeEach } from "vitest";
import InscriptionsService from "../../modules/inscriptions/inscriptions.service.js";
import UtilisateursRepo from "../../modules/utilisateurs/utilisateurs.repository.js";
import TournoisService from "../../modules/tournois/tournois.service.js";
import EquipesRepo from "../../modules/equipes/equipes.repository.js";
import InscriptionsRepo from "../../modules/inscriptions/inscriptions.repository.js";

vi.mock("../../modules/utilisateurs/utilisateurs.repository.js", () => ({
  default: {
    create: vi.fn(),
  },
}));

vi.mock("../../modules/tournois/tournois.service.js", () => ({
  default: {
    listOpen: vi.fn(),
  },
}));

vi.mock("../../modules/equipes/equipes.repository.js", () => ({
  default: {
    create: vi.fn(),
    addMember: vi.fn(),
    findByCode: vi.fn(),
  },
}));

vi.mock("../../modules/inscriptions/inscriptions.repository.js", () => ({
  default: {
    create: vi.fn(),
  },
}));

describe("InscriptionsService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getTournoisOuverts", () => {
    it("retourne la liste des tournois ouverts", async () => {
      const tournois = [
        { id: 1, nom: "Golf Ottawa" },
        { id: 2, nom: "Golf Toronto" },
      ];

      TournoisService.listOpen.mockResolvedValue(tournois);

      const result = await InscriptionsService.getTournoisOuverts();

      expect(TournoisService.listOpen).toHaveBeenCalled();
      expect(result).toEqual(tournois);
    });
  });

  describe("inscrireEmployeRetraite", () => {
    it("crée un utilisateur, crée une équipe, ajoute le membre et crée l’inscription", async () => {
      UtilisateursRepo.create.mockResolvedValue(10);
      EquipesRepo.create.mockResolvedValue(20);
      EquipesRepo.addMember.mockResolvedValue();
      InscriptionsRepo.create.mockResolvedValue(30);

      const form = {
        courriel: " TEST@EMAIL.COM ",
        appellation: "Mme",
        prenom: "Chaimae",
        nom: "Ziane",
        adresse: "Ottawa",
        dateNaissance: "1990-01-01",
        telephone: "123456789",
        tournoi_id: "1",
        optionEquipe: "creer",
        nomEquipe: "  Team Golf  ",
      };

      const result = await InscriptionsService.inscrireEmployeRetraite(form);

      expect(UtilisateursRepo.create).toHaveBeenCalledWith({
        role: "EMPLOYE_RETRAITE",
        courriel: "test@email.com",
        appellation: "Mme",
        prenom: "Chaimae",
        nom: "Ziane",
        titre: null,
        nomEntreprise: null,
        adresse: "Ottawa",
        dateNaissance: "1990-01-01",
        telephone: "123456789",
        motdepasse_hash: null,
      });

      expect(EquipesRepo.create).toHaveBeenCalled();

      const equipeArgs = EquipesRepo.create.mock.calls[0][0];
      expect(equipeArgs.tournoi_id).toBe("1");
      expect(equipeArgs.nom).toBe("Team Golf");
      expect(equipeArgs.reservee).toBe(0);
      expect(equipeArgs.creeParAdmin).toBe(0);
      expect(equipeArgs.codeSecret).toHaveLength(6);

      expect(EquipesRepo.addMember).toHaveBeenCalledWith(20, 10);

      expect(InscriptionsRepo.create).toHaveBeenCalledWith({
        tournoi_id: "1",
        utilisateur_id: 10,
        equipe_id: 20,
      });

      expect(result).toBe(true);
    });

    it("rejoint une équipe existante avec un code secret valide", async () => {
      UtilisateursRepo.create.mockResolvedValue(10);
      EquipesRepo.findByCode.mockResolvedValue({ id: 99 });
      EquipesRepo.addMember.mockResolvedValue();
      InscriptionsRepo.create.mockResolvedValue(30);

      const form = {
        courriel: "join@email.com",
        appellation: "M.",
        prenom: "Ali",
        nom: "Test",
        adresse: "Montreal",
        dateNaissance: "1988-05-10",
        telephone: "555555555",
        tournoi_id: "1",
        optionEquipe: "rejoindre",
        codeSecret: " abc123 ",
      };

      const result = await InscriptionsService.inscrireEmployeRetraite(form);

      expect(UtilisateursRepo.create).toHaveBeenCalled();
      expect(EquipesRepo.findByCode).toHaveBeenCalledWith("1", "ABC123");
      expect(EquipesRepo.addMember).toHaveBeenCalledWith(99, 10);

      expect(InscriptionsRepo.create).toHaveBeenCalledWith({
        tournoi_id: "1",
        utilisateur_id: 10,
        equipe_id: 99,
      });

      expect(result).toBe(true);
    });

    it("lance une erreur si le code secret est invalide", async () => {
      UtilisateursRepo.create.mockResolvedValue(10);
      EquipesRepo.findByCode.mockResolvedValue(null);

      const form = {
        courriel: "join@email.com",
        appellation: "M.",
        prenom: "Ali",
        nom: "Test",
        adresse: "Montreal",
        dateNaissance: "1988-05-10",
        telephone: "555555555",
        tournoi_id: "1",
        optionEquipe: "rejoindre",
        codeSecret: "BAD999",
      };

      await expect(
        InscriptionsService.inscrireEmployeRetraite(form)
      ).rejects.toThrow("Code secret invalide.");

      expect(EquipesRepo.addMember).not.toHaveBeenCalled();
      expect(InscriptionsRepo.create).not.toHaveBeenCalled();
    });

    it("crée une inscription sans équipe si aucune option d’équipe n’est choisie", async () => {
      UtilisateursRepo.create.mockResolvedValue(10);
      InscriptionsRepo.create.mockResolvedValue(30);

      const form = {
        courriel: "solo@email.com",
        appellation: "Mme",
        prenom: "Sara",
        nom: "Solo",
        adresse: "Ottawa",
        dateNaissance: "1995-03-03",
        telephone: "777777777",
        tournoi_id: "2",
        optionEquipe: "",
      };

      const result = await InscriptionsService.inscrireEmployeRetraite(form);

      expect(EquipesRepo.create).not.toHaveBeenCalled();
      expect(EquipesRepo.findByCode).not.toHaveBeenCalled();
      expect(EquipesRepo.addMember).not.toHaveBeenCalled();

      expect(InscriptionsRepo.create).toHaveBeenCalledWith({
        tournoi_id: "2",
        utilisateur_id: 10,
        equipe_id: null,
      });

      expect(result).toBe(true);
    });

    it("crée un nom d’équipe automatique si nomEquipe est vide", async () => {
      UtilisateursRepo.create.mockResolvedValue(10);
      EquipesRepo.create.mockResolvedValue(20);
      EquipesRepo.addMember.mockResolvedValue();
      InscriptionsRepo.create.mockResolvedValue(30);

      const form = {
        courriel: "auto@email.com",
        appellation: "Mme",
        prenom: "Nora",
        nom: "Auto",
        adresse: "Quebec",
        dateNaissance: "1992-02-02",
        telephone: "999999999",
        tournoi_id: "1",
        optionEquipe: "creer",
        nomEquipe: "   ",
      };

      await InscriptionsService.inscrireEmployeRetraite(form);

      const equipeArgs = EquipesRepo.create.mock.calls[0][0];

      expect(equipeArgs.nom.startsWith("Equipe-")).toBe(true);
      expect(equipeArgs.codeSecret).toHaveLength(6);
    });
  });
});