export type EquipmentStatus = '空闲' | '作业' | '外借作业' | '故障';
export type EquipmentHealth = '良好' | '关注' | '异常';
export type EquipmentType = '采伐机' | '集材机' | '拖拉机' | '无人机' | '挖掘机';
export type TaskStatus = '待调度' | '执行中' | '已完成';
export type AlertStatus = '待处置' | '已确认' | '已联系' | '已恢复';
export type ServiceKind = '维修' | '保养';

export type Point = { x: number; y: number; time?: string };

export type Equipment = {
  id: string;
  code: string;
  name: string;
  type: EquipmentType;
  brand: string;
  model: string;
  purchaseDate: string;
  unit: string;
  owner: string;
  driver: string;
  status: EquipmentStatus;
  online: boolean;
  health: EquipmentHealth;
  positionName: string;
  position: Point;
  lastReport: string;
  currentTaskId?: string;
  workHours: number;
  taskCount: number;
  mileage: number;
  workArea: number;
  lastMaintenance: string;
  nextMaintenance: string;
  supportedWork: string[];
  route: Point[];
};

export type Task = {
  id: string;
  name: string;
  workType: string;
  area: string;
  areaPoint: Point;
  planTime: string;
  estimatedHours: number;
  requiredType: EquipmentType;
  status: TaskStatus;
  equipmentId?: string;
};

export type TaskDraft = Pick<Task, 'name' | 'workType' | 'area' | 'planTime' | 'estimatedHours' | 'requiredType'>;

export type DispatchCandidate = {
  equipment: Equipment;
  eligible: boolean;
  score: number;
  distance: number;
  eta: number;
  reason: string;
};

export type DeviationAlert = {
  id: string;
  equipmentId: string;
  taskId: string;
  distance: number;
  duration: string;
  taskArea: string;
  lastPosition: string;
  occurredAt: string;
  status: AlertStatus;
  records: string[];
};

export type LedgerRecord = {
  id: string;
  equipmentId: string;
  task: string;
  driver: string;
  startTime: string;
  endTime: string;
  area: string;
  workload: string;
  fuel: number;
  exception: string;
  note: string;
  source: '自动生成' | '人工登记';
  status: '进行中' | '已完成';
};

export type ServiceRecord = {
  id: string;
  equipmentId: string;
  kind: ServiceKind;
  date: string;
  provider: string;
  content: string;
  cost: number;
  result: string;
  nextDate: string;
};

export type StatusEvent = { id: string; equipmentId: string; time: string; content: string };

export type EfficiencyRecord = {
  equipmentId: string;
  period: string;
  attendanceRate: number;
  idleRate: number;
  faultRate: number;
  workHours: number;
  completedTasks: number;
};

export const areaPoints: Record<string, Point> = {
  '北岭 A-03 作业区': { x: 31, y: 27 },
  '东河 B-02 作业区': { x: 70, y: 39 },
  '南坡 C-06 作业区': { x: 58, y: 72 },
  '白桦沟集材点': { x: 81, y: 65 }
};

