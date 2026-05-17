import { Link, useNavigate, useParams } from 'react-router-dom'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import { listings } from '../data/listings'
import { useFavorites } from '../useFavorites'

const dot = L.divIcon({
  className: '',
  html: '<div class="map-dot"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

export default function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const fav = useFavorites()
  const listing = listings.find((l) => l.id === id)

  if (!listing) {
    return (
      <div className="page">
        <div className="empty">
          房源不存在或已下架。<Link to="/">返回房源列表</Link>
        </div>
      </div>
    )
  }

  const facts: [string, string][] = [
    ['月租金', `${listing.price.toLocaleString()} 元`],
    ['户型', listing.layout],
    ['面积', `${listing.size} ㎡`],
    ['出租方式', listing.rentType],
    ['朝向', listing.orientation],
    ['楼层', listing.floor],
    ['所在区域', `${listing.district} · ${listing.area}`],
    ['最近地铁', `${listing.subway}(步行 ${listing.subwayMinutes} 分钟)`],
  ]

  return (
    <div className="page detail-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← 返回
      </button>

      <div className="detail-hero">
        <img src={listing.cover} alt={listing.title} />
      </div>

      <div className="detail-head">
        <div>
          <h1 className="detail-title">{listing.title}</h1>
          <p className="detail-price">
            <strong>{listing.price.toLocaleString()}</strong> 元/月
          </p>
        </div>
        <button
          className={`fav-btn-lg ${fav.has(listing.id) ? 'on' : ''}`}
          onClick={() => fav.toggle(listing.id)}
        >
          {fav.has(listing.id) ? '♥ 已收藏' : '♡ 收藏'}
        </button>
      </div>

      <div className="detail-tags">
        {listing.tags.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>

      <section className="detail-section">
        <h2>房源信息</h2>
        <div className="facts">
          {facts.map(([k, v]) => (
            <div className="fact" key={k}>
              <span className="fact-k">{k}</span>
              <span className="fact-v">{v}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <h2>房源描述</h2>
        <p className="detail-desc">{listing.description}</p>
      </section>

      <section className="detail-section">
        <h2>位置</h2>
        <div className="detail-map">
          <MapContainer
            center={[listing.lat, listing.lng]}
            zoom={14}
            scrollWheelZoom={false}
            className="leaflet-root"
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[listing.lat, listing.lng]} icon={dot} />
          </MapContainer>
        </div>
      </section>

      <section className="detail-section">
        <h2>联系方式</h2>
        <p className="detail-contact">📞 {listing.contact}</p>
        <p className="detail-note">
          发布于 {listing.publishedAt} · 房源信息为模拟数据,请勿拨打
        </p>
      </section>
    </div>
  )
}
