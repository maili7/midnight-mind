// cars.js — Shared vehicle catalogue, upgrades & active-car helpers for Midnight Mind

const DEFAULT_CAR_ID = "redCar";
const DEFAULT_WHEEL_IMAGE = "images/wheel_default.png";

const CARS_CATALOG = [
    {
        id: "redCar",
        name: "Red Classic",
        category: "Starter",
        price: 0,
        ready: true,
        image: "images/red-car.png",

        parts: {
            chassis: "images/redCar_chassis.png",
            rearWheel: "images/redCar_wheel_rear.png",
            frontWheel: "images/redCar_wheel_front.png"
        },

        bodyWidth: 130,
        bodyWidth: 130,
        bodyHeight: 90,
        wheelBase: 62,
        wheelY: 28,
        wheelRadius: 19,
        mass: 650,
        momentOfInertia: 1500,
        engineForce: 14500,
        brakeForce: 11500,
        maxSpeed: 41.67,
        maxReverseSpeed: 12,
        rollingResistance: 160,
        airDrag: 0.42,
        suspensionStiffness: 2600,
        suspensionDamping: 920,
        airTorque: 1800,
        maxAirRotationSpeed: 7,
        nitroMultiplier: 1.6
    },
    {
        id: "blueRallySUV",
        name: "Blue Rally SUV",
        category: "Rally",
        price: 500,
        ready: true,
        image: "images/blue-rally-suv.png",
        bodyWidth: 140,
        bodyHeight: 95,
        wheelBase: 68,
        wheelY: 30,
        wheelRadius: 21,
        mass: 1050,
        momentOfInertia: 2400,
        engineForce: 18000,
        brakeForce: 13500,
        maxSpeed: 40,
        maxReverseSpeed: 12,
        rollingResistance: 190,
        airDrag: 0.5,
        suspensionStiffness: 4200,
        suspensionDamping: 1300,
        airTorque: 1500,
        maxAirRotationSpeed: 5.5,
        nitroMultiplier: 1.55
    },
    {
        id: "duneBuggy",
        name: "Dune Buggy",
        category: "Off-Road",
        price: 700,
        ready: true,
        image: "images/dunebuggy.png",
        bodyWidth: 132,
        bodyHeight: 88,
        wheelBase: 76,
        wheelY: 32,
        wheelRadius: 20,
        mass: 480,
        momentOfInertia: 1050,
        engineForce: 13500,
        brakeForce: 9000,
        maxSpeed: 44,
        maxReverseSpeed: 13,
        rollingResistance: 120,
        airDrag: 0.35,
        suspensionStiffness: 3400,
        suspensionDamping: 850,
        airTorque: 2400,
        maxAirRotationSpeed: 8,
        nitroMultiplier: 1.7
    },
    {
        id: "f1",
        name: "Formula Racer",
        category: "Racing",
        price: 2500,
        ready: true,
        image: "images/f1.png",
        bodyWidth: 145,
        bodyHeight: 78,
        wheelBase: 94,
        wheelY: 27,
        wheelRadius: 17,        
        mass: 620,
        momentOfInertia: 1250,
        engineForce: 19500,
        brakeForce: 16500,
        maxSpeed: 55,
        maxReverseSpeed: 10,
        rollingResistance: 100,
        airDrag: 0.3,
        suspensionStiffness: 5200,
        suspensionDamping: 1500,
        airTorque: 1100,
        maxAirRotationSpeed: 5,
        nitroMultiplier: 1.8
    },
    {
        id: "ferrari",
        name: "Red Ferrari",
        category: "Supercar",
        price: 2200,
        ready: true,
        image: "images/ferrari.png",
        bodyWidth: 140,
        bodyHeight: 82,
        wheelBase: 78,
        wheelY: 28,
        wheelRadius: 18,
        mass: 780,
        momentOfInertia: 1600,
        engineForce: 19000,
        brakeForce: 15000,
        maxSpeed: 52,
        maxReverseSpeed: 12,
        rollingResistance: 125,
        airDrag: 0.32,
        suspensionStiffness: 4800,
        suspensionDamping: 1400,
        airTorque: 1400,
        maxAirRotationSpeed: 5.8,
        nitroMultiplier: 1.8
    },
    {
        id: "hypercar",
        name: "Purple Hypercar",
        category: "Supercar",
        price: 3000,
        ready: true,
        image: "images/hypercar.png",
        bodyWidth: 148,
        bodyHeight: 80,
        wheelBase: 84,
        wheelY: 28,
        wheelRadius: 18,
        mass: 850,
        momentOfInertia: 1750,
        engineForce: 20500,
        brakeForce: 17000,
        maxSpeed: 58,
        maxReverseSpeed: 12,
        rollingResistance: 115,
        airDrag: 0.28,
        suspensionStiffness: 5500,
        suspensionDamping: 1600,
        airTorque: 1200,
        maxAirRotationSpeed: 5.5,
        nitroMultiplier: 1.9
    },
    {
        id: "iceCreamTruck",
        name: "Ice Cream Truck",
        category: "Utility",
        price: 900,
        ready: true,
        image: "images/icecreamtruck.png",
        bodyWidth: 150,
        bodyHeight: 105,
        wheelBase: 80,
        wheelY: 37,
        wheelRadius: 21,
        mass: 1500,
        momentOfInertia: 3400,
        engineForce: 15500,
        brakeForce: 12000,
        maxSpeed: 32,
        maxReverseSpeed: 9,
        rollingResistance: 230,
        airDrag: 0.65,
        suspensionStiffness: 3000,
        suspensionDamping: 1500,
        airTorque: 900,
        maxAirRotationSpeed: 3.8,
        nitroMultiplier: 1.4
    },
    {
        id: "jeep4x4",
        name: "Military Jeep 4x4",
        category: "Off-Road",
        price: 1200,
        ready: true,
        image: "images/jeep4x4.png",
        bodyWidth: 140,
        bodyHeight: 100,
        wheelBase: 74,
        wheelY: 34,
        wheelRadius: 22,
        mass: 1250,
        momentOfInertia: 2900,
        engineForce: 17500,
        brakeForce: 14000,
        maxSpeed: 38,
        maxReverseSpeed: 12,
        rollingResistance: 200,
        airDrag: 0.52,
        suspensionStiffness: 4600,
        suspensionDamping: 1450,
        airTorque: 1300,
        maxAirRotationSpeed: 5,
        nitroMultiplier: 1.5
    },
    {
        id: "lunarRover",
        name: "Lunar Rover",
        category: "Experimental",
        price: 1800,
        ready: true,
        image: "images/lunarrover.png",
        bodyWidth: 145,
        bodyHeight: 100,
        wheelBase: 86,
        wheelY: 38,
        wheelRadius: 23,
        mass: 900,
        momentOfInertia: 2000,
        engineForce: 12500,
        brakeForce: 10000,
        maxSpeed: 36,
        maxReverseSpeed: 10,
        rollingResistance: 140,
        airDrag: 0.38,
        suspensionStiffness: 5000,
        suspensionDamping: 1100,
        airTorque: 2200,
        maxAirRotationSpeed: 7,
        nitroMultiplier: 1.65
    },
    {
        id: "mudTruck",
        name: "Mud Truck",
        category: "Off-Road",
        price: 1600,
        ready: true,
        image: "images/mudtruck.png",
        bodyWidth: 150,
        bodyHeight: 105,
        wheelBase: 80,
        wheelY: 38,
        wheelRadius: 24,
        mass: 1450,
        momentOfInertia: 3200,
        engineForce: 20000,
        brakeForce: 14500,
        maxSpeed: 39,
        maxReverseSpeed: 12,
        rollingResistance: 180,
        airDrag: 0.55,
        suspensionStiffness: 5800,
        suspensionDamping: 1700,
        airTorque: 1200,
        maxAirRotationSpeed: 4.8,
        nitroMultiplier: 1.55
    },
    {
        id: "muscleCar",
        name: "Orange Muscle Car",
        category: "Muscle",
        price: 1700,
        ready: true,
        image: "images/musclecar.png",
        bodyWidth: 142,
        bodyHeight: 85,
        wheelBase: 78,
        wheelY: 30,
        wheelRadius: 20,
        mass: 1100,
        momentOfInertia: 2500,
        engineForce: 21000,
        brakeForce: 13000,
        maxSpeed: 46,
        maxReverseSpeed: 13,
        rollingResistance: 170,
        airDrag: 0.46,
        suspensionStiffness: 3200,
        suspensionDamping: 1000,
        airTorque: 1900,
        maxAirRotationSpeed: 6.5,
        nitroMultiplier: 1.7
    },
    {
        id: "passat",
        name: "Volkswagen Passat",
        category: "Street",
        price: 1000,
        ready: true,
        image: "images/passart.png",
        bodyWidth: 138,
        bodyHeight: 82,
        wheelBase: 76,
        wheelY: 29,
        wheelRadius: 18,
        mass: 950,
        momentOfInertia: 2100,
        engineForce: 15000,
        brakeForce: 12500,
        maxSpeed: 39,
        maxReverseSpeed: 11,
        rollingResistance: 155,
        airDrag: 0.4,
        suspensionStiffness: 3000,
        suspensionDamping: 1000,
        airTorque: 1600,
        maxAirRotationSpeed: 6,
        nitroMultiplier: 1.55
    },
    {
        id: "policeInterceptor",
        name: "Police Interceptor",
        category: "Emergency",
        price: 1400,
        ready: true,
        image: "images/police-interceptor.png",
        bodyWidth: 142,
        bodyHeight: 85,
        wheelBase: 80,
        wheelY: 30,
        wheelRadius: 19,
        mass: 1050,
        momentOfInertia: 2300,
        engineForce: 18500,
        brakeForce: 16500,
        maxSpeed: 47,
        maxReverseSpeed: 12,
        rollingResistance: 165,
        airDrag: 0.43,
        suspensionStiffness: 3900,
        suspensionDamping: 1250,
        airTorque: 1500,
        maxAirRotationSpeed: 5.5,
        nitroMultiplier: 1.65
    },
    {
        id: "rocketCar",
        name: "Rocket Car",
        category: "Experimental",
        price: 3500,
        ready: true,
        image: "images/rocketcar.png",
        bodyWidth: 150,
        bodyHeight: 82,
        wheelBase: 90,
        wheelY: 29,
        wheelRadius: 18,
        mass: 700,
        momentOfInertia: 1450,
        engineForce: 23000,
        brakeForce: 13000,
        maxSpeed: 62,
        maxReverseSpeed: 12,
        rollingResistance: 100,
        airDrag: 0.25,
        suspensionStiffness: 4000,
        suspensionDamping: 1000,
        airTorque: 2500,
        maxAirRotationSpeed: 8,
        nitroMultiplier: 2.1
    },
    {
        id: "steampunkRover",
        name: "Steampunk Rover",
        category: "Experimental",
        price: 2000,
        ready: true,
        image: "images/steampunkrover.png",
        bodyWidth: 145,
        bodyHeight: 100,
        wheelBase: 82,
        wheelY: 36,
        wheelRadius: 22,
        mass: 1200,
        momentOfInertia: 2700,
        engineForce: 16500,
        brakeForce: 12500,
        maxSpeed: 37,
        maxReverseSpeed: 11,
        rollingResistance: 210,
        airDrag: 0.55,
        suspensionStiffness: 3900,
        suspensionDamping: 1350,
        airTorque: 1700,
        maxAirRotationSpeed: 5.5,
        nitroMultiplier: 1.55
    },
    {
        id: "tanker",
        name: "Military Tank",
        category: "Heavy",
        price: 4000,
        ready: true,
        image: "images/tanker.png",
        bodyWidth: 155,
        bodyHeight: 105,
        wheelBase: 100,
        wheelY: 38,
        wheelRadius: 24,
        mass: 2600,
        momentOfInertia: 6000,
        engineForce: 22000,
        brakeForce: 19000,
        maxSpeed: 27,
        maxReverseSpeed: 8,
        rollingResistance: 320,
        airDrag: 0.8,
        suspensionStiffness: 7500,
        suspensionDamping: 2400,
        airTorque: 650,
        maxAirRotationSpeed: 2.8,
        nitroMultiplier: 1.3
    },
    {
        id: "taxicab",
        name: "Yellow Taxi",
        category: "Street",
        price: 800,
        ready: true,
        image: "images/taxicab.png",
        bodyWidth: 138,
        bodyHeight: 86,
        wheelBase: 74,
        wheelY: 31,
        wheelRadius: 19,
        mass: 1000,
        momentOfInertia: 2200,
        engineForce: 14000,
        brakeForce: 12000,
        maxSpeed: 36,
        maxReverseSpeed: 11,
        rollingResistance: 170,
        airDrag: 0.45,
        suspensionStiffness: 2900,
        suspensionDamping: 1050,
        airTorque: 1500,
        maxAirRotationSpeed: 5.5,
        nitroMultiplier: 1.5
    }
];

