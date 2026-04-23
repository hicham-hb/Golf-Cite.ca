import AuthService from "./auth.service.js";

export default {
  // Affiche la page de connexion de l’administrateur sans message d’erreur initial.
  page(req, res) {
    if (req.session?.user?.role === "ADMIN") {
      return res.redirect("/admin/dashboard");
    }

    res.render("auth", {
      title: "Admin",
      pageCss: "auth.css",
      error: null
    });
  },

  // Vérifie les identifiants de l’utilisateur, crée une session si valides ou affiche une erreur sinon.
  async login(req, res) {
    const { courriel, motdepasse } = req.body;

    const user = await AuthService.login(courriel, motdepasse);
    if (!user) {
      return res.status(401).render("auth", {
        title: "Admin",
        pageCss: "auth.css",
        error: "Identifiants invalides"
      });
    }

    req.session.user = user;

    req.session.save(() => {
      if (user.role === "ADMIN") {
        return res.redirect("/admin/dashboard");
      }

      return res.redirect("/");
    });
  },

  // Déconnecte l’utilisateur en détruisant sa session puis redirige vers la page de connexion.
  logout(req, res) {
    req.session.destroy(() => res.redirect("/auth"));
  }
};