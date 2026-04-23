PRAGMA foreign_keys = ON;


-- UTILISATEURS


CREATE TABLE IF NOT EXISTS utilisateurs (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  role            TEXT NOT NULL CHECK (role IN ('ADMIN','EMPLOYE_RETRAITE','PARTENAIRE')),

  courriel        TEXT NOT NULL UNIQUE,
  appellation     TEXT,          
  prenom          TEXT NOT NULL,
  nom             TEXT NOT NULL,

  titre           TEXT,          
  nomEntreprise   TEXT,          

  adresse         TEXT NOT NULL,
  dateNaissance   TEXT NOT NULL, 
  telephone       TEXT NOT NULL,

  motdepasse_hash TEXT           
);


-- TOURNOIS



CREATE TABLE IF NOT EXISTS tournois (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  nom                   TEXT NOT NULL,
  dateTournoi           TEXT NOT NULL, 
  inscriptionsOuvertes  INTEGER NOT NULL DEFAULT 0 CHECK (inscriptionsOuvertes IN (0,1)),
  maxEquipesEmployes    INTEGER NOT NULL DEFAULT 0 CHECK (maxEquipesEmployes >= 0)
);


-- EQUIPES (dans un tournoi)



CREATE TABLE IF NOT EXISTS equipes (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  tournoi_id    INTEGER NOT NULL,
  nom           TEXT NOT NULL,
  codeSecret    TEXT NOT NULL,
  reservee      INTEGER NOT NULL DEFAULT 0 CHECK (reservee IN (0,1)),
  creeParAdmin  INTEGER NOT NULL DEFAULT 0 CHECK (creeParAdmin IN (0,1)),

  FOREIGN KEY (tournoi_id) REFERENCES tournois(id) ON DELETE CASCADE,
  UNIQUE (tournoi_id, nom),
  UNIQUE (tournoi_id, codeSecret)
);


-- MEMBRES D'EQUIPE (max 4)

CREATE TABLE IF NOT EXISTS equipe_membres (
  equipe_id      INTEGER NOT NULL,
  utilisateur_id INTEGER NOT NULL,
  PRIMARY KEY (equipe_id, utilisateur_id),
  FOREIGN KEY (equipe_id) REFERENCES equipes(id) ON DELETE CASCADE,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);


-- INSCRIPTIONS EMPLOYE/RETRAITE 



CREATE TABLE IF NOT EXISTS inscriptions (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  dateInscription TEXT NOT NULL DEFAULT (datetime('now')),
  tournoi_id      INTEGER NOT NULL,
  utilisateur_id  INTEGER NOT NULL,
  equipe_id       INTEGER,

  FOREIGN KEY (tournoi_id)     REFERENCES tournois(id) ON DELETE CASCADE,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (equipe_id)      REFERENCES equipes(id) ON DELETE SET NULL,

  UNIQUE (tournoi_id, utilisateur_id)
);


-- TYPES DE COMMANDITES (par tournoi)

CREATE TABLE IF NOT EXISTS type_commandites (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  tournoi_id     INTEGER NOT NULL,
  nom            TEXT NOT NULL,
  prix           REAL NOT NULL DEFAULT 0 CHECK (prix >= 0),
  nbPlaces       INTEGER NOT NULL DEFAULT 0 CHECK (nbPlaces >= 0),
  nbEquipes      INTEGER NOT NULL DEFAULT 0 CHECK (nbEquipes >= 0),
  maxCommandites INTEGER NOT NULL DEFAULT 0 CHECK (maxCommandites >= 0),

  FOREIGN KEY (tournoi_id) REFERENCES tournois(id) ON DELETE CASCADE,
  UNIQUE (tournoi_id, nom)
);


-- CHOIX COMMANDITE (partenaire peut choisir plusieurs types)

