// ===== МОДЕЛЬ (всё в клетках, без пикселей) =====

// Размер поля: 20 на 20 клеток
const FIELD_SIZE = 20;

// Змейка: список клеток. Первая клетка это голова.
// Счёт с 1: x это столбец (слева направо), y это строка (снизу вверх)
let snake = [
  { x: 5, y: 5 }, // голова
  { x: 4, y: 5 }, // тело
  { x: 3, y: 5 }, // хвост
];

// Еда: одна клетка, поэтому это не список, а один объект
let food = { x: 10, y: 5 };
// Направление движения змейки:
// { x: 1, y: 0 }  — вправо
// { x: -1, y: 0 } — влево
// { x: 0, y: 1 }  — вверх (потому что в наших правилах y растёт снизу вверх)
// { x: 0, y: -1 } — вниз
let direction = { x: 1, y: 0 };
// Следующее направление, которое игрок выбрал с клавиатуры (применится на следующем шаге)
let nextDirection = { x: 1, y: 0 };
// Состояние игры: 'playing' (играем), 'paused' (пауза), 'gameover' (проигрыш)
let gameState = 'playing';
// Счёт игрока: сколько яблок съела змейка
let score = 0;
// Лучший результат: загружаем из памяти браузера (если там пусто — ставим 0)
let highScore = Number(localStorage.getItem('snakeHighScore')) || 0;

// Флаг: побит ли рекорд в текущей партии (чтобы выделить на экране проигрыша)
let isNewRecord = false;

// Время текущей партии в секундах
let elapsedTime = 0;
// Показывать ли подсказку по управлению на старте (исчезает после первого хода)
let showControlsHint = true;
// Функция ставит еду в случайную свободную клетку (использует чистую функцию из game.js)
function spawnFood() {
  const newFood = getFreeFoodPosition(FIELD_SIZE, snake);

  if (newFood === null) {
    gameState = 'win';
    return;
  }

  food = newFood;
}

