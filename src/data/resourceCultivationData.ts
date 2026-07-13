export type CultivationGoal = '提质增效' | '森林抚育' | '更新改造' | '生态修复';
export type ProjectType = '采伐' | '人工造林' | '抚育' | '修复';
export type ProjectStatus = '计划中' | '实施中' | '待验收' | '已完成';

export type ForestPlot = {
  id: string;
  forestClass: string;
  region: string;
  species: string;
  age: number;
  area: number;
  closure: number;
  stock: number;
  slope: number;
  siteQuality: string;
  health: '健康' | '亚健康' | '需修复';
  history: string[];
  x: number;
  y: number;
  shape: string;
};

export type Recommendation = {
  id: string;
  title: string;
  score: number;
  measures: string[];
  basis: string;
  season: string;
  areaRate: number;
  investmentRate: number;
  duration: string;
  risk: string;
  effect: string;
};

export type ForestryProject = {
  id: string;
  name: string;
  type: ProjectType;
  region: string;
  owner: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  plannedArea: number;
  completedArea: number;
  budget: number;
  progress: number;
  node: string;
  contractor: string;
  records: string[];
  funds: string[];
  acceptance: string[];
};

export type NurseryMetric = {
  id: 'temperature' | 'humidity' | 'light' | 'soilTemperature' | 'soilMoisture';
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  trend: number[];
};

export type NurseryAlert = {
  id: string;
  greenhouseId: string;
  metricId: NurseryMetric['id'];
  time: string;
  title: string;
  value: string;
  note: string;
};

export type Greenhouse = {
  id: string;
  name: string;
  zone: string;
  device: string;
  camera: string;
  sampleTime: string;
  online: boolean;
  metrics: NurseryMetric[];
};

export const forestPlots: ForestPlot[] = [
  { id: 'A-03-12', forestClass: '青松林班', region: '北岭片区', species: '油松', age: 26, area: 36.8, closure: 0.82, stock: 4280, slope: 18, siteQuality: 'Ⅱ级', health: '亚健康', history: ['2022 春季补植 4.2 公顷', '2024 松土除草 18.0 公顷'], x: 23, y: 25, shape: '10% 6%, 87% 0, 100% 72%, 34% 100%, 0 61%' },
  { id: 'A-04-07', forestClass: '青松林班', region: '北岭片区', species: '落叶松', age: 19, area: 28.4, closure: 0.91, stock: 3610, slope: 12, siteQuality: 'Ⅰ级', health: '健康', history: ['2023 透光伐 8.0 公顷', '2025 有害生物普查'], x: 48, y: 18, shape: '8% 8%, 75% 0, 100% 40%, 78% 100%, 6% 84%, 0 33%' },
  { id: 'B-01-05', forestClass: '白桦林班', region: '东河片区', species: '白桦', age: 31, area: 42.6, closure: 0.68, stock: 4920, slope: 24, siteQuality: 'Ⅱ级', health: '健康', history: ['2021 抚育间伐 12.5 公顷', '2024 林下可燃物清理'], x: 72, y: 29, shape: '18% 0, 89% 8%, 100% 70%, 62% 100%, 0 80%, 8% 31%' },
  { id: 'B-02-16', forestClass: '白桦林班', region: '东河片区', species: '栎类', age: 43, area: 31.2, closure: 0.76, stock: 5070, slope: 28, siteQuality: 'Ⅲ级', health: '需修复', history: ['2023 风折木清理 3.1 公顷', '2025 水土流失调查'], x: 35, y: 61, shape: '0 20%, 63% 0, 100% 32%, 83% 100%, 16% 87%' },
  { id: 'C-06-09', forestClass: '云杉林班', region: '南坡片区', species: '云杉', age: 17, area: 25.9, closure: 0.88, stock: 2890, slope: 15, siteQuality: 'Ⅰ级', health: '亚健康', history: ['2024 幼林抚育 15.0 公顷', '2025 生长量复测'], x: 63, y: 67, shape: '12% 0, 88% 12%, 100% 64%, 64% 100%, 0 75%, 5% 27%' },
  { id: 'C-07-03', forestClass: '云杉林班', region: '南坡片区', species: '樟子松', age: 8, area: 18.7, closure: 0.55, stock: 980, slope: 9, siteQuality: 'Ⅱ级', health: '健康', history: ['2022 人工造林 18.7 公顷', '2025 成活率复核 93%'], x: 82, y: 72, shape: '20% 0, 88% 7%, 100% 74%, 49% 100%, 0 66%, 7% 21%' }
];

