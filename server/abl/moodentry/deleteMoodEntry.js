const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../../dao/storage/moodEntryList/moodentry-list.json");

module.exports = async function deleteMoodEntry(id) {

  // ✅ VALIDÁCIA ID
  if (!id || typeof id !== "string") {
    throw new Error("Mood entry id is required and must be a string.");
  }

  id = id.trim();

  const fileData = await fs.readFile(filePath, "utf8");
  const moodEntryList = JSON.parse(fileData);

  const index = moodEntryList.findIndex((item) => item.id === id);

  // kontrola existencie
  if (index === -1) {
    throw new Error("Mood entry not found.");
  }

  const deletedMoodEntry = moodEntryList[index];

  // odstránenie
  moodEntryList.splice(index, 1);

  await fs.writeFile(filePath, JSON.stringify(moodEntryList, null, 2));

  return {
    message: "Mood entry deleted successfully.",
    deletedMoodEntry
  };
};