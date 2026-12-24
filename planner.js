
// ========================================
// 2027 BLOOM — PLANNER ENGINE
// ========================================

// TODAY'S DATE
const today = new Date();

const todayElement = document.getElementById("planner-today");

todayElement.textContent = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


// ========================================
// MONTHLY CALENDAR
// ========================================

const calendarDays = document.getElementById("calendar-days");
const calendarHeading = document.getElementById("calendar-month-year");

const previousMonthButton = document.getElementById("previous-month");
const nextMonthButton = document.getElementById("next-month");
const todayMonthButton = document.getElementById("today-month");

let displayedMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
);

let selectedDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
);

const EVENT_STORAGE = "bloomPlannerEvents";

let plannerEvents = JSON.parse(
    localStorage.getItem(EVENT_STORAGE)
) || [];


// RENDER CALENDAR
function renderCalendar() {

    calendarDays.innerHTML = "";

    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();

    calendarHeading.textContent =
        displayedMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const previousMonthDays = new Date(year, month, 0).getDate();

    // PREVIOUS MONTH
    for (let i = firstDay - 1; i >= 0; i--) {

        const day = previousMonthDays - i;

        createCalendarDay(day, "other-month", null);

    }

    // CURRENT MONTH
    for (let day = 1; day <= daysInMonth; day++) {

        const date = new Date(year, month, day);

        const dateKey = formatDate(date);

        let classes = [];

        if (date.toDateString() === today.toDateString()) {
            classes.push("today");
        }

        if (date.toDateString() === selectedDate.toDateString()) {
            classes.push("selected");
        }

        const hasEvent = plannerEvents.some(
            event => event.date === dateKey
        );

        createCalendarDay(
            day,
            classes.join(" "),
            date,
            hasEvent
        );

    }

    // NEXT MONTH
    const totalCells = firstDay + daysInMonth;
    const remainingCells = Math.ceil(totalCells / 7) * 7 - totalCells;

    for (let day = 1; day <= remainingCells; day++) {

        createCalendarDay(day, "other-month", null);

    }

    renderEvents();

}


// CREATE INDIVIDUAL CALENDAR DATE
function createCalendarDay(day, classes, date, hasEvent = false) {

    const cell = document.createElement("button");

    cell.className = "calendar-day " + classes;
    cell.textContent = day;
    cell.type = "button";

    if (hasEvent) {
        const dot = document.createElement("span");
        dot.className = "calendar-event-dot";
        cell.appendChild(dot);
    }

    if (date) {

        cell.addEventListener("click", () => {

            selectedDate = date;

            renderCalendar();

        });

    } else {

        cell.disabled = true;

    }

    calendarDays.appendChild(cell);

}


// DATE FORMAT
function formatDate(date) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// ========================================
// MONTH NAVIGATION
// ========================================

previousMonthButton.addEventListener("click", () => {

    displayedMonth.setMonth(displayedMonth.getMonth() - 1);

    renderCalendar();

});


nextMonthButton.addEventListener("click", () => {

    displayedMonth.setMonth(displayedMonth.getMonth() + 1);

    renderCalendar();

});


todayMonthButton.addEventListener("click", () => {

    displayedMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    selectedDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    renderCalendar();

});


// ========================================
// EVENTS
// ========================================

const addEventButton = document.getElementById("add-event-button");

const eventsList = document.getElementById("calendar-events-list");


addEventButton.addEventListener("click", () => {

    const eventTitle = prompt("♡ What would you like to remember?");

    if (!eventTitle || !eventTitle.trim()) return;

    const event = {
        id: Date.now(),
        title: eventTitle.trim(),
        date: formatDate(selectedDate)
    };

    plannerEvents.push(event);

    saveEvents();

    renderCalendar();

});


function saveEvents() {

    localStorage.setItem(
        EVENT_STORAGE,
        JSON.stringify(plannerEvents)
    );

}


function renderEvents() {

    eventsList.innerHTML = "";

    const selectedDateKey = formatDate(selectedDate);

    const selectedEvents = plannerEvents.filter(
        event => event.date === selectedDateKey
    );

    if (selectedEvents.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No plans for this day yet. Make room for something lovely. ♡";

        eventsList.appendChild(emptyMessage);

        return;

    }

    selectedEvents.forEach(event => {

        const eventCard = document.createElement("div");

        eventCard.className = "planner-event";

        const eventName = document.createElement("span");

        eventName.textContent = "✧ " + event.title;

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "×";
        deleteButton.title = "Delete event";

        deleteButton.addEventListener("click", () => {

            plannerEvents = plannerEvents.filter(
                item => item.id !== event.id
            );

            saveEvents();

            renderCalendar();

        });

        eventCard.append(eventName, deleteButton);

        eventsList.appendChild(eventCard);

    });

}


// ========================================
// MONTHLY INTENTION
// ========================================

const intentionInput = document.getElementById("monthly-intention");