CREATE TABLE IF NOT EXISTS commandites (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  partenaire_id      INTEGER NOT NULL,
  type_commandite_id INTEGER NOT NULL,
  dateChoix          TEXT NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (partenaire_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (type_commandite_id) REFERENCES type_commandites(id) ON DELETE CASCADE,
  UNIQUE (partenaire_id, type_commandite_id)
);


-- JOUEURS COMMANDITES (si la commandite donne places/équipes)

CREATE TABLE IF NOT EXISTS joueurs_commandites (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  commandite_id INTEGER NOT NULL,
  prenom        TEXT NOT NULL,
  nom           TEXT NOT NULL,
  telephone     TEXT,
  courrielPro   TEXT,
  FOREIGN KEY (commandite_id) REFERENCES commandites(id) ON DELETE CASCADE
);


-- RÈGLES


-- Inscriptions fermées => inscription impossible
CREATE TRIGGER IF NOT EXISTS trg_inscription_only_if_open
BEFORE INSERT ON inscriptions
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN (SELECT inscriptionsOuvertes FROM tournois WHERE id = NEW.tournoi_id) = 0
    THEN RAISE(ABORT, 'Inscriptions fermées pour ce tournoi.')
  END;
END;

--  Seuls EMPLOYE_RETRAITE peuvent s'inscrire via "inscriptions"
CREATE TRIGGER IF NOT EXISTS trg_inscription_role_employe
BEFORE INSERT ON inscriptions
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN (SELECT role FROM utilisateurs WHERE id = NEW.utilisateur_id) != 'EMPLOYE_RETRAITE'
    THEN RAISE(ABORT, 'Seuls les EMPLOYE_RETRAITE peuvent s’inscrire via ce formulaire.')
  END;
END;

-- Max 4 joueurs par équipe
CREATE TRIGGER IF NOT EXISTS trg_team_max_4
BEFORE INSERT ON equipe_membres
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN (SELECT COUNT(*) FROM equipe_membres WHERE equipe_id = NEW.equipe_id) >= 4
    THEN RAISE(ABORT, 'Equipe pleine: maximum 4 joueurs.')
  END;
END;

-- Seuls EMPLOYE_RETRAITE peuvent être membre d'une équipe
CREATE TRIGGER IF NOT EXISTS trg_team_member_role
BEFORE INSERT ON equipe_membres
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN (SELECT role FROM utilisateurs WHERE id = NEW.utilisateur_id) != 'EMPLOYE_RETRAITE'
    THEN RAISE(ABORT, 'Seuls les EMPLOYE_RETRAITE peuvent être membres d’une équipe.')
  END;
END;

--  Equipe et inscription doivent être du même tournoi 
CREATE TRIGGER IF NOT EXISTS trg_inscription_team_same_tournament
BEFORE INSERT ON inscriptions
FOR EACH ROW
WHEN NEW.equipe_id IS NOT NULL
BEGIN
  SELECT CASE
    WHEN (SELECT tournoi_id FROM equipes WHERE id = NEW.equipe_id) != NEW.tournoi_id
    THEN RAISE(ABORT, 'Equipe invalide: tournoi différent.')
  END;
END;

-- Limite max d'équipes EMPLOYE/RETRAITE par tournoi

CREATE TRIGGER IF NOT EXISTS trg_max_teams_employes
BEFORE INSERT ON equipes
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN (
      (SELECT maxEquipesEmployes FROM tournois WHERE id = NEW.tournoi_id) > 0
      AND NEW.reservee = 0
      AND (SELECT COUNT(*) FROM equipes WHERE tournoi_id = NEW.tournoi_id AND reservee = 0)
        >= (SELECT maxEquipesEmployes FROM tournois WHERE id = NEW.tournoi_id)
    )
    THEN RAISE(ABORT, 'Nombre maximum d’équipes atteint pour ce tournoi.')
  END;
END;

--  Commandites: partenaire_id doit être PARTENAIRE
CREATE TRIGGER IF NOT EXISTS trg_commandite_role_partenaire
BEFORE INSERT ON commandites
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN (SELECT role FROM utilisateurs WHERE id = NEW.partenaire_id) != 'PARTENAIRE'
    THEN RAISE(ABORT, 'Seul un PARTENAIRE peut sélectionner une commandite.')
  END;
END;

--  Commandites: respecter maxCommandites du type
CREATE TRIGGER IF NOT EXISTS trg_type_commandite_max
BEFORE INSERT ON commandites
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN (
      (SELECT maxCommandites FROM type_commandites WHERE id = NEW.type_commandite_id) > 0
      AND (SELECT COUNT(*) FROM commandites WHERE type_commandite_id = NEW.type_commandite_id)
        >= (SELECT maxCommandites FROM type_commandites WHERE id = NEW.type_commandite_id)
    )
    THEN RAISE(ABORT, 'Ce type de commandite a atteint sa limite.')
  END;
END;

-- INDEX
CREATE INDEX IF NOT EXISTS idx_equipes_tournoi ON equipes(tournoi_id);
CREATE INDEX IF NOT EXISTS idx_membres_user ON equipe_membres(utilisateur_id);
CREATE INDEX IF NOT EXISTS idx_inscriptions_tournoi ON inscriptions(tournoi_id);
CREATE INDEX IF NOT EXISTS idx_types_tournoi ON type_commandites(tournoi_id);
CREATE INDEX IF NOT EXISTS idx_commandites_partenaire ON commandites(partenaire_id);
