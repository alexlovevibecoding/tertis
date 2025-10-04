const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const nextCanvas1 = document.getElementById('nextCanvas1');
const nextCtx1 = nextCanvas1.getContext('2d');
const nextCanvas2 = document.getElementById('nextCanvas2');
const nextCtx2 = nextCanvas2.getContext('2d');

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const PREVIEW_BLOCK_SIZE = 20;
const COLORS = [
  '#000000',
  '#FF0D72',
  '#0DC2FF',
  '#0DFF72',
  '#F538FF',
  '#FF8E0D',
  '#FFE138',
  '#3877FF'
];

const SHAPES = [
  [[1, 1, 1, 1]], // I
  [[1, 1], [1, 1]], // O
  [[0, 1, 0], [1, 1, 1]], // T
  [[0, 1, 1], [1, 1, 0]], // S
  [[1, 1, 0], [0, 1, 1]], // Z
  [[1, 0, 0], [1, 1, 1]], // J
  [[0, 0, 1], [1, 1, 1]]  // L
];

let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
let score = 0;
let lines = 0;
let level = 1;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let paused = false;
let gameOver = false;
let combo = 0;
let backToBackDifficult = false;
let aiEnabled = false;
let aiMoveDelay = 0;
let aiDecision = null;
let linesToClear = [];
let clearAnimationProgress = 0;
let isAnimatingClear = false;

// Scoring constants (based on official Tetris guidelines)
const POINTS = {
  SOFT_DROP: 1,        // Per cell moved down
  HARD_DROP: 2,        // Per cell dropped
  SINGLE: 100,         // 1 line
  DOUBLE: 300,         // 2 lines
  TRIPLE: 500,         // 3 lines
  TETRIS: 800,         // 4 lines (difficult clear)
  MINI_T_SPIN: 100,
  T_SPIN_SINGLE: 800,
  T_SPIN_DOUBLE: 1200,
  T_SPIN_TRIPLE: 1600,
  COMBO_MULTIPLIER: 50 // Bonus per combo
};

let currentPiece = {
  shape: null,
  color: 0,
  x: 0,
  y: 0
};

let nextPieces = [];

function createPieceData() {
  const index = Math.floor(Math.random() * SHAPES.length);
  return {
    shape: SHAPES[index],
    color: index + 1,
    index: index
  };
}

function createPiece() {
  // Ensure we have at least 2 pieces in the queue before taking one
  while (nextPieces.length < 2) {
    nextPieces.push(createPieceData());
  }

  const pieceData = nextPieces.shift();

  // Immediately refill to maintain 2 pieces in preview
  if (nextPieces.length < 2) {
    nextPieces.push(createPieceData());
  }

  return {
    shape: pieceData.shape,
    color: pieceData.color,
    x: Math.floor(COLS / 2) - Math.floor(pieceData.shape[0].length / 2),
    y: 0
  };
}

function drawBlock(x, y, color, alpha = 1) {
  ctx.fillStyle = COLORS[color];
  ctx.globalAlpha = alpha;
  ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
  ctx.globalAlpha = 1;
}

function drawBoard() {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      // Animate clearing lines
      if (linesToClear.includes(y) && isAnimatingClear) {
        const flash = Math.sin(clearAnimationProgress * Math.PI * 4);
        const alpha = 0.3 + flash * 0.7;
        drawBlock(x, y, board[y][x], alpha);
      } else {
        drawBlock(x, y, board[y][x]);
      }
    }
  }
}

function drawPiece() {
  const { shape, color, x, y } = currentPiece;
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        drawBlock(x + col, y + row, color);
      }
    }
  }
}

function drawNextPieces() {
  // Clear both canvases
  nextCtx1.clearRect(0, 0, nextCanvas1.width, nextCanvas1.height);
  nextCtx2.clearRect(0, 0, nextCanvas2.width, nextCanvas2.height);

  if (nextPieces.length >= 1) {
    drawNextPiece(nextPieces[0], nextCtx1, nextCanvas1);
  }
  if (nextPieces.length >= 2) {
    drawNextPiece(nextPieces[1], nextCtx2, nextCanvas2);
  }
}

function drawNextPiece(pieceData, context, canvasElement) {
  const { shape, color } = pieceData;

  // Calculate piece dimensions
  const pieceWidth = shape[0].length;
  const pieceHeight = shape.length;

  // Center the piece in the canvas
  const offsetX = (canvasElement.width - pieceWidth * PREVIEW_BLOCK_SIZE) / 2;
  const offsetY = (canvasElement.height - pieceHeight * PREVIEW_BLOCK_SIZE) / 2;

  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        context.fillStyle = COLORS[color];
        context.fillRect(
          offsetX + col * PREVIEW_BLOCK_SIZE,
          offsetY + row * PREVIEW_BLOCK_SIZE,
          PREVIEW_BLOCK_SIZE,
          PREVIEW_BLOCK_SIZE
        );
        context.strokeStyle = '#000';
        context.lineWidth = 2;
        context.strokeRect(
          offsetX + col * PREVIEW_BLOCK_SIZE,
          offsetY + row * PREVIEW_BLOCK_SIZE,
          PREVIEW_BLOCK_SIZE,
          PREVIEW_BLOCK_SIZE
        );
      }
    }
  }
}

