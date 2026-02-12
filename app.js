const PRIVATE_PASSWORD = "Townes";

const store = {
  get(key, fallback = []) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

function normalizeVisibility(value) {
  return value === "private" ? "private" : "public";
}

function normalizeJournalEntry(entry) {
  return {
    id: entry?.id || crypto.randomUUID(),
    text: String(entry?.text || ""),
    photo: typeof entry?.photo === "string" ? entry.photo : "",
    visibility: normalizeVisibility(entry?.visibility),
    createdAt: Number(entry?.createdAt) || Date.now()
  };
}

function normalizeNoteEntry(entry) {
  return {
    id: entry?.id || crypto.randomUUID(),
    title: String(entry?.title || "Untitled note"),
    text: String(entry?.text || ""),
    visibility: normalizeVisibility(entry?.visibility),
    createdAt: Number(entry?.createdAt) || Date.now()
  };
}

function normalizeEventEntry(entry) {
  return {
    id: entry?.id || crypto.randomUUID(),
    date: String(entry?.date || ""),
    title: String(entry?.title || "")
  };
}

function normalizeRecipeEntry(entry) {
  return {
    id: entry?.id || crypto.randomUUID(),
    name: String(entry?.name || ""),
    notes: String(entry?.notes || "")
  };
}

function normalizeIdeaEntry(entry) {
  return {
    id: entry?.id || crypto.randomUUID(),
    type: entry?.type === "App" ? "App" : "Game",
    text: String(entry?.text || "")
  };
}

const state = {
  journal: store.get("journal", []).map(normalizeJournalEntry),
  notes: store.get("notes", []).map(normalizeNoteEntry),
  events: store.get("events", []).map(normalizeEventEntry),
  recipes: store.get("recipes", []).map(normalizeRecipeEntry),
  ideas: store.get("ideas", []).map(normalizeIdeaEntry),
  darkMode: Boolean(store.get("darkMode", false)),
  privateUnlocked: false
};

const els = {
  journalForm: document.getElementById("journal-form"),
  journalText: document.getElementById("journal-text"),
  journalPhoto: document.getElementById("journal-photo"),
  journalVisibility: document.getElementById("journal-visibility"),
  journalList: document.getElementById("journal-list"),
  noteForm: document.getElementById("note-form"),
  noteTitle: document.getElementById("note-title"),
  noteText: document.getElementById("note-text"),
  noteVisibility: document.getElementById("note-visibility"),
  noteList: document.getElementById("note-list"),
  eventForm: document.getElementById("event-form"),
  eventDate: document.getElementById("event-date"),
  eventTitle: document.getElementById("event-title"),
  eventList: document.getElementById("event-list"),
  recipeForm: document.getElementById("recipe-form"),
  recipeName: document.getElementById("recipe-name"),
  recipeNotes: document.getElementById("recipe-notes"),
  recipeList: document.getElementById("recipe-list"),
  ideaForm: document.getElementById("idea-form"),
  ideaType: document.getElementById("idea-type"),
  ideaText: document.getElementById("idea-text"),
  ideaList: document.getElementById("idea-list"),
  sectionNav: document.getElementById("section-nav"),
  themeToggle: document.getElementById("theme-toggle"),
  statsGrid: document.getElementById("stats-grid"),
  loadDemoBtn: document.getElementById("load-demo-btn"),
  clearAllBtn: document.getElementById("clear-all-btn"),
  guessForm: document.getElementById("guess-form"),
  guessInput: document.getElementById("guess-input"),
  guessResult: document.getElementById("guess-result"),
  privateLoginForm: document.getElementById("private-login-form"),
  privatePassword: document.getElementById("private-password"),
  privateLockBtn: document.getElementById("private-lock-btn"),
  privateStatus: document.getElementById("private-status"),
  privateContent: document.getElementById("private-content"),
  privateJournalList: document.getElementById("private-journal-list"),
  privateNoteList: document.getElementById("private-note-list")
};


function resetCollections() {
  state.journal = [];
  state.notes = [];
  state.events = [];
  state.recipes = [];
  state.ideas = [];
}

function loadDemoData() {
  resetCollections();

  state.journal = [
    normalizeJournalEntry({
      id: crypto.randomUUID(),
      text: "Coffee date + park walk 🌸",
      visibility: "public",
      createdAt: Date.now() - 1000 * 60 * 60 * 30
    }),
    normalizeJournalEntry({
      id: crypto.randomUUID(),
      text: "Gift idea list for Noah",
      visibility: "private",
      createdAt: Date.now() - 1000 * 60 * 60 * 8
    })
  ];

  state.notes = [
    normalizeNoteEntry({
      id: crypto.randomUUID(),
      title: "Groceries",
      text: "Strawberries, oat milk, pasta",
      visibility: "public",
      createdAt: Date.now() - 1000 * 60 * 60 * 6
    }),
    normalizeNoteEntry({
      id: crypto.randomUUID(),
      title: "Private reminder",
      text: "Anniversary surprise planning",
      visibility: "private",
      createdAt: Date.now() - 1000 * 60 * 30
    })
  ];

  state.events = [
    normalizeEventEntry({ id: crypto.randomUUID(), date: "2026-02-14", title: "Date night" }),
    normalizeEventEntry({ id: crypto.randomUUID(), date: "2026-02-19", title: "Recipe test day" })
  ];

  state.recipes = [
    normalizeRecipeEntry({
      id: crypto.randomUUID(),
      name: "Pink Pasta",
      notes: "Roasted tomato sauce, basil, parmesan"
    })
  ];

  state.ideas = [
    normalizeIdeaEntry({ id: crypto.randomUUID(), type: "Game", text: "Noah trivia quiz" }),
    normalizeIdeaEntry({ id: crypto.randomUUID(), type: "App", text: "Mood + memory tracker" })
  ];

  state.privateUnlocked = false;
  savePersistentState();
  renderAll();
}

function clearAllData() {
  resetCollections();
  state.privateUnlocked = false;
  savePersistentState();
  renderAll();
}

function savePersistentState() {
  const persistentKeys = ["journal", "notes", "events", "recipes", "ideas", "darkMode"];
  persistentKeys.forEach((key) => store.set(key, state[key]));
}

function removeById(collectionKey, id) {
  state[collectionKey] = state[collectionKey].filter((item) => item.id !== id);
  savePersistentState();
  renderAll();
}

function cardCount(title, count) {
  return `<div class="stat-card"><p>${title}</p><p class="count">${count}</p></div>`;
}

function formatDateTime(ts) {
  return new Date(ts).toLocaleString();
}

function createButton(label, dataset) {
  const button = document.createElement("button");
  button.textContent = label;
  Object.entries(dataset).forEach(([key, value]) => {
    button.dataset[key] = value;
  });
  return button;
}

function createMeta(text) {
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = text;
  return meta;
}

function renderStats() {
  const publicJournalCount = state.journal.filter((entry) => entry.visibility !== "private").length;
  const privateJournalCount = state.journal.filter((entry) => entry.visibility === "private").length;
  const publicNotesCount = state.notes.filter((entry) => entry.visibility !== "private").length;
  const privateNotesCount = state.notes.filter((entry) => entry.visibility === "private").length;

  els.statsGrid.innerHTML = [
    cardCount("Public Journal", publicJournalCount),
    cardCount("Private Journal", privateJournalCount),
    cardCount("Public Notes", publicNotesCount),
    cardCount("Private Notes", privateNotesCount),
    cardCount("Upcoming Events", state.events.length),
    cardCount("Recipes", state.recipes.length),
    cardCount("Game/App Ideas", state.ideas.length)
  ].join("");
}

function renderJournal() {
  els.journalList.innerHTML = "";
  state.journal
    .filter((entry) => entry.visibility !== "private")
    .toReversed()
    .forEach((entry) => {
      const div = document.createElement("div");
      div.className = "entry";
      div.append(createMeta(`${formatDateTime(entry.createdAt)} • Public`));

      const text = document.createElement("div");
      text.textContent = entry.text;
      div.append(text);

      if (entry.photo) {
        const img = document.createElement("img");
        img.src = entry.photo;
        img.alt = "Journal upload";
        div.append(img);
      }

      div.append(createButton("Delete", { id: entry.id, type: "journal" }));
      els.journalList.append(div);
    });
}

function renderPrivateJournal() {
  els.privateJournalList.innerHTML = "";
  const privateEntries = state.journal.filter((entry) => entry.visibility === "private");

  if (!privateEntries.length) {
    els.privateJournalList.textContent = "No private journal entries yet.";
    return;
  }

  privateEntries.toReversed().forEach((entry) => {
    const div = document.createElement("div");
    div.className = "entry";
    div.append(createMeta(`${formatDateTime(entry.createdAt)} • Private`));

    const text = document.createElement("div");
    text.textContent = entry.text;
    div.append(text);

    if (entry.photo) {
      const img = document.createElement("img");
      img.src = entry.photo;
      img.alt = "Private journal upload";
      div.append(img);
    }

    div.append(createButton("Delete", { id: entry.id, type: "journal" }));
    els.privateJournalList.append(div);
  });
}

function renderNotes() {
  els.noteList.innerHTML = "";
  state.notes
    .filter((entry) => entry.visibility !== "private")
    .toReversed()
    .forEach((entry) => {
      const div = document.createElement("div");
      div.className = "entry";
      div.append(createMeta(`${formatDateTime(entry.createdAt)} • Public`));

      const title = document.createElement("strong");
      title.textContent = entry.title;
      div.append(title);

      const text = document.createElement("p");
      text.textContent = entry.text;
      div.append(text);

      div.append(createButton("Delete", { id: entry.id, type: "notes" }));
      els.noteList.append(div);
    });
}

function renderPrivateNotes() {
  els.privateNoteList.innerHTML = "";
  const privateEntries = state.notes.filter((entry) => entry.visibility === "private");

  if (!privateEntries.length) {
    els.privateNoteList.textContent = "No private notes yet.";
    return;
  }

  privateEntries.toReversed().forEach((entry) => {
    const div = document.createElement("div");
    div.className = "entry";
    div.append(createMeta(`${formatDateTime(entry.createdAt)} • Private`));

    const title = document.createElement("strong");
    title.textContent = entry.title;
    div.append(title);

    const text = document.createElement("p");
    text.textContent = entry.text;
    div.append(text);

    div.append(createButton("Delete", { id: entry.id, type: "notes" }));
    els.privateNoteList.append(div);
  });
}

function renderEvents() {
  els.eventList.innerHTML = "";
  state.events
    .toSorted((a, b) => new Date(a.date) - new Date(b.date))
    .forEach((entry) => {
      const li = document.createElement("li");
      li.className = "item";

      const label = document.createElement("strong");
      label.textContent = entry.date;
      li.append(label);
      li.append(` — ${entry.title}`);
      li.append(document.createElement("br"));
      li.append(createButton("Delete", { id: entry.id, type: "events" }));

      els.eventList.append(li);
    });
}

function renderRecipes() {
  els.recipeList.innerHTML = "";
  state.recipes.toReversed().forEach((entry) => {
    const div = document.createElement("div");
    div.className = "entry";

    const title = document.createElement("strong");
    title.textContent = entry.name;
    div.append(title);

    const notes = document.createElement("p");
    notes.textContent = entry.notes || "No notes yet.";
    div.append(notes);

    div.append(createButton("Delete", { id: entry.id, type: "recipes" }));
    els.recipeList.append(div);
  });
}

function renderIdeas() {
  els.ideaList.innerHTML = "";
  state.ideas.toReversed().forEach((entry) => {
    const li = document.createElement("li");
    li.className = "item";

    const label = document.createElement("strong");
    label.textContent = entry.type;
    li.append(label);
    li.append(`: ${entry.text}`);
    li.append(document.createElement("br"));
    li.append(createButton("Delete", { id: entry.id, type: "ideas" }));

    els.ideaList.append(li);
  });
}

function renderPrivateVault() {
  els.privateContent.classList.toggle("hidden", !state.privateUnlocked);

  if (state.privateUnlocked) {
    const privateJournalCount = state.journal.filter((entry) => entry.visibility === "private").length;
    const privateNotesCount = state.notes.filter((entry) => entry.visibility === "private").length;
    els.privateStatus.textContent = `Vault unlocked. ${privateJournalCount} private journal entr${privateJournalCount === 1 ? "y" : "ies"} and ${privateNotesCount} private note${privateNotesCount === 1 ? "" : "s"}.`;
    els.privateStatus.classList.remove("error");
    els.privateStatus.classList.add("success");
    renderPrivateJournal();
    renderPrivateNotes();
  } else {
    els.privateStatus.textContent = "Vault is locked.";
    els.privateStatus.classList.remove("error", "success");
    els.privateJournalList.innerHTML = "";
    els.privateNoteList.innerHTML = "";
  }
}

function renderNav() {
  els.sectionNav.innerHTML = "";
  document.querySelectorAll(".module").forEach((module) => {
    const btn = document.createElement("button");
    btn.className = "nav-link";
    btn.textContent = module.dataset.title;
    btn.addEventListener("click", () => {
      module.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    els.sectionNav.append(btn);
  });
}

function renderTheme() {
  document.body.classList.toggle("dark", state.darkMode);
}

function renderAll() {
  renderJournal();
  renderNotes();
  renderEvents();
  renderRecipes();
  renderIdeas();
  renderStats();
  renderPrivateVault();
}

els.journalForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = els.journalText.value.trim();
  if (!text) return;

  let photoData = "";
  const file = els.journalPhoto.files?.[0];
  if (file) {
    photoData = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  state.journal.push(
    normalizeJournalEntry({
      id: crypto.randomUUID(),
      text,
      photo: photoData,
      visibility: els.journalVisibility.value,
      createdAt: Date.now()
    })
  );

  els.journalForm.reset();
  els.journalVisibility.value = "public";
  savePersistentState();
  renderAll();
});

els.noteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = els.noteTitle.value.trim();
  if (!title) return;

  state.notes.push(
    normalizeNoteEntry({
      id: crypto.randomUUID(),
      title,
      text: els.noteText.value.trim(),
      visibility: els.noteVisibility.value,
      createdAt: Date.now()
    })
  );

  els.noteForm.reset();
  els.noteVisibility.value = "public";
  savePersistentState();
  renderAll();
});

