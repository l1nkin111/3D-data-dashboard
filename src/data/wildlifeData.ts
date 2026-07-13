export type WildlifeReviewStatus = '待复核' | '已确认' | '误识别';

export type WildlifeDeviceStatus = '在线' | '离线' | '告警';

export type WildlifeDeviceType = '红外相机' | '高清摄像头';

export type WildlifeDetectionBox = {
  id: string;
  speciesId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  quantity: number;
  behavior: string;
};

export type WildlifeTopResult = {
  speciesId: string;
  chineseName: string;
  scientificName: string;
  confidence: number;
};

export type WildlifeSpecies = {
  id: string;
  chineseName: string;
  scientificName: string;
  englishName: string;
  attentionLabel: '重点关注' | '常见活动' | '偶发记录';
  habitat: string;
  description: string;
};

export type WildlifeRecord = {
  id: string;
  primarySpeciesId: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  deviceId: string;
  area: string;
  capturedAt: string;
  date: string;
  temperature: string;
  mode: string;
  duration: string;
  recognitionStatus: '识别完成' | '建议复核';
  reviewStatus: WildlifeReviewStatus;
  detections: WildlifeDetectionBox[];
  topResults: WildlifeTopResult[];
};

export type WildlifeDevice = {
  id: string;
  name: string;
  type: WildlifeDeviceType;
  area: string;
  status: WildlifeDeviceStatus;
  todayCaptures: number;
  lastHeartbeat: string;
  recentSpecies: string;
  coord: {
    x: number;
    y: number;
  };
};

export const wildlifeSpecies: WildlifeSpecies[] = [
  {
    id: 'oriental-stork',
    chineseName: '东方白鹳',
    scientificName: 'Ciconia boyciana',
    englishName: 'Oriental Stork',
    attentionLabel: '重点关注',
    habitat: '河谷湿地、林缘浅水区',
    description: '大型涉禽，白色体羽与黑色飞羽对比明显，常在浅水区域停歇和觅食。'
  },
  {
    id: 'golden-pheasant',
    chineseName: '红腹锦鸡',
    scientificName: 'Chrysolophus pictus',
    englishName: 'Golden Pheasant',
    attentionLabel: '重点关注',
    habitat: '山地灌丛、竹林与林缘',
    description: '雄鸟羽色鲜明，常在林下灌丛和竹林边缘活动，清晨抓拍概率较高。'
  },
  {
    id: 'sika-deer',
    chineseName: '梅花鹿',
    scientificName: 'Cervus nippon',
    englishName: 'Sika Deer',
    attentionLabel: '重点关注',
    habitat: '混交林、草坡与林间空地',
    description: '体侧具有明显白色斑点，常以小群形式在林间空地取食或停留。'
  },
  {
    id: 'leopard-cat',
    chineseName: '豹猫',
    scientificName: 'Prionailurus bengalensis',
    englishName: 'Leopard Cat',
    attentionLabel: '偶发记录',
    habitat: '密林、溪谷和林缘岩石区',
    description: '小型猫科动物，体表具有深色斑纹，夜间及晨昏活动记录较多。'
  },
  {
    id: 'rhesus-macaque',
    chineseName: '猕猴',
    scientificName: 'Macaca mulatta',
    englishName: 'Rhesus Macaque',
    attentionLabel: '常见活动',
    habitat: '阔叶林、河谷和林缘乔木',
    description: '群居灵长类动物，常在乔木间移动、取食和警戒。'
  },
  {
    id: 'wild-boar',
    chineseName: '野猪',
    scientificName: 'Sus scrofa',
    englishName: 'Wild Boar',
    attentionLabel: '常见活动',
    habitat: '林下灌丛、泥地和水源附近',
    description: '适应性强，常在夜间成群活动，拱食痕迹是重要的辅助判读特征。'
  }
];

