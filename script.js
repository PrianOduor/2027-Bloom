
/* =========================================
   2027 BLOOM — DASHBOARD FUNCTIONALITY
   BLUE DREAM EDITION
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. STORAGE KEYS
    ===================================== */

    const TASKS_KEY = "bloom2027DashboardTasks";
    const MOOD_KEY = "bloom2027DashboardMood";
    const WATER_KEY = "bloom2027DashboardWater";

    const GOALS_KEY = "bloom2027Goals";

    function saveData(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function loadData(key, fallback) {
        try {
            const saved = localStorage.getItem(key);
            return saved === null ? fallback : JSON.parse(saved);
        } catch (error) {
            console.error("Could not load saved data:", error);
            return fallback;
        }
    }


    /* =====================================
       2. CURRENT DATE
    ===================================== */

    const currentDate = document.getElementById("current-date");

    function updateCurrentDate() {
        if (!currentDate) return;

        const today = new Date();

        currentDate.textContent = today.toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    updateCurrentDate();


    /* =====================================
       3. DAILY PRIORITIES
    ===================================== */

    const taskList = document.getElementById("task-list");
    const newTaskInput = document.getElementById("new-task");
    const addTaskButton = document.getElementById("add-task");

    let tasks = loadData(TASKS_KEY, null);

    // Import existing HTML tasks on the first run.
    if (tasks === null) {
        tasks = [];

        if (taskList) {
            taskList.querySelectorAll(".priority-task").forEach(row => {
                const checkbox = row.querySelector(".task-checkbox");
                const label = row.querySelector("span:nth-child(2)");

                if (label) {
                    tasks.push({
                        id: Date.now() + Math.random(),
                        title: label.textContent.trim(),
                        completed: checkbox ? checkbox.checked : false
                    });
                }
            });
        }

        saveData(TASKS_KEY, tasks);
    }

    const progressNumber = document.getElementById("progress-number");
    const taskCount = document.getElementById("task-count");

    function renderTasks() {
        if (!taskList) return;

        taskList.innerHTML = "";

        tasks.forEach(task => {
            const row = document.createElement("div");
            row.className = "priority-task";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "task-checkbox";
            checkbox.checked = task.completed;

            checkbox.addEventListener("change", () => {
                task.completed = checkbox.checked;
                saveData(TASKS_KEY, tasks);
                renderTasks();
            });

            const label = document.createElement("span");
            label.textContent = task.title;

            const star = document.createElement("span");
            star.className = "task-star";
            star.textContent = "✧";

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "×";
            deleteButton.setAttribute("aria-label", "Delete task");
            deleteButton.style.cssText =
                "margin-left:10px;background:none;border:none;color:#E9A9CA;font-size:20px;cursor:pointer;";

            deleteButton.addEventListener("click", () => {
                tasks = tasks.filter(item => item.id !== task.id);
                saveData(TASKS_KEY, tasks);
                renderTasks();
            });

            row.append(checkbox, label, star, deleteButton);
            taskList.appendChild(row);
        });

        updateTaskProgress();
    }

    function updateTaskProgress() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;

        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        if (progressNumber) {
            progressNumber.textContent = percentage + "%";
        }

        if (taskCount) {
            taskCount.textContent = `${completed} of ${total} completed`;
        }

        const circle = document.querySelector(".progress-circle");

        if (circle) {
            circle.style.background = `conic-gradient(
                #DCA9D2 ${percentage * 3.6}deg,
                rgba(255,255,255,.12) ${percentage * 3.6}deg
            )`;
        }
    }

    function addTask() {
        if (!newTaskInput) return;

        const title = newTaskInput.value.trim();

        if (!title) return;

        tasks.push({
            id: Date.now() + Math.random(),
            title,
            completed: false
        });

        saveData(TASKS_KEY, tasks);
        newTaskInput.value = "";
        renderTasks();
    }

    if (addTaskButton) {
        addTaskButton.addEventListener("click", addTask);
    }

    if (newTaskInput) {
        newTaskInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                addTask();
            }
        });
    }

    renderTasks();


    /* =====================================
       4. MOOD DIARY
    ===================================== */

    const moodButtons = document.querySelectorAll(
        ".mood-options button[data-mood]"
    );

    const moodMessage = document.getElementById("mood-message");

    const moodMessages = {
        Happy: "Keep shining, beautiful. Let your happiness bloom. ✨",
        Loved: "You are worthy of love, care and beautiful things. 💗",
        Okay: "One step at a time. You are doing just fine. 🌷",
        Tired: "Rest is productive too. Be gentle with yourself. 💙"
    };

    function selectMood(mood) {
        moodButtons.forEach(button => {
            button.classList.toggle(
                "selected",
                button.dataset.mood === mood
            );
        });

        if (moodMessage) {
            moodMessage.textContent =
                moodMessages[mood] || "Your feelings matter. 💙";
        }
    }

    moodButtons.forEach(button => {
        button.addEventListener("click", () => {
            const mood = button.dataset.mood;

            saveData(MOOD_KEY, mood);
            selectMood(mood);
        });
    });

    const savedMood = loadData(MOOD_KEY, null);

    if (savedMood) {
        selectMood(savedMood);
    }


    /* =====================================
       5. HYDRATION TRACKER
    ===================================== */

    const waterGlasses = document.querySelectorAll(".water-glass");
    const waterCount = document.getElementById("water-count");

    let glassesDrunk = loadData(WATER_KEY, 0);

    function updateWater() {
        waterGlasses.forEach((glass, index) => {
            glass.classList.toggle(
                "filled",
                index < glassesDrunk
            );
        });

        if (waterCount) {
            waterCount.textContent =
                `${glassesDrunk} / 8 glasses completed`;
        }
    }

    waterGlasses.forEach((glass, index) => {
        glass.addEventListener("click", () => {
            // Clicking a glass sets the total to that glass number.
            glassesDrunk = index + 1;

            saveData(WATER_KEY, glassesDrunk);
            updateWater();
        });
    });

    updateWater();


    /* =====================================
       6. MINI CALENDAR
    ===================================== */

    const calendarMonth = document.getElementById("calendar-month");
    const calendarDays = document.getElementById("calendar-days");

    const previousMonth = document.getElementById("previous-month");
    const nextMonth = document.getElementById("next-month");

    let displayedDate = new Date();
    displayedDate.setDate(1);

    function renderCalendar() {
        if (!calendarMonth || !calendarDays) return;

        const year = displayedDate.getFullYear();
        const month = displayedDate.getMonth();

        calendarMonth.textContent =
            displayedDate.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric"
            });

        calendarDays.innerHTML = "";

        const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

        weekdays.forEach(day => {
            const heading = document.createElement("span");
            heading.textContent = day;
            calendarDays.appendChild(heading);
        });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
            const empty = document.createElement("span");
            calendarDays.appendChild(empty);
        }

        const today = new Date();

        for (let day = 1; day <= daysInMonth; day++) {
            const dateCell = document.createElement("span");

            dateCell.textContent = day;
            dateCell.classList.add("calendar-day");

            if (
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear()
            ) {
                dateCell.classList.add("today");
            }

            calendarDays.appendChild(dateCell);
        }
    }

    if (previousMonth) {
        previousMonth.addEventListener("click", () => {
            displayedDate.setMonth(displayedDate.getMonth() - 1);
            renderCalendar();
        });
    }

    if (nextMonth) {
        nextMonth.addEventListener("click", () => {
            displayedDate.setMonth(displayedDate.getMonth() + 1);
            renderCalendar();
        });
    }

    renderCalendar();


    /* =====================================
       7. YEARLY GOALS STATISTICS
    ===================================== */

    function updateYearlyGoals() {
        const goals = loadData(GOALS_KEY, []);

        const total = goals.length;

        const achieved = goals.filter(goal =>
            goal.completed === true ||
            Number(goal.progress) >= 100
        ).length;

        const percentage = total === 0
            ? 0
            : Math.round((achieved / total) * 100);

        const percentageElement =
            document.getElementById("yearly-goals-percentage");

        const achievedElement =
            document.getElementById("yearly-goals-achieved");

        const totalElement =
            document.getElementById("yearly-goals-total");

        if (percentageElement) {
            percentageElement.textContent = percentage + "%";
        }

        if (achievedElement) {
            achievedElement.textContent = achieved;
        }

        if (totalElement) {
            totalElement.textContent = total;
        }
    }

    /* =====================================
       8. DAYS REMAINING IN 2027
    ===================================== */

    function updateDaysRemaining() {
        const element = document.getElementById("days-remaining");

        if (!element) return;

        const today = new Date();

        const endOfYear = new Date(2027, 11, 31);

        const todayDate = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        const difference = Math.max(
            0,
            Math.ceil(
                (endOfYear - todayDate) / (1000 * 60 * 60 * 24)
            )
        );

        element.textContent = difference;
    }

    updateYearlyGoals();
    updateDaysRemaining();

    // Refresh goal statistics when returning to the dashboard.
    window.addEventListener("focus", updateYearlyGoals);

    window.addEventListener("storage", event => {
        if (event.key === GOALS_KEY) {
            updateYearlyGoals();
        }
    });

});


