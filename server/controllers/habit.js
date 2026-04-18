const express = require("express");
const router = express.Router();

const createHabit = require("../abl/habit/createHabit");
const getHabit = require("../abl/habit/getHabit");
const listHabit = require("../abl/habit/listHabit");
const updateHabit = require("../abl/habit/updateHabit");
const deleteHabit = require("../abl/habit/deleteHabit");

router.post("/create", async (req, res) => {
  try {
    const result = await createHabit(req.body);
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get("/get/:id", async (req, res) => {
  try {
    const result = await getHabit(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});

router.get("/list", async (req, res) => {
  try {
    const result = await listHabit();
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put("/update/:id", async (req, res) => {
  try {
    const result = await updateHabit(req.params.id, req.body);
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/delete/:id", async (req, res) => {
  try {
    const result = await deleteHabit(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});

module.exports = router;