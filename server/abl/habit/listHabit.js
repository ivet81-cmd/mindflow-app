const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../../dao/storage/habitList/habit-list.json");

module.exports = async function listHabit() {
  const fileData = await fs.readFile(filePath, "utf8");

  // ✅ ochrana proti prázdnemu alebo rozbitému JSON
  if (!fileData || !fileData.trim()) {
    return [];
  }

  try {
    const habitList = JSON.parse(fileData);

    // extra kontrola, že je to pole
    if (!Array.isArray(habitList)) {
      throw new Error("Data format is invalid.");
    }

    return habitList;
  } catch (e) {
    throw new Error("Failed to parse habit list.");
  }
};