
/* =====================================
   MACRO TRACKER - APPLICATION
===================================== */


/* =====================================
   1. OBIETTIVI NUTRIZIONALI
===================================== */

const defaultGoals = {
  calories: 2400,
  protein: 150,
  carbs: 280,
  fats: 75,
  fiber: 30,
  water: 2000
};

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Errore nel recupero:", error);
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("Errore nel salvataggio:", error);
    return false;
  }
}

let goals = {
  ...defaultGoals,
  ...loadData("macroGoals", {})
};

Object.keys(defaultGoals).forEach(key => {
  if (!Number.isFinite(Number(goals[key])) || Number(goals[key]) <= 0) {
    goals[key] = defaultGoals[key];
  }
});


/* =====================================
   2. NAVIGAZIONE
===================================== */

const navButtons = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");
const pageButtons = document.querySelectorAll("[data-page]");

function openPage(pageName) {
  pages.forEach(page => {
    page.classList.toggle(
      "active",
      page.id === `page-${pageName}`
    );
  });

  navButtons.forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageName
    );
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

pageButtons.forEach(button => {
  button.addEventListener("click", () => {
    openPage(button.dataset.page);
  });
});


/* =====================================
   3. DATA CORRENTE
===================================== */

const today = new Date();

document.getElementById("today-label").textContent =
  new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "short"
  }).format(today).toUpperCase();


/* =====================================
   4. CONSUMI NUTRIZIONALI
===================================== */

const consumed = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fats: 0,
  fiber: 0
};


/* =====================================
   5. ACQUA
===================================== */

function getTodayKey() {
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `macroWater_${year}-${month}-${day}`;
}

const waterKey = getTodayKey();

let waterConsumed = loadData(waterKey, 0);

if (!Number.isFinite(waterConsumed) || waterConsumed < 0) {
  waterConsumed = 0;
}


/* =====================================
   6. AGGIORNAMENTO DASHBOARD
===================================== */


function updateDashboard() {

  // FORMATTAZIONE NUMERI
  // Massimo 2 cifre decimali, con virgola italiana

  const formatDisplayNumber = (value) =>
    Number(value).toLocaleString("it-IT", {
      maximumFractionDigits: 2
    });


  // CALORIE

  document.getElementById("calories-consumed").textContent =
    formatDisplayNumber(consumed.calories);

  document.getElementById("calories-target").textContent =
    goals.calories.toLocaleString("it-IT");

  const caloriePercentage = Math.min(
    consumed.calories / goals.calories * 100,
    100
  );

  document.getElementById("calories-progress").style.width =
    caloriePercentage + "%";

  document.getElementById("calories-percentage").textContent =
    Math.round(caloriePercentage) + "% completato";

  const remaining = Math.max(
    goals.calories - consumed.calories,
    0
  );

  document.getElementById("calories-remaining").textContent =
    formatDisplayNumber(remaining) + " kcal rimanenti";


  // MACRONUTRIENTI

  const macros = [
    {
      key: "protein",
      consumedId: "protein-consumed",
      targetId: "protein-target",
      progressId: "protein-progress"
    },
    {
      key: "carbs",
      consumedId: "carbs-consumed",
      targetId: "carbs-target",
      progressId: "carbs-progress"
    },
    {
      key: "fats",
      consumedId: "fats-consumed",
      targetId: "fats-target",
      progressId: "fats-progress"
    },
    {
      key: "fiber",
      consumedId: "fiber-consumed",
      targetId: "fiber-target",
      progressId: "fiber-progress"
    }
  ];

  macros.forEach(macro => {

    document.getElementById(macro.consumedId).innerHTML =
      formatDisplayNumber(consumed[macro.key]) + " <small>g</small>";

    document.getElementById(macro.targetId).textContent =
      goals[macro.key];

    const percentage = Math.min(
      consumed[macro.key] / goals[macro.key] * 100,
      100
    );

    document.getElementById(macro.progressId).style.width =
      percentage + "%";
  });


  // ACQUA

  document.getElementById("water-consumed").textContent =
    waterConsumed.toLocaleString("it-IT") + " ml";

  document.getElementById("water-target").textContent =
    goals.water.toLocaleString("it-IT");
}

/* =====================================
   7. MODIFICA OBIETTIVI
===================================== */

const goalsForm = document.getElementById("goals-form");

const goalFields = {
  calories: "goal-calories",
  protein: "goal-protein",
  carbs: "goal-carbs",
  fats: "goal-fats",
  fiber: "goal-fiber",
  water: "goal-water"
};

function fillGoalsForm() {
  Object.entries(goalFields).forEach(([key, id]) => {
    document.getElementById(id).value = goals[key];
  });
}

fillGoalsForm();

goalsForm.addEventListener("submit", event => {

  event.preventDefault();

  const newGoals = {};

  for (const [key, id] of Object.entries(goalFields)) {

    const value = Number(document.getElementById(id).value);

    if (
      !Number.isFinite(value) ||
      value < 0 ||
      ((key === "calories" || key === "water") && value === 0)
    ) {
      document.getElementById("goals-message").textContent =
        "Controlla i valori inseriti.";
      return;
    }

    newGoals[key] = value;
  }

  goals = newGoals;

  if (!saveData("macroGoals", goals)) {
    document.getElementById("goals-message").textContent =
      "Errore nel salvataggio. Riprova.";
    return;
  }

  updateDashboard();

  document.getElementById("goals-message").textContent =
    "Obiettivi salvati correttamente!";
});


/* =====================================
   8. PULSANTI ACQUA
===================================== */

document.querySelectorAll(".water-add").forEach(button => {

  button.addEventListener("click", () => {

    const amount = Number(button.dataset.amount);

    if (!Number.isFinite(amount) || amount <= 0) return;

    waterConsumed += amount;

    if (!saveData(waterKey, waterConsumed)) {
      waterConsumed -= amount;
      alert("Errore nel salvataggio dell'acqua.");
    }

    updateDashboard();
  });
});


/* =====================================
   9. IMPOSTAZIONI
===================================== */

document.getElementById("settings-shortcut")
  .addEventListener("click", () => openPage("profile"));


/* =====================================
   10. DATABASE ALIMENTARE
===================================== */

// Recupera gli alimenti già salvati.

let foods = loadData("macroFoods", []);

if (!Array.isArray(foods)) {
  foods = [];
}

const foodForm = document.getElementById("food-form");
const foodList = document.getElementById("food-list");
const foodSearch = document.getElementById("food-search");

const showFoodButton = document.getElementById("show-food-form");
const cancelFoodButton = document.getElementById("cancel-food-form");

let editingFoodId = null;


// Genera un identificativo univoco.

function createFoodId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 9);
}


// Apertura modulo.

