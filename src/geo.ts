/** 地理计算工具 */

const R = 6371 // 地球半径,公里

/** 两个经纬度点之间的直线距离(公里),Haversine 公式 */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)
  return 2 * R * Math.asin(Math.sqrt(h))
}

/**
 * 按直线距离粗略估算通勤时间(分钟)。
 * 经验值:市区平均出行速度约 20km/h(含步行+换乘+等待),
 * 再叠加固定 8 分钟首末端步行。仅用于演示,非精确路径规划。
 */
export function estimateCommuteMinutes(distanceKm: number): number {
  return Math.round((distanceKm / 20) * 60 + 8)
}

/** 解析房源的地铁字符串为线路数组,如 "1号线 / 10号线" -> ["1号线","10号线"] */
export function parseSubwayLines(subway: string): string[] {
  return subway
    .split(/[/、]/)
    .map((s) => s.trim())
    .filter(Boolean)
}
