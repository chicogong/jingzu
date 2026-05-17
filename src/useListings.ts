import { useCallback, useEffect, useState } from 'react'
import type { District, Listing } from './types'
import { listings as seedListings } from './data/listings'
import { DISTRICTS, DISTRICT_CENTER } from './data/districts'

const KEY = 'jingzu.listings'
const CHANGE_EVENT = 'jingzu.listings-change'

/**
 * 读取房源数据。
 * 已在后台自定义过则取 localStorage;否则回退到内置示例数据(种子)。
 */
function load(): Listing[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seedListings
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Listing[]) : seedListings
  } catch {
    return seedListings
  }
}

/** 写入并广播变更,使所有 useListings 实例同步刷新 */
function persist(next: Listing[]) {
  localStorage.setItem(KEY, JSON.stringify(next))
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** 生成新房源 id */
function makeId(): string {
  return (
    'bj-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  )
}

function asStr(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function asNum(v: unknown, fallback: number): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

/** 把任意对象规整为合法的 Listing,缺失字段用默认值补齐 */
function normalize(raw: Record<string, unknown>): Listing {
  const district = (DISTRICTS as string[]).includes(asStr(raw.district))
    ? (raw.district as District)
    : '朝阳'
  const center = DISTRICT_CENTER[district]
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === 'string')
    : []
  return {
    id: asStr(raw.id) || makeId(),
    title: asStr(raw.title, '未命名房源'),
    district,
    area: asStr(raw.area),
    price: asNum(raw.price, 0),
    layout: asStr(raw.layout),
    rooms: asNum(raw.rooms, 1),
    size: asNum(raw.size, 0),
    rentType: raw.rentType === '合租' ? '合租' : '整租',
    subway: asStr(raw.subway),
    subwayMinutes: asNum(raw.subwayMinutes, 0),
    floor: asStr(raw.floor),
    orientation: asStr(raw.orientation),
    tags,
    lat: asNum(raw.lat, center.lat),
    lng: asNum(raw.lng, center.lng),
    cover: asStr(raw.cover) || `https://picsum.photos/seed/${makeId()}/640/420`,
    description: asStr(raw.description),
    contact: asStr(raw.contact),
    publishedAt: asStr(raw.publishedAt) || new Date().toISOString().slice(0, 10),
  }
}

/**
 * 解析导入的 JSON 文本为房源数组。
 * 顶层须为数组;每个元素会被规整,缺失字段自动补默认值。
 * 解析失败时抛出带中文说明的 Error。
 */
export function parseImportText(text: string): Listing[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('文件不是合法的 JSON')
  }
  if (!Array.isArray(data)) throw new Error('JSON 顶层应为房源数组')
  if (data.length === 0) throw new Error('房源数组为空')
  return data.map((item) =>
    normalize((item ?? {}) as Record<string, unknown>),
  )
}

/**
 * 房源数据仓库 hook。
 *
 * 数据持久化到浏览器 localStorage,未自定义时使用内置示例数据。
 * 列表页 / 地图页 / 详情页 / 筛选栏 / 后台都通过它读取房源,
 * 后台增删改后通过自定义事件让所有页面实时同步。
 */
export function useListings() {
  const [listings, setListings] = useState<Listing[]>(load)

  useEffect(() => {
    const sync = () => setListings(load())
    window.addEventListener(CHANGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  /** 新增房源,返回新房源 id */
  const addListing = useCallback((data: Omit<Listing, 'id'>) => {
    const item: Listing = { ...data, id: makeId() }
    persist([item, ...load()])
    return item.id
  }, [])

  /** 按 id 更新房源 */
  const updateListing = useCallback(
    (id: string, data: Omit<Listing, 'id'>) => {
      persist(load().map((l) => (l.id === id ? { ...data, id } : l)))
    },
    [],
  )

  /** 按 id 删除房源 */
  const removeListing = useCallback((id: string) => {
    persist(load().filter((l) => l.id !== id))
  }, [])

  /** 用整组房源覆盖现有数据(用于导入) */
  const replaceAll = useCallback((items: Listing[]) => {
    persist(items)
  }, [])

  /** 清除自定义数据,恢复为内置示例数据 */
  const resetListings = useCallback(() => {
    localStorage.removeItem(KEY)
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])

  /** 当前是否使用自定义数据(否则为内置示例数据) */
  const customized = listings !== seedListings

  return {
    listings,
    addListing,
    updateListing,
    removeListing,
    replaceAll,
    resetListings,
    customized,
  }
}