/* =========================================
   2027 BLOOM — VISION BOARD ENGINE
   IndexedDB + Image Compression + CRUD
========================================= */

(() => {
    const root = document.getElementById("vision-board");
    if (!root) return;

    const DB_NAME = "BloomVisionBoard";
    const DB_VERSION = 1;
    const STORE = "visions";
    const CATEGORY_STORE = "categories";

    const defaultCategories = [
        "Dream Lifestyle",
        "Career & Education",
        "Financial Freedom",
        "Business",
        "Love & Relationships",
        "Faith & Spirituality",
        "Health & Wellness",
        "Travel & Adventure",
        "Personal Growth",
        "Dream Home"
    ];

    let db;
    let categories = [...defaultCategories];
    let visions = [];
    let activeCategory = "all";
    let editingId = null;
    let currentType = "picture";
    let selectedImageBlob = null;

    const $ = id => document.getElementById(id);

    const flower = $("vb-flower");
    const collage = $("vb-collage");
    const empty = $("vb-empty");
    const modal = $("vb-modal");
    const categoryModal = $("vb-category-modal");
    const categorySelect = $("vb-item-category");
    const saveButton = $("vb-save-item");

    function status(message) {
        $("vb-status").textContent = message;
    }

    function openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = event => {
                const database = event.target.result;

                if (!database.objectStoreNames.contains(STORE)) {
                    const store = database.createObjectStore(STORE, {
                        keyPath: "id",
                        autoIncrement: true
                    });

                    store.createIndex("category", "category", {
                        unique: false
                    });

                    store.createIndex("order", "order", {
                        unique: false
                    });
                }

                if (!database.objectStoreNames.contains(CATEGORY_STORE)) {
                    database.createObjectStore(CATEGORY_STORE, {
                        keyPath: "name"
                    });
                }
            };

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    function transaction(storeName, mode, action) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, mode);
            const store = tx.objectStore(storeName);
            let result;

            try {
                result = action(store);
            } catch (error) {
                reject(error);
                return;
            }

            tx.oncomplete = () => resolve(result?.result);
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
        });
    }

    function getAll(storeName) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, "readonly");
            const request = tx.objectStore(storeName).getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async function saveVision(vision) {
        await transaction(STORE, "readwrite", store => store.put(vision));
    }

    async function deleteVision(id) {
        await transaction(STORE, "readwrite", store => store.delete(id));
    }

    async function saveCategory(name) {
        await transaction(CATEGORY_STORE, "readwrite", store => {
            store.put({ name });
        });
    }

    async function loadData() {
        const [savedVisions, savedCategories] = await Promise.all([
            getAll(STORE),
            getAll(CATEGORY_STORE)
        ]);

        visions = savedVisions;
        categories = [
            ...defaultCategories,
            ...savedCategories
                .map(item => item.name)
                .filter(name => !defaultCategories.includes(name))
        ];

        renderCategories();
        renderBoard();
    }

    // Compress uploaded images to max 900px and JPEG.
    function compressImage(file) {
        return new Promise((resolve, reject) => {
            if (!file || !file.type.startsWith("image/")) {
                reject(new Error("Please choose an image file."));
                return;
            }

            const reader = new FileReader();

            reader.onerror = () => reject(new Error("Could not read the image."));
            reader.onload = () => {
                const image = new Image();

                image.onerror = () => reject(new Error("Could not process the image."));
                image.onload = () => {
                    const maxSize = 900;
                    const scale = Math.min(
                        1,
                        maxSize / Math.max(image.width, image.height)
                    );

                    const width = Math.max(1, Math.round(image.width * scale));
                    const height = Math.max(1, Math.round(image.height * scale));

                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;

                    const context = canvas.getContext("2d");
                    context.fillStyle = "#ffffff";
                    context.fillRect(0, 0, width, height);
                    context.drawImage(image, 0, 0, width, height);

                    canvas.toBlob(blob => {
                        if (!blob) {
                            reject(new Error("Image conversion failed."));
                            return;
                        }

                        resolve(blob);
                    }, "image/jpeg", 0.85);
                };

                image.src = reader.result;
            };

            reader.readAsDataURL(file);
        });
    }

    function renderCategories() {
        flower.querySelectorAll(".vb-petal.custom-petal").forEach(el => el.remove());

        const positions = [
            [50, 4], [76, 12], [94, 35], [94, 65], [76, 88],
            [50, 96], [24, 88], [6, 65], [6, 35], [24, 12]
        ];

        const customCategories = categories.filter(
            category => !defaultCategories.includes(category)
        );

        customCategories.forEach((category, index) => {
            const position = positions[index % positions.length];
            const button = document.createElement("button");

            button.type = "button";
            button.className = "vb-petal custom-petal";
            button.dataset.category = category;
            button.style.setProperty("--x", position[0] + "%");
            button.style.setProperty("--y", position[1] + "%");

            const icon = document.createElement("span");
            icon.textContent = "✿";

            const label = document.createElement("small");
            label.textContent = category;

            button.append(icon, label);
            flower.appendChild(button);
        });

        categorySelect.innerHTML = "";

        categories.forEach(category => {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categorySelect.appendChild(option);
        });
    }

    function renderBoard() {
        collage.innerHTML = "";

        const visibleVisions = visions
            .filter(vision =>
                activeCategory === "all" ||
                vision.category === activeCategory
            )
            .sort((a, b) => (a.order || 0) - (b.order || 0));

        const isEmpty = visibleVisions.length === 0;

        empty.hidden = !isEmpty;
        collage.style.display = isEmpty ? "none" : "block";

        $("vb-current-title").textContent =
            activeCategory === "all" ? "Everything I'm Becoming" : activeCategory;

        $("vb-current-description").textContent =
            activeCategory === "all"
                ? "All the beautiful things I'm calling into my life."
                : "Every little step towards this dream matters.";

        flower.querySelectorAll(".vb-petal").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.category === activeCategory
            );
        });

        visibleVisions.forEach(vision => {
            collage.appendChild(createCard(vision, visibleVisions));
        });
    }

    function createCard(vision, visibleVisions) {
        const card = document.createElement("article");
        card.className = "vb-card";

        if (vision.type === "picture" && vision.image) {
            const image = document.createElement("img");
            image.src = URL.createObjectURL(vision.image);
            image.alt = vision.caption || "Vision board photograph";
            image.addEventListener("load", () => URL.revokeObjectURL(image.src), {
                once: true
            });
            card.appendChild(image);
        }

        const content = document.createElement("div");
        content.className = "vb-card-content";

        const category = document.createElement("span");
        category.className = "vb-card-category";
        category.textContent = vision.category;
        content.appendChild(category);

        if (vision.type === "quote") {
            const quote = document.createElement("div");
            quote.className = "vb-card-quote";
            quote.textContent = "“" + vision.text + "”";
            content.appendChild(quote);

            if (vision.author) {
                const author = document.createElement("div");
                author.className = "vb-card-author";
                author.textContent = "— " + vision.author;
                content.appendChild(author);
            }
        }

        if (vision.type === "note") {
            const title = document.createElement("h3");
            title.className = "vb-card-note-title";
            title.textContent = vision.title || "My intention";

            const note = document.createElement("p");
            note.className = "vb-card-caption";
            note.textContent = vision.text;

            content.append(title, note);
        }

        if (vision.type === "picture") {
            const caption = document.createElement("p");
            caption.className = "vb-card-caption";
            caption.textContent = vision.caption || "";
            content.appendChild(caption);
        }

        card.appendChild(content);

        const actions = document.createElement("div");
        actions.className = "vb-card-actions";

        const index = visibleVisions.findIndex(item => item.id === vision.id);

        const up = document.createElement("button");
        up.type = "button";
        up.textContent = "↑";
        up.title = "Move up";
        up.disabled = index === 0;
        up.addEventListener("click", () => moveVision(vision, visibleVisions, -1));

        const down = document.createElement("button");
        down.type = "button";
        down.textContent = "↓";
        down.title = "Move down";
        down.disabled = index === visibleVisions.length - 1;
        down.addEventListener("click", () => moveVision(vision, visibleVisions, 1));

        const edit = document.createElement("button");
        edit.type = "button";
        edit.textContent = "✎";
        edit.title = "Edit";
        edit.addEventListener("click", () => openEditModal(vision));

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "×";
        remove.title = "Delete";
        remove.addEventListener("click", () => removeVision(vision.id));

        actions.append(up, down, edit, remove);
        card.appendChild(actions);

        return card;
    }

    async function moveVision(vision, visibleVisions, direction) {
        const index = visibleVisions.findIndex(item => item.id === vision.id);
        const target = visibleVisions[index + direction];

        if (!target) return;

        const currentOrder = vision.order || 0;
        vision.order = target.order || 0;
        target.order = currentOrder;

        try {
            await Promise.all([
                saveVision(vision),
                saveVision(target)
            ]);
            await loadData();
        } catch (error) {
            status("We couldn't reorder those dreams. Please try again.");
        }
    }

    async function removeVision(id) {
        if (!confirm("Remove this dream from your vision board?")) return;

        try {
            await deleteVision(id);
            await loadData();
            status("Your vision board has been updated. ✧");
        } catch (error) {
            status("We couldn't delete that item.");
        }
    }

    function openModal(type) {
        editingId = null;
        currentType = type;
        selectedImageBlob = null;

        $("vb-modal-title").textContent = "Add to your dreams";
        $("vb-error").textContent = "";
        $("vb-picture-file").value = "";
        $("vb-image-preview").hidden = true;

        $("vb-picture-fields").hidden = type !== "picture";
        $("vb-quote-fields").hidden = type !== "quote";
        $("vb-note-fields").hidden = type !== "note";

        $("vb-picture-caption").value = "";
        $("vb-quote-text").value = "";
        $("vb-quote-author").value = "";
        $("vb-note-title").value = "";
        $("vb-note-text").value = "";

        categorySelect.value =
            activeCategory === "all" ? categories[0] : activeCategory;

        modal.hidden = false;
    }

    function openEditModal(vision) {
        editingId = vision.id;
        currentType = vision.type;
        selectedImageBlob = vision.image || null;

        openModal(vision.type);
        editingId = vision.id;

        $("vb-modal-title").textContent = "Edit your dream";
        categorySelect.value = vision.category;

        if (vision.type === "picture") {
            $("vb-picture-caption").value = vision.caption || "";

            if (vision.image) {
                const preview = $("vb-image-preview");
                preview.src = URL.createObjectURL(vision.image);
                preview.hidden = false;
                preview.onload = () => URL.revokeObjectURL(preview.src);
            }
        }

        if (vision.type === "quote") {
            $("vb-quote-text").value = vision.text || "";
            $("vb-quote-author").value = vision.author || "";
        }

        if (vision.type === "note") {
            $("vb-note-title").value = vision.title || "";
            $("vb-note-text").value = vision.text || "";
        }
    }

    $("vb-picture-file").addEventListener("change", async event => {
        const file = event.target.files[0];
        if (!file) return;

        try {
            selectedImageBlob = await compressImage(file);

            const preview = $("vb-image-preview");
            preview.src = URL.createObjectURL(selectedImageBlob);
            preview.hidden = false;
            preview.onload = () => URL.revokeObjectURL(preview.src);
        } catch (error) {
            $("vb-error").textContent = error.message;
        }
    });

    async function saveCurrentItem() {
        const category = categorySelect.value;
        const existing = editingId
            ? visions.find(item => item.id === editingId)
            : null;

        const item = {
            ...(existing || {}),
            category,
            type: currentType,
            order: existing ? existing.order : Date.now()
        };

        if (currentType === "picture") {
            if (!selectedImageBlob) {
                $("vb-error").textContent = "Please choose a picture first.";
                return;
            }

            item.image = selectedImageBlob;
            item.caption = $("vb-picture-caption").value.trim();
        }

        if (currentType === "quote") {
            item.text = $("vb-quote-text").value.trim();
            item.author = $("vb-quote-author").value.trim();

            if (!item.text) {
                $("vb-error").textContent = "Please write your quote.";
                return;
            }
        }

        if (currentType === "note") {
            item.title = $("vb-note-title").value.trim();
            item.text = $("vb-note-text").value.trim();

            if (!item.text) {
                $("vb-error").textContent = "Please write your note.";
                return;
            }
        }

        saveButton.disabled = true;
        saveButton.textContent = "Saving your dream...";

        try {
            if (existing) {
                item.id = existing.id;
            }

            await saveVision(item);
            modal.hidden = true;
            await loadData();
            status("Your dream has been saved. ✨");
        } catch (error) {
            $("vb-error").textContent =
                "We couldn't save this item. Your browser may be out of storage.";
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save to my vision board ✧";
        }
    }

    flower.addEventListener("click", event => {
        const button = event.target.closest(".vb-petal");
        if (!button) return;

        activeCategory = button.dataset.category;
        renderBoard();
    });

    $("vb-show-all").addEventListener("click", () => {
        activeCategory = "all";
        renderBoard();
    });

    root.querySelectorAll(".vb-add-button").forEach(button => {
        button.addEventListener("click", () => openModal(button.dataset.type));
    });

    saveButton.addEventListener("click", saveCurrentItem);

    $("vb-close-modal").addEventListener("click", () => {
        modal.hidden = true;
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) modal.hidden = true;
    });

    $("vb-add-category").addEventListener("click", () => {
        $("vb-category-name").value = "";
        $("vb-category-error").textContent = "";
        categoryModal.hidden = false;
    });

    $("vb-close-category").addEventListener("click", () => {
        categoryModal.hidden = true;
    });

    $("vb-save-category").addEventListener("click", async () => {
        const name = $("vb-category-name").value.trim();

        if (!name) {
            $("vb-category-error").textContent = "Give your new petal a name.";
            return;
        }

        if (categories.some(item => item.toLowerCase() === name.toLowerCase())) {
            $("vb-category-error").textContent = "That category already exists.";
            return;
        }

        try {
            await saveCategory(name);
            categories.push(name);
            renderCategories();
            categoryModal.hidden = true;
            status("Your new petal has bloomed! ✿");
        } catch (error) {
            $("vb-category-error").textContent = "We couldn't save this category.";
        }
    });

    async function initialise() {
        if (!("indexedDB" in window)) {
            status("IndexedDB is not supported in this browser.");
            return;
        }

        try {
            db = await openDatabase();
            await loadData();
        } catch (error) {
            console.error("Vision Board database error:", error);
            status("Your Vision Board could not open its storage. Please refresh and try again.");
        }
    }

    initialise();
})();


