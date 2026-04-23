import request from "supertest";
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";

vi.mock("../../modules/inscriptions/inscriptions.service.js", () => ({
  default: {
    getTournoisOuverts: vi.fn(),
    inscrireEmployeRetraite: vi.fn(),
  },
}));

import { createApp } from "../../app.js";
import InscriptionsService from "../../modules/inscriptions/inscriptions.service.js";

describe("Routes inscriptions", () => {
  let app;

  beforeAll(async () => {
    app = await createApp();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /inscription affiche la page", async () => {
    InscriptionsService.getTournoisOuverts.mockResolvedValue([
      { id: 1, nom: "Golf Ottawa" },
    ]);

    const response = await request(app).get("/inscription");

    expect(response.status).toBe(200);
    expect(InscriptionsService.getTournoisOuverts).toHaveBeenCalled();
  });

  it("POST /inscription affiche un succès si inscription réussie", async () => {
    InscriptionsService.inscrireEmployeRetraite.mockResolvedValue();
    InscriptionsService.getTournoisOuverts.mockResolvedValue([
      { id: 1, nom: "Golf Ottawa" },
    ]);

    const response = await request(app)
      .post("/inscription")
      .type("form")
      .send({
        nom: "Chaimae",
        courriel: "test@email.com",
        tournoi_id: "1",
      });

    expect(response.status).toBe(200);
    expect(InscriptionsService.inscrireEmployeRetraite).toHaveBeenCalled();
  });

  it("POST /inscription affiche une erreur si le service échoue", async () => {
    InscriptionsService.inscrireEmployeRetraite.mockRejectedValue(
      new Error("Equipe pleine")
    );
    InscriptionsService.getTournoisOuverts.mockResolvedValue([
      { id: 1, nom: "Golf Ottawa" },
    ]);

    const response = await request(app)
      .post("/inscription")
      .type("form")
      .send({
        nom: "Chaimae",
        courriel: "test@email.com",
        tournoi_id: "1",
      });

    expect(response.status).toBe(200);
    expect(InscriptionsService.inscrireEmployeRetraite).toHaveBeenCalled();
  });
});