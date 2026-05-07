/**
 * 📌 Задание 3.1 — Первый Fastify-сервер
 *
 * Минимальный сервер с тремя роутами и graceful shutdown.
 *
 * Запуск: node src/tasks/fastify-basic/server.js
 *   или: npm start
 *
 * Проверка:
 *   curl http://localhost:3000/
 *   curl http://localhost:3000/health
 *   curl http://localhost:3000/time
 */

const fastify = require('fastify')({ logger: true })

// ─── Роуты ────────────────────────────────────────────────────────

fastify.get('/', async () => {
  return { message: 'Server is running' }
})

fastify.get('/health', async () => {
  return {
    status: 'ok',
    // process.uptime() возвращает секунды с момента запуска Node.js процесса
    uptime: Math.floor(process.uptime())
  }
})

fastify.get('/time', async () => {
  const now = new Date()
  return {
    iso: now.toISOString(),     // "2025-05-06T12:00:00.000Z"
    unix: now.getTime()         // миллисекунды с 01.01.1970
  }
})

// ─── Graceful shutdown ────────────────────────────────────────────
// При получении SIGINT (Ctrl+C) или SIGTERM — корректно закрываем
// все подключения, останавливаем сервер, дожидаемся завершения
// текущих запросов. Это важно в production: не обрываем запросы на середине.

const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}, shutting down...`)
  await fastify.close()
  console.log('Server closed')
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

// ─── Запуск ───────────────────────────────────────────────────────

const start = async () => {
  try {
    await fastify.listen({ port: 3000 })
    console.log('Server running on http://localhost:3000')
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()
