import { useMemo, useState } from 'react'
import FilterBar from '../components/FilterBar'
import ListingCard from '../components/ListingCard'
import { landmarks } from '../data/landmarks'
import { haversineKm } from '../geo'
import { useListings } from '../useListings'
import {
  applyFilters,
  emptyFilters,
  sortListings,
  type Filters,
  type SortKey,
} from '../filters'
import { useFavorites } from '../useFavorites'

const BASE_SORT: { value: SortKey; label: string }[] = [
  { value: 'default', label: '综合排序' },
  { value: 'priceAsc', label: '租金从低到高' },
  { value: 'priceDesc', label: '租金从高到低' },
  { value: 'newest', label: '最新发布' },
]

/** 通勤范围选项,单位公里;0 表示不限 */
const COMMUTE_RANGES = [
  { value: 0, label: '不限距离' },
  { value: 3, label: '3 km 内' },
  { value: 5, label: '5 km 内' },
  { value: 8, label: '8 km 内' },
  { value: 12, label: '12 km 内' },
]

export default function ListPage() {
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [sort, setSort] = useState<SortKey>('default')
  const [onlyFav, setOnlyFav] = useState(false)
  const [commuteId, setCommuteId] = useState('')
  const [maxCommuteKm, setMaxCommuteKm] = useState(0)
  const fav = useFavorites()
  const { listings } = useListings()

  const landmark = landmarks.find((l) => l.id === commuteId)

  /** 每条房源到所选工作地点的直线距离 */
  const commuteKm = useMemo(() => {
    const map = new Map<string, number>()
    if (landmark) {
      for (const l of listings) map.set(l.id, haversineKm(landmark, l))
    }
    return map
  }, [landmark, listings])

  const results = useMemo(() => {
    let r = applyFilters(listings, filters)
    if (onlyFav) r = r.filter((l) => fav.has(l.id))
    if (landmark && maxCommuteKm > 0) {
      r = r.filter((l) => (commuteKm.get(l.id) ?? Infinity) <= maxCommuteKm)
    }
    const effectiveSort: SortKey = !landmark && sort === 'commute' ? 'default' : sort
    return sortListings(r, effectiveSort, commuteKm)
  }, [listings, filters, sort, onlyFav, fav, landmark, maxCommuteKm, commuteKm])

  const sortOptions = landmark
    ? [...BASE_SORT, { value: 'commute' as SortKey, label: '通勤距离最近' }]
    : BASE_SORT

  return (
    <div className="page">
      <FilterBar filters={filters} onChange={setFilters} />

      <div className="commute-bar">
        <span className="commute-label">🧭 通勤找房</span>
        <select
          value={commuteId}
          onChange={(e) => {
            const id = e.target.value
            setCommuteId(id)
            if (id) setSort('commute')
            else {
              setMaxCommuteKm(0)
              setSort('default')
            }
          }}
        >
          <option value="">选择工作地点</option>
          {landmarks.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
        {landmark && (
          <select
            value={maxCommuteKm}
            onChange={(e) => setMaxCommuteKm(Number(e.target.value))}
          >
            {COMMUTE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        )}
        {landmark && (
          <span className="commute-hint">
            已按到「{landmark.name}」的距离排序
          </span>
        )}
      </div>

      <div className="result-bar">
        <span className="result-count">
          共 <strong>{results.length}</strong> 套房源
        </span>
        <div className="result-tools">
          <label className="fav-filter">
            <input
              type="checkbox"
              checked={onlyFav}
              onChange={(e) => setOnlyFav(e.target.checked)}
            />
            只看收藏 ({fav.ids.length})
          </label>
          <select
            className="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="empty">没有符合条件的房源,试试放宽筛选条件 🔍</div>
      ) : (
        <div className="card-grid">
          {results.map((l) => (
            <ListingCard
              key={l.id}
              listing={l}
              favorite={fav.has(l.id)}
              onToggleFavorite={fav.toggle}
              commuteKm={landmark ? commuteKm.get(l.id) : undefined}
              commuteTo={landmark?.name}
            />
          ))}
        </div>
      )}
    </div>
  )
}