/* =========================================
   2027 BLOOM — GOALS OBSERVATORY
========================================= */

// Temporary empty goal collection.
// We will connect this to the goal creation system next.

let bloomgoals = [];

// Calculate goal statistics
function updateGoalStatistics() {

    const total = bloomGoals.length;

    const completed = bloomGoals.filter(
        goal => goal.completed
    ).length;

    const active = bloomGoals.filter(
        goal => !goal.completed
    ).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = bloomGoals.filter(goal => {

        if (!goal.deadline || goal.completed) return false;

        const deadline = new Date(goal.deadline + "T00:00:00");

        const difference = deadline - today;

        return difference >= 0 &&
               difference <= 7 * 24 * 60 * 60 * 1000;

    }).length;

    document.getElementById("total-goals").textContent = total;

    document.getElementById("active-goals").textContent = active;

    document.getElementById("completed-goals").textContent = completed;

    document.getElementById("upcoming-goals").textContent = upcoming;

    // Calculate overall progress
    const progress = total === 0
        ? 0
        : Math.round(
            bloomGoals.reduce(
                (sum, goal) => sum + (goal.completed ? 100 : goal.progress || 0),
                0
            ) / total
        );

    // Update the yearly progress ring
    const circumference = 2 * Math.PI * 96;

    const ring = document.querySelector(".orb-fill");

    if (ring) {
        ring.style.strokeDasharray = circumference;
        ring.style.strokeDashoffset =
            circumference - (progress / 100) * circumference;
    }
}

