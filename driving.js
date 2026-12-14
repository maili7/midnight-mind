
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const distanceDisplay = document.getElementById("distanceDisplay");
const speedDisplay = document.getElementById("speedDisplay");
const coinDisplay = document.getElementById("coinDisplay");

const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayDescription = document.getElementById("overlayDescription");
const startButton = document.getElementById("startDriving");

const accelerateButton = document.getElementById("accelerateButton");
const brakeButton = document.getElementById("brakeButton");

const WIDTH = 960;
const HEIGHT = 540;

canvas.width = WIDTH;
canvas.height = HEIGHT;

let running = false;
let lastTime = 0;

let distance = 0;
let speed = 0;
let coins = Number(localStorage.getItem("midnightCoins")) || 0;

let accelerating = false;
let braking = false;

const car = {
    screenX: 270,
    width: 100,
    height: 48,
    angle: 0,
    suspension: 0
};

const MAX_SPEED = 520;
const ACCELERATION = 260;
const BRAKE_POWER = 520;
const FRICTION = 65;

const keys = {};

const stars = Array.from({ length: 100 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * 300,
    size: Math.random() * 2 + 0.5,
    alpha: Math.random() * 0.7 + 0.3
}));

const collectedCoins = new Set();

function terrainHeight(worldX) {
    return (
        395 +
        Math.sin(worldX * 0.003) * 65 +
        Math.sin(worldX * 0.007) * 24 +
        Math.sin(worldX * 0.0012 + 2) * 45
    );
}

function terrainSlope(worldX) {
    const difference = terrainHeight(worldX + 8) -
        terrainHeight(worldX - 8);

    return difference / 16;
}

function updateCar(deltaTime) {
    if (accelerating) {
        speed += ACCELERATION * deltaTime;
    }

    if (braking) {
        speed -= BRAKE_POWER * deltaTime;
    }

    if (!accelerating && !braking) {
        speed -= FRICTION * deltaTime;
    }

    speed = Math.max(0, Math.min(MAX_SPEED, speed));

    distance += speed * deltaTime;

    const slope = terrainSlope(distance + 25);

    car.angle = Math.atan(slope);

    car.suspension = Math.sin(distance * 0.035) *
        Math.min(speed / MAX_SPEED, 1) * 3;
}

