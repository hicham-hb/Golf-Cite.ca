import { describe, it, expect, vi, beforeEach } from "vitest";
import PartenairesRepository from "../../modules/partenaires/partenaires.repository.js";
import { all, get, run } from "../../db/db.js";

vi.mock("../../db/db.js", () => ({
  all: vi.fn(),
  get: vi.fn(),
  run: vi.fn(),
}));

describe("PartenairesRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("findByEmail", () => {
    it("retourne null si courriel vide", async () => {
      const result = await PartenairesRepository.findByEmail("");

      expect(result).toBeNull();
      expect(get).not.toHaveBeenCalled();
    });

    it("normalise le courriel avant la recherche", async () => {
      const fakeUser = { id: 1, courriel: "test@email.com" };
      get.mockResolvedValue(fakeUser);

      const result = await PartenairesRepository.findByEmail("  TEST@EMAIL.COM ");

      expect(get).toHaveBeenCalledWith(
        `
      SELECT *
      FROM utilisateurs
      WHERE courriel = ?
      `,
        ["test@email.com"]
      );
      expect(result).toEqual(fakeUser);
    });
  });

  describe("findById", () => {
    it("retourne l'utilisateur par id", async () => {
      const fakeUser = { id: 5, prenom: "Chaimae" };
      get.mockResolvedValue(fakeUser);

      const result = await PartenairesRepository.findById(5);

      expect(get).toHaveBeenCalledWith(
        `
      SELECT *
      FROM utilisateurs
      WHERE id = ?
      `,
        [5]
      );
      expect(result).toEqual(fakeUser);
    });
  });

  describe("upsertPartenaire", () => {
    it("rejette si courriel absent", async () => {
      await expect(
        PartenairesRepository.upsertPartenaire({
          courriel: "",
          prenom: "Chaimae",
          nom: "Ziane",
          adresse: "Ottawa",
          dateNaissance: "1990-01-01",
          telephone: "123456789",
        })
      ).rejects.toThrow("Courriel obligatoire.");
    });

    it("rejette si prénom absent", async () => {
      vi.spyOn(PartenairesRepository, "findByEmail").mockResolvedValue(null);

      await expect(
        PartenairesRepository.upsertPartenaire({
          courriel: "test@email.com",
          prenom: "",
          nom: "Ziane",
          adresse: "Ottawa",
          dateNaissance: "1990-01-01",
          telephone: "123456789",
        })
      ).rejects.toThrow("Prénom obligatoire.");
    });

    it("rejette si nom absent", async () => {
      vi.spyOn(PartenairesRepository, "findByEmail").mockResolvedValue(null);

      await expect(
        PartenairesRepository.upsertPartenaire({
          courriel: "test@email.com",
          prenom: "Chaimae",
          nom: "",
          adresse: "Ottawa",
          dateNaissance: "1990-01-01",
          telephone: "123456789",
        })
      ).rejects.toThrow("Nom obligatoire.");
    });

    it("rejette si adresse absente", async () => {
      vi.spyOn(PartenairesRepository, "findByEmail").mockResolvedValue(null);

      await expect(
        PartenairesRepository.upsertPartenaire({
          courriel: "test@email.com",
          prenom: "Chaimae",
          nom: "Ziane",
          adresse: "",
          dateNaissance: "1990-01-01",
          telephone: "123456789",
        })
      ).rejects.toThrow("Adresse obligatoire.");
    });

    it("rejette si date de naissance absente", async () => {
      vi.spyOn(PartenairesRepository, "findByEmail").mockResolvedValue(null);

      await expect(
        PartenairesRepository.upsertPartenaire({
          courriel: "test@email.com",
          prenom: "Chaimae",
          nom: "Ziane",
          adresse: "Ottawa",
          dateNaissance: "",
          telephone: "123456789",
        })
      ).rejects.toThrow("Date de naissance obligatoire.");
    });

    it("rejette si téléphone absent", async () => {
      vi.spyOn(PartenairesRepository, "findByEmail").mockResolvedValue(null);

      await expect(
        PartenairesRepository.upsertPartenaire({
          courriel: "test@email.com",
          prenom: "Chaimae",
          nom: "Ziane",
          adresse: "Ottawa",
          dateNaissance: "1990-01-01",
          telephone: "",
        })
      ).rejects.toThrow("Téléphone obligatoire.");
    });

    it("insère un nouveau partenaire si inexistant", async () => {
      vi.spyOn(PartenairesRepository, "findByEmail").mockResolvedValue(null);

      run.mockResolvedValue({ lastID: 25 });

      const result = await PartenairesRepository.upsertPartenaire({
        courriel: "  TEST@EMAIL.COM ",
        appellation: " Mme ",
        prenom: " Chaimae ",
        nom: " Ziane ",
        titre: " Directrice ",
        nomEntreprise: " ABC Inc ",
        adresse: " Ottawa ",
        dateNaissance: " 1990-01-01 ",
        telephone: " 123456789 ",
      });

      expect(run).toHaveBeenCalledWith(
        `
        INSERT INTO utilisateurs
        (
          role,
          courriel,
          appellation,
          prenom,
          nom,
          titre,
          nomEntreprise,
          adresse,
          dateNaissance,
          telephone,
          motdepasse_hash
        )
        VALUES ('PARTENAIRE', ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
        `,
        [
          "test@email.com",
          "Mme",
          "Chaimae",
          "Ziane",
          "Directrice",
          "ABC Inc",
          "Ottawa",
          "1990-01-01",
          "123456789",
        ]
      );

      expect(result).toBe(25);
    });

    it("met à jour un partenaire existant", async () => {
      vi.spyOn(PartenairesRepository, "findByEmail").mockResolvedValue({
        id: 8,
        courriel: "test@email.com",
      });

      run.mockResolvedValue({});

      const result = await PartenairesRepository.upsertPartenaire({
        courriel: "test@email.com",
        appellation: "Mme",
        prenom: "Chaimae",
        nom: "Ziane",
        titre: "Directrice",
        nomEntreprise: "ABC Inc",
        adresse: "Ottawa",
        dateNaissance: "1990-01-01",
        telephone: "123456789",
      });

      expect(run).toHaveBeenCalledWith(
        `
      UPDATE utilisateurs
      SET role = 'PARTENAIRE',
          appellation = ?,
          prenom = ?,
          nom = ?,
          titre = ?,
          nomEntreprise = ?,
          adresse = ?,
          dateNaissance = ?,
          telephone = ?
      WHERE id = ?
      `,
        [
          "Mme",
          "Chaimae",
          "Ziane",
          "Directrice",
          "ABC Inc",
          "Ottawa",
          "1990-01-01",
          "123456789",
          8,
        ]
      );

      expect(result).toBe(8);
    });

    it("convertit certains champs optionnels en null", async () => {
      vi.spyOn(PartenairesRepository, "findByEmail").mockResolvedValue(null);

      run.mockResolvedValue({ lastID: 99 });

      await PartenairesRepository.upsertPartenaire({
        courriel: "test@email.com",
        appellation: "   ",
        prenom: "Chaimae",
        nom: "Ziane",
        titre: "   ",
        nomEntreprise: "   ",
        adresse: "Ottawa",
        dateNaissance: "1990-01-01",
        telephone: "123456789",
      });

      expect(run).toHaveBeenCalledWith(
        `
        INSERT INTO utilisateurs
        (
          role,
          courriel,
          appellation,
          prenom,
          nom,
          titre,
          nomEntreprise,
          adresse,
          dateNaissance,
          telephone,
          motdepasse_hash
        )
        VALUES ('PARTENAIRE', ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
        `,
        [
          "test@email.com",
          null,
          "Chaimae",
          "Ziane",
          null,
          null,
          "Ottawa",
          "1990-01-01",
          "123456789",
        ]
      );
    });
  });

  describe("listAdminPartenaires", () => {
    it("retourne la liste des partenaires", async () => {
      const fakeRows = [
        {
          id: 1,
          prenom: "Chaimae",
          nom: "Ziane",
          courriel: "test@email.com",
          telephone: "123456789",
          nomEntreprise: "ABC Inc",
        },
      ];

      all.mockResolvedValue(fakeRows);

      const result = await PartenairesRepository.listAdminPartenaires();

      expect(all).toHaveBeenCalledWith(
        `
      SELECT DISTINCT
        u.id,
        u.prenom,
        u.nom,
        u.courriel,
        u.telephone,
        u.nomEntreprise
      FROM utilisateurs u
      JOIN commandites c ON c.partenaire_id = u.id
      WHERE u.role = 'PARTENAIRE'
      ORDER BY u.nomEntreprise, u.nom, u.prenom
      `
      );

      expect(result).toEqual(fakeRows);
    });
  });

  describe("listCommanditesByPartenaire", () => {
    it("retourne les commandites d'un partenaire", async () => {
      const fakeRows = [
        {
          id: 1,
          tournoiNom: "Golf Ottawa",
          dateTournoi: "2026-06-01",
          commanditeNom: "Or",
          prix: 1000,
          nbPlaces: 2,
          maxCommandites: 5,
        },
      ];

      all.mockResolvedValue(fakeRows);

      const result = await PartenairesRepository.listCommanditesByPartenaire(5);

      expect(all).toHaveBeenCalledWith(
        `
      SELECT
        c.id,
        t.nom AS tournoiNom,
        t.dateTournoi,
        tc.nom AS commanditeNom,
        tc.prix,
        tc.nbPlaces,
        tc.maxCommandites
      FROM commandites c
      JOIN type_commandites tc ON tc.id = c.type_commandite_id
      JOIN tournois t ON t.id = tc.tournoi_id
      WHERE c.partenaire_id = ?
      ORDER BY t.dateTournoi DESC, tc.nom
      `,
        [5]
      );

      expect(result).toEqual(fakeRows);
    });
  });

  describe("listJoueursByPartenaire", () => {
    it("retourne les joueurs liés au partenaire", async () => {
      const fakeRows = [
        {
          id: 1,
          prenom: "Ali",
          nom: "Ben",
          telephone: "111",
          courrielPro: "ali@test.com",
          commanditeNom: "Or",
        },
      ];

      all.mockResolvedValue(fakeRows);

      const result = await PartenairesRepository.listJoueursByPartenaire(5);

      expect(all).toHaveBeenCalledWith(
        `
      SELECT
        jc.id,
        jc.prenom,
        jc.nom,
        jc.telephone,
        jc.courrielPro,
        tc.nom AS commanditeNom
      FROM joueurs_commandites jc
      JOIN commandites c ON c.id = jc.commandite_id
      JOIN type_commandites tc ON tc.id = c.type_commandite_id
      WHERE c.partenaire_id = ?
      ORDER BY tc.nom, jc.nom, jc.prenom
      `,
        [5]
      );

      expect(result).toEqual(fakeRows);
    });
  });
});