import seedData from '../../db.json'

const STORAGE_KEY = 'sms-demo-db-v1'

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.students) && Array.isArray(parsed?.users)) {
        return parsed
      }
    }
  } catch {
    // ignore storage read errors
  }
  return structuredClone(seedData)
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // ignore storage write errors
  }
}

function delay(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function makeResponse(config, data, status = 200) {
  return {
    data,
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: { 'content-type': 'application/json' },
    config,
  }
}

function makeHttpError(config, status, message) {
  const err = new Error(message)
  err.response = { status, data: { message } }
  err.config = config
  return err
}

export async function demoAdapter(config) {
  await delay()

  const method = (config.method || 'get').toLowerCase()
  const rawUrl = (config.url || '').split('?')[0]
  const path = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
  const db = loadDb()

  // GET /users?username=...&password=...
  if (method === 'get' && path === '/users') {
    const { username, password } = config.params || {}
    const matched = db.users.filter(
      (u) =>
        (username === undefined || u.username === username) &&
        (password === undefined || u.password === password)
    )
    return makeResponse(config, matched)
  }

  // GET /students
  if (method === 'get' && path === '/students') {
    return makeResponse(config, db.students)
  }

  // POST /students
  if (method === 'post' && path === '/students') {
    const nextId = db.students.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1
    const created = { ...body, id: nextId }
    db.students.push(created)
    saveDb(db)
    return makeResponse(config, created, 201)
  }

  // /students/:id
  const studentMatch = path.match(/^\/students\/(\d+)$/)
  if (studentMatch) {
    const id = Number(studentMatch[1])
    const idx = db.students.findIndex((s) => Number(s.id) === id)
    if (idx === -1) {
      throw makeHttpError(config, 404, 'Not Found')
    }

    if (method === 'get') {
      return makeResponse(config, db.students[idx])
    }

    if (method === 'patch' || method === 'put') {
      const updated =
        method === 'put' ? { ...body, id } : { ...db.students[idx], ...body, id }
      db.students[idx] = updated
      saveDb(db)
      return makeResponse(config, updated)
    }

    if (method === 'delete') {
      db.students.splice(idx, 1)
      saveDb(db)
      return makeResponse(config, {})
    }
  }

  throw makeHttpError(config, 404, `Endpoint not found: ${method.toUpperCase()} ${path}`)
}
