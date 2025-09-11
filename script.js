const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const currentScoreDisplay = document.getElementById('currentScore');
const finalScoreDisplay = document.getElementById('finalScore');
const endGameMessage = document.getElementById('endGameMessage');
const restartButton = document.getElementById('restartButton');
const startButton = document.getElementById('startButton');
const gameContainer = document.querySelector('.game-container');
const stats = document.querySelector('.stats');

canvas.width = 400;
canvas.height = 600;

let score = 0;
let gameOver = false;
let roadSpeed = 5;
let roadY = 0;

const hornSound = document.getElementById('hornSound');
const crashSound = document.getElementById('crashSound');
const engineSound = document.getElementById('engineSound');

let enginePlaying = false;

// Propriedades do carro do jogador
const player = {
    x: canvas.width / 2,
    y: canvas.height - 150,
    width: 40,
    height: 70,
    speed: 7,
    color: 'blue'
};

let enemies = [];
const enemySpawnRate = 0.02;

function createEnemy() {
    const x = Math.random() * (canvas.width - player.width * 2) + player.width;
    const y = -100;
    const speed = Math.random() * 2 + 3;
    enemies.push({ x, y, width: 40, height: 70, speed, color: 'red' });
}

// Controle teclado
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    if (e.key === ' ' || e.key.toLowerCase() === 'b') {
        hornSound.currentTime = 0;
        hornSound.play();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Desenhar carro
function drawCar(car) {
    const carWidth = car.width;
    const carHeight = car.height;

    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.rect(car.x - carWidth / 2, car.y, carWidth, carHeight);
    ctx.fillStyle = '#333';
    ctx.rect(car.x - carWidth / 2 + 5, car.y + carHeight / 4, carWidth - 10, carHeight / 2);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = 'yellow';
    ctx.beginPath();
    ctx.rect(car.x - carWidth / 2, car.y + carHeight - 10, 5, 5);
    ctx.rect(car.x + carWidth / 2 - 5, car.y + carHeight - 10, 5, 5);
    ctx.closePath();
    ctx.fill();
}

function restartGame() {
    gameOver = false;
    score = 0;
    currentScoreDisplay.textContent = score;
    enemies = [];
    player.x = canvas.width / 2;
    endGameMessage.style.display = 'none';
    startEngine();
    gameLoop();
}

restartButton.addEventListener('click', restartGame);

function startEngine() {
    if (!enginePlaying) {
        engineSound.currentTime = 0;
        engineSound.play().catch(() => {});
        enginePlaying = true;
    }
}

function stopEngine() {
    engineSound.pause();
    enginePlaying = false;
}

function gameLoop() {
    if (gameOver) {
        finalScoreDisplay.textContent = score;
        endGameMessage.style.display = 'block';
        stopEngine();
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    roadY += roadSpeed;
    if (roadY >= 40) {
        roadY = 0;
    }

    ctx.fillStyle = '#444';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'yellow';
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.fillRect(canvas.width / 2 - 2, (i + roadY) % canvas.height, 4, 20);
    }

    if (keys['ArrowLeft'] && player.x > player.width / 2) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width / 2) {
        player.x += player.speed;
    }

    drawCar({
        x: player.x,
        y: player.y,
        width: player.width,
        height: player.height,
        color: player.color
    });

    enemies.forEach((enemy, index) => {
        enemy.y += enemy.speed;
        drawCar(enemy);

        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
            score++;
            currentScoreDisplay.textContent = score;
        }

        if (player.x - player.width / 2 < enemy.x + enemy.width / 2 &&
            player.x + player.width / 2 > enemy.x - enemy.width / 2 &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y) {
            crashSound.play();
            gameOver = true;
            stopEngine();
        }
    });

    if (Math.random() < enemySpawnRate) {
        createEnemy();
    }

    requestAnimationFrame(gameLoop);
}

startButton.addEventListener('click', () => {
    startButton.style.display = 'none';
    gameContainer.style.display = 'block';
    stats.style.display = 'block';
    startEngine();
    gameLoop();
});
