/**
 * 📌 Задание 2.1 — demo.mjs (ESM)
 *
 * Демонстрирует импорт через import — статический, анализируется на этапе парсинга.
 * Запуск: node src/tasks/modules/demo.mjs
 *
 * ─── Ответы на вопросы ───
 *
 * 1. Можно ли в .cjs файле использовать import?
 *    Нет. .cjs — всегда CommonJS. import вызовет SyntaxError.
 *    В CommonJS для динамической загрузки ESM-модулей можно использовать
 *    import() (динамический import — он работает везде, возвращает Promise).
 *
 * 2. Можно ли в .mjs файле использовать require()?
 *    Нет. require не определён в ESM-контексте — будет ReferenceError.
 *    Для совместимости можно использовать module.createRequire():
 *      import { createRequire } from 'module'
 *      const require = createRequire(import.meta.url)
 *    Но это хак, лучше не использовать без необходимости.
 *
 * 3. "type": "module" в package.json?
 *    Определяет систему модулей для .js файлов по умолчанию:
 *    - "type": "module" → .js интерпретируется как ESM
 *    - "type": "commonjs" / отсутствует → .js интерпретируется как CommonJS
 *    .cjs и .mjs жёстко задают систему модулей вне зависимости от "type".
 *    Наш package.json содержит "type": "commonjs", поэтому .js = CommonJS.
 */

import { add, subtract, multiply } from './math.mjs'

console.log('=== Demo ESM ===')
console.log(`add(2, 3) = ${add(2, 3)}`)
console.log(`subtract(10, 4) = ${subtract(10, 4)}`)
console.log(`multiply(3, 7) = ${multiply(3, 7)}`)