// Функция делает один шаг змейки, вызывая чистую логику stepGame
function moveSnake() {
  // Убираем стартовую подсказку, как только змейка начала движение
  showControlsHint = false;
  // 1. Собираем текущее состояние в один объект и передаём в чистую функцию
  const nextState = stepGame({
    fieldSize: FIELD_SIZE,
    snake,
    food,
    direction,
    nextDirection,
    score,
    gameState
  });

  // 2. Обновляем игровые переменные из нового состояния
  snake = nextState.snake;
  food = nextState.food;
  direction = nextState.direction;
  score = nextState.score;
  gameState = nextState.gameState;

  // 3. Включаем визуальные эффекты и сохраняем рекорд (это уже работа интерфейса, а не чистой логики)
  if (gameState === 'gameover') {
    if (!prefersReducedMotion) {
      shakeTime = 300;
    }
    return;
  }

  if (nextState.ateFood) {
    if (score > highScore) {
      highScore = score;
      isNewRecord = true;
      localStorage.setItem('snakeHighScore', highScore);
    }
    if (!prefersReducedMotion) {
      // Голова змейки сейчас стоит как раз на клетке съеденной еды
      eatEffect = { x: snake[0].x, y: snake[0].y, time: 250 };
    }
  }
}
// Функция сбрасывает игру в начальное состояние для новой партии
function restartGame() {
  snake = [
    { x: 5, y: 5 }, // голова
    { x: 4, y: 5 }, // тело
    { x: 3, y: 5 }, // хвост
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  isNewRecord = false;
  elapsedTime = 0;
  accumulatedTime = 0;
  lastTime = 0;
  shakeTime = 0;      // сбрасываем таймер тряски экрана
  eatEffect = null;   // убираем эффект вспышки от съеденной еды
  gameState = 'playing';
  showControlsHint = true; // при старте новой партии снова показываем подсказку до первого хода
  spawnFood();
  restartBtn.style.display = 'none'; // прячем кнопку при старте новой игры
}

// ===== ОТРИСОВКА (здесь живут пиксели) =====

const canvas = document.getElementById('field');
const ctx = canvas.getContext('2d');
const restartBtn = document.getElementById('restart-btn');
const pauseBtn = document.getElementById('pause-btn');
// Создаём объект отслеживания системной настройки «Уменьшить движение»
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
// Сохраняем текущее значение настройки (true — уменьшить движение, false — обычные анимации)
let prefersReducedMotion = reducedMotionQuery.matches;

// Если пользователь изменит эту настройку в системе или в браузере — сразу обновляем переменную
reducedMotionQuery.addEventListener('change', (event) => {
  prefersReducedMotion = event.matches;
});
let shakeTime = 0;
// Хранит данные вспышки при поедании еды: координаты клетки и оставшееся время (null, если эффекта сейчас нет)
let eatEffect = null;  // { x, y, time }

// Функция переключает игру между активным режимом и паузой
function togglePause() {
  if (gameState === 'playing') {
    gameState = 'paused';
    pauseBtn.textContent = 'Продолжить';
  } else if (gameState === 'paused') {
    gameState = 'playing';
    pauseBtn.textContent = 'Пауза';
  }
}

pauseBtn.addEventListener('click', togglePause);
// При нажатии на кнопку «Заново» перезапускаем игру
restartBtn.addEventListener('click', restartGame);

// Размер клетки в пикселях. Считается при настройке холста
let CELL_SIZE = 20;

LL_SIZE * FIELD_SIZE;

  // Размер, который видит человек
  canvas.style.width = cssSize + 'px';
  canvas.style.height = cssSize + 'px';

  // Реальное число пикселей холста: больше на плотных экранах
  canvas.width = cssSize * dpr;
  canvas.height = cssSi// Настраивает холст: размер под экран (и вертикальный, и горизонтальный) и чёткость
// Настраивает холст: размер под экран (и вертикальный, и горизонтальный) и чёткость
function setupCanvas() {
  const dpr = window.devicePixelRatio || 1;

  // Проверяем, повёрнут ли телефон горизонтально (альбомный режим)
  const isLandscapePhone = window.innerWidth > window.innerHeight && window.innerHeight <= 550;

  // В горизонтальном режиме кнопки стоят сбоку (запас 220px по ширине), а в вертикальном — сверху и снизу (запас 230px по высоте)
  const availableWidth = isLandscapePhone ? window.innerWidth - 220 : window.innerWidth - 20;
  const availableHeight = isLandscapePhone ? window.innerHeight - 24 : Math.max(180, window.innerHeight - 230);
  const maxSize = Math.min(availableWidth, availableHeight, 400);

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
  if (shakeTime > 0) {
    const dx = (Math.random() - 0.5) * 10; // случайный сдвиг от -5 до +5 пикселей
    const dy = (Math.random() - 0.5) * 10;
    canvas.style.transform = `translate(${dx}px, ${dy}px)`;
  } else {
    canvas.style.transform = 'translate(0, 0)';
  }
  const fieldPx = FIELD_SIZE * CELL_SIZE;
  ctx.clearRect(0, 0, fieldPx, fieldPx);

  snake.forEach(cell => drawCell(cell, 'green'));
  drawCell(food, 'red');
  // Рисуем расширяющееся кольцо-вспышку, если змейка только что съела еду
  if (eatEffect) {
    // Считаем прогресс анимации от 0 (начало) до 1 (конец)
    const progress = 1 - eatEffect.time / 250;

    // Находим центр клетки в пикселях (вычитаем/прибавляем 0.5, чтобы попасть ровно в середину)
    const centerX = (eatEffect.x - 0.5) * CELL_SIZE;
    const centerY = (FIELD_SIZE - eatEffect.y + 0.5) * CELL_SIZE;

    // Радиус кольца плавно растёт от 0.4 до 1.2 размера клетки
    const radius = CELL_SIZE * (0.4 + progress * 0.8);

    // Цвет золотистый, а прозрачность плавно тает от 1 до 0
    ctx.strokeStyle = `rgba(255, 213, 79, ${1 - progress})`;
    ctx.lineWidth = 3; // толщина линии кольца в пикселях
    ctx.beginPath(); // начинаем новый контур
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2); // рисуем полный круг (от 0 до 2π)
    ctx.stroke(); // обводим контур на холсте
  }
  // Рисуем текущий счёт в левом верхнем углу во время игры
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Счёт: ' + score, 10, 22);
  // На самом старте (до первого хода) показываем понятную подсказку по управлению
  if (showControlsHint && gameState === 'playing') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(10, fieldPx - 44, fieldPx - 20, 34);

    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    // Подстраиваем размер шрифта, если экран повернули и поле стало компактным
    const hintFontSize = Math.max(11, Math.floor(fieldPx / 28));
    ctx.font = `${hintFontSize}px sans-serif`;
    ctx.fillText('Управление: свайп, кнопки или стрелки', fieldPx / 2, fieldPx - 22);
  }
  // Если игра на паузе — рисуем полупрозрачный фон и надпись «Пауза»
  if (gameState === 'paused') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, fieldPx, fieldPx);

    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('Пауза', fieldPx / 2, fieldPx / 2);
  }

  // Если игра окончена (проигрыш или победа), рисуем экран с итогом поверх поля
  if (gameState === 'gameover' || gameState === 'win') {
    restartBtn.style.display = 'block'; // показываем кнопку «Заново»
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)'; // затемняем поле
    ctx.fillRect(0, 0, fieldPx, fieldPx);

    ctx.textAlign = 'center';

    // 1. Заголовок (Победа или Игра окончена)
    ctx.fillStyle = 'white';
    ctx.font = 'bold 26px sans-serif';
    const title = gameState === 'win' ? 'Победа!' : 'Игра окончена';
    ctx.fillText(title, fieldPx / 2, fieldPx * 0.22);

    // 2. Отдельная яркая плашка, если побит рекорд
    if (isNewRecord) {
      ctx.fillStyle = '#ffd54f'; // золотисто-жёлтый цвет
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('★ Новый рекорд! ★', fieldPx / 2, fieldPx * 0.32);
    }

    // 3. Четыре пункта статистики: счёт, рекорд, длина и время
    ctx.fillStyle = 'white';
    ctx.font = '17px sans-serif';
    const seconds = Math.floor(elapsedTime);
    ctx.fillText('Счёт: ' + score, fieldPx / 2, fieldPx * 0.42);
    ctx.fillText('Рекорд: ' + highScore, fieldPx / 2, fieldPx * 0.50);
    ctx.fillText('Длина: ' + snake.length, fieldPx / 2, fieldPx * 0.58);
    ctx.fillText('Время: ' + seconds + ' сек', fieldPx / 2, fieldPx * 0.66);
  }
}

