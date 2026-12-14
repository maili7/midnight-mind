
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const distanceDisplay = document.getElementById("distanceDisplay");
const bestDistanceDisplay = document.getElementById("bestDistanceDisplay");
const speedDisplay = document.getElementById("speedDisplay");
const fuelDisplay = document.getElementById("fuelDisplay");
const coinDisplay = document.getElementById("coinDisplay");

const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayDescription = document.getElementById("overlayDescription");
const startButton = document.getElementById("startDriving");

const startScreen = document.getElementById("startScreen");
const resultsScreen = document.getElementById("resultsScreen");
const playAgainButton = document.getElementById("playAgainButton");

const resultRecordMessage = document.getElementById("resultRecordMessage");
const resultDistance = document.getElementById("resultDistance");
const resultCoins = document.getElementById("resultCoins");
const resultScore = document.getElementById("resultScore");
const resultBest = document.getElementById("resultBest");
const resultTotalCoins = document.getElementById("resultTotalCoins");

const accelerateButton = document.getElementById("accelerateButton");
const brakeButton = document.getElementById("brakeButton");

const WIDTH = 960;
const HEIGHT = 540;

canvas.width = WIDTH;
canvas.height = HEIGHT;

let running = false;
let lastTime = 0;

let distance = 0;
let bestDistance = Number(localStorage.getItem("midnightBest_greenHills")) || 0;
let speed = 0;
let coins = Number(localStorage.getItem("midnightCoins")) || 0;
let sessionCoins = 0;
let sessionStartingBest = bestDistance;
let fuel = 100;
const MAX_FUEL = 100;
const FUEL_CONSUMPTION = 2.5;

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
const collectedFuel = new Set();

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

    if (speed > 0) {
        fuel -= FUEL_CONSUMPTION * deltaTime;
        fuel = Math.max(0, fuel);
    }

    if (fuel <= 0) {
        speed = 0;
        finishGame("You ran out of fuel!");
        return;
    }

    distance += speed * deltaTime;

    if (Math.floor(distance) > bestDistance) {
        bestDistance = Math.floor(distance);

        localStorage.setItem(
            "midnightBest_greenHills",
            bestDistance
        );
    }

    const slope = terrainSlope(distance + 25);

    car.angle = Math.atan(slope);

    car.suspension = Math.sin(distance * 0.035) *
        Math.min(speed / MAX_SPEED, 1) * 3;
}


