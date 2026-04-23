import express from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import TournoisController from "./tournois.controller.js";
import TournoisService from "./tournois.service.js";

const router = express.Router();

/* Formate le nom du tournoi en mettant la première lettre de chaque mot en majuscule */
function formatNomTournoi(nom) {
  return nom
    .toLowerCase()
    .split(" ")
    .filter(w => w.trim() !== "")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// Route API pour récupérer la liste des tournois
router.get("/api/tournois", TournoisController.apiList);

// Route pour créer un tournoi
router.post("/admin/tournois", requireAdmin, async (req, res) => {
  try {
    const { nom, dateTournoi, maxEquipesEmployes } = req.body;
    const max = Number(maxEquipesEmployes ?? 0);

    await TournoisService.create({
      nom: formatNomTournoi((nom || "").trim()),
      dateTournoi,
      maxEquipesEmployes: Number.isNaN(max) ? 0 : max,
    });

    return res.redirect("/admin/tournois?okTournoi=tournoi_created");
  } catch (e) {
    console.error("Erreur création tournoi:", e);

    return res.redirect(
      "/admin/tournois?errorTournoi=" +
      encodeURIComponent("Erreur lors de la création du tournoi.")
    );
  }
});

// Route pour ouvrir les inscriptions
router.post("/admin/tournois/:id/open", requireAdmin, async (req, res) => {
  try {
    await TournoisService.open(req.params.id);
    return res.redirect("/admin/tournois?okTournoi=tournoi_opened");
  } catch (e) {
    console.error("Erreur open tournoi:", e);

    return res.redirect(
      "/admin/tournois?errorTournoi=" +
      encodeURIComponent("Erreur lors de l'ouverture des inscriptions.")
    );
  }
});

// Route pour fermer les inscriptions
router.post("/admin/tournois/:id/close", requireAdmin, async (req, res) => {
  try {
    await TournoisService.close(req.params.id);
    return res.redirect("/admin/tournois?okTournoi=tournoi_closed");
  } catch (e) {
    console.error("Erreur close tournoi:", e);

    return res.redirect(
      "/admin/tournois?errorTournoi=" +
      encodeURIComponent("Erreur lors de la fermeture des inscriptions.")
    );
  }
});

// Route pour modifier un tournoi
router.post("/admin/tournois/:id/update", requireAdmin, TournoisController.update);

// Route pour supprimer un tournoi
router.post("/admin/tournois/:id/delete", requireAdmin, TournoisController.delete);

export default router;