const planTemplates: Record<CultivationGoal, Omit<Recommendation, 'id' | 'score'>[]> = {
  提质增效: [
    { title: '目标树经营方案', measures: ['标记目标树与干扰木', '分区择伐并保留母树', '林地剩余物归集'], basis: '郁闭度偏高，立地条件良好，具备目标树培育基础。', season: '2026 年 10-11 月', areaRate: 0.72, investmentRate: 0.46, duration: '45 天', risk: '机械作业可能损伤保留木', effect: '年均蓄积生长率预计提升 8%-12%' },
    { title: '结构优化方案', measures: ['小强度间伐', '林窗补植乡土阔叶树', '连续三年生长监测'], basis: '纯林结构单一，需增强混交度与稳定性。', season: '2027 年 3-4 月', areaRate: 0.58, investmentRate: 0.62, duration: '60 天', risk: '补植苗木存在缓苗期', effect: '形成针阔混交结构，健康度提升一级' }
  ],
  森林抚育: [
    { title: '密度调控抚育', measures: ['卫生伐与透光伐', '保留优良木每公顷 700-850 株', '伐后枝桠集中处理'], basis: '林分郁闭度超过 0.80，个体竞争明显。', season: '2026 年 11 月-2027 年 1 月', areaRate: 0.86, investmentRate: 0.38, duration: '36 天', risk: '冬季道路通行条件受限', effect: '郁闭度调整至 0.70-0.75，改善林下光照' },
    { title: '综合抚育方案', measures: ['割灌除草', '定株修枝', '病弱木清理'], basis: '中幼龄林进入快速生长期，需降低无效竞争。', season: '2026 年 9-10 月', areaRate: 0.64, investmentRate: 0.31, duration: '28 天', risk: '需避开防火高风险时段', effect: '保存率稳定在 92% 以上' }
  ],
  更新改造: [
    { title: '渐进式更新方案', measures: ['带状采伐衰退木', '保留天然更新幼树', '补植适生乡土树种'], basis: '林龄偏高且健康度下降，适合分期更新。', season: '2026 年 10 月-2027 年 4 月', areaRate: 0.48, investmentRate: 0.88, duration: '120 天', risk: '更新初期林分覆盖下降', effect: '三年后更新层覆盖率达到 70%' },
    { title: '低效林改造方案', measures: ['清理低质低效木', '营造复层混交林', '设置固定样地跟踪'], basis: '单位面积蓄积与立地质量不匹配。', season: '2027 年 2-5 月', areaRate: 0.76, investmentRate: 1.12, duration: '150 天', risk: '投资较高，验收周期长', effect: '五年后单位面积蓄积提高约 18%' }
  ],
  生态修复: [
    { title: '近自然修复方案', measures: ['封育受损坡面', '等高线栽植灌草', '补植耐瘠薄乡土乔木'], basis: '坡度较大且林分健康度较低，优先控制水土流失。', season: '2026 年 8-10 月', areaRate: 0.52, investmentRate: 0.96, duration: '90 天', risk: '强降雨可能影响坡面稳定', effect: '植被覆盖提高 15%，减少地表径流' },
    { title: '生境提升方案', measures: ['保留枯立木与食源树', '修复林缘缓冲带', '布设生物多样性样线'], basis: '区域连接重要生境斑块，需兼顾生态连通。', season: '2027 年 3-6 月', areaRate: 0.67, investmentRate: 0.74, duration: '75 天', risk: '施工需避让繁殖季', effect: '提升林缘生境连续性与物种丰富度' }
  ]
};

