const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../../dao/storage/moodEntryList/moodentry-list.json");

module.exports = async function getMoodEntry(id) {

  // ✅ VALIDÁCIA ID
  if (!id || typeof id !== "string") {
    throw new Error("Mood entry id is required and must be a string.");
  }

  id = id.trim();

  const fileData = await fs.readFile(filePath, "utf8");
  const moodEntryList = JSON.parse(fileData);

  const moodEntry = moodEntryList.find((item) => item.id === id);

  // kontrola existencie
  if (!moodEntry) {
    throw new Error("Mood entry not found.");
  }

  return moodEntry;
};