// Initial display
updateGoalStatistics();



/* =========================================
   2027 BLOOM — GOALS OBSERVATORY
   COMPLETE GOAL MANAGEMENT ENGINE
========================================= */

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

let bloomGoals = JSON.parse(
    localStorage.getItem(GOALS_STORAGE_KEY) || "[]"
);

let customCategories = JSON.parse(
    localStorage.getItem(CATEGORIES_STORAGE_KEY) || "[]"
);

let editingGoalId = null;
let currentFilter = "all";
let currentPriority = "all";
let currentCategory = "all";


/* =========================================
   ELEMENTS
========================================= */

const goalForm = document.getElementById("goal-form");
const goalModal = document.getElementById("goal-modal");
const goalGrid = document.getElementById("project-circle-grid");

const categoryForm = document.getElementById("category-form");
const categorySelect = document.getElementById("goal-category");


/* =========================================
   STORAGE
========================================= */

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


/* =========================================
   DATE HELPERS
========================================= */

function getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
}

function getDeadlineStatus(deadline, completed) {

    if (completed) return "Completed";
    if (!deadline) return "No deadline";

    const date = new Date(deadline + "T00:00:00");
    const difference = date - getToday();

    if (difference < 0) return "Overdue";
    if (difference === 0) return "Due today";

    if (difference <= 7 * 86400000) {
        return "Due soon";
    }

    return "Upcoming";
}


