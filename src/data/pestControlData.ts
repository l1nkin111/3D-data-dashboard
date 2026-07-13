export type PestType = '松材线虫病' | '桉树病虫害' | '其他虫害';

export type PestRiskLevel = '高风险' | '中风险' | '低风险';

export type PestAlertStatus = '待复核' | '已确认' | '处置中' | '已完成';

export type ReviewStatus = '待复核' | '已确认' | '已排除';

export type MapCoord = {
  x: number;
  y: number;
};

export type DetectionBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type EpidemicRegion = {
  id: string;
  name: string;
  type: PestType;
  risk: PestRiskLevel;
  area: number;
  affectedTrees: number;
  firstFound: string;
  lastMonitored: string;
  status: PestAlertStatus;
  coord: MapCoord;
  polygon: MapCoord[];
  alertId: string;
  identificationId: string;
};

export type PestMonitorPoint = {
  id: string;
  name: string;
  type: '无人机基站' | '林区摄像机' | '诱捕监测点' | '孢子监测仪';
  status: '在线' | '巡航中' | '待命' | '离线';
  location: string;
  signal: number;
  coord: MapCoord;
};

export type AIIdentification = {
  id: string;
  alertId: string;
  regionId: string;
  type: PestType;
  label: string;
  confidence: number;
  hostTree: string;
  harmLevel: string;
  location: string;
  device: string;
  collectedAt: string;
  reviewStatus: ReviewStatus;
  risk: PestRiskLevel;
  taskId: string;
  duration: string;
  box: DetectionBox;
};

export type PestAlert = {
  id: string;
  level: PestRiskLevel;
  type: PestType;
  region: string;
  time: string;
  impact: string;
  status: PestAlertStatus;
  regionId: string;
  identificationId: string;
  summary: string;
};

export type PestCategory = {
  name: PestType;
  count: number;
  area: number;
  color: string;
};

export type PestPlanTemplate = {
  target: string;
  methods: string[];
  treatment: string[];
  staffAndEquipment: string;
  cautions: string[];
};

export type PestTreatmentPlan = {
  target: string;
  methods: string[];
  treatment: string[];
  estimatedArea: string;
  staffAndEquipment: string;
  period: string;
  cautions: string[];
  recheckTime: string;
};

export type PestDisposalRecord = {
  time: string;
  action: string;
  operator: string;
  detail: string;
};

export type PestMonitorDevice = {
  id: string;
  name: string;
  type: string;
  location: string;
  status: '在线' | '巡航中' | '待命' | '离线';
  lastSeen: string;
};

