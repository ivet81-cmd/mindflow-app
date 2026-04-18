const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

const filePath = path.join(__dirname, "../../dao/storage/habitList/habit-list.json");

module.exports = async function createHabit(dtoIn) {
  const { name, description, state } = dtoIn;

  // ✅ VALIDÁCIA

  // name musí existovať, byť string a nesmie byť prázdny
  if (!name || typeof name !== "string" || !name.trim()) {
    throw new Error("Habit name is required and must be a non-empty string.");
  }

  // description ak existuje, musí byť string
  if (description !== undefined && typeof description !== "string") {
    throw new Error("description must be a string.");
  }

  // state ak existuje, musí byť string
  if (state !== undefined && typeof state !== "string") {
    throw new Error("state must be a string.");
  }

  // načítanie dát
  const fileData = await fs.readFile(filePath, "utf8");
  const habitList = JSON.parse(fileData);

  // vytvorenie nového objektu
  const newHabit = {
    id: crypto.randomUUID(),
    name: name.trim(),
    description: description ? description.trim() : "daily",
    state: state ? state.trim() : "",
    createdAt: new Date().toISOString()
  };

  // uloženie
  habitList.push(newHabit);
  await fs.writeFile(filePath, JSON.stringify(habitList, null, 2));

  return newHabit;
};