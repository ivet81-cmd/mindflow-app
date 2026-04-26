const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(
  __dirname,
  "../../dao/storage/habitList/habit-list.json"
);

module.exports = async function listHabit(dtoIn = {}) {
  const fileData = await fs.readFile(filePath, "utf8");
  const habitList = JSON.parse(fileData);

  const { state } = dtoIn;

  if (state) {
    return habitList.filter(
      (habit) => habit.state.toLowerCase() === state.toLowerCase()
    );
  }

  return habitList;
};