/**
 * 房源列表页 — 固定顶栏 + 筛选 + 底栏Tab
 */
import { useCallback, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FixedHeader from '../src/components/FixedHeader';
import FilterBar from '../src/components/FilterBar';
import PropertyCard from '../src/components/PropertyCard';
import BottomTabBar from '../src/components/BottomTabBar';
import { usePropertyStore } from '../src/stores/propertyStore';
import { Property } from '../src/types';
import { colors, spacing, radius, fontSize } from '../src/theme';

export default function PropertyListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { community, from, priceRange } = useLocalSearchParams<{ community?: string; from?: string; priceRange?: string }>();

  const { filteredProperties, filter, setFilter, clearFilter, toggleFavorite, isFavorite, setCurrentProperty, loadProperties } = usePropertyStore();

  useEffect(() => {
    const updates: any = {};
    if (community) updates.keyword = community;
    if (priceRange) updates.priceRange = priceRange;
    if (Object.keys(updates).length > 0) {
      setFilter(updates);
      loadProperties();
    }
  }, [community, priceRange]);

  const hasActiveFilter = !!community || filter.district || filter.tag || filter.commercialArea || filter.subwayLine || filter.keyword || filter.areaRange || filter.roomCount || filter.priceRange;

  const handleFilterChange = useCallback((partial: any) => { setFilter(partial); loadProperties(); }, [setFilter, loadProperties]);
  const handleClearAll = useCallback(() => clearFilter(), [clearFilter]);

  const handlePropertyPress = useCallback((property: Property) => {
    setCurrentProperty(property.id);
    router.push(`/property-detail?id=${property.id}`);
  }, [setCurrentProperty, router]);

  const handleGoBack = useCallback(() => {
    if (from === 'map' && typeof window !== 'undefined') { window.location.href = '/map.html'; return; }
    router.back();
  }, [router, from]);

  const priceLabel = filter.priceRange ? (() => { const [min,max] = filter.priceRange.split('-'); return max === '999' ? `${min}万以上` : `${min}-${max}万`; })() : '';

  const renderHeader = () => (
    <View>
      <View style={styles.backRow}>
        <TouchableOpacity style={styles.backBtn} onPress={handleGoBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
          <Text style={styles.backText}>返回</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>房源列表</Text>
        <View style={{ width: 60 }} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FixedHeader />
      <FilterBar filter={filter} onFilterChange={handleFilterChange} />
      {/* 筛选标签 — 固定在 FilterBar 下方 */}
      {hasActiveFilter && (
        <View style={styles.activeFilterRow}>
          <View style={styles.activeFilterChips}>
            {community ? <TouchableOpacity style={styles.activeChip} onPress={() => { router.replace('/property-list'); }}><Text style={styles.activeChipText}>小区: {community} ✕</Text></TouchableOpacity> : null}
            {filter.keyword && filter.keyword !== community ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ keyword: null })}><Text style={styles.activeChipText}>"{filter.keyword}" ✕</Text></TouchableOpacity> : null}
            {filter.district ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ district: null })}><Text style={styles.activeChipText}>{filter.district} ✕</Text></TouchableOpacity> : null}
            {filter.tag ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ tag: null })}><Text style={styles.activeChipText}>{filter.tag} ✕</Text></TouchableOpacity> : null}
            {filter.commercialArea ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ commercialArea: null })}><Text style={styles.activeChipText}>{filter.commercialArea} ✕</Text></TouchableOpacity> : null}
            {filter.subwayStation ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ subwayStation: null, subwayLine: null })}><Text style={styles.activeChipText}>{filter.subwayStation} ✕</Text></TouchableOpacity> : null}
            {filter.areaRange ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ areaRange: null })}><Text style={styles.activeChipText}>{filter.areaRange} ✕</Text></TouchableOpacity> : null}
            {filter.roomCount ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ roomCount: null })}><Text style={styles.activeChipText}>{filter.roomCount} ✕</Text></TouchableOpacity> : null}
            {filter.priceRange ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ priceRange: null })}><Text style={styles.activeChipText}>{priceLabel} ✕</Text></TouchableOpacity> : null}
            <TouchableOpacity onPress={handleClearAll}><Text style={styles.clearText}>清除全部</Text></TouchableOpacity>
          </View>
        </View>
      )}
      <View style={styles.resultBar}>
        <Text style={styles.resultText}>共 <Text style={styles.resultCount}>{filteredProperties.length}</Text> 套房源</Text>
      </View>
      <FlatList
        data={filteredProperties}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <PropertyCard property={item} onPress={handlePropertyPress} isFavorite={isFavorite(item.id)} onToggleFavorite={toggleFavorite} />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>暂无符合条件的房源</Text>
            <Text style={styles.emptySubtitle}>试试调整筛选条件或清除筛选</Text>
            <TouchableOpacity style={styles.clearBtn} onPress={handleClearAll}><Text style={styles.clearBtnText}>清除全部筛选</Text></TouchableOpacity>
          </View>
        }
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 2 }} />}
      />
      <BottomTabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  backBtn: { flexDirection: 'row', alignItems: 'center', paddingRight: spacing.md },
  backText: { fontSize: fontSize.md, color: colors.primary, marginLeft: -spacing.xs },
  pageTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  activeFilterRow: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  activeFilterChips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  activeChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, backgroundColor: colors.primary },
  activeChipText: { fontSize: 11, color: '#fff' },
  clearText: { fontSize: fontSize.xs, color: colors.accent, fontWeight: '500', marginLeft: spacing.xs },
  resultBar: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  resultText: { fontSize: fontSize.sm, color: colors.textSecondary },
  resultCount: { color: colors.accent, fontWeight: '600' },
  emptyContainer: { paddingVertical: 80, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: spacing.md },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  emptySubtitle: { fontSize: fontSize.sm, color: colors.textSecondary, marginBottom: spacing.lg },
  clearBtn: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 2, backgroundColor: colors.primary, borderRadius: 20 },
  clearBtnText: { color: '#fff', fontSize: fontSize.sm, fontWeight: '500' },
});