export const epidemicRegions: EpidemicRegion[] = [
  {
    id: 'REG-P01',
    name: '云杉谷北坡松林',
    type: '松材线虫病',
    risk: '高风险',
    area: 126.8,
    affectedTrees: 386,
    firstFound: '2026-06-18',
    lastMonitored: '2026-07-10 14:26',
    status: '待复核',
    coord: { x: 31, y: 31 },
    polygon: [
      { x: 22, y: 21 },
      { x: 34, y: 18 },
      { x: 41, y: 29 },
      { x: 34, y: 41 },
      { x: 21, y: 37 },
      { x: 17, y: 28 }
    ],
    alertId: 'BC-260710-001',
    identificationId: 'AI-260710-101'
  },
  {
    id: 'REG-E02',
    name: '白鹭溪桉树林区',
    type: '桉树病虫害',
    risk: '中风险',
    area: 84.5,
    affectedTrees: 214,
    firstFound: '2026-06-27',
    lastMonitored: '2026-07-10 13:52',
    status: '已确认',
    coord: { x: 62, y: 38 },
    polygon: [
      { x: 52, y: 27 },
      { x: 66, y: 25 },
      { x: 73, y: 35 },
      { x: 68, y: 47 },
      { x: 54, y: 49 },
      { x: 48, y: 38 }
    ],
    alertId: 'BC-260710-002',
    identificationId: 'AI-260710-102'
  },
  {
    id: 'REG-P03',
    name: '冷杉坪西侧小班',
    type: '松材线虫病',
    risk: '高风险',
    area: 96.2,
    affectedTrees: 301,
    firstFound: '2026-06-21',
    lastMonitored: '2026-07-10 12:44',
    status: '处置中',
    coord: { x: 38, y: 65 },
    polygon: [
      { x: 27, y: 54 },
      { x: 42, y: 51 },
      { x: 49, y: 63 },
      { x: 43, y: 76 },
      { x: 28, y: 75 },
      { x: 22, y: 64 }
    ],
    alertId: 'BC-260710-003',
    identificationId: 'AI-260710-103'
  },
  {
    id: 'REG-O04',
    name: '药香谷经济林东缘',
    type: '其他虫害',
    risk: '低风险',
    area: 42.6,
    affectedTrees: 89,
    firstFound: '2026-07-02',
    lastMonitored: '2026-07-10 11:36',
    status: '已完成',
    coord: { x: 73, y: 68 },
    polygon: [
      { x: 65, y: 57 },
      { x: 79, y: 58 },
      { x: 84, y: 69 },
      { x: 77, y: 79 },
      { x: 64, y: 75 },
      { x: 60, y: 65 }
    ],
    alertId: 'BC-260710-004',
    identificationId: 'AI-260710-104'
  },
  {
    id: 'REG-E05',
    name: '南岭桉树试验林',
    type: '桉树病虫害',
    risk: '高风险',
    area: 73.4,
    affectedTrees: 257,
    firstFound: '2026-06-29',
    lastMonitored: '2026-07-10 10:58',
    status: '待复核',
    coord: { x: 79, y: 29 },
    polygon: [
      { x: 72, y: 17 },
      { x: 86, y: 18 },
      { x: 91, y: 29 },
      { x: 85, y: 40 },
      { x: 73, y: 38 },
      { x: 68, y: 27 }
    ],
    alertId: 'BC-260710-005',
    identificationId: 'AI-260710-105'
  },
  {
    id: 'REG-O06',
    name: '翠屏坡阔叶混交林',
    type: '其他虫害',
    risk: '中风险',
    area: 58.1,
    affectedTrees: 143,
    firstFound: '2026-07-01',
    lastMonitored: '2026-07-10 09:42',
    status: '已确认',
    coord: { x: 19, y: 73 },
    polygon: [
      { x: 10, y: 62 },
      { x: 23, y: 59 },
      { x: 30, y: 70 },
      { x: 25, y: 83 },
      { x: 12, y: 85 },
      { x: 6, y: 73 }
    ],
    alertId: 'BC-260710-006',
    identificationId: 'AI-260710-106'
  }
];

export const pestMonitorPoints: PestMonitorPoint[] = [
  { id: 'PMP-01', name: '巡林一号基站', type: '无人机基站', status: '巡航中', location: '综合指挥站', signal: 96, coord: { x: 47, y: 78 } },
  { id: 'PMP-02', name: '北坡 AI 摄像机', type: '林区摄像机', status: '在线', location: '云杉谷北坡', signal: 93, coord: { x: 29, y: 28 } },
  { id: 'PMP-03', name: '白鹭溪诱捕点', type: '诱捕监测点', status: '在线', location: '白鹭溪桉树林', signal: 88, coord: { x: 59, y: 42 } },
  { id: 'PMP-04', name: '南岭孢子监测仪', type: '孢子监测仪', status: '在线', location: '南岭试验林', signal: 91, coord: { x: 81, y: 26 } },
  { id: 'PMP-05', name: '冷杉坪诱捕点', type: '诱捕监测点', status: '待命', location: '冷杉坪西侧', signal: 78, coord: { x: 39, y: 68 } },
  { id: 'PMP-06', name: '翠屏坡 AI 摄像机', type: '林区摄像机', status: '离线', location: '翠屏坡林缘', signal: 0, coord: { x: 17, y: 77 } }
];

