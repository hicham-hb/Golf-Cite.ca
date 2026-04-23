import express from "express";
import path from "path";

import { initDb } from "./db/db.js";
import { sessionMiddleware } from "./config/session.js";
import { handlebarsEngine } from "./config/handlebars.js";

import authRoutes from "./modules/auth/auth.routes.js";
import pagesRoutes from "./modules/pages/pages.routes.js";
import tournoisRoutes from "./modules/tournois/tournois.routes.js";
import inscriptionsRoutes from "./modules/inscriptions/inscriptions.routes.js";
import partenairesRoutes from "./modules/partenaires/partenaires.routes.js";
import commanditesRoutes from "./modules/commandites/commandites.routes.js";
import AuthService from "./modules/auth/auth.service.js";
import utilisateursRoutes from "./modules/utilisateurs/utilisateurs.routes.js";
import equipesRoutes from "./modules/equipes/equipes.routes.js";

export async function createApp() {
  await initDb();

  const app = express();
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(sessionMiddleware());

  // handlebars
  app.engine("handlebars", handlebarsEngine());
  app.set("view engine", "handlebars");
  app.set("views", path.join(process.cwd(), "src", "views"));

  // static
  app.use(express.static(path.join(process.cwd(), "src", "public")));

  // locals header/footer
  app.use((req, res, next) => {
    res.locals.user = req.session.user ?? null;
    res.locals.year = new Date().getFullYear();
    next();
  });
 

  // routes
  app.use(pagesRoutes);
  app.use(authRoutes);
  app.use(tournoisRoutes);
  app.use(inscriptionsRoutes);
  app.use(partenairesRoutes);
  app.use(commanditesRoutes);
  app.use("/", utilisateursRoutes);
  app.use(equipesRoutes);
 
  // admin par défaut
  await AuthService.ensureDefaultAdmin();

  return app;
}
