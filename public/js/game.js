// game.js: игровая логика крестиков ноликов

// Текущее состояние игры
let activeMatch = {
  isActive: false,
  player1: { name: '', symbol: '' },
  player2: { name: '', symbol: '' },
  currentTurn: null,
  boardState: ['', '', '', '', '', '', '', '', ''],
  isFinished: false
};

// Проверка победной комбинации
function checkWinner(board, symbol) {
  const lines = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];
  return lines.some(line => line.every(idx => board[idx] === symbol));
}

// Проверка заполненности поля
function isBoardFull(board) {
  return board.every(cell => cell !== '');
}

// Старт нового матча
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

  // Случайное распределение символов X и O
  const symbols = ['X', 'O'];
  const shuffledSymbols = [...symbols];
  for (let i = shuffledSymbols.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledSymbols[i], shuffledSymbols[j]] = [shuffledSymbols[j], shuffledSymbols[i]];
  }

  const player1Obj = { name: trimmed1, symbol: shuffledSymbols[0] };
  const player2Obj = { name: trimmed2, symbol: shuffledSymbols[1] };
  
  // Случайный выбор, кто ходит первым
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

// Обработка хода
function makeMove(index) {
  if (!activeMatch.isActive || activeMatch.isFinished) return null;
  if (activeMatch.boardState[index] !== '') return null;

  const currentPlayer = activeMatch.currentTurn;
  activeMatch.boardState[index] = currentPlayer.symbol;

  // Проверка на победу
  if (checkWinner(activeMatch.boardState, currentPlayer.symbol)) {
    activeMatch.isFinished = true;
    activeMatch.isActive = false;
    return { type: 'win', winner: currentPlayer.name };
  }

  // Проверка на ничью
  if (isBoardFull(activeMatch.boardState)) {
    activeMatch.isFinished = true;
    activeMatch.isActive = false;
    return { type: 'draw', winner: `Ничья (${activeMatch.player1.name} / ${activeMatch.player2.name})` };
  }

  // Переключение хода на другого игрока
  activeMatch.currentTurn = 
    (activeMatch.currentTurn === activeMatch.player1) 
      ? activeMatch.player2 
      : activeMatch.player1;

  return { type: 'continue', nextPlayer: activeMatch.currentTurn };
}

// Получение текущего состояния игры
function getGameState() {
  return {
    ...activeMatch,
    boardState: [...activeMatch.boardState]
  };
}

// Сдача игры
function surrenderGame() {
  if (!activeMatch.isActive || activeMatch.isFinished) return null;
  
  const current = activeMatch.currentTurn;
  const opponent = (current === activeMatch.player1) ? activeMatch.player2 : activeMatch.player1;
  
  activeMatch.isFinished = true;
  activeMatch.isActive = false;
  
  return { winner: opponent.name };
}

// Сброс игры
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