
/* ==========================================
   2027 BLOOM — FINANCE GARDEN
========================================== */

const FINANCE_KEY = "bloomFinanceGardenV1";

let financeData = JSON.parse(localStorage.getItem(FINANCE_KEY)) || {
    transactions: [],
    budgets: [],
    goals: []
};

let incomeExpenseChart = null;
let expenseChart = null;
let savingsChart = null;
let accountChart = null;

let calendarDate = new Date();

const $ = id => document.getElementById(id);

const currencySymbols = {
    KES: "KSh",
    USD: "$"
};

const chartColors = [
    "#A9C5E8",
    "#D5B7D7",
    "#E9A9CA",
    "#C7B99A",
    "#A8D8C5",
    "#8D9FE8",
    "#C4B5FD",
    "#F3C6A8"
];


/* ==========================================
   SAVE DATA
========================================== */

function saveFinanceData() {
    localStorage.setItem(FINANCE_KEY, JSON.stringify(financeData));
}


/* ==========================================
   FILTERS
========================================== */

function getFilteredTransactions() {
    const account = $("accountFilter").value;
    const currency = $("currencyFilter").value;
    const year = $("yearFilter").value;

    return financeData.transactions.filter(transaction => {
        const accountMatch =
            account === "all" || transaction.account === account;

        const currencyMatch =
            transaction.currency === currency;

        const yearMatch =
            transaction.date.startsWith(year);

        return accountMatch && currencyMatch && yearMatch;
    });
}

function getCurrentCurrency() {
    return $("currencyFilter").value;
}

function getSymbol(currency = getCurrentCurrency()) {
    return currencySymbols[currency] || currency;
}