// Настраиваем и рисуем при запуске, а также при повороте телефона
setupCanvas();
spawnFood();
draw();
// ===== ИГРОВОЙ ЦИКЛ =====

// Скорость: раз в сколько миллисекунд змейка делает шаг (500 мс = 2 хода в секунду)
const STEP_INTERVAL = 500;

let lastTime = 0;        // время предыдущего кадра
let accumulatedTime = 0; // копилка времени с прошлого шага

  function gameLoop(currentTime) {
  if (lastTime === 0) {
    lastTime = currentTime;
  }
  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;

  // Уменьшаем таймер тряски, если он запущен
  if (shakeTime > 0) {
    shakeTime = Math.max(0, shakeTime - deltaTime);
  }
  // Если эффект поедания активен - уменьшаем его оставшееся время
 if (eatEffect) {
  eatEffect.time -= deltaTime; // вычитаем время прошедшее с прошлого кадра
  if (eatEffect.time <= 0) {
    eatEffect = null;  // когда время вышло, выключаем эффект
  }
}
  //Если игра не в режиме 'playing', просто рисуем кадр и ждём дальше

if (gameState !== 'playing') { 
  draw();
   requestAnimationFrame(gameLoop);
   return; 
  }
   // 3. Кладём время в копилку шага и в таймер текущей партии 
   accumulatedTime += deltaTime;
   elapsedTime += deltaTime / 1000;
  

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
    pauseBtn.textContent = 

'Продолжить';
  }
});

