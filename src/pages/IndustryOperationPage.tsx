import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { EChartsOption } from 'echarts';
import {
  AlertTriangle,
  BarChart3,
  CalendarRange,
  Camera,
  Check,
  CircleDollarSign,
  ClipboardList,
  CloudSun,
  Database,
  Edit3,
  Eye,
  Layers3,
  Leaf,
  Map,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Sprout,
  ThermometerSun,
  Trees,
  Wifi,
  WifiOff,
  X
} from 'lucide-react';
import { BottomNavigation } from '../components/BottomNavigation';
import { EChart } from '../components/EChart';
import {
  calculateCarbonResult,
  calculateTotalCarbon,
  calculateOperationMetrics,
  carbonPlots,
  carbonRegions,
  environmentAreas,
  initialEnvironmentEvents,
  initialIndustryPlans,
  operationRecords,
  planStages,
  type CarbonLevel,
  type CarbonRegion,
  type EnvironmentEvent,
  type IndustryPlan,
  type IndustryType,
  type MetricKey,
  type OperationMetrics,
  type PlanStatus,
  type SurveyPeriod
} from '../data/industryOperationData';

type IndustryMode = 'carbon' | 'planning' | 'environment' | 'analysis';
type AnalysisView = 'total' | 'unit' | 'trend';
type PlanDraft = Omit<IndustryPlan, 'id'>;

const chartText = '#9eb9b0';
const chartLine = 'rgba(151, 190, 177, .13)';
const carbonColors: Record<CarbonLevel, string> = {
  低: '#315b4f', 中低: '#477563', 中: '#669276', 中高: '#94ad71', 高: '#c1bd70'
};

