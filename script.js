
/* =====================================
   MIDNIGHT MIND
   Main Game Engine
===================================== */

// GAME DATA

const puzzles = [
    {
        type: "Riddle",
        icon: "🌙",
        question: "I have keys but open no locks. I have space but no room. What am I?",
        description: "Think about something you use almost every day.",
        answers: ["keyboard", "a keyboard"],
        hint: "You use it to type on a computer."
    },

    {
        type: "Number Pattern",
        icon: "🔢",
        question: "What number comes next?",
        description: "2, 6, 12, 20, 30, ___",
        answers: ["42", "forty two", "forty-two"],
        hint: "Look at the difference between each number."
    },

    {
        type: "Word Puzzle",
        icon: "🔤",
        question: "Unscramble this word: R A E T H",
        description: "It is something inside your chest.",
        answers: ["heart"],
        hint: "It beats inside your body."
    },

    {
        type: "Secret Code",
        icon: "🔐",
        question: "Decode this message: 3 - 1 - 20",
        description: "A = 1, B = 2, C = 3. What word is hidden?",
        answers: ["cat"],
        hint: "Convert each number into its alphabet letter."
    },

    {
        type: "Logic",
        icon: "🧠",
        question: "A farmer has 17 sheep. All but 9 run away. How many remain?",
        description: "Read the question carefully.",
        answers: ["9", "nine"],
        hint: "All except 9 means 9 stay."
    },

    {
        type: "Math Mystery",
        icon: "➗",
        question: "I am an odd number. Remove one letter and I become even. What am I?",
        description: "Spell the number in English.",
        answers: ["seven"],
        hint: "Remove the first letter of the word."
    },

    {
        type: "Pattern",
        icon: "🔷",
        question: "Which symbol comes next?",
        description: "▲  ●  ▲  ●  ▲  ___",
        answers: ["circle", "a circle", "dot"],
        hint: "The two shapes alternate."
    },

    {
        type: "Final Riddle",
        icon: "🏆",
        question: "The more you take, the more you leave behind. What are they?",
        description: "Your final challenge. Think carefully.",
        answers: ["footsteps", "steps"],
        hint: "You leave them behind when you walk."
    }
];


// GAME STATE

let currentLevel = 0;
let score = 0;
let lives = 3;
let selectedDifficulty = "easy";
let hintsUsed = [];
let gameStarted = false;
let gameFinished = false;
let answerLocked = false;


// HTML ELEMENTS

const startButton = document.getElementById("startGame");
const gameArea = document.getElementById("gameArea");


// SAVE GAME PROGRESS

function saveProgress() {
    const progress = {
        currentLevel: currentLevel,
        score: score,
        lives: lives,
        hintsUsed: hintsUsed
    };

    localStorage.setItem(
        "midnightMindProgress",
        JSON.stringify(progress)
    );
}


// LOAD SAVED PROGRESS

function loadProgress() {
    const saved = localStorage.getItem("midnightMindProgress");

    if (!saved) {
        return false;
    }

    try {
        const progress = JSON.parse(saved);

        if (
            Number.isInteger(progress.currentLevel) &&
            progress.currentLevel >= 0 &&
            progress.currentLevel < puzzles.length &&
            Number.isFinite(progress.score) &&
            Array.isArray(progress.hintsUsed)
        ) {
            currentLevel = progress.currentLevel;
            score = progress.score;
            lives = Number.isInteger(progress.lives)
                ? Math.max(0, Math.min(3, progress.lives))
                : 3;

            if (lives <= 0) {
                localStorage.removeItem("midnightMindProgress");
                return false;
            }

            hintsUsed = progress.hintsUsed.filter(
                level =>
                    Number.isInteger(level) &&
                    level >= 0 &&
                    level < puzzles.length
            );

            return true;
        }
    } catch (error) {
        console.error("Could not load saved progress:", error);
    }

    localStorage.removeItem("midnightMindProgress");
    return false;
}
// START THE GAME