const INTENTION_STORAGE = "bloomMonthlyIntention";

intentionInput.value = localStorage.getItem(INTENTION_STORAGE) || "";

intentionInput.addEventListener("input", () => {

    localStorage.setItem(
        INTENTION_STORAGE,
        intentionInput.value
    );

});


// ========================================
// PLANNER NAVIGATION TABS
// ========================================

const plannerTabs = document.querySelectorAll(".planner-tab");

const plannerViews = document.querySelectorAll(".planner-view");

plannerTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        const selectedView = tab.dataset.view;

        plannerTabs.forEach(item => {
            item.classList.remove("active");
        });

        plannerViews.forEach(view => {
            view.classList.remove("active");
        });

        tab.classList.add("active");

        document.getElementById(selectedView + "-view")
            .classList.add("active");

    });

});


// INITIALIZE
renderCalendar();

// ========================================
// 2027 BLOOM — DAILY PLANNER ENGINE
// ========================================

const DAILY_STORAGE = "bloomDailyPlanner";
let dailyDate = new Date();

function dailyDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getDailyData() {
    const allData = JSON.parse(
        localStorage.getItem(DAILY_STORAGE) || "{}"
    );

    return allData[dailyDateKey(dailyDate)] || {
        priorities: ["", "", ""],
        schedule: [],
        todos: [],
        appointments: [],
        notes: "",
        gratitude: "",
        affirmation: ""
    };
}

function saveDailyData(data) {
    const allData = JSON.parse(
        localStorage.getItem(DAILY_STORAGE) || "{}"
    );

    allData[dailyDateKey(dailyDate)] = data;

    localStorage.setItem(DAILY_STORAGE, JSON.stringify(allData));

    const status = document.getElementById("daily-save-status");
    status.textContent = "♡ Your plans have been saved.";

    clearTimeout(saveStatusTimer);
    saveStatusTimer = setTimeout(() => {
        status.textContent = "✧ Your daily plans save automatically.";
    }, 1800);
}

let saveStatusTimer;

function updateDailyField(field, value) {
    const data = getDailyData();
    data[field] = value;
    saveDailyData(data);
}

// DATE DISPLAY
function renderDailyDate() {
    document.getElementById("daily-day-name").textContent =
        dailyDate.toLocaleDateString("en-US", { weekday: "long" });

    document.getElementById("daily-full-date").textContent =
        dailyDate.toLocaleDateString("en-US", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

// DAILY NAVIGATION
document.getElementById("daily-previous").addEventListener("click", () => {
    dailyDate.setDate(dailyDate.getDate() - 1);
    loadDailyPlanner();
});

document.getElementById("daily-next").addEventListener("click", () => {
    dailyDate.setDate(dailyDate.getDate() + 1);
    loadDailyPlanner();
});

// PRIORITIES
const priorityFields = [
    "priority-one",
    "priority-two",
    "priority-three"
];

priorityFields.forEach((id, index) => {
    document.getElementById(id).addEventListener("input", event => {
        const data = getDailyData();
        data.priorities[index] = event.target.value;
        saveDailyData(data);
    });
});

// GENERIC LIST RENDERING
function renderDailyList(containerId, items, type) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";

    if (!items.length) {
        const empty = document.createElement("p");
        empty.className = "daily-empty";
        empty.textContent = "Nothing here yet. Add something lovely. ♡";
        container.appendChild(empty);
        return;
    }

    items.forEach(item => {
        const row = document.createElement("div");
        row.className = "daily-list-item";

        if (type === "todo") {
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = item.completed;

            checkbox.addEventListener("change", () => {
                const data = getDailyData();
                const task = data.todos.find(task => task.id === item.id);
                if (task) task.completed = checkbox.checked;
                saveDailyData(data);
                renderDailyList(containerId, data.todos, "todo");
            });

            const text = document.createElement("span");
            text.textContent = item.title;
            if (item.completed) text.classList.add("task-completed");

            row.append(checkbox, text);

        } else {
            const details = document.createElement("span");
            details.textContent = `${item.time}  ·  ${item.title}`;
            row.appendChild(details);
        }

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete";

        deleteButton.addEventListener("click", () => {
            const data = getDailyData();
            data[type] = data[type].filter(entry => entry.id !== item.id);
            saveDailyData(data);
            renderDailyPlannerLists();
        });

        row.appendChild(deleteButton);
        container.appendChild(row);
    });
}

// RENDER ALL LISTS
function renderDailyPlannerLists() {
    const data = getDailyData();

    data.schedule.sort((a, b) => a.time.localeCompare(b.time));
    data.appointments.sort((a, b) => a.time.localeCompare(b.time));

    renderDailyList("daily-schedule-list", data.schedule, "schedule");
    renderDailyList("daily-todo-list", data.todos, "todo");
    renderDailyList("daily-appointment-list", data.appointments, "appointments");

    const completed = data.todos.filter(task => task.completed).length;

    document.getElementById("todo-progress").textContent =
        `${completed} of ${data.todos.length} tasks completed ♡`;
}

// ADD SCHEDULE ITEM
document.getElementById("schedule-form").addEventListener("submit", event => {
    event.preventDefault();

    const time = document.getElementById("schedule-time").value;
    const title = document.getElementById("schedule-activity").value.trim();

    if (!time || !title) return;

    const data = getDailyData();
    data.schedule.push({ id: Date.now(), time, title });

    saveDailyData(data);
    event.target.reset();
    renderDailyPlannerLists();
});

// ADD TO-DO
document.getElementById("todo-form").addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("todo-input").value.trim();
    if (!title) return;

    const data = getDailyData();
    data.todos.push({
        id: Date.now(),
        title,
        completed: false
    });

    saveDailyData(data);
    event.target.reset();
    renderDailyPlannerLists();
});

