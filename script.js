const board = document.getElementById("board");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const toggleMode = document.getElementById("toggleMode");
const themeToggle = document.getElementById("themeToggle");

const playerScoreDisplay = document.getElementById("playerScore");
const aiScoreDisplay = document.getElementById("aiScore");

const clickSound = document.getElementById("clickSound");
const winSound = document.getElementById("winSound");
const drawSound = document.getElementById("drawSound");

let cells;
let boardState;
let currentPlayer;
let gameActive = true;
let vsAI = false;
let currentTheme = 'dark';

let scores = JSON.parse(localStorage.getItem('scores')) || { player: 0, ai: 0 };

function updateScoresDisplay() {
  playerScoreDisplay.textContent = `X: ${scores.player}`;
  aiScoreDisplay.textContent = `O: ${scores.ai}`;
}

function createBoard() {
  board.innerHTML = "";
  boardState = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;
  statusText.textContent = `Player X's turn`;

  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    cell.dataset.index = i;
    board.appendChild(cell);
  }

  cells = document.querySelectorAll(".cell");
  cells.forEach((cell) => cell.addEventListener("click", handleMove));
}

function handleMove(e) {
  const index = e.target.dataset.index;
  if (!gameActive || boardState[index] !== "") return;

  makeMove(index, currentPlayer);
  clickSound.play();

  if (checkWin(currentPlayer)) {
    statusText.textContent = `Player ${currentPlayer} wins!`;
    winSound.play();
    updateScore(currentPlayer);
    gameActive = false;
    highlightWinningLine(currentPlayer);  // Highlight the winning line
    return;
  }

  if (isDraw()) {
    statusText.textContent = "It's a draw!";
    drawSound.play();
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";

  if (vsAI && currentPlayer === "O") {
    setTimeout(() => {
      const bestMove = getBestMove(boardState);
      makeMove(bestMove, "O");
      clickSound.play();

      if (checkWin("O")) {
        statusText.textContent = "AI wins!";
        winSound.play();
        updateScore("O");
        gameActive = false;
      } else if (isDraw()) {
        statusText.textContent = "It's a draw!";
        drawSound.play();
        gameActive = false;
      } else {
        currentPlayer = "X";
        statusText.textContent = "Your turn (X)";
      }
    }, 400);
  } else {
    statusText.textContent = `Player ${currentPlayer}'s turn`;
  }
}

function makeMove(index, player) {
  boardState[index] = player;
  cells[index].textContent = player;
  cells[index].classList.add("taken");
}

function checkWin(player) {
  const wins = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  return wins.some(combo => combo.every(i => boardState[i] === player));
}

function isDraw() {
  return boardState.every(cell => cell !== "");
}

function updateScore(winner) {
  if (vsAI) {
    if (winner === "X") scores.player++;
    else scores.ai++;
  } else {
    if (winner === "X") scores.player++;
    else scores.ai++;
  }
  localStorage.setItem('scores', JSON.stringify(scores));
  updateScoresDisplay();
}

function getBestMove(state) {
  let bestScore = -Infinity;
  let move;
  for (let i = 0; i < 9; i++) {
    if (state[i] === "") {
      state[i] = "O";
      let score = minimax(state, 0, false);
      state[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(state, depth, isMaximizing) {
  if (checkWin("O")) return 10 - depth;
  if (checkWin("X")) return depth - 10;
  if (isDraw()) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === "") {
        state[i] = "O";
        best = Math.max(best, minimax(state, depth + 1, false));
        state[i] = "";
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === "") {
        state[i] = "X";
        best = Math.min(best, minimax(state, depth + 1, true));
        state[i] = "";
      }
    }
    return best;
  }
}

function highlightWinningLine(player) {
  const wins = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  
  const winCombo = wins.find(combo => combo.every(i => boardState[i] === player));
  
  if (winCombo) {
    winCombo.forEach(index => {
      cells[index].classList.add("winner");
    });
  }
}

themeToggle.addEventListener("change", () => {
  document.body.classList.toggle('light-mode');
  currentTheme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
});

restartBtn.addEventListener("click", createBoard);

toggleMode.addEventListener("change", () => {
  vsAI = toggleMode.checked;
  scores = { player: 0, ai: 0 };
  localStorage.setItem('scores', JSON.stringify(scores));
  updateScoresDisplay();
  createBoard();
});

// Start game
createBoard();
updateScoresDisplay();