function formatNumber(value: number, digits = 1) {
  return new Intl.NumberFormat('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function emptyPlanDraft(): PlanDraft {
  return {
    name: '', type: '经济林', crop: '', region: '', area: 0, mode: '', startDate: '', endDate: '',
    owner: '', year: '2026', budget: 0, expectedYield: 0, status: '规划', progress: 0, note: ''
  };
}

function getChartName(params: unknown): string | undefined {
  if (typeof params !== 'object' || params === null || !('name' in params)) return undefined;
  return typeof params.name === 'string' ? params.name : undefined;
}

export function IndustryOperationPage() {
  const [mode, setMode] = useState<IndustryMode>('carbon');
  const [plans, setPlans] = useState(initialIndustryPlans);
  const [events, setEvents] = useState(initialEnvironmentEvents);
  const latestCarbon = useMemo(() => carbonRegions.filter((item) => item.survey === '2025年秋季'), []);
  const totalCarbon = calculateTotalCarbon(latestCarbon);
  const currentRevenue = operationRecords.filter((item) => item.year === '2026').reduce((sum, item) => sum + item.revenue, 0);
  const abnormal = events.filter((item) => item.status !== '已恢复').length;
  const operatedArea = plans.filter((item) => item.year === '2026').reduce((sum, item) => sum + item.area, 0);

  return (
    <div className="screen industry-screen">
      <header className="topbar industry-topbar">
        <div className="brand industry-brand">
          <div className="brand__mark"><Trees size={22} /></div>
          <div><h1>产业经营</h1><p>碳汇测算 · 种植管理 · 经营分析</p></div>
        </div>
        <div className="industry-mode-tabs" role="tablist" aria-label="产业经营业务模式">
          <button aria-selected={mode === 'carbon'} onClick={() => setMode('carbon')} role="tab" type="button"><Map size={15} />碳汇测算</button>
          <button aria-selected={mode === 'planning'} onClick={() => setMode('planning')} role="tab" type="button"><ClipboardList size={15} />产业规划</button>
          <button aria-selected={mode === 'environment'} onClick={() => setMode('environment')} role="tab" type="button"><Camera size={15} />环境监控</button>
          <button aria-selected={mode === 'analysis'} onClick={() => setMode('analysis')} role="tab" type="button"><BarChart3 size={15} />经营分析</button>
        </div>
        <div className="industry-head-metrics" aria-label="产业经营核心指标">
          <span>总碳储量<strong>{formatNumber(totalCarbon / 10000, 2)} 万tC</strong></span>
          <span>经营面积<strong>{formatNumber(operatedArea)} ha</strong></span>
          <span className={abnormal ? 'is-alert' : ''}>监测异常<strong>{abnormal} 条</strong></span>
          <span>预计产值<strong>{formatNumber(currentRevenue, 0)} 万元</strong></span>
        </div>
      </header>

      <main className="industry-workspace">
        {mode === 'carbon' ? <CarbonWorkspace /> : null}
        {mode === 'planning' ? <PlanningWorkspace plans={plans} setPlans={setPlans} /> : null}
        {mode === 'environment' ? <EnvironmentWorkspace events={events} setEvents={setEvents} /> : null}
        {mode === 'analysis' ? <AnalysisWorkspace /> : null}
      </main>
      <BottomNavigation current="industry-operation" />
    </div>
  );
}

function CarbonWorkspace() {
  const [district, setDistrict] = useState('全部区域');
  const [species, setSpecies] = useState('全部树种');
  const [ageBand, setAgeBand] = useState('全部林龄');
  const [survey, setSurvey] = useState<SurveyPeriod>('2025年秋季');
  const [level, setLevel] = useState('全部等级');
  const [selectedId, setSelectedId] = useState('C25-01');
  const [layers, setLayers] = useState({ density: true, boundary: true, plots: true, priority: true });

  const filtered = useMemo(() => carbonRegions.filter((item) => {
    const ageMatch = ageBand === '全部林龄' || (ageBand === '幼龄林' ? item.age < 15 : ageBand === '中龄林' ? item.age >= 15 && item.age < 30 : item.age >= 30);
    return item.survey === survey
      && (district === '全部区域' || item.district === district)
      && (species === '全部树种' || item.species === species)
      && ageMatch
      && (level === '全部等级' || item.level === level);
  }), [ageBand, district, level, species, survey]);

  useEffect(() => {
    if (filtered.length && !filtered.some((item) => item.id === selectedId)) setSelectedId(filtered[0].id);
  }, [filtered, selectedId]);

  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0];
  const result = selected ? calculateCarbonResult(selected) : undefined;
  const total = calculateTotalCarbon(filtered);
  const area = filtered.reduce((sum, item) => sum + item.area, 0);
  const average = area > 0 ? total / area : 0;
  const previous = selected ? carbonRegions.find((item) => item.unitId === selected.unitId && item.survey === '2024年秋季') : undefined;
  const delta = selected && previous ? calculateCarbonResult(selected).storage - calculateCarbonResult(previous).storage : undefined;
  const reset = () => { setDistrict('全部区域'); setSpecies('全部树种'); setAgeBand('全部林龄'); setSurvey('2025年秋季'); setLevel('全部等级'); };

  return (
    <section className="industry-mode industry-carbon" aria-label="碳汇测算工作区">
      <div className="industry-filterbar">
        <span><SlidersHorizontal size={14} />碳密度筛选</span>
        <label>区域<select aria-label="碳汇区域筛选" value={district} onChange={(e) => setDistrict(e.target.value)}><option>全部区域</option>{unique(carbonRegions.map((item) => item.district)).map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>树种<select aria-label="碳汇树种筛选" value={species} onChange={(e) => setSpecies(e.target.value)}><option>全部树种</option>{unique(carbonRegions.map((item) => item.species)).map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>林龄<select aria-label="碳汇林龄筛选" value={ageBand} onChange={(e) => setAgeBand(e.target.value)}><option>全部林龄</option><option>幼龄林</option><option>中龄林</option><option>成熟林</option></select></label>
        <label>调查期<select aria-label="碳汇调查期筛选" value={survey} onChange={(e) => setSurvey(e.target.value as SurveyPeriod)}><option>2025年秋季</option><option>2024年秋季</option></select></label>
        <label>密度<select aria-label="碳密度等级筛选" value={level} onChange={(e) => setLevel(e.target.value)}><option>全部等级</option>{(['低', '中低', '中', '中高', '高'] as CarbonLevel[]).map((item) => <option key={item}>{item}</option>)}</select></label>
        <em>遥感反演演示数据 · 非核证结果</em>
      </div>
      <div className="carbon-grid">
        <aside className="carbon-ranking">
          <SectionTitle icon={<Database size={14} />} title="区域碳储量排行" note={`${filtered.length} 个区域`} />
          <div className="industry-scroll">
            {[...filtered].sort((a, b) => calculateCarbonResult(b).storage - calculateCarbonResult(a).storage).map((item, index) => (
              <button className={item.id === selectedId ? 'is-selected' : ''} key={item.id} onClick={() => setSelectedId(item.id)} type="button">
                <b>{index + 1}</b><span><strong>{item.name}</strong><small>{item.species} · {item.area} ha</small></span><em>{formatNumber(calculateCarbonResult(item).storage / 1000, 2)} ktC</em>
              </button>
            ))}
            {!filtered.length ? <EmptyState message="没有符合条件的碳密度区域" onReset={reset} /> : null}
          </div>
          <div className="carbon-summary">
            <span>纳入面积<strong>{formatNumber(area)} ha</strong></span>
            <span>平均碳密度<strong>{formatNumber(average)} tC/ha</strong></span>
            <span>总碳储量<strong data-testid="carbon-total">{formatNumber(total, 1)} tC</strong></span>
            <span>CO₂ 当量<strong>{formatNumber(total * 44 / 12, 1)} tCO₂e</strong></span>
          </div>
        </aside>
        <div className="carbon-map-column">
          <div className="carbon-map-toolbar" aria-label="碳密度图层">
            <span><Layers3 size={14} />图层</span>
            {([['density', '碳密度'], ['boundary', '林班边界'], ['plots', '样地'], ['priority', '重点区域']] as const).map(([key, label]) => <button aria-pressed={layers[key]} key={key} onClick={() => setLayers((current) => ({ ...current, [key]: !current[key] }))} type="button">{label}</button>)}
          </div>
          <div className={`carbon-map ${!layers.boundary ? 'hide-boundary' : ''}`} aria-label="遥感反演碳密度分布图">
            <div className="carbon-map__terrain" />
            {filtered.map((item) => (
              <button
                aria-label={`选择 ${item.name}，碳密度 ${item.density} tC/ha`}
                className={`${item.id === selectedId ? 'is-selected' : ''} ${item.priority && layers.priority ? 'is-priority' : ''}`}
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                style={{ left: `${item.x}%`, top: `${item.y}%`, width: `${item.width}%`, height: `${item.height}%`, background: layers.density ? carbonColors[item.level] : '#35584e' }}
                type="button"
              ><span>{item.name}<small>{item.density} tC/ha</small></span></button>
            ))}
            {layers.plots ? carbonPlots.filter((plot) => filtered.some((item) => item.id === plot.regionId)).map((plot) => <i aria-label={`样地 ${plot.id}`} className="carbon-plot" key={plot.id} style={{ left: `${plot.x}%`, top: `${plot.y}%` }} title={`${plot.id} 实测 ${plot.measuredDensity} tC/ha`} />) : null}
            {!filtered.length ? <div className="carbon-map-empty"><MapPin size={28} /><span>当前地图无匹配区域</span><button onClick={reset} type="button">重置筛选</button></div> : null}
            <div className="carbon-legend" aria-label="碳密度图例">{(['低', '中低', '中', '中高', '高'] as CarbonLevel[]).map((item) => <span key={item}><i style={{ background: carbonColors[item] }} />{item}</span>)}<small>tC/ha</small></div>
          </div>
          <footer><span>反演网格 10 m · 数据日期随所选区域联动</span><strong>{survey}</strong></footer>
        </div>
        <aside className="carbon-detail">
          <SectionTitle icon={<MapPin size={14} />} title="区域测算详情" note={selected?.dataDate ?? '暂无数据'} />
          {result ? <>
            <header><div><strong>{result.name}</strong><span>{result.id} · {result.district}</span></div><b>{result.level}密度</b></header>
            <dl className="carbon-properties">
              <div><dt>区域面积</dt><dd>{result.area} ha</dd></div><div><dt>优势树种</dt><dd>{result.species}</dd></div>
              <div><dt>林龄</dt><dd>{result.age} 年</dd></div><div><dt>估算置信</dt><dd>{result.confidence}%</dd></div>
              <div><dt>碳密度</dt><dd>{result.density} tC/ha</dd></div><div><dt>碳储量</dt><dd data-testid="selected-carbon-storage">{formatNumber(result.storage, 1)} tC</dd></div>
            </dl>
            <div className="carbon-formula"><span>测算口径</span><strong>{result.area} ha × {result.density} tC/ha</strong><small>= {formatNumber(result.storage, 1)} tC</small></div>
            <div className="carbon-confidence"><span>估算置信度</span><div><i style={{ width: `${result.confidence}%` }} /></div><strong>{result.confidence}%</strong></div>
            <div className="carbon-change"><CalendarRange size={16} /><span>{delta === undefined ? '缺少上一调查期同单元数据，暂不计算变化' : <>2024秋季至2025秋季储量变化<strong>{delta >= 0 ? '+' : ''}{formatNumber(delta, 1)} tC</strong><small>期间变化，不等同年度核证碳汇</small></>}</span></div>
            <p className="industry-disclaimer">本页为确定性遥感反演演示数据，用于产品交互展示，不代表真实模型输出、核证结果或生产结论。</p>
          </> : <EmptyState message="请选择有数据的区域" onReset={reset} />}
        </aside>
      </div>
    </section>
  );
}

function PlanningWorkspace({ plans, setPlans }: { plans: IndustryPlan[]; setPlans: React.Dispatch<React.SetStateAction<IndustryPlan[]>> }) {
  const [type, setType] = useState('全部类型');
  const [region, setRegion] = useState('全部区域');
  const [crop, setCrop] = useState('全部作物');
  const [owner, setOwner] = useState('全部负责人');
  const [year, setYear] = useState('2026');
  const [status, setStatus] = useState('全部阶段');
  const [selectedId, setSelectedId] = useState(plans[0].id);
  const [editing, setEditing] = useState<IndustryPlan | 'new' | null>(null);
  const [progressPlan, setProgressPlan] = useState<IndustryPlan | null>(null);
  const [feedback, setFeedback] = useState('规划数据已载入');
  const filtered = plans.filter((item) => (type === '全部类型' || item.type === type) && (region === '全部区域' || item.region === region) && (crop === '全部作物' || item.crop === crop) && (owner === '全部负责人' || item.owner === owner) && (year === '全部年度' || item.year === year) && (status === '全部阶段' || item.status === status));
  useEffect(() => { if (filtered.length && !filtered.some((item) => item.id === selectedId)) setSelectedId(filtered[0].id); }, [filtered, selectedId]);
  const selected = plans.find((item) => item.id === selectedId) ?? filtered[0];
  const filteredArea = filtered.reduce((sum, item) => sum + item.area, 0);
  const filteredBudget = filtered.reduce((sum, item) => sum + item.budget, 0);
  const savePlan = (draft: PlanDraft) => {
    if (editing === 'new') {
      const next = { ...draft, id: `IP-${draft.year}-${String(plans.length + 1).padStart(2, '0')}` };
      setPlans((current) => [next, ...current]); setSelectedId(next.id); setFeedback(`已新增规划：${next.name}`);
    } else if (editing) {
      setPlans((current) => current.map((item) => item.id === editing.id ? { ...draft, id: editing.id } : item)); setFeedback(`已保存规划：${draft.name}`);
    }
    setEditing(null);
  };
  const saveProgress = (nextStatus: PlanStatus, progress: number) => {
    if (!progressPlan) return;
    setPlans((current) => current.map((item) => item.id === progressPlan.id ? { ...item, status: nextStatus, progress } : item));
    setFeedback(`${progressPlan.name} 已更新至 ${nextStatus} ${progress}%`); setProgressPlan(null);
  };

  return <section className="industry-mode industry-planning" aria-label="产业规划工作区">
    <div className="industry-filterbar">
      <div className="industry-type-switch" role="group" aria-label="产业类型切换"><button aria-pressed={type === '经济林'} onClick={() => setType(type === '经济林' ? '全部类型' : '经济林')} type="button"><Trees size={14} />经济林</button><button aria-pressed={type === '林下种植'} onClick={() => setType(type === '林下种植' ? '全部类型' : '林下种植')} type="button"><Sprout size={14} />林下种植</button></div>
      <label>区域<select aria-label="规划区域筛选" value={region} onChange={(e) => setRegion(e.target.value)}><option>全部区域</option>{unique(plans.map((item) => item.region)).map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>作物<select aria-label="规划作物筛选" value={crop} onChange={(e) => setCrop(e.target.value)}><option>全部作物</option>{unique(plans.map((item) => item.crop)).map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>负责人<select aria-label="规划负责人筛选" value={owner} onChange={(e) => setOwner(e.target.value)}><option>全部负责人</option>{unique(plans.map((item) => item.owner)).map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>年度<select aria-label="规划年度筛选" value={year} onChange={(e) => setYear(e.target.value)}><option>全部年度</option><option>2026</option><option>2025</option></select></label>
      <label>阶段<select aria-label="规划阶段筛选" value={status} onChange={(e) => setStatus(e.target.value)}><option>全部阶段</option>{planStages.map((item) => <option key={item}>{item}</option>)}</select></label>
      <button className="industry-primary" onClick={() => setEditing('new')} type="button"><Plus size={14} />新增规划</button>
    </div>
    <div className="planning-grid">
      <aside className="planning-list"><SectionTitle icon={<ClipboardList size={14} />} title="种植计划" note={`${filtered.length} 项`} /><div className="industry-scroll">{filtered.map((item) => <button className={item.id === selectedId ? 'is-selected' : ''} key={item.id} onClick={() => setSelectedId(item.id)} type="button"><div><strong>{item.name}</strong><small>{item.crop} · {item.region}</small></div><span>{item.status}<b>{item.progress}%</b></span><i><em style={{ width: `${item.progress}%` }} /></i></button>)}{!filtered.length ? <EmptyState message="当前筛选无种植计划" /> : null}</div><div className="planning-totals"><span>计划面积<strong>{formatNumber(filteredArea)} ha</strong></span><span>预算合计<strong>{formatNumber(filteredBudget, 0)} 万元</strong></span></div></aside>
      <div className="planning-map"><SectionTitle icon={<Map size={14} />} title="经营单元分布" note="点击单元联动详情" /><div className="planning-map__surface"><div className="planning-map__terrain" />{filtered.map((item, index) => <button aria-label={`选择经营单元 ${item.name}`} className={item.id === selectedId ? 'is-selected' : ''} key={item.id} onClick={() => setSelectedId(item.id)} style={{ left: `${18 + index % 2 * 43}%`, top: `${18 + Math.floor(index / 2) * 39}%` }} type="button"><MapPin size={16} /><span>{item.region}<small>{item.crop} · {item.area} ha</small></span></button>)}</div><div className="planning-map__stats"><span>经济林<strong>{formatNumber(filtered.filter((i) => i.type === '经济林').reduce((s, i) => s + i.area, 0))} ha</strong></span><span>林下种植<strong>{formatNumber(filtered.filter((i) => i.type === '林下种植').reduce((s, i) => s + i.area, 0))} ha</strong></span><span>预计产量<strong>{formatNumber(filtered.reduce((s, i) => s + i.expectedYield, 0))} t</strong></span></div></div>
      <aside className="planning-detail"><SectionTitle icon={<Leaf size={14} />} title="规划与执行" note={selected?.id ?? '暂无'} />{selected ? <><header><div><strong>{selected.name}</strong><span>{selected.type} · {selected.crop}</span></div><div><button onClick={() => setEditing(selected)} type="button"><Edit3 size={13} />编辑</button><button onClick={() => setProgressPlan(selected)} type="button"><RefreshCw size={13} />更新进度</button></div></header><div className="plan-stage">{planStages.map((stage, index) => { const activeIndex = planStages.indexOf(selected.status); return <div className={index <= activeIndex ? 'is-done' : ''} key={stage}><i>{index < activeIndex ? <Check size={12} /> : index + 1}</i><span>{stage}</span></div>; })}</div><dl className="plan-properties"><div><dt>经营模式</dt><dd>{selected.mode}</dd></div><div><dt>种植周期</dt><dd>{selected.startDate} 至 {selected.endDate}</dd></div><div><dt>面积</dt><dd>{selected.area} ha</dd></div><div><dt>预计产量</dt><dd>{selected.expectedYield} t</dd></div><div><dt>预算</dt><dd>{selected.budget} 万元</dd></div><div><dt>负责人</dt><dd>{selected.owner}</dd></div></dl><div className="plan-progress"><span>执行进度<strong>{selected.progress}%</strong></span><i><b style={{ width: `${selected.progress}%` }} /></i></div><div className="plan-note"><strong>管理备注</strong><p>{selected.note || '暂无备注'}</p></div></> : <EmptyState message="请选择种植计划" />}</aside>
    </div><div className="industry-toast" role="status"><Check size={12} />{feedback}</div>
    {editing ? <PlanDialog initial={editing === 'new' ? emptyPlanDraft() : editing} mode={editing === 'new' ? 'new' : 'edit'} onCancel={() => setEditing(null)} onSave={savePlan} /> : null}
    {progressPlan ? <ProgressDialog plan={progressPlan} onCancel={() => setProgressPlan(null)} onSave={saveProgress} /> : null}
  </section>;
}

function PlanDialog({ initial, mode, onCancel, onSave }: { initial: PlanDraft; mode: 'new' | 'edit'; onCancel: () => void; onSave: (draft: PlanDraft) => void }) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  const set = <K extends keyof PlanDraft>(key: K, value: PlanDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.crop.trim() || !draft.region.trim() || !draft.mode.trim() || !draft.owner.trim() || !draft.startDate || !draft.endDate || draft.area <= 0 || draft.budget < 0 || draft.expectedYield < 0) { setError('请完整填写必填字段，面积须大于 0，预算和预计产量不能为负数。'); return; }
    if (draft.endDate < draft.startDate) { setError('计划结束时间不能早于开始时间。'); return; }
    onSave({ ...draft, year: draft.startDate.slice(0, 4) });
  };
  return <div className="industry-dialog-backdrop"><div aria-labelledby="plan-dialog-title" aria-modal="true" className="industry-dialog plan-dialog" role="dialog"><header><div><ClipboardList size={16} /><strong id="plan-dialog-title">{mode === 'new' ? '新增产业规划' : '编辑产业规划'}</strong></div><button aria-label="关闭规划表单" onClick={onCancel} type="button"><X size={17} /></button></header><form onSubmit={submit}><div className="plan-form-grid">
    <label>规划名称 *<input aria-label="规划名称" value={draft.name} onChange={(e) => set('name', e.target.value)} /></label><label>产业类型 *<select aria-label="产业类型" value={draft.type} onChange={(e) => set('type', e.target.value as IndustryType)}><option>经济林</option><option>林下种植</option></select></label>
    <label>作物 *<input aria-label="规划作物" value={draft.crop} onChange={(e) => set('crop', e.target.value)} /></label><label>区域 *<input aria-label="规划区域" value={draft.region} onChange={(e) => set('region', e.target.value)} /></label>
    <label>面积（ha）*<input aria-label="规划面积" min="0" step="0.1" type="number" value={draft.area || ''} onChange={(e) => set('area', Number(e.target.value))} /></label><label>种植模式 *<input aria-label="种植模式" value={draft.mode} onChange={(e) => set('mode', e.target.value)} /></label>
    <label>计划开始 *<input aria-label="计划开始时间" type="date" value={draft.startDate} onChange={(e) => set('startDate', e.target.value)} /></label><label>计划结束 *<input aria-label="计划结束时间" type="date" value={draft.endDate} onChange={(e) => set('endDate', e.target.value)} /></label>
    <label>负责人 *<input aria-label="规划负责人" value={draft.owner} onChange={(e) => set('owner', e.target.value)} /></label><label>预算（万元）*<input aria-label="规划预算" min="0" step="0.1" type="number" value={draft.budget || ''} onChange={(e) => set('budget', Number(e.target.value))} /></label>
    <label>预计产量（t）*<input aria-label="预计产量" min="0" step="0.1" type="number" value={draft.expectedYield || ''} onChange={(e) => set('expectedYield', Number(e.target.value))} /></label><label>当前阶段<select aria-label="当前阶段" value={draft.status} onChange={(e) => set('status', e.target.value as PlanStatus)}>{planStages.map((item) => <option key={item}>{item}</option>)}</select></label>
    <label className="is-wide">备注<textarea aria-label="规划备注" value={draft.note} onChange={(e) => set('note', e.target.value)} /></label>
  </div>{error ? <p className="industry-form-error" role="alert">{error}</p> : null}<footer><button onClick={onCancel} type="button">取消</button><button className="industry-primary" type="submit"><Save size={13} />提交规划</button></footer></form></div></div>;
}

function ProgressDialog({ plan, onCancel, onSave }: { plan: IndustryPlan; onCancel: () => void; onSave: (status: PlanStatus, progress: number) => void }) {
  const [status, setStatus] = useState(plan.status); const [progress, setProgress] = useState(plan.progress);
  return <div className="industry-dialog-backdrop"><div aria-labelledby="progress-title" aria-modal="true" className="industry-dialog progress-dialog" role="dialog"><header><div><RefreshCw size={16} /><strong id="progress-title">更新执行进度</strong></div><button aria-label="关闭进度表单" onClick={onCancel} type="button"><X size={17} /></button></header><form onSubmit={(e) => { e.preventDefault(); onSave(status, progress); }}><p>{plan.name}</p><label>当前阶段<select aria-label="更新当前阶段" value={status} onChange={(e) => setStatus(e.target.value as PlanStatus)}>{planStages.map((item) => <option key={item}>{item}</option>)}</select></label><label>完成进度：{progress}%<input aria-label="更新完成进度" min="0" max="100" type="range" value={progress} onChange={(e) => setProgress(Number(e.target.value))} /></label><footer><button onClick={onCancel} type="button">取消</button><button className="industry-primary" type="submit">保存进度</button></footer></form></div></div>;
}

function EnvironmentWorkspace({ events, setEvents }: { events: EnvironmentEvent[]; setEvents: React.Dispatch<React.SetStateAction<EnvironmentEvent[]>> }) {
  const [areaId, setAreaId] = useState(environmentAreas[0].id);
  const [metricKey, setMetricKey] = useState<MetricKey>('soil');
  const [eventId, setEventId] = useState(events.find((item) => item.status !== '已恢复')?.id ?? events[0].id);
  const [handlingEvent, setHandlingEvent] = useState<EnvironmentEvent | null>(null);
  const [feedback, setFeedback] = useState('影像与环境采集时间已同步');
  const area = environmentAreas.find((item) => item.id === areaId) ?? environmentAreas[0];
  const metric = area.metrics.find((item) => item.key === metricKey) ?? area.metrics[0];
  const selectedEvent = events.find((item) => item.id === eventId);
  const areaEvents = events.filter((item) => item.areaId === areaId);
  const selectEvent = (item: EnvironmentEvent) => { setEventId(item.id); setAreaId(item.areaId); setFeedback(`已联动 ${item.imageTime} 的最近采集影像`); };
  const updateStatus = (item: EnvironmentEvent, status: EnvironmentEvent['status']) => { setEvents((current) => current.map((event) => event.id === item.id ? { ...event, status } : event)); setFeedback(`${item.title} 已标记为${status}`); };
  const trendOption = useMemo<EChartsOption>(() => ({
    animationDuration: 240, grid: { left: 42, right: 18, top: 24, bottom: 28 }, tooltip: { trigger: 'axis', valueFormatter: (value) => `${value ?? '--'} ${metric.unit}` },
    xAxis: { type: 'category', data: ['08时', '10时', '12时', '14时', '16时', '当前'], axisLine: { lineStyle: { color: chartLine } }, axisTick: { show: false }, axisLabel: { color: chartText, fontSize: 9 } },
    yAxis: { type: 'value', name: metric.unit, min: metric.key === 'temperature' ? 10 : 0, axisLabel: { color: chartText, fontSize: 9 }, nameTextStyle: { color: chartText }, splitLine: { lineStyle: { color: chartLine } } },
    series: [{ type: 'line', smooth: true, symbolSize: 6, data: metric.trend, lineStyle: { color: '#d2b56e', width: 2 }, itemStyle: { color: '#d2b56e' }, markArea: { silent: true, itemStyle: { color: 'rgba(111, 151, 129, .10)' }, data: [[{ yAxis: metric.min }, { yAxis: metric.max }]] } }]
  }), [metric]);

  return <section className="industry-mode environment-mode" aria-label="种植环境监控工作区">
    <aside className="environment-areas"><SectionTitle icon={<MapPin size={14} />} title="种植基地" note={`${environmentAreas.length} 个区域`} />{environmentAreas.map((item) => <button className={item.id === areaId ? 'is-selected' : ''} key={item.id} onClick={() => { setAreaId(item.id); setFeedback(`已切换至 ${item.name}`); }} type="button"><span><strong>{item.name}</strong><small>{item.crop} · {item.device}</small></span><em className={item.deviceStatus === '在线' ? '' : 'is-offline'}>{item.deviceStatus === '在线' ? <Wifi size={12} /> : <WifiOff size={12} />}{item.deviceStatus}</em></button>)}</aside>
    <div className="environment-visual"><div className="environment-image"><img alt={`${area.name}最近一次采集影像`} src={area.image} /><div className="environment-image__shade" /><header><span><Camera size={15} />{area.name}</span><strong>最近一次采集影像 · 非直播</strong></header><footer><span>{area.device} · {area.deviceStatus}</span><time>{selectedEvent?.areaId === area.id ? selectedEvent.imageTime : area.capturedAt}</time></footer>{area.deviceStatus !== '在线' ? <div className="environment-offline"><WifiOff size={32} /><strong>设备离线</strong><span>展示 {area.capturedAt} 的本地演示画面</span></div> : null}</div><div className="environment-trend"><SectionTitle icon={<CloudSun size={14} />} title={`${metric.name}最近趋势`} note={`正常 ${metric.min}–${metric.max}${metric.unit}`} />{metric.trend.length ? <EChart className="environment-chart" option={trendOption} /> : <EmptyState message="设备离线，当前无趋势数据" />}</div></div>
    <aside className="environment-data"><div className="environment-metrics"><SectionTitle icon={<ThermometerSun size={14} />} title="环境指标" note={area.deviceStatus} /><div>{area.metrics.map((item) => { const abnormal = item.value !== null && (item.value < item.min || item.value > item.max); return <button aria-pressed={metricKey === item.key} className={abnormal ? 'is-alert' : ''} key={item.key} onClick={() => setMetricKey(item.key)} type="button"><span>{item.name}<small>正常 {item.min}–{item.max}{item.unit}</small></span><strong>{item.value === null ? '--' : item.value}<small>{item.unit}</small></strong>{abnormal ? <AlertTriangle size={14} /> : null}</button>; })}</div></div><div className="environment-events"><SectionTitle icon={<AlertTriangle size={14} />} title="异常与病虫害" note={`${areaEvents.filter((item) => item.status !== '已恢复').length} 条待处置`} /><div className="industry-scroll">{areaEvents.map((item) => <button className={item.id === eventId ? 'is-selected' : ''} key={item.id} onClick={() => selectEvent(item)} type="button"><div><strong>{item.title}</strong><em className={`level-${item.level}`}>{item.level}</em></div><small>{item.kind} · {item.foundAt}</small><p>{item.description}</p><span>{item.status}</span></button>)}{!areaEvents.length ? <EmptyState message="当前区域暂无异常记录" /> : null}</div>{selectedEvent?.areaId === area.id ? <div className="event-actions"><span>{selectedEvent.handling || '尚未记录处理情况'}</span><div>{selectedEvent.status === '待确认' ? <button onClick={() => updateStatus(selectedEvent, '处理中')} type="button">确认异常</button> : null}<button onClick={() => setHandlingEvent(selectedEvent)} type="button">记录处理</button>{selectedEvent.status === '处理中' ? <button className="is-restore" onClick={() => updateStatus(selectedEvent, '已恢复')} type="button">标记已恢复</button> : null}</div></div> : null}</div></aside>
    <div className="industry-toast" role="status"><Check size={12} />{feedback}</div>
    {handlingEvent ? <HandlingDialog event={handlingEvent} onCancel={() => setHandlingEvent(null)} onSave={(handling) => { setEvents((current) => current.map((item) => item.id === handlingEvent.id ? { ...item, handling, status: item.status === '待确认' ? '处理中' : item.status } : item)); setFeedback(`${handlingEvent.title} 已记录处理情况`); setHandlingEvent(null); }} /> : null}
  </section>;
}

function HandlingDialog({ event, onCancel, onSave }: { event: EnvironmentEvent; onCancel: () => void; onSave: (handling: string) => void }) {
  const [handling, setHandling] = useState(event.handling ?? ''); const [error, setError] = useState('');
  return <div className="industry-dialog-backdrop"><div aria-labelledby="handling-title" aria-modal="true" className="industry-dialog handling-dialog" role="dialog"><header><div><AlertTriangle size={16} /><strong id="handling-title">记录异常处理情况</strong></div><button aria-label="关闭异常处理表单" onClick={onCancel} type="button"><X size={17} /></button></header><form onSubmit={(e) => { e.preventDefault(); if (!handling.trim()) { setError('请填写处理情况。'); return; } onSave(handling.trim()); }}><p>{event.title} · {event.foundAt}</p><label>处理情况<textarea aria-label="异常处理情况" value={handling} onChange={(e) => setHandling(e.target.value)} /></label>{error ? <p className="industry-form-error" role="alert">{error}</p> : null}<footer><button onClick={onCancel} type="button">取消</button><button className="industry-primary" type="submit">保存记录</button></footer></form></div></div>;
}

function AnalysisWorkspace() {
  const [year, setYear] = useState('2026'); const [region, setRegion] = useState('全部区域'); const [type, setType] = useState('全部类型'); const [crop, setCrop] = useState('全部作物'); const [view, setView] = useState<AnalysisView>('total'); const [selectedId, setSelectedId] = useState('OR-01');
  const filtered = useMemo(() => operationRecords.filter((item) => (year === '全部年度' || item.year === year) && (region === '全部区域' || item.region === region) && (type === '全部类型' || item.type === type) && (crop === '全部作物' || item.crop === crop)).map(calculateOperationMetrics), [crop, region, type, year]);
  useEffect(() => { if (filtered.length && !filtered.some((item) => item.id === selectedId)) setSelectedId(filtered[0].id); }, [filtered, selectedId]);
  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0];
  const totals = filtered.reduce((sum, item) => ({ cost: sum.cost + item.cost, revenue: sum.revenue + item.revenue, profit: sum.profit + item.profit, area: sum.area + item.area }), { cost: 0, revenue: 0, profit: 0, area: 0 });
  const reset = () => { setYear('2026'); setRegion('全部区域'); setType('全部类型'); setCrop('全部作物'); };
  const chartRecords = view === 'trend' && selected ? operationRecords.filter((item) => item.crop === selected.crop).map(calculateOperationMetrics).sort((a, b) => a.year.localeCompare(b.year)) : filtered;
  const analysisOption = useMemo<EChartsOption>(() => ({
    animationDuration: 300, color: ['#7f9b8f', '#c6b36f', '#7ba08b'], grid: { left: 56, right: 22, top: 38, bottom: 42 }, tooltip: { trigger: 'axis', valueFormatter: (value) => `${value ?? '--'} ${view === 'unit' ? '万元/ha' : '万元'}` }, legend: { top: 8, right: 14, itemWidth: 10, itemHeight: 8, textStyle: { color: chartText, fontSize: 10 }, data: ['投入成本', '产值', '利润'] },
    xAxis: { type: 'category', data: chartRecords.map((item) => view === 'trend' ? item.year : item.crop), axisLabel: { color: chartText, fontSize: 10 }, axisLine: { lineStyle: { color: chartLine } }, axisTick: { show: false } },
    yAxis: { type: 'value', name: view === 'unit' ? '万元/ha' : '万元', nameTextStyle: { color: chartText }, axisLabel: { color: chartText, fontSize: 9 }, splitLine: { lineStyle: { color: chartLine } } },
    series: [
      { name: '投入成本', type: 'bar', barMaxWidth: 23, data: chartRecords.map((item) => view === 'unit' ? Number((item.cost / item.area).toFixed(2)) : item.cost) },
      { name: '产值', type: 'bar', barMaxWidth: 23, data: chartRecords.map((item) => view === 'unit' ? Number((item.revenue / item.area).toFixed(2)) : item.revenue) },
      { name: '利润', type: 'line', symbolSize: 7, data: chartRecords.map((item) => view === 'unit' ? Number((item.profit / item.area).toFixed(2)) : item.profit), lineStyle: { width: 2 } }
    ]
  }), [chartRecords, view]);
  const onChartClick = (params: unknown) => { const name = getChartName(params); const match = view === 'trend' ? filtered.find((item) => item.year === name && item.crop === selected?.crop) : filtered.find((item) => item.crop === name); if (match) setSelectedId(match.id); };

  return <section className="industry-mode industry-analysis" aria-label="经营分析工作区"><div className="industry-filterbar"><span><SlidersHorizontal size={14} />经营筛选</span><label>年度<select aria-label="经营年度筛选" value={year} onChange={(e) => setYear(e.target.value)}><option>全部年度</option><option>2026</option><option>2025</option><option>2024</option></select></label><label>区域<select aria-label="经营区域筛选" value={region} onChange={(e) => setRegion(e.target.value)}><option>全部区域</option>{unique(operationRecords.map((item) => item.region)).map((item) => <option key={item}>{item}</option>)}</select></label><label>产业类型<select aria-label="经营产业类型筛选" value={type} onChange={(e) => setType(e.target.value)}><option>全部类型</option><option>经济林</option><option>林下种植</option></select></label><label>作物<select aria-label="经营作物筛选" value={crop} onChange={(e) => setCrop(e.target.value)}><option>全部作物</option>{unique(operationRecords.map((item) => item.crop)).map((item) => <option key={item}>{item}</option>)}</select></label><div className="analysis-view-switch" role="group" aria-label="经营分析视图">{([['total', '总量'], ['unit', '单位面积'], ['trend', '趋势']] as const).map(([key, label]) => <button aria-pressed={view === key} key={key} onClick={() => setView(key)} type="button">{label}</button>)}</div></div><div className="analysis-summary"><span><small>投入成本</small><strong>{formatNumber(totals.cost, 0)} 万元</strong></span><span><small>产值</small><strong>{formatNumber(totals.revenue, 0)} 万元</strong></span><span className={totals.profit < 0 ? 'is-loss' : ''}><small>利润</small><strong>{formatNumber(totals.profit, 0)} 万元</strong></span><span><small>投入产出比</small><strong>{totals.cost > 0 ? (totals.revenue / totals.cost).toFixed(2) : '--'}</strong></span><span><small>利润率</small><strong>{totals.revenue > 0 ? `${(totals.profit / totals.revenue * 100).toFixed(1)}%` : '--'}</strong></span></div><div className="analysis-grid"><aside className="analysis-ranking"><SectionTitle icon={<BarChart3 size={14} />} title="作物效益排行" note={`${filtered.length} 条记录`} /><div className="industry-scroll">{[...filtered].sort((a, b) => b.profit - a.profit).map((item, index) => <button className={`${item.id === selectedId ? 'is-selected' : ''} ${item.profit < 0 ? 'is-loss' : ''}`} key={item.id} onClick={() => setSelectedId(item.id)} type="button"><b>{index + 1}</b><span><strong>{item.crop}</strong><small>{item.region} · {item.area} ha</small></span><em>{item.profit >= 0 ? '+' : ''}{formatNumber(item.profit, 0)} 万</em></button>)}{!filtered.length ? <EmptyState message="当前筛选无经营记录" onReset={reset} /> : null}</div></aside><div className="analysis-chart-panel"><SectionTitle icon={<CircleDollarSign size={14} />} title={view === 'total' ? '成本与产值总量对比' : view === 'unit' ? '单位面积成本与产值对比' : `${selected?.crop ?? '作物'}年度趋势`} note="点击图形联动明细" />{filtered.length ? <EChart className="analysis-chart" onClick={onChartClick} option={analysisOption} /> : <EmptyState message="无数据可绘制" onReset={reset} />}</div><aside className="analysis-detail"><SectionTitle icon={<Eye size={14} />} title="经营明细" note={selected?.id ?? '暂无'} />{selected ? <AnalysisDetail record={selected} /> : <EmptyState message="请选择经营记录" />}</aside></div></section>;
}

function AnalysisDetail({ record }: { record: OperationMetrics }) {
  const parts = Object.entries(record.costParts) as [keyof OperationMetrics['costParts'], number][];
  const labels: Record<keyof OperationMetrics['costParts'], string> = { labor: '人工', seed: '种苗', material: '物料', equipment: '设备', other: '其他' };
  return <><header><div><strong>{record.crop}</strong><span>{record.year} · {record.region} · {record.type}</span></div><b className={record.profit < 0 ? 'is-loss' : ''}>{record.profit < 0 ? '亏损' : '盈利'}</b></header><dl><div><dt>面积</dt><dd>{record.area} ha</dd></div><div><dt>产量</dt><dd>{record.yield} t</dd></div><div><dt>投入成本</dt><dd>{record.cost} 万元</dd></div><div><dt>产值</dt><dd>{record.revenue} 万元</dd></div><div><dt>利润</dt><dd>{record.profit} 万元</dd></div><div><dt>投入产出比</dt><dd data-testid="input-output-ratio">{record.inputOutputRatio === null ? '--' : record.inputOutputRatio.toFixed(2)}</dd></div><div><dt>利润率</dt><dd>{record.profitMargin === null ? '--' : `${record.profitMargin.toFixed(1)}%`}</dd></div><div><dt>单位面积利润</dt><dd>{record.area > 0 ? `${(record.profit / record.area).toFixed(2)} 万元/ha` : '--'}</dd></div></dl><div className="cost-parts"><strong>成本构成</strong>{parts.map(([key, value]) => <div key={key}><span>{labels[key]}<small>{value} 万元</small></span><i><b style={{ width: `${record.cost > 0 ? value / record.cost * 100 : 0}%` }} /></i></div>)}{record.cost === 0 ? <p>零成本演示样本：投入产出比不计算，避免产生 Infinity。</p> : null}{record.revenue === 0 ? <p>零产值演示样本：利润率不计算，避免误导性百分比。</p> : null}</div></>;
}

function SectionTitle({ icon, title, note }: { icon: React.ReactNode; title: string; note?: string }) {
  return <div className="industry-section-title"><span>{icon}{title}</span>{note ? <small>{note}</small> : null}</div>;
}

function EmptyState({ message, onReset }: { message: string; onReset?: () => void }) {
  return <div className="industry-empty"><Database size={22} /><span>{message}</span>{onReset ? <button onClick={onReset} type="button"><RefreshCw size={12} />重置筛选</button> : null}</div>;
}
