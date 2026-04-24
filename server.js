const express = require('express');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 8042;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/people', (_req, res) => {
  const peoplePath = path.join(__dirname, 'people.json');
  const fallback   = path.join(__dirname, 'people.example.json');
  const file = fs.existsSync(peoplePath) ? peoplePath : fallback;
  res.json(JSON.parse(fs.readFileSync(file, 'utf8')));
});

app.get('/api/users', (_req, res) => {
  res.json(db.getAll());
});

app.post('/api/users', (req, res) => {
  const { name, techLead, architect, solver, rightHand, techLeadWant, architectWant, solverWant, rightHandWant } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required.' });
  }

  const fields = { techLead, architect, solver, rightHand, techLeadWant, architectWant, solverWant, rightHandWant };
  for (const [key, val] of Object.entries(fields)) {
    if (!Number.isInteger(val) || val < 0 || val > 4) {
      return res.status(400).json({ error: `${key} must be an integer between 0 and 4.` });
    }
  }

  db.upsert({ name: name.trim(), techLead, architect, solver, rightHand, techLeadWant, architectWant, solverWant, rightHandWant });
  res.json({ ok: true });
});

app.delete('/api/users/:name', (req, res) => {
  db.remove(decodeURIComponent(req.params.name));
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Staff Archetypes running at http://localhost:${PORT}`);
});
