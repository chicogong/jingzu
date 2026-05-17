/**
 * 常见办公/商务地点,用于「通勤找房」。
 * 用户选定一个工作地点后,可按到该地点的距离筛选与排序房源。
 */
export interface Landmark {
  id: string
  name: string
  lat: number
  lng: number
}

export const landmarks: Landmark[] = [
  { id: 'guomao', name: '国贸 CBD', lat: 39.9085, lng: 116.4612 },
  { id: 'zhongguancun', name: '中关村', lat: 39.9848, lng: 116.3175 },
  { id: 'wangjing', name: '望京', lat: 40.0025, lng: 116.4709 },
  { id: 'jinrongjie', name: '金融街', lat: 39.9151, lng: 116.3622 },
  { id: 'shangdi', name: '上地软件园', lat: 40.0312, lng: 116.3068 },
  { id: 'sanlitun', name: '三里屯', lat: 39.9362, lng: 116.4536 },
  { id: 'yizhuang', name: '亦庄经开区', lat: 39.7948, lng: 116.5018 },
  { id: 'lize', name: '丽泽商务区', lat: 39.8628, lng: 116.3098 },
  { id: 'dongzhimen', name: '东直门', lat: 39.9419, lng: 116.4341 },
]
