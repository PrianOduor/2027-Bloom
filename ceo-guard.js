
(() => {
    "use strict";

    const SESSION_KEY = "bloomCEOAuthenticated";

    try {
        const authenticated =
            sessionStorage.getItem(SESSION_KEY) === "true";

        if (!authenticated) {
            window.location.replace("ceo-era.html");
        }
    } catch (error) {
        console.error("Unable to verify CEO session:", error);
        window.location.replace("ceo-era.html");
    }
})();
