
/* ==========================================
   2027 BLOOM — HABIT GARDEN ENGINE
========================================== */

const STORAGE_KEY = "bloomHabitGardenComplete";

const today = () => new Date().toISOString().slice(0, 10);

const dateKey = (date = new Date()) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const defaultData = {
    monthlyHabits: [
        { id: "mh1", name: "Drink enough water", dates: [] },
        { id: "mh2", name: "Read every day", dates: [] },
        { id: "mh3", name: "Exercise", dates: [] },
        { id: "mh4", name: "Pray and reflect", dates: [] },
        { id: "mh5", name: "Study / Learn", dates: [] },
        { id: "mh6", name: "Practice self-care", dates: [] }
    ],

    routines: {
        morning: [
            { id: "r1", time: "6:00 AM", name: "Wake up & drink water", done: false },
            { id: "r2", time: "6:15 AM", name: "Prayer and devotion", done: false },
            { id: "r3", time: "6:30 AM", name: "Exercise / Stretch", done: false },
            { id: "r4", time: "7:10 AM", name: "Get ready for the day", done: false },
            { id: "r5", time: "7:30 AM", name: "Plan my day", done: false }
        ],

        afternoon: [
            { id: "r6", time: "12:00 PM", name: "Eat a healthy lunch", done: false },
            { id: "r7", time: "1:00 PM", name: "Study / Work", done: false },
            { id: "r8", time: "3:00 PM", name: "Take a short break", done: false }
        ],

        evening: [
            { id: "r9", time: "6:00 PM", name: "Review daily progress", done: false },
            { id: "r10", time: "8:00 PM", name: "Journal and reflect", done: false },
            { id: "r11", time: "9:00 PM", name: "Wind down", done: false }
        ]
    },

    miniHabits: [
        { id: "m1", name: "Eat healthy", dates: [] },
        { id: "m2", name: "No unnecessary sweets", dates: [] },
        { id: "m3", name: "Hydrate", dates: [] },
        { id: "m4", name: "Read something", dates: [] }
    ],

    moodHistory: {},
    weatherHistory: {},
    analytics: {},
    challenge: {
        start: today(),
        completed: []
    },

    cleanup: {},
    hydration: {},
    monthlyGoals: [
        { id: "g1", name: "Complete an important project", done: false },
        { id: "g2", name: "Improve my daily routine", done: false },
        { id: "g3", name: "Save towards a goal", done: false },
        { id: "g4", name: "Make time for myself", done: false }
    ],

    playlist: ""
};

let data = loadData();
let displayedMonth = new Date();

/* ==========================================
   LOAD AND SAVE
========================================== */

function loadData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (!saved || typeof saved !== "object") {
            return structuredClone(defaultData);
        }

        return {
            ...structuredClone(defaultData),
            ...saved,
            monthlyHabits: Array.isArray(saved.monthlyHabits)
                ? saved.monthlyHabits
                : structuredClone(defaultData.monthlyHabits),

            routines: {
                ...structuredClone(defaultData.routines),
                ...(saved.routines || {})
            },

            miniHabits: Array.isArray(saved.miniHabits)
                ? saved.miniHabits
                : structuredClone(defaultData.miniHabits),

            moodHistory: saved.moodHistory || {},
            weatherHistory: saved.weatherHistory || {},
            analytics: saved.analytics || {},

            challenge: {
                ...structuredClone(defaultData.challenge),
                ...(saved.challenge || {})
            },

            cleanup: saved.cleanup || {},
            hydration: saved.hydration || {},

            monthlyGoals: Array.isArray(saved.monthlyGoals)
                ? saved.monthlyGoals
                : structuredClone(defaultData.monthlyGoals),

            playlist: typeof saved.playlist === "string"
                ? saved.playlist
                : ""
        };

    } catch (error) {
        console.error("Habit Garden data could not be loaded:", error);
        return structuredClone(defaultData);
    }
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error("Habit Garden could not save:", error);
        alert("Your browser could not save your changes. Check available storage.");
    }
}

function createId() {
    return crypto.randomUUID
        ? crypto.randomUUID()
        : `habit-${Date.now()}-${Math.random()}`;
}

/* ==========================================
   DAILY RESET HELPERS
========================================== */

function getTodayData(collection) {
    return collection[today()] || {};
}

