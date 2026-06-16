// game.js - логика игры крестики-нолики

// Текущее состояние игры
let activeMatch = {
  isActive: false,
  player1: { name: '', symbol: '' },
  player2: { name: '', symbol: '' },
  currentTurn: null,
  boardState: ['', '', '', '', '', '', '', '', ''],
  isFinished: false
};

// Проверка победы 
function checkWinner(board, symbol) {
  const lines = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];
  return lines.some(line => line.every(idx => board[idx] === symbol));
}

function isBoardFull(board) {
  return board.every(cell => cell !== '');
}

// Управление игрой 
function startNewMatch(name1, name2) {
  const trimmed1 = name1.trim();
  const trimmed2 = name2.trim();
  
  if (trimmed1 === '' || trimmed2 === '') {
    alert('Ошибка: имена игроков не могут быть пустыми.');
    return false;
  }
  if (trimmed1 === trimmed2) {
    alert('Ошибка: имена игроков должны различаться.');
    return false;
  }

  registerPlayerNames(trimmed1, trimmed2);

  // Случайное распределение символов
  const symbols = ['X', 'O'];
  const shuffledSymbols = [...symbols];
  for (let i = shuffledSymbols.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledSymbols[i], shuffledSymbols[j]] = [shuffledSymbols[j], shuffledSymbols[i]];
  }

  const player1Obj = { name: trimmed1, symbol: shuffledSymbols[0] };
  const player2Obj = { name: trimmed2, symbol: shuffledSymbols[1] };
  
  // Случайный порядок хода
  const firstPlayer = Math.random() < 0.5 ? player1Obj : player2Obj;

  activeMatch = {
    isActive: true,
    player1: player1Obj,
    player2: player2Obj,
    currentTurn: firstPlayer,
    boardState: ['', '', '', '', '', '', '', '', ''],
    isFinished: false
  };

  return true;
}

function makeMove(index) {
  if (!activeMatch.isActive || activeMatch.isFinished) return null;
  if (activeMatch.boardState[index] !== '') return null;

  const currentPlayer = activeMatch.currentTurn;
  activeMatch.boardState[index] = currentPlayer.symbol;

  // Проверка победы
  if (checkWinner(activeMatch.boardState, currentPlayer.symbol)) {
    activeMatch.isFinished = true;
    activeMatch.isActive = false;
    return { type: 'win', winner: currentPlayer.name };
  }

  // Проверка ничьи
  if (isBoardFull(activeMatch.boardState)) {
    activeMatch.isFinished = true;
    activeMatch.isActive = false;
    return { type: 'draw', winner: `Ничья (${activeMatch.player1.name} / ${activeMatch.player2.name})` };
  }

  // Смена хода
  activeMatch.currentTurn = 
    (activeMatch.currentTurn === activeMatch.player1) 
      ? activeMatch.player2 
      : activeMatch.player1;

  return { type: 'continue', nextPlayer: activeMatch.currentTurn };
}

function getGameState() {
  return {
    ...activeMatch,
    boardState: [...activeMatch.boardState]
  };
}

function surrenderGame() {
  if (!activeMatch.isActive || activeMatch.isFinished) return null;
  
  const current = activeMatch.currentTurn;
  const opponent = (current === activeMatch.player1) ? activeMatch.player2 : activeMatch.player1;
  
  activeMatch.isFinished = true;
  activeMatch.isActive = false;
  
  return { winner: opponent.name };
}

function resetGame() {
  activeMatch = {
    isActive: false,
    player1: { name: '', symbol: '' },
    player2: { name: '', symbol: '' },
    currentTurn: null,
    boardState: ['', '', '', '', '', '', '', '', ''],
    isFinished: false
  };
}