function startGame() {
    if (gameFinished) {
        resetGame();
        return;
    }

    showDifficultySelection();
}


// SHOW DIFFICULTY SELECTION

function showDifficultySelection() {
    gameStarted = false;

    gameArea.innerHTML = `
        <div class="difficulty-screen">

            <div class="mystery-icon">🌙</div>

            <h3>CHOOSE YOUR DIFFICULTY</h3>

            <p>How far are you willing to challenge your mind?</p>

            <div class="difficulty-options">

                <button type="button" class="difficulty-option" data-difficulty="easy">
                    <strong>EASY</strong>
                    <span>Find your rhythm.</span>
                </button>

                <button type="button" class="difficulty-option" data-difficulty="medium">
                    <strong>MEDIUM</strong>
                    <span>Think a little deeper.</span>
                </button>

                <button type="button" class="difficulty-option" data-difficulty="hard">
                    <strong>HARD</strong>
                    <span>Push your limits.</span>
                </button>

                <button type="button" class="difficulty-option" data-difficulty="expert">
                    <strong>EXPERT</strong>
                    <span>Only the sharpest minds.</span>
                </button>

            </div>

        </div>
    `;

    gameArea.querySelectorAll(".difficulty-option").forEach(button => {
        button.addEventListener("click", () => {
            selectedDifficulty = button.dataset.difficulty;
            currentLevel = 0;
            score = 0;
            lives = 3;
            hintsUsed = [];

            gameStarted = true;

            displayPuzzle();
            saveProgress();
        });
    });
}
// DISPLAY A PUZZLE

function displayPuzzle() {
    answerLocked = false;
   
    const puzzle = puzzles[currentLevel];

    gameArea.innerHTML = `

        <div class="puzzle-interface">

            <div class="puzzle-header">

                <span class="puzzle-category">
                    ${puzzle.type}
                </span>

                <span class="level-counter">
                    LEVEL ${currentLevel + 1} / ${puzzles.length}
                </span>

            </div>

            <div class="puzzle-progress">
                <div style="width: ${(currentLevel / puzzles.length) * 100}%"></div>
            </div>

            <div class="puzzle-symbol">
                ${puzzle.icon}
            </div>

            <h3>${puzzle.question}</h3>

            <p class="puzzle-description">
                ${puzzle.description}
            </p>

            <form id="answerForm">

                <input
                    type="text"
                    id="answerInput"
                    placeholder="Enter your answer..."
                    autocomplete="off"
                    required
                >

                <button type="submit" class="submit-answer">
                    CHECK ANSWER →
                </button>

            </form>

            <p id="feedback" class="game-feedback" aria-live="polite"></p>

            <button
                type="button"
                id="hintButton"
                class="hint-button"
                ${hintsUsed.includes(currentLevel) ? "disabled" : ""}
            >
                ${hintsUsed.includes(currentLevel)
                    ? "HINT ALREADY USED"
                    : "✧ REVEAL A HINT"}
            </button>

            <div class="game-information">

                <span>SCORE: ${score}</span>

                <span>LIVES: ${"♥".repeat(lives)}${"♡".repeat(3 - lives)}</span>

                <span>${puzzles.length - currentLevel} CHALLENGES LEFT</span>

            </div>

        </div>

    `;

    document.getElementById("answerForm")
        .addEventListener("submit", checkAnswer);

    document.getElementById("hintButton")
        .addEventListener("click", revealHint);

}

// CHECK THE PLAYER'S ANSWER

