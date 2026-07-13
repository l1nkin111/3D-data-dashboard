export type CarbonLevel = '低' | '中低' | '中' | '中高' | '高';
export type SurveyPeriod = '2024年秋季' | '2025年秋季';

export type CarbonRegion = {
  id: string;
  unitId: string;
  name: string;
  district: string;
  species: string;
  age: number;
  survey: SurveyPeriod;
  area: number;
  density: number;
  level: CarbonLevel;
  confidence: number;
  dataDate: string;
  priority: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CarbonPlot = {
  id: string;
  regionId: string;
  x: number;
  y: number;
  measuredDensity: number;
  date: string;
};

export type CarbonResult = CarbonRegion & {
  storage: number;
  co2e: number;
};

export function calculateCarbonStorage(areaHa: number, densityTcPerHa: number): number {
  if (!Number.isFinite(areaHa) || !Number.isFinite(densityTcPerHa) || areaHa <= 0 || densityTcPerHa < 0) return 0;
  return areaHa * densityTcPerHa;
}

export function calculateCarbonResult(region: CarbonRegion): CarbonResult {
  const storage = calculateCarbonStorage(region.area, region.density);
  return { ...region, storage, co2e: storage * 44 / 12 };
}

export function calculateTotalCarbon(regions: CarbonRegion[]): number {
  return regions.reduce((sum, region) => sum + calculateCarbonStorage(region.area, region.density), 0);
}

export const carbonRegions: CarbonRegion[] = [
  { id: 'C25-01', unitId: 'NB-A01', name: '北岭 A-01', district: '北岭片区', species: '油松', age: 36, survey: '2025年秋季', area: 128.4, density: 92.6, level: '高', confidence: 91, dataDate: '2025-10-18', priority: true, x: 8, y: 10, width: 29, height: 34 },
  { id: 'C25-02', unitId: 'NB-A03', name: '北岭 A-03', district: '北岭片区', species: '落叶松', age: 24, survey: '2025年秋季', area: 96.8, density: 74.2, level: '中高', confidence: 88, dataDate: '2025-10-18', priority: false, x: 39, y: 8, width: 25, height: 39 },
  { id: 'C25-03', unitId: 'DH-B02', name: '东河 B-02', district: '东河片区', species: '栎类', age: 31, survey: '2025年秋季', area: 143.6, density: 81.5, level: '中高', confidence: 89, dataDate: '2025-10-20', priority: true, x: 66, y: 12, width: 27, height: 31 },
  { id: 'C25-04', unitId: 'DH-B05', name: '东河 B-05', district: '东河片区', species: '油松', age: 17, survey: '2025年秋季', area: 88.2, density: 57.8, level: '中', confidence: 84, dataDate: '2025-10-20', priority: false, x: 12, y: 48, width: 25, height: 39 },
  { id: 'C25-05', unitId: 'NP-C03', name: '南坡 C-03', district: '南坡片区', species: '杨树', age: 12, survey: '2025年秋季', area: 72.5, density: 39.4, level: '中低', confidence: 80, dataDate: '2025-10-22', priority: false, x: 39, y: 50, width: 27, height: 35 },
  { id: 'C25-06', unitId: 'NP-C06', name: '南坡 C-06', district: '南坡片区', species: '油松', age: 8, survey: '2025年秋季', area: 105.3, density: 25.6, level: '低', confidence: 76, dataDate: '2025-10-22', priority: true, x: 68, y: 47, width: 24, height: 40 },
  { id: 'C24-01', unitId: 'NB-A01', name: '北岭 A-01', district: '北岭片区', species: '油松', age: 35, survey: '2024年秋季', area: 128.4, density: 88.9, level: '高', confidence: 88, dataDate: '2024-10-19', priority: true, x: 8, y: 10, width: 29, height: 34 },
  { id: 'C24-02', unitId: 'DH-B02', name: '东河 B-02', district: '东河片区', species: '栎类', age: 30, survey: '2024年秋季', area: 143.6, density: 78.1, level: '中高', confidence: 86, dataDate: '2024-10-21', priority: true, x: 66, y: 12, width: 27, height: 31 },
  { id: 'C24-03', unitId: 'NP-C06', name: '南坡 C-06', district: '南坡片区', species: '油松', age: 7, survey: '2024年秋季', area: 105.3, density: 22.2, level: '低', confidence: 74, dataDate: '2024-10-23', priority: true, x: 68, y: 47, width: 24, height: 40 }
];

export const carbonPlots: CarbonPlot[] = [
  { id: 'YD-101', regionId: 'C25-01', x: 22, y: 25, measuredDensity: 94.1, date: '2025-10-12' },
  { id: 'YD-102', regionId: 'C25-02', x: 50, y: 26, measuredDensity: 72.8, date: '2025-10-12' },
  { id: 'YD-103', regionId: 'C25-03', x: 78, y: 27, measuredDensity: 83.0, date: '2025-10-13' },
  { id: 'YD-104', regionId: 'C25-04', x: 24, y: 67, measuredDensity: 56.4, date: '2025-10-14' },
  { id: 'YD-105', regionId: 'C25-05', x: 52, y: 68, measuredDensity: 40.2, date: '2025-10-14' },
  { id: 'YD-106', regionId: 'C25-06', x: 80, y: 67, measuredDensity: 24.7, date: '2025-10-15' }
];

export type IndustryType = '经济林' | '林下种植';
export type PlanStatus = '规划' | '整地' | '种植' | '管护' | '采收';

export type IndustryPlan = {
  id: string;
  name: string;
  type: IndustryType;
  crop: string;
  region: string;
  area: number;
  mode: string;
  startDate: string;
  endDate: string;
  owner: string;
  year: string;
  budget: number;
  expectedYield: number;
  status: PlanStatus;
  progress: number;
  note: string;
};

export const planStages: PlanStatus[] = ['规划', '整地', '种植', '管护', '采收'];

export const initialIndustryPlans: IndustryPlan[] = [
  { id: 'IP-2026-01', name: '北岭榛子提质园', type: '经济林', crop: '榛子', region: '北岭基地', area: 86, mode: '集约经营', startDate: '2026-03-10', endDate: '2026-10-20', owner: '王海峰', year: '2026', budget: 168, expectedYield: 129, status: '管护', progress: 68, note: '重点开展水肥一体化与授粉树补植。' },
  { id: 'IP-2026-02', name: '东河林下黄精示范区', type: '林下种植', crop: '黄精', region: '东河基地', area: 54.5, mode: '仿野生栽培', startDate: '2026-04-05', endDate: '2028-10-15', owner: '李慧', year: '2026', budget: 246, expectedYield: 82, status: '种植', progress: 46, note: '三年生周期，首年完成种苗定植。' },
  { id: 'IP-2025-03', name: '南坡山楂更新园', type: '经济林', crop: '山楂', region: '南坡基地', area: 72, mode: '品种更新', startDate: '2025-02-18', endDate: '2025-11-02', owner: '赵明', year: '2025', budget: 132, expectedYield: 205, status: '采收', progress: 94, note: '采收后完成产量复盘。' },
  { id: 'IP-2026-04', name: '白桦沟林下赤松茸', type: '林下种植', crop: '赤松茸', region: '白桦沟基地', area: 31.8, mode: '林菌复合', startDate: '2026-05-01', endDate: '2026-09-28', owner: '周敏', year: '2026', budget: 97, expectedYield: 61, status: '整地', progress: 24, note: '使用林地剩余物作为栽培基质。' }
];

export type DeviceStatus = '在线' | '离线' | '数据缺失';
export type MetricKey = 'soil' | 'temperature' | 'humidity';
export type EnvironmentMetric = {
  key: MetricKey;
  name: string;
  value: number | null;
  unit: string;
  min: number;
  max: number;
  trend: number[];
};
export type EnvironmentArea = {
  id: string;
  name: string;
  crop: string;
  image: string;
  capturedAt: string;
  device: string;
  deviceStatus: DeviceStatus;
  metrics: EnvironmentMetric[];
};
export type EnvironmentEventStatus = '待确认' | '处理中' | '已恢复';
export type EnvironmentEvent = {
  id: string;
  areaId: string;
  kind: '环境异常' | '病虫害';
  title: string;
  level: '提示' | '一般' | '严重';
  foundAt: string;
  status: EnvironmentEventStatus;
  imageTime: string;
  description: string;
  handling?: string;
};

const forestImage = '/resource-care/resource-monitoring/forest-current.jpg';
const forestBeforeImage = '/resource-care/resource-monitoring/forest-before.jpg';
const checkpointImage = '/resource-care/resource-monitoring/checkpoint-road.jpg';

export const environmentAreas: EnvironmentArea[] = [
  { id: 'EA-01', name: '北岭榛子基地', crop: '榛子', image: forestBeforeImage, capturedAt: '2026-07-13 14:20', device: 'ENV-BL-01', deviceStatus: '在线', metrics: [
    { key: 'soil', name: '土壤墒情', value: 31.6, unit: '%', min: 28, max: 65, trend: [34, 33, 32, 31, 30, 31.6] },
    { key: 'temperature', name: '空气温度', value: 28.4, unit: '°C', min: 15, max: 32, trend: [23, 24, 26, 28, 29, 28.4] },
    { key: 'humidity', name: '空气湿度', value: 63, unit: '%', min: 45, max: 80, trend: [68, 66, 65, 62, 61, 63] }
  ] },
  { id: 'EA-02', name: '东河黄精基地', crop: '黄精', image: forestImage, capturedAt: '2026-07-13 13:55', device: 'ENV-DH-03', deviceStatus: '在线', metrics: [
    { key: 'soil', name: '土壤墒情', value: 19.8, unit: '%', min: 30, max: 70, trend: [35, 32, 28, 25, 22, 19.8] },
    { key: 'temperature', name: '空气温度', value: 30.8, unit: '°C', min: 12, max: 28, trend: [22, 24, 26, 29, 31, 30.8] },
    { key: 'humidity', name: '空气湿度', value: 42, unit: '%', min: 55, max: 85, trend: [66, 61, 56, 50, 45, 42] }
  ] },
  { id: 'EA-03', name: '南坡山楂基地', crop: '山楂', image: checkpointImage, capturedAt: '2026-07-12 18:40', device: 'ENV-NP-02', deviceStatus: '离线', metrics: [
    { key: 'soil', name: '土壤墒情', value: null, unit: '%', min: 25, max: 65, trend: [] },
    { key: 'temperature', name: '空气温度', value: null, unit: '°C', min: 10, max: 34, trend: [] },
    { key: 'humidity', name: '空气湿度', value: null, unit: '%', min: 40, max: 85, trend: [] }
  ] }
];

export const initialEnvironmentEvents: EnvironmentEvent[] = [
  { id: 'EV-01', areaId: 'EA-02', kind: '环境异常', title: '土壤墒情低于下限', level: '严重', foundAt: '2026-07-13 13:55', status: '待确认', imageTime: '2026-07-13 13:55', description: '连续 3 个采集周期低于 30%，建议核查滴灌系统。' },
  { id: 'EV-02', areaId: 'EA-01', kind: '病虫害', title: '榛实象疑似虫害', level: '一般', foundAt: '2026-07-13 09:10', status: '处理中', imageTime: '2026-07-13 09:10', description: '样点叶面与果实发现疑似取食痕迹。', handling: '已安排 3 个样方复核并布设诱捕器。' },
  { id: 'EV-03', areaId: 'EA-03', kind: '环境异常', title: '采集设备离线', level: '提示', foundAt: '2026-07-12 18:42', status: '待确认', imageTime: '2026-07-12 18:40', description: '设备超过 18 小时未上传新数据。' },
  { id: 'EV-04', areaId: 'EA-01', kind: '病虫害', title: '叶斑病复查记录', level: '一般', foundAt: '2026-07-08 10:30', status: '已恢复', imageTime: '2026-07-08 10:30', description: '复查未发现新增病斑。', handling: '完成病叶清理，连续三日复查正常。' }
];

export type OperationRecord = {
  id: string;
  year: string;
  region: string;
  type: IndustryType;
  crop: string;
  area: number;
  cost: number;
  revenue: number;
  yield: number;
  costParts: { labor: number; seed: number; material: number; equipment: number; other: number };
};

export type OperationMetrics = OperationRecord & {
  profit: number;
  inputOutputRatio: number | null;
  profitMargin: number | null;
};

export function calculateOperationMetrics(record: OperationRecord): OperationMetrics {
  const cost = Number.isFinite(record.cost) ? record.cost : 0;
  const revenue = Number.isFinite(record.revenue) ? record.revenue : 0;
  const profit = revenue - cost;
  return {
    ...record,
    cost,
    revenue,
    profit,
    inputOutputRatio: cost > 0 ? revenue / cost : null,
    profitMargin: revenue > 0 ? profit / revenue * 100 : null
  };
}

export const operationRecords: OperationRecord[] = [
  { id: 'OR-01', year: '2026', region: '北岭基地', type: '经济林', crop: '榛子', area: 86, cost: 168, revenue: 326, yield: 142, costParts: { labor: 48, seed: 22, material: 56, equipment: 30, other: 12 } },
  { id: 'OR-02', year: '2026', region: '东河基地', type: '林下种植', crop: '黄精', area: 54.5, cost: 246, revenue: 198, yield: 76, costParts: { labor: 72, seed: 88, material: 54, equipment: 22, other: 10 } },
  { id: 'OR-03', year: '2026', region: '白桦沟基地', type: '林下种植', crop: '赤松茸', area: 31.8, cost: 97, revenue: 174, yield: 64, costParts: { labor: 35, seed: 18, material: 24, equipment: 14, other: 6 } },
  { id: 'OR-04', year: '2026', region: '南坡基地', type: '经济林', crop: '山楂', area: 72, cost: 132, revenue: 0, yield: 0, costParts: { labor: 42, seed: 28, material: 36, equipment: 18, other: 8 } },
  { id: 'OR-05', year: '2026', region: '试验基地', type: '林下种植', crop: '林下参', area: 4, cost: 0, revenue: 18, yield: 2.4, costParts: { labor: 0, seed: 0, material: 0, equipment: 0, other: 0 } },
  { id: 'OR-06', year: '2025', region: '北岭基地', type: '经济林', crop: '榛子', area: 80, cost: 154, revenue: 286, yield: 128, costParts: { labor: 45, seed: 20, material: 51, equipment: 27, other: 11 } },
  { id: 'OR-07', year: '2025', region: '东河基地', type: '林下种植', crop: '黄精', area: 46, cost: 203, revenue: 185, yield: 69, costParts: { labor: 60, seed: 72, material: 44, equipment: 18, other: 9 } },
  { id: 'OR-08', year: '2024', region: '北岭基地', type: '经济林', crop: '榛子', area: 72, cost: 138, revenue: 248, yield: 112, costParts: { labor: 40, seed: 18, material: 46, equipment: 24, other: 10 } }
];
