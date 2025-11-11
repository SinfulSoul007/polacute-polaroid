import { openDB, type DBSchema } from 'idb'

import type { Creation } from '../types/polaroid'

interface PolaroidDB extends DBSchema {
  creations: {
    key: string
    value: Creation
  }
  blobs: {
    key: string
    value: Blob
  }
}

const DB_NAME = 'polaroid-app'
const DB_VERSION = 1
export const STORAGE_LIMIT_BYTES = 200 * 1024 * 1024

const dbPromise = openDB<PolaroidDB>(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('creations')) {
      db.createObjectStore('creations', { keyPath: 'id' })
    }
    if (!db.objectStoreNames.contains('blobs')) {
      db.createObjectStore('blobs')
    }
  },
})

export const saveCreationRecord = async (
  creation: Creation,
  blobs: { original: Blob; preview: Blob },
) => {
  const db = await dbPromise
  const tx = db.transaction(['creations', 'blobs'], 'readwrite')
  await tx.objectStore('creations').put(creation)
  await tx.objectStore('blobs').put(blobs.original, creation.originalBlobKey)
  await tx.objectStore('blobs').put(blobs.preview, creation.previewBlobKey)
  await tx.done
  return creation.id
}

export const getCreations = async () => {
  const db = await dbPromise
  return db.getAll('creations')
}

export const getCreationBlob = async (key: string) => {
  const db = await dbPromise
  return db.get('blobs', key)
}

export const deleteCreation = async (
  creationId: string,
  blobKeys: { originalBlobKey: string; previewBlobKey: string },
) => {
  const db = await dbPromise
  const tx = db.transaction(['creations', 'blobs'], 'readwrite')
  await tx.objectStore('creations').delete(creationId)
  await tx.objectStore('blobs').delete(blobKeys.originalBlobKey)
  await tx.objectStore('blobs').delete(blobKeys.previewBlobKey)
  await tx.done
}

export const getStorageUsage = async () => {
  const db = await dbPromise
  const tx = db.transaction('blobs')
  let total = 0
  let cursor = await tx.store.openCursor()
  while (cursor) {
    total += cursor.value?.size ?? 0
    cursor = await cursor.continue()
  }
  await tx.done
  return total
}
