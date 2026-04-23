import { all, get, run } from "../../db/db.js";

export default {

  // Recherche un utilisateur par son courriel (normalisé en minuscules)
  async findByEmail(courriel) {
    const email = (courriel || "").trim().toLowerCase();
    return get("SELECT * FROM utilisateurs WHERE courriel = ?", [email]);
  },

  // Crée un nouvel utilisateur dans la base de données et retourne son identifiant
  async create(u) {
    const email = (u.courriel || "").trim().toLowerCase();

    const r = await run(
      `
      INSERT INTO utilisateurs
      (role, courriel, appellation, prenom, nom, titre, nomEntreprise, adresse, dateNaissance, telephone, motdepasse_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        u.role ?? "USER",
        email,
        u.appellation ?? null,
        u.prenom ?? null,
        u.nom ?? null,
        u.titre ?? null,
        u.nomEntreprise ?? null,
        u.adresse ?? null,
        u.dateNaissance ?? null,
        u.telephone ?? null,
        u.motdepasse_hash ?? null,
      ]
    );

    return r.lastID;
  },

  // Retourne la liste de tous les utilisateurs (informations principales)
  async findAll() {
    return all(`
      SELECT id, role, courriel, prenom, nom, telephone
      FROM utilisateurs
      ORDER BY id DESC
    `);
  },

  // Retourne uniquement les utilisateurs ayant le rôle ADMIN
  async findAdmins() {
    return all(`
      SELECT id, role, courriel
      FROM utilisateurs
      WHERE role = 'ADMIN'
      ORDER BY id DESC
    `);
  },

  // Supprime un utilisateur à partir de son identifiant
  async deleteById(id) {
    return run(`DELETE FROM utilisateurs WHERE id = ?`, [id]);
  },
};