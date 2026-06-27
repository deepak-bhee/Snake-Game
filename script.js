const board = document.querySelector(".board");
const btnStart = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartBtn = document.querySelector(".btn-restart");

const highScoreElement = document.querySelector("#high-score");
const highTimeElement = document.querySelector("#highTime");
const scoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");

// ── Responsive block size ──────────────────────────────────────────────────
function getBlockSize() {
  const w = board.clientWidth;
  if (w < 300) return 20;
  if (w < 480) return 25;
  if (w < 768) return 35;
  return 50;
}

let blockSize = getBlockSize();
let cols = Math.floor(board.clientWidth  / blockSize);
let rows = Math.floor(board.clientHeight / blockSize);

// ── Helpers ────────────────────────────────────────────────────────────────
function formatTime(min, sec) {
  return `${min}:${sec < 10 ? "0" + sec : sec}`;
}

function toSeconds(t) {
  let [min, sec] = t.split(":").map(Number);
  return min * 60 + sec;
}

// ── Persistent state ───────────────────────────────────────────────────────
let highScore = Number(localStorage.getItem("highScore")) || 0;
let HighTime = localStorage.getItem("HighTime") || "00:00";

highScoreElement.innerText = ` ${highScore}`;
highTimeElement.innerText = `Time:${HighTime}`;

let score = 0;
let time = "00:00";
let direction = "right";
let intervelId = null;
let timeIntervalId = null;

const blocks = {};
let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};
let snake = [{ x: 1, y: 7 }];

// ── Build grid ─────────────────────────────────────────────────────────────
function buildGrid() {
  board.innerHTML = "";
  Object.keys(blocks).forEach((k) => delete blocks[k]);

  blockSize = getBlockSize();
  cols = Math.floor(board.clientWidth  / blockSize);
  rows = Math.floor(board.clientHeight / blockSize);

  board.style.gridTemplateColumns = `repeat(${cols}, ${blockSize}px)`;
  board.style.gridTemplateRows    = `repeat(${rows}, ${blockSize}px)`;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const block = document.createElement("div");
      block.classList.add("block");
      board.appendChild(block);
      blocks[`${row},${col}`] = block;
    }
  }
}

buildGrid();

// ── Timer ──────────────────────────────────────────────────────────────────
function startTimer() {
  clearInterval(timeIntervalId);

  timeIntervalId = setInterval(() => {
    let [min, sec] = time.split(":").map(Number);

    if (sec === 59) {
      min++;
      sec = 0;
    } else {
      sec++;
    }

    time = formatTime(min, sec);
    timeElement.innerText = ` ${time}`;
  }, 1000);
}

// ── Game logic ─────────────────────────────────────────────────────────────
function renderSnake() {
  let head = null;
    
  if (blocks[`${food.x},${food.y}`]) {
    blocks[`${food.x},${food.y}`].classList.add("food");
  }

  if (direction === "left") {
    head = { x: snake[0].x, y: snake[0].y - 1 };
  } else if (direction === "right") {
    head = { x: snake[0].x, y: snake[0].y + 1 };
  } else if (direction === "up") {
    head = { x: snake[0].x - 1, y: snake[0].y };
  } else if (direction === "down") {
    head = { x: snake[0].x + 1, y: snake[0].y };
  }

  // GAME OVER
  if (
    head.x < 0 || head.x >= rows ||
    head.y < 0 || head.y >= cols ||
    snake.some((s) => s.x === head.x && s.y === head.y)
  ) {
    clearInterval(timeIntervalId);
    clearInterval(intervelId);

    const currentSeconds = toSeconds(time);
    const highSeconds = toSeconds(HighTime);

    if (score > highScore || (score === highScore && currentSeconds < highSeconds)) {
      highScore = score;
      HighTime = time;

      localStorage.setItem("highScore", highScore);
      localStorage.setItem("HighTime", HighTime);

      highScoreElement.innerText = `${HighTime}`;
    }

    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
    return;
  }

  // food consume
  if (head.x === food.x && head.y === food.y) {
    if (blocks[`${food.x},${food.y}`]) {
      blocks[`${food.x},${food.y}`].classList.remove("food");
    }

    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };

    snake.unshift(head);

    score += 10;
    scoreElement.innerText = ` ${score}`;
    return;
  }

  // move snake
  snake.forEach((segment) => {
    if (blocks[`${segment.x},${segment.y}`]) {
      blocks[`${segment.x},${segment.y}`].classList.remove("fill", "head");
    }
  });

  snake.unshift(head);
  snake.pop();

  snake.forEach((segment, index) => {
    const block = blocks[`${segment.x},${segment.y}`];
    if (!block) return;
    if (index % 2 === 0) {
      block.classList.add("head");
    } else {
      block.classList.add("fill");
    }
  });
}

