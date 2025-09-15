const board = document.getElementById("board");
const scoreBoard = document.getElementById("scoreBoard");
const highScoreElement = document.getElementById("highScore");
const startBtn = document.getElementById("start");
const restartBtn = document.getElementById("restart");
const gameOverText = document.getElementById("gameOver");
const eatSound = document.getElementById("eatSound");
const gameOverSound = document.getElementById("gameOverSound");

let squares = [];
let snake = [2, 1, 0]; // posiciones iniciales
let direction = 1;
let width = 10;
let foodIndex = 0;
let score = 0;
let intervalTime = 500;
let speed = 0.9;
let timerId;

// Cargar High Score desde localStorage
let highScore = localStorage.getItem("snakeHighScore") || 0;
highScoreElement.textContent = highScore;

// Crear el tablero
function createBoard() {
    board.innerHTML = "";
    for (let i = 0; i < width * width; i++) {
        const square = document.createElement("div");
        square.classList.add("square", "emptySquare");
        board.appendChild(square);
        squares.push(square);
    }
}

// Iniciar juego
function startGame() {
    squares.forEach(sq => sq.className = "square emptySquare");
    snake = [2, 1, 0];
    score = 0;
    direction = 1;
    intervalTime = 500;
    scoreBoard.textContent = score;
    gameOverText.style.display = "none";
    restartBtn.style.display = "none";
    startBtn.style.display = "none";

    snake.forEach(i => squares[i].classList.add("snakeSquare"));
    generateFood();

    clearInterval(timerId);
    timerId = setInterval(move, intervalTime);
}

// Mover serpiente
function move() {
    if (
        (snake[0] + width >= width * width && direction === width) || // abajo
        (snake[0] % width === width - 1 && direction === 1) || // derecha
        (snake[0] % width === 0 && direction === -1) || // izquierda
        (snake[0] - width < 0 && direction === -width) || // arriba
        squares[snake[0] + direction].classList.contains("snakeSquare") // choca consigo misma
    ) {
        gameOver();
        return;
    }

    const tail = snake.pop();
    squares[tail].classList.remove("snakeSquare");
    snake.unshift(snake[0] + direction);

    if (squares[snake[0]].classList.contains("foodSquare")) {
        squares[snake[0]].classList.remove("foodSquare");
        snake.push(tail);
        generateFood();
        eatSound.play();
        score++;
        scoreBoard.textContent = score;

        // Guardar high score
        if (score > highScore) {
            highScore = score;
            localStorage.setItem("snakeHighScore", highScore);
            highScoreElement.textContent = highScore;
        }

        // Aumentar velocidad progresiva
        clearInterval(timerId);
        intervalTime = intervalTime * speed;
        timerId = setInterval(move, intervalTime);
    }

    squares[snake[0]].classList.add("snakeSquare");
}

// Generar comida
function generateFood() {
    do {
        foodIndex = Math.floor(Math.random() * squares.length);
    } while (squares[foodIndex].classList.contains("snakeSquare"));
    squares[foodIndex].classList.add("foodSquare");
}

// Game Over
function gameOver() {
    clearInterval(timerId);
    gameOverSound.play();
    gameOverText.style.display = "block";
    restartBtn.style.display = "inline-block";
}

// Controles
function control(e) {
    if (e.key === "ArrowRight" && direction !== -1) direction = 1;
    else if (e.key === "ArrowUp" && direction !== width) direction = -width;
    else if (e.key === "ArrowLeft" && direction !== 1) direction = -1;
    else if (e.key === "ArrowDown" && direction !== -width) direction = width;
}
document.addEventListener("keydown", control);

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

createBoard();
