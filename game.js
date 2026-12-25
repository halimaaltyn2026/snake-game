// ===== ЧИСТАЯ ЛОГИКА ИГРЫ (без холста, кнопок и времени) =====

// 1. Чистая функция смены направления (защита от разворота на 180 градусов)
function getNextDirection(currentDirection, requestedDirection) {
  // Если сумма по X и по Y равна 0 (например, вправо {1, 0} и влево {-1, 0}) — это разворот
  const isOpposite =
    currentDirection.x + requestedDirection.x === 0 &&
    currentDirection.y + requestedDirection.y === 0;

  // При попытке разворота оставляем старое направление, иначе разрешаем новое
  return isOpposite ? currentDirection : requestedDirection;
}

// 2. Чистая функция поиска случайной свободной клетки для еды
function getFreeFoodPosition(fieldSize, snake) {
  const freeCells = [];

  for (let x = 1; x <= fieldSize; x++) {
    for (let y = 1; y <= fieldSize; y++) {
      const isOccupied = snake.some(segment => segment.x === x && segment.y === y);
      if (!isOccupied) {
        freeCells.push({ x, y });
      }
    }
  }

  // Если свободных клеток не осталось — возвращаем null (игрок заполнил всё поле и победил)
  if (freeCells.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * freeCells.length);
  return freeCells[randomIndex];
}

// 3. Главная чистая функция: делает один шаг игры
// Принимает старое состояние (state) и возвращает НОВОЕ состояние
function stepGame(state) {
  // Если игра на паузе или уже завершена — ничего не двигаем
  if (state.gameState !== 'playing') {
    return { ...state, ateFood: false };
  }

  // Применяем выбранное направление с проверкой на разворот
  const direction = getNextDirection(state.direction, state.nextDirection);

  // Берём текущую голову из переданного состояния и считаем новую позицию
  const head = state.snake[0];
  const newHead = {
    x: head.x + direction.x,
    y: head.y + direction.y
  };

  // Проверяем, съела ли змейка еду на этом шаге
  const ateFood = (state.food !== null && newHead.x === state.food.x && newHead.y === state.food.y);

  // Проверяем выход за границы поля (от 1 до state.fieldSize)
  const hitWall = (
    newHead.x < 1 || newHead.x > state.fieldSize ||
    newHead.y < 1 || newHead.y > state.fieldSize
  );

  // Проверяем столкновение с собственным телом
  // Если еду не съели, кончик хвоста сейчас уедет, поэтому не учитываем последний сегмент
  const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);
  const hitSelf = bodyToCheck.some(segment => segment.x === newHead.x && segment.y === newHead.y);

  // Если врезались — возвращаем новое состояние со статусом 'gameover'
  if (hitWall || hitSelf) {
    return {
      ...state,
      direction,
      gameState: 'gameover',
      ateFood: false
    };
  }

  // Создаём НОВЫЙ массив змейки (не изменяя исходный state.snake!)
  const newSnake = [newHead, ...state.snake];

  if (ateFood) {
    // Выбираем новую свободную клетку для еды
    const newFood = getFreeFoodPosition(state.fieldSize, newSnake);
    return {
      ...state,
      snake: newSnake,
      food: newFood,
      direction,
      score: state.score + 1,
      gameState: newFood === null ? 'win' : 'playing',
      ateFood: true
    };
  } else {
    // Убираем хвост в новом массиве, так как еду не съели
    newSnake.pop();
    return {
      ...state,
      snake: newSnake,
      food: state.food,
      direction,
      score: state.score,
      gameState: 'playing',
      ateFood: false
    };
  }
}

// Экспортируем функции для запуска тестов в Node.js (в браузере этот блок просто пропускается)
if (typeof module !== 'undefined') {
  module.exports = { getNextDirection, getFreeFoodPosition, stepGame };
}