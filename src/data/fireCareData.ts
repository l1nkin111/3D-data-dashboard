export type FireAlertLevel = '一级' | '二级' | '三级';

export type FireAlertStatus = '待派单' | '已指派' | '处置中' | '已反馈';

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

export type FireAlert = {
  id: string;
  level: FireAlertLevel;
  type: string;
  location: string;
  time: string;
  status: FireAlertStatus;
  deviceName: string;
  confidence: number;
  temperature: number;
  coord: MapCoord;
  box: DetectionBox;
  detail: string;
  teamId: string;
};

export type MonitorPoint = {
  id: string;
  name: string;
  type: 'AI云台' | '热成像塔' | '无人机' | '卡口';
  location: string;
  status: '在线' | '巡航中' | '待命';
  coverage: number;
  coord: MapCoord;
};

export type EmergencyTeam = {
  id: string;
  name: string;
  leader: string;
  members: number;
  vehicles: number;
  status: '待命' | '出动' | '处置中';
  eta: string;
  location: string;
  coord: MapCoord;
};

export type WaterPoint = {
  id: string;
  name: string;
  capacity: string;
  distance: string;
  status: '可用' | '补水中';
  coord: MapCoord;
};

export type MaterialPoint = {
  id: string;
  name: string;
  items: string;
  readiness: number;
  coord: MapCoord;
};

export type WeatherInfo = {
  temperature: string;
  humidity: string;
  windDirection: string;
  windSpeed: string;
  visibility: string;
  riskNote: string;
};

export type DisposalRecord = {
  time: string;
  action: string;
  operator: string;
  detail: string;
};

export type FireRiskTrend = {
  labels: string[];
  riskIndex: number[];
  alertCount: number[];
};

export type EmergencyPlan = {
  routeName: string;
  distance: string;
  eta: string;
  path: MapCoord[];
  water: string;
  materials: string[];
  terrain: string;
  weather: string;
  resources: string[];
  steps: string[];
};

export const fireAlerts: FireAlert[] = [
  {
    id: 'FH-260709-001',
    level: '一级',
    type: 'AI烟火识别',
    location: '云杉谷二号小班北坡',
    time: '14:42:18',
    status: '待派单',
    deviceName: '溪谷热成像塔 FT-02',
    confidence: 96.8,
    temperature: 57.4,
    coord: { x: 48, y: 38 },
    box: { left: 52, top: 22, width: 30, height: 28 },
    detail: '连续 3 帧识别到浅灰烟羽与热源，距离林缘约 420 米，建议优先派单复核。',
    teamId: 'TEAM-01'
  },
  {
    id: 'FH-260709-002',
    level: '二级',
    type: '可见光烟雾',
    location: '白鹭溪入口防火道',
    time: '14:36:05',
    status: '已指派',
    deviceName: '白鹭溪 AI 云台 VC-07',
    confidence: 88.3,
    temperature: 43.2,
    coord: { x: 62, y: 58 },
    box: { left: 18, top: 18, width: 34, height: 32 },
    detail: '道路转弯处出现短时烟雾，系统已联动附近卡口核验车辆通行记录。',
    teamId: 'TEAM-02'
  },
  {
    id: 'FH-260709-003',
    level: '二级',
    type: '热成像火源',
    location: '冷杉坪四号小班西侧',
    time: '14:27:44',
    status: '处置中',
    deviceName: '北坡瞭望塔 FT-01',
    confidence: 91.5,
    temperature: 49.8,
    coord: { x: 30, y: 50 },
    box: { left: 42, top: 36, width: 24, height: 22 },
    detail: '热源位于山脊背风侧，地面队伍已到达防火道 K2+100。',
    teamId: 'TEAM-03'
  },
  {
    id: 'FH-260709-004',
    level: '三级',
    type: '疑似烟点复核',
    location: '药香谷作业区东缘',
    time: '14:10:31',
    status: '已反馈',
    deviceName: '巡鹰 03 无人机',
    confidence: 76.9,
    temperature: 32.6,
    coord: { x: 72, y: 72 },
    box: { left: 60, top: 34, width: 20, height: 20 },
    detail: '无人机复核为林下作业扬尘，已记录归档。',
    teamId: 'TEAM-02'
  },
  {
    id: 'FH-260709-005',
    level: '一级',
    type: '火源管控告警',
    location: '南岭综合塔东南 1.2km',
    time: '13:58:26',
    status: '待派单',
    deviceName: '南岭综合塔 FT-03',
    confidence: 94.2,
    temperature: 51.9,
    coord: { x: 78, y: 33 },
    box: { left: 30, top: 26, width: 28, height: 26 },
    detail: '疑似野外用火点位接近林缘，风向将烟羽推向东南坡面。',
    teamId: 'TEAM-01'
  },
  {
    id: 'FH-260709-006',
    level: '三级',
    type: '烟雾误报观察',
    location: '翠屏坡七号小班林缘',
    time: '13:41:12',
    status: '已反馈',
    deviceName: '翠屏坡卡口 VC-11',
    confidence: 69.4,
    temperature: 29.7,
    coord: { x: 36, y: 74 },
    box: { left: 46, top: 48, width: 22, height: 20 },
    detail: '云影与水汽造成短时误报，设备模型已加入本地样本复训队列。',
    teamId: 'TEAM-04'
  }
];

