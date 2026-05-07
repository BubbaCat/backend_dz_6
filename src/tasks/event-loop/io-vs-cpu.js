/**
 * 📌 Задание 1.2 — I/O-bound vs CPU-bound
 *
 * Этот скрипт демонстрирует фундаментальную разницу:
 * - CPU-bound задача БЛОКИРУЕТ Event Loop (один поток JS выполняет тяжёлые вычисления)
 * - I/O-bound задача НЕ блокирует Event Loop (I/O делегируется ядру ОС через libuv)
 *
 * Запуск: node src/tasks/event-loop/io-vs-cpu.js
 */

const fs = require('fs')
const path = require('path')

// ─── Подготовка: создаём тестовые файлы ──────────────────────────
const testDir = path.join(__dirname, 'test-files')

if (!fs.existsSync(testDir)) {
  fs.mkdirSync(testDir, { recursive: true })
}

for (let i = 1; i <= 10; i++) {
  const filePath = path.join(testDir, `file_${i}.txt`)
  // ~1 КБ текста
  fs.writeFileSync(filePath, `Content of file ${i}. `.repeat(40))
}

console.log('=== Демонстрация: I/O-bound vs CPU-bound ===\n')

// ─── Дополнение: setTimeout во время CPU-задачи ──────────────────
// Этот setTimeout должен сработать через 100мс, но CPU-задача
// заблокирует поток — поэтому он сработает с задержкой.
console.log('[Дополнение] Запускаю setTimeout на 100мс ПЕРЕД CPU-задачей...')

const startWallTime = Date.now()
setTimeout(() => {
  const elapsed = Date.now() - startWallTime
  console.log(`\n[setTimeout] Сработал! Реальная задержка: ${elapsed}мс`)
  console.log('[setTimeout] Ожидание: 100мс. Разница объясняется блокировкой Event Loop.\n')
}, 100)

// ─── CPU-bound задача ─────────────────────────────────────────────
// Синхронный цикл — ЗАНИМАЕТ единый поток JS.
// Event Loop стоит на паузе, пока цикл не завершится.
// Никакие таймеры, I/O-колбэки, Promise.then — не выполнятся.

console.time('CPU-bound')
let sum = 0
for (let i = 1; i <= 1_000_000_000; i++) {
  sum += i
}
console.timeEnd('CPU-bound')
console.log(`CPU-bound результат: сумма = ${sum}\n`)

// ─── I/O-bound задача ─────────────────────────────────────────────
// fs.readFile делегирует чтение файла ОС (через libuv).
// Пока ОС читает файлы с диска — поток JS свободен и может
// обрабатывать другие запросы, таймеры и т.д.

async function runIOBenchmark() {
  console.time('I/O-bound (10 файлов параллельно)')

  const reads = []
  for (let i = 1; i <= 10; i++) {
    const filePath = path.join(testDir, `file_${i}.txt`)
    reads.push(fs.promises.readFile(filePath, 'utf-8'))
  }

  const results = await Promise.all(reads)

  console.timeEnd('I/O-bound (10 файлов параллельно)')
  console.log(`I/O-bound: прочитано ${results.length} файлов`)
  console.log(`Размер первого файла: ${results[0].length} символов`)

  // ─── Вывод ────────────────────────────────────────────────────
  console.log('\n=== Выводы ===')
  console.log('CPU-bound — синхронный цикл заблокировал Event Loop.')
  console.log('  → setTimeout(100ms) сработал с задержкой, потому что')
  console.log('     поток был занят вычислениями и не мог обработать фазу timers.')
  console.log('')
  console.log('I/O-bound — чтение файлов через fs.promises + Promise.all.')
  console.log('  → libuv делегирует I/O операционной системе.')
  console.log('  → Поток JS свободен, пока ОС читает файлы.')
  console.log('  → Поэтому I/O-bound НЕ блокирует Event Loop.')
}

runIOBenchmark()