function collides(piece, offsetX = 0, offsetY = 0) {
  const { shape, x, y } = piece;
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const newX = x + col + offsetX;
        const newY = y + row + offsetY;

        if (newX < 0 || newX >= COLS || newY >= ROWS) {
          return true;
        }

        if (newY >= 0 && board[newY][newX]) {
          return true;
        }
      }
    }
  }
  return false;
}

function merge() {
  const { shape, color, x, y } = currentPiece;
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        if (y + row < 0) {
          endGame();
          return;
        }
        board[y + row][x + col] = color;
      }
    }
  }
}

function rotate() {
  const { shape } = currentPiece;
  const rotated = shape[0].map((_, i) => shape.map(row => row[i]).reverse());
  const previousShape = currentPiece.shape;
  currentPiece.shape = rotated;

  if (collides(currentPiece)) {
    currentPiece.shape = previousShape;
  }
}

function checkLines() {
  linesToClear = [];

  for (let y = ROWS - 1; y >= 0; y--) {
    let complete = true;
    for (let x = 0; x < COLS; x++) {
      if (!board[y][x]) {
        complete = false;
        break;
      }
    }
    if (complete) {
      linesToClear.push(y);
    }
  }

  if (linesToClear.length > 0) {
    isAnimatingClear = true;
    clearAnimationProgress = 0;
  }
}

function clearLines() {
  const linesCleared = linesToClear.length;

  if (linesCleared === 0) {
    combo = 0;
    return;
  }

  // Remove cleared lines
  linesToClear.sort((a, b) => a - b);
  for (let i = linesToClear.length - 1; i >= 0; i--) {
    board.splice(linesToClear[i], 1);
    board.unshift(Array(COLS).fill(0));
  }

  lines += linesCleared;

  // Calculate base score for line clears
  let pointsEarned = 0;
  let isDifficult = false;

  switch(linesCleared) {
    case 1:
      pointsEarned = POINTS.SINGLE;
      break;
    case 2:
      pointsEarned = POINTS.DOUBLE;
      break;
    case 3:
      pointsEarned = POINTS.TRIPLE;
      break;
    case 4:
      pointsEarned = POINTS.TETRIS;
      isDifficult = true;
      break;
  }

  // Apply level multiplier
  pointsEarned *= level;

  // Back-to-back bonus (for consecutive difficult clears like Tetris)
  if (isDifficult && backToBackDifficult) {
    pointsEarned = Math.floor(pointsEarned * 1.5);
    showNotification('Back-to-Back!');
  }
  backToBackDifficult = isDifficult;

  // Combo system - bonus for consecutive line clears
  if (combo > 0) {
    const comboBonus = POINTS.COMBO_MULTIPLIER * combo * level;
    pointsEarned += comboBonus;
    showNotification(`${combo} Combo!`);
  }
  combo++;

  score += pointsEarned;

  // Show clear type notification
  if (linesCleared === 4) {
    showNotification('TETRIS!');
  } else if (linesCleared === 3) {
    showNotification('TRIPLE!');
  } else if (linesCleared === 2) {
    showNotification('DOUBLE!');
  }

  // Level up every 10 lines
  level = Math.floor(lines / 10) + 1;
  dropInterval = Math.max(100, 1000 - (level - 1) * 100);

  updateScore();

  linesToClear = [];
  isAnimatingClear = false;
}

function updateScore() {
  document.getElementById('score').textContent = score;
  document.getElementById('level').textContent = level;
  document.getElementById('lines').textContent = lines;
}

function moveDown() {
  if (!collides(currentPiece, 0, 1)) {
    currentPiece.y++;
    dropCounter = 0;
    // Award soft drop points
    score += POINTS.SOFT_DROP;
    updateScore();
  } else {
    merge();
    checkLines();

    if (linesToClear.length === 0) {
      currentPiece = createPiece();
      aiDecision = null; // Reset AI decision for new piece
      if (collides(currentPiece)) {
        endGame();
      }
    }
  }
}

function moveLeft() {
  if (!collides(currentPiece, -1, 0)) {
    currentPiece.x--;
  }
}

function moveRight() {
  if (!collides(currentPiece, 1, 0)) {
    currentPiece.x++;
  }
}

