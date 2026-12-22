// cars.js — Shared vehicle catalogue, upgrades & active-car helpers for Midnight Mind

const DEFAULT_CAR_ID = "redCar";
const MAX_UPGRADE_LEVEL = 5;

const CARS_CATALOG = [
    {
        id: "redCar",
        name: "Red Classic",
        category: "Starter",
        price: 0,
        ready: true,
        image: "images/red-car.png",
        wheelImage: null,
        wheelRadius: 19,
        wheelHubX: 31,
        wheelBaseY: 28,
        // Exact baseline physics from Green Hills driving.js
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
    }

    // Add each new vehicle here once its individual sprite exists in images/cars/
    // and set ready: true when the artwork is ready to drive.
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
