import { describe, it, expect, vi, beforeEach } from "vitest";
import PartenairesService from "../../modules/partenaires/partenaires.service.js";
import PartenairesRepository from "../../modules/partenaires/partenaires.repository.js";
import CommanditesRepository from "../../modules/commandites/commandites.repository.js";

vi.mock("../../modules/partenaires/partenaires.repository.js", () => ({
  default: {
    upsertPartenaire: vi.fn(),
  },
}));

vi.mock("../../modules/commandites/commandites.repository.js", () => ({
  default: {
    findTypeById: vi.fn(),
    countByType: vi.fn(),
    createCommandite: vi.fn(),
    addJoueurCommandite: vi.fn(),
  },
}));

describe("PartenairesService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("inscrit un partenaire avec succès", async () => {
    const form = {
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
      "type_commandite_ids[]": ["10"],
    };

    CommanditesRepository.findTypeById.mockResolvedValue({
      id: 10,
      tournoi_id: "1",
      nom: "Or",
      maxCommandites: 0,
      nbPlaces: 0,
      nbEquipes: 0,
    });

    PartenairesRepository.upsertPartenaire.mockResolvedValue(5);
    CommanditesRepository.createCommandite.mockResolvedValue(100);

    const result = await PartenairesService.inscrirePartenaire(form);

    expect(result).toBe(true);
  });

  it("rejette si tournoi_id manque", async () => {
    await expect(
      PartenairesService.inscrirePartenaire({})
    ).rejects.toThrow("Veuillez choisir un tournoi.");
  });

  it("rejette si aucun type choisi", async () => {
    const form = {
      tournoi_id: "1",
      courriel: "test@email.com",
      prenom: "Chaimae",
      nom: "Ziane",
      nomEntreprise: "ABC",
      adresse: "Ottawa",
      dateNaissance: "1990-01-01",
      telephone: "123",
    };

    await expect(
      PartenairesService.inscrirePartenaire(form)
    ).rejects.toThrow("Veuillez choisir au moins un type de commandite.");
  });
});