export const aiIdentifications: AIIdentification[] = [
  {
    id: 'AI-260710-101',
    alertId: 'BC-260710-001',
    regionId: 'REG-P01',
    type: '松材线虫病',
    label: '松材线虫病',
    confidence: 96.4,
    hostTree: '马尾松',
    harmLevel: '重度',
    location: '云杉谷北坡 2 号样区',
    device: '巡林一号无人机',
    collectedAt: '2026-07-10 14:26:18',
    reviewStatus: '待复核',
    risk: '高风险',
    taskId: 'UAV-PC-0710-06',
    duration: '0.38 秒',
    box: { left: 9, top: 18, width: 13, height: 18 }
  },
  {
    id: 'AI-260710-102',
    alertId: 'BC-260710-002',
    regionId: 'REG-E02',
    type: '桉树病虫害',
    label: '虫害早期',
    confidence: 88.7,
    hostTree: '尾叶桉',
    harmLevel: '中度',
    location: '白鹭溪 7 号小班',
    device: '白鹭溪 AI 摄像机',
    collectedAt: '2026-07-10 13:52:06',
    reviewStatus: '已确认',
    risk: '中风险',
    taskId: 'CAM-PC-0710-12',
    duration: '0.22 秒',
    box: { left: 27, top: 49, width: 15, height: 18 }
  },
  {
    id: 'AI-260710-103',
    alertId: 'BC-260710-003',
    regionId: 'REG-P03',
    type: '松材线虫病',
    label: '枯死木',
    confidence: 94.8,
    hostTree: '湿地松',
    harmLevel: '重度',
    location: '冷杉坪西侧山脊',
    device: '巡林二号无人机',
    collectedAt: '2026-07-10 12:44:31',
    reviewStatus: '已确认',
    risk: '高风险',
    taskId: 'UAV-PC-0710-05',
    duration: '0.41 秒',
    box: { left: 54, top: 60, width: 12, height: 17 }
  },
  {
    id: 'AI-260710-104',
    alertId: 'BC-260710-004',
    regionId: 'REG-O04',
    type: '其他虫害',
    label: '虫害早期',
    confidence: 79.6,
    hostTree: '香樟',
    harmLevel: '轻度',
    location: '药香谷经济林东缘',
    device: '药香谷固定摄像机',
    collectedAt: '2026-07-10 11:36:09',
    reviewStatus: '已确认',
    risk: '低风险',
    taskId: 'CAM-PC-0710-09',
    duration: '0.19 秒',
    box: { left: 75, top: 34, width: 12, height: 16 }
  },
  {
    id: 'AI-260710-105',
    alertId: 'BC-260710-005',
    regionId: 'REG-E05',
    type: '桉树病虫害',
    label: '虫害中期',
    confidence: 92.1,
    hostTree: '巨桉',
    harmLevel: '重度',
    location: '南岭桉树试验林南区',
    device: '南岭多光谱无人机',
    collectedAt: '2026-07-10 10:58:47',
    reviewStatus: '待复核',
    risk: '高风险',
    taskId: 'UAV-PC-0710-03',
    duration: '0.52 秒',
    box: { left: 82, top: 65, width: 11, height: 17 }
  },
  {
    id: 'AI-260710-106',
    alertId: 'BC-260710-006',
    regionId: 'REG-O06',
    type: '其他虫害',
    label: '叶片异常',
    confidence: 84.3,
    hostTree: '栲树',
    harmLevel: '中度',
    location: '翠屏坡阔叶混交林',
    device: '北坡 AI 摄像机',
    collectedAt: '2026-07-10 09:42:22',
    reviewStatus: '已确认',
    risk: '中风险',
    taskId: 'CAM-PC-0710-04',
    duration: '0.24 秒',
    box: { left: 43, top: 28, width: 14, height: 19 }
  }
];

