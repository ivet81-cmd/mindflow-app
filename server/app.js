const express = require("express");
const cors = require("cors");

const habitController = require("./controllers/habit");
const moodentryController = require("./controllers/moodentry");
const overviewController = require("./controllers/overview");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/habit", habitController);
app.use("/moodentry", moodentryController);
app.use("/overview", overviewController);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});