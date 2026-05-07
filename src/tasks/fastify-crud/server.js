/**
 * 📌 Задание 3.2 — REST API Интернет-магазин
 *
 * Три сущности: категории, товары, пользователи.
 * Полный CRUD с валидацией и бизнес-логикой.
 *
 * Запуск: node src/tasks/fastify-crud/server.js
 *   или: npm run start:crud
 *
 * Примеры:
 *   POST /api/categories      {"name":"Электроника","description":"Гаджеты"}
 *   POST /api/products        {"name":"iPhone","price":999.99,"categoryId":1}
 *   POST /api/users           {"name":"Иван","email":"ivan@mail.ru"}
 *   GET  /api/products?categoryId=1&inStock=true
 *   GET  /api/users?role=admin
 */

const fastify = require('fastify')({ logger: true })

// ─── Хранилище в памяти ──────────────────────────────────────────
const db = {
  categories: [],
  products: [],
  users: [],
}
let nextIds = { category: 1, product: 1, user: 1 }

// ═══════════════════════════════════════════════════════════════════
//  СХЕМЫ ВАЛИДАЦИИ
// ═══════════════════════════════════════════════════════════════════

const idParamSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'integer' } }
  }
}

// ─── Категории ───────────────────────────────────────────────────

const categoryBodySchema = {
  type: 'object',
  required: ['name'],
  properties: {
    name:        { type: 'string', minLength: 1, maxLength: 50 },
    description: { type: 'string', maxLength: 300 }
  }
}

const categoryQuerySchema = {
  querystring: {
    type: 'object',
    properties: {}
  }
}

// ─── Товары ──────────────────────────────────────────────────────

const productBodySchema = {
  type: 'object',
  required: ['name', 'price', 'categoryId'],
  properties: {
    name:       { type: 'string', minLength: 1, maxLength: 200 },
    price:      { type: 'number', minimum: 0.01 },
    categoryId: { type: 'integer', minimum: 1 },
    inStock:    { type: 'boolean' }
  }
}

const productQuerySchema = {
  querystring: {
    type: 'object',
    properties: {
      categoryId: { type: 'integer' },
      inStock:    { type: 'string', enum: ['true', 'false'] }
    }
  }
}

// ─── Пользователи ────────────────────────────────────────────────

const userBodySchema = {
  type: 'object',
  required: ['name', 'email'],
  properties: {
    name:  { type: 'string', minLength: 1, maxLength: 100 },
    email: { type: 'string', minLength: 1, maxLength: 200 },
    role:  { type: 'string', enum: ['customer', 'admin'] }
  }
}

const userQuerySchema = {
  querystring: {
    type: 'object',
    properties: {
      role: { type: 'string', enum: ['customer', 'admin'] }
    }
  }
}

// ═══════════════════════════════════════════════════════════════════
//  КАТЕГОРИИ — CRUD
// ═══════════════════════════════════════════════════════════════════

// GET /api/categories — все категории
fastify.get('/api/categories', { schema: categoryQuerySchema }, async () => {
  return db.categories
})

// GET /api/categories/:id — одна категория
fastify.get('/api/categories/:id', { schema: idParamSchema }, async (request, reply) => {
  const item = db.categories.find(c => c.id === request.params.id)
  if (!item) {
    reply.code(404)
    return { error: 'Category not found' }
  }
  return item
})

// POST /api/categories — создать
fastify.post('/api/categories', { schema: { body: categoryBodySchema } }, async (request, reply) => {
  const { name, description } = request.body
  const category = {
    id: nextIds.category++,
    name,
    description: description ?? ''
  }
  db.categories.push(category)
  reply.code(201)
  return category
})

// PUT /api/categories/:id — обновить
fastify.put('/api/categories/:id', { schema: { ...idParamSchema, body: categoryBodySchema } }, async (request, reply) => {
  const { id } = request.params
  const index = db.categories.findIndex(c => c.id === id)
  if (index === -1) {
    reply.code(404)
    return { error: 'Category not found' }
  }
  const { name, description } = request.body
  db.categories[index] = {
    ...db.categories[index],
    name,
    description: description ?? db.categories[index].description
  }
  return db.categories[index]
})

// DELETE /api/categories/:id — удалить (с проверкой на товары)
fastify.delete('/api/categories/:id', { schema: idParamSchema }, async (request, reply) => {
  const { id } = request.params
  const index = db.categories.findIndex(c => c.id === id)
  if (index === -1) {
    reply.code(404)
    return { error: 'Category not found' }
  }

  // Бизнес-логика: нельзя удалить категорию, в которой есть товары
  const hasProducts = db.products.some(p => p.categoryId === id)
  if (hasProducts) {
    reply.code(400)
    return { error: 'Category has products' }
  }

  const [deleted] = db.categories.splice(index, 1)
  return deleted
})

// ═══════════════════════════════════════════════════════════════════
//  ТОВАРЫ — CRUD
// ═══════════════════════════════════════════════════════════════════

// GET /api/products — все товары (с фильтрацией)
fastify.get('/api/products', { schema: productQuerySchema }, async (request) => {
  let result = db.products

  if (request.query.categoryId !== undefined) {
    result = result.filter(p => p.categoryId === request.query.categoryId)
  }
  if (request.query.inStock !== undefined) {
    const inStock = request.query.inStock === 'true'
    result = result.filter(p => p.inStock === inStock)
  }

  return result
})

