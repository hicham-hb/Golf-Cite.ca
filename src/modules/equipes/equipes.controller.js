import EquipesService from "./equipes.service.js";

export default {
  // Crée une équipe réservée pour un tournoi et redirige avec un message de succès ou d’erreur
  async createReserved(req, res) {
    try {
      const { tournoi_id, nom, codeSecret } = req.body;

      if (!tournoi_id || !nom) {
        throw new Error("Tournoi et nom d’équipe obligatoires.");
      }

      await EquipesService.createReservedTeam({
        tournoi_id,
        nom,
        codeSecret,
        createur_id: req.session.user.id
      });

      return res.redirect("/admin/equipes?okEquipe=reserved_team_created");
    } catch (err) {
      return res.redirect(
        `/admin/equipes?errorCreateEquipe=${encodeURIComponent(err.message)}`
      );
    }
  },

  // Supprime un membre d’une équipe et redirige avec le résultat de l’opération
  async removeMember(req, res) {
    try {
      const { equipeId, utilisateurId } = req.params;

      await EquipesService.removeMember(equipeId, utilisateurId);
      return res.redirect(`/admin/equipes?equipe=${equipeId}&okEquipe=team_member_removed`);
    } catch (err) {
      return res.redirect(
        `/admin/equipes?equipe=${req.params.equipeId}&errorMoveEquipe=${encodeURIComponent(err.message)}`
      );
    }
  },

  // Déplace un membre d’une équipe vers une autre équipe après validation
  async moveMember(req, res) {
    try {
      const { equipeId, utilisateurId } = req.params;
      const { targetEquipeId } = req.body;

      if (!targetEquipeId) {
        throw new Error("Veuillez choisir une équipe de destination.");
      }

      await EquipesService.moveMember(equipeId, utilisateurId, targetEquipeId);
      return res.redirect(`/admin/equipes?equipe=${targetEquipeId}&okEquipe=team_member_moved`);
    } catch (err) {
      return res.redirect(
        `/admin/equipes?equipe=${req.params.equipeId}&errorMoveEquipe=${encodeURIComponent(err.message)}`
      );
    }
  },

  // Supprime une équipe uniquement si elle est vide, sinon retourne une erreur
  async deleteIfEmpty(req, res) {
    try {
      const { equipeId } = req.params;

      await EquipesService.deleteIfEmpty(equipeId);
      return res.redirect("/admin/equipes?okEquipe=empty_team_deleted");
    } catch (err) {
      return res.redirect(
        `/admin/equipes?errorDeleteEquipe=${encodeURIComponent(err.message)}`
      );
    }
  }
};