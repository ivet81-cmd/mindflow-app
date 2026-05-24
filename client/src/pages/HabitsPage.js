import { useEffect, useState } from "react";
import {
  BookOpen,
  Dumbbell,
  Brain,
  Target,
  Music,
  Leaf,
  Puzzle,
  Sparkles,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Plus,
} from "lucide-react";

function HabitsPage() {
  const [habitList, setHabitList] = useState([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("target");

  const [stateFilter, setStateFilter] = useState("all");

  const [editingHabitId, setEditingHabitId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIcon, setEditIcon] = useState("target");

  const [showCreateModal, setShowCreateModal] = useState(false);

  const iconOptions = [
    { value: "target", label: "Goal" },
    { value: "book", label: "Learning" },
    { value: "dumbbell", label: "Workout" },
    { value: "leaf", label: "Nature" },
    { value: "brain", label: "Mindfulness" },
    { value: "puzzle", label: "Growth" },
    { value: "sparkles", label: "Healthy lifestyle" },
    { value: "music", label: "Creativity" },
  ];

  useEffect(() => {
    loadHabits();
  }, []);

  function renderHabitIcon(iconName) {
    switch (iconName) {
      case "book":
        return <BookOpen size={22} />;
      case "dumbbell":
        return <Dumbbell size={22} />;
      case "brain":
        return <Brain size={22} />;
      case "leaf":
        return <Leaf size={22} />;
      case "puzzle":
        return <Puzzle size={22} />;
      case "sparkles":
        return <Sparkles size={22} />;
      case "music":
        return <Music size={22} />;
      default:
        return <Target size={22} />;
    }
  }

  async function loadHabits() {
    const response = await fetch("http://localhost:3000/habit/list");
    const data = await response.json();
    setHabitList(data);
  }

  async function createHabit() {
    await fetch("http://localhost:3000/habit/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, description, icon }),
    });

    setName("");
    setDescription("");
    setIcon("target");
    setShowCreateModal(false);
    await loadHabits();
  }

  function startEdit(habit) {
    setEditingHabitId(habit.id);
    setEditName(habit.name);
    setEditDescription(habit.description);
    setEditIcon(habit.icon || "target");
  }

  function cancelEdit() {
    setEditingHabitId(null);
    setEditName("");
    setEditDescription("");
    setEditIcon("target");
  }

  async function saveEdit(id) {
    await fetch("http://localhost:3000/habit/update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id,
        name: editName,
        description: editDescription,
        icon: editIcon,
      }),
    });

    cancelEdit();
    await loadHabits();
  }

  async function updateHabitState(id, state) {
    await fetch("http://localhost:3000/habit/update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id, state }),
    });

    await loadHabits();
  }

  async function deleteHabit(id) {
    await fetch("http://localhost:3000/habit/delete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });

    await loadHabits();
  }

  const filteredHabits =
    stateFilter === "all"
      ? habitList
      : habitList.filter((habit) => habit.state === stateFilter);

  return (
    <div>
      <h2>Manage Habits</h2>

      <section className="top-action-section">
        <button className="primary-button" onClick={() => setShowCreateModal(true)}>
          <Plus size={18} />
          Add Habit
        </button>
      </section>

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Create Habit</h3>

            </div>

            <div className="form-row">
              <input
                type="text"
                placeholder="Habit name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="form-row">
              <textarea
                placeholder="Habit description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="icon-picker">
              {iconOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={
                    icon === option.value
                      ? "icon-option selected-icon"
                      : "icon-option"
                  }
                  onClick={() => setIcon(option.value)}
                  title={option.label}
                >
                  {renderHabitIcon(option.value)}
                </button>
              ))}
            </div>

            <div className="modal-actions">
              <button
                className="primary-button"
                onClick={createHabit}
                disabled={!name.trim()}
              >
                Save Habit
              </button>

              <button
                className="secondary-button"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <section>
        <h3>Filter Habits</h3>

        <select
          value={stateFilter}
          onChange={(event) => setStateFilter(event.target.value)}
        >
          <option value="all">All habits</option>
          <option value="active">Active</option>
          <option value="deactivated">Deactivated</option>
        </select>
      </section>

      <section>
        <h3>Habit List</h3>

        {filteredHabits.length === 0 ? (
          <p>No habits found.</p>
        ) : (
          <div className="card-grid">
            {filteredHabits.map((habit) => (
              <div key={habit.id} className="data-card">
                {editingHabitId === habit.id ? (
                  <div>
                    <input
                      type="text"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                    />

                    <input
                      type="text"
                      value={editDescription}
                      onChange={(event) => setEditDescription(event.target.value)}
                    />

                    <div className="icon-picker">
                      {iconOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          className={
                            editIcon === option.value
                              ? "icon-option selected-icon"
                              : "icon-option"
                          }
                          onClick={() => setEditIcon(option.value)}
                          title={option.label}
                        >
                          {renderHabitIcon(option.value)}
                        </button>
                      ))}
                    </div>

                    <div className="card-actions">
                      <button
                        className="primary-button"
                        onClick={() => saveEdit(habit.id)}
                        disabled={!editName.trim()}
                      >
                        Save
                      </button>

                      <button className="secondary-button" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h4 className="habit-title">
                      {renderHabitIcon(habit.icon)}
                      {habit.name}
                    </h4>

                    <p>{habit.description}</p>
                    <p>Status: {habit.state}</p>

<div className="habit-action-bar">
  <button
    className="flat-icon-button"
    onClick={() => startEdit(habit)}
    title="Edit"
  >
    <Pencil size={18} />
  </button>

  {habit.state === "active" ? (
    <button
      className="flat-icon-button"
      onClick={() =>
        updateHabitState(habit.id, "deactivated")
      }
      title="Deactivate"
    >
      <ToggleRight size={18} />
    </button>
  ) : (
    <button
      className="flat-icon-button"
      onClick={() =>
        updateHabitState(habit.id, "active")
      }
      title="Activate"
    >
      <ToggleLeft size={18} />
    </button>
  )}

  <button
    className="flat-icon-button"
    onClick={() => deleteHabit(habit.id)}
    title="Delete"
  >
    <Trash2 size={18} />
  </button>
</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HabitsPage;