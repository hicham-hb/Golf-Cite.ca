import UtilisateursService from "./utilisateurs.service.js";

const UtilisateursController = {

  // Redirige vers la page gestion des administrateurs
  async pageAdmin(req, res) {
    return res.redirect("/admin/administrateurs");
  },

  // Crée un nouvel administrateur et redirige avec un message de succès ou d’erreur
  async createAdmin(req, res) {
    try {
      await UtilisateursService.createAdmin(req.body);
      return res.redirect("/admin/administrateurs?okAdmin=admin_created");
    } catch (e) {
      return res.redirect(
        `/admin/administrateurs?errorAdmin=${encodeURIComponent(e.message)}`
      );
    }
  },

  // Supprime un utilisateur en utilisant l’ID fourni et redirige selon le résultat
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      await UtilisateursService.deleteUser(id, req.session.user.id);
      return res.redirect("/admin/administrateurs?okAdmin=user_deleted");
    } catch (e) {
      return res.redirect(
        `/admin/administrateurs?errorAdmin=${encodeURIComponent(e.message)}`
      );
    }
  },
};

export default UtilisateursController;