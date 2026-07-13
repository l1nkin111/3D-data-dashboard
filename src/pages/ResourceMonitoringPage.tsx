import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bird,
  Bug,
  CalendarDays,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Construction,
  Crosshair,
  FileCheck2,
  Filter,
  Flame,
  Layers3,
  MapPin,
  RefreshCw,
  Satellite,
  Search,
  ShieldAlert,
  ShieldCheck,
  Target,
  TrafficCone,
  Truck,
  UserRound,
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
  captureRecords,
  checkpointDevices,
  forestChangePlots,
  forestImages,
  monitoringAreaRisk,
  monitoringRules,
  monitoringTrend,
  monitoringTypeStats,
  resourceMonitoringAlerts,
  type CaptureRecord,
  type CheckpointDevice,
  type DisposalRecord,
  type ForestChangePlot,
  type MonitoringAlertStatus,
  type MonitoringAlertType,
  type MonitoringDetection,
  type MonitoringRiskLevel,
  type ResourceMonitoringAlert
} from '../data/resourceMonitoringData';

type ResourceMonitoringPageProps = {
  onBack: () => void;
  onOpenFire: () => void;
  onOpenPest: () => void;
  onOpenWildlife: () => void;
};

type StatusMap = Record<string, MonitoringAlertStatus>;
type RecordMap = Record<string, DisposalRecord[]>;
type EvidenceProgress = Record<string, number>;
type CompareMode = 'split' | 'slider';
type TypeFilter = '全部类型' | MonitoringAlertType;
type RiskFilter = '全部风险' | MonitoringRiskLevel;
type StatusFilter = '全部状态' | MonitoringAlertStatus;

const chartText = '#bfd8cf';
const chartGrid = 'rgba(151, 220, 190, 0.16)';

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

function riskTone(risk: MonitoringRiskLevel) {
  if (risk === '高风险') return 'high';
  if (risk === '中风险') return 'medium';
  return 'low';
}

function statusTone(status: MonitoringAlertStatus) {
  if (status === '待确认') return 'pending';
  if (status === '已确认') return 'confirmed';
  if (status === '处置中') return 'working';
  if (status === '已完成') return 'done';
  return 'false';
}

function deviceTone(status: CheckpointDevice['status']) {
  if (status === '离线') return 'offline';
  if (status === '异常') return 'warning';
  return 'online';
}

function plotPoints(plot: ForestChangePlot) {
  return plot.polygon.map((point) => `${point.x},${point.y}`).join(' ');
}

function statusStep(status: MonitoringAlertStatus) {
  if (status === '待确认') return 3;
  if (status === '已确认') return 4;
  if (status === '处置中') return 5;
  return 6;
}