function openFoodForm(food = null) {

  foodForm.hidden = false;

  editingFoodId = food ? food.id : null;

  document.getElementById("food-name").value =
    food ? food.name : "";

  document.getElementById("food-category").value =
    food ? food.category : "Cereali";

  document.getElementById("food-calories").value =
    food ? food.calories : "";

  document.getElementById("food-protein").value =
    food ? food.protein : "";

  document.getElementById("food-carbs").value =
    food ? food.carbs : "";

  document.getElementById("food-fats").value =
    food ? food.fats : "";

  document.getElementById("food-fiber").value =
    food ? food.fiber : "";

  document.getElementById("food-message").textContent = "";

  const submitButton = foodForm.querySelector('button[type="submit"]');

  submitButton.textContent = food
    ? "Salva modifiche"
    : "Salva alimento";

  foodForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  document.getElementById("food-name").focus();
}


// Chiusura modulo.

function closeFoodForm() {

  foodForm.reset();
  foodForm.hidden = true;
  editingFoodId = null;

  foodForm.querySelector('button[type="submit"]').textContent =
    "Salva alimento";
}

showFoodButton.addEventListener("click", () => {
  openFoodForm();
});

cancelFoodButton.addEventListener("click", closeFoodForm);


// Controlla che i valori nutrizionali siano corretti.

function getFoodFormData() {

  const name = document.getElementById("food-name").value.trim();

  const category = document.getElementById("food-category").value;

  const fields = {
    calories: "food-calories",
    protein: "food-protein",
    carbs: "food-carbs",
    fats: "food-fats",
    fiber: "food-fiber"
  };

  const values = {};

  if (!name) {
    throw new Error("Inserisci il nome dell'alimento.");
  }

  for (const [key, id] of Object.entries(fields)) {

    const input = document.getElementById(id);
    const value = Number(input.value);

    if (
      input.value.trim() === "" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > (key === "calories" ? 1000 : 100)
    ) {
      throw new Error("Controlla i valori nutrizionali inseriti.");
    }

    values[key] = value;
  }

  return {
    name,
    category,
    ...values
  };
}


// Salvataggio di un alimento nuovo o modificato.

foodForm.addEventListener("submit", event => {

  event.preventDefault();

  const message = document.getElementById("food-message");

  try {

    const foodData = getFoodFormData();

    if (editingFoodId !== null) {

      foods = foods.map(food => {

        if (food.id === editingFoodId) {
          return {
            ...food,
            ...foodData
          };
        }

        return food;
      });

    } else {

      foods.push({
        id: createFoodId(),
        ...foodData,
        createdAt: new Date().toISOString()
      });

    }

    if (!saveData("macroFoods", foods)) {
      message.textContent =
        "Spazio di salvataggio non disponibile. Riprova.";
      return;
    }

    message.textContent = editingFoodId !== null
      ? "Alimento modificato correttamente!"
      : "Alimento salvato correttamente!";

    closeFoodForm();

    renderFoods();

  } catch (error) {

    message.textContent = error.message;

  }

});


// Visualizzazione dei valori nutrizionali.

function formatNumber(value) {
  return Number(value).toLocaleString("it-IT", {
    maximumFractionDigits: 1
  });
}


// Creazione sicura delle schede alimentari.

function renderFoods() {

  const query = foodSearch.value.trim().toLowerCase();

  const filteredFoods = foods
    .filter(food =>
      food.name.toLowerCase().includes(query) ||
      food.category.toLowerCase().includes(query)
    )
    .sort((a, b) => a.name.localeCompare(b.name, "it"));

  document.getElementById("food-count").textContent =
    foods.length + (foods.length === 1 ? " alimento" : " alimenti");

  foodList.replaceChildren();

  if (filteredFoods.length === 0) {

    const empty = document.createElement("div");
    empty.className = "placeholder-card";

    const icon = document.createElement("div");
    icon.className = "placeholder-icon";
    icon.textContent = query ? "⌕" : "＋";

    const title = document.createElement("h2");
    title.textContent = query
      ? "Nessun risultato"
      : "La tua libreria è vuota";

    const description = document.createElement("p");
    description.textContent = query
      ? "Non abbiamo trovato alimenti corrispondenti alla ricerca."
      : "Aggiungi il tuo primo alimento per iniziare a costruire il database personale.";

    empty.append(icon, title, description);
    foodList.appendChild(empty);

    return;
  }

  filteredFoods.forEach(food => {

    const card = document.createElement("article");
    card.className = "food-card";

    const heading = document.createElement("div");
    heading.className = "food-card-heading";

    const nameContainer = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = food.name;

    const category = document.createElement("span");
    category.className = "food-category";
    category.textContent = food.category;

    nameContainer.append(name, category);

    const calories = document.createElement("strong");
    calories.className = "food-calories";
    calories.textContent = formatNumber(food.calories) + " kcal";

    heading.append(nameContainer, calories);

    const values = document.createElement("div");
    values.className = "food-values";

    const nutrients = [
      ["Proteine", food.protein, "g"],
      ["Carboidrati", food.carbs, "g"],
      ["Grassi", food.fats, "g"],
      ["Fibre", food.fiber, "g"]
    ];

    nutrients.forEach(([label, value, unit]) => {

      const item = document.createElement("div");
      item.className = "food-nutrient";

      const nutrientName = document.createElement("span");
      nutrientName.textContent = label;

      const nutrientValue = document.createElement("strong");
      nutrientValue.textContent = formatNumber(value) + " " + unit;

      item.append(nutrientName, nutrientValue);
      values.appendChild(item);

    });

    const footer = document.createElement("div");
    footer.className = "food-card-footer";

    const reference = document.createElement("span");
    reference.textContent = "Valori per 100 g";

    const actions = document.createElement("div");
    actions.className = "food-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "food-edit";
    editButton.dataset.action = "edit";
    editButton.dataset.id = food.id;
    editButton.textContent = "Modifica";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "food-delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = food.id;
    deleteButton.textContent = "Elimina";

    actions.append(editButton, deleteButton);
    footer.append(reference, actions);

    card.append(heading, values, footer);
    foodList.appendChild(card);

  });

}


// Ricerca in tempo reale.

foodSearch.addEventListener("input", renderFoods);


// Modifica ed eliminazione.

foodList.addEventListener("click", event => {

  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = button.dataset.id;

  const food = foods.find(item => item.id === id);

  if (!food) return;

  if (button.dataset.action === "edit") {

    openFoodForm(food);

  }

  if (button.dataset.action === "delete") {

    const confirmed = confirm(
      `Vuoi eliminare "${food.name}" dalla tua libreria?`
    );

    if (!confirmed) return;

    const previousFoods = foods;

    foods = foods.filter(item => item.id !== id);

    if (!saveData("macroFoods", foods)) {
      foods = previousFoods;
      alert("Errore durante l'eliminazione.");
      return;
    }

    renderFoods();

  }

});


/* =====================================
   11. DIARIO ALIMENTARE - CALCOLO
===================================== */