export const initialEquipment: Equipment[] = [
  { id: 'EQ-01', code: 'LJ-CF-001', name: '北岭履带采伐机', type: '采伐机', brand: '森工', model: 'SG-860H', purchaseDate: '2022-04-18', unit: '北岭作业队', owner: '赵海峰', driver: '王勇', status: '空闲', online: true, health: '良好', positionName: '北岭机库', position: { x: 22, y: 36 }, lastReport: '2026-07-13 10:28', workHours: 3248, taskCount: 186, mileage: 4210, workArea: 1268, lastMaintenance: '2026-06-20', nextMaintenance: '2026-08-20', supportedWork: ['抚育采伐', '更新采伐'], route: [{ x: 18, y: 41 }, { x: 20, y: 38 }, { x: 22, y: 36 }] },
  { id: 'EQ-02', code: 'LJ-JC-008', name: '东河轮式集材机', type: '集材机', brand: '林海', model: 'LH-620F', purchaseDate: '2021-09-06', unit: '东河作业队', owner: '李明', driver: '陈刚', status: '作业', online: true, health: '良好', positionName: '东河 B-02 作业区', position: { x: 68, y: 42 }, lastReport: '2026-07-13 10:29', currentTaskId: 'TK-260713-02', workHours: 4186, taskCount: 241, mileage: 6840, workArea: 1590, lastMaintenance: '2026-07-02', nextMaintenance: '2026-09-02', supportedWork: ['木材集运', '林区运输'], route: [{ x: 55, y: 56 }, { x: 61, y: 49 }, { x: 66, y: 44 }, { x: 68, y: 42 }] },
  { id: 'EQ-03', code: 'LJ-TL-013', name: '南坡林用拖拉机', type: '拖拉机', brand: '东方红', model: 'LF-904', purchaseDate: '2023-03-12', unit: '南坡营林班', owner: '周平', driver: '刘胜', status: '外借作业', online: true, health: '良好', positionName: '合作社苗圃', position: { x: 48, y: 82 }, lastReport: '2026-07-13 10:25', currentTaskId: 'TK-260710-07', workHours: 1860, taskCount: 132, mileage: 5120, workArea: 846, lastMaintenance: '2026-05-28', nextMaintenance: '2026-07-28', supportedWork: ['物资运输', '整地'], route: [{ x: 42, y: 70 }, { x: 45, y: 76 }, { x: 48, y: 82 }] },
  { id: 'EQ-04', code: 'LJ-WR-021', name: '巡检多旋翼无人机', type: '无人机', brand: '拓野', model: 'TY-M600', purchaseDate: '2024-06-03', unit: '资源监测中心', owner: '林悦', driver: '孙宁', status: '空闲', online: true, health: '良好', positionName: '东河无人机起降点', position: { x: 62, y: 25 }, lastReport: '2026-07-13 10:30', workHours: 568, taskCount: 312, mileage: 8260, workArea: 21800, lastMaintenance: '2026-07-08', nextMaintenance: '2026-08-08', supportedWork: ['巡查测绘', '病虫监测'], route: [{ x: 58, y: 21 }, { x: 60, y: 23 }, { x: 62, y: 25 }] },
  { id: 'EQ-05', code: 'LJ-WJ-006', name: '白桦沟履带挖掘机', type: '挖掘机', brand: '山河', model: 'SWE155F', purchaseDate: '2020-11-25', unit: '工程保障队', owner: '高森', driver: '何军', status: '故障', online: false, health: '异常', positionName: '工程保障站', position: { x: 84, y: 28 }, lastReport: '2026-07-13 08:46', workHours: 5062, taskCount: 208, mileage: 3610, workArea: 982, lastMaintenance: '2026-04-16', nextMaintenance: '检修后重排', supportedWork: ['林道维护', '整地'], route: [{ x: 78, y: 33 }, { x: 82, y: 30 }, { x: 84, y: 28 }] },
  { id: 'EQ-06', code: 'LJ-CF-005', name: '南坡轮式采伐机', type: '采伐机', brand: '森工', model: 'SG-720W', purchaseDate: '2022-08-09', unit: '南坡营林班', owner: '周平', driver: '郑强', status: '空闲', online: true, health: '关注', positionName: '南坡 C-06 林道口', position: { x: 57, y: 66 }, lastReport: '2026-07-13 10:27', workHours: 2984, taskCount: 164, mileage: 3980, workArea: 1115, lastMaintenance: '2026-05-12', nextMaintenance: '2026-07-18', supportedWork: ['抚育采伐'], route: [{ x: 53, y: 62 }, { x: 55, y: 64 }, { x: 57, y: 66 }] },
  { id: 'EQ-07', code: 'LJ-TL-018', name: '北岭物资拖拉机', type: '拖拉机', brand: '雷沃', model: 'M1004-3B', purchaseDate: '2024-02-20', unit: '北岭作业队', owner: '赵海峰', driver: '马骏', status: '空闲', online: false, health: '良好', positionName: '北岭二号库', position: { x: 18, y: 51 }, lastReport: '2026-07-13 07:52', workHours: 920, taskCount: 74, mileage: 2740, workArea: 430, lastMaintenance: '2026-06-05', nextMaintenance: '2026-08-05', supportedWork: ['物资运输', '整地'], route: [{ x: 16, y: 48 }, { x: 18, y: 51 }] }
];

