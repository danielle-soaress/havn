import { useState } from 'react'

export type DraftStatus = 'editing' | 'saving' | 'saved' | 'failed'

export function useSettingsDraft<Value>(initial: Value, save: (draft: Value) => Promise<Value>) {
  const [stored, setStored] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [status, setStatus] = useState<DraftStatus>('editing')

  const change = (changes: Partial<Value>) => {
    setDraft((current) => ({ ...current, ...changes }))
    setStatus('editing')
  }

  const discard = () => {
    setDraft(stored)
    setStatus('editing')
  }

  const submit = async () => {
    setStatus('saving')
    try {
      const saved = await save(draft)
      setStored(saved)
      setDraft((current) => (current === draft ? saved : current))
      setStatus((current) => (current === 'saving' ? 'saved' : current))
    } catch {
      setStatus('failed')
    }
  }

  return { draft, status, change, discard, submit }
}
