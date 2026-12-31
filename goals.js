
/* =========================================================
   2027 BLOOM — GOALS OBSERVATORY
   Complete Goals Engine + Six Life World Workspaces
========================================================= */


/* =========================================================
   1. STORAGE
========================================================= */

const GOALS_STORAGE_KEY = "bloom2027Goals";
const CATEGORIES_STORAGE_KEY = "bloom2027Categories";
const WORKSPACE_STORAGE_KEY = "bloom2027WorkspaceData";

const DEFAULT_CATEGORIES = [
    "Education and Career",
    "Business and Money",
    "Faith and Spirituality",
    "Health and Self-Care",
    "Relationships",
    "Personal Development"
];

function loadFromStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.error("Storage loading error:", error);
        return fallback;
    }
}

function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error("Storage saving error:", error);
        alert("Your browser storage is full or unavailable. Please check your browser storage.");
    }
}

let bloomGoals = loadFromStorage(GOALS_STORAGE_KEY, []);
let customCategories = loadFromStorage(CATEGORIES_STORAGE_KEY, []);
let workspaceData = loadFromStorage(WORKSPACE_STORAGE_KEY, {});

if (!Array.isArray(bloomGoals)) bloomGoals = [];
if (!Array.isArray(customCategories)) customCategories = [];
if (!workspaceData || typeof workspaceData !== "object" || Array.isArray(workspaceData)) {
    workspaceData = {};
}

let currentCategory = "all";
let currentDuration = "all";
let currentPriority = "all";
let editingGoalId = null;
let editingWorkspaceItemId = null;
let activeWorkspace = null;


/* =========================================================
   2. LIFE WORLD CONFIGURATION
========================================================= */

