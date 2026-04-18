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

module.exports = async function loadOverview(dtoIn) {
  const { month } = dtoIn;

  if (!month || typeof month !== "string" || !month.trim()) {
    throw new Error("Month is required in format YYYY-MM.");
  }

  const trimmedMonth = month.trim();

  const monthRegex = /^\d{4}-\d{2}$/;
  if (!monthRegex.test(trimmedMonth)) {
    throw new Error("Month must be in format YYYY-MM.");
  }

  const moodEntryData = await fs.readFile(moodEntryFilePath, "utf8");
  const habitData = await fs.readFile(habitFilePath, "utf8");

  const moodEntryList = moodEntryData.trim() ? JSON.parse(moodEntryData) : [];
  const habitList = habitData.trim() ? JSON.parse(habitData) : [];

  const filteredEntries = moodEntryList.filter((entry) =>
    typeof entry.date === "string" && entry.date.startsWith(trimmedMonth)
  );

  if (filteredEntries.length === 0) {
    return {
      month: trimmedMonth,
      entriesCount: 0,
      averageMoodLevel: 0,
      moodTrend: [],
      habitSummary: []
    };
  }

  const totalMood = filteredEntries.reduce(
    (sum, entry) => sum + entry.moodLevel,
    0
  );

  const averageMoodLevel = Number(
    (totalMood / filteredEntries.length).toFixed(2)
  );

  const moodTrend = filteredEntries
    .map((entry) => ({
      date: entry.date,
      moodLevel: entry.moodLevel
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const habitCountMap = {};

  filteredEntries.forEach((entry) => {
    if (Array.isArray(entry.habitList)) {
      entry.habitList.forEach((habitId) => {
        if (!habitCountMap[habitId]) {
          habitCountMap[habitId] = 0;
        }
        habitCountMap[habitId] += 1;
      });
    }
  });

  const habitSummary = habitList
    .map((habit) => ({
      habitId: habit.id,
      habitName: habit.name,
      count: habitCountMap[habit.id] || 0,
      state: habit.state
    }))
    .filter((item) => item.count > 0);

  return {
    month: trimmedMonth,
    entriesCount: filteredEntries.length,
    averageMoodLevel,
    moodTrend,
    habitSummary
  };
};