function checkAnswer(event) {
    event.preventDefault();

    if (!gameStarted || gameFinished || answerLocked) {
        return;
    }

    const input = document.getElementById("answerInput");

    const playerAnswer = input.value
        .toLowerCase()
        .trim()
        .replace(/[.,!?]/g, "")
        .replace(/\s+/g, " ");

    const puzzle = puzzles[currentLevel];

    const isCorrect = puzzle.answers.some(
        answer => answer.toLowerCase() === playerAnswer
    );

    const feedback = document.getElementById("feedback");

    if (isCorrect) {
        answerLocked = true;

        const points = hintsUsed.includes(currentLevel)
            ? 50
            : 100;

        score += points;

        feedback.textContent =
            `CORRECT! You earned ${points} points!`;

        feedback.className = "game-feedback correct";

        input.disabled = true;

        document.querySelector(".submit-answer").disabled = true;

        saveProgress();

        setTimeout(() => {
            nextLevel();
        }, 1200);

    } else {
        lives--;

        feedback.textContent = lives > 0
            ? `INCORRECT! You lost a life. ${lives} remaining.`
            : "GAME OVER! You have no lives left.";

        feedback.className = "game-feedback incorrect";

        saveProgress();

        if (lives <= 0) {
            setTimeout(() => {
                endGame();
            }, 1200);
        } else {
            const livesDisplay = document.querySelector(
                ".game-information span:nth-child(2)"
            );

            livesDisplay.textContent =
                `LIVES: ${"♥".repeat(lives)}${"♡".repeat(3 - lives)}`;

            input.value = "";
            input.focus();
        }
    }
}
// REVEAL A HINT

function revealHint() {

    if (!gameStarted || gameFinished) {
        return;
    }

    const puzzle = puzzles[currentLevel];

    if (hintsUsed.includes(currentLevel)) {
        return;
    }

    hintsUsed.push(currentLevel);

    const feedback = document.getElementById("feedback");

    feedback.textContent = "HINT: " + puzzle.hint;

    feedback.className = "game-feedback";

    const hintButton = document.getElementById("hintButton");

    hintButton.textContent = "HINT ALREADY USED";

    hintButton.disabled = true;

    saveProgress();

}


// MOVE TO THE NEXT LEVEL

function nextLevel() {

    currentLevel++;

    if (currentLevel >= puzzles.length) {

        finishGame();

        return;
    }

    saveProgress();

    displayPuzzle();

}

// FINISH THE GAME

function finishGame() {

    gameFinished = true;

    gameStarted = false;

    recordCompletedRun();

    localStorage.removeItem("midnightMindProgress");

    gameArea.innerHTML = `

        <div class="completion-screen">

            <div class="completion-icon">🏆</div>

            <h3>YOU CONQUERED THE UNKNOWN!</h3>

            <p>
                Congratulations! You solved all
                ${puzzles.length} challenges.
            </p>

            <div class="final-score">
                FINAL SCORE: ${score}
            </div>

            <button
                type="button"
                class="submit-answer"
                id="playAgain"
            >
                PLAY AGAIN →
            </button>

        </div>

    `;

    document.getElementById("playAgain")
        .addEventListener("click", resetGame);

}
// END GAME WHEN ALL LIVES ARE LOST

function endGame() {
    gameFinished = true;
    gameStarted = false;

    localStorage.removeItem("midnightMindProgress");

    gameArea.innerHTML = `
        <div class="completion-screen">

            <div class="completion-icon">💔</div>

            <h3>YOUR JOURNEY ENDS HERE.</h3>

            <p>
                You ran out of lives.
                Every mystery deserves another attempt.
            </p>

            <div class="final-score">
                FINAL SCORE: ${score}
            </div>

            <button
                type="button"
                class="submit-answer"
                id="playAgain"
            >
                TRY AGAIN →
            </button>

        </div>
    `;

    document.getElementById("playAgain")
        .addEventListener("click", resetGame);
}

// RESTART THE GAME

function resetGame() {

    currentLevel = 0;
    score = 0;
    lives = 3;
    answerLocked = false;

    hintsUsed = [];

    gameStarted = false;

    gameFinished = false;

    localStorage.removeItem("midnightMindProgress");

       startGame();
}


// CONNECT THE START BUTTON

startButton.addEventListener("click", startGame);
// MOBILE NAVIGATION

const menuButton = document.getElementById("menuButton");
const mainNavigation = document.getElementById("mainNavigation");

