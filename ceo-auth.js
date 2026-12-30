
/* =====================================================
   MY CEO ERA — PASSWORD GATE
   Correct setup/login detection
   Password required on every page visit
   ===================================================== */

(() => {
    "use strict";

    const HASH_KEY = "bloomCEOPasswordHash";
    const SALT_KEY = "bloomCEOPasswordSalt";

    const ITERATIONS = 310000;
    const KEY_LENGTH = 256;

    const authScreen = document.getElementById("auth-screen");
    const setupScreen = document.getElementById("auth-setup");
    const loginScreen = document.getElementById("auth-login");
    const app = document.getElementById("app");

    const newPassword = document.getElementById("new-password");
    const confirmPassword = document.getElementById("confirm-password");
    const loginPassword = document.getElementById("login-password");

    const createButton = document.getElementById("create-password");
    const loginButton = document.getElementById("login-button");
    const message = document.getElementById("auth-message");

    if (!authScreen || !setupScreen || !loginScreen || !app) {
        console.error("My CEO Era: Authentication HTML elements are missing.");
        return;
    }

    // Always require authentication when this page loads.
    // No saved session can bypass the password screen.
    app.hidden = true;
    authScreen.hidden = false;

    function showMessage(text, isError = true) {
        if (!message) return;

        message.textContent = text;
        message.style.color = isError ? "#ff9baf" : "#b8e5ca";
    }

    function hasSavedPassword() {
        const hash = localStorage.getItem(HASH_KEY);
        const salt = localStorage.getItem(SALT_KEY);

        return Boolean(hash && salt);
    }

    function showCorrectScreen() {
        if (hasSavedPassword()) {
            setupScreen.hidden = true;
            loginScreen.hidden = false;
        } else {
            loginScreen.hidden = true;
            setupScreen.hidden = false;
        }

        showMessage("");
    }

    function bytesToHex(bytes) {
        return Array.from(bytes)
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");
    }

    function hexToBytes(hex) {
        if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) {
            throw new Error("Invalid saved password data.");
        }

        return new Uint8Array(
            hex.match(/.{2}/g).map(byte => parseInt(byte, 16))
        );
    }

    function generateSalt() {
        const salt = new Uint8Array(16);
        crypto.getRandomValues(salt);
        return bytesToHex(salt);
    }

    async function hashPassword(password, saltHex) {
        if (!window.crypto || !crypto.subtle) {
            throw new Error(
                "Secure password encryption is unavailable. Open the website using VS Code Live Server or localhost."
            );
        }

        const encoder = new TextEncoder();

        const keyMaterial = await crypto.subtle.importKey(
            "raw",
            encoder.encode(password),
            "PBKDF2",
            false,
            ["deriveBits"]
        );

        const bits = await crypto.subtle.deriveBits(
            {
                name: "PBKDF2",
                salt: hexToBytes(saltHex),
                iterations: ITERATIONS,
                hash: "SHA-256"
            },
            keyMaterial,
            KEY_LENGTH
        );

        return bytesToHex(new Uint8Array(bits));
    }

    function unlockApp() {
        authScreen.hidden = true;
        app.hidden = false;

        document.dispatchEvent(
            new CustomEvent("ceo:authenticated")
        );
    }

    async function createNewPassword() {
        const password = newPassword?.value || "";
        const confirmation = confirmPassword?.value || "";

        if (password.length < 12) {
            showMessage("Your password must contain at least 12 characters.");
            return;
        }

        if (password !== confirmation) {
            showMessage("Your passwords do not match.");
            return;
        }

        try {
            createButton.disabled = true;
            showMessage("Securing your password...", false);

            const salt = generateSalt();
            const hash = await hashPassword(password, salt);

            localStorage.setItem(HASH_KEY, hash);
            localStorage.setItem(SALT_KEY, salt);

            if (newPassword) newPassword.value = "";
            if (confirmPassword) confirmPassword.value = "";

            unlockApp();

        } catch (error) {
            console.error(error);
            showMessage(error.message || "Could not create your password.");

        } finally {
            if (createButton) createButton.disabled = false;
        }
    }

    async function verifyPassword() {
        const password = loginPassword?.value || "";

        if (!password) {
            showMessage("Please enter your password.");
            return;
        }

        try {
            loginButton.disabled = true;
            showMessage("Verifying password...", false);

            const savedHash = localStorage.getItem(HASH_KEY);
            const savedSalt = localStorage.getItem(SALT_KEY);

            if (!savedHash || !savedSalt) {
                showCorrectScreen();
                showMessage("Password setup is required.");
                return;
            }

            const enteredHash = await hashPassword(password, savedSalt);

            if (enteredHash !== savedHash) {
                showMessage("That password is incorrect. Please try again.");
                loginPassword.value = "";
                loginPassword.focus();
                return;
            }

            loginPassword.value = "";
            unlockApp();

        } catch (error) {
            console.error(error);
            showMessage(error.message || "Password verification failed.");

        } finally {
            if (loginButton) loginButton.disabled = false;
        }
    }

    if (createButton) {
        createButton.addEventListener("click", createNewPassword);
    }

    if (loginButton) {
        loginButton.addEventListener("click", verifyPassword);
    }

    // Allow Enter to submit either password screen.
    [newPassword, confirmPassword].forEach(input => {
        input?.addEventListener("keydown", event => {
            if (event.key === "Enter") createNewPassword();
        });
    });

    loginPassword?.addEventListener("keydown", event => {
        if (event.key === "Enter") verifyPassword();
    });

    window.ceoLock = function () {
        app.hidden = true;
        authScreen.hidden = false;
        showCorrectScreen();
    };

    showCorrectScreen();

})();
