import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  Bird,
  Bug,
  CalendarDays,
  Camera,
  CheckCircle2,
  CircleX,
  Clock3,
  Crosshair,
  Filter,
  Flame,
  MapPin,
  PawPrint,
  RadioTower,
  RefreshCw,
  Satellite,
  Search,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Users,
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
  wildlifeActivityPeriods,
  wildlifeAreas,
  wildlifeDevices,
  wildlifeRecords,
  wildlifeSpecies,
  wildlifeTrend,
  type WildlifeDetectionBox,
  type WildlifeDevice,
  type WildlifeReviewStatus
} from '../data/wildlifeData';

type WildlifeProtectionPageProps = {
  onBack: () => void;
  onOpenFire: () => void;
  onOpenPest: () => void;
  onOpenResourceMonitoring: () => void;
};

type ConfidenceFilter = '全部置信度' | '90%以上' | '80%-90%' | '80%以下';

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

function reviewTone(status: WildlifeReviewStatus) {
  if (status === '待复核') return 'pending';
  if (status === '已确认') return 'confirmed';
  return 'rejected';
}

function deviceTone(status: WildlifeDevice['status']) {
  if (status === '离线') return 'offline';
  if (status === '告警') return 'warning';
  return 'online';
}

export function WildlifeProtectionPage({
  onBack,
  onOpenFire,
  onOpenPest,
  onOpenResourceMonitoring
}: WildlifeProtectionPageProps) {
  const [selectedRecordId, setSelectedRecordId] = useState(wildlifeRecords[0].id);
  const [selectedDetectionId, setSelectedDetectionId] = useState(wildlifeRecords[0].detections[0].id);
  const [searchText, setSearchText] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [deviceFilter, setDeviceFilter] = useState('全部设备');
  const [areaFilter, setAreaFilter] = useState('全部区域');
  const [confidenceFilter, setConfidenceFilter] = useState<ConfidenceFilter>('全部置信度');
  const [reviewFilter, setReviewFilter] = useState<'全部状态' | WildlifeReviewStatus>('全部状态');
  const [reviewMap, setReviewMap] = useState<Record<string, WildlifeReviewStatus>>(() =>
    Object.fromEntries(wildlifeRecords.map((record) => [record.id, record.reviewStatus]))
  );
  const [feedback, setFeedback] = useState('监测网络已加载最近抓拍记录');
  const [timeTick, setTimeTick] = useState(() => formatDateTime());

  useEffect(() => {
    const timer = window.setInterval(() => setTimeTick(formatDateTime()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    return wildlifeRecords.filter((record) => {
      const device = wildlifeDevices.find((item) => item.id === record.deviceId);
      const names = record.detections
        .map((detection) => wildlifeSpecies.find((species) => species.id === detection.speciesId))
        .filter(Boolean)
        .flatMap((species) => [species?.chineseName ?? '', species?.scientificName ?? '', species?.englishName ?? ''])
        .join(' ')
        .toLowerCase();
      const maxConfidence = Math.max(...record.detections.map((item) => item.confidence));
      const matchesSearch = normalizedSearch.length === 0 || names.includes(normalizedSearch);
      const matchesDate = !dateFilter || record.date === dateFilter;
      const matchesDevice = deviceFilter === '全部设备' || record.deviceId === deviceFilter;
      const matchesArea = areaFilter === '全部区域' || record.area === areaFilter;
      const matchesConfidence =
        confidenceFilter === '全部置信度' ||
        (confidenceFilter === '90%以上' && maxConfidence >= 90) ||
        (confidenceFilter === '80%-90%' && maxConfidence >= 80 && maxConfidence < 90) ||
        (confidenceFilter === '80%以下' && maxConfidence < 80);
      const matchesReview = reviewFilter === '全部状态' || reviewMap[record.id] === reviewFilter;
      return (
        matchesSearch &&
        matchesDate &&
        matchesDevice &&
        matchesArea &&
        matchesConfidence &&
        matchesReview &&
        Boolean(device)
      );
    });
  }, [areaFilter, confidenceFilter, dateFilter, deviceFilter, reviewFilter, reviewMap, searchText]);

  useEffect(() => {
    if (filteredRecords.length === 0) return;
    if (!filteredRecords.some((record) => record.id === selectedRecordId)) {
      setSelectedRecordId(filteredRecords[0].id);
      setSelectedDetectionId(filteredRecords[0].detections[0].id);
    }
  }, [filteredRecords, selectedRecordId]);

  const selectedRecord =
    wildlifeRecords.find((record) => record.id === selectedRecordId) ?? wildlifeRecords[0];
  const selectedDetection =
    selectedRecord.detections.find((detection) => detection.id === selectedDetectionId) ??
    selectedRecord.detections[0];
  const selectedSpecies =
    wildlifeSpecies.find((species) => species.id === selectedDetection.speciesId) ?? wildlifeSpecies[0];
  const selectedDevice =
    wildlifeDevices.find((device) => device.id === selectedRecord.deviceId) ?? wildlifeDevices[0];
  const selectedReviewStatus = reviewMap[selectedRecord.id];

  const effectiveRecords = useMemo(
    () => wildlifeRecords.filter((record) => reviewMap[record.id] !== '误识别'),
    [reviewMap]
  );

  const todayRecords = effectiveRecords.filter((record) => record.date === '2026-07-10');
  const todaySpecies = new Set(todayRecords.flatMap((record) => record.detections.map((item) => item.speciesId))).size;
  const activeIndividuals = todayRecords.reduce(
    (total, record) => total + record.detections.reduce((sum, item) => sum + item.quantity, 0),
    0
  );
  const highConfidenceRecords = todayRecords.filter(
    (record) => Math.max(...record.detections.map((item) => item.confidence)) >= 90
  ).length;
  const onlineDevices = wildlifeDevices.filter((device) => device.status !== '离线').length;
  const pendingRecords = Object.values(reviewMap).filter((status) => status === '待复核').length;

  const speciesRankOption = useMemo<EChartsOption>(() => {
    const counts = new Map<string, number>();
    effectiveRecords.forEach((record) => {
      record.detections.forEach((detection) => {
        counts.set(detection.speciesId, (counts.get(detection.speciesId) ?? 0) + detection.quantity);
      });
    });
    const ranking = [...counts.entries()]
      .map(([speciesId, value]) => ({
        name: wildlifeSpecies.find((species) => species.id === speciesId)?.chineseName ?? speciesId,
        value
      }))
      .sort((a, b) => b.value - a.value);
    return {
      color: ['#4ce3a0'],
      grid: { left: 72, right: 24, top: 10, bottom: 22 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: chartText, fontSize: 10 },
        splitLine: { lineStyle: { color: chartGrid } }
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: ranking.map((item) => item.name),
        axisLabel: { color: chartText, fontSize: 10 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      series: [
        {
          type: 'bar',
          data: ranking.map((item, index) => ({
            value: item.value,
            itemStyle: {
              borderRadius: [0, 5, 5, 0],
              color: index < 3 ? ['#4ce3a0', '#3bd5da', '#e7b650'][index] : '#357e65'
            }
          })),
          barWidth: 11
        }
      ]
    };
  }, [effectiveRecords]);

  const trendOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#45e3c0', '#e7b650'],
      grid: { left: 38, right: 38, top: 28, bottom: 24 },
      tooltip: { trigger: 'axis' },
      legend: { top: 0, right: 0, textStyle: { color: chartText, fontSize: 10 } },
      xAxis: {
        type: 'category',
        data: wildlifeTrend.labels,
        axisLabel: { color: chartText, fontSize: 10 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      yAxis: [
        {
          type: 'value',
          name: '次',
          axisLabel: { color: chartText, fontSize: 10 },
          splitLine: { lineStyle: { color: chartGrid } },
          nameTextStyle: { color: chartText }
        },
        {
          type: 'value',
          name: '种',
          minInterval: 1,
          axisLabel: { color: chartText, fontSize: 10 },
          splitLine: { show: false },
          nameTextStyle: { color: chartText }
        }
      ],
      series: [
        {
          name: '识别次数',
          type: 'line',
          smooth: true,
          symbolSize: 5,
          data: wildlifeTrend.records,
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
          name: '物种数',
          type: 'bar',
          yAxisIndex: 1,
          data: wildlifeTrend.species,
          barWidth: 11,
          itemStyle: { borderRadius: [4, 4, 0, 0] }
        }
      ]
    };
  }, []);

  const activityOption = useMemo<EChartsOption>(() => {
    return {
      color: ['#3bd5da'],
      grid: { left: 36, right: 14, top: 14, bottom: 26 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: wildlifeActivityPeriods.map((item) => item.period),
        axisLabel: { color: chartText, fontSize: 9 },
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
          type: 'bar',
          data: wildlifeActivityPeriods.map((item) => ({
            value: item.value,
            itemStyle: {
              borderRadius: [4, 4, 0, 0],
              color: item.value >= 70 ? '#e7b650' : '#3bd5da'
            }
          })),
          barWidth: 15
        }
      ]
    };
  }, []);

  const deviceCompareOption = useMemo<EChartsOption>(() => {
    const sorted = [...wildlifeDevices].sort((a, b) => b.todayCaptures - a.todayCaptures);
    return {
      color: ['#4ce3a0'],
      grid: { left: 102, right: 22, top: 10, bottom: 22 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: chartText, fontSize: 10 },
        splitLine: { lineStyle: { color: chartGrid } }
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: sorted.map((item) => item.area),
        axisLabel: { color: chartText, fontSize: 10 },
        axisLine: { lineStyle: { color: chartGrid } },
        axisTick: { show: false }
      },
      series: [
        {
          type: 'bar',
          data: sorted.map((item) => ({
            value: item.todayCaptures,
            itemStyle: {
              borderRadius: [0, 5, 5, 0],
              color:
                item.status === '告警' ? '#e7b650' : item.status === '离线' ? '#647a73' : '#4ce3a0'
            }
          })),
          barWidth: 11
        }
      ]
    };
  }, []);

  const selectRecord = (recordId: string) => {
    const record = wildlifeRecords.find((item) => item.id === recordId);
    if (!record) return;
    setSelectedRecordId(record.id);
    setSelectedDetectionId(record.detections[0].id);
    const species = wildlifeSpecies.find((item) => item.id === record.primarySpeciesId);
    setFeedback(`已切换抓拍记录：${species?.chineseName ?? record.id}`);
  };

  const selectDevice = (device: WildlifeDevice) => {
    setDeviceFilter(device.id);
    setAreaFilter('全部区域');
    const record = wildlifeRecords.find((item) => item.deviceId === device.id);
    if (record) {
      selectRecord(record.id);
      setFeedback(`已按设备筛选：${device.name}`);
    } else {
      setFeedback(`${device.name} 暂无最近抓拍记录`);
    }
  };

  const resetFilters = () => {
    setSearchText('');
    setDateFilter('');
    setDeviceFilter('全部设备');
    setAreaFilter('全部区域');
    setConfidenceFilter('全部置信度');
    setReviewFilter('全部状态');
    setFeedback('查询条件已重置');
  };

  const updateReview = (status: WildlifeReviewStatus) => {
    setReviewMap((current) => ({ ...current, [selectedRecord.id]: status }));
    setFeedback(
      status === '已确认'
        ? `${selectedRecord.id} 已确认识别，统计数据已更新`
        : `${selectedRecord.id} 已标记为误识别并从有效统计中排除`
    );
  };

  const totalQuantity = selectedRecord.detections
    .filter((item) => item.speciesId === selectedDetection.speciesId)
    .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="screen wildlife-screen">
      <header className="topbar wildlife-topbar">
        <div className="brand">
          <div className="brand__mark wildlife-brand__mark">
            <Bird size={24} />
          </div>
          <div>
            <h1>资源管护 - 野生动物保护</h1>
            <p>红外监测 / 物种识别 / 活动分析 / 人工复核</p>
          </div>
        </div>

        <div className="wildlife-topbar__metrics">
          <StatusPill label="今日识别" value={`${todayRecords.length} 次`} icon={<Camera size={15} />} />
          <StatusPill label="识别物种" value={`${todaySpecies} 种`} icon={<Bird size={15} />} />
          <StatusPill label="活动个体" value={`${activeIndividuals} 只`} icon={<Users size={15} />} />
          <StatusPill label="高置信度" value={`${highConfidenceRecords} 条`} icon={<Sparkles size={15} />} tone="amber" />
          <StatusPill label="在线设备" value={`${onlineDevices} / ${wildlifeDevices.length}`} icon={<Wifi size={15} />} />
          <StatusPill label="待复核" value={`${pendingRecords} 条`} icon={<ShieldCheck size={15} />} tone="red" />
        </div>

        <div className="wildlife-topbar__actions">
          <div className="clock">
            <span>{timeTick}</span>
            <strong>生态监测运行中</strong>
          </div>
        </div>
      </header>

      <main className="wildlife-grid">
        <aside className="wildlife-column wildlife-column--left">
          <Panel
            title="最近识别记录"
            icon={<Camera size={18} />}
            action={<span className="panel-badge">{filteredRecords.length} / {wildlifeRecords.length}</span>}
            className="wildlife-record-panel"
          >
            <div className="wildlife-query">
              <label className="wildlife-search-field">
                <Search size={14} />
                <input
                  aria-label="搜索物种名称"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="搜索物种名称"
                />
              </label>
              <label>
                <CalendarDays size={13} />
                <input
                  aria-label="按日期筛选"
                  type="date"
                  value={dateFilter}
                  onChange={(event) => setDateFilter(event.target.value)}
                />
              </label>
              <label>
                <Camera size={13} />
                <select
                  aria-label="按设备筛选"
                  value={deviceFilter}
                  onChange={(event) => setDeviceFilter(event.target.value)}
                >
                  <option value="全部设备">全部设备</option>
                  {wildlifeDevices.map((device) => (
                    <option value={device.id} key={device.id}>{device.name}</option>
                  ))}
                </select>
              </label>
              <label>
                <MapPin size={13} />
                <select
                  aria-label="按区域筛选"
                  value={areaFilter}
                  onChange={(event) => setAreaFilter(event.target.value)}
                >
                  <option>全部区域</option>
                  {[...new Set(wildlifeRecords.map((record) => record.area))].map((area) => (
                    <option key={area}>{area}</option>
                  ))}
                </select>
              </label>
              <label>
                <Crosshair size={13} />
                <select
                  aria-label="按置信度筛选"
                  value={confidenceFilter}
                  onChange={(event) => setConfidenceFilter(event.target.value as ConfidenceFilter)}
                >
                  <option>全部置信度</option>
                  <option>90%以上</option>
                  <option>80%-90%</option>
                  <option>80%以下</option>
                </select>
              </label>
              <label>
                <Filter size={13} />
                <select
                  aria-label="按复核状态筛选"
                  value={reviewFilter}
                  onChange={(event) =>
                    setReviewFilter(event.target.value as '全部状态' | WildlifeReviewStatus)
                  }
                >
                  <option>全部状态</option>
                  <option>待复核</option>
                  <option>已确认</option>
                  <option>误识别</option>
                </select>
              </label>
              <button className="wildlife-reset-button" onClick={resetFilters} type="button">
                <RefreshCw size={13} />
                <span>重置筛选</span>
              </button>
            </div>

            {filteredRecords.length > 0 ? (
              <div className="wildlife-record-list">
                {filteredRecords.map((record) => {
                  const primarySpecies =
                    wildlifeSpecies.find((species) => species.id === record.primarySpeciesId) ?? wildlifeSpecies[0];
                  const device = wildlifeDevices.find((item) => item.id === record.deviceId) ?? wildlifeDevices[0];
                  const maxConfidence = Math.max(...record.detections.map((item) => item.confidence));
                  const quantity = record.detections.reduce((sum, item) => sum + item.quantity, 0);
                  return (
                    <button
                      className={`wildlife-record-card ${selectedRecord.id === record.id ? 'is-selected' : ''}`}
                      key={record.id}
                      onClick={() => selectRecord(record.id)}
                      type="button"
                    >
                      <img src={record.image} alt={`${primarySpecies.chineseName}抓拍缩略图`} />
                      <span className="wildlife-record-card__main">
                        <strong>{primarySpecies.chineseName}</strong>
                        <em>{quantity} 只 / {maxConfidence.toFixed(1)}%</em>
                        <small>{device.name}</small>
                        <small>{record.area}</small>
                      </span>
                      <span className="wildlife-record-card__meta">
                        <b className={`wildlife-review wildlife-review--${reviewTone(reviewMap[record.id])}`}>
                          {reviewMap[record.id]}
                        </b>
                        <small>{record.capturedAt.slice(5, 16)}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="wildlife-empty-state">
                <Search size={28} />
                <strong>未找到匹配的识别记录</strong>
                <span>调整物种、日期、设备、区域、置信度或复核状态后重试。</span>
                <button onClick={resetFilters} type="button">清空筛选</button>
              </div>
            )}
          </Panel>
        </aside>

        <section className="wildlife-column wildlife-column--center">
          <Panel
            title="野生动物 AI 识别画面"
            icon={<Crosshair size={18} />}
            action={<span className="panel-badge">{selectedRecord.id}</span>}
            className="wildlife-ai-panel"
          >
            <div className="wildlife-ai-layout">
              <div className="wildlife-visual-viewport">
                <div
                  className="wildlife-visual-stage"
                  style={{ aspectRatio: `${selectedRecord.imageWidth} / ${selectedRecord.imageHeight}` }}
                >
                  <img
                    src={selectedRecord.image}
                    alt={`${selectedSpecies.chineseName}野外抓拍画面`}
                  />
                  <div className="wildlife-visual-stage__shade" />
                  <div className="wildlife-visual-meta wildlife-visual-meta--top">
                    <span>{selectedRecord.capturedAt}</span>
                    <strong>{selectedDevice.name}</strong>
                    <b>{selectedRecord.mode}</b>
                  </div>
                  {selectedRecord.detections.map((detection) => (
                    <DetectionButton
                      detection={detection}
                      isSelected={selectedDetection.id === detection.id}
                      key={detection.id}
                      onSelect={() => setSelectedDetectionId(detection.id)}
                    />
                  ))}
                  <div className="wildlife-visual-meta wildlife-visual-meta--bottom">
                    <span>WILDLIFE_VISION / v2.4</span>
                    <strong>{selectedRecord.temperature}</strong>
                    <b>识别耗时 {selectedRecord.duration}</b>
                  </div>
                </div>
              </div>

              <div className="wildlife-top-results">
                {selectedRecord.topResults.map((result, index) => (
                  <article className={`wildlife-top-result wildlife-top-result--${index + 1}`} key={`${result.speciesId}-${index}`}>
                    <span>TOP{index + 1}</span>
                    <div>
                      <strong>{result.chineseName}</strong>
                      <em>{result.scientificName}</em>
                    </div>
                    <b>{result.confidence.toFixed(1)}%</b>
                    <i><u style={{ width: `${Math.max(result.confidence, 2)}%` }} /></i>
                  </article>
                ))}
              </div>
            </div>
          </Panel>

          <Panel
            title="林区监测点分布"
            icon={<MapPin size={18} />}
            action={<span className="panel-badge">当前 {selectedDevice.area}</span>}
            className="wildlife-map-panel"
          >
            <WildlifeMonitorMap
              selectedDeviceId={selectedDevice.id}
              onSelectDevice={selectDevice}
            />
          </Panel>
        </section>

        <aside className="wildlife-column wildlife-column--right">
          <Panel
            title="物种识别详情"
            icon={<PawPrint size={18} />}
            action={
              <span className={`wildlife-review wildlife-review--${reviewTone(selectedReviewStatus)}`}>
                {selectedReviewStatus}
              </span>
            }
            className="wildlife-detail-panel"
          >
            <div className="wildlife-detail-head">
              <span className="wildlife-species-mark"><Bird size={21} /></span>
              <div>
                <strong>{selectedSpecies.chineseName}</strong>
                <em>{selectedSpecies.scientificName}</em>
              </div>
              <b>{selectedDetection.confidence.toFixed(1)}%</b>
            </div>
            <dl className="wildlife-detail-grid">
              <div><dt>英文名</dt><dd>{selectedSpecies.englishName}</dd></div>
              <div><dt>数量</dt><dd>{totalQuantity} 只</dd></div>
              <div><dt>活动行为</dt><dd>{selectedDetection.behavior}</dd></div>
              <div><dt>发现区域</dt><dd>{selectedRecord.area}</dd></div>
              <div><dt>抓拍设备</dt><dd>{selectedDevice.name}</dd></div>
              <div><dt>抓拍时间</dt><dd>{selectedRecord.capturedAt}</dd></div>
              <div><dt>识别状态</dt><dd>{selectedRecord.recognitionStatus}</dd></div>
              <div><dt>人工复核</dt><dd>{selectedReviewStatus}</dd></div>
              <div><dt>关注标签</dt><dd>{selectedSpecies.attentionLabel}</dd></div>
              <div><dt>拍摄模式</dt><dd>{selectedRecord.mode}</dd></div>
            </dl>
            <p className="wildlife-detail-summary">{selectedSpecies.description}</p>
          </Panel>

          <Panel
            title="当前设备状态"
            icon={<RadioTower size={18} />}
            action={
              <span className={`wildlife-device-status wildlife-device-status--${deviceTone(selectedDevice.status)}`}>
                {selectedDevice.status}
              </span>
            }
            className="wildlife-device-panel"
          >
            <div className="wildlife-device-head">
              <span><Camera size={19} /></span>
              <div>
                <strong>{selectedDevice.name}</strong>
                <em>{selectedDevice.id}</em>
              </div>
            </div>
            <dl className="wildlife-device-grid">
              <div><dt>设备类型</dt><dd>{selectedDevice.type}</dd></div>
              <div><dt>所属区域</dt><dd>{selectedDevice.area}</dd></div>
              <div><dt>今日抓拍</dt><dd>{selectedDevice.todayCaptures} 次</dd></div>
              <div><dt>最近心跳</dt><dd>{selectedDevice.lastHeartbeat}</dd></div>
              <div className="is-wide"><dt>最近识别物种</dt><dd>{selectedDevice.recentSpecies}</dd></div>
            </dl>
          </Panel>

          <Panel
            title="人工复核"
            icon={<ShieldCheck size={18} />}
            className="wildlife-review-panel"
          >
            <div className="wildlife-review-actions">
              <button onClick={() => updateReview('已确认')} type="button">
                <CheckCircle2 size={15} />
                <span>确认识别</span>
              </button>
              <button className="is-danger" onClick={() => updateReview('误识别')} type="button">
                <XCircle size={15} />
                <span>标记误识别</span>
              </button>
            </div>
            <div className="wildlife-feedback" aria-live="polite">
              {selectedReviewStatus === '已确认' ? <BadgeCheck size={14} /> : selectedReviewStatus === '误识别' ? <CircleX size={14} /> : <Activity size={14} />}
              <span>{feedback}</span>
            </div>
            <div className="wildlife-review-progress">
              <span>有效记录 {effectiveRecords.length}</span>
              <span>待复核 {pendingRecords}</span>
              <i><b style={{ width: `${((wildlifeRecords.length - pendingRecords) / wildlifeRecords.length) * 100}%` }} /></i>
            </div>
          </Panel>
        </aside>

        <InsightTray>
          <section className="wildlife-bottom">
            <Panel title="物种识别数量排行" icon={<BarChart3 size={18} />}>
              <EChart option={speciesRankOption} />
            </Panel>
            <Panel title="近七日识别趋势" icon={<Activity size={18} />}>
              <EChart option={trendOption} />
            </Panel>
            <Panel title="不同时段活动频次" icon={<Clock3 size={18} />}>
              <EChart option={activityOption} />
            </Panel>
            <Panel title="区域抓拍数量对比" icon={<MapPin size={18} />}>
              <EChart option={deviceCompareOption} />
            </Panel>
          </section>
        </InsightTray>
      </main>
      <BottomNavigation current="wildlife" />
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

function DetectionButton({
  detection,
  isSelected,
  onSelect
}: {
  detection: WildlifeDetectionBox;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const species = wildlifeSpecies.find((item) => item.id === detection.speciesId) ?? wildlifeSpecies[0];
  const style = {
    left: `${detection.x}%`,
    top: `${detection.y}%`,
    width: `${detection.width}%`,
    height: `${detection.height}%`
  } as CSSProperties;
  const labelClass = [
    'wildlife-detection-box__label',
    detection.x > 58 ? 'is-right' : '',
    detection.y < 12 ? 'is-inside' : ''
  ].filter(Boolean).join(' ');

  return (
    <button
      aria-label={`查看${species.chineseName}识别详情`}
      className={`wildlife-detection-box ${isSelected ? 'is-selected' : ''}`}
      onClick={onSelect}
      style={style}
      type="button"
    >
      <span className={labelClass}>
        <strong>{species.chineseName}</strong>
        <em>{species.scientificName}</em>
        <b>{detection.confidence.toFixed(1)}%</b>
      </span>
      <i className="wildlife-detection-corner wildlife-detection-corner--tl" />
      <i className="wildlife-detection-corner wildlife-detection-corner--tr" />
      <i className="wildlife-detection-corner wildlife-detection-corner--bl" />
      <i className="wildlife-detection-corner wildlife-detection-corner--br" />
    </button>
  );
}

function WildlifeMonitorMap({
  selectedDeviceId,
  onSelectDevice
}: {
  selectedDeviceId: string;
  onSelectDevice: (device: WildlifeDevice) => void;
}) {
  return (
    <div className="wildlife-map">
      <div className="wildlife-map__terrain" />
      <svg className="wildlife-map__routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M3 68 C18 51, 26 60, 39 45 S65 28, 96 35" />
        <path d="M15 10 C30 29, 38 23, 50 40 S74 72, 92 88" />
        <path className="is-stream" d="M2 24 C20 34, 31 29, 45 35 S68 54, 98 49" />
      </svg>
      {wildlifeAreas.map((area) => (
        <span
          className="wildlife-activity-area"
          key={area.id}
          style={{ left: `${area.x}%`, top: `${area.y}%`, width: `${area.width}%`, height: `${area.height}%` }}
          title={`重点活动区域：${area.name}`}
        >
          <em>{area.name}</em>
        </span>
      ))}
      {wildlifeDevices.map((device) => (
        <button
          aria-label={`筛选${device.name}抓拍记录`}
          className={`wildlife-device-point wildlife-device-point--${deviceTone(device.status)} ${
            device.id === selectedDeviceId ? 'is-selected' : ''
          }`}
          key={device.id}
          onClick={() => onSelectDevice(device)}
          style={{ left: `${device.coord.x}%`, top: `${device.coord.y}%` }}
          title={`${device.name} / ${device.status}`}
          type="button"
        >
          <Camera size={14} />
          <span>{device.name}</span>
        </button>
      ))}
      <div className="wildlife-map__legend">
        <span><i className="is-online" />在线</span>
        <span><i className="is-offline" />离线</span>
        <span><i className="is-warning" />告警</span>
        <span><i className="is-area" />重点活动区</span>
      </div>
    </div>
  );
}
