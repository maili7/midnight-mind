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

const WIDTH = 960;
const HEIGHT = 540;
const backgroundImage = new Image();
backgroundImage.src = "images/green-hills-background.png";
const carImage = new Image();
carImage.src = "images/red-car.png";

canvas.width = WIDTH;
canvas.height = HEIGHT;

let running = false;
let lastTime = 0;
let gameTime = 0;

let distance = 0;
let furthestDistance = 0;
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
let nitroActive = false;

let nitro = 100;
const MAX_NITRO = 100;
const NITRO_CONSUMPTION = 35;
const NITRO_RECHARGE = 8;

const NITRO_SPEED_MULTIPLIER = 1.6;

const car = {
    screenX: 270,
    width: 100,
    height: 48,
    angle: 0,
    angularVelocity: 0,
    airborneRotationAngle: 0,
    suspension: 0,
    grounded: true,
    verticalVelocity: 0,
    verticalOffset: 0,
    landingBounce: 0,
    previousSlope: terrainSlope(distance)
};

const MAX_SPEED = 850;
const MAX_REVERSE_SPEED = 320;
const ACCELERATION = 420;
const BRAKE_POWER = 850;
const FRICTION = 85;
const GRAVITY = 950;
const JUMP_FORCE = 700;
const LANDING_BOUNCE = 0.28;
const SUSPENSION_DAMPING = 9;
const MAX_AIR_ANGLE = 0.45;
const AIR_ROTATION_ACCELERATION = 12;
const AIR_ROTATION_DAMPING = 0.8;
const AIR_STABILIZATION_STRENGTH = 5;
const AIR_STABILIZATION_DAMPING = 2;
const MAX_AIR_ROTATION_SPEED = 7;
const MAX_LANDING_ANGLE = 0.75;

const keys = {};

const stars = Array.from({ length: 100 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * 300,
    size: Math.random() * 2 + 0.5,
    alpha: Math.random() * 0.7 + 0.3
}));

const collectedCoins = new Set();
const collectedFuel = new Set();
const fuelEffects = [];

function terrainHeight(worldX) {
    const difficulty = 1 + Math.min(
        Math.max(worldX, 0) / 1000,
        1.5
    ) * 0.8;

    const rollingHills =
        Math.sin(worldX * 0.0025) * 65 +
        Math.sin(worldX * 0.006) * 35;

    const largeHills =
        Math.sin(worldX * 0.0009 + 1.5) * 90;

    const steepHills =
        Math.sin(worldX * 0.004 + 2) * 55;

    const unpredictableHills =
        Math.sin(worldX * 0.011) * 22 +
        Math.sin(worldX * 0.019 + 2) * 16;

    const cliffWaves =
        Math.pow(
            Math.max(0, Math.sin(worldX * 0.0018 + 1)),
            5
        ) * 90;

    return (
        395 +
        (
            rollingHills +
            largeHills +
            steepHills +
            unpredictableHills +
            cliffWaves
        ) * difficulty
    );
}

function terrainSlope(worldX) {
    const sampleDistance = 6;

    const difference =
        terrainHeight(worldX + sampleDistance) -
        terrainHeight(worldX - sampleDistance);

    const localVariation =
        Math.sin(worldX * 0.013) * 0.08 +
        Math.sin(worldX * 0.027 + 2) * 0.05;

    return difference / (sampleDistance * 2) + localVariation;
}