export const initialTasks: Task[] = [
  { id: 'TK-260713-02', name: '东河间伐木集运', workType: '木材集运', area: '东河 B-02 作业区', areaPoint: areaPoints['东河 B-02 作业区'], planTime: '2026-07-13 08:00', estimatedHours: 9, requiredType: '集材机', status: '执行中', equipmentId: 'EQ-02' },
  { id: 'TK-260710-07', name: '合作社苗圃整地支援', workType: '整地', area: '南坡 C-06 作业区', areaPoint: areaPoints['南坡 C-06 作业区'], planTime: '2026-07-10 07:30', estimatedHours: 24, requiredType: '拖拉机', status: '执行中', equipmentId: 'EQ-03' },
  { id: 'TK-260712-03', name: '北岭林分巡查测绘', workType: '巡查测绘', area: '北岭 A-03 作业区', areaPoint: areaPoints['北岭 A-03 作业区'], planTime: '2026-07-12 09:00', estimatedHours: 3, requiredType: '无人机', status: '已完成', equipmentId: 'EQ-04' }
];

export const initialAlerts: DeviationAlert[] = [
  { id: 'AL-20260713-01', equipmentId: 'EQ-02', taskId: 'TK-260713-02', distance: 680, duration: '18 分钟', taskArea: '东河 B-02 作业区', lastPosition: '东河支线林道 K4+200', occurredAt: '2026-07-13 10:12', status: '待处置', records: ['10:12 系统检测到越出允许作业范围 680 米'] }
];

export const initialLedger: LedgerRecord[] = [
  { id: 'LG-260713-02', equipmentId: 'EQ-02', task: '东河间伐木集运', driver: '陈刚', startTime: '2026-07-13 08:03', endTime: '', area: '东河 B-02 作业区', workload: '进行中', fuel: 64, exception: '位置偏离告警', note: '自动采集作业过程', source: '自动生成', status: '进行中' },
  { id: 'LG-260712-03', equipmentId: 'EQ-04', task: '北岭林分巡查测绘', driver: '孙宁', startTime: '2026-07-12 09:06', endTime: '2026-07-12 11:42', area: '北岭 A-03 作业区', workload: '航测 36.8 公顷', fuel: 0, exception: '无', note: '影像成果已归档', source: '自动生成', status: '已完成' },
  { id: 'LG-260708-01', equipmentId: 'EQ-01', task: '北岭抚育采伐', driver: '王勇', startTime: '2026-07-08 07:45', endTime: '2026-07-08 17:10', area: '北岭 A-03 作业区', workload: '采伐 126 立方米', fuel: 118, exception: '无', note: '工况正常', source: '人工登记', status: '已完成' }
];

export const initialServiceRecords: ServiceRecord[] = [
  { id: 'SV-260702-02', equipmentId: 'EQ-02', kind: '保养', date: '2026-07-02', provider: '林海授权服务站', content: '更换液压油及回油滤芯，检查制动系统', cost: 0.68, result: '正常', nextDate: '2026-09-02' },
  { id: 'SV-260418-02', equipmentId: 'EQ-02', kind: '维修', date: '2026-04-18', provider: '东河机修组', content: '更换右前轮制动分泵与磨损油管', cost: 1.26, result: '试车合格', nextDate: '2026-05-18' },
  { id: 'SV-260105-02', equipmentId: 'EQ-02', kind: '保养', date: '2026-01-05', provider: '林海授权服务站', content: '年度保养并标定集材绞盘张力传感器', cost: 0.92, result: '正常', nextDate: '2026-03-05' },
  { id: 'SV-251108-02', equipmentId: 'EQ-02', kind: '维修', date: '2025-11-08', provider: '东河机修组', content: '处理转向液压缸轻微渗漏', cost: 0.54, result: '密封恢复正常', nextDate: '2026-01-05' },
  { id: 'SV-260620-01', equipmentId: 'EQ-01', kind: '保养', date: '2026-06-20', provider: '北岭机修组', content: '500 小时周期保养，检查伐木头刀具', cost: 0.42, result: '正常', nextDate: '2026-08-20' },
  { id: 'SV-260713-05', equipmentId: 'EQ-05', kind: '维修', date: '2026-07-13', provider: '工程保障队', content: '诊断主泵压力不足故障', cost: 1.86, result: '待更换主泵密封组件', nextDate: '2026-07-16' },
  { id: 'SV-260512-06', equipmentId: 'EQ-06', kind: '保养', date: '2026-05-12', provider: '南坡机修班', content: '发动机及液压系统周期保养', cost: 0.51, result: '液压管路建议复检', nextDate: '2026-07-18' }
];

