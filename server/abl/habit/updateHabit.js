const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../../dao/storage/habitList/habit-list.json");

module.exports = async function updateHabit(id, dtoIn) {

  // ✅ VALIDÁCIA ID
  if (!id || typeof id !== "string") {
    throw new Error("Habit id is required and must be a string.");
  }

  id = id.trim();

  // dtoIn musí existovať
  if (!dtoIn || typeof dtoIn !== "object") {
    throw new Error("Input data is required.");
  }

  // ✅ VALIDÁCIA POLÍ (len ak prídu)

  if (dtoIn.name !== undefined) {
    if (typeof dtoIn.name !== "string" || !dtoIn.name.trim()) {
      throw new Error("Name must be a non-empty string.");
    }
  }

  if (dtoIn.description !== undefined) {
    if (typeof dtoIn.description !== "string") {
      throw new Error("description must be a string.");
    }
  }

  if (dtoIn.state !== undefined) {
    if (typeof dtoIn.state !== "string") {
      throw new Error("state must be a string.");
    }
  }

  const fileData = await fs.readFile(filePath, "utf8");
  const habitList = JSON.parse(fileData);

  const index = habitList.findIndex((item) => item.id === id);

  // kontrola existencie
  if (index === -1) {
    throw new Error("Habit not found.");
  }

  const existingHabit = habitList[index];

  // ✅ update s ochranou id a trimovaním
  const updatedHabit = {
    ...existingHabit,
    ...dtoIn,
    id: existingHabit.id,
    name: dtoIn.name ? dtoIn.name.trim() : existingHabit.name,
    description: dtoIn.description ? dtoIn.description.trim() : existingHabit.description,
    state: dtoIn.state ? dtoIn.state.trim() : existingHabit.state
  };

  habitList[index] = updatedHabit;

  await fs.writeFile(filePath, JSON.stringify(habitList, null, 2));

  return updatedHabit;
};