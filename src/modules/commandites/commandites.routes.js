import express from "express";
import CommanditesController from "./commandites.controller.js";

const router = express.Router();

// API JSON (pour partenaire.js)
router.get("/api/type-commandites/:tournoiId", CommanditesController.typesByTournoi);

// Admin - créer un type de commandite
router.post("/admin/commandites/types", CommanditesController.createType);

// Admin - supprimer un type de commandite
router.post("/admin/commandites/types/:id/delete", CommanditesController.deleteType);

export default router;