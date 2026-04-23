import { all, get, run } from "../../db/db.js";

// Normalise le courriel en supprimant les espaces et en le mettant en minuscule.
function normalizeEmail(courriel) {
  return String(courriel ?? "").trim().toLowerCase();
}

export default {
  // Recherche un utilisateur par courriel après normalisation ou retourne null si vide.
  async findByEmail(courriel) {
    const email = normalizeEmail(courriel);
    if (!email) return null;

    return get(
      `
      SELECT *
      FROM utilisateurs
      WHERE courriel = ?
      `,
      [email]
    );
  },

  // Recherche un utilisateur dans la base de données à partir de son identifiant.
  async findById(id) {
    return get(
      `
      SELECT *
      FROM utilisateurs
      WHERE id = ?
      `,
      [id]
    );
  },

  // Insère un nouveau partenaire ou met à jour un partenaire existant après validation des données.
  async upsertPartenaire(p) {
    const email = normalizeEmail(p.courriel);
    if (!email) throw new Error("Courriel obligatoire.");

    const existing = await this.findByEmail(email);

    const appellation = String(p.appellation ?? "").trim() || null;
    const prenom = String(p.prenom ?? "").trim();
    const nom = String(p.nom ?? "").trim();
    const titre = String(p.titre ?? "").trim() || null;
    const nomEntreprise = String(p.nomEntreprise ?? "").trim() || null;
    const adresse = String(p.adresse ?? "").trim();
    const dateNaissance = String(p.dateNaissance ?? "").trim();
    const telephone = String(p.telephone ?? "").trim();

    if (!prenom) throw new Error("Prénom obligatoire.");
    if (!nom) throw new Error("Nom obligatoire.");
    if (!adresse) throw new Error("Adresse obligatoire.");
    if (!dateNaissance) throw new Error("Date de naissance obligatoire.");
    if (!telephone) throw new Error("Téléphone obligatoire.");

    if (!existing) {
      const r = await run(
        `
        INSERT INTO utilisateurs
        (
          role,
          courriel,
          appellation,
          prenom,
          nom,
          titre,
          nomEntreprise,
          adresse,
          dateNaissance,
          telephone,
          motdepasse_hash
        )
        VALUES ('PARTENAIRE', ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
        `,
        [
          email,
          appellation,
          prenom,
          nom,
          titre,
          nomEntreprise,
          adresse,
          dateNaissance,
          telephone,
        ]
      );

      return r.lastID;
    }

    await run(
      `
      UPDATE utilisateurs
      SET role = 'PARTENAIRE',
          appellation = ?,
          prenom = ?,
          nom = ?,
          titre = ?,
          nomEntreprise = ?,
          adresse = ?,
          dateNaissance = ?,
          telephone = ?
      WHERE id = ?
      `,
      [
        appellation,
        prenom,
        nom,
        titre,
        nomEntreprise,
        adresse,
        dateNaissance,
        telephone,
        existing.id,
      ]
    );

    return existing.id;
  },

  // Récupère la liste des partenaires ayant au moins une commandite pour l’interface administrateur.
  async listAdminPartenaires() {
    return all(
      `
      SELECT DISTINCT
        u.id,
        u.prenom,
        u.nom,
        u.courriel,
        u.telephone,
        u.nomEntreprise
      FROM utilisateurs u
      JOIN commandites c ON c.partenaire_id = u.id
      WHERE u.role = 'PARTENAIRE'
      ORDER BY u.nomEntreprise, u.nom, u.prenom
      `
    );
  },

  // Récupère toutes les commandites d’un partenaire avec les informations du tournoi associé.
  async listCommanditesByPartenaire(partenaireId) {
    return all(
      `
      SELECT
        c.id,
        t.nom AS tournoiNom,
        t.dateTournoi,
        tc.nom AS commanditeNom,
        tc.prix,
        tc.nbPlaces,
        tc.maxCommandites
      FROM commandites c
      JOIN type_commandites tc ON tc.id = c.type_commandite_id
      JOIN tournois t ON t.id = tc.tournoi_id
      WHERE c.partenaire_id = ?
      ORDER BY t.dateTournoi DESC, tc.nom
      `,
      [partenaireId]
    );
  },

  // Récupère la liste des joueurs associés aux commandites d’un partenaire.
  async listJoueursByPartenaire(partenaireId) {
    return all(
      `
      SELECT
        jc.id,
        jc.prenom,
        jc.nom,
        jc.telephone,
        jc.courrielPro,
        tc.nom AS commanditeNom
      FROM joueurs_commandites jc
      JOIN commandites c ON c.id = jc.commandite_id
      JOIN type_commandites tc ON tc.id = c.type_commandite_id
      WHERE c.partenaire_id = ?
      ORDER BY tc.nom, jc.nom, jc.prenom
      `,
      [partenaireId]
    );
  },

  // Supprime les joueurs liés aux commandites d’un partenaire.
  async deleteJoueursByPartenaire(partenaireId) {
    return run(
      `
      DELETE FROM joueurs_commandites
      WHERE commandite_id IN (
        SELECT id
        FROM commandites
        WHERE partenaire_id = ?
      )
      `,
      [Number(partenaireId)]
    );
  },

  // Supprime les commandites d’un partenaire.
  async deleteCommanditesByPartenaire(partenaireId) {
    return run(
      `
      DELETE FROM commandites
      WHERE partenaire_id = ?
      `,
      [Number(partenaireId)]
    );
  },

  // Supprime le partenaire dans utilisateurs.
  async deletePartenaire(partenaireId) {
    return run(
      `
      DELETE FROM utilisateurs
      WHERE id = ? AND role = 'PARTENAIRE'
      `,
      [Number(partenaireId)]
    );
  }
};