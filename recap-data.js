
/* =========================================
   2027 BLOOM — RECAP DATA CONNECTION
========================================= */

(() => {
    "use strict";

    const KEYS = {
        goals: "bloom2027Goals",
        dailyHistory: "bloom2027DailyHistory",
        weeklyHistory: "bloom2027WeeklyGoalHistory",
        letters: "bloom2027RecapLetters"
    };

    function read(key, fallback = []) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value ?? fallback;
        } catch {
            return fallback;
        }
    }

    function getCollection(name) {
        try {
            if (window.Bloom?.collection?.all) {
                return Bloom.collection.all(name) || [];
            }
        } catch (error) {
            console.warn(`Could not read ${name}:`, error);
        }

        return [];
    }

    function getData() {
        return {
            goals: read(KEYS.goals),
            dailyHistory: read(KEYS.dailyHistory),
            weeklyHistory: read(KEYS.weeklyHistory),
            journalEntries: getCollection("journalEntries"),
            habits: getCollection("habits"),
            plannerEvents: getCollection("plannerEvents"),
            bucketList: getCollection("bucketList"),
            transactions: getCollection("transactions"),
            letters: read(KEYS.letters)
        };
    }

    function updateNumber(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    function updateRecapStatistics() {
        const data = getData();

        const completedGoals = data.goals.filter(
            goal => goal.completed
        ).length;

        const completedHabits = data.habits.filter(
            habit => Array.isArray(habit.history)
        ).length;

        updateNumber("recap-goals", data.goals.length);
        updateNumber("recap-completed", completedGoals);
        updateNumber("recap-journals", data.journalEntries.length);
        updateNumber("recap-habits", completedHabits);
        updateNumber("recap-planner", data.plannerEvents.length);
        updateNumber("recap-bucket", data.bucketList.length);
        updateNumber("recap-transactions", data.transactions.length);

        const income = data.transactions
            .filter(item => item.type === "income" && item.currency === "KES")
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);

        const expenses = data.transactions
            .filter(item => item.type === "expense" && item.currency === "KES")
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);

        updateNumber("recap-income", `KES ${income.toLocaleString()}`);
        updateNumber("recap-expenses", `KES ${expenses.toLocaleString()}`);
        updateNumber(
            "recap-balance",
            `KES ${(income - expenses).toLocaleString()}`
        );

        console.log("2027 Bloom Recap data connected.", data);
    }

    window.BloomRecapData = {
        getData,
        refresh: updateRecapStatistics
    };

    document.addEventListener(
        "DOMContentLoaded",
        updateRecapStatistics
    );

})();
