/** 北京行政区 */
export type District =
  | '朝阳'
  | '海淀'
  | '东城'
  | '西城'
  | '丰台'
  | '昌平'
  | '通州'
  | '大兴'
  | '石景山'

/** 出租方式 */
export type RentType = '整租' | '合租'

/** 一条房源 */
export interface Listing {
  id: string
  title: string
  district: District
  /** 商圈 / 小区 */
  area: string
  /** 月租金,单位元 */
  price: number
  /** 户型,如 "2室1厅" */
  layout: string
  /** 室,用于筛选 */
  rooms: number
  /** 面积,平方米 */
  size: number
  rentType: RentType
  /** 最近地铁线路 */
  subway: string
  /** 距地铁步行分钟数 */
  subwayMinutes: number
  /** 楼层描述 */
  floor: string
  orientation: string
  /** 配套标签 */
  tags: string[]
  lat: number
  lng: number
  cover: string
  description: string
  contact: string
  publishedAt: string
}