els.eventForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = els.eventTitle.value.trim();
  if (!title || !els.eventDate.value) return;

  state.events.push(
    normalizeEventEntry({
      id: crypto.randomUUID(),
      date: els.eventDate.value,
      title
    })
  );

  els.eventForm.reset();
  savePersistentState();
  renderAll();
});

els.recipeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = els.recipeName.value.trim();
  if (!name) return;

  state.recipes.push(
    normalizeRecipeEntry({
      id: crypto.randomUUID(),
      name,
      notes: els.recipeNotes.value.trim()
    })
  );

  els.recipeForm.reset();
  savePersistentState();
  renderAll();
});

els.ideaForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = els.ideaText.value.trim();
  if (!text) return;

  state.ideas.push(
    normalizeIdeaEntry({
      id: crypto.randomUUID(),
      type: els.ideaType.value,
      text
    })
  );

  els.ideaForm.reset();
  savePersistentState();
  renderAll();
});

els.privateLoginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const password = els.privatePassword.value;

  if (password === PRIVATE_PASSWORD) {
    state.privateUnlocked = true;
    els.privatePassword.value = "";
  } else {
    state.privateUnlocked = false;
    els.privateStatus.textContent = "Incorrect password. Vault remains locked.";
    els.privateStatus.classList.add("error");
    els.privateStatus.classList.remove("success");
  }

  renderPrivateVault();
});

els.privateLockBtn.addEventListener("click", () => {
  state.privateUnlocked = false;
  renderPrivateVault();
});

document.body.addEventListener("click", (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;

  const { id, type } = target.dataset;
  if (!id || !type) return;

  if (["journal", "notes", "events", "recipes", "ideas"].includes(type)) {
    removeById(type, id);
  }
});


els.loadDemoBtn.addEventListener("click", () => {
  loadDemoData();
});

els.clearAllBtn.addEventListener("click", () => {
  clearAllData();
});

els.themeToggle.addEventListener("click", () => {
  state.darkMode = !state.darkMode;
  savePersistentState();
  renderTheme();
});

const secretNumber = Math.ceil(Math.random() * 20);
let attempts = 0;
els.guessForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const guess = Number(els.guessInput.value);
  attempts += 1;

  if (guess === secretNumber) {
    els.guessResult.textContent = `🎉 Correct! You got it in ${attempts} tries.`;
  } else if (guess < secretNumber) {
    els.guessResult.textContent = "Too low, try again.";
  } else {
    els.guessResult.textContent = "Too high, try again.";
  }
});

savePersistentState();
renderTheme();
renderNav();
renderAll();