// ADD APPOINTMENT
document.getElementById("appointment-form").addEventListener("submit", event => {
    event.preventDefault();

    const time = document.getElementById("appointment-time").value;
    const title = document.getElementById("appointment-title").value.trim();

    if (!time || !title) return;

    const data = getDailyData();
    data.appointments.push({ id: Date.now(), time, title });

    saveDailyData(data);
    event.target.reset();
    renderDailyPlannerLists();
});

// NOTES, GRATITUDE AND AFFIRMATION
[
    ["daily-notes", "notes"],
    ["daily-gratitude", "gratitude"],
    ["daily-affirmation", "affirmation"]
].forEach(([id, field]) => {
    document.getElementById(id).addEventListener("input", event => {
        updateDailyField(field, event.target.value);
    });
});

// LOAD THE SELECTED DAY
function loadDailyPlanner() {
    renderDailyDate();

    const data = getDailyData();

    priorityFields.forEach((id, index) => {
        document.getElementById(id).value = data.priorities[index] || "";
    });

    document.getElementById("daily-notes").value = data.notes;
    document.getElementById("daily-gratitude").value = data.gratitude;
    document.getElementById("daily-affirmation").value = data.affirmation;

    renderDailyPlannerLists();
}

loadDailyPlanner();



/* ========================================
   2027 BLOOM — WEEKLY PLANNER ENGINE
======================================== */

const WEEKLY_STORAGE = "bloomWeeklyPlanner";

let weeklyDate = new Date();

let weeklySaveTimer;

function getMonday(date) {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);

    const day = result.getDay();
    result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));

    return result;
}

function getWeekKey(date) {
    return formatDate(getMonday(date));
}

function getWeeklyData() {
    const allWeeks = JSON.parse(
        localStorage.getItem(WEEKLY_STORAGE) || "{}"
    );

    return allWeeks[getWeekKey(weeklyDate)] || {
        priorities: ["", "", ""],
        days: {},
        goals: [],
        habits: [],
        notes: "",
        wins: "",
        challenges: "",
        lessons: ""
    };
}

function saveWeeklyData(data) {
    const allWeeks = JSON.parse(
        localStorage.getItem(WEEKLY_STORAGE) || "{}"
    );

    allWeeks[getWeekKey(weeklyDate)] = data;

    localStorage.setItem(
        WEEKLY_STORAGE,
        JSON.stringify(allWeeks)
    );

    const status = document.getElementById("weekly-save-status");
    status.textContent = "♡ Your weekly plans have been saved.";

    clearTimeout(weeklySaveTimer);

    weeklySaveTimer = setTimeout(() => {
        status.textContent = "✧ Your weekly plans save automatically.";
    }, 1800);
}


// WEEK DATES
function getWeekDates() {
    const monday = getMonday(weeklyDate);

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);
        return date;
    });
}


// WEEK HEADER
function renderWeeklyHeader() {
    const dates = getWeekDates();

    const first = dates[0];
    const last = dates[6];

    const options = { day: "numeric", month: "short" };

    document.getElementById("weekly-date-range").textContent =
        `${first.toLocaleDateString("en-US", options)} – ${last.toLocaleDateString("en-US", {
            ...options,
            year: "numeric"
        })}`;
}


// WEEK NAVIGATION
document.getElementById("weekly-previous").addEventListener("click", () => {
    weeklyDate.setDate(weeklyDate.getDate() - 7);
    loadWeeklyPlanner();
});

document.getElementById("weekly-next").addEventListener("click", () => {
    weeklyDate.setDate(weeklyDate.getDate() + 7);
    loadWeeklyPlanner();
});


// WEEKLY PRIORITIES
["weekly-priority-one", "weekly-priority-two", "weekly-priority-three"]
.forEach((id, index) => {
    document.getElementById(id).addEventListener("input", event => {
        const data = getWeeklyData();
        data.priorities[index] = event.target.value;
        saveWeeklyData(data);
    });
});


