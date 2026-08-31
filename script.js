const mario = document.querySelector('.mario');
const pipe = document.querySelector('.pipe');
const cloud = document.querySelector('.cloud');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const finalScoreElement = document.getElementById('final-score');
const messageElement = document.getElementById('message');
const gameOverScreen = document.querySelector('.game-over');
const restartButton = document.querySelector('.restart');
const gameBoard = document.querySelector('.game-board');
const menu = document.getElementById('menu');
const startBtn = document.getElementById('start-btn');
const hud = document.getElementById('hud');

let score = 0;
let lives = 1;
let isGameOver = false;
let loop;
let princessInterval;
let showingScene = false;
let pipeSpeed = 1.8; // segundos (começa mais lento)

// Sons (coloque os arquivos na pasta assets/sounds/)
const sounds = {
    jump: new Audio('assets/sounds/jump.mp3'),
    score: new Audio('assets/sounds/score.mp3'),
    fuck: new Audio('assets/sounds/fuck.mp3'),
    hit: new Audio('assets/sounds/hit.mp3'),
    gameover: new Audio('assets/sounds/gameover.mp3')
};

// Volume
Object.values(sounds).forEach(s => s.volume = 0.4);

const princessTypes = [
    { name: 'boca', file: 'princesa-boca.png', scene: 'cena-boca.png', text: 'GOZOU NA BOCA DA PRINCESA! +1 VIDA' },
    { name: 'buceta', file: 'princesa-buceta.png', scene: 'cena-buceta.png', text: 'METEU GOSTOSO NA BUCETA! +1 VIDA' },
    { name: 'cu', file: 'princesa-cu.png', scene: 'cena-cu.png', text: 'ENTERROU NO CU DA PRINCESA! +1 VIDA' }
];

function playSound(name) {
    try {
        const s = sounds[name];
        if (s) {
            s.currentTime = 0;
            s.play();
        }
    } catch(e) {}
}

function showMessage(text) {
    messageElement.textContent = text;
    messageElement.classList.add('show');
    setTimeout(() => messageElement.classList.remove('show'), 2200);
}

function showSexScene(sceneFile, text) {
    if (showingScene) return;
    showingScene = true;

    const scene = document.createElement('img');
    scene.src = `assets/imgs/${sceneFile}`;
    scene.classList.add('sex-scene');
    document.body.appendChild(scene);

    playSound('fuck');
    showMessage(text);

    setTimeout(() => {
        scene.remove();
        showingScene = false;
    }, 2200);
}

function jump() {
    if (isGameOver || showingScene || menu.style.display !== 'none') return;
    mario.classList.add('jump');
    playSound('jump');
    setTimeout(() => mario.classList.remove('jump'), 500);
}

function createPrincess() {
    if (isGameOver || showingScene) return;

    const type = princessTypes[Math.floor(Math.random() * princessTypes.length)];
    const princess = document.createElement('img');
    princess.src = `assets/imgs/${type.file}`;
    princess.classList.add('princess');
    princess.dataset.scene = type.scene;
    princess.dataset.text = type.text;
    gameBoard.appendChild(princess);

    setTimeout(() => {
        if (princess.parentNode) princess.remove();
    }, 4500);
}

function updatePipeSpeed() {
    // A cada 5 pontos o pipe fica mais rápido
    const newSpeed = Math.max(0.9, 1.8 - (Math.floor(score / 5) * 0.15));
    if (newSpeed !== pipeSpeed) {
        pipeSpeed = newSpeed;
        pipe.style.animation = `pipe-animations ${pipeSpeed}s infinite linear`;
    }
}

function checkPrincessCollision() {
    if (showingScene) return;

    const princesses = document.querySelectorAll('.princess');
    const marioRect = mario.getBoundingClientRect();

    princesses.forEach(p => {
        const pRect = p.getBoundingClientRect();

        if (
            marioRect.left < pRect.right - 15 &&
            marioRect.right > pRect.left + 15 &&
            marioRect.top < pRect.bottom &&
            marioRect.bottom > pRect.top
        ) {
            lives++;
            livesElement.textContent = lives;
            showSexScene(p.dataset.scene, p.dataset.text);
            p.remove();
        }
    });
}

function startLoop() {
    loop = setInterval(() => {
        if (isGameOver) return;

        const pipePosition = pipe.offsetLeft;
        const marioPosition = +window.getComputedStyle(mario).bottom.replace('px', '');

        if (pipePosition <= 120 && pipePosition > 0 && marioPosition >= 70) {
            if (!pipe.dataset.scored) {
                score++;
                scoreElement.textContent = score;
                pipe.dataset.scored = true;
                playSound('score');
                updatePipeSpeed();
            }
        }

        if (pipePosition <= 105 && pipePosition > 0 && marioPosition < 70) {
            lives--;
            livesElement.textContent = lives;
            playSound('hit');

            if (lives <= 0) {
                isGameOver = true;
                clearInterval(loop);
                clearInterval(princessInterval);

                pipe.style.animation = 'none';
                pipe.style.left = `${pipePosition}px`;

                mario.style.animation = 'none';
                mario.style.bottom = `${marioPosition}px`;
                mario.src = 'assets/imgs/game-over.png';
                mario.style.width = '110px';

                cloud.style.animation = 'none';
                playSound('gameover');

                finalScoreElement.textContent = score;
                gameOverScreen.style.visibility = 'visible';
            } else {
                showMessage('AINDA TEM VIDA, PUTINHA!');
                pipe.style.animation = 'none';
                pipe.style.left = '130%';
                setTimeout(() => {
                    pipe.style.animation = `pipe-animations ${pipeSpeed}s infinite linear`;
                    pipe.style.left = '';
                    pipe.dataset.scored = false;
                }, 80);
            }
        }

        if (pipePosition < -60) {
            pipe.dataset.scored = false;
        }

        checkPrincessCollision();
    }, 10);
}

function startGame() {
    menu.style.display = 'none';
    hud.style.display = 'block';
    gameBoard.style.display = 'block';

    score = 0;
    lives = 1;
    pipeSpeed = 1.8;
    isGameOver = false;
    showingScene = false;

    scoreElement.textContent = 0;
    livesElement.textContent = 1;

    pipe.style.animation = `pipe-animations ${pipeSpeed}s infinite linear`;
    mario.src = 'assets/imgs/mario.png';
    mario.style.width = '120px';

    startLoop();
    princessInterval = setInterval(createPrincess, 6200);
}

function restart() {
    gameOverScreen.style.visibility = 'hidden';
    document.querySelectorAll('.sex-scene, .princess').forEach(el => el.remove());

    score = 0;
    lives = 1;
    pipeSpeed = 1.8;
    isGameOver = false;
    showingScene = false;

    scoreElement.textContent = 0;
    livesElement.textContent = 1;

    pipe.style.animation = `pipe-animations ${pipeSpeed}s infinite linear`;
    pipe.style.left = '';
    pipe.dataset.scored = false;

    mario.src = 'assets/imgs/mario.png';
    mario.style.width = '120px';
    mario.style.bottom = '0';
    mario.style.animation = '';

    cloud.style.animation = 'cloud 22s infinite linear';

    startLoop();
    princessInterval = setInterval(createPrincess, 6200);
}

// Eventos
startBtn.addEventListener('click', startGame);
restartButton.addEventListener('click', restart);
document.addEventListener('keydown', jump);
document.addEventListener('touchstart', jump);