const LIFE_WORLDS = {
    "Education and Career": {
        symbol: "🎓",
        welcome: "Your academic and professional becoming era.",
        features: [
            {
                id: "academics",
                title: "Academic Performance",
                symbol: "📚",
                description: "Track your units, assignments, CATs, exams and marks.",
                fields: [
                    { id: "unit", label: "Unit / Subject", type: "text", required: true },
                    { id: "assessment", label: "Assessment", type: "select", options: ["Assignment", "CAT", "Exam", "Practical", "Project", "Other"] },
                    { id: "score", label: "Marks obtained", type: "number" },
                    { id: "outOf", label: "Total marks", type: "number" },
                    { id: "semester", label: "Semester", type: "text" },
                    { id: "date", label: "Assessment date", type: "date" },
                    { id: "notes", label: "Notes", type: "textarea" }
                ]
            },
            {
                id: "library",
                title: "My Study Library",
                symbol: "📖",
                description: "Organise your study books and track your reading.",
                fields: [
                    { id: "title", label: "Book title", type: "text", required: true },
                    { id: "author", label: "Author", type: "text" },
                    { id: "totalPages", label: "Total pages", type: "number" },
                    { id: "pagesRead", label: "Pages read", type: "number" },
                    { id: "notes", label: "Reading notes", type: "textarea" }
                ]
            },
            {
                id: "career",
                title: "Career Milestones",
                symbol: "💼",
                description: "Keep track of skills, internships and certifications.",
                fields: [
                    { id: "title", label: "Milestone", type: "text", required: true },
                    { id: "type", label: "Category", type: "select", options: ["Certification", "Internship", "Skill", "Portfolio", "Networking", "Job application", "Other"] },
                    { id: "deadline", label: "Target date", type: "date" },
                    { id: "notes", label: "Details", type: "textarea" }
                ]
            },
            {
                id: "projects",
                title: "Academic Projects",
                symbol: "🖥️",
                description: "Manage your assignments, research and personal projects.",
                fields: [
                    { id: "title", label: "Project name", type: "text", required: true },
                    { id: "deadline", label: "Deadline", type: "date" },
                    { id: "progress", label: "Progress (%)", type: "number" },
                    { id: "notes", label: "Project description", type: "textarea" }
                ]
            }
        ]
    },

    "Business and Money": {
        symbol: "💎",
        welcome: "Build your businesses and financial freedom.",
        features: [
            {
                id: "businessLibrary",
                title: "Business Library",
                symbol: "📚",
                description: "Save business books, reading progress and useful lessons.",
                fields: [
                    { id: "title", label: "Book title", type: "text", required: true },
                    { id: "author", label: "Author", type: "text" },
                    { id: "totalPages", label: "Total pages", type: "number" },
                    { id: "pagesRead", label: "Pages read", type: "number" },
                    { id: "notes", label: "Business lessons", type: "textarea" }
                ]
            },
            {
                id: "businessProjects",
                title: "Business Projects",
                symbol: "🛍️",
                description: "Plan business ideas, launches, tasks and deadlines.",
                fields: [
                    { id: "title", label: "Business / project name", type: "text", required: true },
                    { id: "stage", label: "Stage", type: "select", options: ["Idea", "Research", "Planning", "Building", "Launched", "Growing"] },
                    { id: "deadline", label: "Target date", type: "date" },
                    { id: "notes", label: "Description and next steps", type: "textarea" }
                ]
            },
            {
                id: "finances",
                title: "Money Tracker",
                symbol: "💰",
                description: "Record income, expenses and savings.",
                fields: [
                    { id: "title", label: "Transaction description", type: "text", required: true },
                    { id: "type", label: "Transaction type", type: "select", options: ["Income", "Expense", "Savings"] },
                    { id: "amount", label: "Amount", type: "number", required: true },
                    { id: "currency", label: "Currency", type: "select", options: ["KES", "USD"] },
                    { id: "date", label: "Date", type: "date" },
                    { id: "notes", label: "Notes", type: "textarea" }
                ]
            },
            {
                id: "businessMilestones",
                title: "Business Milestones",
                symbol: "🏆",
                description: "Celebrate launches, customers, sales and achievements.",
                fields: [
                    { id: "title", label: "Milestone", type: "text", required: true },
                    { id: "date", label: "Date achieved / planned", type: "date" },
                    { id: "notes", label: "Details", type: "textarea" }
                ]
            }
        ]
    },

    "Faith and Spirituality": {
        symbol: "🕊️",
        welcome: "A beautiful space to grow in faith and stay connected to God.",
        features: [
            {
                id: "bible",
                title: "Bible Reading Tracker",
                symbol: "📖",
                description: "Record the books and chapters you have read.",
                fields: [
                    { id: "book", label: "Bible book", type: "text", required: true },
                    { id: "chapters", label: "Chapters read", type: "text" },
                    { id: "verses", label: "Favourite verses", type: "textarea" },
                    { id: "date", label: "Reading date", type: "date" },
                    { id: "reflection", label: "What did you learn?", type: "textarea" }
                ]
            },
            {
                id: "prayers",
                title: "Prayer Journal",
                symbol: "🙏",
                description: "Keep your prayer requests and record answered prayers.",
                fields: [
                    { id: "title", label: "Prayer request", type: "text", required: true },
                    { id: "date", label: "Date", type: "date" },
                    { id: "status", label: "Prayer status", type: "select", options: ["Ongoing", "Answered", "Waiting"] },
                    { id: "notes", label: "Prayer / reflection", type: "textarea" }
                ]
            },
            {
                id: "devotions",
                title: "Daily Devotions",
                symbol: "🌷",
                description: "Write your daily devotion and spiritual reflections.",
                fields: [
                    { id: "title", label: "Devotion title", type: "text", required: true },
                    { id: "verse", label: "Scripture reference", type: "text" },
                    { id: "date", label: "Date", type: "date" },
                    { id: "notes", label: "Reflection", type: "textarea" }
                ]
            },
            {
                id: "sermons",
                title: "Sermon Notes",
                symbol: "⛪",
                description: "Save sermons, speakers and lessons.",
                fields: [
                    { id: "title", label: "Sermon title", type: "text", required: true },
                    { id: "speaker", label: "Speaker", type: "text" },
                    { id: "date", label: "Date", type: "date" },
                    { id: "scripture", label: "Main scripture", type: "text" },
                    { id: "notes", label: "Sermon notes", type: "textarea" }
                ]
            },
            {
                id: "verses",
                title: "Saved Bible Verses",
                symbol: "✨",
                description: "Collect the verses you want to remember.",
                fields: [
                    { id: "title", label: "Verse reference", type: "text", required: true },
                    { id: "notes", label: "Verse / personal reflection", type: "textarea" }
                ]
            }
        ]
    },

    "Health and Self-Care": {
        symbol: "🦋",
        welcome: "Make caring for yourself a beautiful daily ritual.",
        features: [
            {
                id: "skincare",
                title: "Skincare Diary",
                symbol: "🧴",
                description: "Track products, routines and skin progress.",
                fields: [
                    { id: "title", label: "Product / routine", type: "text", required: true },
                    { id: "type", label: "Routine", type: "select", options: ["Morning", "Evening", "Weekly", "Product review", "Other"] },
                    { id: "date", label: "Date", type: "date" },
                    { id: "notes", label: "Skin observations and notes", type: "textarea" }
                ]
            },
            {
                id: "personalCare",
                title: "Personal Care",
                symbol: "🌸",
                description: "Organise hair, body, hygiene and beauty routines.",
                fields: [
                    { id: "title", label: "Routine / activity", type: "text", required: true },
                    { id: "frequency", label: "Frequency", type: "select", options: ["Daily", "Weekly", "Monthly", "As needed"] },
                    { id: "date", label: "Next date", type: "date" },
                    { id: "notes", label: "Notes", type: "textarea" }
                ]
            },
            {
                id: "wellness",
                title: "Wellness Tracker",
                symbol: "💧",
                description: "Keep a simple record of your daily wellness.",
                fields: [
                    { id: "date", label: "Date", type: "date" },
                    { id: "sleep", label: "Hours of sleep", type: "number" },
                    { id: "water", label: "Glasses of water", type: "number" },
                    { id: "exercise", label: "Exercise / movement", type: "text" },
                    { id: "mood", label: "Mood", type: "select", options: ["Amazing", "Good", "Okay", "Low", "Tired"] },
                    { id: "notes", label: "Daily notes", type: "textarea" }
                ]
            },
            {
                id: "selfCareCalendar",
                title: "Self-Care Calendar",
                symbol: "🗓️",
                description: "Keep track of appointments and self-care plans.",
                fields: [
                    { id: "title", label: "Appointment / activity", type: "text", required: true },
                    { id: "date", label: "Date", type: "date" },
                    { id: "notes", label: "Details", type: "textarea" }
                ]
            },
            {
                id: "wellnessLibrary",
                title: "Self-Care Notes",
                symbol: "📝",
                description: "Save useful tips, routines and personal discoveries.",
                fields: [
                    { id: "title", label: "Topic", type: "text", required: true },
                    { id: "notes", label: "Your notes", type: "textarea" }
                ]
            }
        ]
    },

    "Relationships": {
        symbol: "♡",
        welcome: "Celebrate the people, love and memories that make life meaningful.",
        features: [
            {
                id: "people",
                title: "My People",
                symbol: "💗",
                description: "Keep separate records for family, friends and romance.",
                fields: [
                    { id: "title", label: "Person's name / nickname", type: "text", required: true },
                    { id: "type", label: "Relationship", type: "select", options: ["Family", "Friend", "Romantic", "Other"] },
                    { id: "date", label: "Important date", type: "date" },
                    { id: "notes", label: "Notes / things to remember", type: "textarea" }
                ]
            },
            {
                id: "memories",
                title: "Memory Book",
                symbol: "📸",
                description: "Record special memories and their stories.",
                fields: [
                    { id: "title", label: "Memory title", type: "text", required: true },
                    { id: "date", label: "Memory date", type: "date" },
                    { id: "people", label: "Who was there?", type: "text" },
                    { id: "notes", label: "Tell the story", type: "textarea" }
                ]
            },
            {
                id: "familyTime",
                title: "Family & Friendship Time",
                symbol: "🌷",
                description: "Plan meaningful time with your favourite people.",
                fields: [
                    { id: "title", label: "Activity / plan", type: "text", required: true },
                    { id: "date", label: "Date", type: "date" },
                    { id: "notes", label: "Details", type: "textarea" }
                ]
            },
            {
                id: "relationshipGoals",
                title: "Relationship Goals",
                symbol: "💕",
                description: "Set intentions for healthy, meaningful relationships.",
                fields: [
                    { id: "title", label: "Goal", type: "text", required: true },
                    { id: "type", label: "Relationship area", type: "select", options: ["Family", "Friendship", "Romantic", "Self-respect", "Other"] },
                    { id: "deadline", label: "Target date", type: "date" },
                    { id: "notes", label: "Details", type: "textarea" }
                ]
            },
            {
                id: "occasions",
                title: "Special Occasions",
                symbol: "🎂",
                description: "Remember birthdays, anniversaries and celebrations.",
                fields: [
                    { id: "title", label: "Occasion", type: "text", required: true },
                    { id: "date", label: "Date", type: "date" },
                    { id: "notes", label: "Gift ideas / plans", type: "textarea" }
                ]
            }
        ]
    },

    "Personal Development": {
        symbol: "🌷",
        welcome: "Become the woman you dream of being, one little step at a time.",
        features: [
            {
                id: "skills",
                title: "Hobbies & Skills",
                symbol: "🎨",
                description: "Track the skills and hobbies you want to develop.",
                fields: [
                    { id: "title", label: "Skill / hobby", type: "text", required: true },
                    { id: "level", label: "Current level", type: "select", options: ["Beginner", "Intermediate", "Advanced"] },
                    { id: "deadline", label: "Target date", type: "date" },
                    { id: "notes", label: "Learning plan", type: "textarea" }
                ]
            },
            {
                id: "reading",
                title: "Personal Reading Library",
                symbol: "📚",
                description: "Track books, pages, highlights and lessons.",
                fields: [
                    { id: "title", label: "Book title", type: "text", required: true },
                    { id: "author", label: "Author", type: "text" },
                    { id: "totalPages", label: "Total pages", type: "number" },
                    { id: "pagesRead", label: "Pages read", type: "number" },
                    { id: "notes", label: "Highlights and lessons", type: "textarea" }
                ]
            },
            {
                id: "confidence",
                title: "Confidence Corner",
                symbol: "🪞",
                description: "Collect affirmations, reflections and confidence challenges.",
                fields: [
                    { id: "title", label: "Affirmation / challenge", type: "text", required: true },
                    { id: "date", label: "Date", type: "date" },
                    { id: "notes", label: "Reflection", type: "textarea" }
                ]
            },
            {
                id: "discipline",
                title: "Discipline & Routines",
                symbol: "⏳",
                description: "Record the routines you want to build.",
                fields: [
                    { id: "title", label: "Habit / routine", type: "text", required: true },
                    { id: "frequency", label: "Frequency", type: "select", options: ["Daily", "Weekly", "Monthly"] },
                    { id: "notes", label: "Why this matters to me", type: "textarea" }
                ]
            },
            {
                id: "achievements",
                title: "Achievement Wall",
                symbol: "🏆",
                description: "Celebrate your milestones, certificates and victories.",
                fields: [
                    { id: "title", label: "Achievement", type: "text", required: true },
                    { id: "date", label: "Date", type: "date" },
                    { id: "notes", label: "Why this matters", type: "textarea" }
                ]
            }
        ]
    }
};