// DAILY TASKS WITHIN THE WEEK
function renderWeeklyDays() {
    const container = document.getElementById("weekly-days-grid");
    container.innerHTML = "";

    const data = getWeeklyData();
    const todayKey = formatDate(new Date());

    getWeekDates().forEach(date => {
        const key = formatDate(date);

        if (!data.days[key]) {
            data.days[key] = [];
        }

        const card = document.createElement("article");
        card.className = "weekly-day-card";

        if (key === todayKey) {
            card.classList.add("weekly-today");
        }

        const heading = document.createElement("div");
        heading.className = "weekly-day-heading";

        const dayName = document.createElement("strong");
        dayName.textContent = date.toLocaleDateString("en-US", {
            weekday: "long"
        });

        const dayDate = document.createElement("span");
        dayDate.textContent = date.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short"
        });

        heading.append(dayName, dayDate);

        const form = document.createElement("form");
        form.className = "weekly-day-form";

        const input = document.createElement("input");
        input.placeholder = "Add a task...";
        input.required = true;

        const addButton = document.createElement("button");
        addButton.type = "submit";
        addButton.textContent = "+";

        form.append(input, addButton);

        const taskList = document.createElement("div");
        taskList.className = "weekly-day-tasks";

        data.days[key].forEach(task => {
            const row = document.createElement("div");
            row.className = "weekly-day-task";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            const taskName = document.createElement("span");
            taskName.textContent = task.title;

            if (task.completed) {
                taskName.classList.add("task-completed");
            }

            const edit = document.createElement("button");
            edit.type = "button";
            edit.textContent = "✎";
            edit.title = "Edit task";

            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "×";
            remove.title = "Delete task";

            checkbox.addEventListener("change", () => {
                task.completed = checkbox.checked;
                saveWeeklyData(data);
                renderWeeklyDays();
                updateWeeklyProgress();
            });

            edit.addEventListener("click", () => {
                const newTitle = prompt("Edit your task:", task.title);

                if (newTitle === null || !newTitle.trim()) return;

                task.title = newTitle.trim();
                saveWeeklyData(data);
                renderWeeklyDays();
            });

            remove.addEventListener("click", () => {
                if (!confirm("Delete this task?")) return;

                data.days[key] = data.days[key].filter(
                    item => item.id !== task.id
                );

                saveWeeklyData(data);
                renderWeeklyDays();
                updateWeeklyProgress();
            });

            row.append(checkbox, taskName, edit, remove);
            taskList.appendChild(row);
        });

        form.addEventListener("submit", event => {
            event.preventDefault();

            const title = input.value.trim();
            if (!title) return;

            data.days[key].push({
                id: Date.now(),
                title,
                completed: false
            });

            saveWeeklyData(data);
            renderWeeklyDays();
            updateWeeklyProgress();
        });

        card.append(heading, form, taskList);
        container.appendChild(card);
    });

    saveWeeklyData(data);
}


// WEEKLY GOALS
function renderWeeklyGoals() {
    const container = document.getElementById("weekly-goals-list");
    const data = getWeeklyData();

    container.innerHTML = "";

    if (!data.goals.length) {
        container.textContent = "Your weekly goals will bloom here. ♡";
        return;
    }

    data.goals.forEach(goal => {
        const row = document.createElement("div");
        row.className = "weekly-list-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = goal.completed;

        const title = document.createElement("span");
        title.textContent = goal.title;

        if (goal.completed) title.classList.add("task-completed");

        checkbox.addEventListener("change", () => {
            goal.completed = checkbox.checked;
            saveWeeklyData(data);
            renderWeeklyGoals();
            updateWeeklyProgress();
        });

        const edit = document.createElement("button");
        edit.textContent = "✎";
        edit.title = "Edit goal";

        edit.addEventListener("click", () => {
            const value = prompt("Edit your weekly goal:", goal.title);
            if (value === null || !value.trim()) return;

            goal.title = value.trim();
            saveWeeklyData(data);
            renderWeeklyGoals();
        });

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.title = "Delete goal";

        remove.addEventListener("click", () => {
            if (!confirm("Delete this goal?")) return;

            data.goals = data.goals.filter(item => item.id !== goal.id);
            saveWeeklyData(data);
            renderWeeklyGoals();
            updateWeeklyProgress();
        });

        row.append(checkbox, title, edit, remove);
        container.appendChild(row);
    });
}


// ADD WEEKLY GOAL
document.getElementById("weekly-goal-form").addEventListener("submit", event => {
    event.preventDefault();

    const input = document.getElementById("weekly-goal-input");
    const title = input.value.trim();

    if (!title) return;

    const data = getWeeklyData();

    data.goals.push({
        id: Date.now(),
        title,
        completed: false
    });

    saveWeeklyData(data);
    input.value = "";

    renderWeeklyGoals();
    updateWeeklyProgress();
});


