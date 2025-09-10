const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const currentScoreDisplay = document.getElementById('currentScore');
const finalScoreDisplay = document.getElementById('finalScore');
const endGameMessage = document.getElementById('endGameMessage');
const restartButton = document.getElementById('restartButton');

canvas.width = 400;
canvas.height = 600;

let score = 0;
let gameOver = false;
let roadSpeed = 5;
let roadY = 0;

// Propriedades do carro do jogador
const player = {
    x: canvas.width / 2,
    y: canvas.height - 150,
    width: 40,
    height: 70,
    speed: 7,
    color: 'blue'
};

// Carros inimigos
let enemies = [];
const enemySpawnRate = 0.02;

function createEnemy() {
    const x = Math.random() * (canvas.width - player.width * 2) + player.width;
    const y = -100;
    const speed = Math.random() * 2 + 3;
    enemies.push({ x, y, width: 40, height: 70, speed, color: 'red' });
}

// Lógica de controle do teclado
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Função para desenhar um carro aprimorado (vista de cima)
function drawCar(car) {
    const carWidth = car.width;
    const carHeight = car.height;

    ctx.fillStyle = car.color;
    ctx.beginPath();
    // Corpo principal do carro
    ctx.rect(car.x - carWidth / 2, car.y, carWidth, carHeight);
    // Janelas (simuladas)
    ctx.fillStyle = '#333';
    ctx.rect(car.x - carWidth / 2 + 5, car.y + carHeight / 4, carWidth - 10, carHeight / 2);
    ctx.closePath();
    ctx.fill();
    
    // Faróis (simulados)
    ctx.fillStyle = 'yellow';
    ctx.beginPath();
    ctx.rect(car.x - carWidth / 2, car.y + carHeight - 10, 5, 5);
    ctx.rect(car.x + carWidth / 2 - 5, car.y + carHeight - 10, 5, 5);
    ctx.closePath();
    ctx.fill();
}


// Função para reiniciar o jogo
function restartGame() {
    gameOver = false;
    score = 0;
    currentScoreDisplay.textContent = score;
    enemies = [];
    player.x = canvas.width / 2;
    endGameMessage.style.display = 'none';
    gameLoop();
}

restartButton.addEventListener('click', restartGame);

// Loop principal do jogo
function gameLoop() {
    if (gameOver) {
        finalScoreDisplay.textContent = score;
        endGameMessage.style.display = 'block';
        return;
    }

    // Limpar o canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rolagem da estrada
    roadY += roadSpeed;
    if (roadY >= 40) {
        roadY = 0;
    }
    
    // Desenhar a pista
    ctx.fillStyle = '#444';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Desenhar as linhas da pista
    ctx.fillStyle = 'yellow';
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.fillRect(canvas.width / 2 - 2, (i + roadY) % canvas.height, 4, 20);
    }

    // Movimentação do jogador
    if (keys['ArrowLeft'] && player.x > player.width / 2) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width / 2) {
        player.x += player.speed;
    }
    
    // Desenhar o carro do jogador
    drawCar({
        x: player.x,
        y: player.y,
        width: player.width,
        height: player.height,
        color: player.color
    });

    // Movimentar e desenhar inimigos
    enemies.forEach((enemy, index) => {
        enemy.y += enemy.speed;
        drawCar(enemy);

        // Remover inimigos que saíram da tela e aumentar a pontuação
        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
            score++;
            currentScoreDisplay.textContent = score;
        }

        // Detecção de colisão (retângulos)
        if (player.x - player.width / 2 < enemy.x + enemy.width / 2 &&
            player.x + player.width / 2 > enemy.x - enemy.width / 2 &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y) {
            gameOver = true;
        }
    });

    // Criar novos inimigos
    if (Math.random() < enemySpawnRate) {
        createEnemy();
    }

    requestAnimationFrame(gameLoop);
}

// Iniciar o jogo
gameLoop();