export const statusEvents: StatusEvent[] = [
  { id: 'ST-01', equipmentId: 'EQ-01', time: '2026-07-08 17:10', content: '完成北岭抚育采伐，由作业转为空闲' },
  { id: 'ST-02', equipmentId: 'EQ-02', time: '2026-07-13 08:03', content: '接受东河间伐木集运任务，进入作业状态' },
  { id: 'ST-03', equipmentId: 'EQ-03', time: '2026-07-10 07:30', content: '办理外借手续，进入外借作业状态' },
  { id: 'ST-04', equipmentId: 'EQ-05', time: '2026-07-13 08:46', content: '主泵压力异常，自动转为故障状态' },
  { id: 'ST-05', equipmentId: 'EQ-06', time: '2026-07-11 16:30', content: '完成南坡清理任务，由作业转为空闲' }
];

export const efficiencyRecords: EfficiencyRecord[] = [
  { equipmentId: 'EQ-01', period: '本月', attendanceRate: 78, idleRate: 17, faultRate: 5, workHours: 126, completedTasks: 12 },
  { equipmentId: 'EQ-02', period: '本月', attendanceRate: 86, idleRate: 10, faultRate: 4, workHours: 148, completedTasks: 15 },
  { equipmentId: 'EQ-03', period: '本月', attendanceRate: 64, idleRate: 31, faultRate: 5, workHours: 102, completedTasks: 9 },
  { equipmentId: 'EQ-04', period: '本月', attendanceRate: 91, idleRate: 8, faultRate: 1, workHours: 88, completedTasks: 28 },
  { equipmentId: 'EQ-05', period: '本月', attendanceRate: 42, idleRate: 19, faultRate: 39, workHours: 61, completedTasks: 5 },
  { equipmentId: 'EQ-06', period: '本月', attendanceRate: 71, idleRate: 21, faultRate: 8, workHours: 114, completedTasks: 11 },
  { equipmentId: 'EQ-07', period: '本月', attendanceRate: 35, idleRate: 63, faultRate: 2, workHours: 52, completedTasks: 4 }
];

function distanceBetween(a: Point, b: Point) {
  return Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 0.18 * 10) / 10;
}

export function matchEquipment(task: TaskDraft, equipment: Equipment[]): DispatchCandidate[] {
  const target = areaPoints[task.area] ?? areaPoints['北岭 A-03 作业区'];
  return equipment.map((item) => {
    const reasons: string[] = [];
    if (item.type !== task.requiredType) reasons.push(`类型不适配（${item.type}）`);
    if (item.status !== '空闲') reasons.push(`当前${item.status}`);
    if (!item.online) reasons.push('设备离线');
    if (item.health === '异常') reasons.push('健康状态异常');
    const eligible = reasons.length === 0;
    const distance = distanceBetween(item.position, target);
    const healthBonus = item.health === '良好' ? 8 : 3;
    const score = eligible ? Math.max(1, Math.round(100 - distance * 4 + healthBonus)) : 0;
    return {
      equipment: item,
      eligible,
      score,
      distance,
      eta: Math.max(4, Math.round(distance / 0.32)),
      reason: eligible ? `${item.type}适配 · 空闲在线 · 健康${item.health} · 距作业区 ${distance} km` : reasons.join('；')
    };
  }).sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score || a.distance - b.distance || a.equipment.code.localeCompare(b.equipment.code));
}
