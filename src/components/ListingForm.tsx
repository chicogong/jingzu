import { useState } from 'react'
import type { District, Listing, RentType } from '../types'
import { DISTRICTS, DISTRICT_CENTER } from '../data/districts'

/** 表单草稿:tags 以文本形式编辑,提交时再转为数组 */
type Draft = Omit<Listing, 'id' | 'tags'> & { tagsText: string }

/** 由房源对象(编辑)或空白(新增)构造表单草稿 */
function toDraft(listing?: Listing): Draft {
  if (listing) {
    const { tags, ...rest } = listing
    return { ...rest, tagsText: tags.join('、') }
  }
  const today = new Date().toISOString().slice(0, 10)
  const seed = Math.random().toString(36).slice(2, 8)
  return {
    title: '',
    district: '朝阳',
    area: '',
    price: 5000,
    layout: '1室1厅',
    rooms: 1,
    size: 50,
    rentType: '整租',
    subway: '',
    subwayMinutes: 5,
    floor: '中楼层 / 共 18 层',
    orientation: '朝南',
    lat: DISTRICT_CENTER['朝阳'].lat,
    lng: DISTRICT_CENTER['朝阳'].lng,
    cover: `https://picsum.photos/seed/${seed}/640/420`,
    description: '',
    contact: '',
    publishedAt: today,
    tagsText: '',
  }
}

interface Props {
  /** 传入则为编辑模式,否则为新增 */
  initial?: Listing
  onSubmit: (data: Omit<Listing, 'id'>) => void
  onCancel: () => void
}

export default function ListingForm({ initial, onSubmit, onCancel }: Props) {
  const [d, setD] = useState<Draft>(() => toDraft(initial))
  const [error, setError] = useState('')

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setD((cur) => ({ ...cur, [key]: value }))
  }

  /** 把所选行政区中心坐标填入经纬度 */
  function fillCenter() {
    const c = DISTRICT_CENTER[d.district]
    setD((cur) => ({ ...cur, lat: c.lat, lng: c.lng }))
  }

  function submit() {
    if (!d.title.trim() || !d.area.trim()) {
      setError('请填写「标题」和「商圈」')
      return
    }
    if (!(d.price > 0)) {
      setError('「月租金」需大于 0')
      return
    }
    const { tagsText, ...rest } = d
    const tags = tagsText
      .split(/[、,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    onSubmit({ ...rest, tags })
  }

  return (
    <div className="adm-form">
      <div className="adm-form-grid">
        <label className="adm-field adm-field-wide">
          <span>标题 *</span>
          <input
            value={d.title}
            placeholder="如:国贸 CBD 精装一居 拎包入住"
            onChange={(e) => set('title', e.target.value)}
          />
        </label>

        <label className="adm-field">
          <span>行政区</span>
          <select
            value={d.district}
            onChange={(e) => set('district', e.target.value as District)}
          >
            {DISTRICTS.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>

        <label className="adm-field">
          <span>商圈 / 小区 *</span>
          <input
            value={d.area}
            placeholder="如:国贸"
            onChange={(e) => set('area', e.target.value)}
          />
        </label>

        <label className="adm-field">
          <span>月租金(元)</span>
          <input
            type="number"
            value={d.price}
            onChange={(e) => set('price', Number(e.target.value))}
          />
        </label>

        <label className="adm-field">
          <span>出租方式</span>
          <select
            value={d.rentType}
            onChange={(e) => set('rentType', e.target.value as RentType)}
          >
            <option value="整租">整租</option>
            <option value="合租">合租</option>
          </select>
        </label>

        <label className="adm-field">
          <span>户型</span>
          <input
            value={d.layout}
            placeholder="如:2室1厅"
            onChange={(e) => set('layout', e.target.value)}
          />
        </label>

        <label className="adm-field">
          <span>室(用于筛选)</span>
          <input
            type="number"
            value={d.rooms}
            onChange={(e) => set('rooms', Number(e.target.value))}
          />
        </label>

        <label className="adm-field">
          <span>面积(㎡)</span>
          <input
            type="number"
            value={d.size}
            onChange={(e) => set('size', Number(e.target.value))}
          />
        </label>

        <label className="adm-field">
          <span>朝向</span>
          <input
            value={d.orientation}
            placeholder="如:朝南"
            onChange={(e) => set('orientation', e.target.value)}
          />
        </label>

        <label className="adm-field">
          <span>楼层</span>
          <input
            value={d.floor}
            placeholder="如:中楼层 / 共 18 层"
            onChange={(e) => set('floor', e.target.value)}
          />
        </label>

        <label className="adm-field">
          <span>地铁线路</span>
          <input
            value={d.subway}
            placeholder="如:1号线 / 10号线"
            onChange={(e) => set('subway', e.target.value)}
          />
        </label>

        <label className="adm-field">
          <span>距地铁(分钟)</span>
          <input
            type="number"
            value={d.subwayMinutes}
            onChange={(e) => set('subwayMinutes', Number(e.target.value))}
          />
        </label>

        <label className="adm-field">
          <span>纬度 lat</span>
          <input
            type="number"
            step="0.0001"
            value={d.lat}
            onChange={(e) => set('lat', Number(e.target.value))}
          />
        </label>

        <label className="adm-field">
          <span>经度 lng</span>
          <input
            type="number"
            step="0.0001"
            value={d.lng}
            onChange={(e) => set('lng', Number(e.target.value))}
          />
        </label>

        <label className="adm-field adm-field-wide">
          <span>配套标签(用「、」或逗号分隔)</span>
          <input
            value={d.tagsText}
            placeholder="如:近地铁、精装修、电梯"
            onChange={(e) => set('tagsText', e.target.value)}
          />
        </label>

        <label className="adm-field adm-field-wide">
          <span>封面图 URL</span>
          <input
            value={d.cover}
            onChange={(e) => set('cover', e.target.value)}
          />
        </label>

        <label className="adm-field adm-field-wide">
          <span>房源描述</span>
          <textarea
            rows={3}
            value={d.description}
            placeholder="位置、采光、配套、适合人群等"
            onChange={(e) => set('description', e.target.value)}
          />
        </label>

        <label className="adm-field">
          <span>联系方式</span>
          <input
            value={d.contact}
            placeholder="如:王女士 138****0000"
            onChange={(e) => set('contact', e.target.value)}
          />
        </label>

        <label className="adm-field">
          <span>发布日期</span>
          <input
            type="date"
            value={d.publishedAt}
            onChange={(e) => set('publishedAt', e.target.value)}
          />
        </label>
      </div>

      <div className="adm-form-hint">
        <button type="button" className="adm-btn-plain" onClick={fillCenter}>
          填入「{d.district}」中心坐标
        </button>
        <span>不确定经纬度时,可先用所选行政区的中心坐标。</span>
      </div>

      {error && <p className="adm-form-error">{error}</p>}

      <div className="adm-form-actions">
        <button type="button" className="adm-btn-plain" onClick={onCancel}>
          取消
        </button>
        <button type="button" className="adm-btn-primary" onClick={submit}>
          保存房源
        </button>
      </div>
    </div>
  )
}
