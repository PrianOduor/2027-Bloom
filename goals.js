
/* =========================================================
   2027 BLOOM — GOALS OBSERVATORY
   Complete JavaScript
========================================================= */


/* =========================================================
   1. STORAGE AND DEFAULT DATA
========================================================= */

const GOALS_STORAGE_KEY = "bloom2027Goals";
const CATEGORIES_STORAGE_KEY = "bloom2027Categories";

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
        console.error(`Could not load ${key}:`, error);
        return fallback;
    }
}

let bloomGoals = loadFromStorage(GOALS_STORAGE_KEY, []);
let customCategories = loadFromStorage(CATEGORIES_STORAGE_KEY, []);

if (!Array.isArray(bloomGoals)) bloomGoals = [];
if (!Array.isArray(customCategories)) customCategories = [];

let currentCategory = "all";
let currentDuration = "all";
let currentPriority = "all";
let editingGoalId = null;


/* =========================================================
   2. HTML ELEMENTS
========================================================= */

const goalForm = document.getElementById("goal-form");
const goalModal = document.getElementById("goal-modal");
const goalGrid = document.getElementById("goal-grid");

const categoryForm = document.getElementById("category-form");
const categorySelect = document.getElementById("goal-category");

const durationFilter = document.getElementById("duration-filter");
const priorityFilter = document.getElementById("priority-filter");

const newCategoryInput = document.getElementById("new-category-name");


/* =========================================================
   3. STORAGE FUNCTIONS
========================================================= */

function saveGoals() {
    localStorage.setItem(
        GOALS_STORAGE_KEY,
        JSON.stringify(bloomGoals)
    );
}

function saveCategories() {
    localStorage.setItem(
        CATEGORIES_STORAGE_KEY,
        JSON.stringify(customCategories)
    );
}

function getAllCategories() {
    return [...DEFAULT_CATEGORIES, ...customCategories];
}

function generateId() {
    return Date.now().toString() + Math.random().toString(36).slice(2, 8);
}


/* =========================================================
   4. DATE FUNCTIONS
========================================================= */

function formatDate(dateString) {
    if (!dateString) return "No deadline";

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "No deadline";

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

    return Math.ceil(
        (deadline.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
    );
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
   5. CATEGORY DROPDOWN
========================================================= */

function updateCategoryOptions() {
    if (!categorySelect) return;

    const previousValue = categorySelect.value;

    categorySelect.innerHTML = `
        <option value="">Choose a Life World</option>
    `;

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
    categoryForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = newCategoryInput?.value.trim();

        if (!name) {
            alert("Please enter a name for your new Life World.");
            return;
        }

        const exists = getAllCategories().some(
            category => category.toLowerCase() === name.toLowerCase()
        );

        if (exists) {
            alert("This Life World already exists.");
            return;
        }

        customCategories.push(name);

        saveCategories();

        if (newCategoryInput) {
            newCategoryInput.value = "";
        }

        updateCategoryOptions();
        refreshObservatory();
    });
}

function renderCustomCategoryList() {
    const container = document.getElementById("custom-category-list");

    if (!container) return;

    container.innerHTML = "";

    if (customCategories.length === 0) {
        container.innerHTML = `
            <p class="empty-category-message">
                Your custom Life Worlds will appear here ✧
            </p>
        `;
        return;
    }

    customCategories.forEach(category => {
        const item = document.createElement("div");
        item.className = "custom-category-item";

        const name = document.createElement("span");
        name.textContent = "✧ " + category;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", `Delete ${category}`);

        removeButton.addEventListener("click", function () {
            const hasGoals = bloomGoals.some(
                goal => goal.category === category
            );

            if (hasGoals) {
                alert(
                    "This Life World contains goals. Move or delete those goals before removing it."
                );
                return;
            }

            if (!confirm(`Are you sure you want to delete "${category}"?`)) {
                return;
            }

            customCategories = customCategories.filter(
                item => item !== category
            );

            saveCategories();
            updateCategoryOptions();
            refreshObservatory();
        });

        item.append(name, removeButton);
        container.appendChild(item);
    });
}


