import { observable } from "../core/observable.js";

export default function InscriptionVM() {
  const optionEquipe = observable("creer");
  const showNomEquipe = observable(true);
  const showCodeSecret = observable(false);
  const hint = observable("");

  function syncUI(value) {
    optionEquipe.set(value);

    if (value === "creer") {
      showNomEquipe.set(true);
      showCodeSecret.set(false);
      hint.set("Une équipe sera créée avec un code secret.");
      return;
    }

    if (value === "rejoindre") {
      showNomEquipe.set(false);
      showCodeSecret.set(true);
      hint.set("Entre le code secret de l’équipe pour la rejoindre.");
      return;
    }

    showNomEquipe.set(false);
    showCodeSecret.set(false);
    hint.set("Tu seras inscrit sans équipe.");
  }

  return { optionEquipe, showNomEquipe, showCodeSecret, hint, syncUI };
}
