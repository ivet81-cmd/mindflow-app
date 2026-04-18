const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../../dao/storage/moodEntryList/moodentry-list.json");
const habitFilePath = path.join(__dirname, "../../dao/storage/habitList/habit-list.json");

module.exports = async function updateMoodEntry(id, dtoIn) {

  // ✅ VALIDÁCIA ID
  if (!id || typeof id !== "string") {
    throw new Error("Mood entry id is required and must be a string.");
  }

  id = id.trim();

  // dtoIn musí existovať
  if (!dtoIn || typeof dtoIn !== "object") {
    throw new Error("Input data is required.");
  }

  // ✅ VALIDÁCIA POLÍ (len ak prídu)

  if (dtoIn.date !== undefined) {
    if (typeof dtoIn.date !== "string" || !dtoIn.date.trim()) {
      throw new Error("Date must be a non-empty string.");
    }
  }

  if (dtoIn.moodLevel !== undefined) {
    if (typeof dtoIn.moodLevel !== "number") {
      throw new Error("MoodLevel must be a number.");
    }
  }

  if (dtoIn.note !== undefined) {
    if (typeof dtoIn.note !== "string") {
      throw new Error("Note must be a string.");
    }
  }

  if (dtoIn.habitList !== undefined && !Array.isArray(dtoIn.habitList)) {
    throw new Error("habitList must be an array.");
  }

  const fileData = await fs.readFile(filePath, "utf8");
  const moodEntryList = JSON.parse(fileData);

  const index = moodEntryList.findIndex((item) => item.id === id);

  // kontrola existencie
  if (index === -1) {
    throw new Error("Mood entry not found.");
  }

  const existingEntry = moodEntryList[index];

  // ✅ validácia existencie habitov (ak prídu)
  let validatedHabitList = existingEntry.habitList;

  if (dtoIn.habitList!== undefined) {
    if (dtoIn.habitList.length > 0) {
      const habitData = await fs.readFile(habitFilePath, "utf8");
      const habitList = JSON.parse(habitData);

      validatedHabitList = dtoIn.habitList.map((id) => {
        if (typeof id !== "string" || !id.trim()) {
          throw new Error("Each habitId must be a non-empty string.");
        }

        const trimmedId = id.trim();
        const exists = habitList.find((habit) => habit.id === trimmedId);

        if (!exists) {
          throw new Error(`Habit with id ${trimmedId} does not exist.`);
        }

        return trimmedId;
      });
    } else {
      validatedHabitList = [];
    }
  }

  // ✅ update objektu
  const updatedEntry = {
    ...existingEntry,
    ...dtoIn,
    id: existingEntry.id,
    date: dtoIn.date ? dtoIn.date.trim() : existingEntry.date,
    note: dtoIn.note ? dtoIn.note.trim() : existingEntry.note,
    habitList: validatedHabitList
  };

  moodEntryList[index] = updatedEntry;

  await fs.writeFile(filePath, JSON.stringify(moodEntryList, null, 2));

  return updatedEntry;
};