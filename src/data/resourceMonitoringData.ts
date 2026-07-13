export type MonitoringRiskLevel = '高风险' | '中风险' | '低风险';

export type MonitoringAlertStatus = '待确认' | '已确认' | '处置中' | '已完成' | '误报';

export type MonitoringAlertType =
  | '疑似盗伐'
  | '非法施工'
  | '违法取土'
  | '非法占地'
  | '林地植被减少';

export type TargetType = '工程车辆' | '货车' | '挖掘机' | '非授权车辆' | '非授权人员';

export type CheckpointStatus = '在线' | '离线' | '异常';

export type RelativePoint = {
  x: number;
  y: number;
};

export type ForestChangePlot = {
  id: string;
  type: MonitoringAlertType;
  area: string;
  compartment: string;
  areaMu: number;
  confidence: number;
  risk: MonitoringRiskLevel;
  beforeDate: string;
  currentDate: string;
  polygon: RelativePoint[];
  center: RelativePoint;
  summary: string;
};

export type MonitoringDetection = {
  id: string;
  targetType: TargetType;
  confidence: number;
  left: number;
  top: number;
  width: number;
  height: number;
  vehicleType: string;
  maskedPlate: string;
  direction: string;
  controlResult: string;
  reason: string;
};

export type CaptureRecord = {
  id: string;
  alertId: string;
  checkpointId: string;
  image: string;
  capturedAt: string;
  deviceName: string;
  area: string;
  scene: string;
  detections: MonitoringDetection[];
};

export type EvidenceStep = {
  id: string;
  label: string;
  time: string;
  state: 'done' | 'current' | 'pending';
  detail: string;
};

export type DisposalRecord = {
  time: string;
  operator: string;
  action: string;
  detail: string;
  result: string;
};

export type ResourceMonitoringAlert = {
  id: string;
  type: MonitoringAlertType;
  risk: MonitoringRiskLevel;
  area: string;
  discoveredAt: string;
  date: string;
  impact: string;
  device: string;
  confidence: number;
  status: MonitoringAlertStatus;
  plotId: string;
  captureId: string;
  targetCount: number;
  summary: string;
  relatedTarget: string;
  evidence: EvidenceStep[];
  records: DisposalRecord[];
};

export type CheckpointDevice = {
  id: string;
  name: string;
  area: string;
  status: CheckpointStatus;
  vehiclesToday: number;
  peopleToday: number;
  abnormalToday: number;
  lastHeartbeat: string;
  rules: string[];
};

export const forestImages = {
  before: '/resource-care/resource-monitoring/forest-before.jpg',
  current: '/resource-care/resource-monitoring/forest-current.jpg'
};

export const forestChangePlots: ForestChangePlot[] = [
  {
    id: 'PLOT-260710-01',
    type: '疑似盗伐',
    area: '云杉谷北坡',
    compartment: '云杉谷 12-07 小班',
    areaMu: 8.6,
    confidence: 96.8,
    risk: '高风险',
    beforeDate: '2026-05-18',
    currentDate: '2026-07-10',
    polygon: [
      { x: 54, y: 36 },
      { x: 65, y: 31 },
      { x: 73, y: 39 },
      { x: 70, y: 51 },
      { x: 59, y: 55 },
      { x: 51, y: 47 }
    ],
    center: { x: 62, y: 43 },
    summary: '同一区域树冠纹理连续性下降，并出现车辆碾压和木材转运痕迹。'
  },
  {
    id: 'PLOT-260710-02',
    type: '非法施工',
    area: '青石涧东侧',
    compartment: '青石涧 08-14 小班',
    areaMu: 12.4,
    confidence: 94.1,
    risk: '高风险',
    beforeDate: '2026-05-18',
    currentDate: '2026-07-10',
    polygon: [
      { x: 72, y: 58 },
      { x: 84, y: 55 },
      { x: 91, y: 64 },
      { x: 87, y: 76 },
      { x: 75, y: 73 },
      { x: 69, y: 65 }
    ],
    center: { x: 80, y: 65 },
    summary: '林地边缘新增硬化便道及施工裸地，工程车辆在禁止施工时段进入。'
  },
  {
    id: 'PLOT-260710-03',
    type: '违法取土',
    area: '松风岭南坡',
    compartment: '松风岭 03-21 小班',
    areaMu: 5.2,
    confidence: 91.7,
    risk: '中风险',
    beforeDate: '2026-05-18',
    currentDate: '2026-07-10',
    polygon: [
      { x: 25, y: 58 },
      { x: 35, y: 55 },
      { x: 41, y: 64 },
      { x: 37, y: 75 },
      { x: 27, y: 72 },
      { x: 21, y: 65 }
    ],
    center: { x: 31, y: 65 },
    summary: '坡面出现新鲜裸土、临时堆料和挖掘设备作业轨迹。'
  },
  {
    id: 'PLOT-260709-04',
    type: '非法占地',
    area: '白鹭溪林缘',
    compartment: '白鹭溪 05-09 小班',
    areaMu: 3.8,
    confidence: 88.9,
    risk: '中风险',
    beforeDate: '2026-05-18',
    currentDate: '2026-07-09',
    polygon: [
      { x: 15, y: 25 },
      { x: 25, y: 22 },
      { x: 30, y: 31 },
      { x: 26, y: 41 },
      { x: 16, y: 39 },
      { x: 11, y: 31 }
    ],
    center: { x: 21, y: 31 },
    summary: '林缘地块新增围挡和临时构筑物，占用面积持续扩大。'
  },
  {
    id: 'PLOT-260708-05',
    type: '林地植被减少',
    area: '冷杉坪西侧',
    compartment: '冷杉坪 16-02 小班',
    areaMu: 6.1,
    confidence: 86.5,
    risk: '低风险',
    beforeDate: '2026-05-18',
    currentDate: '2026-07-08',
    polygon: [
      { x: 38, y: 19 },
      { x: 49, y: 17 },
      { x: 54, y: 26 },
      { x: 49, y: 35 },
      { x: 39, y: 33 },
      { x: 34, y: 26 }
    ],
    center: { x: 44, y: 26 },
    summary: '植被指数与纹理密度下降，暂未发现持续机械作业目标。'
  }
];

