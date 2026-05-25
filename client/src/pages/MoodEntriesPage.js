import { useEffect, useState } from "react";
import {
  Laugh,
  Smile,
  Meh,
  Frown,
  Angry,
  CalendarDays,
  Pencil,
  Trash2,
} from "lucide-react";

function MoodEntriesPage() {
  const today = new Date().toISOString().split("T")[0];

  const [moodEntryList, setMoodEntryList] = useState([]);
  const [habitList, setHabitList] = useState([]);

  const [date, setDate] = useState(today);
  const [moodLevel, setMoodLevel] = useState("");
  const [note, setNote] = useState("");
  const [selectedHabits, setSelectedHabits] = useState([]);

  const [dateFilter, setDateFilter] = useState("");
  const [showCreatePopup, setShowCreatePopup] = useState(false);

  const [editingEntryId, setEditingEntryId] = useState(null);
  const [editDate, setEditDate] = useState("");
  const [editMoodLevel, setEditMoodLevel] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editSelectedHabits, setEditSelectedHabits] = useState([]);

  useEffect(() => {
    loadMoodEntries();
    loadHabits();
  }, []);

  function renderMoodIcon(level, size = 28) {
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

  async function loadMoodEntries() {
    const response = await fetch("http://localhost:3000/moodentry/list");
    const data = await response.json();
    setMoodEntryList(data);
  }

  async function loadHabits() {
    const response = await fetch("http://localhost:3000/habit/list");
    const data = await response.json();
    setHabitList(data);
  }

  const activeHabitList = habitList.filter(
    (habit) => habit.state === "active"
  );

  function toggleHabit(habitId) {
    if (selectedHabits.includes(habitId)) {
      setSelectedHabits(selectedHabits.filter((id) => id !== habitId));
    } else {
      setSelectedHabits([...selectedHabits, habitId]);
    }
  }

  function toggleEditHabit(habitId) {
    if (editSelectedHabits.includes(habitId)) {
      setEditSelectedHabits(
        editSelectedHabits.filter((id) => id !== habitId)
      );
    } else {
      setEditSelectedHabits([...editSelectedHabits, habitId]);
    }
  }

  async function createMoodEntry() {
    await fetch("http://localhost:3000/moodentry/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        moodLevel: Number(moodLevel),
        note,
        habitList: selectedHabits,
      }),
    });

    setDate(today);
    setMoodLevel("");
    setNote("");
    setSelectedHabits([]);

    await loadMoodEntries();
  }

  function openCreatePopup() {
    setDate(today);
    setMoodLevel("");
    setNote("");
    setSelectedHabits([]);
    setShowCreatePopup(true);
  }

  function closeCreatePopup() {
    setShowCreatePopup(false);
    setDate(today);
    setMoodLevel("");
    setNote("");
    setSelectedHabits([]);
  }

  function startEdit(entry) {
    setEditingEntryId(entry.id);
    setEditDate(entry.date);
    setEditMoodLevel(entry.moodLevel);
    setEditNote(entry.note || "");
    setEditSelectedHabits(entry.habitList || []);
  }

  function cancelEdit() {
    setEditingEntryId(null);
    setEditDate("");
    setEditMoodLevel("");
    setEditNote("");
    setEditSelectedHabits([]);
  }

  async function saveEdit() {
    await fetch(`http://localhost:3000/moodentry/update/${editingEntryId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: editDate,
        moodLevel: Number(editMoodLevel),
        note: editNote,
        habitList: editSelectedHabits,
      }),
    });

    cancelEdit();
    await loadMoodEntries();
  }

  async function deleteMoodEntry(id) {
    await fetch(`http://localhost:3000/moodentry/delete/${id}`, {
      method: "DELETE",
    });

    await loadMoodEntries();
  }

  const filteredMoodEntries = dateFilter
    ? moodEntryList.filter((entry) => entry.date === dateFilter)
    : moodEntryList;

  return (
    <div>
      <h2>Mood Entries</h2>

      <section>
        <button onClick={openCreatePopup}>Add Mood Entry</button>
      </section>

      <section>
        <h3>Filter Mood Entries</h3>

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

      <section>
        <h3>Mood Entry List</h3>

        {filteredMoodEntries.length === 0 ? (
          <p>No mood entries found.</p>
        ) : (
          <div className="card-grid">
            {filteredMoodEntries.map((entry) => (
              <div key={entry.id} className="data-card">
                <div className="mood-entry-header">
                  <div className="mood-entry-date">
                    <CalendarDays size={18} />

                    <span>
                      {new Date(entry.date).toLocaleDateString("en-GB")}
                    </span>
                  </div>

                  <div className="mood-entry-smile">
                    {renderMoodIcon(entry.moodLevel, 28)}
                  </div>
                </div>

                <p>Note: {entry.note || "No note"}</p>
                <p>Completed habits: {entry.habitList?.length || 0}</p>

                <div className="habit-action-bar">
                  <button
                    className="flat-icon-button"
                    onClick={() => startEdit(entry)}
                    title="Edit"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    className="flat-icon-button"
                    onClick={() => deleteMoodEntry(entry.id)}
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showCreatePopup && (
        <div className="popup-overlay">
          <div className="popup-card">
            <h3>Create Mood Entry</h3>

            <input
              type="date"
              value={date}
              max={today}
              onChange={(event) => setDate(event.target.value)}
            />

            <div className="mood-picker">
              {[5, 4, 3, 2, 1].map((level) => (
                <button
                  key={level}
                  type="button"
                  className={
                    Number(moodLevel) === level
                      ? "mood-option selected-mood"
                      : "mood-option"
                  }
                  onClick={() => setMoodLevel(level)}
                >
                  {renderMoodIcon(level)}
                </button>
              ))}
            </div>

            <div className="form-row">
              <textarea
                placeholder="How was your day?"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>

            <h4>Completed Habits</h4>

            <div className="checkbox-list">
              {activeHabitList.length === 0 ? (
                <p>No active habits available.</p>
              ) : (
                activeHabitList.map((habit) => (
                  <label key={habit.id} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={selectedHabits.includes(habit.id)}
                      onChange={() => toggleHabit(habit.id)}
                    />

                    {habit.name}
                  </label>
                ))
              )}
            </div>

            <div className="popup-actions">
              <button
                onClick={async () => {
                  await createMoodEntry();
                  closeCreatePopup();
                }}
                disabled={!date || !moodLevel}
              >
                Save Mood Entry
              </button>

              <button className="secondary-button" onClick={closeCreatePopup}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {editingEntryId && (
        <div className="popup-overlay">
          <div className="popup-card">
            <h3>Edit Mood Entry</h3>

            <input
              type="date"
              value={editDate}
              max={today}
              onChange={(event) => setEditDate(event.target.value)}
            />

            <div className="mood-picker">
              {[5, 4, 3, 2, 1].map((level) => (
                <button
                  key={level}
                  type="button"
                  className={
                    Number(editMoodLevel) === level
                      ? "mood-option selected-mood"
                      : "mood-option"
                  }
                  onClick={() => setEditMoodLevel(level)}
                >
                  {renderMoodIcon(level)}
                </button>
              ))}
            </div>

            <div className="form-row">
              <textarea
                placeholder="How was your day?"
                value={editNote}
                onChange={(event) => setEditNote(event.target.value)}
              />
            </div>

            <h4>Completed Habits</h4>

            <div className="checkbox-list">
              {activeHabitList.length === 0 ? (
                <p>No active habits available.</p>
              ) : (
                activeHabitList.map((habit) => (
                  <label key={habit.id} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={editSelectedHabits.includes(habit.id)}
                      onChange={() => toggleEditHabit(habit.id)}
                    />

                    {habit.name}
                  </label>
                ))
              )}
            </div>

            <div className="popup-actions">
              <button
                onClick={saveEdit}
                disabled={!editDate || !editMoodLevel}
              >
                Save Changes
              </button>

              <button className="secondary-button" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MoodEntriesPage;