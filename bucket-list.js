
// ==========================================
// 2027 BLOOM — BUCKET LIST
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "bloomBucketList2027";
    const MEMORY_KEY = "bloomBucketMemories2027";
    const HIGHLIGHT_KEY = "bloomBucketHighlights2027";

    let adventures = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    let memories = JSON.parse(localStorage.getItem(MEMORY_KEY)) || [];
    let highlights = JSON.parse(localStorage.getItem(HIGHLIGHT_KEY)) || [];

    // --------------------------------------
    // FEATURE NAVIGATION
    // --------------------------------------

    const stickyNotes = document.querySelectorAll(".sticky-note");
    const sections = document.querySelectorAll(".feature-section");
    const welcome = document.getElementById("featureWelcome");

    stickyNotes.forEach(note => {
        note.addEventListener("click", () => {
            const target = note.dataset.section;

            sections.forEach(section => section.classList.remove("active"));

            const selected = document.getElementById(target);

            if (selected) {
                selected.classList.add("active");
                welcome.style.display = "none";

                selected.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });

    // --------------------------------------
    // SAVE ADVENTURES
    // --------------------------------------

    const adventureForm = document.getElementById("adventureForm");
    const adventureInput = document.getElementById("adventureInput");
    const adventureCategory = document.getElementById("adventureCategory");

    adventureForm.addEventListener("submit", event => {
        event.preventDefault();

        const title = adventureInput.value.trim();

        if (!title) return;

        adventures.push({
            id: Date.now(),
            title,
            category: adventureCategory.value,
            completed: false
        });

        saveAdventures();
        adventureForm.reset();
    });

    function saveAdventures() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(adventures));
        renderAdventures();
        renderTracker();
        renderProgress();
    }

    function renderAdventures() {
        const container = document.getElementById("bucketItems");
        container.innerHTML = "";

        if (!adventures.length) {
            container.innerHTML = "<p>Your adventure list is waiting for its first dream. ♡</p>";
            return;
        }

        adventures.forEach(adventure => {
            const card = document.createElement("div");
            card.className = "adventure-item" + (adventure.completed ? " completed" : "");

            const title = document.createElement("span");
            title.textContent = adventure.title;

            const category = document.createElement("small");
            category.className = "item-category";
            category.textContent = adventure.category;

            const actions = document.createElement("div");
            actions.className = "item-actions";

            const completeButton = document.createElement("button");
            completeButton.textContent = adventure.completed ? "Undo" : "Completed ✓";

            completeButton.addEventListener("click", () => {
                adventure.completed = !adventure.completed;
                saveAdventures();
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                adventures = adventures.filter(item => item.id !== adventure.id);
                saveAdventures();
            });

            actions.append(completeButton, deleteButton);
            card.append(title, category, actions);
            container.appendChild(card);
        });
    }

    // --------------------------------------
    // ADVENTURE TRACKER
    // --------------------------------------

    function renderTracker() {
        const container = document.getElementById("trackerItems");
        const total = adventures.length;
        const completed = adventures.filter(item => item.completed).length;
        const remaining = total - completed;

        document.getElementById("trackerTotal").textContent = total;
        document.getElementById("trackerCompleted").textContent = completed;
        document.getElementById("trackerRemaining").textContent = remaining;

        container.innerHTML = "";

        adventures.forEach(adventure => {
            const card = document.createElement("div");
            card.className = "tracker-item";

            const title = document.createElement("div");
            title.textContent = adventure.completed ? "♡ " + adventure.title : "✧ " + adventure.title;

            const category = document.createElement("small");
            category.className = "item-category";
            category.textContent = adventure.category;

            const status = document.createElement("p");
            status.textContent = adventure.completed ? "Completed! 🎉" : "Still waiting for its moment...";

            card.append(title, category, status);
            container.appendChild(card);
        });

        if (!total) {
            container.innerHTML = "<p>No adventures added yet. Start dreaming!</p>";
        }
    }

    // --------------------------------------
    // MEMORY SCRAPBOOK
    // --------------------------------------

    document.getElementById("memoryForm").addEventListener("submit", event => {
        event.preventDefault();

        const title = document.getElementById("memoryTitle").value.trim();
        const description = document.getElementById("memoryDescription").value.trim();
        const image = document.getElementById("memoryImage").value.trim();

        if (!title) return;

        memories.push({
            id: Date.now(),
            title,
            description,
            image,
            date: new Date().toLocaleDateString()
        });

        localStorage.setItem(MEMORY_KEY, JSON.stringify(memories));

        event.target.reset();
        renderMemories();
    });

    function renderMemories() {
        const wall = document.getElementById("memoryWall");
        wall.innerHTML = "";

        memories.forEach(memory => {
            const card = document.createElement("article");
            card.className = "memory-card";

            if (memory.image) {
                const image = document.createElement("img");
                image.src = memory.image;
                image.alt = memory.title;
                image.onerror = () => image.remove();
                card.appendChild(image);
            }

            const title = document.createElement("h3");
            title.textContent = memory.title;

            const description = document.createElement("p");
            description.textContent = memory.description;

            const date = document.createElement("small");
            date.textContent = memory.date;

            const remove = document.createElement("button");
            remove.textContent = "Remove memory";
            remove.className = "memory-delete";

            remove.style.cssText = "display:block;margin-top:12px;padding:7px;border:0;border-radius:6px;background:#dceaff;color:#344b70;cursor:pointer;";

            remove.addEventListener("click", () => {
                memories = memories.filter(item => item.id !== memory.id);
                localStorage.setItem(MEMORY_KEY, JSON.stringify(memories));
                renderMemories();
            });

            card.append(title, description, date, remove);
            wall.appendChild(card);
        });
    }

    // --------------------------------------
    // PROGRESS TRACKER
    // --------------------------------------

    function renderProgress() {
        const total = adventures.length;
        const completed = adventures.filter(item => item.completed).length;
        const percentage = total ? Math.round((completed / total) * 100) : 0;

        document.getElementById("progressPercentage").textContent = percentage + "%";
        document.getElementById("progressFill").style.width = percentage + "%";

        let message = "Your adventure is just beginning. ✨";

        if (percentage === 100 && total > 0) {
            message = "You did it! What an incredible year! ♡";
        } else if (percentage >= 75) {
            message = "Look at you go! Almost there! 🦋";
        } else if (percentage >= 50) {
            message = "Halfway through your dreams. Keep blooming! 🌷";
        } else if (percentage > 0) {
            message = "Every little step counts. Keep going! 💙";
        }

        document.getElementById("progressMessage").textContent = message;

        const breakdown = document.getElementById("progressBreakdown");
        breakdown.innerHTML = "";

        const categories = [...new Set(adventures.map(item => item.category))];

        categories.forEach(category => {
            const items = adventures.filter(item => item.category === category);
            const done = items.filter(item => item.completed).length;

            const card = document.createElement("div");
            card.className = "progress-category";
            card.textContent = `${category}: ${done}/${items.length} completed`;

            breakdown.appendChild(card);
        });
    }

    // --------------------------------------
    // 2027 HIGHLIGHTS
    // --------------------------------------

    document.getElementById("highlightForm").addEventListener("submit", event => {
        event.preventDefault();

        const input = document.getElementById("highlightInput");
        const text = input.value.trim();

        if (!text) return;

        highlights.push({
            id: Date.now(),
            text
        });

        localStorage.setItem(HIGHLIGHT_KEY, JSON.stringify(highlights));

        input.value = "";
        renderHighlights();
    });

    function renderHighlights() {
        const wall = document.getElementById("highlightWall");
        wall.innerHTML = "";

        highlights.forEach(highlight => {
            const card = document.createElement("div");
            card.className = "highlight-item";

            const text = document.createElement("span");
            text.textContent = "♡ " + highlight.text;

            const remove = document.createElement("button");
            remove.textContent = "×";
            remove.style.cssText = "float:right;border:0;background:transparent;color:#526c97;font-size:20px;cursor:pointer;";

            remove.addEventListener("click", () => {
                highlights = highlights.filter(item => item.id !== highlight.id);
                localStorage.setItem(HIGHLIGHT_KEY, JSON.stringify(highlights));
                renderHighlights();
            });

            card.append(text, remove);
            wall.appendChild(card);
        });

        if (!highlights.length) {
            wall.innerHTML = "<p>Your 2027 highlights will live here. ♡</p>";
        }
    }

    // --------------------------------------
    // INITIAL DISPLAY
    // --------------------------------------

    renderAdventures();
    renderTracker();
    renderMemories();
    renderProgress();
    renderHighlights();

});
