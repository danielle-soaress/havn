import wordmark from '@/shared/brand/havn-wordmark.svg'
import Header from '@/shared/components/Header.tsx'

function Home() {
  return (
    <>
      <Header current="home" />
      <main className="flex flex-1 flex-col items-center justify-center">
        <img src={wordmark} alt="Havn" width={160} />
        <p>Landing pageee ihuu :)</p>
      </main>
    </>
  )
}

export default Home
