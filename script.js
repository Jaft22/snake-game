/* Snake en canvas con animación continua y cabeza con ojos direccionales.
   Incluye: high score, velocidad progresiva y sonidos.
*/

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

const scoreBoard = document.getElementById('scoreBoard');
const highScoreEl = document.getElementById('highScore');
const startBtn = document.getElementById('start');
const restartBtn = document.getElementById('restart');
const gameOverText = document.getElementById('gameOver');
const eatSound = document.getElementById('eatSound');
const gameOverSound = document.getElementById('gameOverSound');

const GRID = 20;                  // más celdas para suavidad
const CELL = canvas.width / GRID; // tamaño en píxeles por celda

let snake = [];        // cada segmento: {x, y} (float)
let dir = {x:1, y:0};
let nextDir = {x:1, y:0};
let food = null;
let growing = 0;
let score = 0;
let highScore = parseInt(localStorage.getItem('snakeHighScore') || '0', 10);
highScoreEl.textContent = highScore;

let speed = 4; // celdas por segundo (ajustable)
let lastUpdate = 0;
let acc = 0;
let running = false;
let gameOver = false;

// 🔹 Resetear juego
function resetGame() {
  snake = [
    {x:2, y:0},
    {x:1, y:0},
    {x:0, y:0}
  ];
  dir = {x:1, y:0};
  nextDir = {x:1, y:0};
  score = 0;
  scoreBoard.textContent = score;
  running = false;
  gameOver = false;
  gameOverText.style.display = 'none';
  restartBtn.style.display = 'none';
  startBtn.style.display = 'inline-block';
  speed = 4;
  generateFood();
}

// 🔹 Generar comida
function generateFood() {
  let fx, fy;
  do {
    fx = Math.floor(Math.random() * GRID);
    fy = Math.floor(Math.random() * GRID);
  } while (snake.some(s => Math.floor(s.x) === fx && Math.floor(s.y) === fy));
  food = {x: fx, y: fy};
}

// 🔹 Iniciar juego
function startGame() {
  if (running) return;
  running = true;
  startBtn.style.display = 'none';
  restartBtn.style.display = 'none';
  lastUpdate = performance.now();
  requestAnimationFrame(loop);
}

// 🔹 Lógica del movimiento
function stepLogic() {
  // actualizar dirección
  if (!(nextDir.x === -dir.x && nextDir.y === -dir.y)) {
    dir = {...nextDir};
  }

  const head = snake[0];
  const newHead = {x: head.x + dir.x, y: head.y + dir.y};

  // colisiones
  if (newHead.x < 0 || newHead.x >= GRID || newHead.y < 0 || newHead.y >= GRID ||
      snake.some(s => Math.floor(s.x) === newHead.x && Math.floor(s.y) === newHead.y)) {
    endGame();
    return;
  }

  snake.unshift(newHead);

  // comer
  if (Math.floor(newHead.x) === food.x && Math.floor(newHead.y) === food.y) {
    eatSound.play();
    score++;
    scoreBoard.textContent = score;

    if (score > highScore) {
      highScore = score;
      localStorage.setItem('snakeHighScore', highScore);
      highScoreEl.textContent = highScore;
    }

    // velocidad progresiva
    speed *= 1.05;
    generateFood();
    growing++;
  }

  if (growing > 0) {
    growing--;
  } else {
    snake.pop();
  }
}

// 🔹 Fin del juego
function endGame() {
  running = false;
  gameOver = true;
  gameOverText.style.display = 'block';
  restartBtn.style.display = 'inline-block';
  gameOverSound.play();
}

// 🔹 Bucle principal
function loop(now) {
  const dt = (now - lastUpdate) / 1000;
  lastUpdate = now;
  acc += dt * speed;

  while (acc >= 1) {
    stepLogic();
    acc -= 1;
  }

  draw(acc);

  if (running) requestAnimationFrame(loop);
}

// 🔹 Dibujar todo
function draw(alpha) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // comida
  if (food) {
    ctx.fillStyle = '#50e7e7';
    ctx.fillRect(food.x * CELL, food.y * CELL, CELL, CELL);
  }

  // serpiente
  for (let i = 0; i < snake.length; i++) {
    const s = snake[i];
    let x = s.x;
    let y = s.y;

    // interpolación suave
    if (i === 0) {
      // cabeza interpolada en la dirección
      x = s.x + dir.x * alpha;
      y = s.y + dir.y * alpha;
    } else {
      const prev = snake[i - 1];
      x = s.x + (prev.x - s.x) * alpha;
      y = s.y + (prev.y - s.y) * alpha;
    }

    ctx.fillStyle = i === 0 ? '#ffeb6b' : '#e3e773';
    ctx.fillRect(x * CELL, y * CELL, CELL, CELL);

    // ojos en la cabeza
    if (i === 0) {
      drawEyes(x, y);
    }
  }
}

// 🔹 Dibujar ojos en la cabeza
function drawEyes(x, y) {
  const eyeSize = CELL * 0.2;
  ctx.fillStyle = '#000';

  if (dir.x === 1) { // derecha
    ctx.fillRect((x+0.6)*CELL, (y+0.3)*CELL, eyeSize, eyeSize);
    ctx.fillRect((x+0.6)*CELL, (y+0.6)*CELL, eyeSize, eyeSize);
  } else if (dir.x === -1) { // izquierda
    ctx.fillRect((x+0.2)*CELL, (y+0.3)*CELL, eyeSize, eyeSize);
    ctx.fillRect((x+0.2)*CELL, (y+0.6)*CELL, eyeSize, eyeSize);
  } else if (dir.y === 1) { // abajo
    ctx.fillRect((x+0.3)*CELL, (y+0.6)*CELL, eyeSize, eyeSize);
    ctx.fillRect((x+0.6)*CELL, (y+0.6)*CELL, eyeSize, eyeSize);
  } else if (dir.y === -1) { // arriba
    ctx.fillRect((x+0.3)*CELL, (y+0.2)*CELL, eyeSize, eyeSize);
    ctx.fillRect((x+0.6)*CELL, (y+0.2)*CELL, eyeSize, eyeSize);
  }
}

// 🔹 Controles
function control(e) {
  const k = e.key;
  if (k === 'ArrowRight' && dir.x !== -1) nextDir = {x:1,y:0};
  else if (k === 'ArrowLeft' && dir.x !== 1) nextDir = {x:-1,y:0};
  else if (k === 'ArrowUp' && dir.y !== 1) nextDir = {x:0,y:-1};
  else if (k === 'ArrowDown' && dir.y !== -1) nextDir = {x:0,y:1};
}
document.addEventListener('keydown', control);

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', () => { resetGame(); startGame(); });

// Controles táctiles
document.querySelectorAll("#mobileControls .ctrl").forEach(btn => {
    btn.addEventListener("click", () => {
      const dirChoice = btn.dataset.dir;
      if (dirChoice === "up" && dir.y !== 1) nextDir = {x:0,y:-1};
      if (dirChoice === "down" && dir.y !== -1) nextDir = {x:0,y:1};
      if (dirChoice === "left" && dir.x !== 1) nextDir = {x:-1,y:0};
      if (dirChoice === "right" && dir.x !== -1) nextDir = {x:1,y:0};
    });
  });
  

// inicializar
resetGame();
draw(0);
