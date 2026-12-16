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
    previousSlope: terrainSlope(distance + 25)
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

    if (throttleInput > 0) {
        speed += ACCELERATION * deltaTime;
    } else if (throttleInput < 0) {
        speed -= BRAKE_POWER * deltaTime;
    } else {
        speed = Math.sign(speed) *
            Math.max(0, Math.abs(speed) - FRICTION * deltaTime);
    }

    speed = Math.max(
        -MAX_REVERSE_SPEED,
        Math.min(MAX_SPEED, speed)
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

    const slope = terrainSlope(distance + 25);
    const slopeChange = slope - car.previousSlope;

    car.previousSlope = slope;

    if (car.grounded && speed !== 0) {
        const direction = Math.sign(speed);
        const downhillSlope = Math.max(0, -slope * direction);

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
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#4e9fce");
    sky.addColorStop(0.55, "#a9d8e2");
    sky.addColorStop(1, "#f5d7a2");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const sunGlow = ctx.createRadialGradient(790, 105, 8, 790, 105, 145);
    sunGlow.addColorStop(0, "rgba(255, 242, 183, 0.58)");
    sunGlow.addColorStop(1, "rgba(255, 242, 183, 0)");
    ctx.fillStyle = sunGlow;
    ctx.fillRect(640, 0, 300, 250);
    ctx.fillStyle = "#fff2bd";
    ctx.beginPath();
    ctx.arc(790, 105, 38, 0, Math.PI * 2);
    ctx.fill();

    function drawCloud(x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.fillStyle = "rgba(69, 105, 119, 0.12)";
        ctx.beginPath();
        ctx.ellipse(26, 22, 50, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f8fbf2";
        ctx.beginPath();
        ctx.arc(0, 10, 18, 0, Math.PI * 2);
        ctx.arc(22, 0, 25, 0, Math.PI * 2);
        ctx.arc(49, 11, 18, 0, Math.PI * 2);
        ctx.arc(25, 17, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
        ctx.beginPath();
        ctx.ellipse(19, 1, 13, 5, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawCloud(120, 92, 1);
    drawCloud(442, 145, 0.72);
    drawCloud(667, 65, 0.67);
    
    // Distant birds flying above the mountains
    const birdOffset = distance * 0.035;

    function drawBird(x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        ctx.strokeStyle = "#425d65";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.quadraticCurveTo(-5, -6, 0, 0);
        ctx.quadraticCurveTo(5, -6, 9, 0);
        ctx.stroke();

        ctx.restore();
    }

    drawBird(330 - birdOffset, 105, 0.8);
    drawBird(365 - birdOffset, 88, 0.65);
    drawBird(395 - birdOffset, 112, 0.55);
    drawBird(560 - birdOffset, 82, 0.7);
    
    function drawRidge(base, color, parallax, phase, amplitude) {
        const offset = distance * parallax;
        ctx.beginPath();
        ctx.moveTo(0, HEIGHT);
        for (let x = 0; x <= WIDTH; x += 10) {
            const worldX = x + offset;
            const y = base +
                Math.sin(worldX * 0.005 + phase) * amplitude +
                Math.sin(worldX * 0.012 + phase * 2) * amplitude * 0.32;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(WIDTH, HEIGHT);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }
    
    // Distant snow-capped mountain range
    const mountainOffset = distance * 0.025;

    function drawMountain(points, color) {
        ctx.beginPath();
        ctx.moveTo(
            points[0][0] - mountainOffset,
            points[0][1]
        );

        for (let i = 1; i < points.length; i++) {
            ctx.lineTo(
                points[i][0] - mountainOffset,
                points[i][1]
            );
        }

        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }

    // Third distant mountain peak
    drawMountain([
        [620, 225],
        [735, 150],
        [790, 178],
        [900, 225]
    ], "#4388ad");

    // Third mountain shadow
    drawMountain([
        [735, 150],
        [790, 178],
        [900, 225],
        [820, 207]
    ], "#34769c");

    // Snow cap on third mountain
    drawMountain([
        [704, 170],
        [735, 150],
        [766, 166],
        [748, 163],
        [735, 174],
        [722, 163]
    ], "#f4f8f5");
    
    // Main mountain
    drawMountain([
        [250, 220],
        [405, 125],
        [465, 91],
        [515, 125],
        [665, 220]
    ], "#287bb5");

    // Mountain shadow
    drawMountain([
        [405, 125],
        [465, 91],
        [515, 125],
        [665, 220],
        [535, 190]
    ], "#17649d");

    // Smaller distant mountain peak
    drawMountain([
        [35, 220],
        [145, 145],
        [205, 180],
        [265, 220]
    ], "#397fa8");

    // Mountain shadow
    drawMountain([
        [145, 145],
        [205, 180],
        [265, 220],
        [190, 205]
    ], "#286b96");

    // Snow cap on smaller mountain
    drawMountain([
        [115, 166],
        [145, 145],
        [175, 162],
        [157, 158],
        [145, 169],
        [132, 158]
    ], "#f4f8f5");

    // Icy highlight along the smaller mountain slope
    drawMountain([
        [145, 145],
        [205, 180],
        [265, 220],
        [215, 197],
        [175, 165]
    ], "#6fa5c4");
    
    // Snow cap
    drawMountain([
        [405, 125],
        [465, 91],
        [515, 125],
        [485, 116],
        [465, 132],
        [446, 113]
    ], "#f4f8f5");

    // Icy highlight along the main mountain slope
    drawMountain([
        [465, 91],
        [515, 125],
        [665, 220],
        [575, 183],
        [510, 137]
    ], "#6fa5c4");
    
    // Distant waterfall
    ctx.fillStyle = "rgba(35, 91, 120, 0.55)";
    ctx.beginPath();
    ctx.moveTo(810, 190);
    ctx.lineTo(838, 190);
    ctx.lineTo(850, 265);
    ctx.lineTo(798, 265);
    ctx.closePath();
    ctx.fill();

    // Falling water
    const waterfall = ctx.createLinearGradient(0, 190, 0, 265);
    waterfall.addColorStop(0, "#e7f5f3");
    waterfall.addColorStop(0.55, "#8ed4df");
    waterfall.addColorStop(1, "#d8f2ef");
    ctx.fillStyle = waterfall;
    ctx.beginPath();
    ctx.moveTo(817, 190);
    ctx.lineTo(832, 190);
    ctx.lineTo(842, 263);
    ctx.lineTo(808, 263);
    ctx.closePath();
    ctx.fill();

    // Waterfall highlights
    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(821, 197);
    ctx.lineTo(824, 250);
    ctx.moveTo(829, 198);
    ctx.lineTo(835, 255);
    ctx.stroke();

    // Waterfall splash
    ctx.fillStyle = "rgba(235, 250, 250, 0.8)";
    ctx.beginPath();
    ctx.ellipse(825, 265, 25, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Distant lake beneath the waterfall
    const lakeGradient = ctx.createLinearGradient(0, 265, 0, 310);
    lakeGradient.addColorStop(0, "#83c9d5");
    lakeGradient.addColorStop(0.5, "#4d9fb5");
    lakeGradient.addColorStop(1, "#397f9b");

    ctx.fillStyle = lakeGradient;
    ctx.beginPath();
    ctx.moveTo(760, 274);
    ctx.quadraticCurveTo(825, 263, 890, 275);
    ctx.lineTo(930, 305);
    ctx.lineTo(735, 305);
    ctx.closePath();
    ctx.fill();

    // Gentle lake reflections
    ctx.strokeStyle = "rgba(225, 249, 247, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(785, 282);
    ctx.lineTo(855, 282);
    ctx.moveTo(770, 290);
    ctx.lineTo(890, 290);
    ctx.moveTo(805, 298);
    ctx.lineTo(875, 298);
    ctx.stroke();
    
    // Soft mist around the waterfall and lake
    ctx.fillStyle = "rgba(235, 248, 246, 0.32)";

    ctx.beginPath();
    ctx.ellipse(810, 270, 42, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(850, 277, 35, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(780, 280, 28, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Thin drifting mist highlights
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(790, 273);
    ctx.lineTo(825, 271);
    ctx.moveTo(840, 280);
    ctx.lineTo(870, 278);
    ctx.stroke();

    // Rocks around the distant waterfall
    ctx.fillStyle = "#718d87";

    ctx.beginPath();
    ctx.ellipse(790, 269, 9, 5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(858, 267, 11, 6, 0.2, 0, Math.PI * 2);
    ctx.ellipse(875, 281, 7, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Lighter rock surfaces
    ctx.fillStyle = "#a8bbb0";

    ctx.beginPath();
    ctx.ellipse(788, 267, 5, 2, -0.2, 0, Math.PI * 2);
    ctx.ellipse(856, 265, 6, 2, 0.2, 0, Math.PI * 2);
    ctx.fill();
        
    // Soft distant mountain mist
    const mountainMist = ctx.createLinearGradient(0, 165, 0, 285);
    mountainMist.addColorStop(0, "rgba(235, 247, 245, 0)");
    mountainMist.addColorStop(0.5, "rgba(235, 247, 245, 0.22)");
    mountainMist.addColorStop(1, "rgba(235, 247, 245, 0)");
    ctx.fillStyle = mountainMist;
    ctx.fillRect(0, 165, WIDTH, 120); 

    // Gentle drifting snow particles
    for (let i = 0; i < 18; i++) {
        const snowX = (i * 97 + distance * 0.08) % WIDTH;
        const snowY = 125 + (i * 37) % 105;

        ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
        ctx.beginPath();
        ctx.arc(snowX, snowY, 1.3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawRidge(269, "#a8c7b1", 0.045, 1.4, 33);
    drawRidge(302, "#789f83", 0.085, 2.1, 27);
    drawRidge(340, "#527f61", 0.14, 0.6, 22);
    
    // Winding dirt path from the farmhouse
    ctx.lineCap = "round";

    // Dark path edges
    ctx.strokeStyle = "#9b7954";
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(710, 273);
    ctx.bezierCurveTo(730, 285, 690, 300, 710, 315);
    ctx.bezierCurveTo(725, 325, 690, 335, 680, 350);
    ctx.stroke();

    // Warm dirt path surface
    ctx.strokeStyle = "#c6a174";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(710, 273);
    ctx.bezierCurveTo(730, 285, 690, 300, 710, 315);
    ctx.bezierCurveTo(725, 325, 690, 335, 680, 350);
    ctx.stroke();

    // Small rocks beside the dirt path
    ctx.fillStyle = "#8c9188";

    ctx.beginPath();
    ctx.ellipse(696, 302, 6, 3, -0.3, 0, Math.PI * 2);
    ctx.ellipse(720, 326, 5, 3, 0.2, 0, Math.PI * 2);
    ctx.ellipse(669, 340, 7, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Grass patches along the path
    ctx.strokeStyle = "#477b4d";
    ctx.lineWidth = 2;
    ctx.beginPath();

    ctx.moveTo(686, 309);
    ctx.lineTo(682, 302);
    ctx.moveTo(686, 309);
    ctx.lineTo(690, 301);

    ctx.moveTo(732, 316);
    ctx.lineTo(728, 308);
    ctx.moveTo(732, 316);
    ctx.lineTo(737, 309);

    ctx.moveTo(660, 347);
    ctx.lineTo(656, 339);
    ctx.moveTo(660, 347);
    ctx.lineTo(665, 340);

    ctx.stroke();
    
    // Soft shadow beneath the farmhouse
    ctx.fillStyle = "rgba(35, 65, 43, 0.22)";
    ctx.beginPath();
    ctx.ellipse(712, 278, 38, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft shadows beneath the fence
    ctx.fillStyle = "rgba(35, 65, 43, 0.18)";
    ctx.beginPath();
    ctx.ellipse(760, 280, 22, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Distant hillside farmhouse
    ctx.fillStyle = "#e8d6ad";
    ctx.fillRect(690, 244, 42, 30);

    // Red farmhouse roof
    ctx.fillStyle = "#a94f3f";
    ctx.beginPath();
    ctx.moveTo(684, 246);
    ctx.lineTo(711, 224);
    ctx.lineTo(738, 246);
    ctx.closePath();
    ctx.fill();

    // Chimney
    ctx.fillStyle = "#805448";
    ctx.fillRect(720, 229, 6, 13);

    // Door
    ctx.fillStyle = "#76513b";
    ctx.fillRect(707, 256, 10, 18);

    // Windows
    ctx.fillStyle = "#a9dce2";
    ctx.fillRect(695, 252, 8, 8);
    ctx.fillRect(720, 252, 8, 8);

    // Window frames
    ctx.strokeStyle = "#f8f0d9";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(695, 252, 8, 8);
    ctx.strokeRect(720, 252, 8, 8);

    // Wooden fence beside the farmhouse
    ctx.strokeStyle = "#79583d";
    ctx.lineWidth = 3;

    // Fence posts
    ctx.beginPath();
    ctx.moveTo(745, 258);
    ctx.lineTo(745, 278);
    ctx.moveTo(760, 255);
    ctx.lineTo(760, 278);
    ctx.moveTo(775, 257);
    ctx.lineTo(775, 278);
    ctx.stroke();

    // Horizontal fence rails
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(745, 264);
    ctx.lineTo(775, 264);
    ctx.moveTo(745, 273);
    ctx.lineTo(775, 273);
    ctx.stroke();
    
    function drawPine(x, y, scale, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.fillStyle = "#705d43";
        ctx.fillRect(-2, -15, 4, 17);
        ctx.fillStyle = color;
        for (let layer = 0; layer < 3; layer++) {
            const top = -34 + layer * 10;
            ctx.beginPath();
            ctx.moveTo(0, top);
            ctx.lineTo(-11 + layer * 2, top + 18);
            ctx.lineTo(11 - layer * 2, top + 18);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    // Pine trees surrounding the distant farmhouse
    drawPine(665, 278, 0.75, "#315f4c");
    drawPine(795, 282, 0.85, "#3e7054");
    drawPine(820, 290, 0.65, "#315f4c");
    
    const treeOffset = distance * 0.14;
    for (let i = -1; i < 17; i++) {
        const worldX = i * 78 + Math.floor(treeOffset / 78) * 78;
        const screenX = worldX - treeOffset;
        const hillY = 340 +
            Math.sin(worldX * 0.004) * 22 +
            Math.sin(worldX * 0.009) * 15;
        const variation = Math.abs(Math.sin(i * 19.7));
        drawPine(screenX, hillY + 9, 0.62 + variation * 0.35,
            variation > 0.5 ? "#315f4c" : "#3e7054");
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
    const groundY = terrainHeight(distance + 25);
    const carY = groundY - 41 + car.suspension - car.verticalOffset;

    ctx.save();
    ctx.translate(car.screenX, carY);
    ctx.rotate(car.angle);

    ctx.fillStyle = "rgba(31, 48, 34, 0.3)";
    ctx.beginPath();
    ctx.ellipse(0, 28, 62, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    const wheelPositions = [-34, 37];
    wheelPositions.forEach(x => {
        ctx.fillStyle = "#252b2c";
        ctx.beginPath();
        ctx.arc(x, 14, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#11191b";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.save();
        ctx.translate(x, 14);
        ctx.rotate(distance * 0.08);
        ctx.strokeStyle = "#89918b";
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 4);
            ctx.beginPath();
            ctx.moveTo(0, -11);
            ctx.lineTo(0, -15);
            ctx.stroke();
        }
        ctx.fillStyle = "#d6bd78";
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff0bf";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
    });

    ctx.fillStyle = "#873f32";
    ctx.beginPath();
    ctx.roundRect(-24, -41, 36, 39, 8);
    ctx.fill();
    ctx.fillStyle = "#b95336";
    ctx.beginPath();
    ctx.roundRect(-20, -40, 30, 34, 8);
    ctx.fill();
    ctx.fillStyle = "#d36e49";
    ctx.beginPath();
    ctx.moveTo(-16, -37);
    ctx.lineTo(-4, -39);
    ctx.lineTo(-4, -9);
    ctx.lineTo(-17, -11);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#397d69";
    ctx.beginPath();
    ctx.roundRect(-15, -52, 28, 27, 9);
    ctx.fill();
    ctx.fillStyle = "#5ba48a";
    ctx.beginPath();
    ctx.moveTo(-12, -48);
    ctx.lineTo(2, -51);
    ctx.lineTo(2, -27);
    ctx.lineTo(-13, -28);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#d99b6e";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(7, -41);
    ctx.lineTo(24, -28);
    ctx.stroke();
    ctx.fillStyle = "#e7b080";
    ctx.beginPath();
    ctx.arc(24, -28, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d99562";
    ctx.beginPath();
    ctx.arc(-2, -60, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4c18d";
    ctx.beginPath();
    ctx.ellipse(7, -59, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#332b27";
    ctx.beginPath();
    ctx.arc(10, -60, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#a95948";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(8, -54, 4, 0.2, 1.4);
    ctx.stroke();

    ctx.fillStyle = "#dc4d3e";
    ctx.beginPath();
    ctx.arc(-2, -63, 17, Math.PI, Math.PI * 2);
    ctx.lineTo(15, -59);
    ctx.quadraticCurveTo(13, -76, -2, -80);
    ctx.quadraticCurveTo(-18, -76, -19, -59);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f47455";
    ctx.beginPath();
    ctx.ellipse(-7, -73, 7, 3, -0.35, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f4d36d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, -78);
    ctx.lineTo(-2, -66);
    ctx.stroke();

    ctx.strokeStyle = "#242b2a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(25, -29, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#626a62";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(25, -29, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#242b2a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(25, -29);
    ctx.lineTo(25, -22);
    ctx.stroke();

    ctx.fillStyle = "#d99b6e";
    ctx.beginPath();
    ctx.arc(25, -29, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#9e6026";
    ctx.beginPath();
    ctx.moveTo(-56, 8);
    ctx.lineTo(-49, -10);
    ctx.lineTo(-22, -17);
    ctx.lineTo(20, -15);
    ctx.lineTo(49, -10);
    ctx.lineTo(58, 4);
    ctx.lineTo(49, 13);
    ctx.lineTo(-48, 13);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f4bf3e";
    ctx.beginPath();
    ctx.moveTo(-51, 5);
    ctx.lineTo(-45, -9);
    ctx.lineTo(-20, -14);
    ctx.lineTo(18, -12);
    ctx.lineTo(43, -8);
    ctx.lineTo(51, 3);
    ctx.lineTo(43, 9);
    ctx.lineTo(-44, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffe17b";
    ctx.beginPath();
    ctx.moveTo(-18, -12);
    ctx.lineTo(17, -10);
    ctx.lineTo(12, -4);
    ctx.lineTo(-22, -5);
    ctx.fill();
    ctx.fillStyle = "#42a99a";
    ctx.beginPath();
    ctx.roundRect(-18, -4, 34, 9, 2);
    ctx.fill();
    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 10px Arial";
    ctx.textAlign = "center";
    ctx.fillText("7", -2, 3);
    ctx.fillStyle = "#fff1ad";
    ctx.beginPath();
    ctx.ellipse(49, -5, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ef684f";
    ctx.beginPath();
    ctx.roundRect(42, -1, 19, 8, 4);
    ctx.roundRect(-59, 2, 13, 7, 3);
    ctx.fill();
    ctx.strokeStyle = "rgba(118, 68, 34, 0.65)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-41, 10);
    ctx.lineTo(39, 10);
    ctx.stroke();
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
    
    button.addEventListener("pointerout", () => {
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