/* =========================================================
   7. MODAL FUNCTIONS
========================================================= */

function openGoalModal(goal = null) {
    if (!goalModal || !goalForm) return;

    goalForm.reset();

    editingGoalId = goal ? goal.id : null;

    const modalTitle = document.getElementById("goal-modal-title");
    const submitButton = goalForm.querySelector(
        'button[type="submit"]'
    );

    if (goal) {
        if (modalTitle) modalTitle.textContent = "Edit Your Dream";
        if (submitButton) submitButton.textContent = "Save Changes";

        setFieldValue("goal-title", goal.title);
        setFieldValue("goal-description", goal.description || "");
        setFieldValue("goal-category", goal.category);
        setFieldValue("goal-deadline", goal.deadline || "");
        setFieldValue("goal-priority", goal.priority || "medium");
        setFieldValue("goal-progress", goal.progress ?? 0);
    } else {
        if (modalTitle) modalTitle.textContent = "Create a New Dream";
        if (submitButton) submitButton.textContent = "Save My Goal";

        setFieldValue("goal-progress", 0);
    }

    goalModal.classList.add("active");
    goalModal.style.display = "flex";
    document.body.classList.add("modal-open");
}

function closeGoalModal() {
    if (!goalModal) return;

    goalModal.classList.remove("active");
    goalModal.style.display = "";
    document.body.classList.remove("modal-open");

    editingGoalId = null;

    if (goalForm) goalForm.reset();
}

function setFieldValue(id, value) {
    const element = document.getElementById(id);

    if (element) element.value = value;
}

function bindClick(id, callback) {
    const element = document.getElementById(id);

    if (element) {
        element.addEventListener("click", callback);
    }
}

bindClick("add-goal-btn", () => openGoalModal());
bindClick("open-goal-modal", () => openGoalModal());
bindClick("close-goal-modal", closeGoalModal);
bindClick("cancel-goal", closeGoalModal);

if (goalModal) {
    goalModal.addEventListener("click", function (event) {
        if (event.target === goalModal) {
            closeGoalModal();
        }
    });
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && goalModal?.classList.contains("active")) {
        closeGoalModal();
    }
});


/* =========================================================
   8. CREATE AND EDIT GOALS
========================================================= */

if (goalForm) {
    goalForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const title = document.getElementById("goal-title")?.value.trim();
        const description =
            document.getElementById("goal-description")?.value.trim() || "";

        const category =
            document.getElementById("goal-category")?.value;

        const deadline =
            document.getElementById("goal-deadline")?.value || "";

        const priority =
            document.getElementById("goal-priority")?.value || "medium";

        const progressInput =
            document.getElementById("goal-progress");

        const progress = Math.min(
            100,
            Math.max(0, Number(progressInput?.value || 0))
        );

        if (!title) {
            alert("Please give your goal a title.");
            return;
        }

        if (!category) {
            alert("Please choose a Life World.");
            return;
        }

        if (editingGoalId) {
            const goal = bloomGoals.find(
                item => item.id === editingGoalId
            );

            if (goal) {
                goal.title = title;
                goal.description = description;
                goal.category = category;
                goal.deadline = deadline;
                goal.priority = priority;
                goal.progress = progress;

                if (progress === 100) {
                    goal.completed = true;
                }
            }
        } else {
            bloomGoals.push({
                id: generateId(),
                title,
                description,
                category,
                deadline,
                priority,
                progress,
                completed: progress === 100,
                createdAt: new Date().toISOString()
            });
        }

        saveGoals();
        closeGoalModal();
        refreshObservatory();
    });
}


