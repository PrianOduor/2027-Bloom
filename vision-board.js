/* =====================================
   2027 BLOOM — FALLING HEARTS
===================================== */

function createFallingHeart() {
    const heart = document.createElement("div");

    heart.classList.add("falling-heart");

    const hearts = ["♡", "♥", "♡", "ღ"];
    const colors = ["#A9C5E8", "#DCEBFA", "#FFFFFF", "#B8CDE8"];

    heart.textContent = hearts[
        Math.floor(Math.random() * hearts.length)
    ];

    heart.style.left = Math.random() * 100 + "vw";

    heart.style.color = colors[
        Math.floor(Math.random() * colors.length)
    ];

    heart.style.fontSize = (12 + Math.random() * 12) + "px";

    const duration = 9 + Math.random() * 8;
    heart.style.animationDuration = duration + "s";

    document.body.appendChild(heart);

    setTimeout(() => {
        heart.remove();
    }, duration * 1000);
}

setInterval(createFallingHeart, 900);