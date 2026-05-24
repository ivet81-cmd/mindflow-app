const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(
  __dirname,
  "../../dao/storage/habitList/habit-list.json"
);

module.exports = async function updateHabit(dtoIn) {
  const { id, name, description, state, icon, } = dtoIn;

  if (!id || typeof id !== "string" || !id.trim()) {
    throw new Error("Habit id is required and must be a string.");
  }

  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    throw new Error("Name must be a non-empty string.");
  }

  if (description !== undefined && typeof description !== "string") {
    throw new Error("Description must be a string.");
  }

  if (state !== undefined && typeof state !== "string") {
    throw new Error("State must be a string.");
  }

  const allowedStates = ["active", "deactivated"];

  if (
    state !== undefined &&
    !allowedStates.includes(state.trim().toLowerCase())
  ) {
    throw new Error("State must be 'active' or 'deactivated'.");
  }

  const fileData = await fs.readFile(filePath, "utf8");
  const habitList = JSON.parse(fileData);

  const index = habitList.findIndex((item) => item.id === id.trim());

  if (index === -1) {
    throw new Error("Habit not found.");
  }

  if (name !== undefined) {
    const trimmedName = name.trim();

    const duplicateHabit = habitList.find(
      (habit) =>
        habit.id !== id.trim() &&
        habit.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (duplicateHabit) {
      throw new Error(
        "A habit with this name already exists. Please choose a different name."
      );
    }

    habitList[index].name = trimmedName;
  }

  if (description !== undefined) {
    habitList[index].description = description.trim();
  }

  if (state !== undefined) {
    habitList[index].state = state.trim().toLowerCase();
  }
  if (icon !== undefined) {
  habitList[index].icon = icon;
  }
  habitList[index].updatedAt = new Date().toISOString();

  await fs.writeFile(filePath, JSON.stringify(habitList, null, 2));

  return habitList[index];
};