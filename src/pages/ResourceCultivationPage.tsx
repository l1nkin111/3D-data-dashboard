import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  GitCompareArrows,
  Leaf,
  Map,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Sprout,
  ThermometerSun,
  Video,
  Wifi,
  WifiOff,
  X
} from 'lucide-react';
import type { EChartsOption } from 'echarts';
import { BottomNavigation } from '../components/BottomNavigation';
import { EChart } from '../components/EChart';
import {
  buildRecommendations,
  forestPlots,
  greenhouses,
  initialProjects,
  nurseryAlerts,
  type CultivationGoal,
  type ForestPlot,
  type ForestryProject,
  type NurseryMetric,
  type ProjectStatus,
  type ProjectType,
  type Recommendation
} from '../data/resourceCultivationData';

type Mode = 'decision' | 'projects' | 'nursery';
type ProjectDetailTab = 'records' | 'funds' | 'acceptance';
type ProjectDraft = Omit<ForestryProject, 'id' | 'records' | 'funds' | 'acceptance'>;

const goals: CultivationGoal[] = ['提质增效', '森林抚育', '更新改造', '生态修复'];
const projectTypes: ProjectType[] = ['采伐', '人工造林', '抚育', '修复'];
const projectStatuses: ProjectStatus[] = ['计划中', '实施中', '待验收', '已完成'];
const phases = ['计划', '实施', '验收', '完成'];
const chartText = '#a8c4ba';
const chartGrid = 'rgba(151, 220, 190, 0.12)';

function formatTime() {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
  }).format(new Date());
}

function projectPhase(status: ProjectStatus) {
  return projectStatuses.indexOf(status);
}

function isMetricAbnormal(metric: NurseryMetric) {
  return metric.value < metric.min || metric.value > metric.max;
}

function emptyDraft(): ProjectDraft {
  return {
    name: '', type: '抚育', region: '', owner: '', status: '计划中', startDate: '', endDate: '',
    plannedArea: 0, completedArea: 0, budget: 0, progress: 0, node: '项目立项', contractor: '待确定'
  };
}

