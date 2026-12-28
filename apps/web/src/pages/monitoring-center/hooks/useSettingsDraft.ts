import { useState } from 'react'

export type DraftStatus = 'editing' | 'saving' | 'saved'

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
    const saved = await save(draft)
    setStored(saved)
    setDraft(saved)
    setStatus('saved')
  }

  return { draft, status, change, discard, submit }
}
