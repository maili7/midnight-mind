const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gameOverlay = document.getElementById("gameOverlay");
const startScreen = document.getElementById("startScreen");
const resultsScreen = document.getElementById("resultsScreen");
const startButton = document.getElementById("startDriving");
const playAgainButton = document.getElementById("playAgainButton");

const resultRecordMessage = document.getElementById("resultRecordMessage");
const resultDistance = document.getElementById("resultDistance");
const resultCoins = document.getElementById("resultCoins");
const resultScore = document.getElementById("resultScore");
const resultBest = document.getElementById("resultBest");
const resultTotalCoins = document.getElementById("resultTotalCoins");

const distanceDisplay = document.getElementById("distanceDisplay");
const bestDistanceDisplay = document.getElementById("bestDistanceDisplay");
const speedDisplay = document.getElementById("speedDisplay");
const fuelDisplay = document.getElementById("fuelDisplay");
const coinDisplay = document.getElementById("coinDisplay");

const WIDTH = 960;
const HEIGHT = 540;

const PIXELS_PER_METRE = 10;

canvas.width = WIDTH;
canvas.height = HEIGHT;

const backgroundImage = new Image();
backgroundImage.src = "images/green-hills-background.png";

const roadImage = new Image();
roadImage.src = "images/green-hills-road.png";

let carImage = new Image();
let chassisImage = new Image();
let rearWheelImage = new Image();
let frontWheelImage = new Image();

function loadSelectedCarImage() {
    const selectedCar = getSelectedCar();

    if (carImage.src.endsWith(selectedCar.image)) {
        return;
    }

    const carParts = getCarParts(selectedCar);
    
    chassisImage.src = carParts.chassis;
    carImage.src = selectedCar.image;
    rearWheelImage.src = carParts.rearWheel;
    frontWheelImage.src = carParts.frontWheel;
}

loadSelectedCarImage();

backgroundImage.onload = () => drawGame();
roadImage.onload = () => drawGame();
carImage.onload = () => drawGame();

let running = false;
let lastTime = 0;
let gameTime = 0;
let wheelRotation = 0;

let distance = 0;
let furthestDistance = 0;
let bestDistance = Number(
    localStorage.getItem("midnightBest_greenHills")
) || 0;

let speed = 0;
let coins = Number(
    localStorage.getItem("midnightCoins")
) || 0;

let sessionCoins = 0;
let sessionStartingBest = bestDistance;

let fuel = 100;
const MAX_FUEL = 100;
const FUEL_CONSUMPTION = 2.5;

let nitro = 100;
let airborneAngleDelta = 0;
let lastAirborneAngle = 0;
let sessionFlipBonus = 0;
let flipEffects = [];
let sessionBackflips = 0;

let sessionFrontflips = 0;
const FLIP_BONUS_POINTS = 250;
const FULL_FLIP_THRESHOLD = Math.PI * 1.75;
const MAX_NITRO = 100;
const NITRO_CONSUMPTION = 35;
const NITRO_RECHARGE = 8;

// ACTIVE VEHICLE — LOADED FROM GARAGE
let selectedCar = getSelectedCar();
let activeCarStats = getTunedCarStats(selectedCar.id);

// CAR PHYSICS — SI UNITS
let CAR_MASS = activeCarStats.mass;
let CAR_MOMENT_OF_INERTIA = activeCarStats.momentOfInertia;
let MAX_SPEED = activeCarStats.maxSpeed;
let MAX_REVERSE_SPEED = activeCarStats.maxReverseSpeed;
let ENGINE_FORCE = activeCarStats.engineForce;
let BRAKE_FORCE = activeCarStats.brakeForce;
let ROLLING_RESISTANCE = activeCarStats.rollingResistance;
let AIR_DRAG = activeCarStats.airDrag;
const GRAVITY = 9.81;
let SUSPENSION_STIFFNESS = activeCarStats.suspensionStiffness;
let SUSPENSION_DAMPING = activeCarStats.suspensionDamping;
let AIR_TORQUE = activeCarStats.airTorque;
let MAX_AIR_ROTATION_SPEED = activeCarStats.maxAirRotationSpeed;
const MAX_LANDING_ANGLE = 0.95;
let NITRO_SPEED_MULTIPLIER = activeCarStats.nitroMultiplier;
let accelerating = false;
let braking = false;
let nitroActive = false;

const keys = {};

let brakeHoldTimer = 0;
let landingGraceTimer = 0;

const car = {
    x: 190,
    y: 0,
    width: selectedCar.bodyWidth,
    height: selectedCar.bodyHeight,
    angle: 0,
    angularVelocity: 0,
    airborneRotationAngle: 0,
    suspension: 0,
    frontSuspension: 0,
    rearSuspension: 0,
    frontSuspensionVelocity: 0,
    rearSuspensionVelocity: 0,
    grounded: true,
    verticalVelocity: 0,
    verticalOffset: 0,
    landingBounce: 0,
    landingBounceVelocity: 0,
    previousSlope: 0
};

const hillPoints = [
    { x: 0, y: 332 },
    { x: 50, y: 336 },
    { x: 100, y: 341 },
    { x: 150, y: 347 },
    { x: 200, y: 350 },
    { x: 250, y: 340 },
    { x: 300, y: 325 },
    { x: 350, y: 316 },
    { x: 390, y: 313 },
    { x: 430, y: 321 },
    { x: 470, y: 337 },
    { x: 510, y: 358 },
    { x: 550, y: 378 },
    { x: 590, y: 397 },
    { x: 630, y: 408 },
    { x: 680, y: 410 },
    { x: 730, y: 410 },
    { x: 780, y: 411 },
    { x: 830, y: 416 },
    { x: 880, y: 414 },
    { x: 920, y: 407 },
    { x: 960, y: 394 },
    { x: 1000, y: 380 },
    { x: 1040, y: 365 },
    { x: 1090, y: 395 },
    { x: 1140, y: 430 },
    { x: 1180, y: 438 },
    { x: 1220, y: 390 },
    { x: 1260, y: 320 },
    { x: 1300, y: 290 },
    { x: 1340, y: 330 },
    { x: 1380, y: 410 },
    { x: 1420, y: 430 },
    { x: 1460, y: 370 },
    { x: 1500, y: 300 },
    { x: 1540, y: 315 },
    { x: 1580, y: 400 },
    { x: 1620, y: 420 },
    { x: 1660, y: 350 },
    { x: 1700, y: 280 },
    { x: 1740, y: 300 },
    { x: 1780, y: 390 },
    { x: 1820, y: 430 },
    { x: 1860, y: 360 },
    { x: 1900, y: 330 }
];

const collectedCoins = new Set();
const collectedFuel = new Set();
const fuelEffects = [];

const coinPositions = [
    290, 390, 480, 565, 650, 750, 850
];

const fuelPositions = [
    520, 820
];

const logs = [
    {
        x: 1180,
        radius: 18,
        angle: 0,
        angularVelocity: 0,
        displacement: 0,
        velocity: 0
    },
    {
        x: 1390,
        radius: 22,
        angle: 0,
        angularVelocity: 0,
        displacement: 0,
        velocity: 0
    },
    {
        x: 1530,
        radius: 20,
        angle: 0,
        angularVelocity: 0,
        displacement: 0,
        velocity: 0
    }
];