export function ResourceCultivationPage() {
  const [mode, setMode] = useState<Mode>('decision');
  const [timeTick, setTimeTick] = useState(formatTime);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeTick(formatTime()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const modeMeta = mode === 'decision'
    ? { status: '6 个小班已载入', icon: <Map size={15} /> }
    : mode === 'projects'
      ? { status: '5 个项目在库', icon: <ClipboardList size={15} /> }
      : { status: '2 / 3 设备在线', icon: <ThermometerSun size={15} /> };

  return (
    <div className="screen cultivation-screen">
      <header className="topbar cultivation-topbar">
        <div className="brand">
          <div className="brand__mark"><Sprout size={23} /></div>
          <div>
            <h1>资源培育 - 科学营林</h1>
            <p>经营决策 · 项目协同 · 育苗感知</p>
          </div>
        </div>
        <div className="cultivation-mode-tabs" role="tablist" aria-label="资源培育业务模式">
          <button aria-selected={mode === 'decision'} onClick={() => setMode('decision')} role="tab" type="button"><Map size={16} />经营决策</button>
          <button aria-selected={mode === 'projects'} onClick={() => setMode('projects')} role="tab" type="button"><ClipboardList size={16} />项目管理</button>
          <button aria-selected={mode === 'nursery'} onClick={() => setMode('nursery')} role="tab" type="button"><Sprout size={16} />育苗监测</button>
        </div>
        <div className="cultivation-topbar__status">
          <span>{modeMeta.icon}{modeMeta.status}</span>
          <strong>{timeTick}</strong>
        </div>
      </header>

      <main className="cultivation-workspace">
        {mode === 'decision' ? <DecisionWorkspace /> : null}
        {mode === 'projects' ? <ProjectWorkspace /> : null}
        {mode === 'nursery' ? <NurseryWorkspace /> : null}
      </main>

      <BottomNavigation current="resource-cultivation" />
    </div>
  );
}

function DecisionWorkspace() {
  const [region, setRegion] = useState('全部区域');
  const [species, setSpecies] = useState('全部树种');
  const [age, setAge] = useState('全部林龄');
  const [health, setHealth] = useState('全部状态');
  const [selectedId, setSelectedId] = useState(forestPlots[0].id);
  const [goal, setGoal] = useState<CultivationGoal>('森林抚育');
  const [generation, setGeneration] = useState(0);
  const [plans, setPlans] = useState<Recommendation[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [adoptedId, setAdoptedId] = useState('');
  const [feedback, setFeedback] = useState('请选择经营目标并生成推荐方案');

  const filteredPlots = useMemo(() => forestPlots.filter((plot) => {
    const ageMatch = age === '全部林龄' || (age === '幼龄林' ? plot.age < 15 : age === '中龄林' ? plot.age >= 15 && plot.age < 30 : plot.age >= 30);
    return (region === '全部区域' || plot.region === region)
      && (species === '全部树种' || plot.species === species)
      && ageMatch
      && (health === '全部状态' || plot.health === health);
  }), [age, health, region, species]);

  useEffect(() => {
    if (filteredPlots.length && !filteredPlots.some((plot) => plot.id === selectedId)) setSelectedId(filteredPlots[0].id);
  }, [filteredPlots, selectedId]);

  const selectedPlot = forestPlots.find((plot) => plot.id === selectedId) ?? forestPlots[0];

  const choosePlot = (plot: ForestPlot) => {
    setSelectedId(plot.id);
    setPlans([]);
    setCompareIds([]);
    setShowCompare(false);
    setAdoptedId('');
    setFeedback(`已切换至 ${plot.id}，请生成适配方案`);
  };

  const generatePlans = () => {
    const next = buildRecommendations(selectedPlot, goal, generation);
    setPlans(next);
    setGeneration((value) => value + 1);
    setCompareIds(next.slice(0, 2).map((plan) => plan.id));
    setShowCompare(false);
    setAdoptedId('');
    setFeedback(`已为 ${selectedPlot.id} 生成 ${next.length} 个本地模拟方案`);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((current) => current.includes(id) ? current.filter((item) => item !== id) : current.length < 3 ? [...current, id] : current);
  };

  return (
    <section className="cultivation-mode cultivation-decision" aria-label="经营决策工作区">
      <div className="cultivation-filterbar">
        <span><SlidersHorizontal size={15} />资源筛选</span>
        <label>区域<select aria-label="按区域筛选小班" value={region} onChange={(event) => setRegion(event.target.value)}><option>全部区域</option>{[...new Set(forestPlots.map((plot) => plot.region))].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>树种<select aria-label="按树种筛选小班" value={species} onChange={(event) => setSpecies(event.target.value)}><option>全部树种</option>{[...new Set(forestPlots.map((plot) => plot.species))].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>林龄<select aria-label="按林龄筛选小班" value={age} onChange={(event) => setAge(event.target.value)}><option>全部林龄</option><option>幼龄林</option><option>中龄林</option><option>成熟林</option></select></label>
        <label>健康状态<select aria-label="按健康状态筛选小班" value={health} onChange={(event) => setHealth(event.target.value)}><option>全部状态</option><option>健康</option><option>亚健康</option><option>需修复</option></select></label>
        <em>{filteredPlots.length} / {forestPlots.length} 个小班</em>
      </div>

      <div className="cultivation-decision-grid">
        <aside className="cultivation-plot-list" aria-label="小班列表">
          <div className="cultivation-section-title"><span><Leaf size={16} />经营对象</span><small>点击联动一张图</small></div>
          <div className="cultivation-scroll-list">
            {filteredPlots.map((plot) => (
              <button className={plot.id === selectedId ? 'is-selected' : ''} key={plot.id} onClick={() => choosePlot(plot)} type="button">
                <span><strong>{plot.id}</strong><small>{plot.forestClass}</small></span>
                <span><b>{plot.species}</b><small>{plot.area} 公顷</small></span>
                <i className={`health-dot health-dot--${plot.health === '健康' ? 'normal' : plot.health === '亚健康' ? 'watch' : 'alert'}`} title={plot.health} />
              </button>
            ))}
            {!filteredPlots.length ? <div className="cultivation-empty">当前筛选条件下无小班</div> : null}
          </div>
        </aside>

        <section className="cultivation-map-section">
          <div className="cultivation-section-title"><span><Map size={16} />林区资源“一张图”</span><small>属性数据更新：2026-07-12</small></div>
          <div className="cultivation-map" aria-label="林区小班分布图">
            <div className="cultivation-map__terrain" />
            {forestPlots.map((plot) => {
              const hidden = !filteredPlots.some((item) => item.id === plot.id);
              return <button aria-label={`选择小班 ${plot.id}`} className={`${plot.id === selectedId ? 'is-selected' : ''} ${hidden ? 'is-dimmed' : ''}`} key={plot.id} onClick={() => choosePlot(plot)} style={{ left: `${plot.x}%`, top: `${plot.y}%`, clipPath: `polygon(${plot.shape})` }} title={`${plot.id} ${plot.species} ${plot.area} 公顷`} type="button"><span>{plot.id}</span></button>;
            })}
            <div className="cultivation-map__legend"><span><i />健康</span><span><i />关注</span><span><i />修复</span></div>
          </div>
          <div className="plot-properties" aria-label={`${selectedPlot.id} 小班属性`}>
            <Property label="树种" value={selectedPlot.species} />
            <Property label="林龄" value={`${selectedPlot.age} 年`} />
            <Property label="面积" value={`${selectedPlot.area} ha`} />
            <Property label="郁闭度" value={selectedPlot.closure.toFixed(2)} />
            <Property label="蓄积量" value={`${selectedPlot.stock} m³`} />
            <Property label="坡度" value={`${selectedPlot.slope}°`} />
            <Property label="立地质量" value={selectedPlot.siteQuality} />
            <Property label="健康度" value={selectedPlot.health} warn={selectedPlot.health !== '健康'} />
            <div className="plot-history"><span>经营历史</span><strong>{selectedPlot.history[0]}</strong><small>{selectedPlot.history[1]}</small></div>
          </div>
        </section>

        <aside className="cultivation-plan-workspace">
          <div className="cultivation-section-title"><span><BarChart3 size={16} />经营方案</span><small>本地模拟数据 · 演示结果</small></div>
          <div className="cultivation-goals" role="group" aria-label="选择经营目标">
            {goals.map((item) => <button aria-pressed={goal === item} key={item} onClick={() => setGoal(item)} type="button">{item}</button>)}
          </div>
          <div className="cultivation-plan-actions">
            <button className="cultivation-primary-button" onClick={generatePlans} type="button">{plans.length ? <RefreshCw size={15} /> : <Sprout size={15} />}{plans.length ? '重新生成' : '生成推荐方案'}</button>
            <button disabled={compareIds.length < 2} onClick={() => setShowCompare(true)} type="button"><GitCompareArrows size={15} />对比 {compareIds.length}</button>
          </div>
          <p className="cultivation-feedback" role="status">{feedback}</p>
          <div className="cultivation-plan-list">
            {plans.map((plan) => (
              <article className={adoptedId === plan.id ? 'is-adopted' : ''} key={plan.id}>
                <div><label><input aria-label={`选择 ${plan.title} 参与对比`} checked={compareIds.includes(plan.id)} onChange={() => toggleCompare(plan.id)} type="checkbox" /><span /></label><strong>{plan.title}</strong><em>{plan.score}% 匹配</em></div>
                <p>{plan.measures.join(' · ')}</p>
                <dl><div><dt>适用依据</dt><dd>{plan.basis}</dd></div><div><dt>实施时间</dt><dd>{plan.season}</dd></div><div><dt>预计面积</dt><dd>{(selectedPlot.area * plan.areaRate).toFixed(1)} 公顷</dd></div><div><dt>投入 / 工期</dt><dd>{(selectedPlot.area * plan.investmentRate).toFixed(1)} 万元 / {plan.duration}</dd></div><div><dt>主要风险</dt><dd>{plan.risk}</dd></div><div><dt>预期效果</dt><dd>{plan.effect}</dd></div></dl>
                <button aria-label={`采用方案 ${plan.title}`} onClick={() => { setAdoptedId(plan.id); setFeedback(`已采用“${plan.title}”，进入项目立项准备`); }} type="button">{adoptedId === plan.id ? <Check size={14} /> : <Save size={14} />}{adoptedId === plan.id ? '已采用' : '采用方案'}</button>
              </article>
            ))}
            {!plans.length ? <div className="cultivation-plan-empty"><Sprout size={30} /><strong>尚未生成方案</strong><span>当前对象：{selectedPlot.id} · {selectedPlot.species} · {selectedPlot.health}</span></div> : null}
          </div>
        </aside>
      </div>
      {showCompare ? <CompareDialog plans={plans.filter((plan) => compareIds.includes(plan.id))} plot={selectedPlot} onClose={() => setShowCompare(false)} /> : null}
    </section>
  );
}

function Property({ label, value, warn = false }: { label: string; value: string; warn?: boolean }) {
  return <div className={warn ? 'is-warn' : ''}><span>{label}</span><strong>{value}</strong></div>;
}

function CompareDialog({ plans, plot, onClose }: { plans: Recommendation[]; plot: ForestPlot; onClose: () => void }) {
  return <div className="cultivation-dialog-backdrop" role="presentation"><section aria-label="方案对比" aria-modal="true" className="cultivation-dialog cultivation-compare-dialog" role="dialog"><header><div><GitCompareArrows size={18} /><strong>{plot.id} 方案对比</strong></div><button aria-label="关闭方案对比" onClick={onClose} type="button"><X size={18} /></button></header><div className="cultivation-compare-grid">{plans.map((plan) => <article key={plan.id}><h3>{plan.title}</h3><b>{plan.score}% 匹配</b><dl><div><dt>措施</dt><dd>{plan.measures.join('、')}</dd></div><div><dt>预计面积</dt><dd>{(plot.area * plan.areaRate).toFixed(1)} 公顷</dd></div><div><dt>预计投入</dt><dd>{(plot.area * plan.investmentRate).toFixed(1)} 万元</dd></div><div><dt>工期</dt><dd>{plan.duration}</dd></div><div><dt>风险</dt><dd>{plan.risk}</dd></div><div><dt>效果</dt><dd>{plan.effect}</dd></div></dl></article>)}</div></section></div>;
}

function ProjectWorkspace() {
  const [projects, setProjects] = useState(initialProjects);
  const [selectedId, setSelectedId] = useState(initialProjects[0].id);
  const [typeFilter, setTypeFilter] = useState('全部类型');
  const [regionFilter, setRegionFilter] = useState('全部区域');
  const [ownerFilter, setOwnerFilter] = useState('全部负责人');
  const [statusFilter, setStatusFilter] = useState('全部状态');
  const [dateFilter, setDateFilter] = useState('');
  const [detailTab, setDetailTab] = useState<ProjectDetailTab>('records');
  const [editor, setEditor] = useState<{ mode: 'add' | 'edit'; draft: ProjectDraft } | null>(null);
  const [progressEditor, setProgressEditor] = useState(false);
  const [feedback, setFeedback] = useState('项目数据已载入');

  const filtered = useMemo(() => projects.filter((project) => (typeFilter === '全部类型' || project.type === typeFilter)
    && (regionFilter === '全部区域' || project.region === regionFilter)
    && (ownerFilter === '全部负责人' || project.owner === ownerFilter)
    && (statusFilter === '全部状态' || project.status === statusFilter)
    && (!dateFilter || (project.startDate <= dateFilter && project.endDate >= dateFilter))), [dateFilter, ownerFilter, projects, regionFilter, statusFilter, typeFilter]);

  useEffect(() => { if (filtered.length && !filtered.some((project) => project.id === selectedId)) setSelectedId(filtered[0].id); }, [filtered, selectedId]);
  const selected = projects.find((project) => project.id === selectedId) ?? projects[0];

  const saveProject = (draft: ProjectDraft) => {
    if (editor?.mode === 'edit') {
      setProjects((current) => current.map((project) => project.id === selected.id ? { ...project, ...draft } : project));
      setFeedback(`已保存 ${selected.id} 的编辑内容`);
    } else {
      const id = `YL-2026-${String(projects.length + 30).padStart(3, '0')}`;
      const next: ForestryProject = { ...draft, id, records: ['项目由页面人工录入'], funds: ['尚无资金明细'], acceptance: ['尚无验收记录'] };
      setProjects((current) => [next, ...current]);
      setSelectedId(id);
      setFeedback(`项目 ${id} 已新增`);
    }
    setEditor(null);
  };

  const updateProgress = (progress: number, completedArea: number, node: string) => {
    const status: ProjectStatus = progress >= 100 ? '已完成' : progress >= 85 ? '待验收' : progress > 0 ? '实施中' : '计划中';
    setProjects((current) => current.map((project) => project.id === selected.id ? { ...project, progress, completedArea, node, status, records: [`${new Date().toISOString().slice(5, 10)} 更新进度至 ${progress}%`, ...project.records] } : project));
    setFeedback(`${selected.id} 进度已更新至 ${progress}%`);
    setProgressEditor(false);
  };

  return <section className="cultivation-mode cultivation-projects" aria-label="营林项目管理工作区">
    <div className="cultivation-filterbar">
      <span><SlidersHorizontal size={15} />项目筛选</span>
      <label>类型<select aria-label="按项目类型筛选" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option>全部类型</option>{projectTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>区域<select aria-label="按项目区域筛选" value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)}><option>全部区域</option>{[...new Set(projects.map((item) => item.region))].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>负责人<select aria-label="按负责人筛选" value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}><option>全部负责人</option>{[...new Set(projects.map((item) => item.owner))].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>状态<select aria-label="按项目状态筛选" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>全部状态</option>{projectStatuses.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>日期<input aria-label="按实施日期筛选" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></label>
      <button className="cultivation-primary-button" onClick={() => setEditor({ mode: 'add', draft: emptyDraft() })} type="button"><Plus size={15} />新增项目</button>
    </div>
    <p className="cultivation-feedback cultivation-feedback--project" role="status">{feedback}</p>
    <div className="cultivation-project-grid">
      <aside className="cultivation-project-list">
        <div className="cultivation-section-title"><span><ClipboardList size={16} />项目列表</span><small>{filtered.length} / {projects.length} 个项目</small></div>
        <div className="cultivation-scroll-list">
          {filtered.map((project) => <button className={project.id === selectedId ? 'is-selected' : ''} key={project.id} onClick={() => setSelectedId(project.id)} type="button"><div><span className={`project-type project-type--${project.type}`}>{project.type}</span><small>{project.id}</small><em>{project.status}</em></div><strong>{project.name}</strong><p><span>{project.region} · {project.owner}</span><b>{project.progress}%</b></p><i><span style={{ width: `${project.progress}%` }} /></i></button>)}
          {!filtered.length ? <div className="cultivation-empty">没有符合条件的项目</div> : null}
        </div>
      </aside>
      <section className="cultivation-project-detail">
        <header><div><small>{selected.id}</small><h2>{selected.name}</h2><p>{selected.region} · {selected.contractor}</p></div><div><button onClick={() => setEditor({ mode: 'edit', draft: { ...selected } })} type="button"><Pencil size={15} />编辑</button><button className="cultivation-primary-button" onClick={() => setProgressEditor(true)} type="button"><RefreshCw size={15} />更新进度</button></div></header>
        <div className="project-kpis"><Property label="计划面积" value={`${selected.plannedArea} 公顷`} /><Property label="完成面积" value={`${selected.completedArea} 公顷`} /><Property label="项目预算" value={`${selected.budget} 万元`} /><Property label="项目进度" value={`${selected.progress}%`} /><Property label="负责人" value={selected.owner} /><Property label="当前节点" value={selected.node} /></div>
        <div className="project-stage" aria-label="项目阶段">
          {phases.map((phase, index) => <div className={index <= projectPhase(selected.status) ? 'is-complete' : ''} key={phase}><i>{index < projectPhase(selected.status) ? <Check size={14} /> : index + 1}</i><span>{phase}</span><small>{index === projectPhase(selected.status) ? selected.status : index < projectPhase(selected.status) ? '已完成' : '未开始'}</small></div>)}
        </div>
        <div className="project-overview"><div><span><CalendarDays size={15} />实施周期</span><strong>{selected.startDate} 至 {selected.endDate}</strong></div><div><span><Clock3 size={15} />当前节点</span><strong>{selected.node}</strong></div><div><span><Leaf size={15} />作业单位</span><strong>{selected.contractor}</strong></div></div>
        <div className="project-detail-tabs" role="tablist" aria-label="项目低频详情">
          <button aria-selected={detailTab === 'records'} onClick={() => setDetailTab('records')} role="tab" type="button">施工记录</button><button aria-selected={detailTab === 'funds'} onClick={() => setDetailTab('funds')} role="tab" type="button">资金明细</button><button aria-selected={detailTab === 'acceptance'} onClick={() => setDetailTab('acceptance')} role="tab" type="button">验收记录</button>
        </div>
        <div className="project-detail-content">{selected[detailTab].map((item, index) => <p key={`${item}-${index}`}><CheckCircle2 size={15} /><span>{item}</span></p>)}</div>
      </section>
    </div>
    {editor ? <ProjectFormDialog editor={editor} onCancel={() => setEditor(null)} onSubmit={saveProject} /> : null}
    {progressEditor ? <ProgressDialog project={selected} onCancel={() => setProgressEditor(false)} onSubmit={updateProgress} /> : null}
  </section>;
}

function ProjectFormDialog({ editor, onCancel, onSubmit }: { editor: { mode: 'add' | 'edit'; draft: ProjectDraft }; onCancel: () => void; onSubmit: (draft: ProjectDraft) => void }) {
  const [draft, setDraft] = useState(editor.draft);
  const [error, setError] = useState('');
  const set = <K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!draft.name.trim() || !draft.region.trim() || !draft.owner.trim() || !draft.startDate || !draft.endDate || draft.plannedArea <= 0 || draft.budget <= 0) { setError('请完整填写所有必填项，面积和预算必须大于 0'); return; } if (draft.endDate < draft.startDate) { setError('结束日期不得早于开始日期'); return; } onSubmit(draft); };
  return <div className="cultivation-dialog-backdrop"><section aria-label={editor.mode === 'add' ? '新增营林项目' : '编辑营林项目'} aria-modal="true" className="cultivation-dialog cultivation-form-dialog" role="dialog"><header><div><ClipboardList size={18} /><strong>{editor.mode === 'add' ? '新增营林项目' : '编辑营林项目'}</strong></div><button aria-label="关闭项目表单" onClick={onCancel} type="button"><X size={18} /></button></header><form onSubmit={submit}><div className="cultivation-form-grid"><label>项目名称 *<input aria-required="true" value={draft.name} onChange={(e) => set('name', e.target.value)} /></label><label>项目类型 *<select value={draft.type} onChange={(e) => set('type', e.target.value as ProjectType)}>{projectTypes.map((item) => <option key={item}>{item}</option>)}</select></label><label>实施区域 *<input aria-required="true" value={draft.region} onChange={(e) => set('region', e.target.value)} /></label><label>负责人 *<input aria-required="true" value={draft.owner} onChange={(e) => set('owner', e.target.value)} /></label><label>开始日期 *<input aria-required="true" type="date" value={draft.startDate} onChange={(e) => set('startDate', e.target.value)} /></label><label>结束日期 *<input aria-required="true" type="date" value={draft.endDate} onChange={(e) => set('endDate', e.target.value)} /></label><label>计划面积（公顷） *<input aria-required="true" min="0.1" step="0.1" type="number" value={draft.plannedArea || ''} onChange={(e) => set('plannedArea', Number(e.target.value))} /></label><label>预算（万元） *<input aria-required="true" min="0.1" step="0.1" type="number" value={draft.budget || ''} onChange={(e) => set('budget', Number(e.target.value))} /></label><label>作业单位<input value={draft.contractor} onChange={(e) => set('contractor', e.target.value)} /></label><label>当前节点<input value={draft.node} onChange={(e) => set('node', e.target.value)} /></label></div>{error ? <p className="cultivation-form-error" role="alert">{error}</p> : null}<footer><button onClick={onCancel} type="button">取消</button><button className="cultivation-primary-button" type="submit"><Save size={15} />提交</button></footer></form></section></div>;
}

function ProgressDialog({ project, onCancel, onSubmit }: { project: ForestryProject; onCancel: () => void; onSubmit: (progress: number, area: number, node: string) => void }) {
  const [progress, setProgress] = useState(project.progress); const [area, setArea] = useState(project.completedArea); const [node, setNode] = useState(project.node);
  return <div className="cultivation-dialog-backdrop"><section aria-label="更新项目进度" aria-modal="true" className="cultivation-dialog cultivation-progress-dialog" role="dialog"><header><div><RefreshCw size={18} /><strong>更新项目进度</strong></div><button aria-label="关闭进度表单" onClick={onCancel} type="button"><X size={18} /></button></header><form onSubmit={(e) => { e.preventDefault(); onSubmit(progress, area, node); }}><label>进度：<strong>{progress}%</strong><input aria-label="项目进度" max="100" min="0" type="range" value={progress} onChange={(e) => setProgress(Number(e.target.value))} /></label><label>完成面积（公顷）<input max={project.plannedArea} min="0" step="0.1" type="number" value={area} onChange={(e) => setArea(Number(e.target.value))} /></label><label>当前节点<input required value={node} onChange={(e) => setNode(e.target.value)} /></label><footer><button onClick={onCancel} type="button">取消</button><button className="cultivation-primary-button" type="submit"><Save size={15} />保存进度</button></footer></form></section></div>;
}

function NurseryWorkspace() {
  const [greenhouseId, setGreenhouseId] = useState(greenhouses[0].id);
  const [metricId, setMetricId] = useState<NurseryMetric['id']>('temperature');
  const [focusedAlert, setFocusedAlert] = useState('');
  const selected = greenhouses.find((item) => item.id === greenhouseId) ?? greenhouses[0];
  const metric = selected.metrics.find((item) => item.id === metricId) ?? selected.metrics[0];
  const relatedAlerts = nurseryAlerts.filter((alert) => alert.greenhouseId === greenhouseId);
  const trendOption = useMemo<EChartsOption>(() => ({
    animation: false,
    color: [isMetricAbnormal(metric) ? '#e7a94d' : '#53c99a'],
    tooltip: { trigger: 'axis', valueFormatter: (value) => `${value} ${metric.unit}` },
    grid: { left: 42, right: 14, top: 22, bottom: 28 },
    xAxis: { type: 'category', boundaryGap: false, data: ['04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00'], axisLabel: { color: chartText, fontSize: 10 }, axisLine: { lineStyle: { color: chartGrid } }, axisTick: { show: false } },
    yAxis: { type: 'value', name: metric.unit, nameTextStyle: { color: chartText, fontSize: 10 }, axisLabel: { color: chartText, fontSize: 10 }, splitLine: { lineStyle: { color: chartGrid } }, scale: true },
    series: [{ type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, data: metric.trend, lineStyle: { width: 2 }, areaStyle: { opacity: 0.08 }, markLine: { silent: true, symbol: 'none', label: { color: chartText, fontSize: 9, formatter: '{b}' }, lineStyle: { color: 'rgba(231,169,77,.5)', type: 'dashed' }, data: [{ name: '下限', yAxis: metric.min }, { name: '上限', yAxis: metric.max }] } }]
  }), [metric]);

  const focusAlert = (alertId: string) => {
    const alert = nurseryAlerts.find((item) => item.id === alertId); if (!alert) return;
    setGreenhouseId(alert.greenhouseId); setMetricId(alert.metricId); setFocusedAlert(alertId);
  };

  return <section className="cultivation-mode cultivation-nursery" aria-label="育苗智能监测工作区">
    <aside className="nursery-zone-list"><div className="cultivation-section-title"><span><Sprout size={16} />温室 / 育苗区</span><small>点击切换联动</small></div>{greenhouses.map((item) => <button className={item.id === greenhouseId ? 'is-selected' : ''} key={item.id} onClick={() => { setGreenhouseId(item.id); setMetricId('temperature'); setFocusedAlert(''); }} type="button"><span>{item.online ? <Wifi size={15} /> : <WifiOff size={15} />}<strong>{item.name}</strong></span><small>{item.zone}</small><em>{item.device} · {item.online ? '在线' : '离线'}</em></button>)}</aside>
    <section className="nursery-visual-column">
      <div className="nursery-preview"><img alt={`${selected.name}本地演示监控预览`} src="/resource-cultivation/nursery-demo.jpg" /><div className="nursery-preview__shade" /><header><span><Video size={15} />{selected.camera}</span><strong>本地演示画面</strong></header><footer><span>{selected.name} · {selected.zone}</span><span>{focusedAlert ? nurseryAlerts.find((item) => item.id === focusedAlert)?.time : selected.sampleTime}</span></footer>{!selected.online ? <div className="nursery-preview__offline"><WifiOff size={26} /><strong>设备离线</strong><span>显示最后一次本地预览</span></div> : null}</div>
      <div className="nursery-trend"><div className="cultivation-section-title"><span><BarChart3 size={16} />{metric.label}最近趋势</span><small>阈值 {metric.min}-{metric.max} {metric.unit}</small></div><EChart option={trendOption} /><div className="nursery-trend__focus"><i style={{ left: focusedAlert ? '80%' : '94%' }} /><span>{focusedAlert ? `定位异常：${nurseryAlerts.find((item) => item.id === focusedAlert)?.time.slice(11)}` : '当前采样点'}</span></div></div>
    </section>
    <aside className="nursery-data-column">
      <section className="nursery-metrics"><div className="cultivation-section-title"><span><ThermometerSun size={16} />环境指标</span><small>{selected.online ? '设备在线' : '设备离线'}</small></div><div>{selected.metrics.map((item) => <button aria-pressed={metricId === item.id} className={isMetricAbnormal(item) ? 'is-alert' : ''} key={item.id} onClick={() => { setMetricId(item.id); setFocusedAlert(''); }} type="button"><span>{item.label}<small>{item.min}-{item.max} {item.unit}</small></span><strong>{item.value}<small>{item.unit}</small></strong>{isMetricAbnormal(item) ? <AlertTriangle size={15} /> : null}</button>)}</div></section>
      <section className="nursery-alerts"><div className="cultivation-section-title"><span><AlertTriangle size={16} />异常记录</span><small>{relatedAlerts.length} 条相关</small></div><div className="cultivation-scroll-list">{nurseryAlerts.map((alert) => <button className={alert.id === focusedAlert ? 'is-selected' : ''} key={alert.id} onClick={() => focusAlert(alert.id)} type="button"><div><strong>{alert.title}</strong><em>{alert.value}</em></div><small>{greenhouses.find((item) => item.id === alert.greenhouseId)?.name} · {alert.time}</small><p>{alert.note}</p></button>)}</div></section>
    </aside>
  </section>;
}
