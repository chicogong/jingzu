import { useCallback, useEffect, useState } from 'react'
import type { Listing } from './types'
import { listings as seedListings } from './data/listings'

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
    resetListings,
    customized,
  }
}
