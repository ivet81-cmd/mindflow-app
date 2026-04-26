const fs = require("fs").promises;
const path = require("path");

const moodEntryFilePath = path.join(
  __dirname,
  "../../dao/storage/moodEntryList/moodentry-list.json"
);

const habitFilePath = path.join(
  __dirname,
  "../../dao/storage/habitList/habit-list.json"
);

module.exports = async function assignHabits(dtoIn) {
  const { id, habitList } = dtoIn;

  if (!id || typeof id !== "string" || !id.trim()) {
    throw new Error("Mood entry id is required.");
  }

  if (!Array.isArray(habitList)) {
    throw new Error("habitList must be an array.");
  }

  const moodEntryData = await fs.readFile(moodEntryFilePath, "utf8");
  const moodEntryList = JSON.parse(moodEntryData);

  const habitData = await fs.readFile(habitFilePath, "utf8");
  const storedHabitList = JSON.parse(habitData);

  const moodEntryIndex = moodEntryList.findIndex(
    (entry) => entry.id === id.trim()
  );

  if (moodEntryIndex === -1) {
    throw new Error("Mood entry not found.");
  }

  const validatedHabitList = habitList.map((habitId) => {
    if (typeof habitId !== "string" || !habitId.trim()) {
      throw new Error("Each habit ID must be a non-empty string.");
    }

    const trimmedHabitId = habitId.trim();

    const habit = storedHabitList.find(
      (habit) => habit.id === trimmedHabitId
    );

    if (!habit) {
      throw new Error(`Habit with id ${trimmedHabitId} does not exist.`);
    }

    if (habit.state !== "active") {
      throw new Error(`Habit with id ${trimmedHabitId} is not active.`);
    }

    return trimmedHabitId;
  });

  moodEntryList[moodEntryIndex].habitList = validatedHabitList;
  moodEntryList[moodEntryIndex].updatedAt = new Date().toISOString();

  await fs.writeFile(
    moodEntryFilePath,
    JSON.stringify(moodEntryList, null, 2)
  );

  return moodEntryList[moodEntryIndex];
};