import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { EChartsOption } from 'echarts';
import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileClock,
  FileText,
  Gauge,
  Hammer,
  Map,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Tractor,
  Wrench,
  X
} from 'lucide-react';
import { BottomNavigation } from '../components/BottomNavigation';
import { EChart } from '../components/EChart';
import {
  areaPoints,
  efficiencyRecords,
  initialAlerts,
  initialEquipment,
  initialLedger,
  initialServiceRecords,
  initialTasks,
  matchEquipment,
  statusEvents,
  type AlertStatus,
  type DeviationAlert,
  type DispatchCandidate,
  type EfficiencyRecord,
  type Equipment,
  type EquipmentStatus,
  type EquipmentType,
  type LedgerRecord,
  type ServiceKind,
  type ServiceRecord,
  type Task,
  type TaskDraft
} from '../data/equipmentControlData';

type Mode = 'dispatch' | 'archive' | 'efficiency';

const equipmentTypes: EquipmentType[] = ['采伐机', '集材机', '拖拉机', '无人机', '挖掘机'];
const statusMeta: Record<EquipmentStatus, { className: string; icon: ReactNode }> = {
  空闲: { className: 'idle', icon: <CheckCircle2 size={13} /> },
  作业: { className: 'working', icon: <Navigation size={13} /> },
  外借作业: { className: 'loaned', icon: <FileClock size={13} /> },
  故障: { className: 'fault', icon: <Wrench size={13} /> }
};

function formatTime() {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
  }).format(new Date());
}

function StatusTag({ status }: { status: EquipmentStatus }) {
  const meta = statusMeta[status];
  return <span className={`equipment-status equipment-status--${meta.className}`}>{meta.icon}{status}</span>;
}

