import express from "express";
import InscriptionsController from "./inscriptions.controller.js";

const router = express.Router();

// Route GET qui affiche la page d’inscription des utilisateurs au tournoi.
router.get("/inscription", InscriptionsController.page);

// Route POST qui traite le formulaire d’inscription d’un utilisateur au tournoi.
router.post("/inscription", InscriptionsController.submit);

export default router;