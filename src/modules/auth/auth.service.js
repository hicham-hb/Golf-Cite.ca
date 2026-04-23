import bcrypt from "bcryptjs";
import AuthRepo from "./auth.repository.js";

export default {
  // Vérifie les identifiants de l’utilisateur et retourne ses informations si l’authentification est réussie.
  async login(courriel, motdepasse) {
    const u = await AuthRepo.findByEmail(courriel);
    if (!u || !u.motdepasse_hash) return null;

    const ok = await bcrypt.compare(motdepasse, u.motdepasse_hash);
    if (!ok) return null;

    return { id: u.id, role: u.role, prenom: u.prenom, nom: u.nom, courriel: u.courriel };
  },

  // Crée automatiquement un compte administrateur par défaut s’il n’existe pas déjà dans la base de données.
  async ensureDefaultAdmin() {
    const existing = await AuthRepo.findByEmail("admin@lacite.ca");
    if (existing) return;

    const hash = await bcrypt.hash("Admin123!", 10);
    await AuthRepo.create({
      role: "ADMIN",
      courriel: "admin@lacite.ca",
      appellation: "M.",
      prenom: "Admin",
      nom: "LaCite",
      titre: null,
      nomEntreprise: null,
      adresse: "Ottawa",
      dateNaissance: "2000-01-01",
      telephone: "000-000-0000",
      motdepasse_hash: hash
    });
  }
};