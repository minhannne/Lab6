import { getLosingStreak, type MatchResult } from './lib/losingStreak'
import { sampleResults } from './lib/sampleResults'
import { isSecondFromBottom } from './lib/standings'
import './App.css'

const team = 'Man Dan FC'
const results = sampleResults
const standings = ['Northside FC', 'Riverside FC', 'City Athletic', team, 'South United']
const resultLabels: Record<MatchResult, string> = { W: 'Thắng', D: 'Hòa', L: 'Thua' }

function App() {
  const streak = getLosingStreak(results)
  const secondFromBottom = isSecondFromBottom(standings, team)

  return (
    <main className="dashboard">
      <header className="page-header">
        <p className="eyebrow">THEO DÕI PHONG ĐỘ</p>
        <h1>Man Dan FC</h1>
        <p className="subtitle">Chuỗi trận gần đây và vị trí trên bảng xếp hạng</p>
        <p className="sample-notice">Dữ liệu minh họa</p>
      </header>

      <section className="overview" aria-label="Tổng quan đội bóng">
        <article className="card streak-card">
          <h2>Chuỗi trận thua</h2>
          <p className="streak-number">{streak} <span>trận liên tiếp</span></p>
          <p className="muted">Tính từ trận gần nhất</p>
        </article>
        <article className="card">
          <h2>Vị trí hiện tại</h2>
          <p className="rank-number">{standings.indexOf(team) + 1}<span> / {standings.length}</span></p>
          <p className="rank-status">{secondFromBottom ? 'Đang đứng áp chót' : 'Không đứng áp chót'}</p>
        </article>
      </section>

      <div className="details">
        <section className="card">
          <h2>Kết quả gần đây</h2>
          <p className="muted">Từ trận cũ nhất đến trận mới nhất</p>
          <ol className="results">
            {results.map((result, index) => (
              <li key={index} className={`result result-${result.toLowerCase()}`}>
                <span className="match-label">Trận {index + 1}</span>
                <strong>{resultLabels[result]}</strong>
              </li>
            ))}
          </ol>
        </section>

        <section className="card">
          <h2>Bảng xếp hạng</h2>
          <table>
            <thead><tr><th scope="col">Hạng</th><th scope="col">Đội</th></tr></thead>
            <tbody>
              {standings.map((name, index) => (
                <tr key={name} className={name === team ? 'highlight' : ''}>
                  <td>{index + 1}</td><td>{name}{name === team && <span className="team-tag">Đội đang theo dõi</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  )
}

export default App

