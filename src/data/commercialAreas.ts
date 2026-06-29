/**
 * 长春市商圈数据
 */

export interface CommercialArea {
  name: string;
  district: string;
  description: string;
  latitude: number;
  longitude: number;
}

export const commercialAreas: CommercialArea[] = [
  {
    name: '红旗街商圈',
    district: '朝阳区',
    description: '长春市核心商圈，聚集欧亚商都、万达广场等大型商业综合体',
    latitude: 43.8620,
    longitude: 125.2870,
  },
  {
    name: '桂林路商圈',
    district: '朝阳区',
    description: '年轻人聚集的时尚商圈，餐饮娱乐丰富',
    latitude: 43.8580,
    longitude: 125.3040,
  },
  {
    name: '重庆路商圈',
    district: '朝阳区',
    description: '市中心传统商圈，毗邻人民广场',
    latitude: 43.8920,
    longitude: 125.3180,
  },
  {
    name: '欧亚卖场商圈',
    district: '高新区',
    description: '亚洲最大单体购物中心欧亚卖场所在',
    latitude: 43.8320,
    longitude: 125.2480,
  },
  {
    name: '卫星广场商圈',
    district: '南关区',
    description: '南城新晋商圈，地铁1号线直达，配套成熟',
    latitude: 43.8400,
    longitude: 125.3230,
  },
  {
    name: '净月大学城商圈',
    district: '净月高新区',
    description: '高校云集的人文商圈，生态环境优越',
    latitude: 43.8000,
    longitude: 125.4000,
  },
  {
    name: '中东大市场商圈',
    district: '经开区',
    description: '中东大市场为核心的大型综合商圈',
    latitude: 43.8650,
    longitude: 125.3900,
  },
  {
    name: '火车站商圈',
    district: '宽城区',
    description: '长春站周边商圈，人流量大，交通枢纽',
    latitude: 43.9100,
    longitude: 125.3230,
  },
  {
    name: '南部新城商圈',
    district: '南关区',
    description: '南城新兴商圈，市政府周边，发展潜力大',
    latitude: 43.8100,
    longitude: 125.3100,
  },
  {
    name: '高新硅谷商圈',
    district: '高新区',
    description: '高新技术产业聚集区配套商圈',
    latitude: 43.8150,
    longitude: 125.2600,
  },
  {
    name: '会展中心商圈',
    district: '经开区',
    description: '长春国际会展中心周边商圈',
    latitude: 43.8450,
    longitude: 125.3800,
  },
  {
    name: '北湖商圈',
    district: '长春新区',
    description: '北湖国家湿地公园周边新兴商圈',
    latitude: 43.9800,
    longitude: 125.3700,
  },
  {
    name: '汽车厂商圈',
    district: '汽开区',
    description: '一汽集团周边成熟商圈，汽车文化浓郁',
    latitude: 43.8480,
    longitude: 125.2150,
  },
  {
    name: '生态广场商圈',
    district: '南关区',
    description: '生态大街沿线商圈，净月与主城区交汇处',
    latitude: 43.8250,
    longitude: 125.3600,
  },
];

export const commercialAreaNames: string[] = commercialAreas.map((c) => c.name);
