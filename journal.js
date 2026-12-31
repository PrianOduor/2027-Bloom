
/* =========================================================
   2027 BLOOM — THE JOURNAL ENGINE
   Version 2.0 — INFINITE JOURNAL PAGES
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       1. CONFIGURATION
    ===================================================== */

    const STORAGE_KEY = "bloom_2027_journal_v1";
    const PASSWORD_KEY = "bloom_2027_journal_password";
    const MODE_KEY = "bloom_journal_writing_mode";

    const MAX_WORDS = 1000;

    const categories = [
        "diary",
        "reflections",
        "gratitude",
        "lessons",
        "victories",
        "challenges",
        "letters",
        "private"
    ];

    let entries = [];

    let currentEntryId = null;
    let currentPage = 0;
    let currentCategory = "diary";
    let currentMode = "calligraphy";
    let privateUnlocked = false;
    let isLoadingPage = false;


    /* =====================================================
       2. HTML ELEMENTS
    ===================================================== */

    const entryTitle = document.getElementById("entry-title");
    const journalWriting = document.getElementById("journal-writing");

    const entryList = document.getElementById("journal-entry-list");
    const entryHeading = document.getElementById("entry-heading");

    const newEntryButton = document.getElementById("new-entry-button");
    const saveButton = document.getElementById("save-entry");
    const bookmarkButton = document.getElementById("bookmark-entry");

    const previousButton = document.getElementById("previous-page");
    const nextButton = document.getElementById("next-page");

    const pageNumber = document.getElementById("page-number");
    const wordCounter = document.getElementById("word-counter");
    const wordWarning = document.getElementById("word-warning");
    const saveStatus = document.getElementById("save-status");

    const journalDay = document.getElementById("journal-day");
    const journalDate = document.getElementById("journal-date");

    const categoryButtons = document.querySelectorAll(".journal-tab");
    const writingModes = document.querySelectorAll(".writing-mode");


    /* =====================================================
       3. DATE DISPLAY
    ===================================================== */

    function updateDate() {

        const today = new Date();

        if (journalDay) {
            journalDay.textContent = today.toLocaleDateString(
                "en-US",
                { weekday: "long" }
            );
        }

        if (journalDate) {
            journalDate.textContent = today.toLocaleDateString(
                "en-US",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );
        }
    }

    updateDate();


    /* =====================================================
       4. WORD COUNT
    ===================================================== */

    function countWords(text) {

        const matches = text.match(/\S+/g);

        return matches ? matches.length : 0;
    }


    function updateWordCounter() {

        const total = countWords(journalWriting.value);

        if (wordCounter) {
            wordCounter.textContent =
                `${total} / ${MAX_WORDS} words`;
        }

        if (!wordWarning) return;

        if (total >= MAX_WORDS) {

            wordWarning.textContent =
                "♡ Your next page is waiting";

        } else if (total >= 900) {

            wordWarning.textContent =
                "✧ Almost ready for your next page";

        } else {

            wordWarning.textContent =
                "✧ Every word matters";
        }
    }


    /* =====================================================
       5. SPLIT CONTENT INTO 1000-WORD PAGES
    ===================================================== */

    function splitContent(text) {

        const words = text.match(/\S+\s*/g) || [];

        const firstPage = words.slice(0, MAX_WORDS).join("");

        const remainingContent = words
            .slice(MAX_WORDS)
            .join("");

        return {
            firstPage,
            remainingContent
        };
    }


    /* =====================================================
       6. STORAGE
    ===================================================== */

    function normalizeEntry(entry) {

        if (!entry || typeof entry !== "object") {
            return null;
        }

        if (!entry.id) {
            entry.id = generateId();
        }

        if (!categories.includes(entry.category)) {
            entry.category = "diary";
        }

        if (!Array.isArray(entry.pages)) {
            entry.pages = [
                { content: entry.content || "" }
            ];
        }

        entry.pages = entry.pages.map(page => {

            if (typeof page === "string") {
                return { content: page };
            }

            return {
                content: typeof page?.content === "string"
                    ? page.content
                    : ""
            };
        });

        if (entry.pages.length === 0) {
            entry.pages = [{ content: "" }];
        }

        entry.title = entry.title || "";

        entry.dateCreated =
            entry.dateCreated || new Date().toISOString();

        entry.dateUpdated =
            entry.dateUpdated || entry.dateCreated;

        entry.bookmarked = Boolean(entry.bookmarked);

        return entry;
    }


    function loadJournal() {

        try {

            const stored = localStorage.getItem(STORAGE_KEY);

            if (!stored) {
                entries = [];
                return;
            }

            const parsed = JSON.parse(stored);

            entries = Array.isArray(parsed)
                ? parsed.map(normalizeEntry).filter(Boolean)
                : [];

        } catch (error) {

            console.error("Journal loading error:", error);

            entries = [];

            showSaveStatus("Unable to load journal data.");
        }
    }


    function saveJournalData() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(entries)
            );

            showSaveStatus("♡ Your thoughts are saved");

            return true;

        } catch (error) {

            console.error("Journal saving error:", error);

            showSaveStatus(
                "Unable to save. Browser storage may be full."
            );

            return false;
        }
    }


    function showSaveStatus(message) {

        if (saveStatus) {
            saveStatus.textContent = message;
        }
    }


    /* =====================================================
       7. ENTRY HELPERS
    ===================================================== */

    function generateId() {

        if (window.crypto && crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return Date.now().toString(36) +
            Math.random().toString(36).slice(2);
    }


    function getCurrentEntry() {

        return entries.find(
            entry => entry.id === currentEntryId
        ) || null;
    }


    function createEntry(category = currentCategory) {

        const entry = {

            id: generateId(),

            category,

            title: "",

            dateCreated: new Date().toISOString(),

            dateUpdated: new Date().toISOString(),

            bookmarked: false,

            pages: [
                { content: "" }
            ]
        };

        entries.unshift(entry);

        currentEntryId = entry.id;

        currentPage = 0;

        saveJournalData();

        displayCurrentEntry();

        renderEntryList();

        return entry;
    }


    function ensureCurrentEntry() {

        let entry = getCurrentEntry();

        if (!entry) {
            entry = createEntry(currentCategory);
        }

        return entry;
    }


    /* =====================================================
       8. AUTOMATIC PAGE DISTRIBUTION
    ===================================================== */

    function distributeOverflow(entry, pageIndex, content) {

        const result = splitContent(content);

        entry.pages[pageIndex] = {
            content: result.firstPage
        };

        if (result.remainingContent.length > 0) {

            const nextIndex = pageIndex + 1;

            if (!entry.pages[nextIndex]) {

                entry.pages[nextIndex] = {
                    content: ""
                };
            }

            const existingNextContent =
                entry.pages[nextIndex].content || "";

            const combinedContent =
                result.remainingContent +
                existingNextContent;

            distributeOverflow(
                entry,
                nextIndex,
                combinedContent
            );

        } else if (!entry.pages[pageIndex + 1]) {

            // No unnecessary page is created.
        }
    }


    /* =====================================================
       9. SAVE CURRENT PAGE
    ===================================================== */

    function saveCurrentPage() {

        const entry = getCurrentEntry();

        if (!entry || isLoadingPage) return;

        if (!entry.pages[currentPage]) {

            entry.pages[currentPage] = {
                content: ""
            };
        }

        entry.title = entryTitle.value.trim();

        distributeOverflow(
            entry,
            currentPage,
            journalWriting.value
        );

        entry.dateUpdated = new Date().toISOString();

        const saved = saveJournalData();

        updateWordCounter();

        updatePageNumber();

        updateBookmarkButton();

        renderEntryList();

        return saved;
    }


    /* =====================================================
       10. DISPLAY CURRENT ENTRY
    ===================================================== */

    function displayCurrentEntry() {

        const entry = getCurrentEntry();

        isLoadingPage = true;

        if (!entry) {

            entryTitle.value = "";

            journalWriting.value = "";

            if (entryHeading) {
                entryHeading.textContent = "A New Beginning";
            }

            isLoadingPage = false;

            updateWordCounter();
            updatePageNumber();
            updateBookmarkButton();

            return;
        }

        if (!entry.pages[currentPage]) {

            entry.pages[currentPage] = {
                content: ""
            };
        }

        entryTitle.value = entry.title || "";

        journalWriting.value =
            entry.pages[currentPage].content || "";

        if (entryHeading) {

            entryHeading.textContent =
                entry.title || "A New Beginning";
        }

        isLoadingPage = false;

        updateWordCounter();
        updatePageNumber();
        updateBookmarkButton();

        showSaveStatus("✧ Your thoughts are ready...");
    }


    /* =====================================================
       11. PAGE NUMBER
    ===================================================== */

    function updatePageNumber() {

        const entry = getCurrentEntry();

        if (!entry || !pageNumber) {

            if (pageNumber) {
                pageNumber.textContent = "01 / 01";
            }

            return;
        }

        pageNumber.textContent =
            `${String(currentPage + 1).padStart(2, "0")} / ${String(entry.pages.length).padStart(2, "0")}`;

        if (previousButton) {
            previousButton.disabled = currentPage === 0;
        }

        if (nextButton) {
            nextButton.disabled =
                currentPage >= entry.pages.length - 1 &&
                countWords(journalWriting.value) < MAX_WORDS;
        }
    }


    /* =====================================================
       12. PREVIOUS PAGE
    ===================================================== */

    function turnToPreviousPage() {

        const entry = getCurrentEntry();

        if (!entry || currentPage <= 0) {

            showSaveStatus("♡ You are on the first page");

            return;
        }

        saveCurrentPage();

        currentPage--;

        displayCurrentEntry();

        renderEntryList();
    }


    /* =====================================================
       13. NEXT PAGE
    ===================================================== */

    function turnToNextPage() {

        const entry = getCurrentEntry();

        if (!entry) return;

        saveCurrentPage();

        if (currentPage >= entry.pages.length - 1) {

            if (countWords(journalWriting.value) < MAX_WORDS) {

                showSaveStatus(
                    "♡ Finish this page before creating another."
                );

                return;
            }

            entry.pages.push({
                content: ""
            });
        }

        currentPage++;

        saveJournalData();

        displayCurrentEntry();

        renderEntryList();
    }


    /* =====================================================
       14. AUTOMATIC PAGINATION WHILE WRITING
    ===================================================== */

    function handleWritingInput() {

        if (isLoadingPage) return;

        const entry = ensureCurrentEntry();

        const typedContent = journalWriting.value;

        const previousPage = currentPage;

        distributeOverflow(
            entry,
            currentPage,
            typedContent
        );

        const currentPageContent =
            entry.pages[previousPage].content;

        const overflowOccurred =
            currentPageContent !== typedContent;

        entry.dateUpdated = new Date().toISOString();

        if (overflowOccurred) {

            const nextIndex = previousPage + 1;

            currentPage = nextIndex;

            displayCurrentEntry();

            renderEntryList();

            saveJournalData();

            showSaveStatus(
                "♡ A new page has opened. Keep writing..."
            );

        } else {

            updateWordCounter();

            updatePageNumber();

            saveJournalData();

            renderEntryList();
        }
    }


    /* =====================================================
       15. ENTRY LIBRARY
    ===================================================== */

    function renderEntryList() {

        if (!entryList) return;

        entryList.innerHTML = "";

        const visibleEntries = entries.filter(entry => {

            return entry.category === currentCategory;

        });

        if (visibleEntries.length === 0) {

            const empty = document.createElement("p");

            empty.className = "empty-journal";

            empty.textContent =
                "Your story begins here...";

            entryList.appendChild(empty);

            return;
        }

        visibleEntries.forEach(entry => {

            const item = document.createElement("div");

            item.className = "journal-entry-item";

            if (entry.id === currentEntryId) {
                item.classList.add("active");
            }

            item.setAttribute("role", "button");
            item.setAttribute("tabindex", "0");

            const title = document.createElement("div");

            title.className = "journal-entry-title";

            title.textContent =
                entry.title || "Untitled memories";

            const details = document.createElement("div");

            details.className = "journal-entry-details";

            const date = document.createElement("small");

            date.textContent = new Date(
                entry.dateUpdated
            ).toLocaleDateString();

            const pageCount = document.createElement("small");

            pageCount.textContent =
                `${entry.pages.length} page${entry.pages.length === 1 ? "" : "s"}`;

            details.appendChild(date);
            details.appendChild(pageCount);

            if (entry.bookmarked) {

                const bookmark = document.createElement("span");

                bookmark.textContent = " ♡";

                details.appendChild(bookmark);
            }

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";

            deleteButton.className = "delete-journal-entry";

            deleteButton.textContent = "×";

            deleteButton.title = "Delete entry";

            deleteButton.addEventListener("click", event => {

                event.stopPropagation();

                deleteEntry(entry.id);
            });

            item.appendChild(title);

            item.appendChild(details);

            item.appendChild(deleteButton);


            // OPEN SAVED ENTRY

            function openEntry() {

                if (entry.id === currentEntryId) return;

                saveCurrentPage();

                currentEntryId = entry.id;

                currentPage = 0;

                displayCurrentEntry();

                renderEntryList();
            }

            item.addEventListener("click", openEntry);

            item.addEventListener("keydown", event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {

                    event.preventDefault();

                    openEntry();
                }
            });

            entryList.appendChild(item);
        });
    }


    /* =====================================================
       16. DELETE ENTRY
    ===================================================== */

    function deleteEntry(id) {

        const confirmed = confirm(
            "Are you sure you want to delete this journal entry?"
        );

        if (!confirmed) return;

        entries = entries.filter(
            entry => entry.id !== id
        );

        if (currentEntryId === id) {

            currentEntryId = null;

            currentPage = 0;

            const replacement = entries.find(
                entry => entry.category === currentCategory
            );

            if (replacement) {
                currentEntryId = replacement.id;
            }
        }

        saveJournalData();

        displayCurrentEntry();

        renderEntryList();
    }


    /* =====================================================
       17. CATEGORY NAVIGATION
    ===================================================== */

    async function changeCategory(category) {

        if (!categories.includes(category)) return;

        if (category === "private" && !privateUnlocked) {

            const unlocked = await unlockPrivateJournal();

            if (!unlocked) return;
        }

        saveCurrentPage();

        currentCategory = category;

        currentEntryId = null;

        currentPage = 0;

        categoryButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.section === category
            );
        });

        const firstEntry = entries.find(
            entry => entry.category === category
        );

        if (firstEntry) {
            currentEntryId = firstEntry.id;
        }

        displayCurrentEntry();

        renderEntryList();
    }


    categoryButtons.forEach(button => {

        button.addEventListener("click", () => {

            changeCategory(button.dataset.section);
        });
    });


    /* =====================================================
       18. PRIVATE JOURNAL PASSWORD
    ===================================================== */

    async function hashPassword(password) {

        if (window.crypto && crypto.subtle) {

            const data = new TextEncoder().encode(password);

            const hash = await crypto.subtle.digest(
                "SHA-256",
                data
            );

            return Array.from(new Uint8Array(hash))
                .map(byte => byte.toString(16).padStart(2, "0"))
                .join("");
        }

        throw new Error(
            "Secure password hashing is unavailable. Use localhost or HTTPS."
        );
    }


    async function unlockPrivateJournal() {

        let storedPassword =
            localStorage.getItem(PASSWORD_KEY);

        try {

            if (!storedPassword) {

                const newPassword = prompt(
                    "♡ Welcome to your private little world.\n\nCreate a password:"
                );

                if (!newPassword) return false;

                if (newPassword.length < 4) {

                    alert(
                        "Please choose a password with at least 4 characters."
                    );

                    return false;
                }

                storedPassword = await hashPassword(newPassword);

                localStorage.setItem(
                    PASSWORD_KEY,
                    storedPassword
                );

                privateUnlocked = true;

                alert("♡ Your private journal is now protected.");

                return true;
            }

            const enteredPassword = prompt(
                "♡ Welcome back.\n\nEnter your private journal password:"
            );

            if (!enteredPassword) return false;

            const enteredHash = await hashPassword(
                enteredPassword
            );

            if (enteredHash === storedPassword) {

                privateUnlocked = true;

                return true;
            }

            alert("That password isn't correct. Try again.");

            return false;

        } catch (error) {

            console.error("Private journal error:", error);

            alert(
                error.message ||
                "Unable to unlock your private journal."
            );

            return false;
        }
    }


    /* =====================================================
       19. WRITING MODES
    ===================================================== */

    function setWritingMode(mode) {

        currentMode = mode;

        journalWriting.classList.toggle(
            "handwriting-mode",
            mode === "handwriting"
        );

        writingModes.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.mode === mode
            );
        });

        localStorage.setItem(MODE_KEY, currentMode);
    }


    writingModes.forEach(button => {

        button.addEventListener("click", () => {

            setWritingMode(button.dataset.mode);
        });
    });


    const savedMode = localStorage.getItem(MODE_KEY);

    setWritingMode(
        savedMode === "handwriting"
            ? "handwriting"
            : "calligraphy"
    );


    /* =====================================================
       20. BOOKMARKS
    ===================================================== */

    function updateBookmarkButton() {

        const entry = getCurrentEntry();

        if (!bookmarkButton) return;

        bookmarkButton.textContent =
            entry && entry.bookmarked
                ? "♥ Bookmarked"
                : "♡ Bookmark this page";
    }


    if (bookmarkButton) {

        bookmarkButton.addEventListener("click", () => {

            const entry = getCurrentEntry();

            if (!entry) {

                alert("Create a journal page first.");

                return;
            }

            entry.bookmarked = !entry.bookmarked;

            saveJournalData();

            updateBookmarkButton();

            renderEntryList();
        });
    }


    /* =====================================================
       21. NEW ENTRY
    ===================================================== */

    if (newEntryButton) {

        newEntryButton.addEventListener("click", () => {

            saveCurrentPage();

            createEntry(currentCategory);

            renderEntryList();

            entryTitle.focus();
        });
    }


    /* =====================================================
       22. SAVE BUTTON
    ===================================================== */

    if (saveButton) {

        saveButton.addEventListener("click", () => {

            const entry = ensureCurrentEntry();

            saveCurrentPage();

            showSaveStatus(
                "♡ Your thoughts have been saved with love!"
            );

            renderEntryList();
        });
    }


    /* =====================================================
       23. PAGE NAVIGATION EVENTS
    ===================================================== */

    if (previousButton) {

        previousButton.addEventListener(
            "click",
            turnToPreviousPage
        );
    }

    if (nextButton) {

        nextButton.addEventListener(
            "click",
            turnToNextPage
        );
    }


    /* =====================================================
       24. WRITING EVENTS
    ===================================================== */

    if (journalWriting) {

        journalWriting.addEventListener(
            "input",
            handleWritingInput
        );
    }


    /* =====================================================
       25. TITLE EVENTS
    ===================================================== */

    if (entryTitle) {

        entryTitle.addEventListener("input", () => {

            const entry = ensureCurrentEntry();

            entry.title = entryTitle.value.trim();

            entry.dateUpdated = new Date().toISOString();

            if (entryHeading) {

                entryHeading.textContent =
                    entry.title || "A New Beginning";
            }

            saveJournalData();

            renderEntryList();
        });
    }


    /* =====================================================
       26. INITIALIZE JOURNAL
    ===================================================== */

    loadJournal();

    const firstEntry = entries.find(
        entry => entry.category === currentCategory
    );

    if (firstEntry) {

        currentEntryId = firstEntry.id;

        currentPage = 0;

    }

    displayCurrentEntry();

    renderEntryList();

    updateWordCounter();

    updatePageNumber();

    console.log(
        "♡ 2027 Bloom Journal — Infinite Pages Engine Ready!"
    );

});