/* =====================================
   11. DIARIO ALIMENTARE
===================================== */

// ELEMENTI HTML

const diaryFoodSelect = document.getElementById("diary-food");
const diaryQuantityInput = document.getElementById("diary-quantity");
const diaryEntryForm = document.getElementById("diary-entry-form");
const diaryDateInput = document.getElementById("diary-date");

const diaryMealsContainer = document.getElementById("diary-meals");
const diaryMessage = document.getElementById("diary-message");


// CATEGORIE DEI PASTI

const diaryMealTypes = {
  breakfast: {
    name: "Colazione",
    emoji: "☀"
  },
  lunch: {
    name: "Pranzo",
    emoji: "◉"
  },
  dinner: {
    name: "Cena",
    emoji: "☾"
  },
  snack: {
    name: "Spuntini",
    emoji: "✳"
  }
};


// DATA LOCALE

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

diaryDateInput.value = getLocalDateString();


// DATABASE DEL DIARIO

let diaryData = loadData("macroDiary", {});

if (
  !diaryData ||
  typeof diaryData !== "object" ||
  Array.isArray(diaryData)
) {
  diaryData = {};
}


// GENERAZIONE ID

function createDiaryEntryId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 9);
}


// ALIMENTI DISPONIBILI NEL MENU

function renderDiaryFoodOptions() {

  const previousSelection = diaryFoodSelect.value;

  diaryFoodSelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = foods.length
    ? "Seleziona un alimento"
    : "Aggiungi prima un alimento al database";

  diaryFoodSelect.appendChild(placeholder);

  const sortedFoods = [...foods].sort((a, b) =>
    a.name.localeCompare(b.name, "it")
  );

  sortedFoods.forEach(food => {

    const option = document.createElement("option");

    option.value = food.id;
    option.textContent = food.name;

    diaryFoodSelect.appendChild(option);

  });

  if (sortedFoods.some(food => food.id === previousSelection)) {
    diaryFoodSelect.value = previousSelection;
  }
}


// RECUPERO ALIMENTO SELEZIONATO

function getSelectedDiaryFood() {

  return foods.find(food =>
    food.id === diaryFoodSelect.value
  ) || null;

}


// CALCOLO NUTRIZIONALE

function calculateDiaryNutrition(food, quantity) {

  const multiplier = quantity / 100;

  return {
    calories: food.calories * multiplier,
    protein: food.protein * multiplier,
    carbs: food.carbs * multiplier,
    fats: food.fats * multiplier,
    fiber: food.fiber * multiplier
  };

}


// ANTEPRIMA NUTRIZIONALE

function updateDiaryPreview() {

  const food = getSelectedDiaryFood();
  const quantity = Number(diaryQuantityInput.value);

  let nutrition = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0
  };

  if (
    food &&
    Number.isFinite(quantity) &&
    quantity > 0
  ) {
    nutrition = calculateDiaryNutrition(food, quantity);
  }

  document.getElementById("preview-calories").textContent =
    formatNumber(nutrition.calories);

  document.getElementById("preview-protein").textContent =
    formatNumber(nutrition.protein);

  document.getElementById("preview-carbs").textContent =
    formatNumber(nutrition.carbs);

  document.getElementById("preview-fats").textContent =
    formatNumber(nutrition.fats);

  document.getElementById("preview-fiber").textContent =
    formatNumber(nutrition.fiber);

}


// EVENTI ANTEPRIMA

diaryFoodSelect.addEventListener("change", updateDiaryPreview);

diaryQuantityInput.addEventListener("input", updateDiaryPreview);

diaryFoodSelect.addEventListener("focus", renderDiaryFoodOptions);


// RECUPERO REGISTRAZIONI DI UNA DATA

function getDiaryEntries(date) {

  const entries = diaryData[date];

  return Array.isArray(entries) ? entries : [];

}


// CALCOLO TOTALI DI UNA GIORNATA

function calculateDiaryTotals(date) {

  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0
  };

  getDiaryEntries(date).forEach(entry => {

    Object.keys(totals).forEach(key => {

      const value = Number(entry.nutrition?.[key]);

      if (Number.isFinite(value)) {
        totals[key] += value;
      }

    });

  });

  return totals;

}


// AGGIORNAMENTO RIEPILOGO DIARIO

function updateDiaryTotals(date) {

  const totals = calculateDiaryTotals(date);

  document.getElementById("diary-total-calories").textContent =
    formatNumber(totals.calories);

  document.getElementById("diary-total-protein").textContent =
    formatNumber(totals.protein);

  document.getElementById("diary-total-carbs").textContent =
    formatNumber(totals.carbs);

  document.getElementById("diary-total-fats").textContent =
    formatNumber(totals.fats);

  document.getElementById("diary-total-fiber").textContent =
    formatNumber(totals.fiber);

}


// SINCRONIZZAZIONE DASHBOARD

function syncDashboardFromDiary() {

  const currentDate = getLocalDateString();

  const totals = calculateDiaryTotals(currentDate);

  Object.keys(consumed).forEach(key => {
    consumed[key] = totals[key];
  });

  updateDashboard();

}


// CREAZIONE ELEMENTI HTML SICURI

function createDiaryTextElement(tag, className, content) {

  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  element.textContent = content;

  return element;

}


// VISUALIZZAZIONE DEI PASTI

function renderDiaryEntries(date) {

  diaryMealsContainer.replaceChildren();

  const entries = getDiaryEntries(date);

  Object.entries(diaryMealTypes).forEach(([mealKey, mealInfo]) => {

    const mealEntries = entries.filter(entry =>
      entry.meal === mealKey
    );

    const group = document.createElement("div");
    group.className = "diary-meal-group";

    const heading = document.createElement("div");
    heading.className = "section-heading";

    const titleContainer = document.createElement("div");

    const title = document.createElement("h2");
    title.textContent = mealInfo.emoji + " " + mealInfo.name;

    const count = document.createElement("span");
    count.className = "small-muted";
    count.textContent = mealEntries.length +
      (mealEntries.length === 1 ? " alimento" : " alimenti");

    titleContainer.append(title, count);
    heading.appendChild(titleContainer);

    group.appendChild(heading);

    if (mealEntries.length === 0) {

      const empty = createDiaryTextElement(
        "p",
        "small-muted",
        "Nessun alimento inserito."
      );

      group.appendChild(empty);

    } else {

      mealEntries.forEach(entry => {

        const card = document.createElement("article");
        card.className = "food-card diary-entry-card";

        const top = document.createElement("div");
        top.className = "food-card-heading";

        const name = createDiaryTextElement(
          "h3",
          "",
          entry.foodName
        );

        const quantity = createDiaryTextElement(
          "span",
          "food-category",
          formatNumber(entry.quantity) + " g"
        );

        const nameContainer = document.createElement("div");
        nameContainer.append(name, quantity);

        const calories = createDiaryTextElement(
          "strong",
          "food-calories",
          formatNumber(entry.nutrition.calories) + " kcal"
        );

        top.append(nameContainer, calories);

        const values = document.createElement("div");
        values.className = "food-values";

        const nutrients = [
          ["Proteine", entry.nutrition.protein],
          ["Carboidrati", entry.nutrition.carbs],
          ["Grassi", entry.nutrition.fats],
          ["Fibre", entry.nutrition.fiber]
        ];

        nutrients.forEach(([label, value]) => {

          const item = document.createElement("div");
          item.className = "food-nutrient";

          const nutrientName = createDiaryTextElement(
            "span",
            "",
            label
          );

          const nutrientValue = createDiaryTextElement(
            "strong",
            "",
            formatNumber(value) + " g"
          );

          item.append(nutrientName, nutrientValue);
          values.appendChild(item);

        });

        const footer = document.createElement("div");
        footer.className = "food-card-footer";

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "food-delete";
        removeButton.dataset.diaryDelete = entry.id;
        removeButton.textContent = "Elimina";

        footer.appendChild(removeButton);

        card.append(top, values, footer);

        group.appendChild(card);

      });

    }

    diaryMealsContainer.appendChild(group);

  });

}


