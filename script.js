// ===== МОДЕЛЬ (всё в клетках, без пикселей) =====

// Размер поля: 20 на 20 клеток
const FIELD_SIZE = 20;

// Змейка: список клеток. Первая клетка это голова.
// Счёт с 1: x это столбец (слева направо), y это строка (снизу вверх)
const snake = [
  { x: 5, y: 5 }, // голова
  { x: 4, y: 5 }, // тело
  { x: 3, y: 5 }, // хвост
];

// Еда: одна клетка, поэтому это не список, а один объект
const food = { x: 10, y: 5 };
// Направление движения змейки:
// { x: 1, y: 0 }  — вправо
// { x: -1, y: 0 } — влево
// { x: 0, y: 1 }  — вверх (потому что в наших правилах y растёт снизу вверх)
// { x: 0, y: -1 } — вниз
let direction = { x: 1, y: 0 };
// Состояние игры: 'playing' (играем), 'paused' (пауза), 'gameover' (проигрыш)
let gameState = 'playing';

// Функция делает один шаг змейки по клеткам
function moveSnake() {
  // 1. Находим текущую голову (она всегда первая в списке, под номером 0)
  const head = snake[0];

  // 2. Вычисляем координаты новой головы, прибавляя направление
  const newHead = {
    x: head.x + direction.x,
    y: head.y + direction.y
  };

  // 3. Добавляем новую голову в самое начало списка
  snake.unshift(newHead);

  // 4. Удаляем последнюю клетку с конца списка (хвост подтягивается)
  snake.pop();
}


// ===== ОТРИСОВКА (здесь живут пиксели) =====

const canvas = document.getElementById('field');
const ctx = canvas.getContext('2d');

// Размер клетки в пикселях. Считается при настройке холста
let CELL_SIZE = 20;

// Настраивает холст: размер под экран и чёткость
function setupCanvas() {
  // Сколько физических пикселей экрана приходится на один обычный.
  // На телефоне обычно 2 или 3, на ноутбуке 1.
  const dpr = window.devicePixelRatio || 1;

  // Поле не шире 400 и не шире экрана (с запасом 20 на отступы)
  const maxSize = Math.min(window.innerWidth - 20, 400);

  // Клетка целого размера, чтобы границы были резкими
  CELL_SIZE = Math.floor(maxSize / FIELD_SIZE);
  const cssSize = CELL_SIZE * FIELD_SIZE;

  // Размер, который видит человек
  canvas.style.width = cssSize + 'px';
  canvas.style.height = cssSize + 'px';

  // Реальное число пикселей холста: больше на плотных экранах
  canvas.width = cssSize * dpr;
  canvas.height = cssSize * dpr;

  // Масштабируем кисть, чтобы рисовать по-прежнему в обычных пикселях
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Рисует одну клетку нужным цветом
function drawCell(cell, color) {
  ctx.fillStyle = color;
  ctx.fillRect(
    (cell.x - 1) * CELL_SIZE,          // столбцы у нас с 1, у холста с 0
    (FIELD_SIZE - cell.y) * CELL_SIZE, // строки у нас снизу, у холста сверху
    CELL_SIZE,
    CELL_SIZE
  );
}

// Рисует всё поле целиком
function draw() {
  ctx.clearRect(0, 0, FIELD_SIZE * CELL_SIZE, FIELD_SIZE * CELL_SIZE);
  snake.forEach(cell => drawCell(cell, 'green'));
  drawCell(food, 'red');
}

// Настраиваем и рисуем при запуске, а также при повороте телефона
setupCanvas();
draw();
// ===== ИГРОВОЙ ЦИКЛ =====

// Скорость: раз в сколько миллисекунд змейка делает шаг (500 мс = 2 хода в секунду)
const STEP_INTERVAL = 500;

let lastTime = 0;        // время предыдущего кадра
let accumulatedTime = 0; // копилка времени с прошлого шага

function gameLoop(currentTime) {
  // Если игра не в режиме 'playing', просто рисуем кадр и ждём дальше
  if (gameState !== 'playing') {
    lastTime = 0; // сбрасываем время, чтобы после паузы не было резкого прыжка
    draw();
    requestAnimationFrame(gameLoop);
    return;
  }

  // 1. На самом первом кадре просто запоминаем время старта, чтобы не было скачка
  if (lastTime === 0) {
    lastTime = currentTime;
  }

  // 2. Считаем, сколько миллисекунд прошло с прошлого кадра, и кладём в копилку
  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;
  accumulatedTime += deltaTime;

  // 3. Пока в копилке хватает времени на шаг — двигаем змейку и тратим время из копилки
  while (accumulatedTime >= STEP_INTERVAL) {
    moveSnake();
    accumulatedTime -= STEP_INTERVAL;
  }

  // 4. Перерисовываем поле и запрашиваем следующий кадр у браузера
  draw();
  requestAnimationFrame(gameLoop);
}

// Запускаем игровой цикл
requestAnimationFrame(gameLoop);
window.addEventListener('resize', () => {
  setupCanvas();
  draw();
});
// Ставим игру на паузу, когда пользователь уходит со вкладки
document.addEventListener('visibilitychange', () => {
  if (document.hidden && gameState === 'playing') {
    gameState = 'paused';
  }
});