
/* ==========================================
   2027 BLOOM — SETTINGS & BACKUP
========================================== */

const SETTINGS_KEY = "bloomSettingsV1";
const BACKUP_DATE_KEY = "bloomLastBackupDate";
const VISION_DB_NAME = "BloomVisionBoard";

const $ = (id) => document.getElementById(id);


/* ==========================================
   LOAD SETTINGS
========================================== */

function loadSettings() {

    const saved = JSON.parse(
        localStorage.getItem(SETTINGS_KEY) || "{}"
    );

    $("displayName").value = saved.displayName || "";
    $("welcomeMessage").value = saved.welcomeMessage || "";

    $("bloomTheme").value = saved.theme || "blue";
    $("decorationPreference").value = saved.decorations || "full";

    const lastBackup = localStorage.getItem(BACKUP_DATE_KEY);

    $("lastBackupDate").textContent = lastBackup
        ? new Date(lastBackup).toLocaleString()
        : "Not created yet";

}


/* ==========================================
   SAVE PERSONALISATION
========================================== */

$("savePersonalisation").addEventListener("click", () => {

    const settings = getSettings();

    settings.displayName = $("displayName").value.trim();
    settings.welcomeMessage = $("welcomeMessage").value.trim();

    saveSettings(settings);

    $("personalisationFeedback").textContent =
        "Your personal preferences have been saved ♡";

});


/* ==========================================
   SAVE APPEARANCE
========================================== */

$("saveAppearance").addEventListener("click", () => {

    const settings = getSettings();

    settings.theme = $("bloomTheme").value;
    settings.decorations = $("decorationPreference").value;

    saveSettings(settings);

    $("appearanceFeedback").textContent =
        "Your appearance preferences have been saved ✧";

});


function getSettings() {

    return JSON.parse(
        localStorage.getItem(SETTINGS_KEY) || "{}"
    );

}


function saveSettings(settings) {

    localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(settings)
    );

}


/* ==========================================
   GET ALL LOCAL STORAGE DATA
========================================== */

function collectLocalStorage() {

    const data = {};

    for (let i = 0; i < localStorage.length; i++) {

        const key = localStorage.key(i);

        data[key] = localStorage.getItem(key);

    }

    return data;

}


/* ==========================================
   EXPORT INDEXEDDB DATABASE
========================================== */

function openVisionDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(VISION_DB_NAME);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };

        request.onupgradeneeded = () => {

            request.transaction.abort();

            resolve(null);

        };

    });

}


async function exportVisionDatabase() {

    const db = await openVisionDatabase();

    if (!db) {
        return null;
    }

    const databaseData = {
        name: VISION_DB_NAME,
        version: db.version,
        stores: {}
    };

    const storeNames = Array.from(db.objectStoreNames);

    if (storeNames.length === 0) {
        db.close();
        return databaseData;
    }

    for (const storeName of storeNames) {

        const transaction = db.transaction(storeName, "readonly");

        const store = transaction.objectStore(storeName);

        const records = await new Promise((resolve, reject) => {

            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);

            request.onerror = () => reject(request.error);

        });

        databaseData.stores[storeName] = records;

    }

    db.close();

    return databaseData;

}


/* ==========================================
   CREATE BACKUP FILE
========================================== */

