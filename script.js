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

const blockHeight = 50;
const blockWidth = 50;
const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

function formatTime(min, sec) {
  return `${min}:${sec < 10 ? "0" + sec : sec}`;
}

function toSeconds(t) {
  let [min, sec] = t.split(":").map(Number);
  return min * 60 + sec;
}

let highScore = Number(localStorage.getItem("highScore")) || 0;
let HighTime = localStorage.getItem("HighTime") || "00:00";

highScoreElement.innerText = ` ${highScore}`;
highTimeElement.innerText = `Time:${HighTime}`;

let score = 0;
let time = "00:00";
let direction = "right";
let intervelId = null;
let timeIntervalId = null;

const blocks = [];
let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};
let snake = [{ x: 1, y: 7 }]


// grid
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row},${col}`] = block;
  }
}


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

// game logic
function renderSnake() {
  let head = null;
    
  blocks[`${food.x},${food.y}`].classList.add("food");

  if (direction === "left") {
    head = { x: snake[0].x, y: snake[0].y - 1 };
  } else if (direction === "right") {
    head = { x: snake[0].x, y: snake[0].y + 1 };
  } else if (direction === "up") {
    head = { x: snake[0].x - 1, y: snake[0].y };
  } else if (direction === "down") {
    head = { x: snake[0].x + 1, y: snake[0].y };
  }

  //  GAME OVER
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols || snake.some((segment) => segment.x === head.x && segment.y === head.y)) {
    
    clearInterval(timeIntervalId);
    clearInterval(intervelId);

    const currentSeconds = toSeconds(time);
    const highSeconds = toSeconds(HighTime);

    // heighest score logic with time
    if (score > highScore || (score === highScore && currentSeconds < highSeconds))
     {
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

  // food consume logic
  if (head.x == food.x && head.y == food.y) {
    blocks[`${food.x},${food.y}`].classList.remove("food");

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
    blocks[`${segment.x},${segment.y}`].classList.remove("fill", "head");
     
   
  });

  snake.unshift(head);
  snake.pop();

  snake.forEach((segment, index)=>{
    const block = blocks[`${segment.x},${segment.y}`];

    if(index%2 === 0){
        block.classList.add("head");   
    } else {
        block.classList.add("fill");   
    }
});
}

// start
btnStart.addEventListener("click", () => {
  modal.style.display = "none";

  clearInterval(intervelId);
  intervelId = setInterval(renderSnake, 200);

  startTimer();
});

restartBtn.addEventListener("click", restartGame);

function restartGame() {
  blocks[`${food.x},${food.y}`].classList.remove("food");

  snake.forEach((segment) => {
    blocks[`${segment.x},${segment.y}`].classList.remove("fill", "head");
  });

  score = 0;
  time = "00:00";

  scoreElement.innerText = ` ${score}`;
  timeElement.innerText = ` ${time}`;

  snake = [{ x: 1, y: 7 }];
  direction = "right";

  food = {
    x: Math.floor(Math.random() * rows),y: Math.floor(Math.random() * cols),
  };

  modal.style.display = "none";

  clearInterval(intervelId);
  intervelId = setInterval(renderSnake, 200);

  startTimer();
}

//controls
addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    direction = "left";
  } 
  else if (event.key === "ArrowRight") {
    direction = "right";
  }else if (event.key === "ArrowUp") {
    direction = "up";
  } else if (event.key === "ArrowDown") {
    direction = "down";
  }
});