// AGGIORNAMENTO COMPLETO DEL DIARIO


// AGGIORNAMENTO PASTI NELLA HOME

function renderHomeMeals() {

  const container = document.getElementById("home-meal-list");

  if (!container) return;

  container.replaceChildren();

  const todayEntries = getDiaryEntries(getLocalDateString());

  Object.entries(diaryMealTypes).forEach(([mealKey, mealInfo]) => {

    const mealEntries = todayEntries.filter(entry =>
      entry.meal === mealKey
    );

    const card = document.createElement("article");
    card.className = "meal-card";

    const emoji = document.createElement("div");
    emoji.className = "meal-emoji";
    emoji.textContent = mealInfo.emoji;

    const info = document.createElement("div");
    info.className = "meal-info";

    const title = document.createElement("strong");
    title.textContent = mealInfo.name;

    const description = document.createElement("span");

    if (mealEntries.length === 0) {

      description.textContent = "Nessun alimento inserito";

    } else {

      description.textContent = mealEntries
        .map(entry =>
          `${entry.foodName} (${formatNumber(entry.quantity)} g)`
        )
        .join(", ");

    }

    info.append(title, description);

    const action = document.createElement("div");
    action.className = "meal-action";

    if (mealEntries.length > 0) {

      const calories = mealEntries.reduce(
        (total, entry) => total + entry.nutrition.calories,
        0
      );

      action.textContent = formatNumber(calories) + " kcal";

    } else {

      action.textContent = "—";

    }

    card.append(emoji, info, action);

    container.appendChild(card);

  });

}


function renderDiary() {

  const selectedDate = diaryDateInput.value;

  if (!selectedDate) return;

renderDiaryEntries(selectedDate);
updateDiaryTotals(selectedDate);

// Aggiorna la Home soltanto con i dati di oggi.
renderHomeMeals();
syncDashboardFromDiary();

}


// REGISTRAZIONE DI UN NUOVO PASTO

diaryEntryForm.addEventListener("submit", event => {

  event.preventDefault();

  const date = diaryDateInput.value;
  const meal = document.getElementById("diary-meal").value;
  const food = getSelectedDiaryFood();
  const quantity = Number(diaryQuantityInput.value);

  if (!date) {
    diaryMessage.textContent = "Seleziona una data.";
    return;
  }

  if (!diaryMealTypes[meal]) {
    diaryMessage.textContent = "Seleziona un pasto valido.";
    return;
  }

  if (!food) {
    diaryMessage.textContent = "Seleziona un alimento.";
    return;
  }

  if (
    !Number.isFinite(quantity) ||
    quantity <= 0 ||
    quantity > 10000
  ) {
    diaryMessage.textContent =
      "Inserisci una quantità valida, superiore a zero.";
    return;
  }

  const entry = {
    id: createDiaryEntryId(),
    meal,
    foodId: food.id,
    foodName: food.name,
    quantity,

    // Copia dei valori: le modifiche future
    // al database non cambieranno i pasti registrati.
    nutrition: calculateDiaryNutrition(food, quantity),

    createdAt: new Date().toISOString()
  };

  const previousEntries = getDiaryEntries(date);

  diaryData[date] = [...previousEntries, entry];

  if (!saveData("macroDiary", diaryData)) {

    diaryData[date] = previousEntries;

    diaryMessage.textContent =
      "Errore nel salvataggio. Riprova.";

    return;
  }

  diaryMessage.textContent =
    "Alimento registrato correttamente!";

  diaryQuantityInput.value = 100;

  updateDiaryPreview();

  renderDiary();

});


// ELIMINAZIONE DI UN PASTO

diaryMealsContainer.addEventListener("click", event => {

  const button = event.target.closest("[data-diary-delete]");

  if (!button) return;

  const id = button.dataset.diaryDelete;
  const date = diaryDateInput.value;

  const previousEntries = getDiaryEntries(date);

  const entry = previousEntries.find(item => item.id === id);

  if (!entry) return;

  const confirmed = confirm(
    `Vuoi eliminare "${entry.foodName}" dal diario?`
  );

  if (!confirmed) return;

  diaryData[date] = previousEntries.filter(item =>
    item.id !== id
  );

  if (!saveData("macroDiary", diaryData)) {

    diaryData[date] = previousEntries;

    alert("Errore durante l'eliminazione. Riprova.");

    return;
  }

  diaryMessage.textContent =
    "Registrazione eliminata.";

  renderDiary();

});


// CAMBIO DATA

diaryDateInput.addEventListener("change", () => {

  diaryMessage.textContent = "";

  renderDiary();

});

// INIZIALIZZAZIONE DEL DIARIO

renderDiaryFoodOptions();

updateDiaryPreview();

// Carica immediatamente i dati del giorno corrente
// nella Home e nel riepilogo del Diario.
renderDiary();

/* =========================================
   PASTI PREFERITI
========================================= */

// ELEMENTI HTML

const favoriteMealForm = document.getElementById("favorite-meal-form");
const favoriteMealNameInput = document.getElementById("favorite-meal-name");
const favoriteMealDescriptionInput = document.getElementById("favorite-meal-description");

const favoriteFoodSelect = document.getElementById("favorite-food-select");
const favoriteFoodQuantity = document.getElementById("favorite-food-quantity");

const favoriteIngredientsList = document.getElementById("favorite-ingredients-list");
const favoriteMealsList = document.getElementById("favorite-meals-list");

const favoriteMealMessage = document.getElementById("favorite-meal-message");

const showFavoriteMealFormButton = document.getElementById("show-favorite-meal-form");
const cancelFavoriteMealButton = document.getElementById("cancel-favorite-meal");
const addFavoriteFoodButton = document.getElementById("add-favorite-food");


