const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

const filePath = path.join(
  __dirname,
  "../../dao/storage/habitList/habit-list.json"
);

module.exports = async function createHabit(dtoIn) {
  const { name, description, state, icon } = dtoIn;

  // VALIDATION

  // name is required
  if (!name || typeof name !== "string" || !name.trim()) {
    throw new Error("Habit name is required and must be a non-empty string.");
  }

  // description must be string if provided
  if (description !== undefined && typeof description !== "string") {
    throw new Error("Description must be a string.");
  }

  // state must be string if provided
  if (state !== undefined && typeof state !== "string") {
    throw new Error("State must be a string.");
  }

  const trimmedName = name.trim();

  // load existing habits
  const fileData = await fs.readFile(filePath, "utf8");
  const habitList = JSON.parse(fileData);

  // UNIQUE NAME VALIDATION
  const existingHabit = habitList.find(
    (habit) => habit.name.toLowerCase() === trimmedName.toLowerCase()
  );

  if (existingHabit) {
    throw new Error(
      "A habit with this name already exists. Please choose a different name."
    );
  }

  // allowed states
  const allowedStates = ["active", "deactivated"];

  let finalState = "active"; // default state

  if (state && state.trim()) {
    const normalizedState = state.trim().toLowerCase();

    if (!allowedStates.includes(normalizedState)) {
      throw new Error("State must be 'active' or 'deactivated'.");
    }

    finalState = normalizedState;
  }

  // create object
  const newHabit = {
    id: crypto.randomUUID(),
    name: trimmedName,
    description: description ? description.trim() : "daily",
    state: finalState,
    icon: icon || "target",
    createdAt: new Date().toISOString()
  };

  // save
  habitList.push(newHabit);

  await fs.writeFile(filePath, JSON.stringify(habitList, null, 2));

  return newHabit;
};