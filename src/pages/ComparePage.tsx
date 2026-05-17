import { Link } from 'react-router-dom'
import type { Listing } from '../types'
import { useCompare } from '../useCompare'
import { useListings } from '../useListings'

/** 对比表的一行配置:标题 + 取值函数 */
interface Row {
  label: string
  render: (l: Listing) => React.ReactNode
}

const rows: Row[] = [
  {
    label: '月租金',
    render: (l) => <strong>{l.price.toLocaleString()} 元/月</strong>,
  },
  { label: '户型', render: (l) => l.layout },
  { label: '面积', render: (l) => `${l.size} ㎡` },
  { label: '出租方式', render: (l) => l.rentType },
  { label: '朝向', render: (l) => l.orientation },
  { label: '楼层', render: (l) => l.floor },
  { label: '所在区域', render: (l) => `${l.district} · ${l.area}` },
  {
    label: '最近地铁',
    render: (l) => `${l.subway} · 步行 ${l.subwayMinutes} 分钟`,
  },
  {
    label: '配套标签',
    render: (l) => (
      <div className="cmp-cell-tags">
        {l.tags.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
    ),
  },
]

/** 房源对比页:把对比清单里的房源并排成对比表。 */
export default function ComparePage() {
  const { ids, remove, clear } = useCompare()
  const { listings } = useListings()

  // 按对比清单顺序取出房源,过滤掉已失效的 id
  const items = ids
    .map((id) => listings.find((l) => l.id === id))
    .filter((l): l is Listing => Boolean(l))

  if (items.length < 2) {
    return (
      <div className="page">
        <h1 className="cmp-title">房源对比</h1>
        <div className="cmp-empty">
          <p className="cmp-empty-emoji">⚖️</p>
          <p>对比清单里至少需要 2 套房源。</p>
          <p className="cmp-empty-sub">
            当前已选 {items.length} 套,去
            <Link to="/" className="cmp-empty-link">
              房源列表
            </Link>
            添加更多房源吧。
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="cmp-head">
        <h1 className="cmp-title">
          房源对比 <span className="cmp-head-count">{items.length} 套</span>
        </h1>
        <button type="button" className="cmp-clear-btn" onClick={clear}>
          清空对比
        </button>
      </div>

      <div className="cmp-table-wrap">
        <table className="cmp-table">
          <thead>
            <tr>
              <th className="cmp-row-label">房源</th>
              {items.map((l) => (
                <th key={l.id} className="cmp-col-head">
                  <div className="cmp-col-media">
                    <img src={l.cover} alt={l.title} loading="lazy" />
                    <button
                      type="button"
                      className="cmp-remove-btn"
                      aria-label="移除该房源"
                      onClick={() => remove(l.id)}
                    >
                      移除
                    </button>
                  </div>
                  <Link to={`/listing/${l.id}`} className="cmp-col-title">
                    {l.title}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th className="cmp-row-label">{row.label}</th>
                {items.map((l) => (
                  <td key={l.id} className="cmp-cell">
                    {row.render(l)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
