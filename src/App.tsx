import { NavLink, Route, Routes } from 'react-router-dom'
import ListPage from './pages/ListPage'
import MapPage from './pages/MapPage'
import DetailPage from './pages/DetailPage'

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand-logo">🏠</span>
          <span className="brand-name">京租</span>
          <span className="brand-sub">北京租房查找</span>
        </NavLink>
        <nav className="nav">
          <NavLink to="/" end className="nav-link">
            房源列表
          </NavLink>
          <NavLink to="/map" className="nav-link">
            地图找房
          </NavLink>
        </nav>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<ListPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/listing/:id" element={<DetailPage />} />
        </Routes>
      </main>

      <footer className="footer">
        京租 · 演示版 · 房源为模拟数据,仅用于功能演示
      </footer>
    </div>
  )
}