function applySelectedCar() {
    selectedCar = getSelectedCar();
    activeCarStats = getTunedCarStats(selectedCar.id);

    const carParts = getCarParts(selectedCar);

    carImage.src = selectedCar.image;
    chassisImage.src = carParts.chassis;
    rearWheelImage.src = carParts.rearWheel;
    frontWheelImage.src = carParts.frontWheel;

    car.width = selectedCar.bodyWidth;
    car.height = selectedCar.bodyHeight;

    CAR_MASS = activeCarStats.mass;
    CAR_MOMENT_OF_INERTIA = activeCarStats.momentOfInertia;
    MAX_SPEED = activeCarStats.maxSpeed;
    MAX_REVERSE_SPEED = activeCarStats.maxReverseSpeed;
    ENGINE_FORCE = activeCarStats.engineForce;
    BRAKE_FORCE = activeCarStats.brakeForce;
    ROLLING_RESISTANCE = activeCarStats.rollingResistance;
    AIR_DRAG = activeCarStats.airDrag;
    SUSPENSION_STIFFNESS = activeCarStats.suspensionStiffness;
    SUSPENSION_DAMPING = activeCarStats.suspensionDamping;
    AIR_TORQUE = activeCarStats.airTorque;
    MAX_AIR_ROTATION_SPEED = activeCarStats.maxAirRotationSpeed;
    NITRO_SPEED_MULTIPLIER = activeCarStats.nitroMultiplier;
}

function terrainHeight(x) {
    const points = hillPoints;

    if (x <= points[0].x) {
        return points[0].y;
    }

    if (x >= points[points.length - 1].x) {
        return points[points.length - 1].y;
    }

    for (let i = 0; i < points.length - 1; i++) {
        const left = points[i];
        const right = points[i + 1];

        if (x >= left.x && x <= right.x) {
            const previous = points[Math.max(0, i - 1)];
            const next = points[
                Math.min(points.length - 1, i + 2)
            ];

            const width = right.x - left.x;

            const t = (x - left.x) / width;
            const t2 = t * t;
            const t3 = t2 * t;

            const slope1 =
                (right.y - previous.y) /
                (right.x - previous.x);

            const slope2 =
                (next.y - left.y) /
                (next.x - left.x);

            const h00 = 2 * t3 - 3 * t2 + 1;
            const h10 = t3 - 2 * t2 + t;
            const h01 = -2 * t3 + 3 * t2;
            const h11 = t3 - t2;

            return (
                h00 * left.y +
                h10 * width * slope1 +
                h01 * right.y +
                h11 * width * slope2
            );
        }
    }

    return points[points.length - 1].y;
}

function terrainSlope(x) {
    const sample = 4;

    return (
        terrainHeight(x + sample) -
        terrainHeight(x - sample)
    ) / (sample * 2);
}

function landingRoadAngle(x) {
    const halfBase = selectedCar.wheelBase / 2;

    const frontX =
        x + Math.cos(car.angle) * halfBase;

    const rearX =
        x - Math.cos(car.angle) * halfBase;

    const frontGroundY = terrainHeight(frontX);
    const rearGroundY = terrainHeight(rearX);

    const dx = frontX - rearX;
    const dy = frontGroundY - rearGroundY;

    if (Math.abs(dx) < 0.01) {
        return Math.atan(terrainSlope(x));
    }

    return Math.atan2(dy, dx);
}

function trackPosition() {
    return 190;
}

