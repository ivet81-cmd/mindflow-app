const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../../dao/storage/habitList/habit-list.json");

module.exports = async function deleteHabit(id) {

  // ✅ VALIDÁCIA

  // id musí existovať a byť string
  if (!id || typeof id !== "string") {
    throw new Error("Habit id is required and must be a string.");
  }

  const fileData = await fs.readFile(filePath, "utf8");
  const habitList = JSON.parse(fileData);

  const index = habitList.findIndex((item) => item.id === id);

  // kontrola existencie
  if (index === -1) {
    throw new Error("Habit not found.");
  }

  const deletedHabit = habitList[index];

  // odstránenie
  habitList.splice(index, 1);

  await fs.writeFile(filePath, JSON.stringify(habitList, null, 2));

  return {
    message: "Habit deleted successfully.",
    deletedHabit
  };
};