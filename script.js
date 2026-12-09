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
window.addEventListener('resize', () => {
  setupCanvas();
  draw();
});