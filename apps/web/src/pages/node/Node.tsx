import { lazy, Suspense } from 'react'
import Header from '@/shared/components/Header.tsx'
import PointScreen from './components/PointScreen.tsx'
import { wantsTestMode } from './config.ts'

const TestModeScreen =
  import.meta.env.VITE_APP_ENV !== 'prod' ? lazy(() => import('./components/TestModeScreen.tsx')) : null

function Node() {
  const testMode = TestModeScreen !== null && wantsTestMode(window.location.search)

  return (
    <Suspense fallback={null}>
      {testMode ? (
        <>
          <Header current="node" />
          <TestModeScreen />
        </>
      ) : (
        <PointScreen />
      )}
    </Suspense>
  )
}

export default Node