export function buildRecommendations(plot: ForestPlot, goal: CultivationGoal, cycle = 0): Recommendation[] {
  const scoreBase = plot.health === '需修复' ? 92 : plot.health === '亚健康' ? 89 : 86;
  return planTemplates[goal].map((template, index) => ({
    ...template,
    id: `${plot.id}-${goal}-${cycle}-${index}`,
    score: scoreBase - index * 4 - (cycle % 2),
    areaRate: Math.max(0.35, template.areaRate - (cycle % 2) * 0.04)
  }));
}

export const initialProjects: ForestryProject[] = [
  { id: 'YL-2026-017', name: '北岭中幼林综合抚育', type: '抚育', region: '北岭片区', owner: '张岚', status: '实施中', startDate: '2026-06-10', endDate: '2026-09-20', plannedArea: 68, completedArea: 41.5, budget: 96, progress: 61, node: '第二作业区间伐', contractor: '青山营林队', records: ['07-11 完成 A-03 作业质量抽查', '07-08 第二作业区进场'], funds: ['首付款 28.8 万元已支付', '进度款待工程量复核'], acceptance: ['过程检查：合格', '终验：未开始'] },
  { id: 'ZL-2026-008', name: '东河迹地人工造林', type: '人工造林', region: '东河片区', owner: '周齐', status: '待验收', startDate: '2026-03-15', endDate: '2026-07-18', plannedArea: 42, completedArea: 42, budget: 138, progress: 92, node: '成活率预验收', contractor: '春源造林公司', records: ['07-10 完成样方调查 18 个', '06-26 完成补植'], funds: ['合同款累计支付 110.4 万元'], acceptance: ['平均成活率 91.6%', '待林场终验'] },
  { id: 'XF-2026-003', name: '南坡低效林更新采伐', type: '采伐', region: '南坡片区', owner: '李默', status: '计划中', startDate: '2026-10-08', endDate: '2026-12-15', plannedArea: 24.6, completedArea: 0, budget: 72, progress: 15, node: '采伐设计公示', contractor: '待招标', records: ['07-09 完成伐区边界复核'], funds: ['预算评审中'], acceptance: ['未开始'] },
  { id: 'XF-2025-021', name: '白桦沟退化林修复', type: '修复', region: '东河片区', owner: '吴桐', status: '已完成', startDate: '2025-09-01', endDate: '2026-05-30', plannedArea: 31.2, completedArea: 31.2, budget: 126, progress: 100, node: '竣工归档', contractor: '森源生态工程', records: ['05-20 完成修复样地复测'], funds: ['结算 121.8 万元'], acceptance: ['05-30 终验合格'] },
  { id: 'YL-2026-024', name: '云杉幼林透光抚育', type: '抚育', region: '南坡片区', owner: '陈曦', status: '实施中', startDate: '2026-07-01', endDate: '2026-08-25', plannedArea: 25.9, completedArea: 7.4, budget: 38, progress: 29, node: '第一作业区割灌', contractor: '南坡营林班', records: ['07-12 完成安全交底'], funds: ['首付款 11.4 万元已支付'], acceptance: ['未开始'] }
];