// HABIT TRACKER
function renderWeeklyHabits() {
    const container = document.getElementById("weekly-habits-container");
    const data = getWeeklyData();

    container.innerHTML = "";

    if (!data.habits.length) {
        container.textContent = "Add your first habit to begin your habit garden. ♡";
        return;
    }

    const dates = getWeekDates();

    data.habits.forEach(habit => {
        const row = document.createElement("div");
        row.className = "weekly-habit-row";

        const title = document.createElement("strong");
        title.textContent = habit.title;

        const days = document.createElement("div");
        days.className = "weekly-habit-days";

        dates.forEach(date => {
            const key = formatDate(date);
            const label = document.createElement("label");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = Boolean(habit.completed[key]);

            const shortDay = document.createElement("span");
            shortDay.textContent = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            checkbox.addEventListener("change", () => {
                habit.completed[key] = checkbox.checked;
                saveWeeklyData(data);
                renderWeeklyHabits();
            });

            label.append(shortDay, checkbox);
            days.appendChild(label);
        });

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.title = "Delete habit";

        remove.addEventListener("click", () => {
            if (!confirm("Remove this habit?")) return;

            data.habits = data.habits.filter(item => item.id !== habit.id);
            saveWeeklyData(data);
            renderWeeklyHabits();
        });

        row.append(title, days, remove);
        container.appendChild(row);
    });
}


// ADD HABIT
document.getElementById("weekly-habit-form").addEventListener("submit", event => {
    event.preventDefault();

    const input = document.getElementById("weekly-habit-input");
    const title = input.value.trim();

    if (!title) return;

    const data = getWeeklyData();

    data.habits.push({
        id: Date.now(),
        title,
        completed: {}
    });

    saveWeeklyData(data);
    input.value = "";

    renderWeeklyHabits();
});


// WEEKLY PROGRESS
function updateWeeklyProgress() {
    const data = getWeeklyData();

    const dayTasks = Object.values(data.days).flat();

    const allTasks = [...dayTasks, ...data.goals];

    const total = allTasks.length;

    const completed = allTasks.filter(item => item.completed).length;

    const percentage = total
        ? Math.round((completed / total) * 100)
        : 0;

    document.getElementById("weekly-progress-text").textContent =
        `${percentage}% completed`;

    document.getElementById("weekly-progress-fill").style.width =
        `${percentage}%`;

    document.getElementById("weekly-progress-detail").textContent =
        `${completed} of ${total} tasks and goals completed. Keep blooming! ♡`;
}


// WEEKLY TEXT FIELDS
[
    ["weekly-notes", "notes"],
    ["weekly-wins", "wins"],
    ["weekly-challenges", "challenges"],
    ["weekly-lessons", "lessons"]
].forEach(([id, field]) => {
    document.getElementById(id).addEventListener("input", event => {
        const data = getWeeklyData();
        data[field] = event.target.value;
        saveWeeklyData(data);
    });
});


// LOAD WEEK
function loadWeeklyPlanner() {
    const data = getWeeklyData();

    renderWeeklyHeader();

    [
        "weekly-priority-one",
        "weekly-priority-two",
        "weekly-priority-three"
    ].forEach((id, index) => {
        document.getElementById(id).value =
            data.priorities[index] || "";
    });

    document.getElementById("weekly-notes").value = data.notes;
    document.getElementById("weekly-wins").value = data.wins;
    document.getElementById("weekly-challenges").value = data.challenges;
    document.getElementById("weekly-lessons").value = data.lessons;

    renderWeeklyDays();
    renderWeeklyGoals();
    renderWeeklyHabits();
    updateWeeklyProgress();
}

loadWeeklyPlanner();


/* ==========================================
   2027 BLOOM — LIFE BALANCE OBSERVATORY
========================================== */

const BALANCE_STORAGE = "bloomLifeBalance";

const lifeWorlds = [
    {
        id: "faith",
        name: "Faith & Spirituality",
        icon: "☾",
        description: "Nurture your relationship with God.",
        color: "#C7B8F0"
    },
    {
        id: "education",
        name: "Education & Career",
        icon: "✧",
        description: "Grow your knowledge and future.",
        color: "#9FC8F0"
    },
    {
        id: "business",
        name: "Business & Money",
        icon: "♕",
        description: "Build financial freedom and abundance.",
        color: "#E5C5F0"
    },
    {
        id: "health",
        name: "Health & Self-Care",
        icon: "❀",
        description: "Care for your body and mind.",
        color: "#A8D9E8"
    },
    {
        id: "relationships",
        name: "Relationships",
        icon: "♡",
        description: "Build meaningful connections.",
        color: "#E9B9D5"
    },
    {
        id: "growth",
        name: "Personal Development",
        icon: "☆",
        description: "Become the person you dream of being.",
        color: "#B9C7F0"
    }
];


// LOAD SAVED DATA
function getBalanceData() {
    return JSON.parse(
        localStorage.getItem(BALANCE_STORAGE) || "{}"
    );
}


// SAVE DATA
function saveBalanceData(data) {
    localStorage.setItem(
        BALANCE_STORAGE,
        JSON.stringify(data)
    );

    const status = document.getElementById("balance-save-status");

    if (status) {
        status.textContent = "♡ Your life balance has been saved.";
    }
}


