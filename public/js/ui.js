// ui.js - управление пользовательским интерфейсом

// DOM элементы
const DOM = {
  startScreen: document.getElementById('startScreen'),
  playersScreen: document.getElementById('playersScreen'),
  gameScreen: document.getElementById('gameScreen'),
  endGameScreen: document.getElementById('endGameScreen'),
  historyScreen: document.getElementById('historyScreen'),
  
  player1Input: document.getElementById('player1NameInput'),
  player2Input: document.getElementById('player2NameInput'),
  player1Select: document.getElementById('player1SelectHistory'),
  player2Select: document.getElementById('player2SelectHistory'),
  
  boardContainer: document.getElementById('boardContainer'),
  turnInfoPanel: document.getElementById('turnInfoPanel'),
  endGameMessage: document.getElementById('endGameMessage'),
  historyList: document.getElementById('historyListContainer'),
  
  startBtn: document.getElementById('startInitBtn'),
  showHistoryStartBtn: document.getElementById('showHistoryFromStartBtn'),
  confirmStartBtn: document.getElementById('confirmStartGameBtn'),
  backToStartBtn: document.getElementById('backToStartFromPlayersBtn'),
  surrenderBtn: document.getElementById('surrenderGameBtn'),
  exitToStartGameBtn: document.getElementById('exitToStartFromGameBtn'),
  newGameAfterEndBtn: document.getElementById('newGameAfterEndBtn'),
  closeEndToStartBtn: document.getElementById('closeEndToStartBtn'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn'),
  closeHistoryBtn: document.getElementById('closeHistoryBtn')
};

// Глобальные переменные
let knownPlayers = [];
let gameHistory = [];

// Переключение экранов
function showScreen(screenId) {
  const screens = [
    DOM.startScreen, DOM.playersScreen, DOM.gameScreen, 
    DOM.endGameScreen, DOM.historyScreen
  ];
  screens.forEach(s => s.classList.add('hidden'));
  document.getElementById(screenId).classList.remove('hidden');
}

// Показать стартовый экран
function showStartScreen() {
  showScreen('startScreen');
  resetGame();
}

// Показать экран ввода игроков
function showPlayersScreen() {
  refreshDropdowns();
  DOM.player1Input.value = '';
  DOM.player2Input.value = '';
  DOM.player1Select.value = '';
  DOM.player2Select.value = '';
  showScreen('playersScreen');
}

// Показать игровой экран
function showGameScreen() {
  renderBoard();
  updateTurnDisplay();
  showScreen('gameScreen');
}

// Показать экран окончания игры
function showEndScreen(message) {
  DOM.endGameMessage.innerHTML = message;
  showScreen('endGameScreen');
}

// Показать экран истории
function showHistoryScreen() {
  renderHistory();
  showScreen('historyScreen');
}

// Обновление выпадающих списков с именами игроков
async function refreshDropdowns() {
  try {
    knownPlayers = await loadPlayers();
    let options1 = '<option value="">выберите из ранее введённых</option>';
    let options2 = '<option value="">выберите из ранее введённых</option>';
    
    for (let name of knownPlayers) {
      const escaped = escapeHtml(name);
      options1 += `<option value="${escaped}">${escaped}</option>`;
      options2 += `<option value="${escaped}">${escaped}</option>`;
    }
    
    DOM.player1Select.innerHTML = options1;
    DOM.player2Select.innerHTML = options2;
  } catch (error) {
    console.error('Ошибка обновления списка игроков:', error);
  }
}

// Отрисовка игрового поля
function renderBoard() {
  const state = getGameState();
  DOM.boardContainer.innerHTML = '';
  
  for (let i = 0; i < 9; i++) {
    const cellValue = state.boardState[i];
    const cell = document.createElement('div');
    cell.classList.add('cell');
    
    if (cellValue === 'X') cell.classList.add('x-symbol');
    if (cellValue === 'O') cell.classList.add('o-symbol');
    
    cell.textContent = cellValue;
    cell.dataset.index = i;
    DOM.boardContainer.appendChild(cell);
  }
}

// Обновление информации о ходе
function updateTurnDisplay() {
  const state = getGameState();
  if (!state.isActive) {
    DOM.turnInfoPanel.innerHTML = `<span>Игра не активна</span>`;
    return;
  }
  
  const curr = state.currentTurn;
  DOM.turnInfoPanel.innerHTML = `
    <span>Сейчас ходит:</span>
    <span class="current-badge">${escapeHtml(curr.name)} [${curr.symbol}]</span>
  `;
}

// Отрисовка истории игр
async function renderHistory() {
  try {
    gameHistory = await loadHistory();
    if (gameHistory.length === 0) {
      DOM.historyList.innerHTML = '<div class="empty-history">Нет завершённых партий</div>';
      return;
    }
    
    let html = '';
    for (let record of gameHistory) {
      html += `
        <div class="history-record">
          <span><strong>${escapeHtml(record.winnerName)}</strong> победил</span>
          <span>${escapeHtml(record.player1Name)} vs ${escapeHtml(record.player2Name)}</span>
          <span style="font-size:0.7rem;">${escapeHtml(record.dateTime)}</span>
        </div>
      `;
    }
    DOM.historyList.innerHTML = html;
  } catch (error) {
    DOM.historyList.innerHTML = '<div class="empty-history">Ошибка загрузки истории</div>';
  }
}

// Экранирование HTML символов
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// Инициализация UI
async function initUI() {
  try {
    await refreshDropdowns();
    await renderHistory();
  } catch (error) {
    console.error('Ошибка инициализации UI:', error);
  }
}