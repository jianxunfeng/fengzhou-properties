/**
 * 房源状态管理
 */
import { create } from 'zustand';
import { Property, FilterState, PropertyTag } from '../types';
import { mockProperties } from '../data/mockProperties';
import { isWithinDays, calcDistance } from '../utils/format';

// 模拟用户当前位置：长春市人民广场
const SIMULATED_USER_LOCATION = {
  latitude: 43.8928,
  longitude: 125.3180,
};

interface PropertyState {
  allProperties: Property[];
  filteredProperties: Property[];
  currentProperty: Property | null;
  filter: FilterState;
  favorites: Set<string>;
  viewHistory: string[];

  // Actions
  loadProperties: () => void;
  setFilter: (filter: Partial<FilterState>) => void;
  clearFilter: () => void;
  searchByKeyword: (keyword: string) => void;
  filterByDistrict: (district: string) => void;
  filterByTag: (tag: PropertyTag) => void;
  setCurrentProperty: (id: string) => void;
  applyFilters: () => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  addToHistory: (id: string) => void;
  replaceAllProperties: (properties: Property[]) => void;
}

export const usePropertyStore = create<PropertyState>((set, get) => ({
  allProperties: mockProperties,
  filteredProperties: mockProperties.filter((p) => p.status === '在售'),
  currentProperty: null,
  filter: {
    nearby: null,
    commercialArea: null,
    subwayLine: null,
    subwayStation: null,
    district: null,
    tag: null,
    keyword: null,
    areaRange: null,
    roomCount: null,
    priceRange: null,
  },
  favorites: new Set<string>(),
  viewHistory: [],

  loadProperties: () => {
    const { filter } = get();
    let result = [...mockProperties].filter((p) => p.status === '在售');

    // 附近筛选：基于模拟位置计算距离
    if (filter.nearby) {
      const maxDistanceMap: Record<string, number> = {
        '500M': 0.5,
        '1KM': 1,
        '2KM': 2,
        '5KM': 5,
      };
      const maxKm = maxDistanceMap[filter.nearby] || 5;

      result = result.filter((p) => {
        const dist = calcDistance(
          SIMULATED_USER_LOCATION.latitude,
          SIMULATED_USER_LOCATION.longitude,
          p.latitude,
          p.longitude
        );
        return dist <= maxKm;
      });

      // 按距离排序
      result.sort((a, b) => {
        const distA = calcDistance(
          SIMULATED_USER_LOCATION.latitude,
          SIMULATED_USER_LOCATION.longitude,
          a.latitude,
          a.longitude
        );
        const distB = calcDistance(
          SIMULATED_USER_LOCATION.latitude,
          SIMULATED_USER_LOCATION.longitude,
          b.latitude,
          b.longitude
        );
        return distA - distB;
      });
    }

    if (filter.keyword) {
      const kw = filter.keyword.toLowerCase();
      result = result.filter(
        (p) =>
          p.communityName.toLowerCase().includes(kw) ||
          p.district.includes(kw) ||
          p.street.includes(kw) ||
          p.subwayStation.includes(kw) ||
          p.commercialArea.includes(kw)
      );
    }
    if (filter.district) {
      result = result.filter((p) => p.district === filter.district);
    }
    if (filter.tag) {
      if (filter.tag === '新上房源') {
        result = result.filter((p) => isWithinDays(p.listedDate, 5));
      } else {
        result = result.filter((p) => p.tags.includes(filter.tag!));
      }
    }
    if (filter.commercialArea) {
      result = result.filter((p) => p.commercialArea === filter.commercialArea);
    }
    if (filter.subwayStation) {
      result = result.filter((p) => p.subwayStation === filter.subwayStation);
    }
    if (filter.subwayLine) {
      const { subwayLines } = require('../data/subways');
      const line = subwayLines.find((l: any) => l.name === filter.subwayLine);
      if (line) {
        result = result.filter((p) => line.stations.includes(p.subwayStation));
      }
    }
    if (filter.areaRange) {
      switch (filter.areaRange) {
        case '40㎡以下': result = result.filter((p) => p.area < 40); break;
        case '40-60㎡': result = result.filter((p) => p.area >= 40 && p.area < 60); break;
        case '60-90㎡': result = result.filter((p) => p.area >= 60 && p.area < 90); break;
        case '90-120㎡': result = result.filter((p) => p.area >= 90 && p.area < 120); break;
        case '120㎡以上': result = result.filter((p) => p.area >= 120); break;
      }
    }
    if (filter.roomCount) {
      switch (filter.roomCount) {
        case '1室': result = result.filter((p) => p.rooms === 1); break;
        case '2室': result = result.filter((p) => p.rooms === 2); break;
        case '3室及以上': result = result.filter((p) => p.rooms >= 3); break;
      }
    }
    if (filter.priceRange) {
      const [min, max] = filter.priceRange.split('-').map(Number);
      result = result.filter((p) => p.price >= min && p.price < max);
    }

    set({ filteredProperties: result });
  },

  setFilter: (partialFilter: Partial<FilterState>) => {
    set((state) => ({
      filter: { ...state.filter, ...partialFilter },
    }));
  },

  clearFilter: () => {
    set({
      filter: {
        nearby: null,
        commercialArea: null,
        subwayLine: null,
        subwayStation: null,
        district: null,
        tag: null,
        keyword: null,
        areaRange: null,
        roomCount: null,
        priceRange: null,
      },
      filteredProperties: mockProperties.filter((p) => p.status === '在售'),
    });
  },

  searchByKeyword: (keyword: string) => {
    set((state) => ({
      filter: { ...state.filter, keyword },
    }));
    get().applyFilters();
  },

  filterByDistrict: (district: string) => {
    const { filter } = get();
    if (filter.district === district) {
      set((state) => ({ filter: { ...state.filter, district: null } }));
    } else {
      set((state) => ({ filter: { ...state.filter, district } }));
    }
    get().applyFilters();
  },

  filterByTag: (tag: PropertyTag) => {
    const { filter } = get();
    if (filter.tag === tag) {
      set((state) => ({ filter: { ...state.filter, tag: null } }));
    } else {
      set((state) => ({ filter: { ...state.filter, tag } }));
    }
    get().applyFilters();
  },

  setCurrentProperty: (id: string) => {
    const property = get().allProperties.find((p) => p.id === id) || null;
    set({ currentProperty: property });
    if (property) {
      get().addToHistory(id);
    }
  },

  applyFilters: () => {
    get().loadProperties();
  },

  toggleFavorite: (id: string) => {
    set((state) => {
      const newFavorites = new Set(state.favorites);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      return { favorites: newFavorites };
    });
  },

  isFavorite: (id: string) => {
    return get().favorites.has(id);
  },

  addToHistory: (id: string) => {
    set((state) => {
      const newHistory = [id, ...state.viewHistory.filter((h) => h !== id)].slice(0, 50);
      return { viewHistory: newHistory };
    });
  },

  replaceAllProperties: (properties: Property[]) => {
    set({
      allProperties: properties,
      filteredProperties: properties.filter((p) => p.status === '在售'),
      filter: {
        nearby: null, commercialArea: null, subwayLine: null, subwayStation: null,
        district: null, tag: null, keyword: null, areaRange: null, roomCount: null, priceRange: null,
      },
    });
  },
}));