function formatMoney(amount, currency = getCurrentCurrency()) {
    return `${getSymbol(currency)} ${Number(amount).toLocaleString("en-KE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}


/* ==========================================
   FALLING COINS
========================================== */

function createCoinRain() {
    const container = $("coinRain");

    if (!container) return;

    const dollarBills = ["💵", "💸"];

    for (let i = 0; i < 24; i++) {
        const coin = document.createElement("span");

        coin.className = "coin";
        coin.textContent = dollarBills[
    Math.floor(Math.random() * dollarBills.length)
];

        coin.style.left = Math.random() * 100 + "%";
        coin.style.animationDuration = (7 + Math.random() * 12) + "s";
        coin.style.animationDelay = (Math.random() * 12) + "s";
        coin.style.fontSize = (13 + Math.random() * 15) + "px";

        container.appendChild(coin);
    }
}


/* ==========================================
   FINANCIAL OVERVIEW
========================================== */

function renderOverview() {
    const transactions = getFilteredTransactions();

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const account = $("accountFilter").value;
    const currency = getCurrentCurrency();

    const savings = financeData.goals
        .filter(goal =>
            goal.currency === currency &&
            (account === "all" || goal.account === account)
        )
        .reduce((sum, goal) => sum + Number(goal.current), 0);

    $("totalIncome").textContent = formatMoney(income);
    $("totalExpenses").textContent = formatMoney(expenses);
    $("totalSavings").textContent = formatMoney(savings);
    $("totalBalance").textContent = formatMoney(income - expenses);
}


/* ==========================================
   TRANSACTIONS
========================================== */

function renderTransactions() {
    const transactions = getFilteredTransactions()
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date));

    const list = $("transactionList");

    list.innerHTML = "";

    $("emptyTransactions").style.display =
        transactions.length ? "none" : "block";

    transactions.forEach(transaction => {
        const row = document.createElement("tr");

        const amountClass =
            transaction.type === "income" ? "income-text" : "expense-text";

        const sign =
            transaction.type === "income" ? "+" : "-";

        const description = transaction.description || "No description";

        const details = [
            transaction.category,
            transaction.account === "business" && transaction.businessName
                ? transaction.businessName
                : transaction.account
        ].join(" · ");

        row.innerHTML = `
            <td>${transaction.date}</td>
            <td>
                <strong>${escapeHTML(description)}</strong><br>
                <small>${escapeHTML(details)}</small>
            </td>
            <td>${transaction.type}</td>
            <td class="${amountClass}">
                ${sign}${formatMoney(transaction.amount, transaction.currency)}
            </td>
            <td>
                <button class="delete-button"
                    data-delete-transaction="${transaction.id}"
                    aria-label="Delete transaction">×</button>
            </td>
        `;

        list.appendChild(row);
    });
}

$("transactionForm").addEventListener("submit", event => {
    event.preventDefault();

    const amount = Number($("transactionAmount").value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const account = $("transactionAccount").value;

    const transaction = {
        id: crypto.randomUUID(),
        type: $("transactionType").value,
        account,
        businessName: account === "business"
            ? $("businessName").value.trim()
            : "",
        currency: $("transactionCurrency").value,
        amount,
        category: $("transactionCategory").value,
        date: $("transactionDate").value,
        description: $("transactionDescription").value.trim()
    };

    if (!transaction.date) {
        alert("Please select a date.");
        return;
    }

    financeData.transactions.push(transaction);

    saveFinanceData();
    refreshFinance();

    event.target.reset();
    $("transactionDate").value = getLocalDate();
});


/* ==========================================
   DELETE TRANSACTIONS
========================================== */

$("transactionList").addEventListener("click", event => {
    const button = event.target.closest("[data-delete-transaction]");

    if (!button) return;

    const id = button.dataset.deleteTransaction;

    if (!confirm("Delete this transaction?")) return;

    financeData.transactions = financeData.transactions.filter(
        transaction => transaction.id !== id
    );

    saveFinanceData();
    refreshFinance();
});


/* ==========================================
   BUDGETS
========================================== */

function getBudgetSpent(budget) {
    const now = new Date();

    const month = now.toISOString().slice(0, 7);

    return financeData.transactions
        .filter(transaction =>
            transaction.type === "expense" &&
            transaction.account === budget.account &&
            transaction.currency === budget.currency &&
            transaction.category.toLowerCase() === budget.name.toLowerCase() &&
            transaction.date.startsWith(month) &&
            (!budget.businessName ||
                transaction.businessName === budget.businessName)
        )
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);
}

function renderBudgets() {
    const list = $("budgetList");

    list.innerHTML = "";

    const account = $("accountFilter").value;
    const currency = getCurrentCurrency();

    const budgets = financeData.budgets.filter(budget =>
        budget.currency === currency &&
        (account === "all" || budget.account === account)
    );

    if (!budgets.length) {
        list.innerHTML = `<p class="empty-message">Your budget garden is waiting to bloom. ✧</p>`;
        return;
    }

    budgets.forEach(budget => {
        const spent = getBudgetSpent(budget);
        const limit = Number(budget.limit);
        const percent = limit > 0 ? spent / limit * 100 : 0;
        const width = Math.min(percent, 100);

        const item = document.createElement("div");
        item.className = "progress-item";

        item.innerHTML = `
            <div class="progress-top">
                <strong>${escapeHTML(budget.name)}</strong>
                <span>${formatMoney(spent, budget.currency)} / ${formatMoney(limit, budget.currency)}</span>
            </div>

            <div class="progress-track">
                <div class="progress-fill ${percent > 100 ? "over-budget" : ""}"
                     style="width:${width}%"></div>
            </div>

            <small>
                ${percent > 100
                    ? "⚠ You have exceeded this budget."
                    : `${Math.round(percent)}% of your budget used.`}
            </small>

            <button class="item-delete"
                data-delete-budget="${budget.id}">Delete</button>
        `;

        list.appendChild(item);
    });
}

$("budgetForm").addEventListener("submit", event => {
    event.preventDefault();

    const limit = Number($("budgetLimit").value);

    if (!Number.isFinite(limit) || limit <= 0) {
        alert("Enter a valid budget limit.");
        return;
    }

    financeData.budgets.push({
        id: crypto.randomUUID(),
        name: $("budgetName").value.trim(),
        limit,
        account: $("budgetAccount").value,
        currency: $("budgetCurrency").value
    });

    saveFinanceData();
    refreshFinance();
    event.target.reset();
});

$("budgetList").addEventListener("click", event => {
    const button = event.target.closest("[data-delete-budget]");

    if (!button) return;

    financeData.budgets = financeData.budgets.filter(
        budget => budget.id !== button.dataset.deleteBudget
    );

    saveFinanceData();
    refreshFinance();
});


/* ==========================================
   SAVINGS GOALS
========================================== */

function renderSavings() {
    const list = $("savingsList");

    list.innerHTML = "";

    const account = $("accountFilter").value;
    const currency = getCurrentCurrency();

    const goals = financeData.goals.filter(goal =>
        goal.currency === currency &&
        (account === "all" || goal.account === account)
    );

    if (!goals.length) {
        list.innerHTML = `<p class="empty-message">Your dreams are waiting for their first deposit. ♡</p>`;
        return;
    }

    goals.forEach(goal => {
        const target = Number(goal.target);
        const current = Number(goal.current);
        const percent = target > 0 ? current / target * 100 : 0;

        const item = document.createElement("div");

        item.className = "progress-item";

        item.innerHTML = `
            <div class="progress-top">
                <strong>${escapeHTML(goal.name)}</strong>
                <span>${Math.round(percent)}%</span>
            </div>

            <div class="progress-track">
                <div class="progress-fill"
                     style="width:${Math.min(percent, 100)}%"></div>
            </div>

            <small>
                ${formatMoney(current, goal.currency)}
                saved of
                ${formatMoney(target, goal.currency)}
            </small>

            <button class="item-delete"
                data-delete-goal="${goal.id}">Delete</button>
        `;

        list.appendChild(item);
    });
}

$("savingsForm").addEventListener("submit", event => {
    event.preventDefault();

    const target = Number($("savingsTarget").value);
    const current = Number($("savingsCurrent").value);

    if (!Number.isFinite(target) || target <= 0 ||
        !Number.isFinite(current) || current < 0) {
        alert("Please enter valid savings amounts.");
        return;
    }

    financeData.goals.push({
        id: crypto.randomUUID(),
        name: $("savingsName").value.trim(),
        target,
        current,
        account: $("savingsAccount").value,
        currency: $("savingsCurrency").value
    });

    saveFinanceData();
    refreshFinance();
    event.target.reset();
});

$("savingsList").addEventListener("click", event => {
    const button = event.target.closest("[data-delete-goal]");

    if (!button) return;

    financeData.goals = financeData.goals.filter(
        goal => goal.id !== button.dataset.deleteGoal
    );

    saveFinanceData();
    refreshFinance();
});


/* ==========================================
   CHART HELPERS
========================================== */

function createChart(id, type, data, options = {}) {
    const canvas = $(id);

    if (!canvas) return null;

    return new Chart(canvas, {
        type,
        data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#D5E5FA",
                        padding: 16,
                        usePointStyle: true
                    }
                }
            },
            ...options
        }
    });
}

function destroyChart(chart) {
    if (chart) chart.destroy();
}


/* ==========================================
   INCOME VS EXPENSES CHART
========================================== */

function renderIncomeExpenseChart() {
    destroyChart(incomeExpenseChart);

    const transactions = getFilteredTransactions();
    const year = $("yearFilter").value;

    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const income = Array(12).fill(0);
    const expenses = Array(12).fill(0);

    transactions.forEach(transaction => {
        const month = Number(transaction.date.slice(5, 7)) - 1;

        if (month < 0 || month > 11) return;

        if (transaction.type === "income") {
            income[month] += Number(transaction.amount);
        } else {
            expenses[month] += Number(transaction.amount);
        }
    });

    incomeExpenseChart = createChart(
        "incomeExpenseChart",
        "bar",
        {
            labels: months,
            datasets: [
                {
                    label: "Income",
                    data: income,
                    backgroundColor: "#A9C5E8",
                    borderRadius: 7
                },
                {
                    label: "Expenses",
                    data: expenses,
                    backgroundColor: "#E9A9CA",
                    borderRadius: 7
                }
            ]
        },
        {
            scales: {
                x: {
                    ticks: { color: "#B3C1D7" },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#B3C1D7" },
                    grid: { color: "rgba(205,222,247,0.1)" }
                }
            }
        }
    );
}


/* ==========================================
   EXPENSE BREAKDOWN
========================================== */

function renderExpenseChart() {
    destroyChart(expenseChart);

    const expenses = getFilteredTransactions().filter(
        transaction => transaction.type === "expense"
    );

    const categories = {};

    expenses.forEach(transaction => {
        categories[transaction.category] =
            (categories[transaction.category] || 0) +
            Number(transaction.amount);
    });

    const labels = Object.keys(categories);
    const values = Object.values(categories);

    expenseChart = createChart(
        "expenseChart",
        "doughnut",
        {
            labels: labels.length ? labels : ["No expenses yet"],
            datasets: [{
                data: values.length ? values : [1],
                backgroundColor: labels.length
                    ? chartColors
                    : ["rgba(169,197,232,0.15)"],
                borderColor: "#1D3150",
                borderWidth: 3,
                hoverOffset: 10
            }]
        },
        {
            cutout: "70%",
            plugins: {
                legend: { display: false }
            }
        }
    );

    $("expenseLegend").innerHTML = "";

    labels.forEach((label, index) => {
        const legend = document.createElement("div");

        legend.className = "legend-item";

        legend.innerHTML = `
            <span class="legend-dot"
                style="background:${chartColors[index % chartColors.length]}"></span>
            ${escapeHTML(label)}
            <strong>${formatMoney(values[index])}</strong>
        `;

        $("expenseLegend").appendChild(legend);
    });
}


/* ==========================================
   SAVINGS GROWTH CHART
========================================== */

function renderSavingsChart() {
    destroyChart(savingsChart);

    const account = $("accountFilter").value;
    const currency = getCurrentCurrency();

    const goals = financeData.goals.filter(goal =>
        goal.currency === currency &&
        (account === "all" || goal.account === account)
    );

    savingsChart = createChart(
        "savingsChart",
        "bar",
        {
            labels: goals.length
                ? goals.map(goal => goal.name)
                : ["No savings goals"],
            datasets: [
                {
                    label: "Saved",
                    data: goals.length
                        ? goals.map(goal => Number(goal.current))
                        : [0],
                    backgroundColor: "#D5B7D7",
                    borderRadius: 8
                },
                {
                    label: "Target",
                    data: goals.length
                        ? goals.map(goal => Number(goal.target))
                        : [0],
                    backgroundColor: "rgba(169,197,232,0.25)",
                    borderRadius: 8
                }
            ]
        },
        {
            indexAxis: "y",
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { color: "#B3C1D7" },
                    grid: { color: "rgba(205,222,247,0.1)" }
                },
                y: {
                    ticks: { color: "#B3C1D7" },
                    grid: { display: false }
                }
            }
        }
    );
}


/* ==========================================
   PERSONAL VS BUSINESS
========================================== */

function renderAccountChart() {
    destroyChart(accountChart);

    const transactions = getFilteredTransactions();

    const accounts = ["personal", "business"];

    const income = [];
    const expenses = [];

    accounts.forEach(account => {
        const accountTransactions = transactions.filter(
            transaction => transaction.account === account
        );

        income.push(
            accountTransactions
                .filter(t => t.type === "income")
                .reduce((sum, t) => sum + Number(t.amount), 0)
        );

        expenses.push(
            accountTransactions
                .filter(t => t.type === "expense")
                .reduce((sum, t) => sum + Number(t.amount), 0)
        );
    });

    accountChart = createChart(
        "accountChart",
        "bar",
        {
            labels: ["Personal", "Business"],
            datasets: [
                {
                    label: "Income",
                    data: income,
                    backgroundColor: "#A9C5E8",
                    borderRadius: 7
                },
                {
                    label: "Expenses",
                    data: expenses,
                    backgroundColor: "#E9A9CA",
                    borderRadius: 7
                }
            ]
        },
        {
            scales: {
                x: {
                    ticks: { color: "#B3C1D7" },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#B3C1D7" },
                    grid: { color: "rgba(205,222,247,0.1)" }
                }
            }
        }
    );
}


/* ==========================================
   FINANCIAL CALENDAR
========================================== */

function renderCalendar() {
    const grid = $("calendarGrid");

    grid.innerHTML = "";

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    $("calendarMonth").textContent =
        calendarDate.toLocaleDateString("en", {
            month: "long",
            year: "numeric"
        });

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    weekdays.forEach(day => {
        const cell = document.createElement("div");
        cell.className = "calendar-day weekday";
        cell.textContent = day;
        grid.appendChild(cell);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = getLocalDate();

    for (let i = 0; i < firstDay; i++) {
        grid.appendChild(document.createElement("div"));
    }

    const visibleTransactions = getFilteredTransactions();

    for (let day = 1; day <= daysInMonth; day++) {
        const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const dayTransactions = visibleTransactions.filter(
            transaction => transaction.date === date
        );

        const cell = document.createElement("div");

        cell.className = "calendar-day";

        if (dayTransactions.length) {
            cell.classList.add("has-transaction");
        }

        if (date === today) {
            cell.classList.add("today");
        }

        cell.innerHTML = `
            ${day}
            ${dayTransactions.length
                ? `<small>${dayTransactions.length} record(s)</small>`
                : ""}
        `;

        grid.appendChild(cell);
    }
}

$("previousMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

$("nextMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});


/* ==========================================
   CSV EXPORTS
========================================== */

function exportCSV(transactions, filename) {
    const headers = [
        "Date",
        "Type",
        "Account",
        "Business",
        "Currency",
        "Amount",
        "Category",
        "Description"
    ];

    const rows = transactions.map(transaction => [
        transaction.date,
        transaction.type,
        transaction.account,
        transaction.businessName || "",
        transaction.currency,
        transaction.amount,
        transaction.category,
        transaction.description || ""
    ]);

    const csv = [headers, ...rows]
        .map(row => row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(","))
        .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
}

$("exportIncome").addEventListener("click", () => {
    exportCSV(
        getFilteredTransactions().filter(t => t.type === "income"),
        "bloom-income-report.csv"
    );
});

$("exportExpenses").addEventListener("click", () => {
    exportCSV(
        getFilteredTransactions().filter(t => t.type === "expense"),
        "bloom-expense-report.csv"
    );
});

$("exportAll").addEventListener("click", () => {
    exportCSV(getFilteredTransactions(), "bloom-financial-report.csv");
});

$("printReport").addEventListener("click", () => {
    window.print();
});


/* ==========================================
   FILTER EVENTS
========================================== */

["accountFilter", "currencyFilter", "yearFilter"].forEach(id => {
    $(id).addEventListener("change", refreshFinance);
});

$("resetFilters").addEventListener("click", () => {
    $("accountFilter").value = "all";
    $("currencyFilter").value = "KES";
    $("yearFilter").value = "2027";

    refreshFinance();
});


/* ==========================================
   REFRESH EVERYTHING
========================================== */

function refreshFinance() {
    renderOverview();
    renderTransactions();
    renderBudgets();
    renderSavings();

    renderIncomeExpenseChart();
    renderExpenseChart();
    renderSavingsChart();
    renderAccountChart();

    renderCalendar();
}


/* ==========================================
   UTILITIES
========================================== */

function getLocalDate() {
    const now = new Date();
    const offset = now.getTimezoneOffset();

    return new Date(now.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 10);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


/* ==========================================
   INITIALISE FINANCE GARDEN
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    $("transactionDate").value = getLocalDate();

    createCoinRain();

    refreshFinance();
});