export const pestAlerts: PestAlert[] = [
  {
    id: 'BC-260710-001',
    level: '高风险',
    type: '松材线虫病',
    region: '云杉谷北坡松林',
    time: '14:26',
    impact: '126.8 亩 / 386 株',
    status: '待复核',
    regionId: 'REG-P01',
    identificationId: 'AI-260710-101',
    summary: '无人机发现连续枯黄松冠，疑似松材线虫病扩散斑块。'
  },
  {
    id: 'BC-260710-002',
    level: '中风险',
    type: '桉树病虫害',
    region: '白鹭溪桉树林区',
    time: '13:52',
    impact: '84.5 亩 / 214 株',
    status: '已确认',
    regionId: 'REG-E02',
    identificationId: 'AI-260710-102',
    summary: '固定摄像机识别到桉树叶片早期虫害特征，诱捕量同步上升。'
  },
  {
    id: 'BC-260710-003',
    level: '高风险',
    type: '松材线虫病',
    region: '冷杉坪西侧小班',
    time: '12:44',
    impact: '96.2 亩 / 301 株',
    status: '处置中',
    regionId: 'REG-P03',
    identificationId: 'AI-260710-103',
    summary: '枯死木聚集度较高，现地清理队已进入目标小班。'
  },
  {
    id: 'BC-260710-004',
    level: '低风险',
    type: '其他虫害',
    region: '药香谷经济林东缘',
    time: '11:36',
    impact: '42.6 亩 / 89 株',
    status: '已完成',
    regionId: 'REG-O04',
    identificationId: 'AI-260710-104',
    summary: '轻度叶片异常已完成生物防治，等待周期性复查。'
  },
  {
    id: 'BC-260710-005',
    level: '高风险',
    type: '桉树病虫害',
    region: '南岭桉树试验林',
    time: '10:58',
    impact: '73.4 亩 / 257 株',
    status: '待复核',
    regionId: 'REG-E05',
    identificationId: 'AI-260710-105',
    summary: '多光谱影像发现冠层失绿斑块，疑似进入虫害中期。'
  },
  {
    id: 'BC-260710-006',
    level: '中风险',
    type: '其他虫害',
    region: '翠屏坡阔叶混交林',
    time: '09:42',
    impact: '58.1 亩 / 143 株',
    status: '已确认',
    regionId: 'REG-O06',
    identificationId: 'AI-260710-106',
    summary: '叶片异常与诱捕点虫口密度超过常态阈值。'
  }
];

export const pestCategories: PestCategory[] = [
  { name: '松材线虫病', count: 687, area: 223, color: '#ef6259' },
  { name: '桉树病虫害', count: 471, area: 158, color: '#f0a643' },
  { name: '其他虫害', count: 232, area: 101, color: '#e2cb55' }
];

export const pestPlanTemplates: Record<PestType, PestPlanTemplate> = {
  松材线虫病: {
    target: '压缩疫点范围，清除传播源，阻断松褐天牛等媒介昆虫扩散。',
    methods: ['疫木定位与分区清理', '伐桩剥皮或药剂封闭处理', '媒介昆虫诱捕与重点区域复查'],
    treatment: ['疫木粉碎或集中无害化处理', '绿色威雷诱捕器', '必要时使用低容量精准施药'],
    staffAndEquipment: '8-12 人清理队、油锯 4 台、粉碎设备 1 套、无人机 1 架',
    cautions: ['疫木运输全程覆盖并限定路线', '伐桩高度控制在 5 厘米以内并及时封闭处理']
  },
  桉树病虫害: {
    target: '隔离病株并降低虫口密度，保护健康桉树冠层和新生枝叶。',
    methods: ['病株隔离与样株标记', '诱捕监测加密', '生物防治优先，必要时精准施药'],
    treatment: ['释放赤眼蜂或使用白僵菌制剂', '悬挂专用诱捕器', '选用登记药剂进行点状喷施'],
    staffAndEquipment: '6-8 人防治组、诱捕器 24 套、植保无人机 1 架、样本箱 2 套',
    cautions: ['优先选择低风速时段开展植保作业', '保留对照样区并记录诱捕量和叶片恢复情况']
  },
  其他虫害: {
    target: '控制虫口密度并恢复林分健康，避免形成连续受害斑块。',
    methods: ['加密巡测与样本复核', '清除重度受害枝株', '生物、物理和精准施药综合防治'],
    treatment: ['信息素诱捕', '天敌昆虫或微生物制剂', '低风险登记药剂局部处理'],
    staffAndEquipment: '4-8 人综合防治组、诱捕器 16 套、背负式喷雾器 4 台',
    cautions: ['先完成害虫种类复核再确定药剂', '避免在水源地和花期区域进行大面积喷施']
  }
};

