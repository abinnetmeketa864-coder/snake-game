// j.js - Snake Game JavaScript (Wrap walls, only tail collision ends game)

// Game variables
let canvas, ctx;
let gridSize = 20; // Size of each grid cell
let tileCount = 20; // Number of tiles per row/column
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let gameRunning = false;
let gamePaused = false;
let gameInterval;
let gameSpeed = 100; // milliseconds per frame
let gameOverActive = false; // Track if game over screen is showing
let gameOverMessage = ''; // Store game over message

// DOM elements
let scoreElement;
let startButton, pauseButton, resetButton;

// Initialize game when page loads
window.onload = function() {
    initializeGame();
};

function initializeGame() {
    // Get canvas and context
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Get DOM elements
    scoreElement = document.getElementById('score');
    startButton = document.getElementById('startButton');
    pauseButton = document.getElementById('pauseButton');
    resetButton = document.getElementById('resetButton');
    
    // Add event listeners to buttons
    startButton.addEventListener('click', startGame);
    pauseButton.addEventListener('click', pauseGame);
    resetButton.addEventListener('click', resetGame);
    
    // Add keyboard controls
    document.addEventListener('keydown', handleKeyPress);
    
    // Initialize game state
    resetGame();
    
    // Initial draw
    drawGame();
}

function resetGame() {
    // Stop game if running
    if (gameInterval) {
        clearInterval(gameInterval);
        gameInterval = null;
    }
    
    // Reset variables
    gameRunning = false;
    gamePaused = false;
    gameOverActive = false;
    gameOverMessage = '';
    pauseButton.textContent = 'Pause Game';
    pauseButton.disabled = true; // Disable pause when game not running
    
    // Reset snake
    snake = [
        {x: 10, y: 10},
        {x: 9, y: 10},
        {x: 8, y: 10}
    ];
    
    // Reset direction
    direction = 'right';
    nextDirection = 'right';
    
    // Reset score
    score = 0;
    updateScore();
    
    // Generate food
    generateFood();
    
    // Draw initial state
    drawGame();
}

function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        gameOverActive = false;
        gameOverMessage = '';
        pauseButton.textContent = 'Pause Game';
        pauseButton.disabled = false; // Enable pause button
        
        if (gameInterval) {
            clearInterval(gameInterval);
        }
        
        gameInterval = setInterval(gameLoop, gameSpeed);
    }
}

function pauseGame() {
    if (gameRunning) {
        gamePaused = !gamePaused;
        pauseButton.textContent = gamePaused ? 'Resume Game' : 'Pause Game';
    }
}

function gameLoop() {
    if (!gamePaused && gameRunning && !gameOverActive) {
        moveSnake();
        checkTailCollision();
        drawGame();
    }
}

function moveSnake() {
    // Update direction
    direction = nextDirection;
    
    // Calculate new head position
    let head = {...snake[0]};
    
    switch(direction) {
        case 'right':
            head.x++;
            break;
        case 'left':
            head.x--;
            break;
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
    }
    
    // WRAP AROUND WALLS - Teleport to other side
    if (head.x < 0) {
        head.x = tileCount - 1; // Wrap to right side
    } else if (head.x >= tileCount) {
        head.x = 0; // Wrap to left side
    }
    
    if (head.y < 0) {
        head.y = tileCount - 1; // Wrap to bottom
    } else if (head.y >= tileCount) {
        head.y = 0; // Wrap to top
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check if snake ate food
    if (head.x === food.x && head.y === food.y) {
        // Increase score
        score += 10;
        updateScore();
        
        // Generate new food
        generateFood();
    } else {
        // Remove tail
        snake.pop();
    }
}

function checkTailCollision() {
    let head = snake[0];
    
    // Check self collision (skip head)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOverMessage = 'You hit your tail!';
            gameOver();
            return;
        }
    }
}

function gameOver() {
    gameRunning = false;
    gameOverActive = true;
    pauseButton.disabled = true; // Disable pause button when game over
    
    if (gameInterval) {
        clearInterval(gameInterval);
        gameInterval = null;
    }
    
    // Show game over message immediately
    drawGameOverScreen();
}

