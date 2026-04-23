import request from "supertest";
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";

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

import { createApp } from "../../app.js";
import TournoisRepository from "../../modules/tournois/tournois.repository.js";
import PartenairesService from "../../modules/partenaires/partenaires.service.js";
import CommanditesRepository from "../../modules/commandites/commandites.repository.js";

describe("Routes partenaires", () => {
  let app;

  beforeAll(async () => {
    app = await createApp();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /partenaire retourne la page", async () => {
    TournoisRepository.listOpen.mockResolvedValue([
      { id: 1, nom: "Golf Ottawa" },
    ]);

    const response = await request(app).get("/partenaire");

    expect(response.status).toBe(200);
    expect(TournoisRepository.listOpen).toHaveBeenCalled();
  });

  it("POST /partenaire redirige en succès", async () => {
    PartenairesService.inscrirePartenaire.mockResolvedValue();

    const response = await request(app)
      .post("/partenaire")
      .type("form")
      .send({
        tournoi_id: "1",
        courriel: "test@email.com",
        "type_commandite_ids[]": ["10"],
      });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe(
      "/partenaire?message=Inscription%20partenaire%20enregistr%C3%A9e%20avec%20succ%C3%A8s"
    );
    expect(PartenairesService.inscrirePartenaire).toHaveBeenCalled();
  });

  it("POST /partenaire redirige avec erreur si le service échoue", async () => {
    PartenairesService.inscrirePartenaire.mockRejectedValue(
      new Error("Veuillez choisir un tournoi.")
    );

    const response = await request(app)
      .post("/partenaire")
      .type("form")
      .send({
        courriel: "test@email.com",
        "type_commandite_ids[]": ["10"],
      });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe(
      "/partenaire?error=Veuillez%20choisir%20un%20tournoi."
    );
  });

  it("GET /api/tournois/:id/types-commandites retourne les types", async () => {
    CommanditesRepository.findTypesByTournoi.mockResolvedValue([
      { id: 10, nom: "Or" },
    ]);

    const response = await request(app).get(
      "/api/tournois/1/types-commandites"
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ id: 10, nom: "Or" }]);
  });

  it("GET /api/tournois/:id/types-commandites retourne 404 si id est absent de l’URL", async () => {
    const response = await request(app).get(
      "/api/tournois//types-commandites"
    );

    expect(response.status).toBe(404);
  });

  it("GET /api/tournois/:id/types-commandites retourne 500 si erreur serveur", async () => {
    CommanditesRepository.findTypesByTournoi.mockRejectedValue(
      new Error("Erreur DB")
    );

    const response = await request(app).get(
      "/api/tournois/1/types-commandites"
    );

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: "Impossible de charger les types de commandites.",
    });
  });
});