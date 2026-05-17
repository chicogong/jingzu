# 京租 · 北京租房查找

一个北京租房查找的 Web 应用(演示版)。用 React + Vite + TypeScript 构建,房源为模拟数据。

## 功能

- **房源列表 + 筛选**：按区域、租金区间、整租/合租、户型、**地铁线路**筛选,支持关键词搜索与多种排序
- **通勤找房**：选择工作地点(国贸、中关村、望京等),按到工作地的直线距离排序、估算通勤时长,并可按通勤范围筛选
- **地图找房**：基于 Leaflet + OpenStreetMap,默认北京全市级别,以价格气泡浏览房源(无需地图 API Key)
- **画圈找房**：在地图上画圈圈选范围,配合半径滑块只看圈内房源
- **房源详情页**：图片画廊、房源信息、周边配套、位置地图、相似房源推荐、一键复制联系方式
- **房源对比**：把心仪房源加入对比清单(最多 3 套),并排逐项对比关键字段
- **房源管理后台**：在 `/admin` 录入 / 编辑 / 删除房源,数据存于浏览器 localStorage,可一键重置为示例数据
- **收藏**：本地收藏房源,数据存于浏览器 localStorage

## 开发

```bash
npm install
npm run dev      # 启动开发服务器 http://localhost:5180
npm run build    # 构建生产版本到 dist/
npm run preview  # 本地预览构建产物
```

## 部署上线

仓库已配置 GitHub Actions 工作流(`.github/workflows/deploy.yml`),可构建并部署到 GitHub Pages。当前为**手动触发**(在 Actions 页点 Run workflow),上线步骤:

1. 在仓库 **Settings → Pages**,把 **Source** 设为 **GitHub Actions**;
2. 私有仓库使用 Pages 需 GitHub 付费版;免费版可先把仓库设为公开,或改用 Vercel / Netlify;
3. 想要「推送即部署」,把工作流里注释掉的 `push` 触发加回来。

部署后访问地址:`https://chicogong.github.io/jingzu/`。应用使用 HashRouter,纯静态托管即可,无需服务端路由配置。

## 目录结构

```
src/
  data/listings.ts   内置示例房源数据(后台未自定义时的种子数据)
  data/landmarks.ts  通勤找房的工作地点坐标
  data/districts.ts  行政区列表与各区中心坐标
  pages/             列表页 / 地图页 / 详情页 / 对比页 / 管理后台
  components/        房源卡片、筛选栏、房源录入表单
  filters.ts         筛选与排序逻辑
  geo.ts             距离计算与地铁线路解析
  useListings.ts     房源数据仓库 hook(localStorage,后台增删改的数据源)
  useFavorites.ts    收藏 hook(localStorage)
  useCompare.ts      房源对比 hook(localStorage)
  types.ts           房源数据类型
```

## 数据源调研

- **北京住房租赁监管平台**采用「1+N」模式,链接链家、我爱我家等交易平台,**不对第三方开发者开放房源 API**;房东通过「鹿路通 APP」实名发布房源。
- 结论:真实房源落地最现实的路径是**自建后台录入**(自持房源 / 中介合作)。
- 项目已内置 `/admin` 管理后台,可直接录入真实房源替换示例数据;数据当前存于浏览器 localStorage,接入后端数据库时把 `useListings.ts` 的读写换成接口调用即可。

## 后续可扩展

- 后台数据接入后端数据库 / 接口(目前为浏览器本地存储)
- 切换为高德地图 JS API(Web 端每日免费 5000 次,2021 后需配 jscode 安全密钥),获得更准确的中国地图与 POI
- 通勤找房升级为真实路径规划(高德路径规划 API)
- 用户系统、看房预约、扩展为微信小程序

> 当前房源均为模拟数据,仅用于功能演示。
