import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import FilterBar from '../components/FilterBar'
import { listings } from '../data/listings'
import { applyFilters, emptyFilters, type Filters } from '../filters'

/** 北京市中心 */
const BEIJING_CENTER: [number, number] = [39.92, 116.42]
/** 默认缩放级别:覆盖北京全市(含通州、大兴、昌平等远郊) */
const BEIJING_ZOOM = 10

/** 用价格气泡作为地图标记,避免依赖 Leaflet 默认图标资源 */
function priceIcon(price: number, share: boolean) {
  const text = price >= 10000 ? `${(price / 10000).toFixed(1)}万` : `${price}`
  return L.divIcon({
    className: '',
    html: `<div class="price-pin ${share ? 'share' : 'whole'}">${text}</div>`,
    iconSize: [56, 28],
    iconAnchor: [28, 28],
  })
}

export default function MapPage() {
  const [filters, setFilters] = useState<Filters>(emptyFilters)

  const results = useMemo(() => applyFilters(listings, filters), [filters])

  return (
    <div className="page map-page">
      <FilterBar filters={filters} onChange={setFilters} showKeyword={false} />
      <div className="map-hint">
        地图上共 <strong>{results.length}</strong> 套房源 · 点击价格气泡查看详情
      </div>
      <div className="map-wrap">
        <MapContainer
          center={BEIJING_CENTER}
          zoom={BEIJING_ZOOM}
          minZoom={9}
          scrollWheelZoom
          className="leaflet-root"
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {results.map((l) => (
            <Marker
              key={l.id}
              position={[l.lat, l.lng]}
              icon={priceIcon(l.price, l.rentType === '合租')}
            >
              <Popup>
                <div className="map-popup">
                  <img src={l.cover} alt={l.title} />
                  <div className="map-popup-body">
                    <strong>{l.title}</strong>
                    <span>
                      {l.area} · {l.layout} · {l.size}㎡
                    </span>
                    <span className="map-popup-price">
                      {l.price.toLocaleString()} 元/月
                    </span>
                    <Link to={`/listing/${l.id}`} className="map-popup-link">
                      查看详情 →
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}
