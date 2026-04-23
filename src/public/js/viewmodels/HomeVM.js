import { observable } from "../core/observable.js";
import { getJSON } from "../core/http.js";

export default function HomeVM() {
  const tournois = observable([]);
  const equipes = observable([]);
  const error = observable("");

  async function load() {
    try {
      error.set("");
      tournois.set(await getJSON("/api/tournois"));
      equipes.set(await getJSON("/api/equipes/disponibles"));
    } catch {
      error.set("Impossible de charger les données.");
    }
  }

  return { tournois, equipes, error, load };
}