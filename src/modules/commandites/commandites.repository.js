import { all, get, run } from "../../db/db.js";

export default {
  // Types de commandites d'un tournoi
  async findTypesByTournoi(tournoiId) {
    return all(
      `
      SELECT id, tournoi_id, nom, prix, nbPlaces, nbEquipes, maxCommandites
      FROM type_commandites
      WHERE tournoi_id = ?
      ORDER BY id DESC
      `,
      [tournoiId]
    );
  },

  async listTypesByTournoi(tournoiId) {
    return this.findTypesByTournoi(tournoiId);
  },

  // Liste complète pour l’admin avec le nom du tournoi
  async listAllWithTournoi() {
    return all(
      `
      SELECT
        tc.id,
        tc.tournoi_id,
        t.nom AS tournoiNom,
        t.dateTournoi,
        tc.nom,
        tc.prix,
        tc.nbPlaces,
        tc.nbEquipes,
        tc.maxCommandites
      FROM type_commandites tc
      JOIN tournois t ON t.id = tc.tournoi_id
      ORDER BY t.dateTournoi DESC, tc.id DESC
      `
    );
  },

  // Trouver un type par id
  async findTypeById(id) {
    return get(
      `
      SELECT *
      FROM type_commandites
      WHERE id = ?
      `,
      [id]
    );
  },

  // Compter les commandites déjà choisies pour un type
  async countByType(typeCommanditeId) {
    const result = await get(
      `
      SELECT COUNT(*) AS count
      FROM commandites
      WHERE type_commandite_id = ?
      `,
      [typeCommanditeId]
    );

    return result?.count ?? 0;
  },

  // Créer un type de commandite
  async createType({ tournoi_id, nom, prix, nbPlaces, nbEquipes, maxCommandites }) {
    return run(
      `
      INSERT INTO type_commandites (tournoi_id, nom, prix, nbPlaces, nbEquipes, maxCommandites)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [tournoi_id, nom, prix, nbPlaces, nbEquipes, maxCommandites]
    );
  },

  // Supprimer un type de commandite
  async deleteType(id) {
    return run(
      `
      DELETE FROM type_commandites
      WHERE id = ?
      `,
      [id]
    );
  },

  // Créer une commandite pour partenaire
  async createCommandite(partenaireId, typeCommanditeId) {
    const r = await run(
      `
      INSERT INTO commandites (partenaire_id, type_commandite_id)
      VALUES (?, ?)
      `,
      [partenaireId, typeCommanditeId]
    );
    return r.lastID;
  },

  // Ajouter un joueur dans joueurs_commandites
  async addJoueurCommandite(commanditeId, j) {
    const r = await run(
      `
      INSERT INTO joueurs_commandites (commandite_id, prenom, nom, telephone, courrielPro)
      VALUES (?, ?, ?, ?, ?)
      `,
      [commanditeId, j.prenom, j.nom, j.telephone ?? null, j.courrielPro ?? null]
    );
    return r.lastID;
  }
};