function getDailyRoutineProgress() {
    const routines = Object.values(data.routines).flat();

    if (!routines.length) return 0;

    const completed = routines.filter(item => item.done).length;

    return Math.round((completed / routines.length) * 100);
}

/* ==========================================
   HEADER
========================================== */

function renderHeader() {
    document.getElementById("current-date").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });
}

/* ==========================================
   MONTHLY HABIT TRACKER
========================================== */

function renderMonthlyTracker() {
    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();

    const numberOfDays = new Date(year, month + 1, 0).getDate();

    document.getElementById("month-label").textContent =
        displayedMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    const header = document.getElementById("monthly-header-row");

    header.innerHTML = '<th class="habit-name-column">MY HABITS</th>';

    for (let day = 1; day <= numberOfDays; day++) {
        const th = document.createElement("th");
        th.textContent = day;
        header.appendChild(th);
    }

    const body = document.getElementById("monthly-habit-body");

    body.innerHTML = "";

    data.monthlyHabits.forEach(habit => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");

        const nameWrapper = document.createElement("div");
        nameWrapper.className = "monthly-habit-name";

        const nameText = document.createElement("span");
        nameText.textContent = habit.name;

        const editButton = document.createElement("button");
        editButton.textContent = "✎";
        editButton.title = "Rename habit";

        editButton.addEventListener("click", () => {
            const newName = prompt("Rename this habit:", habit.name);

            if (newName && newName.trim()) {
                habit.name = newName.trim();
                saveData();
                renderMonthlyTracker();
            }
        });

        nameWrapper.append(nameText, editButton);
        nameCell.appendChild(nameWrapper);
        row.appendChild(nameCell);

        for (let day = 1; day <= numberOfDays; day++) {
            const cell = document.createElement("td");

            const button = document.createElement("button");
            button.className = "monthly-check";

            const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

            const completed = habit.dates.includes(key);

            if (completed) {
                button.classList.add("done");
                button.textContent = "✓";
            } else {
                button.textContent = "·";
            }

            const cellDate = new Date(year, month, day);
            const futureDate = cellDate > new Date(
                new Date().getFullYear(),
                new Date().getMonth(),
                new Date().getDate()
            );

            button.disabled = futureDate;
            button.title = `${habit.name} — ${key}`;

            button.addEventListener("click", () => {
                if (habit.dates.includes(key)) {
                    habit.dates = habit.dates.filter(date => date !== key);
                } else {
                    habit.dates.push(key);
                }

                saveData();
                renderMonthlyTracker();
                updateOverview();
            });

            cell.appendChild(button);
            row.appendChild(cell);
        }

        body.appendChild(row);
    });

    updateOverview();
}

document.getElementById("previous-month").addEventListener("click", () => {
    displayedMonth.setMonth(displayedMonth.getMonth() - 1);
    renderMonthlyTracker();
});

document.getElementById("next-month").addEventListener("click", () => {
    const currentMonth = new Date();

    if (
        displayedMonth.getFullYear() < currentMonth.getFullYear() ||
        (
            displayedMonth.getFullYear() === currentMonth.getFullYear() &&
            displayedMonth.getMonth() < currentMonth.getMonth()
        )
    ) {
        displayedMonth.setMonth(displayedMonth.getMonth() + 1);
        renderMonthlyTracker();
    }
});

document.getElementById("add-monthly-habit").addEventListener("click", () => {
    if (data.monthlyHabits.length >= 12) {
        alert("You can track up to 12 monthly habits.");
        return;
    }

    const name = prompt("What habit would you like to track?");

    if (!name || !name.trim()) return;

    data.monthlyHabits.push({
        id: createId(),
        name: name.trim(),
        dates: []
    });

    saveData();
    renderMonthlyTracker();
});

/* ==========================================
   OVERVIEW
========================================== */

function updateOverview() {
    const currentMonth = displayedMonth.getMonth();
    const currentYear = displayedMonth.getFullYear();

    const todayKey = dateKey();

    const monthlyHabits = data.monthlyHabits.length;

    const completedToday = data.monthlyHabits.filter(habit =>
        habit.dates.includes(todayKey)
    ).length;

    const percent = monthlyHabits
        ? Math.round((completedToday / monthlyHabits) * 100)
        : 0;

    const bestStreak = Math.max(
        0,
        ...data.monthlyHabits.map(getBestStreak)
    );

    document.getElementById("total-monthly-habits").textContent =
        monthlyHabits;

    document.getElementById("completed-today").textContent =
        completedToday;

    document.getElementById("best-streak").textContent =
        bestStreak;

    document.getElementById("daily-percent").textContent =
        `${percent}%`;

    document.getElementById("daily-ring").style.background =
        `conic-gradient(#D5B7D7 ${percent}%, rgba(255,255,255,0.1) ${percent}%)`;
}

