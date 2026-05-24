import { useEffect, useState } from "react";
import { Calendar, Laugh, Smile, Meh, Frown, Angry } from "lucide-react";

function AssignHabitsPage() {
  const [moodEntryList, setMoodEntryList] = useState([]);
  const [activeHabitList, setActiveHabitList] = useState([]);

  const [dateFilter, setDateFilter] = useState("");
  const [selectedMoodEntry, setSelectedMoodEntry] = useState(null);
  const [selectedHabits, setSelectedHabits] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadMoodEntries();
    loadActiveHabits();
  }, []);

  async function loadMoodEntries() {
    const response = await fetch("http://localhost:3000/moodentry/list");
    const data = await response.json();
    setMoodEntryList(data);
  }

  async function loadActiveHabits() {
    const response = await fetch("http://localhost:3000/habit/list");
    const data = await response.json();

    setActiveHabitList(data.filter((habit) => habit.state === "active"));
  }

  function formatDate(date) {
    if (!date) return "";

    const [year, month, day] = date.split("-");
    return `${day}/${month}/${year}`;
  }

  function renderMoodIcon(level, size = 24) {
    switch (Number(level)) {
      case 5:
        return <Laugh size={size} />;
      case 4:
        return <Smile size={size} />;
      case 3:
        return <Meh size={size} />;
      case 2:
        return <Frown size={size} />;
      default:
        return <Angry size={size} />;
    }
  }

  const filteredMoodEntries = dateFilter
    ? moodEntryList.filter((entry) => entry.date === dateFilter)
    : moodEntryList;

  function openAssignPopup(entry) {
    setSelectedMoodEntry(entry);
    setSelectedHabits(entry.habitList || []);
    setMessage("");
  }

  function closeAssignPopup() {
    setSelectedMoodEntry(null);
    setSelectedHabits([]);
  }

  function toggleHabit(habitId) {
    if (selectedHabits.includes(habitId)) {
      setSelectedHabits(selectedHabits.filter((id) => id !== habitId));
    } else {
      setSelectedHabits([...selectedHabits, habitId]);
    }
  }

  async function saveAssignedHabits() {
    await fetch("http://localhost:3000/moodentry/assignHabits", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: selectedMoodEntry.id,
        habitList: selectedHabits,
      }),
    });

    await loadMoodEntries();

    closeAssignPopup();
    setMessage("Habits were assigned successfully.");
  }

  return (
    <div>
      <h2>Assign Habits to Mood Entry</h2>

      <section>
        <h3>Filter by Date</h3>

        <input
          type="date"
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
        />

        <button onClick={() => setDateFilter("")}>Show All</button>

        {dateFilter && filteredMoodEntries.length === 0 && (
          <p>No mood entry exists for selected date.</p>
        )}
      </section>

      {message && <p className="success-message">{message}</p>}

      <section>
        <h3>Select Mood Entry</h3>

        {filteredMoodEntries.length === 0 ? (
          <p>No mood entries found.</p>
        ) : (
          <div className="card-grid">
            {filteredMoodEntries.map((entry) => (
              <div
                key={entry.id}
                className="data-card"
                onClick={() => openAssignPopup(entry)}
              >
                <h4 className="habit-title">
                  <Calendar size={20} />
                  {formatDate(entry.date)}
                </h4>

                <div className="mood-display">
                  {renderMoodIcon(entry.moodLevel)}
                </div>

                <p>Note: {entry.note || "No note"}</p>
                <p>Assigned habits: {entry.habitList.length}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedMoodEntry && (
        <div className="popup-overlay">
          <div className="popup-card">
            <h3>Assign Habits</h3>

            <div className="popup-header-info">
              <div className="habit-title">
                <Calendar size={22} />
                {formatDate(selectedMoodEntry.date)}
              </div>

              <div className="mood-display">
                {renderMoodIcon(selectedMoodEntry.moodLevel)}
              </div>
            </div>

            <div className="checkbox-list">
              {activeHabitList.map((habit) => (
                <label key={habit.id} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={selectedHabits.includes(habit.id)}
                    onChange={() => toggleHabit(habit.id)}
                  />
                  {habit.name}
                </label>
              ))}
            </div>

            <div className="popup-actions">
              <button onClick={saveAssignedHabits}>
                Save Assigned Habits
              </button>

              <button
                  className="secondary-button"
                  onClick={closeAssignPopup}
                    >
                      Cancel
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AssignHabitsPage;