// ===== УПРАВЛЕНИЕ С КЛАВИАТУРЫ =====
document.addEventListener('keydown', (event) => {
  // Если игра окончена и нажали Пробел или Enter — начинаем заново
  if ((gameState === 'gameover' || gameState === 'win') && (event.key === ' ' || event.key === 'Enter')) {
    restartGame();
    return;
  }
  // Нажатие на Пробел во время игры или паузы переключает паузу
  if ((gameState === 'playing' || gameState === 'paused') && event.key === ' ') {
    event.preventDefault(); // чтобы пробел не прокручивал страницу и не нажимал кнопку повторно
    togglePause();
    return;
  }
  // Если игра не идёт (на паузе или проиграна) — игнорируем нажатия
  if (gameState !== 'playing') return;
  // Во время активной игры запрещаем стрелкам прокручивать страницу
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
  }

  // Вверх (Стрелка вверх или W / Ц)
  if ((event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W' || event.key === 'ц' || event.key === 'Ц') && direction.y !== -1) {
    nextDirection = { x: 0, y: 1 };
  }
  // Вниз (Стрелка вниз или S / Ы)
  else if ((event.key === 'ArrowDown' || event.key === 's' || event.key === 'S' || event.key === 'ы' || event.key === 'Ы') && direction.y !== 1) {
    nextDirection = { x: 0, y: -1 };
  }
  // Влево (Стрелка влево или A / Ф)
  else if ((event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A' || event.key === 'ф' || event.key === 'Ф') && direction.x !== 1) {
    nextDirection = { x: -1, y: 0 };
  }
  // Вправо (Стрелка вправо или D / В)
  else if ((event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D' || event.key === 'в' || event.key === 'В') && direction.x !== -1) {
    nextDirection = { x: 1, y: 0 };
  }
});
// ===== УПРАВЛЕНИЕ СВАЙПАМИ НА ТЕЛЕФОНЕ =====
let touchStartX = 0;
let touchStartY = 0;

// Минимальная длина свайпа в пикселях, чтобы отличить его от случайного касания (тапа)
const MIN_SWIPE_DISTANCE = 30;

// 1. Запоминаем точку, где палец коснулся игрового поля
canvas.addEventListener('touchstart', (event) => {
  // Отменяем стандартную реакцию браузера на касание поля
  event.preventDefault();

  const touch = event.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}, { passive: false });

// 2. Блокируем прокрутку страницы, пока палец ведёт по игровому полю
canvas.addEventListener('touchmove', (event) => {
  event.preventDefault();
}, { passive: false });

// 3. Когда палец оторвался от экрана — определяем направление свайпа
canvas.addEventListener('touchend', (event) => {
  if (gameState !== 'playing') return;

  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStartX; // сдвиг по горизонтали (+ вправо, - влево)
  const deltaY = touch.clientY - touchStartY; // сдвиг по вертикали (+ вниз, - вверх)

  // Проверяем, достаточно ли длинным был жест (не случайный тап)
  if (Math.abs(deltaX) < MIN_SWIPE_DISTANCE && Math.abs(deltaY) < MIN_SWIPE_DISTANCE) {
    return;
  }

  // Определяем, в какую сторону палец сдвинулся сильнее: по горизонтали или по вертикали
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    // Горизонтальный свайп
    if (deltaX > 0 && direction.x !== -1) {
      nextDirection = { x: 1, y: 0 };  // свайп вправо
    } else if (deltaX < 0 && direction.x !== 1) {
      nextDirection = { x: -1, y: 0 }; // свайп влево
    }
  } else {
    // Вертикальный свайп (на экране Y растёт вниз, а в нашей модели Y растёт вверх!)
    if (deltaY > 0 && direction.y !== 1) {
      nextDirection = { x: 0, y: -1 }; // палец вниз -> змейка вниз
    } else if (deltaY < 0 && direction.y !== -1) {
      nextDirection = { x: 0, y: 1 };  // палец вверх -> змейка вверх
    }
  }
});
// ===== УПРАВЛЕНИЕ ЭКРАННЫМИ КНОПКАМИ =====
document.getElementById('btn-up').addEventListener('click', () => {
  if (gameState === 'playing' && direction.y !== -1) {
    nextDirection = { x: 0, y: 1 };
  }
});

document.getElementById('btn-down').addEventListener('click', () => {
  if (gameState === 'playing' && direction.y !== 1) {
    nextDirection = { x: 0, y: -1 };
  }
});

document.getElementById('btn-left').addEventListener('click', () => {
  if (gameState === 'playing' && direction.x !== 1) {
    nextDirection = { x: -1, y: 0 };
  }
});

document.getElementById('btn-right').addEventListener('click', () => {
  if (gameState === 'playing' && direction.x !== -1) {
    nextDirection = { x: 1, y: 0 };
  }

});