function updateCar(deltaTime) {
    const throttleInput = Number(accelerating) - Number(braking);

    const boosting =
        nitroActive &&
        nitro > 0 &&
        accelerating;

    if (throttleInput > 0) {
        const accelerationMultiplier = boosting
            ? NITRO_SPEED_MULTIPLIER
            : 1;

        speed +=
            ACCELERATION *
            accelerationMultiplier *
            deltaTime;
    } else if (throttleInput < 0) {
        speed -= BRAKE_POWER * deltaTime;
    } else {
        speed = Math.sign(speed) *
            Math.max(0, Math.abs(speed) - FRICTION * deltaTime);
    }

    if (boosting) {
        nitro -= NITRO_CONSUMPTION * deltaTime;
        nitro = Math.max(0, nitro);
    } else {
        nitro += NITRO_RECHARGE * deltaTime;
        nitro = Math.min(MAX_NITRO, nitro);
    }

    const speedLimit = boosting
        ? MAX_SPEED * NITRO_SPEED_MULTIPLIER
        : MAX_SPEED;

    speed = Math.max(
        -MAX_REVERSE_SPEED,
        Math.min(speedLimit, speed)
    );

    if (Math.abs(speed) > 0) {
        fuel -= FUEL_CONSUMPTION * deltaTime;
        fuel = Math.max(0, fuel);
    }

    if (fuel <= 0) {
        speed = 0;
        finishGame("You ran out of fuel!");
        return;
    }

    distance = Math.max(0, distance + speed * deltaTime);

    const cameraX = distance - car.screenX;
    const firstRock = Math.floor(cameraX / 950) - 1;
    const lastRock = Math.floor((cameraX + WIDTH) / 950) + 1;

    for (let i = firstRock; i <= lastRock; i++) {
        if (i < 0) {
            continue;
        }

        const rockX = i * 950 + 750 +
            Math.sin(gameTime * 1.4 + i) * 65;

        const rockGroundY = terrainHeight(rockX);
        const carGroundY = terrainHeight(distance + 25);

        if (
            car.grounded &&
            Math.abs(distance + 25 - rockX) < 38 &&
            Math.abs(carGroundY - rockGroundY) < 12
        ) {
            finishGame("You crashed into a rock!");
            return;
        }
    }

    if (distance === 0 && speed < 0) {
        speed = 0;
    }

    furthestDistance = Math.max(furthestDistance, distance);

    if (Math.floor(furthestDistance) > bestDistance) {
        bestDistance = Math.floor(furthestDistance);

        localStorage.setItem(
            "midnightBest_greenHills",
            bestDistance
        );
    }

    const slope = terrainSlope(distance);
    const slopeChange = slope - car.previousSlope;

    car.previousSlope = slope;

    if (car.grounded && speed !== 0) {
        const direction = Math.sign(speed);
        const downhillSlope = Math.max(
            0,
            slope * direction
        );

        const terrainLift = Math.max(
            0,
            -slopeChange * direction
        );

        const launchStrength =
            downhillSlope * Math.abs(speed) * 1.8 +
            terrainLift * Math.abs(speed) * 2.5;

        if (
            downhillSlope > 0.12 &&
            launchStrength > 180
        ) {
            car.verticalVelocity = Math.min(
                JUMP_FORCE,
                launchStrength
            );

            car.grounded = false;
            car.angularVelocity = 0;
            car.airborneRotationAngle = car.angle;
        }
    }

    if (!car.grounded) {
        car.verticalVelocity -= GRAVITY * deltaTime;
        car.verticalOffset += car.verticalVelocity * deltaTime;

        const rotationInput =
            Number(braking) - Number(accelerating);

        const speedFactor =
            0.25 + 0.75 * Math.min(Math.abs(speed) / MAX_SPEED, 1);

        if (rotationInput !== 0) {
            car.angularVelocity +=
                rotationInput *
                AIR_ROTATION_ACCELERATION *
                speedFactor *
                deltaTime;

            car.angularVelocity *= Math.exp(
                -AIR_ROTATION_DAMPING * deltaTime
            );
        } else {
            const uprightAngle = Math.atan2(
                Math.sin(car.airborneRotationAngle),
                Math.cos(car.airborneRotationAngle)
            );

            car.angularVelocity += (
                -AIR_STABILIZATION_STRENGTH * uprightAngle -
                AIR_STABILIZATION_DAMPING * car.angularVelocity
            ) * deltaTime;
        }

        car.angularVelocity = Math.max(
            -MAX_AIR_ROTATION_SPEED,
            Math.min(
                MAX_AIR_ROTATION_SPEED,
                car.angularVelocity
            )
        );

        car.airborneRotationAngle +=
            car.angularVelocity * deltaTime;

        car.angle = car.airborneRotationAngle;

        if (car.verticalOffset <= 0) {
            car.verticalOffset = 0;

            const landingAngle = Math.atan2(
                Math.sin(car.angle - Math.atan(slope)),
                Math.cos(car.angle - Math.atan(slope))
            );

            const landingAngleTolerance = Math.max(
                0.25,
                MAX_LANDING_ANGLE - furthestDistance * 0.0003
            );

            if (Math.abs(landingAngle) > landingAngleTolerance) {
                finishGame("You crashed on landing!");
                return;
            }

            car.grounded = true;

            car.landingBounce = Math.min(
                Math.abs(car.verticalVelocity) * LANDING_BOUNCE,
                9
            );

            car.verticalVelocity = 0;
        }
    } else {
        car.angle = Math.atan(slope);
        car.verticalVelocity = 0;
    }

    car.landingBounce *= Math.exp(
        -SUSPENSION_DAMPING * deltaTime
    );

    if (car.grounded) {
        car.suspension =
            Math.sin(distance * 0.035) *
            Math.min(Math.abs(speed) / MAX_SPEED, 1) * 3 -
            car.landingBounce;
    }
}