export const checkpointDevices: CheckpointDevice[] = [
  {
    id: 'GATE-01',
    name: '云杉谷北口卡口',
    area: '云杉谷北坡',
    status: '在线',
    vehiclesToday: 126,
    peopleToday: 84,
    abnormalToday: 4,
    lastHeartbeat: '6 秒前',
    rules: ['授权车辆正常放行', '未授权工程车辆触发告警', '22:00-06:00 禁止进入']
  },
  {
    id: 'GATE-02',
    name: '青石涧工程便道',
    area: '青石涧东侧',
    status: '异常',
    vehiclesToday: 97,
    peopleToday: 46,
    abnormalToday: 6,
    lastHeartbeat: '18 秒前',
    rules: ['工程车辆白名单核验', '重点区域停留超过 15 分钟触发告警', '禁止时段进入触发告警']
  },
  {
    id: 'GATE-03',
    name: '松风岭南坡卡口',
    area: '松风岭南坡',
    status: '在线',
    vehiclesToday: 73,
    peopleToday: 58,
    abnormalToday: 2,
    lastHeartbeat: '11 秒前',
    rules: ['授权车辆正常放行', '货车载货状态抽检', '非授权人员进入触发告警']
  },
  {
    id: 'GATE-04',
    name: '白鹭溪林缘卡口',
    area: '白鹭溪林缘',
    status: '离线',
    vehiclesToday: 41,
    peopleToday: 69,
    abnormalToday: 1,
    lastHeartbeat: '21 分钟前',
    rules: ['授权车辆正常放行', '重点区域异常停留触发告警']
  }
];

