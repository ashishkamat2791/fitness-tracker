"use client";

import { useState, useEffect, useMemo } from "react";

const LEADERBOARD_MOCK = [
  { id: 101, name: "Sarah K.", streak: 14, avatar: "SK" },
  { id: 102, name: "David M.", streak: 12, avatar: "DM" },
  { id: 103, name: "Elena R.", streak: 9, avatar: "ER" },
  { id: 104, name: "Jason W.", streak: 8, avatar: "JW" },
];

const ACTIVITY_OPTIONS = [
  "Running", 
  "Cycling", 
  "Yoga", 
  "Strength Training", 
  "Swimming", 
  "HIIT", 
  "Pilates", 
  "Boxing",
  "Walking",
  "Meditation"
];

export default function Home() {
  const [timeframe, setTimeframe] = useState("week"); // "week" or "month"
  
  // Base mock data mapping "daysAgo". 0 = Today, 1 = Yesterday.
  const [logs, setLogs] = useState([
    { id: 1, type: "Running", duration: "30 min", calories: "300", daysAgo: 0 },
    { id: 2, type: "Cycling", duration: "45 min", calories: "400", daysAgo: 1 },
    { id: 3, type: "Yoga", duration: "20 min", calories: "150", daysAgo: 2 },
    { id: 4, type: "Strength Training", duration: "60 min", calories: "500", daysAgo: 3 },
    { id: 5, type: "HIIT", duration: "25 min", calories: "350", daysAgo: 4 },
  ]);
  
  const [suggestion, setSuggestion] = useState(null);
  const [newActivity, setNewActivity] = useState({ type: "Running", duration: "" });

  // Dynamic Streak Calculation based on sequential days.
  const dynamicStreak = useMemo(() => {
    if (logs.length === 0) return 0;
    
    // Extract unique days logged
    const loggedDays = [...new Set(logs.map(log => log.daysAgo))].sort((a, b) => a - b);
    
    let currentStreak = 0;
    let expectedDay = 0; // Starts checking from Today (0)
    
    // If they haven't logged today or yesterday, streak might be broken.
    if (!loggedDays.includes(0) && !loggedDays.includes(1)) {
      return 0; // Broken streak
    }

    // Start from the most recent day they logged (either 0 or 1)
    expectedDay = loggedDays.includes(0) ? 0 : 1;
    
    for (const day of loggedDays) {
      if (day === expectedDay) {
        currentStreak++;
        expectedDay++;
      } else if (day > expectedDay) {
        break; // Gap found
      }
    }
    return currentStreak;
  }, [logs]);

  // Derived Goal progress based on timeframe
  const goalProgress = useMemo(() => {
    const periodDays = timeframe === "week" ? 7 : 30;
    const periodLogs = logs.filter(log => log.daysAgo < periodDays);
    const progress = Math.min(Math.round((periodLogs.length / (periodDays * 0.8)) * 100), 100);
    return progress;
  }, [logs, timeframe]);

  useEffect(() => {
    fetch("/api/suggestions", {
      method: "POST",
      body: JSON.stringify({ streak: dynamicStreak, logs }),
      headers: { "Content-Type": "application/json" }
    })
      .then(res => res.json())
      .then(data => setSuggestion(data.suggestion))
      .catch(console.error);
  }, [dynamicStreak, logs]);

  const handleLogActivity = (e) => {
    e.preventDefault();
    if (!newActivity.duration) return;
    
    const cal = parseInt(newActivity.duration) * 10;
    const log = {
      id: Date.now(),
      type: newActivity.type,
      duration: `${newActivity.duration} min`,
      calories: cal.toString(),
      daysAgo: 0
    };
    
    setLogs([log, ...logs]);
    setNewActivity({ type: "Running", duration: "" });
  };

  const getDayLabel = (daysAgo) => {
    if (daysAgo === 0) return "Today";
    if (daysAgo === 1) return "Yesterday";
    return `${daysAgo} days ago`;
  };

  // Filter logs for view
  const displayLogs = logs.filter(log => log.daysAgo < (timeframe === "week" ? 7 : 30));

  return (
    <div className="container animate-slide-up">
      <header className="header-flex">
        <div>
          <h1>Consistency Tracker</h1>
          <p>Your personal dashboard for fitness tracking and motivation.</p>
        </div>
        <div className="toggle-group">
          <button 
            className={`toggle-btn ${timeframe === "week" ? "active" : ""}`}
            onClick={() => setTimeframe("week")}
          >
            Week
          </button>
          <button 
            className={`toggle-btn ${timeframe === "month" ? "active" : ""}`}
            onClick={() => setTimeframe("month")}
          >
            Month
          </button>
        </div>
      </header>

      <section className="panel delay-100 animate-slide-up" style={{ marginBottom: "2rem" }}>
        <div className="streak-container">
          <div className="streak-badge">
            <span className="number">{dynamicStreak}</span>
            <span className="label">Days</span>
          </div>
          <div style={{ flex: 1 }}>
            <h3>Your current streak!</h3>
            <p>You&apos;re {dynamicStreak > 3 ? "on fire! 🔥" : "doing great."} Keep the momentum going to achieve your fitness goals.</p>
            
            <div className="progress-wrapper">
              <div className="progress-header">
                <span>{timeframe === "week" ? "Weekly" : "Monthly"} Goal</span>
                <span>{goalProgress}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${goalProgress}%` }}></div>
              </div>
            </div>
            
            {suggestion && (
              <div className="suggestion-card animate-slide-up">
                <h4>💡 Adaptive Suggestion</h4>
                <p>{suggestion}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="column-gap">
          <section className="panel delay-200 animate-slide-up">
            <h2>Log Your Activity</h2>
            <form onSubmit={handleLogActivity} style={{ marginTop: "1rem" }}>
              <div className="input-group">
                <label>Activity Type</label>
                <select 
                  value={newActivity.type}
                  onChange={e => setNewActivity({...newActivity, type: e.target.value})}
                >
                  {ACTIVITY_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Duration (minutes)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 45"
                  value={newActivity.duration}
                  onChange={e => setNewActivity({...newActivity, duration: e.target.value})}
                />
              </div>
              <button type="submit" className="btn">
                Let&apos;s Go! 🚀
              </button>
            </form>
          </section>

          <section className="panel delay-200 animate-slide-up">
            <h2>Community Leaderboard</h2>
            <p className="subtitle">See how others are staying consistent!</p>
            <div className="leaderboard-list">
              {LEADERBOARD_MOCK.map((user, index) => (
                <div key={user.id} className="leaderboard-item">
                  <div className="lead-left">
                    <span className="lead-rank">#{index + 1}</span>
                    <div className="lead-avatar">{user.avatar}</div>
                    <span className="lead-name">{user.name}</span>
                  </div>
                  <div className="lead-score">
                    <span className="flame">🔥</span> {user.streak} days
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="panel delay-200 animate-slide-up">
          <h2>Recent Logs ({timeframe === "week" ? "7 Days" : "30 Days"})</h2>
          <div style={{ marginTop: "1rem" }}>
            {displayLogs.map(log => (
              <div key={log.id} className="log-item">
                <div className="log-item-details">
                  <strong>{log.type}</strong>
                  <span>{getDayLabel(log.daysAgo)} • {log.duration}</span>
                </div>
                <div className="log-item-metric">
                  {log.calories} kcal
                </div>
              </div>
            ))}
            {displayLogs.length === 0 && <p>No logs in this timeframe. Start sweating!</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
