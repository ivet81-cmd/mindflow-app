const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

const filePath = path.join(
  __dirname,
  "../../dao/storage/moodEntryList/moodentry-list.json"
);

module.exports = async function createMoodEntry(dtoIn) {
  const { date, moodLevel, note } = dtoIn;

  // Date validation
  if (!date || typeof date !== "string" || !date.trim()) {
    throw new Error("Date is required and must be a non-empty string.");
  }

  const trimmedDate = date.trim();

  // Date format validation: YYYY-MM-DD
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

  if (!dateRegex.test(trimmedDate)) {
    throw new Error("Date must be in format YYYY-MM-DD.");
  }

  // Future date validation
  const today = new Date().toISOString().slice(0, 10);

  if (trimmedDate > today) {
    throw new Error("You cannot log a mood for a future date.");
  }

  // Mood level validation
  if (moodLevel === undefined || moodLevel === null) {
    throw new Error("Mood level is required.");
  }

  if (typeof moodLevel !== "number") {
    throw new Error("Mood level must be a number.");
  }

  if (!Number.isInteger(moodLevel) || moodLevel < 1 || moodLevel > 5) {
    throw new Error("Mood level must be an integer between 1 and 5.");
  }

  // Note validation
  if (note !== undefined && typeof note !== "string") {
    throw new Error("Note must be a string.");
  }

  const fileData = await fs.readFile(filePath, "utf8");
  const moodEntryList = JSON.parse(fileData);

  // Only one mood entry per day
  const existingEntry = moodEntryList.find(
    (entry) => entry.date === trimmedDate
  );

  if (existingEntry) {
    throw new Error("Mood entry for this date already exists.");
  }

  const newMoodEntry = {
    id: crypto.randomUUID(),
    date: trimmedDate,
    moodLevel,
    note: note ? note.trim() : "",
    habitList: [],
    createdAt: new Date().toISOString()
  };

  moodEntryList.push(newMoodEntry);

  await fs.writeFile(filePath, JSON.stringify(moodEntryList, null, 2));

  return newMoodEntry;
};