export const pestDisposalRecords: Record<string, PestDisposalRecord[]> = {
  'BC-260710-001': [
    { time: '14:26', action: 'AI 预警', operator: '巡林一号无人机', detail: '识别松冠枯黄聚集区，模型置信度 96.4%。' }
  ],
  'BC-260710-002': [
    { time: '13:52', action: 'AI 预警', operator: '白鹭溪 AI 摄像机', detail: '识别叶片早期虫害特征并关联诱捕监测数据。' },
    { time: '14:08', action: '人工确认', operator: '森防站值守员', detail: '样株照片复核通过，进入防治方案准备阶段。' }
  ],
  'BC-260710-003': [
    { time: '12:44', action: 'AI 预警', operator: '巡林二号无人机', detail: '识别山脊区域枯死木聚集。' },
    { time: '13:20', action: '开始处置', operator: '有害生物防治队', detail: '清理队携油锯与粉碎设备进入冷杉坪西侧。' }
  ],
  'BC-260710-004': [
    { time: '11:36', action: 'AI 预警', operator: '药香谷固定摄像机', detail: '识别轻度叶片异常。' },
    { time: '12:12', action: '处置完成', operator: '经济林管护组', detail: '完成生物制剂处理并设置 7 天复查任务。' }
  ],
  'BC-260710-005': [
    { time: '10:58', action: 'AI 预警', operator: '南岭多光谱无人机', detail: '冠层失绿斑块超过高风险阈值。' }
  ],
  'BC-260710-006': [
    { time: '09:42', action: '监测预警', operator: '翠屏坡诱捕监测点', detail: '虫口密度连续两次超过常态阈值。' },
    { time: '10:16', action: '人工确认', operator: '森防站值守员', detail: '现场样本确认存在中度食叶虫害。' }
  ]
};

export const pestTrendStats = {
  labels: ['07-04', '07-05', '07-06', '07-07', '07-08', '07-09', '07-10'],
  alertCount: [4, 5, 7, 6, 9, 11, 14],
  highRiskCount: [1, 1, 2, 2, 3, 3, 4],
  affectedArea: [312, 326, 351, 368, 402, 436, 482]
};

export const regionRiskRanks = [
  { region: '云杉谷北坡', score: 96, area: 126.8 },
  { region: '冷杉坪西侧', score: 91, area: 96.2 },
  { region: '南岭试验林', score: 88, area: 73.4 },
  { region: '白鹭溪桉树林', score: 72, area: 84.5 },
  { region: '翠屏坡混交林', score: 66, area: 58.1 }
];

export const pestMonitorDevices: PestMonitorDevice[] = [
  { id: 'DEV-P01', name: '巡林一号无人机', type: '多光谱无人机', location: '云杉谷航线', status: '巡航中', lastSeen: '刚刚' },
  { id: 'DEV-P02', name: '白鹭溪 AI 摄像机', type: '可见光摄像机', location: '白鹭溪 7 号小班', status: '在线', lastSeen: '12 秒前' },
  { id: 'DEV-P03', name: '南岭孢子监测仪', type: '孢子监测', location: '南岭试验林', status: '在线', lastSeen: '1 分钟前' },
  { id: 'DEV-P04', name: '冷杉坪诱捕点', type: '虫情测报灯', location: '冷杉坪西侧', status: '待命', lastSeen: '4 分钟前' },
  { id: 'DEV-P05', name: '药香谷固定摄像机', type: 'AI 摄像机', location: '药香谷东缘', status: '在线', lastSeen: '36 秒前' },
  { id: 'DEV-P06', name: '翠屏坡 AI 摄像机', type: '可见光摄像机', location: '翠屏坡林缘', status: '离线', lastSeen: '27 分钟前' }
];
