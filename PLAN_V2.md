# Staff Archetypes App — V2 Plan: Now vs. Want

## Goal

Expand the survey from a single rating per archetype to two ratings: **how I work today** and **where I want to grow**. The meeting becomes more valuable — people can see not just where everyone is, but where they want to go.

---

## Data Layer (`db.js`)

Add four new columns for the "want" ratings:

```sql
ALTER TABLE users ADD COLUMN tech_lead_want  INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN architect_want  INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN solver_want     INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN right_hand_want INTEGER NOT NULL DEFAULT 0;
```

- Run as a migration on startup (check if column exists before adding, so the app is safe to restart against an existing DB)
- Update `upsert` to accept and write all 8 values
- Update `getAll` to return all 8 columns

---

## API (`server.js`)

`POST /api/users` accepts 8 archetype values instead of 4:

```json
{
  "name": "Alice",
  "techLead": 3,    "techLeadWant": 4,
  "architect": 2,   "architectWant": 3,
  "solver": 1,      "solverWant": 2,
  "rightHand": 2,   "rightHandWant": 2
}
```

- Validate all 8 with the same 0–4 integer check
- `GET /api/users` returns all 8 fields per user

---

## Entry Form (`index.html`) — Option C: Stacked Delta

The page has two visually distinct sections separated by a divider:

### Section 1 — "How I work today"
Identical to the current form: 4 archetype cards, each with a 0–4 level selector. User fills these out first.

### Section 2 — "Where I want to grow"
Revealed (or scrolled into) after the user completes section 1 — either via a "Next →" button that smoothly scrolls down and pre-fills, or automatically on completing all 4 cards in section 1.

- Pre-populated with the same values the user just chose in section 1
- Header copy: "Now adjust — where do you want to grow?"
- Cards are visually differentiated (dashed border, different accent label) so it's obvious you're in "want" mode
- Submitting sends all 8 values

**Key UX detail:** Pre-filling "want" from "now" means most users only need to tweak 1–2 values, making the form fast to complete in a meeting setting.

---

## Dashboard (`dashboard.html`)

### Team overview radar (unchanged from current behavior)
- Shows "now" ratings only — 12 overlapping lines is already dense
- No change to this chart's data or rendering

### Per-person mini cards
Each card shows two mini radars side by side:
- **Solid line** — "Now" (existing color scheme)
- **Dashed line** — "Want" (same color, `borderDash: [4, 3]`)

Below the radars, the value table gains a "Want" column:

| Archetype  | Now | Want |
|------------|-----|------|
| Tech Lead  | 3   | 4    |
| Architect  | 2   | 2    |
| Solver     | 1   | 3    |
| Right Hand | 2   | 2    |

---

## Build Order

1. **`db.js`** — migration to add 4 `_want` columns; update `upsert` and `getAll`
2. **`server.js`** — accept and validate 8 values in `POST /api/users`
3. **`index.html`** — add "want" section with pre-fill logic and scroll/reveal behavior
4. **`dashboard.html`** — update mini cards to show solid + dashed radar and two-column value table

---

## Decisions

| Question | Decision |
|---|---|
| Main team radar | Shows "now" only (12 people × 2 layers = too much) |
| Entry form approach | Option C: stacked delta — "want" pre-filled from "now" |
| Per-person dashboard | Solid line = now, dashed line = want, same color |
| Want defaults | Pre-filled from "now" values, not 0 |

---

## Future Ideas (Backlog)

- **Slack name/avatar dropdown**: Mine the Slack workspace for staff engineer names and avatars; replace the free-text name field with a searchable dropdown. Removes typos and gives the dashboard richer identity display.
- **Auto-redirect after submit**: After saving the entry form, automatically navigate to the dashboard instead of showing an inline success message.
