import { all, run } from "../../db/db.js";

export default {

  async list() {
    return all(`
      SELECT *
      FROM tournois
      ORDER BY dateTournoi DESC
    `);
  },

  //  FILTRE PRINCIPAL
  async listOpen() {
    return all(`
      SELECT
        t.*,
        COUNT(e.id) AS nbEquipesReservees
      FROM tournois t
      LEFT JOIN equipes e
        ON e.tournoi_id = t.id
       AND e.reservee = 1
      WHERE t.inscriptionsOuvertes = 1
      GROUP BY t.id
      HAVING t.maxEquipesEmployes = 0 
         OR COUNT(e.id) < t.maxEquipesEmployes
      ORDER BY t.dateTournoi DESC
    `);
  },

  async create({ nom, dateTournoi, maxEquipesEmployes }) {
    const r = await run(
      `INSERT INTO tournois(nom,dateTournoi,inscriptionsOuvertes,maxEquipesEmployes)
       VALUES(?,?,0,?)`,
      [nom, dateTournoi, Number(maxEquipesEmployes ?? 0)]
    );
    return r.lastID;
  },

  async setOpen(id, open) {
    await run(
      "UPDATE tournois SET inscriptionsOuvertes=? WHERE id=?",
      [open ? 1 : 0, Number(id)]
    );
  },

  async update(id, { nom, dateTournoi, maxEquipesEmployes }) {
    return run(
      `UPDATE tournois
       SET nom=?, dateTournoi=?, maxEquipesEmployes=?
       WHERE id=?`,
      [nom, dateTournoi, Number(maxEquipesEmployes ?? 0), Number(id)]
    );
  },

  async deleteById(id) {
    return run(`DELETE FROM tournois WHERE id=?`, [Number(id)]);
  }
};