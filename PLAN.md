# Staff Archetypes App — Project Plan

## Overview

A small, self-hosted web app where a team can record and visualize their staff engineer archetypes as defined in Will Larson's *Staff Engineer: Leadership beyond the management track*. Each person sets their name and rates themselves 1–5 on each of the four archetypes. A radar chart (inspired by GitHub's contribution overview) renders everyone's profile.

---

## Will Larson's Staff Archetypes

| Archetype | Core Role |
|---|---|
| **Tech Lead** | Partners closely with a single team's engineering manager to guide technical direction, execution quality, and the team's growth. The most common archetype. |
| **Architect** | Owns technical direction across a critical area or domain, maintaining coherence across many teams without direct ownership of any one product. |
| **Solver** | Parachutes into the organization's hardest, most ambiguous problems, works them to resolution, and then moves on. Works wherever the fire is. |
| **Right Hand** | Extends a senior executive's capacity by borrowing their organizational authority. Operates at the intersection of strategy and execution across a broad scope. |

Levels 1–5 represent how strongly a person identifies with or operates in that archetype:

| Level | Meaning |
|---|---|
| 1 | No meaningful presence in this archetype |
| 2 | Occasionally operates this way in narrow contexts |
| 3 | A recognizable part of how I work |
| 4 | A primary mode; peers would name this as a strength |
| 5 | Defining — this archetype is the majority of my impact |

---

## Feature Scope (MVP)

- **Entry form**: name field + four 1–5 sliders/selectors with inline archetype descriptions
- **Team dashboard**: radar chart per user, all users overlaid on a single chart (toggle-able)
- **Persistence**: entries stored in a small SQLite database; no auth required (internal tool)
- **Admin**: ability to delete an entry by name (no login, just a confirmation)

Out of scope for MVP: authentication, edit history, export.

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Backend | **Node.js + Express** | Lightweight, minimal deps, easy to Docker-ize |
| Database | **SQLite (via better-sqlite3)** | Zero-config, single file, no separate container |
| Frontend | **Vanilla HTML/CSS + Chart.js** | No build step, radar chart is one library call |
| Containerization | **Docker + docker-compose** | Single `docker compose up` to run the whole thing |

---

## Project Structure

```
staff-archetypes/
├── PLAN.md
├── docker-compose.yml
├── Dockerfile
├── package.json
├── server.js                  # Express app + REST API
├── db.js                      # SQLite setup and queries
└── public/
    ├── index.html             # Entry form
    ├── dashboard.html         # Team radar chart view
    ├── style.css
    └── app.js                 # Chart.js radar + form logic
```

---

## API Surface

```
GET  /api/users          → list all users and their archetype levels
POST /api/users          → create or update an entry { name, techLead, architect, solver, rightHand }
DELETE /api/users/:name  → remove an entry
```

---

## UI Design

### Entry Page (`/`)

- Header with a brief explainer sentence
- Name text field
- Four archetype cards, each containing:
  - Archetype name + 2-sentence description
  - 1–5 radio buttons or a range slider
- Submit button
- Link to dashboard

### Dashboard Page (`/dashboard`)

- Radar chart (Chart.js) with one dataset per user
  - Axes: Tech Lead / Architect / Solver / Right Hand
  - Scale 0–5
  - Each user gets a distinct color
  - Hovering shows the user's name and exact values
- Legend listing all users (clicking toggles visibility)
- "Add / edit your entry" link back to the form

---

## Docker Setup

**Dockerfile** — single-stage Node image, copies source, runs `node server.js`.

**docker-compose.yml** — one service (`app`), mounts a named volume for the SQLite file so data persists across container restarts, exposes port 3000.

```yaml
services:
  app:
    build: .
    ports:
      - "8042:8042"
    volumes:
      - db-data:/app/data

volumes:
  db-data:
```

The SQLite file lives at `/app/data/archetypes.db` inside the container.

---

## Build Order

1. `package.json` + `Dockerfile` + `docker-compose.yml`
2. `db.js` — schema creation, `getAll`, `upsert`, `remove`
3. `server.js` — Express routes wired to db
4. `public/index.html` + form logic in `app.js`
5. `public/dashboard.html` + Chart.js radar in `app.js`
6. `public/style.css` — clean, readable layout
7. Smoke test: `docker compose up`, submit a few entries, verify chart renders at http://localhost:8042

---

## Decisions

| Question | Decision |
|---|---|
| New entry vs. edit existing | Upsert by name |
| Dashboard visibility | All users visible on load; toggle-able |
| Color scheme | Dark mode |
| Port | 8042 |
