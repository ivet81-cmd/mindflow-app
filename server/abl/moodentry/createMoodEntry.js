const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

const filePath = path.join(__dirname, "../../dao/storage/moodEntryList/moodentry-list.json");
const habitFilePath = path.join(__dirname, "../../dao/storage/habitList/habit-list.json");

module.exports = async function createMoodEntry(dtoIn) {
  const { date, moodLevel, note, habitList } = dtoIn;

  if (!date || typeof date !== "string" || !date.trim()) {
    throw new Error("Date is required and must be a non-empty string.");
  }

  if (moodLevel === undefined || moodLevel === null) {
    throw new Error("Mood level is required.");
  }

  if (typeof moodLevel !== "number") {
    throw new Error("Mood level must be a number.");
  }

  if (note !== undefined && typeof note !== "string") {
    throw new Error("Note must be a string.");
  }

  if (habitList !== undefined && !Array.isArray(habitList)) {
    throw new Error("habitList must be an array.");
  }

  const fileData = await fs.readFile(filePath, "utf8");
  const moodEntryList = JSON.parse(fileData);

  let validatedHabitList = [];

  if (habitList && habitList.length > 0) {
    const habitData = await fs.readFile(habitFilePath, "utf8");
    const storedHabitList = JSON.parse(habitData);

    validatedHabitList = habitList.map((id) => {
      if (typeof id !== "string" || !id.trim()) {
        throw new Error("Each habit ID must be a non-empty string.");
      }

      const trimmedId = id.trim();
      const exists = storedHabitList.find((habit) => habit.id === trimmedId);

      if (!exists) {
        throw new Error(`Habit with id ${trimmedId} does not exist.`);
      }

      return trimmedId;
    });
  }

  const newMoodEntry = {
    id: crypto.randomUUID(),
    date: date.trim(),
    moodLevel,
    note: note ? note.trim() : "",
    habitList: validatedHabitList,
    createdAt: new Date().toISOString()
  };

  moodEntryList.push(newMoodEntry);
  await fs.writeFile(filePath, JSON.stringify(moodEntryList, null, 2));

  return newMoodEntry;
};