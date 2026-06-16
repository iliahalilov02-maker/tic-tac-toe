// storage.js - работа с локальным хранилищем

const STORAGE_KEYS = {
  PLAYERS: 'ttt_players',
  HISTORY: 'ttt_history'
};

// Глобальные хранилища
let knownPlayersSet = new Set();
let gameHistory = [];

// Загрузка и сохранение 
function loadGameData() {
  const storedPlayers = localStorage.getItem(STORAGE_KEYS.PLAYERS);
  if (storedPlayers) {
    const arr = JSON.parse(storedPlayers);
    knownPlayersSet.clear();
    arr.forEach(name => knownPlayersSet.add(name));
  }

  const storedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
  if (storedHistory) {
    gameHistory = JSON.parse(storedHistory);
  } else {
    gameHistory = [];
  }
}

function saveGameData() {
  const playersArray = Array.from(knownPlayersSet);
  localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(playersArray));
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(gameHistory));
}

// Работа с игроками 
function registerPlayerNames(nameA, nameB) {
  if (nameA.trim()) knownPlayersSet.add(nameA.trim());
  if (nameB.trim()) knownPlayersSet.add(nameB.trim());
  saveGameData();
}

function getKnownPlayers() {
  return Array.from(knownPlayersSet).sort();
}

// Работа с историей 
function addMatchToHistory(winnerDisplayName, p1name, p2name) {
  const now = new Date();
  const formattedDate = 
    `${now.getDate().toString().padStart(2,'0')}.${(now.getMonth()+1).toString().padStart(2,'0')}.${now.getFullYear()} ` +
    `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
  
  gameHistory.unshift({
    winnerName: winnerDisplayName,
    player1Name: p1name,
    player2Name: p2name,
    dateTime: formattedDate
  });
  
  if (gameHistory.length > 40) gameHistory.pop();
  saveGameData();
}

function clearHistory() {
  gameHistory = [];
  saveGameData();
}

function getHistory() {
  return gameHistory;
}