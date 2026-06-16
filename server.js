const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Путь к файлу для хранения данных (серверная часть)
const DATA_FILE = path.join(__dirname, 'data.json');

// Инициализация файла данных если его нет
function initDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
      players: [],
      history: []
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
  }
}

initDataFile();

// Функция чтения данных
function readData() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Ошибка чтения данных:', error);
    return { players: [], history: [] };
  }
}

// Функция записи данных
function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Ошибка записи данных:', error);
    return false;
  }
}

// API РОУТЫ 

// Получение всех данных (игроки + история)
app.get('/api/data', (req, res) => {
  const data = readData();
  res.json(data);
});

// Сохранение данных (игроки + история)
app.post('/api/data', (req, res) => {
  const { players, history } = req.body;
  
  // Валидация
  if (!players || !history) {
    return res.status(400).json({ error: 'Неверный формат данных' });
  }
  
  const data = { players, history };
  const success = writeData(data);
  
  if (success) {
    res.json({ success: true, message: 'Данные сохранены' });
  } else {
    res.status(500).json({ error: 'Ошибка сохранения данных' });
  }
});

// Получение списка игроков
app.get('/api/players', (req, res) => {
  const data = readData();
  res.json({ players: data.players });
});

// Добавление игроков
app.post('/api/players', (req, res) => {
  const { players } = req.body;
  if (!players || !Array.isArray(players)) {
    return res.status(400).json({ error: 'Неверный формат данных' });
  }
  
  const data = readData();
  const existingPlayers = new Set(data.players);
  
  players.forEach(player => {
    if (player.trim()) {
      existingPlayers.add(player.trim());
    }
  });
  
  data.players = Array.from(existingPlayers);
  const success = writeData(data);
  
  if (success) {
    res.json({ success: true, players: data.players });
  } else {
    res.status(500).json({ error: 'Ошибка сохранения игроков' });
  }
});

// Получение истории игр
app.get('/api/history', (req, res) => {
  const data = readData();
  res.json({ history: data.history });
});

// Добавление записи в историю
app.post('/api/history', (req, res) => {
  const { record } = req.body;
  if (!record || !record.winnerName || !record.player1Name || !record.player2Name) {
    return res.status(400).json({ error: 'Неверный формат записи' });
  }
  
  const data = readData();
  data.history.unshift(record);
  
  // Ограничиваем историю 40 записями
  if (data.history.length > 40) {
    data.history = data.history.slice(0, 40);
  }
  
  const success = writeData(data);
  
  if (success) {
    res.json({ success: true, history: data.history });
  } else {
    res.status(500).json({ error: 'Ошибка сохранения истории' });
  }
});

// Очистка истории
app.delete('/api/history', (req, res) => {
  const data = readData();
  data.history = [];
  const success = writeData(data);
  
  if (success) {
    res.json({ success: true, message: 'История очищена' });
  } else {
    res.status(500).json({ error: 'Ошибка очистки истории' });
  }
});

// Все остальные роуты отдаём index.html (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
  console.log(`Для игры откройте в браузере: http://localhost:${PORT}`);
});