import { useCallback, useEffect, useRef, useState } from 'react'

import {
  STORAGE_LIMIT_BYTES,
  deleteCreation,
  getCreationBlob,
  getCreations,
  getStorageUsage,
} from '../services/storage'
import type { Creation } from '../types/polaroid'

export type CreationWithPreview = Creation & { previewUrl: string }

export const useCreations = () => {
  const [creations, setCreations] = useState<CreationWithPreview[]>([])
  const creationsRef = useRef<CreationWithPreview[]>([])
  const [loading, setLoading] = useState(true)
  const [usage, setUsage] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [items, totalUsage] = await Promise.all([
        getCreations(),
        getStorageUsage(),
      ])
      const enriched: CreationWithPreview[] = await Promise.all(
        items
          .sort((a, b) => b.createdAt - a.createdAt)
          .map(async (creation) => {
            const blob = await getCreationBlob(creation.previewBlobKey)
            const previewUrl = blob ? URL.createObjectURL(blob) : ''
            return { ...creation, previewUrl }
          }),
      )
      creationsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl))
      creationsRef.current = enriched
      setCreations(enriched)
      setUsage(totalUsage)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load creations')
    } finally {
      setLoading(false)
    }
  }, [])

  const remove = useCallback(
    async (creation: Creation) => {
      await deleteCreation(creation.id, {
        originalBlobKey: creation.originalBlobKey,
        previewBlobKey: creation.previewBlobKey,
      })
      await refresh()
    },
    [refresh],
  )

  useEffect(() => {
    refresh()
    return () => {
      creationsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl))
      creationsRef.current = []
    }
  }, [refresh])

  return {
    creations,
    loading,
    usage,
    limit: STORAGE_LIMIT_BYTES,
    error,
    refresh,
    remove,
  }
}