/* =========================================================
   3. GENERAL HELPERS
========================================================= */

function generateId() {
    return Date.now().toString() + Math.random().toString(36).slice(2, 8);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function bindClick(id, callback) {
    const element = document.getElementById(id);
    if (element) element.addEventListener("click", callback);
}

function getAllCategories() {
    return [...DEFAULT_CATEGORIES, ...customCategories];
}

function formatDate(dateString) {
    if (!dateString) return "No date set";

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "No date set";

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function getDaysRemaining(dateString) {
    if (!dateString) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadline = new Date(dateString + "T00:00:00");

    if (Number.isNaN(deadline.getTime())) return null;

    return Math.ceil((deadline - today) / 86400000);
}

function saveGoals() {
    saveToStorage(GOALS_STORAGE_KEY, bloomGoals);
}

function saveCategories() {
    saveToStorage(CATEGORIES_STORAGE_KEY, customCategories);
}

function saveWorkspaceData() {
    saveToStorage(WORKSPACE_STORAGE_KEY, workspaceData);
}


/* =========================================================
   2027 BLOOM — WEEKLY GOALS HISTORY & CARRY-FORWARD
========================================================= */

const WEEKLY_HISTORY_KEY = "bloom2027WeeklyGoalHistory";
const CURRENT_WEEK_KEY = "bloom2027CurrentGoalWeek";

function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Monday is the beginning of our Bloom week.
function getWeekStart(date = new Date()) {
    const monday = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );

    const day = monday.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    monday.setDate(monday.getDate() + difference);

    return getLocalDateKey(monday);
}

function getWeeklyHistory() {
    const history = loadFromStorage(WEEKLY_HISTORY_KEY, []);
    return Array.isArray(history) ? history : [];
}

function saveWeeklyHistory(history) {
    saveToStorage(WEEKLY_HISTORY_KEY, history);
}

function runWeeklyCarryForward() {
    const currentWeek = getWeekStart();
    const previousWeek = localStorage.getItem(CURRENT_WEEK_KEY);

    // First installation: establish the current week.
    if (!previousWeek) {
        bloomGoals = bloomGoals.map(goal => {
            if (goal.duration !== "weekly") return goal;

            return {
                ...goal,
                currentWeekStart: currentWeek,
                carryForwardCount: goal.carryForwardCount || 0
            };
        });

        localStorage.setItem(CURRENT_WEEK_KEY, currentWeek);
        saveGoals();
        return;
    }

    // Nothing to do if the week has not changed.
    if (previousWeek === currentWeek) return;

    const history = getWeeklyHistory();

    // Prevent duplicate history records.
    const alreadyArchived = history.some(
        entry => entry.weekStart === previousWeek
    );

    if (!alreadyArchived) {
        const previousWeekGoals = bloomGoals
            .filter(goal =>
                goal.duration === "weekly" &&
                (
                    !goal.currentWeekStart ||
                    goal.currentWeekStart <= previousWeek
                )
            )
            .map(goal => ({
                ...goal,
                archivedWeek: previousWeek,
                archivedAt: new Date().toISOString()
            }));

        history.push({
            weekStart: previousWeek,
            weekEnded: getLocalDateKey(
                new Date(new Date(previousWeek + "T12:00:00").getTime() + 6 * 86400000)
            ),
            archivedAt: new Date().toISOString(),
            goals: previousWeekGoals
        });

        saveWeeklyHistory(history);
    }

    // Carry unfinished weekly goals into the new week.
    bloomGoals = bloomGoals.map(goal => {
        if (goal.duration !== "weekly" || goal.completed) {
            return goal;
        }

        const alreadyCarried = goal.currentWeekStart !== currentWeek;

        return {
            ...goal,
            currentWeekStart: currentWeek,
            carryForwardCount:
                (Number(goal.carryForwardCount) || 0) +
                (alreadyCarried ? 1 : 0),
            lastCarriedAt: new Date().toISOString()
        };
    });

    localStorage.setItem(CURRENT_WEEK_KEY, currentWeek);
    saveGoals();

    console.log("2027 Bloom: Weekly goals updated.");
}

// Retrieve archived weekly goals for the recap page.
function getArchivedWeeklyGoals() {
    return getWeeklyHistory();
}

/* =========================================================
   4. HTML ELEMENTS
========================================================= */

const goalForm = document.getElementById("goal-form");
const goalModal = document.getElementById("goal-modal");

const goalGrid =
    document.getElementById("project-circle-grid") ||
    document.getElementById("goal-grid");

const categoryForm = document.getElementById("category-form");
const categorySelect = document.getElementById("goal-category");
const newCategoryInput = document.getElementById("new-category-name");


/* =========================================================
   5. CATEGORY DROPDOWN
========================================================= */

function updateCategoryOptions() {
    if (!categorySelect) return;

    const previousValue = categorySelect.value;

    categorySelect.innerHTML =
        '<option value="">Choose a Life World</option>';

    getAllCategories().forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });

    if (getAllCategories().includes(previousValue)) {
        categorySelect.value = previousValue;
    }
}