if (menuButton && mainNavigation) {
    menuButton.addEventListener("click", () => {
        const isOpen = mainNavigation.classList.toggle("is-open");

        menuButton.setAttribute("aria-expanded", String(isOpen));

        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close menu" : "Open menu"
        );

        menuButton.textContent = isOpen ? "✕" : "☰";
    });

    mainNavigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            mainNavigation.classList.remove("is-open");

            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open menu");

            menuButton.textContent = "☰";
        });
    });
}

// LEADERBOARD DATA
const leaderboardContent = document.getElementById("leaderboardContent");
const globalTab = document.getElementById("globalTab");
const personalTab = document.getElementById("personalTab");

function getPlayerName() {
    return localStorage.getItem("midnightMindPlayerName") || "Player";
}

function recordCompletedRun() {
    const records = JSON.parse(localStorage.getItem("midnightMindPersonalScores") || "[]");
    records.push({
        name: getPlayerName(),
        score: score,
        date: new Date().toISOString()
    });
    records.sort((a, b) => b.score - a.score);
    localStorage.setItem("midnightMindPersonalScores", JSON.stringify(records.slice(0, 10)));
    renderLeaderboard("personal");
}

function renderLeaderboard(view = "global") {
    if (!leaderboardContent) return;

    globalTab.classList.toggle("active", view === "global");
    personalTab.classList.toggle("active", view === "personal");
    globalTab.setAttribute("aria-selected", String(view === "global"));
    personalTab.setAttribute("aria-selected", String(view === "personal"));

    if (view === "global") {
        leaderboardContent.innerHTML = `
            <p class="leaderboard-note">
                The global leaderboard is ready for its online connection.
                A shared database and player identity system are needed before
                scores from different devices and players can appear here.
            </p>
        `;
        return;
    }

    const records = JSON.parse(localStorage.getItem("midnightMindPersonalScores") || "[]");
    const rows = records.length
        ? records.map((entry, index) => `
            <li>
                <span><span class="leaderboard-rank">#${index + 1}</span>${escapeLeaderboardText(entry.name)}</span>
                <span class="leaderboard-score">${entry.score} PTS</span>
            </li>
        `).join("")
        : '<li class="leaderboard-note">Complete the game to save your first score here.</li>';

    leaderboardContent.innerHTML = `
        <form class="player-name-form" id="playerNameForm">
            <input id="playerNameInput" maxlength="20" placeholder="Your player name" value="${escapeLeaderboardText(getPlayerName() === "Player" ? "" : getPlayerName())}">
            <button type="submit">SAVE NAME</button>
        </form>
        <ol class="leaderboard-list">${rows}</ol>
    `;

    document.getElementById("playerNameForm").addEventListener("submit", event => {
        event.preventDefault();
        const name = document.getElementById("playerNameInput").value.trim();
        if (!name) return;
        localStorage.setItem("midnightMindPlayerName", name);
        renderLeaderboard("personal");
    });
}

function escapeLeaderboardText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

if (globalTab && personalTab) {
    globalTab.addEventListener("click", () => renderLeaderboard("global"));
    personalTab.addEventListener("click", () => renderLeaderboard("personal"));
    renderLeaderboard("global");
}

// INITIALIZE THE GAME

const hasSavedProgress = loadProgress();

if (hasSavedProgress) {
    gameArea.innerHTML = `
        <div class="resume-screen">
            <div class="mystery-icon">🌙</div>

            <h3>YOUR JOURNEY AWAITS</h3>

            <p>
                You have unfinished challenges.
                Continue where you left off?
            </p>

            <div class="resume-details">
                <span>LEVEL ${currentLevel + 1}</span>
                <span>SCORE: ${score}</span>
            </div>

            <button
                type="button"
                class="submit-answer"
                id="resumeGame"
            >
                CONTINUE GAME →
            </button>

            <button
                type="button"
                class="hint-button"
                id="newGame"
            >
                START A NEW GAME
            </button>
        </div>
    `;

    document.getElementById("resumeGame")
        .addEventListener("click", startGame);

    document.getElementById("newGame")
        .addEventListener("click", resetGame);
}