function getBestStreak(habit) {
    const dates = [...new Set(habit.dates)].sort();

    let best = 0;
    let streak = 0;
    let previous = null;

    dates.forEach(key => {
        const current = new Date(key + "T00:00:00");

        if (previous) {
            const difference = Math.round(
                (current - previous) / 86400000
            );

            streak = difference === 1 ? streak + 1 : 1;
        } else {
            streak = 1;
        }

        best = Math.max(best, streak);
        previous = current;
    });

    return best;
}

/* ==========================================
   DAILY ROUTINES
========================================== */

const routineContainers = {
    morning: "morning-routine",
    afternoon: "afternoon-routine",
    evening: "evening-routine"
};

function renderRoutines() {
    Object.entries(routineContainers).forEach(([period, containerId]) => {
        const container = document.getElementById(containerId);

        container.innerHTML = "";

        data.routines[period].forEach(item => {
            const row = document.createElement("div");
            row.className = "routine-item";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = item.done;

            const text = document.createElement("span");
            text.textContent = item.name;

            if (item.done) {
                text.classList.add("done-text");
            }

            const time = document.createElement("time");
            time.textContent = item.time || "";

            const remove = document.createElement("button");
            remove.className = "routine-delete";
            remove.textContent = "×";
            remove.title = "Delete activity";

            checkbox.addEventListener("change", () => {
                item.done = checkbox.checked;
                saveData();
                renderRoutines();
                updateAnalytics();
            });

            remove.addEventListener("click", () => {
                data.routines[period] = data.routines[period].filter(
                    routine => routine.id !== item.id
                );

                saveData();
                renderRoutines();
                updateAnalytics();
            });

            row.append(checkbox, text, time, remove);

            container.appendChild(row);
        });
    });
}

document.querySelectorAll(".add-routine-button").forEach(button => {
    button.addEventListener("click", () => {
        const period = button.dataset.period;

        const name = prompt("Enter your activity:");

        if (!name || !name.trim()) return;

        const time = prompt("Enter the time (e.g. 8:30 AM):") || "";

        data.routines[period].push({
            id: createId(),
            time,
            name: name.trim(),
            done: false
        });

        saveData();
        renderRoutines();
        updateAnalytics();
    });
});

/* ==========================================
   MOOD AND WEATHER
========================================== */

function renderMood() {
    const todayMood = data.moodHistory[today()] || "";
    const todayWeather = data.weatherHistory[today()] || "";

    document.querySelectorAll("[data-mood]").forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.mood === todayMood
        );
    });

    document.querySelectorAll("[data-weather]").forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.weather === todayWeather
        );
    });

    document.getElementById("mood-message").textContent =
        todayMood
            ? `Today's mood: ${todayMood}. Thank yourself for checking in. ♡`
            : "Your feelings deserve space here. ♡";

    document.getElementById("evening-mood-text").textContent =
        todayMood || "How was your day?";
}

document.querySelectorAll("[data-mood]").forEach(button => {
    button.addEventListener("click", () => {
        data.moodHistory[today()] = button.dataset.mood;

        saveData();
        renderMood();
    });
});

document.querySelectorAll("[data-weather]").forEach(button => {
    button.addEventListener("click", () => {
        data.weatherHistory[today()] = button.dataset.weather;

        saveData();
        renderMood();
    });
});

/* ==========================================
   MINI HABIT MATRIX
========================================== */

function renderMiniHabits() {
    const container = document.getElementById("mini-habit-list");

    container.innerHTML = "";

    const todayKey = today();

    data.miniHabits.forEach(habit => {
        const completed = habit.dates.includes(todayKey);

        const row = document.createElement("div");
        row.className = "mini-habit-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = completed;

        const text = document.createElement("span");
        text.textContent = habit.name;

        if (completed) text.classList.add("done-text");

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.title = "Delete mini habit";

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                habit.dates.push(todayKey);
            } else {
                habit.dates = habit.dates.filter(date => date !== todayKey);
            }

            saveData();
            renderMiniHabits();
        });

        remove.addEventListener("click", () => {
            data.miniHabits = data.miniHabits.filter(
                item => item.id !== habit.id
            );

            saveData();
            renderMiniHabits();
        });

        row.append(checkbox, text, remove);
        container.appendChild(row);
    });
}

