/**
 * 风舟房源 — 全局类型定义
 */

// ========== 房源相关 ==========

export type PropertyStatus = '在售' | '已售' | '下架';

export type Direction = '东' | '南' | '西' | '北' | '南北' | '东西' | '东南' | '西南' | '东北' | '西北';

export type Decoration = '毛坯' | '简装' | '精装' | '豪装';

export type PropertyTag =
  | '新上房源'
  | '一楼带花园'
  | '露台'
  | '顶跃'
  | '近商圈'
  | '近地铁'
  | '学区房'
  | '满五唯一'
  | '电梯房'
  | '电梯洋房'
  | '1室'
  | '2室'
  | '3室及以上'
  | '花园洋房'
  | '别墅'
  | '精装修'
  | '预售房源';

export type AreaRange = '40㎡以下' | '40-60㎡' | '60-90㎡' | '90-120㎡' | '120㎡以上';
export type RoomCount = '1室' | '2室' | '3室及以上';

export interface Property {
  id: string;
  district: string;
  street: string;
  communityName: string;
  rooms: number;
  halls: number;
  bathrooms: number;
  area: number; // ㎡
  floor: number;
  totalFloors: number;
  direction: Direction;
  decoration: Decoration;
  price: number; // 万元
  unitPrice: number; // 元/㎡
  buildYear: number;
  propertyRight: string;
  tags: PropertyTag[];
  images: string[];
  videoUrl: string;
  longitude: number;
  latitude: number;
  subwayStation: string;
  commercialArea: string;
  propertyFee: string;
  greenRate: string;
  plotRatio: string;
  parkingRatio: string;
  listedDate: string; // ISO date
  status: PropertyStatus;
  description: string;
  // 周边配套
  nearbySubwayDistance: string;
  nearbySchools: string[];
  nearbyHospitals: string[];
  nearbyShopping: string[];
}

// ========== 地铁相关 ==========

export interface SubwayLine {
  id: string;
  name: string;
  color: string;
  stations: string[];
}

// ========== 筛选相关 ==========

export type NearbyRange = '500M' | '1KM' | '2KM' | '5KM';

export interface FilterState {
  nearby: NearbyRange | null;
  commercialArea: string | null;
  subwayLine: string | null;
  subwayStation: string | null;
  district: string | null;
  tag: PropertyTag | null;
  keyword: string | null;
  areaRange: AreaRange | null;
  roomCount: RoomCount | null;
  priceRange: string | null;
}

// ========== 用户相关 ==========

export type AccountType = 'user' | 'agent';

export interface User {
  id: string;
  name: string;
  phone: string;
  avatar: string | null;
  accountType: AccountType;
}

export type LoginMethod = 'password' | 'sms' | 'wechat';

// ========== 聊天相关 ==========

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface ChatConversation {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar: string | null;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: ChatMessage[];
}

// ========== 导航相关 ==========

export type TabName = 'home' | 'properties' | 'messages' | 'profile';

// ========== Excel导入 ==========

export interface ExcelPropertyRow {
  房源编号: string;
  操作类型: '新增' | '更新' | '下架';
  行政区: string;
  街道: string;
  小区名称: string;
  '户型-室': number;
  '户型-厅': number;
  '户型-卫': number;
  '面积(㎡)': number;
  所在楼层?: number;
  总楼层?: number;
  朝向?: string;
  装修?: string;
  '售价(万元)': number;
  建筑年代?: number;
  房屋标签?: string;
  房屋照片URL?: string;
  经度?: number;
  纬度?: number;
  地铁站?: string;
  商圈?: string;
  物业费?: string;
  绿化率?: string;
  容积率?: string;
  车位比?: string;
}

export interface ExcelImportResult {
  success: number;
  updated: number;
  removed: number;
  errors: string[];
}
