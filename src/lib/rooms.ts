export type Spot = [number, number, string, string];
export const rooms: {
  key: string;
  name: string;
  use: string;
  min: number;
  max: number;
  spots: Spot[];
}[] = [
  {
    key: 'lobby',
    name: '主大厅',
    use: '认识空间 · 抽扭蛋',
    min: 16,
    max: 81,
    spots: [
      [8, 50, '导览', '地图'],
      [38, 45, '打个招呼', '前台'],
      [74, 42, '会议室', '2'],
      [87, 51, '扭蛋机', '扭蛋'],
    ],
  },
  {
    key: 'stage',
    name: '路演区',
    use: '活动日历 · 现场回顾',
    min: 4,
    max: 18,
    spots: [
      [16, 33, '活动日历', '/events'],
      [39, 49, '活动回顾', '/albums'],
      [65, 52, '我想办活动', '/about#host'],
    ],
  },
  {
    key: 'meeting',
    name: '会议室',
    use: '认识伙伴 · 发现项目',
    min: 76,
    max: 96,
    spots: [
      [72, 30, '合作伙伴', '/partners'],
      [90, 39, '项目展厅', '/projects'],
    ],
  },
  {
    key: 'lounge',
    name: '茶歇区',
    use: '新企划 · 拍立得 · 来信',
    min: 5,
    max: 55,
    spots: [
      [31, 37, '新企划', '/ideas'],
      [68, 48, '空间来信', '/letters'],
      [79, 73, '拍立得', '相机'],
    ],
  },
  {
    key: 'office',
    name: '办公室',
    use: '认识 Delta Group',
    min: 33,
    max: 62,
    spots: [
      [21, 50, '团队名片', '/team'],
      [57, 51, '在做什么', '/ideas'],
    ],
  },
];
export const sprite = (v: number, f = 0) => '/world/v' + v + f + '.webp';
export const scene = (i: number) => '/world/' + rooms[i].key + '.webp';
