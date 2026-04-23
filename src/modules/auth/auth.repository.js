import { get, run } from "../../db/db.js";

export default {
  // Recherche un utilisateur dans la base de données à partir de son courriel normalisé.
  async findByEmail(courriel) {
    return get(
      "SELECT * FROM utilisateurs WHERE courriel=?",
      [courriel.trim().toLowerCase()]
    );
  },

  // Insère un nouvel utilisateur dans la base de données avec ses informations personnelles et son mot de passe hashé.
  async create(u) {
    const r = await run(`
      INSERT INTO utilisateurs
      (role,courriel,appellation,prenom,nom,titre,nomEntreprise,adresse,dateNaissance,telephone,motdepasse_hash)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
    `, [
      u.role,
      u.courriel.trim().toLowerCase(),
      u.appellation,
      u.prenom,
      u.nom,
      u.titre ?? null,
      u.nomEntreprise ?? null,
      u.adresse,
      u.dateNaissance,
      u.telephone,
      u.motdepasse_hash ?? null
    ]);
    return r.lastID;
  }
};