document.getElementById("add-mini-habit").addEventListener("click", () => {
    const name = prompt("Add a tiny daily habit:");

    if (!name || !name.trim()) return;

    data.miniHabits.push({
        id: createId(),
        name: name.trim(),
        dates: []
    });

    saveData();
    renderMiniHabits();
});

/* ==========================================
   GROWTH ANALYTICS
========================================== */

const analyticsInputs = {
    sleep: {
        input: "sleep-input",
        output: "sleep-value",
        format: value => `${value} hrs`
    },

    diet: {
        input: "diet-input",
        output: "diet-value",
        format: value => `${value}/5`
    },

    activity: {
        input: "activity-input",
        output: "activity-value",
        format: value => `${value} min`
    }
};

function renderAnalytics() {
    const saved = data.analytics[today()] || {};

    Object.entries(analyticsInputs).forEach(([key, settings]) => {
        const value = saved[key] ?? 0;

        const input = document.getElementById(settings.input);
        const output = document.getElementById(settings.output);

        input.value = value;
        output.textContent = settings.format(value);
    });

    updateAnalytics();
}

Object.entries(analyticsInputs).forEach(([key, settings]) => {
    document.getElementById(settings.input).addEventListener("input", event => {
        if (!data.analytics[today()]) {
            data.analytics[today()] = {};
        }

        data.analytics[today()][key] = Number(event.target.value);

        document.getElementById(settings.output).textContent =
            settings.format(event.target.value);

        saveData();
    });
});

function updateAnalytics() {
    const productivity = getDailyRoutineProgress();

    document.getElementById("productivity-value").textContent =
        `${productivity}%`;

    document.getElementById("productivity-bar").style.width =
        `${productivity}%`;
}

/* ==========================================
   21-DAY DISCIPLINE CHALLENGE
========================================== */

const challengeTasks = [
    "Wake up before 6 AM",
    "Exercise for 30 minutes",
    "Drink 2L of water",
    "Journal one page",
    "Avoid junk food",
    "Read for 20 minutes",
    "Pray or meditate",
    "Plan tomorrow",
    "Declutter your space",
    "Learn something new",
    "Limit unnecessary scrolling",
    "Complete your top priority",
    "Practice gratitude",
    "Take a mindful break",
    "Do something creative",
    "Review your finances",
    "Organize your workspace",
    "Spend time with loved ones",
    "Practice self-care",
    "Reflect on your growth",
    "Celebrate your consistency"
];

function renderChallenge() {
    const container = document.getElementById("challenge-grid");

    container.innerHTML = "";

    challengeTasks.forEach((task, index) => {
        const day = index + 1;

        const row = document.createElement("div");
        row.className = "challenge-day";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = `challenge-${day}`;
        checkbox.checked = data.challenge.completed.includes(day);

        if (checkbox.checked) {
            row.classList.add("completed");
        }

        const label = document.createElement("label");
        label.htmlFor = checkbox.id;

        const dayNumber = document.createElement("small");
        dayNumber.textContent = `DAY ${day}`;

        const taskName = document.createElement("span");
        taskName.textContent = task;

        label.append(dayNumber, taskName);

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                if (!data.challenge.completed.includes(day)) {
                    data.challenge.completed.push(day);
                }
            } else {
                data.challenge.completed =
                    data.challenge.completed.filter(item => item !== day);
            }

            saveData();
            renderChallenge();
        });

        row.append(checkbox, label);
        container.appendChild(row);
    });

    const completed = data.challenge.completed.length;

    document.getElementById("challenge-count").textContent =
        `${completed}/21`;

    document.getElementById("challenge-progress-bar").style.width =
        `${(completed / 21) * 100}%`;

    document.getElementById("challenge-start").value =
        data.challenge.start;
}

document.getElementById("challenge-start").addEventListener("change", event => {
    data.challenge.start = event.target.value;
    saveData();
});

document.getElementById("reset-challenge").addEventListener("click", () => {
    const confirmed = confirm(
        "Are you sure you want to restart your 21-day challenge?"
    );

    if (!confirmed) return;

    data.challenge.completed = [];
    data.challenge.start = today();

    saveData();
    renderChallenge();
});

