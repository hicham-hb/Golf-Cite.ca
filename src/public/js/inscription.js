import InscriptionVM from "./viewmodels/InscriptionVM.js";

const vm = InscriptionVM();

const form = document.querySelector("#inscriptionForm");
const stepPanels = document.querySelectorAll("[data-step]");
const stepTabs = document.querySelectorAll("[data-step-tab]");
const nextButtons = document.querySelectorAll("[data-next-step]");
const prevButtons = document.querySelectorAll("[data-prev-step]");

const selectTournoi = document.querySelector('select[name="tournoi_id"]');

const inputCourriel = document.querySelector('input[name="courriel"]');
const inputAppellation = document.querySelector('input[name="appellation"]');
const inputPrenom = document.querySelector('input[name="prenom"]');
const inputNom = document.querySelector('input[name="nom"]');
const inputAdresse = document.querySelector('input[name="adresse"]');
const inputDateNaissance = document.querySelector('input[name="dateNaissance"]');
const inputTelephone = document.querySelector('input[name="telephone"]');

const selectOption = document.querySelector('select[name="optionEquipe"]');
const inputNomEquipe = document.querySelector('input[name="nomEquipe"]');
const inputCodeSecret = document.querySelector('input[name="codeSecret"]');
const hintBox = document.querySelector("#hintBox");

let currentStep = 1;

// Affiche ou masque un champ selon l’option choisie par l’utilisateur.
function setVisible(el, visible) {
  if (!el) return;
  el.style.display = visible ? "" : "none";
  el.disabled = !visible;
}

// Met à jour l’affichage visuel des étapes du formulaire et de l’étape active.
function updateStepUI(step) {
  currentStep = step;

  stepPanels.forEach((panel) => {
    const panelStep = Number(panel.dataset.step);
    panel.classList.toggle("stepHidden", panelStep !== step);
  });

  stepTabs.forEach((tab) => {
    const tabStep = Number(tab.dataset.stepTab);
    tab.classList.toggle("isActive", tabStep === step);
    tab.classList.toggle("isDone", tabStep < step);
  });
}

// Vérifie que l’utilisateur a bien sélectionné un tournoi à l’étape 1.
function validateStep1() {
  if (!selectTournoi.checkValidity()) {
    selectTournoi.reportValidity();
    return false;
  }
  return true;
}

// Vérifie que tous les champs obligatoires des informations personnelles sont valides à l’étape 2.
function validateStep2() {
  const requiredFields = [
    inputCourriel,
    inputAppellation,
    inputPrenom,
    inputNom,
    inputAdresse,
    inputDateNaissance,
    inputTelephone
  ];

  for (const field of requiredFields) {
    if (!field.checkValidity()) {
      field.reportValidity();
      return false;
    }
  }

  return true;
}

// Vérifie que les champs liés au choix d’équipe sont correctement remplis à l’étape 3.
function validateStep3() {
  const opt = selectOption.value;

  hintBox.className = "equipeHint muted";
  hintBox.textContent = vm.hint.get();

  if (opt === "creer" && !inputNomEquipe.disabled) {
    if (!inputNomEquipe.value.trim()) {
      inputNomEquipe.value = "";
      inputNomEquipe.required = true;
      inputNomEquipe.reportValidity();
      hintBox.textContent = "Le nom de l’équipe est obligatoire pour créer une équipe.";
      hintBox.className = "equipeHint error";
      return false;
    }
  } else {
    inputNomEquipe.required = false;
  }

  if (opt === "rejoindre" && !inputCodeSecret.disabled) {
    if (!inputCodeSecret.value.trim()) {
      inputCodeSecret.value = "";
      inputCodeSecret.required = true;
      inputCodeSecret.reportValidity();
      hintBox.textContent = "Le code secret est obligatoire pour rejoindre une équipe.";
      hintBox.className = "equipeHint error";
      return false;
    }
  } else {
    inputCodeSecret.required = false;
  }

  return true;
}

// Met à jour dynamiquement les champs d’équipe visibles selon le choix créer ou rejoindre.
function renderEquipeFields() {
  vm.syncUI(selectOption.value || "creer");

  hintBox.textContent = vm.hint.get();
  hintBox.className = "equipeHint muted";

  setVisible(inputNomEquipe, vm.showNomEquipe.get());
  setVisible(inputCodeSecret, vm.showCodeSecret.get());

  if (!inputCodeSecret.disabled) {
    inputCodeSecret.placeholder = "CODE SECRET (ex: A1B2C3)";
  }

  if (inputNomEquipe.disabled) inputNomEquipe.required = false;
  if (inputCodeSecret.disabled) inputCodeSecret.required = false;
}

// Passe à l’étape suivante seulement si l’étape courante est valide.
function goToNextStep(nextStep) {
  if (currentStep === 1 && !validateStep1()) return;
  if (currentStep === 2 && !validateStep2()) return;

  updateStepUI(nextStep);
}

// Revient simplement à l’étape précédente du formulaire.
function goToPrevStep(prevStep) {
  updateStepUI(prevStep);
}

nextButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextStep = Number(btn.dataset.nextStep);
    goToNextStep(nextStep);
  });
});

prevButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const prevStep = Number(btn.dataset.prevStep);
    goToPrevStep(prevStep);
  });
});

selectOption.addEventListener("change", () => {
  renderEquipeFields();
});

inputCodeSecret.addEventListener("input", () => {
  inputCodeSecret.value = inputCodeSecret.value.toUpperCase();
});

form.addEventListener("submit", (e) => {
  if (!validateStep3()) {
    e.preventDefault();
    return;
  }

  if (!form.checkValidity()) {
    e.preventDefault();
    form.reportValidity();
  }
});

renderEquipeFields();
updateStepUI(1);