/* =========================================
   STATISTICS + DREAM UNIVERSE
========================================= */

function updateGoalStatistics() {

    const total = bloomGoals.length;

    const completed = bloomGoals.filter(
        goal => goal.completed
    ).length;

    const active = total - completed;

    const upcoming = bloomGoals.filter(goal => {

        if (!goal.deadline || goal.completed) return false;

        const difference =
            new Date(goal.deadline + "T00:00:00") - getToday();

        return difference >= 0 &&
            difference <= 7 * 86400000;

    }).length;

    const overdue = bloomGoals.filter(goal =>
        !goal.completed &&
        getDeadlineStatus(goal.deadline, false) === "Overdue"
    ).length;

    const progress = total
        ? Math.round(
            bloomGoals.reduce(
                (sum, goal) =>
                    sum + (goal.completed ? 100 : Number(goal.progress || 0)),
                0
            ) / total
        )
        : 0;

    document.getElementById("total-goals").textContent = total;
    document.getElementById("active-goals").textContent = active;
    document.getElementById("completed-goals").textContent = completed;
    document.getElementById("upcoming-goals").textContent = upcoming;

    const ring = document.querySelector(".orb-fill");
    const circumference = 2 * Math.PI * 96;

    if (ring) {
        ring.style.strokeDasharray = circumference;
        ring.style.strokeDashoffset =
            circumference - progress / 100 * circumference;
    }

    renderGrowthInsights(progress, overdue);
}