function updateFuelEffects(deltaTime) {
    for (const effect of fuelEffects) {
        effect.age += deltaTime;
    }

    while (fuelEffects.length && fuelEffects[0].age >= 1.1) {
        fuelEffects.shift();
    }
}


function drawBackground() {
    const skyGradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    skyGradient.addColorStop(0, "#79c7ed");
    skyGradient.addColorStop(0.65, "#d5edcf");
    skyGradient.addColorStop(1, "#f5e9bd");

    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Sun
    ctx.fillStyle = "rgba(255, 239, 166, 0.9)";
    ctx.beginPath();
    ctx.arc(790, 105, 48, 0, Math.PI * 2);
    ctx.fill();

    // Distant hills
    ctx.fillStyle = "#a7c98b";
    ctx.beginPath();
    ctx.moveTo(0, 330);

    for (let x = 0; x <= WIDTH; x += 12) {
        const y =
            285 +
            Math.sin(x * 0.006) * 30 +
            Math.sin(x * 0.013 + 1) * 18;

        ctx.lineTo(x, y);
    }

    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Far tree line
    ctx.fillStyle = "#6f9d69";

    for (let x = 15; x < WIDTH; x += 42) {
        const treeHeight = 22 + Math.abs(Math.sin(x * 0.08)) * 24;

        ctx.beginPath();
        ctx.moveTo(x, 310);
        ctx.lineTo(x + 13, 310 - treeHeight);
        ctx.lineTo(x + 26, 310);
        ctx.closePath();
        ctx.fill();
    }
}