// DATABASE PASTI PREFERITI

let favoriteMealsData = loadData("macroFavoriteMeals", []);

if (!Array.isArray(favoriteMealsData)) {
  favoriteMealsData = [];
}


// STATO DEL MODULO

let favoriteDraftIngredients = [];
let editingFavoriteMealId = null;


// GENERAZIONE ID

function createFavoriteMealId() {
  return createDiaryEntryId();
}


// CALCOLO VALORI NUTRIZIONALI

function calculateFavoriteMealTotals(ingredients) {

  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0
  };

  ingredients.forEach(ingredient => {

    Object.keys(totals).forEach(key => {

      const value = Number(ingredient.nutrition?.[key]);

      if (Number.isFinite(value)) {
        totals[key] += value;
      }

    });

  });

  return totals;
}


// AGGIORNAMENTO ANTEPRIMA NUTRIZIONALE

function updateFavoriteMealPreview() {

  const totals = calculateFavoriteMealTotals(
    favoriteDraftIngredients
  );

  document.getElementById("favorite-total-calories").textContent =
    formatNumber(totals.calories) + " kcal";

  document.getElementById("favorite-total-protein").textContent =
    formatNumber(totals.protein) + " g";

  document.getElementById("favorite-total-carbs").textContent =
    formatNumber(totals.carbs) + " g";

  document.getElementById("favorite-total-fats").textContent =
    formatNumber(totals.fats) + " g";

  document.getElementById("favorite-total-fiber").textContent =
    formatNumber(totals.fiber) + " g";

}


// AGGIORNAMENTO MENU ALIMENTI

function renderFavoriteFoodOptions() {

  const previousSelection = favoriteFoodSelect.value;

  favoriteFoodSelect.replaceChildren();

  const placeholder = document.createElement("option");

  placeholder.value = "";
  placeholder.textContent = foods.length
    ? "Seleziona un alimento..."
    : "Aggiungi prima un alimento al database";

  favoriteFoodSelect.appendChild(placeholder);

  const sortedFoods = [...foods].sort((a, b) =>
    a.name.localeCompare(b.name, "it")
  );

  sortedFoods.forEach(food => {

    const option = document.createElement("option");

    option.value = food.id;
    option.textContent = food.name;

    favoriteFoodSelect.appendChild(option);

  });

  if (sortedFoods.some(food => food.id === previousSelection)) {
    favoriteFoodSelect.value = previousSelection;
  }

}


// RENDERING INGREDIENTI TEMPORANEI

function renderFavoriteDraftIngredients() {

  favoriteIngredientsList.replaceChildren();

  if (favoriteDraftIngredients.length === 0) {

    const empty = document.createElement("div");
    empty.className = "placeholder-card";

    const title = document.createElement("h2");
    title.textContent = "Nessun ingrediente";

    const description = document.createElement("p");
    description.textContent =
      "Seleziona un alimento per iniziare a comporre il pasto.";

    empty.append(title, description);

    favoriteIngredientsList.appendChild(empty);

    updateFavoriteMealPreview();

    return;
  }

  favoriteDraftIngredients.forEach((ingredient, index) => {

    const card = document.createElement("article");
    card.className = "food-card";

    const heading = document.createElement("div");
    heading.className = "food-card-heading";

    const info = document.createElement("div");

    const name = createDiaryTextElement(
      "h3",
      "",
      ingredient.foodName
    );

    const quantity = createDiaryTextElement(
      "span",
      "food-category",
      formatNumber(ingredient.quantity) + " g"
    );

    info.append(name, quantity);

    const calories = createDiaryTextElement(
      "strong",
      "food-calories",
      formatNumber(ingredient.nutrition.calories) + " kcal"
    );

    heading.append(info, calories);

    const footer = document.createElement("div");
    footer.className = "food-card-footer";

    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.className = "food-delete";
    removeButton.dataset.draftDelete = index;
    removeButton.textContent = "Rimuovi";

    footer.appendChild(removeButton);

    card.append(heading, footer);

    favoriteIngredientsList.appendChild(card);

  });

  updateFavoriteMealPreview();

}


// AGGIUNTA INGREDIENTE

addFavoriteFoodButton.addEventListener("click", () => {

  const foodId = favoriteFoodSelect.value;
  const quantity = Number(favoriteFoodQuantity.value);

  const food = foods.find(item => item.id === foodId);

  if (!food) {
    favoriteMealMessage.textContent =
      "Seleziona un alimento valido.";

    return;
  }

  if (
    !Number.isFinite(quantity) ||
    quantity <= 0 ||
    quantity > 10000
  ) {

    favoriteMealMessage.textContent =
      "Inserisci una quantità valida.";

    return;
  }

  const ingredient = {
    id: createFavoriteMealId(),

    foodId: food.id,
    foodName: food.name,

    quantity,

    nutrition: calculateDiaryNutrition(food, quantity)
  };

  favoriteDraftIngredients.push(ingredient);

  favoriteFoodSelect.value = "";
  favoriteFoodQuantity.value = "";

  favoriteMealMessage.textContent = "";

  renderFavoriteDraftIngredients();

});


// RIMOZIONE INGREDIENTI TEMPORANEI

favoriteIngredientsList.addEventListener("click", event => {

  const button = event.target.closest("[data-draft-delete]");

  if (!button) return;

  const index = Number(button.dataset.draftDelete);

  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= favoriteDraftIngredients.length
  ) {
    return;
  }

  favoriteDraftIngredients.splice(index, 1);

  renderFavoriteDraftIngredients();

});


// APERTURA MODULO NUOVO PASTO

showFavoriteMealFormButton.addEventListener("click", () => {

  editingFavoriteMealId = null;

  favoriteMealForm.reset();

  favoriteDraftIngredients = [];

  favoriteMealMessage.textContent = "";

  renderFavoriteFoodOptions();
  renderFavoriteDraftIngredients();

  favoriteMealForm.hidden = false;

  favoriteMealForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

});


// CHIUSURA MODULO

cancelFavoriteMealButton.addEventListener("click", () => {

  favoriteMealForm.hidden = true;

  favoriteMealForm.reset();

  favoriteDraftIngredients = [];
  editingFavoriteMealId = null;

  favoriteMealMessage.textContent = "";

});


// SALVATAGGIO O MODIFICA PASTO

