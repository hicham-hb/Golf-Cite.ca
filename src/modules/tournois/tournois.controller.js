import TournoisService from "./tournois.service.js";

/* Formater le nom du tournoi  */
function formatNomTournoi(nom) {
  return nom
    .toLowerCase()
    .split(" ")
    .filter(w => w.trim() !== "")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default {
  // Page accueil
  homePage(req, res) {
    return res.render("home", {
      title: "Accueil",
      pageCss: "home.css",
      okTournoi: req.query.okTournoi ?? null,
      errorTournoi: req.query.errorTournoi ?? null,
    });
  },

  // Liste complète des tournois (VM)
  async apiList(req, res) {
    const isAdmin = req.session?.user?.role === "ADMIN";
    const list = await TournoisService.listVM(isAdmin);
    return res.json(list);
  },

  // Liste des tournois ouverts et encore disponibles
  async apiListOpen(req, res) {
    const list = await TournoisService.listOpen();
    return res.json(list);
  },

  // Modifier un tournoi
  async update(req, res) {
    try {
      const { id } = req.params;
      const { nom, dateTournoi, maxEquipesEmployes } = req.body;

      if (!nom || !dateTournoi) {
        throw new Error("Nom et date du tournoi requis.");
      }

      await TournoisService.update(id, {
        nom: formatNomTournoi(nom.trim()),
        dateTournoi,
        maxEquipesEmployes: Number(maxEquipesEmployes ?? 0),
      });

      return res.redirect("/admin/tournois?okTournoi=tournoi_updated");
    } catch (e) {
      return res.redirect(
        `/admin/tournois?errorTournoi=${encodeURIComponent(e.message)}`
      );
    }
  },

  // Supprimer un tournoi
  async delete(req, res) {
    try {
      const { id } = req.params;

      await TournoisService.delete(id);

      return res.redirect("/admin/tournois?okTournoi=tournoi_deleted");
    } catch (e) {
      return res.redirect(
        `/admin/tournois?errorTournoi=${encodeURIComponent(e.message)}`
      );
    }
  },
};