function updateCar(deltaTime) {
    const throttleInput =
        Number(accelerating) - Number(braking);
    
    if (!car.grounded) {
        brakeHoldTimer = 0;
        landingGraceTimer = 0.2;
    } else if (landingGraceTimer > 0) {
        landingGraceTimer = Math.max(
            0,
            landingGraceTimer - deltaTime
        );

        brakeHoldTimer = 0;
    }

    const boosting =
        nitroActive &&
        nitro > 0 &&
        accelerating;

    const speedMS = speed;
    let acceleration = 0;

    if (throttleInput > 0) {
        brakeHoldTimer = 0;
        acceleration =
            (ENGINE_FORCE / CAR_MASS) *
            (boosting ? NITRO_SPEED_MULTIPLIER : 1);
    } else if (throttleInput < 0) {
        if (!car.grounded || landingGraceTimer > 0) {
            // Brake normally, but prevent reverse during landing grace.
            brakeHoldTimer = 0;
            acceleration = speedMS > 0.35
                ? -(BRAKE_FORCE / CAR_MASS)
                : 0;
        } else if (speedMS > 0.35) {
            // Moving forward: brake hard first.
            brakeHoldTimer = 0;
            acceleration = -(BRAKE_FORCE / CAR_MASS);
        } else {
            // Grounded and settled: hold brake briefly before reversing.
            brakeHoldTimer += deltaTime;

            if (brakeHoldTimer < 0.25) {
                speed = 0;
                acceleration = 0;
            } else {
                acceleration = -(ENGINE_FORCE * 0.65 / CAR_MASS);
            }
        }
    } else {
        brakeHoldTimer = 0;

        if (Math.abs(speedMS) > 0.01) {
            acceleration =
                -Math.sign(speedMS) *
                (ROLLING_RESISTANCE / CAR_MASS);
        }
    }
    
    // Air resistance increases with the square of speed.
    acceleration -=
        (AIR_DRAG / CAR_MASS) *
        speedMS *
        Math.abs(speedMS);

    // Apply the slope's gravitational force.
    const worldX = distance * 0.46 + car.x;
    const slope = terrainSlope(worldX);
    const slopeAngle = Math.atan(slope);

    if (car.grounded) {
        acceleration -= GRAVITY * Math.sin(slopeAngle);

    }

    // Integrate acceleration into velocity.
    speed += acceleration * deltaTime;

    const speedLimit = boosting
        ? MAX_SPEED * NITRO_SPEED_MULTIPLIER
        : MAX_SPEED;

    speed = Math.max(
        -MAX_REVERSE_SPEED,
        Math.min(speedLimit, speed)
    );

    if (boosting) {
        nitro = Math.max(
            0,
            nitro - NITRO_CONSUMPTION * deltaTime
        );
    } else {
        nitro = Math.min(
            MAX_NITRO,
            nitro + NITRO_RECHARGE * deltaTime
        );
    }

    // Fuel consumption.
if (car.grounded && Math.abs(speed) > 0.1) {
    fuel = Math.max(
        0,
        fuel - FUEL_CONSUMPTION * deltaTime
    );
}

    if (fuel <= 0) {
        speed = 0;
        finishGame("You ran out of fuel!");
        return;
    }

    // Convert metres travelled into the existing road's pixels.
    distance = Math.max(
        0,
        distance + speed * deltaTime
    );
    
    // Rotate wheels according to actual distance travelled.
    wheelRotation +=
        (speed * deltaTime * PIXELS_PER_METRE) /
        selectedCar.wheelRadius;
    
    furthestDistance = Math.max(
        furthestDistance,
        distance
    );

    if (Math.floor(furthestDistance) > bestDistance) {
        bestDistance = Math.floor(furthestDistance);

        localStorage.setItem(
            "midnightBest_greenHills",
            bestDistance
        );
    }

    car.x = trackPosition();

    const currentSlope = terrainSlope(worldX);
    const slopeChange = currentSlope - car.previousSlope;

    // Sample the road beneath each wheel.
    const halfWheelBase = selectedCar.wheelBase / 2;

    const frontSlope = terrainSlope(
        worldX + halfWheelBase
    );

    const rearSlope = terrainSlope(
        worldX - halfWheelBase
    );

    // Detect how sharply each wheel encounters a change in slope.
    const frontSlopeChange = frontSlope - currentSlope;
    const rearSlopeChange = rearSlope - currentSlope;

    // Apply independent suspension compression.
    if (car.grounded) {
        car.frontSuspensionVelocity +=
            frontSlopeChange * 18;

        car.rearSuspensionVelocity +=
            rearSlopeChange * 18;
    }

    car.previousSlope = currentSlope;

    // Launch from the road when the wheels lose contact.
    if (car.grounded && speed > 0) {
        const downhillSlope = Math.max(0, -currentSlope);
        const terrainLift = Math.max(0, -slopeChange);

        const launchSpeed =
            downhillSlope * speed * 0.8 +
            terrainLift * speed * 1.2;

        if (launchSpeed > 3) {
            car.verticalVelocity = launchSpeed;
            car.grounded = false;
            car.airborneRotationAngle = car.angle;

            airborneAngleDelta = 0;
            lastAirborneAngle = car.angle;
        }
    }

    // Airborne physics.
    if (!car.grounded) {
        car.verticalVelocity -= GRAVITY * deltaTime;

        car.verticalOffset +=
            car.verticalVelocity * deltaTime * PIXELS_PER_METRE;

        const rotationInput =
            Number(braking) - Number(accelerating);

        if (rotationInput !== 0) {
            const angularAcceleration =
                (AIR_TORQUE / CAR_MOMENT_OF_INERTIA) *
                rotationInput;

            car.angularVelocity +=
                angularAcceleration * deltaTime;
        }

        car.angularVelocity *= Math.exp(-0.35 * deltaTime);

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
        const angleStep = Math.atan2(
            Math.sin(car.angle - lastAirborneAngle),
            Math.cos(car.angle - lastAirborneAngle)
        );

        airborneAngleDelta += angleStep;
        lastAirborneAngle = car.angle;        

        // Landing.
        if (car.verticalOffset <= 0) {
            const impactSpeed = Math.abs(car.verticalVelocity);
            car.verticalOffset = 0;

            const roadAngle = landingRoadAngle(worldX);
            const landingAngle = Math.atan2(
                Math.sin(car.angle - roadAngle),
                Math.cos(car.angle - roadAngle)
            );

            if (Math.abs(landingAngle) > MAX_LANDING_ANGLE) {
                airborneAngleDelta = 0;
                finishGame("You crashed on landing!");
                return;
            }

            // Count completed flips only after a safe landing.
            const completedFlips = Math.floor(
                Math.abs(airborneAngleDelta) / FULL_FLIP_THRESHOLD
            );

            if (completedFlips > 0) {
                const isBackflip = airborneAngleDelta < 0;
                const flipType = isBackflip ? "BACKFLIP" : "FRONTFLIP";
                const bonus = completedFlips * FLIP_BONUS_POINTS;

                if (isBackflip) {
                    sessionBackflips += completedFlips;
                } else {
                    sessionFrontflips += completedFlips;
                }

                sessionFlipBonus += bonus;

                flipEffects.push({
                    x: car.x,
                    y: terrainHeight(worldX) - 95,
                    age: 0,
                    label: `${completedFlips > 1 ? completedFlips + "x " : ""}${flipType} +${bonus}`
                });
            }

            airborneAngleDelta = 0;
            lastAirborneAngle = roadAngle;

            car.grounded = true;
            car.verticalVelocity = 0;
            car.angularVelocity *= 0.35;

            car.airborneRotationAngle = roadAngle;
            car.angle = roadAngle;

            // Convert impact speed into a downward suspension compression impulse.
            car.landingBounceVelocity += Math.min(impactSpeed * 14, 140);
        }
    } else {
        const targetLandingAngle = landingRoadAngle(worldX);

        car.angle = targetLandingAngle;
        car.airborneRotationAngle = targetLandingAngle;
        car.verticalVelocity = 0;
    }

    // Landing bounce spring-damper integration.
    if (car.grounded) {
        const bounceMetres =
            car.landingBounce / PIXELS_PER_METRE;

        const bounceVelMetres =
            car.landingBounceVelocity / PIXELS_PER_METRE;

        const springAccel =
            -(SUSPENSION_STIFFNESS / CAR_MASS) * bounceMetres;

        const dampingAccel =
            -(SUSPENSION_DAMPING / CAR_MASS) * bounceVelMetres;

        car.landingBounceVelocity +=
            (springAccel + dampingAccel) *
            deltaTime * PIXELS_PER_METRE;

        car.landingBounce +=
            car.landingBounceVelocity *
            deltaTime * PIXELS_PER_METRE;

        if (car.landingBounce < 0) {
            car.landingBounce = 0;
            car.landingBounceVelocity = 0;
        }

        car.suspension = car.landingBounce;

        // Independent front and rear suspension.
        const suspensionDamping = SUSPENSION_DAMPING / CAR_MASS;
        const suspensionSpring = SUSPENSION_STIFFNESS / CAR_MASS;

        // Front suspension.
        const frontAcceleration =
            -suspensionSpring * car.frontSuspension -
            suspensionDamping * car.frontSuspensionVelocity;

        car.frontSuspensionVelocity +=
            frontAcceleration * deltaTime;

        car.frontSuspension +=
            car.frontSuspensionVelocity * deltaTime;

        // Rear suspension.
        const rearAcceleration =
            -suspensionSpring * car.rearSuspension -
            suspensionDamping * car.rearSuspensionVelocity;

        car.rearSuspensionVelocity +=
            rearAcceleration * deltaTime;

        car.rearSuspension +=
            car.rearSuspensionVelocity * deltaTime;

        // Keep suspension movement within safe limits.
        car.frontSuspension = Math.max(
            -12,
            Math.min(12, car.frontSuspension)
        );

        car.rearSuspension = Math.max(
            -12,
            Math.min(12, car.rearSuspension)
        );
    } else {
        car.suspension = 0;
        car.frontSuspension = 0;
        car.rearSuspension = 0;
        car.frontSuspensionVelocity = 0;
        car.rearSuspensionVelocity = 0;
    }
}

function checkPickups() {
    const worldX = distance * 0.46 + car.x;
    const carGround = terrainHeight(worldX);
    const carCenterY = carGround - 42 - car.verticalOffset;

    coinPositions.forEach((x, index) => {
        if (collectedCoins.has(index)) {
            return;
        }

        const coinY = terrainHeight(x) - 65;
        const dx = worldX - x;
        const dy = carCenterY - coinY;

        if (Math.hypot(dx, dy) < 44) {
            collectedCoins.add(index);
            coins += 1;
            sessionCoins += 1;

            localStorage.setItem("midnightCoins", coins);
        }
    });

    fuelPositions.forEach((x, index) => {
        if (collectedFuel.has(index)) {
            return;
        }

        const pickupY = terrainHeight(x) - 65;
        const dx = worldX - x;
        const dy = carCenterY - pickupY;

        if (Math.hypot(dx, dy) < 48) {
            collectedFuel.add(index);

            const previousFuel = fuel;
            fuel = Math.min(MAX_FUEL, fuel + 40);

            fuelEffects.push({
                x: x - distance * 0.46,
                y: pickupY,
                age: 0,
                restored: Math.round(fuel - previousFuel)
            });
        }
    });
}

