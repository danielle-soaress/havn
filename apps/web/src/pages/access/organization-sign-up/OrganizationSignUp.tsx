import { useState } from 'react'
import { ACCESS_OPEN } from '@/domain/accounts/accounts-service.ts'
import AccessComingSoon from '@/pages/access/components/AccessComingSoon.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import SignUpForm from './components/SignUpForm.tsx'
import SignUpSent from './components/SignUpSent.tsx'

function OrganizationSignUp() {
  const [sent, setSent] = useState<{ organizationName: string; email: string } | null>(null)

  if (!ACCESS_OPEN) {
    return (
      <AccessPage showSignIn={false}>
        <div className="mx-auto w-full max-w-140 pt-12 md:pt-30">
          <AccessComingSoon
            title="Cadastrar minha empresa"
            text="O cadastro de empresas ainda não está aberto. Quando abrir, é por aqui que a sua empresa começa a usar a Havn."
          />
        </div>
      </AccessPage>
    )
  }

  return (
    <AccessPage showSignIn={!sent}>{sent ? <SignUpSent {...sent} /> : <SignUpForm onSent={setSent} />}</AccessPage>
  )
}

export default OrganizationSignUp