export const wildlifeDevices: WildlifeDevice[] = [
  {
    id: 'WLD-CAM-01',
    name: '白鹭溪高清摄像头',
    type: '高清摄像头',
    area: '白鹭溪湿地',
    status: '在线',
    todayCaptures: 18,
    lastHeartbeat: '8 秒前',
    recentSpecies: '东方白鹳',
    coord: { x: 65, y: 31 }
  },
  {
    id: 'WLD-IR-02',
    name: '云杉谷红外相机',
    type: '红外相机',
    area: '云杉谷北坡',
    status: '告警',
    todayCaptures: 26,
    lastHeartbeat: '15 秒前',
    recentSpecies: '豹猫',
    coord: { x: 34, y: 29 }
  },
  {
    id: 'WLD-CAM-03',
    name: '翠屏坡林缘摄像头',
    type: '高清摄像头',
    area: '翠屏坡林缘',
    status: '在线',
    todayCaptures: 21,
    lastHeartbeat: '21 秒前',
    recentSpecies: '红腹锦鸡',
    coord: { x: 29, y: 68 }
  },
  {
    id: 'WLD-IR-04',
    name: '冷杉坪红外相机',
    type: '红外相机',
    area: '冷杉坪草坡',
    status: '在线',
    todayCaptures: 32,
    lastHeartbeat: '11 秒前',
    recentSpecies: '梅花鹿',
    coord: { x: 55, y: 57 }
  },
  {
    id: 'WLD-CAM-05',
    name: '青石涧树冠摄像头',
    type: '高清摄像头',
    area: '青石涧阔叶林',
    status: '在线',
    todayCaptures: 14,
    lastHeartbeat: '36 秒前',
    recentSpecies: '猕猴',
    coord: { x: 78, y: 64 }
  },
  {
    id: 'WLD-IR-06',
    name: '松风岭红外相机',
    type: '红外相机',
    area: '松风岭林下',
    status: '离线',
    todayCaptures: 9,
    lastHeartbeat: '18 分钟前',
    recentSpecies: '野猪',
    coord: { x: 18, y: 48 }
  }
];