/* =========================================================
   6. CUSTOM LIFE WORLDS
========================================================= */

if (categoryForm) {
    categoryForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = newCategoryInput?.value.trim();

        if (!name) {
            alert("Please enter a name for your new Life World.");
            return;
        }

        if (getAllCategories().some(
            item => item.toLowerCase() === name.toLowerCase()
        )) {
            alert("This Life World already exists.");
            return;
        }

        customCategories.push(name);
        saveCategories();

        if (newCategoryInput) newCategoryInput.value = "";

        updateCategoryOptions();
        refreshObservatory();
    });
}

function renderCustomCategoryList() {
    const container = document.getElementById("custom-category-list");
    if (!container) return;

    container.innerHTML = "";

    if (!customCategories.length) {
        container.innerHTML =
            '<p class="empty-category-message">Your custom Life Worlds will appear here ✧</p>';
        return;
    }

    customCategories.forEach(category => {
        const item = document.createElement("div");
        item.className = "custom-category-item";

        const name = document.createElement("span");
        name.textContent = "✧ " + category;

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "Delete " + category);

        remove.addEventListener("click", () => {
            const hasGoals = bloomGoals.some(
                goal => goal.category === category
            );

            if (hasGoals) {
                alert("Move or delete this world's goals before removing it.");
                return;
            }

            if (!confirm(`Delete "${category}"?`)) return;

            customCategories = customCategories.filter(
                item => item !== category
            );

            saveCategories();
            updateCategoryOptions();
            refreshObservatory();
        });

        item.append(name, remove);
        container.appendChild(item);
    });
}


/* =========================================================
   7. GOAL MODAL
========================================================= */

function setFieldValue(id, value) {
    const element = document.getElementById(id);
    if (element) element.value = value;
}

function openGoalModal(goal = null) {
    if (!goalModal || !goalForm) return;

    goalForm.reset();
    editingGoalId = goal ? goal.id : null;

    const heading = document.getElementById("goal-modal-heading") ||
        document.getElementById("goal-modal-title");

    const submit = goalForm.querySelector('button[type="submit"]');

    if (goal) {
        if (heading) heading.textContent = "Edit Your Dream";
        if (submit) submit.textContent = "Save Changes";

        setFieldValue("goal-title", goal.title);
        setFieldValue("goal-description", goal.description);
        setFieldValue("goal-category", goal.category);
        setFieldValue("goal-duration", goal.duration || "yearly");
        setFieldValue("goal-priority", goal.priority || "medium");
        setFieldValue("goal-deadline", goal.deadline || "");
        setFieldValue("goal-progress", goal.progress ?? 0);
    } else {
        if (heading) heading.textContent = "Create a New Dream";
        if (submit) submit.textContent = "Save My Goal";

        setFieldValue("goal-progress", 0);
    }
goalModal.removeAttribute("hidden");
goalModal.classList.add("active");
goalModal.style.display = "flex";
}

function closeGoalModal() {
    if (!goalModal) return;

    goalModal.classList.remove("active");
    goalModal.style.display = "";
    goalModal.setAttribute("hidden", "");

    document.body.classList.remove("modal-open");
    editingGoalId = null;

    if (goalForm) goalForm.reset();
}

bindClick("add-goal-btn", () => openGoalModal());
bindClick("open-goal-modal", () => openGoalModal());
bindClick("close-goal-modal", closeGoalModal);
bindClick("cancel-goal", closeGoalModal);

if (goalModal) {
    goalModal.addEventListener("click", event => {
        if (event.target === goalModal) closeGoalModal();
    });
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        if (goalModal?.classList.contains("active")) closeGoalModal();
        if (activeWorkspace) closeWorkspace();
    }
});


/* =========================================================
   8. CREATE AND EDIT GOALS
========================================================= */

if (goalForm) {
    goalForm.addEventListener("submit", event => {
        event.preventDefault();

        const title = document.getElementById("goal-title")?.value.trim();
        const description =
            document.getElementById("goal-description")?.value.trim() || "";
        const category = categorySelect?.value;
        const deadline = document.getElementById("goal-deadline")?.value || "";
        const duration = document.getElementById("goal-duration")?.value || "yearly";
        const priority = document.getElementById("goal-priority")?.value || "medium";

        const progress = Math.min(100, Math.max(
            0,
            Number(document.getElementById("goal-progress")?.value || 0)
        ));

        if (!title || !category) {
            alert("Please enter a goal title and choose a Life World.");
            return;
        }

        if (editingGoalId) {
            const goal = bloomGoals.find(item => item.id === editingGoalId);
            if (!goal) return;

            goal.title = title;
            goal.description = description;
            goal.category = category;
            goal.deadline = deadline;
            goal.duration = duration;
            goal.priority = priority;
            goal.progress = progress;
            goal.completed = progress === 100;

            if (goal.completed && !goal.completedAt) {
                goal.completedAt = new Date().toISOString();
            }

            if (!goal.completed) {
                goal.completedAt = null;
            }

        } else {
            bloomGoals.push({
                id: generateId(),
                title,
                description,
                category,
                deadline,
                duration,
                priority,
                progress,
                completed: progress === 100,
                completedAt: progress === 100
                    ? new Date().toISOString()
                    : null,
                createdAt: new Date().toISOString(),
                currentWeekStart: duration === "weekly"
                    ? getWeekStart()
                    : null,
                carryForwardCount: 0,
                lastCarriedAt: null
            });
        }

        saveGoals();
        closeGoalModal();
        refreshObservatory();
    });
}



