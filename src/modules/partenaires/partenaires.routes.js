import express from "express";
import PartenairesController from "./partenaires.controller.js";
import { requireAdmin } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Route GET qui affiche la page d’inscription des partenaires avec les tournois disponibles.
router.get("/partenaire", PartenairesController.page);

// Route POST qui traite le formulaire d’inscription d’un partenaire.
router.post("/partenaire", PartenairesController.submit);

// Route API qui retourne les types de commandites associés à un tournoi donné.
router.get("/api/tournois/:id/types-commandites", PartenairesController.apiTypesCommandites);

// Route admin pour supprimer un commanditaire.
router.post("/admin/partenaires/delete/:id", requireAdmin, PartenairesController.deletePartenaire);

export default router;