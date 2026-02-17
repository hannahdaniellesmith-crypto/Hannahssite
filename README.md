# Hannah's Hub

A personal, modular website starter for:

- Journaling with optional photo uploads (public or private)
- Quick notes (public or private)
- Event/calendar tracking
- Recipe collection
- Game/app idea planning
- A private password-protected vault section (`Townes`) for private journal entries and notes
- A tiny built-in mini game

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

All data is stored in browser `localStorage`, so this works as a lightweight private prototype.


> Important: the private vault password check is client-side for convenience (not encrypted backend security).


Tip: use **✨ Load Demo Data** on the dashboard to quickly populate sample entries, and **🧹 Clear All Data** to reset.