function drawGameOverScreen() {
    // First draw the current game state
    drawGame();
    
    // Then overlay the game over message
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2 - 40);
    
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText(gameOverMessage, canvas.width/2, canvas.height/2);
    
    ctx.font = '24px Arial';
    ctx.fillStyle = '#ffaa00';
    ctx.fillText('Score: ' + score, canvas.width/2, canvas.height/2 + 35);
    
    ctx.font = '18px Arial';
    ctx.fillStyle = '#88ff88';
    ctx.fillText('Click RESET to play again', canvas.width/2, canvas.height/2 + 70);
    
    // Highlight the reset button
    resetButton.style.backgroundColor = '#4CAF50';
    resetButton.style.color = 'white';
    resetButton.style.fontWeight = 'bold';
}

function generateFood() {
    let validPosition = false;
    let attempts = 0;
    let maxAttempts = 1000; // Prevent infinite loop
    
    while (!validPosition && attempts < maxAttempts) {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        // Check if food is not on snake
        validPosition = true;
        for (let segment of snake) {
            if (segment.x === food.x && segment.y === food.y) {
                validPosition = false;
                break;
            }
        }
        attempts++;
    }
    
    // If no valid position found (snake is too long), game is won
    if (!validPosition) {
        gameOverMessage = 'You Win! Perfect Game!';
        gameOver();
    }
}

function drawGame() {
    // Clear canvas
    ctx.fillStyle = '#1e90ff'; // Blue background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw snake
    for (let i = 0; i < snake.length; i++) {
        // Make head slightly different color
        if (i === 0) {
            ctx.fillStyle = '#006400'; // Dark green for head
        } else {
            ctx.fillStyle = '#32CD32'; // Lime green for body
        }
        
        ctx.fillRect(
            snake[i].x * gridSize,
            snake[i].y * gridSize,
            gridSize - 2,
            gridSize - 2
        );
    }
    
    // Draw food
    ctx.fillStyle = '#ff3333';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        gridSize/2 - 3,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
    }
    
    // Horizontal lines
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // If game over is active, draw the game over screen on top
    if (gameOverActive) {
        drawGameOverScreen();
    }
}

function handleKeyPress(event) {
    if (!gameRunning || gamePaused || gameOverActive) return;
    
    const key = event.key;
    
    // Prevent snake from going back into itself
    if (key === 'ArrowUp' && direction !== 'down') {
        nextDirection = 'up';
    } else if (key === 'ArrowDown' && direction !== 'up') {
        nextDirection = 'down';
    } else if (key === 'ArrowLeft' && direction !== 'right') {
        nextDirection = 'left';
    } else if (key === 'ArrowRight' && direction !== 'left') {
        nextDirection = 'right';
    }
    
    // Prevent page scrolling with arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
        event.preventDefault();
    }
}

function updateScore() {
    scoreElement.textContent = score;
}

// Add touch controls for mobile devices
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', function(event) {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
});

document.addEventListener('touchend', function(event) {
    if (!gameRunning || gamePaused || gameOverActive) return;
    
    let touchEndX = event.changedTouches[0].clientX;
    let touchEndY = event.changedTouches[0].clientY;
    
    let dx = touchEndX - touchStartX;
    let dy = touchEndY - touchStartY;
    
    if (Math.abs(dx) > Math.abs(dy)) {
        // Horizontal swipe
        if (dx > 0 && direction !== 'left') {
            nextDirection = 'right';
        } else if (dx < 0 && direction !== 'right') {
            nextDirection = 'left';
        }
    } else {
        // Vertical swipe
        if (dy > 0 && direction !== 'up') {
            nextDirection = 'down';
        } else if (dy < 0 && direction !== 'down') {
            nextDirection = 'up';
        }
    }
    
    event.preventDefault();
});

// Reset button hover effect
resetButton.addEventListener('mouseover', function() {
    if (gameOverActive) {
        this.style.backgroundColor = '#45a049';
    }
});

resetButton.addEventListener('mouseout', function() {
    if (gameOverActive) {
        this.style.backgroundColor = '#4CAF50';
    } else {
        this.style.backgroundColor = '';
    }
});