/* =========================================================
   9. GOAL FILTERS
========================================================= */

function getFilteredGoals() {
    let filtered = [...bloomGoals];

    if (currentCategory !== "all") {
        filtered = filtered.filter(
            goal => goal.category === currentCategory
        );
    }

    if (currentPriority !== "all") {
        filtered = filtered.filter(
            goal => goal.priority === currentPriority
        );
    }

    if (currentDuration !== "all") {
        filtered = filtered.filter(goal => {
            const duration = goal.duration || "yearly";

            if (["short-term", "monthly", "quarterly", "yearly"].includes(currentDuration)) {
                return duration === currentDuration;
            }

            if (currentDuration === "overdue") {
                return !goal.completed &&
                    goal.deadline &&
                    getDaysRemaining(goal.deadline) < 0;
            }

            return true;
        });
    }

    return filtered;
}

function bindGoalFilters() {
    document.querySelectorAll("[data-filter]").forEach(button => {
        button.addEventListener("click", () => {
            currentDuration = button.dataset.filter || "all";
            renderGoals();
        });
    });

    document.querySelectorAll("[data-priority]").forEach(button => {
        button.addEventListener("click", () => {
            currentPriority = button.dataset.priority || "all";
            renderGoals();
        });
    });

    const duration = document.getElementById("duration-filter");
    const priority = document.getElementById("priority-filter");

    if (duration) {
        duration.addEventListener("change", () => {
            currentDuration = duration.value || "all";
            renderGoals();
        });
    }

    if (priority) {
        priority.addEventListener("change", () => {
            currentPriority = priority.value || "all";
            renderGoals();
        });
    }
}


/* =========================================================
   10. RENDER PROJECT CIRCLES / GOALS
========================================================= */

function renderGoals() {
    if (!goalGrid) return;

    const goals = getFilteredGoals();
    goalGrid.innerHTML = "";

    const empty = document.getElementById("project-empty-state");

    if (!goals.length) {
        if (empty) empty.style.display = "block";
        else {
            goalGrid.innerHTML = `
                <div class="empty-goals-message">
                    <div class="empty-goals-icon">✧</div>
                    <h3>Your dream space is waiting</h3>
                    <p>Every beautiful achievement begins with one little step.</p>
                </div>
            `;
        }
        return;
    }

    if (empty) empty.style.display = "none";

    goals.forEach(goal => {
        const progress = goal.completed ? 100 :
            Math.min(100, Math.max(0, Number(goal.progress || 0)));

        const priority = ["low", "medium", "high"].includes(goal.priority)
            ? goal.priority : "medium";

        const card = document.createElement("article");
        card.className = "goal-card project-goal-card";

        if (goal.completed) card.classList.add("completed");

        card.innerHTML = `
            <div class="goal-card-top">
                <span class="goal-category">${escapeHTML(goal.category)}</span>
                <span class="goal-priority ${priority}">
                    ${priority} priority
                </span>
            </div>

            <h3 class="goal-title">${escapeHTML(goal.title)}</h3>

            <p class="goal-description">
                ${escapeHTML(goal.description || "A beautiful dream worth working towards.")}
            </p>

            <div class="goal-deadline">
                <span>♡ ${escapeHTML(formatDate(goal.deadline))}</span>
                <span>${escapeHTML(getDeadlineMessage(goal))}</span>
            </div>

            <div class="goal-progress-info">
                <span>Progress</span>
                <strong>${progress}%</strong>
            </div>

            <div class="goal-progress-track">
                <div class="goal-progress-fill" style="width:${progress}%"></div>
            </div>

            <div class="goal-card-actions">
                <button type="button" data-action="edit">Edit</button>
                <button type="button" data-action="complete">
                    ${goal.completed ? "Reopen" : "Complete"}
                </button>
                <button type="button" data-action="delete">Delete</button>
            </div>
        `;

        card.querySelectorAll("[data-action]").forEach(button => {
            button.addEventListener("click", () => {
                const action = button.dataset.action;

                if (action === "edit") editGoal(goal.id);
                if (action === "complete") toggleGoalCompletion(goal.id);
                if (action === "delete") deleteGoal(goal.id);
            });
        });

        goalGrid.appendChild(card);
    });
}

function getDeadlineMessage(goal) {
    if (!goal.deadline) return "No deadline set";

    const days = getDaysRemaining(goal.deadline);

    if (days === null) return "No deadline set";
    if (days < 0) return `${Math.abs(days)} days overdue`;
    if (days === 0) return "Due today";
    if (days === 1) return "Due tomorrow";

    return `${days} days remaining`;
}


/* =========================================================
   11. EDIT / COMPLETE / DELETE
========================================================= */

function editGoal(id) {
    const goal = bloomGoals.find(item => item.id === id);
    if (goal) openGoalModal(goal);
}

function toggleGoalCompletion(id) {
    const goal = bloomGoals.find(item => item.id === id);
    if (!goal) return;

    goal.completed = !goal.completed;
    goal.progress = goal.completed ? 100 : 0;
    goal.completedAt = goal.completed ? new Date().toISOString() : null;

    saveGoals();
    refreshObservatory();
}

function deleteGoal(id) {
    const goal = bloomGoals.find(item => item.id === id);
    if (!goal) return;

    if (!confirm(`Delete "${goal.title}" from your goals?`)) return;

    bloomGoals = bloomGoals.filter(item => item.id !== id);

    saveGoals();
    refreshObservatory();
}


/* =========================================================
   12. SIX LIFE WORLD BALLOONS
========================================================= */

