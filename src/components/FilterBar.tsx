/**
 * 筛选栏组件 — 区域/附近/商圈/地铁
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fontSize } from '../theme';
import { FilterState, AreaRange, RoomCount } from '../types';
import { quickFilters } from './QuickFilterChips';
import { districts } from '../data/districts';
import { commercialAreaNames } from '../data/commercialAreas';
import { subwayLines } from '../data/subways';

interface FilterBarProps {
  filter: FilterState;
  onFilterChange: (filter: Partial<FilterState>) => void;
}

type FilterPanel = 'district' | 'commercial' | 'subway' | 'area' | 'room' | 'price' | 'type' | null;

// 房源类型选项（首页第二行9个选项，排除室型）
const typeOptions = quickFilters.filter(f => !['1室','2室','3室及以上'].includes(f.tag));

const areaOptions: AreaRange[] = ['40㎡以下', '40-60㎡', '60-90㎡', '90-120㎡', '120㎡以上'];
const roomOptions: RoomCount[] = ['1室', '2室', '3室及以上'];
const priceOptions = [
  { label: '30万以下', value: '0-30' },
  { label: '30-50万', value: '30-50' },
  { label: '50-70万', value: '50-70' },
  { label: '70-90万', value: '70-90' },
  { label: '90-120万', value: '90-120' },
  { label: '120万以上', value: '120-999' },
];

export default function FilterBar({ filter, onFilterChange }: FilterBarProps) {
  const [activePanel, setActivePanel] = useState<FilterPanel>(null);
  // 本地选中的地铁线路（不触发 onFilterChange，保持面板打开）
  const [localSubwayLine, setLocalSubwayLine] = useState<string | null>(filter.subwayLine || null);

  const handlePanelToggle = (panel: FilterPanel) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  const handleDistrictSelect = (district: string) => {
    onFilterChange({ district: filter.district === district ? null : district });
    setActivePanel(null);
  };

  const handleCommercialSelect = (area: string) => {
    onFilterChange({ commercialArea: filter.commercialArea === area ? null : area });
    setActivePanel(null);
  };

  const handleAreaSelect = (range: AreaRange) => {
    onFilterChange({ areaRange: filter.areaRange === range ? null : range });
    setActivePanel(null);
  };

  const handleRoomSelect = (count: RoomCount) => {
    onFilterChange({ roomCount: filter.roomCount === count ? null : count });
    setActivePanel(null);
  };

  const handlePriceSelect = (range: string) => {
    onFilterChange({ priceRange: filter.priceRange === range ? null : range });
    setActivePanel(null);
  };

  const handleTypeSelect = (tag: any) => {
    onFilterChange({ tag: filter.tag === tag ? null : (tag as any) });
    setActivePanel(null);
  };

  const handleSubwayLineSelect = (lineName: string) => {
    // 仅更新本地选中线路，不关闭面板
    if (localSubwayLine === lineName) {
      setLocalSubwayLine(null);
      onFilterChange({ subwayLine: null, subwayStation: null });
    } else {
      setLocalSubwayLine(lineName);
    }
  };

  const handleStationSelect = (station: string) => {
    // 选中站点时同步更新筛选条件并关闭面板
    const line = subwayLines.find((l) => l.name === localSubwayLine);
    if (line) {
      onFilterChange({
        subwayLine: line.name,
        subwayStation: filter.subwayStation === station ? null : station,
      });
    }
    setLocalSubwayLine(null);
    setActivePanel(null);
  };

  // 当外部清除筛选时同步本地状态
  useEffect(() => {
    if (!filter.subwayLine && !filter.subwayStation) {
      setLocalSubwayLine(null);
    }
  }, [filter.subwayLine, filter.subwayStation]);

  const selectedLine = subwayLines.find((l) => l.name === (localSubwayLine || filter.subwayLine));

  return (
    <View style={styles.container}>
      {/* 筛选按钮 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.btnRow}
      >
        {/* 区域 */}
        <TouchableOpacity
          style={[styles.filterBtn, filter.district && styles.filterBtnActive]}
          onPress={() => handlePanelToggle('district')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, filter.district && styles.filterBtnTextActive]}>
            {filter.district || '区域'}
          </Text>
          <Ionicons
            name={activePanel === 'district' ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={filter.district ? colors.surface : colors.textSecondary}
          />
        </TouchableOpacity>

        {/* 商圈 */}
        <TouchableOpacity
          style={[styles.filterBtn, filter.commercialArea && styles.filterBtnActive]}
          onPress={() => handlePanelToggle('commercial')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, filter.commercialArea && styles.filterBtnTextActive]}>
            {filter.commercialArea || '商圈'}
          </Text>
          <Ionicons
            name={activePanel === 'commercial' ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={filter.commercialArea ? colors.surface : colors.textSecondary}
          />
        </TouchableOpacity>

        {/* 地铁 */}
        <TouchableOpacity
          style={[styles.filterBtn, (filter.subwayStation || localSubwayLine) && styles.filterBtnActive]}
          onPress={() => handlePanelToggle('subway')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, (filter.subwayStation || localSubwayLine) && styles.filterBtnTextActive]}>
            {filter.subwayStation || (localSubwayLine ? localSubwayLine + '...' : '地铁')}
          </Text>
          <Ionicons
            name={activePanel === 'subway' ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={(filter.subwayStation || localSubwayLine) ? colors.surface : colors.textSecondary}
          />
        </TouchableOpacity>

        {/* 面积 */}
        <TouchableOpacity
          style={[styles.filterBtn, filter.areaRange && styles.filterBtnActive]}
          onPress={() => handlePanelToggle('area')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, filter.areaRange && styles.filterBtnTextActive]}>
            {filter.areaRange || '面积'}
          </Text>
          <Ionicons
            name={activePanel === 'area' ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={filter.areaRange ? colors.surface : colors.textSecondary}
          />
        </TouchableOpacity>

        {/* 房型 */}
        <TouchableOpacity
          style={[styles.filterBtn, filter.roomCount && styles.filterBtnActive]}
          onPress={() => handlePanelToggle('room')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, filter.roomCount && styles.filterBtnTextActive]}>
            {filter.roomCount || '房型'}
          </Text>
          <Ionicons
            name={activePanel === 'room' ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={filter.roomCount ? colors.surface : colors.textSecondary}
          />
        </TouchableOpacity>

        {/* 价格 */}
        <TouchableOpacity
          style={[styles.filterBtn, filter.priceRange && styles.filterBtnActive]}
          onPress={() => handlePanelToggle('price')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, filter.priceRange && styles.filterBtnTextActive]}>
            {filter.priceRange ? priceOptions.find(o => o.value === filter.priceRange)?.label || '价格' : '价格'}
          </Text>
          <Ionicons
            name={activePanel === 'price' ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={filter.priceRange ? colors.surface : colors.textSecondary}
          />
        </TouchableOpacity>

        {/* 房源类型 */}
        <TouchableOpacity
          style={[styles.filterBtn, filter.tag && styles.filterBtnActive]}
          onPress={() => handlePanelToggle('type')}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, filter.tag && styles.filterBtnTextActive]}>
            {filter.tag || '房源类型'}
          </Text>
          <Ionicons
            name={activePanel === 'type' ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={filter.tag ? colors.surface : colors.textSecondary}
          />
        </TouchableOpacity>
      </ScrollView>

      {/* 弹出面板 */}
      <Modal
        visible={activePanel !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActivePanel(null)}
      >
        <View style={styles.overlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setActivePanel(null)}
          />
          <View style={styles.panelContainer}>
            <View style={styles.panel}>
              {/* 区域面板 */}
              {activePanel === 'district' && (
                <View style={styles.panelContent}>
                  <Text style={styles.panelTitle}>选择行政区域</Text>
                  <View style={styles.chipRow}>
                    {districts.map((d) => (
                      <TouchableOpacity
                        key={d}
                        style={[styles.chip, filter.district === d && styles.chipActive]}
                        onPress={() => handleDistrictSelect(d)}
                      >
                        <Text style={[styles.chipText, filter.district === d && styles.chipTextActive]}>
                          {d}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* 商圈面板 */}
              {activePanel === 'commercial' && (
                <View style={styles.panelContent}>
                  <Text style={styles.panelTitle}>选择商圈</Text>
                  <View style={styles.chipRow}>
                    {commercialAreaNames.map((area) => (
                      <TouchableOpacity
                        key={area}
                        style={[styles.chip, filter.commercialArea === area && styles.chipActive]}
                        onPress={() => handleCommercialSelect(area)}
                      >
                        <Text style={[styles.chipText, filter.commercialArea === area && styles.chipTextActive]}>
                          {area}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* 地铁面板 */}
              {activePanel === 'subway' && (
                <ScrollView style={styles.panelScroll} nestedScrollEnabled>
                  <View style={styles.panelContent}>
                    <Text style={styles.panelTitle}>选择地铁线路</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.lineRow}>
                      {subwayLines.map((line) => (
                        <TouchableOpacity
                          key={line.id}
                          style={[
                            styles.lineChip,
                            { borderColor: line.color },
                            (localSubwayLine || filter.subwayLine) === line.name && { backgroundColor: line.color },
                          ]}
                          onPress={() => handleSubwayLineSelect(line.name)}
                        >
                          <Text
                            style={[
                              styles.lineChipText,
                              { color: line.color },
                              (localSubwayLine || filter.subwayLine) === line.name && { color: '#fff' },
                            ]}
                          >
                            {line.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>

                    {selectedLine && (
                      <>
                        <Text style={[styles.panelTitle, { marginTop: spacing.md }]}>
                          {selectedLine.name} — 选择站点
                        </Text>
                        <View style={styles.chipRow}>
                          {selectedLine.stations.map((station) => (
                            <TouchableOpacity
                              key={station}
                              style={[
                                styles.chip,
                                filter.subwayStation === station && styles.chipActive,
                              ]}
                              onPress={() => handleStationSelect(station)}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  filter.subwayStation === station && styles.chipTextActive,
                                ]}
                              >
                                {station}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </>
                    )}
                  </View>
                </ScrollView>
              )}

              {/* 面积面板 */}
              {activePanel === 'area' && (
                <View style={styles.panelContent}>
                  <Text style={styles.panelTitle}>选择面积范围</Text>
                  <View style={styles.chipRow}>
                    {areaOptions.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.chip, filter.areaRange === opt && styles.chipActive]}
                        onPress={() => handleAreaSelect(opt)}
                      >
                        <Text style={[styles.chipText, filter.areaRange === opt && styles.chipTextActive]}>
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* 房型面板 */}
              {activePanel === 'room' && (
                <View style={styles.panelContent}>
                  <Text style={styles.panelTitle}>选择房间数量</Text>
                  <View style={styles.chipRow}>
                    {roomOptions.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.chip, filter.roomCount === opt && styles.chipActive]}
                        onPress={() => handleRoomSelect(opt)}
                      >
                        <Text style={[styles.chipText, filter.roomCount === opt && styles.chipTextActive]}>
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* 价格面板 */}
              {activePanel === 'price' && (
                <View style={styles.panelContent}>
                  <Text style={styles.panelTitle}>选择价格范围</Text>
                  <View style={styles.chipRow}>
                    {priceOptions.map((opt) => (
                      <TouchableOpacity
                        key={opt.value}
                        style={[styles.chip, filter.priceRange === opt.value && styles.chipActive]}
                        onPress={() => handlePriceSelect(opt.value)}
                      >
                        <Text style={[styles.chipText, filter.priceRange === opt.value && styles.chipTextActive]}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* 房源类型面板 */}
              {activePanel === 'type' && (
                <View style={styles.panelContent}>
                  <Text style={styles.panelTitle}>选择房源类型</Text>
                  <View style={styles.chipRow}>
                    {typeOptions.map((opt) => (
                      <TouchableOpacity
                        key={opt.tag}
                        style={[styles.chip, filter.tag === opt.tag && styles.chipActive]}
                        onPress={() => handleTypeSelect(opt.tag)}
                      >
                        <Text style={[styles.chipText, filter.tag === opt.tag && styles.chipTextActive]}>
                          {opt.label || opt.tag}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
  },
  btnRow: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.chipBg,
    gap: spacing.xs,
  },
  filterBtnActive: {
    backgroundColor: colors.primary,
  },
  filterBtnText: {
    fontSize: fontSize.sm,
    color: colors.text,
  },
  filterBtnTextActive: {
    color: colors.surface,
  },
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-start',
  },
  panelContainer: {
    marginTop: 0,
  },
  panel: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    paddingBottom: spacing.xl,
  },
  panelScroll: {
    maxHeight: 480,
  },
  panelContent: {
    padding: spacing.md,
  },
  panelTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  panelHint: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginBottom: spacing.sm,
    marginTop: -spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: colors.text,
  },
  chipTextActive: {
    color: colors.surface,
  },
  lineRow: {
    marginBottom: spacing.sm,
    maxHeight: 50,
  },
  lineChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 2,
    marginRight: spacing.sm,
  },
  lineChipText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
