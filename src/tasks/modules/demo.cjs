/**
 * 📌 Задание 2.1 — demo.cjs (CommonJS)
 *
 * Демонстрирует импорт через require() — синхронная загрузка модуля.
 * Запуск: node src/tasks/modules/demo.cjs
 *
 * ─── Ответы на вопросы ───
 *
 * 1. Можно ли в .cjs файле использовать import?
 *    Нет. Файлы с расширением .cjs всегда обрабатываются как CommonJS.
 *    import — синтаксис ESM, и парсер Node.js выдаст SyntaxError.
 *    Чтобы использовать import, файл должен быть .mjs или в проекте
 *    должен быть "type": "module" в package.json (тогда .js = ESM).
 *
 * 2. Можно ли в .mjs файле использовать require()?
 *    Нет. require() — функция CommonJS, она не доступна в ESM-контексте.
 *    В .mjs файлах нет module, require, __dirname, __filename.
 *    Аналог __dirname в ESM: import.meta.dirname (Node 21.2+) или
 *    path.dirname(fileURLToPath(import.meta.url)).
 *
 * 3. Что делает "type": "module" в package.json?
 *    Определяет, как Node.js обрабатывает файлы с расширением .js:
 *    - "type": "module" → .js = ESM (нужен import/export)
 *    - "type": "commonjs" (или отсутствие поля) → .js = CommonJS (require/module.exports)
 *    Расширения .cjs и .mjs ВСЕГДА переопределяют эту настройку.
 *    То есть .cjs — всегда CommonJS, .mjs — всегда ESM, независимо от "type".
 */

const { add, subtract, multiply } = require('./math.cjs')

console.log('=== Demo CommonJS ===')
console.log(`add(2, 3) = ${add(2, 3)}`)
console.log(`subtract(10, 4) = ${subtract(10, 4)}`)
console.log(`multiply(3, 7) = ${multiply(3, 7)}`)
