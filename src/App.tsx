import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Camera,
  ChevronRight,
  CircleDot,
  Database,
  Flame,
  Gauge,
  Layers,
  Leaf,
  MapPin,
  Play,
  Radio,
  Route,
  Shield,
  Signal,
  Truck,
  Video,
  Wind
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { EChartsOption } from 'echarts';
import { EChart } from './components/EChart';
import { ForestScene, type SceneFeature } from './components/ForestScene';
import { MetricCard } from './components/MetricCard';
import { Panel } from './components/Panel';
import { FireCarePage } from './pages/FireCarePage';
import {
  alerts,
  compartments,
  coreMetrics,
  devices,
  fireTowers,
  industryProducts,
  layers,
  monthlyCarbon,
  patrolCompletion,
  patrolRoutes,
  resourcePoints,
  type AlertEvent,
  type CoreMetric,
  type Device,
  type LayerId
} from './data/forestData';

const initialLayers: Record<LayerId, boolean> = {
  forest: true,
  fire: true,
  patrol: true,
  resource: true
};

type AppView = 'dashboard' | 'fire-care';

const chartText = '#bfd8cf';
const chartGrid = 'rgba(151, 220, 190, 0.16)';

function metricIcon(metric: CoreMetric): ReactNode {
  const props = { size: 20, strokeWidth: 1.9 };
  if (metric.id === 'coverage') return <Leaf {...props} />;
  if (metric.id === 'stock') return <Database {...props} />;
  if (metric.id === 'alerts') return <AlertTriangle {...props} />;
  if (metric.id === 'patrol') return <Route {...props} />;
  if (metric.id === 'carbon') return <Wind {...props} />;
  return <BarChart3 {...props} />;
}

function formatDateTime() {
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(new Date());
}

function getInitialView(): AppView {
  return window.location.hash === '#resource-care/fire' ? 'fire-care' : 'dashboard';
}