export const monitorPoints: MonitorPoint[] = [
  { id: 'MP-01', name: '溪谷热成像塔', type: '热成像塔', location: '云杉谷', status: '在线', coverage: 94, coord: { x: 46, y: 36 } },
  { id: 'MP-02', name: '白鹭溪 AI 云台', type: 'AI云台', location: '白鹭溪入口', status: '在线', coverage: 91, coord: { x: 60, y: 57 } },
  { id: 'MP-03', name: '巡鹰 03', type: '无人机', location: '药香谷航线', status: '巡航中', coverage: 88, coord: { x: 70, y: 68 } },
  { id: 'MP-04', name: '南岭综合塔', type: '热成像塔', location: '南岭', status: '在线', coverage: 89, coord: { x: 80, y: 32 } },
  { id: 'MP-05', name: '翠屏坡卡口', type: '卡口', location: '西南林缘', status: '待命', coverage: 76, coord: { x: 34, y: 75 } }
];

export const emergencyTeams: EmergencyTeam[] = [
  { id: 'TEAM-01', name: '森林消防一中队', leader: '周海', members: 12, vehicles: 3, status: '待命', eta: '8 分钟', location: '北坡营房', coord: { x: 24, y: 30 } },
  { id: 'TEAM-02', name: '白鹭溪半专业队', leader: '林越', members: 8, vehicles: 2, status: '出动', eta: '6 分钟', location: '白鹭溪防火站', coord: { x: 56, y: 62 } },
  { id: 'TEAM-03', name: '冷杉坪巡护队', leader: '陈岚', members: 6, vehicles: 1, status: '处置中', eta: '现场', location: 'K2+100 防火道', coord: { x: 28, y: 52 } },
  { id: 'TEAM-04', name: '无人机侦察组', leader: '许清', members: 4, vehicles: 1, status: '待命', eta: '5 分钟', location: '综合指挥站', coord: { x: 50, y: 78 } }
];

export const waterPoints: WaterPoint[] = [
  { id: 'WP-01', name: '白鹭溪取水点', capacity: '180 m3', distance: '2.1 km', status: '可用', coord: { x: 58, y: 64 } },
  { id: 'WP-02', name: '北坡蓄水池', capacity: '96 m3', distance: '1.4 km', status: '可用', coord: { x: 34, y: 28 } },
  { id: 'WP-03', name: '药香谷水塘', capacity: '72 m3', distance: '3.6 km', status: '补水中', coord: { x: 74, y: 70 } }
];

export const materialPoints: MaterialPoint[] = [
  { id: 'MT-01', name: '北坡物资库', items: '风力灭火机 18 台 / 水带 1.6 km', readiness: 96, coord: { x: 22, y: 32 } },
  { id: 'MT-02', name: '白鹭溪前置仓', items: '背负式水枪 12 套 / 油锯 6 台', readiness: 89, coord: { x: 55, y: 60 } },
  { id: 'MT-03', name: '综合指挥站', items: '无人机 3 架 / 中继电台 8 部', readiness: 92, coord: { x: 48, y: 80 } }
];

