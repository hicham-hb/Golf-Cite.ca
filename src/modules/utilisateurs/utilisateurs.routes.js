import express from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import UtilisateursController from "./utilisateurs.controller.js";

const router = express.Router();

// Page admin panel (liste + formulaire)
router.get("/admin", requireAdmin, UtilisateursController.pageAdmin);

// Créer un admin
router.post("/admin/create-admin", requireAdmin, UtilisateursController.createAdmin);

// Supprimer un utilisateur
router.post("/admin/delete/:id", requireAdmin, UtilisateursController.deleteUser);

export default router;