/* =========================================
   GOAL MODAL
========================================= */

document.getElementById("open-goal-modal")
    .addEventListener("click", () => {

        editingGoalId = null;
        goalForm.reset();

        document.getElementById("goal-modal-heading").textContent =
            "Create a goal";

        document.getElementById("goal-progress").value = 0;

        updateCategoryOptions();

        goalModal.hidden = false;
    });

document.getElementById("close-goal-modal")
    .addEventListener("click", () => {
        goalModal.hidden = true;
    });

goalModal.addEventListener("click", event => {
    if (event.target === goalModal) {
        goalModal.hidden = true;
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        goalModal.hidden = true;
    }
});


/* =========================================
   CATEGORY OPTIONS
========================================= */

function updateCategoryOptions() {

    const previousValue = categorySelect.value;

    categorySelect.innerHTML =
        '<option value="">Choose a category</option>';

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


/* =========================================
   CREATE OR EDIT GOAL
========================================= */

goalForm.addEventListener("submit", event => {

    event.preventDefault();

    const goalData = {

        title: document.getElementById("goal-title").value.trim(),

        description:
            document.getElementById("goal-description").value.trim(),

        category: categorySelect.value,

        duration: document.getElementById("goal-duration").value,

        priority: document.getElementById("goal-priority").value,

        deadline: document.getElementById("goal-deadline").value,

        progress: Math.min(100, Math.max(0,
            Number(document.getElementById("goal-progress").value) || 0
        ))
    };

    if (!goalData.title || !goalData.category) return;

    if (editingGoalId) {

        const goal = bloomGoals.find(
            item => item.id === editingGoalId
        );

        if (goal) {

            Object.assign(goal, goalData);

            goal.completed = goalData.progress === 100;

            if (goal.completed && !goal.completedAt) {
                goal.completedAt = new Date().toISOString();
            }

            if (!goal.completed) {
                goal.completedAt = null;
            }
        }

    } else {

        bloomGoals.push({

            id: Date.now().toString(),

            ...goalData,

            completed: goalData.progress === 100,

            completedAt: goalData.progress === 100
                ? new Date().toISOString()
                : null,

            createdAt: new Date().toISOString()
        });
    }

    saveGoals();

    refreshObservatory();

    goalModal.hidden = true;
    goalForm.reset();
    editingGoalId = null;
});


/* =========================================
   PROJECT CIRCLES
========================================= */

function renderGoals() {

    goalGrid.innerHTML = "";

    const filteredGoals = bloomGoals.filter(goal => {

        const durationMatches =
            currentFilter === "all" ||
            goal.duration === currentFilter;

        const priorityMatches =
            currentPriority === "all" ||
            goal.priority === currentPriority;

        const categoryMatches =
            currentCategory === "all" ||
            goal.category === currentCategory;

        return durationMatches &&
            priorityMatches &&
            categoryMatches;
    });

    if (filteredGoals.length === 0) {

        const empty = document.createElement("div");

        empty.className = "project-empty-state";

        empty.innerHTML = `
            <span>✧</span>
            <h3>Your next achievement starts here.</h3>
            <p>No goals found in this selection. Create a new dream!</p>
        `;

        goalGrid.appendChild(empty);
        return;
    }

    filteredGoals.forEach(goal => {

        const progress = goal.completed
            ? 100
            : Number(goal.progress || 0);

        const radius = 48;
        const circumference = 2 * Math.PI * radius;

        const card = document.createElement("article");
        card.className = "project-goal-card";

        const circle = document.createElement("div");
        circle.className = "goal-circle";

        const svg = document.createElementNS(
            "http://www.w3.org/2000/svg", "svg"
        );

        svg.setAttribute("viewBox", "0 0 120 120");

        const track = document.createElementNS(
            "http://www.w3.org/2000/svg", "circle"
        );

        track.setAttribute("cx", "60");
        track.setAttribute("cy", "60");
        track.setAttribute("r", radius);
        track.classList.add("goal-circle-track");

        const fill = document.createElementNS(
            "http://www.w3.org/2000/svg", "circle"
        );

        fill.setAttribute("cx", "60");
        fill.setAttribute("cy", "60");
        fill.setAttribute("r", radius);
        fill.classList.add("goal-circle-progress");

        fill.style.strokeDasharray = circumference;
        fill.style.strokeDashoffset =
            circumference - progress / 100 * circumference;

        svg.append(track, fill);

        const value = document.createElement("div");
        value.className = "goal-circle-value";
        value.textContent = progress + "%";

        circle.append(svg, value);

        const title = document.createElement("h3");
        title.textContent = goal.title;

        const category = document.createElement("span");
        category.className = "goal-category-label";
        category.textContent = goal.category;

        const description = document.createElement("p");
        description.className = "goal-description";
        description.textContent =
            goal.description || "A dream waiting to bloom.";

        const details = document.createElement("div");
        details.className = "goal-card-details";

        const priority = document.createElement("span");
        priority.className = "priority-label priority-" + goal.priority;
        priority.textContent =
            "✧ " + goal.priority + " priority";

        const deadline = document.createElement("span");
        const deadlineStatus =
            getDeadlineStatus(goal.deadline, goal.completed);

        deadline.className = "deadline-label deadline-" +
            deadlineStatus.toLowerCase().replaceAll(" ", "-");

        deadline.textContent = goal.deadline
            ? "♡ " + goal.deadline + " · " + deadlineStatus
            : "♡ No deadline";

        details.append(priority, deadline);

        const actions = document.createElement("div");
        actions.className = "goal-card-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editGoal(goal.id));

        const completeButton = document.createElement("button");
        completeButton.textContent =
            goal.completed ? "Reopen" : "Complete";

        completeButton.addEventListener("click", () =>
            toggleGoalCompletion(goal.id)
        );

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () =>
            deleteGoal(goal.id)
        );

        actions.append(editButton, completeButton, deleteButton);

        card.append(
            circle,
            title,
            category,
            description,
            details,
            actions
        );

        goalGrid.appendChild(card);
    });
}


