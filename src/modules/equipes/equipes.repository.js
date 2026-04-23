import { run, get, all } from "../../db/db.js";

export default {
  // Crée une nouvelle équipe dans la base de données et retourne son identifiant
  async create({ tournoi_id, nom, codeSecret, reservee, creeParAdmin, createur_id }) {
    const r = await run(
      `INSERT INTO equipes(tournoi_id, nom, codeSecret, reservee, creeParAdmin, createur_id)
       VALUES(?,?,?,?,?,?)`,
      [
        Number(tournoi_id),
        nom,
        codeSecret,
        reservee ? 1 : 0,
        creeParAdmin ? 1 : 0,
        Number(createur_id)
      ]
    );
    return r.lastID;
  },

  // Recherche une équipe à partir du code secret et du tournoi
  async findByCode(tournoi_id, codeSecret) {
    return get(
      `SELECT * FROM equipes WHERE tournoi_id=? AND codeSecret=?`,
      [Number(tournoi_id), codeSecret]
    );
  },

  // Récupère un tournoi par son identifiant
  async findTournoiById(tournoiId) {
    return get(
      `
      SELECT
        id,
        nom,
        dateTournoi,
        inscriptionsOuvertes,
        maxEquipesEmployes
      FROM tournois
      WHERE id = ?
      `,
      [Number(tournoiId)]
    );
  },

  // Compte les équipes réservées/admin d’un tournoi
  async countReservedTeamsByTournoi(tournoiId) {
    const row = await get(
      `
      SELECT COUNT(*) AS total
      FROM equipes
      WHERE tournoi_id = ?
        AND reservee = 1
      `,
      [Number(tournoiId)]
    );

    return Number(row?.total ?? 0);
  },

  // Ajoute un utilisateur comme membre dans une équipe
  async addMember(equipe_id, utilisateur_id) {
    return run(
      `INSERT INTO equipe_membres(equipe_id, utilisateur_id) VALUES(?,?)`,
      [Number(equipe_id), Number(utilisateur_id)]
    );
  },

  // Récupère une équipe avec les informations de son tournoi
  async findById(equipe_id) {
    return get(
      `
      SELECT
        e.*,
        t.nom AS tournoiNom,
        t.dateTournoi
      FROM equipes e
      JOIN tournois t ON t.id = e.tournoi_id
      WHERE e.id = ?
      `,
      [Number(equipe_id)]
    );
  },

  // Retourne toutes les équipes avec des informations détaillées pour l’admin
  async listAllForAdmin() {
    return all(`
      SELECT
        e.id,
        e.tournoi_id,
        e.nom,
        e.codeSecret,
        e.reservee,
        e.creeParAdmin,
        e.createur_id,
        uc.courriel AS createurCourriel,
        t.nom AS tournoiNom,
        t.dateTournoi,
        COUNT(em.utilisateur_id) AS nbMembres,
        CASE
          WHEN COUNT(em.utilisateur_id) = 0 THEN 1
          ELSE 0
        END AS estVide
      FROM equipes e
      JOIN tournois t
        ON t.id = e.tournoi_id
      LEFT JOIN equipe_membres em
        ON em.equipe_id = e.id
      LEFT JOIN utilisateurs uc
        ON uc.id = e.createur_id
      GROUP BY
        e.id,
        e.tournoi_id,
        e.nom,
        e.codeSecret,
        e.reservee,
        e.creeParAdmin,
        e.createur_id,
        uc.courriel,
        t.nom,
        t.dateTournoi
      ORDER BY t.dateTournoi DESC, e.nom ASC
    `);
  },

  // Liste tous les membres d’une équipe avec leurs informations
  async listMembers(equipe_id) {
    return all(
      `
      SELECT
        u.id,
        u.prenom,
        u.nom,
        u.courriel,
        u.telephone,
        u.role
      FROM equipe_membres em
      JOIN utilisateurs u
        ON u.id = em.utilisateur_id
      WHERE em.equipe_id = ?
      ORDER BY u.prenom, u.nom
      `,
      [Number(equipe_id)]
    );
  },

  // Retourne les équipes disponibles pour déplacer un membre (même tournoi)
  async listMoveTargets(equipe_id) {
    return all(
      `
      SELECT
        e2.id,
        e2.nom,
        COUNT(em2.utilisateur_id) AS nbMembres
      FROM equipes e1
      JOIN equipes e2
        ON e2.tournoi_id = e1.tournoi_id
       AND e2.id != e1.id
      LEFT JOIN equipe_membres em2
        ON em2.equipe_id = e2.id
      WHERE e1.id = ?
      GROUP BY e2.id, e2.nom
      ORDER BY e2.nom
      `,
      [Number(equipe_id)]
    );
  },

  // Supprime un membre d’une équipe
  async removeMember(equipe_id, utilisateur_id) {
    return run(
      `DELETE FROM equipe_membres WHERE equipe_id = ? AND utilisateur_id = ?`,
      [Number(equipe_id), Number(utilisateur_id)]
    );
  },

  // Retire l’association entre une inscription et une équipe
  async unlinkInscriptionFromTeam(equipe_id, utilisateur_id) {
    return run(
      `
      UPDATE inscriptions
      SET equipe_id = NULL
      WHERE equipe_id = ? AND utilisateur_id = ?
      `,
      [Number(equipe_id), Number(utilisateur_id)]
    );
  },

  // Déplace une inscription d’une équipe vers une autre
  async moveInscriptionToTeam(fromEquipeId, toEquipeId, utilisateur_id) {
    return run(
      `
      UPDATE inscriptions
      SET equipe_id = ?
      WHERE equipe_id = ? AND utilisateur_id = ?
      `,
      [Number(toEquipeId), Number(fromEquipeId), Number(utilisateur_id)]
    );
  },

  // Supprime une équipe uniquement si elle ne contient aucun membre
  async deleteIfEmpty(equipe_id) {
    return run(
      `
      DELETE FROM equipes
      WHERE id = ?
        AND NOT EXISTS (
          SELECT 1
          FROM equipe_membres
          WHERE equipe_id = ?
        )
      `,
      [Number(equipe_id), Number(equipe_id)]
    );
  },

  // Équipes disponibles pour la page accueil
  async listAvailableForHome() {
    return all(`
      SELECT
        e.id,
        e.nom,
        e.reservee,
        e.creeParAdmin,
        e.createur_id,
        t.nom AS tournoiNom,
        t.dateTournoi,
        COUNT(em.utilisateur_id) AS nbMembres,
        uc.courriel AS contact
      FROM equipes e
      JOIN tournois t
        ON t.id = e.tournoi_id
      LEFT JOIN equipe_membres em
        ON em.equipe_id = e.id
      LEFT JOIN utilisateurs uc
        ON uc.id = e.createur_id
      GROUP BY
        e.id,
        e.nom,
        e.reservee,
        e.creeParAdmin,
        e.createur_id,
        t.nom,
        t.dateTournoi,
        uc.courriel
      HAVING COUNT(em.utilisateur_id) < 4
      ORDER BY t.dateTournoi DESC, e.nom ASC
    `);
  }
};