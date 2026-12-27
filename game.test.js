// Подключаем встроенный инструмент проверок Node.js и наши чистые функции из game.js
const assert = require('node:assert/strict');
const { getNextDirection, getFreeFoodPosition, stepGame } = require('./game.js');

// Вспомогательная функция: запускает один тест и красиво пишет результат в терминал
function runTest(name, testFn) {
  try {
    testFn();
    console.log('✅ ПРОЙДЕН:', name);
  } catch (error) {
    console.error('❌ ПРОВАЛЕН:', name);
    console.error(error.message);
    process.exitCode = 1; // помечаем для терминала, что есть ошибка
  }
}

// Тест 1: Обычный шаг змейки вперёд без еды и препятствий
runTest('1. Обычный шаг двигает голову вперёд и подтягивает хвост', () => {
  const initialState = {
    fieldSize: 20,
    snake: [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }],
    food: { x: 10, y: 5 },
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    score: 0,
    gameState: 'playing'
  };

  const nextState = stepGame(initialState);

  // Проверяем, что змейка сдвинулась на 1 клетку вправо, а длина осталась 3
  assert.deepEqual(nextState.snake, [
    { x: 6, y: 5 },
    { x: 5, y: 5 },
    { x: 4, y: 5 }
  ]);
  assert.equal(nextState.score, 0);
  assert.equal(nextState.gameState, 'playing');
  assert.equal(nextState.ateFood, false);
});

// Тест 2: Поедание еды увеличивает длину змейки и счёт
runTest('2. Поедание еды растит змейку и прибавляет очко', () => {
  const initialState = {
    fieldSize: 20,
    snake: [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }],
    food: { x: 6, y: 5 }, // еда стоит прямо перед головой!
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    score: 0,
    gameState: 'playing'
  };

  const nextState = stepGame(initialState);

  // Длина должна стать 4 (хвост {3, 5} не удалился!)
  assert.equal(nextState.snake.length, 4);
  assert.deepEqual(nextState.snake[0], { x: 6, y: 5 });
  assert.equal(nextState.score, 1);
  assert.equal(nextState.ateFood, true);
});
// Тест 3: Столкновение со стеной завершает игру
runTest('3. Столкновение со стеной переводит игру в gameover', () => {
  const initialState = {
    fieldSize: 20,
    snake: [{ x: 20, y: 5 }, { x: 19, y: 5 }, { x: 18, y: 5 }], // голова у самой правой стены
    food: { x: 10, y: 5 },
    direction: { x: 1, y: 0 }, // движется вправо, прямо в стену
    nextDirection: { x: 1, y: 0 },
    score: 3,
    gameState: 'playing'
  };

  const nextState = stepGame(initialState);

  assert.equal(nextState.gameState, 'gameover');
});

// Тест 4: Столкновение с собственным телом завершает игру
runTest('4. Столкновение с телом переводит игру в gameover', () => {
  // Змейка свернулась петлёй: голова на (5, 5), идёт вверх на (5, 6), где уже лежит её тело
  const initialState = {
    fieldSize: 20,
    snake: [
      { x: 5, y: 5 }, // голова
      { x: 6, y: 5 },
      { x: 6, y: 6 },
      { x: 5, y: 6 }, // сюда врежется голова
      { x: 4, y: 6 }  // кончик хвоста
    ],
    food: { x: 1, y: 1 },
    direction: { x: 0, y: 1 }, // движется вверх
    nextDirection: { x: 0, y: 1 },
    score: 2,
    gameState: 'playing'
  };

  const nextState = stepGame(initialState);

  assert.equal(nextState.gameState, 'gameover');
});

// Тест 5: Запрет разворота на 180 градусов
runTest('5. Запрет разворота на 180 градусов сохраняет прежнее направление', () => {
  const initialState = {
    fieldSize: 20,
    snake: [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }],
    food: { x: 10, y: 5 },
    direction: { x: 1, y: 0 },      // сейчас ползёт вправо
    nextDirection: { x: -1, y: 0 }, // игрок пытается нажать влево (на 180°)
    score: 0,
    gameState: 'playing'
  };

  const nextState = stepGame(initialState);

  // Змейка должна продолжить ползти вправо на (6, 5), а не врезаться в себя на (4, 5)
  assert.deepEqual(nextState.direction, { x: 1, y: 0 });
  assert.deepEqual(nextState.snake[0], { x: 6, y: 5 });
  assert.equal(nextState.gameState, 'playing');
});

// Тест 6: Поиск свободной клетки для еды на почти заполненном поле без зависания
runTest('6. Поиск еды на почти заполненном поле точно находит последнюю пустую клетку', () => {
  // Берём поле 3x3 (всего 9 клеток). Занимаем змейкой 8 клеток, оставляя пустой только (2, 2)
  const almostFullSnake = [
    { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 },
    { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 2, y: 3 },
    { x: 1, y: 3 }, { x: 1, y: 2 }
  ];

  const foundFood = getFreeFoodPosition(3, almostFullSnake);

  // Функция должна мгновенно вернуть единственную свободную клетку (2, 2)
  assert.deepEqual(foundFood, { x: 2, y: 2 });
});