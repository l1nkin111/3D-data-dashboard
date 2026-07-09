# 数智国有林场 3D 大屏数据可视化

面向 1920x1080 大屏展示的国有林场数字化监管页面，聚合全域 3D 林区态势、资源指标、告警事件、设备接入与产业经营数据。页面首屏即为可用的大屏系统，不包含登录、多账户管理、省市县林场多级管理等非本期范围内容。

## 功能概览

- 全域 GIS / 3D 林区态势：林区边界、小班斑块、路网、水系、资源点位、火险点、巡护线路、设备点位。
- 多图层管理：支持林地、防火、巡护、资源图层开关。
- 小班属性查询：点击小班或关联告警后展示树种、林龄、面积、权属、蓄积量、碳汇、健康度等信息。
- 核心指标总览：覆盖率、蓄积量、告警数、巡护率、碳汇总值、产业指标，带动态数字反馈。
- 告警事件滚动墙：展示告警类型、时间、位置、等级、处理状态；点击告警联动 3D 地图定位。
- 设备接入与实时画面：展示视频监控、无人机、机器狗、林机装备的在线状态、位置、电量、信号与操作入口。
- 产业经营总览：展示林下经济与经济林的种植面积、产品产量、收益趋势和收益排行。

## 技术栈

- Vite
- React
- TypeScript
- Three.js
- ECharts
- lucide-react

## 目录结构

```text
src/
  App.tsx                         页面主入口与模块编排
  main.tsx                        React 挂载入口
  styles.css                      全局大屏样式
  data/
    forestData.ts                 林区、小班、告警、设备、产业等模拟业务数据
  components/
    ForestScene.tsx               Three.js 3D 林区场景
    EChart.tsx                    ECharts 封装组件
    MetricCard.tsx                核心指标卡片
    Panel.tsx                     大屏面板容器
  hooks/
    useAnimatedNumber.ts          指标数字动画
```

## 安装与运行

安装依赖：

```bash
npm install
```

启动开发服务：

```bash
npm run dev
```

默认访问地址：

```text
http://localhost:5173/
```

生产构建：

```bash
npm run build
```

## 交互说明

- 点击顶部地图区域中的图层按钮，可切换林地、防火、巡护、资源图层。
- 点击 3D 地图中的小班斑块、告警点、设备点、巡护线路或资源点，会在地图左下角展示对应属性。
- 点击左侧告警事件，会自动开启防火图层并定位到对应告警点。
- 点击右侧设备卡片的定位按钮，会自动定位到对应设备点位。

## 验证情况

已执行：

```bash
npm run build
```

构建通过。由于 Three.js 与 ECharts 均为较大的可视化依赖，生产构建会出现 chunk 体积提示，不影响页面运行。

视觉验证截图位于：

```text
test-results/forest-desktop.png
test-results/forest-narrow.png
```
# 3D-data-dashboard
