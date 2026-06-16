// app.js - инициализация и связывание событий
// Настройка обработчиков событий
function setupEventListeners() {
  // Навигация между экранами
  DOM.startBtn.addEventListener('click', showPlayersScreen);
  DOM.showHistoryStartBtn.addEventListener('click', showHistoryScreen);
  DOM.backToStartBtn.addEventListener('click', showStartScreen);
  DOM.exitToStartGameBtn.addEventListener('click', showStartScreen);
  DOM.closeEndToStartBtn.addEventListener('click', showStartScreen);
  DOM.closeHistoryBtn.addEventListener('click', showStartScreen);

  // Начало игры
  DOM.confirmStartBtn.addEventListener('click', async function() {
    let p1 = DOM.player1Input.value.trim();
    let p2 = DOM.player2Input.value.trim();
    if (DOM.player1Select.value) p1 = DOM.player1Select.value;
    if (DOM.player2Select.value) p2 = DOM.player2Select.value;
    
    if (!p1 || !p2) {
      alert('Пожалуйста, введите или выберите имена обоих игроков.');
      return;
    }
    
    try {
      await registerPlayerNames([p1, p2]);
      if (startNewMatch(p1, p2)) {
        showGameScreen();
      }
    } catch (error) {
      alert('Ошибка сохранения игроков: ' + error.message);
    }
  });

  // Обработка кликов по клеткам поля
  DOM.boardContainer.addEventListener('click', async function(e) {
    const cell = e.target.closest('.cell');
    if (!cell) return;
    
    const index = parseInt(cell.dataset.index);
    const result = makeMove(index);
    
    if (result === null) return;
    
    renderBoard();
    
    if (result.type === 'win') {
      try {
        await addMatchToHistory(result.winner, 
          activeMatch.player1.name, 
          activeMatch.player2.name);
        showEndScreen(`ПОБЕДИТЕЛЬ: ${escapeHtml(result.winner)}`);
      } catch (error) {
        alert('Ошибка сохранения результата');
      }
    } else if (result.type === 'draw') {
      try {
        await addMatchToHistory(result.winner, 
          activeMatch.player1.name, 
          activeMatch.player2.name);
        showEndScreen(`НИЧЬЯ<br><span style="font-size:1rem;">${escapeHtml(activeMatch.player1.name)} (${activeMatch.player1.symbol}) vs ${escapeHtml(activeMatch.player2.name)} (${activeMatch.player2.symbol})</span>`);
      } catch (error) {
        alert('Ошибка сохранения результата');
      }
    } else {
      updateTurnDisplay();
    }
  });

  // Сдача игры
  DOM.surrenderBtn.addEventListener('click', async function() {
    const result = surrenderGame();
    if (result === null) {
      alert('Нет активной игры для сдачи.');
      return;
    }
    
    try {
      await addMatchToHistory(result.winner, 
        activeMatch.player1.name, 
        activeMatch.player2.name);
      showEndScreen(`ПОБЕДИТЕЛЬ (сдача): ${escapeHtml(result.winner)}`);
    } catch (error) {
      alert('Ошибка сохранения результата');
    }
  });

  // Новая игра после окончания
  DOM.newGameAfterEndBtn.addEventListener('click', showPlayersScreen);

  // Очистка истории
  DOM.clearHistoryBtn.addEventListener('click', async function() {
    if (confirm('Удалить все записи о завершённых играх?')) {
      try {
        await clearHistory();
        await renderHistory();
        alert('История очищена.');
      } catch (error) {
        alert('Ошибка очистки истории');
      }
    }
  });

  // Связывание select с input
  DOM.player1Select.addEventListener('change', function(e) {
    if (e.target.value) DOM.player1Input.value = e.target.value;
  });
  DOM.player2Select.addEventListener('change', function(e) {
    if (e.target.value) DOM.player2Input.value = e.target.value;
  });
}

// Инициализация приложения
async function init() {
  await initUI();
  setupEventListeners();
  showStartScreen();
}

// Запуск приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', init);