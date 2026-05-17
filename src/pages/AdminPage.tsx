import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useListings } from '../useListings'
import ListingForm from '../components/ListingForm'
import type { Listing } from '../types'

export default function AdminPage() {
  const {
    listings,
    addListing,
    updateListing,
    removeListing,
    resetListings,
    customized,
  } = useListings()

  // null = 列表视图;'new' = 新增;Listing = 编辑该房源
  const [editing, setEditing] = useState<Listing | 'new' | null>(null)
  // 等待二次确认的删除目标 id
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  // 重置操作是否等待二次确认
  const [pendingReset, setPendingReset] = useState(false)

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
            共 {listings.length} 套 ·{' '}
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
          <button
            className="adm-btn-primary"
            onClick={() => setEditing('new')}
          >
            ＋ 新增房源
          </button>
        </div>
      </div>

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