export const greenhouses: Greenhouse[] = [
  { id: 'GH-01', name: '1 号育苗温室', zone: '樟子松容器苗区', device: 'ENV-GH01-08', camera: 'CAM-GH01-02', sampleTime: '2026-07-13 10:20', online: true, metrics: [
    { id: 'temperature', label: '温度', value: 27.4, unit: '℃', min: 20, max: 28, trend: [23.1, 24.2, 25.8, 27.1, 29.6, 28.5, 27.4] },
    { id: 'humidity', label: '空气湿度', value: 68, unit: '%', min: 60, max: 80, trend: [72, 70, 69, 66, 63, 65, 68] },
    { id: 'light', label: '光照', value: 32.6, unit: 'klx', min: 18, max: 38, trend: [8, 15, 24, 36, 42, 38, 32.6] },
    { id: 'soilTemperature', label: '土壤温度', value: 23.8, unit: '℃', min: 18, max: 25, trend: [20.2, 21.3, 22.8, 24.1, 25.8, 24.6, 23.8] },
    { id: 'soilMoisture', label: '土壤湿度', value: 54, unit: '%', min: 48, max: 65, trend: [62, 59, 56, 51, 46, 50, 54] }
  ]},
  { id: 'GH-02', name: '2 号育苗温室', zone: '云杉播种苗区', device: 'ENV-GH02-03', camera: 'CAM-GH02-01', sampleTime: '2026-07-13 10:20', online: true, metrics: [
    { id: 'temperature', label: '温度', value: 30.8, unit: '℃', min: 19, max: 27, trend: [24.5, 25.2, 26.8, 28.4, 31.2, 31.6, 30.8] },
    { id: 'humidity', label: '空气湿度', value: 57, unit: '%', min: 65, max: 82, trend: [74, 71, 68, 64, 59, 56, 57] },
    { id: 'light', label: '光照', value: 41.8, unit: 'klx', min: 15, max: 35, trend: [7, 16, 27, 36, 44, 46, 41.8] },
    { id: 'soilTemperature', label: '土壤温度', value: 26.7, unit: '℃', min: 17, max: 24, trend: [20, 21.8, 23.4, 25.1, 27.2, 27, 26.7] },
    { id: 'soilMoisture', label: '土壤湿度', value: 43, unit: '%', min: 50, max: 68, trend: [61, 57, 53, 49, 44, 42, 43] }
  ]},
  { id: 'GH-03', name: '露地炼苗区', zone: '落叶松炼苗床', device: 'ENV-OUT-05', camera: 'CAM-OUT-03', sampleTime: '2026-07-13 10:15', online: false, metrics: [
    { id: 'temperature', label: '温度', value: 25.1, unit: '℃', min: 16, max: 30, trend: [18, 20, 22, 24, 28, 27, 25.1] },
    { id: 'humidity', label: '空气湿度', value: 61, unit: '%', min: 45, max: 80, trend: [70, 68, 65, 59, 54, 58, 61] },
    { id: 'light', label: '光照', value: 46.2, unit: 'klx', min: 12, max: 55, trend: [6, 18, 32, 48, 58, 53, 46.2] },
    { id: 'soilTemperature', label: '土壤温度', value: 22.9, unit: '℃', min: 14, max: 27, trend: [17, 18.8, 20, 22, 24.2, 23.7, 22.9] },
    { id: 'soilMoisture', label: '土壤湿度', value: 58, unit: '%', min: 42, max: 70, trend: [65, 63, 60, 56, 52, 55, 58] }
  ]}
];

export const nurseryAlerts: NurseryAlert[] = [
  { id: 'NA-06', greenhouseId: 'GH-02', metricId: 'temperature', time: '2026-07-13 10:05', title: '温室温度超上限', value: '31.6 ℃', note: '建议开启顶窗并检查湿帘风机。' },
  { id: 'NA-05', greenhouseId: 'GH-02', metricId: 'soilMoisture', time: '2026-07-13 09:40', title: '土壤湿度持续偏低', value: '42%', note: '建议核查 2 号滴灌阀组。' },
  { id: 'NA-04', greenhouseId: 'GH-02', metricId: 'light', time: '2026-07-13 09:20', title: '光照短时超限', value: '46.0 klx', note: '遮阳帘当前开度 20%。' },
  { id: 'NA-03', greenhouseId: 'GH-01', metricId: 'temperature', time: '2026-07-13 08:50', title: '温度短时超限', value: '29.6 ℃', note: '通风后已恢复至阈值内。' },
  { id: 'NA-02', greenhouseId: 'GH-01', metricId: 'soilMoisture', time: '2026-07-13 08:10', title: '土壤湿度偏低', value: '46%', note: '自动灌溉执行 6 分钟后恢复。' },
  { id: 'NA-01', greenhouseId: 'GH-03', metricId: 'humidity', time: '2026-07-12 16:20', title: '采集设备离线', value: '信号中断', note: '最后一次环境数据仍在正常范围。' }
];
