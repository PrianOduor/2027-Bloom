
/* =========================================
   2027 BLOOM — THE JOURNAL ENGINE
   Version 1.0
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. JOURNAL CONFIGURATION
    ===================================== */

    const STORAGE_KEY = "bloom_2027_journal_v1";
    const PASSWORD_KEY = "bloom_2027_journal_password";
    const MAX_WORDS = 500;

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

    /* =====================================
       2. GET HTML ELEMENTS
    ===================================== */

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


    /* =====================================
       3. DATE DISPLAY
    ===================================== */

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


    /* =====================================
       4. WORD COUNT
    ===================================== */

    function countWords(text) {

        const trimmed = text.trim();

        if (!trimmed) return 0;

        return trimmed.split(/\s+/).length;
    }


    function enforceWordLimit() {

        let words = journalWriting.value.trim().split(/\s+/);

        if (words.length > MAX_WORDS) {

            words = words.slice(0, MAX_WORDS);

            journalWriting.value = words.join(" ");
        }

        updateWordCounter();
    }


    function updateWordCounter() {

        const total = countWords(journalWriting.value);

        if (wordCounter) {
            wordCounter.textContent =
                `${total} / ${MAX_WORDS} words`;
        }

        if (wordWarning) {

            if (total >= MAX_WORDS) {

                wordWarning.textContent =
                    "♡ This page is full";

            } else if (total >= 450) {

                wordWarning.textContent =
                    "✧ Almost at your page limit";

            } else {

                wordWarning.textContent =
                    "✧ Every word matters";
            }
        }
    }


    /* =====================================
       5. STORAGE
    ===================================== */

    function loadJournal() {

        try {

            const stored = localStorage.getItem(STORAGE_KEY);

            if (stored) {

                const parsed = JSON.parse(stored);

                entries = Array.isArray(parsed) ? parsed : [];

            } else {

                entries = [];
            }

        } catch (error) {

            console.error("Journal loading error:", error);

            entries = [];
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

            showSaveStatus("Unable to save. Check your browser storage.");

            return false;
        }
    }


    function showSaveStatus(message) {

        if (!saveStatus) return;

        saveStatus.textContent = message;
    }


    /* =====================================
       6. ENTRY HELPERS
    ===================================== */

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
        );
    }


    function createEntry(category = currentCategory) {

        const entry = {

            id: generateId(),

            category: category,

            title: "",

            dateCreated: new Date().toISOString(),

            dateUpdated: new Date().toISOString(),

            bookmarked: false,

            pages: [
                {
                    content: ""
                }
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


    /* =====================================
       7. SAVE CURRENT PAGE
    ===================================== */

    function saveCurrentPage() {

        const entry = getCurrentEntry();

        if (!entry) return;

        if (!entry.pages[currentPage]) {

            entry.pages[currentPage] = {
                content: ""
            };
        }

        entry.title = entryTitle.value.trim();

        entry.pages[currentPage].content =
            journalWriting.value;

        entry.dateUpdated = new Date().toISOString();

        saveJournalData();

        renderEntryList();
    }


    /* =====================================
       8. DISPLAY CURRENT ENTRY
    ===================================== */

    function displayCurrentEntry() {

        const entry = getCurrentEntry();

        if (!entry) {

            entryTitle.value = "";
            journalWriting.value = "";

            if (entryHeading) {
                entryHeading.textContent = "A New Beginning";
            }

            updateWordCounter();
            updatePageNumber();
            updateBookmarkButton();

            return;
        }

        const page = entry.pages[currentPage];

        entryTitle.value = entry.title || "";

        journalWriting.value = page ? page.content : "";

        if (entryHeading) {

            entryHeading.textContent =
                entry.title || "A New Beginning";
        }

        updateWordCounter();

        updatePageNumber();

        updateBookmarkButton();

        showSaveStatus("✧ Your thoughts are ready...");
    }


    /* =====================================
       9. PAGE NAVIGATION
    ===================================== */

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
    }


    function turnToPreviousPage() {

        const entry = getCurrentEntry();

        if (!entry) return;

        if (currentPage <= 0) {

            showSaveStatus("♡ You are on the first page");

            return;
        }

        saveCurrentPage();

        currentPage--;

        displayCurrentEntry();
    }


    function turnToNextPage() {

        const entry = getCurrentEntry();

        if (!entry) return;

        saveCurrentPage();

        if (currentPage === entry.pages.length - 1) {

            entry.pages.push({
                content: ""
            });
        }

        currentPage++;

        saveJournalData();

        displayCurrentEntry();
    }


    /* =====================================
       10. ENTRY LIST
    ===================================== */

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

            const title = document.createElement("div");

            title.className = "journal-entry-title";

            title.textContent =
                entry.title || "Untitled memories";

            const date = document.createElement("small");

            date.textContent = new Date(
                entry.dateUpdated
            ).toLocaleDateString();

            const details = document.createElement("div");

            details.className = "journal-entry-details";

            details.appendChild(date);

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

            item.addEventListener("click", () => {

                saveCurrentPage();

                currentEntryId = entry.id;

                currentPage = 0;

                displayCurrentEntry();

                renderEntryList();
            });

            entryList.appendChild(item);
        });
    }


    /* =====================================
       11. DELETE ENTRY
    ===================================== */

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


    /* =====================================
       12. CATEGORY NAVIGATION
    ===================================== */

    function changeCategory(category) {

        if (!categories.includes(category)) return;

        if (category === "private" && !privateUnlocked) {

            if (!unlockPrivateJournal()) {
                return;
            }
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

            displayCurrentEntry();

        } else {

            displayCurrentEntry();
        }

        renderEntryList();
    }


    categoryButtons.forEach(button => {

        button.addEventListener("click", () => {

            changeCategory(button.dataset.section);
        });
    });


    /* =====================================
       13. PRIVATE JOURNAL PASSWORD
    ===================================== */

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
            "Secure password hashing is unavailable. Open the site using localhost or HTTPS."
        );
    }


    async function unlockPrivateJournal() {

        let storedPassword =
            localStorage.getItem(PASSWORD_KEY);

        try {

            if (!storedPassword) {

                const newPassword = prompt(
                    "♡ Welcome to your private little world.\n\nCreate a password for your private journal:"
                );

                if (!newPassword) return false;

                if (newPassword.length < 4) {

                    alert("Please choose a password with at least 4 characters.");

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
                "♡ Hey gorgeous, welcome back.\n\nEnter your private journal password:"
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

            alert(error.message || "Unable to unlock your private journal.");

            return false;
        }
    }


    /* =====================================
       14. CALLIGRAPHY / HANDWRITING MODES
    ===================================== */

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

        localStorage.setItem(
            "bloom_journal_writing_mode",
            currentMode
        );
    }


    writingModes.forEach(button => {

        button.addEventListener("click", () => {

            setWritingMode(button.dataset.mode);
        });
    });


    const savedMode = localStorage.getItem(
        "bloom_journal_writing_mode"
    );

    setWritingMode(
        savedMode === "handwriting"
            ? "handwriting"
            : "calligraphy"
    );


    /* =====================================
       15. BOOKMARK ENTRIES
    ===================================== */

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


    /* =====================================
       16. BUTTON EVENTS
    ===================================== */

    if (newEntryButton) {

        newEntryButton.addEventListener("click", () => {

            saveCurrentPage();

            createEntry(currentCategory);

            renderEntryList();

            entryTitle.focus();
        });
    }


    if (saveButton) {

        saveButton.addEventListener("click", () => {

            if (!currentEntryId) {

                createEntry(currentCategory);
            }

            saveCurrentPage();

            showSaveStatus("♡ Saved with love!");
        });
    }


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


    /* =====================================
       17. AUTOMATIC SAVING
    ===================================== */

    if (journalWriting) {

        journalWriting.addEventListener("input", () => {

            enforceWordLimit();

            if (currentEntryId) {

                saveCurrentPage();

            } else {

                showSaveStatus("✧ Save your first thoughts...");
            }
        });
    }


    if (entryTitle) {

        entryTitle.addEventListener("input", () => {

            const entry = getCurrentEntry();

            if (entry) {

                entry.title = entryTitle.value.trim();

                entry.dateUpdated = new Date().toISOString();

                if (entryHeading) {

                    entryHeading.textContent =
                        entry.title || "A New Beginning";
                }

                saveJournalData();

                renderEntryList();
            }
        });
    }


    /* =====================================
       18. START THE JOURNAL
    ===================================== */

    loadJournal();

    const firstEntry = entries.find(
        entry => entry.category === currentCategory
    );

    if (firstEntry) {

        currentEntryId = firstEntry.id;

        currentPage = 0;

        displayCurrentEntry();

    } else {

        displayCurrentEntry();
    }

    renderEntryList();

    updateWordCounter();

    console.log("♡ 2027 Bloom Journal is ready!");

});
