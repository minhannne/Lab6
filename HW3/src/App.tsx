import { countCurrentLosingStreak, type MatchResult } from './streak'
import { useEffect, useState } from 'react'
type TrackerData = {
  results: MatchResult[]
  standings: { club: string; points: number }[]
}
function App() {
  const [data, setData] = useState<TrackerData | null>(null)
const [loadFailed, setLoadFailed] = useState(false)

useEffect(() => {
  const controller = new AbortController()

  async function refresh() {
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}tracker.json`, {
        cache: 'no-store',
        signal: controller.signal,
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const nextData: TrackerData = await response.json()
      if (controller.signal.aborted) return

      setData(nextData)
      setLoadFailed(false)
    } catch {
      if (!controller.signal.aborted) setLoadFailed(true)
    }
  }

  void refresh()
  const timer = window.setInterval(refresh, 5000)

  return () => {
    window.clearInterval(timer)
    controller.abort()
  }
}, [])

if (!data) {
  return <main>{loadFailed ? 'Không tải được dữ liệu.' : 'Đang tải…'}</main>
}

const { results, standings } = data
  const teamIndex = standings.findIndex(({ club }) => club === 'Man Dan FC')
  const team = standings[teamIndex]
  const secondFromBottom = standings.at(-2)!
  const pointsDelta = team.points - secondFromBottom.points

  return (
    <main>
      <h1>Man Dan FC Tracker</h1>
      <p>{loadFailed ? 'Cập nhật thất bại. Đang hiển thị dữ liệu gần nhất.' : 'Dữ liệu mẫu'}</p>

      <dl>
        <dt>Chuỗi thua hiện tại</dt>
        <dd>{countCurrentLosingStreak(results)} trận</dd>
        <dt>Vị trí trên bảng xếp hạng</dt>
        <dd>{teamIndex + 1}/{standings.length}</dd>
        <dt>Cách đội áp chót</dt>
        <dd>{pointsDelta} điểm</dd>
      </dl>

      <section aria-labelledby="fan-reactions">
        <h2 id="fan-reactions">Phản ứng sau trận</h2>
        <p>“Mong đội giữ được thế trận tốt hơn ở hiệp hai trận tới.”</p>
      </section>
    </main>
  )
}

export default App  