function hardDrop() {
  let dropDistance = 0;
  while (!collides(currentPiece, 0, 1)) {
    currentPiece.y++;
    dropDistance++;
  }
  score += POINTS.HARD_DROP * dropDistance;
  updateScore();
  merge();
  checkLines();

  if (linesToClear.length === 0) {
    currentPiece = createPiece();
    aiDecision = null; // Reset AI decision for new piece
    if (collides(currentPiece)) {
      endGame();
    }
  }
}

function endGame() {
  gameOver = true;
  document.getElementById('finalScore').textContent = score;
  document.getElementById('gameOver').style.display = 'block';
}

function showNotification(text) {
  const notification = document.getElementById('notification');
  if (!notification) return;

  notification.textContent = text;
  notification.style.display = 'block';
  notification.style.animation = 'none';

  setTimeout(() => {
    notification.style.animation = 'fadeInOut 2s ease-in-out';
  }, 10);

  setTimeout(() => {
    notification.style.display = 'none';
  }, 2000);
}

function restartGame() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  score = 0;
  lines = 0;
  level = 1;
  combo = 0;
  backToBackDifficult = false;
  dropInterval = 1000;
  paused = false;
  gameOver = false;
  currentPiece = createPiece();
  document.getElementById('gameOver').style.display = 'none';
  updateScore();
  requestAnimationFrame(update);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBoard();
  drawPiece();
  drawNextPieces();
}

function update(time = 0) {
  if (gameOver) return;

  if (!paused) {
    const deltaTime = time - lastTime;
    lastTime = time;

    // Handle line clear animation
    if (isAnimatingClear) {
      clearAnimationProgress += deltaTime / 400; // 400ms animation

      if (clearAnimationProgress >= 1) {
        clearLines();
        currentPiece = createPiece();
        aiDecision = null; // Reset AI decision for new piece
        if (collides(currentPiece)) {
          endGame();
        }
      }
    } else {
      dropCounter += deltaTime;
      aiMoveDelay += deltaTime;

      // AI makes moves at controlled speed (150ms delay = 1/3 speed)
      if (aiEnabled && aiMoveDelay > 150) {
        executeAIMove();
        aiMoveDelay = 0;
      }

      if (dropCounter > dropInterval) {
        if (!aiEnabled) {
          moveDown();
        }
        dropCounter = 0;
      }
    }
  }

  draw();
  requestAnimationFrame(update);
}

document.addEventListener('keydown', (e) => {
  if (gameOver || aiEnabled) return;

  switch(e.key) {
    case 'ArrowLeft':
      if (!paused) moveLeft();
      break;
    case 'ArrowRight':
      if (!paused) moveRight();
      break;
    case 'ArrowDown':
      if (!paused) moveDown();
      break;
    case 'ArrowUp':
      if (!paused) rotate();
      break;
    case ' ':
      e.preventDefault();
      if (!paused) hardDrop();
      break;
    case 'p':
    case 'P':
      paused = !paused;
      break;
  }
});

// ==================== AI PLAYER ====================

function cloneBoard(board) {
  return board.map(row => [...row]);
}

function simulatePlacement(board, piece, rotations, targetX) {
  const testPiece = {
    shape: piece.shape,
    color: piece.color,
    x: piece.x,
    y: 0
  };

  // Apply rotations
  for (let i = 0; i < rotations; i++) {
    const rotated = testPiece.shape[0].map((_, idx) =>
      testPiece.shape.map(row => row[idx]).reverse()
    );
    testPiece.shape = rotated;
  }

  testPiece.x = targetX;

  // Drop piece to lowest position
  while (!collides(testPiece, 0, 1)) {
    testPiece.y++;
  }

  // Check if placement is valid
  if (collides(testPiece, 0, 0)) {
    return null;
  }

  // Merge piece into test board
  const testBoard = cloneBoard(board);
  const { shape, x, y } = testPiece;
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col] && y + row >= 0) {
        testBoard[y + row][x + col] = piece.color;
      }
    }
  }

  return { board: testBoard, y: testPiece.y };
}