export const captureRecords: CaptureRecord[] = [
  {
    id: 'CAP-260710-01',
    alertId: 'RM-260710-001',
    checkpointId: 'GATE-01',
    image: '/resource-care/resource-monitoring/checkpoint-road.jpg',
    capturedAt: '2026-07-10 15:46:18',
    deviceName: '云杉谷北口 AI 卡口',
    area: '云杉谷北坡',
    scene: '林区道路',
    detections: [
      {
        id: 'DET-RM-01-1',
        targetType: '货车',
        confidence: 95.7,
        left: 26,
        top: 49,
        width: 22,
        height: 25,
        vehicleType: '重型自卸货车',
        maskedPlate: '云A·7***2',
        direction: '驶出林区',
        controlResult: '拦截复核',
        reason: '非授权车辆且疑似装载木材'
      },
      {
        id: 'DET-RM-01-2',
        targetType: '非授权人员',
        confidence: 88.4,
        left: 63,
        top: 39,
        width: 8,
        height: 24,
        vehicleType: '无',
        maskedPlate: '不适用',
        direction: '向北步行',
        controlResult: '语音提醒',
        reason: '进入非开放林班'
      }
    ]
  },
  {
    id: 'CAP-260710-02',
    alertId: 'RM-260710-002',
    checkpointId: 'GATE-02',
    image: '/resource-care/resource-monitoring/construction-site.jpg',
    capturedAt: '2026-07-10 14:32:06',
    deviceName: '青石涧工程便道枪机',
    area: '青石涧东侧',
    scene: '施工区域',
    detections: [
      {
        id: 'DET-RM-02-1',
        targetType: '挖掘机',
        confidence: 97.2,
        left: 55,
        top: 35,
        width: 17,
        height: 23,
        vehicleType: '履带式挖掘机',
        maskedPlate: '工程机械无牌',
        direction: '原地作业',
        controlResult: '触发告警',
        reason: '未备案设备进入生态红线区域'
      },
      {
        id: 'DET-RM-02-2',
        targetType: '工程车辆',
        confidence: 92.6,
        left: 31,
        top: 50,
        width: 19,
        height: 17,
        vehicleType: '工程运输车',
        maskedPlate: '云B·3***6',
        direction: '驶入施工面',
        controlResult: '禁止放行',
        reason: '禁止时段进入'
      }
    ]
  },
  {
    id: 'CAP-260710-03',
    alertId: 'RM-260710-003',
    checkpointId: 'GATE-03',
    image: '/resource-care/resource-monitoring/construction-site.jpg',
    capturedAt: '2026-07-10 11:08:44',
    deviceName: '松风岭南坡卡口球机',
    area: '松风岭南坡',
    scene: '取土点',
    detections: [
      {
        id: 'DET-RM-03-1',
        targetType: '工程车辆',
        confidence: 90.8,
        left: 36,
        top: 47,
        width: 23,
        height: 21,
        vehicleType: '渣土运输车',
        maskedPlate: '云C·8***1',
        direction: '驶离取土点',
        controlResult: '重点关注',
        reason: '载货状态异常且停留超过 20 分钟'
      }
    ]
  },
  {
    id: 'CAP-260709-04',
    alertId: 'RM-260709-004',
    checkpointId: 'GATE-04',
    image: '/resource-care/resource-monitoring/checkpoint-road.jpg',
    capturedAt: '2026-07-09 17:26:11',
    deviceName: '白鹭溪林缘卡口',
    area: '白鹭溪林缘',
    scene: '林缘入口',
    detections: [
      {
        id: 'DET-RM-04-1',
        targetType: '非授权车辆',
        confidence: 89.3,
        left: 43,
        top: 52,
        width: 19,
        height: 20,
        vehicleType: '轻型厢式货车',
        maskedPlate: '云D·5***9',
        direction: '驶入林缘地块',
        controlResult: '记录追踪',
        reason: '车辆不在授权名单'
      }
    ]
  },
  {
    id: 'CAP-260708-05',
    alertId: 'RM-260708-005',
    checkpointId: 'GATE-01',
    image: '/resource-care/resource-monitoring/checkpoint-road.jpg',
    capturedAt: '2026-07-08 10:15:37',
    deviceName: '云杉谷北口 AI 卡口',
    area: '冷杉坪西侧',
    scene: '林区道路',
    detections: [
      {
        id: 'DET-RM-05-1',
        targetType: '非授权人员',
        confidence: 83.6,
        left: 63,
        top: 39,
        width: 8,
        height: 24,
        vehicleType: '无',
        maskedPlate: '不适用',
        direction: '沿道路向西',
        controlResult: '人工复核',
        reason: '与植被变化事件时间接近'
      }
    ]
  }
];

