import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bird,
  Boxes,
  Bug,
  CheckCircle2,
  Clock3,
  Flame,
  Gauge,
  MapPin,
  Navigation,
  Radio,
  Route,
  Satellite,
  ShieldAlert,
  Siren,
  ThermometerSun,
  Truck,
  Users,
  Waves,
  Wind
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { EChartsOption } from 'echarts';
import { BottomNavigation } from '../components/BottomNavigation';
import { EChart } from '../components/EChart';
import { InsightTray } from '../components/InsightTray';
import { Panel } from '../components/Panel';
import {
  disposalRecords,
  efficiencyRanks,
  emergencyPlans,
  emergencyTeams,
  fireAlerts,
  fireRiskStats,
  fireRiskTrend,
  materialPoints,
  monitorPoints,
  waterPoints,
  weatherInfo,
  type DisposalRecord,
  type EmergencyPlan,
  type FireAlert,
  type FireAlertStatus
} from '../data/fireCareData';
import fireMapImage from '../assets/resource-care/fire/smart-fire-map.png';
import smokeRecognitionImage from '../assets/resource-care/fire/smoke-recognition.png';

type FireCarePageProps = {
  onBack: () => void;
  onOpenPest: () => void;
  onOpenResourceMonitoring: () => void;
  onOpenWildlife: () => void;
};

type AlertStatusMap = Record<string, FireAlertStatus>;
type RecordMap = Record<string, DisposalRecord[]>;

const chartText = '#bfd8cf';
const chartGrid = 'rgba(151, 220, 190, 0.16)';

function nowTime() {
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(new Date());
}

function levelClass(level: FireAlert['level']) {
  if (level === '一级') return 'critical';
  if (level === '二级') return 'warning';
  return 'normal';
}

function statusTone(status: FireAlertStatus) {
  if (status === '待派单') return 'pending';
  if (status === '已指派') return 'assigned';
  if (status === '处置中') return 'working';
  return 'done';
}