function renderLifeWorlds() {
    const container = document.getElementById("life-worlds-grid");
    if (!container) return;

    container.innerHTML = "";

    getAllCategories().forEach((category, index) => {
        const config = LIFE_WORLDS[category];
        const symbol = config?.symbol || ["✨", "🌷", "💙", "🦋"][index % 4];

        const goals = bloomGoals.filter(
            goal => goal.category === category
        );

        const completed = goals.filter(goal => goal.completed).length;

        const progress = goals.length
            ? Math.round(goals.reduce(
                (sum, goal) => sum + (goal.completed ? 100 : Number(goal.progress || 0)),
                0
            ) / goals.length)
            : 0;

        const card = document.createElement("div");
        card.className = "life-world-card";

        card.innerHTML = `
            <div class="world-symbol">${symbol}</div>
            <h3>${escapeHTML(category)}</h3>

            <p class="world-count">
                ${goals.length} ${goals.length === 1 ? "goal" : "goals"}
                · ${completed} completed
            </p>

            <div class="world-progress-track">
                <div class="world-progress-fill" style="width:${progress}%"></div>
            </div>

            <div class="world-percentage">${progress}%</div>

            <button type="button" class="world-explore-button">
                Explore this world ✧
            </button>
        `;

        card.querySelector("button").addEventListener("click", () => {
            openWorkspace(category);
        });

        container.appendChild(card);
    });
}


/* =========================================================
   13. WORKSPACE NAVIGATION
========================================================= */

