import { useEffect, useRef } from 'react'
import { onSignOut, signOut } from '@/domain/accounts/accounts-service.ts'
import { goToSignIn } from '../lib/loadCenter.ts'

const MAX_WAIT_MS = 3000

export function useSignOut(): () => void {
  const leaving = useRef(false)

  useEffect(
    () =>
      onSignOut(() => {
        if (!leaving.current) goToSignIn()
      }),
    [],
  )

  return () => {
    leaving.current = true
    setTimeout(goToSignIn, MAX_WAIT_MS)
    void signOut().finally(goToSignIn)
  }
}