// CREATE DEFAULT LIFE WORLD DATA
function getWorldData(worldId) {
    const data = getBalanceData();

    if (!data.worlds) data.worlds = {};

    if (!data.worlds[worldId]) {
        data.worlds[worldId] = {
            score: 5,
            intention: "",
            action: ""
        };

        saveBalanceData(data);
    }

    return data.worlds[worldId];
}


// RENDER THE SIX LIFE WORLDS
function renderLifeWorlds() {
    const container = document.getElementById("life-worlds-grid");

    if (!container) return;

    container.innerHTML = "";

    lifeWorlds.forEach(world => {
        const worldData = getWorldData(world.id);

        const card = document.createElement("article");
        card.className = "life-world-card";
        card.style.setProperty("--world-color", world.color);

        const heading = document.createElement("div");
        heading.className = "life-world-heading";

        const icon = document.createElement("span");
        icon.className = "life-world-icon";
        icon.textContent = world.icon;

        const titleArea = document.createElement("div");

        const title = document.createElement("h4");
        title.textContent = world.name;

        const description = document.createElement("p");
        description.textContent = world.description;

        titleArea.append(title, description);
        heading.append(icon, titleArea);

        // SCORE
        const scoreArea = document.createElement("div");
        scoreArea.className = "life-world-score-area";

        const scoreLabel = document.createElement("label");
        scoreLabel.textContent = "How balanced does this area feel?";

        const scoreDisplay = document.createElement("strong");
        scoreDisplay.textContent = `${worldData.score}/10`;

        const scoreSlider = document.createElement("input");
        scoreSlider.type = "range";
        scoreSlider.min = 1;
        scoreSlider.max = 10;
        scoreSlider.value = worldData.score;
        scoreSlider.className = "life-world-slider";
        scoreSlider.setAttribute("aria-label", `${world.name} score`);

        scoreSlider.addEventListener("input", () => {
            scoreDisplay.textContent = `${scoreSlider.value}/10`;

            const data = getBalanceData();

            data.worlds[world.id] = {
                ...getWorldData(world.id),
                score: Number(scoreSlider.value)
            };

            saveBalanceData(data);
            updateBalanceOverview();
            drawBalanceWheel();
        });

        scoreArea.append(scoreLabel, scoreDisplay, scoreSlider);

        // PERSONAL INTENTION
        const intentionLabel = document.createElement("label");
        intentionLabel.textContent = "My intention for this area";

        const intention = document.createElement("textarea");
        intention.placeholder = "What do I want to nurture here?";
        intention.value = worldData.intention;
        intention.className = "life-world-textarea";

        intention.addEventListener("input", () => {
            const data = getBalanceData();

            data.worlds[world.id] = {
                ...getWorldData(world.id),
                intention: intention.value
            };

            saveBalanceData(data);
        });

        // ACTION STEP
        const actionLabel = document.createElement("label");
        actionLabel.textContent = "One little action I can take";

        const action = document.createElement("input");
        action.type = "text";
        action.placeholder = "My next step...";
        action.value = worldData.action;
        action.className = "life-world-action";

        action.addEventListener("input", () => {
            const data = getBalanceData();

            data.worlds[world.id] = {
                ...getWorldData(world.id),
                action: action.value
            };

            saveBalanceData(data);
        });

        card.append(
            heading,
            scoreArea,
            intentionLabel,
            intention,
            actionLabel,
            action
        );

        container.appendChild(card);
    });
}


// UPDATE OVERALL BALANCE
function updateBalanceOverview() {
    const data = getBalanceData();

    const scores = lifeWorlds.map(world => {
        return data.worlds?.[world.id]?.score ?? 5;
    });

    const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;

    const percentage = Math.round((average / 10) * 100);

    document.getElementById("overall-balance-score").textContent =
        `${average.toFixed(1)} / 10`;

    document.getElementById("balance-percentage").textContent =
        `${percentage}%`;

    let insight;

    if (average >= 8) {
        insight = "Beautiful work! You're nurturing your life with intention. ✨";
    } else if (average >= 6) {
        insight = "You're finding your rhythm. Keep growing, one step at a time. ♡";
    } else if (average >= 4) {
        insight = "Some areas may need extra care. Give yourself grace. ☾";
    } else {
        insight = "This is your invitation to pause and nurture yourself. ❀";
    }

    document.getElementById("balance-insight").textContent = insight;
}