function openWorkspace(category) {
    const config = LIFE_WORLDS[category];

    if (!config) {
        alert("This custom Life World currently supports goal tracking only.");
        currentCategory = category;
        renderGoals();

        document.getElementById("project-universe")?.scrollIntoView({
            behavior: "smooth"
        });
        return;
    }

    activeWorkspace = category;

    const main = document.querySelector(".main-content") ||
        document.querySelector("main");

    if (!main) return;

    let workspace = document.getElementById("bloom-workspace");

    if (!workspace) {
        workspace = document.createElement("section");
        workspace.id = "bloom-workspace";
        workspace.className = "bloom-workspace";
        main.appendChild(workspace);
    }

    const originalSections = [
        document.querySelector(".goals-hero"),
        document.getElementById("life-worlds"),
        document.getElementById("growth-observatory"),
        document.getElementById("project-universe")
    ].filter(Boolean);

    originalSections.forEach(section => {
        section.dataset.workspaceHidden = "true";
        section.style.display = "none";
    });

    workspace.style.display = "block";

    workspace.innerHTML = `
        <div class="workspace-header">
            <button type="button" id="workspace-back" class="workspace-back">
                ← Back to Life Worlds
            </button>

            <div class="workspace-heading">
                <span class="workspace-symbol">${config.symbol}</span>
                <p class="workspace-eyebrow">2027 BLOOM · MY LITTLE WORLD</p>
                <h1>${escapeHTML(category)}</h1>
                <p>${escapeHTML(config.welcome)}</p>
            </div>
        </div>

        <div class="workspace-summary" id="workspace-summary"></div>

        <div class="workspace-feature-grid" id="workspace-feature-grid"></div>

        <div id="workspace-feature-detail"></div>
    `;

    document.getElementById("workspace-back").addEventListener("click", closeWorkspace);

    renderWorkspaceSummary(category);
    renderWorkspaceFeatures(category);

    workspace.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeWorkspace() {
    const workspace = document.getElementById("bloom-workspace");
    if (workspace) workspace.style.display = "none";

    document.querySelectorAll('[data-workspace-hidden="true"]').forEach(section => {
        section.style.display = "";
        delete section.dataset.workspaceHidden;
    });

    activeWorkspace = null;
    editingWorkspaceItemId = null;

    document.getElementById("life-worlds")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* =========================================================
   14. WORKSPACE SUMMARY
========================================================= */

function getWorkspaceItems(category, featureId) {
    if (!workspaceData[category]) workspaceData[category] = {};
    if (!Array.isArray(workspaceData[category][featureId])) {
        workspaceData[category][featureId] = [];
    }

    return workspaceData[category][featureId];
}

function renderWorkspaceSummary(category) {
    const container = document.getElementById("workspace-summary");
    if (!container) return;

    const config = LIFE_WORLDS[category];

    const totalEntries = config.features.reduce(
        (sum, feature) => sum + getWorkspaceItems(category, feature.id).length,
        0
    );

    const goals = bloomGoals.filter(goal => goal.category === category);
    const completed = goals.filter(goal => goal.completed).length;

    container.innerHTML = `
        <div class="workspace-stat">
            <strong>${totalEntries}</strong>
            <span>Saved entries</span>
        </div>

        <div class="workspace-stat">
            <strong>${goals.length}</strong>
            <span>Goals</span>
        </div>

        <div class="workspace-stat">
            <strong>${completed}</strong>
            <span>Goals completed</span>
        </div>
    `;
}


/* =========================================================
   15. WORKSPACE FEATURE PANELS
========================================================= */

function renderWorkspaceFeatures(category) {
    const container = document.getElementById("workspace-feature-grid");
    if (!container) return;

    const config = LIFE_WORLDS[category];
    container.innerHTML = "";

    config.features.forEach(feature => {
        const items = getWorkspaceItems(category, feature.id);

        const card = document.createElement("article");
        card.className = "workspace-feature-card";

        card.innerHTML = `
            <span class="workspace-feature-symbol">${feature.symbol}</span>
            <h3>${escapeHTML(feature.title)}</h3>
            <p>${escapeHTML(feature.description)}</p>
            <span class="workspace-entry-count">
                ${items.length} saved ${items.length === 1 ? "entry" : "entries"}
            </span>
            <button type="button" class="workspace-open-feature">
                Open feature →
            </button>
        `;

        card.querySelector("button").addEventListener("click", () => {
            openWorkspaceFeature(category, feature.id);
        });

        container.appendChild(card);
    });
}


/* =========================================================
   16. FEATURE FORMS
========================================================= */

function openWorkspaceFeature(category, featureId) {
    const config = LIFE_WORLDS[category];
    const feature = config.features.find(item => item.id === featureId);

    if (!feature) return;

    const container = document.getElementById("workspace-feature-detail");
    if (!container) return;

    editingWorkspaceItemId = null;

    renderWorkspaceFeatureDetail(category, feature, null);

    container.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function renderWorkspaceFeatureDetail(category, feature, editingItem = null) {
    const container = document.getElementById("workspace-feature-detail");
    if (!container) return;

    editingWorkspaceItemId = editingItem?.id || null;

    const fieldsHTML = feature.fields.map(field => {
        const value = editingItem?.[field.id] ?? "";
        const required = field.required ? "required" : "";

        if (field.type === "textarea") {
            return `
                <label class="workspace-field">
                    <span>${escapeHTML(field.label)}</span>
                    <textarea name="${field.id}" ${required}
                        placeholder="Write here...">${escapeHTML(value)}</textarea>
                </label>
            `;
        }

        if (field.type === "select") {
            return `
                <label class="workspace-field">
                    <span>${escapeHTML(field.label)}</span>
                    <select name="${field.id}" ${required}>
                        <option value="">Choose an option</option>
                        ${field.options.map(option => `
                            <option value="${escapeHTML(option)}"
                                ${value === option ? "selected" : ""}>
                                ${escapeHTML(option)}
                            </option>
                        `).join("")}
                    </select>
                </label>
            `;
        }

        return `
            <label class="workspace-field">
                <span>${escapeHTML(field.label)}</span>
                <input
                    type="${field.type}"
                    name="${field.id}"
                    value="${escapeHTML(value)}"
                    placeholder="${escapeHTML(field.label)}"
                    ${required}
                    ${field.type === "number" ? 'min="0"' : ""}
                >
            </label>
        `;
    }).join("");

    const entries = getWorkspaceItems(category, feature.id);

    container.innerHTML = `
        <div class="workspace-detail-heading">
            <div>
                <span>${feature.symbol}</span>
                <h2>${escapeHTML(feature.title)}</h2>
                <p>${escapeHTML(feature.description)}</p>
            </div>
            <button type="button" id="close-feature-detail">Close ✕</button>
        </div>

        <form id="workspace-entry-form" class="workspace-entry-form">
            <h3>${editingItem ? "Edit your entry" : "Add a new entry"}</h3>

            <div class="workspace-form-grid">
                ${fieldsHTML}
            </div>

            <div class="workspace-form-actions">
                <button type="submit">
                    ${editingItem ? "Save Changes" : "Save Entry ✧"}
                </button>
                <button type="reset" id="reset-workspace-form">Clear</button>
            </div>
        </form>

        <div class="workspace-saved-section">
            <h3>Your saved entries</h3>
            <div class="workspace-saved-grid" id="workspace-saved-grid"></div>
        </div>
    `;

    document.getElementById("close-feature-detail").addEventListener("click", () => {
        container.innerHTML = "";
    });

    document.getElementById("workspace-entry-form").addEventListener("submit", event => {
        event.preventDefault();
        saveWorkspaceEntry(category, feature, event.currentTarget);
    });

    renderWorkspaceEntries(category, feature);
}


/* =========================================================
   17. SAVE WORKSPACE ENTRIES
========================================================= */

function saveWorkspaceEntry(category, feature, form) {
    const formData = new FormData(form);
    const entries = getWorkspaceItems(category, feature.id);

    const data = {};

    feature.fields.forEach(field => {
        data[field.id] = String(formData.get(field.id) || "").trim();
    });

    const editing = editingWorkspaceItemId
        ? entries.find(item => item.id === editingWorkspaceItemId)
        : null;

    if (editing) {
        Object.assign(editing, data, {
            updatedAt: new Date().toISOString()
        });
    } else {
        entries.unshift({
            id: generateId(),
            ...data,
            createdAt: new Date().toISOString()
        });
    }

    saveWorkspaceData();

    editingWorkspaceItemId = null;

    renderWorkspaceSummary(category);
    renderWorkspaceFeatures(category);
    renderWorkspaceFeatureDetail(category, feature, null);
}


/* =========================================================
   18. DISPLAY SAVED WORKSPACE ENTRIES
========================================================= */

function renderWorkspaceEntries(category, feature) {
    const container = document.getElementById("workspace-saved-grid");
    if (!container) return;

    const entries = getWorkspaceItems(category, feature.id);
    container.innerHTML = "";

    if (!entries.length) {
        container.innerHTML = `
            <div class="workspace-empty">
                <span>✧</span>
                <p>Your entries will bloom here.</p>
                <small>Add your first entry above.</small>
            </div>
        `;
        return;
    }

    entries.forEach(item => {
        const card = document.createElement("article");
        card.className = "workspace-saved-card";

        const visibleFields = feature.fields
            .filter(field => item[field.id])
            .map(field => `
                <div class="workspace-saved-field">
                    <strong>${escapeHTML(field.label)}</strong>
                    <p>${escapeHTML(item[field.id])}</p>
                </div>
            `).join("");

        card.innerHTML = `
            <div class="workspace-saved-content">
                ${visibleFields || "<p>Saved entry</p>"}
            </div>

            <div class="workspace-saved-actions">
                <button type="button" data-action="edit">Edit</button>
                <button type="button" data-action="delete">Delete</button>
            </div>
        `;

        card.querySelector('[data-action="edit"]').addEventListener("click", () => {
            renderWorkspaceFeatureDetail(category, feature, item);
            document.getElementById("workspace-entry-form")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        card.querySelector('[data-action="delete"]').addEventListener("click", () => {
            if (!confirm("Delete this entry?")) return;

            const updated = entries.filter(entry => entry.id !== item.id);
            workspaceData[category][feature.id] = updated;

            saveWorkspaceData();
            renderWorkspaceSummary(category);
            renderWorkspaceFeatures(category);
            renderWorkspaceFeatureDetail(category, feature);
        });

        container.appendChild(card);
    });
}


/* =========================================================
   19. GOAL STATISTICS
========================================================= */

function updateGoalStatistics() {
    const total = bloomGoals.length;

    const completed = bloomGoals.filter(
        goal => goal.completed
    ).length;

    const active = total - completed;

    const upcoming = bloomGoals.filter(goal => {
        if (goal.completed || !goal.deadline) return false;
        const days = getDaysRemaining(goal.deadline);
        return days !== null && days >= 0 && days <= 30;
    }).length;

    const average = total
        ? Math.round(bloomGoals.reduce(
            (sum, goal) => sum + (goal.completed ? 100 : Number(goal.progress || 0)),
            0
        ) / total)
        : 0;

    setText("total-goals", total);
    setText("total-goals-count", total);
    setText("completed-goals", completed);
    setText("goals-completed", completed);
    setText("active-goals", active);
    setText("goals-in-progress", active);
    setText("upcoming-goals", upcoming);
    setText("overall-progress", average + "%");
    setText("goal-progress-percentage", average + "%");

    const ring = document.getElementById("overall-progress-ring");

    if (ring) {
        ring.style.setProperty("--progress", average);
        ring.style.background =
            `conic-gradient(#8fb5e8 ${average}%, #e7edf7 ${average}%)`;
    }
}


/* =========================================================
   20. GROWTH OBSERVATORY
========================================================= */

function renderLifeBalance() {
    const container = document.getElementById("life-balance-chart");
    if (!container) return;

    container.innerHTML = "";

    getAllCategories().forEach(category => {
        const goals = bloomGoals.filter(goal => goal.category === category);

        const progress = goals.length
            ? Math.round(goals.reduce(
                (sum, goal) => sum + (goal.completed ? 100 : Number(goal.progress || 0)),
                0
            ) / goals.length)
            : 0;

        const row = document.createElement("div");
        row.className = "life-balance-row";

        row.innerHTML = `
            <div class="life-balance-heading">
                <span>${escapeHTML(category)}</span>
                <strong>${progress}%</strong>
            </div>
            <div class="life-balance-track">
                <div class="life-balance-fill" style="width:${progress}%"></div>
            </div>
        `;

        container.appendChild(row);
    });
}

function renderPriorityChart() {
    const container = document.getElementById("priority-chart");
    if (!container) return;

    const total = bloomGoals.length;
    container.innerHTML = "";

    ["high", "medium", "low"].forEach(priority => {
        const count = bloomGoals.filter(
            goal => (goal.priority || "medium") === priority
        ).length;

        const percentage = total ? Math.round(count / total * 100) : 0;

        const row = document.createElement("div");
        row.className = "priority-chart-row";

        row.innerHTML = `
            <div class="priority-chart-heading">
                <span>${priority} priority</span>
                <strong>${count}</strong>
            </div>
            <div class="priority-chart-track">
                <div class="priority-chart-fill ${priority}"
                    style="width:${percentage}%"></div>
            </div>
        `;

        container.appendChild(row);
    });
}

function renderMonthlyAchievements() {
    const container = document.getElementById("monthly-achievements");
    if (!container) return;

    const now = new Date();

    const achievements = bloomGoals.filter(goal => {
        if (!goal.completed || !goal.completedAt) return false;

        const date = new Date(goal.completedAt);

        return date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear();
    });

    container.innerHTML = "";

    if (!achievements.length) {
        container.innerHTML = `
            <div class="empty-achievements">
                <span>✧</span>
                <p>Your monthly victories will bloom here.</p>
            </div>
        `;
        return;
    }

    achievements.forEach(goal => {
        const item = document.createElement("div");
        item.className = "achievement-item";

        item.innerHTML = `
            <span class="achievement-star">✧</span>
            <div>
                <strong>${escapeHTML(goal.title)}</strong>
                <small>${escapeHTML(goal.category)}</small>
            </div>
        `;

        container.appendChild(item);
    });
}

function renderGrowthInsights() {
    const container = document.getElementById("growth-insights");
    if (!container) return;

    const total = bloomGoals.length;
    const completed = bloomGoals.filter(goal => goal.completed).length;

    const overdue = bloomGoals.filter(goal =>
        !goal.completed &&
        goal.deadline &&
        getDaysRemaining(goal.deadline) < 0
    ).length;

    const highPriority = bloomGoals.filter(goal =>
        goal.priority === "high" && !goal.completed
    ).length;

    let message;

    if (!total) {
        message = "Your next chapter starts with a dream. Add your first goal and begin building your future.";
    } else if (completed === total) {
        message = "Look at you, gorgeous! Every goal you've added has been completed. Keep dreaming bigger.";
    } else if (overdue) {
        message = `You have ${overdue} overdue goal(s). Give yourself grace, review your deadlines and make a fresh plan.`;
    } else if (highPriority) {
        message = `You have ${highPriority} high-priority goal(s). Focus on your most important steps first.`;
    } else {
        message = `You've completed ${completed} out of ${total} goals. Every small step is part of your becoming era.`;
    }

    container.textContent = message;
}


/* =========================================================
   21. RESET FILTERS
========================================================= */

function resetGoalFilters() {
    currentCategory = "all";
    currentDuration = "all";
    currentPriority = "all";

    const duration = document.getElementById("duration-filter");
    const priority = document.getElementById("priority-filter");

    if (duration) duration.value = "all";
    if (priority) priority.value = "all";

    renderGoals();

    document.querySelectorAll("[data-filter], [data-priority]").forEach(button => {
        button.classList.remove("active");
    });

    document.querySelector('[data-filter="all"]')?.classList.add("active");
    document.querySelector('[data-priority="all"]')?.classList.add("active");
}

bindClick("show-all-goals", resetGoalFilters);
bindClick("all-life-worlds", resetGoalFilters);


/* =========================================================
   22. REFRESH EVERYTHING
========================================================= */

function refreshObservatory() {
    saveGoals();
    saveCategories();

    updateCategoryOptions();
    renderGoals();
    renderLifeWorlds();
    renderCustomCategoryList();
    updateGoalStatistics();
    renderLifeBalance();
    renderPriorityChart();
    renderMonthlyAchievements();
    renderGrowthInsights();

    if (activeWorkspace) {
        renderWorkspaceSummary(activeWorkspace);
        renderWorkspaceFeatures(activeWorkspace);
    }
}

/* =========================================================
   23. INITIALISE
========================================================= */

function initialiseGoals() {

    // Repair older records without deleting existing information.
    bloomGoals = bloomGoals.map(goal => ({
        ...goal,
        id: goal.id || generateId(),
        title: goal.title || "Untitled Goal",
        category: goal.category || DEFAULT_CATEGORIES[0],
        description: goal.description || "",
        deadline: goal.deadline || "",
        duration: goal.duration || "yearly",
        priority: goal.priority || "medium",
        progress: Math.min(
            100,
            Math.max(0, Number(goal.progress || 0))
        ),
        completed: Boolean(goal.completed),
        completedAt: goal.completedAt || null
    }));

    saveGoals();

    // Update weekly goals.
    runWeeklyCarryForward();

    // Connect filters and render the Goals Observatory.
    bindGoalFilters();
    updateCategoryOptions();
    renderGoals();
    renderLifeWorlds();
    renderCustomCategoryList();
    updateGoalStatistics();
    renderLifeBalance();
    renderPriorityChart();
    renderMonthlyAchievements();
    renderGrowthInsights();

    console.log("2027 Bloom Goals Observatory initialized successfully.");
}

// Start the application.
initialiseGoals();