const UPGRADE_KEYS = [
    "engine",
    "brakes",
    "suspension",
    "tires",
    "nitro",
    "handling"
];

function getOwnedCars() {
    try {
        const saved = JSON.parse(localStorage.getItem("midnightOwnedCars"));
        if (Array.isArray(saved) && saved.length > 0) {
            return saved.includes(DEFAULT_CAR_ID)
                ? saved
                : [DEFAULT_CAR_ID, ...saved];
        }
    } catch (_) {
        // Fallback to starter vehicle if storage is corrupted.
    }
    return [DEFAULT_CAR_ID];
}

function saveOwnedCars(ownedIds) {
    const unique = Array.from(new Set([DEFAULT_CAR_ID, ...ownedIds]));
    localStorage.setItem("midnightOwnedCars", JSON.stringify(unique));
    return unique;
}

function getCarById(carId) {
    return CARS_CATALOG.find(car => car.id === carId) || CARS_CATALOG[0];
}

function getSelectedCar() {
    const savedId = localStorage.getItem("midnightSelectedCar") || DEFAULT_CAR_ID;
    const owned = getOwnedCars();
    const car = getCarById(savedId);

    if (!owned.includes(car.id) || !car.ready) {
        return getCarById(DEFAULT_CAR_ID);
    }
    return car;
}