export function EquipmentControlPage() {
  const [mode, setMode] = useState<Mode>('dispatch');
  const [equipment, setEquipment] = useState(initialEquipment);
  const [tasks, setTasks] = useState(initialTasks);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [ledger, setLedger] = useState(initialLedger);
  const [services, setServices] = useState(initialServiceRecords);
  const [selectedId, setSelectedId] = useState(initialEquipment[1].id);
  const [feedback, setFeedback] = useState('装备位置与状态已同步至本地演示时间点');
  const [timeTick, setTimeTick] = useState(formatTime);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeTick(formatTime()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const counts = useMemo(() => ({
    online: equipment.filter((item) => item.online).length,
    working: equipment.filter((item) => item.status === '作业').length,
    faults: equipment.filter((item) => item.status === '故障').length,
    deviations: alerts.filter((item) => item.status !== '已恢复').length
  }), [alerts, equipment]);

  return (
    <div className="screen equipment-screen">
      <header className="topbar equipment-topbar">
        <div className="brand equipment-brand">
          <div className="brand__mark"><Tractor size={23} /></div>
          <div><h1>林机装备管控</h1><p>一张图 · 智能调度 · 全生命周期</p></div>
        </div>
        <div className="equipment-mode-tabs" role="tablist" aria-label="林机装备业务模式">
          <button aria-selected={mode === 'dispatch'} onClick={() => setMode('dispatch')} role="tab" type="button"><Map size={16} />装备调度</button>
          <button aria-selected={mode === 'archive'} onClick={() => setMode('archive')} role="tab" type="button"><FileText size={16} />一机一档</button>
          <button aria-selected={mode === 'efficiency'} onClick={() => setMode('efficiency')} role="tab" type="button"><BarChart3 size={16} />效能分析</button>
        </div>
        <div className="equipment-head-metrics" aria-label="装备核心状态">
          <span><i className="is-online" />在线 <strong>{counts.online}</strong></span>
          <span><i className="is-working" />作业 <strong>{counts.working}</strong></span>
          <span><i className="is-fault" />故障 <strong>{counts.faults}</strong></span>
          <span><i className="is-alert" />偏离 <strong>{counts.deviations}</strong></span>
          <time>{timeTick}</time>
        </div>
      </header>

      <main className="equipment-workspace">
        {mode === 'dispatch' ? <DispatchWorkspace equipment={equipment} setEquipment={setEquipment} tasks={tasks} setTasks={setTasks} alerts={alerts} setAlerts={setAlerts} ledger={ledger} setLedger={setLedger} selectedId={selectedId} setSelectedId={setSelectedId} setFeedback={setFeedback} /> : null}
        {mode === 'archive' ? <ArchiveWorkspace equipment={equipment} setEquipment={setEquipment} selectedId={selectedId} setSelectedId={setSelectedId} services={services} setServices={setServices} ledger={ledger} setFeedback={setFeedback} /> : null}
        {mode === 'efficiency' ? <EfficiencyWorkspace equipment={equipment} selectedId={selectedId} setSelectedId={setSelectedId} /> : null}
        <div className="equipment-toast" role="status"><Check size={13} />{feedback}</div>
      </main>
      <BottomNavigation current="equipment-control" />
    </div>
  );
}

type DispatchProps = {
  equipment: Equipment[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  alerts: DeviationAlert[];
  setAlerts: React.Dispatch<React.SetStateAction<DeviationAlert[]>>;
  ledger: LedgerRecord[];
  setLedger: React.Dispatch<React.SetStateAction<LedgerRecord[]>>;
  selectedId: string;
  setSelectedId: (id: string) => void;
  setFeedback: (message: string) => void;
};

function DispatchWorkspace(props: DispatchProps) {
  const { equipment, selectedId, setSelectedId, alerts, tasks } = props;
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('全部类型');
  const [unitFilter, setUnitFilter] = useState('全部单位');
  const [statusFilter, setStatusFilter] = useState('全部状态');
  const [dialog, setDialog] = useState<'dispatch' | 'alerts' | 'ledger' | 'register' | null>(null);

  const filtered = useMemo(() => equipment.filter((item) => {
    const text = `${item.name}${item.code}${item.type}${item.unit}${item.status}`;
    return (!query || text.toLowerCase().includes(query.toLowerCase()))
      && (typeFilter === '全部类型' || item.type === typeFilter)
      && (unitFilter === '全部单位' || item.unit === unitFilter)
      && (statusFilter === '全部状态' || item.status === statusFilter);
  }), [equipment, query, statusFilter, typeFilter, unitFilter]);

  useEffect(() => {
    if (filtered.length && !filtered.some((item) => item.id === selectedId)) setSelectedId(filtered[0].id);
  }, [filtered, selectedId, setSelectedId]);

  const selected = equipment.find((item) => item.id === selectedId) ?? equipment[0];
  const currentTask = tasks.find((item) => item.id === selected.currentTaskId);
  const activeAlert = alerts.find((item) => item.equipmentId === selected.id && item.status !== '已恢复');

  const chooseEquipment = (id: string, source: '地图' | '列表') => {
    setSelectedId(id);
    const item = equipment.find((entry) => entry.id === id);
    if (item) props.setFeedback(`${source}已定位 ${item.code} · ${item.name}`);
  };

  return <section className="equipment-mode equipment-dispatch" aria-label="装备调度工作区">
    <div className="equipment-filterbar">
      <span><SlidersHorizontal size={14} />装备筛选</span>
      <label className="equipment-search"><Search size={13} /><input aria-label="按名称编号类型单位或状态搜索" onChange={(event) => setQuery(event.target.value)} placeholder="名称 / 编号 / 类型 / 单位" value={query} /></label>
      <label>类型<select aria-label="按装备类型筛选" onChange={(event) => setTypeFilter(event.target.value)} value={typeFilter}><option>全部类型</option>{equipmentTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>单位<select aria-label="按所属单位筛选" onChange={(event) => setUnitFilter(event.target.value)} value={unitFilter}><option>全部单位</option>{[...new Set(equipment.map((item) => item.unit))].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>状态<select aria-label="按装备状态筛选" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}><option>全部状态</option>{Object.keys(statusMeta).map((item) => <option key={item}>{item}</option>)}</select></label>
      <em>{filtered.length} / {equipment.length} 台</em>
      <button className="equipment-primary" onClick={() => setDialog('dispatch')} type="button"><Sparkles size={14} />创建任务并匹配</button>
    </div>
    <div className="equipment-dispatch-grid">
      <aside className="equipment-list-pane">
        <SectionTitle icon={<Tractor size={15} />} title="装备列表" aside="颜色 + 图标 + 文字状态" />
        <div className="equipment-scroll equipment-list" aria-label="筛选后的装备列表">
          {filtered.map((item) => <button aria-label={`选择装备 ${item.code} ${item.name}`} className={item.id === selectedId ? 'is-selected' : ''} key={item.id} onClick={() => chooseEquipment(item.id, '列表')} type="button">
            <div><strong>{item.name}</strong><small>{item.code} · {item.type}</small></div><StatusTag status={item.status} /><span>{item.positionName}<small>{item.online ? '在线' : '离线'} · {item.lastReport.slice(11)}</small></span>
          </button>)}
          {!filtered.length ? <EmptyState title="没有符合条件的装备" note="调整搜索词或筛选条件后重试" /> : null}
        </div>
      </aside>
      <section className="equipment-map-pane">
        <SectionTitle icon={<MapPin size={15} />} title="装备一张图" aside={`允许作业区 · 轨迹 · ${alerts.filter((item) => item.status !== '已恢复').length} 条偏离`} />
        <EquipmentMap equipment={filtered} selected={selected} alerts={alerts} tasks={tasks} onSelect={(id) => chooseEquipment(id, '地图')} />
        <div className="equipment-map-legend" aria-label="装备状态图例"><StatusTag status="空闲" /><StatusTag status="作业" /><StatusTag status="外借作业" /><StatusTag status="故障" /><span className="equipment-alert-key"><AlertTriangle size={12} />红色仅表示位置偏离</span></div>
      </section>
      <aside className="equipment-detail-pane">
        <SectionTitle icon={<Gauge size={15} />} title="装备详情" aside={selected.lastReport.slice(5)} />
        <div className="equipment-detail-head"><span className={`equipment-marker equipment-marker--${statusMeta[selected.status].className}`}><Tractor size={22} /></span><div><strong>{selected.name}</strong><small>{selected.code} · {selected.model}</small></div><StatusTag status={selected.status} /></div>
        {activeAlert ? <button className="equipment-deviation-callout" onClick={() => setDialog('alerts')} type="button"><AlertTriangle size={15} /><span><strong>位置偏离 {activeAlert.distance} 米</strong><small>{activeAlert.duration} · 点击定位与处置</small></span></button> : null}
        <dl className="equipment-detail-grid"><Info label="装备类型" value={selected.type} /><Info label="驾驶员" value={selected.driver} /><Info label="所属单位" value={selected.unit} /><Info label="健康状态" value={selected.health} tone={selected.health !== '良好'} /><Info wide label="当前位置" value={selected.positionName} /><Info wide label="当前任务" value={currentTask?.name ?? '暂无任务'} /></dl>
        <section className="equipment-task-strip"><span>作业态势</span><strong>{currentTask ? `${currentTask.area} · 计划 ${currentTask.estimatedHours} 小时` : '设备待命，可进入智能调度'}</strong><small>最后上报 {selected.lastReport}</small></section>
        <div className="equipment-detail-actions"><button onClick={() => setDialog('dispatch')} type="button"><Sparkles size={14} />智能调度</button><button onClick={() => setDialog('alerts')} type="button"><AlertTriangle size={14} />偏离告警</button><button onClick={() => setDialog('ledger')} type="button"><ClipboardList size={14} />作业台账</button></div>
      </aside>
    </div>
    {dialog === 'dispatch' ? <DispatchDialog {...props} onClose={() => setDialog(null)} /> : null}
    {dialog === 'alerts' ? <AlertsDialog alerts={alerts} equipment={equipment} onClose={() => setDialog(null)} onFocus={(id) => { setSelectedId(id); setDialog(null); }} onUpdate={(id, status, record) => { props.setAlerts((current) => current.map((item) => item.id === id ? { ...item, status, records: [...item.records, record] } : item)); props.setFeedback(record); }} /> : null}
    {dialog === 'ledger' ? <LedgerDialog equipment={equipment} ledger={props.ledger} onAdd={() => setDialog('register')} onClose={() => setDialog(null)} /> : null}
    {dialog === 'register' ? <LedgerFormDialog equipment={equipment} onClose={() => setDialog('ledger')} onSubmit={(record) => { props.setLedger((current) => [record, ...current]); props.setFeedback(`台账 ${record.id} 已人工登记并保存`); setDialog('ledger'); }} /> : null}
  </section>;
}

function SectionTitle({ icon, title, aside }: { icon: ReactNode; title: string; aside?: string }) {
  return <div className="equipment-section-title"><span>{icon}{title}</span>{aside ? <small>{aside}</small> : null}</div>;
}

function EmptyState({ title, note }: { title: string; note: string }) {
  return <div className="equipment-empty"><Search size={23} /><strong>{title}</strong><span>{note}</span></div>;
}

function Info({ label, value, wide, tone }: { label: string; value: string; wide?: boolean; tone?: boolean }) {
  return <div className={`${wide ? 'is-wide' : ''} ${tone ? 'is-tone' : ''}`}><dt>{label}</dt><dd>{value}</dd></div>;
}

function EquipmentMap({ equipment, selected, alerts, tasks, onSelect }: { equipment: Equipment[]; selected: Equipment; alerts: DeviationAlert[]; tasks: Task[]; onSelect: (id: string) => void }) {
  const activeAlertIds = new Set(alerts.filter((item) => item.status !== '已恢复').map((item) => item.equipmentId));
  const task = tasks.find((item) => item.id === selected.currentTaskId);
  const routePath = selected.route.map((point) => `${point.x},${point.y}`).join(' ');
  return <div className="equipment-map" aria-label="林区装备操作地图">
    <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
      <path className="map-region map-region--north" d="M4 7 L42 3 L49 30 L31 48 L7 39 Z" />
      <path className="map-region map-region--east" d="M48 7 L94 10 L91 55 L66 58 L49 31 Z" />
      <path className="map-region map-region--south" d="M8 43 L31 49 L65 59 L93 57 L88 94 L33 96 L5 77 Z" />
      <path className="map-road" d="M2 54 C23 48, 39 55, 56 43 S78 24, 98 31" />
      <path className="map-road" d="M27 1 C31 26, 46 50, 55 99" />
      <path className="map-water" d="M82 2 C71 18, 82 40, 68 55 S55 82, 63 100" />
      <polygon className="allowed-zone" points="57,28 78,27 82,47 64,51 55,41" />
      {routePath ? <polyline className="selected-route" points={routePath} /> : null}
      {task ? <circle className="task-target" cx={task.areaPoint.x} cy={task.areaPoint.y} r="6" /> : null}
    </svg>
    <span className="map-label map-label--north">北岭片区</span><span className="map-label map-label--east">东河片区</span><span className="map-label map-label--south">南坡片区</span>
    {equipment.map((item) => <button aria-label={`地图定位 ${item.code} ${item.status}${activeAlertIds.has(item.id) ? ' 位置偏离' : ''}`} className={`equipment-map-marker equipment-map-marker--${statusMeta[item.status].className} ${item.id === selected.id ? 'is-selected' : ''} ${activeAlertIds.has(item.id) ? 'is-alert' : ''}`} key={item.id} onClick={() => onSelect(item.id)} style={{ left: `${item.position.x}%`, top: `${item.position.y}%` }} type="button"><Tractor size={15} /><span>{item.code}</span>{activeAlertIds.has(item.id) ? <AlertTriangle size={11} /> : null}</button>)}
    <div className="map-scale"><span />2 km</div>
  </div>;
}

function Modal({ title, icon, children, onClose, className = '' }: { title: string; icon: ReactNode; children: ReactNode; onClose: () => void; className?: string }) {
  return <div className="equipment-modal-backdrop"><section aria-modal="true" className={`equipment-modal ${className}`} role="dialog" aria-label={title}><header><div>{icon}<strong>{title}</strong></div><button aria-label={`关闭${title}`} onClick={onClose} type="button"><X size={17} /></button></header>{children}</section></div>;
}

function defaultTask(): TaskDraft {
  return { name: '', workType: '抚育采伐', area: '北岭 A-03 作业区', planTime: '2026-07-14T08:00', estimatedHours: 8, requiredType: '采伐机' };
}

function DispatchDialog(props: DispatchProps & { onClose: () => void }) {
  const [draft, setDraft] = useState<TaskDraft>(defaultTask);
  const [candidates, setCandidates] = useState<DispatchCandidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [error, setError] = useState('');
  const eligible = candidates.filter((item) => item.eligible);
  const excluded = candidates.filter((item) => !item.eligible);

  const generate = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.planTime || draft.estimatedHours <= 0) { setError('请完整填写任务名称、计划时间和预计工时'); return; }
    const next = matchEquipment(draft, props.equipment);
    setCandidates(next);
    setSelectedCandidate(next.find((item) => item.eligible)?.equipment.id ?? '');
    setError(next.some((item) => item.eligible) ? '' : '当前没有符合全部调度条件的装备');
  };

  const confirm = () => {
    const candidate = eligible.find((item) => item.equipment.id === selectedCandidate);
    if (!candidate) { setError('请先选择一台可调度装备'); return; }
    const id = `TK-260714-${String(props.tasks.length + 1).padStart(2, '0')}`;
    const task: Task = { ...draft, id, areaPoint: areaPoints[draft.area], status: '执行中', equipmentId: candidate.equipment.id, planTime: draft.planTime.replace('T', ' ') };
    props.setTasks((current) => [task, ...current]);
    props.setEquipment((current) => current.map((item) => item.id === candidate.equipment.id ? { ...item, status: '作业', currentTaskId: id, positionName: draft.area } : item));
    props.setLedger((current) => [{ id: `LG-${id.slice(3)}`, equipmentId: candidate.equipment.id, task: draft.name, driver: candidate.equipment.driver, startTime: task.planTime, endTime: '', area: draft.area, workload: '进行中', fuel: 0, exception: '无', note: '由智能调度自动生成', source: '自动生成', status: '进行中' }, ...current]);
    props.setSelectedId(candidate.equipment.id);
    props.setFeedback(`${draft.name} 已调度至 ${candidate.equipment.code}，装备转为作业状态并生成台账`);
    props.onClose();
  };

  return <Modal className="equipment-dispatch-modal" icon={<Sparkles size={17} />} onClose={props.onClose} title="任务创建与设备智能匹配">
    <div className="dispatch-rule-note"><Sparkles size={14} /><span>基于本地规则与固定演示数据匹配，不连接生产 AI 服务。仅推荐类型适配、空闲、在线且健康可用的装备。</span></div>
    <form className="dispatch-form" onSubmit={generate}>
      <label>任务名称 *<input aria-label="任务名称" onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="例如：北岭抚育采伐" value={draft.name} /></label>
      <label>作业类型 *<select aria-label="作业类型" onChange={(event) => setDraft({ ...draft, workType: event.target.value })} value={draft.workType}><option>抚育采伐</option><option>更新采伐</option><option>木材集运</option><option>物资运输</option><option>巡查测绘</option><option>林道维护</option></select></label>
      <label>作业区域 *<select aria-label="作业区域" onChange={(event) => setDraft({ ...draft, area: event.target.value })} value={draft.area}>{Object.keys(areaPoints).map((area) => <option key={area}>{area}</option>)}</select></label>
      <label>计划时间 *<input aria-label="计划时间" onChange={(event) => setDraft({ ...draft, planTime: event.target.value })} type="datetime-local" value={draft.planTime} /></label>
      <label>预计工时 *<input aria-label="预计工时" min="1" onChange={(event) => setDraft({ ...draft, estimatedHours: Number(event.target.value) })} type="number" value={draft.estimatedHours} /></label>
      <label>所需装备类型 *<select aria-label="所需装备类型" onChange={(event) => setDraft({ ...draft, requiredType: event.target.value as EquipmentType })} value={draft.requiredType}>{equipmentTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
      <button className="equipment-primary" type="submit"><Sparkles size={14} />生成匹配结果</button>
    </form>
    {error ? <p className="equipment-form-error" role="alert"><AlertTriangle size={13} />{error}</p> : null}
    <div className="dispatch-results">
      <section><SectionTitle icon={<CheckCircle2 size={15} />} title="可调度推荐" aside={`${eligible.length} 台 · 按综合得分排序`} /><div className="dispatch-candidate-list">{eligible.map((item, index) => <label className={`dispatch-candidate ${selectedCandidate === item.equipment.id ? 'is-selected' : ''}`} key={item.equipment.id}><input checked={selectedCandidate === item.equipment.id} name="candidate" onChange={() => setSelectedCandidate(item.equipment.id)} type="radio" /><b>{index === 0 ? '首选' : `备选 ${index}`}</b><span><strong>{item.equipment.name}</strong><small>{item.equipment.code} · {item.reason}</small></span><em>{item.distance} km<strong>{item.eta} 分钟</strong></em><i>{item.score} 分</i></label>)}{candidates.length > 0 && !eligible.length ? <EmptyState title="暂无可调度装备" note="请调整装备类型或等待设备恢复空闲在线" /> : null}{!candidates.length ? <EmptyState title="等待生成匹配结果" note="填写任务后按固定规则计算推荐排序" /> : null}</div></section>
      <section><SectionTitle icon={<AlertTriangle size={15} />} title="不可选装备" aside={`${excluded.length} 台`} /><div className="dispatch-excluded-list">{excluded.map((item) => <div key={item.equipment.id}><span><strong>{item.equipment.name}</strong><small>{item.equipment.code} · {item.equipment.type}</small></span><em>{item.reason}</em></div>)}</div></section>
    </div>
    <footer><button onClick={props.onClose} type="button">取消</button><button className="equipment-primary" disabled={!selectedCandidate} onClick={confirm} type="button"><Check size={14} />确认调度</button></footer>
  </Modal>;
}

function AlertsDialog({ alerts, equipment, onClose, onFocus, onUpdate }: { alerts: DeviationAlert[]; equipment: Equipment[]; onClose: () => void; onFocus: (id: string) => void; onUpdate: (id: string, status: AlertStatus, record: string) => void }) {
  const [selectedId, setSelectedId] = useState(alerts[0]?.id ?? '');
  const selected = alerts.find((item) => item.id === selectedId);
  const item = equipment.find((entry) => entry.id === selected?.equipmentId);
  const update = (status: AlertStatus, text: string) => selected && onUpdate(selected.id, status, `${formatTime()} ${text}`);
  return <Modal className="equipment-alert-modal" icon={<AlertTriangle size={17} />} onClose={onClose} title="位置偏离告警处置">
    <div className="alert-dialog-grid"><aside className="alert-dialog-list">{alerts.map((alert) => <button className={alert.id === selectedId ? 'is-selected' : ''} key={alert.id} onClick={() => setSelectedId(alert.id)} type="button"><span><AlertTriangle size={14} /><strong>{equipment.find((entry) => entry.id === alert.equipmentId)?.name}</strong></span><small>{alert.occurredAt} · 偏离 {alert.distance} 米</small><em>{alert.status}</em></button>)}</aside>{selected && item ? <section className="alert-dialog-detail"><header><div><strong>{selected.id}</strong><span>{item.code} · {item.driver}</span></div><b>{selected.status}</b></header><dl><Info label="偏离距离" value={`${selected.distance} 米`} tone /><Info label="持续时间" value={selected.duration} /><Info wide label="任务区域" value={selected.taskArea} /><Info wide label="最后位置" value={selected.lastPosition} /></dl><div className="alert-handling-records"><strong>处置时间线</strong>{selected.records.map((record) => <p key={record}>{record}</p>)}</div><div className="alert-actions"><button onClick={() => onFocus(item.id)} type="button"><MapPin size={14} />定位地图</button><button onClick={() => update('已确认', '管理人员已确认告警')} type="button"><Check size={14} />确认告警</button><button onClick={() => update('已联系', `已联系驾驶员 ${item.driver}`)} type="button"><Phone size={14} />联系驾驶员</button><button className="equipment-primary" onClick={() => update('已恢复', '现场确认装备已返回允许作业区')} type="button"><Navigation size={14} />标记已返回</button></div></section> : <EmptyState title="暂无偏离告警" note="系统将在装备越出允许范围时生成告警" />}</div>
  </Modal>;
}

function LedgerDialog({ ledger, equipment, onClose, onAdd }: { ledger: LedgerRecord[]; equipment: Equipment[]; onClose: () => void; onAdd: () => void }) {
  const [filter, setFilter] = useState('全部装备');
  const visible = ledger.filter((item) => filter === '全部装备' || item.equipmentId === filter);
  return <Modal className="equipment-ledger-modal" icon={<ClipboardList size={17} />} onClose={onClose} title="装备作业台账">
    <div className="ledger-toolbar"><label>装备<select aria-label="按装备筛选台账" onChange={(event) => setFilter(event.target.value)} value={filter}><option value="全部装备">全部装备</option>{equipment.map((item) => <option key={item.id} value={item.id}>{item.code}</option>)}</select></label><span>{visible.length} 条记录</span><button className="equipment-primary" onClick={onAdd} type="button"><Plus size={14} />人工登记</button></div>
    <div className="ledger-table-wrap"><table><thead><tr><th>装备 / 任务</th><th>驾驶员</th><th>起止时间</th><th>区域 / 作业量</th><th>油耗</th><th>异常</th><th>来源</th><th>状态</th></tr></thead><tbody>{visible.map((record) => <tr key={record.id}><td><strong>{equipment.find((item) => item.id === record.equipmentId)?.code}</strong><small>{record.task}</small></td><td>{record.driver}</td><td>{record.startTime}<small>{record.endTime || '进行中'}</small></td><td>{record.area}<small>{record.workload}</small></td><td>{record.fuel} L</td><td>{record.exception}</td><td>{record.source}</td><td><b>{record.status}</b></td></tr>)}</tbody></table>{!visible.length ? <EmptyState title="当前筛选无台账" note="切换装备或人工登记新记录" /> : null}</div>
  </Modal>;
}

function LedgerFormDialog({ equipment, onClose, onSubmit }: { equipment: Equipment[]; onClose: () => void; onSubmit: (record: LedgerRecord) => void }) {
  const [error, setError] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const required = ['equipmentId', 'task', 'driver', 'startTime', 'endTime', 'area', 'workload'];
    if (required.some((key) => !String(data.get(key) ?? '').trim())) { setError('请完整填写所有必填字段'); return; }
    onSubmit({ id: `LG-M-${Date.now()}`, equipmentId: String(data.get('equipmentId')), task: String(data.get('task')), driver: String(data.get('driver')), startTime: String(data.get('startTime')).replace('T', ' '), endTime: String(data.get('endTime')).replace('T', ' '), area: String(data.get('area')), workload: String(data.get('workload')), fuel: Number(data.get('fuel')), exception: String(data.get('exception') || '无'), note: String(data.get('note') || ''), source: '人工登记', status: '已完成' });
  };
  return <Modal className="equipment-form-modal" icon={<Plus size={17} />} onClose={onClose} title="人工登记作业台账"><form onSubmit={submit}><div className="equipment-form-grid"><label>装备 *<select aria-label="台账装备" name="equipmentId"><option value="">请选择</option>{equipment.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</select></label><label>任务 *<input aria-label="台账任务" name="task" /></label><label>驾驶员 *<input aria-label="台账驾驶员" name="driver" /></label><label>开始时间 *<input aria-label="台账开始时间" name="startTime" type="datetime-local" /></label><label>结束时间 *<input aria-label="台账结束时间" name="endTime" type="datetime-local" /></label><label>作业区域 *<input aria-label="台账作业区域" name="area" /></label><label>作业量 *<input aria-label="台账作业量" name="workload" placeholder="例如 86 立方米" /></label><label>油耗（L）<input aria-label="台账油耗" min="0" name="fuel" type="number" defaultValue="0" /></label><label>异常情况<input aria-label="台账异常情况" name="exception" defaultValue="无" /></label><label className="is-wide">备注<textarea aria-label="台账备注" name="note" /></label></div>{error ? <p className="equipment-form-error" role="alert"><AlertTriangle size={13} />{error}</p> : null}<footer><button onClick={onClose} type="button">取消</button><button className="equipment-primary" type="submit"><Check size={14} />提交登记</button></footer></form></Modal>;
}

type ArchiveProps = {
  equipment: Equipment[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
  selectedId: string;
  setSelectedId: (id: string) => void;
  services: ServiceRecord[];
  setServices: React.Dispatch<React.SetStateAction<ServiceRecord[]>>;
  ledger: LedgerRecord[];
  setFeedback: (message: string) => void;
};

function ArchiveWorkspace(props: ArchiveProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'work' | 'status' | 'service'>('service');
  const [showService, setShowService] = useState(false);
  const visible = props.equipment.filter((item) => `${item.code}${item.name}${item.type}`.includes(query));
  const selected = props.equipment.find((item) => item.id === props.selectedId) ?? props.equipment[0];
  const workRecords = props.ledger.filter((item) => item.equipmentId === selected.id);
  const serviceRecords = props.services.filter((item) => item.equipmentId === selected.id);
  const events = statusEvents.filter((item) => item.equipmentId === selected.id);
  return <section className="equipment-mode equipment-archive" aria-label="一机一档工作区">
    <aside className="archive-selector"><SectionTitle icon={<Tractor size={15} />} title="装备档案" aside={`${props.equipment.length} 台`} /><label className="archive-search"><Search size={13} /><input aria-label="搜索装备档案" onChange={(event) => setQuery(event.target.value)} placeholder="编号 / 名称 / 类型" value={query} /></label><div className="equipment-scroll">{visible.map((item) => <button className={item.id === selected.id ? 'is-selected' : ''} key={item.id} onClick={() => props.setSelectedId(item.id)} type="button"><span className={`equipment-marker equipment-marker--${statusMeta[item.status].className}`}><Tractor size={16} /></span><span><strong>{item.name}</strong><small>{item.code} · {item.type}</small></span><StatusTag status={item.status} /></button>)}{!visible.length ? <EmptyState title="未找到档案" note="调整搜索条件后重试" /> : null}</div></aside>
    <section className="archive-main"><header className="archive-hero"><div className={`archive-machine archive-machine--${statusMeta[selected.status].className}`}><Tractor size={44} /></div><div><span>数字档案 · {selected.code}</span><h2>{selected.name}</h2><p>{selected.brand} {selected.model} · {selected.type} · 购入于 {selected.purchaseDate}</p></div><StatusTag status={selected.status} /><button className="equipment-primary" onClick={() => setShowService(true)} type="button"><Plus size={14} />新增维修 / 保养</button></header>
      <div className="archive-kpis"><div><span>累计作业</span><strong>{selected.workHours.toLocaleString()} <small>小时</small></strong></div><div><span>累计任务</span><strong>{selected.taskCount} <small>次</small></strong></div><div><span>累计里程</span><strong>{selected.mileage.toLocaleString()} <small>km</small></strong></div><div><span>累计作业面积</span><strong>{selected.workArea.toLocaleString()} <small>公顷</small></strong></div><div><span>健康状态</span><strong className={selected.health !== '良好' ? 'is-warn' : ''}>{selected.health}</strong></div></div>
      <div className="archive-body"><section className="archive-profile"><SectionTitle icon={<FileText size={15} />} title="基本资料" /><dl><Info label="所属单位" value={selected.unit} /><Info label="责任人" value={selected.owner} /><Info label="驾驶员" value={selected.driver} /><Info label="当前位置" value={selected.positionName} /><Info label="最近保养" value={selected.lastMaintenance} /><Info label="下次保养" value={selected.nextMaintenance} tone={selected.health !== '良好'} /></dl></section><section className="archive-timeline"><div className="archive-tabs" role="tablist" aria-label="档案记录类型"><button aria-selected={tab === 'work'} onClick={() => setTab('work')} role="tab" type="button">作业历史</button><button aria-selected={tab === 'status'} onClick={() => setTab('status')} role="tab" type="button">状态变化</button><button aria-selected={tab === 'service'} onClick={() => setTab('service')} role="tab" type="button">维修保养</button></div><div className="archive-records">{tab === 'work' ? workRecords.map((item) => <TimelineItem key={item.id} title={item.task} time={`${item.startTime} - ${item.endTime || '进行中'}`} content={`${item.area} · ${item.workload} · ${item.driver}`} />) : null}{tab === 'status' ? events.map((item) => <TimelineItem key={item.id} title="状态更新" time={item.time} content={item.content} />) : null}{tab === 'service' ? serviceRecords.map((item) => <TimelineItem key={item.id} title={`${item.kind} · ${item.content}`} time={item.date} content={`${item.provider} · ${item.result} · 费用 ${item.cost} 万元 · 下次 ${item.nextDate}`} />) : null}{((tab === 'work' && !workRecords.length) || (tab === 'status' && !events.length) || (tab === 'service' && !serviceRecords.length)) ? <EmptyState title="暂无相关记录" note="新增记录后将进入当前装备档案时间线" /> : null}</div></section></div>
    </section>
    {showService ? <ServiceFormDialog equipment={selected} onClose={() => setShowService(false)} onSubmit={(record) => { props.setServices((current) => [record, ...current]); props.setEquipment((current) => current.map((item) => item.id === selected.id ? { ...item, lastMaintenance: record.kind === '保养' ? record.date : item.lastMaintenance, nextMaintenance: record.kind === '保养' ? record.nextDate : item.nextMaintenance } : item)); setTab('service'); props.setFeedback(`${record.kind}记录已写入 ${selected.code} 数字档案`); setShowService(false); }} /> : null}
  </section>;
}

function TimelineItem({ title, time, content }: { title: string; time: string; content: string }) {
  return <article><i /><div><strong>{title}</strong><time>{time}</time><p>{content}</p></div></article>;
}

function ServiceFormDialog({ equipment, onClose, onSubmit }: { equipment: Equipment; onClose: () => void; onSubmit: (record: ServiceRecord) => void }) {
  const [kind, setKind] = useState<ServiceKind>('保养');
  const [error, setError] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const data = new FormData(event.currentTarget); if (['date', 'provider', 'content', 'result', 'nextDate'].some((key) => !String(data.get(key) ?? '').trim())) { setError('请完整填写日期、实施单位、内容、结果和下次计划'); return; } onSubmit({ id: `SV-M-${Date.now()}`, equipmentId: equipment.id, kind, date: String(data.get('date')), provider: String(data.get('provider')), content: String(data.get('content')), cost: Number(data.get('cost')), result: String(data.get('result')), nextDate: String(data.get('nextDate')) }); };
  return <Modal className="equipment-form-modal" icon={<Hammer size={17} />} onClose={onClose} title="新增维修或保养记录"><form onSubmit={submit}><div className="service-target"><Tractor size={18} /><span><strong>{equipment.name}</strong><small>{equipment.code} · {equipment.model}</small></span></div><div className="equipment-form-grid"><label>记录类型 *<select aria-label="维修保养类型" onChange={(event) => setKind(event.target.value as ServiceKind)} value={kind}><option>维修</option><option>保养</option></select></label><label>实施日期 *<input aria-label="实施日期" name="date" type="date" defaultValue="2026-07-13" /></label><label>实施单位 *<input aria-label="实施单位" name="provider" /></label><label>费用（万元）<input aria-label="维修保养费用" min="0" name="cost" step="0.01" type="number" defaultValue="0" /></label><label className="is-wide">维修保养内容 *<textarea aria-label="维修保养内容" name="content" /></label><label>处理结果 *<input aria-label="处理结果" name="result" /></label><label>下次保养计划 *<input aria-label="下次保养计划" name="nextDate" type="date" /></label></div>{error ? <p className="equipment-form-error" role="alert"><AlertTriangle size={13} />{error}</p> : null}<footer><button onClick={onClose} type="button">取消</button><button className="equipment-primary" type="submit"><Check size={14} />保存记录</button></footer></form></Modal>;
}

function EfficiencyWorkspace({ equipment, selectedId, setSelectedId }: { equipment: Equipment[]; selectedId: string; setSelectedId: (id: string) => void }) {
  const [period, setPeriod] = useState('本月');
  const [type, setType] = useState('全部类型');
  const [unit, setUnit] = useState('全部单位');
  const [specific, setSpecific] = useState('全部装备');
  const filtered = useMemo(() => efficiencyRecords.filter((record) => {
    const item = equipment.find((entry) => entry.id === record.equipmentId);
    return item && (type === '全部类型' || item.type === type) && (unit === '全部单位' || item.unit === unit) && (specific === '全部装备' || item.id === specific);
  }).map((record) => {
    const factor = period === '本月' ? 1 : period === '近 30 天' ? 0.94 : 2.68;
    const rateOffset = period === '本月' ? 0 : period === '近 30 天' ? 2 : -3;
    return {
      ...record,
      period,
      attendanceRate: Math.max(0, Math.min(100, record.attendanceRate + rateOffset)),
      idleRate: Math.max(0, Math.min(100, record.idleRate - rateOffset)),
      workHours: Math.round(record.workHours * factor),
      completedTasks: Math.round(record.completedTasks * factor)
    };
  }), [equipment, period, specific, type, unit]);
  const aggregate = (key: keyof Pick<EfficiencyRecord, 'attendanceRate' | 'idleRate' | 'faultRate' | 'workHours' | 'completedTasks'>) => filtered.length ? Math.round(filtered.reduce((sum, item) => sum + item[key], 0) / filtered.length) : 0;
  const ranked = [...filtered].sort((a, b) => b.attendanceRate - a.attendanceRate || a.equipmentId.localeCompare(b.equipmentId));
  const selected = equipment.find((item) => item.id === selectedId);
  const chartOption = useMemo<EChartsOption>(() => ({
    color: ['#42bd7b', '#d5aa4c', '#d0615b'],
    tooltip: { trigger: 'axis', backgroundColor: '#09231e', borderColor: '#315d4e', textStyle: { color: '#e7f4ee', fontSize: 11 }, formatter: (params: unknown) => { const rows = Array.isArray(params) ? params as Array<{ axisValue?: string; marker?: string; seriesName?: string; value?: number }> : []; return `${rows[0]?.axisValue ?? ''}<br/>${rows.map((item) => `${item.marker ?? ''}${item.seriesName}: ${item.value}%`).join('<br/>')}<br/><span style="color:#88a79d">口径：统计期内状态时长占计划可用时长</span>`; } },
    legend: { top: 2, right: 8, itemWidth: 10, itemHeight: 7, textStyle: { color: '#91afa5', fontSize: 10 } },
    grid: { left: 42, right: 18, top: 34, bottom: 42 },
    xAxis: { type: 'category', data: ranked.map((record) => equipment.find((item) => item.id === record.equipmentId)?.code ?? record.equipmentId), axisLabel: { color: '#8faea4', fontSize: 9, rotate: ranked.length > 5 ? 22 : 0 }, axisTick: { show: false }, axisLine: { lineStyle: { color: 'rgba(126,243,199,.18)' } } },
    yAxis: { type: 'value', max: 100, name: '%', nameTextStyle: { color: '#738f86' }, axisLabel: { color: '#78988e', fontSize: 9, formatter: '{value}%' }, splitLine: { lineStyle: { color: 'rgba(126,243,199,.08)' } } },
    series: [
      { name: '出勤率', type: 'bar', barMaxWidth: 22, data: ranked.map((item) => item.attendanceRate) },
      { name: '闲置率', type: 'bar', barMaxWidth: 22, data: ranked.map((item) => item.idleRate) },
      { name: '故障率', type: 'bar', barMaxWidth: 22, data: ranked.map((item) => item.faultRate) }
    ]
  }), [equipment, ranked]);
  const chartClick = useCallback((params: unknown) => { if (typeof params === 'object' && params && 'dataIndex' in params && typeof (params as { dataIndex: unknown }).dataIndex === 'number') { const record = ranked[(params as { dataIndex: number }).dataIndex]; if (record) setSelectedId(record.equipmentId); } }, [ranked, setSelectedId]);
  return <section className="equipment-mode equipment-efficiency" aria-label="装备效能分析工作区"><div className="equipment-filterbar"><span><SlidersHorizontal size={14} />统计筛选</span><label>时间<select aria-label="效能统计时间" onChange={(event) => setPeriod(event.target.value)} value={period}><option>本月</option><option>近 30 天</option><option>本季度</option></select></label><label>类型<select aria-label="效能装备类型" onChange={(event) => setType(event.target.value)} value={type}><option>全部类型</option>{equipmentTypes.map((item) => <option key={item}>{item}</option>)}</select></label><label>单位<select aria-label="效能所属单位" onChange={(event) => setUnit(event.target.value)} value={unit}><option>全部单位</option>{[...new Set(equipment.map((item) => item.unit))].map((item) => <option key={item}>{item}</option>)}</select></label><label>装备<select aria-label="效能具体装备" onChange={(event) => setSpecific(event.target.value)} value={specific}><option value="全部装备">全部装备</option>{equipment.map((item) => <option key={item.id} value={item.id}>{item.code}</option>)}</select></label><em>{period} · {filtered.length} 台纳入统计</em></div><div className="efficiency-kpis"><div><span>平均出勤率</span><strong>{aggregate('attendanceRate')}%</strong><small>作业 + 外借作业时长 / 计划可用时长</small></div><div><span>平均闲置率</span><strong>{aggregate('idleRate')}%</strong><small>空闲时长 / 计划可用时长</small></div><div><span>平均故障率</span><strong className={aggregate('faultRate') > 10 ? 'is-alert' : ''}>{aggregate('faultRate')}%</strong><small>故障停机时长 / 计划可用时长</small></div><div><span>平均作业时长</span><strong>{aggregate('workHours')} h</strong><small>统计期内有效工时</small></div><div><span>平均任务完成</span><strong>{aggregate('completedTasks')} 次</strong><small>已完结且通过登记的任务</small></div></div><div className="efficiency-grid"><section className="efficiency-chart"><SectionTitle icon={<BarChart3 size={15} />} title="装备状态时长占比" aside="点击柱形联动装备明细" />{filtered.length ? <EChart onClick={chartClick} option={chartOption} /> : <EmptyState title="当前筛选无效能数据" note="调整时间、类型、单位或装备条件" />}</section><aside className="efficiency-ranking"><SectionTitle icon={<Gauge size={15} />} title="效能排行" aside="按出勤率降序" /><div className="equipment-scroll">{ranked.map((record, index) => { const item = equipment.find((entry) => entry.id === record.equipmentId)!; return <button className={item.id === selectedId ? 'is-selected' : ''} key={item.id} onClick={() => setSelectedId(item.id)} type="button"><b>{index + 1}</b><span><strong>{item.name}</strong><small>{item.code} · {item.unit}</small></span><em>{record.attendanceRate}%<small>{record.completedTasks} 次 · {record.workHours} h</small></em><i className={record.faultRate > 15 ? 'is-alert' : ''}>故障 {record.faultRate}%</i></button>; })}</div></aside></div>{selected ? <div className="efficiency-detail"><span><Tractor size={15} /><strong>{selected.code}</strong>{selected.name}</span><span>类型 <strong>{selected.type}</strong></span><span>单位 <strong>{selected.unit}</strong></span><span>健康 <strong>{selected.health}</strong></span><span>当前状态 <StatusTag status={selected.status} /></span></div> : null}</section>;
}
