import type { District } from '../types'

/** 北京全部行政区(与 District 类型一致),用于后台录入选择 */
export const DISTRICTS: District[] = [
  '朝阳',
  '海淀',
  '东城',
  '西城',
  '丰台',
  '昌平',
  '通州',
  '大兴',
  '石景山',
]

/** 各区近似中心坐标,新增房源时可一键预填经纬度 */
export const DISTRICT_CENTER: Record<District, { lat: number; lng: number }> = {
  朝阳: { lat: 39.921, lng: 116.443 },
  海淀: { lat: 39.99, lng: 116.305 },
  东城: { lat: 39.928, lng: 116.416 },
  西城: { lat: 39.915, lng: 116.366 },
  丰台: { lat: 39.858, lng: 116.287 },
  昌平: { lat: 40.078, lng: 116.235 },
  通州: { lat: 39.909, lng: 116.657 },
  大兴: { lat: 39.728, lng: 116.341 },
  石景山: { lat: 39.906, lng: 116.195 },
}
