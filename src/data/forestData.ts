export type LayerId = 'forest' | 'fire' | 'patrol' | 'resource';

export type AlertLevel = '高' | '中' | '低';

export type Coord = {
  x: number;
  z: number;
};

export type Compartment = {
  id: string;
  name: string;
  species: string;
  age: number;
  area: number;
  ownership: string;
  stock: number;
  carbon: number;
  health: number;
  coord: Coord;
  polygon: Coord[];
};

export type AlertEvent = {
  id: string;
  type: string;
  time: string;
  location: string;
  level: AlertLevel;
  status: '待派单' | '处理中' | '已复核';
  targetId: string;
  coord: Coord;
  detail: string;
};

export type Device = {
  id: string;
  type: '视频监控' | '无人机' | '机器狗' | '林机装备';
  name: string;
  location: string;
  status: '在线' | '巡航中' | '待命' | '离线';
  battery: number;
  signal: number;
  coord: Coord;
};

export type IndustryProduct = {
  name: string;
  area: number;
  output: number;
  revenue: number;
  trend: number[];
};

export type CoreMetric = {
  id: string;
  name: string;
  value: number;
  unit: string;
  change: string;
  tone: 'green' | 'cyan' | 'amber' | 'red';
};

export const layers: Array<{ id: LayerId; name: string; desc: string }> = [
  { id: 'forest', name: '林地', desc: '小班边界、资源斑块' },
  { id: 'fire', name: '防火', desc: '火险点、瞭望塔、告警' },
  { id: 'patrol', name: '巡护', desc: '巡护轨迹、队伍位置' },
  { id: 'resource', name: '资源', desc: '蓄积、碳汇、产业点位' }
];

export const forestBoundary: Coord[] = [
  { x: -116, z: -10 },
  { x: -96, z: -58 },
  { x: -48, z: -84 },
  { x: 20, z: -78 },
  { x: 86, z: -46 },
  { x: 112, z: 8 },
  { x: 74, z: 56 },
  { x: 8, z: 76 },
  { x: -66, z: 64 },
  { x: -118, z: 28 }
];

export const compartments: Compartment[] = [
  {
    id: 'A01',
    name: '青松岭一号小班',
    species: '马尾松 / 杉木',
    age: 24,
    area: 418.6,
    ownership: '国有林场',
    stock: 12.8,
    carbon: 6.82,
    health: 96,
    coord: { x: -70, z: -32 },
    polygon: [
      { x: -105, z: -8 },
      { x: -90, z: -50 },
      { x: -45, z: -64 },
      { x: -36, z: -20 },
      { x: -72, z: 0 }
    ]
  },
  {
    id: 'A02',
    name: '云杉谷二号小班',
    species: '云杉 / 华山松',
    age: 31,
    area: 356.4,
    ownership: '国有林场',
    stock: 15.1,
    carbon: 7.36,
    health: 92,
    coord: { x: -20, z: -48 },
    polygon: [
      { x: -45, z: -64 },
      { x: 10, z: -70 },
      { x: 26, z: -30 },
      { x: -8, z: -8 },
      { x: -36, z: -20 }
    ]
  },
  {
    id: 'A03',
    name: '银杏湾三号小班',
    species: '银杏 / 栎类',
    age: 18,
    area: 296.2,
    ownership: '国有林场',
    stock: 8.7,
    carbon: 4.19,
    health: 89,
    coord: { x: 48, z: -38 },
    polygon: [
      { x: 10, z: -70 },
      { x: 72, z: -46 },
      { x: 92, z: -4 },
      { x: 30, z: -6 },
      { x: 26, z: -30 }
    ]
  },
  {
    id: 'B01',
    name: '冷杉坪四号小班',
    species: '冷杉 / 红桦',
    age: 43,
    area: 512.9,
    ownership: '国有林场',
    stock: 19.3,
    carbon: 9.74,
    health: 94,
    coord: { x: -52, z: 20 },
    polygon: [
      { x: -105, z: -8 },
      { x: -72, z: 0 },
      { x: -36, z: -20 },
      { x: -16, z: 24 },
      { x: -54, z: 54 },
      { x: -104, z: 28 }
    ]
  },
  {
    id: 'B02',
    name: '白鹭溪五号小班',
    species: '水杉 / 香樟',
    age: 16,
    area: 273.8,
    ownership: '国有林场',
    stock: 7.2,
    carbon: 3.58,
    health: 91,
    coord: { x: 6, z: 18 },
    polygon: [
      { x: -36, z: -20 },
      { x: -8, z: -8 },
      { x: 30, z: -6 },
      { x: 36, z: 32 },
      { x: -8, z: 48 },
      { x: -16, z: 24 }
    ]
  },
  {
    id: 'B03',
    name: '栎香台六号小班',
    species: '栎类 / 楠木',
    age: 29,
    area: 344.7,
    ownership: '国有林场',
    stock: 11.6,
    carbon: 5.61,
    health: 88,
    coord: { x: 68, z: 18 },
    polygon: [
      { x: 30, z: -6 },
      { x: 92, z: -4 },
      { x: 88, z: 42 },
      { x: 38, z: 58 },
      { x: 36, z: 32 }
    ]
  },
  {
    id: 'C01',
    name: '翠屏坡七号小班',
    species: '毛竹 / 杉木',
    age: 12,
    area: 228.5,
    ownership: '国有林场',
    stock: 6.4,
    carbon: 3.12,
    health: 97,
    coord: { x: -24, z: 56 },
    polygon: [
      { x: -54, z: 54 },
      { x: -8, z: 48 },
      { x: 12, z: 70 },
      { x: -36, z: 74 },
      { x: -74, z: 62 }
    ]
  },
  {
    id: 'C02',
    name: '药香谷八号小班',
    species: '杜仲 / 黄精林下套种',
    age: 21,
    area: 319.6,
    ownership: '国有林场',
    stock: 9.8,
    carbon: 4.87,
    health: 93,
    coord: { x: 34, z: 58 },
    polygon: [
      { x: -8, z: 48 },
      { x: 36, z: 32 },
      { x: 88, z: 42 },
      { x: 62, z: 66 },
      { x: 12, z: 70 }
    ]
  }
];

