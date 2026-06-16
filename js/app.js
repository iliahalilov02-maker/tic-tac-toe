// app.js - инициализация и связывание событий
//Обработчики событий
function setupEventListeners() {
  // Навигация
  DOM.startBtn.addEventListener('click', showPlayersScreen);
  DOM.showHistoryStartBtn.addEventListener('click', showHistoryScreen);
  DOM.backToStartBtn.addEventListener('click', showStartScreen);
  DOM.exitToStartGameBtn.addEventListener('click', showStartScreen);
  DOM.closeEndToStartBtn.addEventListener('click', showStartScreen);
  DOM.closeHistoryBtn.addEventListener('click', () => {
    if (!DOM.startScreen.classList.contains('hidden')) {
      showStartScreen();
    } else {
      showStartScreen();
    }
  });

  // Начать игру
  DOM.confirmStartBtn.addEventListener('click', function() {
    let p1 = DOM.player1Input.value.trim();
    let p2 = DOM.player2Input.value.trim();
    if (DOM.player1Select.value) p1 = DOM.player1Select.value;
    if (DOM.player2Select.value) p2 = DOM.player2Select.value;
    
    if (!p1 || !p2) {
      alert('Пожалуйста, введите или выберите имена обоих игроков.');
      return;
    }
    
    if (startNewMatch(p1, p2)) {
      showGameScreen();
    }
  });

  // Игровые действия
  DOM.boardContainer.addEventListener('click', function(e) {
    const cell = e.target.closest('.cell');
    if (!cell) return;
    
    const index = parseInt(cell.dataset.index);
    const result = makeMove(index);
    
    if (result === null) return;
    
    renderBoard();
    
    if (result.type === 'win') {
      addMatchToHistory(result.winner, 
        activeMatch.player1.name, 
        activeMatch.player2.name);
      showEndScreen(`ПОБЕДИТЕЛЬ: ${escapeHtml(result.winner)}`);
    } else if (result.type === 'draw') {
      addMatchToHistory(result.winner, 
        activeMatch.player1.name, 
        activeMatch.player2.name);
      showEndScreen(`НИЧЬЯ<br><span style="font-size:1rem;">${escapeHtml(activeMatch.player1.name)} (${activeMatch.player1.symbol}) vs ${escapeHtml(activeMatch.player2.name)} (${activeMatch.player2.symbol})</span>`);
    } else {
      updateTurnDisplay();
    }
  });

  // Сдача
  DOM.surrenderBtn.addEventListener('click', function() {
    const result = surrenderGame();
    if (result === null) {
      alert('Нет активной игры для сдачи.');
      return;
    }
    
    addMatchToHistory(result.winner, 
      activeMatch.player1.name, 
      activeMatch.player2.name);
    showEndScreen(`ПОБЕДИТЕЛЬ (сдача): ${escapeHtml(result.winner)}`);
  });

  // Новая игра после окончания
  DOM.newGameAfterEndBtn.addEventListener('click', showPlayersScreen);

  // Очистка истории
  DOM.clearHistoryBtn.addEventListener('click', function() {
    if (confirm('Удалить все записи о завершённых играх?')) {
      clearHistory();
      renderHistory();
      alert('История очищена.');
    }
  });

  // Связка select -> input
  DOM.player1Select.addEventListener('change', function(e) {
    if (e.target.value) DOM.player1Input.value = e.target.value;
  });
  DOM.player2Select.addEventListener('change', function(e) {
    if (e.target.value) DOM.player2Input.value = e.target.value;
  });
}

// Инициализация 
function init() {
  loadGameData();
  refreshDropdowns();
  renderHistory();
  setupEventListeners();
  showStartScreen();
}

// Запуск приложения
document.addEventListener('DOMContentLoaded', init);