favoriteMealForm.addEventListener("submit", event => {

  event.preventDefault();

  const name = favoriteMealNameInput.value.trim();

  const description =
    favoriteMealDescriptionInput.value.trim();

  if (!name) {

    favoriteMealMessage.textContent =
      "Inserisci il nome del pasto.";

    return;
  }

  if (favoriteDraftIngredients.length === 0) {

    favoriteMealMessage.textContent =
      "Aggiungi almeno un ingrediente.";

    return;
  }

  const previousData = [...favoriteMealsData];

  const existingMeal = editingFavoriteMealId
    ? favoriteMealsData.find(meal =>
        meal.id === editingFavoriteMealId
      )
    : null;

  const favoriteMeal = {

    id: editingFavoriteMealId || createFavoriteMealId(),

    name,
    description,

    ingredients: favoriteDraftIngredients.map(ingredient => ({
      ...ingredient,
      nutrition: { ...ingredient.nutrition }
    })),

    totals: calculateFavoriteMealTotals(
      favoriteDraftIngredients
    ),

    createdAt: existingMeal?.createdAt ||
      new Date().toISOString(),

    updatedAt: new Date().toISOString()

  };

  if (editingFavoriteMealId) {

    favoriteMealsData = favoriteMealsData.map(meal =>
      meal.id === editingFavoriteMealId
        ? favoriteMeal
        : meal
    );

  } else {

    favoriteMealsData.push(favoriteMeal);

  }

  if (!saveData("macroFavoriteMeals", favoriteMealsData)) {

    favoriteMealsData = previousData;

    favoriteMealMessage.textContent =
      "Errore durante il salvataggio. Riprova.";

    return;
  }

  favoriteMealMessage.textContent =
    editingFavoriteMealId
      ? "Pasto modificato correttamente!"
      : "Pasto salvato correttamente!";

  favoriteMealForm.hidden = true;

  favoriteMealForm.reset();

  favoriteDraftIngredients = [];
  editingFavoriteMealId = null;

  renderFavoriteMeals();

});


// VISUALIZZAZIONE PASTI SALVATI

function renderFavoriteMeals() {

  favoriteMealsList.replaceChildren();

  const count = favoriteMealsData.length;

  document.getElementById("favorite-meal-count").textContent =
    count + (count === 1 ? " pasto" : " pasti");

  if (count === 0) {

    const empty = document.createElement("div");
    empty.className = "placeholder-card";

    const icon = document.createElement("div");
    icon.className = "placeholder-icon";
    icon.textContent = "♡";

    const title = document.createElement("h2");
    title.textContent = "Nessun pasto salvato";

    const description = document.createElement("p");
    description.textContent =
      "Crea il tuo primo pasto preferito per velocizzare il tracciamento alimentare.";

    empty.append(icon, title, description);

    favoriteMealsList.appendChild(empty);

    return;
  }

  favoriteMealsData.forEach(meal => {

    const card = document.createElement("article");
    card.className = "food-card favorite-meal-card";

    const heading = document.createElement("div");
    heading.className = "food-card-heading";

    const info = document.createElement("div");

    const name = createDiaryTextElement(
      "h3",
      "",
      meal.name
    );

    const description = createDiaryTextElement(
      "p",
      "small-muted",
      meal.description || "Pasto personalizzato"
    );

    info.append(name, description);

    const calories = createDiaryTextElement(
      "strong",
      "food-calories",
      formatNumber(meal.totals.calories) + " kcal"
    );

    heading.append(info, calories);

    const ingredients = document.createElement("p");
    ingredients.className = "small-muted";

    ingredients.textContent = meal.ingredients
      .map(ingredient =>
        ingredient.foodName + " (" +
        formatNumber(ingredient.quantity) + " g)"
      )
      .join(" · ");

    const values = document.createElement("div");
    values.className = "food-values";

    const nutrients = [
      ["Proteine", meal.totals.protein],
      ["Carboidrati", meal.totals.carbs],
      ["Grassi", meal.totals.fats],
      ["Fibre", meal.totals.fiber]
    ];

    nutrients.forEach(([label, value]) => {

      const item = document.createElement("div");
      item.className = "food-nutrient";

      const nutrientName = createDiaryTextElement(
        "span",
        "",
        label
      );

      const nutrientValue = createDiaryTextElement(
        "strong",
        "",
        formatNumber(value) + " g"
      );

      item.append(nutrientName, nutrientValue);

      values.appendChild(item);

    });

    const footer = document.createElement("div");
    footer.className = "food-card-footer";

    const registerButton = document.createElement("button");
    registerButton.type = "button";
    registerButton.className = "primary-button";
    registerButton.dataset.favoriteAction = "register";
    registerButton.dataset.favoriteId = meal.id;
    registerButton.textContent = "＋ Registra nel diario";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "secondary-button";
    editButton.dataset.favoriteAction = "edit";
    editButton.dataset.favoriteId = meal.id;
    editButton.textContent = "Modifica";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "food-delete";
    deleteButton.dataset.favoriteAction = "delete";
    deleteButton.dataset.favoriteId = meal.id;
    deleteButton.textContent = "Elimina";

    footer.append(registerButton, editButton, deleteButton);

    card.append(heading, ingredients, values, footer);

    favoriteMealsList.appendChild(card);

  });

}


// MODIFICA PASTO ESISTENTE

function editFavoriteMeal(id) {

  const meal = favoriteMealsData.find(item =>
    item.id === id
  );

  if (!meal) return;

  editingFavoriteMealId = meal.id;

  favoriteMealNameInput.value = meal.name;

  favoriteMealDescriptionInput.value =
    meal.description || "";

  favoriteDraftIngredients = meal.ingredients.map(
    ingredient => ({
      ...ingredient,
      nutrition: { ...ingredient.nutrition }
    })
  );

  favoriteMealMessage.textContent = "";

  renderFavoriteFoodOptions();
  renderFavoriteDraftIngredients();

  favoriteMealForm.hidden = false;

  favoriteMealForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}


// REGISTRAZIONE PASTO NEL DIARIO


// APERTURA SCELTA CATEGORIA PASTO

function showFavoriteMealRegistration(id, card) {

  const meal = favoriteMealsData.find(item =>
    item.id === id
  );

  if (!meal || !card) return;

  const date = diaryDateInput.value;

  if (!date) {
    alert("Seleziona prima una data nel Diario.");
    return;
  }

  // Rimuove un eventuale selettore già aperto
  card.querySelector(".favorite-register-panel")?.remove();

  const panel = document.createElement("div");
  panel.className = "favorite-register-panel";

  const label = document.createElement("label");
  label.textContent = "In quale pasto vuoi inserirlo?";

  const select = document.createElement("select");
  select.className = "favorite-register-select";

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Seleziona il momento della giornata...";
  select.appendChild(placeholder);

  // Recupera automaticamente le categorie del Diario
  Object.entries(diaryMealTypes).forEach(([key, info]) => {

    const option = document.createElement("option");

    option.value = key;
    option.textContent = info.emoji + " " + info.name;

    select.appendChild(option);

  });

  const message = document.createElement("p");
  message.className = "favorite-register-message";

  const actions = document.createElement("div");
  actions.className = "favorite-register-actions";

  const confirmButton = document.createElement("button");
  confirmButton.type = "button";
  confirmButton.className = "primary-button";
  confirmButton.dataset.favoriteAction = "confirm-register";
  confirmButton.dataset.favoriteId = id;
  confirmButton.textContent = "Conferma";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "secondary-button";
  cancelButton.dataset.favoriteAction = "cancel-register";
  cancelButton.textContent = "Annulla";

  actions.append(confirmButton, cancelButton);

  panel.append(label, select, message, actions);

  const footer = card.querySelector(".food-card-footer");

  if (footer) {
    card.insertBefore(panel, footer);
  } else {
    card.appendChild(panel);
  }

  panel.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });

}