function setSelectedCar(carId) {
    const car = getCarById(carId);
    const owned = getOwnedCars();

    if (owned.includes(car.id) && car.ready) {
        localStorage.setItem("midnightSelectedCar", car.id);
        return true;
    }
    return false;
}

function getCarUpgrades(carId) {
    const defaults = {
        engine: 0,
        brakes: 0,
        suspension: 0,
        tires: 0,
        nitro: 0,
        handling: 0
    };

    try {
        const saved = JSON.parse(localStorage.getItem(`midnightUpgrades_${carId}`));
        if (saved && typeof saved === "object") {
            const normalized = { ...defaults };
            for (const key of UPGRADE_KEYS) {
                const value = Number(saved[key]);
                normalized[key] = Number.isFinite(value)
                    ? Math.max(0, Math.min(MAX_UPGRADE_LEVEL, Math.floor(value)))
                    : 0;
            }
            return normalized;
        }
    } catch (_) {
        // Fallback to defaults if storage is corrupted.
    }

    return defaults;
}

function saveCarUpgrades(carId, upgrades) {
    localStorage.setItem(
        `midnightUpgrades_${carId}`,
        JSON.stringify(upgrades)
    );
}

// Computes the final physics values consumed by driving.js.
// At level 0 across all upgrades, every value matches Green Hills 1:1.
function getTunedCarStats(carId) {
    const base = getCarById(carId);
    const u = getCarUpgrades(base.id);

    return {
        ...base,
        upgrades: u,
        engineForce: base.engineForce * (1 + u.engine * 0.08),
        maxSpeed: base.maxSpeed * (1 + u.engine * 0.05),
        brakeForce: base.brakeForce * (1 + u.brakes * 0.09),
        suspensionStiffness: base.suspensionStiffness * (1 + u.suspension * 0.06),
        suspensionDamping: base.suspensionDamping * (1 + u.suspension * 0.06),
        rollingResistance: Math.max(60, base.rollingResistance - u.tires * 16),
        nitroMultiplier: base.nitroMultiplier + u.nitro * 0.08,
        airTorque: base.airTorque * (1 + u.handling * 0.07),
        maxAirRotationSpeed: base.maxAirRotationSpeed * (1 + u.handling * 0.04)
    };
}

function getCarParts(car) {
    const parts = car.parts || {};

    return {
        chassis: parts.chassis || car.image,
        rearWheel: parts.rearWheel || DEFAULT_WHEEL_IMAGE,
        frontWheel: parts.frontWheel || DEFAULT_WHEEL_IMAGE
    };
}
