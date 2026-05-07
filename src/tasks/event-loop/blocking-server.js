/**
 * 📌 Задание 1.3 — Блокировка Event Loop: найти и исправить (чанкирование)
 *
 * ПРОБЛЕМА: синхронный тяжёлый код в обработчике роута блокирует
 * ВЕСЬ сервер — даже быстрые роуты не отвечают.
 *
 * РЕШЕНИЕ: разбиваем вычисление на чанки (кусочки по chunkSize итераций).
 * Между чанками вызываем setImmediate — это отдаёт управление Event Loop,
 * позволяя ему обработать другие запросы, таймеры, I/O-колбэки.
 *
 * Запуск: node src/tasks/event-loop/blocking-server.js
 *
 * Проверка (два терминала):
 *   Терминал 1: curl http://localhost:3000/slow
 *   Терминал 2: curl http://localhost:3000/fast   ← отвечает мгновенно!
 */

const fastify = require('fastify')({ logger: true })

// ─── Быстрый роут ────────────────────────────────────────────────
fastify.get('/fast', async () => {
  return { message: 'I am fast', timestamp: Date.now() }
})

// ─── Медленный роут — ИСПРАВЛЕН через чанкирование ───────────────
fastify.get('/slow', async (request, reply) => {
  const limit = 5_000_000_000
  const chunkSize = 100_000_000  // 100 млн итераций за один чанк
  let sum = 0
  let i = 1

  // Возвращаем Promise — Fastify дождётся его и отправит результат.
  // Внутри разбиваем цикл на чанки через setImmediate.
  return new Promise((resolve) => {
    function processChunk() {
      // Выполняем chunkSize итераций синхронно
      const end = Math.min(i + chunkSize, limit)
      for (; i <= end; i++) {
        sum += i
      }

      if (i < limit) {
        // Чанк выполнен — отдаём управление Event Loop.
        // setImmediate помещает callback в фазу check Event Loop,
        // что даёт шанс выполниться другим колбэкам (например, /fast).
        // Это НЕ microtask (как Promise.then / nextTick) — это macrotask,
        // поэтому Event Loop успеет обработать pending I/O и timers.
        setImmediate(processChunk)
      } else {
        // Все чанки выполнены — возвращаем результат
        resolve({ result: sum })
      }
    }

    // Запускаем первый чанк
    processChunk()
  })
})

// ─── Запуск сервера ───────────────────────────────────────────────
const start = async () => {
  try {
    await fastify.listen({ port: 3000 })
    console.log('Server running on http://localhost:3000')
    console.log('Try in two terminals:')
    console.log('  curl http://localhost:3000/slow')
    console.log('  curl http://localhost:3000/fast')
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

process.on('SIGINT', async () => {
  await fastify.close()
  console.log('Server closed')
  process.exit(0)
})

start()