export function FireCarePage({
  onBack,
  onOpenPest,
  onOpenResourceMonitoring,
  onOpenWildlife
}: FireCarePageProps) {
  const [selectedAlertId, setSelectedAlertId] = useState(fireAlerts[0].id);
  const [statusMap, setStatusMap] = useState<AlertStatusMap>(() =>
    Object.fromEntries(fireAlerts.map((alert) => [alert.id, alert.status]))
  );
  const [recordMap, setRecordMap] = useState<RecordMap>(disposalRecords);
  const [generatedPlanId, setGeneratedPlanId] = useState<string | null>(null);
  const [timeTick] = useState(() => nowTime());

  const selectedAlert = fireAlerts.find((alert) => alert.id === selectedAlertId) ?? fireAlerts[0];
  const selectedStatus = statusMap[selectedAlert.id];
  const selectedRecords = recordMap[selectedAlert.id] ?? [];
  const selectedTeam = emergencyTeams.find((team) => team.id === selectedAlert.teamId) ?? emergencyTeams[0];
  const generatedPlan = generatedPlanId ? emergencyPlans[generatedPlanId] : undefined;
  const selectedPlan = generatedPlanId === selectedAlert.id ? generatedPlan : undefined;

  const statusCounts = useMemo(() => {
    return fireAlerts.reduce(
      (acc, alert) => {
        const status = statusMap[alert.id];
        acc[status] = (acc[status] ?? 0) + 1;
        return acc;
      },
      {} as Record<FireAlertStatus, number>
    );
  }, [statusMap]);

  const riskStatsOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#ef5d55', '#f0a33d', '#e3ca55', '#59dfa0', '#38cddd'],
      tooltip: { trigger: 'item' },
      legend: {
        right: 0,
        top: 'middle',
        orient: 'vertical',
        textStyle: { color: chartText, fontSize: 11 },
        itemWidth: 10,
        itemHeight: 10
      },
      series: [
        {
          name: '火险等级',
          type: 'pie',
          radius: ['50%', '72%'],
          center: ['35%', '50%'],
          label: { show: false },
          data: fireRiskStats
        }
      ]
    };
  }, []);

  const trendOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#ff7368', '#47e0a3'],
      grid: { left: 38, right: 18, top: 26, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: {
        top: 0,
        right: 0,
        textStyle: { color: chartText, fontSize: 11 }
      },
      xAxis: {
        type: 'category',
        data: fireRiskTrend.labels,
        axisLabel: { color: chartText, fontSize: 11 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      yAxis: [
        {
          type: 'value',
          name: '指数',
          axisLabel: { color: chartText, fontSize: 11 },
          splitLine: { lineStyle: { color: chartGrid } },
          nameTextStyle: { color: chartText }
        },
        {
          type: 'value',
          name: '件',
          axisLabel: { color: chartText, fontSize: 11 },
          splitLine: { show: false },
          nameTextStyle: { color: chartText }
        }
      ],
      series: [
        {
          name: '火险指数',
          type: 'line',
          smooth: true,
          symbolSize: 7,
          data: fireRiskTrend.riskIndex,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 115, 104, 0.28)' },
                { offset: 1, color: 'rgba(255, 115, 104, 0.02)' }
              ]
            }
          }
        },
        {
          name: '烟火告警',
          type: 'bar',
          yAxisIndex: 1,
          barWidth: 14,
          data: fireRiskTrend.alertCount,
          itemStyle: { borderRadius: [5, 5, 0, 0] }
        }
      ]
    };
  }, []);

  const efficiencyOption = useMemo<EChartsOption>(() => {
    const sorted = [...efficiencyRanks].sort((a, b) => b.score - a.score);
    return {
      color: ['#4ce3a0'],
      grid: { left: 86, right: 18, top: 16, bottom: 24 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { color: chartText, fontSize: 11 },
        splitLine: { lineStyle: { color: chartGrid } }
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: sorted.map((item) => item.team),
        axisLabel: { color: chartText, fontSize: 11 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      series: [
        {
          type: 'bar',
          barWidth: 12,
          data: sorted.map((item) => item.score),
          itemStyle: {
            borderRadius: [0, 6, 6, 0],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: '#2aa46f' },
                { offset: 1, color: '#61f1b2' }
              ]
            }
          }
        }
      ]
    };
  }, []);

  const assignAlert = () => {
    const nextStatus: FireAlertStatus = selectedStatus === '待派单' ? '已指派' : '处置中';
    setStatusMap((current) => ({ ...current, [selectedAlert.id]: nextStatus }));
    setRecordMap((current) => ({
      ...current,
      [selectedAlert.id]: [
        ...(current[selectedAlert.id] ?? []),
        {
          time: nowTime().slice(6),
          action: nextStatus,
          operator: '指挥中心',
          detail: `已同步派发至${selectedTeam.name}，负责人 ${selectedTeam.leader}。`
        }
      ]
    }));
  };

  const feedbackAlert = () => {
    setStatusMap((current) => ({ ...current, [selectedAlert.id]: '已反馈' }));
    setRecordMap((current) => ({
      ...current,
      [selectedAlert.id]: [
        ...(current[selectedAlert.id] ?? []),
        {
          time: nowTime().slice(6),
          action: '已反馈',
          operator: selectedTeam.name,
          detail: '现场已回传处置照片与火点复核结果，事件进入归档观察。'
        }
      ]
    }));
  };

  const generatePlan = () => {
    setGeneratedPlanId(selectedAlert.id);
  };

  return (
    <div className="screen fire-screen">
      <header className="topbar fire-topbar">
        <div className="brand">
          <div className="brand__mark fire-brand__mark">
            <Flame size={24} />
          </div>
          <div>
            <h1>资源管护 - 智慧防火监管</h1>
            <p>AI烟火监测 / 火情处置 / 应急指挥 / 物资调配</p>
          </div>
        </div>
        <div className="topbar__kpis fire-topbar__kpis">
          <StatusPill label="AI告警" value={`${fireAlerts.length} 件`} icon={<Siren size={16} />} />
          <StatusPill label="待派单" value={`${statusCounts.待派单 ?? 0} 件`} icon={<ShieldAlert size={16} />} />
          <StatusPill label="在线监控" value={`${monitorPoints.length} 路`} icon={<Radio size={16} />} />
          <StatusPill label="火险指数" value="IV 级" icon={<ThermometerSun size={16} />} />
        </div>
        <div className="fire-topbar__actions">
          <div className="clock">
            <span>{timeTick}</span>
            <strong>森林防火专题</strong>
          </div>
        </div>
      </header>

      <main className="fire-grid">
        <aside className="fire-column fire-column--left">
          <Panel
            title="AI 烟火告警列表"
            icon={<AlertTriangle size={18} />}
            action={<span className="panel-badge panel-badge--hot">一级 {fireAlerts.filter((alert) => alert.level === '一级').length}</span>}
            className="fire-alert-panel"
          >
            <div className="fire-alert-list">
              {fireAlerts.map((alert) => (
                <button
                  className={`fire-alert-card fire-alert-card--${levelClass(alert.level)} ${
                    selectedAlert.id === alert.id ? 'is-selected' : ''
                  }`}
                  key={alert.id}
                  onClick={() => setSelectedAlertId(alert.id)}
                  type="button"
                >
                  <span className="fire-alert-card__level">{alert.level}</span>
                  <span className="fire-alert-card__main">
                    <strong>{alert.type}</strong>
                    <em>{alert.location}</em>
                  </span>
                  <span className="fire-alert-card__meta">
                    <b className={`fire-status fire-status--${statusTone(statusMap[alert.id])}`}>{statusMap[alert.id]}</b>
                    <small>{alert.time}</small>
                  </span>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="火险等级统计" icon={<Gauge size={18} />} className="fire-risk-panel">
            <EChart option={riskStatsOption} />
          </Panel>

          <Panel title="监控点位接入" icon={<Radio size={18} />} className="fire-monitor-panel">
            <div className="monitor-list">
              {monitorPoints.map((point) => (
                <div className="monitor-row" key={point.id}>
                  <span><Radio size={13} />{point.type}</span>
                  <strong>{point.name}</strong>
                  <em>{point.status}</em>
                  <i><b style={{ width: `${point.coverage}%` }} /></i>
                </div>
              ))}
            </div>
          </Panel>
        </aside>

        <section className="fire-column fire-column--center">
          <Panel
            title="林区态势地图 / 火点分布 / 应急路线模拟"
            icon={<MapPin size={18} />}
            action={<span className="panel-badge">当前火点 {selectedAlert.location}</span>}
            className="fire-map-panel"
          >
            <FireSituationMap selectedAlert={selectedAlert} plan={selectedPlan} />
          </Panel>

          <div className="fire-media-row">
            <Panel title="告警画面" icon={<Flame size={18} />} className="fire-video-panel">
              <AlertVisual alert={selectedAlert} status={selectedStatus} />
            </Panel>
            <Panel title="气象与蔓延条件" icon={<Wind size={18} />} className="fire-weather-panel">
              <div className="weather-grid">
                <WeatherCell label="温度" value={weatherInfo.temperature} icon={<ThermometerSun size={15} />} />
                <WeatherCell label="湿度" value={weatherInfo.humidity} icon={<Waves size={15} />} />
                <WeatherCell label="风向" value={weatherInfo.windDirection} icon={<Navigation size={15} />} />
                <WeatherCell label="风速" value={weatherInfo.windSpeed} icon={<Wind size={15} />} />
              </div>
              <p className="weather-note">{weatherInfo.riskNote}</p>
            </Panel>
          </div>
        </section>

        <aside className="fire-column fire-column--right">
          <Panel title="告警详情" icon={<ShieldAlert size={18} />} className="fire-detail-panel">
            <div className="detail-head">
              <span className={`fire-alert-card__level fire-alert-card__level--${levelClass(selectedAlert.level)}`}>{selectedAlert.level}</span>
              <div>
                <strong>{selectedAlert.type}</strong>
                <em>{selectedAlert.id}</em>
              </div>
              <b className={`fire-status fire-status--${statusTone(selectedStatus)}`}>{selectedStatus}</b>
            </div>
            <dl className="detail-grid">
              <div><dt>地点</dt><dd>{selectedAlert.location}</dd></div>
              <div><dt>时间</dt><dd>{selectedAlert.time}</dd></div>
              <div><dt>设备</dt><dd>{selectedAlert.deviceName}</dd></div>
              <div><dt>置信度</dt><dd>{selectedAlert.confidence}%</dd></div>
              <div><dt>热源温度</dt><dd>{selectedAlert.temperature}℃</dd></div>
              <div><dt>建议队伍</dt><dd>{selectedTeam.name}</dd></div>
            </dl>
            <p className="detail-summary">{selectedAlert.detail}</p>
          </Panel>

          <Panel
            title="火情处置"
            icon={<Truck size={18} />}
            action={
              <div className="fire-disposal-actions">
                <button onClick={assignAlert} type="button">
                  <Users size={14} />
                  <span>{selectedStatus === '待派单' ? '指派' : '推进'}</span>
                </button>
                <button onClick={feedbackAlert} type="button">
                  <CheckCircle2 size={14} />
                  <span>反馈</span>
                </button>
              </div>
            }
            className="fire-disposal-panel"
          >
            <div className="team-card">
              <div>
                <span>当前负责人 / 队伍</span>
                <strong>{selectedTeam.leader} · {selectedTeam.name}</strong>
              </div>
              <em>{selectedTeam.status} / {selectedTeam.eta}</em>
            </div>
            <div className="record-list">
              {selectedRecords.map((record, index) => (
                <div className="record-item" key={`${record.time}-${record.action}-${index}`}>
                  <span>{record.time}</span>
                  <strong>{record.action}</strong>
                  <p>{record.detail}</p>
                  <em>{record.operator}</em>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="应急指挥模拟"
            icon={<Route size={18} />}
            action={
              <button className="plan-button" onClick={generatePlan} type="button">
                <Navigation size={14} />
                <span>一键生成方案</span>
              </button>
            }
            className="fire-plan-panel"
          >
            {selectedPlan ? (
              <EmergencyPlanView alert={selectedAlert} />
            ) : (
              <div className="plan-empty">
                <Route size={28} />
                <strong>等待生成扑救路径与物资调配方案</strong>
                <span>将综合火点、道路、取水点、周边资源、地形和气象条件。</span>
              </div>
            )}
          </Panel>
        </aside>

        <InsightTray>
          <section className="fire-bottom">
            <Panel title="火险趋势" icon={<Gauge size={18} />}>
              <EChart option={trendOption} />
            </Panel>
            <Panel title="处置效率排行" icon={<Clock3 size={18} />}>
              <EChart option={efficiencyOption} />
            </Panel>
            <Panel title="物资 / 队伍状态" icon={<Boxes size={18} />}>
              <ResourceStatus />
            </Panel>
          </section>
        </InsightTray>
      </main>
      <BottomNavigation current="fire-care" />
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

function FireSituationMap({ selectedAlert, plan }: { selectedAlert: FireAlert; plan?: EmergencyPlan }) {
  return (
    <div className="fire-map">
      <img alt="" src={fireMapImage} />
      <div className="fire-map__shade" />
      <svg className="fire-map__routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline
          points="18,30 31,34 44,38 60,41 74,36 86,43"
          className="fire-map__road fire-map__road--main"
        />
        <polyline
          points="28,74 41,68 56,62 70,66 82,72"
          className="fire-map__road fire-map__road--branch"
        />
        {plan ? (
          <polyline
            points={plan.path.map((point) => `${point.x},${point.y}`).join(' ')}
            className="fire-map__plan-route"
          />
        ) : null}
      </svg>
      {fireAlerts.map((alert) => (
        <button
          className={`map-fire-point map-fire-point--${levelClass(alert.level)} ${selectedAlert.id === alert.id ? 'is-active' : ''}`}
          key={alert.id}
          style={{ left: `${alert.coord.x}%`, top: `${alert.coord.y}%` }}
          type="button"
          title={alert.location}
        >
          <Flame size={14} />
        </button>
      ))}
      {waterPoints.map((point) => (
        <span className="map-resource-point map-resource-point--water" key={point.id} style={{ left: `${point.coord.x}%`, top: `${point.coord.y}%` }}>
          <Waves size={13} />
        </span>
      ))}
      {materialPoints.map((point) => (
        <span className="map-resource-point map-resource-point--material" key={point.id} style={{ left: `${point.coord.x}%`, top: `${point.coord.y}%` }}>
          <Boxes size={13} />
        </span>
      ))}
      {emergencyTeams.map((team) => (
        <span className="map-resource-point map-resource-point--team" key={team.id} style={{ left: `${team.coord.x}%`, top: `${team.coord.y}%` }}>
          <Truck size={13} />
        </span>
      ))}
      <div className="fire-map__hud fire-map__hud--left">
        <span>火点坐标</span>
        <strong>{selectedAlert.coord.x.toFixed(1)} / {selectedAlert.coord.y.toFixed(1)}</strong>
      </div>
      <div className="fire-map__hud fire-map__hud--right">
        <span>路线模拟</span>
        <strong>{plan ? `${plan.distance} · ${plan.eta}` : '未生成'}</strong>
      </div>
      <div className="fire-map__legend">
        <span><i className="legend-dot legend-dot--fire" />火点</span>
        <span><i className="legend-dot legend-dot--water" />取水点</span>
        <span><i className="legend-dot legend-dot--team" />队伍</span>
        <span><i className="legend-dot legend-dot--route" />路线</span>
      </div>
    </div>
  );
}

function AlertVisual({ alert, status }: { alert: FireAlert; status: FireAlertStatus }) {
  return (
    <div className="alert-visual">
      <img alt="" src={smokeRecognitionImage} />
      <div className="alert-visual__scanline" />
      <div
        className="detection-box"
        style={{
          left: `${alert.box.left}%`,
          top: `${alert.box.top}%`,
          width: `${alert.box.width}%`,
          height: `${alert.box.height}%`
        }}
      >
        <span>{alert.type} {alert.confidence}%</span>
      </div>
      <div className="alert-visual__top">
        <span>{alert.time}</span>
        <strong>{alert.deviceName}</strong>
        <b className={`fire-status fire-status--${statusTone(status)}`}>{status}</b>
      </div>
      <div className="alert-visual__bottom">
        <span>AI_SMOKE_FIRE_MODEL / v2.7</span>
        <strong>温度 {alert.temperature}℃</strong>
      </div>
    </div>
  );
}

function WeatherCell({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="weather-cell">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function EmergencyPlanView({ alert }: { alert: FireAlert }) {
  const plan = emergencyPlans[alert.id];
  if (!plan) return null;

  return (
    <div className="plan-view">
      <div className="plan-main">
        <span>最佳路线</span>
        <strong>{plan.routeName}</strong>
        <em>{plan.distance} / {plan.eta}</em>
      </div>
      <dl className="plan-grid">
        <div><dt>取水点</dt><dd>{plan.water}</dd></div>
        <div><dt>地形</dt><dd>{plan.terrain}</dd></div>
        <div><dt>气象</dt><dd>{plan.weather}</dd></div>
        <div><dt>周边资源</dt><dd>{plan.resources.join(' / ')}</dd></div>
      </dl>
      <div className="plan-materials">
        {plan.materials.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <div className="plan-steps">
        {plan.steps.map((step, index) => (
          <div key={step}>
            <b>{index + 1}</b>
            <span>{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResourceStatus() {
  return (
    <div className="resource-status">
      <div className="resource-status__group">
        <span>应急队伍</span>
        {emergencyTeams.map((team) => (
          <div className="resource-status__row" key={team.id}>
            <strong>{team.name}</strong>
            <em>{team.members}人 / {team.vehicles}车</em>
            <i><b style={{ width: team.status === '待命' ? '82%' : team.status === '出动' ? '64%' : '48%' }} /></i>
          </div>
        ))}
      </div>
      <div className="resource-status__group">
        <span>取水与物资</span>
        {[...waterPoints.map((point) => ({ id: point.id, name: point.name, value: point.capacity, ready: point.status === '可用' ? 88 : 56 })),
          ...materialPoints.map((point) => ({ id: point.id, name: point.name, value: point.items, ready: point.readiness }))
        ].map((item) => (
          <div className="resource-status__row" key={item.id}>
            <strong>{item.name}</strong>
            <em>{item.value}</em>
            <i><b style={{ width: `${item.ready}%` }} /></i>
          </div>
        ))}
      </div>
    </div>
  );
}
