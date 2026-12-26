import { useState } from 'react'
import AccessPage from '@/shared/components/AccessPage.tsx'
import SignUpForm from './components/SignUpForm.tsx'
import SignUpSent from './components/SignUpSent.tsx'

function OrganizationSignUp() {
  const [sent, setSent] = useState<{ organizationName: string; email: string } | null>(null)

  return (
    <AccessPage showSignIn={!sent}>{sent ? <SignUpSent {...sent} /> : <SignUpForm onSent={setSent} />}</AccessPage>
  )
}

export default OrganizationSignUp
