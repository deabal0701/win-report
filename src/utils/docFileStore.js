/**
 * [파일 불러오기] 양식의 PDF 원본 보관소.
 * localStorage 에는 이름·크기·형식만 두고, Blob 은 IndexedDB 에 넣습니다.
 * IndexedDB 를 쓸 수 없는 환경에서는 이번 세션 메모리에만 둡니다.
 */
const DB_NAME = 'win-report-doc-mng'
const STORE_NAME = 'files'
const DB_VERSION = 1

let memoryFiles = new Map()
let dbPromise = null

function hasIndexedDb() {
  return typeof indexedDB !== 'undefined' && indexedDB !== null
}

function openDb() {
  if (!hasIndexedDb()) return Promise.resolve(null)
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve) => {
    let request
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION)
    } catch {
      resolve(null)
      return
    }
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'docId' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => resolve(null)
    request.onblocked = () => resolve(null)
  })
  return dbPromise
}

function runRequest(db, mode, executor) {
  return new Promise((resolve) => {
    let transaction
    try {
      transaction = db.transaction(STORE_NAME, mode)
    } catch {
      resolve(null)
      return
    }
    const store = transaction.objectStore(STORE_NAME)
    let request
    try {
      request = executor(store)
    } catch {
      resolve(null)
      return
    }
    request.onsuccess = () => resolve(request.result ?? null)
    request.onerror = () => resolve(null)
    transaction.onerror = () => resolve(null)
  })
}

export async function putFile(docId, blob, meta = {}) {
  if (!docId) return false
  const record = { docId, blob, meta, savedAt: new Date().toISOString() }
  memoryFiles.set(docId, record)
  const db = await openDb()
  if (!db) return false
  const result = await runRequest(db, 'readwrite', (store) => store.put(record))
  return result !== null
}

export async function getFile(docId) {
  if (!docId) return null
  const db = await openDb()
  if (db) {
    const record = await runRequest(db, 'readonly', (store) => store.get(docId))
    if (record) return record
  }
  return memoryFiles.get(docId) || null
}

export async function deleteFile(docId) {
  if (!docId) return false
  memoryFiles.delete(docId)
  const db = await openDb()
  if (!db) return false
  await runRequest(db, 'readwrite', (store) => store.delete(docId))
  return true
}

export async function hasFile(docId) {
  return Boolean(await getFile(docId))
}

/** 테스트용 — 메모리 보관분을 비웁니다. */
export function resetFileStoreForTests() {
  memoryFiles = new Map()
  dbPromise = null
}
