"use client";

import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string;
  title: string;
  date: string;
  duration: string;
  status: string;
  notes: string;
};

type SavedUser = {
  username: string;
  password: string;
  recoveryContact: string;
  createdAt: string;
};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const durationOptions = ["5 min", "10 min", "30 min", "Custom"];

const statusStyles: Record<string, string> = {
  Planned: "bg-cyan-500/20 text-cyan-200 border-cyan-400/40",
  "In Progress": "bg-yellow-400/20 text-yellow-200 border-yellow-300/40",
  Done: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
};

export default function Home() {
  const year = new Date().getFullYear();
  const months = [5, 6, 7, 8, 9, 10, 11]; // June through December

  const [loggedIn, setLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState(
    "returning"
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryContact, setRecoveryContact] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSuccess, setLoginSuccess] = useState("");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(5);
  const [selectedDay, setSelectedDay] = useState(1);

  const [taskTitle, setTaskTitle] = useState("");
  const [duration, setDuration] = useState("5 min");
  const [customAmount, setCustomAmount] = useState("");
  const [customUnit, setCustomUnit] = useState("min");
  const [status, setStatus] = useState("Planned");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const savedTasks = localStorage.getItem("calendarPlannerTasks");
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("calendarPlannerTasks", JSON.stringify(tasks));
  }, [tasks]);

  const daysInSelectedMonth = new Date(year, selectedMonth + 1, 0).getDate();

  const tasksByDate = useMemo(() => {
    const grouped: Record<string, Task[]> = {};

    tasks.forEach((task) => {
      if (!grouped[task.date]) {
        grouped[task.date] = [];
      }

      grouped[task.date].push(task);
    });

    return grouped;
  }, [tasks]);

  function formatDate(monthIndex: number, day: number) {
    return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;
  }

  function formatShortDate(monthIndex: number, day: number) {
    const shortMonth = monthNames[monthIndex].slice(0, 3);

    let suffix = "th";

    if (day % 10 === 1 && day !== 11) suffix = "st";
    else if (day % 10 === 2 && day !== 12) suffix = "nd";
    else if (day % 10 === 3 && day !== 13) suffix = "rd";

    return `${shortMonth} ${day}${suffix}`;
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    const cleanUsername = username.trim();
    const cleanRecovery = recoveryContact.trim();

    setLoginError("");
    setLoginSuccess("");

    if (!cleanUsername) {
      setLoginError("Username is not found.");
      return;
    }

    const savedUsers: SavedUser[] = JSON.parse(
      localStorage.getItem("calendarPlannerUsers") || "[]"
    );

    const existingUser = savedUsers.find(
      (user) => user.username.toLowerCase() === cleanUsername.toLowerCase()
    );

    if (authMode === "new") {
      if (password.length < 8) {
        setLoginError("Password must be at least 8 characters.");
        return;
      }

      const usernameTaken = savedUsers.some(
        (user) =>
          user.username.trim().toLowerCase() === cleanUsername.toLowerCase()
      );

      if (usernameTaken) {
        setLoginError("That username is already taken. Please choose another one.");
        return;
      }

      const newUser: SavedUser = {
        username: cleanUsername,
        password,
        recoveryContact: cleanRecovery,
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem(
        "calendarPlannerUsers",
        JSON.stringify([...savedUsers, newUser])
      );

      setLoginSuccess("Account created successfully. You are now logged in.");
      setLoggedIn(true);
      return;
    }

    if (authMode === "reset") {
      if (!existingUser) {
        setLoginError("Username is not found.");
        return;
      }

      if (!cleanRecovery || existingUser.recoveryContact !== cleanRecovery) {
        setLoginError("Recovery contact does not match our records.");
        return;
      }

      if (newPassword.length < 8) {
        setLoginError("New password must be at least 8 characters.");
        return;
      }

      const updatedUsers = savedUsers.map((user) =>
        user.username.toLowerCase() === cleanUsername.toLowerCase()
          ? { ...user, password: newPassword }
          : user
      );

      localStorage.setItem("calendarPlannerUsers", JSON.stringify(updatedUsers));

      setLoginSuccess("Password reset successfully. You can now log in.");
      setPassword("");
      setNewPassword("");
      setRecoveryContact("");
      setAuthMode("returning");
      return;
    }

    // returning user login
    if (!existingUser) {
      setLoginError("Username is not found.");
      return;
    }

    if (existingUser.password !== password) {
      setLoginError("Password is wrong.");
      return;
    }

    setLoginError("");
    setLoginSuccess("");
    setLoggedIn(true);
  }

  function addTask(e: React.FormEvent) {
    e.preventDefault();

    const finalDuration =
      duration === "Custom"
        ? `${customAmount || "0"} ${customUnit === "hour" ? "hour" : "min"}`
        : duration;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: taskTitle.trim() || `Task ${tasks.length + 1}`,
      date: formatDate(selectedMonth, selectedDay),
      duration: finalDuration,
      status,
      notes,
    };

    setTasks([newTask, ...tasks]);

    setTaskTitle("");
    setDuration("5 min");
    setCustomAmount("");
    setCustomUnit("min");
    setStatus("Planned");
    setNotes("");
  }

  function deleteTask(id: string) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.status === "Done").length;
  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  if (!loggedIn) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-fuchsia-600 via-indigo-700 to-cyan-500 p-6 text-white">
        <div className="flex min-h-screen items-center justify-center">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md rounded-3xl border border-white/30 bg-white/15 p-8 shadow-2xl backdrop-blur-xl"
          >
            <p className="mb-3 text-sm font-black uppercase tracking-[0.4em] text-cyan-100">
              Smart Planner
            </p>

            <p className="mt-4 text-white/80">
              Log in to manage your Excel-style task calendar from June through
              December.
            </p>

            <div className="mt-8 space-y-4">
              <div className="mb-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("returning");
                    setLoginError("");
                    setLoginSuccess("");
                  }}
                  className={`rounded-xl p-3 text-sm font-black transition ${
                    authMode === "returning"
                      ? "bg-yellow-300 text-black"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  Returning
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("new");
                    setLoginError("");
                    setLoginSuccess("");
                  }}
                  className={`rounded-xl p-3 text-sm font-black transition ${
                    authMode === "new"
                      ? "bg-cyan-300 text-black"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  New User
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("reset");
                    setLoginError("");
                    setLoginSuccess("");
                  }}
                  className={`rounded-xl p-3 text-sm font-black transition ${
                    authMode === "reset"
                      ? "bg-fuchsia-300 text-black"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  Reset
                </button>
              </div>

              <h1 className="text-5xl font-black leading-tight">
                {authMode === "new"
                  ? "Create"
                  : authMode === "reset"
                  ? "Reset"
                  : "Welcome"}
                <span className="block text-yellow-300">
                  {authMode === "new"
                    ? "Account."
                    : authMode === "reset"
                    ? "Password."
                    : "Back."}
                </span>
              </h1>

              <p className="mt-4 text-white/80">
                {authMode === "new"
                  ? "Create a username, password, and recovery email or phone number."
                  : authMode === "reset"
                  ? "Enter your username, email or phone number, and a new password."
                  : "Log in with your existing username and password."}
              </p>

              <input
                className="w-full rounded-2xl border border-white/30 bg-white/20 p-4 text-white outline-none placeholder:text-white/60 focus:border-yellow-300"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              {(authMode === "new" || authMode === "reset") && (
                <input
                  className="w-full rounded-2xl border border-white/30 bg-white/20 p-4 text-white outline-none placeholder:text-white/60 focus:border-yellow-300"
                  placeholder="Recovery email or phone"
                  value={recoveryContact}
                  onChange={(e) => setRecoveryContact(e.target.value)}
                />
              )}

              {authMode !== "reset" && (
                <input
                  className="w-full rounded-2xl border border-white/30 bg-white/20 p-4 text-white outline-none placeholder:text-white/60 focus:border-yellow-300"
                  placeholder="Password, minimum 8 characters"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              )}

              {authMode === "reset" && (
                <input
                  className="w-full rounded-2xl border border-white/30 bg-white/20 p-4 text-white outline-none placeholder:text-white/60 focus:border-yellow-300"
                  placeholder="New password, minimum 8 characters"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              )}

              {loginError && (
                <p className="mt-4 rounded-xl bg-red-500/30 p-3 text-sm text-red-100">
                  {loginError}
                </p>
              )}

              {loginSuccess && (
                <p className="mt-4 rounded-xl bg-emerald-500/30 p-3 text-sm text-emerald-100">
                  {loginSuccess}
                </p>
              )}

              <button className="mt-6 w-full rounded-2xl bg-yellow-300 p-4 font-black text-black shadow-lg shadow-yellow-300/30 transition hover:scale-[1.02]">
                {authMode === "new"
                  ? "Create Account"
                  : authMode === "reset"
                  ? "Reset Password"
                  : "Login"}
              </button>
            </div>

            
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="border-b border-white/10 bg-white/5 px-8 py-6 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-3xl font-black">
            Calendar<span className="text-cyan-300">Workbook</span>
            <span className="text-fuchsia-400">.</span>
          </h1>

          <div className="flex items-center gap-4">
            <p className="rounded-full bg-white/10 px-4 py-2 text-sm text-cyan-100">
              User: <span className="font-bold">{username}</span>
            </p>

            <button
              onClick={() => setLoggedIn(false)}
              className="rounded-full border border-red-400/50 px-4 py-2 text-sm font-bold text-red-200 hover:bg-red-500 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-8 py-10">
        <p className="text-sm font-black uppercase tracking-[0.45em] text-cyan-300">
          June - December {year}
        </p>

        <h2 className="mt-4 text-6xl font-black leading-tight">
          Calendar
          <span className="block bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-yellow-300 bg-clip-text text-transparent">
            Planner.
          </span>
        </h2>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-cyan-300/30 bg-cyan-400/10 p-6 shadow-xl shadow-cyan-500/10">
            <p className="text-cyan-200">Total Tasks</p>
            <h3 className="mt-2 text-5xl font-black">{totalTasks}</h3>
          </div>

          <div className="rounded-3xl border border-yellow-300/30 bg-yellow-400/10 p-6 shadow-xl shadow-yellow-500/10">
            <p className="text-yellow-200">In Progress</p>
            <h3 className="mt-2 text-5xl font-black">{inProgressTasks}</h3>
          </div>

          <div className="rounded-3xl border border-emerald-300/30 bg-emerald-400/10 p-6 shadow-xl shadow-emerald-500/10">
            <p className="text-emerald-200">Completed</p>
            <h3 className="mt-2 text-5xl font-black">{completedTasks}</h3>
          </div>
 
          <div className="rounded-3xl border border-violet-300/30 bg-violet-400/10 p-6 shadow-xl shadow-violet-500/10">
            <p className="text-violet-200">Online Users</p>
            <h3 className="mt-2 text-5xl font-black">1</h3>
            <p className="mt-4 text-sm text-slate-300">
              {username} is active now
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[420px_1fr]">
          <form
            onSubmit={addTask}
            className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur-xl"
          >
            <h3 className="text-2xl font-black">Add New Task</h3>

            <div className="mt-6 space-y-4">
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-900 p-4 outline-none placeholder:text-slate-500 focus:border-cyan-300"
                placeholder={`Task ${tasks.length + 1}`}
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
              />

              <div className="grid grid-cols-2 gap-4">
                <select
                  className="rounded-2xl border border-white/10 bg-slate-900 p-4 outline-none focus:border-cyan-300"
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(Number(e.target.value));
                    setSelectedDay(1);
                  }}
                >
                  {months.map((month) => (
                    <option key={month} value={month}>
                      {monthNames[month]}
                    </option>
                  ))}
                </select>

                <select
                  className="rounded-2xl border border-white/10 bg-slate-900 p-4 outline-none focus:border-cyan-300"
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(Number(e.target.value))}
                >
                  {Array.from({ length: daysInSelectedMonth }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {formatShortDate(selectedMonth, i + 1)}
                    </option>
                  ))}
                </select>
              </div>

              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-900 p-4 outline-none focus:border-fuchsia-300"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              >
                {durationOptions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>

              {duration === "Custom" && (
                <div className="grid grid-cols-2 gap-4">
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-900 p-4 outline-none placeholder:text-slate-500 focus:border-yellow-300"
                    placeholder="Custom amount, example: 45"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value.replace(/\D/g, ""))}
                  />

                  <select
                    className="rounded-2xl border border-white/10 bg-slate-900 p-4 outline-none focus:border-yellow-300"
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                  >
                    <option value="min">min</option>
                    <option value="hour">hour</option>
                  </select>
                </div>
              )}

              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-900 p-4 outline-none focus:border-emerald-300"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option>Planned</option>
                <option>In Progress</option>
                <option>Done</option>
              </select>

              <textarea
                className="h-28 w-full rounded-2xl border border-white/10 bg-slate-900 p-4 outline-none placeholder:text-slate-500 focus:border-cyan-300"
                placeholder="Notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <button className="w-full rounded-2xl bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-yellow-300 p-4 font-black text-black shadow-lg shadow-fuchsia-500/20 transition hover:scale-[1.02]">
                Add Task
              </button>
            </div>
          </form>

          <div className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
            <div className="mb-6 flex flex-wrap gap-3">
              {months.map((month) => (
                <button
                  key={month}
                  onClick={() => {
                    setSelectedMonth(month);
                    setSelectedDay(1);
                  }}
                  className={`rounded-full px-5 py-3 font-bold transition ${
                    selectedMonth === month
                      ? "bg-cyan-300 text-black"
                      : "bg-slate-900 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {monthNames[month]}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[900px] border-collapse text-sm">
                <thead>
                  <tr className="bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-yellow-400 text-black">
                    <th className="border border-black/10 p-3 text-left">
                      Date
                    </th>
                    <th className="border border-black/10 p-3 text-left">
                      Day
                    </th>
                    <th className="border border-black/10 p-3 text-left">
                      Task 1
                    </th>
                    <th className="border border-black/10 p-3 text-left">
                      Task 2
                    </th>
                    <th className="border border-black/10 p-3 text-left">
                      Task 3
                    </th>
                    <th className="border border-black/10 p-3 text-left">
                      Task 4+
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {Array.from({ length: daysInSelectedMonth }, (_, i) => {
                    const day = i + 1;
                    const date = formatDate(selectedMonth, day);
                    const dayTasks = tasksByDate[date] || [];
                    const weekday = weekDays[new Date(date).getDay()];

                    return (
                      <tr
                        key={date}
                        className="odd:bg-slate-900/80 even:bg-slate-800/60"
                      >
                        <td className="border border-white/10 p-3 font-bold text-cyan-200">
                          {formatShortDate(selectedMonth, day)}
                        </td>

                        <td className="border border-white/10 p-3 text-slate-300">
                          {weekday}
                        </td>

                        {[0, 1, 2, 3].map((slot) => {
                          const task = dayTasks[slot];

                          return (
                            <td
                              key={slot}
                              className="min-w-[180px] border border-white/10 p-3 align-top"
                            >
                              {task ? (
                                <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                                  <div className="flex items-start justify-between gap-2">
                                    <h4 className="font-black text-white">
                                      {task.title}
                                    </h4>

                                    <button
                                      onClick={() => deleteTask(task.id)}
                                      className="text-red-300 hover:text-red-500"
                                    >
                                      ✕
                                    </button>
                                  </div>

                                  <p className="mt-2 text-xs text-cyan-200">
                                    ⏱ {task.duration}
                                  </p>

                                  <span
                                    className={`mt-2 inline-block rounded-full border px-3 py-1 text-xs font-bold ${
                                      statusStyles[task.status]
                                    }`}
                                  >
                                    {task.status}
                                  </span>

                                  {task.notes && (
                                    <p className="mt-2 text-xs leading-5 text-slate-400">
                                      {task.notes}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <span className="text-slate-600">Empty</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