export const weatherInfo: WeatherInfo = {
  temperature: '31.6℃',
  humidity: '38%',
  windDirection: '西北风',
  windSpeed: '4.8 m/s',
  visibility: '9.2 km',
  riskNote: '午后湿度偏低，西北风会推动火势向东南坡蔓延。'
};

export const disposalRecords: Record<string, DisposalRecord[]> = {
  'FH-260709-001': [
    { time: '14:42', action: 'AI告警', operator: '溪谷热成像塔', detail: '烟火模型置信度 96.8%，自动进入一级告警。' }
  ],
  'FH-260709-002': [
    { time: '14:36', action: 'AI告警', operator: '白鹭溪 AI 云台', detail: '识别防火道转弯处烟雾，联动卡口复核。' },
    { time: '14:38', action: '已指派', operator: '指挥中心', detail: '派发至白鹭溪半专业队，预计 6 分钟抵达。' }
  ],
  'FH-260709-003': [
    { time: '14:27', action: 'AI告警', operator: '北坡瞭望塔', detail: '热源位于冷杉坪西侧山脊。' },
    { time: '14:31', action: '现场反馈', operator: '冷杉坪巡护队', detail: '队伍已到达 K2+100 防火道，正在铺设水带。' }
  ],
  'FH-260709-004': [
    { time: '14:10', action: 'AI告警', operator: '巡鹰 03 无人机', detail: '无人机图像识别到疑似烟点。' },
    { time: '14:18', action: '已反馈', operator: '无人机侦察组', detail: '复核为林下作业扬尘，解除告警。' }
  ],
  'FH-260709-005': [
    { time: '13:58', action: 'AI告警', operator: '南岭综合塔', detail: '识别到疑似野外用火点位。' }
  ],
  'FH-260709-006': [
    { time: '13:41', action: 'AI告警', operator: '翠屏坡卡口', detail: '可见光模型短时触发。' },
    { time: '13:49', action: '已反馈', operator: '综合指挥站', detail: '复核为云影与水汽，已关闭事件。' }
  ]
};

export const fireRiskTrend: FireRiskTrend = {
  labels: ['07-03', '07-04', '07-05', '07-06', '07-07', '07-08', '07-09'],
  riskIndex: [42, 48, 55, 63, 68, 71, 79],
  alertCount: [3, 4, 5, 6, 7, 8, 12]
};

export const fireRiskStats = [
  { name: '一级火险', value: 12 },
  { name: '二级火险', value: 18 },
  { name: '三级火险', value: 24 },
  { name: '四级火险', value: 9 },
  { name: '五级火险', value: 4 }
];

export const efficiencyRanks = [
  { team: '白鹭溪半专业队', response: 4.8, score: 96 },
  { team: '森林消防一中队', response: 5.6, score: 92 },
  { team: '无人机侦察组', response: 6.1, score: 89 },
  { team: '冷杉坪巡护队', response: 7.4, score: 84 }
];

