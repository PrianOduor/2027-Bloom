
/* ============================================================
   2027 BLOOM — CENTRAL WEBSITE ENGINE
   Version 1.0
   Shared storage, actions, navigation and interactions
============================================================ */

(function () {
    "use strict";

    /* ========================================================
       1. CENTRAL CONFIGURATION
    ======================================================== */

    const Bloom = {};

    Bloom.version = "1.0";

    Bloom.storage = {
        prefix: "bloom2027_",

        save(key, value) {
            try {
                localStorage.setItem(
                    this.prefix + key,
                    JSON.stringify(value)
                );
                return true;
            } catch (error) {
                console.error("Bloom storage error:", error);
                Bloom.notify("Unable to save your information.", "error");
                return false;
            }
        },

        get(key, fallback = null) {
            try {
                const value = localStorage.getItem(
                    this.prefix + key
                );

                return value === null
                    ? fallback
                    : JSON.parse(value);

            } catch (error) {
                console.error("Bloom retrieval error:", error);
                return fallback;
            }
        },

        remove(key) {
            localStorage.removeItem(this.prefix + key);
        },

        clearAll() {
            const keys = Object.keys(localStorage);

            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
        }
    };


    /* ========================================================
       2. UNIQUE IDS
    ======================================================== */

    Bloom.createId = function () {
        return (
            Date.now().toString(36) +
            Math.random().toString(36).slice(2, 9)
        );
    };


    /* ========================================================
       3. UNIVERSAL COLLECTION MANAGEMENT
       Add, edit, delete, retrieve and update records.
    ======================================================== */

    Bloom.collection = {

        all(name) {
            return Bloom.storage.get(name, []);
        },

        find(name, id) {
            return this.all(name).find(
                item => String(item.id) === String(id)
            ) || null;
        },

        add(name, data) {
            const items = this.all(name);

            const item = {
                id: Bloom.createId(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                ...data
            };

            items.push(item);

            if (!Bloom.storage.save(name, items)) {
                return null;
            }

            Bloom.notify("Saved beautifully! ✨", "success");

            return item;
        },

        update(name, id, changes) {
            const items = this.all(name);

            const index = items.findIndex(
                item => String(item.id) === String(id)
            );

            if (index === -1) {
                Bloom.notify("Item not found.", "error");
                return false;
            }

            items[index] = {
                ...items[index],
                ...changes,
                id: items[index].id,
                updatedAt: new Date().toISOString()
            };

            if (!Bloom.storage.save(name, items)) {
                return false;
            }

            Bloom.notify("Changes saved! 💙", "success");

            return items[index];
        },

        delete(name, id) {
            const items = this.all(name);

            const updated = items.filter(
                item => String(item.id) !== String(id)
            );

            if (updated.length === items.length) {
                return false;
            }

            return Bloom.storage.save(name, updated);
        },

        clear(name) {
            Bloom.storage.save(name, []);
        }
    };


    /* ========================================================
       4. NOTIFICATION SYSTEM
    ======================================================== */

    Bloom.notify = function (message, type = "success") {

        let container = document.getElementById(
            "bloom-notifications"
        );

        if (!container) {
            container = document.createElement("div");
            container.id = "bloom-notifications";

            Object.assign(container.style, {
                position: "fixed",
                top: "25px",
                right: "25px",
                zIndex: "99999",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                pointerEvents: "none"
            });

            document.body.appendChild(container);
        }

        const notification = document.createElement("div");

        notification.textContent = message;

        Object.assign(notification.style, {
            padding: "14px 22px",
            borderRadius: "16px",
            background: type === "error"
                ? "rgba(125, 55, 75, 0.94)"
                : "rgba(28, 43, 75, 0.94)",
            color: "#ffffff",
            fontFamily: "DM Sans, sans-serif",
            fontSize: "13px",
            boxShadow: "0 8px 30px rgba(16, 23, 45, 0.2)",
            backdropFilter: "blur(15px)",
            opacity: "0",
            transform: "translateY(-10px)",
            transition: "all 0.3s ease",
            pointerEvents: "auto"
        });

        container.appendChild(notification);

        requestAnimationFrame(() => {
            notification.style.opacity = "1";
            notification.style.transform = "translateY(0)";
        });

        setTimeout(() => {
            notification.style.opacity = "0";
            notification.style.transform = "translateY(-10px)";

            setTimeout(() => notification.remove(), 300);
        }, 3000);
    };


    /* ========================================================
       5. UNIVERSAL BUTTON ACTIONS
    ======================================================== */

    Bloom.actions = {};

    Bloom.registerAction = function (name, callback) {
        if (typeof callback !== "function") {
            console.error("Bloom action must be a function.");
            return;
        }

        Bloom.actions[name] = callback;
    };

    Bloom.runAction = function (name, element) {
        const action = Bloom.actions[name];

        if (!action) {
            console.warn("No Bloom action registered for:", name);
            Bloom.notify("This feature is not connected yet.", "error");
            return;
        }

        try {
            action(element);
        } catch (error) {
            console.error("Bloom action error:", error);
            Bloom.notify("Something went wrong. Please try again.", "error");
        }
    };


    /* ========================================================
       6. BUTTON CLICK LISTENER
       Use data-bloom-action on HTML buttons.
    ======================================================== */

    document.addEventListener("click", function (event) {

        const button = event.target.closest("[data-bloom-action]");

        if (!button) return;

        if (button.disabled) return;

        const actionName = button.dataset.bloomAction;

        Bloom.runAction(actionName, button);
    });


    /* ========================================================
       7. PAGE NAVIGATION
    ======================================================== */

    Bloom.navigate = function (destination) {

        if (!destination) return;

        const safePages = [
            "index.html",
            "goals.html",
            "vision-board.html",
            "journal.html",
            "planner.html",
            "habit tracker.html",
            "finance.html",
            "bucket list.html",
            "pretty.html"
        ];

        const filename = destination.split("/").pop();

        if (!safePages.includes(filename)) {
            console.warn("Unknown Bloom page:", destination);
            return;
        }

        window.location.href = destination;
    };

    document.addEventListener("click", function (event) {

        const link = event.target.closest("[data-bloom-page]");

        if (!link) return;

        event.preventDefault();

        Bloom.navigate(link.dataset.bloomPage);
    });


    /* ========================================================
       8. MODAL SYSTEM
    ======================================================== */

    Bloom.modal = {

        open(id) {
            const modal = document.getElementById(id);

            if (!modal) {
                console.warn("Bloom modal not found:", id);
                return;
            }

            modal.classList.add("active");
            modal.style.display = "flex";

            document.body.classList.add("modal-open");
        },

        close(id) {
            const modal = document.getElementById(id);

            if (!modal) return;

            modal.classList.remove("active");
            modal.style.display = "";

            document.body.classList.remove("modal-open");
        },

        closeAll() {
            document.querySelectorAll(
                ".modal.active, [data-bloom-modal].active"
            ).forEach(modal => {
                modal.classList.remove("active");
                modal.style.display = "";
            });

            document.body.classList.remove("modal-open");
        }
    };

    document.addEventListener("click", function (event) {

        const openButton = event.target.closest(
            "[data-bloom-open-modal]"
        );

        const closeButton = event.target.closest(
            "[data-bloom-close-modal]"
        );

        if (openButton) {
            Bloom.modal.open(
                openButton.dataset.bloomOpenModal
            );
        }

        if (closeButton) {
            Bloom.modal.close(
                closeButton.dataset.bloomCloseModal
            );
        }

        if (
            event.target.matches("[data-bloom-modal]") &&
            event.target.dataset.closeOutside === "true"
        ) {
            Bloom.modal.close(event.target.id);
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            Bloom.modal.closeAll();
        }
    });


    /* ========================================================
       9. UNIVERSAL FORM HANDLER
       Forms can save data into any named collection.
    ======================================================== */

    document.addEventListener("submit", function (event) {

        const form = event.target.closest(
            "[data-bloom-collection]"
        );

        if (!form) return;

        event.preventDefault();

        const collection = form.dataset.bloomCollection;

        const formData = new FormData(form);
        const data = {};

        formData.forEach((value, key) => {
            data[key] = value;
        });

        if (form.dataset.bloomEditId) {

            Bloom.collection.update(
                collection,
                form.dataset.bloomEditId,
                data
            );

            delete form.dataset.bloomEditId;

        } else {

            Bloom.collection.add(collection, data);
        }

        form.reset();

        const modalId = form.dataset.bloomCloseAfter;

        if (modalId) {
            Bloom.modal.close(modalId);
        }

        form.dispatchEvent(
            new CustomEvent("bloom:saved", {
                bubbles: true,
                detail: { collection, data }
            })
        );
    });


    /* ========================================================
       10. UNIVERSAL DELETE HANDLER
    ======================================================== */

    document.addEventListener("click", function (event) {

        const button = event.target.closest(
            "[data-bloom-delete]"
        );

        if (!button) return;

        const collection = button.dataset.bloomDelete;
        const id = button.dataset.id;

        if (!collection || !id) return;

        if (!confirm("Are you sure you want to delete this item?")) {
            return;
        }

        const deleted = Bloom.collection.delete(collection, id);

        if (deleted) {
            Bloom.notify("Item deleted.", "success");

            button.dispatchEvent(
                new CustomEvent("bloom:deleted", {
                    bubbles: true,
                    detail: { collection, id }
                })
            );

            document.dispatchEvent(
                new CustomEvent("bloom:collection-changed", {
                    detail: { collection }
                })
            );
        }
    });


    /* ========================================================
       11. TASK MANAGEMENT
    ======================================================== */

    Bloom.tasks = {

        all() {
            return Bloom.collection.all("tasks");
        },

        add(title, options = {}) {
            if (!title || !title.trim()) {
                Bloom.notify("Please enter a task.", "error");
                return null;
            }

            return Bloom.collection.add("tasks", {
                title: title.trim(),
                completed: false,
                date: options.date || new Date().toISOString().slice(0, 10),
                priority: options.priority || "medium",
                ...options
            });
        },

        complete(id) {
            const task = Bloom.collection.find("tasks", id);

            if (!task) return false;

            return Bloom.collection.update("tasks", id, {
                completed: !task.completed
            });
        },

        delete(id) {
            return Bloom.collection.delete("tasks", id);
        }
    };


    /* ========================================================
       12. HYDRATION TRACKER
    ======================================================== */

    Bloom.hydration = {

        getToday() {
            const today = new Date().toISOString().slice(0, 10);

            const saved = Bloom.storage.get("hydration", {});

            return {
                date: today,
                glasses: saved.date === today ? saved.glasses || 0 : 0
            };
        },

        addGlass() {
            const current = this.getToday();

            current.glasses = Math.min(8, current.glasses + 1);

            Bloom.storage.save("hydration", current);

            Bloom.notify(
                current.glasses === 8
                    ? "Daily hydration goal achieved! 💧"
                    : "Glass of water added! 💙"
            );

            return current;
        },

        removeGlass() {
            const current = this.getToday();

            current.glasses = Math.max(0, current.glasses - 1);

            Bloom.storage.save("hydration", current);

            return current;
        }
    };


    /* ========================================================
       13. MOOD TRACKER
    ======================================================== */

    Bloom.mood = {

        save(mood, note = "") {
            return Bloom.storage.save("dailyMood", {
                mood,
                note,
                date: new Date().toISOString()
            });
        },

        get() {
            return Bloom.storage.get("dailyMood", null);
        }
    };


    /* ========================================================
       14. HABIT TRACKER
    ======================================================== */

    Bloom.habits = {

        all() {
            return Bloom.collection.all("habits");
        },

        add(name) {
            if (!name || !name.trim()) {
                Bloom.notify("Give your habit a name first.", "error");
                return null;
            }

            return Bloom.collection.add("habits", {
                name: name.trim(),
                history: []
            });
        },

        markToday(id) {
            const habit = Bloom.collection.find("habits", id);

            if (!habit) return false;

            const today = new Date().toISOString().slice(0, 10);

            const history = habit.history || [];

            const alreadyMarked = history.includes(today);

            const updatedHistory = alreadyMarked
                ? history.filter(date => date !== today)
                : [...history, today];

            return Bloom.collection.update("habits", id, {
                history: updatedHistory
            });
        },

        delete(id) {
            return Bloom.collection.delete("habits", id);
        }
    };


    /* ========================================================
       15. FINANCE TRACKER
    ======================================================== */

    Bloom.finance = {

        all() {
            return Bloom.collection.all("transactions");
        },

        add(type, amount, description, currency = "KES") {

            const numericAmount = Number(amount);

            if (
                !["income", "expense"].includes(type) ||
                !Number.isFinite(numericAmount) ||
                numericAmount <= 0
            ) {
                Bloom.notify("Enter a valid transaction.", "error");
                return null;
            }

            return Bloom.collection.add("transactions", {
                type,
                amount: numericAmount,
                description: description || "",
                currency,
                date: new Date().toISOString()
            });
        },

        summary(currency = "KES") {

            const transactions = this.all().filter(
                item => item.currency === currency
            );

            const income = transactions
                .filter(item => item.type === "income")
                .reduce((sum, item) => sum + item.amount, 0);

            const expenses = transactions
                .filter(item => item.type === "expense")
                .reduce((sum, item) => sum + item.amount, 0);

            return {
                income,
                expenses,
                balance: income - expenses
            };
        }
    };


    /* ========================================================
       16. BUCKET LIST
    ======================================================== */

    Bloom.bucketList = {

        all() {
            return Bloom.collection.all("bucketList");
        },

        add(title, category = "Personal") {

            if (!title || !title.trim()) {
                Bloom.notify("Enter an experience first.", "error");
                return null;
            }

            return Bloom.collection.add("bucketList", {
                title: title.trim(),
                category,
                completed: false,
                memory: ""
            });
        },

        complete(id) {
            const item = Bloom.collection.find("bucketList", id);

            if (!item) return false;

            return Bloom.collection.update("bucketList", id, {
                completed: !item.completed
            });
        },

        delete(id) {
            return Bloom.collection.delete("bucketList", id);
        }
    };


    /* ========================================================
       17. JOURNAL
    ======================================================== */

    Bloom.journal = {

        all() {
            return Bloom.collection.all("journalEntries");
        },

        add(title, content, category = "Daily Journal") {

            if (!content || !content.trim()) {
                Bloom.notify("Your journal entry is empty.", "error");
                return null;
            }

            return Bloom.collection.add("journalEntries", {
                title: title || "My Journal Entry",
                content,
                category,
                date: new Date().toISOString()
            });
        },

        edit(id, changes) {
            return Bloom.collection.update(
                "journalEntries",
                id,
                changes
            );
        },

        delete(id) {
            return Bloom.collection.delete("journalEntries", id);
        }
    };


    /* ========================================================
       18. VISION BOARD
    ======================================================== */

    Bloom.visionBoard = {

        all() {
            return Bloom.collection.all("visionItems");
        },

        add(title, category, image = "", note = "") {

            if (!title || !title.trim()) {
                Bloom.notify("Give your dream a title.", "error");
                return null;
            }

            return Bloom.collection.add("visionItems", {
                title: title.trim(),
                category,
                image,
                note
            });
        },

        edit(id, changes) {
            return Bloom.collection.update(
                "visionItems",
                id,
                changes
            );
        },

        delete(id) {
            return Bloom.collection.delete("visionItems", id);
        }
    };


    /* ========================================================
       19. PLANNER
    ======================================================== */

    Bloom.planner = {

        all() {
            return Bloom.collection.all("plannerEvents");
        },

        add(title, date, time = "", type = "task", notes = "") {

            if (!title || !title.trim() || !date) {
                Bloom.notify("Enter an event title and date.", "error");
                return null;
            }

            return Bloom.collection.add("plannerEvents", {
                title: title.trim(),
                date,
                time,
                type,
                notes,
                completed: false
            });
        },

        edit(id, changes) {
            return Bloom.collection.update(
                "plannerEvents",
                id,
                changes
            );
        },

        delete(id) {
            return Bloom.collection.delete("plannerEvents", id);
        }
    };


    /* ========================================================
       20. DASHBOARD STATISTICS
    ======================================================== */

    Bloom.dashboard = {

        getStats() {

            const tasks = Bloom.tasks.all();
            const habits = Bloom.habits.all();
            const goals = Bloom.storage.get("bloom2027Goals", []);

            return {
                totalTasks: tasks.length,
                completedTasks: tasks.filter(
                    task => task.completed
                ).length,

                totalHabits: habits.length,

                totalGoals: goals.length,

                completedGoals: goals.filter(
                    goal => goal.completed
                ).length
            };
        },

        update() {

            const stats = this.getStats();

            const elements = {
                "dashboard-total-tasks": stats.totalTasks,
                "dashboard-completed-tasks": stats.completedTasks,
                "dashboard-total-habits": stats.totalHabits,
                "dashboard-total-goals": stats.totalGoals,
                "dashboard-completed-goals": stats.completedGoals
            };

            Object.entries(elements).forEach(([id, value]) => {
                const element = document.getElementById(id);

                if (element) {
                    element.textContent = value;
                }
            });

            document.dispatchEvent(
                new CustomEvent("bloom:dashboard-updated", {
                    detail: stats
                })
            );

            return stats;
        }
    };


    /* ========================================================
       21. SAFE HTML HELPER
    ======================================================== */

    Bloom.escapeHTML = function (value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    };


    /* ========================================================
       22. UNIVERSAL CONFIRMATION
    ======================================================== */

    Bloom.confirm = function (message) {
        return window.confirm(message || "Are you sure?");
    };


    /* ========================================================
       23. INITIALISE ENGINE
    ======================================================== */

    function initialise() {

        console.log(
            "%c2027 BLOOM ENGINE READY ✧",
            "color:#8fb5e8;font-size:16px;font-weight:bold;"
        );

        Bloom.dashboard.update();

        document.dispatchEvent(
            new CustomEvent("bloom:ready")
        );
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialise);
    } else {
        initialise();
    }


    /* ========================================================
       24. MAKE ENGINE AVAILABLE TO ALL PAGE SCRIPTS
    ======================================================== */

    window.Bloom = Bloom;

})();