/* =========================================
   EDIT GOAL
========================================= */

function editGoal(id) {

    const goal = bloomGoals.find(item => item.id === id);

    if (!goal) return;

    editingGoalId = id;

    updateCategoryOptions();

    document.getElementById("goal-modal-heading").textContent =
        "Edit your goal";

    document.getElementById("goal-title").value = goal.title;

    document.getElementById("goal-description").value =
        goal.description || "";

    categorySelect.value = goal.category;

    document.getElementById("goal-duration").value = goal.duration;

    document.getElementById("goal-priority").value = goal.priority;

    document.getElementById("goal-deadline").value = goal.deadline || "";

    document.getElementById("goal-progress").value =
        goal.completed ? 100 : goal.progress || 0;

    goalModal.hidden = false;
}


/* =========================================
   COMPLETE / REOPEN
========================================= */

function toggleGoalCompletion(id) {

    const goal = bloomGoals.find(item => item.id === id);

    if (!goal) return;

    if (!goal.completed) {

        goal.previousProgress = goal.progress || 0;
        goal.completed = true;
        goal.progress = 100;
        goal.completedAt = new Date().toISOString();

    } else {

        goal.completed = false;
        goal.progress = goal.previousProgress || 0;
        goal.completedAt = null;
    }

    saveGoals();
    refreshObservatory();
}


/* =========================================
   DELETE GOAL
========================================= */

function deleteGoal(id) {

    if (!confirm("Are you sure you want to delete this goal?")) {
        return;
    }

    bloomGoals = bloomGoals.filter(goal => goal.id !== id);

    saveGoals();
    refreshObservatory();
}


/* =========================================
   DURATION FILTERS
========================================= */

document.querySelectorAll(".goal-filter").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".goal-filter")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderGoals();
    });
});


/* =========================================
   PRIORITY FILTERS
========================================= */

document.querySelectorAll(".priority-filter").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".priority-filter")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        currentPriority = button.dataset.priority;

        renderGoals();
    });
});


/* =========================================
   SIX LIFE WORLDS
========================================= */

const WORLD_SYMBOLS = {
    "Education and Career": "✧",
    "Business and Money": "♛",
    "Faith and Spirituality": "☾",
    "Health and Self-Care": "❀",
    "Relationships": "♡",
    "Personal Development": "☆"
};