export const emergencyPlans: Record<string, EmergencyPlan> = {
  'FH-260709-001': {
    routeName: '北坡营房 -> K1+800 防火道 -> 云杉谷北坡',
    distance: '4.6 km',
    eta: '8 分钟',
    path: [
      { x: 24, y: 30 },
      { x: 34, y: 32 },
      { x: 42, y: 36 },
      { x: 48, y: 38 }
    ],
    water: '北坡蓄水池优先，白鹭溪取水点作为二次补水。',
    materials: ['风力灭火机 8 台', '背负式水枪 6 套', '中继电台 4 部', '无人机热成像复核 1 架次'],
    terrain: '北坡针阔混交林，坡度约 18°，防火道可通行小型消防车。',
    weather: '西北风 4.8 m/s，扑救队伍从上风侧接近，阻断东南向蔓延。',
    resources: ['北坡物资库', '北坡蓄水池', '溪谷热成像塔', '无人机侦察组'],
    steps: ['热成像复核火点边界', '一中队沿 K1+800 进入', '白鹭溪前置仓同步调水带', '无人机每 3 分钟回传火线变化']
  },
  'FH-260709-002': {
    routeName: '白鹭溪防火站 -> 溪口桥 -> 防火道转弯处',
    distance: '2.3 km',
    eta: '6 分钟',
    path: [
      { x: 56, y: 62 },
      { x: 60, y: 60 },
      { x: 62, y: 58 }
    ],
    water: '白鹭溪取水点距现场 700 米，可快速补水。',
    materials: ['背负式水枪 4 套', '水带 400 米', '油锯 2 台'],
    terrain: '道路边坡灌草混生，车辆可直达火点下方。',
    weather: '西北风带来轻微侧风，先清理路侧可燃物。',
    resources: ['白鹭溪取水点', '白鹭溪前置仓', '白鹭溪 AI 云台'],
    steps: ['半专业队到达防火道弯点', '封控上下行车辆', '取水点连续补水', '云台持续监测烟羽变化']
  },
  'FH-260709-003': {
    routeName: 'K2+100 防火道 -> 冷杉坪西侧山脊',
    distance: '1.8 km',
    eta: '现场处置',
    path: [
      { x: 28, y: 52 },
      { x: 30, y: 50 }
    ],
    water: '北坡蓄水池作为补水点，建议铺设 600 米水带。',
    materials: ['水带 600 米', '风力灭火机 6 台', '便携油锯 2 台'],
    terrain: '山脊背风侧，坡面碎石较多，人员需分组推进。',
    weather: '风速中等，先守住山脊线再处理余火。',
    resources: ['冷杉坪巡护队', '北坡蓄水池', '北坡瞭望塔'],
    steps: ['山脊线建立隔离带', '热成像确认火源范围', '两组人员分段清理余火', '回传现场照片并复核']
  },
  'FH-260709-004': {
    routeName: '综合指挥站 -> 药香谷巡航点',
    distance: '3.2 km',
    eta: '5 分钟',
    path: [
      { x: 48, y: 80 },
      { x: 60, y: 76 },
      { x: 72, y: 72 }
    ],
    water: '药香谷水塘补水中，仅作为备用。',
    materials: ['无人机 1 架', '手持终端 4 台', '警戒锥 12 个'],
    terrain: '林下经济作业区，道路开阔，可优先无人机复核。',
    weather: '可见度良好，适合低空巡查。',
    resources: ['综合指挥站', '药香谷水塘', '巡鹰 03'],
    steps: ['无人机低空复核', '通知作业队暂停扬尘作业', '卡口核验车辆', '完成误报归档']
  },
  'FH-260709-005': {
    routeName: '北坡营房 -> 南岭防火道 -> 东南坡林缘',
    distance: '5.4 km',
    eta: '11 分钟',
    path: [
      { x: 24, y: 30 },
      { x: 48, y: 28 },
      { x: 66, y: 30 },
      { x: 78, y: 33 }
    ],
    water: '白鹭溪取水点作远端补水，建议车辆携带初始水源。',
    materials: ['风力灭火机 10 台', '阻燃拍 20 把', '移动中继 1 套'],
    terrain: '东南坡林缘可燃物连续，需优先控制火源外围。',
    weather: '西北风会推动烟羽越过坡面，行动从上风侧展开。',
    resources: ['森林消防一中队', '南岭综合塔', '移动中继车'],
    steps: ['同步无人机侦察火线', '一中队沿南岭防火道进入', '开设临时隔离带', '核查人为火源并取证']
  },
  'FH-260709-006': {
    routeName: '综合指挥站 -> 翠屏坡卡口',
    distance: '2.7 km',
    eta: '7 分钟',
    path: [
      { x: 48, y: 80 },
      { x: 40, y: 78 },
      { x: 36, y: 74 }
    ],
    water: '无需启动取水点，仅保留白鹭溪取水点备勤。',
    materials: ['手持热成像 1 台', '移动终端 2 台'],
    terrain: '林缘低缓坡，车行道路可达。',
    weather: '水汽较重，可能触发可见光误报。',
    resources: ['翠屏坡卡口', '综合指挥站', '无人机侦察组'],
    steps: ['现场复核烟点', '校正模型阈值', '上传样本', '关闭事件并归档']
  }
};
