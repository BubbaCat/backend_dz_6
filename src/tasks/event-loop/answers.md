# Ответы — Предсказание порядка Event Loop

## Мой предсказанный порядок:

```
1: sync start
12: sync end
6: nextTick
4: promise.then 1
5: promise.then 2
2: setTimeout 0
3: setImmediate
7: readFile callback
11: inner nextTick
10: inner promise
9: inner setImmediate
8: inner setTimeout 0
```

## Объяснение:

### Фаза 1 — Синхронный код (выполняется сразу)
- `1: sync start` — синхронный `console.log` в начале файла.
- `12: sync end` — синхронный `console.log` в конце файла.

Синхронный код **всегда** выполняется первым, до任何 асинхронных операций.

### Фаза 2 — Microtasks (после синхронного кода, до macrotasks)
- `6: nextTick` — `process.nextTick` имеет **наивысший приоритет** среди microtask'ов.
  Он выполняется **до** `Promise.then`, даже если оба — microtasks.
- `4: promise.then 1` — первый `Promise.then`.
- `5: promise.then 2` — второй `Promise.then` (ждёт первого, т.к. цепочка).

**Порядок microtasks:** `nextTick` → `Promise.then`

### Фаза 3 — Macrotasks (timers, потом check)
- `2: setTimeout 0` — колбэк попадает в фазу **timers**.
- `3: setImmediate` — колбэк попадает в фазу **check**.

**Важный нюанс:** В корневом контексте (вне I/O-колбэка) порядок `setTimeout(fn, 0)` vs `setImmediate` **не гарантирован**.
Это зависит от того, сколько времени прошло с момента запуска процесса.
Если `setTimeout` успел «созреть» к моменту входа в фазу timers — он выполнится первым.
Если нет — `setImmediate` выполнится первым (фаза check идёт после poll).

На практике в корневом контексте чаще всего `setTimeout` выполняется первым, но это **не детерминировано**.

### Фаза 4 — I/O callback (readFile)
- `7: readFile callback` — колбэк чтения файла выполняется в фазе **poll**.

### Внутри I/O-колбэка — новый цикл microtask/macrotask:
- `11: inner nextTick` — microtask, высший приоритет.
- `10: inner promise` — microtask, второй приоритет.
- `9: inner setImmediate` — **внутри I/O-колбэка `setImmediate` всегда выполняется раньше `setTimeout(fn, 0)`!**
  Потому что после выполнения I/O-колбэка Event Loop переходит в фазу **check** (setImmediate),
  а фаза **timers** (setTimeout) будет только на следующем витке.
- `8: inner setTimeout 0` — timers, следующий виток.

## Ключевые правила:

1. **Синхронный код** — всегда первым.
2. **process.nextTick** — первый среди microtasks (даже раньше Promise.then).
3. **Promise.then** — microtask, выполняется до macrotasks.
4. **setTimeout / setImmediate** — macrotasks. В корневом контексте порядок не гарантирован.
5. **Внутри I/O-колбэка** — `setImmediate` **всегда** раньше `setTimeout(fn, 0)`.

## Фазы Event Loop (по порядку):

```
   ┌───────────────────────────┐
   │        timers             │  ← setTimeout, setInterval
   ├───────────────────────────┤
   │     pending callbacks     │  ← системные колбэки (TCP ошибки и т.д.)
   ├───────────────────────────┤
   │       idle, prepare       │  ← внутренние (libuv)
   ├───────────────────────────┤
   │         poll              │  ← I/O колбэки (fs, network)
   ├───────────────────────────┤
   │         check             │  ← setImmediate
   ├───────────────────────────┤
   │     close callbacks       │  ← socket.on('close')
   └───────────────────────────┘
```

Между каждой фазой Event Loop проверяет очередь **microtasks** (nextTick → Promise.then).