function checkLogs(deltaTime) {
    const worldX = distance * 0.46 + car.x;

    logs.forEach(log => {
        const logWorldX = log.x + log.displacement;
        const dx = worldX - logWorldX;
        const contactDistance = 58 + log.radius;

        if (car.grounded && Math.abs(dx) < contactDistance) {
            const contactStrength =
                1 - Math.abs(dx) / contactDistance;

            // Wheel force rotates the log.
            const wheelForce = Math.abs(speed);

            log.angularVelocity +=
                wheelForce * 0.035 *
                contactStrength * deltaTime;

            log.angularVelocity *= Math.exp(-1.8 * deltaTime);
            log.angle += log.angularVelocity * deltaTime;

            // The log can shift, but cannot escape its trap position.
            const rollForce =
                Math.sign(speed) *
                wheelForce * 0.08 *
                contactStrength;

            log.velocity += rollForce * deltaTime;
            log.velocity *= Math.exp(-2.5 * deltaTime);

            log.displacement += log.velocity * deltaTime;
            log.displacement = Math.max(
                -25,
                Math.min(25, log.displacement)
            );

            // Resistance makes climbing over the log difficult.
            const resistance =
                (3 + wheelForce * 0.3) *
                contactStrength;

            speed *= Math.exp(-resistance * deltaTime);

            // Extra fuel is consumed while the engine struggles.
            if (accelerating && fuel > 0) {
                fuel = Math.max(
                    0,
                    fuel - 7 * contactStrength * deltaTime
                );
            }
        } else {
            log.angularVelocity *= Math.exp(-2.5 * deltaTime);
            log.velocity *= Math.exp(-2.5 * deltaTime);
            log.angle += log.angularVelocity * deltaTime;
        }
    });
}

function updateFuelEffects(deltaTime) {
    for (const effect of fuelEffects) {
        effect.age += deltaTime;
    }

    while (
        fuelEffects.length &&
        fuelEffects[0].age >= 1.1
    ) {
        fuelEffects.shift();
    }
}

function updateFlipEffects(deltaTime) {
    for (let i = flipEffects.length - 1; i >= 0; i--) {
        flipEffects[i].age += deltaTime;

        if (flipEffects[i].age >= 1.8) {
            flipEffects.splice(i, 1);
        }
    }
}