function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    sky.addColorStop(0, "#080b19");
    sky.addColorStop(0.65, "#17102c");
    sky.addColorStop(1, "#28133d");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    stars.forEach(star => {
        ctx.globalAlpha = star.alpha;
        ctx.fillStyle = "#d8eaff";

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;

    ctx.fillStyle = "#11152b";

    ctx.beginPath();
    ctx.moveTo(0, 330);

    for (let x = 0; x <= WIDTH; x += 20) {
        const mountainY =
            300 +
            Math.sin((x + distance * 0.08) * 0.006) * 35 +
            Math.sin((x + distance * 0.08) * 0.014) * 20;

        ctx.lineTo(x, mountainY);
    }

    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();
}

function drawTerrain() {
    const cameraX = distance - car.screenX;

    ctx.beginPath();
    ctx.moveTo(0, HEIGHT);

    for (let screenX = 0; screenX <= WIDTH; screenX += 5) {
        const worldX = screenX + cameraX;
        const y = terrainHeight(worldX);

        ctx.lineTo(screenX, y);
    }

    ctx.lineTo(WIDTH, HEIGHT);
    ctx.closePath();

    const groundGradient = ctx.createLinearGradient(
        0,
        330,
        0,
        HEIGHT
    );

    groundGradient.addColorStop(0, "#172b42");
    groundGradient.addColorStop(1, "#080d19");

    ctx.fillStyle = groundGradient;
    ctx.fill();

    ctx.beginPath();

    for (let screenX = 0; screenX <= WIDTH; screenX += 5) {
        const worldX = screenX + cameraX;
        const y = terrainHeight(worldX);

        if (screenX === 0) {
            ctx.moveTo(screenX, y);
        } else {
            ctx.lineTo(screenX, y);
        }
    }

    ctx.strokeStyle = "#00d9ff";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#00d9ff";
    ctx.shadowBlur = 16;
    ctx.stroke();

    ctx.shadowBlur = 0;
}

function drawCar() {
    const groundY = terrainHeight(distance + 25);
    const carY = groundY - 38 + car.suspension;

    ctx.save();

    ctx.translate(car.screenX, carY);
    ctx.rotate(car.angle);

    // Car shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 25, 58, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wheels
    const wheelPositions = [-30, 32];

    wheelPositions.forEach(x => {
        ctx.fillStyle = "#080a12";

        ctx.beginPath();
        ctx.arc(x, 15, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#00d9ff";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#7c8da8";

        ctx.beginPath();
        ctx.arc(x, 15, 5, 0, Math.PI * 2);
        ctx.fill();
    });

    // Car body
    const bodyGradient = ctx.createLinearGradient(
        0,
        -35,
        0,
        18
    );

    bodyGradient.addColorStop(0, "#bd6cff");
    bodyGradient.addColorStop(1, "#5427a5");

    ctx.fillStyle = bodyGradient;
    ctx.shadowColor = "#9c4dff";
    ctx.shadowBlur = 18;

    ctx.beginPath();
    ctx.moveTo(-52, 8);
    ctx.lineTo(-43, -17);
    ctx.lineTo(-20, -31);
    ctx.lineTo(25, -31);
    ctx.lineTo(47, -10);
    ctx.lineTo(53, 8);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    // Windows
    ctx.fillStyle = "#101c35";

    ctx.beginPath();
    ctx.moveTo(-19, -27);
    ctx.lineTo(20, -27);
    ctx.lineTo(37, -10);
    ctx.lineTo(-31, -10);
    ctx.closePath();
    ctx.fill();

    // Headlight
    ctx.fillStyle = "#00eaff";
    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 15;

    ctx.fillRect(45, -5, 8, 7);

    ctx.shadowBlur = 0;

    ctx.restore();
}

function drawCoins() {
    const cameraX = distance - car.screenX;

    const firstCoin = Math.floor(cameraX / 350) - 1;
    const lastCoin = Math.floor((cameraX + WIDTH) / 350) + 1;

    for (let i = firstCoin; i <= lastCoin; i++) {
        if (i < 0 || collectedCoins.has(i)) {
            continue;
        }

        const worldX = i * 350 + 170;
        const screenX = worldX - cameraX;
        const coinY = terrainHeight(worldX) - 65;

        ctx.save();

        ctx.fillStyle = "#ffd76a";
        ctx.shadowColor = "#ffbd35";
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.arc(screenX, coinY, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#fff1ad";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();

        const carWorldX = distance + 25;

        if (
            Math.abs(carWorldX - worldX) < 22 &&
            Math.abs(terrainHeight(carWorldX) - 65 - coinY) < 35
        ) {
            collectedCoins.add(i);
            coins += 1;

            localStorage.setItem("midnightCoins", coins);

            coinDisplay.textContent = coins;
        }
    }
}

function drawHUD() {
    distanceDisplay.textContent =
        `${Math.floor(distance)} m`;

    speedDisplay.textContent =
        `${Math.floor(speed * 0.18)} km/h`;

    coinDisplay.textContent = coins;
}

function drawGame() {
    drawBackground();
    drawTerrain();
    drawCoins();
    drawCar();
    drawHUD();
}

function gameLoop(timestamp) {
    if (!running) {
        return;
    }

    const deltaTime = Math.min(
        (timestamp - lastTime) / 1000,
        0.04
    );

    lastTime = timestamp;

    updateCar(deltaTime);
    drawGame();

    requestAnimationFrame(gameLoop);
}

function startGame() {
    if (running) {
        return;
    }

    running = true;
    gameOverlay.classList.add("hidden");

    lastTime = performance.now();

    requestAnimationFrame(gameLoop);
}

function setControl(control, pressed) {
    if (control === "accelerate") {
        accelerating = pressed;
    }

    if (control === "brake") {
        braking = pressed;
    }
}

startButton.addEventListener("click", startGame);

window.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;

    if (
        ["arrowright", "arrowleft", " "].includes(event.key.toLowerCase())
    ) {
        event.preventDefault();
    }

    accelerating =
        keys["arrowright"] || keys["d"];

    braking =
        keys["arrowleft"] || keys["a"] || keys[" "];
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;

    accelerating =
        keys["arrowright"] || keys["d"];

    braking =
        keys["arrowleft"] || keys["a"] || keys[" "];
});

function connectTouchButton(button, control) {
    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        setControl(control, true);
    });

    button.addEventListener("pointerup", () => {
        setControl(control, false);
    });

    button.addEventListener("pointerleave", () => {
        setControl(control, false);
    });

    button.addEventListener("pointercancel", () => {
        setControl(control, false);
    });
}

connectTouchButton(accelerateButton, "accelerate");
connectTouchButton(brakeButton, "brake");

window.addEventListener("blur", () => {
    accelerating = false;
    braking = false;
    keys["arrowright"] = false;
    keys["arrowleft"] = false;
    keys["d"] = false;
    keys["a"] = false;
    keys[" "] = false;
});

// Initial screen
coinDisplay.textContent = coins;
drawGame();
