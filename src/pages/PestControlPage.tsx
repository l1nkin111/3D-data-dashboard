import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bird,
  Bot,
  Bug,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Crosshair,
  Filter,
  Flame,
  Leaf,
  ListFilter,
  MapPin,
  Microscope,
  Plane,
  Radar,
  RefreshCw,
  Satellite,
  ShieldAlert,
  Sparkles,
  Sprout,
  TriangleAlert,
  Wifi,
  XCircle
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import type { EChartsOption } from 'echarts';
import { BottomNavigation } from '../components/BottomNavigation';
import { EChart } from '../components/EChart';
import { InsightTray } from '../components/InsightTray';
import { Panel } from '../components/Panel';
import {
  aiIdentifications,
  epidemicRegions,
  pestAlerts,
  pestCategories,
  pestDisposalRecords,
  pestMonitorDevices,
  pestMonitorPoints,
  pestPlanTemplates,
  pestTrendStats,
  regionRiskRanks,
  type AIIdentification,
  type EpidemicRegion,
  type PestAlert,
  type PestAlertStatus,
  type PestDisposalRecord,
  type PestRiskLevel,
  type PestTreatmentPlan,
  type PestType
} from '../data/pestControlData';
import pestDroneImage from '../assets/resource-care/pest/pest-ai-drone.png';
import pestMapImage from '../assets/resource-care/pest/pest-region-map.png';

type PestControlPageProps = {
  onBack: () => void;
  onOpenFire: () => void;
  onOpenResourceMonitoring: () => void;
  onOpenWildlife: () => void;
};

type AlertStatusMap = Record<string, PestAlertStatus>;
type RecordMap = Record<string, PestDisposalRecord[]>;
type TypeFilter = '全部' | PestType;
type RiskFilter = '全部' | PestRiskLevel;
type DetailMode = 'region' | 'identification';

const chartText = '#bfd8cf';
const chartGrid = 'rgba(151, 220, 190, 0.16)';
const riskColors: Record<PestRiskLevel, string> = {
  高风险: '#ef6259',
  中风险: '#f0a643',
  低风险: '#e2cb55'
};

const statusOrder: PestAlertStatus[] = ['待复核', '已确认', '处置中', '已完成'];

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

function timeOnly() {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(new Date());
}

function riskTone(risk: PestRiskLevel) {
  if (risk === '高风险') return 'high';
  if (risk === '中风险') return 'medium';
  return 'low';
}

function statusTone(status: PestAlertStatus) {
  if (status === '待复核') return 'pending';
  if (status === '已确认') return 'confirmed';
  if (status === '处置中') return 'working';
  return 'done';
}

function polygonPoints(region: EpidemicRegion) {
  return region.polygon.map((point) => `${point.x},${point.y}`).join(' ');
}

