# 京租 · 北京租房查找

一个北京租房查找的 Web 应用(演示版)。用 React + Vite + TypeScript 构建,房源为模拟数据。

## 功能

- **房源列表 + 筛选**：按区域、租金区间、整租/合租、户型筛选,支持关键词搜索与多种排序
- **地图找房**：基于 Leaflet + OpenStreetMap,在地图上以价格气泡浏览房源(无需地图 API Key)
- **房源详情页**：房源信息、描述、位置地图、联系方式
- **收藏**：本地收藏房源,数据存于浏览器 localStorage

## 开发

```bash
npm install
npm run dev      # 启动开发服务器 http://localhost:5180
npm run build    # 构建生产版本到 dist/
npm run preview  # 本地预览构建产物
```

## 目录结构

```
src/
  data/listings.ts   模拟房源数据(接入真实数据源时替换此文件)
  pages/             列表页 / 地图页 / 详情页
  components/        房源卡片、筛选栏
  filters.ts         筛选与排序逻辑
  types.ts           房源数据类型
```

## 后续可扩展

- 接入真实房源数据(后台管理 / 开放接口)
- 切换为高德 / 百度地图以获得更准确的中国地图与 POI
- 用户系统、看房预约、扩展为微信小程序

> 当前房源均为模拟数据,仅用于功能演示。
