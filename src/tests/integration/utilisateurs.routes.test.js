import request from "supertest";
import { describe, it, expect, vi, beforeAll } from "vitest";

vi.mock("../../middlewares/auth.middleware.js", () => ({
  requireAdmin: (req, res, next) => next(),
}));

vi.mock("../../modules/utilisateurs/utilisateurs.service.js", () => ({
  default: {
    createAdmin: vi.fn(),
    deleteUser: vi.fn(),
  },
}));

import { createApp } from "../../app.js";

describe("Routes utilisateurs", () => {
  let app;

  beforeAll(async () => {
    app = await createApp();
  });

  it("GET /admin redirige vers admin section", async () => {
    const response = await request(app).get("/admin");
    expect(response.status).toBe(302);
  });

  it("POST /admin/create-admin fonctionne", async () => {
    const response = await request(app)
      .post("/admin/create-admin")
      .type("form")
      .send({ courriel: "admin@test.com" });

    expect(response.status).toBe(302);
  });

  it("POST /admin/delete/:id fonctionne", async () => {
    const response = await request(app)
      .post("/admin/delete/5");

    expect(response.status).toBe(302);
  });
});