export const resourceMonitoringAlerts: ResourceMonitoringAlert[] = [
  {
    id: 'RM-260710-001',
    type: '疑似盗伐',
    risk: '高风险',
    area: '云杉谷北坡',
    discoveredAt: '2026-07-10 15:48:26',
    date: '2026-07-10',
    impact: '变化 8.6 亩 / 2 个目标',
    device: '资源卫星 03 + 云杉谷北口卡口',
    confidence: 96.8,
    status: '待确认',
    plotId: 'PLOT-260710-01',
    captureId: 'CAP-260710-01',
    targetCount: 2,
    summary: '林地树冠连续性显著下降，关联货车在短时段内驶离林区。',
    relatedTarget: '重型货车 云A·7***2',
    evidence: [
      { id: 'E-01-1', label: '发现变化', time: '15:41', state: 'done', detail: '双时相影像发现 8.6 亩变化图斑。' },
      { id: 'E-01-2', label: 'AI 识别', time: '15:46', state: 'done', detail: '卡口识别货车与非授权人员。' },
      { id: 'E-01-3', label: '生成告警', time: '15:48', state: 'current', detail: '多源事件关联后生成高风险告警。' },
      { id: 'E-01-4', label: '人工确认', time: '--', state: 'pending', detail: '等待值守人员复核。' },
      { id: 'E-01-5', label: '开始处置', time: '--', state: 'pending', detail: '等待任务下发。' },
      { id: 'E-01-6', label: '处置完成', time: '--', state: 'pending', detail: '等待现场反馈。' }
    ],
    records: [
      { time: '15:48', operator: '资源监测平台', action: '生成告警', detail: '完成遥感变化与卡口目标关联。', result: '待人工确认' }
    ]
  },
  {
    id: 'RM-260710-002',
    type: '非法施工',
    risk: '高风险',
    area: '青石涧东侧',
    discoveredAt: '2026-07-10 14:34:19',
    date: '2026-07-10',
    impact: '变化 12.4 亩 / 2 辆车辆',
    device: '无人机巡检 07 + 青石涧工程便道枪机',
    confidence: 94.1,
    status: '已确认',
    plotId: 'PLOT-260710-02',
    captureId: 'CAP-260710-02',
    targetCount: 2,
    summary: '施工面持续扩大，检测到未备案挖掘机及工程运输车。',
    relatedTarget: '履带式挖掘机 / 云B·3***6',
    evidence: [
      { id: 'E-02-1', label: '发现变化', time: '14:20', state: 'done', detail: '影像发现施工裸地扩大。' },
      { id: 'E-02-2', label: 'AI 识别', time: '14:32', state: 'done', detail: '识别挖掘机与工程运输车。' },
      { id: 'E-02-3', label: '生成告警', time: '14:34', state: 'done', detail: '生成非法施工告警。' },
      { id: 'E-02-4', label: '人工确认', time: '14:41', state: 'current', detail: '值守人员确认施工行为。' },
      { id: 'E-02-5', label: '开始处置', time: '--', state: 'pending', detail: '等待联合执法人员到场。' },
      { id: 'E-02-6', label: '处置完成', time: '--', state: 'pending', detail: '等待现场反馈。' }
    ],
    records: [
      { time: '14:34', operator: '资源监测平台', action: '生成告警', detail: '关联施工图斑与车辆抓拍。', result: '已生成' },
      { time: '14:41', operator: '监测中心值守员', action: '人工确认', detail: '确认设备与施工备案信息不匹配。', result: '已确认' }
    ]
  },
  {
    id: 'RM-260710-003',
    type: '违法取土',
    risk: '中风险',
    area: '松风岭南坡',
    discoveredAt: '2026-07-10 11:12:03',
    date: '2026-07-10',
    impact: '变化 5.2 亩 / 1 辆车辆',
    device: '资源卫星 03 + 松风岭南坡卡口',
    confidence: 91.7,
    status: '处置中',
    plotId: 'PLOT-260710-03',
    captureId: 'CAP-260710-03',
    targetCount: 1,
    summary: '坡面新增取土坑及堆料，关联渣土车异常停留。',
    relatedTarget: '渣土运输车 云C·8***1',
    evidence: [
      { id: 'E-03-1', label: '发现变化', time: '10:58', state: 'done', detail: '发现新鲜裸土和取土痕迹。' },
      { id: 'E-03-2', label: 'AI 识别', time: '11:08', state: 'done', detail: '识别渣土运输车驶离。' },
      { id: 'E-03-3', label: '生成告警', time: '11:12', state: 'done', detail: '生成违法取土告警。' },
      { id: 'E-03-4', label: '人工确认', time: '11:18', state: 'done', detail: '人工复核确认。' },
      { id: 'E-03-5', label: '开始处置', time: '11:35', state: 'current', detail: '属地人员已前往现场。' },
      { id: 'E-03-6', label: '处置完成', time: '--', state: 'pending', detail: '等待处置结果。' }
    ],
    records: [
      { time: '11:18', operator: '监测中心值守员', action: '人工确认', detail: '确认取土坑为近期新增。', result: '已确认' },
      { time: '11:35', operator: '松风岭管护站', action: '开始处置', detail: '执法车辆已出发，预计 25 分钟到达。', result: '处置中' }
    ]
  },
  {
    id: 'RM-260709-004',
    type: '非法占地',
    risk: '中风险',
    area: '白鹭溪林缘',
    discoveredAt: '2026-07-09 17:31:52',
    date: '2026-07-09',
    impact: '变化 3.8 亩 / 1 辆车辆',
    device: '无人机巡检 04 + 白鹭溪林缘卡口',
    confidence: 88.9,
    status: '已完成',
    plotId: 'PLOT-260709-04',
    captureId: 'CAP-260709-04',
    targetCount: 1,
    summary: '林缘新增围挡和临时构筑物，现场已完成拆除整改。',
    relatedTarget: '轻型厢式货车 云D·5***9',
    evidence: [
      { id: 'E-04-1', label: '发现变化', time: '17:20', state: 'done', detail: '无人机发现新增围挡。' },
      { id: 'E-04-2', label: 'AI 识别', time: '17:26', state: 'done', detail: '关联非授权车辆。' },
      { id: 'E-04-3', label: '生成告警', time: '17:31', state: 'done', detail: '生成非法占地告警。' },
      { id: 'E-04-4', label: '人工确认', time: '17:43', state: 'done', detail: '确认占地事实。' },
      { id: 'E-04-5', label: '开始处置', time: '18:05', state: 'done', detail: '属地站点现场处置。' },
      { id: 'E-04-6', label: '处置完成', time: '20:16', state: 'done', detail: '围挡拆除并完成复拍。' }
    ],
    records: [
      { time: '17:43', operator: '白鹭溪管护站', action: '人工确认', detail: '现场核实存在临时围挡。', result: '已确认' },
      { time: '20:16', operator: '白鹭溪管护站', action: '处置完成', detail: '完成拆除、清运和影像复核。', result: '整改完成' }
    ]
  },
  {
    id: 'RM-260708-005',
    type: '林地植被减少',
    risk: '低风险',
    area: '冷杉坪西侧',
    discoveredAt: '2026-07-08 10:18:49',
    date: '2026-07-08',
    impact: '变化 6.1 亩 / 1 个目标',
    device: '资源卫星 03 + 云杉谷北口卡口',
    confidence: 86.5,
    status: '误报',
    plotId: 'PLOT-260708-05',
    captureId: 'CAP-260708-05',
    targetCount: 1,
    summary: '经复核为季节性林下植被变化，未发现人为破坏证据。',
    relatedTarget: '非授权人员（已排除关联）',
    evidence: [
      { id: 'E-05-1', label: '发现变化', time: '10:03', state: 'done', detail: '识别植被指数下降。' },
      { id: 'E-05-2', label: 'AI 识别', time: '10:15', state: 'done', detail: '关联道路人员目标。' },
      { id: 'E-05-3', label: '生成告警', time: '10:18', state: 'done', detail: '生成低风险告警。' },
      { id: 'E-05-4', label: '人工确认', time: '10:42', state: 'done', detail: '复核为季节变化。' },
      { id: 'E-05-5', label: '开始处置', time: '--', state: 'pending', detail: '无需处置。' },
      { id: 'E-05-6', label: '处置完成', time: '10:44', state: 'done', detail: '标记误报并归档。' }
    ],
    records: [
      { time: '10:44', operator: '监测中心值守员', action: '标记误报', detail: '现场历史数据表明为季节性植被变化。', result: '误报归档' }
    ]
  }
];

