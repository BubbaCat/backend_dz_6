/**
 * Worker thread для вычисления суммы.
 * Запускается из blocking-server.js через worker_threads.
 * Работает в отдельном потоке ОС — не блокирует Event Loop основного потока.
 */
const { parentPort, workerData } = require('worker_threads')

const { limit } = workerData

let sum = 0
for (let i = 1; i <= limit; i++) {
  sum += i
}

parentPort.postMessage(sum)