function drawBackground() {
    // Bright countryside sky
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    sky.addColorStop(0, "#70c9f5");
    sky.addColorStop(0.65, "#b5e8f5");
    sky.addColorStop(1, "#e5f5d5");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Sun
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(790, 95, 43, 0, Math.PI * 2);
    ctx.fill();

    // Soft clouds
    function drawCloud(x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(0, 10, 20, 0, Math.PI * 2);
        ctx.arc(24, 0, 26, 0, Math.PI * 2);
        ctx.arc(52, 12, 19, 0, Math.PI * 2);
        ctx.arc(27, 17, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    drawCloud(120, 90, 1);
    drawCloud(440, 145, 0.75);
    drawCloud(680, 55, 0.65);

    // Distant mountain range
    ctx.fillStyle = "#8ebc91";
    ctx.beginPath();
    ctx.moveTo(0, 330);

    for (let x = 0; x <= WIDTH; x += 15) {
        const mountainY =
            255 +
            Math.sin((x + distance * 0.06) * 0.005) * 38 +
            Math.sin((x + distance * 0.06) * 0.012) * 20;

        ctx.lineTo(x, mountainY);
    }

    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Closer green hills
    ctx.fillStyle = "#579b63";
    ctx.beginPath();
    ctx.moveTo(0, 365);

    for (let x = 0; x <= WIDTH; x += 12) {
        const hillY =
            315 +
            Math.sin((x + distance * 0.12) * 0.004) * 30 +
            Math.sin((x + distance * 0.12) * 0.009) * 15;

        ctx.lineTo(x, hillY);
    }

    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();
}



function drawTerrain() {
    const cameraX = distance - car.screenX;

    // Main grassy ground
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
        340,
        0,
        HEIGHT
    );

    groundGradient.addColorStop(0, "#65a83e");
    groundGradient.addColorStop(0.35, "#397d32");
    groundGradient.addColorStop(1, "#174a29");

    ctx.fillStyle = groundGradient;
    ctx.fill();

    // Natural grassy surface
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

    ctx.strokeStyle = "#b1e66b";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Darker edge beneath the grass
    ctx.beginPath();

    for (let screenX = 0; screenX <= WIDTH; screenX += 5) {
        const worldX = screenX + cameraX;
        const y = terrainHeight(worldX) + 7;

        if (screenX === 0) {
            ctx.moveTo(screenX, y);
        } else {
            ctx.lineTo(screenX, y);
        }
    }

    ctx.strokeStyle = "#28632e";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Small grass details
    for (let i = 0; i < 65; i++) {
        const worldX =
            Math.floor(cameraX / 35) * 35 + i * 35;

        const screenX = worldX - cameraX;

        if (screenX < 0 || screenX > WIDTH) {
            continue;
        }

        const groundY = terrainHeight(worldX);

        ctx.strokeStyle = "#a8dc58";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(screenX, groundY - 2);
        ctx.lineTo(screenX - 3, groundY - 9);
        ctx.moveTo(screenX, groundY - 2);
        ctx.lineTo(screenX + 4, groundY - 8);
        ctx.stroke();
    }
}



function drawCar() {
    const groundY = terrainHeight(distance + 25);
    const carY = groundY - 38 + car.suspension;

    ctx.save();

    ctx.translate(car.screenX, carY);
    ctx.rotate(car.angle);

    // Soft shadow
    ctx.fillStyle = "rgba(35, 45, 25, 0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 27, 60, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rear and front chunky tyres
    const wheelPositions = [-34, 37];

    wheelPositions.forEach(x => {
        ctx.fillStyle = "#292929";
        ctx.beginPath();
        ctx.arc(x, 15, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#454545";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Rotating wheel spokes
        ctx.save();
        ctx.translate(x, 15);
        ctx.rotate(distance * 0.08);

        ctx.strokeStyle = "#f5d68b";
        ctx.lineWidth = 3;

        for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -10);
            ctx.stroke();
        }

        ctx.fillStyle = "#fff0b5";
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });

    // Open kart seat
    ctx.fillStyle = "#b94b32";
    ctx.beginPath();
    ctx.roundRect(-24, -39, 35, 38, 9);
    ctx.fill();

    // Driver's body
    ctx.fillStyle = "#3c9c75";
    ctx.beginPath();
    ctx.roundRect(-18, -43, 34, 29, 10);
    ctx.fill();

    // Driver's arm
    ctx.strokeStyle = "#f0b47e";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(7, -35);
    ctx.lineTo(23, -22);
    ctx.stroke();

    // Driver's head
    ctx.fillStyle = "#d99562";
    ctx.beginPath();
    ctx.arc(-2, -55, 15, 0, Math.PI * 2);
    ctx.fill();

    // Colourful helmet
    ctx.fillStyle = "#f04444";
    ctx.beginPath();
    ctx.arc(-2, -59, 17, Math.PI, Math.PI * 2);
    ctx.lineTo(15, -55);
    ctx.quadraticCurveTo(12, -68, -2, -76);
    ctx.quadraticCurveTo(-18, -72, -19, -55);
    ctx.closePath();
    ctx.fill();

    // Helmet stripe
    ctx.strokeStyle = "#ffe36e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-3, -74);
    ctx.lineTo(-3, -64);
    ctx.stroke();

    // Driver's face
    ctx.fillStyle = "#fff3d5";
    ctx.beginPath();
    ctx.ellipse(8, -54, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#382b24";
    ctx.beginPath();
    ctx.arc(11, -55, 2, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "#8d4937";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(10, -50, 4, 0.2, 1.5);
    ctx.stroke();

    // Steering wheel
    ctx.strokeStyle = "#393939";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(25, -28, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(25, -28);
    ctx.lineTo(25, -20);
    ctx.stroke();

    // Driver's hand on steering wheel
    ctx.fillStyle = "#d99562";
    ctx.beginPath();
    ctx.arc(25, -28, 4, 0, Math.PI * 2);
    ctx.fill();

    // Kart body
    ctx.fillStyle = "#ffd447";
    ctx.beginPath();
    ctx.moveTo(-54, 5);
    ctx.lineTo(-48, -10);
    ctx.lineTo(-24, -15);
    ctx.lineTo(19, -13);
    ctx.lineTo(48, -9);
    ctx.lineTo(57, 3);
    ctx.lineTo(48, 12);
    ctx.lineTo(-47, 12);
    ctx.closePath();
    ctx.fill();

    // Red front bumper
    ctx.fillStyle = "#ee5945";
    ctx.beginPath();
    ctx.roundRect(39, -3, 22, 12, 5);
    ctx.fill();

    // Turquoise side panel
    ctx.fillStyle = "#48c6b2";
    ctx.beginPath();
    ctx.roundRect(-20, -8, 35, 8, 3);
    ctx.fill();

    // Small cheerful number on the side
    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 10px Arial";
    ctx.textAlign = "center";
    ctx.fillText("7", -3, -2);

    // Front headlight
    ctx.fillStyle = "#fff1a8";
    ctx.beginPath();
    ctx.arc(51, -5, 4, 0, Math.PI * 2);
    ctx.fill();

    // Rear bumper
    ctx.fillStyle = "#ee5945";
    ctx.beginPath();
    ctx.roundRect(-57, 1, 12, 8, 4);
    ctx.fill();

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
            sessionCoins += 1;

            localStorage.setItem("midnightCoins", coins);

            coinDisplay.textContent = coins;
        }
    }
}

function drawFuelPickups() {
    const cameraX = distance - car.screenX;

    const firstCan = Math.floor(cameraX / 1200) - 1;
    const lastCan = Math.floor((cameraX + WIDTH) / 1200) + 1;

    for (let i = firstCan; i <= lastCan; i++) {
        if (i < 0 || collectedFuel.has(i)) {
            continue;
        }

        const worldX = i * 1200 + 600;
        const screenX = worldX - cameraX;
        const canY = terrainHeight(worldX) - 65;

        ctx.save();

        // Jerrycan body
        ctx.fillStyle = "#e94b3c";
        ctx.fillRect(screenX - 12, canY - 16, 24, 30);

        // Jerrycan handle
        ctx.strokeStyle = "#f5f5f5";
        ctx.lineWidth = 4;
        ctx.strokeRect(screenX - 6, canY - 23, 12, 9);

        // Fuel symbol
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 17px Arial";
        ctx.textAlign = "center";
        ctx.fillText("F", screenX, canY + 5);

        ctx.restore();

        const carWorldX = distance + 25;

        if (
            Math.abs(carWorldX - worldX) < 30 &&
            Math.abs(terrainHeight(carWorldX) - 65 - canY) < 40
        ) {
            collectedFuel.add(i);
            fuel = Math.min(MAX_FUEL, fuel + 40);
        }
    }
}

function drawHUD() {
    distanceDisplay.textContent =
        `${Math.floor(distance)} m`;

    bestDistanceDisplay.textContent =
        `${bestDistance} m`;

    speedDisplay.textContent =
        `${Math.floor(speed * 0.18)} km/h`;
    
    fuelDisplay.textContent =
        `${Math.ceil(fuel)}%`;
    
    coinDisplay.textContent = coins;
}

function drawGame() {
    drawBackground();
    drawTerrain();
    drawCoins();
    drawFuelPickups();
    drawCar();
    drawHUD();
}
function finishGame(reason) {
    if (!running) {
        return;
    }

    running = false;

    const finalDistance = Math.floor(distance);
    const isNewRecord = finalDistance > sessionStartingBest;
    const finalScore = finalDistance + (sessionCoins * 50);

    resultDistance.textContent = `${finalDistance} m`;
    resultCoins.textContent = sessionCoins;
    resultScore.textContent = finalScore;
    resultBest.textContent = `${bestDistance} m`;
    resultTotalCoins.textContent = coins;

    resultRecordMessage.textContent = isNewRecord
        ? `NEW PERSONAL BEST! ${reason}`
        : reason;

    startScreen.classList.add("hidden");
    resultsScreen.classList.remove("hidden");
    gameOverlay.classList.remove("hidden");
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

    distance = 0;
    speed = 0;
    sessionCoins = 0;
    sessionStartingBest = bestDistance;
    fuel = MAX_FUEL;
    collectedCoins.clear();
    collectedFuel.clear();
    running = true;

    startScreen.classList.add("hidden");
    resultsScreen.classList.add("hidden");
    gameOverlay.classList.add("hidden");

    lastTime = performance.now();

    drawGame();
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
playAgainButton.addEventListener("click", startGame);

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
