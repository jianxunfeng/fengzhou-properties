/**
 * 通用工具函数
 */

/**
 * 格式化价格显示
 * @param price 价格（万元）
 */
export function formatPrice(price: number): string {
  if (price >= 10000) {
    return `${(price / 10000).toFixed(2)}亿`;
  }
  return `${price}万`;
}

/**
 * 格式化面积
 */
export function formatArea(area: number): string {
  return `${area}㎡`;
}

/**
 * 格式化户型
 */
export function formatLayout(rooms: number, halls: number, bathrooms: number): string {
  return `${rooms}室${halls}厅${bathrooms}卫`;
}

/**
 * 计算单价 (元/㎡)
 */
export function calcUnitPrice(price: number, area: number): number {
  return Math.round((price * 10000) / area);
}

/**
 * 格式化楼层
 */
export function formatFloor(floor: number, totalFloors: number): string {
  if (floor === 1) return `底层（共${totalFloors}层）`;
  if (floor === totalFloors) return `顶层（共${totalFloors}层）`;
  return `${floor}/${totalFloors}层`;
}

/**
 * 生成随机ID
 */
export function generateId(): string {
  return `fy_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * 判断日期是否在N天内
 */
export function isWithinDays(dateStr: string, days: number): boolean {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays <= days;
}

/**
 * 计算距离（简化版，使用坐标差值近似）
 */
export function calcDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // 地球半径(km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * 距离转字符串
 */
export function formatDistance(km: number): string {
  if (km < 0.5) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)}km`;
}
