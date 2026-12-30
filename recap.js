
/* =====================================================
   2027 BLOOM — COMPLETE RECAP ENGINE
   My Year of Becoming
   Reads existing records, creates memories and exports.
   Does not delete or reset existing app data.
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    const YEAR = 2027;

    const MONTHS = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    const $ = id => document.getElementById(id);

    const PREFIX = "bloom2027_";
    const LETTER_KEY = PREFIX + "recapLetters";
    const DAILY_HISTORY_KEY = "bloom2027DailyHistory";

    /* ================================================
       STORAGE HELPERS
    ================================================ */

    function read(key, fallback = []) {
        try {
            const value = localStorage.getItem(key);

            return value === null
                ? fallback
                : JSON.parse(value);

        } catch (error) {
            console.warn("Recap could not read:", key, error);
            return fallback;
        }
    }

    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error("Recap could not save:", key, error);
            return false;
        }
    }

    function getCollection(keys) {

        for (const key of keys) {

            const value = read(key, null);

            if (Array.isArray(value)) {
                return value;
            }

            if (value && Array.isArray(value.items)) {
                return value.items;
            }
        }

        return [];
    }

    function getAllStorage() {

        const records = {};

        for (let i = 0; i < localStorage.length; i++) {

            const key = localStorage.key(i);

            if (
                key &&
                (
                    key.startsWith(PREFIX) ||
                    key.startsWith("bloom2027")
                )
            ) {
                records[key] = read(key, null);
            }
        }

        return records;
    }

    /* ================================================
       LOAD EXISTING BLOOM DATA
    ================================================ */

    function loadData() {

        return {
            goals: getCollection([
                "bloom2027Goals",
                PREFIX + "bloom2027Goals"
            ]),

            tasks: getCollection([
                PREFIX + "tasks",
                "bloom2027DashboardTasks"
            ]),

            journals: getCollection([
                PREFIX + "journalEntries"
            ]),

            habits: getCollection([
                PREFIX + "habits"
            ]),

            planner: getCollection([
                PREFIX + "plannerEvents"
            ]),

            finance: getCollection([
                PREFIX + "transactions"
            ]),

            bucket: getCollection([
                PREFIX + "bucketList"
            ]),

            moods: getCollection([
                PREFIX + "moodHistory",
                PREFIX + "dailyMood"
            ]),

            dailyHistory: read(DAILY_HISTORY_KEY, []),

            weeklyHistory: read(
                "bloom2027WeeklyGoalHistory",
                []
            )
        };
    }

    let data = loadData();
    let visionItems = [];

    /* ================================================
       DATE HELPERS
    ================================================ */

    function getDate(record) {

        if (!record) return null;

        const possibleDates = [
            record.date,
            record.completedAt,
            record.createdAt,
            record.timestamp,
            record.deadline
        ];

        for (const value of possibleDates) {

            if (!value) continue;

            const date = new Date(value);

            if (!Number.isNaN(date.getTime())) {
                return date;
            }
        }

        return null;
    }

    function belongsToYear(record) {

        const date = getDate(record);

        return Boolean(
            date && date.getFullYear() === YEAR
        );
    }

    function belongsToMonth(record, monthIndex) {

        const date = getDate(record);

        return Boolean(
            date &&
            date.getFullYear() === YEAR &&
            date.getMonth() === monthIndex
        );
    }

    function formatDate(value) {

        if (!value) return "Date not recorded";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Date not recorded";
        }

        return date.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function safeText(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]
        );
    }

    function setNumber(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value;
        }
    }

    function getRecordTitle(item, fallback) {

        return (
            item.title ||
            item.name ||
            item.description ||
            fallback
        );
    }

    /* ================================================
       YEARLY STATISTICS
    ================================================ */

    function renderStatistics() {

        const completedGoals = data.goals.filter(goal =>
            goal.completed === true ||
            Number(goal.progress) >= 100
        );

        const completedBucket = data.bucket.filter(item =>
            item.completed === true
        );

        const completedTasks = data.tasks.filter(task =>
            task.completed === true
        );

        const yearJournals = data.journals.filter(
            belongsToYear
        );

        const yearPlanner = data.planner.filter(
            belongsToYear
        );

        const yearFinance = data.finance.filter(
            belongsToYear
        );

        setNumber("recap-goals", data.goals.length);
        setNumber("recap-completed", completedGoals.length);

        setNumber(
            "recap-journals",
            yearJournals.length
        );

        // Counts recorded habits, not individual completions.
        setNumber(
            "recap-habits",
            data.habits.length
        );

        setNumber("recap-planner", yearPlanner.length);
        setNumber("recap-bucket", completedBucket.length);
        setNumber("recap-visions", visionItems.length);
        setNumber("recap-transactions", yearFinance.length);

        const kes = yearFinance.filter(item =>
            (item.currency || "KES").toUpperCase() === "KES"
        );

        const income = kes
            .filter(item => item.type === "income")
            .reduce(
                (sum, item) => sum + Number(item.amount || 0),
                0
            );

        const expenses = kes
            .filter(item => item.type === "expense")
            .reduce(
                (sum, item) => sum + Number(item.amount || 0),
                0
            );

        const formatter = value =>
            "KES " + value.toLocaleString("en-KE", {
                maximumFractionDigits: 2
            });

        setNumber("recap-income", formatter(income));
        setNumber("recap-expenses", formatter(expenses));
        setNumber("recap-balance", formatter(income - expenses));
    }

    /* ================================================
       MONTHLY MEMORIES
    ================================================ */

    function getMonthlyRecords(index) {

        const dailyMemories = data.dailyHistory.filter(day => {

            if (!day.date) return false;

            const date = new Date(day.date + "T12:00:00");

            return (
                !Number.isNaN(date.getTime()) &&
                date.getFullYear() === YEAR &&
                date.getMonth() === index
            );
        });

        return {

            goals: data.goals.filter(goal =>
                belongsToMonth(goal, index)
            ),

            journals: data.journals.filter(entry =>
                belongsToMonth(entry, index)
            ),

            tasks: data.tasks.filter(task =>
                belongsToMonth(task, index)
            ),

            planner: data.planner.filter(event =>
                belongsToMonth(event, index)
            ),

            finance: data.finance.filter(item =>
                belongsToMonth(item, index)
            ),

            bucket: data.bucket.filter(item =>
                belongsToMonth(item, index)
            ),

            dailyMemories

        };
    }

    /* ================================================
       MONTH CARDS
    ================================================ */

    function renderMonths() {

        const container = $("recap-months");

        if (!container) return;

        container.innerHTML = "";

        MONTHS.forEach((month, index) => {

            const records = getMonthlyRecords(index);

            const total =
                records.goals.length +
                records.journals.length +
                records.tasks.length +
                records.planner.length +
                records.finance.length +
                records.bucket.length +
                records.dailyMemories.length;

            const card = document.createElement("button");

            card.type = "button";
            card.className = "recap-month";

            card.innerHTML = `
                <span class="month-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>

                <h3>${month}</h3>

                <p>${total} saved records</p>

                <span class="month-open-label">
                    View my memories →
                </span>
            `;

            card.addEventListener("click", () => {
                openMonth(index);
            });

            container.appendChild(card);
        });
    }

    /* ================================================
       OPEN MONTHLY MEMORY PAGE
    ================================================ */

    function openMonth(index) {

        const section = $("monthly-memory-details");
        const title = $("selected-month-title");
        const container = $("selected-month-content");

        if (!section || !title || !container) {

            console.error(
                "Monthly memory section is missing from recap.html."
            );

            return;
        }

        const records = getMonthlyRecords(index);

        title.textContent =
            MONTHS[index] + " 2027 Memories";

        section.hidden = false;
        section.style.display = "block";

        container.innerHTML = "";

        const groups = [

            [
                "Journal Entries",
                records.journals,
                item => item.title || "My Journal Entry",
                item => item.content || item.text || item.body || ""
            ],

            [
                "Goals",
                records.goals,
                item => item.title || "My Goal",
                item => {
                    const description =
                        item.description || item.category || "";

                    const status = item.completed
                        ? "Completed ♡"
                        : `Progress: ${item.progress || 0}%`;

                    return description
                        ? `${description} • ${status}`
                        : status;
                }
            ],

            [
                "Planner Activities",
                records.planner,
                item => item.title || "Planner Activity",
                item => item.notes || item.description || ""
            ],

            [
                "Daily Tasks",
                records.tasks,
                item => item.title || "My Task",
                item => item.completed
                    ? "Completed ♡"
                    : "Recorded task"
            ],

            [
                "Financial Memories",
                records.finance,
                item => item.description || item.type || "Transaction",
                item => `${item.currency || "KES"} ${item.amount || 0}`
            ],

            [
                "Bucket List",
                records.bucket,
                item => item.title || "My Experience",
                item => item.completed
                    ? "Completed ♡"
                    : "On my bucket list"
            ],

            [
                "Daily Memories",
                records.dailyMemories,
                item => formatDate(item.date),
                item => {

                    const mood = item.mood
                        ? `Mood: ${typeof item.mood === "object"
                            ? item.mood.mood || item.mood.value || "Recorded"
                            : item.mood}`
                        : "Mood not recorded";

                    const water =
                        `Water: ${Number(item.hydration || 0)} of 8 glasses`;

                    const priorities = Array.isArray(item.priorities)
                        ? item.priorities
                        : [];

                    const completed = priorities.filter(task =>
                        task.completed === true
                    ).length;

                    const taskSummary = priorities.length
                        ? `${completed} of ${priorities.length} priorities completed`
                        : "No priorities recorded";

                    return `${mood} • ${water} • ${taskSummary}`;
                }
            ]

        ];

        let foundRecords = false;

        groups.forEach(
            ([heading, items, getTitle, getDescription]) => {

                if (!items.length) return;

                foundRecords = true;

                const group = document.createElement("div");
                group.className = "recap-memory-group";

                const headingElement =
                    document.createElement("h3");

                headingElement.textContent = heading;

                group.appendChild(headingElement);

                items.forEach(item => {

                    const entry = document.createElement("article");
                    entry.className = "recap-memory-entry";

                    const recordTitle =
                        document.createElement("strong");

                    recordTitle.textContent = getTitle(item);

                    const description =
                        document.createElement("p");

                    description.textContent =
                        getDescription(item);

                    const date =
                        document.createElement("small");

                    const recordDate = getDate(item);

                    date.textContent = recordDate
                        ? formatDate(recordDate)
                        : item.date
                            ? formatDate(item.date)
                            : "Date not recorded";

                    entry.append(
                        recordTitle,
                        description,
                        date
                    );

                    group.appendChild(entry);
                });

                container.appendChild(group);
            }
        );

        if (!foundRecords) {

            const empty = document.createElement("div");

            empty.className = "recap-empty";

            empty.innerHTML = `
                <span style="font-size:35px;">🦋</span>

                <h3>
                    Your ${MONTHS[index]} chapter is waiting.
                </h3>

                <p>
                    You haven't added any dated records for this
                    month yet. Come back as your memories begin
                    to bloom. ♡
                </p>
            `;

            container.appendChild(empty);
        }

        section.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    /* ================================================
       VISION BOARD — INDEXEDDB
    ================================================ */

    function loadVisionBoard() {

        return new Promise(resolve => {

            if (!window.indexedDB) {
                resolve([]);
                return;
            }

            const request = indexedDB.open(
                "BloomVisionBoard",
                1
            );

            request.onerror = () => resolve([]);

            request.onsuccess = event => {

                const db = event.target.result;

                if (!db.objectStoreNames.contains("visions")) {
                    db.close();
                    resolve([]);
                    return;
                }

                try {

                    const transaction = db.transaction(
                        ["visions"],
                        "readonly"
                    );

                    const store =
                        transaction.objectStore("visions");

                    const getAll = store.getAll();

                    getAll.onsuccess = () => {

                        const result = getAll.result || [];

                        db.close();
                        resolve(result);
                    };

                    getAll.onerror = () => {

                        db.close();
                        resolve([]);
                    };

                } catch (error) {

                    console.warn(
                        "Vision Board could not be read:",
                        error
                    );

                    db.close();
                    resolve([]);
                }
            };
        });
    }

    /* ================================================
       VISION BOARD PHOTO DISPLAY
    ================================================ */

    function renderVisionPhotos() {

        const frames = document.querySelectorAll(
            ".memory-photo .photo-placeholder"
        );

        const pictures = visionItems.filter(item =>
            item.type === "picture" && item.image
        );

        pictures.slice(0, frames.length).forEach(
            (item, index) => {

                const frame = frames[index];

                const image = document.createElement("img");

                const url = URL.createObjectURL(item.image);

                image.src = url;

                image.alt =
                    item.caption || "A 2027 vision board memory";

                image.style.width = "100%";
                image.style.height = "100%";
                image.style.objectFit = "cover";

                frame.innerHTML = "";
                frame.appendChild(image);

                image.addEventListener("load", () => {
                    URL.revokeObjectURL(url);
                }, { once: true });

                image.addEventListener("error", () => {
                    URL.revokeObjectURL(url);
                }, { once: true });

                const caption = frame
                    .closest(".memory-photo")
                    ?.querySelector("p");

                if (caption && item.caption) {
                    caption.textContent = item.caption;
                }
            }
        );
    }

    /* ================================================
       LETTERS TO FUTURE SELF
    ================================================ */

    function renderLetters() {

        const container = $("recap-saved-letters");

        if (!container) return;

        const letters = read(LETTER_KEY, []);

        container.innerHTML = "";

        if (!letters.length) {

            const empty = document.createElement("p");

            empty.className = "recap-no-letters";

            empty.textContent =
                "Your letters to your future self will appear here. ♡";

            container.appendChild(empty);

            return;
        }

        letters.forEach(letter => {

            const card = document.createElement("article");

            card.className = "recap-saved-letter";

            const heading = document.createElement("h3");

            heading.textContent =
                letter.title || "Dear Future Me";

            const date = document.createElement("small");

            date.textContent = formatDate(letter.date);

            const content = document.createElement("p");

            content.textContent = letter.content || "";

            const remove = document.createElement("button");

            remove.type = "button";
            remove.textContent = "Delete letter";

            remove.addEventListener("click", () => {

                if (!confirm("Delete this letter?")) return;

                const updated = read(LETTER_KEY, [])
                    .filter(item => item.id !== letter.id);

                write(LETTER_KEY, updated);

                renderLetters();
            });

            card.append(
                heading,
                date,
                content,
                remove
            );

            container.appendChild(card);
        });
    }

    const saveLetterButton = $("save-recap-letter");

    if (saveLetterButton) {

        saveLetterButton.addEventListener("click", () => {

            const titleInput = $("recap-letter-title");
            const contentInput = $("recap-letter-text");

            if (!titleInput || !contentInput) return;

            const title = titleInput.value.trim();
            const content = contentInput.value.trim();

            if (!content) {

                alert(
                    "Write your letter before saving it. ♡"
                );

                return;
            }

            const letters = read(LETTER_KEY, []);

            letters.unshift({

                id: Date.now(),

                title: title || "Dear Future Me",

                content,

                date: new Date().toISOString()

            });

            if (!write(LETTER_KEY, letters)) {

                alert(
                    "Your letter could not be saved. Check your browser storage."
                );

                return;
            }

            titleInput.value = "";
            contentInput.value = "";

            renderLetters();

            alert(
                "Your letter has been saved. Keep blooming! 💙"
            );
        });
    }

    /* ================================================
       EXPORT HELPERS
    ================================================ */

    function blobToDataURL(blob) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);

            reader.onerror = () => reject(reader.error);

            reader.readAsDataURL(blob);
        });
    }

    async function createBackup() {

        const visionExport = [];

        for (const item of visionItems) {

            const copy = { ...item };

            if (copy.image instanceof Blob) {

                copy.image = {

                    type: "image",

                    mimeType: copy.image.type,

                    data: await blobToDataURL(copy.image)

                };
            }

            visionExport.push(copy);
        }

        return {

            application: "2027 Bloom",

            year: YEAR,

            exportedAt: new Date().toISOString(),

            records: getAllStorage(),

            visionBoard: visionExport

        };
    }

    function download(filename, content, type) {

        const blob = new Blob(
            [content],
            { type }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1500);
    }

    /* ================================================
       JSON EXPORT
    ================================================ */

    $("export-json")?.addEventListener(
        "click",
        async () => {

            try {

                const backup = await createBackup();

                download(
                    "2027-Bloom-Full-Backup.json",
                    JSON.stringify(backup, null, 2),
                    "application/json"
                );

            } catch (error) {

                console.error(error);

                alert(
                    "The backup could not be created."
                );
            }
        }
    );

    /* ================================================
       CSV EXPORT
    ================================================ */

    $("export-csv")?.addEventListener("click", () => {

        const rows = [

            ["2027 BLOOM YEARBOOK"],

            ["Category", "Title / Description", "Date", "Details"]

        ];

        function addRows(
            category,
            records,
            titleFunction,
            detailFunction
        ) {

            records.filter(belongsToYear).forEach(item => {

                const date = getDate(item);

                rows.push([

                    category,

                    titleFunction(item),

                    date ? formatDate(date) : "",

                    detailFunction(item)

                ]);
            });
        }

        addRows(
            "Goal",
            data.goals,
            item => item.title || "",
            item =>
                item.description ||
                `Progress: ${item.progress || 0}%`
        );

        addRows(
            "Journal",
            data.journals,
            item => item.title || "Journal entry",
            item => item.content || ""
        );

        addRows(
            "Planner",
            data.planner,
            item => item.title || "",
            item => item.notes || item.description || ""
        );

        addRows(
            "Task",
            data.tasks,
            item => item.title || "",
            item => item.completed
                ? "Completed"
                : "Not completed"
        );

        addRows(
            "Finance",
            data.finance,
            item => item.description || item.type || "",
            item =>
                `${item.currency || "KES"} ${item.amount || 0}`
        );

        addRows(
            "Bucket List",
            data.bucket,
            item => item.title || "",
            item => item.completed
                ? "Completed"
                : "Not completed"
        );

        addRows(
            "Daily Memory",
            data.dailyHistory,
            item => item.date || "Daily memory",
            item => {

                const mood = item.mood || "Not recorded";

                const water = item.hydration || 0;

                const tasks = Array.isArray(item.priorities)
                    ? item.priorities.length
                    : 0;

                return (
                    `Mood: ${typeof mood === "object"
                        ? mood.mood || mood.value || "Recorded"
                        : mood}; ` +
                    `Water: ${water}/8; ` +
                    `Priorities: ${tasks}`
                );
            }
        );

        const csv = rows.map(row =>

            row.map(value =>

                `"${String(value ?? "").replace(/"/g, '""')}"`

            ).join(",")

        ).join("\r\n");

        download(
            "2027-Bloom-Yearbook.csv",
            "\uFEFF" + csv,
            "text/csv;charset=utf-8"
        );
    });

    /* ================================================
       PDF EXPORT
    ================================================ */

    $("export-pdf")?.addEventListener("click", () => {

        const oldTitle = document.title;

        document.title =
            "2027 Bloom — My Year of Becoming";

        window.print();

        document.title = oldTitle;
    });

    /* ================================================
       ZIP EXPORT
    ================================================ */

    $("export-zip")?.addEventListener(
        "click",
        async () => {

            if (typeof JSZip === "undefined") {

                alert(
                    "ZIP library is unavailable. Check your internet connection and reload."
                );

                return;
            }

            try {

                const backup = await createBackup();

                const zip = new JSZip();

                zip.file(
                    "2027-Bloom-Full-Backup.json",
                    JSON.stringify(backup, null, 2)
                );

                zip.file(
                    "README.txt",

                    "2027 Bloom — My Year of Becoming\n\n" +
                    "This archive contains your exported browser records " +
                    "and your Vision Board items.\n\n" +
                    "Keep this file somewhere safe."
                );

                const blob = await zip.generateAsync({
                    type: "blob"
                });

                const url = URL.createObjectURL(blob);

                const link = document.createElement("a");

                link.href = url;

                link.download = "2027-Bloom-Yearbook.zip";

                document.body.appendChild(link);

                link.click();

                link.remove();

                setTimeout(() => {
                    URL.revokeObjectURL(url);
                }, 1500);

            } catch (error) {

                console.error(error);

                alert(
                    "We couldn't create your ZIP backup."
                );
            }
        }
    );

    /* ================================================
       REFRESH WHEN DATA CHANGES
    ================================================ */

    let refreshInProgress = false;

    async function refreshRecap() {

        if (refreshInProgress) return;

        refreshInProgress = true;

        try {

            data = loadData();

            visionItems = await loadVisionBoard();

            renderStatistics();

            renderMonths();

            renderLetters();

            renderVisionPhotos();

        } catch (error) {

            console.error(
                "Recap refresh failed:",
                error
            );

        } finally {

            refreshInProgress = false;
        }
    }

    window.addEventListener("focus", refreshRecap);

    window.addEventListener(
        "storage",
        refreshRecap
    );

    window.addEventListener(
        "bloom:daily-reset",
        refreshRecap
    );

    /* ================================================
       INITIALISE RECAP
    ================================================ */

    async function initialise() {

        await refreshRecap();

        console.log(
            "2027 Bloom Recap Engine initialised successfully. 💙"
        );
    }

    initialise();

});