export function ResourceMonitoringPage({
  onBack,
  onOpenFire,
  onOpenPest,
  onOpenWildlife
}: ResourceMonitoringPageProps) {
  const [selectedAlertId, setSelectedAlertId] = useState(resourceMonitoringAlerts[0].id);
  const [selectedCaptureId, setSelectedCaptureId] = useState(resourceMonitoringAlerts[0].captureId);
  const [selectedDetectionId, setSelectedDetectionId] = useState(captureRecords[0].detections[0].id);
  const [selectedCheckpointId, setSelectedCheckpointId] = useState(checkpointDevices[0].id);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('全部类型');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('全部风险');
  const [areaFilter, setAreaFilter] = useState('全部区域');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('全部状态');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchText, setSearchText] = useState('');
  const [statusMap, setStatusMap] = useState<StatusMap>(() =>
    Object.fromEntries(resourceMonitoringAlerts.map((alert) => [alert.id, alert.status]))
  );
  const [recordMap, setRecordMap] = useState<RecordMap>(() =>
    Object.fromEntries(resourceMonitoringAlerts.map((alert) => [alert.id, alert.records]))
  );
  const [evidenceProgress, setEvidenceProgress] = useState<EvidenceProgress>(() =>
    Object.fromEntries(resourceMonitoringAlerts.map((alert) => [alert.id, statusStep(alert.status)]))
  );
  const [compareMode, setCompareMode] = useState<CompareMode>('split');
  const [comparePosition, setComparePosition] = useState(52);
  const [feedbackName, setFeedbackName] = useState('资源监测值守员');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackResult, setFeedbackResult] = useState('持续跟踪');
  const [systemFeedback, setSystemFeedback] = useState('多源资源监测数据已加载');
  const [timeTick, setTimeTick] = useState(() => formatDateTime());

  useEffect(() => {
    const timer = window.setInterval(() => setTimeTick(formatDateTime()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredAlerts = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    return resourceMonitoringAlerts.filter((alert) => {
      const searchable = `${alert.id} ${alert.type} ${alert.area} ${alert.device} ${alert.relatedTarget}`.toLowerCase();
      const matchesType = typeFilter === '全部类型' || alert.type === typeFilter;
      const matchesRisk = riskFilter === '全部风险' || alert.risk === riskFilter;
      const matchesArea = areaFilter === '全部区域' || alert.area === areaFilter;
      const matchesStatus = statusFilter === '全部状态' || statusMap[alert.id] === statusFilter;
      const matchesStart = !startDate || alert.date >= startDate;
      const matchesEnd = !endDate || alert.date <= endDate;
      const matchesKeyword = !keyword || searchable.includes(keyword);
      return matchesType && matchesRisk && matchesArea && matchesStatus && matchesStart && matchesEnd && matchesKeyword;
    });
  }, [areaFilter, endDate, riskFilter, searchText, startDate, statusFilter, statusMap, typeFilter]);

  useEffect(() => {
    if (filteredAlerts.length === 0) return;
    if (!filteredAlerts.some((alert) => alert.id === selectedAlertId)) {
      const nextAlert = filteredAlerts[0];
      const nextCapture = captureRecords.find((capture) => capture.id === nextAlert.captureId) ?? captureRecords[0];
      setSelectedAlertId(nextAlert.id);
      setSelectedCaptureId(nextCapture.id);
      setSelectedDetectionId(nextCapture.detections[0].id);
      setSelectedCheckpointId(nextCapture.checkpointId);
    }
  }, [filteredAlerts, selectedAlertId]);

  const selectedAlert =
    resourceMonitoringAlerts.find((alert) => alert.id === selectedAlertId) ?? resourceMonitoringAlerts[0];
  const selectedPlot =
    forestChangePlots.find((plot) => plot.id === selectedAlert.plotId) ?? forestChangePlots[0];
  const selectedCapture =
    captureRecords.find((capture) => capture.id === selectedCaptureId) ??
    captureRecords.find((capture) => capture.id === selectedAlert.captureId) ??
    captureRecords[0];
  const selectedDetection =
    selectedCapture.detections.find((detection) => detection.id === selectedDetectionId) ??
    selectedCapture.detections[0];
  const selectedCheckpoint =
    checkpointDevices.find((device) => device.id === selectedCheckpointId) ??
    checkpointDevices.find((device) => device.id === selectedCapture.checkpointId) ??
    checkpointDevices[0];
  const selectedStatus = statusMap[selectedAlert.id];
  const selectedRecords = recordMap[selectedAlert.id] ?? [];
  const selectedEvidenceProgress = evidenceProgress[selectedAlert.id] ?? statusStep(selectedStatus);

  const effectiveAlerts = resourceMonitoringAlerts.filter((alert) => statusMap[alert.id] !== '误报');
  const todayAlerts = effectiveAlerts.filter((alert) => alert.date === '2026-07-10');
  const highRiskCount = effectiveAlerts.filter(
    (alert) => alert.date === '2026-07-10' && alert.risk === '高风险'
  ).length;
  const changedArea = effectiveAlerts.reduce((sum, alert) => {
    const plot = forestChangePlots.find((item) => item.id === alert.plotId);
    return sum + (plot?.areaMu ?? 0);
  }, 0);
  const abnormalVehicles = new Set(
    effectiveAlerts.flatMap((alert) => {
      const capture = captureRecords.find((item) => item.id === alert.captureId);
      return (
        capture?.detections
          .filter((detection) => detection.targetType !== '非授权人员')
          .map((detection) => detection.id) ?? []
      );
    })
  ).size;
  const onlineCheckpoints = checkpointDevices.filter((device) => device.status !== '离线').length;
  const completedCount = Object.values(statusMap).filter((status) => status === '已完成' || status === '误报').length;
  const completionRate = Math.round((completedCount / resourceMonitoringAlerts.length) * 100);

  const capturesForCheckpoint = useMemo(
    () => captureRecords.filter((capture) => capture.checkpointId === selectedCheckpoint.id),
    [selectedCheckpoint.id]
  );

  const trendOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#45e3c0', '#f05f5b'],
      grid: { left: 38, right: 34, top: 28, bottom: 24 },
      tooltip: { trigger: 'axis' },
      legend: { top: 0, right: 0, textStyle: { color: chartText, fontSize: 10 } },
      xAxis: {
        type: 'category',
        data: monitoringTrend.labels,
        axisLabel: { color: chartText, fontSize: 10 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: chartText, fontSize: 10 },
        splitLine: { lineStyle: { color: chartGrid } }
      },
      series: [
        {
          name: '告警总数',
          type: 'line',
          smooth: true,
          symbolSize: 5,
          data: monitoringTrend.total,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(69, 227, 192, 0.26)' },
                { offset: 1, color: 'rgba(69, 227, 192, 0.02)' }
              ]
            }
          }
        },
        {
          name: '高风险',
          type: 'bar',
          barWidth: 11,
          data: monitoringTrend.highRisk,
          itemStyle: { borderRadius: [4, 4, 0, 0] }
        }
      ]
    };
  }, []);

  const typeOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#f05f5b', '#ef8f4d', '#e7b650', '#3bd5da', '#4ce3a0'],
      tooltip: { trigger: 'item', formatter: '{b}<br/>{c} 件 / {d}%' },
      legend: {
        right: 0,
        top: 'middle',
        orient: 'vertical',
        textStyle: { color: chartText, fontSize: 10 },
        itemWidth: 9,
        itemHeight: 9
      },
      series: [
        {
          type: 'pie',
          radius: ['48%', '72%'],
          center: ['34%', '50%'],
          label: { show: false },
          data: monitoringTypeStats
        }
      ]
    };
  }, []);

  const areaRiskOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#f05f5b'],
      grid: { left: 92, right: 22, top: 10, bottom: 20 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { color: chartText, fontSize: 10 },
        splitLine: { lineStyle: { color: chartGrid } }
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: monitoringAreaRisk.map((item) => item.area),
        axisLabel: { color: chartText, fontSize: 10 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      series: [
        {
          type: 'bar',
          barWidth: 10,
          data: monitoringAreaRisk.map((item, index) => ({
            value: item.score,
            itemStyle: {
              borderRadius: [0, 5, 5, 0],
              color: index < 2 ? '#f05f5b' : index === 2 ? '#e7b650' : '#3bd5da'
            }
          }))
        }
      ]
    };
  }, []);

  const checkpointOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#45e3c0', '#f05f5b'],
      grid: { left: 38, right: 16, top: 28, bottom: 42 },
      tooltip: { trigger: 'axis' },
      legend: { top: 0, right: 0, textStyle: { color: chartText, fontSize: 10 } },
      xAxis: {
        type: 'category',
        data: checkpointDevices.map((device) => device.name.replace('卡口', '').replace('工程便道', '便道')),
        axisLabel: { color: chartText, fontSize: 9, rotate: 15 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: chartText, fontSize: 10 },
        splitLine: { lineStyle: { color: chartGrid } }
      },
      series: [
        {
          name: '车辆通行',
          type: 'bar',
          barWidth: 12,
          data: checkpointDevices.map((device) => device.vehiclesToday),
          itemStyle: { borderRadius: [4, 4, 0, 0] }
        },
        {
          name: '异常通行',
          type: 'bar',
          barWidth: 8,
          data: checkpointDevices.map((device) => device.abnormalToday),
          itemStyle: { borderRadius: [4, 4, 0, 0] }
        }
      ]
    };
  }, []);

  const focusAlert = (alert: ResourceMonitoringAlert) => {
    const capture = captureRecords.find((item) => item.id === alert.captureId) ?? captureRecords[0];
    setSelectedAlertId(alert.id);
    setSelectedCaptureId(capture.id);
    setSelectedDetectionId(capture.detections[0].id);
    setSelectedCheckpointId(capture.checkpointId);
    setSystemFeedback(`已联动 ${alert.area} 的变化图斑、抓拍记录和证据链`);
  };

  const focusPlot = (plot: ForestChangePlot) => {
    const alert = resourceMonitoringAlerts.find((item) => item.plotId === plot.id);
    if (alert) focusAlert(alert);
  };

  const focusCapture = (capture: CaptureRecord) => {
    const alert = resourceMonitoringAlerts.find((item) => item.id === capture.alertId);
    if (alert) setSelectedAlertId(alert.id);
    setSelectedCaptureId(capture.id);
    setSelectedDetectionId(capture.detections[0].id);
    setSelectedCheckpointId(capture.checkpointId);
    setSystemFeedback(`已切换抓拍记录：${capture.deviceName}`);
  };

  const focusCheckpoint = (checkpoint: CheckpointDevice) => {
    const capture = captureRecords.find((item) => item.checkpointId === checkpoint.id);
    setSelectedCheckpointId(checkpoint.id);
    if (capture) focusCapture(capture);
    else setSystemFeedback(`${checkpoint.name} 暂无关联抓拍记录`);
  };

  const addRecord = (alertId: string, record: DisposalRecord) => {
    setRecordMap((current) => ({
      ...current,
      [alertId]: [...(current[alertId] ?? []), record]
    }));
  };

  const updateAlertStatus = (status: MonitoringAlertStatus, action: string, detail: string) => {
    setStatusMap((current) => ({ ...current, [selectedAlert.id]: status }));
    setEvidenceProgress((current) => ({
      ...current,
      [selectedAlert.id]: statusStep(status)
    }));
    addRecord(selectedAlert.id, {
      time: timeOnly(),
      operator: feedbackName.trim() || '资源监测值守员',
      action,
      detail,
      result: status
    });
    setSystemFeedback(`${selectedAlert.id} 已更新为${status}`);
  };

  const confirmAlert = () => {
    updateAlertStatus('已确认', '人工确认', '已复核前后期影像、变化图斑和关联抓拍，确认告警有效。');
  };

  const markFalse = () => {
    updateAlertStatus('误报', '标记误报', '人工复核未发现持续违法行为，事件已归档为误报样本。');
  };

  const startDisposal = () => {
    updateAlertStatus('处置中', '开始处置', '已通知属地管护站并下发模拟处置任务。');
  };

  const completeDisposal = () => {
    updateAlertStatus('已完成', '处置完成', '现场反馈已收齐，变化区域进入后续复查清单。');
  };

  const addFeedback = () => {
    const detail = feedbackText.trim();
    if (!detail) {
      setSystemFeedback('请输入处置说明后再提交反馈');
      return;
    }
    addRecord(selectedAlert.id, {
      time: timeOnly(),
      operator: feedbackName.trim() || '资源监测值守员',
      action: '处置反馈',
      detail,
      result: feedbackResult
    });
    setFeedbackText('');
    setSystemFeedback(`${selectedAlert.id} 已添加模拟处置反馈`);
  };

  const resetFilters = () => {
    setTypeFilter('全部类型');
    setRiskFilter('全部风险');
    setAreaFilter('全部区域');
    setStatusFilter('全部状态');
    setStartDate('');
    setEndDate('');
    setSearchText('');
    setSystemFeedback('查询条件已重置');
  };

  return (
    <div className="screen monitoring-screen">
      <header className="topbar monitoring-topbar">
        <div className="brand">
          <div className="brand__mark monitoring-brand__mark">
            <Satellite size={24} />
          </div>
          <div>
            <h1>资源管护 - 资源监测</h1>
            <p>林地变化 / 行为告警 / 人车识别 / 卡口管控</p>
          </div>
        </div>

        <div className="monitoring-topbar__metrics">
          <StatusPill label="今日新增告警" value={`${todayAlerts.length} 件`} icon={<AlertTriangle size={15} />} tone="red" />
          <StatusPill label="高风险事件" value={`${highRiskCount} 件`} icon={<ShieldAlert size={15} />} tone="amber" />
          <StatusPill label="林地变化面积" value={`${changedArea.toFixed(1)} 亩`} icon={<Layers3 size={15} />} />
          <StatusPill label="异常车辆数量" value={`${abnormalVehicles} 辆`} icon={<Truck size={15} />} tone="amber" />
          <StatusPill label="在线卡口设备" value={`${onlineCheckpoints} / ${checkpointDevices.length}`} icon={<Wifi size={15} />} />
          <StatusPill label="告警处置率" value={`${completionRate}%`} icon={<CheckCircle2 size={15} />} />
        </div>

        <div className="monitoring-topbar__actions">
          <div className="clock">
            <span>{timeTick}</span>
            <strong>多源监测运行中</strong>
          </div>
        </div>
      </header>

      <main className="monitoring-grid">
        <aside className="monitoring-column monitoring-column--left">
          <Panel
            title="资源监测告警"
            icon={<ShieldAlert size={18} />}
            action={<span className="panel-badge">{filteredAlerts.length} / {resourceMonitoringAlerts.length}</span>}
            className="monitoring-alert-panel"
          >
            <div className="monitoring-query">
              <label className="monitoring-search-field">
                <Search size={13} />
                <input
                  aria-label="搜索资源监测告警"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="区域 / 设备 / 车牌"
                />
              </label>
              <label>
                <Filter size={13} />
                <select
                  aria-label="按告警类型筛选"
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value as TypeFilter)}
                >
                  <option>全部类型</option>
                  <option>疑似盗伐</option>
                  <option>非法施工</option>
                  <option>违法取土</option>
                  <option>非法占地</option>
                  <option>林地植被减少</option>
                </select>
              </label>
              <label>
                <ShieldAlert size={13} />
                <select
                  aria-label="按风险等级筛选"
                  value={riskFilter}
                  onChange={(event) => setRiskFilter(event.target.value as RiskFilter)}
                >
                  <option>全部风险</option>
                  <option>高风险</option>
                  <option>中风险</option>
                  <option>低风险</option>
                </select>
              </label>
              <label>
                <MapPin size={13} />
                <select
                  aria-label="按所属区域筛选"
                  value={areaFilter}
                  onChange={(event) => setAreaFilter(event.target.value)}
                >
                  <option>全部区域</option>
                  {[...new Set(resourceMonitoringAlerts.map((alert) => alert.area))].map((area) => (
                    <option key={area}>{area}</option>
                  ))}
                </select>
              </label>
              <label>
                <ClipboardCheck size={13} />
                <select
                  aria-label="按处置状态筛选"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                >
                  <option>全部状态</option>
                  <option>待确认</option>
                  <option>已确认</option>
                  <option>处置中</option>
                  <option>已完成</option>
                  <option>误报</option>
                </select>
              </label>
              <label>
                <CalendarDays size={13} />
                <input
                  aria-label="告警开始日期"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </label>
              <label>
                <CalendarDays size={13} />
                <input
                  aria-label="告警结束日期"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </label>
              <button className="monitoring-reset-button" onClick={resetFilters} type="button">
                <RefreshCw size={13} />
                <span>重置筛选</span>
              </button>
            </div>

            {filteredAlerts.length > 0 ? (
              <div className="monitoring-alert-list">
                {filteredAlerts.map((alert) => (
                  <button
                    className={`monitoring-alert-card monitoring-alert-card--${riskTone(alert.risk)} ${
                      selectedAlert.id === alert.id ? 'is-selected' : ''
                    }`}
                    key={alert.id}
                    onClick={() => focusAlert(alert)}
                    type="button"
                  >
                    <span className="monitoring-alert-card__risk">{alert.risk.replace('风险', '')}</span>
                    <span className="monitoring-alert-card__main">
                      <strong>{alert.type}</strong>
                      <em>{alert.area}</em>
                      <small>{alert.impact}</small>
                      <small>{alert.device}</small>
                    </span>
                    <span className="monitoring-alert-card__meta">
                      <b className={`monitoring-status monitoring-status--${statusTone(statusMap[alert.id])}`}>
                        {statusMap[alert.id]}
                      </b>
                      <small>{alert.discoveredAt.slice(5, 16)}</small>
                      <strong>{alert.confidence.toFixed(1)}%</strong>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="monitoring-empty-state">
                <Search size={28} />
                <strong>未找到匹配的资源监测告警</strong>
                <span>请调整告警类型、风险、区域、状态、日期或关键词。</span>
                <button onClick={resetFilters} type="button">清空筛选</button>
              </div>
            )}
          </Panel>

          <Panel
            title="卡口人车管控"
            icon={<TrafficCone size={18} />}
            action={<span className="panel-badge">异常 {checkpointDevices.reduce((sum, item) => sum + item.abnormalToday, 0)}</span>}
            className="monitoring-checkpoint-panel"
          >
            <div className="monitoring-checkpoint-list">
              {checkpointDevices.map((device) => (
                <button
                  className={`monitoring-checkpoint-card ${
                    selectedCheckpoint.id === device.id ? 'is-selected' : ''
                  }`}
                  key={device.id}
                  onClick={() => focusCheckpoint(device)}
                  type="button"
                >
                  <span className={`monitoring-device-dot monitoring-device-dot--${deviceTone(device.status)}`} />
                  <span>
                    <strong>{device.name}</strong>
                    <em>{device.area}</em>
                  </span>
                  <b>{device.status}</b>
                  <small>车 {device.vehiclesToday} / 人 {device.peopleToday}</small>
                  <small>异常 {device.abnormalToday} / {device.lastHeartbeat}</small>
                </button>
              ))}
            </div>
          </Panel>
        </aside>

        <section className="monitoring-column monitoring-column--center">
          <Panel
            title="林地变化监测 / 双时相影像"
            icon={<Satellite size={18} />}
            action={
              <div className="monitoring-compare-tabs">
                <button className={compareMode === 'split' ? 'is-active' : ''} onClick={() => setCompareMode('split')} type="button">
                  并排
                </button>
                <button className={compareMode === 'slider' ? 'is-active' : ''} onClick={() => setCompareMode('slider')} type="button">
                  滑块
                </button>
              </div>
            }
            className="monitoring-change-panel"
          >
            <ForestChangeCompare
              compareMode={compareMode}
              comparePosition={comparePosition}
              onComparePositionChange={setComparePosition}
              selectedPlot={selectedPlot}
              onSelectPlot={focusPlot}
            />
          </Panel>

          <Panel
            title="车辆与人员 AI 识别"
            icon={<Crosshair size={18} />}
            action={<span className="panel-badge">{selectedCapture.scene} / {selectedCapture.id}</span>}
            className="monitoring-ai-panel"
          >
            <div className="monitoring-ai-layout">
              <div className="monitoring-ai-visual">
                <img src={selectedCapture.image} alt={`${selectedCapture.area}监控抓拍画面`} />
                <div className="monitoring-ai-visual__shade" />
                <div className="monitoring-ai-visual__top">
                  <span>{selectedCapture.capturedAt}</span>
                  <strong>{selectedCapture.deviceName}</strong>
                  <b>{selectedCapture.area}</b>
                </div>
                {selectedCapture.detections.map((detection) => (
                  <DetectionBox
                    detection={detection}
                    isSelected={selectedDetection.id === detection.id}
                    key={detection.id}
                    onSelect={() => setSelectedDetectionId(detection.id)}
                  />
                ))}
                <div className="monitoring-ai-visual__bottom">
                  <span>RESOURCE_VISION / v3.6</span>
                  <strong>目标 {selectedCapture.detections.length}</strong>
                  <b>隐私脱敏已启用</b>
                </div>
              </div>

              <div className="monitoring-capture-strip">
                <div className="monitoring-capture-list">
                  {(capturesForCheckpoint.length ? capturesForCheckpoint : captureRecords).map((capture) => (
                    <button
                      className={selectedCapture.id === capture.id ? 'is-selected' : ''}
                      key={capture.id}
                      onClick={() => focusCapture(capture)}
                      type="button"
                    >
                      <img src={capture.image} alt="" />
                      <span>
                        <strong>{capture.scene}</strong>
                        <em>{capture.capturedAt.slice(5, 16)}</em>
                        <small>{capture.area}</small>
                      </span>
                      <b>{capture.detections.length}</b>
                    </button>
                  ))}
                </div>
                <div className="monitoring-rule-list">
                  {monitoringRules.map((rule) => (
                    <span className={`monitoring-rule monitoring-rule--${rule.tone}`} key={rule.id}>
                      <strong>{rule.name}</strong>
                      <em>{rule.result}</em>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Panel>
        </section>

        <aside className="monitoring-column monitoring-column--right">
          <Panel
            title="告警详情与证据"
            icon={<FileCheck2 size={18} />}
            action={
              <span className={`monitoring-status monitoring-status--${statusTone(selectedStatus)}`}>
                {selectedStatus}
              </span>
            }
            className="monitoring-detail-panel"
          >
            <div className="monitoring-detail-head">
              <span className={`monitoring-risk-tag monitoring-risk-tag--${riskTone(selectedAlert.risk)}`}>
                {selectedAlert.risk}
              </span>
              <div>
                <strong>{selectedAlert.type}</strong>
                <em>{selectedAlert.id}</em>
              </div>
              <b>{selectedAlert.confidence.toFixed(1)}%</b>
            </div>
            <dl className="monitoring-detail-grid">
              <div><dt>发现区域</dt><dd>{selectedAlert.area}</dd></div>
              <div><dt>发现时间</dt><dd>{selectedAlert.discoveredAt}</dd></div>
              <div><dt>变化面积</dt><dd>{selectedPlot.areaMu} 亩</dd></div>
              <div><dt>关联目标</dt><dd>{selectedAlert.relatedTarget}</dd></div>
              <div><dt>识别设备</dt><dd>{selectedAlert.device}</dd></div>
              <div><dt>变化图斑</dt><dd>{selectedPlot.id}</dd></div>
              <div><dt>影像时间</dt><dd>{selectedPlot.beforeDate} / {selectedPlot.currentDate}</dd></div>
              <div><dt>处置状态</dt><dd>{selectedStatus}</dd></div>
            </dl>
            <p className="monitoring-detail-summary">{selectedAlert.summary}</p>
            <div className="monitoring-evidence-thumbs">
              <figure>
                <img src={forestImages.before} alt="前期影像证据" />
                <figcaption>前期影像</figcaption>
              </figure>
              <figure>
                <img src={forestImages.current} alt="当前影像证据" />
                <figcaption>当前影像</figcaption>
              </figure>
              <figure>
                <img src={selectedCapture.image} alt="AI 抓拍证据" />
                <figcaption>AI 抓拍</figcaption>
              </figure>
            </div>
          </Panel>

          <Panel
            title="目标与卡口信息"
            icon={<Target size={18} />}
            action={<span className="panel-badge">{selectedDetection.confidence.toFixed(1)}%</span>}
            className="monitoring-target-panel"
          >
            <div className="monitoring-target-head">
              <span>{selectedDetection.targetType === '非授权人员' ? <UserRound size={20} /> : <Truck size={20} />}</span>
              <div>
                <strong>{selectedDetection.targetType}</strong>
                <em>{selectedDetection.id}</em>
              </div>
              <b>{selectedDetection.controlResult}</b>
            </div>
            <dl className="monitoring-target-grid">
              <div><dt>车辆类型</dt><dd>{selectedDetection.vehicleType}</dd></div>
              <div><dt>脱敏车牌</dt><dd>{selectedDetection.maskedPlate}</dd></div>
              <div><dt>通行方向</dt><dd>{selectedDetection.direction}</dd></div>
              <div><dt>抓拍位置</dt><dd>{selectedCapture.area}</dd></div>
              <div><dt>抓拍设备</dt><dd>{selectedCapture.deviceName}</dd></div>
              <div><dt>抓拍时间</dt><dd>{selectedCapture.capturedAt}</dd></div>
              <div><dt>AI 置信度</dt><dd>{selectedDetection.confidence.toFixed(1)}%</dd></div>
              <div><dt>告警原因</dt><dd>{selectedDetection.reason}</dd></div>
            </dl>
            <div className="monitoring-checkpoint-summary">
              <span><strong>{selectedCheckpoint.name}</strong><em>{selectedCheckpoint.status}</em></span>
              <span>车辆 {selectedCheckpoint.vehiclesToday}</span>
              <span>人员 {selectedCheckpoint.peopleToday}</span>
              <span>异常 {selectedCheckpoint.abnormalToday}</span>
              <small>最近心跳 {selectedCheckpoint.lastHeartbeat}</small>
            </div>
          </Panel>

          <Panel
            title="告警处置与证据链"
            icon={<ShieldCheck size={18} />}
            className="monitoring-disposal-panel"
          >
            <div className="monitoring-disposal-actions">
              <button onClick={confirmAlert} type="button">
                <CheckCircle2 size={14} />
                <span>确认告警</span>
              </button>
              <button className="is-danger" onClick={markFalse} type="button">
                <XCircle size={14} />
                <span>标记误报</span>
              </button>
              <button onClick={startDisposal} type="button">
                <Construction size={14} />
                <span>开始处置</span>
              </button>
              <button onClick={completeDisposal} type="button">
                <ClipboardCheck size={14} />
                <span>完成处置</span>
              </button>
            </div>
            <p className="monitoring-feedback" role="status">
              <Activity size={13} />
              <span>{systemFeedback}</span>
            </p>
            <EvidenceTimeline alert={selectedAlert} progress={selectedEvidenceProgress} />
            <div className="monitoring-record-list">
              {selectedRecords.map((record, index) => (
                <div className="monitoring-record-item" key={`${record.time}-${record.action}-${index}`}>
                  <span>{record.time}</span>
                  <strong>{record.action}</strong>
                  <p>{record.detail}</p>
                  <em>{record.operator} / {record.result}</em>
                </div>
              ))}
            </div>
            <div className="monitoring-feedback-form">
              <input
                aria-label="处置人员"
                value={feedbackName}
                onChange={(event) => setFeedbackName(event.target.value)}
                placeholder="处置人员"
              />
              <select
                aria-label="处置结果状态"
                value={feedbackResult}
                onChange={(event) => setFeedbackResult(event.target.value)}
              >
                <option>持续跟踪</option>
                <option>现场核实</option>
                <option>责令整改</option>
                <option>整改完成</option>
              </select>
              <input
                aria-label="处置说明"
                value={feedbackText}
                onChange={(event) => setFeedbackText(event.target.value)}
                placeholder="输入模拟处置说明"
              />
              <button onClick={addFeedback} type="button">提交反馈</button>
            </div>
          </Panel>
        </aside>

        <InsightTray>
          <section className="monitoring-bottom">
            <Panel title="资源告警趋势" icon={<Clock3 size={18} />}>
              <EChart option={trendOption} />
            </Panel>
            <Panel title="违法行为数量占比" icon={<BarChart3 size={18} />}>
              <EChart option={typeOption} />
            </Panel>
            <Panel title="区域风险排行" icon={<ShieldAlert size={18} />}>
              <EChart option={areaRiskOption} />
            </Panel>
            <Panel title="卡口通行与异常" icon={<TrafficCone size={18} />}>
              <EChart option={checkpointOption} />
            </Panel>
          </section>
        </InsightTray>
      </main>
      <BottomNavigation current="resource-monitoring" />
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

function ForestChangeCompare({
  compareMode,
  comparePosition,
  onComparePositionChange,
  selectedPlot,
  onSelectPlot
}: {
  compareMode: CompareMode;
  comparePosition: number;
  onComparePositionChange: (value: number) => void;
  selectedPlot: ForestChangePlot;
  onSelectPlot: (plot: ForestChangePlot) => void;
}) {
  const imageLayer = (src: string, label: string, isCurrent: boolean) => (
    <div className={`monitoring-image-layer ${isCurrent ? 'is-current' : 'is-before'}`}>
      <img src={src} alt={`${label}林地影像`} />
      <div className="monitoring-image-shade" />
      <span className="monitoring-image-label">{label}</span>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {forestChangePlots.map((plot) => (
          <polygon
            className={`monitoring-change-polygon monitoring-change-polygon--${riskTone(plot.risk)} ${
              selectedPlot.id === plot.id ? 'is-selected' : ''
            }`}
            key={plot.id}
            points={plotPoints(plot)}
          />
        ))}
      </svg>
      {forestChangePlots.map((plot) => (
        <button
          aria-label={`选择${plot.type}变化图斑`}
          className={`monitoring-plot-point monitoring-plot-point--${riskTone(plot.risk)} ${
            selectedPlot.id === plot.id ? 'is-selected' : ''
          }`}
          key={plot.id}
          onClick={() => onSelectPlot(plot)}
          style={{ left: `${plot.center.x}%`, top: `${plot.center.y}%` }}
          title={`${plot.area} / ${plot.type} / ${plot.areaMu} 亩`}
          type="button"
        >
          <span>{plot.type}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className={`monitoring-change-view monitoring-change-view--${compareMode}`}>
      {compareMode === 'split' ? (
        <div className="monitoring-split-images">
          {imageLayer(forestImages.before, `前期影像 ${selectedPlot.beforeDate}`, false)}
          {imageLayer(forestImages.current, `当前影像 ${selectedPlot.currentDate}`, true)}
        </div>
      ) : (
        <div className="monitoring-slider-image">
          {imageLayer(forestImages.before, `前期影像 ${selectedPlot.beforeDate}`, false)}
          <div
            className="monitoring-slider-current"
            style={{ clipPath: `inset(0 ${100 - comparePosition}% 0 0)` }}
          >
            {imageLayer(forestImages.current, `当前影像 ${selectedPlot.currentDate}`, true)}
          </div>
          <div className="monitoring-slider-line" style={{ left: `${comparePosition}%` }}>
            <span />
          </div>
          <input
            aria-label="调整前后期影像对比位置"
            type="range"
            min="18"
            max="82"
            value={comparePosition}
            onChange={(event) => onComparePositionChange(Number(event.target.value))}
          />
        </div>
      )}

      <div className="monitoring-change-hud">
        <span><strong>{selectedPlot.area}</strong><em>{selectedPlot.compartment}</em></span>
        <span>类型 <strong>{selectedPlot.type}</strong></span>
        <span>变化面积 <strong>{selectedPlot.areaMu} 亩</strong></span>
        <span>识别置信度 <strong>{selectedPlot.confidence.toFixed(1)}%</strong></span>
        <span>风险 <strong className={`is-${riskTone(selectedPlot.risk)}`}>{selectedPlot.risk}</strong></span>
      </div>
    </div>
  );
}

function DetectionBox({
  detection,
  isSelected,
  onSelect
}: {
  detection: MonitoringDetection;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const style = {
    left: `${detection.left}%`,
    top: `${detection.top}%`,
    width: `${detection.width}%`,
    height: `${detection.height}%`
  } as CSSProperties;

  return (
    <button
      aria-label={`查看${detection.targetType}目标详情`}
      className={`monitoring-detection-box ${isSelected ? 'is-selected' : ''}`}
      onClick={onSelect}
      style={style}
      type="button"
    >
      <span>
        <strong>{detection.targetType}</strong>
        <em>{detection.confidence.toFixed(1)}%</em>
      </span>
      <i className="monitoring-detection-corner monitoring-detection-corner--tl" />
      <i className="monitoring-detection-corner monitoring-detection-corner--tr" />
      <i className="monitoring-detection-corner monitoring-detection-corner--bl" />
      <i className="monitoring-detection-corner monitoring-detection-corner--br" />
    </button>
  );
}

function EvidenceTimeline({
  alert,
  progress
}: {
  alert: ResourceMonitoringAlert;
  progress: number;
}) {
  return (
    <div className="monitoring-evidence-timeline">
      {alert.evidence.map((step, index) => {
        const effectiveState = index < progress ? 'done' : index === progress ? 'current' : 'pending';
        return (
          <div className={`monitoring-evidence-step monitoring-evidence-step--${effectiveState}`} key={step.id}>
            <span>{index + 1}</span>
            <div>
              <strong>{step.label}</strong>
              <em>{step.time}</em>
              <small>{step.detail}</small>
            </div>
          </div>
        );
      })}
    </div>
  );
}
