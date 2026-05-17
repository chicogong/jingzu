import { useCallback, useEffect, useState } from 'react'

const KEY = 'jingzu.compare'

/** 对比清单最多容纳的房源数量 */
export const MAX_COMPARE = 3

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as string[]).slice(0, MAX_COMPARE) : []
  } catch {
    return []
  }
}

/** 房源对比清单,持久化到 localStorage,最多 3 套。 */
export function useCompare() {
  const [ids, setIds] = useState<string[]>(read)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(ids))
  }, [ids])

  // 监听其它组件实例的变更,保持多个 hook 调用方同步
  useEffect(() => {
    const sync = () => setIds(read())
    window.addEventListener('jingzu.compare-change', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('jingzu.compare-change', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  /** 写入并广播变更,使页面上的多个 useCompare 实例同步 */
  const commit = useCallback((next: string[]) => {
    setIds(next)
    localStorage.setItem(KEY, JSON.stringify(next))
    window.dispatchEvent(new Event('jingzu.compare-change'))
  }, [])

  /** 切换房源:已在清单则移除;不在则添加(超出上限时忽略) */
  const toggle = useCallback(
    (id: string) => {
      const cur = read()
      if (cur.includes(id)) {
        commit(cur.filter((x) => x !== id))
      } else if (cur.length < MAX_COMPARE) {
        commit([...cur, id])
      }
      // 已满则忽略本次添加
    },
    [commit],
  )

  const has = useCallback((id: string) => ids.includes(id), [ids])

  const remove = useCallback(
    (id: string) => {
      commit(read().filter((x) => x !== id))
    },
    [commit],
  )

  const clear = useCallback(() => {
    commit([])
  }, [commit])

  /** 对比清单是否已满 */
  const isFull = ids.length >= MAX_COMPARE

  return { ids, toggle, has, remove, clear, isFull }
}
