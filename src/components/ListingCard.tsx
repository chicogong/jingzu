import { Link } from 'react-router-dom'
import type { Listing } from '../types'
import { estimateCommuteMinutes } from '../geo'

interface Props {
  listing: Listing
  favorite: boolean
  onToggleFavorite: (id: string) => void
  /** 通勤找房开启时:到所选工作地点的直线距离(公里) */
  commuteKm?: number
  /** 所选工作地点名称 */
  commuteTo?: string
}

export default function ListingCard({
  listing,
  favorite,
  onToggleFavorite,
  commuteKm,
  commuteTo,
}: Props) {
  return (
    <Link to={`/listing/${listing.id}`} className="card">
      <div className="card-media">
        <img src={listing.cover} alt={listing.title} loading="lazy" />
        <span className={`tag-rent ${listing.rentType === '整租' ? 'whole' : 'share'}`}>
          {listing.rentType}
        </span>
        <button
          type="button"
          className={`fav-btn ${favorite ? 'on' : ''}`}
          aria-label={favorite ? '取消收藏' : '收藏'}
          onClick={(e) => {
            e.preventDefault()
            onToggleFavorite(listing.id)
          }}
        >
          {favorite ? '♥' : '♡'}
        </button>
      </div>
      <div className="card-body">
        <h3 className="card-title">{listing.title}</h3>
        <p className="card-meta">
          {listing.district} · {listing.area} · {listing.layout} ·{' '}
          {listing.size}㎡
        </p>
        <p className="card-subway">
          🚇 {listing.subway} · 步行 {listing.subwayMinutes} 分钟
        </p>
        {commuteKm !== undefined && (
          <p className="card-commute">
            🧭 距{commuteTo} {commuteKm.toFixed(1)} km · 通勤约{' '}
            {estimateCommuteMinutes(commuteKm)} 分钟
          </p>
        )}
        <div className="card-tags">
          {listing.tags.slice(0, 3).map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <div className="card-price">
          <strong>{listing.price.toLocaleString()}</strong> 元/月
        </div>
      </div>
    </Link>
  )
}
