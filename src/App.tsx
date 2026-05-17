import { useEffect } from 'react'
import {
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import ListPage from './pages/ListPage'
import MapPage from './pages/MapPage'
import DetailPage from './pages/DetailPage'
import ComparePage from './pages/ComparePage'
import AdminPage from './pages/AdminPage'
import { MAX_COMPARE, useCompare } from './useCompare'

/** 路由切换时回到页面顶部(各页面间跳转不再保留上一页的滚动位置)。 */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/** 底部浮动对比栏:对比清单非空时显示。 */
function CompareBar() {
  const { ids, clear } = useCompare()
  const navigate = useNavigate()

  if (ids.length === 0) return null

  return (
    <div className="cmp-bar">
      <span className="cmp-bar-info">
        已选 <strong>{ids.length}</strong> / {MAX_COMPARE} 套房源待对比
      </span>
      <div className="cmp-bar-actions">
        <button type="button" className="cmp-bar-clear" onClick={clear}>
          清空
        </button>
        <button
          type="button"
          className="cmp-bar-go"
          disabled={ids.length < 2}
          onClick={() => navigate('/compare')}
        >
          去对比
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const { ids } = useCompare()

  return (
    <div className={ids.length > 0 ? 'app has-cmp-bar' : 'app'}>
      <ScrollToTop />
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
          <NavLink to="/compare" className="nav-link">
            房源对比
            {ids.length > 0 && (
              <span className="cmp-nav-badge">{ids.length}</span>
            )}
          </NavLink>
          <NavLink to="/admin" className="nav-link nav-link-admin">
            管理后台
          </NavLink>
        </nav>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<ListPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/listing/:id" element={<DetailPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>

      <footer className="footer">
        京租 · 演示版 · 房源为模拟数据,仅用于功能演示
      </footer>

      <CompareBar />
    </div>
  )
}
