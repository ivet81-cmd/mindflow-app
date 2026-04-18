const express = require("express");
const router = express.Router();

const loadOverview = require("../abl/overview/loadOverview");

router.get("/", async (req, res) => {
  try {
    const result = await loadOverview(req.query);
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;