// REGISTRAZIONE PASTO NEL DIARIO

function registerFavoriteMeal(id, selectedMeal) {

  const meal = favoriteMealsData.find(item =>
    item.id === id
  );

  if (!meal) return;

  const date = diaryDateInput.value;

  if (!date) {
    alert("Seleziona prima una data nel Diario.");
    return;
  }

  if (!diaryMealTypes[selectedMeal]) {
    return;
  }

  const previousEntries = getDiaryEntries(date);

  const newEntries = meal.ingredients.map(ingredient => ({

    id: createDiaryEntryId(),

    meal: selectedMeal,

    foodId: ingredient.foodId,
    foodName: ingredient.foodName,

    quantity: ingredient.quantity,

    nutrition: { ...ingredient.nutrition },

    createdAt: new Date().toISOString()

  }));

  diaryData[date] = [
    ...previousEntries,
    ...newEntries
  ];

  if (!saveData("macroDiary", diaryData)) {

    diaryData[date] = previousEntries;

    alert("Errore durante la registrazione nel Diario.");

    return;
  }

  diaryMessage.textContent =
    "Pasto preferito registrato correttamente!";

  renderDiary();

  document.getElementById("page-diary").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}


// EVENTI DELLA LIBRERIA PASTI

favoriteMealsList.addEventListener("click", event => {

  const button = event.target.closest("[data-favorite-action]");

  if (!button) return;

  const action = button.dataset.favoriteAction;
  const id = button.dataset.favoriteId;

  // APERTURA SCELTA CATEGORIA

  if (action === "register") {

    const card = button.closest(".favorite-meal-card");

    showFavoriteMealRegistration(id, card);

    return;
  }

  // CONFERMA REGISTRAZIONE

  if (action === "confirm-register") {

    const card = button.closest(".favorite-meal-card");

    const panel = card?.querySelector(
      ".favorite-register-panel"
    );

    const select = panel?.querySelector(
      ".favorite-register-select"
    );

    const message = panel?.querySelector(
      ".favorite-register-message"
    );

    const selectedMeal = select?.value;

    if (!selectedMeal || !diaryMealTypes[selectedMeal]) {

      if (message) {
        message.textContent =
          "Seleziona prima una categoria.";
      }

      return;
    }

    registerFavoriteMeal(id, selectedMeal);

    return;
  }

  // ANNULLAMENTO

  if (action === "cancel-register") {

    button.closest(".favorite-register-panel")?.remove();

    return;
  }

  // MODIFICA

  if (action === "edit") {

    editFavoriteMeal(id);

    return;
  }

  // ELIMINAZIONE

  if (action === "delete") {

    const meal = favoriteMealsData.find(item =>
      item.id === id
    );

    if (!meal) return;

    const confirmed = confirm(
      `Vuoi eliminare il pasto "${meal.name}"?`
    );

    if (!confirmed) return;

    const previousData = [...favoriteMealsData];

    favoriteMealsData = favoriteMealsData.filter(item =>
      item.id !== id
    );

    if (!saveData("macroFavoriteMeals", favoriteMealsData)) {

      favoriteMealsData = previousData;

      alert("Errore durante l'eliminazione. Riprova.");

      return;
    }

    renderFavoriteMeals();

  }

});

// INIZIALIZZAZIONE PASTI PREFERITI

renderFavoriteFoodOptions();

renderFavoriteDraftIngredients();

renderFavoriteMeals();


/* =========================================
   12. PROGRESSI - STORICO DEL PESO
========================================= */

// ELEMENTI HTML

const weightForm = document.getElementById("weight-form");
const weightDateInput = document.getElementById("weight-date");
const weightValueInput = document.getElementById("weight-value");
const weightMessage = document.getElementById("weight-message");
const weightHistory = document.getElementById("weight-history");

const currentWeightDisplay = document.getElementById("current-weight");
const weightChangeDisplay = document.getElementById("weight-change");
const weightChart = document.getElementById("weight-chart");

// DATABASE PESO

let macroWeightEntries = [];

try {
    const savedWeights = JSON.parse(
        localStorage.getItem("macroWeightEntries")
    );

    macroWeightEntries = Array.isArray(savedWeights)
        ? savedWeights
        : [];
} catch (error) {
    macroWeightEntries = [];
}

// DATA ODIERNA

const todayString = getLocalDateString();

if (weightDateInput) {
    weightDateInput.value = todayString;
}

// SALVATAGGIO

function saveWeightEntries() {
    localStorage.setItem(
        "macroWeightEntries",
        JSON.stringify(macroWeightEntries)
    );
}

// REGISTRAZIONE PESO

if (weightForm) {
    weightForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const date = weightDateInput.value;
        const weight = Number(weightValueInput.value);

        if (
            !date ||
            !Number.isFinite(weight) ||
            weight <= 0 ||
            weight > 500
        ) {
            weightMessage.textContent =
                "Inserisci una data e un peso validi.";
            return;
        }

        // Aggiorna la misurazione se la data esiste già.

        const existingEntry = macroWeightEntries.find(
            entry => entry.date === date
        );

        if (existingEntry) {
            existingEntry.weight = weight;
        } else {
            macroWeightEntries.push({
                id: Date.now(),
                date: date,
                weight: weight
            });
        }

        // Ordine cronologico decrescente.

        macroWeightEntries.sort(
            (a, b) => b.date.localeCompare(a.date)
        );

        saveWeightEntries();

        renderWeightHistory();
        renderWeightDashboard();

        weightMessage.textContent =
            "Peso salvato correttamente!";

        weightValueInput.value = "";
    });
}

// VISUALIZZAZIONE STORICO

function renderWeightHistory() {

    if (!weightHistory) return;

    weightHistory.innerHTML = "";

    if (macroWeightEntries.length === 0) {
        weightHistory.innerHTML = `
            <div class="placeholder-card">
                <div class="placeholder-icon">↗</div>
                <h2>Nessuna misurazione</h2>
                <p>
                    Registra il tuo primo peso per iniziare
                    a monitorare i tuoi progressi.
                </p>
            </div>
        `;
        return;
    }

    macroWeightEntries.forEach(entry => {

        const formattedDate = new Date(
            entry.date + "T00:00:00"
        ).toLocaleDateString("it-IT");

        const row = document.createElement("div");
        row.className = "weight-history-item";

        const info = document.createElement("span");

        info.textContent =
            `${formattedDate} — ${Number(entry.weight).toFixed(1)} kg`;

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Elimina";
        deleteButton.className = "delete-weight-btn";

        deleteButton.addEventListener("click", function() {
            deleteWeightEntry(entry.id);
        });

        row.appendChild(info);
        row.appendChild(deleteButton);

        weightHistory.appendChild(row);
    });
}