$("createBackup").addEventListener("click", async () => {

    const feedback = $("backupFeedback");

    feedback.textContent = "Gathering your Bloom memories... ♡";

    try {

        const backup = {
            app: "2027 Bloom",
            formatVersion: 1,
            createdAt: new Date().toISOString(),

            localStorage: collectLocalStorage(),

            indexedDB: {
                visionBoard: await exportVisionDatabase()
            }

        };

        const blob = new Blob(
            [JSON.stringify(backup, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `2027-Bloom-Backup-${new Date().toISOString().slice(0, 10)}.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

        localStorage.setItem(
            BACKUP_DATE_KEY,
            new Date().toISOString()
        );

        $("lastBackupDate").textContent =
            new Date().toLocaleString();

        feedback.textContent =
            "Your backup has been prepared! Keep that file somewhere safe. ♡";

        updateBackupContents();

    } catch (error) {

        console.error(error);

        feedback.textContent =
            "Something went wrong while creating your backup.";

    }

});


/* ==========================================
   RESTORE BACKUP
========================================== */

$("restoreFile").addEventListener("change", async (event) => {

    const file = event.target.files[0];

    if (!file) return;

    const feedback = $("restoreFeedback");

    try {

        const text = await file.text();

        const backup = JSON.parse(text);

        if (
            backup.app !== "2027 Bloom" ||
            backup.formatVersion !== 1 ||
            !backup.localStorage
        ) {

            throw new Error("Invalid Bloom backup.");

        }

        const confirmed = confirm(
            "Restoring this backup will replace your current saved Bloom data. " +
            "Create a backup of your current data before continuing. " +
            "Would you like to proceed?"
        );

        if (!confirmed) {

            feedback.textContent = "Restore cancelled.";

            event.target.value = "";

            return;

        }

        // Preserve current data before replacing it.
        const safetyBackup = {
            app: "2027 Bloom",
            formatVersion: 1,
            createdAt: new Date().toISOString(),
            localStorage: collectLocalStorage(),
            indexedDB: {
                visionBoard: await exportVisionDatabase()
            }
        };

        downloadJSON(
            safetyBackup,
            "2027-Bloom-Safety-Backup.json"
        );

        // Replace local storage.
        localStorage.clear();

        for (const [key, value] of Object.entries(backup.localStorage)) {

            localStorage.setItem(key, value);

        }

        // Restore Vision Board database if available.
        if (backup.indexedDB?.visionBoard) {

            await restoreVisionDatabase(
                backup.indexedDB.visionBoard
            );

        }

        feedback.textContent =
            "Your Bloom backup has been restored! Refreshing... ♡";

        setTimeout(() => {
            location.reload();
        }, 1500);

    } catch (error) {

        console.error(error);

        feedback.textContent =
            "Unable to restore this file. Please check that it is a valid Bloom backup.";

    }

    event.target.value = "";

});


/* ==========================================
   DOWNLOAD JSON HELPER
========================================== */

function downloadJSON(data, filename) {

    const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

}


/* ==========================================
   RESTORE VISION BOARD DATABASE
========================================== */

async function restoreVisionDatabase(databaseData) {

    if (!databaseData || !databaseData.stores) return;

    const databaseName = databaseData.name;

    const oldDatabase = await openVisionDatabase();

    if (oldDatabase) {
        oldDatabase.close();
    }

    const deleteRequest = indexedDB.deleteDatabase(databaseName);

    await new Promise((resolve, reject) => {

        deleteRequest.onsuccess = resolve;

        deleteRequest.onerror = () => reject(deleteRequest.error);

        deleteRequest.onblocked = () => reject(
            new Error("Close other Bloom tabs before restoring.")
        );

    });

    await new Promise((resolve, reject) => {

        const request = indexedDB.open(
            databaseName,
            databaseData.version
        );

        request.onupgradeneeded = () => {

            const db = request.result;

            for (const [storeName, records] of Object.entries(databaseData.stores)) {

                if (!db.objectStoreNames.contains(storeName)) {

                    const store = db.createObjectStore(storeName, {
                        autoIncrement: false
                    });

                    records.forEach(record => {

                        store.put(record);

                    });

                }

            }

        };

        request.onsuccess = () => {

            request.result.close();

            resolve();

        };

        request.onerror = () => reject(request.error);

    });

}


/* ==========================================
   BACKUP CONTENT INFORMATION
========================================== */

function updateBackupContents() {

    const keys = Object.keys(collectLocalStorage());

    $("backupContents").textContent =
        `${keys.length} local storage entries + Vision Board database`;

}


/* ==========================================
   STORAGE ESTIMATE
========================================== */

function updateStorageSize() {

    let total = 0;

    for (let i = 0; i < localStorage.length; i++) {

        const key = localStorage.key(i);

        const value = localStorage.getItem(key);

        total += new Blob([key, value]).size;

    }

    const kb = total / 1024;

    $("storageSize").textContent =
        kb >= 1024
            ? (kb / 1024).toFixed(2) + " MB"
            : kb.toFixed(2) + " KB";

}


$("refreshStorage").addEventListener("click", () => {

    updateStorageSize();

    $("dataFeedback").textContent =
        "Storage information refreshed ♡";

});


/* ==========================================
   RESET BLOOM
========================================== */

$("resetBloom").addEventListener("click", () => {

    const firstConfirm = confirm(
        "Are you sure you want to reset your Bloom data? " +
        "This can delete your goals, plans, finance records and memories."
    );

    if (!firstConfirm) return;

    const secondConfirm = confirm(
        "Last chance, beautiful! Have you downloaded a backup? " +
        "Press OK only if you really want to erase your saved data."
    );

    if (!secondConfirm) return;

    localStorage.clear();

    $("dataFeedback").textContent =
        "Local storage cleared. Reloading Bloom...";

    setTimeout(() => location.reload(), 1200);

});


/* ==========================================
   INITIALISE SETTINGS
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadSettings();

    updateStorageSize();

    updateBackupContents();

});
