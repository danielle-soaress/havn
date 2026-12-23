import { lazy, Suspense } from 'react'
import Header from '@/shared/components/Header.tsx'
import MonitoringScreen from './components/MonitoringScreen.tsx'
import { wantsTestMode } from './config.ts'


const TestModeScreen =
  import.meta.env.VITE_APP_ENV !== 'prod' ? lazy(() => import('./components/TestModeScreen.tsx')) : null

function Node() {
  const testMode = TestModeScreen !== null && wantsTestMode(window.location.search)

  return (
    <>
      <Header current="node" />
      {testMode ? (
        <Suspense fallback={null}>
          <TestModeScreen />
        </Suspense>
      ) : (
        <MonitoringScreen />
      )}
    </>
  )
}

export default Node
