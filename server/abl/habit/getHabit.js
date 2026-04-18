const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../../dao/storage/habitList/habit-list.json");

module.exports = async function getHabit(id) {

  // ✅ VALIDÁCIA

  // id musí existovať a byť string
  if (!id || typeof id !== "string") {
    throw new Error("Habit id is required and must be a string.");
  }

  id = id.trim();

  const fileData = await fs.readFile(filePath, "utf8");
  const habitList = JSON.parse(fileData);

  const habit = habitList.find((item) => item.id === id);

  // kontrola existencie
  if (!habit) {
    throw new Error("Habit not found.");
  }

  return habit;
};