// GET /api/products/:id — один товар
fastify.get('/api/products/:id', { schema: idParamSchema }, async (request, reply) => {
  const item = db.products.find(p => p.id === request.params.id)
  if (!item) {
    reply.code(404)
    return { error: 'Product not found' }
  }
  return item
})

// POST /api/products — создать (с проверкой categoryId)
fastify.post('/api/products', { schema: { body: productBodySchema } }, async (request, reply) => {
  const { name, price, categoryId, inStock } = request.body

  // Бизнес-логика: categoryId должен существовать
  const categoryExists = db.categories.some(c => c.id === categoryId)
  if (!categoryExists) {
    reply.code(400)
    return { error: 'Category not found' }
  }

  const product = {
    id: nextIds.product++,
    name,
    price,
    categoryId,
    inStock: inStock ?? true,
    createdAt: new Date().toISOString()
  }
  db.products.push(product)
  reply.code(201)
  return product
})

// PUT /api/products/:id — обновить
fastify.put('/api/products/:id', { schema: { ...idParamSchema, body: productBodySchema } }, async (request, reply) => {
  const { id } = request.params
  const index = db.products.findIndex(p => p.id === id)
  if (index === -1) {
    reply.code(404)
    return { error: 'Product not found' }
  }

  const { name, price, categoryId, inStock } = request.body

  // Если categoryId меняется — проверить что новая категория существует
  const categoryExists = db.categories.some(c => c.id === categoryId)
  if (!categoryExists) {
    reply.code(400)
    return { error: 'Category not found' }
  }

  db.products[index] = {
    ...db.products[index],
    name,
    price,
    categoryId,
    inStock: inStock ?? db.products[index].inStock
  }
  return db.products[index]
})

// DELETE /api/products/:id — удалить
fastify.delete('/api/products/:id', { schema: idParamSchema }, async (request, reply) => {
  const { id } = request.params
  const index = db.products.findIndex(p => p.id === id)
  if (index === -1) {
    reply.code(404)
    return { error: 'Product not found' }
  }
  const [deleted] = db.products.splice(index, 1)
  return deleted
})

// ═══════════════════════════════════════════════════════════════════
//  ПОЛЬЗОВАТЕЛИ — CRUD
// ═══════════════════════════════════════════════════════════════════

// GET /api/users — все пользователи (с фильтрацией по role)
fastify.get('/api/users', { schema: userQuerySchema }, async (request) => {
  let result = db.users
  if (request.query.role) {
    result = result.filter(u => u.role === request.query.role)
  }
  return result
})

// GET /api/users/:id — один пользователь
fastify.get('/api/users/:id', { schema: idParamSchema }, async (request, reply) => {
  const item = db.users.find(u => u.id === request.params.id)
  if (!item) {
    reply.code(404)
    return { error: 'User not found' }
  }
  return item
})

// POST /api/users — создать (с проверкой уникальности email)
fastify.post('/api/users', { schema: { body: userBodySchema } }, async (request, reply) => {
  const { name, email, role } = request.body

  // Бизнес-логика: email должен быть уникальным
  const emailTaken = db.users.some(u => u.email === email)
  if (emailTaken) {
    // 409 Conflict — ресурс уже существует
    reply.code(409)
    return { error: 'Email already exists' }
  }

  const user = {
    id: nextIds.user++,
    name,
    email,
    role: role ?? 'customer',
    createdAt: new Date().toISOString()
  }
  db.users.push(user)
  reply.code(201)
  return user
})

// PUT /api/users/:id — обновить
fastify.put('/api/users/:id', { schema: { ...idParamSchema, body: userBodySchema } }, async (request, reply) => {
  const { id } = request.params
  const index = db.users.findIndex(u => u.id === id)
  if (index === -1) {
    reply.code(404)
    return { error: 'User not found' }
  }

  const { name, email, role } = request.body

  // Проверка уникальности email (исключая текущего пользователя)
  const emailTaken = db.users.some(u => u.email === email && u.id !== id)
  if (emailTaken) {
    reply.code(409)
    return { error: 'Email already exists' }
  }

  db.users[index] = {
    ...db.users[index],
    name,
    email,
    role: role ?? db.users[index].role
  }
  return db.users[index]
})

// DELETE /api/users/:id — удалить
fastify.delete('/api/users/:id', { schema: idParamSchema }, async (request, reply) => {
  const { id } = request.params
  const index = db.users.findIndex(u => u.id === id)
  if (index === -1) {
    reply.code(404)
    return { error: 'User not found' }
  }
  const [deleted] = db.users.splice(index, 1)
  return deleted
})

// ═══════════════════════════════════════════════════════════════════
//  ЗАПУСК
// ═══════════════════════════════════════════════════════════════════

const start = async () => {
  try {
    await fastify.listen({ port: 3000 })
    console.log('Store API running on http://localhost:3000')
    console.log('')
    console.log('Categories:  GET/POST /api/categories,  GET/PUT/DELETE /api/categories/:id')
    console.log('Products:    GET/POST /api/products,    GET/PUT/DELETE /api/products/:id')
    console.log('Users:       GET/POST /api/users,       GET/PUT/DELETE /api/users/:id')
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
