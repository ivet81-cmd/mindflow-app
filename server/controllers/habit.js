const express = require("express");
const router = express.Router();

const createHabit = require("../abl/habit/createHabit");
const listHabit = require("../abl/habit/listHabit");
const getHabit = require("../abl/habit/getHabit");
const updateHabit = require("../abl/habit/updateHabit");
const deleteHabit = require("../abl/habit/deleteHabit");

router.post("/create", async (req, res) => {
  try {
    const result = await createHabit(req.body);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/list", async (req, res) => {
  try {
    const result = await listHabit(req.query);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/get", async (req, res) => {
  try {
    const result = await getHabit(req.query);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/update", async (req, res) => {
  try {
    const result = await updateHabit(req.body);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/delete", async (req, res) => {
  try {
    const result = await deleteHabit(req.body);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;