/* ==========================================
   PARTNER CLEAN-UP PLAN
========================================== */

const cleanupTasks = [
    "Make the bed",
    "Wash the dishes",
    "Wipe kitchen surfaces",
    "Put away clothes",
    "Sweep the floor",
    "Take out rubbish",
    "Tidy living space",
    "Prepare tomorrow's things",
    "Organize personal items",
    "Reset the room"
];

function renderCleanup() {
    const container = document.getElementById("cleanup-list");

    container.innerHTML = "";

    const saved = getTodayData(data.cleanup);

    cleanupTasks.forEach((task, index) => {
        const row = document.createElement("label");
        row.className = "cleanup-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(saved[index]);

        if (checkbox.checked) row.classList.add("done");

        const text = document.createElement("span");
        text.textContent = task;

        checkbox.addEventListener("change", () => {
            if (!data.cleanup[today()]) {
                data.cleanup[today()] = {};
            }

            data.cleanup[today()][index] = checkbox.checked;

            saveData();
            renderCleanup();
        });

        row.append(checkbox, text);
        container.appendChild(row);
    });

    const completed = Object.values(saved).filter(Boolean).length;

    document.getElementById("cleanup-count").textContent =
        `${completed}/10`;

    document.getElementById("cleanup-ring").style.background =
        `conic-gradient(#D5B7D7 ${(completed / 10) * 100}%, rgba(255,255,255,0.1) ${(completed / 10) * 100}%)`;
}

/* ==========================================
   HYDRATION
========================================== */

function renderHydration() {
    const container = document.getElementById("water-glasses");

    container.innerHTML = "";

    const count = Math.min(
        8,
        Math.max(0, Number(data.hydration[today()] || 0))
    );

    for (let i = 1; i <= 8; i++) {
        const button = document.createElement("button");

        button.className = `water-glass ${i <= count ? "filled" : ""}`;
        button.textContent = i <= count ? "💧" : "♧";
        button.title = `Glass ${i}`;

        button.addEventListener("click", () => {
            data.hydration[today()] = i === count ? i - 1 : i;

            saveData();
            renderHydration();
        });

        container.appendChild(button);
    }

    document.getElementById("water-message").textContent =
        count === 8
            ? "Wonderful! You've reached your hydration goal. 💧"
            : `${count} of 8 glasses completed. Keep taking care of yourself.`;
}

/* ==========================================
   PLAYLIST
========================================== */

const playlistInput = document.getElementById("playlist-name");

playlistInput.value = data.playlist;

playlistInput.addEventListener("input", () => {
    data.playlist = playlistInput.value;
    saveData();
});

/* ==========================================
   MONTHLY GOALS
========================================== */

function renderMonthlyGoals() {
    const container = document.getElementById("monthly-goals-list");

    container.innerHTML = "";

    data.monthlyGoals.forEach(goal => {
        const row = document.createElement("div");
        row.className = "monthly-goal-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = goal.done;

        const text = document.createElement("span");
        text.textContent = goal.name;

        if (goal.done) text.classList.add("done-text");

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.title = "Delete goal";

        checkbox.addEventListener("change", () => {
            goal.done = checkbox.checked;

            saveData();
            renderMonthlyGoals();
        });

        remove.addEventListener("click", () => {
            data.monthlyGoals = data.monthlyGoals.filter(
                item => item.id !== goal.id
            );

            saveData();
            renderMonthlyGoals();
        });

        row.append(checkbox, text, remove);
        container.appendChild(row);
    });
}

document.getElementById("add-monthly-goal").addEventListener("click", () => {
    const name = prompt("What is one goal for this month?");

    if (!name || !name.trim()) return;

    data.monthlyGoals.push({
        id: createId(),
        name: name.trim(),
        done: false
    });

    saveData();
    renderMonthlyGoals();
});

/* ==========================================
   INITIALIZE EVERYTHING
========================================== */

function initializeHabitGarden() {
    renderHeader();
    renderMonthlyTracker();
    renderRoutines();
    renderMood();
    renderMiniHabits();
    renderAnalytics();
    renderChallenge();
    renderCleanup();
    renderHydration();
    renderMonthlyGoals();
    updateOverview();
}

initializeHabitGarden();