export const monitoringRules = [
  { id: 'RULE-01', name: '授权车辆', result: '正常放行', tone: 'normal' },
  { id: 'RULE-02', name: '未授权工程车辆', result: '触发告警', tone: 'danger' },
  { id: 'RULE-03', name: '禁止时段进入', result: '触发告警', tone: 'danger' },
  { id: 'RULE-04', name: '重点区域异常停留', result: '触发告警', tone: 'warning' }
] as const;

export const monitoringTrend = {
  labels: ['07-04', '07-05', '07-06', '07-07', '07-08', '07-09', '07-10'],
  total: [3, 5, 4, 7, 8, 9, 12],
  highRisk: [0, 1, 1, 2, 2, 3, 5]
};

export const monitoringTypeStats = [
  { name: '疑似盗伐', value: 8 },
  { name: '非法施工', value: 6 },
  { name: '违法取土', value: 5 },
  { name: '非法占地', value: 4 },
  { name: '植被减少', value: 7 }
];

export const monitoringAreaRisk = [
  { area: '青石涧东侧', score: 94 },
  { area: '云杉谷北坡', score: 92 },
  { area: '松风岭南坡', score: 76 },
  { area: '白鹭溪林缘', score: 63 },
  { area: '冷杉坪西侧', score: 48 }
];
