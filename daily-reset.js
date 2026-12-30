
/* ==========================================
   2027 BLOOM — AUTOMATIC DAILY RESET
   Timezone: Africa/Nairobi (EAT)
========================================== */

(() => {
    "use strict";

    const KEYS = {
        lastDate: "bloom2027LastDashboardDate",
        history: "bloom2027DailyHistory",
        tasks: "bloom2027DashboardTasks",
        mood: "bloom2027DashboardMood",
        water: "bloom2027DashboardWater"
    };

    // Always calculate the date using Kenya time.
    function getKenyaDate() {
        const parts = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Africa/Nairobi",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date());

        const values = {};

        parts.forEach(part => {
            values[part.type] = part.value;
        });

        return `${values.year}-${values.month}-${values.day}`;
    }

    function read(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch {
            return fallback;
        }
    }

    function save(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    // Preserve the previous day's information.
    function archivePreviousDay(previousDate) {
        const history = read(KEYS.history, []);

        const alreadyArchived = history.some(
            day => day.date === previousDate
        );

        if (alreadyArchived) return;

        const snapshot = {
            date: previousDate,
            archivedAt: new Date().toISOString(),

            priorities: read(KEYS.tasks, []),
            mood: read(KEYS.mood, null),
            hydration: read(KEYS.water, 0)
        };

        history.push(snapshot);
        save(KEYS.history, history);
    }

    function resetDashboard() {
        const today = getKenyaDate();
        const previousDate = localStorage.getItem(KEYS.lastDate);

        // First installation: preserve existing dashboard data.
        if (!previousDate) {
            localStorage.setItem(KEYS.lastDate, today);
            return;
        }

        // Nothing to reset if it is still the same day.
        if (previousDate === today) return;

        // Archive yesterday before resetting today's widgets.
        archivePreviousDay(previousDate);

        // Start a fresh day.
        save(KEYS.tasks, []);
        save(KEYS.mood, null);
        save(KEYS.water, 0);

        localStorage.setItem(KEYS.lastDate, today);

        console.log("2027 Bloom: Daily dashboard refreshed.");

        // Notify other app scripts that the day has changed.
        window.dispatchEvent(
            new CustomEvent("bloom:daily-reset", {
                detail: {
                    previousDate,
                    currentDate: today
                }
            })
        );
    }

    resetDashboard();

    // Make the current date available to other dashboard scripts.
    window.BloomDaily = {
        getToday: getKenyaDate,
        getHistory: () => read(KEYS.history, [])
    };

})();
