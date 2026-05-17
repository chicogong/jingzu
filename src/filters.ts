import type { Listing } from './types'

export interface Filters {
  /** 行政区,空字符串表示不限 */
  district: string
  /** 出租方式,空字符串表示不限 */
  rentType: string
  /** 价格区间 id,见 PRICE_RANGES */
  priceRange: string
  /** 户型(室),0 表示不限 */
  rooms: number
  /** 关键词,匹配标题 / 商圈 / 标签 */
  keyword: string
}

export const emptyFilters: Filters = {
  district: '',
  rentType: '',
  priceRange: '',
  rooms: 0,
  keyword: '',
}

export const PRICE_RANGES: { id: string; label: string; min: number; max: number }[] = [
  { id: 'p1', label: '3000 以下', min: 0, max: 3000 },
  { id: 'p2', label: '3000-5000', min: 3000, max: 5000 },
  { id: 'p3', label: '5000-8000', min: 5000, max: 8000 },
  { id: 'p4', label: '8000-12000', min: 8000, max: 12000 },
  { id: 'p5', label: '12000 以上', min: 12000, max: Infinity },
]

export type SortKey = 'default' | 'priceAsc' | 'priceDesc' | 'newest'

/** 按筛选条件过滤房源 */
export function applyFilters(items: Listing[], f: Filters): Listing[] {
  const range = PRICE_RANGES.find((r) => r.id === f.priceRange)
  const kw = f.keyword.trim().toLowerCase()
  return items.filter((l) => {
    if (f.district && l.district !== f.district) return false
    if (f.rentType && l.rentType !== f.rentType) return false
    if (f.rooms && l.rooms !== f.rooms) return false
    if (range && (l.price < range.min || l.price >= range.max)) return false
    if (kw) {
      const hay = [l.title, l.area, l.district, ...l.tags]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  })
}

/** 按指定方式排序(返回新数组) */
export function sortListings(items: Listing[], key: SortKey): Listing[] {
  const out = [...items]
  switch (key) {
    case 'priceAsc':
      return out.sort((a, b) => a.price - b.price)
    case 'priceDesc':
      return out.sort((a, b) => b.price - a.price)
    case 'newest':
      return out.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    default:
      return out
  }
}