export const roads: Coord[][] = [
  [
    { x: -104, z: 16 },
    { x: -66, z: 8 },
    { x: -28, z: 4 },
    { x: 16, z: -4 },
    { x: 78, z: -2 },
    { x: 108, z: 12 }
  ],
  [
    { x: -76, z: -48 },
    { x: -38, z: -28 },
    { x: -10, z: 12 },
    { x: 12, z: 54 }
  ],
  [
    { x: 38, z: -56 },
    { x: 42, z: -14 },
    { x: 54, z: 20 },
    { x: 62, z: 58 }
  ]
];

export const waterways: Coord[][] = [
  [
    { x: -92, z: -18 },
    { x: -52, z: -2 },
    { x: -18, z: 16 },
    { x: 26, z: 22 },
    { x: 84, z: 34 }
  ],
  [
    { x: -12, z: -62 },
    { x: 0, z: -38 },
    { x: -4, z: -4 },
    { x: -24, z: 46 }
  ]
];

export const fireTowers = [
  { id: 'FT-01', name: '北坡瞭望塔', coord: { x: -78, z: 4 }, coverage: 94 },
  { id: 'FT-02', name: '溪谷热成像塔', coord: { x: 4, z: -18 }, coverage: 91 },
  { id: 'FT-03', name: '南岭综合塔', coord: { x: 70, z: 8 }, coverage: 88 }
];

export const patrolRoutes = [
  {
    id: 'R-1',
    name: '晨巡东线',
    progress: 76,
    points: [
      { x: -96, z: 22 },
      { x: -54, z: 34 },
      { x: -10, z: 40 },
      { x: 38, z: 54 },
      { x: 76, z: 42 }
    ]
  },
  {
    id: 'R-2',
    name: '防火北线',
    progress: 63,
    points: [
      { x: -88, z: -36 },
      { x: -46, z: -44 },
      { x: 4, z: -54 },
      { x: 54, z: -38 },
      { x: 96, z: -8 }
    ]
  }
];

export const resourcePoints = [
  { id: 'RS-01', name: '固定样地 01', coord: { x: -58, z: -26 }, value: '蓄积 12.8万m³' },
  { id: 'RS-02', name: '碳汇样地 02', coord: { x: 16, z: 18 }, value: '碳汇 4.87万吨' },
  { id: 'RS-03', name: '林下经济基地', coord: { x: 44, z: 56 }, value: '黄精 1620亩' },
  { id: 'RS-04', name: '水源涵养监测', coord: { x: -18, z: 44 }, value: '涵养 91%' }
];

