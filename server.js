const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "chores.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}
function readData() {
  try {
    ensureDataDir();
    const txt = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(txt || "[]");
  } catch (e) {
    return [];
  }
}
function writeData(data) {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/chores", (req, res) => {
  res.json(readData());
});

app.post("/api/chores", (req, res) => {
  const chores = readData();
  const chore = req.body || {};
  chore.id = String(Date.now()) + "-" + Math.floor(Math.random() * 10000);
  chores.push(chore);
  writeData(chores);
  res.status(201).json(chore);
});

app.put("/api/chores/:id", (req, res) => {
  const chores = readData();
  const idx = chores.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  chores[idx] = Object.assign({}, chores[idx], req.body);
  writeData(chores);
  res.json(chores[idx]);
});

app.delete("/api/chores/:id", (req, res) => {
  let chores = readData();
  const before = chores.length;
  chores = chores.filter((c) => c.id !== req.params.id);
  if (chores.length === before)
    return res.status(404).json({ error: "Not found" });
  writeData(chores);
  res.status(204).send();
});

const port = process.env.PORT || 3000;
app.listen(port, () =>
  console.log(`Chore app running: http://localhost:${port}`),
);
