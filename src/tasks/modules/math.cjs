/**
 * 📌 Задание 2.1 — CommonJS модуль
 *
 * CommonJS — оригинальная система модулей Node.js.
 * Использует module.exports / require().
 * Выполняется синхронно при первом require().
 */

function add(a, b) {
  return a + b
}

function subtract(a, b) {
  return a - b
}

function multiply(a, b) {
  return a * b
}

// Экспорт через module.exports — все три функции доступны:
module.exports = { add, subtract, multiply }
