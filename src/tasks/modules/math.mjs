/**
 * 📌 Задание 2.1 — ESM модуль (ECMAScript Modules)
 *
 * ESM — стандарт JavaScript-модулей, поддерживаемый браузерами и Node.js.
 * Использует export / import.
 * Статический анализ — импорты разрешаются на этапе парсинга, не в рантайме.
 */

export function add(a, b) {
  return a + b
}

export function subtract(a, b) {
  return a - b
}

export function multiply(a, b) {
  return a * b
}

// Default export — можно импортировать без фигурных скобок
export default { add, subtract, multiply }
