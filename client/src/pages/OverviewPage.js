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
  CalendarDays,
  Laugh,
  Smile,
  Meh,
  Frown,
  Angry,
} from "lucide-react";

function OverviewPage() {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [monthFilter, setMonthFilter] = useState(currentMonth);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [moodEntryList, setMoodEntryList] = useState([]);
  const [habitList, setHabitList] = useState([]);

  useEffect(() => {
    loadOverviewData();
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

  async function loadOverviewData() {
    const moodResponse = await fetch("http://localhost:3000/moodentry/list");
    const moodData = await moodResponse.json();

    const habitResponse = await fetch("http://localhost:3000/habit/list");
    const habitData = await habitResponse.json();

    setMoodEntryList(moodData);
    setHabitList(habitData);
  }

  const filteredMoodEntries = moodEntryList.filter((entry) =>
    entry.date.startsWith(monthFilter)
  );

  const sortedMoodEntries = [...filteredMoodEntries].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const averageMood =
    sortedMoodEntries.length > 0
      ? (
          sortedMoodEntries.reduce((sum, entry) => sum + entry.moodLevel, 0) /
          sortedMoodEntries.length
        ).toFixed(2)
      : null;

  const habitCompletionMap = {};

  sortedMoodEntries.forEach((entry) => {
    if (Array.isArray(entry.habitList)) {
      entry.habitList.forEach((habitId) => {
        habitCompletionMap[habitId] = (habitCompletionMap[habitId] || 0) + 1;
      });
    }
  });

  const completedHabitCount = sortedMoodEntries.reduce((sum, entry) => {
    return sum + (entry.habitList ? entry.habitList.length : 0);
  }, 0);

  const habitSummary = Object.keys(habitCompletionMap).map((habitId) => {
    const habit = habitList.find((habit) => habit.id === habitId);

    return {
      habitId,
      name: habit ? habit.name : "Unknown habit",
      icon: habit ? habit.icon : "target",
      count: habitCompletionMap[habitId],
    };
  });

  const topHabit =
    habitSummary.length > 0
      ? [...habitSummary].sort((a, b) => b.count - a.count)[0]
      : null;

  function changeMonth(direction) {
    const [year, month] = monthFilter.split("-").map(Number);

    const newDate = new Date(year, month - 1 + direction, 1);

    const newYear = newDate.getFullYear();
    const newMonth = String(newDate.getMonth() + 1).padStart(2, "0");

    setMonthFilter(`${newYear}-${newMonth}`);
    setSelectedEntry(null);
  }

  function getDaysInMonth() {
    const [year, month] = monthFilter.split("-").map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    const firstDay = new Date(year, month - 1, 1).getDay();

    const emptyDaysBeforeMonth = firstDay === 0 ? 6 : firstDay - 1;

    const emptyDays = Array.from({ length: emptyDaysBeforeMonth }, () => ({
      empty: true,
    }));

    const monthDays = Array.from({ length: lastDay }, (_, index) => {
      const day = index + 1;

      const date = `${year}-${String(month).padStart(2, "0")}-${String(
        day
      ).padStart(2, "0")}`;

      const entry = sortedMoodEntries.find((item) => item.date === date);

      return {
        day,
        entry,
        empty: false,
      };
    });

    return [...emptyDays, ...monthDays];
  }

function renderMoodChart() {
  const [year, month] = monthFilter.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();

  const width = 980;
  const height = 360;

  const leftPadding = 55;
  const rightPadding = 25;
  const topPadding = 35;
  const bottomPadding = 55;

  const chartWidth = width - leftPadding - rightPadding;
  const chartHeight = height - topPadding - bottomPadding;

  const points = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;

    const date = `${year}-${String(month).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;

    const entry = sortedMoodEntries.find((item) => item.date === date);

    const x =
      leftPadding +
      (index * chartWidth) / Math.max(daysInMonth - 1, 1);

    if (!entry) {
      return {
        day,
        date,
        x,
        y: null,
        entry: null,
      };
    }

    const y =
      topPadding +
      ((5 - entry.moodLevel) * chartHeight) / 4;

    return {
      day,
      date,
      x,
      y,
      moodLevel: entry.moodLevel,
      entry,
    };
  });

  const existingPoints = points.filter((point) => point.entry);

  const polylinePoints = existingPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ border: "1px solid #ccc" }}
    >
      {[1, 2, 3, 4, 5].map((level) => {
        const y = topPadding + ((5 - level) * chartHeight) / 4;

        return (
          <g key={level}>
            <text x={25} y={y + 4} fontSize="12">
              {level}
            </text>

            <line
              x1={leftPadding}
              y1={y}
              x2={width - rightPadding}
              y2={y}
              stroke="#e8e8e8"
              strokeDasharray="4"
            />
          </g>
        );
      })}

      <line
        x1={leftPadding}
        y1={topPadding}
        x2={leftPadding}
        y2={height - bottomPadding}
        stroke="black"
      />

      <line
        x1={leftPadding}
        y1={height - bottomPadding}
        x2={width - rightPadding}
        y2={height - bottomPadding}
        stroke="black"
      />

      <polyline
        points={polylinePoints}
        fill="none"
        stroke="black"
        strokeWidth="2"
      />

      {existingPoints.map((point) => (
        <circle
          key={point.date}
          cx={point.x}
          cy={point.y}
          r="6"
          style={{ cursor: "pointer" }}
          onClick={() => setSelectedEntry(point.entry)}
        />
      ))}

      {points.map((point) => (
        <text
          key={`day-${point.day}`}
          x={point.x - 4}
          y={height - 25}
          fontSize="9"
        >
          {point.day}
        </text>
      ))}
    </svg>
  );
}

  function renderHabitProgressChart() {
    if (habitSummary.length === 0) {
      return <p>No completed habits found.</p>;
    }

    const maxCount = Math.max(...habitSummary.map((habit) => habit.count));

    return (
      <div className="habit-bar-chart">
        {habitSummary.map((habit) => (
          <div key={habit.habitId} className="habit-bar-row">
            <div className="habit-bar-label">
              {renderHabitIcon(habit.icon)}
              <span>{habit.name}</span>
            </div>

            <div className="habit-bar-track">
              <div
                className="habit-bar-fill"
                style={{
                  width: `${(habit.count / maxCount) * 100}%`,
                }}
              >
                {habit.count}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <h2>Overview</h2>

      <section className="overview-top-grid">
        <div className="overview-chart-card">
          <h3>Mood Trend</h3>

          {renderMoodChart()}

          <div className="overview-legend">
            <div>{renderMoodIcon(5, 18)} 5</div>
            <div>{renderMoodIcon(4, 18)} 4</div>
            <div>{renderMoodIcon(3, 18)} 3</div>
            <div>{renderMoodIcon(2, 18)} 2</div>
            <div>{renderMoodIcon(1, 18)} 1</div>
          </div>

          {selectedEntry && (
            <div className="selected-entry-card">
              <div className="selected-entry-top">
                <strong>
                  {new Date(selectedEntry.date).toLocaleDateString("en-GB")}
                </strong>

                <div className="selected-entry-icon">
                  {renderMoodIcon(selectedEntry.moodLevel, 24)}
                </div>
              </div>

              <p>{selectedEntry.note || "No note added."}</p>

              <div className="selected-habits">
                <span>Habits:</span>

                {selectedEntry.habitList?.length > 0 ? (
                  selectedEntry.habitList.map((habitId) => {
                    const habit = habitList.find((item) => item.id === habitId);

                    return (
                      <div key={habitId} className="selected-habit-item">
                        {habit && renderHabitIcon(habit.icon)}

                        <span>{habit ? habit.name : "Unknown"}</span>
                      </div>
                    );
                  })
                ) : (
                  <p>No habits completed.</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="month-calendar-card">
          <div className="calendar-header">
            <button onClick={() => changeMonth(-1)}>‹</button>

            <input
              type="month"
              value={monthFilter}
              onChange={(event) => {
                setMonthFilter(event.target.value);
                setSelectedEntry(null);
              }}
            />

            <button onClick={() => changeMonth(1)}>›</button>
          </div>

          <div className="calendar-weekdays">
            <span>Mo</span>
            <span>Tu</span>
            <span>We</span>
            <span>Th</span>
            <span>Fr</span>
            <span>Sa</span>
            <span>Su</span>
          </div>

          <div className="month-calendar-grid">
            {getDaysInMonth().map((day, index) =>
              day.empty ? (
                <div key={`empty-${index}`} className="month-day empty-day"></div>
              ) : (
<button
  key={day.day}
  type="button"
  className={day.entry ? "month-day has-entry" : "month-day"}
  onClick={() => {
    if (day.entry) {
      setSelectedEntry(day.entry);
    }
  }}
>
  <span>{day.day}.</span>
</button>
              )
            )}
          </div>
        </div>
      </section>

      <section className="overview-summary-bar">
        <div>
          <span>Average mood</span>
          <strong>{averageMood ?? "-"}</strong>
        </div>

        <div>
          <span>Completed habits</span>
          <strong>{completedHabitCount}</strong>
        </div>

        <div>
          <span>Top habit</span>
          <strong>{topHabit ? topHabit.name : "-"}</strong>
        </div>
      </section>

      <section>
        <h3>Habit Progress</h3>
        <p>Number of days in selected month where each habit was completed.</p>

        {renderHabitProgressChart()}
      </section>

      <section className="overview-grid single-column">
        <div className="overview-column">
          <h3>Mood Timeline</h3>

          {sortedMoodEntries.length === 0 ? (
            <p>No mood entries found.</p>
          ) : (
            <div className="timeline-grid">
              {sortedMoodEntries.map((entry) => (
                <div key={entry.id} className="timeline-card compact">
                  <div className="timeline-top">
                    <div className="timeline-date">
                      <CalendarDays size={16} />

                      <span>
                        {new Date(entry.date).toLocaleDateString("en-GB")}
                      </span>
                    </div>

                    <div className="timeline-mood">
                      {renderMoodIcon(entry.moodLevel, 22)}
                    </div>
                  </div>

                  <p>{entry.note || "No note added."}</p>

                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default OverviewPage;