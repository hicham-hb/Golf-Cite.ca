import express from "express";
import AuthController from "./auth.controller.js";

const router = express.Router();

// Route GET qui affiche la page de connexion des utilisateurs.
router.get("/auth", AuthController.page);

// Route POST qui traite la connexion de l’utilisateur en vérifiant ses identifiants.
router.post("/auth/login", AuthController.login);

// Route POST qui permet de déconnecter l’utilisateur de l’application.
router.post("/auth/logout", AuthController.logout);

export default router;