// STATISTICHE E GRAFICO

function renderWeightDashboard() {

    // Ordina le misurazioni dalla più vecchia alla più recente.

    const chronologicalEntries = [...macroWeightEntries].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    // PESO ATTUALE

    if (currentWeightDisplay) {

        if (chronologicalEntries.length === 0) {
            currentWeightDisplay.textContent = "-- kg";
        } else {
            const latestEntry =
                chronologicalEntries[chronologicalEntries.length - 1];

            currentWeightDisplay.textContent =
                `${Number(latestEntry.weight).toFixed(1)} kg`;
        }
    }

    // VARIAZIONE COMPLESSIVA

    if (weightChangeDisplay) {

        if (chronologicalEntries.length < 2) {

            weightChangeDisplay.textContent = "-- kg";

        } else {

            const firstWeight =
                Number(chronologicalEntries[0].weight);

            const lastWeight =
                Number(
                    chronologicalEntries[
                        chronologicalEntries.length - 1
                    ].weight
                );

            const difference = lastWeight - firstWeight;

            let formattedDifference;

            if (difference > 0) {
                formattedDifference = `+${difference.toFixed(1)}`;
            } else if (difference < 0) {
                formattedDifference = `−${Math.abs(difference).toFixed(1)}`;
            } else {
                formattedDifference = "0.0";
            }

            weightChangeDisplay.textContent =
                `${formattedDifference} kg`;
        }
    }

    // GRAFICO

    renderWeightChart(chronologicalEntries);
}

// CREAZIONE ELEMENTI SVG

function createWeightSvgElement(tag, attributes = {}) {

    const element = document.createElementNS(
        "http://www.w3.org/2000/svg",
        tag
    );

    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });

    return element;
}

// DISEGNO GRAFICO

function renderWeightChart(entries) {

    if (!weightChart) return;

    weightChart.innerHTML = "";

    if (entries.length === 0) {

        const message = document.createElement("p");

        message.className = "subheading";
        message.textContent =
            "Registra almeno due misurazioni per visualizzare il grafico.";

        weightChart.appendChild(message);
        return;
    }

    if (entries.length === 1) {

        const message = document.createElement("p");

        message.className = "subheading";
        message.textContent =
            "Hai registrato una misurazione. Aggiungine un'altra per visualizzare l'andamento del peso.";

        weightChart.appendChild(message);
        return;
    }

    // Dimensioni del grafico.

    const width = 700;
    const height = 280;

    const marginLeft = 65;
    const marginRight = 30;
    const marginTop = 25;
    const marginBottom = 55;

    const chartWidth = width - marginLeft - marginRight;
    const chartHeight = height - marginTop - marginBottom;

    // Valori minimi e massimi.

    const weights = entries.map(entry => Number(entry.weight));

    const minWeight = Math.min(...weights);
    const maxWeight = Math.max(...weights);

    const range = maxWeight - minWeight;

    const padding = Math.max(range * 0.2, 1);

    const lowerLimit = minWeight - padding;
    const upperLimit = maxWeight + padding;

    // Coordinate dei punti.

    const points = entries.map((entry, index) => {

        const x = marginLeft +
            (index / (entries.length - 1)) * chartWidth;

        const y = marginTop +
            (
                (upperLimit - Number(entry.weight)) /
                (upperLimit - lowerLimit)
            ) * chartHeight;

        return {
            x,
            y,
            weight: Number(entry.weight),
            date: entry.date
        };
    });

    // SVG PRINCIPALE.

    const svg = createWeightSvgElement("svg", {
        viewBox: `0 0 ${width} ${height}`,
        width: "100%",
        role: "img",
        "aria-label": "Grafico dell'andamento del peso corporeo"
    });

    // LINEE ORIZZONTALI E VALORI ASSE VERTICALE.

    for (let i = 0; i <= 4; i++) {

        const y = marginTop + (chartHeight / 4) * i;

        const value =
            upperLimit - ((upperLimit - lowerLimit) / 4) * i;

        const gridLine = createWeightSvgElement("line", {
            x1: marginLeft,
            y1: y,
            x2: width - marginRight,
            y2: y,
            stroke: "currentColor",
            "stroke-opacity": "0.15",
            "stroke-dasharray": "4 5"
        });

        svg.appendChild(gridLine);

        const label = createWeightSvgElement("text", {
            x: marginLeft - 12,
            y: y + 4,
            fill: "currentColor",
            "fill-opacity": "0.7",
            "font-size": "12",
            "text-anchor": "end"
        });

        label.textContent = value.toFixed(1);

        svg.appendChild(label);
    }

    // LINEA DEL GRAFICO.

    const linePoints = points.map(
        point => `${point.x},${point.y}`
    ).join(" ");

    const polyline = createWeightSvgElement("polyline", {
        points: linePoints,
        fill: "none",
        stroke: "#8EBDA2",
        "stroke-width": "3",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
    });

    svg.appendChild(polyline);

    // PUNTI DELLE MISURAZIONI.

    points.forEach(point => {

        const circle = createWeightSvgElement("circle", {
            cx: point.x,
            cy: point.y,
            r: "5",
            fill: "#8EBDA2",
            stroke: "#111715",
            "stroke-width": "2"
        });

        svg.appendChild(circle);
    });

    // DATE SULL'ASSE ORIZZONTALE.

    const labelStep = Math.max(
        1,
        Math.ceil(entries.length / 5)
    );

    points.forEach((point, index) => {

        if (
            index % labelStep !== 0 &&
            index !== points.length - 1
        ) {
            return;
        }

        const formattedDate = new Date(
            point.date + "T00:00:00"
        ).toLocaleDateString("it-IT", {
            day: "2-digit",
            month: "2-digit"
        });

        const label = createWeightSvgElement("text", {
            x: point.x,
            y: height - 20,
            fill: "currentColor",
            "fill-opacity": "0.7",
            "font-size": "12",
            "text-anchor": "middle"
        });

        label.textContent = formattedDate;

        svg.appendChild(label);
    });

    weightChart.appendChild(svg);

    // NOTA INFORMATIVA.

    const note = document.createElement("p");

    note.className = "small-muted";
    note.textContent =
        "Ogni punto rappresenta una misurazione registrata.";

    weightChart.appendChild(note);
}

// ELIMINAZIONE MISURAZIONE

function deleteWeightEntry(id) {

    macroWeightEntries = macroWeightEntries.filter(
        entry => entry.id !== id
    );

    saveWeightEntries();

    renderWeightHistory();
    renderWeightDashboard();
}

// AVVIO

renderWeightHistory();
renderWeightDashboard();
