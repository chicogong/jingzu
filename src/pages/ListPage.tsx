import { useMemo, useState } from 'react'
import FilterBar from '../components/FilterBar'
import ListingCard from '../components/ListingCard'
import { listings } from '../data/listings'
import {
  applyFilters,
  emptyFilters,
  sortListings,
  type Filters,
  type SortKey,
} from '../filters'
import { useFavorites } from '../useFavorites'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default', label: '综合排序' },
  { value: 'priceAsc', label: '租金从低到高' },
  { value: 'priceDesc', label: '租金从高到低' },
  { value: 'newest', label: '最新发布' },
]

export default function ListPage() {
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [sort, setSort] = useState<SortKey>('default')
  const [onlyFav, setOnlyFav] = useState(false)
  const fav = useFavorites()

  const results = useMemo(() => {
    let r = applyFilters(listings, filters)
    if (onlyFav) r = r.filter((l) => fav.has(l.id))
    return sortListings(r, sort)
  }, [filters, sort, onlyFav, fav])

  return (
    <div className="page">
      <FilterBar filters={filters} onChange={setFilters} />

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
            {SORT_OPTIONS.map((o) => (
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
            />
          ))}
        </div>
      )}
    </div>
  )
}
