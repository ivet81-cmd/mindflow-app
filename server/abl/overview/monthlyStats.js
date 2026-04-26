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

module.exports = async function monthlyStats(dtoIn) {
  const { month } = dtoIn;

  if (!month || typeof month !== "string") {
    throw new Error("Month is required and must be a string in format YYYY-MM.");
  }

  const monthRegex = /^\d{4}-\d{2}$/;

  if (!monthRegex.test(month)) {
    throw new Error("Month must be in format YYYY-MM.");
  }

  const moodEntryData = await fs.readFile(moodEntryFilePath, "utf8");
  const moodEntryList = JSON.parse(moodEntryData);

  const habitData = await fs.readFile(habitFilePath, "utf8");
  const habitList = JSON.parse(habitData);

  const monthlyMoodEntries = moodEntryList
    .filter((entry) => entry.date.startsWith(month))
    .sort((a, b) => a.date.localeCompare(b.date));

  const moodTrend = monthlyMoodEntries.map((entry) => ({
    date: entry.date,
    moodLevel: entry.moodLevel
  }));

  const averageMood =
    monthlyMoodEntries.length > 0
      ? Number(
          (
            monthlyMoodEntries.reduce((sum, entry) => sum + entry.moodLevel, 0) /
            monthlyMoodEntries.length
          ).toFixed(2)
        )
      : null;

  const habitCompletionMap = {};

  monthlyMoodEntries.forEach((entry) => {
    if (Array.isArray(entry.habitList)) {
      entry.habitList.forEach((habitId) => {
        habitCompletionMap[habitId] = (habitCompletionMap[habitId] || 0) + 1;
      });
    }
  });

  const habitSummary = Object.keys(habitCompletionMap).map((habitId) => {
    const habit = habitList.find((habit) => habit.id === habitId);

    return {
      habitId,
      name: habit ? habit.name : "Unknown habit",
      count: habitCompletionMap[habitId]
    };
  });

  return {
    month,
    moodTrend,
    habitSummary,
    averageMood,
    hasData: monthlyMoodEntries.length > 0
  };
};