export function PestControlPage({
  onBack,
  onOpenFire,
  onOpenResourceMonitoring,
  onOpenWildlife
}: PestControlPageProps) {
  const [selectedAlertId, setSelectedAlertId] = useState(pestAlerts[0].id);
  const [selectedIdentificationId, setSelectedIdentificationId] = useState(pestAlerts[0].identificationId);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('全部');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('全部');
  const [resultTypeFilter, setResultTypeFilter] = useState<TypeFilter>('全部');
  const [resultRiskFilter, setResultRiskFilter] = useState<RiskFilter>('全部');
  const [resultTimeFilter, setResultTimeFilter] = useState<'全部' | '今日' | '近2小时'>('全部');
  const [statusMap, setStatusMap] = useState<AlertStatusMap>(() =>
    Object.fromEntries(pestAlerts.map((alert) => [alert.id, alert.status]))
  );
  const [recordMap, setRecordMap] = useState<RecordMap>(pestDisposalRecords);
  const [generatedPlans, setGeneratedPlans] = useState<Record<string, PestTreatmentPlan>>({});
  const [detailMode, setDetailMode] = useState<DetailMode>('region');
  const [feedback, setFeedback] = useState('系统已加载今日病虫害监测数据');
  const [timeTick, setTimeTick] = useState(() => formatDateTime());

  useEffect(() => {
    const timer = window.setInterval(() => setTimeTick(formatDateTime()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedAlert = pestAlerts.find((alert) => alert.id === selectedAlertId) ?? pestAlerts[0];
  const selectedRegion =
    epidemicRegions.find((region) => region.id === selectedAlert.regionId) ?? epidemicRegions[0];
  const selectedIdentification =
    aiIdentifications.find((item) => item.id === selectedIdentificationId) ??
    aiIdentifications.find((item) => item.id === selectedAlert.identificationId) ??
    aiIdentifications[0];
  const selectedStatus = statusMap[selectedAlert.id];
  const selectedRecords = recordMap[selectedAlert.id] ?? [];
  const selectedPlan = generatedPlans[selectedAlert.id];

  const filteredRegions = useMemo(() => {
    return epidemicRegions.filter((region) => {
      const matchesType = typeFilter === '全部' || region.type === typeFilter;
      const matchesRisk = riskFilter === '全部' || region.risk === riskFilter;
      return matchesType && matchesRisk;
    });
  }, [riskFilter, typeFilter]);

  const filteredIdentifications = useMemo(() => {
    return aiIdentifications.filter((item) => {
      const matchesType = resultTypeFilter === '全部' || item.type === resultTypeFilter;
      const matchesRisk = resultRiskFilter === '全部' || item.risk === resultRiskFilter;
      const hour = Number(item.collectedAt.slice(11, 13));
      const matchesTime =
        resultTimeFilter === '全部' ||
        resultTimeFilter === '今日' ||
        (resultTimeFilter === '近2小时' && hour >= 13);
      return matchesType && matchesRisk && matchesTime;
    });
  }, [resultRiskFilter, resultTimeFilter, resultTypeFilter]);

  const statusCounts = useMemo(() => {
    return pestAlerts.reduce(
      (counts, alert) => {
        counts[statusMap[alert.id]] += 1;
        return counts;
      },
      { 待复核: 0, 已确认: 0, 处置中: 0, 已完成: 0 } as Record<PestAlertStatus, number>
    );
  }, [statusMap]);

  const completionRate = Math.round((statusCounts.已完成 / pestAlerts.length) * 100);
  const affectedArea = epidemicRegions.reduce((sum, region) => sum + region.area, 0);
  const onlineDevices = pestMonitorDevices.filter((device) => device.status !== '离线').length;

  const trendOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#f06b62', '#f0b04c', '#4adfa0'],
      grid: { left: 42, right: 44, top: 30, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: { top: 0, right: 0, textStyle: { color: chartText, fontSize: 11 } },
      xAxis: {
        type: 'category',
        data: pestTrendStats.labels,
        axisLabel: { color: chartText, fontSize: 11 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      yAxis: [
        {
          type: 'value',
          name: '件',
          axisLabel: { color: chartText, fontSize: 11 },
          splitLine: { lineStyle: { color: chartGrid } },
          nameTextStyle: { color: chartText }
        },
        {
          type: 'value',
          name: '亩',
          axisLabel: { color: chartText, fontSize: 11 },
          splitLine: { show: false },
          nameTextStyle: { color: chartText }
        }
      ],
      series: [
        {
          name: '预警数量',
          type: 'line',
          smooth: true,
          symbolSize: 6,
          data: pestTrendStats.alertCount,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(240, 107, 98, 0.28)' },
                { offset: 1, color: 'rgba(240, 107, 98, 0.02)' }
              ]
            }
          }
        },
        {
          name: '高风险',
          type: 'bar',
          barWidth: 13,
          data: pestTrendStats.highRiskCount,
          itemStyle: { borderRadius: [4, 4, 0, 0] }
        },
        {
          name: '影响面积',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbol: 'none',
          data: pestTrendStats.affectedArea
        }
      ]
    };
  }, []);

  const categoryOption = useMemo<EChartsOption>(() => {
    return {
      color: pestCategories.map((item) => item.color),
      tooltip: { trigger: 'item', formatter: '{b}<br/>影响面积 {c} 亩<br/>占比 {d}%' },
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
          type: 'pie',
          radius: ['48%', '72%'],
          center: ['34%', '50%'],
          label: { show: false },
          data: pestCategories.map((item) => ({ name: item.name, value: item.area }))
        }
      ]
    };
  }, []);

  const regionRankOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#ef6259'],
      grid: { left: 92, right: 28, top: 12, bottom: 22 },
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
        data: regionRiskRanks.map((item) => item.region),
        axisLabel: { color: chartText, fontSize: 11 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      series: [
        {
          type: 'bar',
          barWidth: 12,
          data: regionRiskRanks.map((item, index) => ({
            value: item.score,
            itemStyle: {
              borderRadius: [0, 6, 6, 0],
              color: index < 3 ? '#ef6259' : index === 3 ? '#f0a643' : '#e2cb55'
            }
          }))
        }
      ]
    };
  }, []);

  const focusAlert = (alert: PestAlert) => {
    setSelectedAlertId(alert.id);
    setSelectedIdentificationId(alert.identificationId);
    setDetailMode('region');
    setFeedback(`已定位 ${alert.region}，地图与 AI 识别画面已同步`);
  };

  const focusRegion = (region: EpidemicRegion) => {
    const alert = pestAlerts.find((item) => item.id === region.alertId);
    if (!alert) return;
    setSelectedAlertId(alert.id);
    setSelectedIdentificationId(region.identificationId);
    setDetailMode('region');
    setFeedback(`已选择疫情区域：${region.name}`);
  };

  const focusIdentification = (identification: AIIdentification) => {
    const alert = pestAlerts.find((item) => item.id === identification.alertId);
    if (alert) {
      setSelectedAlertId(alert.id);
    }
    setSelectedIdentificationId(identification.id);
    setDetailMode('identification');
    setFeedback(`已切换识别结果：${identification.label} ${identification.confidence}%`);
  };

  const addRecord = (alertId: string, record: PestDisposalRecord) => {
    setRecordMap((current) => ({
      ...current,
      [alertId]: [...(current[alertId] ?? []), record]
    }));
  };

  const confirmAlert = () => {
    if (selectedStatus === '已完成') {
      setFeedback('该预警已完成处置，无需重复确认');
      return;
    }
    setStatusMap((current) => ({ ...current, [selectedAlert.id]: '已确认' }));
    addRecord(selectedAlert.id, {
      time: timeOnly(),
      action: '人工确认',
      operator: '有害生物监测中心',
      detail: `已确认 ${selectedAlert.type} 预警，进入防治方案评估。`
    });
    setFeedback(`${selectedAlert.id} 已确认`);
  };

  const markFalsePositive = () => {
    setStatusMap((current) => ({ ...current, [selectedAlert.id]: '已完成' }));
    addRecord(selectedAlert.id, {
      time: timeOnly(),
      action: '标记误报',
      operator: '有害生物监测中心',
      detail: '人工复核未发现持续病虫害特征，事件已关闭并归档为模型样本。'
    });
    setFeedback(`${selectedAlert.id} 已标记误报并关闭`);
  };

  const generatePlan = () => {
    const template = pestPlanTemplates[selectedAlert.type];
    const riskMultiplier = selectedAlert.level === '高风险' ? 1 : selectedAlert.level === '中风险' ? 0.82 : 0.65;
    const period =
      selectedAlert.level === '高风险' ? '立即启动，7-10 天完成首轮处置' : selectedAlert.level === '中风险' ? '3 日内启动，10-14 天完成' : '7 日内安排，14-21 天完成';
    const recheckTime =
      selectedAlert.type === '松材线虫病' ? '首轮处置后 7 天，重点区域 30 天持续复查' : selectedAlert.type === '桉树病虫害' ? '施治后 7 天及 21 天各复查一次' : '完成后 10 天复查虫口密度';

    setGeneratedPlans((current) => ({
      ...current,
      [selectedAlert.id]: {
        target: template.target,
        methods: template.methods,
        treatment: template.treatment,
        estimatedArea: `${Math.round(selectedRegion.area * riskMultiplier)} 亩`,
        staffAndEquipment: template.staffAndEquipment,
        period,
        cautions: [
          ...template.cautions,
          selectedAlert.level === '高风险'
            ? '优先划定作业警戒区，避免人员和设备跨区传播病原。'
            : '作业过程保留样株与影像记录，便于复核防治效果。'
        ],
        recheckTime
      }
    }));
    setFeedback(`已根据 ${selectedAlert.type} / ${selectedAlert.level} 生成模拟防治方案`);
  };

  const adoptPlan = () => {
    if (!selectedPlan) return;
    setStatusMap((current) => ({ ...current, [selectedAlert.id]: '处置中' }));
    addRecord(selectedAlert.id, {
      time: timeOnly(),
      action: '采用方案',
      operator: '资源管护指挥中心',
      detail: `已采用防治方案，预计作业 ${selectedPlan.estimatedArea}，计划周期：${selectedPlan.period}。`
    });
    setFeedback(`${selectedAlert.id} 已进入处置中，处置记录已更新`);
  };

  return (
    <div className="screen pest-screen">
      <header className="topbar pest-topbar">
        <div className="brand">
          <div className="brand__mark pest-brand__mark">
            <Bug size={24} />
          </div>
          <div>
            <h1>资源管护 - 有害生物防控</h1>
            <p>疫情态势 / AI 识别 / 监测预警 / 综合防治</p>
          </div>
        </div>

        <div className="pest-topbar__metrics">
          <StatusPill label="今日新增" value={`${pestAlerts.length} 件`} icon={<AlertTriangle size={16} />} tone="red" />
          <StatusPill label="高风险区" value={`${epidemicRegions.filter((item) => item.risk === '高风险').length} 处`} icon={<ShieldAlert size={16} />} tone="amber" />
          <StatusPill label="影响面积" value={`${affectedArea.toFixed(1)} 亩`} icon={<MapPin size={16} />} />
          <StatusPill label="AI 识别" value={`${aiIdentifications.length} 项`} icon={<Bot size={16} />} />
          <StatusPill label="完成率" value={`${completionRate}%`} icon={<CheckCircle2 size={16} />} />
          <StatusPill label="在线设备" value={`${onlineDevices} / ${pestMonitorDevices.length}`} icon={<Wifi size={16} />} />
        </div>

        <div className="pest-topbar__actions">
          <div className="clock">
            <span>{timeTick}</span>
            <strong>监测网络运行中</strong>
          </div>
        </div>
      </header>

      <main className="pest-grid">
        <aside className="pest-column pest-column--left">
          <Panel
            title="病虫害监测预警"
            icon={<TriangleAlert size={18} />}
            action={<span className="panel-badge panel-badge--hot">待复核 {statusCounts.待复核}</span>}
            className="pest-alert-panel"
          >
            <div className="pest-alert-filters">
              <label>
                <ListFilter size={13} />
                <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as TypeFilter)}>
                  <option>全部</option>
                  <option>松材线虫病</option>
                  <option>桉树病虫害</option>
                  <option>其他虫害</option>
                </select>
              </label>
              <label>
                <Filter size={13} />
                <select value={riskFilter} onChange={(event) => setRiskFilter(event.target.value as RiskFilter)}>
                  <option>全部</option>
                  <option>高风险</option>
                  <option>中风险</option>
                  <option>低风险</option>
                </select>
              </label>
            </div>
            <div className="pest-alert-list">
              {pestAlerts
                .filter((alert) => typeFilter === '全部' || alert.type === typeFilter)
                .filter((alert) => riskFilter === '全部' || alert.level === riskFilter)
                .map((alert) => (
                  <button
                    className={`pest-alert-card pest-alert-card--${riskTone(alert.level)} ${
                      selectedAlert.id === alert.id ? 'is-selected' : ''
                    }`}
                    key={alert.id}
                    onClick={() => focusAlert(alert)}
                    type="button"
                  >
                    <span className="pest-alert-card__risk">{alert.level.replace('风险', '')}</span>
                    <span className="pest-alert-card__main">
                      <strong>{alert.type}</strong>
                      <em>{alert.region}</em>
                      <small>{alert.impact}</small>
                    </span>
                    <span className="pest-alert-card__meta">
                      <b className={`pest-status pest-status--${statusTone(statusMap[alert.id])}`}>{statusMap[alert.id]}</b>
                      <small>{alert.time}</small>
                    </span>
                  </button>
                ))}
            </div>
          </Panel>

          <Panel title="预警状态分布" icon={<ClipboardCheck size={18} />} className="pest-status-panel">
            <div className="pest-status-grid">
              {statusOrder.map((status) => (
                <div key={status}>
                  <span>{status}</span>
                  <strong>{statusCounts[status]}</strong>
                  <i>
                    <b style={{ width: `${Math.max((statusCounts[status] / pestAlerts.length) * 100, 8)}%` }} />
                  </i>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="监测设备状态" icon={<Radar size={18} />} className="pest-device-panel">
            <div className="pest-device-list">
              {pestMonitorDevices.map((device) => (
                <div className="pest-device-row" key={device.id}>
                  <span className={`pest-device-dot pest-device-dot--${device.status === '离线' ? 'offline' : 'online'}`} />
                  <div>
                    <strong>{device.name}</strong>
                    <span>{device.type} · {device.location}</span>
                  </div>
                  <em>{device.status}</em>
                  <small>{device.lastSeen}</small>
                </div>
              ))}
            </div>
          </Panel>
        </aside>

        <section className="pest-column pest-column--center">
          <Panel
            title="林区疫情态势图"
            icon={<MapPin size={18} />}
            action={<span className="panel-badge">筛选区域 {filteredRegions.length} / {epidemicRegions.length}</span>}
            className="pest-map-panel"
          >
            <PestSituationMap
              filteredRegions={filteredRegions}
              selectedRegionId={selectedRegion.id}
              typeFilter={typeFilter}
              riskFilter={riskFilter}
              onSelectRegion={focusRegion}
            />
          </Panel>

          <Panel
            title="病虫害 AI 识别预警"
            icon={<Microscope size={18} />}
            action={<span className="panel-badge">任务 {selectedIdentification.taskId}</span>}
            className="pest-ai-panel"
          >
            <PestAIVisual
              selectedIdentification={selectedIdentification}
              identifications={filteredIdentifications}
              typeFilter={resultTypeFilter}
              riskFilter={resultRiskFilter}
              timeFilter={resultTimeFilter}
              onTypeFilterChange={setResultTypeFilter}
              onRiskFilterChange={setResultRiskFilter}
              onTimeFilterChange={setResultTimeFilter}
              onSelect={focusIdentification}
            />
          </Panel>
        </section>

        <aside className="pest-column pest-column--right">
          <Panel
            title="区域 / 识别详情"
            icon={<Crosshair size={18} />}
            action={
              <div className="pest-detail-tabs">
                <button className={detailMode === 'region' ? 'is-active' : ''} onClick={() => setDetailMode('region')} type="button">
                  区域
                </button>
                <button
                  className={detailMode === 'identification' ? 'is-active' : ''}
                  onClick={() => setDetailMode('identification')}
                  type="button"
                >
                  识别
                </button>
              </div>
            }
            className="pest-detail-panel"
          >
            {detailMode === 'region' ? (
              <RegionDetail region={selectedRegion} status={selectedStatus} alert={selectedAlert} />
            ) : (
              <IdentificationDetail identification={selectedIdentification} />
            )}
          </Panel>

          <Panel
            title="预警处置"
            icon={<ShieldAlert size={18} />}
            action={<span className={`pest-status pest-status--${statusTone(selectedStatus)}`}>{selectedStatus}</span>}
            className="pest-disposal-panel"
          >
            <div className="pest-disposal-actions">
              <button onClick={confirmAlert} type="button">
                <CheckCircle2 size={15} />
                <span>确认预警</span>
              </button>
              <button className="is-danger" onClick={markFalsePositive} type="button">
                <XCircle size={15} />
                <span>标记误报</span>
              </button>
            </div>
            <p className="pest-feedback" role="status">
              <RefreshCw size={13} />
              <span>{feedback}</span>
            </p>
            <div className="pest-record-list">
              {selectedRecords.map((record, index) => (
                <div className="pest-record-item" key={`${record.time}-${record.action}-${index}`}>
                  <span>{record.time}</span>
                  <strong>{record.action}</strong>
                  <p>{record.detail}</p>
                  <em>{record.operator}</em>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="防治方案推荐"
            icon={<Sprout size={18} />}
            action={
              <button className="pest-plan-button" onClick={generatePlan} type="button">
                <Sparkles size={14} />
                <span>生成防治方案</span>
              </button>
            }
            className="pest-plan-panel"
          >
            {selectedPlan ? (
              <TreatmentPlanView plan={selectedPlan} onAdopt={adoptPlan} />
            ) : (
              <div className="pest-plan-empty">
                <Leaf size={28} />
                <strong>等待生成定向防治方案</strong>
                <span>将根据病虫害类型、风险等级、影响面积和当前处置状态生成模拟方案。</span>
              </div>
            )}
          </Panel>
        </aside>

        <InsightTray>
          <section className="pest-bottom">
            <Panel title="病虫害预警趋势" icon={<Clock3 size={18} />}>
              <EChart option={trendOption} />
            </Panel>
            <Panel title="病虫害影响面积占比" icon={<Bug size={18} />}>
              <EChart option={categoryOption} />
            </Panel>
            <Panel title="各区域风险排行" icon={<ShieldAlert size={18} />}>
              <EChart option={regionRankOption} />
            </Panel>
          </section>
        </InsightTray>
      </main>
      <BottomNavigation current="pest-control" />
    </div>
  );
}

function StatusPill({
  label,
  value,
  icon,
  tone = 'green'
}: {
  label: string;
  value: string;
  icon: ReactNode;
  tone?: 'green' | 'amber' | 'red';
}) {
  return (
    <div className={`status-pill status-pill--${tone}`}>
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function PestSituationMap({
  filteredRegions,
  selectedRegionId,
  typeFilter,
  riskFilter,
  onSelectRegion
}: {
  filteredRegions: EpidemicRegion[];
  selectedRegionId: string;
  typeFilter: TypeFilter;
  riskFilter: RiskFilter;
  onSelectRegion: (region: EpidemicRegion) => void;
}) {
  const filteredIds = new Set(filteredRegions.map((region) => region.id));

  return (
    <div className="pest-map">
      <img alt="" src={pestMapImage} />
      <div className="pest-map__shade" />
      <svg className="pest-map__regions" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {epidemicRegions.map((region) => {
          const visible = filteredIds.has(region.id);
          return (
            <polygon
              className={`pest-region pest-region--${riskTone(region.risk)} ${
                selectedRegionId === region.id ? 'is-selected' : ''
              } ${visible ? '' : 'is-filtered'}`}
              key={region.id}
              points={polygonPoints(region)}
              style={{ '--region-color': riskColors[region.risk] } as CSSProperties}
            />
          );
        })}
      </svg>
      {epidemicRegions.map((region) => {
        const visible = filteredIds.has(region.id);
        return (
          <button
            aria-label={`选择${region.name}`}
            className={`pest-map-point pest-map-point--${riskTone(region.risk)} ${
              selectedRegionId === region.id ? 'is-selected' : ''
            } ${visible ? '' : 'is-filtered'}`}
            key={region.id}
            onClick={() => onSelectRegion(region)}
            style={{ left: `${region.coord.x}%`, top: `${region.coord.y}%` }}
            title={`${region.name} · ${region.type} · ${region.risk}`}
            type="button"
          >
            <Bug size={13} />
          </button>
        );
      })}
      {pestMonitorPoints.map((point) => (
        <span
          className={`pest-monitor-point ${point.status === '离线' ? 'is-offline' : ''}`}
          key={point.id}
          style={{ left: `${point.coord.x}%`, top: `${point.coord.y}%` }}
          title={`${point.name} · ${point.status}`}
        >
          {point.type === '无人机基站' ? <Plane size={12} /> : point.type === '林区摄像机' ? <Camera size={12} /> : <Radar size={12} />}
        </span>
      ))}
      <div className="pest-map__filters">
        <span>类型：{typeFilter}</span>
        <span>风险：{riskFilter}</span>
      </div>
      <div className="pest-map__legend">
        <span><i className="legend-dot pest-legend--high" />高风险斑块</span>
        <span><i className="legend-dot pest-legend--medium" />中风险斑块</span>
        <span><i className="legend-dot pest-legend--low" />低风险斑块</span>
        <span><i className="legend-dot pest-legend--device" />监测设备</span>
      </div>
    </div>
  );
}

function PestAIVisual({
  selectedIdentification,
  identifications,
  typeFilter,
  riskFilter,
  timeFilter,
  onTypeFilterChange,
  onRiskFilterChange,
  onTimeFilterChange,
  onSelect
}: {
  selectedIdentification: AIIdentification;
  identifications: AIIdentification[];
  typeFilter: TypeFilter;
  riskFilter: RiskFilter;
  timeFilter: '全部' | '今日' | '近2小时';
  onTypeFilterChange: (value: TypeFilter) => void;
  onRiskFilterChange: (value: RiskFilter) => void;
  onTimeFilterChange: (value: '全部' | '今日' | '近2小时') => void;
  onSelect: (identification: AIIdentification) => void;
}) {
  const displayItems = identifications.length ? identifications : [selectedIdentification];

  return (
    <div className="pest-ai-layout">
      <div className="pest-ai-visual">
        <img alt="" src={pestDroneImage} />
        <div className="pest-ai-visual__scanline" />
        {displayItems.map((item) => (
          <button
            className={`pest-detection-box pest-detection-box--${riskTone(item.risk)} ${
              selectedIdentification.id === item.id ? 'is-selected' : ''
            }`}
            key={item.id}
            onClick={() => onSelect(item)}
            style={{
              left: `${item.box.left}%`,
              top: `${item.box.top}%`,
              width: `${item.box.width}%`,
              height: `${item.box.height}%`
            }}
            type="button"
          >
            <span>{item.label} {item.confidence}%</span>
          </button>
        ))}
        <div className="pest-ai-visual__top">
          <span>{selectedIdentification.collectedAt}</span>
          <strong>{selectedIdentification.device}</strong>
          <b>{selectedIdentification.taskId}</b>
        </div>
        <div className="pest-ai-visual__bottom">
          <span>FOREST_PEST_VISION / v3.2</span>
          <strong>识别耗时 {selectedIdentification.duration}</strong>
        </div>
      </div>

      <div className="pest-result-strip">
        <div className="pest-result-filters">
          <select value={timeFilter} onChange={(event) => onTimeFilterChange(event.target.value as '全部' | '今日' | '近2小时')}>
            <option>全部</option>
            <option>今日</option>
            <option>近2小时</option>
          </select>
          <select value={typeFilter} onChange={(event) => onTypeFilterChange(event.target.value as TypeFilter)}>
            <option>全部</option>
            <option>松材线虫病</option>
            <option>桉树病虫害</option>
            <option>其他虫害</option>
          </select>
          <select value={riskFilter} onChange={(event) => onRiskFilterChange(event.target.value as RiskFilter)}>
            <option>全部</option>
            <option>高风险</option>
            <option>中风险</option>
            <option>低风险</option>
          </select>
        </div>
        <div className="pest-result-list">
          {displayItems.map((item) => (
            <button
              className={selectedIdentification.id === item.id ? 'is-selected' : ''}
              key={item.id}
              onClick={() => onSelect(item)}
              type="button"
            >
              <span>{item.collectedAt.slice(11, 16)}</span>
              <strong>{item.label}</strong>
              <em>{item.risk}</em>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegionDetail({
  region,
  status,
  alert
}: {
  region: EpidemicRegion;
  status: PestAlertStatus;
  alert: PestAlert;
}) {
  return (
    <div className="pest-detail-view">
      <div className="pest-detail-head">
        <span className={`pest-risk-tag pest-risk-tag--${riskTone(region.risk)}`}>{region.risk}</span>
        <div>
          <strong>{region.name}</strong>
          <em>{alert.id}</em>
        </div>
        <b className={`pest-status pest-status--${statusTone(status)}`}>{status}</b>
      </div>
      <dl className="pest-detail-grid">
        <div><dt>病虫害类型</dt><dd>{region.type}</dd></div>
        <div><dt>风险等级</dt><dd>{region.risk}</dd></div>
        <div><dt>影响面积</dt><dd>{region.area} 亩</dd></div>
        <div><dt>受害株数</dt><dd>{region.affectedTrees} 株</dd></div>
        <div><dt>首次发现</dt><dd>{region.firstFound}</dd></div>
        <div><dt>最近监测</dt><dd>{region.lastMonitored}</dd></div>
        <div className="is-wide"><dt>当前处置状态</dt><dd>{status}</dd></div>
      </dl>
      <p className="pest-detail-summary">{alert.summary}</p>
    </div>
  );
}

function IdentificationDetail({ identification }: { identification: AIIdentification }) {
  return (
    <div className="pest-detail-view">
      <div className="pest-detail-head">
        <span className={`pest-risk-tag pest-risk-tag--${riskTone(identification.risk)}`}>{identification.risk}</span>
        <div>
          <strong>{identification.label}</strong>
          <em>{identification.id}</em>
        </div>
        <b className="pest-confidence">{identification.confidence}%</b>
      </div>
      <dl className="pest-detail-grid">
        <div><dt>识别类型</dt><dd>{identification.type}</dd></div>
        <div><dt>置信度</dt><dd>{identification.confidence}%</dd></div>
        <div><dt>寄主树种</dt><dd>{identification.hostTree}</dd></div>
        <div><dt>危害程度</dt><dd>{identification.harmLevel}</dd></div>
        <div><dt>发现位置</dt><dd>{identification.location}</dd></div>
        <div><dt>采集设备</dt><dd>{identification.device}</dd></div>
        <div><dt>采集时间</dt><dd>{identification.collectedAt}</dd></div>
        <div><dt>复核状态</dt><dd>{identification.reviewStatus}</dd></div>
      </dl>
    </div>
  );
}

function TreatmentPlanView({ plan, onAdopt }: { plan: PestTreatmentPlan; onAdopt: () => void }) {
  return (
    <div className="pest-plan-view">
      <div className="pest-plan-target">
        <span>防治目标</span>
        <strong>{plan.target}</strong>
      </div>
      <dl className="pest-plan-grid">
        <div className="is-wide">
          <dt>建议防治方式</dt>
          <dd>{plan.methods.join(' / ')}</dd>
        </div>
        <div className="is-wide">
          <dt>推荐药剂或生物防治</dt>
          <dd>{plan.treatment.join(' / ')}</dd>
        </div>
        <div><dt>预计作业面积</dt><dd>{plan.estimatedArea}</dd></div>
        <div><dt>计划周期</dt><dd>{plan.period}</dd></div>
        <div className="is-wide"><dt>建议人员和设备</dt><dd>{plan.staffAndEquipment}</dd></div>
        <div className="is-wide"><dt>注意事项</dt><dd>{plan.cautions.join('；')}</dd></div>
        <div className="is-wide"><dt>复查时间</dt><dd>{plan.recheckTime}</dd></div>
      </dl>
      <button className="pest-adopt-button" onClick={onAdopt} type="button">
        <ClipboardCheck size={15} />
        <span>采用方案</span>
      </button>
    </div>
  );
}