/* =========================================================
   9. FILTERING GOALS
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
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        filtered = filtered.filter(goal => {
            if (!goal.deadline) return false;

            const deadline = new Date(goal.deadline + "T00:00:00");
            const days = Math.ceil(
                (deadline - today) / (1000 * 60 * 60 * 24)
            );

            if (currentDuration === "week") {
                return days >= 0 && days <= 7;
            }

            if (currentDuration === "month") {
                return days >= 0 && days <= 30;
            }

            if (currentDuration === "overdue") {
                return days < 0 && !goal.completed;
            }

            return true;
        });
    }

    return filtered;
}

if (durationFilter) {
    durationFilter.addEventListener("change", function () {
        currentDuration = this.value || "all";
        renderGoals();
    });
}

if (priorityFilter) {
    priorityFilter.addEventListener("change", function () {
        currentPriority = this.value || "all";
        renderGoals();
    });
}


/* =========================================================
   10. GOAL CARDS
========================================================= */

function renderGoals() {
    if (!goalGrid) return;

    const goals = getFilteredGoals();

    goalGrid.innerHTML = "";

    if (goals.length === 0) {
        goalGrid.innerHTML = `
            <div class="empty-goals-message">
                <div class="empty-goals-icon">✧</div>
                <h3>Your dream space is waiting</h3>
                <p>Every beautiful achievement begins with one little step.</p>
                <p>Add a goal and begin your becoming era.</p>
            </div>
        `;
        return;
    }

    goals.forEach(goal => {
        const card = document.createElement("article");

        card.className = "goal-card";

        if (goal.completed) {
            card.classList.add("completed");
        }

        const progress = goal.completed
            ? 100
            : Math.min(100, Math.max(0, Number(goal.progress || 0)));

        const priority = ["low", "medium", "high"].includes(goal.priority)
            ? goal.priority
            : "medium";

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
                <div class="goal-progress-fill"
                     style="width: ${progress}%"></div>
            </div>

            <div class="goal-card-actions">
                <button type="button" data-action="edit">
                    Edit
                </button>

                <button type="button" data-action="complete">
                    ${goal.completed ? "Reopen" : "Complete"}
                </button>

                <button type="button" data-action="delete">
                    Delete
                </button>
            </div>
        `;

        card.querySelectorAll("[data-action]").forEach(button => {
            button.addEventListener("click", function () {
                const action = this.dataset.action;

                if (action === "edit") editGoal(goal.id);
                if (action === "complete") toggleGoalCompletion(goal.id);
                if (action === "delete") deleteGoal(goal.id);
            });
        });

        goalGrid.appendChild(card);
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}


/* =========================================================
   11. EDIT, COMPLETE AND DELETE
========================================================= */

function editGoal(id) {
    const goal = bloomGoals.find(item => item.id === id);

    if (!goal) return;

    openGoalModal(goal);
}

function toggleGoalCompletion(id) {
    const goal = bloomGoals.find(item => item.id === id);

    if (!goal) return;

    goal.completed = !goal.completed;
    goal.progress = goal.completed ? 100 : 0;

    saveGoals();
    refreshObservatory();
}

function deleteGoal(id) {
    const goal = bloomGoals.find(item => item.id === id);

    if (!goal) return;

    if (!confirm(`Delete "${goal.title}" from your goals?`)) {
        return;
    }

    bloomGoals = bloomGoals.filter(item => item.id !== id);

    saveGoals();
    refreshObservatory();
}


/* =========================================================
   12. LIFE WORLDS
========================================================= */

function renderLifeWorlds() {
    const container = document.getElementById("life-worlds-grid");

    if (!container) return;

    const symbols = ["🎓", "💎", "🕊️", "🦋", "♡", "🌷"];

    container.innerHTML = "";

    getAllCategories().forEach((category, index) => {
        const goals = bloomGoals.filter(
            goal => goal.category === category
        );

        const completed = goals.filter(
            goal => goal.completed
        ).length;

        const progress = goals.length
            ? Math.round(
                goals.reduce(
                    (sum, goal) => sum +
                        (goal.completed ? 100 : Number(goal.progress || 0)),
                    0
                ) / goals.length
            )
            : 0;

        const card = document.createElement("div");
        card.className = "life-world-card";

        card.innerHTML = `
            <div class="world-symbol">
                ${symbols[index % symbols.length]}
            </div>

            <h3>${escapeHTML(category)}</h3>

            <p class="world-count">
                ${goals.length} ${goals.length === 1 ? "goal" : "goals"}
                · ${completed} completed
            </p>

            <div class="world-progress-track">
                <div class="world-progress-fill"
                     style="width: ${progress}%"></div>
            </div>

            <div class="world-percentage">${progress}%</div>

            <button type="button" class="world-explore-button">
                Explore this world ✧
            </button>
        `;

        card.querySelector("button").addEventListener("click", function () {
            currentCategory = category;

            const projectUniverse = document.getElementById(
                "project-universe"
            );

            renderGoals();

            projectUniverse?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        container.appendChild(card);
    });
}


/* =========================================================
   13. GOAL STATISTICS
========================================================= */

function updateGoalStatistics() {
    const total = bloomGoals.length;

    const completed = bloomGoals.filter(
        goal => goal.completed
    ).length;

    const active = total - completed;

    const averageProgress = total
        ? Math.round(
            bloomGoals.reduce(
                (sum, goal) => sum +
                    (goal.completed ? 100 : Number(goal.progress || 0)),
                0
            ) / total
        )
        : 0;

    setText("total-goals", total);
    setText("total-goals-count", total);

    setText("completed-goals", completed);
    setText("goals-completed", completed);

    setText("active-goals", active);
    setText("goals-in-progress", active);

    setText("overall-progress", averageProgress + "%");
    setText("goal-progress-percentage", averageProgress + "%");

    const ring = document.getElementById("overall-progress-ring");

    if (ring) {
        ring.style.setProperty("--progress", averageProgress);
        ring.style.background =
            `conic-gradient(#8fb5e8 ${averageProgress}%, #e7edf7 ${averageProgress}%)`;
    }
}

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


/* =========================================================
   14. LIFE BALANCE OBSERVATORY
========================================================= */

function renderLifeBalance() {
    const container = document.getElementById("life-balance-chart");

    if (!container) return;

    container.innerHTML = "";

    getAllCategories().forEach(category => {
        const goals = bloomGoals.filter(
            goal => goal.category === category
        );

        const progress = goals.length
            ? Math.round(
                goals.reduce(
                    (sum, goal) => sum +
                        (goal.completed ? 100 : Number(goal.progress || 0)),
                    0
                ) / goals.length
            )
            : 0;

        const row = document.createElement("div");
        row.className = "life-balance-row";

        row.innerHTML = `
            <div class="life-balance-heading">
                <span>${escapeHTML(category)}</span>
                <strong>${progress}%</strong>
            </div>

            <div class="life-balance-track">
                <div class="life-balance-fill"
                     style="width: ${progress}%"></div>
            </div>
        `;

        container.appendChild(row);
    });
}


/* =========================================================
   15. PRIORITY CHART
========================================================= */

function renderPriorityChart() {
    const container = document.getElementById("priority-chart");

    if (!container) return;

    const priorities = [
        { name: "High", value: "high" },
        { name: "Medium", value: "medium" },
        { name: "Low", value: "low" }
    ];

    const total = bloomGoals.length;

    container.innerHTML = "";

    priorities.forEach(priority => {
        const count = bloomGoals.filter(
            goal => (goal.priority || "medium") === priority.value
        ).length;

        const percentage = total
            ? Math.round((count / total) * 100)
            : 0;

        const row = document.createElement("div");
        row.className = "priority-chart-row";

        row.innerHTML = `
            <div class="priority-chart-heading">
                <span>${priority.name} Priority</span>
                <strong>${count}</strong>
            </div>

            <div class="priority-chart-track">
                <div class="priority-chart-fill ${priority.value}"
                     style="width: ${percentage}%"></div>
            </div>
        `;

        container.appendChild(row);
    });
}


/* =========================================================
   16. MONTHLY ACHIEVEMENTS
========================================================= */

function renderMonthlyAchievements() {
    const container = document.getElementById("monthly-achievements");

    if (!container) return;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const completedThisMonth = bloomGoals.filter(goal => {
        if (!goal.completed || !goal.completedAt) return false;

        const date = new Date(goal.completedAt);

        return (
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
        );
    });

    container.innerHTML = "";

    if (completedThisMonth.length === 0) {
        container.innerHTML = `
            <div class="empty-achievements">
                <span>✧</span>
                <p>Your monthly victories will bloom here.</p>
            </div>
        `;
        return;
    }

    completedThisMonth.forEach(goal => {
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


/* =========================================================
   17. GROWTH INSIGHTS
========================================================= */

function renderGrowthInsights() {
    const container = document.getElementById("growth-insights");

    if (!container) return;

    const total = bloomGoals.length;

    const completed = bloomGoals.filter(
        goal => goal.completed
    ).length;

    const highPriority = bloomGoals.filter(
        goal => goal.priority === "high" && !goal.completed
    ).length;

    const overdue = bloomGoals.filter(goal => {
        return (
            !goal.completed &&
            goal.deadline &&
            getDaysRemaining(goal.deadline) < 0
        );
    }).length;

    let message = "";

    if (total === 0) {
        message = "Your next chapter starts with a dream. Add your first goal and begin building your future.";
    } else if (completed === total) {
        message = "Look at you, gorgeous! Every goal you've added has been completed. Keep dreaming bigger.";
    } else if (overdue > 0) {
        message = `You have ${overdue} overdue ${overdue === 1 ? "goal" : "goals"}. Give yourself grace, review your deadlines, and make a fresh plan.`;
    } else if (highPriority > 0) {
        message = `You have ${highPriority} high-priority ${highPriority === 1 ? "goal" : "goals"}. Focus on the most important steps first.`;
    } else {
        message = `You've completed ${completed} out of ${total} goals. Every small step is part of your becoming era.`;
    }

    container.textContent = message;
}


/* =========================================================
   18. RESET FILTERS
========================================================= */

function resetGoalFilters() {
    currentCategory = "all";
    currentDuration = "all";
    currentPriority = "all";

    if (durationFilter) durationFilter.value = "all";
    if (priorityFilter) priorityFilter.value = "all";

    renderGoals();
}

bindClick("show-all-goals", resetGoalFilters);
bindClick("all-life-worlds", resetGoalFilters);


/* =========================================================
   19. COMPLETION DATE TRACKING
========================================================= */

// Ensure completion dates exist for goals completed through this script.
const originalToggleGoalCompletion = toggleGoalCompletion;

// Completion date is saved whenever a goal is completed.
function completeGoal(id) {
    const goal = bloomGoals.find(item => item.id === id);

    if (!goal) return;

    goal.completed = true;
    goal.progress = 100;
    goal.completedAt = new Date().toISOString();

    saveGoals();
    refreshObservatory();
}


/* =========================================================
   20. REFRESH ALL OBSERVATORY SECTIONS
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
}


/* =========================================================
   21. INITIAL PAGE LOAD
========================================================= */

function initialiseGoals() {
    // Repair older goal records without deleting saved data.
    bloomGoals = bloomGoals.map(goal => ({
        ...goal,
        id: goal.id || generateId(),
        title: goal.title || "Untitled Goal",
        category: goal.category || DEFAULT_CATEGORIES[0],
        description: goal.description || "",
        deadline: goal.deadline || "",
        priority: goal.priority || "medium",
        progress: Math.min(
            100,
            Math.max(0, Number(goal.progress || 0))
        ),
        completed: Boolean(goal.completed),
        completedAt: goal.completedAt || null
    }));

    saveGoals();

    updateCategoryOptions();
    renderGoals();
    renderLifeWorlds();
    renderCustomCategoryList();
    updateGoalStatistics();
    renderLifeBalance();
    renderPriorityChart();
    renderMonthlyAchievements();
    renderGrowthInsights();
}

initialiseGoals();
