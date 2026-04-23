// Transforme un tournoi brut (base de données) en objet ViewModel utilisable dans l’interface
export function tournoiToVM(t, isAdmin = false) {
  if (!t) return null;

  return {
    id: t.id,
    nom: t.nom,
    dateTournoi: t.dateTournoi,
    inscriptionsOuvertes: !!t.inscriptionsOuvertes,
    maxEquipesEmployes: t.maxEquipesEmployes,
    isAdmin
  };
}