const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const recordEl = document.getElementById("record");

const bgMusic = document.getElementById("bgMusic");
const coinSound = document.getElementById("coinSound");

let running = false;
let paused = false;

let score = 0;
let level = 1;

let record = localStorage.getItem("record") || 0;
recordEl.textContent = record;

// PLAYER
const player = {
  x: 400,
  y: 250,
  r: 15
};

// BALL
let coin = {
  x: Math.random() * 760 + 20,
  y: Math.random() * 460 + 20,
  r: 10
};

// ENEMIES
let enemies = [];

function createEnemies() {
  enemies = [];
  for (let i = 0; i < level; i++) {
    enemies.push({
      x: Math.random() * 700 + 50,
      y: Math.random() * 400 + 50,
      r: 15,
      vx: Math.random() * 3 + 1,
      vy: Math.random() * 3 + 1
    });
  }
}
let enemySpeed = 0.1  // barcha dushmanlar uchun bir xil tezlik

for (let i = 0; i < enemies.length; i++) {
    enemies[i].speed = enemySpeed;
}
function updateEnemies() {
    enemies.forEach(enemy => {
        enemy.x += enemySpeed; // barcha dushmanlar xuddi shu tezlik bilan harakatlanadi
    });
}
let enemy = {
    x: 0,
    y: 100,
    speed: 2   // boshlang'ich tezlik
};

// Update funksiyasi
function updateEnemy() {
    enemy.x += enemy.speed;

    // Har safar tezlikni biroz kamaytirish (sekinlashadi)
    enemy.speed *= 0.9; // har safar 95% ga kamayadi
}

// Misol: 10 marta yangilash
for (let i = 0; i < 10; i++) {
    updateEnemy();
    console.log("X:", enemy.x, "Speed:", enemy.speed.toFixed(2));
}


// MOUSE
canvas.addEventListener("mousemove", e => {
  if (!running || paused) return;
  const rect = canvas.getBoundingClientRect();
  player.x = e.clientX - rect.left;
  player.y = e.clientY - rect.top;
});

// BUTTONS
document.getElementById("startBtn").onclick = () => {
  if (!running) {
    running = true;
    paused = false;
    score = 0;
    level = 1;
    createEnemies();
    bgMusic.play();
    gameLoop();
  }
};

document.getElementById("pauseBtn").onclick = () => {
  paused = !paused;
  paused ? bgMusic.pause() : bgMusic.play();
};

// COLLISION
function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function gameLoop() {
  if (!running) return;
  if (!paused) update();
  draw();
  requestAnimationFrame(gameLoop);
}

function update() {
  // COIN
  if (dist(player, coin) < player.r + coin.r) {
    score++;
    scoreEl.textContent = score;

    coinSound.currentTime = 0;
    coinSound.play();

    coin.x = Math.random() * 760 + 20;
    coin.y = Math.random() * 460 + 20;

    if (score % 10 === 0) {
      level++;
      levelEl.textContent = level;
      createEnemies();
    }
  }

  // ENEMIES
  enemies.forEach(e => {
    e.x += e.vx;
    e.y += e.vy;

    if (e.x < e.r || e.x > canvas.width - e.r) e.vx *= -1;
    if (e.y < e.r || e.y > canvas.height - e.r) e.vy *= -1;

    if (dist(player, e) < player.r + e.r) {
      gameOver();
    }
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // PLAYER
  ctx.fillStyle = "lime";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.fill();

  // COIN
  ctx.fillStyle = "gold";
  ctx.beginPath();
  ctx.arc(coin.x, coin.y, coin.r, 0, Math.PI * 2);
  ctx.fill();

  // ENEMIES
  ctx.fillStyle = "red";
  enemies.forEach(e => {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

function gameOver() {
  running = false;
  bgMusic.pause();
  alert("GAME OVER!");

  if (score > record) {
    localStorage.setItem("record", score);
    recordEl.textContent = score;
  }
}
