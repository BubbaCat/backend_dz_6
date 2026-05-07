/**
 * 📌 Задание 1.4 (Бонус) — worker_threads
 *
 * Альтернатива чанкированию: выносим CPU-задачу в настоящий отдельный
 * поток ОС через worker_threads. Главный поток (Event Loop) полностью
 * свободен и обрабатывает запросы как обычно.
 *
 * Запуск: node src/tasks/event-loop/worker-server.js
 *
 * ─── Сравнение подходов ───
 *
 * Чанкирование (blocking-server.js):
 *   + Не требует дополнительных потоков — работает в одном потоке.
 *   + Проще для небольших задач.
 *   - Сложнее логика — нужно вручную разбивать на чанки.
 *   - Между чанками есть задержки (каждый setImmediate — виток Event Loop).
 *   - Не подходит для действительно тяжёлых вычислений.
 *
 * worker_threads (этот файл):
 *   + Полностью освобождает Event Loop — поток не участвует в вычислениях.
 *   + Можно использовать все ядра CPU через пул воркеров.
 *   - Создание Worker'а — дорогостоящая операция (~30-50ms).
 *   - Нужно настраивать коммуникацию (parentPort / workerData).
 *   - Для коротких задач overhead создания воркера перевешивает пользу.
 *
 * Вывод: чанкирование — для простых случаев, worker_threads — для
 * действительно тяжёлых и длительных вычислений.
 */

const fastify = require('fastify')({ logger: true })
const { Worker } = require('worker_threads')
const path = require('path')

// ─── Быстрый роут ────────────────────────────────────────────────
fastify.get('/fast', async () => {
  return { message: 'I am fast', timestamp: Date.now() }
})

// ─── Медленный роут — через worker_threads ───────────────────────
fastify.get('/slow', async (request, reply) => {
  // Создаём отдельный поток ОС для вычислений.
  // Главный поток НЕ блокируется — Event Loop свободен.
  const result = await new Promise((resolve, reject) => {
    const worker = new Worker(path.join(__dirname, 'slow-worker.js'), {
      // workerData — данные, передаваемые в Worker при создании
      workerData: { limit: 5_000_000_000 }
    })

    worker.on('message', (result) => resolve({ result }))
    worker.on('error', reject)
    worker.on('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker exited with code ${code}`))
    })
  })

  return result
})

// ─── Запуск ───────────────────────────────────────────────────────

const start = async () => {
  try {
    await fastify.listen({ port: 3000 })
    console.log('Worker server running on http://localhost:3000')
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

process.on('SIGINT', async () => {
  await fastify.close()
  process.exit(0)
})

start()