function renderLifeWorlds() {

    const container = document.getElementById("life-worlds-grid");

    if (!container) return;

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
                    (sum, goal) =>
                        sum + (goal.completed ? 100 : Number(goal.progress || 0)),
                    0
                ) / goals.length
            )
            : 0;

        // BALLOON
        const world = document.createElement("article");
        world.className = "life-world-card";
        world.style.setProperty("--balloon-index", index);

        // CATEGORY SYMBOL
        const symbol = document.createElement("span");
        symbol.className = "world-symbol";
        symbol.textContent = WORLD_SYMBOLS[category] || "✧";

        // CATEGORY NAME
        const heading = document.createElement("h3");
        heading.textContent = category;

        // GOAL COUNT
        const count = document.createElement("p");
        count.className = "world-count";
        count.textContent = `${goals.length} dreams · ${completed} achieved`;

        // PROGRESS TRACK
        const progressTrack = document.createElement("div");
        progressTrack.className = "world-progress-track";

        const progressFill = document.createElement("div");
        progressFill.className = "world-progress-fill";
        progressFill.style.width = progress + "%";

        progressTrack.appendChild(progressFill);

        // PERCENTAGE
        const percentage = document.createElement("span");
        percentage.className = "world-percentage";
        percentage.textContent = progress + "% blooming";

        // EXPLORE BUTTON
        const viewButton = document.createElement("button");
        viewButton.className = "world-explore-button";
        viewButton.textContent = "Explore ✧";

        viewButton.addEventListener("click", () => {

            currentCategory = category;
            currentFilter = "all";
            currentPriority = "all";

            document.querySelectorAll(".goal-filter")
                .forEach(item => item.classList.remove("active"));

            document.querySelector('[data-filter="all"]')
                ?.classList.add("active");

            document.querySelectorAll(".priority-filter")
                .forEach(item => item.classList.remove("active"));

            document.querySelector('[data-priority="all"]')
                ?.classList.add("active");

            renderGoals();

            document.getElementById("project-universe")
                ?.scrollIntoView({ behavior: "smooth" });
        });

        world.append(
            symbol,
            heading,
            count,
            progressTrack,
            percentage,
            viewButton
        );

        container.appendChild(world);
    });
}


/* =========================================
   GROWTH OBSERVATORY — PRIORITIES
========================================= */

function renderPriorityChart() {

    const container =
        document.getElementById("priority-chart");

    container.innerHTML = "";

    ["high", "medium", "low"].forEach(priority => {

        const count = bloomGoals.filter(
            goal => goal.priority === priority
        ).length;

        const row = document.createElement("div");
        row.className = "priority-chart-row";

        const label = document.createElement("span");
        label.textContent =
            priority.charAt(0).toUpperCase() + priority.slice(1);

        const value = document.createElement("strong");
        value.textContent = count + " goals";

        row.append(label, value);
        container.appendChild(row);
    });
}


/* =========================================
   MONTHLY ACHIEVEMENTS
========================================= */

function renderMonthlyAchievements() {

    const container =
        document.getElementById("monthly-achievements");

    container.innerHTML = "";

    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const counts = Array(12).fill(0);

    bloomGoals.forEach(goal => {

        if (!goal.completedAt) return;

        const date = new Date(goal.completedAt);

        if (date.getFullYear() === 2027) {
            counts[date.getMonth()]++;
        }
    });

    const max = Math.max(1, ...counts);

    months.forEach((month, index) => {

        const column = document.createElement("div");
        column.className = "month-column";

        const bar = document.createElement("div");
        bar.className = "month-bar";

        bar.style.height =
            Math.max(5, counts[index] / max * 130) + "px";

        const number = document.createElement("span");
        number.textContent = counts[index];

        const label = document.createElement("small");
        label.textContent = month;

        column.append(number, bar, label);

        container.appendChild(column);
    });
}


/* =========================================
   GROWTH INSIGHTS
========================================= */

function renderGrowthInsights(progress, overdue) {

    const container =
        document.getElementById("growth-insights");

    if (!container) return;

    container.innerHTML = "";

    const completed = bloomGoals.filter(
        goal => goal.completed
    ).length;

    const insights = [
        "You have planted " + bloomGoals.length + " dreams.",
        "You have achieved " + completed + " goals.",
        "Your overall progress is " + progress + "%.",
        "You have " + overdue + " overdue goals."
    ];

    insights.forEach(message => {

        const item = document.createElement("div");
        item.className = "growth-insight";
        item.textContent = "✧ " + message;

        container.appendChild(item);
    });
}


/* =========================================
   REFRESH THE ENTIRE OBSERVATORY
========================================= */

function refreshObservatory() {

    saveGoals();

    renderGoals();
    renderLifeWorlds();
    renderCustomCategoryList();

    updateGoalStatistics();

    renderLifeBalance();
    renderPriorityChart();
    renderMonthlyAchievements();
}


/* =========================================
   INITIALISE
========================================= */

updateCategoryOptions();

renderLifeWorlds();
renderCustomCategoryList();

renderGoals();

updateGoalStatistics();

renderLifeBalance();
renderPriorityChart();
renderMonthlyAchievements();