export const alerts: AlertEvent[] = [
  {
    id: 'AL-260708-01',
    type: '火险热源',
    time: '15:42',
    location: '云杉谷二号小班北缘',
    level: '高',
    status: '处理中',
    targetId: 'A02',
    coord: { x: -4, z: -36 },
    detail: '热成像温差 7.6℃，已派巡护无人机复核。'
  },
  {
    id: 'AL-260708-02',
    type: '边界入侵',
    time: '15:28',
    location: '冷杉坪四号小班西侧',
    level: '中',
    status: '待派单',
    targetId: 'B01',
    coord: { x: -86, z: 18 },
    detail: '围栏震动与视频识别同时触发，建议安排地面核查。'
  },
  {
    id: 'AL-260708-03',
    type: '设备离线',
    time: '15:12',
    location: '南岭综合塔',
    level: '中',
    status: '处理中',
    targetId: 'FT-03',
    coord: { x: 70, z: 8 },
    detail: '光伏供电波动，备用链路保持在线。'
  },
  {
    id: 'AL-260708-04',
    type: '病虫害疑似',
    time: '14:56',
    location: '栎香台六号小班',
    level: '低',
    status: '已复核',
    targetId: 'B03',
    coord: { x: 62, z: 22 },
    detail: '无人机多光谱识别为局部叶片失水，已纳入观察。'
  },
  {
    id: 'AL-260708-05',
    type: '水位异常',
    time: '14:33',
    location: '白鹭溪水源监测点',
    level: '低',
    status: '已复核',
    targetId: 'B02',
    coord: { x: -12, z: 18 },
    detail: '溪流流量短时上涨，未超过防汛阈值。'
  },
  {
    id: 'AL-260708-06',
    type: '巡护偏航',
    time: '14:19',
    location: '防火北线 K3+600',
    level: '中',
    status: '处理中',
    targetId: 'R-2',
    coord: { x: 34, z: -42 },
    detail: '巡护车辆偏离计划路线 310 米，已自动提醒。'
  }
];

export const devices: Device[] = [
  {
    id: 'DV-001',
    type: '视频监控',
    name: '溪谷 AI 云台',
    location: '白鹭溪入口',
    status: '在线',
    battery: 100,
    signal: 96,
    coord: { x: -14, z: 20 }
  },
  {
    id: 'DV-002',
    type: '无人机',
    name: '巡鹰 03',
    location: '云杉谷航线',
    status: '巡航中',
    battery: 68,
    signal: 91,
    coord: { x: -6, z: -34 }
  },
  {
    id: 'DV-003',
    type: '机器狗',
    name: '山巡 K9-02',
    location: '冷杉坪步道',
    status: '待命',
    battery: 83,
    signal: 87,
    coord: { x: -72, z: 18 }
  },
  {
    id: 'DV-004',
    type: '林机装备',
    name: '履带抚育机 07',
    location: '药香谷作业区',
    status: '在线',
    battery: 74,
    signal: 82,
    coord: { x: 46, z: 58 }
  }
];

export const coreMetrics: CoreMetric[] = [
  { id: 'coverage', name: '覆盖率', value: 87.6, unit: '%', change: '+1.8%', tone: 'green' },
  { id: 'stock', name: '蓄积量', value: 91.7, unit: '万m³', change: '+3.2%', tone: 'cyan' },
  { id: 'alerts', name: '告警数', value: 18, unit: '件', change: '-6', tone: 'red' },
  { id: 'patrol', name: '巡护率', value: 94.2, unit: '%', change: '+2.4%', tone: 'green' },
  { id: 'carbon', name: '碳汇总值', value: 45.9, unit: '万吨', change: '+4.1%', tone: 'cyan' },
  { id: 'industry', name: '产业指标', value: 1268, unit: '万元', change: '+12.6%', tone: 'amber' }
];

export const industryProducts: IndustryProduct[] = [
  { name: '黄精', area: 1620, output: 486, revenue: 328, trend: [42, 48, 57, 63, 82, 91] },
  { name: '林下菌菇', area: 980, output: 312, revenue: 276, trend: [28, 35, 39, 52, 66, 74] },
  { name: '油茶', area: 2310, output: 428, revenue: 384, trend: [56, 62, 67, 72, 80, 96] },
  { name: '杜仲', area: 1260, output: 205, revenue: 156, trend: [20, 26, 31, 40, 48, 52] },
  { name: '林蜂', area: 760, output: 118, revenue: 124, trend: [18, 22, 28, 36, 40, 46] }
];

export const monthlyCarbon = [31.8, 33.4, 35.2, 36.9, 38.1, 39.6, 41.8, 43.2, 45.9];
export const patrolCompletion = [82, 86, 84, 90, 92, 94, 93, 95, 94];
