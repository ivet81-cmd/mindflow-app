const express = require("express");
const router = express.Router();

const createMoodEntry = require("../abl/moodentry/createMoodEntry");
const getMoodEntry = require("../abl/moodentry/getMoodEntry");
const listMoodEntry = require("../abl/moodentry/listMoodEntry");
const updateMoodEntry = require("../abl/moodentry/updateMoodEntry");
const deleteMoodEntry = require("../abl/moodentry/deleteMoodEntry");
const assignHabits = require("../abl/moodentry/assignHabits");
router.post("/create", async (req, res) => {
  try {
    const result = await createMoodEntry(req.body);
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get("/get/:id", async (req, res) => {
  try {
    const result = await getMoodEntry(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});

router.get("/list", async (req, res) => {
  try {
    const result = await listMoodEntry();
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put("/update/:id", async (req, res) => {
  try {
    const result = await updateMoodEntry(req.params.id, req.body);
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post("/assignHabits", async (req, res) => {
  try {
    const result = await assignHabits(req.body);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/delete/:id", async (req, res) => {
  try {
    const result = await deleteMoodEntry(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});

module.exports = router;