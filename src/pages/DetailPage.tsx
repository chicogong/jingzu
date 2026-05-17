import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import { useFavorites } from '../useFavorites'
import { useListings } from '../useListings'
import type { Listing } from '../types'

const dot = L.divIcon({
  className: '',
  html: '<div class="map-dot"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

/** 由字符串确定性派生一个非负整数(简单哈希),用于稳定生成 mock 数据 */
function hashString(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0 // 转回 32 位整数
  }
  return Math.abs(hash)
}

/** 周边配套设施一项 */
interface Amenity {
  icon: string
  category: string
  name: string
  minutes: number
}

/** 基于房源字段确定性生成周边配套(同一房源结果恒定) */
function buildAmenities(listing: Listing): Amenity[] {
  const seed = hashString(listing.id)
  /** 在 [min, max] 区间内由 salt 派生稳定的分钟数 */
  const pick = (salt: number, min: number, max: number): number =>
    min + (hashString(listing.id + ':' + salt) % (max - min + 1))

  const supermarkets = ['物美超市', '永辉超市', '京客隆', '盒马鲜生']
  const hospitals = ['社区卫生服务中心', '人民医院', '中医医院', '妇幼保健院']
  const parks = ['街心公园', '滨河公园', '城市绿地', '体育公园']
  const schools = ['中心小学', '实验中学', '第二小学', '外国语学校']
  const banks = ['工商银行', '建设银行', '中国银行', '招商银行']

  return [
    {
      icon: '🚇',
      category: '地铁',
      name: listing.subway,
      minutes: listing.subwayMinutes,
    },
    {
      icon: '🛒',
      category: '超市',
      name: supermarkets[seed % supermarkets.length],
      minutes: pick(1, 3, 12),
    },
    {
      icon: '🏥',
      category: '医院',
      name: hospitals[seed % hospitals.length],
      minutes: pick(2, 8, 20),
    },
    {
      icon: '🌳',
      category: '公园',
      name: parks[seed % parks.length],
      minutes: pick(3, 5, 15),
    },
    {
      icon: '🏫',
      category: '学校',
      name: schools[seed % schools.length],
      minutes: pick(4, 6, 18),
    },
    {
      icon: '🏦',
      category: '银行',
      name: banks[seed % banks.length],
      minutes: pick(5, 4, 14),
    },
  ]
}

export default function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const fav = useFavorites()
  const { listings } = useListings()
  const listing = listings.find((l) => l.id === id)

  // 当前展示的大图索引
  const [activeImage, setActiveImage] = useState(0)
  // 复制联系方式的反馈状态
  const [copied, setCopied] = useState(false)

  // 切换房源(如点击相似房源)时重置画廊到首图;回顶由全局 ScrollToTop 处理
  useEffect(() => {
    setActiveImage(0)
  }, [id])

  // 图集:cover 加 4 张 picsum 派生图
  const gallery = useMemo(() => {
    if (!listing) return []
    return [
      listing.cover,
      `https://picsum.photos/seed/${listing.id}-1/800/520`,
      `https://picsum.photos/seed/${listing.id}-2/800/520`,
      `https://picsum.photos/seed/${listing.id}-3/800/520`,
      `https://picsum.photos/seed/${listing.id}-4/800/520`,
    ]
  }, [listing])

  // 周边配套
  const amenities = useMemo(
    () => (listing ? buildAmenities(listing) : []),
    [listing],
  )

  // 相似房源:优先同区,不足 3 套用价格最接近的补足
  const similar = useMemo<Listing[]>(() => {
    if (!listing) return []
    const others = listings.filter((l) => l.id !== listing.id)
    const sameDistrict = others.filter((l) => l.district === listing.district)
    if (sameDistrict.length >= 3) {
      return sameDistrict.slice(0, 3)
    }
    const rest = others
      .filter((l) => l.district !== listing.district)
      .sort(
        (a, b) =>
          Math.abs(a.price - listing.price) -
          Math.abs(b.price - listing.price),
      )
    return [...sameDistrict, ...rest].slice(0, 3)
  }, [listing, listings])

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

  // 复制联系方式
  const handleCopy = () => {
    navigator.clipboard
      .writeText(listing.contact)
      .then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        // 复制失败时静默处理,不打断浏览
      })
  }

  return (
    <div className="page detail-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← 返回
      </button>

      {/* 图片画廊:大图 + 缩略图条 */}
      <div className="dp-gallery">
        <div className="dp-gallery-main">
          <img src={gallery[activeImage]} alt={listing.title} />
          <button
            type="button"
            className="dp-gallery-nav prev"
            aria-label="上一张"
            onClick={() =>
              setActiveImage((i) => (i - 1 + gallery.length) % gallery.length)
            }
          >
            ‹
          </button>
          <button
            type="button"
            className="dp-gallery-nav next"
            aria-label="下一张"
            onClick={() => setActiveImage((i) => (i + 1) % gallery.length)}
          >
            ›
          </button>
          <span className="dp-gallery-counter">
            {activeImage + 1} / {gallery.length}
          </span>
        </div>
        <div className="dp-thumbs">
          {gallery.map((src, index) => (
            <button
              key={src}
              type="button"
              className={`dp-thumb ${index === activeImage ? 'on' : ''}`}
              onClick={() => setActiveImage(index)}
              aria-label={`查看第 ${index + 1} 张图片`}
            >
              <img src={src} alt={`${listing.title} 图${index + 1}`} />
            </button>
          ))}
        </div>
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

      {/* 周边配套 */}
      <section className="detail-section">
        <h2>周边配套</h2>
        <ul className="dp-amenities">
          {amenities.map((item) => (
            <li className="dp-amenity" key={item.category}>
              <span className="dp-amenity-icon">{item.icon}</span>
              <span className="dp-amenity-body">
                <span className="dp-amenity-cat">{item.category}</span>
                <span className="dp-amenity-name">{item.name}</span>
              </span>
              <span className="dp-amenity-min">步行 {item.minutes} 分钟</span>
            </li>
          ))}
        </ul>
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
        <div className="dp-contact-row">
          <p className="detail-contact">📞 {listing.contact}</p>
          <button
            type="button"
            className={`dp-copy-btn ${copied ? 'done' : ''}`}
            onClick={handleCopy}
          >
            {copied ? '✓ 已复制' : '复制'}
          </button>
        </div>
        <p className="detail-note">
          发布于 {listing.publishedAt} · 房源信息为模拟数据,请勿拨打
        </p>
      </section>

      {/* 相似房源推荐 */}
      {similar.length > 0 && (
        <section className="detail-section">
          <h2>相似房源</h2>
          <div className="dp-similar">
            {similar.map((item) => (
              <Link
                key={item.id}
                to={`/listing/${item.id}`}
                className="dp-similar-card"
              >
                <div className="dp-similar-media">
                  <img src={item.cover} alt={item.title} />
                </div>
                <div className="dp-similar-body">
                  <p className="dp-similar-title">{item.title}</p>
                  <p className="dp-similar-meta">
                    {item.district} · {item.area} · {item.layout}
                  </p>
                  <p className="dp-similar-price">
                    <strong>{item.price.toLocaleString()}</strong> 元/月
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
