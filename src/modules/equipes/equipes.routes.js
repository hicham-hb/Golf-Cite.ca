import express from "express";
import EquipesController from "./equipes.controller.js";
import EquipesService from "./equipes.service.js";
import { requireAdmin } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// créer une équipe réservée
router.post("/admin/equipes/reservees", requireAdmin, EquipesController.createReserved);

// supprimer un membre
router.post(
  "/admin/equipes/:equipeId/members/:utilisateurId/remove",
  requireAdmin,
  EquipesController.removeMember
);

// déplacer un membre
router.post(
  "/admin/equipes/:equipeId/members/:utilisateurId/move",
  requireAdmin,
  EquipesController.moveMember
);

// supprimer une équipe vide
router.post(
  "/admin/equipes/:equipeId/delete",
  requireAdmin,
  EquipesController.deleteIfEmpty
);

// équipes disponibles page accueil
router.get("/api/equipes/disponibles", async (req, res) => {
  const list = await EquipesService.listAvailableForHome();
  return res.json(list);
});

export default router;