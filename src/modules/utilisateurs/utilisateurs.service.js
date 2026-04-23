import bcrypt from "bcrypt";
import UtilisateursRepository from "./utilisateurs.repository.js";

const UtilisateursService = {

  // Retourne la liste des administrateurs
  async list() {
    return UtilisateursRepository.findAdmins();
  },

  // Crée un nouvel administrateur après validation et hash du mot de passe
  async createAdmin({ courriel, motdepasse }) {
    if (!courriel || !motdepasse) {
      throw new Error("Courriel et mot de passe requis.");
    }

    const existing = await UtilisateursRepository.findByEmail(courriel);
    if (existing) {
      throw new Error("Ce courriel existe déjà.");
    }

    const hash = await bcrypt.hash(motdepasse, 10);

    await UtilisateursRepository.create({
      role: "ADMIN",
      courriel,
      motdepasse_hash: hash,

      // valeurs obligatoires pour NOT NULL
      appellation: "M.",
      prenom: "Admin",
      nom: "Systeme",
      titre: "Administrateur",
      nomEntreprise: "La Cite",
      adresse: "-",
      dateNaissance: "2000-01-01",
      telephone: "-",
    });
  },

  // Supprime un utilisateur sauf si c’est l’utilisateur connecté (protection)
  async deleteUser(id, currentUserId) {
    if (String(id) === String(currentUserId)) {
      throw new Error("Vous ne pouvez pas supprimer votre propre compte.");
    }
    await UtilisateursRepository.deleteById(id);
  },
};

export default UtilisateursService;