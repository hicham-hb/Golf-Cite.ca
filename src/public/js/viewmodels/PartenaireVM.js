import { observable } from "../core/observable.js";
import { getJSON } from "../core/http.js";

export default function PartenaireVM() {
  const tournoiId = observable("");
  const types = observable([]);      
  const error = observable("");
  const summary = observable("");

  async function loadTypesForTournoi(id) {
    tournoiId.set(id || "");
    summary.set("");

    if (!id) {
      types.set([]);
      return;
    }

    try {
      error.set("");
      const data = await getJSON(`/api/tournois/${id}/types-commandites`);
      types.set(data);
    } catch (e) {
      types.set([]);
      error.set("Impossible de charger les types de commandites pour ce tournoi.");
    }
  }

  function computeSummary(selectedTypes) {
    if (!selectedTypes.length) {
      summary.set("Aucune commandite sélectionnée.");
      return;
    }

    const totalPrix = selectedTypes.reduce((s, t) => s + Number(t.prix || 0), 0);
    const totalPlaces = selectedTypes.reduce((s, t) => s + Number(t.nbPlaces || 0), 0);
    const totalEquipes = selectedTypes.reduce((s, t) => s + Number(t.nbEquipes || 0), 0);

    summary.set(
      `Sélection: ${selectedTypes.length} | Total prix: ${totalPrix} | Places: ${totalPlaces} | Équipes: ${totalEquipes}`
    );
  }

  return { tournoiId, types, error, summary, loadTypesForTournoi, computeSummary };
}