function drawTerrain() {
    const cameraX = distance - car.screenX;
    const points = [];
    for (let screenX = 0; screenX <= WIDTH; screenX += 8) {
        points.push({
            x: screenX,
            y: terrainHeight(screenX + cameraX)
        });
    }
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT);
    points.forEach(point => ctx.lineTo(point.x, point.y));
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.closePath();
    const groundGradient = ctx.createLinearGradient(0, 350, 0, HEIGHT);
    groundGradient.addColorStop(0, "#80b94b");
    groundGradient.addColorStop(0.2, "#578f3d");
    groundGradient.addColorStop(1, "#28543b");
    ctx.fillStyle = groundGradient;
    ctx.fill();

    for (let i = 0; i < points.length - 1; i += 4) {
        const a = points[i];
        const b = points[Math.min(i + 4, points.length - 1)];
        const seed = Math.abs(Math.sin(Math.floor((a.x + cameraX) / 32) * 12.9898));
        const depth = 18 + seed * 45;
        ctx.fillStyle = seed > 0.5 ? "rgba(35, 91, 52, 0.28)" : "rgba(171, 190, 91, 0.16)";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y + 8);
        ctx.lineTo(a.x + (b.x - a.x) * 0.5, a.y + depth);
        ctx.lineTo(b.x, b.y + 8);
        ctx.lineTo(b.x, b.y + depth + 24);
        ctx.lineTo(a.x, a.y + depth + 24);
        ctx.closePath();
        ctx.fill();
    }

    ctx.beginPath();
    points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = "#c0db72";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y + 6);
        else ctx.lineTo(point.x, point.y + 6);
    });
    ctx.strokeStyle = "#4e813b";
    ctx.lineWidth = 5;
    ctx.stroke();

    for (let i = 0; i < 74; i++) {
        const worldX = Math.floor(cameraX / 28) * 28 + i * 28;
        const screenX = worldX - cameraX;
        if (screenX < 0 || screenX > WIDTH) continue;
        const groundY = terrainHeight(worldX);
        const variation = Math.sin(worldX * 0.73);
        ctx.strokeStyle = variation > 0 ? "#b9d66b" : "#558b3e";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(screenX, groundY - 1);
        ctx.lineTo(screenX - 3, groundY - 6 - Math.abs(variation) * 3);
        ctx.moveTo(screenX + 1, groundY - 1);
        ctx.lineTo(screenX + 4, groundY - 5 - Math.abs(variation) * 4);
        ctx.stroke();

        if (Math.floor(worldX / 28) % 7 === 0) {
            ctx.fillStyle = "#fff0c1";
            ctx.beginPath();
            ctx.arc(screenX + 7, groundY - 4, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}



function drawCar() {
    const groundY = terrainHeight(distance);
    const carY = groundY - 41 + car.suspension - car.verticalOffset;

    const bodyBounce = car.grounded
        ? Math.sin(gameTime * 12) * Math.min(Math.abs(speed) / MAX_SPEED, 1) * 1.2
        : 0;

    ctx.save();
    ctx.translate(car.screenX, carY + bodyBounce);
    ctx.rotate(car.angle);

    // Soft shadow beneath the car.
    const shadowScale = Math.max(
        0.45,
        1 - Math.abs(car.verticalOffset) / 180
    );

    ctx.fillStyle = "rgba(31, 48, 34, 0.28)";
    ctx.beginPath();
    ctx.ellipse(
        0,
        28 + car.verticalOffset * 0.12,
        62 * shadowScale,
        9 * shadowScale,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Draw the red car image.
    if (carImage.complete && carImage.naturalWidth > 0) {
        ctx.drawImage(
            carImage,
            -65,
            -65,
            130,
            90
        );
    }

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

function drawObstacles() {
    const cameraX = distance - car.screenX;

    const firstRock = Math.floor(cameraX / 950) - 1;
    const lastRock = Math.floor((cameraX + WIDTH) / 950) + 1;

    for (let i = firstRock; i <= lastRock; i++) {
        if (i < 0) {
            continue;
        }

        const baseX = i * 950 + 750;
        const worldX = baseX + Math.sin(gameTime * 1.4 + i) * 65;
        const screenX = worldX - cameraX;
        const rockY = terrainHeight(worldX) - 17;
        const rotation = gameTime * 1.8 + i;

        ctx.save();
        ctx.translate(screenX, rockY);
        ctx.rotate(rotation);

        ctx.fillStyle = "#777b70";
        ctx.beginPath();
        ctx.moveTo(-19, -8);
        ctx.lineTo(-11, -19);
        ctx.lineTo(5, -21);
        ctx.lineTo(19, -8);
        ctx.lineTo(16, 11);
        ctx.lineTo(-4, 19);
        ctx.lineTo(-19, 8);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#a5a99a";
        ctx.beginPath();
        ctx.moveTo(-11, -15);
        ctx.lineTo(5, -18);
        ctx.lineTo(11, -7);
        ctx.lineTo(-3, -3);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#55594f";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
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
        const bob = Math.sin(gameTime * 3.2 + i) * 4;
        const pickupY = terrainHeight(worldX) - 65;
        const canY = pickupY + bob;
        const pulse = 0.5 + Math.sin(gameTime * 4 + i) * 0.5;

        ctx.save();
        ctx.translate(screenX, canY);
        ctx.rotate(Math.sin(gameTime * 2.4 + i) * 0.06);

        ctx.fillStyle = `rgba(255, 210, 82, ${0.08 + pulse * 0.12})`;
        ctx.beginPath();
        ctx.ellipse(0, 3, 34 + pulse * 7, 36 + pulse * 7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(36, 57, 34, 0.28)";
        ctx.beginPath();
        ctx.ellipse(0, 21, 17, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#7b3025";
        ctx.beginPath();
        ctx.roundRect(-7, -27, 14, 8, 2);
        ctx.fill();
        ctx.strokeStyle = "#f7d58b";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-8, -29, 16, 13, 4);
        ctx.stroke();
        ctx.fillStyle = "#d94c37";
        ctx.beginPath();
        ctx.roundRect(-15, -20, 30, 39, 5);
        ctx.fill();
        ctx.fillStyle = "#f16a46";
        ctx.beginPath();
        ctx.moveTo(-10, -16);
        ctx.lineTo(-2, -18);
        ctx.lineTo(-2, 15);
        ctx.lineTo(-11, 16);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#842f29";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-15, -20, 30, 39, 5);
        ctx.stroke();

        ctx.fillStyle = "#fff2c2";
        ctx.beginPath();
        ctx.roundRect(-10, -7, 20, 15, 3);
        ctx.fill();
        ctx.fillStyle = "#d94835";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("FUEL", 0, 1);
        ctx.fillStyle = `rgba(255, 244, 194, ${0.6 + pulse * 0.4})`;
        ctx.beginPath();
        ctx.arc(11, -14, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const carWorldX = distance + 25;

        if (
            Math.abs(carWorldX - worldX) < 30 &&
            Math.abs(terrainHeight(carWorldX) - 65 - pickupY) < 40
        ) {
            collectedFuel.add(i);
            const previousFuel = fuel;
            fuel = Math.min(MAX_FUEL, fuel + 40);
            const fuelRestored = Math.round(fuel - previousFuel);
            fuelEffects.push({
                worldX,
                worldY: canY,
                age: 0,
                fuelRestored,
                particles: Array.from({ length: 14 }, (_, particle) => ({
                    angle: (Math.PI * 2 * particle) / 14 + Math.random() * 0.12,
                    speed: 35 + Math.random() * 65,
                    size: 2 + Math.random() * 3,
                    rotation: Math.random() * Math.PI * 2
                }))
            });
        }
    }
}

function drawFuelEffects() {
    const cameraX = distance - car.screenX;

    for (const effect of fuelEffects) {
        const screenX = effect.worldX - cameraX;
        const alpha = Math.max(0, 1 - effect.age / 1.1);
        const burstRadius = 16 + effect.age * 54;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#fff0a4";
        ctx.lineWidth = 3 * alpha;
        ctx.beginPath();
        ctx.arc(screenX, effect.worldY, burstRadius, 0, Math.PI * 2);
        ctx.stroke();

        for (const particle of effect.particles) {
            const particleDistance = particle.speed * effect.age;
            const particleX = screenX + Math.cos(particle.angle) * particleDistance;
            const particleY = effect.worldY +
                Math.sin(particle.angle) * particleDistance -
                effect.age * 18;

            ctx.save();
            ctx.translate(particleX, particleY);
            ctx.rotate(particle.rotation + effect.age * 4);
            ctx.fillStyle = "#ffe785";
            ctx.beginPath();
            ctx.moveTo(0, -particle.size * alpha);
            ctx.lineTo(particle.size * alpha * 0.55, 0);
            ctx.lineTo(0, particle.size * alpha);
            ctx.lineTo(-particle.size * alpha * 0.55, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        const message = effect.fuelRestored > 0
            ? `FUEL +${effect.fuelRestored}`
            : "FUEL FULL";
        const messageY = effect.worldY - 30 - effect.age * 34;
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(31, 57, 38, 0.85)";
        ctx.strokeText(message, screenX, messageY);
        ctx.fillStyle = "#fff3bd";
        ctx.fillText(message, screenX, messageY);
        ctx.restore();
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
    drawObstacles();
    drawCoins();
    drawFuelPickups();
    drawFuelEffects();
    drawCar();
    drawHUD();
}


function finishGame(reason) {
    if (!running) {
        return;
    }

    running = false;
    accelerating = false;
    braking = false;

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
    gameTime += deltaTime;

    updateCar(deltaTime);
    updateFuelEffects(deltaTime);    
    drawGame();

    requestAnimationFrame(gameLoop);
}

function startGame() {
    if (running) {
        return;
    }

    distance = 0;
    furthestDistance = 0;
    speed = 0;
    gameTime = 0;
    sessionCoins = 0;
    sessionStartingBest = bestDistance;
    fuel = MAX_FUEL;
    nitro = MAX_NITRO;
    nitroActive = false;

    car.angle = 0;
    car.angularVelocity = 0;
    car.airborneRotationAngle = 0;
    car.grounded = true;
    car.verticalVelocity = 0;
    car.verticalOffset = 0;
    car.landingBounce = 0;
    car.suspension = 0;
    car.previousSlope = terrainSlope(25);

    accelerating = false;
    braking = false;

    collectedCoins.clear();
    collectedFuel.clear();
    fuelEffects.length = 0;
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

    if (control === "nitro") {
        nitroActive = pressed;
    }
}

const accelerateControl = document.getElementById("accelerateControl");
const brakeControl = document.getElementById("brakeControl");
const nitroControl = document.getElementById("nitroControl");

function connectDriveControl(button, control) {
    if (!button) {
        return;
    }

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        setControl(control, true);
    });

    const releaseControl = event => {
        event.preventDefault();
        setControl(control, false);
    };

    button.addEventListener("pointerup", releaseControl);
    button.addEventListener("pointercancel", releaseControl);
    button.addEventListener("lostpointercapture", () => {
        setControl(control, false);
    });
}

connectDriveControl(accelerateControl, "accelerate");
connectDriveControl(brakeControl, "brake");
connectDriveControl(nitroControl, "nitro");

startButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);

window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    keys[key] = true;

    if (
        ["arrowright", "arrowleft", " "].includes(key)
    ) {
        event.preventDefault();
    }

    accelerating =
        keys["arrowright"] || keys["d"];

    braking =
        keys["arrowleft"] || keys["a"] || keys[" "];

    nitroActive = keys["shift"];
});

window.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();

    keys[key] = false;

    accelerating =
        keys["arrowright"] || keys["d"];

    braking =
        keys["arrowleft"] || keys["a"] || keys[" "];

    nitroActive = keys["shift"];
});

window.addEventListener("blur", () => {
    accelerating = false;
    braking = false;
    nitroActive = false;

    keys["arrowright"] = false;
    keys["arrowleft"] = false;
    keys["d"] = false;
    keys["a"] = false;
    keys[" "] = false;
    keys["shift"] = false;
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;

    accelerating =
        keys["arrowright"] || keys["d"];

    braking =
        keys["arrowleft"] || keys["a"] || keys[" "];
});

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