export const wildlifeRecords: WildlifeRecord[] = [
  {
    id: 'WLD-260710-001',
    primarySpeciesId: 'oriental-stork',
    image: '/resource-care/wildlife/oriental-stork.jpg',
    imageWidth: 1280,
    imageHeight: 827,
    deviceId: 'WLD-CAM-01',
    area: '白鹭溪湿地',
    capturedAt: '2026-07-10 16:18:42',
    date: '2026-07-10',
    temperature: '25.6℃',
    mode: '日间高清',
    duration: '0.31 秒',
    recognitionStatus: '识别完成',
    reviewStatus: '待复核',
    detections: [
      {
        id: 'DET-001-1',
        speciesId: 'oriental-stork',
        x: 39,
        y: 20,
        width: 59,
        height: 78,
        confidence: 97.8,
        quantity: 1,
        behavior: '鸣叫 / 停歇'
      }
    ],
    topResults: [
      { speciesId: 'oriental-stork', chineseName: '东方白鹳', scientificName: 'Ciconia boyciana', confidence: 97.8 },
      { speciesId: 'white-stork', chineseName: '白鹳', scientificName: 'Ciconia ciconia', confidence: 1.6 },
      { speciesId: 'black-stork', chineseName: '黑鹳', scientificName: 'Ciconia nigra', confidence: 0.4 }
    ]
  },
  {
    id: 'WLD-260710-002',
    primarySpeciesId: 'golden-pheasant',
    image: '/resource-care/wildlife/golden-pheasant.jpg',
    imageWidth: 1280,
    imageHeight: 853,
    deviceId: 'WLD-CAM-03',
    area: '翠屏坡林缘',
    capturedAt: '2026-07-10 15:42:16',
    date: '2026-07-10',
    temperature: '23.8℃',
    mode: '日间高清',
    duration: '0.27 秒',
    recognitionStatus: '识别完成',
    reviewStatus: '已确认',
    detections: [
      {
        id: 'DET-002-1',
        speciesId: 'golden-pheasant',
        x: 8,
        y: 34,
        width: 73,
        height: 47,
        confidence: 96.5,
        quantity: 1,
        behavior: '林下行走 / 觅食'
      }
    ],
    topResults: [
      { speciesId: 'golden-pheasant', chineseName: '红腹锦鸡', scientificName: 'Chrysolophus pictus', confidence: 96.5 },
      { speciesId: 'amherst-pheasant', chineseName: '白腹锦鸡', scientificName: 'Chrysolophus amherstiae', confidence: 2.4 },
      { speciesId: 'common-pheasant', chineseName: '雉鸡', scientificName: 'Phasianus colchicus', confidence: 0.8 }
    ]
  },
  {
    id: 'WLD-260710-003',
    primarySpeciesId: 'sika-deer',
    image: '/resource-care/wildlife/sika-deer.jpg',
    imageWidth: 1280,
    imageHeight: 854,
    deviceId: 'WLD-IR-04',
    area: '冷杉坪草坡',
    capturedAt: '2026-07-10 14:26:08',
    date: '2026-07-10',
    temperature: '22.1℃',
    mode: '红外触发 / 彩色',
    duration: '0.35 秒',
    recognitionStatus: '识别完成',
    reviewStatus: '待复核',
    detections: [
      {
        id: 'DET-003-1',
        speciesId: 'sika-deer',
        x: 12,
        y: 51,
        width: 16,
        height: 21,
        confidence: 91.7,
        quantity: 1,
        behavior: '卧息'
      },
      {
        id: 'DET-003-2',
        speciesId: 'sika-deer',
        x: 38,
        y: 42,
        width: 18,
        height: 25,
        confidence: 94.9,
        quantity: 1,
        behavior: '停留 / 观察'
      },
      {
        id: 'DET-003-3',
        speciesId: 'sika-deer',
        x: 55,
        y: 38,
        width: 24,
        height: 34,
        confidence: 98.2,
        quantity: 1,
        behavior: '取食'
      }
    ],
    topResults: [
      { speciesId: 'sika-deer', chineseName: '梅花鹿', scientificName: 'Cervus nippon', confidence: 98.2 },
      { speciesId: 'red-deer', chineseName: '马鹿', scientificName: 'Cervus elaphus', confidence: 1.1 },
      { speciesId: 'roe-deer', chineseName: '狍', scientificName: 'Capreolus pygargus', confidence: 0.5 }
    ]
  },
  {
    id: 'WLD-260710-004',
    primarySpeciesId: 'leopard-cat',
    image: '/resource-care/wildlife/leopard-cat.jpg',
    imageWidth: 1280,
    imageHeight: 854,
    deviceId: 'WLD-IR-02',
    area: '云杉谷北坡',
    capturedAt: '2026-07-10 03:18:55',
    date: '2026-07-10',
    temperature: '18.4℃',
    mode: '红外夜视 / 补光',
    duration: '0.42 秒',
    recognitionStatus: '识别完成',
    reviewStatus: '待复核',
    detections: [
      {
        id: 'DET-004-1',
        speciesId: 'leopard-cat',
        x: 37,
        y: 42,
        width: 22,
        height: 31,
        confidence: 93.6,
        quantity: 1,
        behavior: '警戒 / 夜间停留'
      }
    ],
    topResults: [
      { speciesId: 'leopard-cat', chineseName: '豹猫', scientificName: 'Prionailurus bengalensis', confidence: 93.6 },
      { speciesId: 'domestic-cat', chineseName: '家猫', scientificName: 'Felis catus', confidence: 4.8 },
      { speciesId: 'asian-golden-cat', chineseName: '亚洲金猫', scientificName: 'Catopuma temminckii', confidence: 1.1 }
    ]
  },
  {
    id: 'WLD-260710-005',
    primarySpeciesId: 'rhesus-macaque',
    image: '/resource-care/wildlife/rhesus-macaque.jpg',
    imageWidth: 1280,
    imageHeight: 850,
    deviceId: 'WLD-CAM-05',
    area: '青石涧阔叶林',
    capturedAt: '2026-07-10 09:12:31',
    date: '2026-07-10',
    temperature: '21.9℃',
    mode: '日间高清',
    duration: '0.29 秒',
    recognitionStatus: '识别完成',
    reviewStatus: '已确认',
    detections: [
      {
        id: 'DET-005-1',
        speciesId: 'rhesus-macaque',
        x: 39,
        y: 23,
        width: 27,
        height: 48,
        confidence: 95.1,
        quantity: 1,
        behavior: '树上停留 / 警戒'
      }
    ],
    topResults: [
      { speciesId: 'rhesus-macaque', chineseName: '猕猴', scientificName: 'Macaca mulatta', confidence: 95.1 },
      { speciesId: 'tibetan-macaque', chineseName: '藏酋猴', scientificName: 'Macaca thibetana', confidence: 3.2 },
      { speciesId: 'francois-langur', chineseName: '黑叶猴', scientificName: 'Trachypithecus francoisi', confidence: 1.0 }
    ]
  },
  {
    id: 'WLD-260710-006',
    primarySpeciesId: 'wild-boar',
    image: '/resource-care/wildlife/wild-boar.jpg',
    imageWidth: 1280,
    imageHeight: 1202,
    deviceId: 'WLD-IR-06',
    area: '松风岭林下',
    capturedAt: '2026-07-09 23:47:09',
    date: '2026-07-09',
    temperature: '17.7℃',
    mode: '红外夜视 / 黑白',
    duration: '0.51 秒',
    recognitionStatus: '识别完成',
    reviewStatus: '已确认',
    detections: [
      {
        id: 'DET-006-1',
        speciesId: 'wild-boar',
        x: 65,
        y: 63,
        width: 30,
        height: 30,
        confidence: 97.3,
        quantity: 1,
        behavior: '拱食'
      },
      {
        id: 'DET-006-2',
        speciesId: 'wild-boar',
        x: 49,
        y: 68,
        width: 17,
        height: 21,
        confidence: 90.8,
        quantity: 1,
        behavior: '跟随'
      },
      {
        id: 'DET-006-3',
        speciesId: 'wild-boar',
        x: 75,
        y: 79,
        width: 13,
        height: 17,
        confidence: 88.4,
        quantity: 1,
        behavior: '跟随'
      },
      {
        id: 'DET-006-4',
        speciesId: 'wild-boar',
        x: 88,
        y: 77,
        width: 11,
        height: 18,
        confidence: 86.9,
        quantity: 1,
        behavior: '跟随'
      }
    ],
    topResults: [
      { speciesId: 'wild-boar', chineseName: '野猪', scientificName: 'Sus scrofa', confidence: 97.3 },
      { speciesId: 'hog-deer', chineseName: '豚鹿', scientificName: 'Axis porcinus', confidence: 1.4 },
      { speciesId: 'domestic-pig', chineseName: '家猪', scientificName: 'Sus domesticus', confidence: 0.9 }
    ]
  },
  {
    id: 'WLD-260709-007',
    primarySpeciesId: 'golden-pheasant',
    image: '/resource-care/wildlife/golden-pheasant.jpg',
    imageWidth: 1280,
    imageHeight: 853,
    deviceId: 'WLD-CAM-03',
    area: '翠屏坡林缘',
    capturedAt: '2026-07-09 06:38:44',
    date: '2026-07-09',
    temperature: '19.6℃',
    mode: '晨间高清',
    duration: '0.25 秒',
    recognitionStatus: '识别完成',
    reviewStatus: '误识别',
    detections: [
      {
        id: 'DET-007-1',
        speciesId: 'golden-pheasant',
        x: 8,
        y: 34,
        width: 73,
        height: 47,
        confidence: 82.6,
        quantity: 1,
        behavior: '林下行走'
      }
    ],
    topResults: [
      { speciesId: 'golden-pheasant', chineseName: '红腹锦鸡', scientificName: 'Chrysolophus pictus', confidence: 82.6 },
      { speciesId: 'common-pheasant', chineseName: '雉鸡', scientificName: 'Phasianus colchicus', confidence: 11.2 },
      { speciesId: 'amherst-pheasant', chineseName: '白腹锦鸡', scientificName: 'Chrysolophus amherstiae', confidence: 5.3 }
    ]
  },
  {
    id: 'WLD-260708-008',
    primarySpeciesId: 'sika-deer',
    image: '/resource-care/wildlife/sika-deer.jpg',
    imageWidth: 1280,
    imageHeight: 854,
    deviceId: 'WLD-IR-04',
    area: '冷杉坪草坡',
    capturedAt: '2026-07-08 18:54:27',
    date: '2026-07-08',
    temperature: '20.3℃',
    mode: '红外触发 / 彩色',
    duration: '0.33 秒',
    recognitionStatus: '建议复核',
    reviewStatus: '待复核',
    detections: [
      {
        id: 'DET-008-1',
        speciesId: 'sika-deer',
        x: 12,
        y: 51,
        width: 16,
        height: 21,
        confidence: 74.9,
        quantity: 1,
        behavior: '卧息'
      },
      {
        id: 'DET-008-2',
        speciesId: 'sika-deer',
        x: 55,
        y: 38,
        width: 24,
        height: 34,
        confidence: 78.7,
        quantity: 1,
        behavior: '取食'
      }
    ],
    topResults: [
      { speciesId: 'sika-deer', chineseName: '梅花鹿', scientificName: 'Cervus nippon', confidence: 78.7 },
      { speciesId: 'roe-deer', chineseName: '狍', scientificName: 'Capreolus pygargus', confidence: 13.8 },
      { speciesId: 'red-deer', chineseName: '马鹿', scientificName: 'Cervus elaphus', confidence: 6.6 }
    ]
  }
];

export const wildlifeTrend = {
  labels: ['07-04', '07-05', '07-06', '07-07', '07-08', '07-09', '07-10'],
  records: [18, 23, 21, 29, 34, 38, 46],
  species: [5, 6, 5, 7, 7, 8, 9]
};

export const wildlifeActivityPeriods = [
  { period: '00-03', value: 28 },
  { period: '03-06', value: 46 },
  { period: '06-09', value: 71 },
  { period: '09-12', value: 54 },
  { period: '12-15', value: 36 },
  { period: '15-18', value: 68 },
  { period: '18-21', value: 82 },
  { period: '21-24', value: 57 }
];

export const wildlifeAreas = [
  { id: 'AREA-01', name: '云杉谷北坡', x: 25, y: 19, width: 27, height: 25 },
  { id: 'AREA-02', name: '白鹭溪湿地', x: 55, y: 14, width: 33, height: 27 },
  { id: 'AREA-03', name: '冷杉坪草坡', x: 39, y: 43, width: 31, height: 31 },
  { id: 'AREA-04', name: '翠屏坡林缘', x: 14, y: 55, width: 29, height: 28 },
  { id: 'AREA-05', name: '青石涧阔叶林', x: 66, y: 49, width: 24, height: 31 }
];