// ── Start ──────────────────────────────────────────────────────────────────
btnStart.addEventListener("click", () => {
  modal.style.display = "none";

  clearInterval(intervelId);
  intervelId = setInterval(renderSnake, 200);

  startTimer();
});

restartBtn.addEventListener("click", restartGame);

function restartGame() {
  if (blocks[`${food.x},${food.y}`]) {
    blocks[`${food.x},${food.y}`].classList.remove("food");
  }

  snake.forEach((segment) => {
    if (blocks[`${segment.x},${segment.y}`]) {
      blocks[`${segment.x},${segment.y}`].classList.remove("fill", "head");
    }
  });

  score = 0;
  time = "00:00";

  scoreElement.innerText = ` ${score}`;
  timeElement.innerText = ` ${time}`;

  snake = [{ x: 1, y: 7 }];
  direction = "right";

  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };

  modal.style.display = "none";

  clearInterval(intervelId);
  intervelId = setInterval(renderSnake, 200);

  startTimer();
}

// ── Keyboard controls ──────────────────────────────────────────────────────
const OPPOSITE = { left: "right", right: "left", up: "down", down: "up" };

addEventListener("keydown", (event) => {
  const map = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
  };
  const next = map[event.key];
  if (next && next !== OPPOSITE[direction]) {
    direction = next;
    event.preventDefault(); // prevent page scroll on arrow keys
  }
});

// ── D-pad button controls (mobile) ─────────────────────────────────────────
document.getElementById("btn-up").addEventListener("click",    () => { if (direction !== "down")  direction = "up"; });
document.getElementById("btn-down").addEventListener("click",  () => { if (direction !== "up")    direction = "down"; });
document.getElementById("btn-left").addEventListener("click",  () => { if (direction !== "right") direction = "left"; });
document.getElementById("btn-right").addEventListener("click", () => { if (direction !== "left")  direction = "right"; });

// ── Touch swipe controls ───────────────────────────────────────────────────
let touchStartX = null;
let touchStartY = null;

document.addEventListener("touchstart", (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener("touchend", (e) => {
  if (touchStartX === null) return;

  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;

  // ignore very short taps
  if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;

  if (Math.abs(dx) > Math.abs(dy)) {
    // horizontal swipe
    const next = dx > 0 ? "right" : "left";
    if (next !== OPPOSITE[direction]) direction = next;
  } else {
    // vertical swipe
    const next = dy > 0 ? "down" : "up";
    if (next !== OPPOSITE[direction]) direction = next;
  }

  touchStartX = null;
  touchStartY = null;
}, { passive: true });

// ── Resize: rebuild grid, keep game running ────────────────────────────────
let resizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const wasRunning = intervelId !== null;

    // pause
    clearInterval(intervelId);
    intervelId = null;

    buildGrid();

    // reset snake to safe position after resize
    snake = [{ x: 1, y: Math.min(7, cols - 1) }];
    direction = "right";
    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };

    if (wasRunning) {
      intervelId = setInterval(renderSnake, 200);
    }
  }, 200);
});
