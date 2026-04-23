import { run } from "../../db/db.js";

export default {
  // Insère une nouvelle inscription dans la base de données en liant un utilisateur à un tournoi et éventuellement à une équipe.
  async create({ tournoi_id, utilisateur_id, equipe_id }) {
    const r = await run(
      `INSERT INTO inscriptions(tournoi_id, utilisateur_id, equipe_id)
       VALUES(?,?,?)`,
      [Number(tournoi_id), Number(utilisateur_id), equipe_id ? Number(equipe_id) : null]
    );
    return r.lastID;
  }
};