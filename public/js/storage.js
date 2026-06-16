// storage.js: взаимодействие с сервером через API

const API_BASE = '/api';

// Отправка запроса к серверу
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Ошибка сервера');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Ошибка API:', error);
    throw error;
  }
}

// Загрузка списка игроков
async function loadPlayers() {
  try {
    const data = await apiRequest('/players');
    return data.players || [];
  } catch (error) {
    console.error('Ошибка загрузки игроков:', error);
    return [];
  }
}

// Сохранение списка игроков
async function savePlayers(players) {
  try {
    const data = await apiRequest('/players', {
      method: 'POST',
      body: JSON.stringify({ players })
    });
    return data.players || [];
  } catch (error) {
    console.error('Ошибка сохранения игроков:', error);
    throw error;
  }
}

// Регистрация новых имён игроков
async function registerPlayerNames(playerNames) {
  const currentPlayers = await loadPlayers();
  const allPlayers = new Set(currentPlayers);
  playerNames.forEach(name => {
    if (name.trim()) allPlayers.add(name.trim());
  });
  return await savePlayers(Array.from(allPlayers));
}

// Загрузка истории игр
async function loadHistory() {
  try {
    const data = await apiRequest('/history');
    return data.history || [];
  } catch (error) {
    console.error('Ошибка загрузки истории:', error);
    return [];
  }
}

// Добавление записи в историю
async function addMatchToHistory(winnerDisplayName, p1name, p2name) {
  try {
    const now = new Date();
    const formattedDate = 
      `${now.getDate().toString().padStart(2,'0')}.${(now.getMonth()+1).toString().padStart(2,'0')}.${now.getFullYear()} ` +
      `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
    
    const record = {
      winnerName: winnerDisplayName,
      player1Name: p1name,
      player2Name: p2name,
      dateTime: formattedDate
    };
    
    const data = await apiRequest('/history', {
      method: 'POST',
      body: JSON.stringify({ record })
    });
    
    return data.history || [];
  } catch (error) {
    console.error('Ошибка сохранения истории:', error);
    throw error;
  }
}

// Очистка истории
async function clearHistory() {
  try {
    await apiRequest('/history', {
      method: 'DELETE'
    });
    return true;
  } catch (error) {
    console.error('Ошибка очистки истории:', error);
    throw error;
  }
}

// Загрузка всех данных
async function loadAllData() {
  try {
    const data = await apiRequest('/data');
    return data;
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
    return { players: [], history: [] };
  }
}