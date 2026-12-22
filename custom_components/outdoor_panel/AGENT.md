# Outdoor Panel, for agents

- `discovery.py`: registries and states → `{"zones": [{"id", "kind", "name", "entities"}], "batteries", "weather", "outside"}`. Words without accents (`norm`), whole words or `word*`.
- `rules.py`: `evaluate()` → tasks `{"key", "kind", "zone", "level", …values}`, alerts first. No text.
- `manager.py`: when to scan and evaluate, the forecast, the stored data, the notifications.
- `panel.py`: `outdoor_panel/inventory`, `put_aside`, `update_settings` (administrators).
- A new task kind needs `task_<kind>` in `OP_EN` and in every `frontend/i18n/*.json`, and its icon in `OP_TASK` (`tabs.js`).
- A new option needs its label in `translations/*.json` (`tests/test_translations.py`).
