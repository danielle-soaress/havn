import wordmark from '@/shared/brand/havn-wordmark.svg'
import Header from '@/shared/components/Header.tsx'

function MonitoringCenter() {
  return (
    <>
      <Header current="monitoring-center" />
      <main className="flex flex-1 flex-col items-center justify-center">
        <img src={wordmark} alt="Havn" width={160} />
        <p>Monitoring center</p>
      </main>
    </>
  )
}

export default MonitoringCenter