function App() {
  const [view, setView] = useState<AppView>(() => getInitialView());
  const [activeLayers, setActiveLayers] = useState<Record<LayerId, boolean>>(initialLayers);
  const [selectedFeature, setSelectedFeature] = useState<SceneFeature>({ kind: 'compartment', id: 'A02' });
  const [timeTick, setTimeTick] = useState(() => formatDateTime());

  useEffect(() => {
    const syncViewFromHash = () => setView(getInitialView());
    window.addEventListener('hashchange', syncViewFromHash);
    return () => window.removeEventListener('hashchange', syncViewFromHash);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeTick(formatDateTime()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const openFireCare = () => {
    window.location.hash = 'resource-care/fire';
    setView('fire-care');
  };

  const backToDashboard = () => {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    setView('dashboard');
  };

  const handleFeatureSelect = useCallback((feature: SceneFeature) => {
    setSelectedFeature(feature);
  }, []);

  const focusAlert = (alert: AlertEvent) => {
    setActiveLayers((current) => ({ ...current, fire: true }));
    setSelectedFeature({ kind: 'alert', id: alert.id });
  };

  const focusDevice = (device: Device) => {
    setActiveLayers((current) => ({ ...current, resource: true }));
    setSelectedFeature({ kind: 'device', id: device.id });
  };

  const toggleLayer = (layer: LayerId) => {
    setActiveLayers((current) => ({ ...current, [layer]: !current[layer] }));
  };

  const coverageOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#4be090', '#36c4dc', '#e5b64d', '#7ad36d'],
      tooltip: { trigger: 'item' },
      legend: {
        bottom: 0,
        textStyle: { color: chartText, fontSize: 11 },
        itemWidth: 10,
        itemHeight: 10
      },
      series: [
        {
          type: 'pie',
          radius: ['52%', '74%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          label: { color: chartText, formatter: '{b}\n{d}%' },
          labelLine: { lineStyle: { color: 'rgba(210,255,235,0.35)' } },
          data: [
            { name: '公益林', value: 48 },
            { name: '商品林', value: 26 },
            { name: '经济林', value: 16 },
            { name: '生态修复', value: 10 }
          ]
        }
      ]
    };
  }, []);

  const carbonOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#45e3c0', '#f0c35a'],
      grid: { left: 36, right: 12, top: 18, bottom: 28 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: ['11月', '12月', '1月', '2月', '3月', '4月', '5月', '6月', '7月'],
        axisLabel: { color: chartText, fontSize: 11 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: chartText, fontSize: 11 },
        splitLine: { lineStyle: { color: chartGrid } }
      },
      series: [
        {
          name: '碳汇',
          type: 'line',
          smooth: true,
          data: monthlyCarbon,
          symbolSize: 7,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(69, 227, 192, 0.32)' },
                { offset: 1, color: 'rgba(69, 227, 192, 0.02)' }
              ]
            }
          }
        }
      ]
    };
  }, []);

  const patrolOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#80f0a8'],
      grid: { left: 34, right: 10, top: 18, bottom: 26 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: ['00', '03', '06', '09', '12', '15', '18', '21', '24'],
        axisLabel: { color: chartText, fontSize: 11 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      yAxis: {
        min: 70,
        max: 100,
        axisLabel: { color: chartText, fontSize: 11, formatter: '{value}%' },
        splitLine: { lineStyle: { color: chartGrid } }
      },
      series: [
        {
          type: 'line',
          smooth: true,
          data: patrolCompletion,
          symbol: 'circle',
          symbolSize: 6
        }
      ]
    };
  }, []);

  const industryOption = useMemo<EChartsOption>(() => {
    const sorted = [...industryProducts].sort((a, b) => b.output - a.output);
    return {
      color: ['#4fe0a0', '#e9ba55'],
      grid: { left: 44, right: 14, top: 26, bottom: 38 },
      tooltip: { trigger: 'axis' },
      legend: {
        top: 0,
        right: 6,
        textStyle: { color: chartText, fontSize: 11 }
      },
      xAxis: {
        type: 'category',
        data: sorted.map((item) => item.name),
        axisLabel: { color: chartText, fontSize: 11 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      yAxis: [
        {
          name: '吨',
          type: 'value',
          axisLabel: { color: chartText, fontSize: 11 },
          splitLine: { lineStyle: { color: chartGrid } },
          nameTextStyle: { color: chartText }
        },
        {
          name: '万元',
          type: 'value',
          axisLabel: { color: chartText, fontSize: 11 },
          splitLine: { show: false },
          nameTextStyle: { color: chartText }
        }
      ],
      series: [
        {
          name: '产量',
          type: 'bar',
          data: sorted.map((item) => item.output),
          barWidth: 16,
          itemStyle: {
            borderRadius: [6, 6, 0, 0]
          }
        },
        {
          name: '收益',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          data: sorted.map((item) => item.revenue)
        }
      ]
    };
  }, []);

  const selectedId = selectedFeature?.id;

  if (view === 'fire-care') {
    return <FireCarePage onBack={backToDashboard} />;
  }

  return (
    <div className="screen">
      <header className="topbar">
        <div className="brand">
          <div className="brand__mark">
            <Leaf size={24} />
          </div>
          <div>
            <h1>数智国有林场 3D 大屏数据可视化</h1>
            <p>资源监管 / 火险感知 / 巡护协同 / 产业经营</p>
          </div>
        </div>
        <div className="topbar__kpis">
          <StatusPill label="在线设备" value="156 台" icon={<Signal size={16} />} />
          <StatusPill label="今日巡护" value="23 条" icon={<Route size={16} />} />
          <StatusPill label="火险指数" value="II 级" icon={<Shield size={16} />} />
          <StatusPill label="数据刷新" value="实时" icon={<Activity size={16} />} />
        </div>
        <div className="clock">
          <button className="resource-entry-button" onClick={openFireCare} type="button">
            <Flame size={15} />
            <span>森林防火</span>
          </button>
          <span>{timeTick}</span>
          <strong>林场运行态势</strong>
        </div>
      </header>

      <main className="dashboard-grid">
        <aside className="column column--left">
          <Panel title="核心指标总览" icon={<Gauge size={18} />}>
            <div className="metrics-grid">
              {coreMetrics.map((metric) => (
                <MetricCard key={metric.id} metric={metric} icon={metricIcon(metric)} />
              ))}
            </div>
          </Panel>

          <Panel
            title="告警事件滚动墙"
            icon={<AlertTriangle size={18} />}
            action={<span className="panel-badge panel-badge--hot">高等级 {alerts.filter((item) => item.level === '高').length}</span>}
            className="alert-panel"
          >
            <div className="alert-wall">
              <div className="alert-track">
                {[...alerts, ...alerts].map((alert, index) => (
                  <button
                    className={`alert-item alert-item--${alert.level === '高' ? 'high' : alert.level === '中' ? 'medium' : 'low'} ${
                      selectedFeature.kind === 'alert' && selectedFeature.id === alert.id ? 'is-selected' : ''
                    }`}
                    key={`${alert.id}-${index}`}
                    onClick={() => focusAlert(alert)}
                    type="button"
                  >
                    <span className="alert-item__level">{alert.level}</span>
                    <span className="alert-item__main">
                      <strong>{alert.type}</strong>
                      <em>{alert.location}</em>
                    </span>
                    <span className="alert-item__meta">
                      <span>{alert.time}</span>
                      <b>{alert.status}</b>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </Panel>

          <Panel title="资源结构与碳汇趋势" icon={<Database size={18} />} className="resource-panel">
            <div className="split-chart">
              <EChart option={coverageOption} />
              <EChart option={carbonOption} />
            </div>
          </Panel>
        </aside>

        <section className="column column--center">
          <Panel
            title="全域 GIS / 3D 林区态势"
            icon={<MapPin size={18} />}
            action={<span className="panel-badge">边界 8 个小班</span>}
            className="map-panel"
          >
            <div className="map-toolbar">
              <div className="layer-group">
                {layers.map((layer) => (
                  <button
                    aria-pressed={activeLayers[layer.id]}
                    className={`layer-toggle ${activeLayers[layer.id] ? 'is-active' : ''}`}
                    key={layer.id}
                    onClick={() => toggleLayer(layer.id)}
                    title={layer.desc}
                    type="button"
                  >
                    <Layers size={15} />
                    <span>{layer.name}</span>
                  </button>
                ))}
              </div>
              <div className="map-chip">
                <CircleDot size={12} />
                点击小班 / 点位查看属性
              </div>
            </div>
            <ForestScene activeLayers={activeLayers} selectedId={selectedId} onFeatureSelect={handleFeatureSelect} />
            <FeaturePopup feature={selectedFeature} />
            <div className="map-legend">
              <span><i className="legend legend--forest" />林区边界</span>
              <span><i className="legend legend--road" />路网</span>
              <span><i className="legend legend--water" />水系</span>
              <span><i className="legend legend--alarm" />告警</span>
            </div>
          </Panel>

          <div className="center-bottom">
            <Panel title="巡护完成率" icon={<Route size={18} />}>
              <EChart option={patrolOption} />
            </Panel>
            <Panel title="今日任务闭环" icon={<Activity size={18} />}>
              <div className="task-grid">
                <TaskStat label="巡护里程" value="186.4 km" trend="+9.2%" />
                <TaskStat label="隐患复核" value="14 / 18" trend="78%" />
                <TaskStat label="设备心跳" value="99.1%" trend="稳定" />
                <TaskStat label="小班抽检" value="32 块" trend="+6" />
              </div>
            </Panel>
          </div>
        </section>

        <aside className="column column--right">
          <Panel title="设备接入与实时画面" icon={<Video size={18} />} className="device-panel">
            <div className="device-grid">
              {devices.map((device, index) => (
                <DeviceCard device={device} index={index} key={device.id} onFocus={focusDevice} />
              ))}
            </div>
          </Panel>

          <Panel
            title="产业经营总览"
            icon={<BarChart3 size={18} />}
            action={<span className="panel-badge">收益 1268 万元</span>}
            className="industry-panel"
          >
            <div className="industry-summary">
              <div>
                <span>种植面积</span>
                <strong>6,930 亩</strong>
              </div>
              <div>
                <span>产品产量</span>
                <strong>1,549 吨</strong>
              </div>
              <div>
                <span>经营收益</span>
                <strong>1,268 万元</strong>
              </div>
            </div>
            <EChart option={industryOption} className="industry-chart" />
            <div className="ranking-list">
              {[...industryProducts]
                .sort((a, b) => b.revenue - a.revenue)
                .map((item, index) => (
                  <div className="rank-row" key={item.name}>
                    <span>{index + 1}</span>
                    <strong>{item.name}</strong>
                    <div className="rank-bar">
                      <i style={{ width: `${Math.min((item.revenue / 390) * 100, 100)}%` }} />
                    </div>
                    <em>{item.revenue} 万</em>
                  </div>
                ))}
            </div>
          </Panel>
        </aside>
      </main>
    </div>
  );
}

function StatusPill({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="status-pill">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function TaskStat({ label, value, trend }: { label: string; value: string; trend: string }) {
  return (
    <article className="task-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      <em>{trend}</em>
    </article>
  );
}

function FeaturePopup({ feature }: { feature: SceneFeature }) {
  const alert = feature.kind === 'alert' ? alerts.find((item) => item.id === feature.id) : undefined;
  const device = feature.kind === 'device' ? devices.find((item) => item.id === feature.id) : undefined;
  const tower = feature.kind === 'tower' ? fireTowers.find((item) => item.id === feature.id) : undefined;
  const resource = feature.kind === 'resource' ? resourcePoints.find((item) => item.id === feature.id) : undefined;
  const route = feature.kind === 'route' ? patrolRoutes.find((item) => item.id === feature.id) : undefined;
  const compartment =
    feature.kind === 'compartment'
      ? compartments.find((item) => item.id === feature.id)
      : alert
        ? compartments.find((item) => item.id === alert.targetId)
        : undefined;

  return (
    <div className="feature-popup">
      <div className="feature-popup__header">
        <span>{alert ? '告警定位' : device ? '设备点位' : tower ? '防火设施' : resource ? '资源点位' : route ? '巡护线路' : '小班属性'}</span>
        <ChevronRight size={16} />
      </div>

      {alert ? (
        <div className="feature-popup__alert">
          <strong>{alert.type}</strong>
          <span className={`level-tag level-tag--${alert.level === '高' ? 'high' : alert.level === '中' ? 'medium' : 'low'}`}>
            {alert.level}等级
          </span>
          <p>{alert.detail}</p>
          <dl>
            <div><dt>时间</dt><dd>{alert.time}</dd></div>
            <div><dt>位置</dt><dd>{alert.location}</dd></div>
            <div><dt>状态</dt><dd>{alert.status}</dd></div>
          </dl>
        </div>
      ) : null}

      {compartment ? (
        <dl className="feature-grid">
          <div><dt>小班</dt><dd>{compartment.name}</dd></div>
          <div><dt>树种</dt><dd>{compartment.species}</dd></div>
          <div><dt>林龄</dt><dd>{compartment.age} 年</dd></div>
          <div><dt>面积</dt><dd>{compartment.area} 亩</dd></div>
          <div><dt>权属</dt><dd>{compartment.ownership}</dd></div>
          <div><dt>蓄积</dt><dd>{compartment.stock} 万m³</dd></div>
          <div><dt>碳汇</dt><dd>{compartment.carbon} 万吨</dd></div>
          <div><dt>健康</dt><dd>{compartment.health}%</dd></div>
        </dl>
      ) : null}

      {device ? (
        <dl className="feature-grid">
          <div><dt>设备</dt><dd>{device.name}</dd></div>
          <div><dt>类型</dt><dd>{device.type}</dd></div>
          <div><dt>位置</dt><dd>{device.location}</dd></div>
          <div><dt>状态</dt><dd>{device.status}</dd></div>
          <div><dt>电量</dt><dd>{device.battery}%</dd></div>
          <div><dt>信号</dt><dd>{device.signal}%</dd></div>
        </dl>
      ) : null}

      {tower ? (
        <dl className="feature-grid">
          <div><dt>设施</dt><dd>{tower.name}</dd></div>
          <div><dt>覆盖率</dt><dd>{tower.coverage}%</dd></div>
          <div><dt>状态</dt><dd>热成像在线</dd></div>
          <div><dt>联动</dt><dd>告警自动派单</dd></div>
        </dl>
      ) : null}

      {resource ? (
        <dl className="feature-grid">
          <div><dt>点位</dt><dd>{resource.name}</dd></div>
          <div><dt>数据</dt><dd>{resource.value}</dd></div>
          <div><dt>采集</dt><dd>15 分钟前</dd></div>
          <div><dt>质量</dt><dd>可信</dd></div>
        </dl>
      ) : null}

      {route ? (
        <dl className="feature-grid">
          <div><dt>线路</dt><dd>{route.name}</dd></div>
          <div><dt>进度</dt><dd>{route.progress}%</dd></div>
          <div><dt>里程</dt><dd>32.6 km</dd></div>
          <div><dt>队伍</dt><dd>2 车 6 人</dd></div>
        </dl>
      ) : null}
    </div>
  );
}

function DeviceCard({ device, index, onFocus }: { device: Device; index: number; onFocus: (device: Device) => void }) {
  return (
    <article className={`device-card device-card--${index + 1}`}>
      <button className="device-card__visual" onClick={() => onFocus(device)} type="button" title="定位到地图点位">
        <div className="scanline" />
        <span className={`device-status device-status--${device.status === '离线' ? 'offline' : 'online'}`}>
          {device.status}
        </span>
        <div className="device-reticle" />
      </button>
      <div className="device-card__info">
        <div>
          <strong>{device.name}</strong>
          <span>{device.type} · {device.location}</span>
        </div>
        <div className="device-actions">
          <button title="查看实时画面" type="button"><Play size={14} /></button>
          <button title="无线链路" type="button"><Radio size={14} /></button>
          <button title="地图定位" type="button" onClick={() => onFocus(device)}><MapPin size={14} /></button>
        </div>
      </div>
      <div className="device-meter">
        <span><Camera size={13} />{device.signal}%</span>
        <i><b style={{ width: `${device.battery}%` }} /></i>
        <span><Truck size={13} />{device.battery}%</span>
      </div>
    </article>
  );
}

export default App;
