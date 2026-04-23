import express from "express";
import UtilisateursService from "../utilisateurs/utilisateurs.service.js";
import TournoisRepository from "../tournois/tournois.repository.js";
import TournoisService from "../tournois/tournois.service.js";
import EquipesService from "../equipes/equipes.service.js";
import CommanditesRepository from "../commandites/commandites.repository.js";
import PartenairesRepository from "../partenaires/partenaires.repository.js";

const router = express.Router();

/**
 * Accueil public
 */
router.get("/", async (req, res) => {
  const data = {
    title: "Accueil",
    pageCss: "home.css",
    tournois: await TournoisRepository.list()
  };

  res.render("home", data);
});

/**
 * Dashboard administrateur
 */
router.get("/admin/dashboard", async (req, res) => {
  if (req.session?.user?.role !== "ADMIN") {
    return res.redirect("/");
  }

  const tournois = await TournoisRepository.list();
  const utilisateurs = await UtilisateursService.list();
  const tournoisDisponiblesReservees = await TournoisService.listOpen();
  const equipes = await EquipesService.listAllForAdmin();
  const typesCommandites = await CommanditesRepository.listAllWithTournoi();
  const partenairesAdmin = await PartenairesRepository.listAdminPartenaires();

  const data = {
    layout: "admin",
    title: "Dashboard admin",
    pageTitle: "Tableau de bord",
    pageDescription:
      "Gérez les tournois, les équipes, les commandites et les administrateurs.",
    isDashboard: true,

    utilisateurs,
    tournois,
    tournoisDisponiblesReservees,
    equipes,
    typesCommandites,
    partenairesAdmin,

    nbTournois: tournois.length,
    nbEquipes: equipes.length,
    nbCommandites: typesCommandites.length,
    nbPartenaires: partenairesAdmin.length,

    okTournoi: req.query.okTournoi,
    errorTournoi: req.query.errorTournoi,

    okAdmin: req.query.okAdmin,
    errorAdmin: req.query.errorAdmin,

    okEquipe: req.query.okEquipe,
    errorCreateEquipe: req.query.errorCreateEquipe,
    errorMoveEquipe: req.query.errorMoveEquipe,
    errorDeleteEquipe: req.query.errorDeleteEquipe,

    okCommandite: req.query.okCommandite,
    errorCommandite: req.query.errorCommandite
  };

  if (req.query.partenaire) {
    data.selectedPartenaire = await PartenairesRepository.findById(req.query.partenaire);

    if (data.selectedPartenaire) {
      data.partenaireCommandites =
        await PartenairesRepository.listCommanditesByPartenaire(req.query.partenaire);

      data.partenaireJoueurs =
        await PartenairesRepository.listJoueursByPartenaire(req.query.partenaire);
    }
  }

  if (req.query.equipe) {
    data.selectedEquipe = await EquipesService.getEquipeForAdmin(req.query.equipe);

    if (data.selectedEquipe) {
      data.equipeMembers = await EquipesService.listMembers(req.query.equipe);
      data.moveTargets = await EquipesService.listMoveTargets(req.query.equipe);
    }
  }

  res.render("admin/dashboard", data);
});

/**
 * Gestion des tournois
 */
router.get("/admin/tournois", async (req, res) => {
  if (req.session?.user?.role !== "ADMIN") {
    return res.redirect("/");
  }

  const tournois = await TournoisRepository.list();

  const data = {
    layout: "admin",
    title: "Tournois",
    pageTitle: "Gestion des tournois",
    pageDescription: "Créez, ouvrez, fermez, modifiez et supprimez les tournois.",
    isTournois: true,
    tournois,
    okTournoi: req.query.okTournoi,
    errorTournoi: req.query.errorTournoi,
    tournoiEdit: null
  };

  if (req.query.edit) {
    data.tournoiEdit = tournois.find(t => String(t.id) === String(req.query.edit)) || null;
  }

  res.render("admin/tournois", data);
});

/**
 * Gestion des administrateurs
 */
router.get("/admin/administrateurs", async (req, res) => {
  if (req.session?.user?.role !== "ADMIN") {
    return res.redirect("/");
  }

  res.render("admin/administrateurs", {
    layout: "admin",
    title: "Administrateurs",
    pageTitle: "Gestion des administrateurs",
    pageDescription: "Ajoutez et supprimez les comptes administrateurs.",
    isAdmins: true,
    utilisateurs: await UtilisateursService.list(),
    okAdmin: req.query.okAdmin,
    errorAdmin: req.query.errorAdmin
  });
});

/**
 * Gestion des équipes
 */
router.get("/admin/equipes", async (req, res) => {
  if (req.session?.user?.role !== "ADMIN") {
    return res.redirect("/");
  }

  const data = {
    layout: "admin",
    title: "Équipes",
    pageTitle: "Gestion des équipes",
    pageDescription: "Créez des équipes réservées et gérez les équipes existantes.",
    isEquipes: true,
    equipes: await EquipesService.listAllForAdmin(),
    tournoisDisponiblesReservees: await TournoisService.listOpen(),
    okEquipe: req.query.okEquipe,
    errorCreateEquipe: req.query.errorCreateEquipe,
    errorMoveEquipe: req.query.errorMoveEquipe,
    errorDeleteEquipe: req.query.errorDeleteEquipe
  };

  if (req.query.equipe) {
    data.selectedEquipe = await EquipesService.getEquipeForAdmin(req.query.equipe);

    if (data.selectedEquipe) {
      data.equipeMembers = await EquipesService.listMembers(req.query.equipe);
      data.moveTargets = await EquipesService.listMoveTargets(req.query.equipe);
    }
  }

  res.render("admin/equipes", data);
});

/**
 * Gestion des commandites
 */
router.get("/admin/commandites", async (req, res) => {
  if (req.session?.user?.role !== "ADMIN") {
    return res.redirect("/");
  }

  res.render("admin/commandites", {
    layout: "admin",
    title: "Commandites",
    pageTitle: "Gestion des commandites",
    pageDescription: "Configurez les types de commandites et leurs limites.",
    isCommandites: true,
    tournois: await TournoisRepository.list(),
    typesCommandites: await CommanditesRepository.listAllWithTournoi(),
    okCommandite: req.query.okCommandite,
    errorCommandite: req.query.errorCommandite
  });
});

/**
 * Gestion des commanditaires
 */
router.get("/admin/partenaires", async (req, res) => {
  if (req.session?.user?.role !== "ADMIN") {
    return res.redirect("/");
  }

  const data = {
    layout: "admin",
    title: "Commanditaires",
    pageTitle: "Gestion des commanditaires",
    pageDescription: "Consultez les partenaires inscrits au tournoi.",
    isPartenaires: true,
    partenairesAdmin: await PartenairesRepository.listAdminPartenaires(),
    okPartenaire: req.query.okPartenaire,
    errorPartenaire: req.query.errorPartenaire
  };

  if (req.query.partenaire) {
    data.selectedPartenaire = await PartenairesRepository.findById(req.query.partenaire);

    if (data.selectedPartenaire) {
      data.partenaireCommandites =
        await PartenairesRepository.listCommanditesByPartenaire(req.query.partenaire);

      data.partenaireJoueurs =
        await PartenairesRepository.listJoueursByPartenaire(req.query.partenaire);
    }
  }

  res.render("admin/partenaires", data);
});

/**
 * À propos
 */
router.get("/apropos", (req, res) => {
  res.render("apropos", { title: "À propos" });
});

export default router;