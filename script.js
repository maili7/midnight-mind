
/* =====================================
   MIDNIGHT MIND
   Main Game Engine
===================================== */

// GAME DATA

let puzzles = [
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

const easyPuzzles = puzzles;
const mediumPuzzles = [
    {
        type: "Riddle",
        icon: "🔊",
        question: "I speak without a mouth and hear without ears. What am I?",
        description: "I often repeat what you say.",
        answers: ["echo", "an echo"],
        hint: "You might hear me in a large empty space."
    },
    {
        type: "Number Pattern",
        icon: "🔢",
        question: "What number comes next?",
        description: "1, 1, 2, 3, 5, 8, ___",
        answers: ["13", "thirteen"],
        hint: "Add the previous two numbers."
    },
    {
        type: "Word Puzzle",
        icon: "🔤",
        question: "Unscramble this word: N E L I S T",
        description: "It means paying attention to sounds.",
        answers: ["listen"],
        hint: "You do this with your ears."
    },
    {
        type: "Secret Code",
        icon: "🔐",
        question: "Decode this message: 8 - 5 - 12 - 12 - 15",
        description: "A = 1, B = 2, C = 3. What word is hidden?",
        answers: ["hello"],
        hint: "Convert each number into its alphabet letter."
    },
    {
        type: "Logic",
        icon: "🧠",
        question: "Two fathers and two sons go fishing. Each catches one fish, but only three fish are caught. How?",
        description: "Think about how the people are related.",
        answers: ["grandfather father and son", "grandfather, father and son", "three people"],
        hint: "One person is both a father and a son."
    },
    {
        type: "Math Mystery",
        icon: "➗",
        question: "What is 15% of 200?",
        description: "Calculate carefully.",
        answers: ["30", "thirty"],
        hint: "Find 10% first, then add 5%."
    },
    {
        type: "Number Pattern",
        icon: "🔷",
        question: "What number comes next?",
        description: "1, 4, 9, 16, 25, ___",
        answers: ["36", "thirty six", "thirty-six"],
        hint: "These numbers are squares of whole numbers."
    },
    {
        type: "Final Riddle",
        icon: "🏆",
        question: "What gets wetter the more it dries?",
        description: "Think of something used after a shower.",
        answers: ["towel", "a towel"],
        hint: "You use it to dry yourself."
    }
];
const hardPuzzles = [
    {
        type: "Logic",
        icon: "🧠",
        question: "A clock takes 5 seconds to strike 6. How long does it take to strike 12?",
        description: "Count the gaps between the strikes, not the strikes themselves.",
        answers: ["11 seconds", "11"],
        hint: "Six strikes have five gaps. Twelve strikes have eleven gaps."
    },
    {
        type: "Number Pattern",
        icon: "🔢",
        question: "What number comes next?",
        description: "2, 3, 5, 9, 17, 33, ___",
        answers: ["65"],
        hint: "Each number is multiplied by 2, then 1 is subtracted."
    },
    {
        type: "Riddle",
        icon: "🌙",
        question: "I can travel around the world while staying in one corner. What am I?",
        description: "Think of something found on an envelope.",
        answers: ["stamp", "a stamp"],
        hint: "It helps a letter reach another country."
    },
    {
        type: "Math Mystery",
        icon: "➗",
        question: "A number multiplied by 3, then increased by 7, equals 31. What is the number?",
        description: "Work backwards.",
        answers: ["8", "eight"],
        hint: "Subtract 7 from 31, then divide by 3."
    },
    {
        type: "Word Puzzle",
        icon: "🔤",
        question: "What five-letter word becomes shorter when you add two letters to it?",
        description: "The answer is a word itself.",
        answers: ["short"],
        hint: "Adding E and R changes it into a word meaning less long."
    },
    {
        type: "Logic",
        icon: "🔐",
        question: "You have 3 switches outside a closed room. Only one controls a bulb inside. You may enter the room only once. How can you identify the correct switch?",
        description: "Think beyond simply looking at the bulb.",
        answers: ["use heat", "heat", "turn one on and off then another on"],
        hint: "A bulb can give you information even after it is switched off."
    },
    {
        type: "Number Pattern",
        icon: "🔷",
        question: "What number is missing?",
        description: "3, 6, 18, 72, ___",
        answers: ["360"],
        hint: "The multipliers increase by one each time."
    },
    {
        type: "Final Riddle",
        icon: "🏆",
        question: "The person who makes it sells it. The person who buys it never uses it. The person who uses it never knows. What is it?",
        description: "Think about something associated with a funeral.",
        answers: ["coffin", "a coffin"],
        hint: "It is made for someone who has died."
    }
];
const expertPuzzles = [
    {
        type: "Logic",
        icon: "🧠",
        question: "You have 9 identical-looking balls. One is heavier. Using a balance scale only twice, how do you find it?",
        description: "Think about dividing the balls into groups.",
        answers: ["weigh three against three then weigh one against one", "divide into three groups of three"],
        hint: "Divide the balls into three equal groups."
    },
    {
        type: "Number Pattern",
        icon: "🔢",
        question: "What number comes next?",
        description: "1, 2, 6, 24, 120, ___",
        answers: ["720"],
        hint: "Each number is multiplied by the next whole number."
    },
    {
        type: "Riddle",
        icon: "🌙",
        question: "I am always in front of you, but you can never see me. What am I?",
        description: "Think about time.",
        answers: ["the future", "future"],
        hint: "It has not happened yet."
    },
    {
        type: "Math Mystery",
        icon: "➗",
        question: "A bat and a ball cost 110 shillings together. The bat costs 100 shillings more than the ball. How much does the ball cost?",
        description: "Be careful. The obvious answer may be wrong.",
        answers: ["5 shillings", "5", "five"],
        hint: "If the ball costs 5, the bat costs 105."
    },
    {
        type: "Word Puzzle",
        icon: "🔤",
        question: "What English word has three consecutive double letters?",
        description: "Think of a word describing someone who works with books.",
        answers: ["bookkeeper", "bookkeeper"],
        hint: "A person who records financial transactions."
    },
    {
        type: "Logic",
        icon: "🔐",
        question: "Three boxes are labelled APPLES, ORANGES and MIXED. All three labels are wrong. You may pick one fruit from one box. How can you label all boxes correctly?",
        description: "Choose carefully which box to sample.",
        answers: ["pick from mixed", "take from mixed", "choose the mixed box"],
        hint: "Start with the box labelled MIXED."
    },
    {
        type: "Number Pattern",
        icon: "🔷",
        question: "What number comes next?",
        description: "2, 12, 36, 80, 150, ___",
        answers: ["252"],
        hint: "Each term is n² multiplied by (n + 1), starting with n = 1."
    },
    {
        type: "Final Riddle",
        icon: "🏆",
        question: "A prisoner is told: If you tell a lie, you will be hanged. If you tell the truth, you will be shot. What can he say to make the sentence impossible to carry out?",
        description: "Think of a statement that creates a contradiction.",
        answers: ["you will hang me", "you will hang me"],
        hint: "His statement should make either punishment contradict the rule."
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


const SAVE_KEY = "midnightMindProgress";

function saveProgress() {
    const progress = {
        currentLevel,
        score,
        lives,
        selectedDifficulty,
        hintsUsed,
        gameStarted,
        gameFinished
    };

    localStorage.setItem(
        SAVE_KEY,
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

            selectedDifficulty = [
                "easy",
                "medium",
                "hard",
                "expert"
            ].includes(progress.selectedDifficulty)
                ? progress.selectedDifficulty
                : "easy";
            switch (selectedDifficulty) {
                case "easy":
                    puzzles = easyPuzzles;
                    break;

                case "medium":
                    puzzles = mediumPuzzles;
                    break;

                case "hard":
                    puzzles = hardPuzzles;
                    break;

                case "expert":
                    puzzles = expertPuzzles;
                    break;
            }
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

            gameStarted = progress.gameStarted === true;
            gameFinished = progress.gameFinished === true;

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

            switch (selectedDifficulty) {
                case "easy":
                    puzzles = easyPuzzles;
                    break;

                case "medium":
                    puzzles = mediumPuzzles;
                    break;

                case "hard":
                    puzzles = hardPuzzles;
                    break;

                case "expert":
                    puzzles = expertPuzzles;
                    break;

                default:
                    puzzles = easyPuzzles;
                    selectedDifficulty = "easy";
            }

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
                    ${puzzle.type} · ${selectedDifficulty.toUpperCase()}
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

    localStorage.removeItem(SAVE_KEY);

    startGame();
}

// CONNECT THE START BUTTON

const startButton = document.getElementById("startGame");

if (startButton) {
    startButton.addEventListener("click", startGame);
}


// MOBILE NAVIGATION

const menuButton = document.getElementById("menuButton");
const mainNavigation = document.getElementById("mainNavigation");
const pageViews = document.querySelectorAll(".page-view");

function showPage(pageId) {
    pageViews.forEach(page => {
        page.classList.toggle("active", page.id === pageId);
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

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
        link.addEventListener("click", event => {
            event.preventDefault();

            const pageId = link.getAttribute("href").slice(1);

            if (document.getElementById(pageId)?.classList.contains("page-view")) {
                showPage(pageId);
            }

            mainNavigation.classList.remove("is-open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open menu");
            menuButton.textContent = "☰";
        });
    });
}

// PLAY BUTTON OPENS THE CHALLENGES PAGE

if (startButton) {
    startButton.addEventListener("click", () => {
        showPage("levels");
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
        .addEventListener("click", () => {

            gameStarted = true;
            gameFinished = false;

            saveProgress();
            displayPuzzle();

            gameArea.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        });
    document.getElementById("newGame")
        .addEventListener("click", resetGame);
}
