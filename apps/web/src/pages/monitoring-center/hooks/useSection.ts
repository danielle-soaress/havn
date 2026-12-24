import { useSyncExternalStore } from 'react'
import { sectionFromHash, type Role, type Section } from '../navigation.ts'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useSection(role: Role): Section {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return sectionFromHash(hash, role)
}
