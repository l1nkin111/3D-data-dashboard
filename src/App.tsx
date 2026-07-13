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
import { BottomNavigation, type AppView } from './components/BottomNavigation';
import { EChart } from './components/EChart';
import { ForestScene, type SceneFeature } from './components/ForestScene';
import { MetricCard } from './components/MetricCard';
import { Panel } from './components/Panel';
import { FireCarePage } from './pages/FireCarePage';
import { PestControlPage } from './pages/PestControlPage';
import { ResourceMonitoringPage } from './pages/ResourceMonitoringPage';
import { ResourceCultivationPage } from './pages/ResourceCultivationPage';
import { WildlifeProtectionPage } from './pages/WildlifeProtectionPage';
import { EquipmentControlPage } from './pages/EquipmentControlPage';
import { IndustryOperationPage } from './pages/IndustryOperationPage';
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
  if (window.location.hash === '#/resource-care/fire' || window.location.hash === '#resource-care/fire') {
    return 'fire-care';
  }
  if (window.location.hash === '#/resource-care/pest-control' || window.location.hash === '#resource-care/pest-control') {
    return 'pest-control';
  }
  if (window.location.hash === '#/resource-care/wildlife' || window.location.hash === '#resource-care/wildlife') {
    return 'wildlife';
  }
  if (
    window.location.hash === '#/resource-care/resource-monitoring' ||
    window.location.hash === '#resource-care/resource-monitoring'
  ) {
    return 'resource-monitoring';
  }
  if (window.location.hash === '#/resource-cultivation' || window.location.hash === '#resource-cultivation') {
    return 'resource-cultivation';
  }
  if (window.location.hash === '#/equipment-control' || window.location.hash === '#equipment-control') {
    return 'equipment-control';
  }
  if (window.location.hash === '#/industry-operation' || window.location.hash === '#industry-operation') {
    return 'industry-operation';
  }
  return 'dashboard';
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
    window.location.hash = '/resource-care/fire';
    setView('fire-care');
  };

  const openPestControl = () => {
    window.location.hash = '/resource-care/pest-control';
    setView('pest-control');
  };

  const openWildlife = () => {
    window.location.hash = '/resource-care/wildlife';
    setView('wildlife');
  };

  const openResourceMonitoring = () => {
    window.location.hash = '/resource-care/resource-monitoring';
    setView('resource-monitoring');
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
    return (
      <FireCarePage
        onBack={backToDashboard}
        onOpenPest={openPestControl}
        onOpenResourceMonitoring={openResourceMonitoring}
        onOpenWildlife={openWildlife}
      />
    );
  }

  if (view === 'pest-control') {
    return (
      <PestControlPage
        onBack={backToDashboard}
        onOpenFire={openFireCare}
        onOpenResourceMonitoring={openResourceMonitoring}
        onOpenWildlife={openWildlife}
      />
    );
  }

  if (view === 'wildlife') {
    return (
      <WildlifeProtectionPage
        onBack={backToDashboard}
        onOpenFire={openFireCare}
        onOpenPest={openPestControl}
        onOpenResourceMonitoring={openResourceMonitoring}
      />
    );
  }

  if (view === 'resource-monitoring') {
    return (
      <ResourceMonitoringPage
        onBack={backToDashboard}
        onOpenFire={openFireCare}
        onOpenPest={openPestControl}
        onOpenWildlife={openWildlife}
      />
    );
  }

  if (view === 'resource-cultivation') {
    return <ResourceCultivationPage />;
  }

  if (view === 'equipment-control') {
    return <EquipmentControlPage />;
  }

  if (view === 'industry-operation') {
    return <IndustryOperationPage />;
  }

  return (
    <div className="screen dashboard-screen">
      <header className="topbar dashboard-topbar dashboard-topbar--simple">
        <div className="brand">
          <div className="brand__mark"><Leaf size={24} /></div>
          <div>
            <h1>数智国有林场生态监测平台</h1>
            <p>森林资源 · 风险感知 · 巡护协同</p>
          </div>
        </div>
        <div className="topbar__kpis">
          <StatusPill label="在线设备" value="156 台" icon={<Signal size={16} />} />
          <StatusPill label="今日巡护" value="23 条" icon={<Route size={16} />} />
          <StatusPill label="火险指数" value="II 级" icon={<Shield size={16} />} />
        </div>
        <div className="clock">
          <span>{timeTick}</span>
          <strong>运行态势 · 实时</strong>
        </div>
      </header>

      <main className="dashboard-simple-grid">
        <aside className="dashboard-simple-rail">
          <Panel title="今日概览" icon={<Gauge size={18} />}>
            <div className="dashboard-kpi-list">
              {coreMetrics.slice(0, 4).map((metric) => (
                <div className="dashboard-kpi-row" key={metric.id}>
                  <span className={`dashboard-kpi-icon dashboard-kpi-icon--${metric.tone}`}>{metricIcon(metric)}</span>
                  <span><b>{metric.name}</b><strong>{metric.value}<small>{metric.unit}</small></strong></span>
                  <em>{metric.change}</em>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="重点告警" icon={<AlertTriangle size={18} />} action={<span className="panel-badge panel-badge--hot">{alerts.length} 条</span>}>
            <div className="dashboard-alert-list">
              {alerts.slice(0, 3).map((alert) => (
                <button className={`dashboard-alert dashboard-alert--${alert.level === '高' ? 'high' : alert.level === '中' ? 'medium' : 'low'}`} key={alert.id} onClick={() => focusAlert(alert)} type="button">
                  <i>{alert.level}</i><span><b>{alert.type}</b><small>{alert.location} · {alert.time}</small></span><ChevronRight size={15} />
                </button>
              ))}
            </div>
          </Panel>
        </aside>

        <section className="dashboard-simple-stage">
          <Panel title="林区态势" icon={<MapPin size={18} />} action={<span className="panel-badge">8 个小班 · 实时</span>} className="dashboard-stage-panel">
            <div className="map-toolbar">
              <div className="layer-group">
                {layers.map((layer) => (
                  <button aria-pressed={activeLayers[layer.id]} className={`layer-toggle ${activeLayers[layer.id] ? 'is-active' : ''}`} key={layer.id} onClick={() => toggleLayer(layer.id)} title={layer.desc} type="button">
                    <Layers size={14} /><span>{layer.name}</span>
                  </button>
                ))}
              </div>
              <div className="map-chip"><CircleDot size={12} />点击地图查看属性</div>
            </div>
            <ForestScene activeLayers={activeLayers} selectedId={selectedId} onFeatureSelect={handleFeatureSelect} />
            <FeaturePopup feature={selectedFeature} />
            <div className="map-legend"><span><i className="legend legend--forest" />林区</span><span><i className="legend legend--road" />路网</span><span><i className="legend legend--water" />水系</span><span><i className="legend legend--alarm" />告警</span></div>
          </Panel>
          <div className="dashboard-stage-footer"><span><i className="status-dot" />数据链路正常</span><span>最后更新 {timeTick}</span><span>点击小班 / 设备查看详情</span></div>
        </section>

        <aside className="dashboard-simple-rail dashboard-simple-rail--right">
          <Panel title="设备在线" icon={<Video size={18} />} action={<span className="panel-badge">156 / 160</span>}>
            <div className="dashboard-device-list">
              {devices.slice(0, 4).map((device) => (
                <button className="dashboard-device-row" key={device.id} onClick={() => focusDevice(device)} type="button">
                  <span className={`device-dot device-dot--${device.status === '离线' ? 'offline' : 'online'}`} />
                  <span><b>{device.name}</b><small>{device.type} · {device.location}</small></span>
                  <em>{device.signal}%</em>
                </button>
              ))}
            </div>
          </Panel>
          <Panel title="经营快报" icon={<BarChart3 size={18} />} action={<span className="panel-badge">本月</span>}>
            <div className="dashboard-business-list">
              <div><span>经营收益</span><strong>1,268 <small>万元</small></strong><em>+12.6%</em></div>
              <div><span>产品产量</span><strong>1,549 <small>吨</small></strong><em>+8.4%</em></div>
              <div><span>碳汇增量</span><strong>32.6 <small>万吨</small></strong><em>稳定</em></div>
            </div>
          </Panel>
        </aside>
      </main>

      <BottomNavigation current="dashboard" />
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
