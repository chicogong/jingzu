import { useMemo } from 'react'
import { useListings } from '../useListings'
import {
  PRICE_RANGES,
  collectSubwayLines,
  emptyFilters,
  type Filters,
} from '../filters'

interface Props {
  filters: Filters
  onChange: (f: Filters) => void
  /** 是否显示关键词搜索框 */
  showKeyword?: boolean
}

const ROOM_OPTIONS = [
  { value: 0, label: '不限' },
  { value: 1, label: '1 室' },
  { value: 2, label: '2 室' },
  { value: 3, label: '3 室+' },
]

export default function FilterBar({ filters, onChange, showKeyword = true }: Props) {
  const { listings } = useListings()
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch })
  const dirty = JSON.stringify(filters) !== JSON.stringify(emptyFilters)

  // 区域与地铁线路从当前房源动态汇总,后台新增的房源也会出现在筛选项里
  const districts = useMemo(
    () => Array.from(new Set(listings.map((l) => l.district))),
    [listings],
  )
  const subwayLines = useMemo(() => collectSubwayLines(listings), [listings])

  return (
    <div className="filterbar">
      {showKeyword && (
        <input
          className="kw-input"
          type="search"
          placeholder="搜索小区 / 商圈 / 关键词,如「望京」「近地铁」"
          value={filters.keyword}
          onChange={(e) => set({ keyword: e.target.value })}
        />
      )}

      <div className="filter-row">
        <label className="filter-group">
          <span>区域</span>
          <select
            value={filters.district}
            onChange={(e) => set({ district: e.target.value })}
          >
            <option value="">不限</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-group">
          <span>租金</span>
          <select
            value={filters.priceRange}
            onChange={(e) => set({ priceRange: e.target.value })}
          >
            <option value="">不限</option>
            {PRICE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-group">
          <span>方式</span>
          <select
            value={filters.rentType}
            onChange={(e) => set({ rentType: e.target.value })}
          >
            <option value="">不限</option>
            <option value="整租">整租</option>
            <option value="合租">合租</option>
          </select>
        </label>

        <label className="filter-group">
          <span>户型</span>
          <select
            value={filters.rooms}
            onChange={(e) => set({ rooms: Number(e.target.value) })}
          >
            {ROOM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-group">
          <span>地铁</span>
          <select
            value={filters.subwayLine}
            onChange={(e) => set({ subwayLine: e.target.value })}
          >
            <option value="">不限</option>
            {subwayLines.map((line) => (
              <option key={line} value={line}>
                {line}
              </option>
            ))}
          </select>
        </label>

        {dirty && (
          <button
            type="button"
            className="reset-btn"
            onClick={() => onChange({ ...emptyFilters })}
          >
            清空筛选
          </button>
        )}
      </div>
    </div>
  )
}
