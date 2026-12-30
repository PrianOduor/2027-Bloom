
(() => {
    const button = document.getElementById("backupButton");
    const status = document.getElementById("status");

    function showStatus(message) {
        status.textContent = message;
    }

    function timestamp() {
        const date = new Date();

        const parts = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Africa/Nairobi",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        }).formatToParts(date);

        const get = type => parts.find(p => p.type === type).value;

        return `${get("year")}-${get("month")}-${get("day")}_${get("hour")}-${get("minute")}-${get("second")}`;
    }

    function readLocalStorage() {
        const records = {};

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            records[key] = localStorage.getItem(key);
        }

        return records;
    }

    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => {
                resolve({
                    __bloomType: "Blob",
                    mimeType: blob.type,
                    data: reader.result.split(",")[1]
                });
            };

            reader.onerror = () => reject(reader.error);

            reader.readAsDataURL(blob);
        });
    }

    async function serialize(value) {
        if (value instanceof Blob) {
            return await blobToBase64(value);
        }

        if (value instanceof Date) {
            return {
                __bloomType: "Date",
                value: value.toISOString()
            };
        }

        if (value instanceof ArrayBuffer) {
            return {
                __bloomType: "ArrayBuffer",
                data: Array.from(new Uint8Array(value))
            };
        }

        if (ArrayBuffer.isView(value)) {
            return {
                __bloomType: "TypedArray",
                constructor: value.constructor.name,
                data: Array.from(value)
            };
        }

        if (Array.isArray(value)) {
            return Promise.all(value.map(item => serialize(item)));
        }

        if (value && typeof value === "object") {
            const result = {};

            for (const [key, item] of Object.entries(value)) {
                result[key] = await serialize(item);
            }

            return result;
        }

        return value;
    }

    function openExistingDatabase(name) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(name);

            request.onsuccess = () => {
                const db = request.result;

                if (db.objectStoreNames.length === 0) {
                    db.close();
                    resolve(null);
                    return;
                }

                resolve(db);
            };

            request.onerror = () => reject(request.error);

            request.onupgradeneeded = () => {
                request.transaction.abort();
            };

            request.onblocked = () => {
                reject(new Error("The Vision Board database is currently busy. Close other Bloom tabs and try again."));
            };
        });
    }

    async function exportDatabase(name) {
        if (!indexedDB.databases) {
            throw new Error(
                "Your browser does not support safe database discovery. Please use an updated Chrome browser."
            );
        }

        const databases = await indexedDB.databases();

        if (!databases.some(db => db.name === name)) {
            return {
                exists: false,
                stores: {}
            };
        }

        const db = await openExistingDatabase(name);

        if (!db) {
            return {
                exists: false,
                stores: {}
            };
        }

        try {
            const storeNames = Array.from(db.objectStoreNames);
            const stores = {};

            for (const storeName of storeNames) {
                const records = await new Promise((resolve, reject) => {
                    const transaction = db.transaction(storeName, "readonly");
                    const store = transaction.objectStore(storeName);

                    const keysRequest = store.getAllKeys();
                    const valuesRequest = store.getAll();

                    transaction.oncomplete = () => {
                        resolve({
                            keys: keysRequest.result,
                            values: valuesRequest.result
                        });
                    };

                    transaction.onerror = () => reject(transaction.error);
                    transaction.onabort = () => reject(transaction.error);
                });

                stores[storeName] = {
                    records: await Promise.all(
                        records.values.map(async (value, index) => ({
                            key: await serialize(records.keys[index]),
                            value: await serialize(value)
                        }))
                    )
                };
            }

            return {
                exists: true,
                name,
                version: db.version,
                stores
            };
        } finally {
            db.close();
        }
    }

    async function createBackup() {
        if (!window.isSecureContext || !window.showDirectoryPicker) {
            throw new Error(
                "Folder access is unavailable. Open 2027 Bloom through Chrome using Live Server or localhost."
            );
        }

        showStatus("Choose your OneDrive Daily Backups folder...");

        const folder = await window.showDirectoryPicker({
            mode: "readwrite"
        });

        showStatus("Collecting your local Bloom records...");

        const localRecords = readLocalStorage();

        showStatus("Collecting Vision Board records and images...");

        const visionBoard = await exportDatabase("BloomVisionBoard");

        const backup = {
            application: "2027 Bloom",
            backupVersion: 1,
            createdAt: new Date().toISOString(),
            timezone: "Africa/Nairobi",
            localStorage: localRecords,
            indexedDB: {
                BloomVisionBoard: visionBoard
            }
        };

        const json = JSON.stringify(backup);
        const filename = `2027-Bloom-Backup-${timestamp()}.json`;

        showStatus("Writing your backup into OneDrive...");

        const fileHandle = await folder.getFileHandle(filename, {
            create: true
        });

        const writable = await fileHandle.createWritable();

        try {
            await writable.write(
                new Blob([json], {
                    type: "application/json"
                })
            );

            await writable.close();
        } catch (error) {
            await writable.abort();
            throw error;
        }

        showStatus(
            `♡ Your first backup has been created!\n\n` +
            `File: ${filename}\n` +
            `Local storage records: ${Object.keys(localRecords).length}\n` +
            `Vision Board database: ${visionBoard.exists ? "Included" : "Not found"}\n` +
            `Vision Board stores: ${Object.keys(visionBoard.stores).length}\n\n` +
            `Your original Bloom data has not been changed.`
        );
    }

    button.addEventListener("click", async () => {
        button.disabled = true;
        button.textContent = "Creating your backup...";

        try {
            await createBackup();
        } catch (error) {
            console.error("Bloom backup error:", error);

            showStatus(
                "Backup was not completed.\n\n" +
                (error.name === "AbortError"
                    ? "Folder selection was cancelled."
                    : error.message || "An unexpected error occurred.")
            );
        } finally {
            button.disabled = false;
            button.textContent = "Choose Folder & Create Backup ♡";
        }
    });
})();