function evaluateBoard(board) {
  let score = 0;
  let aggregateHeight = 0;
  let completeLines = 0;
  let holes = 0;
  let bumpiness = 0;
  const columnHeights = [];

  // Calculate column heights
  for (let x = 0; x < COLS; x++) {
    let height = 0;
    for (let y = 0; y < ROWS; y++) {
      if (board[y][x]) {
        height = ROWS - y;
        break;
      }
    }
    columnHeights.push(height);
    aggregateHeight += height;
  }

  // Calculate bumpiness (difference between adjacent columns)
  for (let i = 0; i < columnHeights.length - 1; i++) {
    bumpiness += Math.abs(columnHeights[i] - columnHeights[i + 1]);
  }

  // Count complete lines and holes
  for (let y = 0; y < ROWS; y++) {
    let complete = true;
    for (let x = 0; x < COLS; x++) {
      if (!board[y][x]) {
        complete = false;
      }
      // Count holes (empty cells with filled cells above)
      if (!board[y][x]) {
        for (let yAbove = y - 1; yAbove >= 0; yAbove--) {
          if (board[yAbove][x]) {
            holes++;
            break;
          }
        }
      }
    }
    if (complete) completeLines++;
  }

  // Scoring weights (tuned for good performance)
  score += completeLines * 760;      // Prioritize clearing lines
  score -= aggregateHeight * 51;     // Prefer lower height
  score -= holes * 356;              // Heavily penalize holes
  score -= bumpiness * 184;          // Penalize uneven surface

  return score;
}

function findBestMove(board, piece) {
  let bestScore = -Infinity;
  let bestMove = null;

  // Try all rotations (0-3)
  for (let rotation = 0; rotation < 4; rotation++) {
    const testPiece = {
      shape: piece.shape,
      color: piece.color,
      x: 0,
      y: 0
    };

    // Apply rotation
    for (let i = 0; i < rotation; i++) {
      const rotated = testPiece.shape[0].map((_, idx) =>
        testPiece.shape.map(row => row[idx]).reverse()
      );
      testPiece.shape = rotated;
    }

    const pieceWidth = testPiece.shape[0].length;

    // Try all valid x positions
    for (let x = -pieceWidth + 1; x < COLS; x++) {
      const result = simulatePlacement(board, { ...piece, shape: testPiece.shape }, 0, x);

      if (result) {
        let score = evaluateBoard(result.board);

        // Look ahead: consider next piece placement
        if (nextPieces.length > 0) {
          const nextPieceScore = evaluateNextPiece(result.board, nextPieces[0]);
          score += nextPieceScore * 0.3; // Weight next piece consideration at 30%
        }

        if (score > bestScore) {
          bestScore = score;
          bestMove = { rotation, x, finalY: result.y };
        }
      }
    }
  }

  return bestMove;
}

function evaluateNextPiece(board, nextPieceData) {
  let bestNextScore = -Infinity;

  // Try all rotations and positions for next piece
  for (let rotation = 0; rotation < 4; rotation++) {
    let testShape = nextPieceData.shape;

    // Apply rotation
    for (let i = 0; i < rotation; i++) {
      testShape = testShape[0].map((_, idx) =>
        testShape.map(row => row[idx]).reverse()
      );
    }

    const pieceWidth = testShape[0].length;

    // Try all valid x positions
    for (let x = -pieceWidth + 1; x < COLS; x++) {
      const nextPiece = {
        shape: testShape,
        color: nextPieceData.color,
        x: x,
        y: 0
      };

      const result = simulatePlacement(board, nextPiece, 0, x);

      if (result) {
        const score = evaluateBoard(result.board);
        if (score > bestNextScore) {
          bestNextScore = score;
        }
      }
    }
  }

  return bestNextScore === -Infinity ? -1000 : bestNextScore;
}

function executeAIMove() {
  if (!aiDecision) {
    aiDecision = findBestMove(board, currentPiece);
    if (!aiDecision) {
      // If no valid move found, game over
      endGame();
      return;
    }
  }

  // Rotate piece
  const currentRotations = countRotations(currentPiece.shape);
  if (currentRotations < aiDecision.rotation) {
    rotate();
    return;
  }

  // Move piece horizontally
  if (currentPiece.x < aiDecision.x) {
    moveRight();
    return;
  } else if (currentPiece.x > aiDecision.x) {
    moveLeft();
    return;
  }

  // Once in position, hard drop
  hardDrop();
  aiDecision = null;
}

function countRotations(shape) {
  const original = SHAPES.find(s => JSON.stringify(s) === JSON.stringify(shape));
  if (original) return 0;

  for (let i = 1; i <= 3; i++) {
    let testShape = SHAPES.find(s => {
      let rotated = s;
      for (let j = 0; j < i; j++) {
        rotated = rotated[0].map((_, idx) => rotated.map(row => row[idx]).reverse());
      }
      return JSON.stringify(rotated) === JSON.stringify(shape);
    });
    if (testShape) return i;
  }
  return 0;
}

function toggleAI() {
  aiEnabled = !aiEnabled;
  const button = document.getElementById('aiToggle');
  const status = document.getElementById('aiStatus');

  if (aiEnabled) {
    button.textContent = 'Disable AI';
    button.classList.add('active');
    status.style.display = 'block';
    aiDecision = null;
  } else {
    button.textContent = 'Enable AI';
    button.classList.remove('active');
    status.style.display = 'none';
  }
}

currentPiece = createPiece();
updateScore();
update();
