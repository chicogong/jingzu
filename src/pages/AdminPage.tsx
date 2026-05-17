import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { parseImportText, useListings } from '../useListings'
import ListingForm from '../components/ListingForm'
import type { Listing } from '../types'

export default function AdminPage() {
  const {
    listings,
    addListing,
    updateListing,
    removeListing,
    replaceAll,
    resetListings,
    customized,
  } = useListings()

  // null = 列表视图;'new' = 新增;Listing = 编辑该房源
  const [editing, setEditing] = useState<Listing | 'new' | null>(null)
  // 等待二次确认的删除目标 id
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  // 重置操作是否等待二次确认
  const [pendingReset, setPendingReset] = useState(false)
  // 导入结果提示
  const [importMsg, setImportMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  /** 房源概览统计 */
  const stats = useMemo(() => {
    const total = listings.length
    const whole = listings.filter((l) => l.rentType === '整租').length
    const sum = listings.reduce((acc, l) => acc + l.price, 0)
    return {
      total,
      whole,
      share: total - whole,
      avg: total ? Math.round(sum / total) : 0,
    }
  }, [listings])

  /** 导出当前全部房源为 JSON 文件 */
  function handleExport() {
    const blob = new Blob([JSON.stringify(listings, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `jingzu-listings-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  /** 读取选中的 JSON 文件并导入(覆盖现有房源) */
  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // 允许重复选择同一文件
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const items = parseImportText(String(reader.result))
        replaceAll(items)
        setImportMsg(`✓ 已导入 ${items.length} 套房源(已覆盖原数据)`)
      } catch (err) {
        setImportMsg(
          '✗ 导入失败:' + (err instanceof Error ? err.message : '未知错误'),
        )
      }
    }
    reader.onerror = () => setImportMsg('✗ 文件读取失败')
    reader.readAsText(file)
  }

  if (editing) {
    return (
      <div className="page">
        <h1 className="adm-title">
          {editing === 'new' ? '新增房源' : '编辑房源'}
        </h1>
        <ListingForm
          initial={editing === 'new' ? undefined : editing}
          onSubmit={(data) => {
            if (editing === 'new') addListing(data)
            else updateListing(editing.id, data)
            setEditing(null)
          }}
          onCancel={() => setEditing(null)}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="adm-head">
        <div>
          <h1 className="adm-title">房源管理后台</h1>
          <p className="adm-sub">
            {customized ? '已保存为自定义数据' : '当前为内置示例数据'}
          </p>
        </div>
        <div className="adm-head-actions">
          {customized &&
            (pendingReset ? (
              <span className="adm-confirm">
                重置将清除所有自定义房源,确认?
                <button
                  className="adm-btn-sm danger"
                  onClick={() => {
                    resetListings()
                    setPendingReset(false)
                    setImportMsg('')
                  }}
                >
                  确认重置
                </button>
                <button
                  className="adm-btn-sm"
                  onClick={() => setPendingReset(false)}
                >
                  取消
                </button>
              </span>
            ) : (
              <button
                className="adm-btn-plain"
                onClick={() => setPendingReset(true)}
              >
                重置为示例数据
              </button>
            ))}
          <button className="adm-btn-plain" onClick={handleExport}>
            导出 JSON
          </button>
          <button
            className="adm-btn-plain"
            onClick={() => fileRef.current?.click()}
          >
            导入 JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={handleFile}
          />
          <button className="adm-btn-primary" onClick={() => setEditing('new')}>
            ＋ 新增房源
          </button>
        </div>
      </div>

      <div className="adm-stats">
        <div className="adm-stat">
          <span className="adm-stat-num">{stats.total}</span>
          <span className="adm-stat-label">总套数</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-num">{stats.avg.toLocaleString()}</span>
          <span className="adm-stat-label">均价(元/月)</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-num">{stats.whole}</span>
          <span className="adm-stat-label">整租</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-num">{stats.share}</span>
          <span className="adm-stat-label">合租</span>
        </div>
      </div>

      {importMsg && (
        <p
          className={`adm-import-msg ${
            importMsg.startsWith('✓') ? 'ok' : 'err'
          }`}
        >
          {importMsg}
        </p>
      )}
      <p className="adm-tip">
        导入会覆盖当前全部房源,建议先「导出 JSON」备份。
      </p>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>封面</th>
              <th>标题</th>
              <th>区域</th>
              <th>租金</th>
              <th>户型</th>
              <th className="adm-col-ops">操作</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l.id}>
                <td>
                  <img className="adm-thumb" src={l.cover} alt="" />
                </td>
                <td>
                  <Link to={`/listing/${l.id}`} className="adm-link">
                    {l.title}
                  </Link>
                </td>
                <td className="adm-nowrap">
                  {l.district} · {l.area}
                </td>
                <td className="adm-nowrap">{l.price.toLocaleString()} 元</td>
                <td className="adm-nowrap">{l.layout}</td>
                <td className="adm-col-ops">
                  <button
                    className="adm-btn-sm"
                    onClick={() => setEditing(l)}
                  >
                    编辑
                  </button>
                  {pendingDelete === l.id ? (
                    <>
                      <button
                        className="adm-btn-sm danger"
                        onClick={() => {
                          removeListing(l.id)
                          setPendingDelete(null)
                        }}
                      >
                        确认删除
                      </button>
                      <button
                        className="adm-btn-sm"
                        onClick={() => setPendingDelete(null)}
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <button
                      className="adm-btn-sm"
                      onClick={() => setPendingDelete(l.id)}
                    >
                      删除
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {listings.length === 0 && (
        <div className="empty">还没有房源,点击右上角「新增房源」开始录入。</div>
      )}
    </div>
  )
}
