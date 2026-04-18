const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../../dao/storage/moodEntryList/moodentry-list.json");

module.exports = async function listMoodEntry() {
  const fileData = await fs.readFile(filePath, "utf8");

  // ✅ ochrana proti prázdnemu súboru
  if (!fileData || !fileData.trim()) {
    return [];
  }

  try {
    const moodEntryList = JSON.parse(fileData);

    // kontrola že je to pole
    if (!Array.isArray(moodEntryList)) {
      throw new Error("Data format is invalid.");
    }

    return moodEntryList;
  } catch (e) {
    throw new Error("Failed to parse mood entry list.");
  }
};