// DRAW THE LIFE BALANCE WHEEL
function drawBalanceWheel() {
    const canvas = document.getElementById("life-balance-wheel");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = 145;

    const data = getBalanceData();

    const labels = lifeWorlds.map(world => ({
        name: world.name,
        icon: world.icon,
        score: data.worlds?.[world.id]?.score ?? 5
    }));

    const angleStep = (Math.PI * 2) / labels.length;
    const startAngle = -Math.PI / 2;

    // GRID
    for (let level = 2; level <= 10; level += 2) {
        const gridRadius = radius * (level / 10);

        ctx.beginPath();

        labels.forEach((_, index) => {
            const angle = startAngle + index * angleStep;

            const x = centerX + Math.cos(angle) * gridRadius;
            const y = centerY + Math.sin(angle) * gridRadius;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.closePath();
        ctx.strokeStyle = "rgba(169,197,232,0.28)";
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    // AXES AND LABELS
    labels.forEach((item, index) => {
        const angle = startAngle + index * angleStep;

        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = "rgba(169,197,232,0.35)";
        ctx.stroke();

        const labelX = centerX + Math.cos(angle) * (radius + 37);
        const labelY = centerY + Math.sin(angle) * (radius + 37);

        ctx.fillStyle = "#DCE8FA";
        ctx.font = "13px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.icon, labelX, labelY);
    });

    // SCORES
    ctx.beginPath();

    labels.forEach((item, index) => {
        const angle = startAngle + index * angleStep;
        const scoreRadius = radius * (item.score / 10);

        const x = centerX + Math.cos(angle) * scoreRadius;
        const y = centerY + Math.sin(angle) * scoreRadius;

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.closePath();

    ctx.fillStyle = "rgba(190,167,238,0.32)";
    ctx.fill();

    ctx.strokeStyle = "#D6C6FF";
    ctx.lineWidth = 3;
    ctx.stroke();

    // SCORE POINTS
    labels.forEach((item, index) => {
        const angle = startAngle + index * angleStep;
        const scoreRadius = radius * (item.score / 10);

        const x = centerX + Math.cos(angle) * scoreRadius;
        const y = centerY + Math.sin(angle) * scoreRadius;

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
    });

    // CENTER
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
}


// WEEKLY CHECK-IN
function getBalanceWeekKey() {
    const date = new Date();
    const day = date.getDay();

    date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
    date.setHours(0, 0, 0, 0);

    return date.toISOString().slice(0, 10);
}


function loadBalanceCheckin() {
    const data = getBalanceData();
    const key = getBalanceWeekKey();

    const checkin = data.checkins?.[key] || {};

    document.getElementById("balance-weekly-wins").value =
        checkin.wins || "";

    document.getElementById("balance-weekly-struggles").value =
        checkin.struggles || "";

    document.getElementById("balance-weekly-focus").value =
        checkin.focus || "";
}


[
    ["balance-weekly-wins", "wins"],
    ["balance-weekly-struggles", "struggles"],
    ["balance-weekly-focus", "focus"]
].forEach(([id, field]) => {
    document.getElementById(id).addEventListener("input", event => {
        const data = getBalanceData();

        if (!data.checkins) data.checkins = {};

        const key = getBalanceWeekKey();

        if (!data.checkins[key]) data.checkins[key] = {};

        data.checkins[key][field] = event.target.value;

        saveBalanceData(data);
    });
});


// INITIALISE LIFE BALANCE
function initialiseLifeBalance() {
    renderLifeWorlds();
    updateBalanceOverview();
    drawBalanceWheel();
    loadBalanceCheckin();
}

initialiseLifeBalance();



/* ==========================================
   2027 BLOOM — 52 WEEKS OF BECOMING
========================================== */

const YEARLY_STORAGE = "bloom52Weeks2027";

function getYearlyData() {
    return JSON.parse(
        localStorage.getItem(YEARLY_STORAGE) || "{}"
    );
}

function saveYearlyData(data) {
    localStorage.setItem(
        YEARLY_STORAGE,
        JSON.stringify(data)
    );

    const status = document.getElementById("yearly-save-status");

    if (status) {
        status.textContent = "♡ Your 2027 journey has been saved.";
    }
}


// CREATE 52 WEEK RECORDS
function getYearlyWeeks() {
    const weeks = [];

    // Week 1 begins Monday, December 28, 2026.
    // This is the Monday of the week containing January 1, 2027.
    const firstMonday = new Date(2026, 11, 28);

    for (let i = 0; i < 52; i++) {
        const start = new Date(firstMonday);

        start.setDate(firstMonday.getDate() + (i * 7));

        const end = new Date(start);
        end.setDate(start.getDate() + 6);

        weeks.push({
            number: i + 1,
            start,
            end,
            key: formatDate(start)
        });
    }

    return weeks;
}


// RENDER THE 52 WEEKS
function renderYearlyWeeks() {
    const container = document.getElementById("yearly-weeks-grid");

    if (!container) return;

    container.innerHTML = "";

    const data = getYearlyData();
    const weeks = getYearlyWeeks();

    weeks.forEach(week => {
        const saved = data.weeks?.[week.key] || {
            intention: "",
            milestone: "",
            completed: false
        };

        const card = document.createElement("article");
        card.className = "yearly-week-card";

        if (saved.completed) {
            card.classList.add("yearly-week-completed");
        }

        const top = document.createElement("div");
        top.className = "yearly-week-top";

        const number = document.createElement("span");
        number.className = "yearly-week-number";
        number.textContent = `WEEK ${String(week.number).padStart(2, "0")}`;

        const status = document.createElement("span");
        status.className = "yearly-week-status";
        status.textContent = saved.completed ? "✦ Completed" : "♡ In progress";

        top.append(number, status);

        const date = document.createElement("p");
        date.className = "yearly-week-date";

        date.textContent =
            `${week.start.toLocaleDateString("en-US", {
                day: "numeric",
                month: "short"
            })} – ${week.end.toLocaleDateString("en-US", {
                day: "numeric",
                month: "short"
            })}`;

        const intentionLabel = document.createElement("label");
        intentionLabel.textContent = "My intention";

        const intention = document.createElement("input");
        intention.type = "text";
        intention.placeholder = "What will I focus on?";
        intention.value = saved.intention || "";

        const milestoneLabel = document.createElement("label");
        milestoneLabel.textContent = "My milestone";

        const milestone = document.createElement("input");
        milestone.type = "text";
        milestone.placeholder = "What do I want to achieve?";
        milestone.value = saved.milestone || "";

        function updateWeek() {
            const currentData = getYearlyData();

            if (!currentData.weeks) {
                currentData.weeks = {};
            }

            currentData.weeks[week.key] = {
                ...currentData.weeks[week.key],
                intention: intention.value,
                milestone: milestone.value,
                completed: checkbox.checked
            };

            saveYearlyData(currentData);
            updateYearlyStatistics();
        }

        intention.addEventListener("input", updateWeek);
        milestone.addEventListener("input", updateWeek);

        const completionRow = document.createElement("label");
        completionRow.className = "yearly-completion-row";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(saved.completed);

        const checkboxText = document.createElement("span");
        checkboxText.textContent = "Mark this week as completed";

        checkbox.addEventListener("change", () => {
            updateWeek();
            renderYearlyWeeks();
        });

        completionRow.append(checkbox, checkboxText);

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "yearly-open-button";
        openButton.textContent = "Open Weekly Planner →";

        openButton.addEventListener("click", () => {
            if (typeof weeklyDate !== "undefined") {
                weeklyDate = new Date(week.start);
            }

            const weeklyTab = document.querySelector(
                '.planner-tab[data-view="weekly"]'
            );

            if (weeklyTab) {
                weeklyTab.click();
            }
        });

        card.append(
            top,
            date,
            intentionLabel,
            intention,
            milestoneLabel,
            milestone,
            completionRow,
            openButton
        );

        container.appendChild(card);
    });
}


// YEARLY STATISTICS
function updateYearlyStatistics() {
    const data = getYearlyData();
    const weeks = Object.values(data.weeks || {});

    const completed = weeks.filter(week => week.completed).length;

    const inProgress = weeks.filter(week =>
        !week.completed &&
        (week.intention?.trim() || week.milestone?.trim())
    ).length;

    const percentage = Math.round((completed / 52) * 100);

    document.getElementById("weeks-completed").textContent =
        `${completed} / 52`;

    document.getElementById("yearly-progress").textContent =
        `${percentage}%`;

    document.getElementById("weeks-in-progress").textContent =
        inProgress;

    document.getElementById("yearly-progress-fill").style.width =
        `${percentage}%`;

    let message = "Your journey starts here. ♡";

    if (percentage >= 100) {
        message = "52 chapters of growth. Look at you bloom! ✨";
    } else if (percentage >= 75) {
        message = "You're so close to completing your journey!";
    } else if (percentage >= 40) {
        message = "Look at how much you've already accomplished.";
    } else if (percentage > 0) {
        message = "Every completed week is a beautiful achievement.";
    }

    document.getElementById("yearly-progress-message").textContent =
        message;
}


// YEARLY TEXT FIELDS
[
    ["yearly-word", "word"],
    ["yearly-vision", "vision"],
    ["yearly-proud", "proud"],
    ["yearly-learned", "learned"],
    ["yearly-next", "next"]
].forEach(([id, field]) => {
    document.getElementById(id).addEventListener("input", event => {
        const data = getYearlyData();

        data[field] = event.target.value;

        saveYearlyData(data);
    });
});


// LOAD SAVED YEARLY DETAILS
function loadYearlyDetails() {
    const data = getYearlyData();

    document.getElementById("yearly-word").value = data.word || "";
    document.getElementById("yearly-vision").value = data.vision || "";
    document.getElementById("yearly-proud").value = data.proud || "";
    document.getElementById("yearly-learned").value = data.learned || "";
    document.getElementById("yearly-next").value = data.next || "";
}


// INITIALISE
function initialiseYearlyPlanner() {
    renderYearlyWeeks();
    loadYearlyDetails();
    updateYearlyStatistics();
}

initialiseYearlyPlanner();
