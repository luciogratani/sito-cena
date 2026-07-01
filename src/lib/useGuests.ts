import { useCallback, useEffect, useState } from 'react'
import {
  addGuest,
  listGuests,
  subscribeGuests,
  type Guest,
} from './guests'

export function useGuests() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      setGuests(await listGuests())
    } catch (e) {
      console.error('Errore lettura ospiti', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsub = subscribeGuests(refresh)
    return unsub
  }, [refresh])

  const add = useCallback(
    async (name: string, coming: boolean) => {
      try {
        await addGuest(name, coming)
      } catch (e) {
        console.error('Errore salvataggio ospite', e)
      }
      await refresh()
    },
    [refresh],
  )

  const coming = guests.filter((g) => g.coming)
  const skipping = guests.filter((g) => !g.coming)

  return { guests, coming, skipping, loading, add }
}
