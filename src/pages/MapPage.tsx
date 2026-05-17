import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import FilterBar from '../components/FilterBar'
import { applyFilters, emptyFilters, type Filters } from '../filters'
import { haversineKm } from '../geo'
import { useListings } from '../useListings'

/** 北京市中心 */
const BEIJING_CENTER: [number, number] = [39.92, 116.42]
/** 默认缩放级别:覆盖北京全市(含通州、大兴、昌平等远郊) */
const BEIJING_ZOOM = 10

/** 画圈半径范围与默认值(公里) */
const RADIUS_MIN = 0.5
const RADIUS_MAX = 8
const RADIUS_STEP = 0.5
const RADIUS_DEFAULT = 2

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

/** 圆心类型 */
type CircleCenter = { lat: number; lng: number }

/**
 * 地图点击监听组件:画圈模式下捕获一次点击,设定圈选圆心。
 * react-leaflet 的事件需借助子组件 + useMapEvents 注册。
 */
function MapClickCatcher({
  active,
  onPick,
}: {
  active: boolean
  onPick: (center: CircleCenter) => void
}) {
  useMapEvents({
    click(e) {
      if (!active) return
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

export default function MapPage() {
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  /** 是否处于画圈模式 */
  const [circleMode, setCircleMode] = useState(false)
  /** 圈选圆心,未设定时为 null */
  const [circleCenter, setCircleCenter] = useState<CircleCenter | null>(null)
  /** 圈选半径(公里) */
  const [radiusKm, setRadiusKm] = useState(RADIUS_DEFAULT)
  const { listings } = useListings()

  /** FilterBar 筛选结果 */
  const filtered = useMemo(
    () => applyFilters(listings, filters),
    [listings, filters],
  )

  /** 叠加圈选条件后的最终房源 */
  const results = useMemo(() => {
    if (!circleCenter) return filtered
    return filtered.filter(
      (l) => haversineKm(circleCenter, { lat: l.lat, lng: l.lng }) <= radiusKm,
    )
  }, [filtered, circleCenter, radiusKm])

  /** 退出画圈模式并清除圈选 */
  function clearCircle() {
    setCircleMode(false)
    setCircleCenter(null)
    setRadiusKm(RADIUS_DEFAULT)
  }

  /** 切换画圈开关 */
  function toggleCircleMode() {
    if (circleMode) {
      clearCircle()
    } else {
      setCircleMode(true)
    }
  }

  return (
    <div className="page map-page">
      <FilterBar filters={filters} onChange={setFilters} showKeyword={false} />

      {/* 画圈找房工具栏 */}
      <div className="circle-toolbar">
        <button
          type="button"
          className={`circle-toggle ${circleMode ? 'active' : ''}`}
          onClick={toggleCircleMode}
        >
          ✏️ 画圈找房
        </button>

        {circleMode && !circleCenter && (
          <span className="circle-tip">点击地图设置圈选中心</span>
        )}

        {circleMode && circleCenter && (
          <div className="circle-controls">
            <label className="circle-slider">
              <span>半径</span>
              <input
                type="range"
                min={RADIUS_MIN}
                max={RADIUS_MAX}
                step={RADIUS_STEP}
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
              />
              <span className="circle-radius-value">
                {radiusKm.toFixed(1)} km
              </span>
            </label>
          </div>
        )}

        {circleCenter && (
          <button
            type="button"
            className="circle-clear"
            onClick={clearCircle}
          >
            清除圈选
          </button>
        )}
      </div>

      <div className="map-hint">
        {circleCenter ? (
          <>
            圈内 <strong>{results.length}</strong> 套房源 · 半径{' '}
            <strong>{radiusKm.toFixed(1)} km</strong>
          </>
        ) : (
          <>
            地图上共 <strong>{results.length}</strong> 套房源 ·
            点击价格气泡查看详情
          </>
        )}
      </div>

      <div className={`map-wrap ${circleMode ? 'circle-picking' : ''}`}>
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

          {/* 画圈模式下监听地图点击以设定圆心 */}
          <MapClickCatcher
            active={circleMode}
            onPick={(c) => setCircleCenter(c)}
          />

          {/* 圈选范围圆,品牌色半透明填充 */}
          {circleCenter && (
            <Circle
              center={[circleCenter.lat, circleCenter.lng]}
              radius={radiusKm * 1000}
              pathOptions={{
                color: '#1f7a5a',
                fillColor: '#1f7a5a',
                fillOpacity: 0.15,
                weight: 2,
              }}
            />
          )}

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