function drawBackground() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    const scroll = distance * 0.46;
    const waterMotion = Date.now() * 0.001;

    // SKY AND ATMOSPHERE
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    sky.addColorStop(0, "#56a9df");
    sky.addColorStop(0.65, "#b9e2ed");
    sky.addColorStop(1, "#e5edce");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // SUNLIGHT
    const sunGlow = ctx.createRadialGradient(
        WIDTH * 0.78, 95, 10,
        WIDTH * 0.78, 95, 150
    );

    sunGlow.addColorStop(0, "rgba(255,245,190,0.65)");
    sunGlow.addColorStop(1, "rgba(255,245,190,0)");

    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, WIDTH, 260);

    // DISTANT MOUNTAINS
    function drawMountains(parallax, baseY, height, color, seed) {
        ctx.beginPath();
        ctx.moveTo(0, HEIGHT);

        for (let x = 0; x <= WIDTH + 20; x += 10) {
            const worldX = x + scroll * parallax;

            const peak =
                Math.sin(worldX * 0.002 + seed) * 0.5 +
                Math.sin(worldX * 0.005 + seed * 2) * 0.3 +
                Math.sin(worldX * 0.009) * 0.2;

            const y = baseY - Math.abs(peak) * height;

            ctx.lineTo(x, y);
        }

        ctx.lineTo(WIDTH, HEIGHT);
        ctx.closePath();

        ctx.fillStyle = color;
        ctx.fill();
    }

    drawMountains(0.08, 270, 115, "#829c9b", 2);
    drawMountains(0.14, 300, 85, "#648a79", 5);
    drawMountains(0.22, 325, 65, "#426f56", 8);

    // NATURAL LAKE SHORELINE
    const shoreX = 590 - scroll * 0.08;

    ctx.fillStyle = "#9a986c";
    ctx.beginPath();
    ctx.moveTo(shoreX - 225, 310);
    ctx.quadraticCurveTo(
        shoreX - 130, 322,
        shoreX - 65, 330
    );
    ctx.quadraticCurveTo(
        shoreX + 20, 337,
        shoreX + 95, 328
    );
    ctx.quadraticCurveTo(
        shoreX + 165, 320,
        shoreX + 225, 310
    );
    ctx.lineTo(shoreX + 220, 338);
    ctx.quadraticCurveTo(
        shoreX,
        350,
        shoreX - 220,
        338
    );
    ctx.closePath();
    ctx.fill();
    
    // DISTANT LAKE
    const lakeX = 590 - scroll * 0.08;

    ctx.fillStyle = "#4c9fa9";
    ctx.beginPath();
    ctx.moveTo(lakeX - 190, 305);
    ctx.quadraticCurveTo(
        lakeX,
        275,
        lakeX + 190,
        305
    );
    ctx.lineTo(lakeX + 220, 326);
    ctx.quadraticCurveTo(
        lakeX,
        340,
        lakeX - 220,
        326
    );
    ctx.closePath();
    ctx.fill();

    // ROCKS ALONG THE LAKE SHORE
    for (let i = 0; i < 13; i++) {
        const rockX = lakeX - 185 + i * 30;
        const rockY = 322 + (i % 3) * 4;
        const rockSize = 5 + (i * 7 % 7);

        ctx.fillStyle = "#68796f";
        ctx.beginPath();
        ctx.ellipse(
            rockX,
            rockY,
            rockSize + 4,
            rockSize * 0.65,
            -0.15,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#a2aa91";
        ctx.beginPath();
        ctx.ellipse(
            rockX - 2,
            rockY - 3,
            rockSize * 0.45,
            rockSize * 0.25,
            -0.15,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
    
    // LAKE LIGHT REFLECTIONS
    ctx.strokeStyle = "rgba(205,239,226,0.55)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 7; i++) {
        const reflectionX =
            lakeX - 100 + i * 30 +
            Math.sin(waterMotion * 2 + i) * 5;
        
        ctx.beginPath();
        ctx.moveTo(reflectionX, 310 + (i % 3) * 4);
        ctx.lineTo(reflectionX + 18, 310 + (i % 3) * 4);
        ctx.stroke();
    } 

    // MOUNTAIN WATERFALL
    const waterfallX = lakeX + 65;

    // Falling water with a natural, uneven shape.
    ctx.fillStyle = "rgba(91,190,205,0.85)";
    ctx.beginPath();

    ctx.moveTo(waterfallX - 13, 215);

    ctx.bezierCurveTo(
        waterfallX - 18, 240,
        waterfallX - 8, 260,
        waterfallX - 15, 280
    );

    ctx.quadraticCurveTo(
        waterfallX - 18, 295,
        waterfallX - 22, 305
    );

    ctx.lineTo(waterfallX + 22, 305);

    ctx.bezierCurveTo(
        waterfallX + 15, 280,
        waterfallX + 19, 255,
        waterfallX + 13, 215
    );

    ctx.closePath();
    ctx.fill();

    // White water highlights.
    ctx.strokeStyle = "rgba(225,250,255,0.85)";
    ctx.lineWidth = 3;

    for (let i = 0; i < 4; i++) {
        const streakX =
            waterfallX - 7 + i * 5 +
            Math.sin(waterMotion * 3 + i) * 2;

        ctx.beginPath();
        ctx.moveTo(
            streakX,
            215 + ((waterMotion * 45 + i * 18) % 75)
        );
        
        ctx.lineTo(
            streakX + 2,
            Math.min(
                305,
                215 + ((waterMotion * 45 + i * 18) % 75) + 22
            )
        );
        
        ctx.stroke();
    }

    // Water splashing where the waterfall meets the lake.
    ctx.fillStyle = "rgba(190,235,235,0.75)";
    ctx.beginPath();
    ctx.ellipse(
        waterfallX,
        306,
        27,
        5,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // CLOUDS
    for (let i = 0; i < 7; i++) {
        const cloudX =
            ((i * 190 - scroll * 0.12) % (WIDTH + 220) +
            WIDTH + 220) % (WIDTH + 220) - 100;

        const cloudY = 65 + (i % 3) * 48;

        ctx.fillStyle = "rgba(255,255,255,0.8)";

        ctx.beginPath();
        ctx.arc(cloudX, cloudY, 19, 0, Math.PI * 2);
        ctx.arc(cloudX + 23, cloudY - 9, 25, 0, Math.PI * 2);
        ctx.arc(cloudX + 49, cloudY, 19, 0, Math.PI * 2);
        ctx.fill();
    }

    // DISTANT FOREST — NATURAL TREE SILHOUETTES
    for (let i = -2; i < 30; i++) {
        const worldX = i * 55;
        const screenX = worldX - scroll * 0.32;

        const x =
            ((screenX % (WIDTH + 110)) + WIDTH + 110) %
            (WIDTH + 110) - 55;

        const variation = Math.abs(Math.sin(i * 12.7));

        const treeHeight = 38 + variation * 35;
        const treeWidth = 17 + variation * 13;
        const treeBase = 350;

        // Tree trunk.
        ctx.fillStyle = "#493f30";
        ctx.fillRect(
            x - 4,
            treeBase - treeHeight * 0.55,
            8,
            treeHeight * 0.55
        );

        // Main foliage.
        ctx.fillStyle = "#244d38";
        ctx.beginPath();
        ctx.ellipse(
            x,
            treeBase - treeHeight * 0.65,
            treeWidth,
            treeHeight * 0.42,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Uneven upper canopy.
        ctx.fillStyle = "#326746";
        ctx.beginPath();
        ctx.arc(
            x - treeWidth * 0.45,
            treeBase - treeHeight * 0.78,
            treeWidth * 0.62,
            0,
            Math.PI * 2
        );
        ctx.arc(
            x + treeWidth * 0.4,
            treeBase - treeHeight * 0.8,
            treeWidth * 0.68,
            0,
            Math.PI * 2
        );
        ctx.arc(
            x,
            treeBase - treeHeight * 0.95,
            treeWidth * 0.62,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Sunlit foliage.
        ctx.fillStyle = "rgba(112,153,76,0.45)";
        ctx.beginPath();
        ctx.ellipse(
            x - treeWidth * 0.3,
            treeBase - treeHeight * 0.91,
            treeWidth * 0.35,
            treeHeight * 0.13,
            -0.3,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
    
    // BROWN EARTH BENEATH THE TERRAIN
    ctx.beginPath();

    for (let x = 0; x <= WIDTH; x += 4) {
        ctx.lineTo(x, terrainHeight(scroll + x));
    }

    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();

    const soil = ctx.createLinearGradient(0, 330, 0, HEIGHT);
    soil.addColorStop(0, "#76502f");
    soil.addColorStop(1, "#392b20");

    ctx.fillStyle = soil;
    ctx.fill();
    
    const streamScroll = scroll * 0.18;
    
    // GRASSY STREAM BANKS
    ctx.beginPath();

    for (let x = 0; x <= WIDTH; x += 10) {
        const worldX = x + streamScroll;

        const streamY =
            390 +
            Math.sin(worldX * 0.006 - waterMotion * 1.8) * 24 +
            Math.sin(worldX * 0.013) * 9;

        ctx.lineTo(x, streamY - 13);
    }

    for (let x = WIDTH; x >= 0; x -= 10) {
        const worldX = x + streamScroll;

        const streamY =
            390 +
            Math.sin(worldX * 0.006 - waterMotion * 1.8) * 24 +
            Math.sin(worldX * 0.013) * 9;

        ctx.lineTo(x, streamY + 13);
    }

    ctx.closePath();
    ctx.fillStyle = "#78964d";
    ctx.fill();
    
    // WINDING VALLEY STREAM
    
    ctx.beginPath();

    for (let x = 0; x <= WIDTH; x += 10) {
        const worldX = x + streamScroll;

        const streamY =
            390 +
            Math.sin(worldX * 0.006 - waterMotion * 1.8) * 24 +
            Math.sin(worldX * 0.013) * 9;

        ctx.lineTo(x, streamY);
    }

    ctx.strokeStyle = "#438f9e";
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.stroke();

    // STREAM LIGHT REFLECTION
    ctx.beginPath();

    for (let x = 0; x <= WIDTH; x += 10) {
        const worldX = x + streamScroll;

        const streamY =
            390 +
            Math.sin(worldX * 0.006 - waterMotion * 1.8) * 24 +
            Math.sin(worldX * 0.013) * 9;

        ctx.lineTo(x, streamY - 2);
    }

    ctx.strokeStyle = "rgba(190,235,230,0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // GREEN GRASS SURFACE
    ctx.beginPath();

    for (let x = 0; x <= WIDTH; x += 4) {
        ctx.lineTo(x, terrainHeight(scroll + x));
    }

    ctx.strokeStyle = "#3b963e";
    ctx.lineWidth = 30;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();

    // NATURAL GRASS HIGHLIGHTS
    ctx.beginPath();

    for (let x = 0; x <= WIDTH; x += 4) {
        ctx.lineTo(x, terrainHeight(scroll + x) - 5);
    }

    ctx.strokeStyle = "#79bd50";
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.stroke();
    // NATURAL GRASS BLADES ALONG THE HILLS
    const grassStart = Math.floor(scroll / 18) * 18;

    for (
        let worldX = grassStart;
        worldX < scroll + WIDTH + 18;
        worldX += 18
    ) {
        const screenX = worldX - scroll;
        const groundY = terrainHeight(worldX) - 12;

        const bladeHeight =
            4 + Math.abs(Math.sin(worldX * 0.17)) * 7;

        const bladeLean =
            Math.sin(worldX * 0.31) * 4;

        ctx.strokeStyle =
            Math.sin(worldX * 0.13) > 0
                ? "#4d9c39"
                : "#a0c95b";

        ctx.lineWidth = 1.5;
        ctx.beginPath();

        ctx.moveTo(screenX, groundY);
        ctx.quadraticCurveTo(
            screenX + bladeLean,
            groundY - bladeHeight * 0.6,
            screenX + bladeLean * 1.5,
            groundY - bladeHeight
        );

        ctx.stroke();
    }    
}

function drawWorldDetails() {
    const scroll = distance * 0.46;

    // Far forest layer.
    for (let i = 0; i < 55; i++) {
        const worldX = i * 125 + 30;
        const screenX = worldX - scroll * 0.18;

        if (screenX < -80 || screenX > WIDTH + 80) {
            continue;
        }

        const groundY = 345 - (i % 4) * 8;
        const treeHeight = 30 + (i * 13 % 25);

        ctx.fillStyle = "#315e43";
        ctx.beginPath();
        ctx.moveTo(screenX, groundY - treeHeight - 28);
        ctx.lineTo(screenX - 22, groundY);
        ctx.lineTo(screenX + 22, groundY);
        ctx.closePath();
        ctx.fill();
    }

ctx.fillStyle = "#245c35";
        ctx.beginPath();
        ctx.moveTo(screenX, groundY - treeHeight - 38);
        ctx.lineTo(screenX - 25, groundY - treeHeight + 5);
        ctx.lineTo(screenX + 25, groundY - treeHeight + 5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#397d40";
        ctx.beginPath();
        ctx.moveTo(screenX, groundY - treeHeight - 22);
        ctx.lineTo(screenX - 21, groundY - treeHeight + 17);
        ctx.lineTo(screenX + 21, groundY - treeHeight + 17);
        ctx.closePath();
        ctx.fill();
    
    // MAIN FOREST LAYER — NATURAL TREES
    for (let i = 0; i < 45; i++) {
        const worldX = i * 145 + 70;
        const screenX = worldX - scroll * 0.32;

        if (screenX < -100 || screenX > WIDTH + 100) {
            continue;
        }

        const groundY = Math.min(
            terrainHeight(scroll + screenX) - 35,
            365
        );

        const treeHeight = 35 + (i * 19 % 35);
        const trunkWidth = 7 + (i % 3);

        // Tree trunk.
        ctx.fillStyle = "#65452d";
        ctx.fillRect(
            screenX - trunkWidth / 2,
            groundY - treeHeight,
            trunkWidth,
            treeHeight
        );

        // Main leafy crown.
        const crownY = groundY - treeHeight - 12;
        const crownWidth = 25 + (i % 4) * 4;
        const crownHeight = 23 + (i % 3) * 4;

        ctx.fillStyle = "#245c35";
        ctx.beginPath();
        ctx.ellipse(
            screenX,
            crownY,
            crownWidth,
            crownHeight,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Overlapping leaves.
        ctx.fillStyle = "#397d40";
        ctx.beginPath();
        ctx.arc(
            screenX - crownWidth * 0.55,
            crownY + 5,
            crownHeight * 0.65,
            0,
            Math.PI * 2
        );
        ctx.arc(
            screenX + crownWidth * 0.55,
            crownY + 4,
            crownHeight * 0.7,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Sunlit leaves.
        ctx.fillStyle = "rgba(139,190,85,0.55)";
        ctx.beginPath();
        ctx.ellipse(
            screenX - 7,
            crownY - 8,
            crownWidth * 0.42,
            crownHeight * 0.3,
            -0.3,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    // Distant mountain vegetation in natural clusters.
    for (let i = 0; i < 35; i++) {
        const worldX = i * 155 + (i % 3) * 37;
        const screenX = worldX - scroll * 0.10;

        if (screenX < -80 || screenX > WIDTH + 80) {
            continue;
        }

        const groundY = 315 - (i % 5) * 9;

        // Three varied plants form each cluster.
        for (let j = 0; j < 3; j++) {
            const offsetX = (j - 1) * 13;
            const bushSize = 7 + ((i * 7 + j * 5) % 10);
            const bushY = groundY + (j % 2) * 5;

            ctx.fillStyle =
                j === 1 ? "#71936b" : "#527b58";

            ctx.beginPath();
            ctx.arc(
                screenX + offsetX,
                bushY,
                bushSize,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    }
}

function drawRoad() {
    const scroll = distance * 0.46;

    // ROAD FOUNDATION
    ctx.beginPath();

    for (let x = 0; x <= WIDTH; x += 5) {
        const worldX = scroll + x;
        const roadY = terrainHeight(worldX) + 17;

        if (x === 0) {
            ctx.moveTo(x, roadY);
        } else {
            ctx.lineTo(x, roadY);
        }
    }

    // Main dirt road.
    ctx.strokeStyle = "#9b7950";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    // Darker compacted centre.
    ctx.beginPath();

    for (let x = 0; x <= WIDTH; x += 5) {
        const roadY = terrainHeight(scroll + x) + 17;

        if (x === 0) {
            ctx.moveTo(x, roadY);
        } else {
            ctx.lineTo(x, roadY);
        }
    }

    ctx.strokeStyle = "#80613f";
    ctx.lineWidth = 23;
    ctx.stroke();

    // Subtle tyre tracks.
    for (const offset of [-7, 7]) {
        ctx.beginPath();

        for (let x = 0; x <= WIDTH; x += 5) {
            const roadY = terrainHeight(scroll + x) + 17 + offset;

            if (x === 0) {
                ctx.moveTo(x, roadY);
            } else {
                ctx.lineTo(x, roadY);
            }
        }

        ctx.strokeStyle = "rgba(65, 48, 31, 0.28)";
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

function drawSuspension(x, wheelY) {
    ctx.save();

    const wheelTop = wheelY - selectedCar.wheelRadius;
    const upperMountY = 0;
    const lowerMountY = wheelTop - 3;

    // Upper chassis mounting bracket.
    ctx.strokeStyle = "#343b40";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x - 7, upperMountY);
    ctx.lineTo(x + 7, upperMountY);
    ctx.stroke();

    // Shock absorber outer body.
    ctx.strokeStyle = "#555e65";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.moveTo(x, upperMountY + 3);
    ctx.lineTo(x, lowerMountY - 2);
    ctx.stroke();

    // Shock absorber inner piston.
    ctx.strokeStyle = "#c5cbd0";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x, upperMountY + 5);
    ctx.lineTo(x, lowerMountY - 5);
    ctx.stroke();

    // Coil spring surrounding the shock.
    const springTop = upperMountY + 8;
    const springBottom = lowerMountY - 5;
    const springLength = Math.max(8, springBottom - springTop);
    const coils = 7;

    ctx.strokeStyle = "#d5a64b";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x, springTop);

    for (let i = 1; i <= coils * 2; i++) {
        const progress = i / (coils * 2);

        ctx.lineTo(
            x + (i % 2 === 0 ? -5 : 5),
            springTop + springLength * progress
        );
    }

    ctx.lineTo(x, springBottom);
    ctx.stroke();

    // Lower suspension mounting bracket.
    ctx.fillStyle = "#343b40";

    ctx.beginPath();
    ctx.arc(x, lowerMountY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawWheel(image, x, y) {
    if (
        image.complete &&
        image.naturalWidth > 0
    ) {
        ctx.save();

        ctx.translate(x, y);
        ctx.rotate(wheelRotation);

        const radius = selectedCar.wheelRadius;

        ctx.drawImage(
            image,
            -radius,
            -radius,
            radius * 2,
            radius * 2
        );

        ctx.restore();
    }
}


function drawCar() {
    const halfWheelBase = selectedCar.wheelBase / 2;
    const worldX = distance * 0.46 + car.x;

    const groundY = terrainHeight(worldX);

    const frontWorldX =
        worldX + Math.cos(car.angle) * halfWheelBase;

    const rearWorldX =
        worldX - Math.cos(car.angle) * halfWheelBase;

    const frontGroundY = terrainHeight(frontWorldX);
    const rearGroundY = terrainHeight(rearWorldX);

    // Calculate the road height difference at each wheel.
    const frontWheelOffset = frontGroundY - groundY;
    const rearWheelOffset = rearGroundY - groundY;

    let logImpact = 0;

    logs.forEach(log => {
        const logWorldX = log.x + log.displacement;
        const dx = Math.abs(worldX - logWorldX);

        if (dx < 65 + log.radius) {
            const contact =
                1 - dx / (65 + log.radius);

            logImpact = Math.max(logImpact, contact);
        }
    });

    const logJolt = car.grounded
        ? Math.sin(gameTime * 22) * logImpact * 4
        : 0;

    const carY =
        groundY -
        selectedCar.wheelY +
        car.suspension +
        logImpact * 5 +
        logJolt -
        car.verticalOffset;

    const bodyBounce = car.grounded
        ? Math.sin(gameTime * 12) *
          Math.min(Math.abs(speed) / MAX_SPEED, 1) *
          1.2
        : 0;

    ctx.save();

    ctx.translate(car.x, carY + bodyBounce);
    ctx.rotate(car.angle);

    // Ground shadow.
    const shadowScale = Math.max(
        0.35,
        1 - Math.abs(car.verticalOffset) / 180
    );

    ctx.fillStyle = "rgba(31, 48, 34, 0.28)";
    ctx.beginPath();

    ctx.ellipse(
        0,
        28 + car.verticalOffset * 0.12,
        (halfWheelBase + selectedCar.wheelRadius) * shadowScale,
        9 * shadowScale,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Draw chassis.
    const bodyImage =
        chassisImage.complete &&
        chassisImage.naturalWidth > 0
            ? chassisImage
            : carImage;

    if (
        bodyImage.complete &&
        bodyImage.naturalWidth > 0
    ) {
        ctx.drawImage(
            bodyImage,
            -selectedCar.bodyWidth / 2,
            selectedCar.wheelY - selectedCar.bodyHeight - 3,
            selectedCar.bodyWidth,
            selectedCar.bodyHeight
        );
    }

    // Independent front and rear wheel positions.
    const frontWheelY =
        selectedCar.wheelY +
        frontWheelOffset +
        car.frontSuspension;

    const rearWheelY =
        selectedCar.wheelY +
        rearWheelOffset +
        car.rearSuspension;

    // Rear suspension and wheel.
    drawSuspension(-halfWheelBase, rearWheelY);

    drawWheel(
        rearWheelImage,
        -halfWheelBase,
        rearWheelY
    );

    // Front suspension and wheel.
    drawSuspension(halfWheelBase, frontWheelY);

    drawWheel(
        frontWheelImage,
        halfWheelBase,
        frontWheelY
    );

    ctx.restore();
}

function drawCoins() {
    const scroll = distance * 0.46;

    coinPositions.forEach((x, index) => {
        if (collectedCoins.has(index)) {
            return;
        }

        const screenX = x - scroll;
        const y = terrainHeight(x) - 65;
        const pulse = Math.sin(gameTime * 4 + index) * 2;

        if (screenX < -20 || screenX > WIDTH + 20) {
            return;
        }

        ctx.save();

        ctx.fillStyle = "#ffd76a";
        ctx.shadowColor = "#ffbd35";
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(screenX, y + pulse, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#fff1ad";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    });
}

function drawFuelPickups() {
    const scroll = distance * 0.46;

    fuelPositions.forEach((x, index) => {
        if (collectedFuel.has(index)) {
            return;
        }

        const screenX = x - scroll;

        if (screenX < -30 || screenX > WIDTH + 30) {
            return;
        }

        const y =
            terrainHeight(x) -
            65 +
            Math.sin(gameTime * 3 + index) * 4;

        ctx.save();
        ctx.translate(screenX, y);

        ctx.fillStyle = "#d94c37";
        ctx.strokeStyle = "#fff0b8";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.roundRect(-13, -18, 26, 36, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff2c2";
        ctx.font = "bold 9px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("FUEL", 0, 1);

        ctx.restore();
    });
}

function drawLogs() {
    const scroll = distance * 0.46;

    logs.forEach(log => {
        const screenX = log.x + log.displacement - scroll;

        if (screenX < -100 || screenX > WIDTH + 100) {
            return;
        }

        const groundY = terrainHeight(
            log.x + log.displacement
        );

        ctx.save();
        ctx.translate(
            screenX,
            groundY - log.radius
        );
        ctx.rotate(log.angle);

        // Wooden log body.
        ctx.fillStyle = "#76502f";
        ctx.strokeStyle = "#422b1b";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.roundRect(
            -48,
            -log.radius,
            96,
            log.radius * 2,
            log.radius
        );
        ctx.fill();
        ctx.stroke();

        // Bark grooves.
        ctx.strokeStyle = "#a77a48";
        ctx.lineWidth = 3;

        for (let groove = -30; groove <= 30; groove += 20) {
            ctx.beginPath();
            ctx.moveTo(groove, -log.radius + 4);
            ctx.lineTo(groove + 5, log.radius - 4);
            ctx.stroke();
        }

        // Visible cut end.
        ctx.fillStyle = "#c69a63";
        ctx.beginPath();
        ctx.ellipse(
            43,
            0,
            7,
            log.radius - 3,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.strokeStyle = "#76502f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(
            43,
            0,
            4,
            log.radius - 7,
            0,
            0,
            Math.PI * 2
        );
        ctx.stroke();

        ctx.restore();
    });
}

function drawFuelEffects() {
    for (const effect of fuelEffects) {
        const alpha = Math.max(
            0,
            1 - effect.age / 1.1
        );

        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.strokeStyle = "#fff0a4";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(
            effect.x,
            effect.y,
            16 + effect.age * 54,
            0,
            Math.PI * 2
        );
        ctx.stroke();

        ctx.fillStyle = "#fff3bd";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            `FUEL +${effect.restored}`,
            effect.x,
            effect.y - 30 - effect.age * 34
        );

        ctx.restore();
    }
}

function drawFlipEffects() {
    for (const effect of flipEffects) {
        const alpha = Math.max(
            0,
            1 - effect.age / 1.8
        );

        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.textAlign = "center";
        ctx.font = "bold 24px Arial";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#17251b";
        ctx.fillStyle = "#ffe36e";

        const rise = effect.age * 38;

        ctx.strokeText(
            effect.label,
            effect.x,
            effect.y - rise
        );

        ctx.fillText(
            effect.label,
            effect.x,
            effect.y - rise
        );

        ctx.restore();
    }
}

function drawRuler() {
    const rulerLeft = 266;
    const rulerRight = 730;
    const rulerWidth = rulerRight - rulerLeft;

    const courseLength = 3000;

    const progress = Math.min(
        Math.max(distance / courseLength, 0),
        1
    );

    const remaining = Math.max(
        courseLength - distance,
        0
    );

    const markerX =
        rulerLeft + progress * rulerWidth;

    ctx.save();

    // Progress track.
    ctx.lineCap = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";

    ctx.beginPath();
    ctx.moveTo(rulerLeft, 18);
    ctx.lineTo(rulerRight, 18);
    ctx.stroke();

    // Completed distance.
    ctx.strokeStyle = "#f7d45b";

    ctx.beginPath();
    ctx.moveTo(rulerLeft, 18);
    ctx.lineTo(markerX, 18);
    ctx.stroke();

    // Position marker.
    ctx.fillStyle = "#f7d45b";
    ctx.strokeStyle = "#783b2c";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(markerX, 8);
    ctx.lineTo(markerX - 8, 0);
    ctx.lineTo(markerX + 8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Distance covered.
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        `Covered: ${Math.floor(distance)} m`,
        rulerLeft,
        48
    );

    // Distance remaining.
    ctx.textAlign = "right";

    ctx.fillText(
        `Remaining: ${Math.floor(remaining)} m`,
        rulerRight,
        48
    );

    ctx.restore();
}

function drawFuelGauge() {
    const x = 66;
    const y = 15;
    const width = 160;
    const height = 10;

    ctx.save();

    ctx.fillStyle = "rgba(20, 35, 30, 0.8)";
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = fuel > 25
        ? "#8bd85b"
        : "#f05a48";

    ctx.fillRect(
        x,
        y,
        width * (fuel / MAX_FUEL),
        height
    );

    ctx.strokeStyle = "#fff1bd";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, width, height);

    ctx.restore();
}

function drawNitroGauge() {
    const x = 505;
    const y = 493;
    const width = 125;
    const height = 9;

    ctx.save();

    ctx.fillStyle = "rgba(12, 35, 65, 0.8)";
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = "#42d9ff";
    ctx.fillRect(
        x,
        y,
        width * (nitro / MAX_NITRO),
        height
    );

    ctx.strokeStyle = "#d7f8ff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, width, height);

    if (nitroActive && accelerating && nitro > 0) {
        ctx.shadowColor = "#39dfff";
        ctx.shadowBlur = 18;
        ctx.strokeStyle = "#8ff1ff";
        ctx.strokeRect(x, y, width, height);
    }

    ctx.restore();
}

function drawSpeedometer() {
    const centerX = 402;
    const centerY = 445;
    const radius = 34;

    const speedRatio = Math.min(
        Math.abs(speed) /
        MAX_SPEED,
        1
    );

    const angle =
        Math.PI * 0.8 +
        speedRatio * Math.PI * 1.4;

    ctx.save();

    ctx.translate(centerX, centerY);

    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(
        0,
        0,
        radius,
        Math.PI * 0.8,
        Math.PI * 2.2
    );
    ctx.stroke();

    ctx.rotate(angle);

    ctx.strokeStyle = "#ed4436";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(radius - 5, 0);
    ctx.stroke();

    ctx.restore();

    ctx.save();

    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        `${Math.floor(Math.abs(speed) * 3.6)}`,
        centerX,
        centerY + 22
    );

    ctx.restore();
}

function drawHUD() {
    drawRuler();
    drawFuelGauge();
    drawNitroGauge();
    drawSpeedometer();

    if (distanceDisplay) {
        distanceDisplay.textContent =
            `${Math.floor(distance)} m`;
    }

    if (bestDistanceDisplay) {
        bestDistanceDisplay.textContent =
            `${bestDistance} m`;
    }

    if (speedDisplay) {
        speedDisplay.textContent =
            `${Math.floor(Math.abs(speed) * 3.6)} km/h`;
    }

    if (fuelDisplay) {
        fuelDisplay.textContent =
            `${Math.ceil(fuel)}%`;
    }

    if (coinDisplay) {
        coinDisplay.textContent = coins;
    }
}

function drawGame() {
    drawBackground();
    drawRoad();
    drawWorldDetails();

    drawCoins();
    drawFuelPickups();
    drawLogs();
    drawFuelEffects();
    drawFlipEffects();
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
    nitroActive = false;

    const finalDistance = Math.floor(distance);
    const isNewRecord =
        finalDistance > sessionStartingBest;

    const flipPoints = sessionFlipBonus;

    const finalScore =
        finalDistance +
        sessionCoins * 50 +
        flipPoints;

    resultDistance.textContent =
        `${finalDistance} m`;

    resultCoins.textContent = sessionCoins;
    resultScore.textContent = finalScore;
    
        const resultFlipBreakdown =
        document.getElementById("resultFlipBreakdown") ||
        (() => {
            const el = document.createElement("div");
            el.id = "resultFlipBreakdown";
            el.className = "flip-breakdown";
            resultScore.insertAdjacentElement("afterend", el);
            return el;
        })();

    resultFlipBreakdown.textContent =
        `Backflips: ${sessionBackflips} | Frontflips: ${sessionFrontflips} | Flip bonus: ${flipPoints}`;

    resultBest.textContent =
        `${bestDistance} m`;

    resultTotalCoins.textContent = coins;

    resultRecordMessage.textContent = isNewRecord
        ? `NEW PERSONAL BEST! ${reason}`
        : reason;

    startScreen.classList.add("hidden");
    resultsScreen.classList.remove("hidden");
    gameOverlay.classList.remove("hidden");

    drawGame();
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
    updateFlipEffects(deltaTime);
    drawGame();

    if (running) {
        requestAnimationFrame(gameLoop);
    }
}

function startGame() {
    if (running) {
        return;
    }

    applySelectedCar();

    distance = 0;
    furthestDistance = 0;
    speed = 0;
    gameTime = 0;
    airborneAngleDelta = 0;
    lastAirborneAngle = 0;
    sessionFlipBonus = 0;
    sessionBackflips = 0;
    sessionFrontflips = 0;
    flipEffects.length = 0;

    brakeHoldTimer = 0;
    landingGraceTimer = 0;

    sessionCoins = 0;
    sessionStartingBest = bestDistance;

    fuel = MAX_FUEL;
    nitro = MAX_NITRO;

    accelerating = false;
    braking = false;
    nitroActive = false;

    car.x = 190;
    car.angle = 0;
    car.angularVelocity = 0;
    car.airborneRotationAngle = 0;
    car.grounded = true;
    car.verticalVelocity = 0;
    car.verticalOffset = 0;
    car.landingBounce = 0;
    car.landingBounceVelocity = 0;
    car.suspension = 0;

    // Independent front and rear wheel suspension.
    car.frontSuspension = 0;
    car.rearSuspension = 0;
    car.frontSuspensionVelocity = 0;
    car.rearSuspensionVelocity = 0;
    car.previousSlope = terrainSlope(car.x);
    car.y = terrainHeight(car.x);

    collectedCoins.clear();
    collectedFuel.clear();
    fuelEffects.length = 0;

    startScreen.classList.add("hidden");
    resultsScreen.classList.add("hidden");
    gameOverlay.classList.add("hidden");

    running = true;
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

/* Artwork controls */

function getCanvasPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) *
            (WIDTH / rect.width),

        y: (event.clientY - rect.top) *
            (HEIGHT / rect.height)
    };
}

function getArtworkControl(position) {
    const { x, y } = position;

    if (
        x >= 25 && x <= 155 &&
        y >= 375 && y <= 530
    ) {
        return "brake";
    }

    if (
        x >= 825 && x <= 960 &&
        y >= 375 && y <= 530
    ) {
        return "accelerate";
    }

    if (
        x >= 425 && x <= 495 &&
        y >= 465 && y <= 535
    ) {
        return "nitro";
    }

    return null;
}

let activePointerControl = null;

canvas.addEventListener("pointerdown", event => {
    if (!running) {
        return;
    }

    const position = getCanvasPosition(event);
    const control = getArtworkControl(position);

    if (!control) {
        return;
    }

    event.preventDefault();

    activePointerControl = control;
    canvas.setPointerCapture(event.pointerId);

    setControl(control, true);
});

function releaseArtworkControl() {
    if (!activePointerControl) {
        return;
    }

    setControl(activePointerControl, false);
    activePointerControl = null;
}

canvas.addEventListener(
    "pointerup",
    releaseArtworkControl
);

canvas.addEventListener(
    "pointercancel",
    releaseArtworkControl
);

canvas.addEventListener(
    "lostpointercapture",
    releaseArtworkControl
);

/* Remove the old separate HTML driving buttons.
   The illustrated controls on the image are used instead. */

const oldControls = document.querySelector(".drive-controls");

if (oldControls) {
    oldControls.style.display = "none";
}

/* Keyboard controls */

window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    keys[key] = true;

    if (
        ["arrowright", "arrowleft", " ", "shift"].includes(key)
    ) {
        event.preventDefault();
    }

    accelerating =
        Boolean(keys.arrowright || keys.d);

    braking =
        Boolean(keys.arrowleft || keys.a || keys[" "]);

    nitroActive = Boolean(keys.shift);
});

window.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();

    keys[key] = false;

    accelerating =
        Boolean(keys.arrowright || keys.d);

    braking =
        Boolean(keys.arrowleft || keys.a || keys[" "]);

    nitroActive = Boolean(keys.shift);
});

window.addEventListener("blur", () => {
    accelerating = false;
    braking = false;
    nitroActive = false;

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    releaseArtworkControl();
});

/* Start and restart */

if (startButton) {
    startButton.addEventListener("click", startGame);
}

if (playAgainButton) {
    playAgainButton.addEventListener("click", startGame);
}

/* Initial display */

if (coinDisplay) {
    coinDisplay.textContent = coins;
}

drawGame();
